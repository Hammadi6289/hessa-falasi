# Changelog

## 0.1.0 — 2026-12-21

- Started from the Falak Cart starter theme.
- Hessa Falasi look, in its own `styles/hessa.css` and `js/hessa.js` so starter
  updates merge cleanly: grey page, white bars, black ink, square corners,
  widely tracked capitals (Latin only)
- Header: menu, centred name, then search / account / cart as words; sits
  transparent over a full-screen hero and turns white on scroll. Both are
  settings in the "Top of page options" group
- Hero slider: full-screen height with a cross-fade, text position, and a
  slide that is itself a link when it has no button label
- Products grid: line above the title and a button under the grid. Cards have
  tall pictures; picture shape and card buttons are "Product page options"
- New sections: collection tiles (store categories or by hand), journal
  (latest blog posts or by hand), boutique location with map
- Footer: contact and newsletter are columns; new address setting
- Product page: thumbnails down the side, sticky details
- Settings: a written name instead of the logo, "Use this theme's own links
  only" (hides the store's shared menus here without deleting them), and the
  theme's black palette instead of the store's brand colour
- Montserrat and Nunito Sans are bundled for Latin text
- Blog cards sit on the page without a box
- Every inner page matched to the reference: full-width sort band and plain
  text filters; product pictures stacked with a scrolling thumbnail rail (dots
  on phones), outlined add-to-cart over a solid buy-now; blog with a large
  first article; article with a full-bleed picture, overlapping card, share row
  and a dark "next" band; centred page layout for Image with text; plain empty
  cart with recently viewed products; dark phone menu; bare footer icons
- Hairline search, bag, caret and menu icons
- New settings: quiet controls, registration and certificates, customer
  questions, blog comments; Journal gains a "first article large" layout
- Sizes, gutters and footer columns set to the reference's measured values
- Chat: the store's WhatsApp button as a dark pill at the start side (setting)
- Search page: sort and filters, like the listing
- Footer: only Instagram, Pinterest, TikTok and Snapchat icons (setting)
- Footer: Pinterest and WhatsApp settings, and which payment marks to show
- New section: brand strip (names, or uploaded logos)
- Section previews: the add-section gallery shows this theme's own screenshots
  for all twenty sections
- Starter sections the home page does not use (banner, photo grid, features,
  testimonials, newsletter, countdown, videos, categories) follow the same look
- Listing: plain page numbers and recently viewed products with today's price;
  articles say who wrote them

## 1.4.0 — 2026-10-27

- Categories bar: a category's sub-categories arrive as `children` on each
  `menus.categories_menu` item (the platform derives them from the store's
  category tree). A chip with children opens them as a dropdown — on hover,
  or on a first tap where there is no hover, while the chip itself still
  links to the parent listing; folded chips carry their children into the
  "More" panel. The drawer's Categories entry nests them as accordion rows

## 1.5.0 — 2026-10-28

- Hero slider: optional mobile image and mobile video per slide. Phones
  (up to 767px) show their own uploads — video first, then image — and fall
  back to the desktop media only when they have none of their own; the
  desktop side does the same. The image swap is a `<picture>` source, the
  video file is picked once by home.js, and the phone image doubles as the
  phone poster. A slide with phone media is a 1:1 square on phones

## 1.6.0 — 2026-11-04

- Menu text colour: a new Colors setting, menu_text_color, feeds --color-menu-text
  (emitted by master.twig only when set). It paints the top-level main-menu
  links and the categories bar chips on desktop; hover, the current chip and
  the drawer keep their own ink. The customizer shows it beside the header
  background on the Menus panel Style tab
- Categories section: "How many categories" is a dropdown whose first option
  is All (data-limit="all", no cap); only top-level categories show unless the
  new "Show subcategories" switch is on. app.js filters by parent_id
