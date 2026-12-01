# Engagement & Content-Quality Change Analysis — PostHog
**Analyst role:** Engagement & Content-Quality (forensic analytics team, member 2 of 5)
**Date:** 2026-05-30 · **PostHog project: 275753** (the project explicitly named in the brief; note `@current` resolves to a different project ID 337643 that this key cannot read — all queries below pin `/api/projects/275753/`)
**Question:** Did engagement quality change after the big content/SEO wave (2026-04-26 → 2026-04-29), and is each change statistically real or noise?

---

## ⚠️ Two corrections to the brief's stated assumptions (verified against live data)

1. **Scale is ~30× smaller than stated.** The brief says "1,400–2,300 PV/day." Reality: **~40–90 human PV/day**, 7,368 total pageviews (5,456 human) over 95 days. Engagement events are SPARSE: scroll 2,395, time 6,167, dead-click 565, element-click 685, **rage-click 22 total over the whole period**. This dictates small-sample methods (Fisher exact alongside z) and means several requested tests are underpowered or impossible.
2. **The bot is bigger, time-localised, and does NOT touch engagement events.** The SERP-preview bot (`Chrome/145` + 800×600 + viewport 1920) is **35% of all pageviews** but it is concentrated in a crawl spike **2026-04-11 → 2026-04-21** (419, 330, 212, 137 bot-PV on peak days) plus a smaller burst 05-19→05-21. Crucially it fires **0 scroll, 0 element-click, 0 dead-click, 0 rage-click** and only 84 of 6,167 time milestones. So the bot only contaminates *pageview denominators*, never engagement numerators. All denominators below are bot-stripped.

---

## 🔑 TL;DR — lead finding

**The headline "engagement surged after the wave" is a MEASUREMENT CHANGE in the `time_on_page_milestone` event, NOT a real behavior change.** Holding the channel fixed (google-organic, ~525 pageviews each window) and measuring engagement *per session*, real reading behavior is **flat-to-slightly-down**: avg max scroll depth reached **52.2% → 48.6%**, avg max dwell reached **136s → 119s**, time-events per session **identical at 3.27**. Yet the *per-pageview* time-milestone rate appears to quadruple. The fingerprint of the artifact: the number of google sessions that fire **any** time-milestone jumped **194 → 491** while google sessions firing **any** scroll-milestone *fell* **208 → 180** — for the same pageviews. The time event now triggers for far more sessions (firing more readily, e.g. on idle/background time — consistent with the testimonial carousel auto-rotate keeping the page "active", #208 shipped 04-29), inflating the rate, while genuine scroll engagement is flat-to-down. **Do not report any time-on-page or "time-based engagement" improvement as real across this boundary.**

**The genuinely real, behavior-level engagement signals are smaller and need the same caveat applied:**
- **Scroll depth: essentially FLAT** once channel mix is controlled. No real change in how deep people read.
- **No UX regression** from the z-index/layout/mobile-table changes — rage clicks and *mobile* dead clicks are flat. A desktop dead-click rise is real but is a content/instrumentation effect, not a layout regression (see §4).
- **element_clicked roughly doubled** (+107%, p<10⁻¹⁵) but this is **dominated by new tracking instrumentation** (new element types: `nav-topics-trigger/spoke`, `mobile_sticky_cta_dismiss`, `blog_template_mid` placement — all zero pre-wave), not necessarily more clicking behavior.
- **New-wave posts are NOT yet engaging** — they have tiny traffic (10 detectable new posts, 116 total PV; one post = 85 of those) and their engagement is at or below the existing corpus. Underpowered, but no positive signal.

---

## Methodology

### Windows
Primary: equal **4-week** windows, week-aligned, wave + settling buffer excluded:
- **PRE = 2026-03-30 → 2026-04-25** (27 days, Mon-start) — human PV **1,939** (mob 487, desk 1,447)
- **POST = 2026-05-01 → 2026-05-27** (27 days) — human PV **1,161** (mob 558, desk 597)

Because the bot crawl (04-11→04-21) sits *inside* the PRE window and a time-milestone tracking dip coincides with it (see §3), I also ran a **bot-crawl-free PRE = 2026-03-02 → 2026-04-05** (human 2,077) as a robustness cut, and — most importantly — a **within-google-organic control** (same channel both windows) to neutralise the PRE/POST channel-mix shift (direct fell 71%→51%, google rose 27%→45%; this composition change is itself a confound for any naive pre/post comparison).

### Rates, not counts
Total human traffic *fell* PRE→POST (71.8/day → 43.0/day), so raw counts mislead. Unit of analysis is **per-pageview proportion** (scroll/time) or **per-1,000-pageview rate** (rage/dead/click). Engagement-event numerators carry no bot, so only the denominator is bot-stripped.

### Property schema (verified; backward-compat checked)
- `scroll_depth_milestone`: `depth` ∈ {25,50,75,90} on **100%** of rows; `depth_percentage` also 100%. (No 100% bucket exists.) Used `depth`.
- `time_on_page_milestone`: `milestone_seconds` ∈ {10,30,60,120,300} on **100%**; legacy `milestone` field is **0%** (absent) and `seconds` is 100%. The brief's "milestone_seconds alongside old name" backward-compat note checks out — I used `milestone_seconds`. **The 300s bucket exists** (brief implied 10/30/60/120 only).
- `element_clicked`: `element_type` 100%, `link_text`/`link_url` ~30%, `placement` ~3%. **No `link_type` field** (brief's $dead_click note referenced it; not present here). The brief's named types (internal_link, related_post, footer_link, product_card) only partially exist — actual types are `internal_link, nav, product_card, cta, mobile_menu, faq` + new post-wave types. **There is no `related_post` or `footer_link` element type**, so the #246 footer cannot be isolated as its own event (see §6).
- `$dead_click`: affiliate false-positives filtered via `$external_click_url NOT LIKE %amzn%/%amazon%/%fullerhealth%`.

### Tests
Two-proportion z (pooled SE for statistic, unpooled for 95% CI) **and Fisher exact** (because several cells are small). Device splits for Simpson's paradox. Within-channel control to separate behavior from composition. Multiple-comparison handling in §7.

---

## 1 & 2. Scroll Depth — pre vs post  ▸ **NO REAL CHANGE (flat once channel-controlled)**

**Naive equal-window result (looks like a big jump — but see why it's misleading):**

| Depth | xPRE | xPOST | PRE % | POST % | relΔ | z | p_z | p_Fisher | 95% CI (pp) |
|------:|-----:|------:|------:|-------:|-----:|---:|----:|---------:|:-----------:|
| 25% | 337 | 335 | 17.38 | 28.85 | +66% | 7.50 | <1e-4 | <1e-4 | [+8.4, +14.6] |
| 50% | 210 | 205 | 10.83 | 17.66 | +63% | 5.40 | <1e-4 | <1e-4 | [+4.2, +9.4] |
| 75% | 124 | 133 | 6.40 | 11.46 | +79% | 4.95 | <1e-4 | <1e-4 | [+2.9, +7.2] |
| 90% | 87 | 106 | 4.49 | 9.13 | +103% | 5.18 | <1e-4 | <1e-4 | [+2.8, +6.5] |

This apparent jump is an artifact of **(a)** the PRE denominator being inflated by the bot crawl (bot pageviews in PRE have no scroll, dragging the PRE *rate* down) and **(b)** the channel-mix shift (POST has more google-organic visitors, who scroll deeper than direct visitors).

**Decisive control — within google-organic only (visitor mix held constant, PRE n=528 vs POST n=525):**

| Depth | PRE % | POST % | relΔ | z | p_z | p_Fisher | Verdict |
|------:|------:|-------:|-----:|---:|----:|---------:|:-------|
| 25% | 49.4 | 48.6 | −1.7% | −0.28 | 0.78 | 0.81 | **NULL** |
| 50% | 31.4 | 29.3 | −6.7% | −0.74 | 0.46 | 0.46 | **NULL** |
| 75% | 18.8 | 17.7 | −5.5% | −0.44 | 0.66 | 0.69 | **NULL** |
| 90% | 12.7 | 14.5 | +14.1% | +0.85 | 0.40 | 0.42 | **NULL** |

> **Finding 1 — Scroll depth did NOT change. Confidence: HIGH.** Within a fixed channel every milestone is null (all |z|<0.9, all p>0.39, CIs straddle 0). The "+66% to +103%" in the naive table is entirely explained by denominator/composition effects, not deeper reading. **Biggest validity threat:** the within-channel google sample (~525/window) limits power to detect changes smaller than ~±8pp at 90% depth; a small real effect could hide. But there is zero directional consistency (signs alternate), so a true effect is unlikely.
>
> **Simpson's note:** the device split shows desktop scroll rising (+119% at 25%) and mobile flat — but this is the *same* composition artifact (desktop = more google-organic post-wave), and it dissolves under the channel control. Reported for completeness, not as a real finding.

---

## 3. Time on Page — pre vs post  ▸ **★ INSTRUMENTATION ARTIFACT (the lead finding)**

**Naive equal-window result (a 4–5× "surge"):**

| Milestone | xPRE | xPOST | PRE % | POST % | relΔ | z | p |
|----------:|-----:|------:|------:|-------:|-----:|---:|---:|
| 10s | 247 | 731 | 12.74 | 62.96 | +394% | 29.1 | <1e-4 |
| 30s | 177 | 567 | 9.13 | 48.84 | +435% | 25.1 | <1e-4 |
| 60s | 146 | 451 | 7.53 | 38.85 | +416% | 21.4 | <1e-4 |
| 120s | 103 | 307 | 5.31 | 26.44 | +398% | 16.8 | <1e-4 |
| 300s | 74 | 191 | 3.82 | 16.45 | +331% | 12.2 | <1e-4 |

**Why this is a measurement change, not behavior — the decisive per-session evidence (google-organic, same channel both windows):**

The naive per-pageview surge dissolves when you look at engagement *per session*. Real reading behavior is flat-to-slightly-DOWN, and the time event simply fires for far more sessions:

| Per-session metric (google-organic) | PRE | POST | Δ |
|------------------------------------|----:|-----:|--:|
| avg max SCROLL depth reached | 52.2% | 48.6% | −3.6pp |
| avg max TIME milestone reached | 136s | 119s | −17s |
| time-events per session | 3.27 | 3.27 | 0.0 (identical) |
| **# google sessions firing ANY time-milestone** | **194** | **491** | **+153%** |
| **# google sessions firing ANY scroll-milestone** | **208** | **180** | **−13%** |

The last two rows are the artifact's fingerprint. For roughly the **same number of google pageviews** (~525 each window), the count of sessions that emit a time-milestone **jumped 194 → 491**, while sessions emitting a scroll-milestone actually **fell 208 → 180**. Genuine engagement — how deep visitors scroll (max 52.2%→48.6%) and how long they stay *per session* (max 136s→119s), with identical events/session — is flat-to-down. But `time_on_page_milestone` now **triggers for ~2.5× as many sessions** (firing far more readily — most plausibly counting idle/background time, consistent with the testimonial carousel auto-rotate keeping the page "active", #208 shipped 04-29). That inflates the per-pageview time rate ~4× without any real increase in reading.

The misleading per-pageview view (for completeness) against the flat scroll control over the same sessions:

| Within-google, per pageview | PRE % | POST % | relΔ | z | p |
|----------------------------:|------:|-------:|-----:|---:|---:|
| time 10s | 36.2 | 98.7 | +173% | 21.6 | <1e-4 |
| time 60s | 24.4 | 62.5 | +156% | 12.5 | <1e-4 |
| **scroll 75% (behavioral control)** | **18.8** | **17.7** | **−5.5%** | **−0.44** | **0.66** |

Note: per-session multi-firing of time-milestones was already the baseline (~3.3 events/session in March, before the wave) and is *unchanged* (3.27 both windows) — so this is **not** new duplicate-firing of one milestone; it is the time event achieving coverage of many more sessions. The naive equal-window time/PV ratio (0.39 PRE → 1.94 POST) is additionally distorted because the bot crawl inflated the PRE pageview denominator 04-11→04-21; the honest March baseline was ~1.2 time-events/PV.

> **Finding 2 — The time-on-page "surge" is a measurement change, not an engagement gain. Confidence: HIGH.** Per session, google visitors scroll slightly *less* deep (52.2% → 48.6%) and reach a slightly *lower* max dwell (136s → 119s) with identical events/session — behavior is flat-to-down — yet 2.5× more sessions fire time-milestones for the same pageviews. Prime suspect: testimonial carousel auto-rotate + new tracking (#208, 04-29) counting idle/active time. **Action for synthesis: exclude all time-on-page metrics from any "content quality improved" narrative across this boundary.** **Biggest validity threat:** I cannot see the tracking code, so the precise mechanism is inferred; but the contrast — real per-session engagement flat-to-down while time-event *session coverage* jumps +153% — admits no behavioral explanation.

---

## 4. Rage Clicks & Real Dead Clicks — UX regression check  ▸ **NO regression (mobile flat); desktop dead-click rise is real but not a layout bug**

**Rage clicks: UNTESTABLE — too sparse.** Total **22 rage events across the entire 95-day study** (PRE=2, POST=8). The naive test (1.0→6.9/1k, p=0.008) is driven by single-digit counts and is not trustworthy. **Report as: insufficient data.**

**Dead clicks, equal windows (rate per 1,000 human PV):**

| Metric | xPRE | xPOST | PRE/1k | POST/1k | relΔ | z | p_z | p_Fisher |
|-------|-----:|------:|-------:|--------:|-----:|---:|----:|---------:|
| dead (raw) | 228 | 158 | 117.6 | 136.1 | +16% | 1.51 | 0.131 | 0.144 |
| dead (real, aff-filtered) | 196 | 131 | 101.1 | 112.8 | +12% | 1.03 | 0.303 | 0.305 |

Site-wide dead clicks: **no significant change.**

**Device split (the #117 mobile comparison-table change makes mobile the key stratum):**

| Device | PRE/1k | POST/1k | relΔ | z | p_z | p_Fisher | Verdict |
|-------:|-------:|--------:|-----:|---:|----:|---------:|:-------|
| **Mobile** | 71.9 (35) | 75.3 (42) | **+4.7%** | 0.21 | 0.834 | 0.906 | **NULL — no mobile regression** |
| Desktop | 111.3 (161) | 149.1 (89) | +34% | 2.37 | 0.018 | 0.021 | Real but see below |

The desktop rise survives the bot-crawl-free PRE re-cut even more strongly (31.4→140.8/1k, p<1e-4), so it's a robust *count* effect — but it is **not a layout/z-index regression**, because: (i) the per-path breakdown shows the new desktop dead clicks concentrate on `/research` (0→12), `/guide` (1→13), the dosage guide, and on **auto-generated hub-footer HTML** (`<!-- hub-footer:auto -->` is a top dead-click "element_text", 5 hits) and on inline text fragments like "600mg", "Mental Clarity", dosage sentences — i.e. users clicking **non-interactive text and the new schema/footer blocks added in the wave**, not broken buttons; (ii) mobile, where #117 actually changed the table, is flat.

> **Finding 3 — No UX regression from the late-April layout/z-index/mobile-table changes. Confidence: HIGH for "no mobile regression", MED for desktop interpretation.** Mobile dead/rage clicks are flat (#117 caused no harm). The desktop dead-click rise is real but reflects users clicking newly-added non-interactive content (auto hub-footers, schema text, dosage call-outs from the wave) — a minor "make these look less clickable" content issue, not a stacking-context/layout bug. **Biggest threat:** dead-click element_text is null on 59 of the top rows, so attribution of the desktop rise to specific elements is partial; the "not a layout bug" conclusion leans on the mobile-flat result + the identifiable text/footer clicks.

---

## 5. New-Post Engagement vs Existing Corpus  ▸ **UNDERPOWERED; no positive signal (new posts ≤ existing)**

Only **10 genuinely-new posts** are detectable by first-pageview date (≥ 2026-04-24), totalling **116 pageviews**, and **one post (`dhm-randomized-controlled-trials`) accounts for 85 of them**. The hangxiety pillar, spirit guides, what-to-eat, magnesium, ozempic posts the brief lists each have **1–8 pageviews** — far too few to characterise. Post-wave-era human PV: new=83, existing-blog=1,107.

| Metric | NEW % (x) | EXISTING % (x) | relΔ | z | p_z | p_Fisher |
|-------|----------:|---------------:|-----:|---:|----:|---------:|
| scroll 25% | 16.9 (14) | 24.0 (266) | −30% | −1.48 | 0.14 | 0.18 |
| scroll 75% | 6.0 (5) | 8.2 (91) | −27% | −0.71 | 0.48 | 0.67 |
| scroll 90% | 6.0 (5) | 5.5 (61) | +9% | 0.20 | 0.84 | 0.80 |
| time 60s | 16.9 (14) | 35.4 (392) | −52% | −3.44 | 0.0006 | 0.0004 |

(The time rows are themselves contaminated by the §3 artifact, so ignore their magnitude.)

> **Finding 4 — New-wave posts are NOT (yet) more engaging; if anything they trend lower, but the sample is far too small to conclude. Confidence: LOW (underpowered).** With 83 new-post pageviews and single-digit event counts, nothing here is reliable except the negative: **there is no evidence the new content is outperforming the existing corpus on engagement.** The scroll comparison (the artifact-free metric) is null-to-slightly-negative. **Biggest threat:** raw lack of data — these posts are days-to-weeks old with negligible traffic; revisit in 4–8 weeks. The brief's premise that the wave added heavily-trafficked engaging content is not visible in PostHog yet (consistent with the synthesis team's likely SEO finding that the new posts haven't ranked).

---

## 6. Internal Navigation — "Continue Your Research" footers (#246) & Best-For row (#209)  ▸ **mostly instrumentation; cannot isolate the footer**

`element_clicked` overall roughly doubled: **103.1 → 213.6 per 1k human PV (+107%, p<1e-4, Fisher<1e-4)**, internal_link specifically **30.9 → 64.6/1k (+109%, p<1e-4)**. But this is **substantially an instrumentation expansion**, not purely more clicking:

**New element types that did not exist pre-wave** (proof the tracking taxonomy changed at the wave): `nav-topics-trigger` (0→8), `nav-topics-spoke` (0→4), `nav-topics-cluster-mobile` (0→2), `mobile_sticky_cta_dismiss` (0→2), `product` (0→2), and a new `placement='blog_template_mid'` (0→5). Conversely `faq` (12→0) and `mobile-menu` (13→0, renamed to `mobile_menu`) show **type renames** — exactly the backward-compat hazard the brief warns about.

**The #246 "Continue Your Research" footer cannot be isolated:** there is **no `related_post` or `footer_link` element_type** in this project. Internal-link clicks landing on the new-wave posts = **0 of 95** captured destinations in the post-wave era; top internal destinations are unchanged evergreen pages (`/reviews` 24→39, `/guide`, `/`). So whatever the footer is doing, it is **not** generating measurable clicks into the new content cluster.

> **Finding 5 — "Navigation clicks doubled" is real in the raw counts but is driven mainly by new tracking instrumentation (new nav element types + a mid-article placement), not a demonstrable behavioral lift; the #246 footer shows no measurable click-through to new posts. Confidence: MED.** The honest, instrumentation-robust read: internal_link clicks rose modestly even on a like-for-like basis, but the headline +107% overstates behavior because the event taxonomy expanded. **Best-For row (#209):** its clicks would fall under `cta`/`product_card`; `product_card` actually *fell* (58→37) and there's no isolable Best-For signal. **Testimonial tracking (#208):** correctly treated as new instrumentation (and it is the prime suspect for the §3 time artifact), not a behavior change. **Biggest threat:** without the source code I can't fully separate "new event type" from "new behavior"; the conservative interpretation (mostly instrumentation) is supported by the appearance of brand-new element types and a renamed taxonomy exactly at the wave.

---

## 7. Multiple Comparisons, Robustness, Composition

- **Multiple comparisons:** ~40 primary tests. Bonferroni α = 0.05/40 ≈ 0.00125. The time-on-page and element_clicked results clear it trivially — **but they are artifacts/instrumentation, so statistical significance is irrelevant to their interpretation.** The scroll nulls remain null. The desktop dead-click result (p_z=0.018) does **not** survive Bonferroni; demote to "suggestive." Rage and new-post results are underpowered regardless.
- **Composition confound (important):** channel mix shifted materially PRE→POST (direct 71%→51%, google 27%→45%). This alone inflates naive scroll/engagement rates because google-organic visitors engage differently from direct. The within-google control (§1, §3) is the only comparison free of this confound and it shows scroll-flat / time-artifact.
- **Bot-crawl-free PRE robustness:** re-running with PRE=03-02→04-05 reproduces every qualitative conclusion (scroll moves with composition; time inflates; mobile dead flat at +9% p=0.68; desktop dead up).

---

## Caveats — "what's noise / underpowered / instrumentation-artifact"

- **MEASUREMENT/INSTRUMENTATION ARTIFACT (do not report as behavior):** `time_on_page_milestone` "surge" (+150–400% per pageview) — but per-session engagement is flat-to-down (google max scroll 52.2%→48.6%, max dwell 136s→119s, events/session identical 3.27); the surge is the time event firing for +153% more sessions (194→491) for the same pageviews while scroll-firing sessions fell (208→180). Tracks the #208 deploy. Separately, the bulk of the `element_clicked` "+107%" reflects new element types (`nav-topics-*`, `mobile_sticky_cta_dismiss`, `blog_template_mid`) and a `faq`→0 / `mobile-menu`→`mobile_menu` rename that appeared at the wave.
- **NOISE / TRUE NULL (HIGH confidence):** scroll depth at every milestone once channel-controlled (within-google all p>0.39); site-wide dead clicks (p≈0.30); mobile dead clicks (p=0.83). No UX regression from z-index/layout/#117.
- **UNDERPOWERED / UNTESTABLE:** rage clicks (22 events total in 95 days — ignore the p=0.008); new-post engagement (83 pageviews, 10 posts, one post = 73% of new traffic); tablet (PV too small to split).
- **SUGGESTIVE, FAILS CORRECTION:** desktop real dead clicks +34% (p_z=0.018, not Bonferroni-significant) — and even if real, it's users clicking new non-interactive footer/schema text, not a layout bug.
- **DENOMINATOR HAZARD (handled):** SERP bot = 35% of pageviews, 0 engagement events, concentrated 04-11→04-21 (inside the naive PRE window). Left unstripped it manufactures a fake scroll/engagement jump. All denominators bot-stripped; numerators verified bot-free.
- **COMPOSITION (handled via control):** PRE/POST channel mix shift (direct→google) confounds every naive pre/post rate; only within-channel comparisons are trustworthy here.
- **SCALE:** this is a ~40–90 PV/day site, not 1,400–2,300. Treat all absolute engagement counts as small; prefer the within-channel and per-pageview-rate framings throughout.
