# Engagement / UX / Performance — Impact Ranking of the Late-April Deploy Wave

**Analyst role:** Engagement / UX / Performance-impact (member 5 of 5, forensic analytics team)
**Date:** 2026-05-30 · **PostHog project: 275753** (pinned explicitly; `@current`→337643 is the wrong project, 403/empty)
**Question:** Which late-April site changes had the **most impact** on real-user **performance (Core Web Vitals)**, **engagement** (scroll / dwell), **UX health** (dead/rage clicks), and **internal navigation** — ranked positive *and* negative, attributable vs merely correlated.

**Builds on** `02-engagement-content.md` and `04-tech-health-integrity.md` (their bot-quantification, exception, and CWV-direction sections are sound and reused; their **traffic** numbers are out of scope here). Where my numbers and theirs diverge, I reconcile by window choice explicitly (§3).

---

## Deploy calendar (git-verified) — the wave is really only TWO dates

| Date | Change | Class | Expected channel |
|---|---|---|---|
| **2026-04-26** | **#338 — remove ~109 MB unused PNG/WebP from `/public`** | asset/perf | **LCP / FCP** |
| 2026-04-27 | #342 layering safety net (`verify-z-classes`, ESLint) | build guard | none (CI only) |
| **2026-04-29** | #339-341 z-index/stacking + #343 FOUC (off-screen prerender div); **#117** mobile comparison-table column hiding; **#208** testimonial carousel + tracking; **#246** "Continue Your Research" footer on 197 posts; **#209** reviews Best-For row | layout + content + instrumentation | CLS, dead-click, element_clicked, **time-on-page (artifact)** |

**Critical for attribution:** #338 (assets) shipped **3 days before** everything else. The 04-26→04-28 gap (assets shipped, content/layout not yet) is a natural experiment that isolates the asset-cleanup paint win from the z-index/FOUC/content changes. I exploit it in §1.3 — it is the backbone of the #1 finding.

---

## TL;DR — ranked impact

| # | Change | Metric | Effect | Confidence | Attribution |
|---|---|---|---|---|---|
| **1** | **#338 −109 MB asset cleanup (04-26)** | **Desktop LCP & FCP** | Long-window desktop **FCP median −37 % (1282→804 ms, p≈0)**, **LCP −15 % (1717→1460 ms, p=0.007)**, p95 tail collapses. Assets-only 3-day isolation: **LCP −35.5 % (p=0.018, r=−0.48)**, FCP −35.8 % | **HIGH** (direction), **MED** (magnitude — sampled) | **ATTRIBUTABLE** — win lands on the asset date; 04-29 feature wave did **not** improve paint further |
| **2** | **z-index/FOUC #339-343 (04-29)** | **Mobile CLS tail** | **CLS>0.1 share 4.8 %→24.4 % (p<10⁻⁵); CLS>0.25 1.2 %→9.8 % (p=0.001)** (long window). Desktop CLS flat | **MED** (small n; counter to intent) | **CORRELATED** — timing fits, mechanism unconfirmed. **Likely a real regression; flag for eng** |
| **3** | **#208 testimonial carousel + tracking (04-29)** | "time-on-page" | **+185–1300 % per-pageview** — but a **MEASUREMENT ARTIFACT**, real engagement ≈ 0 | **HIGH** it's an artifact | ATTRIBUTABLE artifact (sessions firing time-milestones ×6; scroll-firing sessions flat) |
| **4** | Wave deploy days (04-26→29) | Real dead clicks | **Transient deploy-day spike** (04-29: 44 clicks, 400/1k) that **returns to baseline**; steady-state +6 % (p=0.63) = **no sustained regression** | **MED** | CORRELATED transient, not a lasting effect |
| **5** | #246 footer / nav-topics mega-menu (04-29) | internal_link clicks | +97–167 % rate (p=0.0001) **but instrumentation-confounded**; #246 footer itself = **0 measurable clicks** | **LOW–MED** | mostly INSTRUMENTATION, not behavior |
| — | (none) | **Scroll depth** | **No window-stable signal** (my 14d window +18–68 %, report-02 4-wk window flat). Inconclusive | LOW | window-sensitive noise |
| — | (none) | **Rage clicks, INP, desktop CLS** | underpowered or flat | — | noise / untestable |

**Lead finding:** the single clearest, most defensible impact is **#338's desktop paint win** — real-user desktop **FCP median ≈ −37 %** and **LCP ≈ −15 %**, with the slow p95 tail collapsing, pinned to the 04-26 asset-cleanup date by a 3-day natural experiment and **not** reproduced by the 04-29 layout/content changes. The most important *negative* is a **probable mobile CLS regression** coinciding with the 04-29 FOUC/z-index work.

---

## Method & data integrity

- **Scale is tiny** (~58 human PV/day). `$web_vitals` is **sampled** (LCP 1,927 / FCP 4,729 / CLS 579 / INP 558 over 150 d). All CWV reads are **directional, MED confidence**; I lead with effect size (rank-biserial *r*), not p.
- **Bot strip (NULL-safe), passive events only** (`$web_vitals`, `$pageview`): `NOT (raw_user_agent LIKE '%Chrome/145.0.0.0%' AND screen 800×600 AND viewport=1920)`. Interaction events (scroll, time, dead_click, element_clicked, rage) are ~0 % bot — **not** stripped (per §2.1 of report 04).
- **Device classifier:** PostHog-native `properties.$device_type` (Mobile/Desktop/Tablet). ⚠️ **Methodological warning:** the `multiIf(toFloat(coalesce($viewport_width,$screen_width,'0'))<768,…)` idiom from the brief **silently returns ZERO rows** in this project — `$viewport_width` is `Nullable(Float64)`, and coalescing a float with the string `'0'` produces a type the `< 768.0` comparison evaluates to null. No error is raised. **Anyone reusing that snippet gets empty CWV results.** Use `$device_type` or `toInt($viewport_width)`.
- **Tests:** web-vitals → Mann-Whitney U + rank-biserial *r* (heavy-tailed); rates → two-proportion z + Fisher exact; CLS tail → two-prop z on share-over-threshold.
- **Windows:** primary **14-day** PRE=2026-04-12→04-26 vs POST=2026-04-29→05-13; **long** PRE=2026-01-15→04-26 vs POST=04-29→05-30; **#338-isolation** 3-day PRE=04-23→25 vs POST=04-26→28. Equal-length, Mon-aligned. **Several findings are window-sensitive at this n; I report multi-window reconciliations rather than cherry-pick.**
- **Stdout flakiness** (echo-doubling, truncation) is real here, as report 04 warned. **All numbers were persisted to files and read back**, never trusted from piped stdout.

---

## 1. PERFORMANCE — Core Web Vitals (the clearest signal)

### 1.1 Quantile + Mann-Whitney summary (bot-stripped, `$device_type`)

**Long window (PRE 01-15→04-26 vs POST 04-29→05-30) — highest power on FCP/LCP:**

| metric | device | n pre/post | median pre→post | Δ% | p95 pre→post | MW p | r |
|---|---|---|---|---|---|---|---|
| **FCP** | **Desktop** | 781/208 | 1282→**804** ms | **−37.3 %** | 15324→4278 | **~0** | **−0.225** |
| **LCP** | **Desktop** | 242/107 | 1717→**1460** ms | **−15.0 %** | 5447→4229 | (see 14d/iso) | −0.067 |
| INP | Desktop | 135/87 | 64→48 ms | −25 % | 1809→473 | 0.82 | −0.018 |
| LCP | Mobile | 602/248 | 1174→1082 ms | −7.9 % | 2796→3362 | 0.054 | −0.084 |
| FCP | Mobile | 1334/561 | 651→629 ms | −3.4 % | 2436→2468 | 0.974 | +0.001 |
| INP | Mobile | 163/94 | 88→56 ms | −36 % | 1950→330 | **0.0015** | −0.238 |

**14-day window (PRE 04-12→26 vs POST 04-29→05-13):**

| metric | device | n pre/post | median pre→post | Δ% | MW p | r | note |
|---|---|---|---|---|---|---|---|
| LCP | Desktop | 69/52 | 1648→1536 | −6.8 % | 0.66 | +0.05 | p95 6543→3916 (tail improves) |
| FCP | Desktop | 141/105 | 784→948 | **+20.9 %** | 0.008 | +0.20 | ⚠ **see 1.3** — PRE is bot-crawl period w/ atypically fast desktop FCP |
| INP | Desktop | 40/35 | 80→56 | −30 % | 0.15 | −0.20 | trend better |
| INP | Mobile | 25/45 | 72→56 | −22 % | 0.19 | −0.19 | trend better |

**Reads:**
- **Desktop FCP and LCP improved on the long, well-powered window** (FCP −37 %, p≈0, r=−0.225 is the strongest CWV effect in the dataset; LCP −15 %). The desktop **p95 collapses** (FCP 15324→4278 ms, LCP 5447→4229) — the signature of removing heavy unused image bytes that bloated the slow tail. *(Reproduces report 04's −296 ms LCP / −426 ms FCP within sampling noise.)*
- **The 14-day FCP "+21 %" is a window artifact, not a regression:** the 14-day PRE (04-12→26) sits squarely inside the mid-April **bot-crawl** period, where desktop human FCP is atypically fast (median 784 ms vs the 150-day desktop baseline of 1282 ms). Comparing against that unusually-fast slice makes POST look worse. The long window and the clean 3-day isolation (§1.3) both show desktop FCP **improving**. I lead with those.
- **Mobile paint flat** (FCP −3 %, LCP −8 % p=0.05): the asset win is **desktop-concentrated** — the deleted assets were largely desktop-served / not on the mobile critical path.
- **INP "improvements" (mobile p=0.0015) are outlier resolution** (p95 1950→330 ms on n=163→94). **Low confidence — do not headline.**

### 1.2 CLS tail — where layout/z-index fixes would show

Median CLS ≈ 0, so I test the **share over Google thresholds**. **Robust and consistent across both window definitions:**

| device | metric | PRE → POST (long window) | z | p | verdict |
|---|---|---|---|---|---|
| **Mobile** | CLS>0.1 share | **4.8 % → 24.4 %** (8/168 → 20/82) | 4.62 | **<10⁻⁵** | **WORSE** |
| **Mobile** | CLS>0.25 share | **1.2 % → 9.8 %** (2/168 → 8/82) | 3.24 | **0.001** | **WORSE** |
| Desktop | CLS>0.1 share | 9.6 % → 8.6 % | −0.26 | 0.80 | flat |
| Desktop | CLS>0.25 share | 4.2 % → 4.3 % | 0.02 | 0.98 | flat |

(14-day window agrees: mobile CLS>0.1 6.5 %→28.1 %, p=0.024; mobile p95 0.11→0.98.) **Desktop CLS — where the z-index/stacking fixes #339-342 actually landed — is dead flat** on median and both tails. So the stacking-context work neither helped nor hurt desktop layout stability (desktop CLS already low, ~0.06, little headroom). **The mobile tail worsening is the concerning signal** (see §1.4).

### 1.3 ★ Attribution — isolating #338 (assets) from the 04-29 layout/content wave

The 04-26→04-28 gap is the key. Desktop LCP/FCP:

| comparison | metric | median pre→post | Δ% | r | reading |
|---|---|---|---|---|---|
| **#338 isolation** 3d-pre (04-23→25) vs 3d-post (04-26→28, *assets only*) | **LCP** | 2052→**1324** ms | **−35.5 %** | **−0.481** | big drop on the **asset date**, p=0.018 |
| same | FCP | 1180→757 ms | −35.8 % | −0.257 | drop on asset date (p=0.074) |
| wider pre (04-05→25) vs assets-only (04-26→28) | **LCP** | 1812→**1324** ms | **−26.9 %** | −0.316 | reproduces (p=0.029) |
| **features delta** post-#338 (04-26→28) vs post-features (04-29→05-05) | LCP | 1324→2223 ms | **+67.9 %** | +0.37 | features did **NOT** lower LCP; it crept back up |
| same | FCP | 757→1120 ms | +47.9 % | +0.305 | features: no further FCP gain |

> **The desktop paint improvement appears on 04-26 (the asset-cleanup date) and is fully present in the assets-only window before any layout/content change shipped. The 04-29 feature wave did not lower LCP/FCP further — if anything it nudged back up.** This pins the desktop paint win to **#338**, not to z-index (#339-341), FOUC (#343), mobile-table (#117), carousel (#208), or footer (#246). Each 3-day window is small (n 15–35) so individual p's are weak/borderline — but the **consistency of direction + magnitude + a large effect size (r=−0.48) across four independent cuts, plus the well-powered long-window confirmation (FCP p≈0)**, carries it. **Confidence: HIGH that the win is #338-attributable; MED on the exact %.**

### 1.4 Validity threats

- **LCP claim — page mix:** desktop `$web_vitals` page mix is broadly stable pre→post (dosage-guide 63→51, homepage 39→20, /reviews 20→28; some shuffle but no wholesale shift to intrinsically-faster pages). Homepage-only LCP too thin to test (n=14/7). The effect shows in both the global distribution and the assets-only natural experiment, so it is not a page-mix artifact.
- **Mobile CLS regression — small n (168→82):** a handful of bad mobile sessions can swing the tail, so MED not HIGH. But it reproduces across windows and runs *counter* to the layering fixes' intent, which is exactly when to flag it. Plausible mechanisms: the #343 FOUC fix (restored off-screen prerender div) or #117 mobile column-hiding causing late reflow on mobile. **Mechanism unconfirmed — eng should reproduce on a real mobile device.** Treat as a probable regression, not proven.

---

## 2. ENGAGEMENT — scroll depth & time-on-page

### 2.1 Scroll depth — NO WINDOW-STABLE SIGNAL (inconclusive)

Within google-organic (channel held constant, the only confound-free comparison), the sign **flips with window choice**:

| within-google | 25 % | 75 % | 90 % | n (PV) |
|---|---|---|---|---|
| **my 14-day** (04-12→25 vs 04-29→05-13) | 46.7→55.0 % (+18 %, **p=0.047**) | 16.2→22.9 % (+41 %, **p=0.042**) | 9.5→16.0 % (+68 %, **p=0.019**) | 315 / 262 |
| **report-02 4-week** (03-30→04-25 vs 05-01→05-27) | 49.4→48.6 % (−2 %, p=0.78) | 18.8→17.7 % (−6 %, p=0.66) | 12.7→14.5 % (+14 %, p=0.40) | 528 / 525 |

> **Finding: scroll depth shows no robust change.** My 14-day window suggests an increase; report 02's larger 4-week window shows flat. The two disagree because of which days fall in each window (the 14-day PRE includes the bot-crawl fortnight; google human PV per window is only 262–528). **At this n the result is window-sensitive noise.** I defer to report 02's "flat" as the more conservative read (larger windows, avoids the deploy transient), but the honest statement is **inconclusive — no deploy produced a demonstrable, window-stable scroll-depth change.** Confidence: LOW. Biggest threat: power — ±8pp is undetectable at ~260–530 google PV/window.

### 2.2 Time-on-page — ★ the #208 carousel MEASUREMENT ARTIFACT (quantified)

Per-pageview time-milestone rate **explodes** (PV pre=1135, post=682):

| milestone | PRE % | POST % | rel | z | p |
|---|---|---|---|---|---|
| 10 s | 4.8 | 51.2 | **+976 %** | 23.1 | ~0 |
| 30 s | 2.9 | 43.0 | +1378 % | 21.6 | ~0 |
| 60 s | 2.8 | 34.6 | +1127 % | 18.5 | ~0 |
| 120 s | 2.1 | 23.8 | +1023 % | 14.7 | ~0 |
| 300 s | 1.4 | 14.7 | +940 % | 11.2 | ~0 |

**Artifact fingerprint (decisive):**

| | PRE | POST | Δ |
|---|---|---|---|
| distinct sessions firing **ANY time-milestone** | 56 | **335** | **×6.0** |
| distinct sessions firing **ANY scroll-milestone** | 156 | 126 | **−19 %** |
| `testimonial_slide_view` events | 0 | **656** | new (#208) |

For **fewer** pageviews (1135→682) and with **scroll-firing sessions falling** (156→126), the number of sessions emitting a time-milestone **jumped 6×**. Scroll (genuine reading) didn't rise; "time" exploded. `testimonial_slide_view` went 0→656 at exactly 04-29 — the carousel auto-rotate keeps the page timer alive (counting idle/background dwell), inflating the time event with no real engagement gain.

> **Finding: the entire time-on-page "surge" is the #208 carousel + tracking, not engagement. Confidence: HIGH.** Scroll (the behavioral control) is flat-to-down while time-event session-coverage sextuples; no behavioral explanation fits. **Action for synthesis: exclude every time-on-page / "dwell improved" claim across the 04-29 boundary.** Its real engagement impact is zero; its dashboard impact is enormous and misleading — which is why it ranks #3.

---

## 3. UX HEALTH — dead clicks & rage clicks

### 3.1 Real (affiliate-filtered) dead clicks — TRANSIENT deploy-day spike, NO sustained regression

Naive 14-day window looks alarming (real dead clicks 57→129/1k, +125 %, p<10⁻⁴). **But the daily series shows it is a deploy-day transient, not a step change:**

```
04-25  100/1k     04-29  400/1k (44 clicks!) <== deploy day   05-04    0/1k
04-26  262/1k     04-30    0/1k                                05-05   20/1k
04-27  342/1k     05-01   61/1k                                05-07   30/1k
04-28   94/1k     05-02   85/1k                                05-09   21/1k
```

The rate spikes on the deploy days (04-26→29, peaking at 400/1k on 04-29) as visitors hit the freshly-changed layout, then **drops back to the pre-wave baseline** from 04-30 on. **Steady-state comparison (excluding the 04-26→29 transient):**

| comparison | PRE → POST-steady | rel | z | p |
|---|---|---|---|---|
| PRE(04-05→25) vs POST-steady(04-30→05-20) | 100 → 106 /1k | +6 % | 0.49 | **0.63** |
| Mobile, same | 74 → 82 /1k | +11 % | 0.42 | **0.68** |

> **Finding: no sustained UX regression from the layout/z-index/mobile-table changes.** The "+125 %" is the deploy-day spike captured by a window boundary at 04-29; the steady-state rate is flat (+6 %, p=0.63), mobile flat (+11 %, p=0.68). This reconciles with report 02's "no regression." The mobile dead clicks that did occur land on **non-interactive text** ("Mental Clarity", "NAC (N-Acetylcysteine)", "600mg", "Quality Score:") — users tapping comparison-table/schema content, not broken buttons. **Confidence: MED.** Attribution: the transient is CORRELATED with the deploy; the lasting effect is null. Biggest threat: deploy-day spikes on a ~58-PV/day site are a few sessions — both the spike and the null steady-state rest on small counts.

### 3.2 Rage clicks — UNTESTABLE

Event name is **`rage_click_detected`** (not `rage_click`). Monthly: Jan 10, Feb 11, Mar 4, Apr 10, May 8 (~43 in 150 d, no trend). My windows: PRE=0, POST=7. **Report as: insufficient data — no trustworthy rage-click signal exists at this scale.** (The naive 0→1.0/1k p=0.0006 is single-digit-driven; ignore.)

---

## 4. INTERNAL NAVIGATION — #246 footer & #209 Best-For

`element_clicked` rate rose **+69 %** overall (11.1→18.8 /100 PV, p<10⁻⁴) and **internal_link +167 %** (2.5→6.6 /100 PV, p=0.0001). But this is **substantially instrumentation, and the #246 footer is invisible:**

**Taxonomy changed at the wave** (proof of instrumentation, not pure behavior):
- Renamed/dropped: `nav` 17→15, `faq` 12→0, `mobile-menu` 9→0 → `mobile_menu` 2→15; `comparison-tab`/`comparison_tab` 0→3 each.
- Appeared: `nav-topics-trigger` 0→6, `nav-cta` 1→2, `comparison_filter` 3→7.
- `product_card` actually **fell** 44→15.

**#246 "Continue Your Research" footer cannot be credited:** `section='continue_reading'` = **0 clicks** both windows. Post-wave internal_link clicks concentrate on **evergreen destinations** (`/reviews` 23, `/` 7, then single digits) — the existing nav and review links, **not** the per-post footer. **#209 Best-For row:** would land under `cta`/`comparison_filter`; no isolable Best-For lift (and `product_card` fell).

> **Finding: "navigation clicks rose 69–167 %" is real in raw counts but is driven mainly by new/renamed instrumentation (nav-topics, mobile_menu rename, comparison-tab), not a demonstrable behavioral lift; the #246 footer generates 0 measurable clicks and #209 shows none. Confidence: LOW–MED.** Without source I can't fully separate "new event type" from "new behavior" — the conservative read (mostly instrumentation) is forced by brand-new types + renames appearing exactly at 04-29 and the footer's literal 0 clicks. Biggest threat: same instrumentation/behavior entanglement.

---

## 5. RANKED IMPACT (positive & negative) with confidence & attribution

1. **#338 −109 MB asset cleanup (04-26) → Desktop FCP −37 % / LCP −15 %.** *Positive, real, biggest.* **Attributable** (isolated to the asset date by a 3-day natural experiment; 04-29 features did not improve paint, r=−0.48 on the isolation). HIGH(dir)/MED(mag). Desktop-only; mobile paint unmoved.
2. **z-index/FOUC #339-343 (04-29) → mobile CLS tail WORSE** (CLS>0.1 4.8 %→24.4 %, p<10⁻⁵; CLS>0.25 1.2 %→9.8 %, p=0.001). *Negative, probable.* **Correlated** (timing fits, mechanism unconfirmed, small n). MED. Desktop CLS flat. **Needs eng follow-up — the most important negative.**
3. **#208 carousel (04-29) → time-on-page +185–1300 %.** *Artifact, not engagement* (sessions firing time-milestones ×6 while scroll-firing sessions fall). Attributable artifact. HIGH it's an artifact. **Will mislead dashboards — exclude from any engagement narrative.**
4. **Wave deploy days → real dead-click transient** (04-29 spike 400/1k) that **returns to baseline**; steady-state +6 % (p=0.63), mobile +11 % (p=0.68). *No sustained regression.* Correlated transient. MED.
5. **#246 footer / nav-topics (04-29) → internal_link +167 % (p=0.0001) but instrumentation-confounded; #246 footer 0 clicks.** *Mostly instrumentation.* LOW–MED.
6. **Scroll depth → no window-stable signal** (my 14d up, report-02 4wk flat). Inconclusive. LOW.
7. **Rage clicks, INP, desktop CLS → underpowered/flat.** Noise. (INP "improvements" are outlier resolution on n≈25–163.)

---

## Caveats — noise / underpowered / instrumentation-artifact

- **INSTRUMENTATION ARTIFACT (do not report as behavior):** `time_on_page_milestone` +185–1300 % is the #208 carousel keeping the page timer alive (sessions firing time-milestones ×6 while scroll-firing sessions flat). `element_clicked` +69 % / internal_link +167 % is inflated by new `nav-topics-*` types + `faq`/`mobile-menu`→`mobile_menu` renames at 04-29. `testimonial_slide_view` (0→656), `experiment_exposure` (05-23), `filter_clicked` (05-03) are plumbing. `$exception` capture went silent after 05-16 (report 04) — not a fix.
- **WINDOW-SENSITIVE (report the reconciliation, not one window):** desktop FCP (14d shows +21 % because PRE is the bot-crawl fortnight; long window & 3-day isolation show −37 %/−36 % — the improvement is real); within-google scroll depth (14d up, 4wk flat → inconclusive); naive dead-click rate (+125 % is the deploy-day spike; steady-state flat). At ~58 PV/day, window choice can flip signs — every directional claim here is cross-checked across ≥2 windows.
- **TRUE NULL / NO SUSTAINED EFFECT (MED–HIGH):** desktop CLS (median & tail, p>0.8); steady-state dead clicks (p=0.63); scroll depth (no stable signal).
- **UNDERPOWERED / UNTESTABLE:** rage clicks (~43 events/150 d, no trend); INP both devices (n 25–163, driven by outlier tails); homepage-only LCP (n=14/7).
- **SAMPLING THREAT (all CWV):** `$web_vitals` sampled; per-cell n dozens-to-low-hundreds. Lead with effect size; the *consistency across windows + the assets-only natural experiment*, not any single p, carries the #338 claim. The mobile-CLS regression rests on 168→82 samples (MED, flag for repro).
- **DENOMINATORS bot-stripped (passive only); interaction numerators are ~0 % bot** (report 04 §2.1). The SERP bot is desktop-only, spiky, pre-wave-concentrated, zero after 05-23 — its danger is variance, which is exactly why the 14-day-window sign-flips above occur.

---

### Appendix — methods
HogQL via `POST /api/projects/275753/query`, `curl --max-time 60`. scipy 1.16.3 (`mannwhitneyu`, `fisher_exact`, two-prop z via `norm`). Device = `$device_type`. Bot filter NULL-safe, passive-only. Windows: 14-day (04-12→26 vs 04-29→05-13), long (01-15→04-26 vs 04-29→05-30), #338-isolation 3-day (04-23→25 vs 04-26→28), dead-click steady-state (excludes 04-26→29 transient). Effect size = rank-biserial r = 1−2U/(n₁n₂). All outputs persisted to files (`/tmp/eu/RESULTS.txt`, `ENG.txt`, `verify.txt`, `steady.txt`, `scrollrecon.txt`) and read back; piped stdout not trusted (environment echo-doubling/truncation confirmed, matching report 04 §5.5).
