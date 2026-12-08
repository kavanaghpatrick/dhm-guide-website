# Visual QA — gas-pedal wave 1 (2026-12-08)

Ground-truth pass with Playwright against the shared dev server (http://localhost:5190).
Viewport-sized captures (never fullPage) at 390x844, 768x1024, 1024x768, 1366x768 on:
home, monetizable post (dhm-dosage-guide-2025), strip-rendering post (absinthe-hangover),
exempt post (xanax-and-alcohol), /reviews, /compare, /dhm-dosage-calculator, /never-hungover, /research.
Screenshots + raw results: scratchpad `shots/` + `qa-results.json` (session-temporary).

## Invariants that PASSED on every surface and width

- No horizontal page overflow anywhere (scrollWidth vs innerWidth, +-1px).
- Fixed header never overlaps first content (bounding boxes + elementsFromPoint).
- No blank gaps > 1 viewport on any page (scroll-scan with elementsFromPoint every half viewport).
- Tables: /compare table overflow sits inside an overflow-x scroll container with a visible
  "Swipe the table sideways" hint; no clipped-without-affordance table found on any surface.
- Exempt post (xanax-and-alcohol): ZERO affiliate anchors, zero top-pick strip, zero
  "Check Price on Amazon" text, sticky CTA never appears even at 60% scroll. Clean at all 4 widths.
- Monetizable post with strip (absinthe-hangover): exactly ONE top-pick strip; its two CTAs are
  exactly 48px tall, carry tag=dhmguide-20, data-placement=post-top-pick, and are not covered by
  any other layer (elementsFromPoint at CTA center returns the anchor). Footer money-nav links
  (post-footer-reviews / post-footer-compare) measure 48px.
- dhm-dosage-guide-2025 correctly SUPPRESSES the strip (early inline Amazon links in first 30%),
  so the no-doubling rule holds.
- Sticky mobile CTA: appears on the monetizable post at 390px after ~50% scroll, 48px primary and
  dismiss targets, renders above content (slim one-line bar, text truncates gracefully).
- Home best-pick card: CTA (home-best-pick-cta) fully above the fold at 390x844 and 1366x768,
  uncovered per elementsFromPoint; card, pathways and commission disclosure all render.
- Blog hub: exactly 1 buy link on the page, old hub_product_rail gone, 4 essential-guides pins present.
- /compare: data-testid=compare-best-overall marker renders.
- No page JS errors on any surface/width.

## Violations (surface @ width — what)

### V1 — Homepage product-card CTAs are 44px, not 48px (all 4 widths)
`reviews-modern-card-cta-0/1/2` (placement product_card) measure 44.0px on the homepage at
390/768/1024/1366. Cause: the 48px fix for /reviews was a page-scoped `<style>` block in
Reviews.modern.jsx, but the same `ProductCardModern.jsx` component renders the "three we rank
highest" cards on Home.modern.jsx, where that override does not apply. Fix belongs in
ProductCardModern itself (or an equivalent scoped rule on home). Owner: home-funnel or money-page-polish.

### V2 — /reviews inline verdict affiliate links are 21-22px (all 4 widths)
`reviews-alt-nusapure` and `reviews-alt-doublewood` (placement reviews_verdict_text) are plain
prose anchors at 21-22px. The "all affiliate CTAs bumped to 48px" claim covered button CTAs but
missed these two inline affiliate anchors. If the 48px hard rule is read as button CTAs only,
downgrade to accepted; as written ("every affiliate CTA"), they fail. Owner: money-page-polish.

### V3 — Pre-existing inline affiliate links inside post CONTENT are 18-44px
On dhm-dosage-guide-2025 (all widths): ~10 inline affiliate anchors rendered from the post's
markdown content (placement blog_content_inline) at 18-22px, plus one content-level
"Check price: DHM Depot" button at 44px and a "No Days Wasted" link at 42px. These live in the
post JSON content, not in any file this team owns, and predate this wave. Flagging for the
content team / a follow-up pass; the `article a:not(.touch-target)` rule in index.css is what
forces them inline.

## Notes (not violations)

- Honesty wording: home badge says "OUR PICK OF THE 7 WE TESTED" and the primary pathway says
  "See all 7 tested". About.jsx explicitly states the site does not lab-test products (the
  research-guide-funnel builder deliberately used "compared" for this reason). Recommend
  home-funnel reword to "of the 7 we compared" / "See all 7 compared" for consistency with the
  honest-language rule.
- Blog hub strip position: the "Our top pick" strip renders below the search box and popular-topic
  chips (~790px down at 390px), not literally "directly under the page header" as described.
  Layout is clean; just noting the claim/reality gap.
- Home at 1366: the three hero pathway buttons wrap to two rows (two + one). Not a defect, all
  above the fold, but worth a look if a single row was intended.

---

## Fix pass — 2026-12-08 (final team summary)

All QA violations and copy/claims findings were resolved in a single fix pass, then re-verified
against the shared dev server (Playwright, viewport captures at 390 and 1366): **20/20 invariant
checks pass**.

### Fixes applied

| Finding | Fix | File |
|---|---|---|
| V1: product-card CTAs 44px on home | Inline `minHeight: 48` on the CTA anchor in the shared card component (the Reviews page-scoped `<style>` never reached home). Verified 48px at 390 and 1366. | `src/components/modern/ProductCardModern.jsx` |
| V2: /reviews verdict prose affiliate anchors 21-22px | `padding-block: 14px` on the two `reviews_verdict_text` anchors via the existing page-scoped style — links stay inline in the prose but the hit area is now 49px. No horizontal overflow introduced. | `src/pages/Reviews.modern.jsx` |
| Honesty: "tested" overclaim on home | "See all N tested" → "See all N ranked"; badge "we tested" → "we compared"; jsdoc updated. Site-wide "we tested" now absent from rendered home. | `src/pages/Home.modern.jsx`, `src/components/HomeBestPickCard.jsx` |
| AFFILIATE_EXEMPT leak risk in sticky gate | Dropped the untagged `amazon.com/dp/` clause; the monetizable gate now requires `amzn.to` or `tag=dhmguide-20`. Sticky still appears on monetizable posts; exempt post (xanax-and-alcohol) still shows zero affiliate UI. | `src/components/StickyMobileCTA.jsx` |
| "Top-rated" superlative in strip | Heading and aria-label → "Our top DHM picks" (the two shown are top by site ranking score, not by Amazon rating). | `src/newblog/components/TopPickStrip.jsx` |
| Stale "all eight products" in calculator | Now derived: "all {topProducts.length} products we track" (renders "7", stale-proof). | `src/pages/DosageCalculatorEnhanced.jsx` |
| "359 Amazon reviews" inaccuracy | → "Amazon ratings" (matches productNotes.js convention; the number is the ratings count). | `src/components/HomeBestPickCard.jsx` |
| Fuller Health matchup on /compare | Dropped the "Double Wood vs Fuller Health" matchup link (product delisted in #467). Best-overall marker still renders. | `src/pages/Compare.modern.jsx` |

### Deliberately not fixed

- **V3 (inline affiliate links inside post JSON content, 18-44px on dhm-dosage-guide-2025)** —
  pre-existing, lives in post content files owned by the content team (off-limits to this wave).
  Needs a follow-up content pass or a CSS decision about `article a:not(.touch-target)`.
- **Hardcoded "seven" in Research.modern.jsx / About.jsx** — correct today; converting two prose
  sentences to derived counts would add imports for a nit. Left as-is per QA "low priority".
- **Hero pathway buttons wrapping to two rows at 1366** — cosmetic note, not a violation.

### Re-verification (Playwright, shared dev server :5190)

- home @390 + @1366: all three product_card CTAs exactly 48px; no "we tested" anywhere; badge and
  pathway use "compared"/"ranked"; "Amazon ratings" wording.
- /reviews @390: both verdict prose anchors 49px hit area; horizontal overflow delta 0px.
- absinthe-hangover @390: exactly one top-pick strip; heading/aria "Our top DHM picks"; sticky CTA
  still appears at 60% scroll (gate change did not over-tighten).
- xanax-and-alcohol (exempt) @390 at 60% scroll: zero affiliate anchors, no strip, no sticky.
- /compare: no Fuller Health text; compare-best-overall marker present.
- /dhm-dosage-calculator @390: no "eight products" text.

All edited JSX files parse clean (esbuild transform check; `npm run build` intentionally not run
per team rules).
