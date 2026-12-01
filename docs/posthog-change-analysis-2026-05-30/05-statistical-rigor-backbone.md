# 05 - Statistical Rigor Backbone & Methodology Audit
**DHM Guide - PostHog Change Analysis - project 275753 - 2026-05-30**
**Role:** Statistical-rigor backbone / methodology auditor (5-person forensic team)
**Master dataset:** [`master_daily_series.csv`](./master_daily_series.csv) - bot-stripped daily series, **149 days** (2026-01-01 -> 2026-05-29), 0 gaps, sha256:`de52107274710213`

---

## TL;DR for the synthesis lead

> **Is the post-update traffic change a real step/slope change, or just continuation of prior growth + seasonality?**
>
> **The honest answer is model-dependent, and that fact is itself the finding.** There IS a real drop in the raw numbers (the Mar-1..Apr-25 baseline averaged ~66 pv/day; the 31 post-wave days average 45/day). But whether that is *caused by the wave* cannot be cleanly established:
> - **Full-series ITS (Jan-1 baseline):** slope change b3 = **-0.95 pv/day/day**, HAC p=0.0001 - looks significant. **BUT this is largely an artifact:** January was a strong growth ramp (b1 = +0.39 pv/day, p<0.001), so the model fits a rising line through Jan-Apr and then flags post-wave as "below trend."
> - **Clean ITS (Mar-1 baseline, ramp removed - the mandate's baseline window):** b3 = **-0.64**, HAC p=0.125 - **NOT significant**. Level step b2 = -15.8, p=0.12, also NOT significant.
> - **Placebo test is the tie-breaker: 3 of 5 fake intervention dates placed in the pre-period ALSO produce a "significant" b3.** A segmented model that finds slope changes at arbitrary dates is detecting **curvature** (ramp-up then plateau), not a wave effect. **This invalidates the full-series significance.**
>
> **Verdict: after rigorous modeling, the post-update change is best read as the prior growth trend flattening/plateauing, NOT a wave-caused step or slope.** The cleaner specification shows no significant break; the apparent break in the full model is an extrapolation artifact the placebo test exposes. Confidence the wave caused a distinct traffic change: **Low-to-Medium** (cannot confirm; cannot fully exclude).
>
> **The dominant constraint is SCALE.** Baseline ~66 pageviews/day. dow-adjusted daily SD = 35. The smallest pageview level shift detectable at 80% power is **+/-40/day (60%) at 1 week** and **+/-25/day (38%) at 3 weeks**. This project is **statistically too small** to resolve typical content-update effects on daily traffic.

> **AFFILIATE boundary (05-23): abandon - underpowered and instrument-confounded.** Only 7 post-days; the project records just **280 affiliate clicks over 149 days (~1.9/day)**; and the new `affiliate_click` event (#374) is **NOT firing in this project at all** (0 events; only legacy `affiliate_link_click` exists). The CTR MDE is **+155% (relative) at 1 week** - i.e. unmeasurable. Any teammate reporting an affiliate change here is reading noise.

**Single most important warning for the team:** at ~66 pv/day, **almost nothing at day-granularity is adequately powered.** State the MDE next to every null. Prefer pooled-rate metrics over many pageviews; prefer the longest available post-window; and treat any single-specification ITS "significance" with suspicion until a placebo/boundary check clears it (the wave's did not).

---

## 1. Master dataset

One grouped HogQL query over `events` (project **275753**, addressed explicitly - see API note), bot-stripped, validated, written to CSV as the team's single source of truth.

**Validation (programmatic, pandas):** 149 rows x 7 cols - 0 unparseable dates - **0 date gaps (contiguous)** - 0 `dow` mismatches (0=Mon..6=Sun) - 0 days with sessions>pageviews - all metrics non-negative integers - CSV sha256 `de52107274710213`.

### Data-integrity findings (audit log)
1. **Low volume - the headline caveat.** Mean **66 pv/day** over the baseline window; 7,342 pageviews total across 149 days. This drives the entire power section.
2. **History longer than briefed.** Clean data runs to **2026-01-01** (~149 days), not 02-24. **January is a growth ramp** (~25 -> ~90 pv/day). Including it forces a positive pre-trend; this is real, not an artifact - but it makes the segmented model's pre-line an *extrapolation* that biases b3 negative. We therefore report the wave **both** full-series and from 2026-03-01 (ramp removed).
3. **Default-LIMIT trap (caught and fixed).** PostHog capped the grouped query at **100 rows** (`hasMore=true`), which silently truncated an earlier build to end 2026-04-11 - i.e. it would have **excluded all post-wave data**. Fixed with explicit `LIMIT 10000`; verified `hasMore=null`, 148 returned day-rows + 1 zero-filled.
4. **New affiliate event absent here.** `affiliate_click` (#374) returns **0 rows** in 275753; only legacy `affiliate_link_click` fires (~1.9/day). The 05-23 instrumentation change is **not observable** in this project - there is no event-swap discontinuity, and no affiliate volume to power any analysis.
5. **One empty day:** 2026-02-09 had **0 events** in source (verified) - legitimately zero-filled, not a query gap.
6. **Bot filter impact is real but modest** (~21% of raw pageviews; e.g. 2026-04-30 226->? sampled). Retained and applied to every series.
7. **Today (05-30) excluded** (partial day). **Exception outliers** flagged for tech-health: 2026-03-10 (83), 03-11 (56) vs low baseline; total 224 exceptions/149d.
8. **scroll_depth_milestone** uses `properties.depth_percentage` in {25,50,75,90}; scroll-75 = count with depth_percentage >= 75.

### Weekly summary (full daily table in Appendix C)

| week (Mon) | days | pageviews | pv/day | sessions | affiliate | scroll75 | exceptions |
|---|---|---|---|---|---|---|---|
| 2025-12-29 | 4 | 143 | 35.8 | 117 | 8 | 46 | 0 |
| 2026-01-05 | 7 | 185 | 26.4 | 172 | 13 | 42 | 0 |
| 2026-01-12 | 7 | 252 | 36.0 | 241 | 7 | 30 | 0 |
| 2026-01-19 | 7 | 275 | 39.3 | 257 | 10 | 38 | 0 |
| 2026-01-26 | 7 | 412 | 58.9 | 396 | 14 | 32 | 1 |
| 2026-02-02 | 7 | 204 | 29.1 | 190 | 17 | 18 | 0 |
| 2026-02-09 | 7 | 168 | 24.0 | 157 | 4 | 32 | 0 |
| 2026-02-16 | 7 | 239 | 34.1 | 224 | 6 | 55 | 0 |
| 2026-02-23 | 7 | 223 | 31.9 | 210 | 6 | 19 | 0 |
| 2026-03-02 | 7 | 641 | 91.6 | 630 | 3 | 33 | 33 |
| 2026-03-09 | 7 | 520 | 74.3 | 510 | 6 | 22 | 141 |
| 2026-03-16 | 7 | 271 | 38.7 | 261 | 6 | 19 | 0 |
| 2026-03-23 | 7 | 293 | 41.9 | 275 | 14 | 53 | 0 |
| 2026-03-30 | 7 | 352 | 50.3 | 344 | 9 | 42 | 3 |
| 2026-04-06 | 7 | 510 | 72.9 | 488 | 20 | 65 | 36 |
| 2026-04-13 | 7 | 582 | 83.1 | 555 | 15 | 50 | 0 |
| 2026-04-20 | 7 | 560 | 80.0 | 519 | 14 | 85 | 9 |
| 2026-04-27 | 7 | 399 | 57.0 | 380 | 15 | 86 | 0 |
| 2026-05-04 | 7 | 308 | 44.0 | 295 | 24 | 48 | 0 |
| 2026-05-11 | 7 | 332 | 47.4 | 307 | 36 | 65 | 1 |
| 2026-05-18 | 7 | 269 | 38.4 | 240 | 28 | 82 | 0 |
| 2026-05-25 | 5 | 204 | 40.8 | 184 | 5 | 37 | 0 |

---

## 2. Interrupted Time Series - WAVE boundary (2026-04-29), daily pageviews

**Segmented regression:** `pv_t = b0 + b1*t + b2*post + b3*post*(t - t_iv) + sum(dow dummies) + e`. b2 = immediate **level** step; b3 = **slope** change. SEs reported OLS and **Newey-West HAC (maxlags=7)**; trust HAC (autocorrelation present, DW<2).

### 2a. Full series (2026-01-01 -> 2026-05-29, includes January ramp)

_n_pre=118, n_post=31, pre_mean=50.30/day, post_mean=45.39/day, R squared=0.245, Durbin-Watson=1.381_

| Term | coef (HAC) | SE (HAC) | p (HAC) | 95% CI (HAC) | coef (OLS) | p (OLS) |
|------|-----------|----------|---------|--------------|-----------|---------|
| b1 baseline slope (pv/day) | +0.393 | 0.076 | 0.0000 | [+0.24, +0.54] | +0.393 | 0.0000 |
| b2 LEVEL step (pv/day) | -20.453 | 8.904 | 0.0216 | [-37.90, -3.00] | -20.453 | 0.0439 |
| b3 SLOPE change (pv/day/day) | -0.951 | 0.246 | 0.0001 | [-1.43, -0.47] | -0.951 | 0.0660 |

### 2b. Restricted to 2026-03-01 -> 2026-05-29 (ramp removed; the mandate's baseline)

_n_pre=59, n_post=31, pre_mean=65.71/day, post_mean=45.39/day, R squared=0.210, Durbin-Watson=1.599_

| Term | coef (HAC) | SE (HAC) | p (HAC) | 95% CI (HAC) | coef (OLS) | p (OLS) |
|------|-----------|----------|---------|--------------|-----------|---------|
| b1 baseline slope (pv/day) | +0.097 | 0.330 | 0.7689 | [-0.55, +0.74] | +0.097 | 0.6617 |
| b2 LEVEL step (pv/day) | -15.837 | 10.248 | 0.1223 | [-35.92, +4.25] | -15.837 | 0.2151 |
| b3 SLOPE change (pv/day/day) | -0.638 | 0.416 | 0.1250 | [-1.45, +0.18] | -0.638 | 0.3065 |

### Interpretation (plain language)
- **Full series flags a negative slope change** (b3 = -0.95/day/day, HAC p=0.0001) and a small level step (b2 = -20.5, p=0.022). Taken alone this would read as "the wave bent traffic downward."
- **But the clean (Mar-1) specification disagrees:** b3 = -0.64 (NOT significant, p=0.125), b2 = -15.8 (NOT significant, p=0.122). Removing the January ramp removes the significance.
- **Why the divergence:** the full-series pre-slope is +0.39/day (p<0.001) driven by January growth; from March it is only +0.10/day (p=0.77, flat). The segmented model in 2a extrapolates the Jan ramp forward and attributes the natural plateau to a post-wave "slope change." That is an **extrapolation artifact**, not evidence of a wave effect.
- **Autocorrelation:** DW = 1.38 (full), 1.60 (Mar-1) - positive autocorrelation; OLS SEs optimistic. HAC applied throughout.

**Bottom line:** the data are consistent with **prior growth flattening into a plateau**, which the cleaner model does not attribute to the wave. The full-model "significance" fails the placebo check below, so it should not be reported as a real wave effect. Confidence the wave caused a distinct change: **Low-Medium**, bounded hard by power (Sec 5).

---

## 3. Pre/post decomposition + robustness (the decisive guards)

```
Pre-wave slope (full, from Jan-01) : +0.393/day  p=0.0000  CI[+0.24,+0.54]  n=118
Pre-wave slope (from Mar-01)       : +0.107/day  p=0.7409  CI[-0.53,+0.74]  n=59
Post-wave slope                    : -0.564/day  p=0.0287  CI[-1.07,-0.06]  n=31
```
From March, the pre-slope is flat (+0.11, n.s.) and the post-slope is mildly negative (-0.56, p=0.029). The difference is real but small and entirely within the plateau interpretation.

**Boundary-date sensitivity** (slide the assumed break +/-3 days; full series):

| boundary | b2 level | p(b2) | b3 slope | p(b3) |
|---|---|---|---|---|
| 2026-04-26 | -17.07 | 0.043 | -1.051 | 0.000 |
| 2026-04-27 | -19.45 | 0.019 | -0.980 | 0.000 |
| 2026-04-28 | -18.45 | 0.041 | -1.018 | 0.000 |
| 2026-04-29 | -20.45 | 0.022 | -0.951 | 0.000 |
| 2026-04-30 | -27.72 | 0.000 | -0.671 | 0.000 |
| 2026-05-01 | -26.92 | 0.000 | -0.680 | 0.000 |
| 2026-05-02 | -27.70 | 0.000 | -0.624 | 0.000 |

**Placebo interventions** (fake breaks in the pre-period - these *should* be null; they are NOT):

| boundary | b2 level | p(b2) | b3 slope | p(b3) |
|---|---|---|---|---|
| 2026-02-01 | -11.41 | 0.326 | -0.848 | 0.016 |
| 2026-02-15 | +21.39 | 0.132 | +0.033 | 0.917 |
| 2026-03-01 | +40.66 | 0.000 | -0.214 | 0.234 |
| 2026-03-15 | -1.06 | 0.946 | -0.661 | 0.023 |
| 2026-04-01 | +22.62 | 0.070 | -0.983 | 0.000 |

**Reading the guards (critical):**
- Boundary sensitivity: b2/b3 are significant across all real-boundary dates **in the full model** - but so is the placebo, so this consistency is not reassuring.
- **Placebo: 3/5 fake pre-period dates yield significant b3** (e.g. 2026-04-01 b3=-0.98 p=0.0002; 2026-03-15 p=0.023). A genuine intervention effect should NOT be reproducible at random pre-dates. This demonstrates the full-series segmented model is fitting **curvature**, not a discrete wave break.
- **The clean Mar-1 model (no ramp) gives b3=-0.64, p=0.125 - non-significant** - and is the specification to trust.

**Conclusion: the "wave caused a traffic drop" hypothesis does not survive the placebo test.** Report the plateau descriptively; do not claim a causal wave effect on traffic.

---

## 4. AFFILIATE boundary (2026-05-23) - light analysis, power caveat FIRST

> **READ FIRST.** 7 post-days only. Project logs **280 affiliate clicks over 149 days (~1.9/day)**; the new #374 `affiliate_click` event is **not firing here at all**. This boundary is **uninterpretable for affiliate behavior** - the MDE vastly exceeds the daily signal.

```
Pageviews @ 05-23     : b2(level) HAC = -27.04 (p=0.003, OLS p=0.163)  b3 HAC = +0.784 (p=0.508)   [n_post=7]
Affiliate clicks @ 05-23 : b2(level) HAC = -1.037 (p=0.106, OLS p=0.543)  b3 HAC = -0.2875 (p=0.011)
```
- **Pageviews:** the HAC level term looks significant (p=0.003) but **OLS p=0.16** and it is confounded with the same Apr->May plateau. With n_post=7 this is not interpretable. Note the HAC vs OLS divergence is itself a red flag that the result is fragile.
- **Affiliate clicks:** NOT significant on the level term (HAC p=0.11; OLS p=0.54). At ~1.9 clicks/day a daily-count regression has essentially **zero power**. Do not report any affiliate conclusion at this boundary.

**Confidence: Low by construction.** Revisit only after >=3-4 weeks AND after confirming whether `affiliate_click` ever begins firing in 275753.

---

## 5. Power analysis / Minimum Detectable Effect

alpha=0.05, power=0.80. Baseline = **2026-03-01..2026-04-25** (56 days). Pageview MDE: two-sample t on daily means using **day-of-week-adjusted SD** (raw SD=35.36, dow-adjusted=34.83 - the noise the ITS actually fights). CTR & scroll-75 MDE: two-proportion z-test with observed per-window pageview volume as n (~66 pv/day; ~463/week).

| Metric | Window | Baseline | MDE (abs) | MDE (rel) |
|---|---|---|---|---|
| Daily pageviews (level) | 1-week | 66/day | +/-40/day | 60% |
| Daily pageviews (level) | 3-week | 66/day | +/-25/day | 38% |
| Affiliate CTR | 1-week | 2.293% | +3.54pp | +155% |
| Affiliate CTR | 3-week | 2.293% | +1.86pp | +81% |
| Scroll-75 rate | 1-week | 9.25% | +5.99pp | +65% |
| Scroll-75 rate | 3-week | 9.25% | +3.30pp | +36% |

**What this tells the team:**
- **Daily-count metrics are nearly hopeless at short windows.** A pageview level shift must exceed **~60% (1wk)** / **~38% (3wk)** to be detectable. The wave's 31-day window can detect ~38%+ shifts only - so the observed ~30% plateau sits right at the edge of detectability, consistent with the ambiguous ITS.
- **Even pooled-rate metrics are weak here** because total volume is low: CTR is only detectable down to **+1.86pp (+81% relative)** at 3 weeks, and scroll-75 to **+3.30pp** at 3 weeks. At 1 week, CTR needs a **+155%** relative move - unmeasurable.
- **The affiliate boundary cannot support any quantitative claim.** Its CTR MDE (>150% relative at 1wk) exceeds any plausible true effect.

---

## 6. Methodology scorecard - the bar every analyst's claim must clear

Each "X changed after the update" claim must pass all applicable rows (Yes/No/N-A).

| # | Check | Why it matters HERE | Most-at-risk analyses |
|---|-------|---------------------|------------------------|
| 1 | **Power / MDE stated?** | **THE binding constraint at ~66 pv/day.** A null without its MDE is meaningless; an MDE of 38-60% means most nulls are uninformative. | All daily-count metrics; everything at affiliate boundary |
| 2 | **Single-spec ITS cross-checked (placebo/boundary)?** | The full-series wave result was significant but **failed placebo** (3/5 fake dates also significant). One regression is not enough. | Traffic ITS, any segmented-regression claim |
| 3 | **Pre-existing trend separated from intervention?** | Jan ramp (+0.4 pv/day) makes naive pre/post diffs credit/blame the wave for organic dynamics. Use the ramp-free window. | Traffic, conversion narratives |
| 4 | **Level vs slope distinguished?** | Wave shows neither robustly; "+/-X% after launch" framing conflates plateau with effect. | Traffic |
| 5 | **Seasonality / day-of-week handled?** | dow dummies + dow-adjusted SD used; weekend mix shifts otherwise fake changes. | Any raw pre/post mean |
| 6 | **Instrumentation vs behavior separated?** | New `affiliate_click` is **absent** here; legacy event tiny. Any "affiliate jumped/dropped" is instrumentation/noise. | Conversion / affiliate |
| 7 | **Autocorrelation acknowledged?** | DW ~ 1.4; OLS p optimistic (see the OLS-vs-HAC gaps in Sec 4). Use HAC. | Any daily-series regression |
| 8 | **Multiple comparisons corrected?** | 5 analysts x many metrics x 2 boundaries -> ~1/20 false hits by chance. Apply Benjamini-Hochberg to the team's final claim set, or pre-register a few primaries. | Tech-health (many slices), engagement |
| 9 | **Regression-to-mean considered?** | Low daily counts swing widely; a metric flagged *because* it was extreme will revert regardless of any deploy. | "We saw a spike, did the fix help?" |
| 10 | **CIs reported, not bare p?** | At this n, CIs are very wide; a bare p hides how much cannot be ruled out. | All |

### Analysis types most prone to FALSE POSITIVES here
1. **Single-specification ITS / segmented regression on traffic** - the series has curvature (ramp+plateau) that fakes "breaks" at many dates (proven by placebo). **Highest risk.**
2. **Conversion / affiliate** - tiny counts + missing new instrument; any large % change is noise/instrumentation.
3. **Anything at the 05-23 boundary** - 7 days, underpowered.
4. **Tech-health** - many sliceable sub-metrics -> multiple-comparisons inflation; plus exception outliers.
5. **Raw pre/post mean comparisons of pageviews** - would mis-credit the strong Jan-Apr growth trend to the wave.

### And most prone to FALSE NEGATIVES here
- **Every daily-count metric over a 1-week window**, where power is so low (MDE 60%) that real effects up to ~40-60% read as "no change." Always state the MDE so a null is not over-interpreted.

---

## Appendix A - SQL (master series build)

```sql
SELECT
  toDate(timestamp) AS d,
  toDayOfWeek(toDate(timestamp)) AS ch_dow,          -- 1=Mon..7=Sun; remapped to 0..6 in post-processing
  countIf(event='$pageview') AS pageviews,
  count(DISTINCT if(event='$pageview', properties.$session_id, NULL)) AS sessions,
  countIf(event='affiliate_link_click') AS affiliate_clicks,   -- NOTE: 'affiliate_click' (#374) does NOT exist in project 275753
  countIf(event='scroll_depth_milestone' AND properties.depth_percentage >= 75) AS scroll_75_count,
  countIf(event='$exception') AS exceptions
FROM events
WHERE timestamp >= toDateTime('2026-01-01 00:00:00') AND timestamp < toDateTime('2026-05-30 00:00:00')
  AND NOT (properties.$raw_user_agent LIKE '%Chrome/145.0.0.0%'
           AND properties.$screen_width = 800 AND properties.$screen_height = 600
           AND properties.$viewport_width = 1920)
GROUP BY d, ch_dow
ORDER BY d
LIMIT 10000   -- REQUIRED: PostHog defaults to LIMIT 100 and silently truncates (hasMore=true)
```
**API note:** address the project explicitly (`/api/projects/275753/query`). `@current` resolved to project 337643, which this key cannot read and which silently returned `null` results - a trap worth flagging to the whole team.

## Appendix B - Analysis code (Python / statsmodels 0.14.6, pandas 2.3.3)

```python
import pandas as pd, numpy as np, statsmodels.api as sm
from statsmodels.stats.stattools import durbin_watson
df = pd.read_csv("master_daily_series.csv"); df['date']=pd.to_datetime(df['date'])
df = df.sort_values('date').reset_index(drop=True); df['t']=np.arange(len(df))

def segmented(df, ycol, iv_date, maxlags=7):
    d=df.copy(); iv=pd.Timestamp(iv_date)
    d['post']=(d['date']>=iv).astype(int)
    t_iv=d.loc[d['date']>=iv,'t'].min(); d['time_since']=(d['t']-t_iv)*d['post']
    dum=pd.get_dummies(d['dow'],prefix='dow',drop_first=True).astype(float)
    X=sm.add_constant(pd.concat([d[['t','post','time_since']],dum],axis=1)); y=d[ycol].astype(float)
    ols=sm.OLS(y,X).fit()
    hac=sm.OLS(y,X).fit(cov_type='HAC',cov_kwds={'maxlags':maxlags})   # weekly autocorr
    return ols, hac, durbin_watson(ols.resid)
# b2=params['post'] (level), b3=params['time_since'] (slope change)
```
**Power:** `TTestIndPower.solve_power` (pageview level shift, dow-adjusted SD); `NormalIndPower`+`proportion_effectsize` with bisection on delta-p (CTR, scroll-75). **Robustness:** boundary sweep +/-3d, 5 placebo breaks in the pre-period, separate pre/post dow-adjusted slope fits, and a March-only re-fit removing the January ramp.

## Appendix C - Full daily series (149 rows)

| date | dow | pageviews | sessions | affiliate_clicks | scroll_75 | exceptions |
|------|-----|-----------|----------|------------------|-----------|------------|
| 2026-01-01 | Thu | 45 | 38 | 2 | 6 | 0 |
| 2026-01-02 | Fri | 28 | 27 | 0 | 0 | 0 |
| 2026-01-03 | Sat | 34 | 24 | 4 | 31 | 0 |
| 2026-01-04 | Sun | 36 | 28 | 2 | 9 | 0 |
| 2026-01-05 | Mon | 29 | 28 | 3 | 10 | 0 |
| 2026-01-06 | Tue | 23 | 23 | 9 | 2 | 0 |
| 2026-01-07 | Wed | 23 | 23 | 0 | 0 | 0 |
| 2026-01-08 | Thu | 30 | 23 | 0 | 15 | 0 |
| 2026-01-09 | Fri | 34 | 30 | 1 | 4 | 0 |
| 2026-01-10 | Sat | 22 | 21 | 0 | 9 | 0 |
| 2026-01-11 | Sun | 24 | 24 | 0 | 2 | 0 |
| 2026-01-12 | Mon | 40 | 39 | 1 | 7 | 0 |
| 2026-01-13 | Tue | 35 | 35 | 1 | 6 | 0 |
| 2026-01-14 | Wed | 26 | 25 | 1 | 2 | 0 |
| 2026-01-15 | Thu | 30 | 29 | 0 | 0 | 0 |
| 2026-01-16 | Fri | 35 | 33 | 3 | 3 | 0 |
| 2026-01-17 | Sat | 48 | 43 | 1 | 9 | 0 |
| 2026-01-18 | Sun | 38 | 37 | 0 | 3 | 0 |
| 2026-01-19 | Mon | 36 | 34 | 2 | 2 | 0 |
| 2026-01-20 | Tue | 54 | 52 | 0 | 7 | 0 |
| 2026-01-21 | Wed | 36 | 32 | 0 | 9 | 0 |
| 2026-01-22 | Thu | 55 | 53 | 1 | 2 | 0 |
| 2026-01-23 | Fri | 34 | 29 | 3 | 5 | 0 |
| 2026-01-24 | Sat | 36 | 36 | 3 | 10 | 0 |
| 2026-01-25 | Sun | 24 | 21 | 1 | 3 | 0 |
| 2026-01-26 | Mon | 46 | 38 | 0 | 3 | 0 |
| 2026-01-27 | Tue | 65 | 65 | 3 | 2 | 0 |
| 2026-01-28 | Wed | 89 | 88 | 2 | 5 | 0 |
| 2026-01-29 | Thu | 95 | 93 | 5 | 7 | 1 |
| 2026-01-30 | Fri | 48 | 44 | 0 | 5 | 0 |
| 2026-01-31 | Sat | 31 | 31 | 4 | 4 | 0 |
| 2026-02-01 | Sun | 38 | 37 | 0 | 6 | 0 |
| 2026-02-02 | Mon | 34 | 32 | 7 | 2 | 0 |
| 2026-02-03 | Tue | 23 | 21 | 5 | 2 | 0 |
| 2026-02-04 | Wed | 40 | 38 | 1 | 2 | 0 |
| 2026-02-05 | Thu | 32 | 30 | 0 | 5 | 0 |
| 2026-02-06 | Fri | 38 | 33 | 1 | 6 | 0 |
| 2026-02-07 | Sat | 29 | 29 | 2 | 1 | 0 |
| 2026-02-08 | Sun | 8 | 7 | 1 | 0 | 0 |
| 2026-02-09 | Mon | 0 | 0 | 0 | 0 | 0 |
| 2026-02-10 | Tue | 10 | 9 | 0 | 0 | 0 |
| 2026-02-11 | Wed | 37 | 33 | 2 | 23 | 0 |
| 2026-02-12 | Thu | 31 | 30 | 0 | 3 | 0 |
| 2026-02-13 | Fri | 22 | 22 | 1 | 0 | 0 |
| 2026-02-14 | Sat | 43 | 41 | 1 | 4 | 0 |
| 2026-02-15 | Sun | 25 | 22 | 0 | 2 | 0 |
| 2026-02-16 | Mon | 25 | 25 | 2 | 12 | 0 |
| 2026-02-17 | Tue | 35 | 34 | 0 | 8 | 0 |
| 2026-02-18 | Wed | 27 | 24 | 2 | 16 | 0 |
| 2026-02-19 | Thu | 28 | 24 | 0 | 6 | 0 |
| 2026-02-20 | Fri | 34 | 34 | 0 | 1 | 0 |
| 2026-02-21 | Sat | 49 | 47 | 1 | 7 | 0 |
| 2026-02-22 | Sun | 41 | 36 | 1 | 5 | 0 |
| 2026-02-23 | Mon | 21 | 20 | 0 | 4 | 0 |
| 2026-02-24 | Tue | 34 | 31 | 2 | 0 | 0 |
| 2026-02-25 | Wed | 25 | 25 | 0 | 0 | 0 |
| 2026-02-26 | Thu | 26 | 25 | 0 | 4 | 0 |
| 2026-02-27 | Fri | 35 | 34 | 0 | 6 | 0 |
| 2026-02-28 | Sat | 39 | 38 | 2 | 0 | 0 |
| 2026-03-01 | Sun | 43 | 37 | 2 | 5 | 0 |
| 2026-03-02 | Mon | 45 | 40 | 2 | 4 | 0 |
| 2026-03-03 | Tue | 48 | 46 | 0 | 5 | 0 |
| 2026-03-04 | Wed | 261 | 261 | 0 | 1 | 0 |
| 2026-03-05 | Thu | 61 | 61 | 0 | 0 | 0 |
| 2026-03-06 | Fri | 97 | 96 | 0 | 2 | 0 |
| 2026-03-07 | Sat | 69 | 67 | 1 | 3 | 0 |
| 2026-03-08 | Sun | 60 | 59 | 0 | 18 | 33 |
| 2026-03-09 | Mon | 42 | 42 | 3 | 4 | 2 |
| 2026-03-10 | Tue | 67 | 66 | 1 | 4 | 83 |
| 2026-03-11 | Wed | 113 | 113 | 1 | 0 | 56 |
| 2026-03-12 | Thu | 95 | 90 | 0 | 7 | 0 |
| 2026-03-13 | Fri | 45 | 44 | 0 | 4 | 0 |
| 2026-03-14 | Sat | 61 | 61 | 0 | 3 | 0 |
| 2026-03-15 | Sun | 97 | 94 | 1 | 0 | 0 |
| 2026-03-16 | Mon | 48 | 46 | 0 | 2 | 0 |
| 2026-03-17 | Tue | 30 | 29 | 0 | 4 | 0 |
| 2026-03-18 | Wed | 38 | 36 | 3 | 3 | 0 |
| 2026-03-19 | Thu | 48 | 46 | 2 | 2 | 0 |
| 2026-03-20 | Fri | 43 | 42 | 1 | 7 | 0 |
| 2026-03-21 | Sat | 30 | 29 | 0 | 0 | 0 |
| 2026-03-22 | Sun | 34 | 33 | 0 | 1 | 0 |
| 2026-03-23 | Mon | 45 | 39 | 2 | 13 | 0 |
| 2026-03-24 | Tue | 56 | 48 | 5 | 12 | 0 |
| 2026-03-25 | Wed | 48 | 47 | 0 | 0 | 0 |
| 2026-03-26 | Thu | 36 | 34 | 3 | 9 | 0 |
| 2026-03-27 | Fri | 35 | 35 | 0 | 5 | 0 |
| 2026-03-28 | Sat | 37 | 36 | 0 | 2 | 0 |
| 2026-03-29 | Sun | 36 | 36 | 4 | 12 | 0 |
| 2026-03-30 | Mon | 39 | 36 | 0 | 14 | 0 |
| 2026-03-31 | Tue | 46 | 45 | 4 | 14 | 0 |
| 2026-04-01 | Wed | 39 | 39 | 0 | 0 | 0 |
| 2026-04-02 | Thu | 47 | 47 | 2 | 4 | 0 |
| 2026-04-03 | Fri | 55 | 55 | 0 | 5 | 3 |
| 2026-04-04 | Sat | 82 | 78 | 1 | 3 | 0 |
| 2026-04-05 | Sun | 44 | 44 | 2 | 2 | 0 |
| 2026-04-06 | Mon | 76 | 73 | 6 | 2 | 36 |
| 2026-04-07 | Tue | 101 | 97 | 5 | 16 | 0 |
| 2026-04-08 | Wed | 90 | 87 | 2 | 8 | 0 |
| 2026-04-09 | Thu | 76 | 72 | 0 | 10 | 0 |
| 2026-04-10 | Fri | 43 | 40 | 4 | 10 | 0 |
| 2026-04-11 | Sat | 66 | 63 | 0 | 13 | 0 |
| 2026-04-12 | Sun | 58 | 56 | 3 | 6 | 0 |
| 2026-04-13 | Mon | 88 | 84 | 4 | 12 | 0 |
| 2026-04-14 | Tue | 76 | 73 | 0 | 2 | 0 |
| 2026-04-15 | Wed | 97 | 90 | 0 | 4 | 0 |
| 2026-04-16 | Thu | 88 | 80 | 1 | 6 | 0 |
| 2026-04-17 | Fri | 61 | 58 | 1 | 12 | 0 |
| 2026-04-18 | Sat | 58 | 56 | 6 | 12 | 0 |
| 2026-04-19 | Sun | 114 | 114 | 3 | 2 | 0 |
| 2026-04-20 | Mon | 113 | 105 | 3 | 5 | 0 |
| 2026-04-21 | Tue | 83 | 81 | 2 | 21 | 0 |
| 2026-04-22 | Wed | 92 | 88 | 3 | 4 | 0 |
| 2026-04-23 | Thu | 64 | 59 | 0 | 11 | 9 |
| 2026-04-24 | Fri | 73 | 71 | 0 | 2 | 0 |
| 2026-04-25 | Sat | 70 | 59 | 2 | 11 | 0 |
| 2026-04-26 | Sun | 65 | 56 | 4 | 31 | 0 |
| 2026-04-27 | Mon | 41 | 37 | 1 | 12 | 0 |
| 2026-04-28 | Tue | 64 | 62 | 0 | 13 | 0 |
| 2026-04-29 | Wed | 110 | 107 | 5 | 28 | 0 |
| 2026-04-30 | Thu | 45 | 42 | 2 | 5 | 0 |
| 2026-05-01 | Fri | 49 | 45 | 4 | 11 | 0 |
| 2026-05-02 | Sat | 47 | 46 | 1 | 11 | 0 |
| 2026-05-03 | Sun | 43 | 41 | 2 | 6 | 0 |
| 2026-05-04 | Mon | 50 | 48 | 0 | 7 | 0 |
| 2026-05-05 | Tue | 49 | 45 | 6 | 3 | 0 |
| 2026-05-06 | Wed | 44 | 43 | 3 | 13 | 0 |
| 2026-05-07 | Thu | 33 | 33 | 5 | 3 | 0 |
| 2026-05-08 | Fri | 46 | 42 | 3 | 5 | 0 |
| 2026-05-09 | Sat | 47 | 47 | 2 | 4 | 0 |
| 2026-05-10 | Sun | 39 | 37 | 5 | 13 | 0 |
| 2026-05-11 | Mon | 34 | 33 | 3 | 8 | 0 |
| 2026-05-12 | Tue | 46 | 40 | 22 | 10 | 0 |
| 2026-05-13 | Wed | 45 | 43 | 1 | 4 | 0 |
| 2026-05-14 | Thu | 37 | 33 | 0 | 20 | 0 |
| 2026-05-15 | Fri | 53 | 51 | 5 | 1 | 0 |
| 2026-05-16 | Sat | 60 | 54 | 3 | 20 | 1 |
| 2026-05-17 | Sun | 57 | 53 | 2 | 2 | 0 |
| 2026-05-18 | Mon | 44 | 39 | 6 | 8 | 0 |
| 2026-05-19 | Tue | 37 | 34 | 7 | 23 | 0 |
| 2026-05-20 | Wed | 29 | 27 | 3 | 0 | 0 |
| 2026-05-21 | Thu | 43 | 36 | 5 | 26 | 0 |
| 2026-05-22 | Fri | 41 | 38 | 3 | 4 | 0 |
| 2026-05-23 | Sat | 49 | 40 | 3 | 20 | 0 |
| 2026-05-24 | Sun | 26 | 26 | 1 | 1 | 0 |
| 2026-05-25 | Mon | 28 | 27 | 2 | 3 | 0 |
| 2026-05-26 | Tue | 37 | 32 | 0 | 4 | 0 |
| 2026-05-27 | Wed | 48 | 46 | 3 | 9 | 0 |
| 2026-05-28 | Thu | 49 | 40 | 0 | 7 | 0 |
| 2026-05-29 | Fri | 42 | 39 | 0 | 14 | 0 |

---
*Single source of truth: `docs/posthog-change-analysis-2026-05-30/master_daily_series.csv` (sha256:`de52107274710213`). All analysts should compute from this file so every claim shares one bot-stripped, validated, gap-free series.*
