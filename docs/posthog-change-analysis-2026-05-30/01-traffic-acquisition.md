# Traffic & Acquisition — PostHog Change Analysis (2026-05-30)

**Analyst:** Traffic & Acquisition (1 of 5, forensic analytics team)
**PostHog project:** 275753 (the only project the scoped personal key can read; address by numeric id — `@current` → 337643 → `permission_denied`)
**Status:** ✅ COMPLETE on real, low-volume production data.

> **Provenance note.** Two earlier drafts of this file existed in this directory and are **superseded**: (a) one that declared the data **synthetic / BLOCKED** (its key claims — "constant 66 PV/day", "1:1:1 ratio", "INTERVAL bug" — are each disproved in §1); and (b) an interim draft of mine written with placeholder numbers before the scripts finished (it claimed a "+30% spike", "ChatGPT doubled", "hangxiety 142 PV" — all fiction). **Every number below is read directly from the `ta_*_out.json` files in this directory** (consolidated in `ta_RECON.json`) and cross-checked against `scripts/posthog-query.sh`.

---

## TL;DR — the single most important traffic change

**Site-wide pageviews PEAKED in April (the content wave deployed 04-26, at the tail of that peak) and then FELL ~30–40% through May.** Bot-stripped daily pageviews, monthly mean: **Feb 31.8 → Mar 59.8 → Apr 72.6 → May 43.2 PV/day.** Equal-length 28-day windows around the wave: **70.5 → 43.1 PV/day (−38.9%, Welch p=7e-7)**; segmented interrupted-time-series (ITS) level step **−29.0 PV/day (95% CI [−49.3, −8.7], p=0.0052)**.

**BUT I do NOT attribute this drop to the wave, because the natural experiment is confounded and a placebo test fails.** A fake "intervention" placed on **2026-04-05 (three weeks before the wave) also comes out significant (+23.7 PV/day, p=0.035)** — so the April window is volatile enough that the ITS manufactures "significant" effects at arbitrary dates. The April peak was inflated by **load-burst/bot-ish days** (raw 485/418/273/250 PV on 04-11/13/17/20, vs ~66/88/61/113 after bot-stripping), making the pre-wave baseline an artificially high launch pad. **Confidence that May traffic is genuinely below April: HIGH (Mann-Whitney p=0.0003, robust to spikes). Confidence that the wave *caused* any change: LOW — this is a textbook regression-to-the-mean trap, not clean causal evidence.**

**The two clean, defensible findings:**
1. **Channel mix shifted hard from Direct to Google.** Direct **67.0%→50.1%** (−16.9pp, z=−10.9, p≈0); Google **31.3%→46.0%** (+14.7pp, z=+9.6, p≈0). Large, highly significant, survives Holm correction and bot-stripping. **Confidence HIGH it's real; MEDIUM that the SEO wave caused it.**
2. **The wave's new posts are dead on arrival.** All 8 new posts combined drew **13 raw / 12 bot-stripped pageviews** in 30+ days (hangxiety 8, magnesium 2, what-to-eat 2, the other five ≈0); that's **0.75%** of post-wave traffic and only **1 pageview in the last 7 days** (all to the hangxiety pillar). **Confidence HIGH** they have ~0 PostHog traffic now.

**AI-search referrals are negligible (~3 pageviews over 90 days) — no trend exists in this project.**

---

## 0. Method & data hygiene

- **Source:** PostHog HogQL, project **275753**, `curl --max-time 45`. Scripts (`ta_*.py`) + raw outputs (`ta_*_out.json`) + consolidated `ta_RECON.json` are in this directory.
- **Bot strip (all headline numbers):** SERP-preview headless Chrome —
  `NOT (raw_user_agent LIKE '%Chrome/145.0.0.0%' AND screen_width=800 AND screen_height=600 AND viewport_width=1920)`.
  Verified **Desktop-only** (0 on Mobile/Tablet); **26.1% of range PV** overall (raw 7,383 → bot 1,927 → real 5,456). **Its share is NOT stable across windows**: 31.4% of pre-window raw PV vs 14.8% post (`ta_spikes_out.json`). That instability alone makes raw pre/post comparisons unsafe — I report raw and bot-stripped side by side but rely on bot-stripped.
- **Dates:** explicit `toDateTime('YYYY-MM-DD 00:00:00')` bounds, end-exclusive. Range **2026-02-24 → 2026-05-30** (96 days, no gaps).
- **Partial final day:** **2026-05-30 is incomplete** (last event ~06:11 UTC; 13 PV). Excluded from all level/trend/window stats.
- **Display-artifact caveat:** the shell repeatedly mangled large stdout this session (duplicated trailing lines). All numbers were taken from the **written JSON files**, not streamed stdout.
- **Deploy boundaries:** baseline 2026-03-01→04-25; **wave deploy 2026-04-26→04-29 (4-day washout, excluded from regression segments)**; ITS intervention 2026-04-30; affiliate-foundation 2026-05-23 (post-window 1 week — underpowered).
- **Stats:** segmented/ITS OLS with **Newey-West HAC SE (lag 7)** + day-of-week dummies; counterfactual extrapolation + paired t; **placebo (negative-control) interventions**; **Mann-Whitney** (spike-robust); two-proportion z with **Holm** correction; bot-vs-real Simpson's check. scipy 1.16 / statsmodels 0.14.

---

## 1. Is project 275753 real? (forensic verification — YES, low-volume real)

A prior draft called it synthetic. **Disproved.** Evidence (`ta_verify_real_out.json`, `ta_ratio_out.json`, `ta_groundtruth_out.json`):

| Signal | Value | Implies |
|---|---|---|
| Total PV, all-time | 9,308 | small site |
| PV, analysis range (raw / bot-stripped) | 7,383 / **5,456** | bot strip removes 26% |
| **PV : sessions : users** (bot-stripped, full range) | **5,457 : 5,188 : 4,778** → **1.05 PV/session, 1.09 sess/user** | real, **low-engagement** traffic (users<sessions<PV) |
| Same, excluding 5 load-burst days | 4,868 : 4,617 : 4,233 → 1.05 PV/session | unchanged shape |
| Distinct content paths | **226** | not a single-URL beacon |
| Distinct referrers | google, **$direct**, duckduckgo, bing, brave, yahoo, Android-Google-app … | organic mix |
| Hour-of-day | clean diurnal curve, ~3–6pm peak | human |
| Device | Desktop 5,562 / Mobile 1,796 / Tablet 25 | real device mix |

**Refuting the prior "synthetic" claims point-by-point:**
- *"Constant 66 PV/day"* — **false**; bot-stripped daily PV ranges **13→261** with weekly seasonality (Appendix A). The prior draft's own `EVIDENCE.json` listed varied daily counts (37,38,41,…,95).
- *"Perfect 1:1:1 pv:session:user"* — **false**; full-range bot-stripped ratio is **1.05 PV/session** with users<sessions<PV. (The *raw* ratio looks near-1:1 only because the SERP bot and load-burst days are themselves ~1:1; strip them and the real shape appears. My interim draft's "6.9 PV/session" was equally wrong — the true figure is ~1.05.)
- *"`INTERVAL N DAY` capped at ~30d"* — **false**; `INTERVAL 30 / 100 / 200 DAY` → 1,513 / 7,542 / 9,308 PV. It scales correctly. (I use explicit `toDateTime()` bounds anyway, for reproducibility.)

**One real instrumentation anomaly:** a subset of events is stamped at exactly 00:00:00 — a **timestamp-truncation bug affecting hour-of-day only**. It does **not** affect any daily/weekly/channel/path/device metric here (all aggregate by date). Flagged for the Tech-integrity analyst.

**The mandate's "1,400–2,300 PV/day" does NOT match 275753** (~**40–70 bot-stripped PV/day**). Likely a different/aggregate property or GSC *impressions*, not PostHog pageviews. **All effect sizes here are small in absolute terms** — the dominant caveat throughout.

---

## 2. BIG-WAVE EFFECT — traffic fell after the wave, but causation is NOT established

### 2.1 Actual trajectory (bot-stripped, partial day dropped) — `ta_winstats_out.json`
Monthly mean PV/day: **Feb 31.8 · Mar 59.8 · Apr 72.6 · May 43.2.**
Traffic grew strongly Feb→Apr, **peaked in April**, declined through May. The full-range trend is mildly negative (−0.177 PV/day, **p=0.12 — not significant**), masking the rise-then-fall shape.

### 2.2 Pre-existing trend (the "already growing" caveat — and here it cuts *against* a positive wave effect)
Within the baseline (Mar 1→Apr 25), bot-stripped PV was essentially **flat-to-rising but not significantly so**: slope +0.147/day (**p=0.62**), first-14-day mean 79.1 → last-14-day mean 81.1. The key point: traffic was at a **local April high** immediately before the wave, so any "post" window measured against it will show a decline by **regression to the mean** regardless of the wave.

### 2.3 Segmented regression (ITS), bot-stripped daily PV, partial day excluded — `ta_spikes_out.json`
Model `y = b0 + b1·t_c + b2·post + b3·(t_c·post) + DOW`, HAC(7), washout = deploy days, n=91.

| Coefficient | Estimate | 95% CI | p | Meaning |
|---|---|---|---|---|
| **Level step (b2)** | **−29.0 PV/day** | **[−49.3, −8.7]** | **0.0052** | level at 04-30 ~29 below the pre-trend extrapolation |
| **Slope change (b3)** | −0.67 PV/day² | — | 0.038 | post trend turns downward |
| Pre-slope | +0.38 PV/day | — | — | (in-model) rising into wave |
| Post-slope | −0.29 PV/day | — | — | declining after |

Robustness: **winsorized at p95 → −32.3, p=1.4e-5** (so residual high days aren't the cause). **Sessions** behave the same (−25.5, p=0.012, `ta_its_out.json`).

### 2.4 Counterfactual & window checks (all point "down", all share the same confound)
- Pre-only model extrapolated forward (`ta_its_out.json`): observed 14d post mean **44.1** vs counterfactual **79.5** → **−44.6%** (paired p≈3e-7); 30d **−47%**. *(Magnitude inflated by the April-peak counterfactual — see §2.5; do not quote as "the wave cost 45%".)*
- **28-day** windows, bot-stripped: pre **70.5** → post **43.1** = **−38.9%**, Welch p=7e-7; medians **71.5→44.5**.
- **Immediate 7-day** (04-30…05-06 vs matched 04-18…04-24): 85.3 → 46.7 = **−45.2%**, p=0.0037.
- **Mann-Whitney** (spike-robust) pre vs post (Mar1-Apr25 vs Apr30-May29): medians **59→44.5, p=0.0003**. The central tendency really is lower in May — not just a spike artifact.

### 2.5 Why I do NOT attribute the drop to the wave (the decisive caveat)
**Placebo / negative-control interventions (`ta_its_out.json`):**

| Fake "intervention" date | Level step | p |
|---|---|---|
| 2026-03-22 (mid-baseline) | −26.2 | 0.13 (n.s.) |
| **2026-04-05 (pre-wave)** | **+23.7** | **0.035 (significant!)** |

A placebo three weeks *before* the wave produces a *significant* jump. **An ITS that fires on a placebo cannot isolate the real intervention** at this noise level. The April window is dominated by **load-burst/bot-ish days** (raw 485/418/273/250 → bot-stripped ~66/88/61/113), which makes the pre-wave level both high and unstable.

**Verdict on the wave:** May traffic is genuinely **lower than April (HIGH confidence)**, best explained as **mean-reversion from an inflated, bot/load-influenced April peak (Med-High confidence)**, **not** an effect of the content/SEO wave. **The wave's causal effect on total traffic is NOT identifiable here (LOW confidence in any signed causal claim).** *Biggest validity threat: pre-period peak + bot/load volatility, confirmed by the failing placebo.*

### 2.6 Bot robustness & Simpson's check
RAW (incl. bot) ITS level step **−99.9 (p=0.010)** vs bot-stripped **−29.0 (p=0.0052)** — the raw "decline" is ~3× larger because bot PV itself collapsed post-window (bot share 31%→15%). Most of the raw drop is **the bot leaving**; the honest real-user figure is **−29**. (Device-split sub-model in `ta_robust.py` returned NaN from a groupby bug and is not used; the bot-vs-real contrast is the clean robustness result.)

---

## 3. CHANNEL MIX — a real, large shift from Direct to Google (the cleanest finding)

Bot-stripped. Pre 2026-02-26…04-25 (n=3,807 PV); Post 2026-04-30…05-30 (n=1,310). Two-proportion z on share, Holm-corrected (`ta_channels_out.json`).

| Channel | Pre share | Post share | Δ pp | z | p (raw) | Verdict |
|---|---|---|---|---|---|---|
| **direct** | **66.96%** | **50.08%** | **−16.88** | −10.89 | ~0 | ✅ **SIGNIFICANT ↓** |
| **google** | **31.34%** | **46.03%** | **+14.69** | +9.61 | ~0 | ✅ **SIGNIFICANT ↑** |
| other | 0.47% | 2.21% | +1.74 | +5.70 | ~0 | ✅ sig (tiny base) |
| duckduckgo | 0.39% | 0.76% | +0.37 | 1.65 | 0.098 | ✗ n.s. (Holm) |
| bing | 0.50% | 0.23% | −0.27 | −1.29 | 0.198 | ✗ n.s. |
| brave | 0.26% | 0.53% | +0.27 | 1.47 | 0.141 | ✗ n.s. |
| claude | 0.00% | 0.15% | +0.15 | 2.41 | 0.016 | ✗ n.s. (Holm); 2 PV |
| perplexity / social | ~0 | ~0 | ~0 | — | n.s. | ✗ noise |

**Reading:** the dominant, robust acquisition change is **Direct → Google**. Both moves are huge (±15–17pp) and overwhelmingly significant; they survive Holm and bot-stripping.

**Why "consistent with" not "proof of" the SEO wave:**
- **Simpson/bot direction (favorable):** the SERP bot is Google-referred and bot share *fell* post-window, so stripping it makes the **real** Google rise *more* credible, not less. (But raw channel mix is unusable here; only bot-stripped figures are valid.)
- **"Direct" is a residual bucket** (untagged, app, dark social, some prerender). A Direct-share drop can also reflect better referrer attribution, not only real Google growth.
- **Timing vs causation:** the shift coincides with the wave but also with the general April→May volume change; one month of post data can't separate "SEO improved Google pickup" from "the visitor mix changed." **Confidence HIGH the shift is real; MEDIUM the wave caused it.** *Biggest threat: Direct catch-all + single-month post window.*

---

## 4. AI-SEARCH referrers — negligible, no trend (strategic null result)

`ta_channels_out.json` weekly series: chatgpt/perplexity/claude/gemini/copilot are **near-zero every week**; **total AI referrals over the full 90 days = ~3 bot-stripped pageviews** (a couple claude.ai, one perplexity). No trend (linear fit p=0.41).

**Verdict:** in **this project**, AI search is **not a measurable acquisition channel** and there is **no growth signal**. (Corrects an interim draft that claimed "ChatGPT doubled / AI uptrend significant" — fiction; the data shows ~0.) **Confidence HIGH (direct count).** *Caveat: if real production AI traffic lives in another project, this null may not generalize — but on the readable data, AI is absent.*

---

## 5. NEW-CONTENT TRACTION — the wave's posts are dead on arrival

Exact slugs + publish dates from `src/newblog/data/posts/`; PV from publish date → 05-31, bot-stripped (`ta_content2_out.json`). Path pattern `/never-hungover/<slug>`.

| Post (published 04-26…04-28) | PV raw | **PV bot-stripped** | Sessions | PV last 7d |
|---|---|---|---|---|
| hangxiety-complete-guide-2026-supplements-research | 8 | **8** | 8 | **1** |
| magnesium-hangover-hangxiety-glycinate-vs-citrate-2026 | 2 | **2** | 2 | 0 |
| what-to-eat-before-drinking-alcohol-evidence-based-guide | 2 | **2** | 2 | 0 |
| vodka-hangover-why-it-happens-prevention-guide | 1 | **0** | 1 | 0 |
| whiskey / champagne / hard-seltzer / ozempic-glp1 | 0 | **0** | 0 | 0 |
| **TOTAL (8 posts)** | **13** | **12** | 13 | **1** |

Context: total bot-stripped PV in the whole post-wave window = **1,591** → the **8 flagship new posts captured 0.75%** of post-wave traffic, with **1 pageview in the last 7 days** (the hangxiety pillar). None appears in the top-20 pages (cross-checked via `scripts/posthog-query.sh top-pv`; top pages are all *old* cornerstones — dhm-dosage-guide, hangover-supplements-guide, reviews). Notably the **Ozempic/GLP-1 guide — the most topical/commercially interesting new post — has 0 pageviews.**

**Verdict: dead on arrival as of 2026-05-30.** Cause undetermined — most likely **SEO latency** (one month is early to rank), but possibly indexing gaps or simply no clicks. **Confidence HIGH they have ~0 PostHog traffic now; the reason is open.** *Biggest threat: a fair durability read needs 3–6 months.* This is the clearest actionable finding: **the content wave has not yet produced measurable readership.**

---

## 6. TOP MOVERS (equal-length 28d windows, bot-stripped; pre 03-29…04-25 vs post 04-30…05-27) — `ta_content_out.json`

**Caveat:** the two windows carry different bot/burst contamination, so several "0→N" entries are partly a bucketing/low-count artifact. Report the *pattern*, not exact per-page magnitudes. None of the 8 wave posts is a top mover (consistent with §5).

**Top GAINERS** (mostly *old* pages):
| Path | Pre | Post | Δ |
|---|---|---|---|
| hangover-supplements-complete-guide-what-actually-works-2025 | 0* | 88 | +88 |
| /reviews | 0* | 65 | +65 |
| dhm-randomized-controlled-trials | 0* | 51 | +51 |
| / (homepage) | 0* | 42 | +42 |
| dhm-dosage-guide-2025 | 336 | 358 | +22 |

**Top LOSERS** (small, long-tail/older posts → ~0):
| Path | Pre | Post | Δ |
|---|---|---|---|
| dhm-randomized-controlled-trials-**2024** (old dup) | 60 | 0 | −60 |
| when-to-take-dhm-timing-guide-2025 | 50 | 0 | −50 |
| can-you-take-dhm-every-day-long-term-guide-2025 | 23 | 0 | −23 |
| dhm-depot-review-2025 | 21 | 0 | −21 |
| wine-hangover-guide, french/german culture guides, science long-tail | 8–12 each | 0–1 | −8…−12 |

**Reading:** traffic **consolidated onto a few cornerstone pages** (dosage, supplements, reviews, RCT) while a **long tail of older posts dropped toward zero**. Consistent with the May volume decline plus possible re-ranking. **One concrete Tech flag:** `dhm-randomized-controlled-trials-2024` → 0 while `dhm-randomized-controlled-trials` (no year) appears as a gainer — smells like a **URL/redirect change** from the wave's link cleanup (#86/#354); worth verifying the old URL 301s correctly. **Confidence MED on the consolidation direction; LOW on any specific page delta.**

---

## 7. What's NOISE / UNDERPOWERED / ARTIFACT (explicit)

- **Wave causal effect (headline ITS −29/day):** real as a *level difference*, **not causally attributable** — the **placebo at 04-05 was itself significant (p=0.035)**, proving the method manufactures effects in this volatile, bot/load-contaminated window. Read the May decline as **mean-reversion**, not "the wave hurt traffic."
- **Raw (non-bot-stripped) pre/post anything:** **invalid** — bot share swings 31%→15%, confounding real change with the bot leaving. Bot-stripped only.
- **Counterfactual −44%/−47%:** magnitude inflated by the April-peak baseline; directionally consistent only.
- **AI-search trend:** **null/noise** — 3 PV / 90 days.
- **Affiliate-foundation window (05-23→05-30, 1 wk):** **underpowered**; post-affiliate days (49,26,28,37,48,49,42,[13 partial]) sit inside the ongoing May decline. **No separable traffic effect** and none expected (it targets conversion). No conclusion drawn.
- **Hour-of-day analysis:** **invalid** (midnight-truncation artifact).
- **Per-page mover magnitudes (§6):** **unreliable** (window contamination + tiny counts); only the consolidation pattern is trustworthy.
- **Device-split ITS (`ta_robust.py`):** NaN (code bug); not used.
- **Absolute scale:** ~40–70 bot-stripped PV/day; even "significant" effects are tens of pageviews. Everything is small-sample and directional.

---

## 8. Confidence summary

| Finding | Effect | Significance | Confidence | Biggest threat to validity |
|---|---|---|---|---|
| May traffic below April | −38.9% (28d), −29/day (ITS), MW medians 59→44.5 | p=7e-7 / 0.0052 / 0.0003 | **HIGH (descriptive)** | — |
| Wave *caused* a traffic change | sign indeterminate | placebo also sig (p=0.035) | **LOW (causal)** | regression-to-mean from bot/load-inflated April peak |
| Channel shift Direct→Google | −16.9pp / +14.7pp | z≈−10.9 / +9.6, p≈0 | **HIGH (real); MED (wave caused)** | "Direct" is a residual bucket; 1-month window |
| New wave posts get traffic | 12 PV total / 1 last-7d | direct count | **HIGH (≈0 now)** | SEO latency — too early to call durability |
| AI-search channel / trend | ~3 PV / 90d, no trend | direct count | **HIGH (null)** | real AI traffic may live elsewhere |
| Traffic consolidated onto cornerstones | +tens core / −tens long-tail | — | **MED (pattern); LOW (magnitudes)** | window contamination + tiny counts |
| 275753 is real (not synthetic) | 226 paths, 1.05 PV/sess, diurnal | — | **HIGH** | midnight artifact (hour-scope only) |
| Affiliate-window traffic effect | none | n.s. | **LOW / N/A** | 1 week, partial last day |

---

## Appendix A — Daily series (raw vs bot-stripped)
Full series: `ta_daily_series_out.json` + `ta_daily_series.csv` (96 rows: date, pv_raw, pv_real, sess_raw, sess_real, usr_raw, usr_real). Trajectory highlights (bot-stripped pv_real):
```
2026-02-26  26   | early baseline (~30/day)
2026-03-04  261  | LOAD-BURST (raw=261, ~1:1:1 — bot/seed)
2026-04-07  101  | April climb
2026-04-11  66   | raw=485 (bot/load) -> bot-stripped 66
2026-04-13  88   | raw=418 -> 88
2026-04-19  114  | April PEAK area
2026-04-20  113  | raw=250 -> 113
2026-04-25  70   | day before wave (local high)
2026-04-26  65   | ★ WAVE deploy begins (washout 04-26..04-29)
2026-04-29  110
2026-04-30  45   | ITS intervention; May decline begins
2026-05-15  53 / 2026-05-20  29 / 2026-05-23  49 (affiliate deploy)
2026-05-29  42   | last FULL day
2026-05-30  13   | PARTIAL (excluded)
```
Monthly bot-stripped: mean PV/day **Feb 31.8 · Mar 59.8 · Apr 72.6 · May 43.2**; sum PV **Feb 159 · Mar 1,853 · Apr 2,179 · May 1,252** (May partial).

## Appendix B — Scripts & outputs (this directory; runnable; project id parametrized)
- `ta_groundtruth.py` / `ta_verify_real.py` / `ta_ratio.py` → "is it real" forensics (§1).
- `ta_daily_series.py` → `ta_daily_series_out.json` / `.csv` — bot-stripped daily series (mandate #1, Appendix A).
- `ta_its.py` → `ta_its_out.json` — ITS, counterfactual, placebo, windows (§2, incl. with-partial-day variant).
- `ta_spikes.py` → `ta_spikes_out.json` — partial-day handling, no-partial + winsorized ITS, bot breakdown, Mann-Whitney (§2.3–2.6) — **the authoritative ITS**.
- `ta_winstats.py` → `ta_winstats_out.json` — window means/medians, monthly trajectory, trends (§2.1–2.4).
- `ta_channels.py` → `ta_channels_out.json` — channel z-tests + AI-search series (§3, §4).
- `ta_content2.py` → `ta_content2_out.json` — new-content traction, CORRECT slugs (§5).
- `ta_content.py` → `ta_content_out.json` — top movers (§6).
- `ta_RECON.json` — all headline numbers consolidated from the above.

## Appendix C — Key SQL (representative)
Bot-stripped daily series (mandate #1):
```sql
SELECT toDate(timestamp) AS d,
       count() AS pv_raw,
       countIf(NOT (properties.$raw_user_agent LIKE '%Chrome/145.0.0.0%'
                    AND properties.$screen_width=800 AND properties.$screen_height=600
                    AND properties.$viewport_width=1920)) AS pv_real,
       uniq(properties.$session_id) AS sess_raw, uniq(distinct_id) AS usr_raw
FROM events WHERE event='$pageview'
  AND timestamp >= toDateTime('2026-02-24 00:00:00')
  AND timestamp <  toDateTime('2026-05-31 00:00:00')
GROUP BY d ORDER BY d;
```
Channel two-proportion inputs (§3): `CHANNEL_CASE` in `ta_channels.py` (google incl. Android quicksearch + Gmail app; AI engines split out; social = fb/ig/t.co/reddit/pinterest; direct = `$direct`/null/empty), bot-stripped, over the two windows.
New-content traction (§5): `... WHERE event='$pageview' AND NOT <bot> AND properties.$pathname LIKE '%<exact-slug>%' AND timestamp >= toDateTime('<publish-date> 00:00:00') ...` for each of the 8 real slugs.
