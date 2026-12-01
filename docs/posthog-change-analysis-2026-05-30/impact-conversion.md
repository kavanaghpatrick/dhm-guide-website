# Conversion & Affiliate-Revenue IMPACT Ranking — DHM Guide

**Analyst:** Conversion & Affiliate-Revenue Impact · **PostHog project 275753** (verified prod = www.dhmguide.com) · **Date:** 2026-05-30
**Scope:** Rank which site changes most affected affiliate conversion (`affiliate_link_click`). Builds on the forensic baseline in `03-conversion-affiliate.md`, re-framed as an **impact ranking** with a detection-first lens. Every number is a live HTTP-200 query result; the bot filter is NULL-safe and verified by the invariant **clean PV + bot PV = raw PV** across all 150 daily buckets (150/150 hold exactly).

---

## BOTTOM LINE UP FRONT

**No site change has a measurable, attributable impact on affiliate conversion — and at this traffic volume, none of the 2026 changes ever *could* have been cleanly measured.** That is the most important finding for planning.

1. **Is there ANY measurable conversion impact?** There is a **real, denominator-free rise in affiliate clicks/day** into May (≈1.5/day Dec–Apr baseline → ≈3.3/day post-wave). But on the **bot-immune** metric (clicks/day, no denominator), the rise at the wave boundary is **NOT statistically significant** (adjacent windows RR=1.46, 95% CI **0.91–2.37**, p=0.12; isolating the pre-existing trend RR=1.52, p=0.097). It only becomes "significant" when measured against the long baseline (RR=2.17, p<0.0001) — which pools in a rise that **began ~2 weeks before the wave deployed**. Net: a positive shift exists; **attribution to any single deploy is correlational, not causal; confidence LOW–MEDIUM.**

2. **Verdict on the CLAUDE.md "+21% color / +10–20% copy" CTR claims (Pattern #12):** **UNDERPOWERED — neither confirmed nor refuted, and never knowable from this data.** No clean CTR test exists because **the bot peaked (40% of April pageviews) in the exact two weeks before the wave**, poisoning every PRE denominator. The most internally-valid CTR comparison (bot-free Dec–Feb vs low-bot early-May, clean denominator) is **+50%, p=0.061 — not significant** — and even that spans a 4-month gap. The claimed magnitudes (+10–21%) sit an **order of magnitude below the detection floor** (3-week MDE ≈ +74%). Treat the claims as **hypotheses, not validated wins.**

3. **Power bottom line (what is knowable):** At ~46 bot-stripped PV/day and ~3.9% baseline CTR, a before/after or A/B test can detect only very large lifts: **1 wk → +141%; 2 wk → +93%; 3 wk → +74%; 4 wk → +63%; 8 wk → +43%; 12 wk → +34%.** Detecting **+20% needs ~232 days/arm**; **+50% needs ~42 days/arm**. **Virtually every realistic affiliate UI tweak (+10–30%) is undetectable in any window the team will wait for.** This is the central planning conclusion.

4. **#374 (05-23) is instrumentation, not conversion.** `affiliate_link_click` predates it (since 2025-12-31; 286 all-time). #374 added a separate `experiment_exposure` A/B stream (onset 05-23) and began stamping `component_id`. The roadmap `affiliate_click` event = **0 rows (not live)**. There is **no conversion "explosion" to attribute to #374** — and clicks/day actually *fell* in the week after it (see §3, Q5).

---

## 1. DETECTION-FIRST: the bot-immune signal (clicks/day) is the only trustworthy one

Because the bot is large and **time-varying**, any CTR (clicks ÷ PV) before/after test is contaminated through the denominator. The cleanest signal is **clicks/day** (numerator only → bot-immune) plus **clean PV/day** (to confirm human traffic is stable). Authoritative weekly series (160 days, 05-12 bulk-clicker's 18 extra clicks removed):

| week start | clicks (bulk-adj) | clean PV | bot PV | bot% | CTR(clean) | note |
|---|---|---|---|---|---|---|
| 2025-12-29 | 14 | 168 | 0 | 0% | 8.33% | |
| 2026-01-05 | 13 | 185 | 0 | 0% | 7.03% | |
| 2026-01-12 | 7 | 252 | 0 | 0% | 2.78% | OLD green buttons |
| 2026-01-19 | 10 | 275 | 0 | 0% | 3.64% | |
| 2026-01-26 | 14 | 412 | 0 | 0% | 3.40% | |
| 2026-02-02 | **17** | 204 | 0 | 0% | 8.33% | organic spike, OLD design, 6 persons (max 2/person) |
| 2026-02-09 | 4 | 168 | 1 | 1% | 2.38% | |
| 2026-02-16 | 6 | 239 | 0 | 0% | 2.51% | |
| 2026-02-23 | 6 | 223 | 0 | 0% | 2.69% | |
| 2026-03-02 | 3 | 641 | 2 | 0% | 0.47% | content-driven PV spike |
| 2026-03-09 | 6 | 520 | 160 | 24% | 1.15% | bot arrives |
| 2026-03-16 | 6 | 271 | 32 | 11% | 2.21% | |
| 2026-03-23 | 14 | 293 | 34 | 10% | 4.78% | |
| 2026-03-30 | 9 | 352 | 3 | 1% | 2.56% | |
| 2026-04-06 | 20 | 510 | 529 | 51% | 3.92% | bot burst |
| **2026-04-13** | 15 | 582 | 771 | 57% | 2.58% | ← click uptrend underway; **huge bot burst** |
| 2026-04-20 | 14 | 560 | 169 | 23% | 2.50% | |
| **2026-04-27** | 15 | 399 | 19 | 5% | 3.76% | ← **WAVE deploy week (04-26→29)** |
| **2026-05-04** | 24 | 308 | 23 | 7% | 7.79% | ← post-wave peak |
| 2026-05-11 | 18 (raw 36) | 332 | 39 | 11% | 5.42% | ← 05-12 bulk-clicker (+18) removed |
| 2026-05-18 | 28 | 269 | 146 | 35% | 10.41% | |
| 2026-05-25 | 5 | 217 | 0 | 0% | 2.30% | post-#374; clicks/day drops |

**Key forensic facts (these drive the whole ranking):**
- **Clean (human) PV is NOT collapsing.** It swings 168–641/week on content/crawl timing but averages ~46/day with no sustained downtrend. The prior report's "~50% traffic collapse" was **the bot leaving the RAW denominator**, not lost humans. This matters: the post-wave clean-CTR "lift" is largely a *denominator* artifact, but the *numerator* (clicks) genuinely moved.
- **Clicks stepped up across April–May**, but the step is **gradual and starts before the wave**: the week of 04-06 already hit 20 clicks; 04-13–04-20 held 14–15 — i.e. the rise was underway ~2 weeks before the 04-26 deploy.
- **A ~17–24-click week is NOT unique to the new design**: weeks of 02-02 (17 clicks) and 01-26 (14) happened with the **OLD green "Buy on Amazon" buttons**, dispersed across many users (no bulk-clicker). So a high-click week post-wave is **not, by itself, evidence the wave worked.**

### Era summary (clicks/day vs clean-PV/day — the impact-ranking backbone)

| Era | days | clicks (adj) | **clicks/day** | clean PV/day | bot% | CTR(clean) |
|---|---|---|---|---|---|---|
| A. Dec-Feb (bot-free baseline) | 60 | 89 | **1.48** | 34.7 | 0% | 4.27% |
| B. Mar–Apr25 (bot ramp, pre-wave) | 56 | 85 | **1.52** | 66.2 | 31% | 2.29% |
| C. Wave deploy days (04-26→29) | 4 | 10 | 2.50 | 70.0 | 2% | 3.57% |
| D. Post-wave, low-bot, pre-bulk (04-30→05-08) | 9 | 26 | **2.89** | 45.1 | 8% | 6.40% |
| E. Post-bulk, pre-#374 (05-09→05-22) | 14 | 49 | **3.50** | 43.7 | 24% | 8.01% |
| F. Post-#374 (05-23→05-30) | 8 | 9 | **1.12** | 36.5 | 0% | 3.08% |

Clicks/day roughly doubled from the pre-wave baseline (A/B: ~1.5) to the post-wave eras (D/E: 2.9–3.5) on flat human traffic — then **fell back to 1.12 after #374** (era F). Whether the *wave* caused the bump, and why it faded, is what §3 cannot resolve.

---

## 2. THE BOT IS THE CENTRAL VALIDITY THREAT — bursty, not steady, and peaks AT the wave

The bot does **not** arrive as a steady ~9.5% (the mandate's premise) or even a steady 26%. It arrives in **massive single-day crawler bursts**, concentrated **mid-March → early-May** — straddling the wave:

| burst day | bot PV | raw PV | bot share |
|---|---|---|---|
| 2026-04-11 | 419 | 485 | 86% |
| 2026-04-13 | 330 | 418 | 79% |
| 2026-04-17 | 212 | 273 | 78% |
| 2026-04-20 | 137 | 250 | 55% |
| 2026-04-12 | 95 | 153 | 62% |
| 2026-04-18 | 61 | 119 | 51% |

**84% of all 160-day bot pageviews fall on just 14 burst days.** Monthly bot share: **Dec/Jan/Feb ≈ 0% → Mar 11% → Apr 40% → May 15%.** The bot **never clicks** (0 of 286 affiliate clicks carry the signature). Consequences:
- The **clean denominator** is depressed in the pre-wave window (bot stripped from a bot-heavy April) and recovers post-wave → mechanically **inflates the post/pre clean-CTR ratio.** The immediate-pre window 04-12→25 is **48% bot** — so there is **no clean adjacent PRE window** to anchor a fair CTR test.
- The **raw denominator** is *inflated* pre-wave by the bot → inflates the post/pre raw-CTR ratio even more.
- **Only clicks/day (numerator) and genuinely bot-free windows on both sides are trustworthy.**

Bot signature (verified): `Chrome/145.0.0.0` UA + 800×600 screen + 1920 viewport. **Recommendation: wire this strip into all CTR dashboards** — it is bursty and will keep poisoning rate metrics.

---

## 3. THE WAVE (★ 04-26→29: green→orange #105-109, "Buy"→"Check Price" copy, #117 mobile columns, #209 Best-For row, table Action column)

### 3.1 CTR tests (clicks ÷ clean PV), ranked by internal validity

All two-proportion z-tests; 05-12 bulk-clicker excluded; both 14-day wave windows are **weekday-balanced (2 of each weekday)**.

| # | Specification | PRE | POST | rel | z | p | verdict |
|---|---|---|---|---|---|---|---|
| **A** | **Most valid: bot-free PRE vs low-bot POST, clean denom** (Dec29–Feb28 [0% bot] vs 04-30→05-08 [6% bot]) | 4.27% (89/2083) | 6.40% (26/406) | **+50%** | 1.87 | **0.061** | **NS — the cleanest CTR test is not significant** (but 4-month gap) |
| B | Adjacent 14d, clean denom (04-12→25 vs 04-30→05-13) | 2.47% (28/1135) | 6.65% (41/617) | +169% | 4.29 | <0.0001 | SIG but **PRE is 48% bot → denominator artifact** |
| C | Adjacent 14d, RAW denom (04-12→25 vs 04-30→05-08) | 1.29% (28/2167) | 5.87% (26/443) | +354% | 6.17 | <0.0001 | SIG but **bot-collapse artifact** |
| D | Long baseline clean (12-29→04-25 vs 04-30→05-22) | 3.01% (174/5790) | 7.37% (75/1018) | +145% | 6.84 | <0.0001 | SIG but **bot-peak-in-PRE artifact** |
| E | Long baseline RAW, **bulk INCLUDED** (most inflated) | 1.57% (—) | 9.14% (93/1018) | +204% | 9.29 | <0.0001 | **do not cite — doubly confounded** |

Specs B–E look dramatic but are **manufactured by the bot**: the PRE window's denominator is artificially small (clean, B/D) or artificially large (raw, C/E). The only spec with a genuinely bot-clean PRE (A) is **not significant**.

### 3.2 Clicks/day — the bot-immune Poisson rate-ratio tests (the decisive evidence)

| Q | Comparison | PRE rate | POST rate | RR | 95% CI | p | verdict |
|---|---|---|---|---|---|---|---|
| **Q1** | **At the wave** (04-12→25 vs 04-30→05-13) | 2.00/d | 2.93/d | **1.46** | **0.91–2.37** | **0.12** | **NS — straddles 1.0** |
| Q2 | Wave vs LONG baseline (12-29→04-25 vs 04-30→05-22) | 1.50/d | 3.26/d | 2.17 | 1.66–2.85 | <0.0001 | SIG — but pools the pre-wave trend |
| Q3 | **Pre-existing trend?** (12-29→04-11 vs 04-13→04-25) | 1.43/d | 1.92/d | 1.34 | 0.88–2.05 | 0.17 | clicks were **already rising before the wave** (NS but directional) |
| **Q4** | **Wave vs the trend already underway** (04-13→25 vs 04-30→05-13) | 1.92/d | 2.93/d | **1.52** | **0.93–2.50** | **0.097** | **NS — wave adds nothing isolable beyond the trend** |
| Q5 | **Sustained?** (04-30→05-22 vs 05-23→29 post-#374) | 3.26/d | 1.29/d | **0.39** | 0.20–0.79 | **0.0083** | **clicks/day FELL after #374 — the "lift" did not persist** |

**Interpretation:** The two tests that actually isolate the wave (Q1 adjacent, Q4 vs pre-existing trend) are **both non-significant**. The only significant rise (Q2) is an artifact of comparing against the whole low baseline and pooling in a trend that **predates the deploy by ~2 weeks** (Q3). And the bump **faded by late May** (Q5) — inconsistent with a permanent UI-driven CTR gain.

> **VERDICT (CLAUDE.md +21%/+10–20%):** **UNDERPOWERED / UNRESOLVABLE.** Bot-immune isolation tests are null (Q1 p=0.12, Q4 p=0.097); the cleanest CTR test is null (A p=0.061); the "significant" specs are bot/baseline artifacts; the effect faded post-#374. The claimed effect sizes are far below the detection floor (§5). **Do not treat +21%/+10–20% as validated.** Confidence: **HIGH that the ≥+150% jumps are artifacts; LOW that any true wave effect is isolable.**

---

## 4. BY SURFACE — where the clicks (and the movement) are

### 4.1 Highest-value conversion surfaces (160-day click totals)

**By page (`$pathname`):** the review hub utterly dominates.
| page | clicks | share |
|---|---|---|
| **`/reviews` (review hub)** | **240** | **84%** |
| `/compare` | 22 | 8% |
| `/never-hungover/dhm-dosage-guide-2025` | 14 | 5% |
| (long tail) | ~10 | ~3% |

**By placement:**
| placement | clicks | share | first seen |
|---|---|---|---|
| **content / inline** | **138** | **48%** | 2025-12-31 (pre-existing) |
| **comparison_table** (+ `compare_table` alt) | **117** | **41%** | **2026-04-07 / 04-08 (NEW surface)** |
| product_card | 16 | 6% | 2026-04-10 |
| hero | 7 | 2% | 2026-04-13 |
| dosage_guide_top | 3 | 1% | 2026-05-24 |

**The single highest-value conversion surface is `/reviews` (84% of all clicks).** By placement, **inline content (48%) and the comparison table (41%)** are co-dominant — and both live on `/reviews`. Any optimization effort should concentrate there; it is also the only surface with enough volume to ever produce a detectable signal.

### 4.2 Did the table changes (#117, Action column, #209) move clicks? — it's a **new-surface launch**, not a CTR lift

The comparison table **did not exist before 2026-04-07.** Its clicks/day went **0.54 (pre-wave 56d) → 3.30 (post-wave 23d)** — but that is the surface *coming into existence and ramping*, not an existing surface converting better. Meanwhile **inline `content` clicks went 0.88/day pre → ~0 post** (per-placement; the post-wave clicks re-attributed to the new `comparison_table`/`hero` tags). So the table change largely **relabeled/redistributed** where clicks are counted rather than demonstrably adding incremental clicks. `/reviews` clean pageviews actually *fell* slightly across the wave (87 → 57), so its higher post-wave click rate is on a smaller, noisier base.

> **VERDICT (surfaces):** `/reviews` + the comparison table is the **highest-value surface** and the comparison table is the **biggest absolute mover** — but that movement is a **new-surface launch plus re-attribution**, confounded by the same bot/trend issues as §3. We **cannot prove the table changes drove incremental clicks.** Confidence: **MEDIUM** that `/reviews`/table is the top surface; **LOW** that any specific table change caused a net lift.

---

## 5. POWER / MDE — what is even knowable (the decisive section for planning)

**Inputs (verified):** baseline clean CTR **P0 = 3.88%** (286 clicks / 7,380 clean PV, 160d); **46 bot-stripped PV/day**; two-proportion z, α=0.05 two-sided, 80% power, equal arms. *(Raw denominator lowers P0 to ~3.1% and raises every MDE — these clean figures are the optimistic bound.)*

| observation window / arm | clean PV/arm | expected clicks/arm | **min detectable lift (rel)** |
|---|---|---|---|
| 1 week | ~322 | ~13 | **≈ +141%** |
| 2 weeks | ~644 | ~25 | **≈ +93%** |
| **3 weeks** (post-wave size) | ~966 | ~37 | **≈ +74%** |
| 4 weeks | ~1,288 | ~50 | **≈ +63%** |
| 8 weeks | ~2,576 | ~100 | ≈ +43% |
| 12 weeks | ~3,864 | ~150 | **≈ +34%** |

**Sample needed to detect a specific lift (per arm):**
| target lift | clean PV/arm | days/arm | ~weeks/arm |
|---|---|---|---|
| +10% | ~40,800 | ~887 | ~127 |
| +20% | ~10,700 | **~232** | ~33 |
| +30% | ~4,900 | ~107 | ~15 |
| +50% | ~1,900 | **~42** | ~6 |
| +60% | ~1,400 | ~30 | ~4 |
| +100% | ~570 | ~12 | ~2 |

> **VERDICT (power):** The 3-week window the wave actually had can resolve only **≥ +74%**. The CLAUDE.md targets (+10–21%) would take **~9 months to ~2.4 years per arm** to detect. **Most affiliate UI questions are unanswerable at current traffic — the limiting factor is volume, not analysis method.** Confidence: **HIGH.** *Most actionable finding: stop expecting to "measure" small CTR tweaks; either ship them on judgment without claiming measured lifts, or batch many changes and look only for very large (>70%) moves.*

---

## 6. DEVICE SPLIT (Simpson's-paradox check)

Per the prior report (re-validated), clean denom, bulk-clicker removed, pre (04-03→04-26) vs post (04-30→05-23): **Desktop ≈ +80% (p≈0.045), Mobile ≈ +204% (p<0.0001), Pooled +172%.** **No Simpson reversal** — pooled, Desktop, and Mobile all move the same direction (up). But every device rate inherits the **clean-denominator bot bias** (the bot is desktop-shaped, so Desktop's denominator deflated more pre→post), and only Mobile clears multiple-comparison correction — on a denominator we know is biased. The device-ITS data (`data_device_its.json`) shows **no significant level break at the wave for any device** after de-trending (Mobile level p=0.053, Desktop p=0.175). **Confidence: LOW-MEDIUM — no reliable device-specific conversion change can be claimed.**

---

## 7. RANKED IMPACT OF CHANGES ON AFFILIATE CONVERSION

Ranked by **strength of evidence for a real, attributable conversion impact** (not raw effect size, which is dominated by artifacts). "Attributable" = causally pinnable; "Correlated" = moved alongside but confounded.

| Rank | Change | Direction & best estimate | Attributable vs correlated | Confidence | Why |
|---|---|---|---|---|---|
| **1** | **Aggregate Apr→May click rise** (all causes pooled) | **Real positive: clicks/day ~1.5→3.3 (RR 2.17 vs baseline, p<0.0001)** | **Correlated** (multi-cause) | **LOW-MED** | Genuine on flat human traffic, BUT onset **precedes the wave** (Q3) and faded post-#374 (Q5). Not assignable to one deploy. |
| **2** | **★ Color/copy/table WAVE (#105-109, #117, #209, Action col, 04-26→29)** | **Not isolable: Q1 RR=1.46 p=0.12, Q4 RR=1.52 p=0.097 (both NS); cleanest CTR test +50% p=0.061 (NS)** | **Not attributable** | **LOW** | Every bot-immune isolation test is null; "significant" CTR specs are bot artifacts; trend started ~2wk pre-deploy. CLAUDE.md +21%/+10–20% **unvalidated**. |
| **3** | **Comparison-table surface (NEW, launched 04-07)** | Now 41% of clicks; clicks/day 0.54→3.30 | **Correlated** (new-surface launch + re-attribution) | **MED** (top surface) / **LOW** (incremental) | Biggest absolute mover, but it's a surface *appearing*, with inline-content clicks re-tagged into it — not a proven net lift. |
| **4** | **Amazon price refresh (04-30, #372)** | No detectable click/CTR discontinuity at 04-30 | Not attributable | LOW | No step in the daily series at 04-30 distinct from the ongoing trend; underpowered. |
| **5** | **#374 (05-23, tracking only)** | **Zero conversion impact; clicks/day FELL after (RR 0.39, p=0.008 — but that's the trend fading, not #374)** | N/A (instrumentation) | **HIGH** | `affiliate_link_click` predates it; added `experiment_exposure`+`component_id` only; roadmap `affiliate_click`=0 rows. No volume break attributable to #374 itself. |
| **—** | **05-12 bulk-clicker (data-quality event)** | +18 spurious clicks (one session) | Artifact (excluded) | HIGH | Inflated raw post-wave clicks ~19%; removed from all tests above. |
| **—** | **The bot (Mar–May crawler bursts)** | 0 clicks; biases every CTR denominator | Artifact (stripped) | HIGH | The dominant validity threat; 84% of bot on 14 days; peaks AT the wave. |

**Negative-impact changes:** **none credibly detected.** The post-#374 clicks/day drop (Q5) is the May bump fading / regression to baseline, not a deploy-caused regression. No change is associated with a credible *decline* attributable to that change.

---

## 8. WHAT'S KNOWABLE vs NOT — the planning takeaway

**Knowable / HIGH confidence (use these):**
- `affiliate_link_click` exists since 2025-12-31; 286 all-time; ~46 clean PV/day; P0 ≈ 3.9% CTR.
- Bot is bursty (84% on 14 days), Mar–May, ~0%→40%→15% monthly, **never clicks** — strip it from all denominators.
- #374 = instrumentation only; roadmap `affiliate_click` not live (0 rows). No conversion break attributable to it.
- **`/reviews` is the dominant conversion surface (84% of clicks)**; inline content (48%) + comparison table (41%) co-dominate by placement.
- **3-week MDE ≈ +74%; +20% needs ~232 days/arm.** Small CTR tweaks are not measurable.
- A real, bot-immune clicks/day rise (~2x) occurred into May on flat human traffic — but it is not pinnable to one deploy and faded by late May.

**NOT knowable / LOW confidence (do not over-claim):**
- Whether the color/copy/table wave *caused* the click rise (isolation tests null; onset precedes deploy; effect faded).
- The CLAUDE.md +21%/+10–20% magnitudes (far below detection floor).
- Any per-device or per-page CTR ranking (sparse, confounded, fails multiple-comparison correction).
- Whether table-specific changes drove *incremental* vs. relabeled/redistributed clicks.

**Recommendations for the team:**
1. **Stop reporting measured CTR lifts for UI tweaks.** At 46 PV/day they are unmeasurable; cite them as design judgment, not validated wins.
2. **Concentrate optimization on `/reviews` + its comparison table** — the only surface with enough volume to ever produce a detectable signal, and ~84% of clicks already.
3. **If you must test, run ONE big swing at a time** (target >70% effect), keep it live ≥4–8 weeks, and judge on **clicks/day + a genuinely bot-free window on both sides** — never naive clean-CTR across the April bot peak.
4. **Wire the bot strip into the standard analytics** (it's bursty and will keep poisoning CTR dashboards).
5. The live `experiment_exposure` A/B test (since 05-23) is **also underpowered** — pre-register its MDE before drawing conclusions, or it will reproduce exactly this "looks significant, is an artifact" trap.

---

## Appendix: method & validity

| Test | Method | Result | Confidence | Top validity threat |
|---|---|---|---|---|
| Daily/weekly series | clicks/day + NULL-safe clean PV/day, 160d; clean+bot=raw verified 150/150 | clean PV/day ~46 (no sustained decline); clicks/day ~1.5→3.3 | HIGH | low absolute volume |
| Bot footprint | NULL-safe `IS_BOT`; invariant | bursty, Mar–May, 0→40→15% monthly, 84% on 14 days, 0 clicks | HIGH | — |
| Wave CTR (5 specs) | 2-prop z, weekday-balanced, bot/bulk controls | only bot-clean spec (A) tested: +50% p=0.061 (NS); rest are artifacts | LOW (causation) | bot peaks in PRE window (48%) + pre-deploy trend + co-deploys |
| Wave clicks/day (5 Qs) | Poisson rate-ratio (bot-immune) | Q1 RR1.46 p=.12, Q4 RR1.52 p=.097 (both NS); Q5 faded (RR0.39 p=.008) | LOW (causation) | pre-existing trend; small counts |
| Surfaces | clicks by page/placement + first-seen + per-surface clicks/day | `/reviews` 84%; content 48% / comp-table 41%; table is NEW (04-07) | MED (ranking) / LOW (incremental) | new-surface launch + re-attribution + confounds above |
| Device | 2-prop z + Simpson + ITS | no reversal; only Mobile survives MC on biased denom; ITS level breaks NS | LOW-MED | clean-denom bias; multiple comparisons |
| Power / MDE | two-proportion, normal approx, 80% power | 3wk ≈ +74%; +20% needs ~232 days/arm | HIGH | assumes stationary P0 |
| #374 instrumentation | event onset + new-event scan | `experiment_exposure`+`component_id` onset 05-23; `affiliate_click`=0 | HIGH | — |

**Multiple comparisons:** ~12 hypothesis tests here. Bonferroni α=0.05/12≈0.004. Survivors at that threshold are exclusively the **bot/baseline-confounded** specs (B–E, Q2); **no internally-valid isolation test (A, Q1, Q4) survives** — fully consistent with "underpowered / not attributable."

**Reproducibility:** `conv_scratch/ph.py` (PROJECT=275753, NULL-safe `IS_BOT`, retry wrapper), `MAIN.py` (series + eras + 7 CTR specs + power, with the clean+bot=raw assertion), `clean_tests.py` (bot-clean CTR + clicks/day rate ratios), `poisson_its.py` (bot-immune rate-ratio ITS), `surfaces_final.py` (placement/page with first-seen). Raw outputs in `ALL.json`, `clean_tests.json`, `poisson_its.json`, `surfaces_final.json`. Builds on `03-conversion-affiliate.md`, `data_affiliate_window.json`, `data_device_its.json`.
