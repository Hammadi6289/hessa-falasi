/*
    Hessa Falasi — behaviour on top of the starter's app.js:
      1. header: sits over a full-screen hero, turns solid on scroll
      2. collection tiles and journal, filled from the store's own data
      3. sections rise in as they are reached
    Data sections are found again when the customizer re-renders one.
*/
(function () {
    'use strict';

    var body = document.body;
    var root = document.documentElement;
    var main = document.getElementById('main-content');
    var header = document.querySelector('[data-hf-header]');
    if (!main || !header) return;

    function el(tag, cls, text) {
        var node = document.createElement(tag);
        if (cls) node.className = cls;
        if (text) node.textContent = text;
        return node;
    }

    /* ---------------------------------------------------------- 1. header */
    var topbar = header.querySelector('.site-header__topbar');

    function measure() {
        var above = topbar.getBoundingClientRect().top - header.getBoundingClientRect().top;
        root.style.setProperty('--hf-announce-h', Math.round(above) + 'px');
        root.style.setProperty('--hf-bar-h', Math.round(header.offsetHeight - above) + 'px');
    }

    function paintHeader() {
        var first = main.querySelector('.block');
        var hero = !!first && !!first.querySelector('.hero-slider--full') && header.classList.contains('site-header--can-overlay');
        var above = parseFloat(root.style.getPropertyValue('--hf-announce-h')) || 0;
        body.classList.toggle('hf-has-hero', hero);
        body.classList.toggle('hf-over-hero', hero && window.scrollY <= above + 4);
    }

    measure();
    paintHeader();
    window.addEventListener('scroll', paintHeader, { passive: true });
    if ('ResizeObserver' in window) new ResizeObserver(function () { measure(); paintHeader(); }).observe(header);

    /* ------------------------------------------------------ 2. store data */
    var cache = {};
    function rows(path, params) {
        if (!cache[path]) {
            cache[path] = new Promise(function (resolve) {
                if (!window.falak || !window.falak.onReady) { resolve([]); return; }
                window.falak.onReady(function () {
                    window.falak.api.withoutNotifier(function () {
                        return window.falak.api.request(path, params ? { params: params } : undefined);
                    }).then(function (r) {
                        var list = Array.isArray(r) ? r : (r && r.data && r.data.data) || (r && r.data) || [];
                        resolve(Array.isArray(list) ? list : []);
                    }, function () { resolve([]); });
                });
            });
        }
        return cache[path];
    }

    function picture(value) {
        var v = String(value || '').trim();
        if (!v || /^(https?:)?\/\//i.test(v) || v.charAt(0) === '/') return v;
        return '/storage/' + v;
    }

    function image(src, cls) {
        var img = el('img', cls);
        img.src = src;
        img.alt = '';
        img.loading = 'lazy';
        return img;
    }

    function fillTiles(grid) {
        rows('categories').then(function (list) {
            list = list.filter(function (c) { return c && c.id && !c.parent_id && (!c.status || c.status === 'active'); })
                .sort(function (a, b) { return (!a.image_url - !b.image_url) || (a.sort_order || 0) - (b.sort_order || 0); })
                .slice(0, Number(grid.getAttribute('data-limit')) || 3);
            if (!list.length) { grid.closest('section').hidden = true; return; }
            list.forEach(function (c) {
                var tile = el('a', 'hf-tile');
                tile.href = window.falak.url.category(c.id);
                if (c.image_url) tile.appendChild(image(c.image_url, 'hf-tile__img'));
                var words = el('span', 'hf-tile__body');
                words.appendChild(el('span', 'hf-tile__title', c.name || ''));
                var label = grid.getAttribute('data-button');
                if (label) words.appendChild(el('span', 'hf-tile__btn', label));
                tile.appendChild(words);
                grid.appendChild(tile);
            });
        });
    }

    function fillJournal(grid) {
        rows('blogs', { per_page: 12 }).then(function (list) {
            if (!list.length) { grid.closest('section').hidden = true; return; }
            list.slice(0, Number(grid.getAttribute('data-limit')) || 3).forEach(function (post) {
                var url = post.url || '/blogs/' + encodeURIComponent(post.slug || '');
                /* Parsed, not regex-stripped, so entities come out as text;
                   a DOMParser document never loads images or runs scripts. */
                var html = String(post.excerpt || post.content || '');
                var words = (new DOMParser().parseFromString(html, 'text/html').body.textContent || '').replace(/\s+/g, ' ').trim();
                var card = el('article', 'hf-article');
                var media = el('a', 'hf-article__media');
                media.href = url;
                media.tabIndex = -1;
                media.setAttribute('aria-hidden', 'true');
                var src = picture(post.featured_image_url || post.featured_image);
                if (src) media.appendChild(image(src));
                var text = el('div', 'hf-article__body');
                var title = el('h3');
                var link = el('a', '', post.title || '');
                link.href = url;
                title.appendChild(link);
                text.appendChild(title);
                if (words) text.appendChild(el('p', '', words.length > 140 ? words.slice(0, 137) + '…' : words));
                var more = el('a', 'hf-underline', grid.getAttribute('data-more') || '');
                more.href = url;
                text.appendChild(more);
                card.appendChild(media);
                card.appendChild(text);
                grid.appendChild(card);
            });
        });
    }

    function fill() {
        main.querySelectorAll('[data-hf-tiles]:not([data-hf-ready]), [data-hf-journal]:not([data-hf-ready])').forEach(function (grid) {
            grid.setAttribute('data-hf-ready', '');
            if (grid.hasAttribute('data-hf-tiles')) fillTiles(grid); else fillJournal(grid);
        });
    }

    fill();
    /* Coalesced to a frame: product lists add many nodes at once. */
    var queued = false;
    new MutationObserver(function () {
        if (queued) return;
        queued = true;
        window.requestAnimationFrame(function () { queued = false; fill(); paintHeader(); shareArticle(); });
    }).observe(main, { childList: true, subtree: true });

    /* ------------------------------------------------- 3. where we are */
    /* The menu link of the page being read gets its underline. Listing and
       article pages belong to the link of their section. */
    var here = window.location.pathname.replace(/\/+$/, '') || '/';
    var family = /^\/product/.test(here) ? ['/products', '/shop'] : /^\/blogs/.test(here) ? ['/blogs', '/press-release'] : [here];
    if (here !== '/') {
        header.querySelectorAll('.main-menu__body > .main-menu__list:not(.main-menu__list--account) > .main-menu__item > a').forEach(function (a) {
            if (!a.search && family.indexOf(a.pathname.replace(/\/+$/, '')) !== -1) a.setAttribute('aria-current', 'page');
        });
    }

    /* ------------------------------------------------- 4. product pictures */
    /* Wide screens show every picture one under the other, so a thumbnail
       scrolls to its picture; app.js would swap the first one instead. A
       thumbnail with no picture in the stack (a variant's) is left to it. */
    var shownFirst = main.querySelector('[data-gallery-main]');
    var firstSrc = shownFirst && shownFirst.getAttribute('src');
    document.addEventListener('click', function (event) {
        var thumb = event.target.closest('[data-gallery-thumb]');
        if (!thumb || !main.querySelector('.gallery__stack') || !window.matchMedia('(min-width: 821px)').matches) return;
        var src = thumb.getAttribute('data-gallery-thumb');
        var target = src === firstSrc && shownFirst.getAttribute('src') === firstSrc ? shownFirst
            : Array.prototype.find.call(main.querySelectorAll('[data-hf-stack]'), function (i) { return i.getAttribute('data-hf-stack') === src; });
        if (!target) return;
        event.stopPropagation();
        main.querySelectorAll('[data-gallery-thumb]').forEach(function (t) { t.classList.toggle('is-active', t === thumb); });
        var gap = header.querySelector('.site-header__topbar').offsetHeight + 24;
        window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - gap, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }, true);

    /* ---------------------------------------------------- 5. recently viewed */
    /* Kept in this browser only. */
    var KEY = 'hessa::recent';
    function recent() {
        try { var v = JSON.parse(window.localStorage.getItem(KEY)); return Array.isArray(v) ? v : []; } catch (e) { return []; }
    }
    var name = main.querySelector('.product-single__info h1');
    if (name && shownFirst) {
        try {
            var before = recent().filter(function (p) { return p && p.url === here; })[0];
            var names = Object.assign({}, before && before.names);
            names[root.lang] = name.textContent.trim();
            window.localStorage.setItem(KEY, JSON.stringify([{ url: here, names: names, image: firstSrc }]
                .concat(recent().filter(function (p) { return p.url !== here; })).slice(0, 4)));
        } catch (e) { /* storage blocked: the section simply stays away */ }
    }
    var shelf = main.querySelector('[data-hf-recent]');
    if (shelf && window.falak && window.falak.onReady) {
        window.falak.onReady(function () {
            /* Asked for again each time, so name and price are today's, in the
               language and currency being browsed. One that is gone is skipped. */
            Promise.all(recent().map(function (p) {
                var id = (/^\/product\/(\d+)/.exec((p && p.url) || '') || [])[1];
                if (!id) return null;
                return window.falak.api.withoutNotifier(function () {
                    return window.falak.api.request('products/' + id);
                }).then(function (r) { return (r && r.data && r.data.data) || (r && r.data) || r; }, function () { return null; });
            })).then(function (list) {
                list.forEach(function (product) {
                    if (!product || !product.id) return;
                    var card = el('falak-product-card');
                    card._product = product;
                    card.setAttribute('product-id', product.id);
                    card.setAttribute('source', 'recent');
                    shelf.querySelector('.hf-recent__grid').appendChild(card);
                    shelf.hidden = false;
                });
            });
        });
    }

    /* ----------------------------------------------------- 6. article share */
    function shareArticle() {
        var text = main.querySelector('.blog-post__main > .blog-post__body');
        if (!text || main.querySelector('.hf-share')) return;
        var wrap = el('div', 'hf-share');
        var social = el('falak-social');
        social.setAttribute('mode', 'share');
        social.setAttribute('share-text', (main.querySelector('.blog-post__title') || text).textContent.trim().slice(0, 120));
        var byline = main.querySelector('[data-hf-byline]');
        if (byline) wrap.appendChild(el('span', 'hf-byline', byline.getAttribute('data-hf-byline')));
        wrap.appendChild(social);
        text.insertAdjacentElement('afterend', wrap);
    }
    shareArticle();

    /* ------------------------------------------- 7. search: sort and filter */
    /* <falak-filters> writes the choice to the query string and reloads, as on
       the listing; here the page applies it itself. Every card carries its
       record, so nothing is fetched. */
    function searchTools() {
        var grid = main.querySelector('[data-hf-search-grid]');
        if (!grid) return;
        var cards = Array.prototype.map.call(grid.querySelectorAll('falak-product-card'), function (node, i) {
            var p = {};
            try { p = JSON.parse(node.getAttribute('product')) || {}; } catch (e) { /* stays unfiltered */ }
            return { node: node, at: i, p: p, price: Number(p.price_amount) || 0 };
        });

        var groups = {};
        cards.forEach(function (c) {
            var cat = c.p.category;
            if (!cat || !cat.id) return;
            groups[cat.id] = groups[cat.id] || { key: cat.id, value: cat.name, count: 0 };
            groups[cat.id].count++;
        });
        var prices = cards.map(function (c) { return c.price; });
        var low = Math.floor(Math.min.apply(null, prices));
        var high = Math.ceil(Math.max.apply(null, prices));
        var filters = [];
        var cats = Object.keys(groups).map(function (id) { return groups[id]; });
        if (cats.length > 1) filters.push({ key: 'category_id', label: null, type: 'values', values: cats });
        if (high > low) filters.push({ key: 'price', label: null, type: 'range', values: { min: low, max: high, step: 1 } });
        if (cards.some(function (c) { return c.p.in_stock === false; })) filters.push({ key: 'in_stock', label: null, type: 'boolean' });
        var listing = grid.closest('.product-listing');
        if (filters.length) {
            var box = el('falak-filters');
            box.setAttribute('filters', JSON.stringify(filters));
            main.querySelector('[data-hf-search-filters]').appendChild(box);
        } else {
            listing.classList.remove('product-listing--with-sidebar');
            main.querySelector('[data-filters-panel]').hidden = true;
            main.querySelector('[data-filters-open]').hidden = true;
        }

        var q = new URLSearchParams(window.location.search);
        var chosen = [];
        q.forEach(function (v, k) { if (/^category_id(\[\d*\])?$/.test(k)) chosen = chosen.concat(v.split(',')); });
        var min = q.has('min_price') ? Number(q.get('min_price')) : -Infinity;
        var max = q.has('max_price') ? Number(q.get('max_price')) : Infinity;
        var stock = q.get('in_stock') === '1';
        var shown = 0;
        cards.forEach(function (c) {
            var ok = (!chosen.length || (c.p.category && chosen.indexOf(String(c.p.category.id)) !== -1))
                && c.price >= min && c.price <= max && (!stock || c.p.in_stock !== false);
            c.node.hidden = !ok;
            if (ok) shown++;
        });
        main.querySelector('[data-hf-no-match]').hidden = shown > 0;

        var select = main.querySelector('[data-hf-sort]');
        var orders = {
            price_asc: function (a, b) { return a.price - b.price; },
            price_desc: function (a, b) { return b.price - a.price; },
            name: function (a, b) { return String(a.p.name).localeCompare(String(b.p.name), root.lang); }
        };
        function arrange() {
            cards.slice().sort(function (a, b) {
                return (orders[select.value] ? orders[select.value](a, b) : 0) || a.at - b.at;
            }).forEach(function (c) { grid.appendChild(c.node); });
        }
        if (orders[q.get('sort')]) { select.value = q.get('sort'); arrange(); }
        select.addEventListener('change', function () {
            var url = new URL(window.location.href);
            if (orders[select.value]) url.searchParams.set('sort', select.value); else url.searchParams.delete('sort');
            window.history.replaceState(window.history.state, '', url);
            arrange();
        });
    }
    searchTools();

    /* ------------------------------------------------- 8. footer settings */
    document.querySelectorAll('[data-hf-whatsapp]').forEach(function (a) {
        a.href = 'https://wa.me/' + a.getAttribute('href').replace(/\D/g, '');
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
    });
    document.querySelectorAll('[data-hf-marks]').forEach(function (box) {
        var marks = box.getAttribute('data-hf-marks').split(',').map(function (m) { return m.trim(); }).filter(Boolean);
        if (marks.length) box.setAttribute('methods', JSON.stringify(marks));
    });

    /* ---------------------------------------------------------- 9. reveal */
    if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        var seen = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-in');
                seen.unobserve(entry.target);
            });
        }, { rootMargin: '0px 0px -10% 0px' });
        /* Only what starts below the fold, so nothing on screen blinks. */
        main.querySelectorAll('.block').forEach(function (block) {
            if (block.getBoundingClientRect().top < window.innerHeight) return;
            block.classList.add('hf-reveal');
            seen.observe(block);
        });
    }
})();
