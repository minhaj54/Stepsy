# Zarwinto Website Fixes — Implementation Brief for Cursor / AI Coding Tool

**Website:** https://www.zarwinto.com/
**Prepared:** 29 December 2026
**Source:** CEO audit of the live website (homepage, `/shop`, search, 3 product pages, cart, `/returns`, `/shipping`, `/faq`, `/privacy`, `/terms`, `/partners`, `/blog`, Instagram link)
**Goal:** Fix trust and conversion leaks only. This is NOT a redesign.

---

## 0. READ THIS FIRST — RULES FOR THE AI TOOL

You are fixing an existing, live e-commerce website. Follow these rules for every task in this file:

1. **Work one fix at a time, in the order given (FIX-01, FIX-02, ...).** Finish, test, and report one fix before starting the next.
2. **Do not disturb anything else.** No redesign, no new theme, no framework migration, no renaming of routes/URLs, no changes to auth, admin panel, seller dashboard, payment gateway logic, order logic, or database schema — unless a fix below explicitly says so.
3. **Preserve existing behaviour** that is not mentioned in a fix: search, filters, sort, wishlist, cart, checkout, login, dark mode, product URLs, SEO metadata.
4. **First, inspect the codebase** and tell the owner: framework/stack, where homepage, shop, product, cart, policy pages, header/footer, and product data live. Then start FIX-01.
5. **Never invent business facts.** Do not invent: COD availability, GSTIN, company legal name, support email, founder names/photos, seller authorisations, reviews, ratings, stock counts, delivery partners, or discounts. Where this file says `OWNER_INPUT_NEEDED`, stop that sub-part, leave a clearly marked TODO in code/report, and continue with the rest.
6. **Never fake trust signals.** No fake reviews, no fake "verified buyer" labels, no fake stock counts, no brand names/logos for brands with zero products, no watermarked stock images presented as real sellers/products.
7. **One source of truth:** shipping threshold, shipping fee, return window, and support contact must each be defined ONCE (config/constants/CMS settings — use whatever pattern the codebase already has) and reused everywhere. No hard-coded copies in multiple components.
8. **After each fix:** run the project's existing build/lint/tests if available, check the affected pages on desktop AND mobile width, and report: files changed, what changed, how you verified it, anything left as TODO.
9. **If a fix conflicts with how the codebase actually works,** stop, explain the conflict in simple words, and ask the owner. Do not silently choose a different approach.
10. **Keep copy in simple English.** Short sentences. Indian customer. Prices in ₹.

### Owner decisions (confirm/edit BEFORE starting; defaults are the CEO recommendation)

```text
FREE_SHIPPING_THRESHOLD = ₹999        # CEO default. Homepage currently says ₹1,500, /shipping says ₹999.
SHIPPING_FEE_BELOW_THRESHOLD = ₹49    # As already stated on /shipping.
DELIVERY_TIME_PROMISE = 5-7 days      # Product pages showed 3-5 Jan 2027 from 29 Dec. Do NOT call this "Express".
RETURN_POLICY = OWNER_CONFIRM         # Choose Option A or B in FIX-02 before coding FIX-02.
COD_AVAILABLE = OWNER_CONFIRM         # true/false. Do not guess. See FIX-04.
SUPPORT_EMAIL = OWNER_INPUT_NEEDED    # Domain email, e.g. support@zarwinto.com. Currently a Gmail address is shown.
LEGAL_ENTITY_NAME / GSTIN = OWNER_INPUT_NEEDED
FOUNDER_NAMES_AND_PHOTOS = OWNER_INPUT_NEEDED
```

If the owner has not confirmed a value, implement everything that does not depend on it, and list the blocked part in your report.

---

## FIX-01 (P0 — Critical): One shipping rule, everywhere

**Problem found:** Four different answers on the live site:
- Homepage: "Free shipping on orders over ₹1500"
- `/shipping`: "Orders above ₹999 — FREE; Orders below ₹999 — ₹49"
- Product pages: "Free Express Delivery" unconditionally (even for a ₹678 shoe)
- Cart: "Shipping calculated at checkout"

**Exact change:**
1. Create/use one config: `FREE_SHIPPING_THRESHOLD` (default ₹999) and `SHIPPING_FEE` (₹49).
2. Homepage trust strip: `Free Shipping — On orders over ₹999` (value from config).
3. Product page delivery block must be conditional on product price:
   - If price ≥ threshold: `Free delivery · Estimated delivery in 5-7 days`
   - If price < threshold: `Delivery ₹49 · Free on orders over ₹999 · Estimated delivery in 5-7 days`
4. Cart: show shipping estimate line (₹0 if subtotal ≥ threshold, else ₹49), include it in the total, and show progress text: `Add ₹X more for FREE shipping` (hide when already free).
5. `/shipping` page, FAQ, footer, announcement bar (FIX-06): same numbers, from the same config.
6. Remove the word "Express" from delivery claims everywhere unless delivery is genuinely 1-2 days. Use "Delivery" / "Fast delivery" only if true.

**Do not:** change actual checkout shipping calculation logic beyond making it match this same rule. If checkout calculates differently, report it before changing payment/checkout code.

**Acceptance criteria:**
- [ ] Searching the codebase/content for "1500", "1,500", "999", "49" (shipping context) shows one consistent rule.
- [ ] A product under ₹999 never says "Free delivery" without the condition.
- [ ] Cart total = subtotal + shipping estimate, and the free-shipping progress message is correct for subtotals below and above ₹999.

---

## FIX-02 (P0 — Critical): One honest returns/exchange rule

**Problem found:** Homepage/product pages promise "7-Day Returns / Free Returns", but `/returns` says sale items are exchange-only — while almost every product carries a SALE badge. Refund timing also differs between pages.

**Owner must choose ONE option first:**

**Option A (CEO recommendation — trust first):** 7-day easy returns AND size exchange on all products, including sale items. Refund to original payment method within 5-7 business days after inspection.
- Copy everywhere: `7-Day Easy Returns — Size exchange or refund, no questions on size`

**Option B (margin protection):** 7-day size exchange on all products including sale items; refund only for damaged/wrong/defective items.
- Copy everywhere: `7-Day Size Exchange — Easy exchange if the size doesn't fit`
- Every product page must also show near the price/CTA: `Sale item: size exchange available · Refund for damaged/wrong item`
- The words "Free Returns" / "Easy Returns" must be removed everywhere.

**Exact change (either option):**
1. One config: `RETURN_WINDOW_DAYS = 7`, refund timeline text defined once.
2. Homepage, product pages, cart, `/returns`, FAQ: identical policy wording.
3. `/returns` page must state clearly: window (7 days from delivery), condition of shoes (unused, tags/box), how to start a return/exchange (WhatsApp/email steps), who pays return shipping, refund/exchange timeline.
4. No page may promise more than the policy page allows.

**Acceptance criteria:**
- [ ] A customer reading only the product page and only `/returns` gets the same answer.
- [ ] No "free returns" claim remains if Option B is chosen.

---

## FIX-03 (P0 — Critical): Remove phantom brands; prove authenticity honestly

**Problem found:** Brand filter lists Nike, Adidas, Puma, but searching "Nike" returns 0 products. Unknown brand names (AeroStride, ApexCraft, UrbanFlex, Velocity, StrideX, KickZone, SoleMate, TrendStep, MetroWalk, StyleStep, FootFlex, WalkEasy) appear in filters/popular searches. Product pages claim "100% genuine or money back" with no proof. Sampled discounts were 48-67% off high MRPs (e.g. ₹1,319 vs ₹3,849; ₹1,999 vs ₹5,999) with zero reviews.

**Exact change:**
1. Brand filter, brand sections, and popular-search suggestions must be generated from brands that actually have ≥1 live product. A brand with 0 products must never appear. (Do not hard-code a brand list.)
2. Check that every brand in the filter matches product data exactly (e.g. Bacca Bucci products exist but Bacca Bucci was missing from the filter — fix the data mapping, do not delete products).
3. Homepage "Featured Footwear Brands": show only stocked brands (currently real ones include Campus, Asian, Red Tape, Bata, Sparx — verify from data, do not hard-code from this file).
4. Authenticity block on product pages — replace unverifiable claims with verifiable ones:
   - Keep: seller name + "Verified store" only if seller verification actually happens.
   - Add (only if true — owner to confirm): `GST invoice with every order`, `Checked before dispatch`, manufacturer/marketed-by details (already present on some products — make it present on all).
   - If "authorised retailer" is claimed by a seller, either show proof or remove the claim. `OWNER_INPUT_NEEDED` for proof.
5. Discount display: show discount % on cards and product pages (e.g. `66% OFF`) consistently, computed from MRP and price. Do not change prices/MRPs in data. If MRP data is wrong, report examples to the owner instead of editing data silently.

**Do not:** add Nike/Adidas/Puma products, logos, or imagery. Do not delete unknown-brand products without owner approval — only hide empty brands from filters/suggestions and report the unknown-brand list.

**Acceptance criteria:**
- [ ] Every brand in the filter returns ≥1 product when clicked.
- [ ] Searching a non-stocked brand shows a helpful empty state (see FIX-10), not fake suggestions.
- [ ] No authenticity claim on the site that the owner cannot prove.

---

## FIX-04 (P0 — Critical): Make COD / payment options clear

**Problem found:** COD is not mentioned on homepage, product pages, cart, or FAQ payment answer (cards/UPI/net-banking/wallets only). COD availability could not be verified without checkout.

**Exact change:**
1. First inspect the codebase/payment config and report to the owner whether COD is actually enabled at checkout. `OWNER_CONFIRM` the answer.
2. If COD is enabled: add `Cash on Delivery available` badge/text in: announcement bar or hero trust strip, product page (near CTA), cart, and FAQ.
3. If COD is NOT enabled: do not show any COD badge. Instead show payment reassurance near CTA/cart: `Secure UPI & card payments` and add to FAQ: `Do you offer Cash on Delivery? — Currently we accept prepaid orders via UPI, cards and net-banking.` Report to owner that enabling COD is a business decision pending.
4. Payment icons/text in cart and footer must match payment methods actually accepted.

**Acceptance criteria:**
- [ ] A customer knows before checkout whether COD exists.
- [ ] No payment method is advertised that checkout does not accept.

---

## FIX-05 (P0 — Critical): Hide zero ratings/reviews; no fake social proof

**Problem found:** Search cards show "★ 0". All 3 sampled product pages show "Customer Reviews (0) — No reviews yet" plus an open "Write a Review" form. Homepage shows 3 "Verified Buyer" testimonials with initials avatars, no product/date/city/order proof (one initials mismatch: "Priya Sharma" shown as "PR").

**Exact change:**
1. If review count = 0: hide star rating and review count completely on cards, search results, and product pages. Never render "★ 0".
2. If review count > 0: show average rating + count, e.g. `★ 4.5 (12)`.
3. Product page with 0 reviews: show `No reviews yet. Be the first to review after your order.` Hide the write-review form for users who have not ordered, if the system supports that check; otherwise keep the form but require login (report current behaviour first).
4. Homepage testimonials: either (a) link each to a real product/order with name + city + product, or (b) remove the "Verified Buyer" label and initials avatars. Fix the initials mismatch. `OWNER_INPUT_NEEDED` for real testimonial proof. Do not write new testimonials.

**Acceptance criteria:**
- [ ] "★ 0" appears nowhere on the site.
- [ ] No "Verified Buyer" claim without verification.

---

## FIX-06 (P1 — High): Homepage hero that sells in 5 seconds

**Problem found:** 4-slide auto-rotating hero ("UNISEX ELEGANCE" with a floral stiletto image, "STREET CULTURE", "TIMELESS CLASSICS", "OUTDOOR ADVENTURE" with a trainer image, not boots). No price, brand, COD, or delivery promise. Generic CTAs. No announcement bar.

**Exact change:**
1. Add a slim announcement bar above the header (dismissible not required):
   - If COD enabled: `Free shipping over ₹999 · Cash on Delivery available · 7-Day Size Exchange` (use FIX-01/02/04 final wording)
   - If COD not enabled: `Free shipping over ₹999 · 7-Day Size Exchange · 100% Authentic Brands`
2. Replace auto-rotating carousel with ONE static hero (keep existing design style/colours; do not redesign the page):
   - Headline (use exactly, owner may edit): `Trusted Branded Footwear, Honest Prices`
   - Sub-line: `Campus, Asian, Red Tape, Bata & more — starting at ₹449` (verify starting price from live product data; use the real minimum, do not hard-code ₹449 if data differs)
   - Primary CTA: `Shop Bestsellers` → shop page sorted by popularity/bestselling (or `/shop` if no such sort exists)
   - Secondary CTA: `Shop Men` and `Shop Women` (use "Men/Women" wording everywhere — see FIX-12)
   - Hero image: real stocked product(s) only. No stiletto for "unisex", no trainer for "boots", no premium-brand imagery we do not sell.
3. Keep the 4 trust points directly under the hero, with corrected copy from FIX-01/02/03/04.
4. "Step Into Your Favorites" section currently repeats Featured products: either show different products (e.g. newest, or under ₹999) with a matching heading, or remove the duplicate section. Do not show the same product twice on the homepage.

**Do not:** change homepage sections below this except duplicate-product removal and copy corrections from other fixes.

**Acceptance criteria:**
- [ ] First screen answers: what we sell, which brands, from what price, shipping/COD/returns promise, one clear CTA.
- [ ] No auto-rotating hero; no mismatched imagery; no duplicate products on homepage.

---

## FIX-07 (P1 — High): India-first sizes and a correct size guide

**Problem found:** Sizes are US-only. Size guide starts at US 6 / UK 5.5 but a product sells US 4. No half sizes, no fit advice. FAQ says "(UK/US/UK)" and advises sizing up half a size that is not sold.

**Exact change:**
1. Display sizes as UK/India size primary, US secondary. Example button label: `UK 8` with `US 9` small below, or `UK 8 / US 9`. Use a standard conversion table defined once in code. Do not change stored size data or order data — display layer only, unless the owner approves a data migration.
2. Size guide modal must cover every size sold on the site (including the smallest, e.g. US 4) with columns: UK/India, US, EU, foot length in cm.
3. Add fit line on product pages: `Between sizes? Choose the bigger size.` Remove any advice about half sizes if half sizes are not sold.
4. Fix FAQ size answer: correct "(UK/US/UK)" typo and match the new display.
5. Out-of-stock sizes: visibly disabled with strikethrough/grey, not clickable. Missing sizes in a sequence (e.g. no US 5 between 4 and 6) should show as unavailable rather than disappearing, if data allows.

**Acceptance criteria:**
- [ ] Every selectable size shows UK/India size.
- [ ] Size guide covers 100% of sizes sold.
- [ ] Cart/order still records the correct size (test one add-to-cart per size type).

---

## FIX-08 (P1 — High): Honest stock, clean product images, clean seller pages

**Problem found:** "10 left" appears for almost every size/product (looks seeded). One product thumbnail was blank/grey. Images load late/blank (skeleton/empty cards). `/partners` shows 4 stores, one seller banner has a visible "shutterstock" watermark, one store (KS Footwear) has blank banner/logo. Colour shown as "Default". Related products mismatched (women's shoes on a men's product).

**Exact change:**
1. Stock display rule: show `Only X left` ONLY when real stock for that size is ≤5. Otherwise show nothing (or `In stock`). Never show a default/seeded number. First report to owner where stock numbers come from; if they are defaults, hide counts until real inventory exists.
2. Image fallback: any product/seller image that fails to load must show a clean branded placeholder (logo/initials on brand colour), never a blank/grey box or broken icon.
3. Remove/replace the watermarked seller banner and blank seller banner/logo with the placeholder from step 2. Do not use stock photos with watermarks anywhere.
4. Colour "Default": hide the colour selector when there is only one/default colour; show real colour names when data has them. Report products missing colour data; do not invent colours.
5. Related products: same gender first, then same category, then same brand. Never show women's products as related on a men's product page (and vice versa) unless product is genuinely unisex.
6. Image loading: use proper lazy-loading below the fold and reserved aspect-ratio space so cards do not jump/blank. Do not change image files themselves.

**Acceptance criteria:**
- [ ] No repeated identical stock count across unrelated products.
- [ ] No blank/broken/watermarked image anywhere on homepage, shop, product, partners pages.
- [ ] Related products match gender + category.

---

## FIX-09 (P1 — High): Trust identity — About, contact, legal basics

**Problem found:** Footer shows a Gmail address, Sharda Launchpad address, WhatsApp number, "© 2026 Zarwinto Inc." No About page, no founder names/photos (story hidden in blog), no legal entity/GSTIN/grievance details found, no support hours. Privacy/terms exist but read as generic templates (GDPR framing) and terms shift responsibility to partner stores, conflicting with "100% verified / money back" marketing.

**Exact change:**
1. Create `/about` page (reuse existing page layout/styles): what Zarwinto is, why footwear-only, how sellers are verified (only true statements), Sharda Launchpad incubation, founder names/photos `OWNER_INPUT_NEEDED`, real early metrics only if owner approves publishing them. Link "About Us" in footer and header/nav if space allows.
2. Footer contact block: domain support email `OWNER_INPUT_NEEDED` (replace Gmail once provided), WhatsApp number (keep existing +91 79823 69183 if owner confirms), address (keep), support hours `OWNER_INPUT_NEEDED` (e.g. Mon-Sat, 10am-7pm).
3. Footer legal line: correct legal entity name `OWNER_INPUT_NEEDED`; add GSTIN/grievance officer only when owner provides them. Do not invent. Fix "Zarwinto Inc." if that is not the legal name.
4. Terms/privacy: remove GDPR-specific framing if the store serves India only; align marketplace-responsibility wording with the authenticity/returns promises actually made (FIX-02/03). Flag legal wording changes to the owner for approval before publishing — do not silently rewrite legal text.
5. Social links: Instagram link must go to the real @zarwinto profile. Add only social profiles that actually exist. WhatsApp click-to-chat link using the confirmed number.

**Acceptance criteria:**
- [ ] A new visitor can find: who runs Zarwinto, where they are, how to contact them, and the About story in ≤2 clicks.
- [ ] No invented legal details; TODOs clearly reported.

---

## FIX-10 (P2 — Medium): Shop/search discovery friction

**Problem found:** `/shop` shows 9 products/page with pagination to ~page 17 (~139 products), no total count, filter sidebar much taller than the grid leaving large blank space, keyword-stuffed product titles, no discount % on cards, empty search suggests unknown brands.

**Exact change:**
1. Show 24 products per page (keep pagination). Show result count: `139 products` / `X products found` (real count from data).
2. Filter sidebar: sticky on desktop with its own scroll if taller than viewport; on mobile, filters behind a `Filters` button/drawer. No large blank area beside the grid.
3. Product cards: brand, clean short title, price, MRP strikethrough, discount % badge, rating only if reviews > 0 (FIX-05). Keep existing card design.
4. Product titles: display title should be short (brand + model + type, e.g. `Campus OG-29 Men's Sneakers`). Long keyword text belongs in description, not title. Implement as display cleanup or data fix — first show owner 10 before/after examples and get approval before any bulk data change. Do not change product URLs/slugs.
5. Empty search state: `No products found for "X"` + buttons to Shop All / Men / Women + popular searches from real stocked brands/categories only.
6. Category cleanup: "Crocs" is a brand, not a category — rename to the correct category for those products (e.g. `Clogs & Slides`) after checking the products; rename/hide "Others" (map products to real categories or hide the category if empty). Keep old category URLs redirecting if they change. `OWNER_CONFIRM` before renaming categories with live products.

**Acceptance criteria:**
- [ ] Shop page shows count, 24/page, no blank sidebar gap, filters usable on mobile.
- [ ] No card shows ★0; every card shows discount % when MRP > price.
- [ ] Empty search never suggests a brand with 0 products.

---

## FIX-11 (P2 — Medium): Cart reassurance and mobile buying bar

**Problem found:** Cart shows subtotal/total excluding shipping, no savings total, no COD/returns reassurance, no free-shipping progress. No sticky Add to Cart/Buy Now on product pages when scrolling. No floating WhatsApp help button.

**Exact change:**
1. Cart summary: `Subtotal`, `You save ₹X (Y%)` vs total MRP, `Shipping ₹49 / FREE`, `Total` including shipping, free-shipping progress (FIX-01), and one reassurance line using final policy wording (returns/exchange + payment/COD from FIX-02/04).
2. Product page mobile: sticky bottom bar with price + `Add to Cart` (and size selector prompt if size not chosen). Desktop: sticky bar optional; do not cover content.
3. Floating WhatsApp button (bottom-right, above sticky bar on mobile) linking to `https://wa.me/917982369183` with prefilled text `Hi Zarwinto, I need help with a product.` — only if owner confirms this number is for customer support.
4. Buy Now / Add to Cart behaviour otherwise unchanged.

**Acceptance criteria:**
- [ ] Cart total never surprises: shipping visible before checkout.
- [ ] On mobile product page, price + Add to Cart always reachable without scrolling up.

---

## FIX-12 (P2 — Medium): Copy, naming, and positioning consistency

**Problem found:** "Male/Female" nav vs "Men's/Women's" elsewhere; "premium/luxury/elite" copy vs ₹449-₹1,999 mass-market range; typos ("warking", "(UK/US/UK)"); "Express" for 5-7 day delivery.

**Exact change:**
1. Use `Men` / `Women` everywhere (nav, filters, headings, URLs' visible labels). Do not break existing URLs (`/shop?gender=male` may stay internally).
2. Positioning copy: replace "premium/luxury/elite marketplace" claims with honest positioning: `India's footwear marketplace for trusted brands at honest prices.` Keep design premium; words must match the actual range.
3. Fix known typos: "warking" → "walking", "(UK/US/UK)" → correct size wording, colour "Default" (FIX-08). Then do a full spelling pass on homepage, shop, product template, cart, policies, FAQ, footer — report every text change in a list for owner approval.
4. Search placeholder and headings: keep simple English, e.g. `Search sneakers, boots, brands...` is fine.

**Acceptance criteria:**
- [ ] No "Male/Female", "luxury/elite" (unless product truly is), "Express delivery" (unless 1-2 days), or known typos remain in customer-facing copy.

---

## FINAL QA CHECKLIST (run after all fixes)

Test as a new customer, desktop + mobile width, logged out if possible:

- [ ] Homepage first screen: brands, starting price, shipping/COD/returns, CTA — clear in 5 seconds.
- [ ] Announcement bar, hero, trust strip, product page, cart, `/shipping`, `/returns`, FAQ all state the SAME shipping and returns rules.
- [ ] Every brand filter returns products; Nike/Adidas/Puma absent unless stocked.
- [ ] No "★ 0", no fake verified testimonials, no repeated "10 left", no blank/watermarked images.
- [ ] Product page: UK size primary, size guide covers all sizes, delivery cost correct for price, COD/payment clear, related products same gender.
- [ ] Cart: savings, shipping, total, free-shipping progress, reassurance line correct below and above ₹999.
- [ ] Add to cart, remove from cart, wishlist, search (found + not found), filters, sort, pagination still work.
- [ ] About page, footer contact, Instagram/WhatsApp links work.
- [ ] Build/lint/tests pass; no console errors on homepage, shop, product, cart.
- [ ] Report to owner: fixes completed, files changed, TODOs waiting on owner input (COD, email, legal details, founder photos, testimonial proof), and anything you intentionally did not change.

## Out of scope (do NOT do without separate owner approval)

- Redesign, new theme, new logo, framework/database migration
- Changing prices, MRPs, product data in bulk, or deleting products/sellers
- Enabling COD, changing payment gateway, or checkout logic beyond FIX-01/04 display alignment
- Writing reviews/testimonials, adding brands, or launching ads/analytics changes
- Publishing legal text changes without owner approval

---

**Owner note (Minhaj):** Confirm the decisions in Section 0 first — especially shipping threshold, returns Option A/B, and COD yes/no. Then give this file to Cursor and say: "Follow this file exactly, one fix at a time, starting with FIX-01. Do not change anything outside this file."
