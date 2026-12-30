# Zarwinto Homepage Redesign Brief for Cursor / AI Coding Tool

**Website:** https://www.zarwinto.com/ — homepage only
**Audit + inspiration date:** 31 December 2026. Current homepage audited section-by-section (desktop); structural inspiration from Myntra, Decathlon India, Snitch and Zappos homepages. Borrow structure/patterns only — never copy their text, images, logos or design assets.
**Goal:** A modern, long, content-rich landing page that in the first screen convinces a first-time visitor: **Zarwinto is India's footwear-only marketplace for trusted brands at honest prices — right size, genuine products, COD, easy exchange.** Then it merchandises by need, price, size, brand and category, proves trust, explains the marketplace idea, and converts.

---

## 0. RULES — READ FIRST

1. **Homepage redesign only.** Do not change checkout/payment, auth, admin, seller dashboard, product data/prices, URLs, or other pages — except shared header/footer/product-card components where this file explicitly says so, and then verify those pages still work.
2. **Follow the brand system** from the brand-consistency brief: indigo primary `#4F46E5`, orange accent `#F97316` (logo/stars/one emphasis), ink `#111827`, slate `#475569`, border `#E5E7EB`, soft bg `#F5F7FF`, sale red `#DC2626` (discount only), success green `#15803D` (stock only). One sans font, rounded cards (16px), pill buttons. Use design tokens, no hard-coded colours.
3. **Follow SEO rules:** exactly one H1 (hero), unique homepage title/meta already defined in SEO brief, server-render hero + first product rail + headings/links, descriptive alt text, internal links to clean category/brand pages (or existing filtered URLs until SEO landing pages exist — use one consistent URL pattern).
4. **Honesty rules:** only brands/products actually sold in imagery and copy; no Nike/Jordan/Crocs-style lookalike images; no watermarked stock; no fake ratings/reviews/counts/discounts; every number (products, brands, stores, prices-from, ratings) computed from real data or removed. If a section lacks enough real data, hide the section — never pad with duplicates.
5. **No duplicate products across homepage rails.** Featured, Bestsellers, Under-₹999, New Arrivals and brand rail must pull distinct products (dedupe by product ID across sections, in section order).
6. **Mobile-first:** design 360–430px first, then desktop. Test both after every task. No horizontal page scroll, no overlap, tap targets ≥44px.
7. **Performance:** hero image optimised (WebP/AVIF, srcset, preload, width/height), below-fold images lazy-loaded, rails use native scroll-snap, no heavy carousel library for hero (static hero preferred), skeleton states match final dimensions.
8. Work one task at a time in order (HOME-01, HOME-02, ...), report files changed + screenshots/description desktop & mobile + TODOs. Run build/lint/tests each time.
9. Missing images/copy facts = `OWNER_INPUT_NEEDED` with exact spec. Do not hotlink random images or invent claims.

### Owner inputs needed
```text
HERO_IMAGE = OWNER_INPUT_NEEDED          # stocked-brand footwear lifestyle/product shot, spec in HOME-03
CATEGORY_TILE_IMAGES = OWNER_INPUT_NEEDED # one per tile, stocked brands only
MEN_WOMEN_IMAGES = OWNER_INPUT_NEEDED
FOUNDER_STORY_PHOTO = OWNER_INPUT_NEEDED  # optional, for idea section
SHIPPING_FEE_COPY = CONFIRM              # fee below ₹999 (₹49 vs ₹99 seen) — one value sitewide
REAL_REVIEWS = OWNER_INPUT_NEEDED        # verified reviews or hide ratings/testimonials
PARTNER_STORE_DATA = from database       # names, cities, product counts — never hard-code
```

### Current homepage problems (audit evidence)
- No announcement bar. Hero = 4 rotating fashion slides ("UNISEX ELEGANCE" over stiletto heels, Jordan-style Nike imagery, "OUTDOOR ADVENTURE" boots copy over a Nike trainer). No marketplace/trusted-brand/honest-price/COD/size message in first screen; positioning line exists only in footer.
- Trust strip exists (free shipping ₹999+, COD, 7-day returns, partner-sold) but small and unsupported elsewhere.
- 9 category cards incl. "Crocs" and "Others", stock imagery, no counts/from-price.
- Featured (4) and Zarwinto Picks (5) repeat the same products: whole homepage shows 5 distinct products, 4 Campus + 1 Asian. Two card styles; green discount in Featured, red in Picks; sentence-length product title; no ratings/sizes/seller/COD on cards.
- Men/Women tiles use Nike imagery / washed-out photo. Brand row: only Bata/Red Tape/Campus/Asian, logos clipped/uneven, no Sparx.
- Testimonials unverified-looking (no order/product/rating proof). No blog/guides, size/exchange explainer, how-it-works, partner-store story, FAQ, price/size shopping paths on homepage.
- Footer is good (positioning, address, phone, Play badge); WhatsApp float overlaps Terms link.

### Inspiration patterns to borrow (structure only)
- **Zappos (footwear specialist):** audience-split hero CTAs (Men/Women), Brands in nav, brand tiles + brand rail, rich product cards (rating, swatches, badges), occasion/use-case tiles, service-led footer, single-field signup with a reason.
- **Decathlon India (utility/honest price):** categories early, shop-by-price buckets, trust/service strip, price-transparent cards.
- **Snitch (mobile feel):** shop-by-size entry, tabbed trending grid, clean cards, price tiles. Do NOT copy premium campaign photography or hidden hamburger nav on desktop.
- **Myntra:** audience-first nav + prominent search + category tile grid only. Do NOT copy discount-only hero, product-free homepage, or SEO link-farm footer.
- Never copy: perpetual "up to 70% off" theatre, coupon stacking, scale signals (25-item rails, huge brand walls) a young catalogue cannot support, US-style free-everything promises.

---

## Page structure (final order)

```text
0  Announcement bar
1  Header (sticky)
2  Hero — positioning + Shop Men / Shop Women + trust chips
3  Trust strip (4 boxes)
4  Shop by Need (use-case tiles)
5  Shop by Price (buckets) + Shop Your Size (UK size selector)
6  Shop by Category (tiles with from-price + count)
7  Bestsellers (tabbed product grid: All / Men / Women / Sneakers / Formals)
8  Shop by Brand (logo tiles) + Brand rail (one trusted-brand product rail)
9  Why Zarwinto — the problem we solve (4 boxes: Size, Genuine, Honest Price, Easy Exchange)
10 Men / Women collection banners
11 Under ₹999 rail (distinct products) + New Arrivals rail (distinct)
12 How Zarwinto Works (3 steps) + Partner Stores (real store cards)
13 Right-Size Help (size guide + WhatsApp fit help + exchange explainer)
14 Customer Reviews (verified only) 
15 Guides & Stories (blog cards: size guide, buying guides)
16 Sell on Zarwinto (seller CTA banner)
17 Join Zarwinto (WhatsApp/Instagram + email restock-by-size capture)
18 Homepage FAQ (5–6 questions, accordion)
19 SEO content block (short, useful, linked) + Footer
```
Sections 11/14/15 hide automatically if real data is insufficient (rules per section). Page must still feel complete without them.

### Global layout system
- Container max-width 1280px, side padding 16px mobile / 24–32px desktop.
- Section spacing 56–72px desktop, 36–44px mobile. Alternate white / soft `#F5F7FF` / dark navy (idea + seller sections) backgrounds for rhythm.
- Section header pattern: eyebrow (indigo, uppercase, 12px, letter-spaced) + H2 (28–36px, ink, bold) + optional subcopy (slate, 15–16px) + "View All →" link right-aligned desktop, below on mobile.
- Cards: white, 16px radius, 1px border `#E5E7EB`, subtle shadow on hover only. Rails: horizontal scroll-snap, peek of next card on mobile, arrow buttons desktop.
- Buttons: primary indigo pill; secondary white/outline; one primary action per section.

### Shared ProductCard (use everywhere on homepage; align with brand brief)
```text
Image 4:5 white/soft bg, consistent crop | red "{n}% OFF" badge top-left (only if real discount)
Wishlist heart top-right | Brand slate uppercase 12px | Title ink 15px, 2 lines max, title case
Rating row ONLY with real reviews: orange stars + "{rating} ({count})"
Price black bold + grey struck MRP + red "{n}% off" | Sizes hint: "UK 6–11" or "Only UK 8 left" (real data)
Seller line small slate: "Sold by {Partner Store}" | COD chip if COD available for product
Whole card clickable; hover lift; skeleton same size; alt = "{Brand} {Model} {Colour} {Gender} {Category}"
```

---

## HOME-01 (P0): Announcement bar + Header

**Layout:** Slim indigo bar (36px): rotating or static text — "Free shipping over ₹999 · Cash on Delivery available · 7-day easy size exchange". Mobile: one message, auto-rotate every 4s, pause on touch.
**Header (sticky, white, blur, border-bottom):** Logo left (one master logo) | Search pill centre ("Search sneakers, brands, sizes...") with popular-search dropdown (Campus, Men's Sneakers, Under ₹999, Walking Shoes) | Nav: Men, Women, Categories, Brands, Under ₹999, Partners | Icons: Size Help (ruler), Wishlist, Cart with count, Account. Mobile: logo + icons row, search full-width below, category chip rail under header (Men, Women, Sneakers, Sports, Formals, Sandals, Brands, Under ₹999) horizontally scrollable.
**Acceptance:** Announcement visible; search prominent; nav links pre-filtered/clean URLs; no ADMIN pill for guests; sticky without covering content; mobile chip rail scrolls.

## HOME-02 (P0): Hero — positioning first screen

**Layout desktop:** Two columns (55/45) on soft indigo gradient/white. Left: eyebrow "INDIA'S FOOTWEAR-ONLY MARKETPLACE", H1 "Trusted brands. Honest prices. Right size, first time." Subcopy: "Shop genuine Campus, Asian, Red Tape, Bata, Sparx and more from trusted partner stores — with Cash on Delivery, free shipping over ₹999 and 7-day easy size exchange." CTA row: [Shop Men] primary, [Shop Women] secondary. Trust chips row: ✓ 100% Genuine ✓ COD Available ✓ 7-Day Exchange. Mini brand row: small logos/text of stocked brands.
Right: hero visual — one strong stocked-brand footwear image in rounded 24px card + floating mini-cards: price card ("Campus Sneakers from ₹{real from-price}"), size card ("UK 6–11 · Size help on WhatsApp"), delivery card ("COD · Free shipping ₹999+"). Floating cards must not overlap text on mobile.
**Mobile:** Stacked: eyebrow, H1, subcopy, CTAs full-width side by side, image card, trust chips scroll row.
**Rules:** Static hero (no auto-rotation). Image = stocked brands or licensed unbranded footwear only, WebP, srcset, preload (LCP). H1 is the page's only H1.
**Acceptance:** First screen answers what/why/trust/next-click without scrolling desktop; mobile H1+CTA visible early; no unstocked-brand imagery.

## HOME-03 (P0): Trust strip (4 boxes)

**Layout:** 4 boxes row desktop, 2×2 grid mobile, white cards with indigo line icons in soft squares:
1. "100% Genuine" — "Sourced from verified partner stores"
2. "Honest Prices" — "Real MRP, real discounts, no fake strike-through"
3. "COD + Free Shipping ₹999+" — "UPI, cards & Cash on Delivery"
4. "7-Day Easy Exchange" — "Wrong size? Exchange or refund, free pickup"
Each box links to relevant policy/FAQ anchor. Wording identical to product/cart/footer trust copy.
**Acceptance:** 4 boxes, consistent icons, links work, copy matches policies.

## HOME-04 (P1): Shop by Need (use-case tiles)

**Header:** Eyebrow "START WITH YOUR NEED" / H2 "What are you shopping for?"
**Tiles (6, image cards 4:5, label + from-price):** Daily Walking, Running & Sports, College & Casual, Office Formals, Sandals & Slippers, Monsoon Ready (seasonal, owner can swap). Desktop 6 across / 3×2; mobile horizontal rail or 2-col grid. Each tile: image (stocked brands), title, "From ₹{real}" + arrow. Links to filtered category/use-case pages.
**Acceptance:** Tiles link to real filtered results with products; from-price from data; hide tile if <4 products.

## HOME-05 (P1): Shop by Price + Shop Your Size (two boxes side by side)

**Left box (soft indigo):** H3 "Shop by Price", bucket pills/cards: Under ₹699 / Under ₹999 / Under ₹1,499 / Under ₹1,999 (only buckets with ≥8 products; thresholds from real catalogue). Each shows product count.
**Right box (dark navy or white border):** H3 "Shop Your Size", copy "No more 'size not available'. Pick your UK size, see only pairs that fit." UK size buttons 5–12 (real availability), selected indigo, click → shop filtered by size. Link: "Not sure? Size Guide →".
**Mobile:** Stacked full-width boxes.
**Acceptance:** Price/size filters actually filter; counts real; empty buckets/sizes hidden or disabled with reason.

## HOME-06 (P1): Shop by Category

**Header:** Eyebrow "EXPLORE" / H2 "Shop by Category" / View All.
**Tiles:** Sneakers, Sports, Casuals, Formals, Boots, Sandals, Slippers, Clogs & Slides (rename Crocs→Clogs; remove Others). Card: image top (4:3), name, "{count} styles · From ₹{price}". Desktop 4×2 grid; mobile 2-col grid or rail. Imagery stocked brands, consistent crop.
**Acceptance:** Counts/from-price from data; no Others/Crocs category; tiles link correctly.

## HOME-07 (P1): Bestsellers tabbed grid

**Header:** Eyebrow "CUSTOMER FAVOURITES" / H2 "Bestsellers on Zarwinto" (only if sales data supports; otherwise "Popular Right Now" based on real views/orders — owner confirms label).
**Tabs:** All / Men / Women / Sneakers / Formals (pill tabs, indigo active). Grid 8 products desktop (4×2), mobile 2-col or rail with "View All" button. Shared ProductCard. Tab switch without page reload, URL hash optional, loading skeleton same size.
**Acceptance:** 8 distinct real products per tab where available; cards complete (price/MRP/discount/sizes/seller/COD); no duplicates with later rails.

## HOME-08 (P1): Shop by Brand + brand rail

**Header:** Eyebrow "TRUSTED BRANDS" / H2 "Shop by Brand".
**Logo tiles:** All stocked brands with ≥4 products (Campus, Asian, Red Tape, Bata, Sparx, Liberty, Flite, Bacca Bucci... from data, max 10). Uniform white cards, logo centred with equal padding (no clipping), brand name + "{count} styles · From ₹{price}" below. Desktop grid/rail; mobile rail.
**Brand rail below:** "From brands you trust" horizontal rail 8 distinct products mixed brands (not in Bestsellers), shared card.
**Acceptance:** Logos unclipped/equal; only stocked brands; counts real; rail products distinct.

## HOME-09 (P1): Why Zarwinto — problem/solution boxes (the idea section)

**Layout:** Dark navy section, white text. Eyebrow orange "WHY ZARWINTO" / H2 "Buying shoes online in India is broken. We're fixing it." Subcopy: "Wrong sizes, fake products, inflated MRPs and painful exchanges — Zarwinto is built only for footwear, so every part of the experience solves a footwear problem."
**4 boxes (glass/white cards):**
1. 🎯→ icon "Right Size, First Time" — "UK size guide, brand-wise fit notes and WhatsApp size help before you order."
2. 🛡 "Genuine, Verified" — "Every pair sold by a verified partner store. No copies, no lookalikes."
3. 🏷 "Honest Prices" — "Real MRP and real discounts from local partner stores — no fake 80% off theatre."
4. 🔁 "Easy Exchange" — "7-day size exchange or refund with free pickup. COD available."
Use line icons, not emoji, in final UI. CTA row: [Shop Footwear] [How It Works ↓].
**Acceptance:** Idea clearly communicated; claims true; icons consistent; readable contrast on dark.

## HOME-10 (P1): Men / Women collection banners

**Layout:** Two large rounded image banners side by side desktop, stacked mobile. Each: image (stocked brands, on-foot lifestyle), overlay gradient, label "MEN'S COLLECTION" / "WOMEN'S COLLECTION", line "Sneakers, sports, formals & more — from ₹{real}", CTA [Shop Men] / [Shop Women]. Add Kids banner only when Kids catalogue launches.
**Acceptance:** Real imagery, readable overlay text, from-price real, links pre-filtered.

## HOME-11 (P2): Under ₹999 rail + New Arrivals rail

**Two rails, shared card, distinct products, section headers:** "Best Under ₹999" (value promise) and "New Arrivals" (latest by date). 8 products each, horizontal rail with arrows desktop, swipe mobile, View All links. Hide rail if <4 qualifying distinct products.
**Acceptance:** No overlap with Bestsellers/brand rail; prices truly under threshold; new = recent.

## HOME-12 (P1): How Zarwinto Works + Partner Stores

**How it works (3 steps with numbered circles/icons):**
1. "Choose your pair" — "Browse trusted brands by need, price, size or category."
2. "Partner store ships it" — "Your order is packed by a verified local partner store."
3. "Try, exchange easily" — "COD available. Wrong size? 7-day exchange or refund with free pickup."
**Partner stores:** Header "Sold by trusted partner stores" + store cards (real data): store name, city, product count, brands carried, [Visit Store]. Desktop 4 across, mobile rail. CTA: "Open Your Store →" for sellers.
**Acceptance:** Store data real; steps accurate to operations; seller CTA links to partners/open-store.

## HOME-13 (P2): Right-Size Help banner

**Layout:** Soft indigo wide banner, left copy, right size-chart mini visual or ruler graphic. H2 "Not sure of your size?" Copy: "Measure your foot in 2 minutes, check brand-wise fit, or ask us on WhatsApp — we'll help you pick the right UK size before you order." CTAs: [Open Size Guide] [Ask on WhatsApp]. Include UK/US/EU/cm mini table preview.
**Acceptance:** Links to size guide + WhatsApp with prefilled size-help message; table accurate.

## HOME-14 (P2): Customer Reviews (verified only)

**Header:** Eyebrow "CUSTOMER STORIES" / H2 "What India is saying" + aggregate only if real ("{rating}★ from {count} verified orders").
**Cards:** Quote, name, city, product bought, Verified Buyer badge, stars. Focus stories on size exchange, genuineness, COD, price. Desktop 3 across/rail, mobile rail.
**Rule:** No real verified reviews = hide section entirely. Never invent names/quotes/ratings.
**Acceptance:** Every review traceable to an order; aggregate maths correct.

## HOME-15 (P2): Guides & Stories (content)

**Header:** Eyebrow "ZARWINTO JOURNAL" / H2 "Guides to buy better footwear" / View All.
**Cards (3):** Image 16:9, category eyebrow, title, read time. Topics: India Shoe Size Chart, Running vs Walking Shoes, Best Shoes Under ₹999 (link real articles; create cards only for published posts). Each card links article + article links back to categories.
**Acceptance:** Only published articles; images editorial (no sale posters); alt text present.

## HOME-16 (P2): Sell on Zarwinto banner

**Layout:** Indigo gradient banner: H2 "Own a footwear store?" Copy: "Join Zarwinto's partner stores. List your catalogue, reach customers across India, and grow with a platform built only for footwear." CTA [Open Your Store] + secondary [Talk to Us]. Small proof points only if real (partner count, cities).
**Acceptance:** CTA to seller onboarding; no invented seller numbers.

## HOME-17 (P2): Join Zarwinto capture

**Layout:** White/soft box: H2 "Get new arrivals & restocks in your size" Copy: "One message a week. No spam." Options: [Join on WhatsApp] green, [Follow on Instagram] outline, email field + [Notify Me] with size selector (UK size dropdown) for restock alerts. Privacy line + unsubscribe note. Form validation + success state; store consent properly.
**Acceptance:** Working capture with validation/success/error states; no fake subscriber counts.

## HOME-18 (P2): Homepage FAQ + SEO block + Footer

**FAQ accordion (5–6, answers match policies exactly):** Is COD available? How does size exchange work? Are products genuine? Delivery time & shipping charges? How do partner stores work? How do I find my right size? FAQ schema only if visible text matches.
**SEO block:** Short useful copy (120–180 words) with internal links: buy shoes online in India, men's sneakers, women's walking shoes, Campus/Asian/Red Tape shoes, shoes under ₹999, size guide. Natural language, no keyword stuffing, no link farm.
**Footer (dark navy):** Logo + tagline "Step into the right choice" + positioning line; Shop (Men/Women/Categories/Brands/Under ₹999), Support (Track Order, Returns, Shipping, FAQ, Size Guide), Company (About, Partners, Open Your Store, Blog), Contact (address, phone/WhatsApp, email, hours), payment/COD icons, Play Store badge, social icons. Bottom bar copyright/privacy/terms. WhatsApp float must not overlap footer links.
**Acceptance:** FAQ answers = policy truth; footer links all work; no overlap.

---

## Imagery shot list (owner/photographer)
```text
Hero: stocked-brand sneakers on-foot lifestyle, bright, indigo/white friendly, 1600×1200+ WebP
Use-case tiles x6: walking, running, college casual, office formal, sandals, monsoon — stocked brands, 800×1000
Category tiles x8: clean product/lifestyle per category, 800×600
Men/Women banners: on-foot lifestyle, 1200×900 each
Size help: foot measuring / size chart graphic, 1000×750
Guides: editorial footwear images 1200×675
Rules: no unstocked-brand logos visible, no watermarks, consistent bright background, alt text for all
```

## Data & logic requirements
- All counts/from-prices/ratings computed from database; cache homepage sections sensibly; empty-state = hide section.
- Rail dedupe across homepage by product ID in section order.
- Bestseller/popular sorting from real orders/views; new arrivals by created date; under-₹999 by selling price.
- Size availability from real variant stock; price buckets from real selling prices.
- Personalisation later (recently viewed, size memory) — not in this redesign; do not fake it.

## SEO / performance / accessibility acceptance
- One H1, logical H2/H3 order, title/meta per SEO brief, OG image = hero.
- SSR hero/headings/first rail; lazy-load below fold; LCP hero optimised; CLS near zero (reserved image/card space).
- Contrast AA, focus visible, alt text, aria labels on rails/tabs/accordion, reduced-motion respected, keyboard navigable.
- Desktop + mobile screenshots/report for full page; no overlap/clipping/horizontal scroll.

## Implementation order
HOME-01 → HOME-02 → HOME-03 (first screen + trust) → HOME-04/05/06 (navigation) → HOME-07/08 (merchandising) → HOME-09/12 (idea + marketplace proof) → HOME-10/11 → HOME-13/15/16/17/18 → HOME-14 only with real reviews. Ship in stages; homepage must remain live and working after each stage.

**Out of scope:** other pages redesign, checkout/admin/seller dashboard, price/catalogue changes, Kids launch, app development, paid ads, copying competitor assets.
