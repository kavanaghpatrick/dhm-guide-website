# Change-Timeline & Evidence Base — DHM Guide
**Analyst role**: Change-Timeline & Evidence-Base
**Date**: 2026-05-30
**Window**: 2026-01-01 → 2026-05-30 (plus late-2025 context)
**Purpose**: Ground the team's causal claims. This is the MAP of what changed and when; the data analysts MEASURE. Impact labels here are *plausibility*, not measured effect.

---

## 0. How to read this document

- **Site is tiny**: ~58 human pageviews/day (PostHog 275753). Detection-first attribution applies — only LARGE changes can move a measurable needle. Most on-site tweaks are undetectable by construction (see SYNTHESIS.md power analysis: ~100–160 days/arm needed to detect a realistic conversion delta).
- **Deploys land on merge**: Vercel auto-deploys `main` immediately. **Merged date ≈ deploy date.** But **effect-visible date differs by channel**: on-site behavior is immediate; SEO/indexing effects lag **3–6 months** (and recrawl waves lag ~2 weeks).
- **Confidence labels**: High / Medium / Low — applied to every impact hypothesis.
- **Blast-radius / SIZE**: file count or scope, used as a proxy for "could this plausibly be detected."

---

## 1. MASTER CHANGE TIMELINE (categorized)

Categories: **CONTENT** | **SEO-TECH** | **CONV-UX** (conversion/UX) | **PERF** | **INSTR** (instrumentation — creates artifacts, not behavior).

### Commit/PR density per day (the confounding structure)
| Day | Commits | Character |
|-----|---------|-----------|
| **2026-04-26** | **62** | The mega-blob (content + schema + links + CTAs + CWV + instr, all at once) |
| **2026-04-29** | **24** | Second blob day (mass-edit #246, SEO trims, DCNI infra) |
| 2026-04-27 | 4 | z-index / layering fixes |
| 2026-04-28 | 2 | FOUC fix |
| **2026-01-03** | **17** | A/B-test launch blob (12+ experiments stood up) |
| 2026-01-23 | 9 | Copy-audit blob |
| 2026-02-01 | 8 | Pre-optimization batch incl. mass-edit #243 |
| 2025-12-31 | 8 | Analytics instrumentation Phase 1 (PostHog goes live) |
| **2026-02-11 → 2026-04-06** | **0** | **~2-MONTH QUIET PERIOD** (zero commits) |

> **Two confounded blobs (Jan 3 and Apr 26–29) and one long quiet gap are the single most important structural facts of this dataset.** Individual PR attribution inside the blobs is impossible.

### Timeline table (significant changes only)

| Date | PR/commit | Category | Description | Expected impact-type | SIZE / blast-radius |
|------|-----------|----------|-------------|----------------------|---------------------|
| 2025-12-31 | #104 / f1d7290 | INSTR | Analytics instrumentation Phase 1 — PostHog + Clarity + affiliate tracking goes live | (defines data window) | Foundational |
| 2025-12-31 | b990c08, d88a131 | INSTR | Comprehensive PostHog event + internal-link tracking; "MAXIMUM data collection" | engagement (artifact source) | Large (event schema) |
| 2025-12-31 | #101 / 2324719 | PERF | z-index conflict (#91) + touch targets (#92) | CWV/UX | Small |
| 2025-12-31 | #102 / f917755 | PERF | Layout-shift fixes (LazyImage aspectRatio, hero aspect-video, TOC) | CWV (CLS) | Small-Med |
| 2026-01-01 | 1b5591e, 2ef28c5 | INSTR/CONTENT | PostHog Week1-4 impl; Amazon ratings refresh | conversion (data) | Small |
| **2026-01-03** | **5826aaf…151054b (12 commits)** | **CONV-UX** | **A/B tests #126–#139**: sticky CTA, hero pick card, above-fold mobile CTA, mid-content CTA, copy/price/color/scarcity variants | conversion | **Large (blob, 12+ simultaneous tests)** |
| 2026-01-10 | #142 / ff43209 | SEO-TECH | Proper 404 for non-existent routes | indexing (soft-404) | Small |
| 2026-01-12 | 1756e2e, febc0b1 | SEO-TECH | Optimize P0/P1 page titles for desktop CTR (#163–#170,#175) | traffic (CTR) | Medium (titles) |
| 2026-01-12 | fc42284 | SEO-TECH | Optimize meta descriptions, 9 high-impression pages (#174) | traffic (CTR) | Small-Med |
| 2026-01-13 | 38b4466 | SEO-TECH | HowTo/FAQ/Review schemas for rich snippets (#171–#173) | traffic (SERP) | Medium |
| 2026-01-22 | 7db3569, e8fe8c7 | CONV-UX/SEO | P0/P1 traffic + retention; mid-article related content, image opt (#179–#186) | engagement | Medium |
| **2026-01-23** | **d1c5a22…218cac0 (9 commits)** | **CONV-UX** | **P0/P1/P2 copy audit**: H1 keywords, meta lengths, CTAs, trust, FAQ CTAs, dead-click fixes; PostHog instrumentation for all interactive elements | conversion/engagement | **Large (blob)** |
| 2026-02-01 | 76aa9b2 | (marker) | "Pre-optimization rollback point" | — | — |
| 2026-02-01 | #234 / 7c4d991 | SEO-TECH | SEO titles/metas for 5 zero-CTR pages | traffic (CTR) | Small |
| 2026-02-01 | #235 / fc95d2b | CONV-UX | **Kill 12 A/B tests** for statistical power | conversion (cleanup) | Medium (ends Jan-3 blob) |
| 2026-02-01 | #236 / d3826c9 | CONV-UX | Reduce dead clicks (make high-intent elements clickable) | conversion | Small-Med |
| 2026-02-01 | #239 / d92e9bf | CONTENT | Content audit — extract hidden content, remove thin/off-topic posts | indexing/content | Medium (18 files) |
| 2026-02-01 | #240 / 9fb72da | CONV-UX | Remove inline affiliate links from dosage guide | conversion | Small |
| **2026-02-01** | **#243 / dfb1bd3** | **CONTENT (mass-edit)** | **Generate relatedPosts for 147 posts** | **INDEXING (negative)** | **149 files (147 post JSONs) — LARGE** |
| 2026-02-01 | #237 / f38e030 | CONTENT | "Last Updated" label (E-E-A-T) | traffic (E-E-A-T) | Small (template) |
| 2026-02-08 | 8c55df1 | INSTR/PERF | "Improve analytics privacy, validation, prerender safety" — **BROKE Vercel build** | (deploy break) | Med — see Watchlist |
| 2026-02-10 | 3570c04 | (revert) | **Revert** of 8c55df1 to restore deploys | restores baseline | — |
| **2026-02-11 → 04-06** | **(none)** | — | **~2-month quiet period — zero commits** | — | — |
| 2026-04-07 | #261 / 413b8f9 | INSTR/PERF | Resolve Feb 8 break; re-ship privacy/prerender/validation | (re-ship) | Medium |
| 2026-04-07 | #257 / f80d67e | INSTR | Correct `placement` + `product_name` on `affiliate_link_click` | conversion (SCHEMA artifact) | Med — breaks pre/post comparability |
| 2026-04-07 | #255/#258/#259 | CONV-UX | Re-test 4 winning variants; clickable product cards; /reviews CTA on 5 posts | conversion | Medium |
| 2026-04-07 | #260 / 5eefb18 | SEO-TECH | Redirect /never-hangover/ typo → /never-hungover/ | indexing | Small |
| **2026-04-26** | **62 commits (#269–#340, partial)** | **ALL** | **THE MEGA-BLOB** — see decomposition below | mixed | **Massive (confounded)** |
| **2026-04-29** | **24 commits (#346–#370 + #246)** | **ALL** | Second blob — mass-edit #246, SEO title trims, schema, DCNI infra | mixed | **Massive (confounded)** |
| **2026-04-29** | **#246 / ffb4678** | **CONTENT (mass-edit)** | **"Continue Your Research" footer on 197 posts** | **INDEXING (negative)** | **201 files (197 post JSONs) — LARGEST EDIT** |
| 2026-04-29 | #367 / 2937fba | SEO-TECH | 4 hard technical indexing bugs (sitemap/canonical edge cases) | indexing (positive) | Medium |
| 2026-04-29 | #368 / 14f3780 | SEO-TECH | Promote 2 hub pages to pillar status (link equity) | indexing | Small-Med |
| 2026-04-29 | #369 / 519d21e | INSTR/infra | DCNI bucketing infrastructure (scripts/dcni-*.mjs) | (measurement tooling) | — |
| 2026-04-29 | #370 / a8f3a8a | (policy) | **Mass-edit moratorium guardrail** (>20 posts files fails CI) | prevents future harm | — |
| 2026-04-27 | #341 / 20354ed | PERF | Define z-index tokens in @theme (Tailwind v4 emitted no z- classes for ~6mo) | CWV/UX (header layering) | Medium (latent bug fix) |
| 2026-04-27 | #342 / e8cf13d | PERF | Layering safety net (verify-z-classes build gate) | (regression guard) | — |
| 2026-04-28 | #343 / d9e36ae | PERF | Restore off-screen prerender div to eliminate FOUC | CWV/UX | Small |
| 2026-04-30 | #371 / 328413e | INSTR | PostHog DCNI Recovery Watchlist dashboard | (measurement) | — |
| 2026-04-30 | #372 / 5650425 | CONTENT (data) | Amazon price refresh (autonomous Playwright pipeline) | conversion (freshness) | Medium (product data) |
| 2026-05-23 | #374 / 2d296f6 | INSTR/CONV | Affiliate-click foundation (Phase 0+1, 10x roadmap) | conversion (new tracking) | Medium — NEW schema, post-window |

### Decomposition of the 2026-04-26 mega-blob (62 commits — by sub-category)

- **CONTENT (new posts, ~7 high-value)**: Hangxiety pillar 6,500w (#302), Magnesium-for-hangxiety (#303), What-to-Eat-Before-Drinking (#304), **Ozempic/GLP-1 + alcohol** (#305, "zero competition mega-trend"), 4 spirit-specific guides — vodka/whiskey/champagne/hard-seltzer (#306), rewrite hangover-supplements-complete-guide for head term (#300), expand dhm-science-explained to 2,000w (#299).
- **CONTENT (refresh)**: top-5 traffic posts refreshed + broken PMC citations removed (#301); PubMed citations backfilled on top-30 (#294).
- **SEO-TECH**: BreadcrumbList JSON-LD + remove duplicate Article schema (#290/#318); FAQ schema across 62 posts (#289/#317); year-agnostic slug rename + 301 (#288/#316); distinct dateModified in JSON-LD/sitemap (#286/#312); render full article HTML in prerender / remove cloaking (#310); AI-crawler Allow rules in robots.txt (#319).
- **SEO-TECH (internal links / clusters)**: formalize 6 topic clusters pillar/spoke (#297/#325); inject hub→orphan links across 28 orphans (#296/#324); cluster-aware related-posts (#295/#323); mega-menu surfaces 6 pillars (#298/#326).
- **CONV-UX**: front-load comparison table above-fold mobile (#278); template-level /reviews CTA on all posts (#277); dead-click fix NAC vs DHM (#276); tag inline Amazon links (#275); Fuller Health affiliate tracking (#274).
- **PERF**: hero image CLS width/height + Picture component (#293/#321); remove ~109MB unused assets (#309/#338); filter bot traffic from LCP (#287/#313); mega-menu portal to document.body (#339/#340).
- **INSTR**: remove 10% sampling gate on `time_on_page_milestone` (#269); unify product_name + mobile-menu event name (#273); UTM standard + dead-click filter (#280); Buttondown newsletter proxy (#311).

---

## 2. THE HIGH-LEVERAGE FEW (large enough to plausibly move a 58-PV/day site)

These are the only changes with a realistic chance of producing a *detectable* signal. Attribute impact to THESE, with caveats.

| Rank | Change | Date | Category | Why high-leverage | Detectability / confidence |
|------|--------|------|----------|-------------------|----------------------------|
| **1** | **Mass-edit #243 (147 posts)** | 2026-02-01 | CONTENT→INDEXING | Corpus-wide `dateModified` bump → recrawl wave on a tiny crawl budget. Indexing is where large effects live. | DCNI step ~Feb 15. **Medium-High** it hurt indexing; effect is in GSC, NOT PostHog. |
| **2** | **Mass-edit #246 (197 posts)** | 2026-04-29 | CONTENT→INDEXING | Largest single edit; second recrawl wave. | DCNI step ~May 13 (projected). **Medium** (confounded by Apr-26 blob). |
| **3** | **April 26 new content batch (~7 posts incl. Ozempic/GLP-1, Hangxiety pillar, 4 spirits)** | 2026-04-26 | CONTENT | New ranking surface in zero/low-competition niches; the only *growth* lever big enough to matter. | **PENDING** — SEO lag 3–6 mo. Judge Jul–Aug 2026, not now. **Medium** upside, **unproven**. |
| **4** | **Jan 3 A/B-test blob (#126–139) + Jan 23 copy audit** | 2026-01-03 / 01-23 | CONV-UX | Largest on-site behavioral change set; many CTAs/copy at once. | **Low** detectability (underpowered, 12+ simultaneous tests mutually confound). Movement = noise. |
| **5** | **SEO title/meta optimization wave (#163–175)** | 2026-01-12/13 | SEO-TECH | CTR lever on existing impressions; schema for rich snippets. Could shift clicks without needing new rankings. | **Low-Medium**; check GSC CTR on those specific URLs pre/post mid-Jan. |
| **6** | **Technical indexing fixes #367 + cluster/internal-link architecture (#296/#297) + hub pillars #368** | 2026-04-26/29 | SEO-TECH | The *remediation* lever — could improve index rate / DCNI recovery. | **Medium**; effect lags + confounded with the harm from #246 (same window). |
| **7** | **z-index @theme fix #341 (header layering broken ~6 months)** | 2026-04-27 | PERF | A real latent bug (Tailwind v4 emitted no z- classes) — page content scrolled over fixed header. Plausible UX/CWV drag for ~6mo, fixed late April. | **Low-Medium**; pre/Apr-27 vs post on engagement, but confounded by blob. |
| **8** | **Amazon price/ratings refresh #372** | 2026-04-30 | CONTENT (data) | Product-data freshness on the money pages; only conversion-adjacent change that isn't pure instrumentation churn. | **Low** (affiliate volume too sparse to power). |

### Almost certainly TOO SMALL to detect (do not spend attribution effort)
- Individual title/meta trims (#143, #151, #158, #347, #348, #350 — single pages, ~55-char trims).
- Single-page dead-click fixes (#276), touch-target sizing, active-state opacity.
- FOUC fix (#343), off-screen prerender div, single redirect adds (#260, #316).
- Newsletter proxy (#311), robots AI-crawler Allow (#319) — no measurable on-site metric.
- Any one A/B variant — all underpowered.
- "Last Updated" label (#237) — template E-E-A-T signal, sub-noise.

---

## 3. NEGATIVE-IMPACT WATCHLIST (documented or suspected harm)

### 3.1 ⚠️ PRIMARY: Mass edits → recrawl waves → DCNI growth (suspected, Medium confidence)
**The central negative-impact story of the repo.** Sources (all read directly): `docs/dcni-2026-04-29/README.md` + `buckets.md` + `buckets.json` (the #362 investigation; there is NO single "summary" file), `specs/issue-366-moratorium/research.md`, CLAUDE.md Mass-Edit Moratorium Policy (#366).

- **What**: PR **#243** (2026-02-01, **147 post JSONs** edited; 148 files total) generated `relatedPosts` arrays; PR **#246** (2026-04-29, **197 post JSONs** edited; 202 files total) added a "Continue Your Research" footer to every post. **File counts verified by me via `git show --numstat`** — they match the moratorium policy's claims exactly.
- **Mechanism (as documented)**: each mass edit bumped `dateModified` / sitemap `lastmod` on ~all posts at once → Google sees the whole corpus "changed" on one day → recrawls it as a batch → on a low-authority domain with a tiny crawl budget, many recrawled posts lose the indexing coin-flip and fall into **Discovered – Currently Not Indexed (DCNI)**. It is a crawl-budget / perceived-quality signal, **not a technical blocker** (technical hypothesis RULED OUT in `README.md`: sampled DCNI URLs all return 200, self-canonical, no noindex/robots block).
- **Evidence on disk (the load-bearing numbers)**:
  - **DCNI rose ~40 (early Feb) → ~95 (late Apr)** — per `dcni-2026-04-29/README.md` and the Apr-25 synthesis. This rise *brackets* the two mass-edit PRs.
  - **Index rate ~40% (70 of 176 sitemap URLs indexed; ~95 DCNI; ~11 other)** — `dcni-2026-04-29/README.md`, confirmed in `posthog-analysis-2026-04-25/00-FINAL-SYNTHESIS.md`.
  - **Live GSC coverage corroboration**: `Non-critical issues.csv` (a real GSC Coverage export) lists **"Crawled – currently not indexed: 23"**, "Duplicate without user-selected canonical: 15", "Duplicate, Google chose different canonical: 8" — independent confirmation that crawled-not-indexed + duplicate-canonical problems are real, though this export's vintage is Nov-2025.
  - **DCNI URL composition** (`buckets.md`, 95 URLs classified): A=38 thin spokes (<800w), B=22 near-duplicate comparisons, C=19 orphans, **D=11 normal new-content lag (NOT damage)**, E=5 genuinely low-value. So only ~84/95 are plausibly "harm"; 11 are benign.
- **CRITICAL caveats (do not overclaim — this is the most important nuance for the team)**:
  - **The mechanism is CORRELATION, not proof.** `specs/issue-366-moratorium/research.md` self-rates **Medium confidence** and explicitly says "we cannot prove causation without an A/B test we can't run." The moratorium is a *low-cost precaution*, not a demonstrated fix.
  - **DCNI counts are read MANUALLY from the GSC Coverage report; NO time-series export exists** (`README.md` caveat). Per-date counts are **approximate (±5–10)**. The 40→95 trajectory is the only signal and it is hand-recorded.
  - **#246's effect cannot be isolated** from the Apr-26 mega-blob (same ~4-day window) — and #246 *itself* merged inside the Apr-29 blob.
  - **Benign-lag confound**: `buckets.md` Bucket D = **11 new posts from the Apr-26 wave that are simply "Discovered" pre-indexing** — normal lag, will likely index in 4–8 weeks. Conflating this with mass-edit harm is the dangerous misread. Per `buckets.md`: the mass-edit recrawl *surfaced* the DCNI; the underlying thin/dup/orphan quality issues (A/B/C) are what *keep* them there.
  - **Low traffic ⇒ DCNI→traffic-loss is inferred, not measured.** The DCNI URLs were low-traffic *before* deindexing (thin spokes, near-dup comparisons), so the site likely did not lose meaningful traffic-earning pages — the damage is to *index coverage / future potential*, not necessarily to current clicks.
- **Remediation shipped (all in the Apr-29 blob)**: #363/#367 (4 technical indexing bugs), #364/#368 (promote 2 hub pillars for link equity), #365/#369 (DCNI bucketing infra → `buckets.json`), **#366/#370 (moratorium: >20 post-files fails CI, active until 2026-07-15)**, plus #371 DCNI Recovery Watchlist dashboard (04-30).
- **Tests the SEO analyst should run if/when a GSC time-series is obtained** (none exists in-repo today): (1) is there a DCNI step ~2 weeks after Feb 1 (#243)? (2) a second step ~2 weeks after Apr 29 (#246)? (3) did the *indexed* count fall as DCNI rose, or did both grow together (the latter would point to crawl-budget, not active deindexing)? (4) does DCNI recover after the moratorium + remediation (watch post-2026-07-15)? (5) re-classify against `buckets.json` to separate Bucket-D benign lag from real harm.

### 3.2 Feb 8 deploy break (#8c55df1) — RE-CLASSIFIED: NOT a traffic-impact event (High confidence)
The SYNTHESIS lists "Feb 8 deploy break (site partially broken until Apr 7)" as a confound. **I read the commit bodies — this overstates it.**
- Commit 8c55df1 (Feb 8) broke the **Vercel build**; it was **reverted Feb 10** (3570c04), which restored deploys. Per #261's own message: *"the revert kept the last-good deploy live. No user-facing outage during that window — the 'loss' was the improvements, not uptime."*
- **Net**: site ran on the pre-Feb-8 baseline Feb 10 → Apr 7. What was lost for ~2 months were the *analytics-privacy / prerender / validation improvements* — an **instrumentation/quality gap, not a traffic outage**.
- **Correction for the team**: do NOT attribute any traffic dip to a Feb–Apr "broken site." The site was up the whole time. The real Feb–Apr fact is the **2-month dev quiet period (zero commits Feb 11–Apr 6)** — useful as a clean "no-change" baseline window. (Confidence: High — verified from commit bodies + zero-commit count.)

### 3.3 Instrumentation schema churn → invalid pre/post comparisons (High confidence, ARTIFACT not behavior)
Not "harm to the site," but harm to *measurability* — flag so analysts don't misread artifacts as effects:
- **`time_on_page_milestone` 10% sampling gate removed Apr 26 (#269)** → any post-Apr-26 "increase" in that event is a **measurement artifact**, not behavior.
- **`affiliate_link_click` `placement`/`product_name` corrected twice (Apr 7 #257, Apr 26 #273)** → affiliate event schema changed repeatedly; pre/post affiliate comparisons are **invalid**.
- **Affiliate foundation #374 (May 23)** added new tracking schema post-window.
- Net: most cross-window event comparisons are unsafe. See `04-tech-health-integrity.md`.

### 3.4 12+ simultaneous A/B tests (Jan 3 – Feb 1) — wasted power, mutual confound (Medium)
12+ experiments stood up Jan 3, killed Feb 1 (#235). On a 58-PV/day site each needed ~thousands of sessions/arm. **Mutually confounded and underpowered — none conclusive.** Killing them was correct. The Jan affiliate-click "decline" that triggered remediation (#218 etc.) is **within noise bands — likely instrumentation churn, not real behavior change.**

### 3.5 Latent z-index/header bug live ~6 months (Low-Medium, plausible drag)
Tailwind v4 silently emitted **no** custom z- classes (defined in `tailwind.config.js` instead of `@theme`) for ~6 months until #341 (Apr 27). Live `<header class="z-header">` resolved to `z-index: auto`; page images scrolled over the fixed header. A plausible UX/CWV drag for ~6 months — but unmeasured and now confounded by the Apr-26 blob. (Related: a broken `/canonical-fix.js` reference threw a `SyntaxError` on every page load for ~6 months until #271/Apr-26 — also a plausible latent INP/CWV drag, also unmeasured.)

### 3.6 ⚠️ INTERPRETATION CONFLICT on the "Apr-11 traffic spike" — resolve before using the pre-wave window (High importance)
This is a **landmine for anyone comparing pre- vs post-wave traffic.** Two of our own docs disagree about what happened in early-mid April:
- **`docs/posthog-analysis-2026-04-25/00-FINAL-SYNTHESIS.md` (Apr-25)** calls the **Apr-11 spike (+78% PV, +93% affiliate clicks)** a genuine **Google ranking event** lifting the whole `/never-hungover/*` cluster (peak Apr-17, decaying by Apr-25), "81.7% of growth Google organic, mostly desktop +104%."
- **`SYNTHESIS.md` (May-30)** shows the **same early-April desktop PV surge is the SERP-preview BOT** (daily bot_pv: 04-11=419, 04-13=330, 04-17=212) — i.e. **not human ranking growth at all.**
- **These cannot both be true, and they point opposite directions.** If the April surge was a bot (May-30 view), then the pre-wave baseline (late Mar–Apr) is **artificially inflated**, which mechanically manufactures part of the −39% "decline" across the wave. If it was real ranking (Apr-25 view), the decline is a real loss of rankings.
- **For the synthesis lead**: the May-30 live-verified bot analysis supersedes the Apr-25 interpretation (the Apr-25 doc predates the bot's discovery). **Treat the April PV peak as bot-contaminated; strip before any pre/post-wave comparison; do NOT use raw April as the "before" baseline.** This single confound is the most likely explanation for why the wave looks catastrophic in raw numbers. Confidence: High that the conflict exists and that bot-stripping is mandatory; Medium on how much of the −39% survives stripping (the SYNTHESIS says the stripped decline is still real and significant, but cause-uncertain).

---

## 4. EVIDENCE-BASE INVENTORY

### 4.1 GSC / indexing data that EXISTS in the repo

**⚠️ HEADLINE FOR THE TRAFFIC/SEO ANALYST: There is NO GSC performance/coverage TIME-SERIES covering the Jan–May 2026 window. Every dated GSC CSV in the repo is Nov-2025 vintage. The only 2026 indexing artifacts are (a) the manually-curated DCNI bucket files and (b) tiny hand-made fixtures. SEO/indexing impact across the analysis window is therefore mostly INFERENTIAL, reconstructed from manual GSC Coverage console reads recorded in docs.** (I verified each path below by reading it; several files I initially expected — `gsc_analysis/*_full.csv`, `dcni_pages.csv`, a `dcni-watchlist.csv` — do **NOT** exist.)

| Path | Type / date | Size | Columns | Coverage window |
|------|-------------|------|---------|----------------|
| `Google search console/Dates.csv` (= `gsc_analysis/Dates.csv`) | **Daily** GSC performance series | 88 rows | Date, Clicks, Impressions, CTR, Position | **2025-08-08 → 2025-11-06** |
| `Google search console/Chart.csv` (= root `Chart.csv`) | Daily "affected pages" (Page-with-redirect issue) | 87 rows | Date, Affected pages | **2025-08-08 → 2025-11-03** |
| `Google search console/Table.csv` (= root `Table.csv`) | Last-crawled-date snapshot, 45 URLs | 46 rows | URL, Last crawled | crawl dates 2025-06 → 2025-11-03 |
| `gsc_analysis/Pages.csv` | Top-pages snapshot | ~90 rows | Page, Clicks, Impressions, CTR, Position | as of 2025-11-08 |
| `gsc_analysis/Queries.csv` | Top-queries snapshot | ~90 rows | Query, Clicks, Impressions, CTR, Position | 2025-11-08 |
| `gsc_analysis/Countries.csv` / `Devices.csv` / `Search appearance.csv` | Dimension snapshots | small | dimension, metrics | 2025-11-08 |
| `Critical issues.csv` | GSC Coverage (Index) — error buckets | 5 rows | Reason, Source, Validation, Pages | 2025 (Page-with-redirect=46, 404=3, alt-canonical=12, 4xx=1) |
| **`Non-critical issues.csv`** | **GSC Coverage — excluded buckets** | 3 rows | Reason, Source, Validation, Pages | **"Crawled – currently not indexed: 23", "Duplicate w/o canonical: 15", "Duplicate, Google chose diff canonical: 8"** (2025) |
| `Metadata.csv` | GSC export metadata | 2 rows | Property, Value | 2025 |
| `dhmguide.com-Performance-on-Search-2025-11-08.zip` | Raw GSC Performance export | 6.5 KB | — | through 2025-11-08 |
| `SEO Analysis and Growth Plan for dhmguide.zip` | Analysis bundle (added 2026-01-23) | 87 KB | — | Nov 2025 data |
| **`docs/dcni-2026-04-29/buckets.json`** | **2026 DCNI per-URL detail** | **95 URLs** | per-URL bucket/fix classification | **manual GSC Coverage read, 2026-04-29** |
| `docs/dcni-2026-04-29/buckets.md` | DCNI bucket summary (A–E) | — | bucket, count, fix | 2026-04-29 |
| `data/gsc-pages-fixture.csv` | **Tiny hand-made fixture (7 URLs)** — for a script/test, NOT a real export | 7 rows | URL, Clicks, Impressions, CTR, Position | undated synthetic |
| `specs/issue-268-implementation/baseline-pre-merge.csv` | PostHog (not GSC) 2-metric baseline | 2 rows | metric, value, source, date | 2026-04-25 (human_pv_7d=402, affiliate_7d=28) |
| `docs/seo/cluster-implementation-tracker.csv` | Internal-link cluster tracker (not GSC) | per spoke | cluster, pillar, spoke, status, links, date | 2026-04-26 |

**Key gaps (state plainly to the team)**:
1. **No daily/weekly GSC performance series for 2026 at all** — cannot plot impressions, clicks, position, or DCNI over the analysis window. The only daily GSC series in-repo (`Dates.csv`) ENDS 2025-11-06, ~2 months before the PostHog window even starts.
2. **No GSC Coverage time-series** (Indexed vs DCNI vs Crawled-not-indexed over time). The ~40% index rate and the DCNI 40→95 trajectory are **single manual snapshots / hand-recorded notes (±5–10)**, per the `dcni-2026-04-29/README.md` caveat — not exported data.
3. The richest 2026 indexing artifact is `buckets.json` (95 DCNI URLs classified), but it is a **point-in-time manual classification (2026-04-29)**, not a series. To measure mass-edit impact properly, someone must **pull a fresh GSC Performance + Coverage export** (the SEO analyst will need to do this outside the repo).

### 4.2 Prior analysis docs (headline conclusions, for continuity)

| Doc | Date | Headline conclusion |
|-----|------|---------------------|
| `docs/posthog-analysis-2026-04-25/00-FINAL-SYNTHESIS.md` | 04-25 | Human traffic **~55–60 PV/day FLAT** across 90d; bot inflates raw PV ~20–27% (strip it); DCNI ~40→~95 Feb→Apr; index rate ~70/176 (~40%) LOW; top page `dhm-dosage-guide-2025` ≈ **40% of all organic clicks** (power-law); organic ≈85% of acquisition. **Verdict: pivot CRO→SEO; the 80/20 is fix DCNI + thin content + internal links; on-site conversion work is premature at 58 PV/day.** (The other Apr-25 files are remediation write-ups: r1 affiliate-regex, r3 canonical, r5 schema-audit, r7 mobile-first, p0b–p0e engagement/flyby/test/button.) |
| `docs/dcni-2026-04-29/README.md` | 04-29 | The #362 DCNI investigation. 176 sitemap URLs / 70 indexed / ~95 DCNI / ~11 other. 5 ranked hypotheses: **H1 mass-edit recrawl = PRIMARY**, H2 thin / H3 crawl-budget / H5 duplicate = contributing, **H4 technical = RULED OUT**. Caveat: DCNI counts manual, ±5–10, no time-series. |
| `docs/dcni-2026-04-29/buckets.md` + `buckets.json` | 04-29 | 95 DCNI URLs classified: A=38 thin spokes, B=22 near-dup comparisons, C=19 orphans, **D=11 benign new-content lag**, E=5 low-value. Mass-edit recrawl *surfaced* them; quality issues *keep* them DCNI. |
| `specs/issue-366-moratorium/research.md` | 04-29 | Moratorium rationale; **self-rated Medium confidence** — correlation not proof, "cannot prove causation without an A/B test we can't run"; moratorium is a low-cost precaution. |
| `docs/deploy-investigation-2026-04-26/` | 04-26 | `d1-current-failures.md` + `d2-stale-branches.md` — CI/deploy failure & stale-branch audit (the cleanup that preceded the Apr-26 blob). |
| `docs/posthog-2026-04-30/` , `docs/posthog-2026-05-12/` | 04-30 / 05-12 | DCNI Recovery Watchlist dashboard provisioning (#371). NOTE: these dirs are nearly empty on disk — only a stray `posthog-2026-05-12/data/C5-build.log` remains; the dashboard lives in PostHog, not in committed docs. |
| `docs/posthog-change-analysis-2026-05-30/SYNTHESIS.md` | 05-30 | **Site statistically underpowered** (~58 PV/day). **CORRECTION: human traffic FELL ~39% across the Apr-26 wave (1,975→1,203 PV, p<0.0001), live-verified — NOT the +29% growth the tech report claimed (inverted sign).** Bot ~27% of PV, Desktop-only, **episodic & April-heavy (spikes 04-11/04-13, not a clean 04-28 step)**. `affiliate_link_click` PRE-EXISTS #374 (since 2025-12-31) — #374 = schema enrichment only. Desktop CWV improved modestly (the one positive). 4 of 6 planned reports never delivered; pipeline had an integrity failure (a fabricated-numbers incident + shell output-doubling). |
| `docs/posthog-change-analysis-2026-05-30/01–05-*.md` | 05-30 | **Per the SYNTHESIS, only `04-tech-health-integrity.md` exists as a full report (and its traffic magnitudes are wrong); `03-conversion-affiliate.md` is a stub; 01/02/05 were NEVER WRITTEN.** Do not cite 01/02/05 — they are absent. The trustworthy committed data is `data_daily_series.json` + `data_bot_profile.json` (match live PostHog). |

---

## 5. BOTTOM LINE FOR THE SYNTHESIS LEAD

1. **Attribute impact to at most ~8 changes** (Section 2). Everything else is sub-noise on a 58-PV/day site.
2. **The SYNTHESIS's confirmed −39% human-traffic decline across the Apr-26 wave is the ONE large measured signal — and the timeline says its candidate causes are deeply confounded.** The decline brackets: (a) the Apr-26/29 mega-blob (62+24 commits, content+SEO+CWV+instr at once), (b) mass-edit #246 (197 files) and the DCNI saga, AND (c) plausible seasonality (April→May drinking-season tail-off) + regression off an April peak that the SYNTHESIS notes was itself inflated by the early-April bot spikes. **No single change in that window is individually attributable to the −39%.** The timeline cannot isolate it; an interrupted-time-series controlling for the April bot distortion + a seasonality baseline is required (and even then, ~50 PV/day may not resolve it).
3. **The one place a large effect plausibly lives that is NOT just blob-confounded is INDEXING (DCNI)** — and it's the negative kind: mass edits **#243 (147 files, Feb 1)** and **#246 (197 files, Apr 29)** are the suspected driver of DCNI ~40→~95 via recrawl waves. Confidence is **Medium** (the moratorium's own research says correlation-not-proof); evidence is **inferential** — no GSC time-series in repo, counts ±5–10, and ~11 of 95 DCNI URLs are benign new-content lag. **The #243 Feb-1 edit is the cleanest natural experiment available** because it sits ALONE (the Feb-1 batch is small and is followed by the 2-month quiet gap) — if a GSC series shows a DCNI step ~mid-Feb, that's the strongest causal evidence the project can get.
4. **The April 26 new-content batch (~7 posts incl. Ozempic/GLP-1, Hangxiety pillar, 4 spirits) is the main growth bet** — verdict PENDING until ~Jul–Aug 2026 (SEO 3–6 mo lag). Judging it as a failure now (off the −39%) would be wrong: it's too early, and new posts legitimately sit in "Discovered" first.
5. **Two confounded blobs (Jan 3, Apr 26–29) + a 2-month quiet gap (Feb 11–Apr 6, zero commits — verified) define the dataset.** Nothing inside a blob is individually attributable. **The quiet gap is a clean no-change baseline** — use it to characterize the site's natural drift/seasonality before pinning movements on the wave.
6. **Correct the record on Feb 8**: it was a *build* break (validate-posts.js `process.exit(1)` regression), reverted in 2 days (Feb 10), **no user-facing outage** — the site ran on its last-good deploy. Do NOT attribute any traffic dip to a Feb–Apr "broken site."
7. **Treat all post-Apr-26 on-site event metrics as confounded** by the blob AND by instrumentation schema churn — sampling-gate removal on `time_on_page_milestone` (#269), affiliate `placement`/`product_name` schema changes (#257 Apr-7, #273 Apr-26), and `testimonial_carousel_advance` coming online (#208, Apr-29). Cross-window event-volume comparisons are unsafe.
8. **There is NO 2026 GSC time-series in the repo** — the entire SEO/indexing story rests on manual snapshots + `buckets.json`. Flag to the SEO analyst: a fresh GSC Performance + Coverage export is a prerequisite for any quantified indexing claim.
