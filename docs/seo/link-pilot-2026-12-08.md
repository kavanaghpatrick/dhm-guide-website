# Link-Placement Pilot — 2026-12-08

Growth-plan priority 5 (docs/seo/growth-plan-2026-12-08.md). The expansion
template buried its first affiliate link at 74-86% content depth; the proven
converters place it at 3-9%. PostHog: 112 of 133 affiliate clicks happen above
25% scroll depth, and only ~1 in 4 engaged readers reaches 75%.

## What changed

An early affiliate block was inserted right after the intro answer + medical
disclaimer, before the first H2, in the top 5 expansion posts by GSC clicks
(2026-11-07 → 2026-12-05, page dimension). The block copies the proven
in-repo early-CTA pattern from dhm-dosage-guide-2025.json: honest copy,
`Check price:` link text, full `/dp/` URLs with `tag=dhmguide-20`. On the
medication pages the block explicitly says no supplement makes the mix safe.
All pre-existing deep links were kept. No amzn.to shortlinks existed in these
five files (grep-verified), so no migration was needed.

## Pilot pages and first-link depth

| Post (slug) | GSC clicks 28d | First link before | First link after |
|---|---|---|---|
| zbiotics-vs-morning-recovery | 6 | 81.5% | 9.3% |
| coricidin-and-alcohol | 5 | 81.8% | 9.0% |
| gaviscon-and-alcohol | 5 | 81.9% | 8.6% |
| iron-infusion-and-alcohol | 5 | 74.5% | 8.9% |
| theraflu-and-alcohol | 4 (823 impressions — tiebreak) | 78.5% | 9.3% |

Depth = character offset of the first `amazon.*/dp/` (or `amzn.to`) match
divided by content length.

## Selection notes

- Cohort = posts added to src/newblog/data/posts/ since 2026-10-25 (git log
  --diff-filter=A), 620 slugs.
- Excluded (owned by other agents in this pass): dhm-dosage-guide-2025,
  when-to-take-dhm-timing-guide-2025, best-hangover-recovery-drinks,
  best-liver-supplements, best-dhm-supplements, best-hangover-products-amazon,
  and any post referencing Fuller Health / B0CQN1SB8X (this excluded
  zbiotics-alternatives, 4 clicks).
- Skipped as AFFILIATE_EXEMPT: breath-smells-like-alcohol-without-drinking
  (7 clicks) — correctly carries zero affiliate links; not touched.
- dhm-vs-zbiotics (13 clicks) and hangover-supplements-complete-guide (7) are
  pre-expansion posts, not in the cohort.
- Tie at 4 clicks (aperol-spritz, milk-for-hangover, psyllium-husk, theraflu,
  valerian-root) broken by impressions: theraflu-and-alcohol (823).

## Gate change

tests/content-quality.spec.js now has a `FIRST_LINK_EARLY` rule: first
affiliate link within the first 30% of content. It is an opt-in allowlist
seeded with the 5 pilot slugs, because 567 of 585 existing non-exempt gated
posts have deep-only links and a cohort-wide rule would fail them wholesale.
Tradeoff accepted and documented in the spec: every NEW monetizable post added
to NEW_CONTENT from 2026-12-08 onward must also be added to FIRST_LINK_EARLY;
if the pilot proves out and legacy posts are migrated, flip the rule to
default-on with a grandfather list.

## Pre-registered read

- **Read date: 2027-01-05** (4 weeks of exposure).
- Metric: `affiliate_link_click` (PostHog, behavioral bot filter applied,
  cross-checked against GSC page clicks) on the 5 pilot URLs, before/after
  2026-12-08, vs the rest of the expansion cohort as control.
- Decision rule: scale the early-link block to the remaining ~25 clicked
  expansion posts only if pilot pages show more affiliate clicks than the
  control trend; otherwise revert nothing (links stay, they're honest) but
  don't spend time scaling.
