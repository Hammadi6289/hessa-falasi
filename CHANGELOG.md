# Changelog

## 0.1.5 — 2026-12-28

Review fixes:
- Product cards: pictures now fill the card. The defaults are Cover and the
  3/4 shape, and the settings were renamed so that stores which saved the
  old Contain default get the new one; Contain is still offered. New
  previews for the products and products slider sections.

New:
- "Add to wishlist" heart on every product card, over the picture's corner
  (home, listing, search, related and recently viewed). A new switch, on by
  default; with the cart buttons on, the heart stays beside Add to cart.

## 0.1.4 — 2026-12-28

Review fixes:
- Store map (contact page and boutique map): the map waits to load until
  its frame is on screen and its size has settled, so Google lays it out
  for the full frame on phones and desktop alike; a frame that changes size
  later still reloads its map.

## 0.1.3 — 2026-12-27

Review fixes:
- Collection tiles: a new "Name and button" choice. Below the picture (the
  default) sets the name and button under the photo, so nothing printed in
  a photo is covered; On the picture keeps the overlay. The hover zoom stays
  inside the picture. New preview for the section.

## 0.1.2 — 2026-12-27

Review fixes:
- Collection tiles: quicker, gentler hover zoom (in and out), and a deeper
  shade at the foot of the picture behind the name and button.
- Product page: space between the breadcrumb and the picture; the
  "customised" tag sits on the picture's corner in line with the breadcrumb.
- Cart on phones: the picture starts level with the name; quantity, line
  total and remove button are centred on one row.
- Trustpilot box: the widget frame is centred for every widget type.

## 0.1.1 — 2026-12-27

Review fixes:
- Product cards on phones: the tall picture shape is drawn at 3:4 there, so
  two cards no longer fill the whole screen.
- Brands: every brand sits in the same outlined cell and its logo fits
  inside it, whatever the picture's shape; a logo that fails to load shows
  the brand's name. New previews for the brands and features sections.
- Product cards: sale, offer and free-shipping tags sit under the price
  instead of on the picture, so they never cover the photo.
- Phone menu: the sign-out button is readable on the dark drawer.
- Slider: the starter's sample picture (with words drawn in, cropped on
  phones) is replaced by the theme's own plain picture.
- Boutique map on phones: less space around the box.
- Search on phones: the sheet is only as tall as its content, and the
  result count keeps clear of the scrollbar.
- Store features: each point shows a fitting line icon (delivery truck,
  secure lock, support headset, returns, gift, quality badge, star), picked
  per point in the customizer; points saved before take one by their place.
- Cart on phones: shorter pictures, words from the top and less space above
  and between lines.
- Order summary (thank-you, order page): the picture box has an outline,
  the empty one too.
- Thank-you page: the Trustpilot "Review us" button is centred in its box.
- Footer on phones: less space around the logo; an empty social row takes
  no room.
- Store map: when its frame changes size the map loads again, so it always
  fills the frame.
- Product page on phones: the SKU is centred under the title like the rest
  of the buy box, and the breadcrumb has room above and below it.
- Header: language and currency always show in the top bar as words, next
  to Account and Search ("Quiet controls" now hides only the wishlist)
- Header: the page menu keeps to one line; items that do not fit go into a
  "More" dropdown (sub-items listed under their parent), and a link the
  store's menu repeats from the theme's own links shows once
- Header: with the store's categories bar it no longer sits over the hero,
  so it cannot cover the top of a slide
- Product cards: a long price with the old price beside it no longer runs
  off both edges of a narrow card; the old price moves to the next line
- Product pictures: "Product image display mode" now also applies to cards
  and the cart, and its default shows the whole picture instead of cutting
  a square photo down to the tall frame
- Features: each point sits in its own outlined box
- Customer reviews: the stars are gold
- Boutique location: with no map link and no picture, a drawn street map
  fills the space beside the card
- Contact form: on sending with fields missing, each one is outlined in red
  with its own message under it, and nothing is sent until they are filled
- Phones: the bag shows the number of items in a small badge, not a dot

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
