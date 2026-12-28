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
        /* Only a one-row header goes over the picture: with the categories bar
           as well it would cover the top of every slide. */
        var hero = !!first && !!first.querySelector('.hero-slider--full') && header.classList.contains('site-header--can-overlay') &&
            !header.querySelector('.site-header__navbar');
        var above = parseFloat(root.style.getPropertyValue('--hf-announce-h')) || 0;
        body.classList.toggle('hf-has-hero', hero);
        body.classList.toggle('hf-over-hero', hero && window.scrollY <= above + 4);
    }

    /* The page menu on one line. A link the store's menu repeats from the
       theme's own links (same address) is drawn once; on desktop the items
       that do not fit beside the name go into a "More" dropdown, worked out
       again on every resize. Phones get every item back in the drawer. */
    var list = header.querySelector('.main-menu__list');
    var wide = window.matchMedia('(min-width: 861px)');
    var more = null, moreList = null, moved = [];

    if (list) {
        var hrefs = {};
        Array.prototype.forEach.call(list.children, function (li) {
            var a = li.querySelector(':scope > a');
            if (!a || li.classList.contains('main-menu__item--drawer-only')) return;
            var key = (a.getAttribute('href') || '').replace(/[?#].*$/, '').replace(/\/+$/, '') || '/';
            if (hrefs[key]) li.classList.add('hf-dup'); else hrefs[key] = true;
        });

        more = el('li', 'main-menu__item has-children hf-more');
        var moreLink = el('a', '', header.getAttribute('data-hf-more') || 'More');
        moreLink.href = '#';
        moreLink.setAttribute('role', 'button');
        moreLink.setAttribute('aria-haspopup', 'true');
        moreLink.setAttribute('aria-expanded', 'false');
        moreList = el('ul', 'main-menu__submenu');
        more.appendChild(moreLink);
        more.appendChild(moreList);
        more.hidden = true;
        moreLink.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            var open = !more.classList.contains('is-open');
            more.classList.toggle('is-open', open);
            moreLink.setAttribute('aria-expanded', String(open));
        });
        document.addEventListener('click', function (e) {
            if (!more.contains(e.target)) { more.classList.remove('is-open'); moreLink.setAttribute('aria-expanded', 'false'); }
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && more.classList.contains('is-open')) { more.classList.remove('is-open'); moreLink.setAttribute('aria-expanded', 'false'); moreLink.focus(); }
        });
    }

    /* Fits when the last item still ends a gap short of the name in the
       middle (the menu's column ends there), in either reading direction. */
    var logo = header.querySelector('.site-header__logo');
    function fits() {
        var shown = Array.prototype.filter.call(list.children, function (li) { return li.offsetWidth > 0; });
        if (!shown.length || !logo) return true;
        var rtl = getComputedStyle(list).direction === 'rtl';
        var gap = 24, l = logo.getBoundingClientRect();
        var first = shown[0].getBoundingClientRect(), last = shown[shown.length - 1].getBoundingClientRect();
        if (Math.abs(last.top - first.top) > 4) return false;
        return rtl ? last.left >= l.right + gap : last.right <= l.left - gap;
    }

    function fitMenu() {
        if (!list) return;
        /* everything back where it was, then take from the end */
        while (moved.length) list.insertBefore(moved.pop(), more.parentNode ? more : null);
        if (more.parentNode) more.parentNode.removeChild(more);
        more.hidden = true;
        more.classList.remove('is-open');
        if (!wide.matches || fits()) return;
        list.appendChild(more);
        more.hidden = false;
        var items = Array.prototype.filter.call(list.children, function (li) {
            return li !== more && li.offsetWidth > 0;
        });
        while (!fits() && items.length > 1) {
            var li = items.pop();
            moved.push(li);
            moreList.insertBefore(li, moreList.firstChild);
        }
    }

    var fitTimer;
    function refit() { clearTimeout(fitTimer); fitTimer = setTimeout(function () { fitMenu(); measure(); paintHeader(); }, 60); }

    fitMenu();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refit);
    window.addEventListener('resize', refit);
    if (wide.addEventListener) wide.addEventListener('change', refit);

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
                var pic = el('span', 'hf-tile__pic');
                if (c.image_url) pic.appendChild(image(c.image_url, 'hf-tile__img'));
                tile.appendChild(pic);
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
                    if (document.body.classList.contains('hf-card-buy')) { card.setAttribute('show-add-button', ''); card.setAttribute('show-wishlist', ''); }
                    else if (document.body.classList.contains('hf-card-wish')) card.setAttribute('show-wishlist', '');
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
    /* ------------------------------------------------ 10. contact form
       The platform form checks only that something is missing and says so
       once under the button. Before it sends, each required field the
       shopper left empty (or an email that is not one) is marked on its own
       with its own line; nothing is sent until they are all filled. */
    var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    function fieldError(input) {
        var box = input.closest('[data-hf-contact]');
        var say = function (key) { return (box && box.getAttribute('data-error-' + key)) || ''; };
        var value = (input.value || '').trim();
        if (input.required && !value) return say(input.name) || say('field');
        if (input.type === 'email' && value && !EMAIL.test(value)) return say('invalid-email');
        return '';
    }

    function showError(input, text) {
        var field = input.closest('.f-contact__field') || input.parentNode;
        var note = field.querySelector('.hf-field-error');
        if (!text) {
            input.removeAttribute('aria-invalid');
            field.classList.remove('hf-invalid');
            if (note) note.remove();
            return;
        }
        if (!note) {
            note = el('p', 'hf-field-error');
            note.id = (input.id || input.name) + '-error';
            input.insertAdjacentElement('afterend', note);
        }
        note.textContent = text;
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-describedby', note.id);
        field.classList.add('hf-invalid');
    }

    document.addEventListener('submit', function (e) {
        var form = e.target;
        if (!form.matches || !form.matches('[data-hf-contact] form.f-contact')) return;
        var first = null;
        Array.prototype.forEach.call(form.querySelectorAll('input, textarea'), function (input) {
            if (input.type === 'file' || input.type === 'hidden') return;
            var text = fieldError(input);
            showError(input, text);
            if (text && !first) first = input;
        });
        if (!first) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        var general = form.querySelector('[data-error]');
        if (general) general.hidden = true;
        first.focus();
    }, true);

    /* the mark goes as soon as the field is right */
    document.addEventListener('input', function (e) {
        var input = e.target;
        if (!input.closest || !input.closest('[data-hf-contact] form.f-contact')) return;
        if (input.getAttribute('aria-invalid') === 'true') showError(input, fieldError(input));
    }, true);
    /* ---------------------------------------------- 11. embedded maps
       A Google map lays itself out for the size its frame has when it
       starts loading, and later growth leaves the rest of the frame grey.
       The store-map block is drawn after the page, so its frame can start
       loading before its own size is known. So a map's address is held
       back until the frame is on (or near) the screen and its size has
       stopped changing, and a map whose frame changes size later (a phone
       turned, a window resized) is loaded again once it settles. */
    if (window.ResizeObserver) {
        var MAPS = '.f-store-map__frame iframe, .hf-map__frame iframe';
        var mapSizes = new WeakMap();
        var mapTimers = new WeakMap();
        var sizeOf = function (el) { return [Math.round(el.clientWidth), Math.round(el.clientHeight)]; };
        var mapObserver = new ResizeObserver(function (entries) {
            entries.forEach(function (entry) {
                var frame = entry.target;
                if (!frame.getAttribute('src')) return;
                var w = Math.round(entry.contentRect.width), h = Math.round(entry.contentRect.height);
                var last = mapSizes.get(frame);
                mapSizes.set(frame, [w, h]);
                if (!last || !w || !h || (Math.abs(last[0] - w) < 8 && Math.abs(last[1] - h) < 8)) return;
                clearTimeout(mapTimers.get(frame));
                mapTimers.set(frame, setTimeout(function () {
                    if (!frame.isConnected || !frame.getAttribute('src')) return;
                    /* the same src set again is not loaded again: a fresh copy is */
                    var copy = frame.cloneNode(false);
                    mapObserver.unobserve(frame);
                    frame.replaceWith(copy);
                    mapSizes.set(copy, sizeOf(copy));
                    mapObserver.observe(copy);
                }, 500));
            });
        });
        /* load the held map once its frame keeps one size for two frames */
        var mountMap = function (frame) {
            var before = sizeOf(frame);
            requestAnimationFrame(function () {
                requestAnimationFrame(function () {
                    var now = sizeOf(frame);
                    if (now[0] < 50 || now[1] < 50 || now[0] !== before[0] || now[1] !== before[1]) { mountMap(frame); return; }
                    var src = frame.getAttribute('data-hf-src');
                    if (!src) return;
                    frame.removeAttribute('data-hf-src');
                    mapSizes.set(frame, now);
                    frame.setAttribute('src', src);
                });
            });
        };
        var mapView = window.IntersectionObserver ? new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                mapView.unobserve(entry.target);
                mountMap(entry.target);
            });
        }, { rootMargin: '200px 0px' }) : null;
        var watchMaps = function () {
            document.querySelectorAll(MAPS).forEach(function (frame) {
                if (frame.hasAttribute('data-hf-map')) return;
                frame.setAttribute('data-hf-map', '');
                var src = frame.getAttribute('src');
                if (src && mapView) {
                    frame.setAttribute('data-hf-src', src);
                    frame.removeAttribute('src');
                    mapView.observe(frame);
                } else {
                    mapSizes.set(frame, sizeOf(frame));
                }
                mapObserver.observe(frame);
            });
        };
        watchMaps();
        /* straight away, not on the next frame: the held address must be
           taken before the frame gets far with its first load */
        new MutationObserver(function (records) {
            for (var i = 0; i < records.length; i++) {
                if (records[i].addedNodes.length) { watchMaps(); return; }
            }
        }).observe(document.body, { childList: true, subtree: true });
    }
    /* ------------------------------------------------- 12. card tags
       The card's sale, offer and free-shipping tags are drawn on the
       picture; they move into a row under the price so the photo stays
       clear. A card that draws itself again gets its row again. */
    var tagCards = function (root) {
        (root || document).querySelectorAll('.f-card__media').forEach(function (media) {
            var tags = media.querySelectorAll(':scope > .f-card__marks, :scope > .f-card__ship, :scope > .f-card__offer');
            if (!tags.length) return;
            var body = media.parentElement && media.parentElement.querySelector('.f-card__body');
            if (!body) return;
            var row = body.querySelector(':scope > .hf-card__tags');
            if (!row) {
                row = document.createElement('div');
                row.className = 'hf-card__tags';
                body.appendChild(row);
            }
            row.textContent = '';
            tags.forEach(function (t) { row.appendChild(t); });
        });
    };
    tagCards();
    var tagQueued = false;
    new MutationObserver(function () {
        if (tagQueued) return;
        tagQueued = true;
        requestAnimationFrame(function () { tagQueued = false; tagCards(); });
    }).observe(document.body, { childList: true, subtree: true });
    /* ------------------------------------------------ 13. brand logos
       A logo that does not load shows the brand's name instead of the
       browser's broken-picture mark. */
    var brandName = function (img) {
        var name = document.createElement('span');
        name.setAttribute('dir', 'auto');
        name.textContent = img.getAttribute('alt') || '';
        img.replaceWith(name);
    };
    document.addEventListener('error', function (e) {
        var img = e.target;
        if (img && img.tagName === 'IMG' && img.closest && img.closest('.hf-brands__list')) brandName(img);
    }, true);
    /* one that failed before this script ran */
    document.querySelectorAll('.hf-brands__list img').forEach(function (img) {
        if (img.complete && !img.naturalWidth) brandName(img);
    });
})();
