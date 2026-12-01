# Traffic & SEO Impact Ranking — DHM Guide

**Analyst:** Traffic & SEO-Impact (team analyst 5/5)
**Date:** 2026-05-30
**PostHog project:** 275753 (explicit — `@current` resolves to the wrong project 337643)
**Window analysed:** 2026-02-19 → 2026-05-30 (101 days = full available PostHog history)
**Method:** Detection-first, NULL-safe bot strip, weekday-aware windows, changepoint detection (ruptures), effect sizes + bootstrap CIs + Welch/Mann-Whitney + confidence ratings. GSC CSVs read for the pre-period baseline.

---

## TL;DR — the single highest-impact finding

**The biggest impact on traffic is a broad organic/established-content decline that is NOT cleanly attributable to any one deploy.** Bot-stripped daily human pageviews fall from a Mar-Apr working level of ~70-75/day to ~40-47/day by late May (headline 28-day windows: **70.5 -> 43.0 PV/day, -39.1%, p=6.5e-07, Cohen d=-1.63**). Decomposed by content age, **the entire decline lives in established (pre-existing) pages: -44.2% (1,969 -> 1,099 PV/28d)**, while new content is a small positive (+98 PV). By channel, organic **Google's *share* rises** (~31% -> 43%) even as total sessions fall - **direct fell hardest** (-14.9pp share). That is the signature of a **branded/long-tail demand drop** (seasonality + content decay), **not** a UX or instrumentation regression and not obviously a ranking penalty.

**Changepoint detection puts the dominant level-shift at 2026-04-29** (robust across PELT, binary segmentation, the sessions series, and bot-included data) - the **last day of the 40-PR content/SEO wave (04-26->04-29)**. But the shift is a *drop*, and a downtrend was already underway from early April, so 04-29 reads as "the date the elevated mid-April level gave way," not "the wave caused a fall." **Honest verdict: a sustained spring decline, concentrated in established content, temporally correlated with the late-April wave but most plausibly driven by seasonality/demand. Confidence the decline is real: High. Confidence it was *caused* by any specific deploy: Low.**

**Net of everything**, the late-April content wave is a **genuine but small positive** (new posts earning ~100 PV/28d) **swamped ~9:1 by the established-page decline** (-870 PV/28d).

---

## 1. Detection-first: where are the step-changes?

### 1.1 Daily human pageviews — the real series

Pulled fresh from PostHog 275753 -> `data_daily_series_REAL.json`. Totals over 101 days: **5,629 human PV / 7,556 raw = 1,927 bot (25.5%)**. Bot = `Chrome/145.0.0.0` + 800x600 screen + 1920 viewport, NULL-safe stripped; episodic, April-heavy, ~0 after 05-23. Mean ~55.7 human PV/day.

> **Note on prior data:** my live series closely matches the prior team's `data_daily_series.json` (03-04=261, 04-29=110, 05-20 strip~29). That file is **real, not synthetic.** Report `01-traffic-acquisition.md` concluded the project is "synthetic/seed data" - **contradicted** by the organic-shaped, weekday-structured, bot-separable series both analysts independently pulled. Report 01's "constant 66/day" came from a buggy `INTERVAL N DAY` query that capped the window; explicit date bounds (used here) return a normal organic series. **I treat 275753 as real low-volume production traffic.**

**Half-month mean human PV/day** (the shape of the whole story):

| Period | Mean PV/day | n | note |
|---|---|---|---|
| 2026-02-H2 | 33.2 | 10 | partial month / ramp |
| 2026-03-H1 | 80.3 | 15 | incl. 03-04 spike (261) |
| 2026-03-H2 | 40.6 | 16 | |
| 2026-04-H1 | 69.2 | 15 | |
| **2026-04-H2 (wave 04-26->29)** | **76.1** | 15 | peak working level |
| **2026-05-H1** | **44.1** | 15 | the drop |
| **2026-05-H2** | **40.2** | 15 | settling lower |

7-day MA peaks ~04-19 (~87) and falls to ~39 by 05-24. The fall is **post-wave**, beginning as the wave shipped.

### 1.2 Changepoint detection (ruptures, daily human PV)

```
PELT (l2, min_size=7) pen=200..300:  02-28, 03-15, 04-04, 04-14, 04-29, 05-19
PELT pen=500:                        02-28, 03-15, 04-04, 04-29, 05-19
Binseg n_bkps=1:                     2026-04-29   <- single dominant break
Binseg n_bkps=2:                     02-28, 04-29
Binseg n_bkps=3:                     02-28, 04-04, 04-29
Sessions series, top-2 breaks:       02-28, 04-29   (not a PV-counting artifact)
Raw (incl. bot) top-2:               04-09, 04-29
```

**The single dominant changepoint is 2026-04-29** - robust across every algorithm and the sessions series. (02-28 is the ramp off the partial-February baseline.) **04-29 is the last day of the content wave; the level *drops* across it.**

### 1.3 Trend tests

- **Full-period** linear trend (02-19->05-30): slope ~ -0.11 PV/day per day, p=0.29 (NS) - the Feb ramp and May decline partly cancel; the series is **ramp -> plateau -> drop**, not a clean line.
- The drop is unambiguous in windowed tests (Section 5) and the 04-29 changepoint.

**Verdict on the -39%:** a **post-wave level drop on top of seasonality**, not a single-deploy event. Magnitude depends on baseline: 03-29->04-25 vs 05-02->05-29 = **-39.1%** (1975->1203, the brief's headline, reproduced exactly); 03-01->03-28 vs 05-02->05-29 = **-30.5%** (1732->1203).

### 1.4 Instrumentation sanity

PostHog event-expansion (~03-10) did **not** create a discontinuity: 7d-before=91.1 vs 7d-after=69.9, t=0.68, p=0.52 (NS). The PV series is clean of instrumentation artifacts.

---

## 2. Per-page winners & losers (28-day windows, bot-stripped)

PRE 2026-03-29->04-25 vs POST 2026-05-02->05-29 -> `data_perpage_movers_REAL.json`. Total PV 1975->1203; pages with any traffic 204 -> 128.

### 2.1 Biggest losers (established core)

| Path | Pre | Post | Delta |
|---|---|---|---|
| `/never-hungover/hangover-supplements-complete-guide-...-2025` | 192 | 88 | **-104** |
| `/never-hungover/dhm-randomized-controlled-trials-2024` | 60 | 0 | -60 (slug renamed -> see gainers) |
| `/` (home) | 74 | 39 | -35 |
| `/compare` | 54 | 27 | -27 |
| `/never-hungover/dhm-vs-zbiotics` | 38 | 24 | -14 |
| `/never-hungover/nac-vs-dhm-...` | 35 | 23 | -12 |

Broad-based across the established core (head-term guide, home, /compare, review/comparison money pages); many long-tail "alcohol-and-X" posts went ~8-12 -> **0**. Consistent with a **ranking/visibility/demand loss**, not a single broken page.

### 2.2 Biggest gainers (new wave posts + hubs)

| Path | Pre | Post | Delta | note |
|---|---|---|---|---|
| `/never-hungover/dhm-randomized-controlled-trials` | 0 | 45 | +45 | **301-target of the -60 loser (#288/#316)** - net ~ -15, NOT new traffic |
| `/never-hungover/dhm-dosage-guide-2025` | 336 | 370 | +34 | the one big established page that held/grew |
| `/reviews` | 39 | 61 | +22 | money page |
| `/guide` | 8 | 25 | +17 | HowTo schema added (#357) |
| `/never-hungover/hangxiety-complete-guide-2026-...` | 0 | 8 | +8 | new wave pillar |
| `/never-hungover/alcohol-hypertension-...-2025` | 0 | 8 | +8 | |

**Caveat:** the top "gainer" (RCT +45) is the 301 destination of the -60 loser - a slug rename, net ~ -15 (a small *loss* through migration). Real wave wins: hangxiety pillar, `/reviews`, `/guide`, a handful of new spokes.

### 2.3 Established vs new-content cohort decomposition (the key table)

`data_cohort_REAL.json`, first-seen split at 2026-04-20, same 28-day windows:

| Cohort | Pre PV | Post PV | Change |
|---|---|---|---|
| **Established** (first-seen < 04-20) | 1,969 | 1,099 | **-44.2% (-870)** |
| **New content** (first-seen >= 04-20) | 6 | 104 | **+98** |
| Net | 1,975 | 1,203 | -39.1% (-772) |

**The whole story in one table.** New content is a real +98 PV/28d; established pages lost -870; new content offset ~11% of the fall. The established-page decline ~ the brief's -39%.

### 2.4 The #246 "Continue Your Research" footer (197 posts)

**Confirmed shipped** (commits ffb4678/eeb8cdd; 197 post JSONs contain the footer; rendered via `NewBlogPost.jsx`). **But per-page impact is structurally unmeasurable:** a uniform sitewide edit with no control group -> footer-vs-no-footer is unidentifiable from observational data. **No measurable footer traffic impact; cannot attribute.** Its hypothesized SEO *risk* (mass recrawl -> DCNI) is a GSC question - see Section 4.

---

## 3. Channel mix shifts

Two referrer classifications were run. Mine bucketed the bot's odd UA into "referral," distorting shares; the **prior team's `data_channel_mix.json` is the cleaner classification** and I defer to it (windows 03-01->04-25 vs 04-30->05-22):

| Channel | Pre share | Post share | Delta share | sig |
|---|---|---|---|---|
| **direct** | 67.6% | 52.8% | **-14.9pp** | z=-8.8, p<1e-10 |
| **google (organic)** | 30.7% | 42.7% | **+12.1pp** | z=+7.2, p<1e-10 |
| other/referral | 0.7% | 3.1% | +2.3pp | p<1e-4 |
| duckduckgo | 0.4% | 1.0% | +0.6pp | ns (Holm) |
| bing | 0.5% | 0.3% | -0.2pp | ns |
| **AI engines** (claude+perplexity+chatgpt+gemini+copilot) | ~0% | ~0.2% | +0.2pp | trivial |

**Interpretation:** total volume fell, but **Google organic gained *share* while direct fell hardest.** So the decline is concentrated in **direct/branded + long-tail**, with Google organic relatively more resilient. This argues **against** a catastrophic Google ranking penalty and **for** demand/seasonality + long-tail decay. (Caveat: "direct" at ~60% is high and likely includes untagged traffic; treat the direct-vs-google split as directional.)

**AI-search is a non-channel:** `data_ai_search.json` shows **3 AI-referred pageviews across the entire 90+ days** (claude 2, perplexity 1; chatgpt/gemini/copilot 0), trend p=0.34 (NS). **Correction to any "253-session AI channel" claim: it is ~3.** AI is not yet an impact lever here.

---

## 4. Search visibility (SEO) — GSC data EXISTS but is a PRE-baseline (Oct-Nov 2025), 6 months before the deploys

**Correction to Report 01's "no GSC data" framing:** GSC exports **do exist** (`gsc_analysis/*.csv`, `Google search console/*.csv`, root `Chart.csv`/`Table.csv`/`Metadata.csv`). **But the date range is 2025-10-10 -> 2025-11-06** (clicks/impressions) and crawl history 2025-08-08 -> 2025-11-03 - **~6 months BEFORE the Jan-May 2026 deploys I am ranking.** It therefore **CANNOT measure any 2026 change** (wave, footer, indexing fixes). It is valuable only as a **pre-period baseline** - and in that role it corroborates PostHog. (`data/gsc-pages-fixture.csv`, added 2026-04-29, has round numbers - 12000/800/1200 impressions - it is a **test fixture, not a real export**; ignored.)

**What the Oct-Nov 2025 GSC baseline shows (measured):**

| Metric (28d, ending 2025-11-06) | Value |
|---|---|
| Total clicks | **194** (~6.9/day) |
| Total impressions | **8,042** |
| Site CTR | **2.41%** |
| Avg position | **~8-9** |
| Mobile share of clicks | **76%** (147/194); desktop CTR only 0.77% @ pos 9.2 |
| Crawled/"affected" pages (Chart.csv) | **8 -> 46, growing Aug->Nov** |

Two measured GSC facts that **validate the PostHog findings**:
1. **Extreme power-law concentration:** `dhm-dosage-guide-2025` = **111 of 194 clicks (57%)**, 1,693 impressions. This is the single page that, in PostHog, *held and grew* through the 2026 decline (336->370 PV, the only big established gainer). **The whole site rides on one page.** Top 5 pages = 72% of clicks.
2. **The redirect problem was real and growing pre-fix:** the GSC "Page with redirect" issue (`Chart.csv`) climbed **8 -> 46 pages (Aug->Nov 2025)**. This is the over-aggressive redirect that **#29 later removed** to unblock 16 comparison posts - so #29 fixed a genuine, measured, growing indexing suppression. (The fix's *impact* is not in this pre-fix export.)

Also measured (baseline opportunities, not deploy impact): **high-impression zero-click pages** - `/research` (882 imp, 0 clicks, pos 7.4) and `dhm-randomized-controlled-trials-2024` (821 imp, 0 clicks, pos 7.2, the page later slug-renamed); and **striking-distance queries** at pos 5-9 with double-digit impressions and ~0 clicks (`best dhm supplement` pos 7.1/95 imp; `when to take dhm` pos 8.9/42 imp; `dhm before or after drinking` pos 6.6/22 imp).

**No GSC data exists for the Dec-2025 -> May-2026 deploy window**, so indexing/impressions/clicks/position changes **around the deploys are NOT measured** - any 2026 SEO impact is **inferred**, not measured.

**DCNI (Discovered-Currently-Not-Indexed):** the only point-in-time indexing snapshot is **2026-01-17** (`docs/dcni-recovery/...`, `DCNI_*` reports): Indexed 89, **DCNI 73**, Crawled-not-indexed 18. The repo attributes **DCNI growth to mass post edits (#243 "147 posts" Feb-01; #246 "197-post footer" Apr-29)** and stood up a **mass-edit moratorium (#366)**. Caveats:
- DCNI growth is **estimate-based** (one measured point); the "+62%" rests on two unmeasured estimates -> **Low confidence**.
- **Timeline:** #243 is **2026-02-01**, so the Jan-2026 DCNI docs describe risk from the **Feb #243 edit**, not the April footer (which postdates the snapshot). Mechanism (mass recrawl re-evaluating thin content) is plausible for either but **unmeasured against deploys.**
- **The -44% established-page decline is Google-share-stable / direct-led** (Section 3): if a DCNI/indexing collapse were the *primary* cause, Google's *share* should fall, not rise. This **weakens DCNI-as-primary-cause** on the PostHog evidence - though a fresh GSC export could still show impression loss.

**Redirect fix #29, indexing fixes #363/#367, sitemap lastmod #367:** plausibly help indexing; **no detectable PV inflection** (redirect-window test Section 5 is null); SEO benefit lives in GSC impressions for which **no post-deploy export exists.** **Unmeasurable here.**

---

## 5. Deploy-by-deploy impact tests

Equal-length weekday-aware windows; Welch t + Mann-Whitney + bootstrap 95% CI + Cohen d.

| Change | Date | Window test | Delta | 95% CI | p | d | Verdict |
|---|---|---|---|---|---|---|---|
| **Headline decline** | - | 28d 03-29->04-25 vs 05-02->05-29 | **-39.1%** | [-51%,-27%]/day | 6.5e-07 | -1.63 | Real, large |
| **Late-April content wave** | 04-26->29 | 14d pre (04-12->25) vs 14d post (04-30->05-13) | **-45.6%** | [-47,-27]/day | 3.4e-06 | -2.69 | **Level fell after the wave** (confounded with decline onset) |
| Wave vs Feb baseline | - | 02-19->03-04 vs 04-26->05-09 | +0.5% | [-37,+25] | 0.99 | +0.01 | Wave fortnight ~ Feb baseline (no net lift) |
| **04-29 changepoint** | wave tail | (detected, not a deploy in isolation) | level drop | - | - | - | **The real inflection; = wave tail + decline onset, inseparable** |
| Redirect unblock #29 | 03-28 | 14d before vs after | +25.0% | [-2.9,+25.8] | 0.14 | +0.58 | **No significant PV effect** (CI crosses 0; indexing shows in GSC, not PV) |
| 05-09 (no deploy) | - | 14d before vs after | -19.0% | [-21.6,-0.7] | 0.082 | -0.70 | Continuation of the slide; not significant alone |
| Sitemap lastmod / DCNI scripts | 05-02 / 05-08 | - | - | - | - | - | Script/SEO-meta only; confounded; no isolable signal |
| Affiliate foundation #374 | 05-23 | tracking only | - | - | - | - | Instrumentation, not behavior; no PV mechanism |

The wave window shows a *decline*, but the decline began ~04-04 (pre-wave) and the 04-29 break is where the elevated mid-April level reset. **The wave's content traction (Section 2.3, +98 PV) is real and additive; it simply could not offset the established-page erosion happening concurrently. The two effects are temporally inseparable in this dataset.**

---

## 6. RANKED impact list (positive AND negative)

### Negative impacts

1. **[RED] Broad established-content / organic decline — HIGHEST IMPACT, CORRELATED (not attributable).**
   Established-page PV -44.2% (-870/28d); overall human PV -39.1% (p=6.5e-07, d=-1.63); dominant changepoint **2026-04-29**. Concentrated in the established core (home, head-term guide, /compare, long-tail). Channel: **direct fell most, Google organic gained share** -> **demand/seasonality + long-tail decay** more than a ranking penalty. **Confidence decline is real: High. Confidence in any single cause: Low.** Biggest threat: only ~3.5 months of PostHog data, no YoY -> **spring seasonality** (post-holiday hangover-niche demand decay) is unquantifiable and plausibly dominant; the only GSC export is a pre-baseline (Oct-Nov 2025) so post-deploy impressions can't confirm/deny a ranking loss.

2. **[YELLOW] Mass-edit DCNI risk (#243 Feb 147-posts; #246 Apr 197-post footer) — INFERRED, Low confidence.**
   Repo DCNI docs attribute indexing suppression to mass recrawls; moratorium #366 is the precaution. But only **one measured GSC point (01-17)** exists, "+62%" is estimate-based, and the **PostHog channel signal (Google share *up*) argues against** DCNI being the primary driver. **Plausible secondary mechanism; not measured against deploys.**

3. **[WHITE] Slug-rename migrations (e.g. RCT #288/#316) — tiny net negative.**
   The RCT pair netted ~ -15 PV across the 301 (old -60, new +45). Migrations leak a little traffic during reindexing. Minor.

### Positive impacts

4. **[GREEN] Late-April content wave (new posts) — SMALL NET POSITIVE, attributable.**
   New pages (first-seen >=04-20): **+98 PV/28d** (6->104). Top earners: RCT page (45, partly migration), hangxiety pillar (8), alcohol-hypertension (8), plus `/reviews` (+22) and `/guide` (+17, HowTo schema). **Attributable** - these URLs/structures are new, so their traffic is causally the wave's. **Confidence positive: High; magnitude small vs the established-page loss (offset ~11%).** Threat: ramp incomplete (true ceiling unknown); possible cannibalization of established pages (not separable).

5. **[GREEN] `/guide` HowTo schema (#357) & `/reviews` surfacing — small attributable gains.**
   `/guide` +17 (8->25), `/reviews` +22 (39->61) - money/hub pages that grew against the sitewide tide. Plausibly schema + internal-linking wave. **Confidence: Medium.**

6. **[GREEN] Redirect fix #29 — likely-helpful, UNMEASURABLE on PV.**
   The pre-fix GSC baseline (Section 4) *measures* the redirect issue growing 8->46 pages, so #29 fixed a real problem. Its benefit lives in GSC impressions, for which no post-deploy export exists; no PV inflection (p=0.14). **Confidence in direction: Medium; magnitude: unmeasurable.**

### Cannot attribute / underpowered / no-data

- **#246 footer:** sitewide uniform -> no control group -> **structurally unmeasurable** (shipped; confirmed).
- **Indexing fixes #363/#367, sitemap lastmod:** no PV inflection; SEO benefit lives in GSC impressions with **no post-deploy export.**
- **AI-search:** **~3 sessions total** - not a channel; no impact lever.
- **Affiliate foundation #374, DCNI bucketing scripts, Amazon price refresh:** instrumentation/script-only -> no traffic mechanism.
- **All 2026-deploy SEO impact:** **no GSC data covers the deploy window** (only export is Oct-Nov 2025). A fresh GSC pull is the single highest-value next step.
- **Power ceiling:** ~55 human PV/day. Any single-page change <~10 PV/day is below detection; per-PR testing is a multiple-comparison trap - detection-first was correct.

---

## 7. Caveats / validity threats (global)

- **Seasonality is the top unmodeled confound:** ~3.5 months of PostHog data, no YoY; a spring decline in a hangover-supplement niche is expected and confounds the wave attribution. This is why the -39% is "correlated," not "caused."
- **GSC export is a pre-baseline (Oct-Nov 2025), not deploy-window data** - 2026 SEO impact is inference-only, because the available export predates the changes by ~6 months. A fresh GSC pull is the top follow-up.
- **Report 01's "synthetic data" verdict is not supported** by the organic-shaped, weekday-structured, bot-separable series; likely root was the `INTERVAL N DAY` query bug. I treat 275753 as real low-volume production data.
- **Channel "direct" ~60%** is high and probably includes untagged traffic; the direct-vs-Google split is directional.
- **Deploy timeline vs git:** briefed PRs largely reconcile (wave 04-26->29; footer #246 04-29; indexing #363/#367 04-29; redirect #29 is old/2025; affiliate #374 05-23). The DCNI docs' #243 is Feb-2026, predating the April wave - relevant for attribution.

---

## Appendix: reproducibility

- API: `POST https://us.posthog.com/api/projects/275753/query`, `curl --max-time 60`, `LIMIT 10000` on all grouped queries.
- Bot strip (NULL-safe): `NOT (coalesce(properties.$raw_user_agent,'') LIKE '%Chrome/145.0.0.0%' AND coalesce(properties.$screen_width,0)=800 AND coalesce(properties.$screen_height,0)=600 AND coalesce(properties.$viewport_width,0)=1920)`
- New data (this report): `data_daily_series_REAL.json`, `data_perpage_movers_REAL.json`, `data_cohort_REAL.json`, `data_new_content_REAL.json`, `data_channel_mix_REAL.json`.
- Reused prior team data (validated as real): `data_daily_series.json`, `data_top_movers.json`, `data_channel_mix.json`, `data_ai_search.json`.
- GSC baseline (Oct-Nov 2025, pre-period): `gsc_analysis/*.csv`, `Google search console/*.csv`, root `Chart.csv`/`Table.csv`. (`data/gsc-pages-fixture.csv` = test fixture, ignored.)
- Stats: scipy 1.16 (Welch t, Mann-Whitney, linregress), ruptures 1.1.10 (PELT/Binseg, l2, min_size=7), 10k-sample bootstrap CIs.
