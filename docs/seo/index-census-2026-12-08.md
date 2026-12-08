# Index Census — 2026-12-08

Full GSC URL-inspection census of every URL in the live sitemap (811 URLs), run via `scripts/seo/gsc.py inspect` (1,121 inspections total including retries; quota 2,000/day). Raw per-URL data: `docs/seo/index-census-2026-12-08.csv` (columns: url, coverageState, lastCrawlTime, verdict, bucket, googleCanonical, created, expansion, impressions_28d, clicks_28d). Impressions are GSC page-dimension, 2026-11-17 to 2026-12-05. "Expansion" = post file created in git 2026-11-24 to 2026-11-27 (the 615-page authority blitz).

## Headline

**628 of 811 sitemap URLs are indexed (77.4%).** The expansion cohort indexed *better* than the site overall: 553 of 615 (89.9%). Zero URLs were canonicalized to a different page — every indexed URL is its own Google canonical.

| Bucket | All 811 | % | Expansion 615 | % |
|---|---|---|---|---|
| indexed | 628 | 77.4% | 553 | 89.9% |
| unknown-to-google (never crawled) | 78 | 9.6% | 44 | 7.2% |
| crawled-not-indexed | 77 | 9.5% | 9 | 1.5% |
| discovered-not-crawled | 28 | 3.5% | 9 | 1.5% |
| canonicalized-elsewhere | 0 | 0% | 0 | 0% |
| error | 0 | — | 0 | — |

(Two transient HTTP 500s during the run were re-inspected successfully; 308 mid-run 401s from token expiry were re-run with a fresh token and merged. No unresolved errors remain.)

## zbiotics-review (the 2,400/mo kd-0 question)

**Answer: it is unindexed because Google has never crawled it.** coverageState "URL is unknown to Google", lastCrawl "never", verdict NEUTRAL. It is NOT canonicalized away and NOT crawled-and-filtered — it is in the live sitemap but Google never fetched it. It was created 2026-11-24 and sits in the same never-crawled pool as 43 sibling pages. Both remedies ran today (IndexNow all-811 resubmission + sitemap resubmission); re-check it in the 2-week re-census before touching the content.

## Gate analysis for the Dec 15 day-21 read

108 expansion pages had zero impressions in the 28-day window. They split into three very different stories:

| Zero-impression expansion pages | Count | Verdict for Dec 15 |
|---|---|---|
| indexed, just no impressions yet | 46 | NOT failures — indexed and eligible; impressions lag. Do not prune. |
| never crawled (unknown-to-google 44 + discovered-not-crawled 9) | 53 | NOT failures — Google hasn't fetched them. Discovery lag on a 615-page drop is normal. Do not prune; re-census ~Dec 22. |
| crawled and rejected (crawled-not-indexed) | **9** | The only real failures eligible for the pruning read. |

**The 9 crawled-and-rejected expansion pages** (the only "zero impressions = failure" candidates):
augmentin-and-alcohol, bactrim-and-alcohol, borg-drink, how-many-drinks-in-a-bottle-of-wine, how-much-alcohol-is-in-a-shot, methocarbamol-and-alcohol, salt-for-hangover, strattera-and-alcohol, why-does-alcohol-taste-bad

**The 53 never-crawled expansion pages** (resubmitted via IndexNow today; leave content alone):
- unknown-to-google (44): accidentally-drank-on-metronidazole, activate-dhm, alcohol-poisoning-signs, ashwagandha-and-alcohol, beer-hangover, best-fruits-for-hangover, bytox-review, coconut-water-for-hangover, creatine-and-alcohol, cymbalta-and-alcohol, dayquil-and-alcohol, does-alcohol-help-a-cold, excedrin-and-alcohol, famous-hangover-cures, flyby-vs-zbiotics, gin-hangover, h-proof-review, hangover-fever, hangover-kit-ideas, hangover-probiotics, how-to-get-rid-of-alcohol-breath, iron-and-alcohol, lactaid-and-alcohol, laxatives-and-alcohol, liverite-liver-aid-review, metronidazole-and-alcohol, montelukast-and-alcohol, more-labs-morning-recovery-review, no-days-wasted-vs-zbiotics, panic-attack-after-drinking, purple-tree-review, red-face-after-drinking, risperidone-and-alcohol, rum-hangover, sake-hangover, soju-hangover, terbinafine-and-alcohol, topiramate-and-alcohol, tudca-vs-milk-thistle, victoza-and-alcohol, wellbutrin-and-alcohol, xarelto-and-alcohol, zbiotics-review, zyrtec-and-alcohol
- discovered-not-crawled (9): afterdrink-review, berberine-and-alcohol, best-hangover-pills, dramamine-and-alcohol, lmnt-vs-liquid-iv, maca-and-alcohol, ritalin-and-alcohol, tamsulosin-and-alcohol, zofran-and-alcohol

## Other findings

- **The crawled-not-indexed problem is mostly OLD content, not the expansion.** 68 of the 77 crawled-not-indexed URLs are pre-expansion pages — largely the 2025-era long-tail ("alcohol-and-X-2025" health guides, lifestyle pages). These were crawled, judged, and left out. They are the real long-term pruning candidates, separate from the Dec 15 expansion read.
- **vodka-hangover-why-it-happens-prevention-guide is crawled-not-indexed despite 69 impressions in the window** — it appears to have dropped out of the index recently. Worth a look during the money-page work (flagged for the other agents; this census made no content changes).
- Indexed pages: 569 of 628 (91%) earned at least one impression in the window; mean 64 impressions per indexed page — consistent with the plan's "indexed expansion pages average ~68 impressions" claim.

## Actions taken today (Mission 1)

1. **IndexNow**: `--recent 8` matched nothing because the live sitemap's newest lastmod is 2026-11-27 (the Dec 1 deploy did not bump lastmods — that's why it was "never submitted"). Ran `node scripts/seo/indexnow-submit.mjs --all` instead: **811 URLs submitted, HTTP 200**, logged in docs/seo/indexnow-log.jsonl (2026-12-08T08:52Z).
2. **Google sitemap resubmission**: no repo script existed for it, but the GSC Sitemaps API accepted a PUT with the existing ADC token — **https://www.dhmguide.com/sitemap.xml resubmitted 2026-12-08T08:53Z and re-downloaded by Google one second later, 811 URLs, 0 errors, 0 warnings**. No manual GSC action needed.

## Implications for Dec 15

1. Only the **9 crawled-and-rejected pages** count as failures under the pre-registered gate. Pruning on raw zero impressions would have deleted ~99 viable pages (46 indexed + 53 not-yet-crawled) — a 12:1 false-positive ratio.
2. The discovery story is healthier than the 20-URL sample suggested: the sample implied ~58% of zero-impression pages were never crawled; the full census says 49% (53/108), with another 43% already indexed and merely waiting for impressions.
3. **Re-census around Dec 22** (2 weeks after today's IndexNow + sitemap resubmission): any page still unknown-to-google then is the one set worth individually touching.
4. The expansion itself is not an indexation problem (89.9% indexed). The site's indexation debt lives in the 68 old crawled-not-indexed pages — a January decision, after the money-page repair.
