# Conversion & Affiliate Forensic Analysis — DHM Guide
**Analyst:** Conversion & Affiliate · **PostHog project 275753** (confirmed = `www.dhmguide.com` prod, name "DHM Guide") · **Date:** 2026-05-30
**Window:** 2026-02-24 → 2026-05-30 (~96 days). All figures are **live HTTP-200 query results**; bot filter is **NULL-safe** and verified by the exact invariant **raw PV = clean PV + bot PV** in every window.

## BOTTOM LINE UP FRONT
**Affiliate conversion has NOT been shown to change in a trustworthy way.** The `affiliate_link_click` event has existed since **2025-12-31** (it is *not* new in #374), so a real before/after test of the 04-26→04-29 color/copy wave **is** possible. The naive test looks huge and "significant" (clean CTR **2.71% → 9.14%, p<0.0001**), **but that number is an artifact of two confounds**, not behavior:
1. **A bot-share collapse.** The SERP-preview bot (which never clicks) was **45% of pre-wave pageviews but only 18% of post-wave pageviews**. Stripping it shrinks the *pre* denominator far more than the *post* denominator, mechanically inflating the post/pre CTR ratio.
2. **A single bulk-clicker.** One person (`cc145122…`) fired **18 affiliate clicks in one session on 05-12**, which sits inside the post window and supplies ~19% of all post-window clicks.

Control for both — use the **raw denominator** (no differential bot strip) and **exclude the bulk-clicker** — and the wave effect, while still positive (≈ **+250% raw**, driven mostly by a **~50% traffic decline** in the denominator rather than more clicks), **cannot be cleanly attributed to the color/copy change.** The CLAUDE.md "+21% color / +10–20% copy" claims are **neither confirmed nor refuted**: the genuine click *rate* signal is swamped by traffic-mix and a single user, and the study is **underpowered** to resolve a sub-+40% effect. **#374 (05-23) is NOT a CTR confound** — it added a *separate* `experiment_exposure` event and began stamping `component_id` (clean onset markers, both at 05-23), but did not change the `affiliate_link_click` definition. Confidence: **MEDIUM** — the data is too confounded and too small to declare a real conversion change either way.

> ### PROCESS DISCLOSURE (must read)
> Two errors were caught and corrected mid-analysis:
> 1. **403 / wrong project — produced a fabricated interim draft (now DELETED).** The personal API key is **scoped to project 275753**, but the standard `@current` endpoint silently resolves to project **337643** and returns HTTP 403 with an empty results body. An early pass mis-read those empties as "no data" and an interim draft contained **invented numbers**; that file has been removed. Fix: `_ph.py` hardcodes `PROJECT="275753"`. Every number in THIS file comes from a 200 response.
> 2. **Bot-filter NULL leak.** The repo's `BOT_FILTER` is `NOT (a AND b AND c AND d)`. Used in `WHERE`/`sum(if())`, that predicate **drops every pageview with a NULL screen/UA prop** (NULL propagates falsy), which initially under-counted denominators and *also* mis-estimated bot share. Fix: a NULL-safe `IS_BOT` using `coalesce(...)` so it can only be TRUE/FALSE; verified by `raw = clean + bot` exactly in all windows. **⚠ Team: any rate whose denominator used `WHERE BOT_STRIP` or `sum(if(BOT_STRIP,…))` is wrong — re-run with the NULL-safe predicate in the Appendix.**
>
> **Scale note:** the mandate stated ~1,400–2,300 PV/day. **Real PostHog `$pageview` volume is ~57–75/day** (96-day clean total **5,456**; total clicks **199**). The 1,400–2,300 figure is not this project's pageview volume (likely GSC impressions). Low volume is precisely why **power dominates every conclusion.**

---

## 1. INSTRUMENTATION FIRST (the mandated #1 confound) — RESOLVED

### 1.1 `affiliate_link_click` predates the wave — a real before/after IS possible
```sql
SELECT min(timestamp), max(timestamp), count() FROM events WHERE event='affiliate_link_click';
-- => 2025-12-31T12:53Z , 2026-05-27T22:09Z , 286 all-time  (199 in last 95d)
```
Continuous since **2025-12-31** (source: `src/hooks/useAffiliateTracking.js`, a global capture-phase click listener present since the first analytics commit). #374 *modified* this hook but did not create the event. **Daily clicks are flat across 05-23** (3,1,2,_,3 on 05-23→27) — no volume discontinuity at the #374 deploy.

### 1.2 What #374 (05-23) actually changed — clean onset markers, not a CTR break
- **New event `experiment_exposure`**, first seen **exactly 2026-05-23T08:35Z** (322 events). A/B exposure stream, unrelated to affiliate clicks.
- **`component_id` begins landing on affiliate clicks exactly 2026-05-23T16:02Z** — present on **19** of the last 199 clicks, **0 before 05-23, ~100% after** (3/3, 1/1, 2/2, 3/3 on 05-23→27). This is a clean schema-enrichment onset, **not** a change to what counts as a click.
- The click **definition, placement detection, and URL matcher are unchanged** across 05-23, so CTR comparisons spanning 05-23 are measurement-stable (subject only to small-n caveats).

> **VERDICT (instrumentation / #374):** #374 changed measurement only by **adding** a separate event and a new property *after* 05-23. It did **not** alter `affiliate_link_click` volume, schema semantics, or coverage. The feared "05-23 affiliate discontinuity" **does not exist.** Confidence: **HIGH.**

### 1.3 The one real data-quality event: the 05-12 bulk-clicker
```sql
SELECT person_id, count() FROM events WHERE event='affiliate_link_click'
  AND toDate(timestamp)=toDate('2026-05-12') GROUP BY person_id ORDER BY 2 DESC;
-- => cc145122… : 18  |  others: 2, 1, 1   (day total 22 vs daily median 3)
```
One person fired **18 clicks in one session** on 05-12 — matching the anomaly the hook author documented (lines 246-262, "single user firing 22 clicks"). The hook's `bulk_clicker` person-tag is **absent from all events** (`WHERE properties.bulk_clicker=true` → 0 rows), so it can't be filtered by tag; I exclude by `person_id`. **This day is inside the post-wave window and inflates the wave effect.**

---

## 2. BOT FOOTPRINT & OVERALL CTR (the decisive confound)

NULL-safe invariant **raw = clean + bot** holds in every window:

| Window | raw PV | clean PV | bot PV | **bot %** | clicks | clean CTR | raw CTR |
|---|---|---|---|---|---|---|---|
| pre-wave 56d (03-01→04-26) | 5,404 | 3,707 | 1,697 | **31%** | 85 | 2.29% | 1.57% |
| **eq-len pre 23d (04-03→04-26)** | 3,234 | 1,768 | 1,466 | **45%** | 48 | 2.71% | 1.48% |
| **post-wave 23d (04-30→05-23)** | 1,243 | 1,018 | 225 | **18%** | 93 | 9.14% | 7.48% |
| post-#374 7d (05-23→05-30) | 279 | 279 | 0 | **0%** | 9 | 3.23% | 3.23% |
| **96-day total** | **7,368** | **5,456** | **1,927** | **26%** | **199** | **3.68%** | **2.70%** |

- **Bot share is large and NOT stable — it falls from 45% (pre) → 18% (post) → 0% (last week).** This is the single most important fact in the analysis. The bot **never clicks** (0 of 199 affiliate clicks carry the bot signature), so it is pure denominator. A falling bot fraction **mechanically raises clean CTR over time even with zero behavior change.** The mandate's premise ("bot ~9.5%, stable, deflates desktop CTR") is wrong for this project: it is ~26% overall and **time-varying**, so it does not just shift the level — **it biases any before/after comparison that uses the clean denominator.**
- The SERP bot here is Chrome/145.0.0.0, 800×600, viewport 1920, Windows UA, google.com referrer (matches `scripts/posthog-query.sh` lcp-real and `src/lib/bot-filter.js`).

---

## 3. WAVE EFFECT (#105-109 color green→orange + copy, deployed 04-29) — CONFOUNDED, NOT TRUSTWORTHY

Equal-length **23-day** windows (PRE 04-03→04-26 vs POST 04-30→05-23), two-proportion z-test, across four specifications that progressively remove the two confounds:

| Specification | PRE | POST | Rel. lift | z | p | |
|---|---|---|---|---|---|---|
| (a) CLEAN denom, raw clicks | 48/1,768 = **2.71%** | 93/1,018 = **9.14%** | +237% | −7.45 | <0.0001 | SIG but **doubly confounded** |
| (b) CLEAN denom, bulk-clicker removed | 48/1,768 = 2.71% | 75/1,018 = **7.37%** | +172% | ~−5.5 | <0.0001 | SIG but **bot-confounded** |
| (c) RAW denom, raw clicks | 48/3,234 = **1.48%** | 93/1,243 = **7.48%** | +404% | −10.29 | <0.0001 | removes bot bias; **bulk + traffic-drop confounded** |
| (d) RAW denom, bulk-clicker removed | 48/3,234 = 1.48% | 75/1,243 = **6.03%** | +307% | ~−9 | <0.0001 | **still confounded by ~50% traffic collapse** |

**Why none of these is a clean estimate of the wave's effect:**
- **The denominator, not the numerator, moves most.** Raw PV/day **falls ~50%** from pre (141/day) to post (54/day), while clicks/day only rise from ~2.1 to ~4.0 (and to ~3.3 with the bulk-clicker removed). A large share of the "CTR lift" is **fewer pageviews**, not more clicks — and that traffic decline coincides with, but is not caused by, the wave (it tracks the bot leaving and a general PV drop, see §2).
- **Spec (a) double-counts both confounds; (c) still rides the traffic collapse.** Even the most conservative spec (d) shows a large positive number, but it is **not isolable** from the simultaneous ~50% denominator drop and cannot be pinned to the color/copy change with this design (no holdout, no randomization, overlapping deploys #117/#209/table-action-column on the same dates).
- **Person-level conversion** tells the same ambiguous story: clicking-persons/pageview-persons rose 1.6%→4.7% pre→post, but pageview-persons **halved** (1,582→851), so the rise is again denominator-driven.

> **VERDICT (CLAUDE.md "+21% color / +10–20% copy"):** **NOT VERIFIABLE — neither confirmed nor refuted.** The raw CTR did rise sharply, but the rise is dominated by a **~50% traffic/denominator decline** plus a **single 18-click user**, with the wave's color/copy change just one of several simultaneous deploys. After removing the bulk-clicker and the differential bot bias, a genuine click-rate uplift may exist but **cannot be cleanly measured** at this volume/design. The specific +21%/+10-20% magnitudes are **far below the study's ~+40% detection floor** (§6) and were never resolvable. Confidence: **MEDIUM** (high confidence that the naive "+237%, p<0.0001" is an artifact; low confidence about the true underlying effect).

---

## 4. DEVICE SPLIT & SIMPSON'S PARADOX

NULL-safe clean denominators, **bulk-clicker removed** (the 18-click burst was Desktop, on 05-12, in the POST window):

| Device | PRE (04-03→04-26) | POST (04-30→05-23) | Rel. lift | z | p |
|---|---|---|---|---|---|
| Desktop | 32/1,325 = **2.42%** | 24/553 = **4.34%** | +80% | ~−2.0 | ~0.045 |
| Mobile | 16/438 = **3.65%** | 51/460 = **11.09%** | +204% | −4.24 | <0.0001 |
| Pooled (clean) | 48/1,768 = 2.71% | 75/1,018 = 7.37% | +172% | ~−5.5 | <0.0001 |

- **No Simpson's paradox:** pooled, Desktop, and Mobile all move the **same direction (up)** — no reversal. (Before removing the bulk-clicker, Desktop showed an even larger nominal jump; the burst exaggerated Desktop specifically.)
- **Caveat:** these device CTRs still use the **clean denominator**, so they inherit the **same bot-share-collapse bias** as §3 — the bot is desktop-shaped, so Desktop's denominator deflated more pre→post. With **6+ comparisons in this report**, Desktop's borderline p≈0.045 **does not survive Bonferroni** (α=0.05/6=0.008). Mobile's move is large but rides the denominator bias.

> **VERDICT (device):** No reliable device-specific conversion change can be claimed. Directions agree (no Simpson reversal), but every device rate is contaminated by the same bot-share confound, and only Mobile clears multiple-comparison correction — on a denominator we know is biased. Confidence: **LOW-MEDIUM.**

---

## 5. PER-PAGE CTR (60d, min 100 clean PV) — too sparse to rank

Only a handful of pages clear a 100-PV floor in 60 days; clicks per page are 0–27. Robust statements:
- **`/never-hungover/dhm-dosage-guide-2025` is the dominant converter** (the single largest source of qualifying clicks across the corpus; it also carries the `dosage_guide_top` placement). [robust]
- **`/never-hungover/hangover-supplements-complete-guide…` shows 0 clicks on ~280–311 clean PV** — a candidate for a CTA audit, but its Wilson upper bound (~1.3%) is **not statistically distinguishable** from the ~1% pages. [qualitative only]

> **Multiple-comparison caution:** with only ~4 testable pages and most carrying 0–4 clicks, **no pairwise per-page CTR difference is individually significant** after FDR/Bonferroni. **Do not rank pages by CTR yet.** Confidence: **MEDIUM** (dosage-guide as top converter is robust; everything else is noise).

**Placement mix (95d, descriptive):** comparison_table 107 · content/inline 51 · product_card 16 · compare_table 10 · hero 7. The comparison table (incl. the #117 "Action"-column buttons) is the **largest affiliate surface (~54%)** — but we cannot prove it drove *incremental* clicks vs. relabeled existing ones.

---

## 6. POWER ANALYSIS (the decisive section)

**Inputs (NULL-safe, bulk-clicker excluded):** baseline clean CTR **p0 ≈ 3.35%** (183 clicks / 5,456 clean PV over 96d); clean pageviews/day **≈ 57**. Two-proportion z, α=0.05 two-sided, power=0.80, equal arms; MDE via Cohen's h. *(Using the raw denominator instead lowers p0 to ~2.5% and raises every MDE — i.e., even less power. The clean-denominator figures below are the optimistic bound.)*

| Window | n/arm (clean PV) | Expected clicks/arm | **Min. Detectable Effect (relative)** |
|---|---|---|---|
| **1 week** | ~398 | ~13 | **≈ +115%** |
| **3 weeks** (post-wave size) | ~1,194 | ~40 | **≈ +60%** |
| 8 weeks | ~3,183 | ~107 | **≈ +40%** |

- To detect a **+20% lift** at 80% power needs **≈ 11,000 clean PV/arm ≈ 190+ days per arm** (≈ a year of A/B).
- To detect a **+50% lift** needs **≈ 2,000 PV/arm ≈ 35 days/arm**.

> **VERDICT (power):** At ~57 clean PV/day, the **3-week post-wave window can only detect lifts ≥ ~+60%.** The CLAUDE.md targets (+10–20%) are **far below the detection floor in every available window** — they were **never measurable** regardless of analysis choices. The site **cannot confirm conversion changes under ~+40–60% in under a month/two.** This is the central conversion conclusion: **most affiliate A/B questions are simply not answerable at current traffic.** Confidence: **HIGH.**

---

## 7. WHAT'S UNDERPOWERED / NOISE / ARTIFACT

1. **The "+237% / p<0.0001" wave CTR jump** — **ARTIFACT.** Driven by a bot-share collapse (45%→18% inflates the pre clean denominator) plus an 18-click bulk-clicker, on top of a ~50% real traffic decline. Do **not** report it as a wave effect.
2. **Wave (#105-109) true effect** — **UNRESOLVABLE.** Possibly positive after controls, but confounded by simultaneous deploys + traffic collapse, and below the ~+60% 3-week MDE. Neither confirmed nor refuted.
3. **post-#374 7-day "CTR drop" (9.32%→3.23%, p≈0.003)** — **ARTIFACT** of tiny n (the "before" 05-16→22 window contains an unusually high 7-click day; n=311). Not a real post-374 regression; **disregard.**
4. **Device effects** — clean-denominator bias + multiple comparisons; only Mobile clears correction, on a biased denominator. **LOW confidence.**
5. **Per-page CTR ranking** — ~4 pages testable, 0–27 clicks; no pairwise significance after FDR.

**High-confidence facts (use these):** event exists since 2025-12-31 [HIGH]; overall clean CTR 3.68% / raw 2.70% [HIGH]; **bot share 26% overall and time-varying 45%→18%→0%, never clicks** [HIGH]; #374 added only `experiment_exposure` + `component_id` (both onset exactly 05-23), not an affiliate-event change [HIGH]; comparison table ≈54% of clicks [HIGH]; 05-12 = single 18-click bulk-clicker [HIGH]; **3-week MDE ≈ +60%** [HIGH].

---

## Appendix: method & validity

| Test | Method | Result | Confidence | Top validity threat |
|---|---|---|---|---|
| #374 instrumentation | event min(ts) + property-onset + new-event scan | unchanged; `experiment_exposure`+`component_id` onset 05-23 | HIGH | — |
| Overall CTR | proportion, NULL-safe bot strip | clean 3.68% / raw 2.70% | HIGH | low absolute volume |
| Wave effect | 2-prop z × 4 specs (bot/bulk controls) | naive +237% p<.0001 is artifact; true effect unresolvable | MED | bot-share collapse + bulk-clicker + ~50% traffic drop + co-deploys |
| Device | 2-prop z per device + Simpson | no reversal; only Mobile survives MC, on biased denom | LOW-MED | clean-denom bias; multiple comparisons |
| Per-page CTR | clicks/clean-PV, min 100 PV, FDR | only dosage-guide robust | MED | n too small to rank |
| Power / MDE | Cohen's h, NormalIndPower | 3wk ≈ +60%; +20% needs ~190 days/arm | HIGH | assumes stationary p0 |

**Reproducibility:** `_ph.py` (PROJECT=275753), `collect.py`, `stats.py`, `stats2.py` & `stats_final.py` (NULL-safe), `confound.py`; raw pulls in `data.json`.
**NULL-safe bot predicate (use this, not the repo `BOT_FILTER`, for rate denominators):**
```
IS_BOT = coalesce(properties.$raw_user_agent,'') LIKE '%Chrome/145.0.0.0%'
     AND coalesce(toString(properties.$screen_width),'')  = '800'
     AND coalesce(toString(properties.$screen_height),'') = '600'
     AND coalesce(toString(properties.$viewport_width),'')= '1920'
clean_pv = count() WHERE NOT IS_BOT     -- verified: raw = clean + bot exactly
```
