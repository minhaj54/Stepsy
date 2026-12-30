# Zarwinto Brand Consistency Fix Brief for Cursor / AI Coding Tool

**Website:** https://www.zarwinto.com/ (public website only — do not touch admin panel, seller dashboard, account or checkout logic)
**Brand audit date:** 30 December 2026 (desktop; mobile unverified)
**Goal:** Make Zarwinto feel like ONE trustworthy brand on every page: one logo, one colour system, one product card, one voice — India's footwear marketplace for trusted brands at honest prices.

---

## 0. RULES — READ FIRST

1. **Brand/theme consistency only.** Do not change prices, catalogue data (except display casing), checkout/payment, auth, admin, seller dashboard, URLs/slugs, SEO titles/meta, or business policies. SEO work is in a separate file; do not conflict with it.
2. **Work one task at a time, in order (BRAND-01, BRAND-02, ...).** Test and report each: files changed, pages checked, before/after description, TODOs.
3. **Use design tokens.** Define colours/fonts/spacing/radius once (CSS variables or existing theme system) and reuse everywhere. No new hard-coded colour values in components.
4. **Never use imagery of brands Zarwinto does not sell** (no Nike/Jordan/Crocs-style lookalike hero/category images), no watermarked images, no unlicensed stock. If a replacement image is needed and none exists in the repo, report `OWNER_INPUT_NEEDED` with exact size/subject needed — do not hotlink random images.
5. **Never fake trust:** no fake ratings/reviews/badges ("Bestseller" only with real sales data), no inflated claims.
6. Verify desktop + mobile width (360–430px) after each task; run existing build/lint/tests.

### Owner inputs needed
```text
FINAL_LOGO_FILE = OWNER_INPUT_NEEDED        # one master logo (SVG preferred) + favicon set
HERO_CATEGORY_IMAGES = OWNER_INPUT_NEEDED   # stocked-brand or licensed lifestyle images, sizes in BRAND-03
TAGLINE_CONFIRM = "Step into the right choice" (confirm or retire — then use consistently)
POSITIONING_CONFIRM = "India's footwear marketplace for trusted brands at honest prices"
```

### Audit evidence summary
- Consistent core: indigo/white system, bold sans headings with indigo emphasis; About/FAQ/Shipping/Returns/Size Guide/Cart are consistent. Keep this.
- Inconsistent: Homepage, Partners, Store, Search, 404. Mostly consistent: Shop, Men/Women, Product, FAQ, Blog.
- Three logo treatments (header blue/orange "Zarwinto", footer black/indigo "ZARWINTO", blog-poster Z-shoe emblem + tagline only there).
- At least five product-card systems (Featured, Picks, Shop, Search, Store/Related).
- Discount colours: red badges + green "% off" + orange SAVE pills; green also = In Stock/WhatsApp; orange also = Buy Now/stars/logo.
- Premium/streetwear voice ("PREMIUM COLLECTION", "STREET CULTURE", "THE LATEST DROPS", "Join the Sneaker Club") over value brands ~₹499–₹1,499; hero/category imagery shows unstocked-brand cues; "BUILT FOR ADVENTURE / Rugged boots" shows a sneaker; Shutterstock watermark on Partners; seller banners black/gold/red with emoji.
- Broken polish: Picks "SHOP NOW" overlaps "35% OFF"; WhatsApp overlaps footer Terms; footer Instagram icon clipped; duplicate search bars on /search; unbranded black/white 404; header Men/Women land on unfiltered /shop; US size labels; pale low-contrast text; FAQ header logo missing on load causing shift; product skeleton delay.

---

## BRAND-01 (P0): Design tokens — one colour/type/spacing system

**Exact change:** Define and use everywhere (map existing values to these tokens; adjust only if contrast fails):
```css
--brand-primary: #4F46E5;        /* indigo: primary buttons, links, active states */
--brand-primary-hover: #4338CA;
--brand-accent: #F97316;         /* orange: logo accent, stars, ONE commercial emphasis only */
--brand-ink: #111827;            /* headings, prices */
--brand-slate: #475569;          /* body/secondary text (must pass contrast on white) */
--brand-muted: #64748B;          /* metadata minimum — nothing lighter for text */
--brand-border: #E5E7EB;
--brand-bg: #FFFFFF;
--brand-bg-soft: #F5F7FF;        /* pale indigo section background */
--sale: #DC2626;                 /* discount ONLY */
--success: #15803D;              /* in-stock/confirmation ONLY */
--warning: #B45309;
--error: #DC2626;
--whatsapp: #25D366;             /* WhatsApp button ONLY */
--radius-card: 16px; --radius-btn: 999px; (or existing values — pick one set, use everywhere)
```
Colour meaning rules (enforce in code review):
- Red = discount/error only. Green = stock/success/WhatsApp only. Orange = accent only, never discount, never second primary button.
- One sans font family sitewide (existing font). Type scale: H1 32–40px, H2 24–28px, H3 18–20px, body 15–16px, small 13px minimum for readable text. ALL-CAPS only for eyebrows/small labels with letter-spacing; never for product titles/body.
- Container: one max-width for commerce pages, one narrower for reading pages; consistent section spacing rhythm (e.g. 64px desktop / 40px mobile).

**Acceptance:** Tokens defined once; grep shows no stray hard-coded brand colours in components; contrast of body/metadata text ≥ WCAG AA on its background.

## BRAND-02 (P0): One logo, one tagline, favicon

**Problem:** Three logo treatments; tagline hidden; favicon unverified; FAQ logo load shift.

**Exact change:**
1. Use ONE master logo component in header, footer, blog, emails/OG image if in repo: same artwork, same colours (indigo + orange accent), sized responsively. Footer may use monochrome version of the SAME logo, not different typography.
2. Tagline "Step into the right choice" (if confirmed): footer + About + homepage hero subline. If retired, remove everywhere including blog poster.
3. Favicon set from logo mark (16/32/180/apple-touch + manifest icons), theme-color = primary indigo.
4. Reserve logo width/height so header never shifts while loading.
5. Announcement bar (new, slim, indigo bg, white text): "Free shipping over ₹999 · COD available · 7-day easy returns" — only claims that are true; dismissible or static per existing pattern. (Owner confirms shipping fee copy.)

**Acceptance:** Same logo everywhere; tagline consistent or absent; favicon visible; no header layout shift.

## BRAND-03 (P0): Imagery honesty — hero, categories, partners, blog

**Problem:** Unstocked-brand hero/category imagery, boots headline with sneaker image, Shutterstock watermark, seller-designed banners, blog "GRAND OPENING SALE" poster as article image.

**Exact change:**
1. Replace hero slides and category tiles with images of brands/categories actually sold (Campus, Asian, Red Tape, Bata, Sparx, etc.) or licensed unbranded lifestyle footwear images. Headline must match image (boots headline = boots image).
2. Hero copy aligned to positioning, e.g. H1 "Trusted footwear brands at honest prices" + subline with COD/free-shipping/returns + CTA "Shop Men" / "Shop Women". Reduce rotation speed, add pause/controls, or single strong hero (preferred).
3. Remove watermarked Partners image; replace with licensed/owned image or branded indigo graphic pattern.
4. Store/partner headers: templated Zarwinto header (indigo/soft background, store name, city, product count) — sellers do not supply free-form banners. Remove emoji from seller copy display; normalise seller description casing.
5. Blog featured/article images: editorial footwear images (owned/licensed), consistent 16:9 crop, alt text. No sale posters as article art.
6. Product images: white/soft background, consistent 4:5 crop, object-fit contain/cover rule applied uniformly, minimum resolution, no stretched images.

**Acceptance:** No unstocked-brand cues, no watermarks, headline=image match, templated store headers, consistent crops. Missing images reported as OWNER_INPUT_NEEDED with specs, not hotlinked.

## BRAND-04 (P1): One product card everywhere

**Problem:** Five card systems across Featured/Picks/Shop/Search/Store/Related.

**Exact change:** One shared ProductCard component used on homepage Featured, Picks, Shop, Men/Women, Search, Store, Related, blog product links:
```text
- Image 4:5, white/soft bg, consistent crop; wishlist heart top-right (line icon)
- Discount badge top-left: red bg, white text, "{n}% OFF" (only discount colour)
- Brand: slate, uppercase, 12px, letter-spaced
- Title: ink, 15px, max 2 lines, title case (normalise ALL-CAPS display), ellipsis
- Rating row ONLY if real reviews exist (orange stars + count); otherwise omit — never "★ 0"
- Price row: black bold price, grey struck MRP, red "{n}% off" text — same order/format everywhere
- CTA: consistent (whole card clickable; optional indigo outline "View Shoe" — same everywhere or nowhere)
- Hover: subtle lift/shadow, same timing; skeleton state matches card dimensions (no layout shift)
```
Remove orange SAVE pills and green % off. Fix Picks "SHOP NOW" / "35% OFF" overlap as part of this.

**Acceptance:** Same card component on all surfaces (verify Featured, Picks, Shop, Search, Store, Related); discount always red; no overlap; titles title-case.

## BRAND-05 (P1): Buttons, badges, icons, forms hierarchy

**Exact change:**
1. Buttons: Primary = indigo filled, white text (Add to Cart, Shop Now, Search, Subscribe). Secondary = white/outline indigo text. Buy Now = primary style or outlined with accent border — NOT orange filled second primary (owner may keep orange only if Add to Cart becomes secondary; one primary per screen). Danger = red outline. Disabled = grey, clearly inactive.
2. Badges: Discount red; "New" orange; "Featured" indigo; "Bestseller" black only with real data; "In Stock" green text/dot; "Out of Stock" grey struck — never pale salmon low-contrast.
3. Icons: one line-icon set, consistent stroke width/size; orange only for stars; no emoji in Zarwinto UI (empty states, seller copy, search). Google Play badge official asset only.
4. Forms/filters: indigo active pills (keep — already coherent), consistent input radius/border/focus ring (indigo, visible), labels always present.
5. Size selector: UK/India sizes primary ("UK 7"), selected = indigo filled, unavailable = grey struck; link "Size Guide" beside selector.

**Acceptance:** One primary button style per screen; badge/icon rules followed; focus states visible; UK sizes primary.

## BRAND-06 (P1): Voice and copy consistency

**Problem:** Premium/streetwear voice vs honest-price value assortment; inconsistent casing; emoji seller copy.

**Exact change (copy only, owner approves final wording):**
1. Replace premium/drops language: "PREMIUM COLLECTION" → "Trusted Brands, Honest Prices"; "STREET CULTURE" → "Sneakers for Every Day"; "THE LATEST DROPS" → "New Arrivals"; "Join the Sneaker Club" → "Join Zarwinto on WhatsApp/Instagram" (real benefit). "Elevate Your Everyday Walk" may stay only with honest-price subline.
2. Trust strip (keep, standardise wording everywhere): "100% Genuine Footwear · COD Available · Free Shipping Over ₹999 · 7-Day Easy Returns" — identical on home/product/cart/footer.
3. Product/brand display casing normalised (Campus, Red Tape, Sparx — not CAMPUS/Redtape/SPARX in titles). Sentence case for headings except eyebrows.
4. Testimonials: only real, attributable (name, city, product) or remove section until real reviews exist. No generic orange-star blocks without proof.
5. Footer positioning line kept: "India's footwear marketplace for trusted brands at honest prices." Address/phone/email/Instagram consistent everywhere.

**Acceptance:** No premium/drops claims contradicting assortment; trust copy identical sitewide; casing normalised; testimonials real or removed.

## BRAND-07 (P1): Broken polish fixes

**Exact change:**
1. WhatsApp floating button: fixed position with safe margin, never overlaps footer links/content; z-index below modals; label/tooltip "Chat on WhatsApp".
2. Footer Instagram icon not clipped; social icons equal size/spacing.
3. /search: one search bar only; results use shared ProductCard; empty state branded (no emoji), with popular categories/brands links.
4. Header Men/Women links land pre-filtered (or clean /men /women if SEO file implemented); active nav state indigo.
5. Branded 404: logo, indigo CTA "Shop Footwear", links to Men/Women/Categories/Search, returns HTTP 404.
6. Darken pale text: Partners heading gradient, women's collection overlay text, metadata/MRP grey, out-of-stock pill — all pass AA contrast.
7. Loading states: skeletons match final layout dimensions; logo/header reserved space; no content jump.

**Acceptance:** No overlaps/clipping/duplicate search; branded 404; gender nav pre-filtered; contrast pass on listed items.

## BRAND-08 (P2): Page templates alignment

**Exact change:**
1. Informational template (About/FAQ/Shipping/Returns/Size Guide — already consistent) becomes the reference: same H1 style, spacing, link colour, table style (size guide), accordion style (FAQ).
2. Blog index/article: same header/footer, card style aligned to brand (image 16:9, category eyebrow indigo, title ink, meta slate), author byline area.
3. Partners/store: templated headers (BRAND-03), store cards one style, rating only if real.
4. Cart (empty + filled states): brand buttons/badges, trust copy standardised; do not change cart logic.
5. Dark mode: either fully support with tokens (audit all pages) or remove/disable toggle until supported. No half-dark pages.

**Acceptance:** Every public page uses tokens/components above; dark mode complete or absent.

## BRAND-09 (P2): Accessibility and mobile brand pass

**Exact change:**
1. Contrast audit all text/background combos (AA minimum); fix light-grey metadata, white-on-orange/green, small badges.
2. Keyboard focus visible on links/buttons/filters/size selector; selected states not colour-only (add check/bold/underline).
3. Mobile 360–430px: hero text readable, cards 2-column without overlap, sticky Add to Cart/Buy bar branded and not covering content, WhatsApp button safe position, tap targets ≥44px.
4. Reduced-motion respect for hero rotation/animations.

**Acceptance:** Mobile screenshots/report for home/shop/product; contrast + focus checks listed pass/fail with fixes.

---

## Final brand QA checklist
- [ ] One logo + tagline + favicon everywhere; announcement bar true claims only.
- [ ] Tokens used; red=discount, green=stock, orange=accent only.
- [ ] No unstocked-brand imagery, no watermarks, headline=image match.
- [ ] One ProductCard on Featured/Picks/Shop/Search/Store/Related.
- [ ] One primary button per screen; badge/icon/form rules followed; UK sizes.
- [ ] Voice = honest-price marketplace; trust copy identical; testimonials real or removed.
- [ ] No overlaps/clipping/duplicate search; branded 404; gender nav works.
- [ ] Desktop + mobile checked; contrast/focus pass; report with files changed + OWNER_INPUT_NEEDED list.

**Out of scope:** admin/seller dashboard, checkout/payment logic, prices, URLs/SEO metadata, catalogue additions, Kids launch, logo redesign (use owner-supplied master logo).
