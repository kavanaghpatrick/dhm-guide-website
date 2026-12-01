# PostHog Change Analysis — Synthesis (2026-05-30)

**Synthesis lead consolidation** for DHM Guide (PostHog project 275753).
**Question:** What changed in PostHog since (a) the content/SEO WAVE 2026-04-26→04-29, and (b) the affiliate-click foundation #374 on 2026-05-23 — and is each change statistically real or just noise?

---

## ⚠️ READ THIS FIRST — the team did NOT deliver what the brief assumed

The brief expected five finished reports plus `master_daily_series.csv`. **That is not what is on disk.** Actual contents of `docs/posthog-change-analysis-2026-05-30/`:

| Expected | Status |
|---|---|
| `01-traffic-acquisition.md` | **MISSING** |
| `02-engagement-content.md` | **MISSING** |
| `03-conversion-affiliate.md` | **STUB** — self-labelled "INCOMPLETE, write-up pending"; notes an earlier draft was fabricated off a silent 403 and deleted |
| `04-tech-health-integrity.md` | **PRESENT & detailed** — but its two gating numbers (bot share, traffic growth) are **contradicted by the committed data AND a live re-query** |
| `05-statistical-rigor-backbone.md` | **MISSING** |
| `master_daily_series.csv` | **MISSING** — data is in `data_daily_series.json` + `data_bot_profile.json` instead |

No `06-revenue-roi.md` exists either. So of the six domains I was asked to cross-check, **four produced nothing**, one is a stub, and one is a full report whose headline traffic numbers are wrong. There was almost nothing to cross-check, so I **re-derived the core numbers from the two committed JSON files and verified them with a live HogQL query** on project 275753 (run today). That live verification is the backbone of this synthesis.

**The single most important output here is a correction:** the tech report claims human traffic **grew +29%** after the wave. The committed daily data and my live re-query both show it **fell ~39%** (1,975 → 1,203 human pageviews). The sign is inverted. **No traffic conclusion from this analysis should be reported externally until that is reconciled.**

---

## TL;DR — what actually changed since our updates (ranked, with confidence)

All numbers re-derived by the synthesis lead from `data_daily_series.json` (`pv_strip` = bot-stripped) and **confirmed live** on 2026-05-30. Mann-Whitney U, normal approximation.

1. **Human (bot-stripped) traffic FELL ~39% across the wave boundary — strongly significant, and the OPPOSITE sign to the tech report.**
   28-day windows: pre (03-29→04-25) **70.5 human PV/day → post (05-02→05-29) 43.0/day = −39%** (z=4.52, **p<0.0001**). Sessions −41% (p<0.0001), unique users −43% (p<0.0001). 14-day windows: −43% (p=0.0001). **Live re-query confirms: 1,975 → 1,203 human pageviews (−39%).** **Verdict: a real, highly significant DECLINE.** **Confidence: High that traffic fell; cause unknown.** It spans the wave, but the wave's content/SEO work is only one candidate cause — seasonality (April→May), regression off an April peak, and noise on tiny ~50/day volumes are all live. **This is not growth.**

2. **`affiliate_link_click` is PRE-EXISTING (first-seen 2025-12-31) — #374 did NOT create a conversion event; it enriched the schema.**
   Live: first-seen **2025-12-31**, 286 all-time, 199 in 95d. #374 (05-23) added properties (`component_id`, `session_age_seconds`, `is_returning_user`). **Verdict: instrumentation enrichment, not new conversion behavior.** **Confidence: High.** Any "affiliate clicks appeared/exploded with #374" claim is false — the event fired ~2-7/day for five months before #374.

3. **The SERP-preview bot is ~27% of pageviews and 100% Desktop (≈34% of Desktop PV) — real, but the tech report's specific magnitudes are wrong.**
   Live 90d: **7,209 raw `$pageview`, 1,927 bot = 26.7% bot**; bot is 1,927/1,927 Desktop = **35% of Desktop PV** (live device split: Desktop 5,468 PV / 1,927 bot). Committed data agrees (25.6-26.9%). **Verdict: real artifact, must strip on passive metrics.** **Confidence: High on existence and the strip filter; the tech report's 19.1% / 54%-Desktop / 12,509-bot-PV / 65,977-total-PV figures do NOT match (off ~9x on totals).** Cause: external Google crawler, unrelated to either deploy.

4. **The bot is EPISODIC and April-heavy — it did NOT step up cleanly on 04-28.**
   Daily `bot_pv`: biggest spikes **04-11 (419) and 04-13 (330)** — two weeks BEFORE the wave — plus 04-17 (212), 04-20 (137); a smaller secondary bump 05-19→05-22 (25/41/52/22); then **dead stop on 05-23** (0/day for the rest). April averaged 49 bot PV/day vs March 7 and May 8. **Verdict: the tech report's "clean 13x step on 04-28 caused by #343" model is not supported by the data.** **Confidence: High (daily series).** Implication: the bot's worst contamination sits in *early-mid April*, inflating the pre-wave window and making raw before/after comparisons even more treacherous.

5. **Affiliate-boundary (05-23) traffic change is NOT significant — noise, underpowered.**
   7d/7d human pv: pre 44.4/day → post 38.3/day (−14%, z=0.93, **p=0.35**); sessions −13% (p=0.48). With n=7 at ~40/day this resolves nothing, and it overlaps the broader downtrend. **Verdict: noise / underpowered.** **Confidence: Low (correctly: cannot conclude).** #374 was tracking-only, so no behavioral effect expected. (Bot is 0 here, so raw≈human — the "05-23 crash" some raw views might show is just the bot stopping plus small-number noise.)

6. **Desktop Core Web Vitals (LCP, CLS tail) improved modestly — the one substantive positive, passed through from the tech report with caveats.**
   Tech report: Desktop LCP median −91.5ms (p=0.004), Desktop poor-CLS share 5.4%→3.6% (p=0.035); mobile flat; INP/FCP flat. I could NOT independently re-verify (raw vitals artifacts not committed), but the method (Mann-Whitney + rank-biserial effect size + bootstrap CI on bot-stripped data) is sound and the effect sizes are honestly small (r≈0.08-0.09). **Verdict: plausibly real, small, desktop-only.** **Confidence: Medium** — downgraded from the report's "High" because I couldn't re-derive it and the same report got traffic badly wrong.

---

## The 3-5 things we're confident about (High confidence)

1. **`affiliate_link_click` predates #374** (first-seen 2025-12-31; live-verified). #374 = schema enrichment. The "new affiliate conversions" framing is an instrumentation artifact.
2. **Human traffic did not grow — it fell ~39% across the wave** (live: 1,975→1,203; p<0.0001 on every window). We must not report growth.
3. **The bot is real, ~27% of PV, 100% Desktop, and must be stripped** on `$pageview`/`$web_vitals`/`$autocapture`/`$pageleave`/`$exception`. The strip filter (UA Chrome/145 AND screen 800×600 AND viewport 1920) is correct and reusable.
4. **Interaction events (`scroll_depth_milestone`, `element_clicked`, `time_on_page_milestone`, `$dead_click`, `rage_click_detected`, `affiliate_link_click`) are <1% bot** — clean signal, no stripping needed (the tech report's cohort split is internally consistent and matches the bot-events list, which shows the bot fires only passive page-load events).
5. **The analysis pipeline itself had a documented integrity failure** (a 403/wrong-project default that caused one analyst to fabricate numbers, plus a shell output-doubling quirk). This is a finding in its own right: **the process is not yet trustworthy end-to-end**, and the tech report's contradicted headline is the likely casualty.

---

## The things that LOOK like changes but are noise or instrumentation artifacts

**Instrumentation, not behavior (the #374 / 05-23 boundary):**
- **"Affiliate clicks appeared/exploded with #374"** — FALSE. The event is ~5 months old (since 2025-12-31). #374 only added properties. Live-verified.
- **Deploy-day junk events** `affiliate_click` (1), `affiliate_outbound_click` (1), `pageview_diagnostic` (9) fired on 05-23 — test/diagnostic noise from the #374 deploy, not new tracking (tech report; low volume, believable).
- **Enrichment properties** (`component_id`, `session_age_seconds`, `is_returning_user`) have no pre-05-23 baseline, so any per-property "trend" is just the property coming online.

**Instrumentation, not behavior (the 04-29 wave boundary):**
- **`testimonial_carousel_advance` "appeared" 04-29 (#208)** — the event came online; not users newly engaging. Exclude from any cross-04-29 total-event-volume comparison.

**Bot / regression-to-mean / underpowered:**
- **Any RAW before/after pageview comparison** is contaminated, and *most heavily in early-mid April* (bot 04-11=419, 04-13=330), not "stepping on 04-28." The raw wave delta is −59% — but that's the bot leaving, not behavior. Strip first.
- **The 05-23 affiliate-window deltas** (−14% pv p=0.35, −13% sess p=0.48) are not significant; n=7 at ~40/day. Cannot conclude anything about #374.
- **Tech report's "+29% human growth, p<1e-7"** — does not reproduce. Committed data and live re-query both show ~−39%. Treat the entire §1.3–1.4 traffic block (bot 19.1%/54%-Desktop, 12,509 bot PV, 65,977 total PV, +84% raw, +29% human) as **unverified and contradicted** until re-run.

---

## Statistical rigor scorecard

| Domain | Delivered? | Trust | Notes |
|---|---|---|---|
| Traffic / acquisition | **No report** | — | Missing. Re-derived here: human traffic −39% (p<0.0001), cause unknown. |
| Engagement / content | **No report** | — | Missing. Nobody analyzed it; no engagement series committed to re-derive from. Open. |
| Conversion / affiliate | **Stub only** | **Incomplete** | Honest stub. Its *facts* are right and live-verified (event pre-exists; 04-26 spike genuine = 12 clicks/9 people; 05-12 spike = one bulk-clicker to exclude; #374 = enrichment). But the planned z-tests, power math, Simpson check were **never run**. To-do list, no conclusions. |
| Tech / integrity | **Yes, detailed** | **Mixed — C** | Schema audit + bot *filter* are excellent and reusable; CWV method sound. **But the two "numbers that gate everyone else" are wrong:** bot share 19.1% (actual ~27%), and **+29% human growth (actual −39% — inverted sign)**; total PV 65,977 vs actual ~7,200. The report itself flags a shell-doubling quirk that plausibly corrupted these. Trust its qualitative ledger; distrust its traffic magnitudes and growth sign. |
| Rigor backbone | **No report** | — | Missing — ironic, since rigor is exactly what failed. The cross-cutting check that would have caught the inverted-sign traffic claim was never produced. |
| Revenue / ROI | **No report** | — | Missing; also not analyzable from PostHog (no order data). |

**Biggest threat to validity overall: the data layer is not yet trustworthy.** One analyst fabricated numbers off a silent 403; another's headline contradicts both the committed data and a live re-query (inverted sign); a shell output-doubling quirk corrupted terminal runs all session. Before *any* statistical subtlety, the team must agree on one verified daily series. The good news: `data_daily_series.json` + `data_bot_profile.json` **do** match live PostHog (7,209 PV, 26.7% bot, −39% wave), so a trustworthy base exists — the tech report's headline simply wasn't built on it.

**Secondary threats (once the base is fixed):** (a) tiny volumes (~40-70 human PV/day) make every window noisy/underpowered; (b) the wave decline can't be separated from seasonality or the April bot-spike distortion of the pre-window; (c) the 05-23 window is ~1 week and resolves nothing; (d) regression-to-mean off the early-April peak.

---

## Open questions / what we can't answer yet (and why)

1. **Why does the tech report say +29% when data + live query say −39%?** Resolve first. Likely a wrong-window/wrong-project query or the shell-doubling bug. Until reconciled, **traffic is officially "−39% per committed data + live query, disputed by one report."** (Provenance failure, not power.)
2. **Did the wave CAUSE the −39%, or is it seasonality / RTM / the April bot distortion?** Can't separate with a window comparison on ~50/day volumes. Needs an interrupted-time-series controlling for the April bot spikes plus a seasonality baseline. (Confounding + low volume.)
3. **Did engagement (scroll, time-on-page, bounce) change after the wave?** Unknown — report never written, no engagement series committed. (Missing analysis.)
4. **Did #374 change real affiliate conversion behavior?** Can't tell — the conversion z-tests were never run and the 05-23 window is underpowered (~40/day). The pre-existing event *does* permit a proper pre/post-wave CTR test (the stub says so) — but nobody executed it. (Missing analysis + short window.)
5. **True bot share / stepping vs episodic?** Committed data + live say ~27% and episodic (April-heavy); tech report says 19% and a clean 04-28 step. (Conflict to reconcile — committed data wins.)
6. **Revenue / ROI?** Not analyzed; no order/commission data in PostHog regardless. (Missing source + missing analysis.)

---

## Recommended next actions (data-driven, ranked)

1. **Reconcile the traffic contradiction before circulating anything.** Re-run the tech report's §1 traffic/bot queries against project **275753** and diff against `data_daily_series.json`. Expect ~7,200 PV/90d, ~27% bot, and a **~−39% human decline** — not +29%. No traffic number leaves the team until settled.
2. **Quote only bot-stripped numbers, from the verified series.** Save the strip filter (UA Chrome/145 AND screen 800×600 AND viewport 1920) as a PostHog cohort. Note the bot is Desktop-only and April-heavy.
3. **Finish the conversion report's own to-do list:** run the pre/post-wave two-proportion CTR z-test on `affiliate_link_click` (exclude the 05-12 single-person bulk-clicker), the device Simpson check, and the power/MDE math. The event pre-exists, so this test is feasible — execute it. Also resolve the open verdict on CLAUDE.md's +21%/+10-20% CTR-lift claims (currently untested).
4. **Write the three missing reports (traffic, engagement, rigor-backbone) against the verified series, or explicitly descope them.** 4 of 6 domains are blank.
5. **Freeze all affiliate-effect conclusions** until ~4 weeks post-#374 (~2026-06-20). Current window ~1 week, underpowered.
6. **Treat "Desktop CWV improved" as the one shippable positive** — but caveat it as small and re-verify, given the same report's traffic miss.
7. **Fix the pipeline:** the wrong-project default (now hardcoded to 275753 in `_ph.py`/`_lib.py`) and the shell output-doubling quirk both produced bad numbers this session. Always write results to a file and read them back; never trust piped stdout for numbers.

---

## Appendix: per-domain summaries

**Traffic (no report — re-derived by synthesis lead):** Human bot-stripped pageviews fell ~39% across the wave (28d: 70.5→43.0/day, p<0.0001; 14d: −43%, p=0.0001), confirmed live (1,975→1,203). Sessions −41%, users −43%, all p<0.0001. A real, significant *decline* of uncertain cause (wave content, seasonality, RTM off the April peak, the April bot-spike distorting the pre-window). Directly contradicts the only written traffic claim in the dataset.

**Engagement (no report):** Not analyzed; no engagement daily series committed for re-derivation. Completely open. (The tech report's note that interaction events are <1% bot means a future engagement analysis can trust those events unstripped — but the analysis doesn't exist.)

**Conversion / affiliate (stub):** Honest "incomplete" placeholder that correctly nails the key facts (event pre-exists since 2025-12-31, live-verified; 04-26 spike genuine at 12 clicks/9 people; 05-12 spike of 22 clicks is one bulk-clicker to exclude; #374 = schema enrichment) and debunks the earlier fabricated draft. But every planned statistical test (CTR z-tests, Simpson, power/MDE) remains unexecuted. No conclusions yet. (Note: the stub cites 743 all-time / since 2025-12-30; live shows 286 all-time / since 2025-12-31 — close, and the load-bearing fact "pre-existing, not new in #374" holds either way.)

**Tech / integrity (full report, mixed reliability):** The schema audit (stable vs new vs deploy-junk events) and the bot *strip filter* are excellent, reusable, and consistent with the data — use them. The Desktop-CWV-improved conclusion is plausibly the report's best finding (sound non-parametric method, honest small effect sizes). **But its two self-described "gating numbers" are wrong:** 19.1% bot / 54% Desktop / 12,509 bot PV / 65,977 total PV / +84% raw / **+29% human growth**, vs committed-data-and-live ~27% bot / ~7,200 PV / **−39% human**. The report flags a shell output-doubling quirk that likely corrupted these. Trust the qualitative ledger; do not trust the traffic magnitudes or the growth sign.

**Rigor backbone (no report):** Missing — the one role meant to catch exactly the cross-report contradiction (inverted-sign traffic) that dominates this synthesis. Its absence is why the error went uncaught until now.

**Revenue / ROI (no report):** Not produced, and not analyzable from PostHog anyway (no order/commission data). Any revenue figure would be a pure proxy.
