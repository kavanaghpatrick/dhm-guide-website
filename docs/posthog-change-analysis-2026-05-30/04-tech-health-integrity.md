# Tech-Health & Data-Integrity Analysis — PostHog Change Review

**Analyst:** Technical-Health & Data-Integrity (owns bot quantification + event-schema audit for the whole team)
**Date:** 2026-05-30
**Project:** PostHog **275753** (DHM Guide Website)
**Data window:** 91 calendar days (2026-03-01 → 2026-05-30). **2026-05-30 is partial and is excluded from all windowed statistics.**

---

## TL;DR — the findings that gate everyone else's conclusions

1. **The SERP-preview bot is 26.7% of ALL pageviews over 90d, and 35.2% of *Desktop* pageviews (0% mobile) — but its volume is SPIKY/EPISODIC, not steady, and it is NOT correlated with the deploy wave.** It arrives in bursts (single days of 419, 330, 212, 137 bot pageviews against a baseline of ~0–10/day), is highest *before* the wave, and **stops entirely after 2026-05-23** (zero bot pageviews 05-23 → 05-30). No step change at the wave (Mann-Whitney p=0.53). The danger for the team is *variance, not inflation*: on a bot-spike day the raw pageview count is 5–8x the human count, so **any single-day or <2-week before/after comparison is unreliable.** Strip the bot; use ≥14-day windows.

2. **Real human traffic FELL, it did not rise.** Equal 28-day windows (wave transient excluded): **human pageviews −38%** (median 72→44/day, p=6.3e-6); raw total −43%. Both human and raw declined, so the bot does not mask growth here. The decline overlaps the wave window but is a **confound** (SEO/seasonality/sampling) — do not attribute it to the perf fixes.

3. **Two real instrumentation discontinuities the other analysts MUST respect:**
   - **`$exception` capture went SILENT after 2026-05-16** (DROP x0.01; 223 total exception events in 90d, last one 05-16). "Exceptions dropped to zero" = **capture turned off, not a bug fix.**
   - **New events APPEARED:** `testimonial_slide_view` (04-29, the #208 carousel), `experiment_exposure` (05-23), `filter_clicked` (05-03). Plumbing, not behavior changes.
   - **`affiliate_link_click` is continuous and clean** (03-01 → present, 0% bot) — the conversion analyst can trust it across the full timeline.

4. **Core Web Vitals (bot-stripped) improved on Desktop, consistent with the late-April fixes; mobile is mixed/noisy.** Desktop LCP median −296ms (p=0.049), Desktop FCP median −426ms (p=0.002); Desktop INP/CLS down but ns. **All CWV sample sizes are small** (n≈60–250/window) because `$web_vitals` is sampled — treat as **Medium-confidence directional**, not precise.

5. **No deploy introduced a material human JS-error regression** in the captured window — but because exception capture stopped 05-16, the post-wave error picture is partly blind. Captured exceptions were tiny in volume (223 over 8 days) and concentrated in early-March bursts.

---

## 1. BOT QUANTIFICATION (deliver first — team dependency)

### 1.1 The exact, copy-pasteable strip filter

The SERP-preview crawler (Google's, by all evidence) is identified by this signature. **Use it verbatim in every query** (HogQL, `properties.` prefix):

```sql
-- BOT (exclude for real-user analysis):
(properties.$raw_user_agent LIKE '%Chrome/145.0.0.0%'
 AND properties.$screen_width = 800
 AND properties.$screen_height = 600
 AND properties.$viewport_width = 1920)

-- HUMAN (keep): NOT ( ...the block above... )
```

This is the same filter already encoded in `./scripts/posthog-query.sh lcp-real`. **Reuse it.**

**Signature validation — I verified the filter is exact and conservative:**
- The 4-condition filter matches **1,927** pageviews — a single coherent cohort.
- **>99.9% is one user-agent:** `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36` (1,926 PV); plus 1 PTST/WebPageTest variant.
- Screen 800×600 + viewport 1920 is a headless-render fingerprint, not a real monitor.
- **The `viewport_width=1920` condition is load-bearing:** there is a *separate* cohort of 922 PV with UA `Chrome/139.0.0.0` (macOS) also at screen 800×600 + viewport 1920 — a **second bot the current filter MISSES** (see §1.5). The current filter is precise for the Chrome/145 bot (near-zero false positives) but **not exhaustive**.

### 1.2 Bot share — overall and by device (90d)

| cohort | pageviews | % of all PV |
|---|---|---|
| human | 5,282 | **73.3%** |
| **bot (Chrome/145)** | **1,927** | **26.7%** |

| device | bot PV | human PV | total | **bot %** |
|---|---|---|---|---|
| **Desktop** | 1,927 | 3,541 | 5,468 | **35.2%** |
| Mobile | 0 | 1,717 | 1,717 | **0.00%** |
| Tablet | 0 | 24 | 24 | 0.00% |

**The bot is 100% Desktop.** Mobile and Tablet are completely clean. Any **Desktop-segmented** metric is contaminated and **must** be stripped; mobile metrics are safe even unstripped (but strip anyway for consistency).

### 1.3 Bot volume is SPIKY and EPISODIC — and unrelated to the wave

Phase summary:

| phase | days | bot PV | human PV | bot share |
|---|---|---|---|---|
| PRE-WAVE 03-01..04-25 | 56 | 1,697 | 3,692 | **31.5%** |
| BIG WAVE 04-26..04-29 | 4 | 5 | 280 | **1.8%** |
| POST-WAVE 04-30..05-22 | 23 | 225 | 1,018 | **18.1%** |
| AFTER 05-23..05-29 | 7 | **0** | 279 | **0.0%** |

Bot share was **highest BEFORE the wave (31.5%)** and dropped to **zero after 05-23** — the opposite of a deploy-induced increase. Pre-wave share is dominated by a cluster of crawl bursts in mid-April. **Bot spike days (>20 bot PV):**

| day | bot PV | human PV | bot share |
|---|---|---|---|
| 2026-04-11 | **419** | 66 | 86.4% |
| 2026-04-13 | **330** | 88 | 79.0% |
| 2026-04-17 | 212 | 61 | 77.7% |
| 2026-04-20 | 137 | 113 | 54.8% |
| 2026-04-12 | 95 | 58 | 62.1% |
| 2026-04-18 | 61 | 58 | 51.3% |
| 2026-03-12 | 59 | 95 | 38.3% |
| 2026-05-19/20/21/22 | 25/41/52/22 | — | 40–59% |

On 2026-04-11 the bot was **86% of all pageviews that day.** A single such day wrecks any daily or short-window comparison.

**Step test at the hypothesized 04-28 FOUC date** (Mann-Whitney, daily bot counts, pre 03-02..04-27 vs post 04-28..05-29):
- pre median 3/day, post median ~4/day, **p = 0.53 → NO significant change.** The wave did not change bot volume.
- **Confidence: HIGH** that bot volume is episodic and wave-independent.

### 1.4 The trap — raw vs human traffic (both DOWN)

Equal 28-day windows (wave transient 04-26..04-30 excluded): pre 03-29..04-25 vs post 05-02..05-29.

| series | pre median/day | post median/day | change | test |
|---|---|---|---|---|
| **RAW total PV** (bot incl.) | 88 | 50 | **−43%** | — |
| **HUMAN PV** (bot stripped) | 72 | 44 | **−38%** | U=668, **p=6.3e-6** |
| BOT PV | 3 | ~4 | ns | p=0.53 |

**Interpretation for the team:** Real human traffic **declined ~38%** (highly significant). The bot does not explain it (bot flat in these windows). The bot's danger is **variance**: it concentrates into a few huge days (mostly pre-wave), so a naive daily chart shows wild swings that are crawler bursts, not users. Because the bot is *more* concentrated pre-wave, raw pre-wave totals are *more* inflated than post-wave — which would make a real decline look *smaller* than it is. **Rules: (1) strip the bot, (2) use ≥14-day windows, (3) prefer interaction events (0% bot) for behavior, (4) the −38% human decline is real but its CAUSE is an external confound — do not credit/blame the deploys.**

### 1.5 A second, currently-unfiltered bot
A **macOS Chrome/139.0.0.0** cohort (922 PV) shares the 800×600 + viewport-1920 fingerprint but is excluded by the `Chrome/145.0.0.0` UA condition. For total crawler removal, broaden the UA clause:
```sql
(properties.$screen_width = 800 AND properties.$screen_height = 600 AND properties.$viewport_width = 1920
 AND (properties.$raw_user_agent LIKE '%Chrome/145.0.0.0%' OR properties.$raw_user_agent LIKE '%Chrome/139.0.0.0%'))
```
For consistency with prior analysis I kept the **narrow Chrome/145 filter** as canonical in all numbers above; flagging the 922-PV gap so the team can decide. It is also Desktop-only and would further reduce the desktop human count.

---

## 2. EVENT-SCHEMA AUDIT (deliver second — team dependency)

All 24 event types present in 90d. Windows: **PRE 2026-03-01..04-25 (56d)**, **POST 2026-04-30..05-29 (30d)**. `pre/day`,`post/day` = events per day in each window.

| event | first_seen | last_seen | total_90d | pre/day | post/day | flag |
|---|---|---|---|---|---|---|
| $pageview | 2026-03-01 | 2026-05-30 | 7,209 | 96.23 | 50.73 | ↓ real traffic decline (−38% human) |
| time_on_page_milestone | 2026-03-01 | 2026-05-30 | 5,762 | 51.82 | 83.20 | stable‡ |
| $web_vitals | 2026-03-01 | 2026-05-30 | 4,755 | 57.04 | 43.63 | stable† |
| $feature_flag_called | 2026-03-01 | 2026-05-30 | 2,621 | 35.57 | 17.70 | DROP x0.50 |
| scroll_depth_milestone | 2026-03-01 | 2026-05-30 | 2,331 | 21.68 | 28.87 | stable‡ |
| tab_hidden | 2026-03-01 | 2026-05-30 | 1,998 | 15.41 | 30.87 | SURGE x2.0‡ |
| $pageleave | 2026-03-01 | 2026-05-30 | 1,658 | 17.16 | 19.93 | stable† |
| tab_visible | 2026-03-01 | 2026-05-30 | 1,455 | 10.79 | 22.73 | SURGE x2.1‡ |
| **testimonial_slide_view** | **2026-04-29** | 2026-05-29 | 973 | 0.00 | 28.77 | **APPEARED (#208 carousel)** |
| element_clicked | 2026-03-01 | 2026-05-30 | 681 | 5.62 | 9.23 | stable‡ |
| funnel_step | 2026-03-01 | 2026-05-30 | 600 | 5.12 | 8.47 | stable‡ |
| $dead_click | 2026-03-01 | 2026-05-29 | 554 | 5.34 | 5.73 | stable‡ |
| page_exit | 2026-03-01 | 2026-05-30 | 478 | 3.70 | 7.27 | stable‡ |
| **experiment_exposure** | **2026-05-23** | 2026-05-30 | 322 | 0.00 | 10.17 | **APPEARED (05-23, A/B plumbing)** |
| $autocapture | 2026-03-01 | 2026-05-30 | 255 | 1.93 | 3.73 | stable† |
| **$exception** | 2026-03-08 | **2026-05-16** | 223 | 3.96 | 0.03 | **DROP x0.01 — capture went SILENT** |
| **affiliate_link_click** | 2026-03-01 | 2026-05-27 | 197 | 1.52 | 3.40 | continuous‡ — **use this** |
| text_copied | 2026-03-03 | 2026-05-29 | 28 | 0.16 | 0.63 | low-vol (x3.9 on tiny n) |
| rage_click_detected | 2026-03-18 | 2026-05-27 | 22 | 0.11 | 0.30 | low-vol‡ |
| calculator_form_submitted | 2026-03-30 | 2026-05-23 | 14 | 0.11 | 0.23 | low-vol |
| calculator_results_viewed | 2026-03-30 | 2026-05-23 | 14 | 0.11 | 0.23 | low-vol |
| **page_not_found** | 2026-03-08 | **2026-04-29** | 11 | 0.12 | 0.00 | DISAPPEARED (n=11, minor) |
| **filter_clicked** | **2026-05-03** | 2026-05-27 | 10 | 0.00 | 0.33 | APPEARED (n=10, minor) |
| **form_field_focused** | 2026-03-30 | **2026-04-29** | 7 | 0.09 | 0.00 | DISAPPEARED (n=7, minor) |

**† = passive/page-load event (bot-contaminated, must strip). ‡ = interaction event (bot does not interact → ~0% bot, clean signal).** Confirmed by the bot-split below.

### 2.1 Which "surges/drops" are bot vs real (the critical disambiguation)

Post-wave volume split by cohort. `bot_share%` = fraction of that event's post-window volume that is the bot:

| event | pre human/day | post human/day | post bot/day | human ratio | bot_share% (post) |
|---|---|---|---|---|---|
| $pageview | 65.9 | 43.2 | 7.5 | 0.66 | **14.8%** |
| $web_vitals | 35.2 | 38.2 | 5.5 | 1.09 | **12.5%** |
| time_on_page_milestone | 51.3 | 81.4 | 1.8 | 1.59 | 2.2% |
| scroll_depth_milestone | 21.7 | 28.9 | 0.0 | 1.33 | 0.0% |
| element_clicked | 5.6 | 9.2 | 0.0 | 1.64 | 0.0% |
| $autocapture | 1.9 | 3.7 | 0.0 | 1.94 | 0.0% |
| $pageleave | 17.2 | 19.9 | 0.0 | 1.16 | 0.0% |
| $dead_click | 5.3 | 5.7 | 0.0 | 1.07 | 0.0% |
| tab_hidden | 15.4 | 30.9 | 0.0 | 2.00 | 0.0% |
| tab_visible | 10.8 | 22.7 | 0.0 | 2.10 | 0.0% |
| rage_click_detected | 0.1 | 0.3 | 0.0 | 2.80 | 0.0% |
| affiliate_link_click | 1.5 | 3.4 | 0.0 | 2.24 | 0.0% |

**Rules of thumb for the team:**
- **Passive/page-load events** (`$pageview`, `$web_vitals`) carry **12–15% bot** in the post window (far more on bot-spike days) → **must bot-strip.**
- **Interaction events** (`scroll`, `element_clicked`, `$dead_click`, `time_on_page`, `tab_*`, `rage_click`, `affiliate_link_click`) are **0% bot** → clean; movements are genuine human behavior.
- **Why `$pageview` post bot-share (14.8%) is lower than the 90d overall (26.7%):** the big bot spikes were pre-wave (mid-April), so the post-30d window has proportionally less bot. **Window choice matters** — restating the spiky-bot caveat.

### 2.2 Instrumentation discontinuities — detail

- **`$exception` capture stopped 2026-05-16.** Total 223; **none after 05-16.** Each event carries `$sentry_event_id`/`$exception_fingerprint_record` → this is **exception-autocapture / Sentry being toggled off** (or an SDK config change), NOT errors vanishing. **The team must NOT read "exceptions → 0" as a quality win.**
- **`testimonial_slide_view` APPEARED 2026-04-29** — the #208 testimonial-carousel instrumentation coming online. (Event name is `testimonial_slide_view`; do not look for a "carousel advance" name.) New instrumentation, not behavior.
- **`experiment_exposure` APPEARED 2026-05-23** — A/B exposure event switched on (coincides with the #374 affiliate-foundation deploy). Plumbing, not behavior.
- **`filter_clicked` APPEARED 2026-05-03** (n=10, minor new UI instrumentation).
- **`page_not_found` and `form_field_focused` DISAPPEARED after 2026-04-29** (n=11, n=7 — low volume; `page_not_found` stopping is mildly interesting for 404/SEO monitoring but immaterial in volume).
- **`$feature_flag_called` DROP x0.50** tracks the overall traffic decline; still firing daily, not an instrumentation break.

### 2.3 Affiliate instrumentation (#374, 05-23) — no discontinuity in the conversion series
**`affiliate_link_click` is the established, continuous conversion event** (first_seen 2026-03-01, steady through 05-27, **0% bot**, ~2–7/day with one 05-12 burst of 22). The #374 "affiliate-click foundation" deploy did **not** rename or interrupt it. **The conversion analyst should use `affiliate_link_click` and can compare across the entire timeline.** (The `experiment_exposure` events that appeared 05-23 are A/B plumbing, not a conversion-event switch.)

---

## 3. CORE WEB VITALS (real users, bot-stripped)

Method: bot-stripped (`HUMAN` filter), split Mobile/Desktop. Equal ~31-day windows: **PRE 2026-03-26..04-25** vs **POST 2026-04-29..05-29** (post = after wave settled). Web-vitals are heavy-tailed → quantiles + **Mann-Whitney U** on the value distribution; effect size = **rank-biserial r**; **bootstrap 95% CI** (seed 42) on the median difference.

> NOTE: **Sample sizes are small.** `$web_vitals` is sampled by PostHog, so per-metric/device/window n is only ~60–250 (LCP/CLS/INP) or ~200–560 (FCP). For the high-volume metrics the Mann-Whitney was run on balanced capped samples (n≤100/side). **Read these as Medium-confidence directional signals, not precise effect sizes.**

### 3.1 Quantile summary (ms; CLS unitless), bot-stripped

| metric | device | window | n | p50 | p75 | p95 |
|---|---|---|---|---|---|---|
| **LCP** | **Desktop** | pre | 127 | 1,820 | 3,289 | 6,543 |
| **LCP** | **Desktop** | post | 107 | **1,460** | 2,360 | 4,229 |
| LCP | Mobile | pre | 228 | 1,193 | 1,700 | 2,963 |
| LCP | Mobile | post | 248 | 1,081 | 1,523 | 3,362 |
| CLS | Desktop | pre | 85 | 0.060 | 0.067 | 0.126 |
| CLS | Desktop | post | 70 | 0.058 | 0.071 | 0.186 |
| CLS | Mobile | pre | 58 | 0.000 | 0.000 | 0.110 |
| CLS | Mobile | post | 82 | 0.000 | 0.096 | 0.983 |
| INP | Desktop | pre | 76 | 68 | 146 | 1,982 |
| INP | Desktop | post | 87 | 48 | 88 | 473 |
| INP | Mobile | pre | 65 | 104 | 272 | 3,264 |
| INP | Mobile | post | 94 | 56 | 120 | 330 |
| **FCP** | **Desktop** | pre | 249 | 929 | 1,704 | 6,945 |
| **FCP** | **Desktop** | post | 208 | **804** | 1,433 | 4,278 |
| FCP | Mobile | pre | 471 | 676 | 1,013 | 2,306 |
| FCP | Mobile | post | 561 | 629 | 1,004 | 2,468 |

### 3.2 Significance tests (Mann-Whitney, balanced distribution)

| metric | device | n pre/post | median pre→post | median Δ (95% CI) | p | rank-biserial r | verdict |
|---|---|---|---|---|---|---|---|
| **LCP** | **Desktop** | 100/100 | 1742→1446 | **−296 (−697, −36)** | **0.049** | −0.16 | **SIG, improved (small-med)** |
| LCP | Mobile | 100/100 | 1133→1103 | −30.5 (−212, +136) | 0.55 | −0.05 | ns |
| CLS | Desktop | 85/70 | 0.060→0.058 | −0.0024 (−0.015, +0.002) | 0.27 | −0.10 | ns (improved trend) |
| CLS | Mobile | 58/82 | 0→0 | 0 (0, +0.011) | 0.010 | +0.22 | SIG but **worse tail** (see 3.3) |
| INP | Desktop | 76/87 | 68→48 | −20 (−40, +8) | 0.14 | −0.13 | ns (improved trend) |
| INP | Mobile | 65/94 | 104→56 | −48 (−80, 0) | **0.003** | −0.28 | **SIG, improved** (tiny n, huge pre tail) |
| **FCP** | **Desktop** | 100/100 | 1188→762 | **−426 (−637, −106)** | **0.002** | −0.25 | **SIG, improved** |
| FCP | Mobile | 100/100 | 676→711 | +35.5 (−138, +176) | 0.81 | +0.02 | ns |

### 3.3 CLS tail check (where layout-shift fixes show up)

Median CLS is ~0, so I checked the share of sessions exceeding Google's thresholds (two-proportion z on CLS>0.1):

| device | CLS>0.1 pre→post | CLS>0.25 pre→post | z | p | verdict |
|---|---|---|---|---|---|
| **Desktop** | 7.06% → 8.57% | 3.53% → 4.29% | −0.35 | 0.73 | **ns (Desktop CLS flat)** |
| Mobile | 6.90% → **24.39%** | 1.72% → **9.76%** | −2.71 | **0.007** | **SIG: Mobile poor-CLS got WORSE** |

NOTE: The mobile CLS-tail worsening (poor-CLS share 6.9%→24.4%) is on **small n (58→82)** and could be a sampling artifact, but it **runs counter to the layering fixes' intent and is flagged for the eng owner.** Desktop CLS — where the z-index/stacking fixes (#339–342) landed — is statistically flat on both the median and tail tests.

### 3.4 Web-vitals verdict
- **Desktop LCP improved** (median −296ms, p=0.049) and **Desktop FCP improved** (median −426ms, p=0.002). Direction + magnitude fit **#338 (−109MB asset cleanup) → faster paint.** Most credible CWV wins. **Confidence: Medium** (small n; balanced-sample test).
- **Desktop CLS: no significant change** despite #339–343. Desktop CLS was already low (p50≈0.06) with little headroom, or the benefit is below detection at this n. **Confidence: Medium** that Desktop CLS is ~flat.
- **Mobile LCP/FCP flat; Mobile INP "improved" (p=0.003) but on tiny n with an enormous pre-window tail** (p95 3,264→330ms) — likely a few pre outliers resolving. **Low-Medium confidence.**
- **Mobile CLS tail worsened (p=0.007)** — possible regression or sampling artifact, **needs eng follow-up.**
- **Biggest validity threat:** `$web_vitals` is **sampled and low-volume**; every CWV conclusion rests on n in the dozens-to-low-hundreds. Lead with direction + effect size, hold p-values loosely. Honest summary: **modest, plausible Desktop paint improvements; CLS not clearly moved; one mobile-CLS flag to investigate.**

---

## 4. EXCEPTIONS

### 4.1 Dominant finding: exception capture stopped 2026-05-16

`$exception` is **low-volume and now silent.** 90-day facts:
- **223 exception events total**, across only **8 distinct days**.
- **first 2026-03-08, last 2026-05-16 — zero events after 05-16.**
- Volume is bursty and **front-loaded into early March**: top days **03-10: 83**, **03-11: 56**, **04-06: 36**, **03-08: 33**, 04-23: 9, 04-03: 3. (The wave window itself, 04-26..04-29, recorded essentially none.)
- Exception **types**: `["CustomEvent"]` 177 events, `["Error"]` 46 events. Bot threw **zero** exceptions (0% bot share).

**This is an instrumentation discontinuity, not a quality improvement.** Exception-autocapture (Sentry, per the `$sentry_event_id` on every event) appears to have been **disabled/last-fired around 05-16.** **Treat post-05-16 exception data as ABSENT, not as "errors fixed."**

### 4.2 Daily rate detail
With volume this low and concentrated in early March, a "per-1000-pageviews rate" is mostly zeros with a few bursts (03-10: 83, 03-11: 56). The comparison-window rate is dominated by structural zeros. Mann-Whitney on daily human exception rate (pre 03-26..04-25 vs post 04-29..05-29): **p=0.29 → no significant change** — but this test is **uninformative** because both windows are mostly zeros (the bursts are in early March, outside both windows; the post window is partly capture-off). **Do not over-read.**

### 4.3 Exception message contents
Exception detail is stored in nested array properties **`$exception_types` / `$exception_values`** (objects with `$sentry_event_id`, `$exception_fingerprint_record`, `$exception_functions`, `$exception_level`), **not** in a flat `$exception_message` — a flat extraction returns empty. **Any analyst querying exception messages must parse the `$exception_values` array, not `properties.$exception_message`.** Given the tiny total (223), the front-loaded bursts, and the 05-16 cutoff, a deep message taxonomy is low-value; the actionable facts are the **count, the type split (CustomEvent 177 / Error 46), and the 05-16 cutoff.**

### 4.4 Exception verdict
- **No evidence any deploy introduced a material human-facing JS error.** Captured volume was tiny (223 over 8 days), front-loaded in early March, bot=0, and the wave window recorded essentially no exceptions.
- **The post-wave picture is partly blind** because capture stopped 05-16 — so "no new errors" can be asserted confidently for the captured window but not for post-05-16.
- **Action for eng:** confirm whether `$exception`/Sentry capture stopping ~05-16 was intentional; if not, re-enable. **Confidence: HIGH** on the cutoff fact; **Medium** on "no regression" (blind after 05-16).

---

## 5. DATA-SERIES INTEGRITY — caveats the whole team MUST respect

1. **Use project ID 275753 explicitly, NOT `@current`.** This API key's `@current` resolves to a **different project (337643) and returns 403 / "API key does not have access."** Query `https://us.posthog.com/api/projects/275753/query`. **`scripts/posthog-query.sh` hard-codes `BASE_URL=.../projects/@current` and will FAIL with this key** — patch it to `.../projects/275753` or it returns auth errors. (This bit me first: my initial run silently hit 337643 and produced different numbers; I caught it and re-ran everything against 275753. Verify every analyst is on 275753.)

2. **The bot is SPIKY, not steady — variance is the threat.** 26.7% of all PV / 35.2% Desktop / 0% mobile, concentrated in a handful of mid-April days (one day 86% bot) and **zero after 05-23**. Consequences: (a) **never compare single days or <2-week windows** on passive events; (b) the bot's pre-wave concentration inflates raw pre-wave totals more than post, which would make a real decline look *smaller*. **Strip the bot, use ≥14-day windows, prefer interaction events (0% bot) for behavior.** Plus a **second unfiltered bot** (macOS Chrome/139, 922 PV, §1.5) if total removal is wanted.

3. **Real human traffic declined ~38% (p=6e-6) and the cause is a confound.** It overlaps the wave window but is not attributable to the perf fixes (likely SEO/ranking/seasonality). Report as "real decline, cause external/uncertain."

4. **Two instrumentation discontinuities bias before/after:** `$exception` capture OFF after 05-16 (don't read as a fix); `testimonial_slide_view`/`experiment_exposure`/`filter_clicked` turned ON (don't read as new behavior). `affiliate_link_click` is the one continuous, trustworthy conversion event.

5. **`posthog-query.sh daily-pv` is unreliable when piped.** Values are correct when **redirected to a file** (`... daily-pv > out.csv`) but the value column can mis-render when piped through `head`/`cat`. I also observed general stdout flakiness in this environment (echo-doubling, repeated lines, intermittent empty returns). **All numbers in this report were derived from direct HogQL, persisted to JSON/CSV, and read back from files.** Recommendation: query HogQL directly and persist to JSON; don't trust piped shell stdout.

6. **`toDate(timestamp)` buckets are PROJECT-LOCAL time, not UTC.** Verified `now()` returns UTC but `toDate(timestamp)` aligns to the project timezone; recent local-day buckets matched the query day labels 1:1. Internally consistent — **standardize on `toDate(timestamp)` team-wide.** Only matters for ±hours single-day attribution vs UTC commit times; the wave window (~4 days) is far wider than any TZ offset, so step/window detection is unaffected.

7. **`$web_vitals` is sampled and low-volume.** Per-metric/device/window n is dozens-to-low-hundreds. Use medians/quantiles + non-parametric tests, lead with effect size, treat CWV conclusions as Medium confidence.

---

## Appendix — methods
- Queries: HogQL via `POST https://us.posthog.com/api/projects/275753/query`, `curl --max-time 45`, with retry.
- Stats: scipy 1.16.3 (`mannwhitneyu`, two-proportion z), numpy bootstrap (2000 resamples, seed 42), rank-biserial `r = 1 − 2U/(n₁n₂)`.
- Bot filter reused/validated from `scripts/posthog-query.sh lcp-real`.
- Windows: PRE-baseline 2026-03-01..04-25; BIG WAVE 04-26..04-29; comparison windows — vitals/exceptions pre 2026-03-26..04-25 vs post 2026-04-29..05-29; traffic pre 2026-03-29..04-25 vs post 2026-05-02..05-29. Partial day 2026-05-30 excluded throughout.
- Temporary analysis scripts/artifacts were generated under `scripts/_tmp_th/` and are not committed.
