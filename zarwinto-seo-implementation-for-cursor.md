# Zarwinto Professional SEO Implementation Brief for Cursor / AI Coding Tool

**Website:** https://www.zarwinto.com/
**SEO audit date:** 30 December 2026 (desktop, logged-in admin view; meta/canonical/schema source, Search Console, backlinks and Core Web Vitals could not be verified from the browser view)
**Goal:** Make every important page indexable, understandable and rankable on Google for footwear searches in India — so that when India searches for footwear, Zarwinto is known. No one can guarantee #1 ranking; this brief builds the technical, content and authority foundation professional SEO requires.

---

## 0. RULES — READ FIRST

1. **SEO only.** Do not redesign, do not change checkout/payment/cart logic, auth, admin, seller dashboard, prices, or business policies. If an SEO task needs a business fact, stop that sub-part and report `OWNER_INPUT_NEEDED`.
2. **Work one task at a time, in order (SEO-01, SEO-02, ...).** Test and report each before the next: files changed, example URLs before/after, how verified, TODOs.
3. **Do not break existing URLs.** Any slug/URL change requires a permanent 301 redirect from old to new, tested. Never change product IDs/SKUs.
4. **Never fake SEO signals.** No fake reviews/ratings in schema, no keyword stuffing, no doorway pages, no hidden text, no copied competitor/manufacturer descriptions presented as unique, no inflated customer/rating claims.
5. **One source of truth** for: host (www), brand names, category names, price, stock/availability, shipping fee/threshold, returns window. Grid, product page, schema, sitemap and Merchant feed must read the same values.
6. **Server-render SEO elements.** Title, meta description, canonical, robots, Open Graph, JSON-LD, H1 and main product/category content must be present in the initial HTML (SSR/prerender), not only after client-side JavaScript.
7. After each task run existing build/lint/tests and verify on desktop + mobile width, logged out where possible.

### Owner inputs needed (confirm before / during implementation)
```text
GOOGLE_SEARCH_CONSOLE_ACCESS = OWNER_INPUT_NEEDED   # verify property, submit sitemap, monitor coverage
GOOGLE_BUSINESS_PROFILE = OWNER_INPUT_NEEDED        # exists? exact name/address/phone
LEGAL_ENTITY_NAME / GSTIN = OWNER_INPUT_NEEDED
DOMAIN_SUPPORT_EMAIL = OWNER_INPUT_NEEDED           # replace Gmail in footer/schema
FOUNDER_NAMES_BIOS_PHOTOS = OWNER_INPUT_NEEDED      # About page currently has placeholder text
SHIPPING_FEE_BELOW_999 = CONFIRM                    # audit saw ₹99 on /shipping+FAQ (was ₹49 earlier) — one value everywhere
PRICE_SOURCE_OF_TRUTH = CONFIRM                     # grid vs product page prices differ (see SEO-05)
TARGET_CITIES = Delhi NCR first, India-wide shipping (confirm)
```

### Audit evidence summary (what Google sees today)
- Sitemap exists (164 URLs: 145 products, 3 blog, 4 stores, 12 static) but every `<loc>` is non-www while the site serves www — every sitemap URL redirects. Robots.txt declares the non-www sitemap.
- Robots bug: separate `User-Agent: Googlebot` group means /cart, /checkout, /account/*, /store/*/manage/* disallows in the `*` group do NOT apply to Googlebot.
- No clean landing pages: `/men` is a 404-style page; men/women/category exist only as `/shop?gender=male`, `/shop?category=sneakers&gender=male` with identical title "Shop Footwear Online | Sneakers, Boots, Loafers - Zarwinto" and identical H1 "Zarwinto Footwear Catalog", no intro copy. Brand filter does not change URL at all — brand pages cannot rank.
- Generic title "Zarwinto - Footwear Marketplace" on /faq, store pages and 404. Homepage has no H1 (hero is H2). /search is in the sitemap; /about is not. Static lastmod = fetch time (fake freshness).
- Product title pattern exists ("BRISK Black Men's Sneakers | Campus - Buy Online at Best Price") and search engines show Product/Offer data, but names/slugs are dirty: all-caps, 90+ char keyword slugs, code-only names (MERCY_098, /product/sleeper), typos ("warking", "Everday"). Prices differ between grid and product page (BRISK ₹1,269 vs ₹999; ZOE PLUS ₹719 vs ₹659).
- Brand taxonomy split: "Red Tape" vs "Redtape"; stocked brands (Bacca Bucci, Khadim, Metro) missing from filters; categories include "Crocs" and "Others".
- About page claims (10,000+ customers, 500+ styles, 50+ stores, 4.8★) conflict with reality (4 stores, products with no reviews) and founder bios are placeholder text. Blog has only 3 articles, no authors, no internal links to products/categories.

---

## SEO-01 (P0): Verify the invisible layer first (source audit)

**Problem:** Meta description, canonical, robots meta, OG/Twitter and JSON-LD could not be verified from rendered view. Do not assume they exist or are correct.

**Exact change:**
1. Inspect source/templates for every page type: home, shop, category/gender query, search, product, store, partners, about, faq, blog index/article, shipping, returns, size-guide, terms, privacy, 404.
2. Produce a table in your report: URL → title, meta description, canonical, robots, OG title/description/image, JSON-LD types present. Flag missing/duplicate/generic.
3. Confirm title/meta/H1/main content are in initial HTML without JavaScript (view-source / curl). If client-rendered only, implement SSR/prerender for SEO elements using the framework's existing pattern.
4. Verify HTTP status codes: real 404 returns 404 (not 200 soft-404), non-www → www is 301, trailing-slash normalisation is 301, old product slugs (if any) 301.

**Acceptance:** Source table delivered; every template's SEO elements known; SSR confirmed or fixed; status codes correct.

## SEO-02 (P0): One host, correct robots.txt, clean sitemap

**Exact change:**
1. Canonical host = `https://www.zarwinto.com`. Robots sitemap line, every sitemap `<loc>`, canonicals, internal links, OG URLs and schema URLs must use www exactly.
2. Rewrite robots.txt (keep existing protections, fix Googlebot group):
```text
User-agent: *
Allow: /
Disallow: /api/
Disallow: /admin/
Disallow: /account/
Disallow: /cart
Disallow: /checkout
Disallow: /store/*/manage/
Disallow: /search
Disallow: /*?*sort=
Disallow: /*?*filter=

Sitemap: https://www.zarwinto.com/sitemap.xml
```
Adjust parameter names to the real codebase; do not block CSS/JS/images. Remove the separate Googlebot group unless it repeats every disallow.
3. Sitemap: include only indexable 200 URLs — home, shop, new landing pages (SEO-04), products (in-stock + temporarily out-of-stock with content), brands, stores, blog articles, about, faq, shipping, returns, size-guide, partners. Exclude /search, cart, checkout, account, admin, filter/sort/search-result URLs. Add /about.
4. `<lastmod>` = real last-modified date of that page/product only. Never generate at request time.
5. Split sitemap by type if it grows (products, categories/brands, blog, static) with a sitemap index. Keep single file while <1,000 URLs if simpler.
6. Reconcile product counts: sitemap products vs shop count vs partner-store totals must agree; report inactive/out-of-stock handling.

**Acceptance:** No sitemap URL redirects; robots blocks private/search URLs for Googlebot too; sitemap submitted in Search Console (owner) with no errors.

## SEO-03 (P0): Unique title + meta description + H1 for every page type

**Rules for all titles/metas:**
- Title: 50–60 characters where possible, primary keyword first, brand "Zarwinto" at end, unique per page. No keyword stuffing, no ALL CAPS.
- Meta description: 140–160 characters, unique, benefit + trust hook (COD, free shipping ₹999+, 7-day easy returns — only if true), clear call to action.
- Exactly one H1 per page, matching search intent, different from title but consistent.
- Canonical self-referencing on every indexable page; OG/Twitter mirror title/description with a real product/brand image.

**Templates (adapt with real data; owner approves final copy):**
```text
HOME
Title: Buy Shoes Online in India – Sneakers & Footwear | Zarwinto
Meta: Shop trusted branded footwear online at Zarwinto – sneakers, sports, casual & formal shoes for men and women. COD available, free shipping over ₹999, 7-day easy returns.
H1: Buy Footwear Online in India (visible or hero-integrated; hero headline becomes H1 or a real H1 is added above fold)

SHOP
Title: Shop Footwear Online – Men & Women Shoes | Zarwinto
Meta: Browse 145+ footwear styles from Campus, Asian, Red Tape, Bata & more. Honest prices, COD, free shipping over ₹999 and 7-day easy returns at Zarwinto. (product count from data)

MEN / WOMEN (new clean pages, SEO-04)
Title: Men's Shoes Online – Sneakers, Sports & Formal | Zarwinto
Meta: Shop men's footwear online in India – sneakers, running, casual and formal shoes from trusted brands. COD available, free shipping over ₹999, easy size exchange.

CATEGORY (e.g. Men's Sneakers)
Title: Men's Sneakers Online in India – Best Prices | Zarwinto
Meta: Buy men's sneakers online from Campus, Asian, Red Tape & more. Right-size help, COD, free shipping over ₹999 and 7-day easy returns at Zarwinto.
H1: Men's Sneakers

BRAND (e.g. Campus)
Title: Campus Shoes Online – Sneakers & Sports Shoes | Zarwinto
Meta: Shop original Campus shoes online at Zarwinto – men's and women's sneakers, running and walking shoes with COD, free shipping over ₹999 and easy returns.
H1: Campus Shoes

BRAND + CATEGORY (only if enough products, SEO-04)
Title: Campus Men's Sneakers Online in India | Zarwinto

PRICE PAGE (only if enough products)
Title: Shoes Under ₹999 Online – Men & Women | Zarwinto

PRODUCT
Title: {Brand} {Model} {Colour} {Gender} {Category} – Buy Online | Zarwinto
Example: Campus BRISK Black Men's Sneakers – Buy Online | Zarwinto
Meta: Buy {Brand} {Model} {gender} {category} online at ₹{price} (MRP ₹{mrp}). {Key benefit: cushioning/sole/upper}. COD available, free shipping over ₹999, 7-day easy returns.
H1: {Brand} {Model} {Colour} {Gender} {Category}
(Remove "Buy Online at Best Price" boilerplate; never claim best price unless proven.)

STORE
Title: {Store Name} – Footwear Store in {City} | Zarwinto
Meta: Shop footwear from {Store Name}, {City} on Zarwinto – {categories/brands}. COD, free shipping over ₹999 and 7-day easy returns.

FAQ / ABOUT / SHIPPING / RETURNS / SIZE GUIDE / BLOG
Unique titles with Zarwinto suffix; FAQ title must not be the generic default.
Example FAQ Title: FAQs – Shipping, COD, Returns & Sizing | Zarwinto
```

**Exact change:** Implement templates in code with data fields (brand, model, colour, gender, category, price, MRP, city, counts) — not hard-coded per page. Add admin/CMS override fields (seoTitle, seoDescription) for homepage, categories, brands and top products. Fix generic titles on /faq, store pages, 404. Homepage gets one H1.

**Acceptance:** Every indexable URL has unique title/meta/H1/canonical/OG in initial HTML; no generic default title remains; title/meta lengths within guidance; examples reported for each template.

## SEO-04 (P1): Clean landing-page architecture (the money pages)

**Problem:** Searches like "men's sneakers", "women's walking shoes", "Campus shoes", "shoes under ₹999" have no Zarwinto landing page to rank. Query/filter URLs share one title/H1 and brand filters have no URL.

**Exact change — create clean, indexable routes (reuse existing shop grid/design; this is routing + content, not redesign):**
```text
/men                         /women
/men/sneakers                /women/sneakers
/men/sports-shoes            /women/walking-shoes
/men/casual-shoes            /women/casual-shoes
/men/formal-shoes            /women/formal-shoes
/men/boots                   (only categories with real stock)
/brands                      /brands/campus, /brands/asian, /brands/red-tape, /brands/bata, ...
/brands/campus/men-sneakers  (brand+category ONLY if ≥8 live products)
/shoes-under-999             /shoes-under-1499   (only if ≥12 live products each)
/shop                        (all footwear hub)
```
Rules:
1. Each landing page: unique title/meta/H1 (SEO-03), 80–150 words unique intro copy (what's included, brands, price range from data, size help, COD/returns), product grid (server-rendered first page), breadcrumbs, internal links to related categories/brands/guides, 3–5 FAQs specific to that page with FAQ schema only if visible on page.
2. Minimum threshold: do not index a landing page with <8 live products — keep it noindex or do not create it until catalogue grows. No doorway/thin pages.
3. Old query URLs (`/shop?gender=male`, `?category=sneakers&gender=male`) 301-redirect to the clean equivalents. Footer/header/category tiles link to clean URLs.
4. Facets (size, colour, sort, price filter, search) stay usable but non-indexable: canonical to the clean parent landing page and/or noindex,follow; never in sitemap. Pagination: crawlable links (`?page=2` or `/page/2`) with self-canonical per page and unique-ish title suffix "– Page 2"; products must also be discoverable via sitemap + internal links, not pagination buttons only.
5. Brand taxonomy first: merge Red Tape/Redtape into one brand, add stocked brands missing from filters (Bacca Bucci, Khadim, Metro, etc. — from data), rename "Crocs" category to "Clogs & Slides", map/hide "Others". Owner approves taxonomy mapping before data changes; 301 any changed URLs.
6. Case-insensitive category/gender params must not create empty soft-404s: normalise to lowercase clean URL via 301.

**Acceptance:** /men, /women, core category and brand pages return 200 with unique SEO elements and server-rendered products; old query URLs 301; facets canonicalised/noindex; no indexed page below product threshold.

## SEO-05 (P1): Product-page SEO and data quality (every product rankable)

**Problem:** Dirty names/slugs, short templated descriptions, grid vs product price mismatch, fake "Only 10 left", unconditional "Free delivery" under ₹999, mixed US/UK sizes, no breadcrumbs, brand/category not linked.

**Exact change:**
1. **Single price/stock source:** grid, product page, schema and feed read identical price/MRP/availability. Report and fix mismatches (BRISK, ZOE PLUS examples). Whole-rupee display.
2. **Clean product names** in data (owner approves mapping): `{Brand} {Model} {Colour} {Gender} {Category}` in title case. Fix typos (warking, Everday, chelese), code-only names get real names or stay noindex until named. H1 = clean name.
3. **Slugs:** short, readable, keyword-true: `/product/campus-brisk-black-mens-sneakers`. Any slug change = 301 old → new + update internal links + sitemap. Keep a redirect map file in repo.
4. **Unique description per product** (120–200 words): who it's for, use case, upper/sole/cushioning, fit/sizing note (UK size, runs true/small/large if known), care. Specs table complete: brand, model/SKU, gender, category, colour, upper, sole, closure, heel, weight category, manufacturer, country of origin. Do not copy manufacturer text verbatim across sellers; rewrite.
5. **Trust block accuracy:** delivery copy conditional on price (₹ fee below ₹999 / free at ₹999+ — confirmed fee), returns Option A wording, COD line. Remove uniform "Only 10 left" unless real stock ≤10 for that size.
6. **Sizes:** UK/India primary everywhere (selector, specs, description, schema size if used).
7. **Internal linking:** breadcrumbs Home > Men > Sneakers > Campus > Product (linked), brand and category names link to landing pages, related products same gender/category, "More from {Brand}" and "More {Category}" links.
8. **Variants:** colour variants either one product with variant selector + self-canonical, or separate products cross-linked with unique titles/descriptions. Sizes never create separate indexable URLs.
9. **Out of stock:** keep page indexable with clear out-of-stock state + related alternatives if product may return; 410/redirect to category only if permanently discontinued and no traffic/links. Never soft-404.
10. **Images:** descriptive alt per image (`Campus BRISK black men's sneakers side view`), descriptive file names for new uploads (`campus-brisk-black-mens-sneakers-1.webp`), WebP/AVIF, compressed, width/height set, lazy-load below fold, first image eager. No watermarked/lookalike-brand imagery.

**Acceptance:** Sample 10 products: clean name/slug/title/meta/H1, unique description, correct price everywhere, breadcrumbs + brand/category links, accurate delivery/stock/size copy, image alt present.

## SEO-06 (P1): Structured data (schema) — valid and honest

**Exact change:** Implement/verify JSON-LD in initial HTML; validate every template with Google Rich Results Test + Schema validator; report results.
1. **Product + Offer** on every product: name, image[], description, sku, brand, category, colour, offers {price (matches page), priceCurrency INR, availability from real stock, url, shippingDetails (fee/free threshold, delivery time), hasMerchantReturnPolicy (7-day, free return)}. **No aggregateRating/review schema until real verified reviews exist.**
2. **BreadcrumbList** on product, category, brand, store, blog article pages matching visible breadcrumbs.
3. **Organization** (sitewide or homepage): name Zarwinto, url www, logo, address (Greater Noida), contactPoint phone/email (domain email when available), sameAs (Instagram + real profiles only).
4. **WebSite + SearchAction** on homepage pointing to real search URL pattern.
5. **FAQPage** only where Q&A visible on page (/faq and landing-page FAQs), text matching visible copy exactly.
6. **ItemList** on category/brand/shop landing pages (product names + URLs in order shown).
7. **Article** on blog posts: headline, author (real person), datePublished/Modified, image, publisher Organization.
8. Store pages: consider LocalBusiness/Store schema only with real store name/address/phone per seller — owner confirms data; otherwise skip.

**Acceptance:** Rich Results Test passes for product, breadcrumb, FAQ, article samples; schema price/availability equals visible page; zero fake rating schema.

## SEO-07 (P1): Internal linking and site architecture

**Exact change:**
1. Header/nav links to clean /men, /women, core categories, /brands, sale/under-₹999 if threshold met, blog/guides.
2. Footer: category, brand, help (shipping/returns/size guide/FAQ), about, partners, blog links — all clean URLs, descriptive anchor text (not "click here").
3. Homepage: category tiles → landing pages; featured brands → brand pages; blog teasers → articles; product cards → products.
4. Blog/guides link to relevant category/brand/product pages in body copy; landing pages link to relevant guides.
5. Orphan check: every indexable product/category/brand/article reachable within 3 clicks from homepage; report orphans.
6. Anchor text varied and natural; no exact-match stuffing.

**Acceptance:** Crawl/report shows no orphan indexable pages; breadcrumbs + footer/nav use clean URLs.

## SEO-08 (P2): Content hub — guides that rank and sell

**Problem:** Only 3 blog articles, no authors, no product/category internal links, generic stock hero image.

**Exact change:**
1. Keep /blog; add author byline (real name/photo/bio), publish/update dates, Article schema, internal links, unique title/meta/H1 per article (SEO-03 pattern: `{Guide Title} | Zarwinto`).
2. Publish guides targeting landing pages (owner approves topics; write genuinely useful, India-specific content — sizes in UK/cm, Indian weather, budgets in ₹):
   - India Shoe Size Chart: UK, US, EU & Foot Length in cm (link /size-guide + categories)
   - How to Measure Your Foot at Home for the Right Shoe Size
   - Running Shoes vs Walking Shoes: Which Do You Need?
   - Best Shoes Under ₹999 in India (link /shoes-under-999; update prices regularly)
   - Best Men's Sneakers Under ₹1,499 (link /men/sneakers)
   - How to Choose Formal Shoes for Office & Interviews
   - Monsoon Footwear Guide for India
   - Campus vs Asian vs Red Tape: Value Sneaker Brands Compared (honest, no fake claims)
   - How to Spot Fake Branded Shoes Online in India
   - Shoe Care Guide: Sneakers, Leather & Sports Shoes
   - Flat Feet / Long Standing Hours: Comfortable Shoes Guide
   - School Shoes Buying Guide for Parents (only when Kids pilot launches)
3. Each guide: 800–1,500 words, H2/H3 structure, FAQs, product/category links, original or licensed images with alt text, update date. No AI-spam thin posts; quality over quantity (2–4/month).
4. Fix existing 3 articles: author, internal links, meta, image alt/compression, align claims with reality.

**Acceptance:** Guides live with schema/bylines/internal links; each targets one landing page without cannibalising it.

## SEO-09 (P2): E-E-A-T, local SEO and brand authority

**Exact change:**
1. About page: real founder names/bios/photos, story, seller verification process, correct numbers only (remove/replace 10,000+ customers / 500+ styles / 50+ stores / 4.8★ unless proven). Remove placeholder text.
2. Contact/legal: domain email, legal entity, GSTIN, grievance officer, support hours — `OWNER_INPUT_NEEDED`; consistent name/address/phone (NAP) in footer, About, schema, Google Business Profile, Instagram.
3. Google Business Profile (owner task, developer supports): correct category, Greater Noida address/service area, hours, photos, website link with UTM, review request process for real customers.
4. Reviews system: post-delivery review requests, verified-buyer label, publish real reviews on product pages; only then enable aggregateRating schema.
5. Digital PR/backlinks (owner/marketing, not code): Sharda Launchpad/startup directories, founder story features, seller partner pages linking to Zarwinto, campus/community partnerships. No paid link schemes, no PBNs.

**Acceptance:** No placeholder/inflated claims live; NAP consistent; GBP verified by owner; review collection process documented.

## SEO-10 (P2): Performance, mobile and Merchant readiness

**Exact change:**
1. Measure first: PageSpeed Insights + Search Console Core Web Vitals for home, category, product (mobile). Report LCP/CLS/INP before changes.
2. Fix biggest issues only: compress/resize images (WebP, srcset), lazy-load below fold, reserve aspect ratios (no skeleton layout shift), preload hero/LCP image, minimise render-blocking JS/CSS, cache static assets. Do not rebuild the frontend for SEO.
3. Mobile: sticky buy bar must not cover content; tap targets, readable text, no horizontal scroll; test 360–430px.
4. Google Merchant Center (owner + developer): product feed from same price/stock source as site (title, description, link, image, price, availability, brand, gtin/mpn if available, shipping, returns). Free listings first; fix disapprovals. Feed titles follow SEO-05 clean names.

**Acceptance:** PageSpeed report before/after; CWV issues listed with fixes; Merchant feed accepted with matching prices or blockers reported.

## SEO-11 (P2): Measurement — Search Console and SEO dashboard

**Exact change (owner + developer):**
1. Verify www property in Google Search Console + Bing Webmaster Tools; submit sitemap; check coverage/indexation weekly for first month.
2. Analytics: GA4 (or existing) with ecommerce events (view_item, add_to_cart, purchase) — verify, do not duplicate tags.
3. Monthly SEO report template: indexed pages, impressions/clicks/CTR/position by page type (home/category/brand/product/blog), top queries, landing-page revenue/orders, CWV, Merchant disapprovals, new content published, next actions.
4. Keyword tracking set (owner confirms): zarwinto, buy shoes online india, men's sneakers online, women's walking shoes, campus shoes online, shoes under 999, formal shoes for men, etc. Track landing page per keyword; fix cannibalisation when two pages compete.

**Acceptance:** GSC verified, sitemap submitted, dashboard/report template delivered, baseline numbers recorded.

---

## Keyword-to-page map (one primary intent per page — do not cannibalise)
```text
buy shoes online india / footwear online        -> Homepage
men's shoes online                              -> /men
women's shoes online                            -> /women
men's sneakers online                           -> /men/sneakers
women's sneakers online                         -> /women/sneakers
women's walking shoes                           -> /women/walking-shoes
men's formal shoes online                       -> /men/formal-shoes
campus shoes online                             -> /brands/campus
asian shoes online                              -> /brands/asian
red tape shoes online                           -> /brands/red-tape
shoes under 999                                 -> /shoes-under-999
{brand} {model} {gender} {category}             -> Product page
india shoe size chart / shoe size guide         -> /size-guide + guide article (one canonical target, interlinked)
how to measure foot size                        -> Guide article
```
Validate volumes/difficulty in Search Console/keyword tool before building extra pages; this map is intent architecture, not volume data.

## Final SEO QA checklist
- [ ] Source check: title/meta/canonical/robots/OG/JSON-LD/H1 in initial HTML for every template.
- [ ] Robots + sitemap: www only, no search/private URLs, /about included, real lastmod, GSC submitted.
- [ ] Clean landing pages live with unique copy; old query URLs 301; facets canonical/noindex.
- [ ] 10 sample products: clean name/slug/title/meta, unique description, price match grid=page=schema=feed, breadcrumbs, alt text.
- [ ] Schema validated (Product, Breadcrumb, Organization, WebSite, FAQ, ItemList, Article); no fake ratings.
- [ ] No generic titles, no duplicate titles/metas in crawl, no orphan indexable pages, no soft-404s.
- [ ] PageSpeed mobile before/after reported; Merchant feed status reported.
- [ ] Report: tasks done, files changed, redirect map, owner-input TODOs, GSC baseline.

**Out of scope:** redesign, checkout/payment changes, price changes without owner approval, deleting products/sellers, paid ads, link-buying, fake reviews/content, Kids launch (separate decision).
