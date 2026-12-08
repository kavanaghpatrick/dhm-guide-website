# Amazon link audit — 2026-12-08

Full-site check of every Amazon product link in `src/` against the Amazon Creators API
(official API, mode `paapi`, checked live on 2026-12-08). Statuses and reference counts
only — no prices are recorded here (24-hour API data retention rule).

Companion data: `amazon-link-audit-2026-12-08.csv` (asin, mode, status, referencing_files_count).

## Method

- Inventory: grep of `src/` for `amazon.com/dp/`, `amazon.com/gp/product/`, and `amzn.to/`
  links, plus `node scripts/check-affiliate-links.mjs --resolve` (passes: 36 unique links
  across 805 files).
- All 8 live `amzn.to` shortlinks were resolved to their target ASINs and folded into the
  ASIN reference counts.
- Every unique ASIN was checked through arcompare's `scripts/amazon/check-listings.mjs`
  (`--mode paapi --json`), which answered from the official Creators API for all of them.

## Result: 27 of 27 live ASINs are buyable

Every ASIN currently referenced in `src/` came back `in stock new` from the API.
No dead, unavailable, used-only, or no-offer listings remain.

| Status | ASINs |
|---|---|
| OK (in stock new) | 27 |
| unavailable | 1 (B0CQN1SB8X — removed from the site today, kept in the CSV for the record) |
| not-found / API-error | 0 |

## Fuller Health After Party (B0CQN1SB8X) — removed

API status: `out_of_stock`, stock message "Currently unavailable." (live check 2026-12-08).
It had been shown at $59.99 as product #7 on the money pages. Actions taken:

- `src/data/topProducts.json`: entry removed (consumers map generically; verified no
  component references id 9, no inline-comparison-table marker uses it).
- `best-dhm-supplements`: table row + dedicated section removed, "eight we compare" → seven.
- `best-hangover-products-amazon`: mention replaced with in-stock Cheers Restore (B079P7FXTW).
- `dhm-price-per-mg-compared`: all three table rows + dedicated section + intro mention removed.
- `double-wood-vs-fuller-health-after-party-comparison-2025` and
  `no-days-wasted-vs-fuller-health-after-party-comparison-2025` (dedicated comparisons):
  kept, availability note added at top, dead CTAs removed, closing CTA now points only to
  the in-stock compared product, metaDescription updated to drop the stale prices.
- `fuller-health-after-party-review-2025`: two `amzn.to/4eBbyEP` CTAs (resolved to the dead
  ASIN) replaced with an unavailability note; the fullerhealth.com direct links were left
  (the site answered 429 to automated checks, so liveness is unverified, not disproven).

## Notes for later (no changes made)

- GSC 90d (Sep 8–Dec 5) for the dedicated Fuller Health posts: review 8 clicks / 404 imp
  (pos 8.5), no-days-wasted-vs 8 clicks / 1,731 imp (pos 8.1) — both keep.
  double-wood-vs 0 clicks / 1 imp and flyby-vs 0 clicks / 11 imp — prune candidates for the
  January consolidation pass, per the growth plan's rule (crawled-and-rejected only).
- Flyby (B0CCK34H46): the live listing is now a 20-count/10-serving pack; topProducts.json
  still describes a 4-serving pack, and the live price is ~31% above the displayed $14.49.
  Flagged for the owner — prices are not written from the API into the repo.
- 5 `amazon.com/s?k=Good+Morning+Hangover+Pills` search-results links still exist in posts
  (growth-plan priority 10 covers replacing them with a dp link).
- Shortlink → ASIN map (all targets in stock): 3HSHjgu→B0D4BWK6PH, 3T8cO8H→B079P7FXTW,
  44E95Gi→B07S448GTT, 44nvh65→B074N712FM, 44sczuq→B074N712FM, 44znXFU→B08B32XBRB,
  4kjCRVw→B0CCK34H46, 4l1ZoqN→B0767N448Q.
