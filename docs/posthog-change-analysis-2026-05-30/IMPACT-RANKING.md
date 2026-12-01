# What Changes Had The Most Impact — Ranked (2026-05-30)

**DHM Guide Website | PostHog Project 275753 | Synthesis of 4 specialist analyses + an independent change-point check on `master_daily_series.csv`**

---

## The one-paragraph answer

Across the whole spring-2026 deploy wave, exactly **one change has a clean, well-attributed impact: PR #338, the 04-26 asset cleanup (−109 MB of unused images), which cut desktop first-paint by ~37% (1282 → 804 ms)** — and we can prove it was #338 only because nothing else perf-affecting shipped for the next 3 days. The most important **negative** is a **mobile layout-stability (CLS) regression on 04-29** — ironically caused by the z-index/FOUC layering work that was meant to *fix* layout — but it's tangled in a 24-commit blob, so we can't name the exact PR. Everything else an owner might point to is either **real-but-not-caused-by-us** (a genuine traffic decline that tracks seasonality/demand decay, not any deploy; an affiliate-clicks bump that rose *before* the wave and faded *after*), or an **instrumentation artifact** (the time-on-page and internal-link "increases" are plumbing, not behavior), or simply **too small for this site to ever measure** (every realistic conversion/CTR tweak). The blunt truth, and the most important thing in this document: at ~46–58 human pageviews/day, **the site's traffic is too low to detect most changes at all** — the limit is sample size, not the analysis. The single highest-value next step is **pull a fresh 2026 Google Search Console export**, because for a content/affiliate site that's where impact actually lives, and right now it is completely unmeasured.

---

## Ranked impact table

Ranked by **magnitude × confidence** — real, attributable, well-measured changes float to the top; "real but uncaused" and "too small to know" sink. Positives **(＋)** and negatives **(−)** both included.

| # | Change | Date / PR | Metric moved | Effect size | Dir. | Confidence | Attributable vs Correlated |
|---|--------|-----------|--------------|-------------|------|------------|----------------------------|
| 1 | **Asset cleanup (−109 MB unused images)** | 04-26 / **#338** | Desktop FCP (LCP) | **FCP −37%** (1282→804 ms, p≈0); LCP −15% (1717→1460 ms); p95 tail collapses | **＋** | **HIGH dir / MED mag** | **Attributable** — the 3-day gap before 04-29 isolates it |
| 2 | **Mobile CLS-tail regression** | 04-29 / #339–343 or #117 (suspect) | Mobile share of CLS > 0.1 | **4.8% → 24.4% (~5×)**, p < 1e-5; CLS>0.25 1.2%→9.8% | **−** | **HIGH dir / MED mag** | **Correlated** — 24-commit blob; can't name the PR |
| 3 | **New-content wave** (~7 posts: hangxiety 6.5k pillar, Ozempic/GLP-1, 4 spirit guides) | 04-26 | New-URL pageviews | **+98 PV / 28d** (established pages lost ~9× that) | **＋** | **HIGH now** / SEO verdict **PENDING** (judge Jul–Aug 2026) | **Attributable** (new URLs), but small vs the established-page loss |
| 4 | **Mass-edits #243 / #246** (147 + 197 post files) | Feb-01 / 04-29 | GSC DCNI count | **~40 → ~95** (damage = coverage potential, not lost clicks) | **−** | **LOW–MED (suspected)** | **Suspected, not proven**; ~11 of 95 are benign new-content lag; PostHog (Google share ↑) argues against it being primary |
| 5 | **Affiliate UI batch** (green→orange, "Buy"→"Check Price", touch targets) | 04-26 / #105–109, #117, #209 | Affiliate CTR | claimed "+21% color / +10–20% copy" | ? | **CANNOT KNOW** (underpowered) | Neither confirmed nor refuted — every isolation test is null; never knowable at this traffic |
| 6 | **#374 affiliate-click instrumentation** | 05-23 | (none — by design) | **0** | n/a | **HIGH** (correctly zero) | Attributable: a measurement enabler, not a lever |

> **The asymmetry that runs through the whole table:** #338 helped **desktop**; the 04-29 work hurt **mobile**. Desktop paint improved while mobile paint stayed flat; mobile layout stability regressed while desktop CLS stayed flat. The two platforms moved in opposite directions — itself a finding worth holding onto.

---

## The 3 things we're actually confident about

1. **#338 made the desktop site visibly faster (FCP −37%, p≈0), and we can prove it was #338.** This is the cleanest causal story in the entire dataset. The win appears on the 04-26 asset date, is fully present in the assets-only 3-day window *before* any layout/content change shipped, and the 04-29 feature wave did **not** lower paint further (if anything LCP crept back up). It holds across four independent cuts (effect size r ≈ −0.48) plus a well-powered long-window confirmation. Caveat: **desktop only** (mobile paint flat — the deleted assets weren't on the mobile critical path), and magnitude is MED because `$web_vitals` is sampled. **This is *the* answer to "what change had the most impact."**
2. **A mobile CLS regression appeared exactly at 04-29.** Mobile's share of poor-CLS sessions went 4.8% → 24.4% (p < 1e-5), reproducing across windows, while desktop CLS stayed dead flat. We're confident it's real and tied to the 04-29 deploy; we **cannot** name the exact PR (z-index/FOUC #339–343 vs #117 mobile column-hiding — same blob). It rests on a modest sample (168→82), so flag-for-repro, not proven. **This is the one to hand engineering.**
3. **No conversion change is detectable, and the apparent engagement gains aren't real.** At ~46 PV/day the conversion question is unanswerable *in principle* (see the power section). Separately, the time-on-page and internal-link "surges" are mechanical artifacts of a carousel and a nav expansion — real engagement is ≈ flat.

---

## Biggest movements we CANNOT attribute (and why)

These are the *largest* swings in the data — which is exactly why they're tempting to blame on a deploy. None of them can be.

- **The traffic decline (REAL — I reproduced it in the bot-stripped series — but cause = NOT a deploy).** My independent read of `master_daily_series.csv` confirms the decline is genuine even after bot-stripping: 28-day-over-28-day (Mar 29–Apr 25 vs May 3–30) = **70.5 → 42.8 PV/day, −39%**. So this is not a bot artifact in the headline number — April really did run ~69–78 PV/day in the clean series and May settled to ~42. **What it is NOT, however, is a deploy effect**, for three reasons. First, **the loss is concentrated in established pages (−44%) while new content is a small positive** — the opposite signature of a site-wide technical break. Second, **Google's *share* of traffic rose 31% → 43% while *direct* fell hardest** — a ranking penalty would crush organic share, not grow it. Third, **the apparent "step" at the deploy is mostly the April bot peak receding, not a fall the deploy caused.** My weekly means show the giveaway: PV climbs to a bot-inflated **73–83/day in weeks 15–17 (mid–late April)** then settles to **38–57 from week 18 on**. A naive 14-day step-test therefore *looks* highly significant (04-26: t=−4.2; 04-29: t=−4.0; 05-01: t=−5.0) — but that significance is **manufactured by putting the bot-inflated April fortnight in the "before" window.** Changepoint detection lands on 04-29 for the same reason: it's "the date the elevated, partly-bot April level gave way," not "the wave caused a fall." Strip the April bot bump and the underlying human trend is a gentle slope, most consistent with **seasonality + demand/novelty decay**, not anything we shipped.

  **On magnitude — report a range, and never anchor the "before" on raw April.** Even within the bot-stripped CSV the figure is baseline-sensitive: **−45%** (Apr-H2 vs May-H2, the most bot-contaminated baseline), **−39%** (the 28d/28d headline), **−31%** (Mar 1–28 vs May 2–29, a cleaner pre-anchor). And against the **zero-commit Feb 11–Apr 6 baseline (~50 PV/day)**, late May (~42) is only **~−16%** — i.e. closer to flat-to-modest. The honest summary: a **real decline of roughly −15% to −39%**, widening as you move the baseline toward the bot-inflated April peak. The prior "−39%" is defensible but sits at the pessimistic end and should always carry the bot-baseline caveat.

- **The affiliate-clicks rise (~1.9 → ~2.7/day, then back to ~1.3) (REAL, cause = NOT a deploy).** Confirmed by hand in the CSV: a ~1.3/day baseline (Jan–early Mar) had **already risen to ~1.9/day in the pre-wave window (Apr 13–25, *before* the 04-26 deploy)** → ~2.7/day post-wave (Apr 26–May 9) → back to ~1.3/day after #374 (May 23–29). Because it **starts rising before the deploy and fades after**, it can't be a deploy effect — it's traffic/seasonality noise riding on a tiny absolute base. (The 22-click spike on 05-12 is a single bulk-clicker the conversion analyst correctly excluded; I verified it's the lone 22-click outlier day, ~2.4× the next-highest day.) The bot-immune isolation tests (clicks/day, no denominator) are non-significant (RR ≈ 1.46–1.52, p ≈ 0.10–0.12); the only "significant" version pools in the pre-wave trend.

- **DCNI growth ~40 → ~95 (REAL count, cause = SUSPECTED only).** The mass-edit → recrawl → DCNI story is plausible and is why the moratorium exists, but the moratorium's own research **self-rates Medium confidence and admits no causal proof.** ~11 of the 95 DCNI URLs are benign new-content indexing lag; the affected URLs were low-traffic (so real click loss is small — the damage is *coverage potential*, not lost sessions); and PostHog's rising Google share argues against it being the primary driver. The counts are hand-recorded single snapshots (±5–10), with no time-series. Keep the moratorium as cheap insurance; don't treat the causal link as established.

---

## What looked impactful but is an artifact

Each of these would mislead an owner skimming a dashboard. None reflects a real behavior change.

- **Time-on-page "increase" (+185–1300%) → carousel artifact.** Decisive fingerprint: sessions firing *any* time-milestone jumped ~6× while sessions firing *any* scroll-milestone actually *fell* (−19%), and `testimonial_slide_view` went 0 → 656 at exactly 04-29. The #208 carousel auto-rotates and keeps PostHog's page timer alive (counting idle dwell). Real reading didn't rise. *(Compounded by #269 removing the 10% sampling gate on that event the same week.)* **Exclude every time-on-page claim across the 04-29 boundary.**
- **Internal-link-clicks "increase" (+167%) → nav-taxonomy artifact.** #246 expanded the nav taxonomy and event names were renamed/added at 04-29 (`nav-topics-trigger` 0→6, `mobile-menu`→`mobile_menu`, etc.). More links + new event types mechanically produce more "link clicks." Tellingly, the #246 "Continue Your Research" footer itself generated **0** measurable clicks.
- **The naive "+CTR" / conversion jump → underpowered noise.** Any before/after CTR read at this traffic is dominated by sampling variance, and the dramatic-looking specs (+150% to +350%) are manufactured by the bot leaving the denominator — the one bot-clean CTR test is +50%, p = 0.061 (not significant).
- **#374 "shipped, so it must have done something" → no, by design.** Instrumentation only (`affiliate_link_click` predates it since 2025-12-31; the roadmap `affiliate_click` event has 0 rows). Correctly zero impact.
- **The April traffic "spike" → bots, not humans.** A single-source SERP-preview crawler surge (daily bot pageviews of 419 / 330 / 212 on 04-11 / 04-13 / 04-17) that makes the pre-window baseline look artificially high and the subsequent decline look artificially steep. An earlier (04-25) internal doc mis-read this same surge as a *Google ranking event*; the May-30 bot analysis supersedes it. **Strip before any pre/post comparison.**

---

## The real bottleneck: statistical power

**This is the most important meta-fact in the whole analysis. The binding constraint is the site's size, not the method.** At ~46–58 human pageviews/day and a ~3.9% affiliate click rate, the site produces only ~1.5–3.3 affiliate clicks/day. To detect a change you need enough events; at this volume you don't have them.

**Minimum detectable effect (MDE) — how long an A/B (or before/after) test must run, per arm:**

| Relative CTR lift you want to detect | Time per arm needed | Feasible? |
|--------------------------------------|---------------------|-----------|
| +50% | ~42 days (~6 weeks) | Marginal |
| +30% | ~107 days (~15 weeks) | No |
| +20% | ~232 days (~8 months) | No |
| +10% | ~900 days (~2.5 years) | No |

And what a *fixed* window can resolve: 1 week → only ≥ +141%; 2 weeks → ≥ +93%; **3 weeks (the window the wave actually had) → ≥ +74%**; 8 weeks → ≥ +43%; 12 weeks → ≥ +34%.

**What this means in plain terms:**
- **Virtually every realistic UI / copy / button tweak is undetectable.** The CLAUDE.md "+21% color / +10–20% copy" claims aren't *wrong* — they're **unknowable**. They'd need ~8 months to ~2.5 years per arm of clean traffic to ever show up. Treat them as **hypotheses, not results**, and stop re-litigating them.
- **Most "is this change working?" questions cannot be answered with current traffic** by any analysis, however careful.
- **Why #338 *was* knowable:** performance metrics (FCP/LCP/CLS) are sampled **per pageview**, and the effects were large (−37%, ~5× CLS tail). Per-pageview, large-effect metrics clear the power bar; **per-conversion, small-effect metrics never will** at 46 PV/day.
- **The leverage is traffic, not testing.** You cannot optimize your way to detectability — you have to grow your way there. Optimization power follows traffic.

A secondary constraint compounds this: **two confounded deploy blobs** — 62 commits on 04-26 and 24 on 04-29 — mean that even *when* an effect is detectable, individual PRs inside a blob usually can't be separated. **#338 is the lone exception, attributable only because of the accidental 3-day gap.** The lesson for future deploys: **space out the changes you want to measure** (assets one day, features another). The gap is what bought us our one clean result.

---

## Highest-value next steps (ranked)

1. **Pull a fresh 2026 Google Search Console export (Performance + Coverage/Indexing).** *Highest value by far.* The repo holds only **Nov-2025-vintage GSC data — there is no 2026 search data anywhere**, and every dated GSC CSV ends 2025-11-06. For a content/affiliate site, search visibility *is* the impact surface, and it is currently 100% unmeasured. This one export would let you: (a) confirm-or-kill the seasonality story (is the traffic loss matched by falling impressions/positions, or just falling CTR?); (b) put real numbers on the DCNI/mass-edit question (is coverage actually shrinking, and is there a DCNI step ~2 weeks after the Feb-01 #243 edit — the cleanest natural experiment, since it sits alone before the 2-month quiet gap?); (c) start the clock on the new-content wave's SEO payoff. *Grab:* Performance (clicks, impressions, avg position, CTR) by query and by page, **last 16 months** for trend; Coverage/Page-Indexing with the DCNI URL list (then re-classify against the existing `buckets.json` to separate benign lag from real harm).
2. **Hand engineering the mobile CLS regression (#339–343 / #117).** It's a Core Web Vital, on the **majority-traffic platform**, and it's a *correlated regression we can actually see in the data*. Reproduce on a real mobile device, bisect the 04-29 blob (z-index/FOUC vs mobile column-hiding reflow), fix, and confirm the CLS>0.1 share drops back toward ~5%. The most actionable negative.
3. **Decide the traffic-vs-optimization fork — and commit to traffic.** The power math says conversion optimization is a dead end at this scale. Redirect effort to **traffic growth** (SEO / content / distribution). Re-open conversion testing only after sustained traffic is high enough to make a +50% test finish in a season (~150+ clicks/day territory). This also matches the prior synthesis's "pivot CRO → SEO" call.
4. **If you do touch conversion, only touch `/reviews`.** It's **84% of all affiliate clicks**; inline (48%) and comparison-table (41%) placements co-dominate there. Anything you change elsewhere is invisible. Ship it as a permanent improvement, **not** as an A/B test you expect to read out — and wire the bot strip (`Chrome/145.0.0.0` + 800×600 screen + 1920 viewport) into every CTR dashboard, because it's bursty and will keep poisoning rate metrics.
5. **Confirm the #338 win holds over a longer window**, and **fix the engagement instrumentation** so future readings aren't fooled by carousels/nav (e.g., a heartbeat that pauses on carousel auto-rotation; track internal-link CTR *per rendered link*, not raw counts). Cheap, and prevents the next round of false positives.
6. **Keep deploys measurable going forward:** ship measurable changes **one lever at a time, with a gap between them** (the 04-26 → 04-29 gap is the only reason we have a clean result this round), and **maintain a deploy log keyed to dates** so PostHog change-point alignment stays possible.

---

### Methods note (independent verification)

The synthesis lead independently re-derived the backbone from `master_daily_series.csv` (149 daily rows, 2026-01-01 → 05-29; the file is bot-stripped — columns `date, dow, pageviews, sessions, affiliate_clicks, scroll_75_count, exceptions`; mean ~49 PV/day, ~1.9 affiliate clicks/day, 280 total clicks). Hand-checks **corrected two of my own initial assumptions** and confirmed the rest: (a) the affiliate-clicks rise **precedes the wave and fades after #374** (1.31 base → 1.92 pre-04-26 → 2.71 post → 1.29 post-#374; 05-12 = a lone 22-click bulk outlier) ✓; (b) the **−39% decline IS reproduced in the bot-stripped series** (28d/28d 70.5 → 42.8) — it is *not* merely a raw-data artifact, so I dropped my draft's mistaken "flat ~40s throughout" claim; (c) however, the sharp **"step" at the deploy is bot-driven** — weekly means peak at 73–83/day in the bot-inflated weeks 15–17 then settle to 38–57, which is why naive step-tests look significant (t ≈ −4 to −5) yet the *human* trend is a gentle slope; I therefore present the decline as a **baseline-sensitive range (~−15% vs the clean Feb–Apr baseline, up to −45% vs the bot-peak baseline)**, not a single number. The **#338 perf win and the mobile CLS regression live in PostHog `$web_vitals`** (not in this CSV) and are taken from the engagement/UX/perf specialist, whose gap-isolation logic checks out against the deploy timeline. Where the four reports differed (e.g., the conversion analyst's "real rise" vs "not attributable"; the timeline analyst's bot-baseline warning vs the traffic analyst's headline −39%), I adopted the more conservative framing and flagged the baseline-choice sensitivity explicitly. Known-wrong inputs (prior report 04's inverted +29% traffic figure) were excluded per the brief.

*Sources: impact-traffic-seo.md, impact-conversion.md, impact-engagement-ux-perf.md, impact-timeline-evidence.md, master_daily_series.csv (PostHog project 275753).*
