# DHM Guide — Programmatic SEO Opportunity Map (CORRECTED)

**Researcher:** Niche keyword/opportunity researcher (programmatic-SEO team)
**Date:** 2026-05-30
**Site:** DHM Guide — hangover prevention & DHM (dihydromyricetin) content + Amazon affiliate
**Method:** Full repo inventory (202 post files enumerated) + demand reasoning from authority-source landscape & forum patterns.

> **IMPORTANT CORRECTION TO THE BRIEF.** The task brief assumed the site has only "spirit-specific guides (vodka/whiskey/champagne/seltzer)" and "supplement comparisons" with thin coverage. The actual repo is **far more built-out**: ~200 posts including 6+ drink-hangover guides, **~26 brand-vs-brand DHM comparisons already published**, GLP-1/Ozempic, asian flush (×3), hangxiety, dosage guide + interactive calculator, and ~10 occasion guides. The naive programmatic plays (more drink guides, more brand pairs) are **mostly already done**. The real opportunity is narrower and different. This report reflects what's actually on disk.

---

## TL;DR (for synthesis lead)

The obvious programmatic families are **already saturated by manual content** on this site. Re-running them risks the active **mass-edit / DCNI recrawl problem** (see CLAUDE.md moratorium) and thin-doorway penalties. The genuine remaining programmatic opportunities are:

1. **Drink-guide GAP-FILL (small, finite):** ~6 drink guides exist (vodka, whiskey, wine, tequila, champagne, hard seltzer). **Missing high-demand drinks:** beer, gin, rum, prosecco, margarita, sake (only a generic one), cider, sangria, espresso martini. ~8-10 net-new pages on a proven, ranking template. **Highest fit, lowest risk.**
2. **"Does [remedy] work for a hangover?" debunk/verdict family:** core supplements (NAC, milk thistle, magnesium, ginger, charcoal, prickly pear, electrolytes, B-vits) are covered, but the **food/drink/OTC remedy long tail is wide open**: Pedialyte, Liquid IV, coconut water, pickle juice, Gatorade, banana, eggs, coffee, Emergen-C/vitamin C, Alka-Seltzer, ibuprofen-vs-acetaminophen-safety, CBD, Korean pear. High featured-snippet intent. ~15-20 pages.
3. **Brand REVIEW gap (not more comparisons):** the site has ~26 brand *comparisons* but the standalone *review* set is incomplete vs the brands it compares — and is missing the **two most-searched products: ZBiotics and Cheers** as dedicated reviews. Fill reviews to complete the matrix's internal-link graph. ~3-5 pages.

**Best first pilot:** Ship the **drink-guide gap-fill, starting with `beer-hangover` + `gin-hangover` + `rum-hangover`** — the three biggest missing drinks on an already-proven template. Smallest set that extends a known winner with near-zero uniqueness risk and zero net-new template engineering.

⚠️ **Constraint flag for the lead:** an active **mass-edit moratorium (CLAUDE.md, until 2026-07-15)** fails any PR touching >20 files in `src/newblog/data/posts/`. Any programmatic rollout must ship in **≤20-file batches** or carry the `[mass-edit-allowed]` justification. This caps batch size and argues for small, high-value waves over big matrix dumps.

---

## 1. Existing-content inventory (202 files in src/newblog/data/posts/)

Model: each post = a JSON file with an HTML `content` string (drink guides ~confirmed 1,500-2,400w), served at `/never-hungover/<slug>`. Standalone pages: `/reviews` (`Reviews.jsx`), `/compare` (`Compare.jsx`), `/guide` (`Guide.jsx`), dosage calculator (`DosageCalculatorEnhanced.jsx`). Product data: `src/data/topProducts.json` + `src/data/research-studies.js`.

### What ALREADY exists (this is the key finding)

| Cluster | Confirmed posts in repo | Count | Programmatic status |
|---|---|---|---|
| **Drink-specific hangover guides** | `vodka-hangover-why-it-happens-prevention-guide`, `whiskey-hangover-...`, `wine-hangover-guide`, `tequila-hangover-truth`, `champagne-hangover-...`, `hard-seltzer-hangover-...` | **6** | 🟢 Template proven & multiplied. **Gap-fill only** (beer, gin, rum, prosecco, etc.) |
| **Brand-vs-brand DHM comparisons** | `flyby-vs-{cheers,dhm1000,double-wood,fuller-health,good-morning,no-days-wasted,nusapure,toniiq}`, `double-wood-vs-{dhm1000,cheers,dhm-depot,fuller,good-morning,no-days-wasted,nusapure,toniiq}`, `no-days-wasted-vs-{cheers,dhm-depot,dhm1000,fuller,good-morning,nusapure,toniiq}`, `dhm-vs-zbiotics`, `dhm-vs-milk-thistle`, `dhm-vs-prickly-pear` | **~26** | 🔴 **ALREADY SATURATED.** Do NOT scale further — most pairs built. |
| **Brand standalone reviews** | `flyby-recovery`, `dhm1000`, `double-wood-dhm`, `no-days-wasted-dhm`, `nusapure-dhm`, `toniiq-ease-dhm`, `fuller-health-after-party`, `good-morning-hangover-pills`, `dhm-depot` | **9** | 🟡 **Gap: no dedicated ZBiotics or Cheers review** (both heavily compared & searched). |
| **[Supplement] for hangover / does X work** | `n-acetylcysteine`(NAC via nac-vs-dhm), `magnesium-hangover-hangxiety`, `ginger`(hangover-nausea), `activated-charcoal-hangover`, `dhm-vs-prickly-pear`, `electrolytes`(implied), `hangover-supplements-complete-guide`, `what-to-eat-before-drinking` | ~8 core | 🟡 Core supplements covered; **food/drink/OTC remedy long tail OPEN**. |
| **Dosage / calculator** | `dhm-dosage-guide-2025` (top page ~1,900 views, confirmed 20KB HTML, has weight-band table 300/500/600mg), `when-to-take-dhm-timing-guide`, plus interactive `DosageCalculatorEnhanced.jsx` at calculator route | ~3 + tool | 🟡 Hub + calculator strong. Per-scenario landing pages = **doorway risk**, low priority. |
| **Occasion guides** | `bachelor-bachelorette-party`, `business-travel-dhm-survival-kit`, `business-dinner-networking`, `college-student`, `greek-life`, `festival-season`, `music-festival`, `holiday-drinking`, `spring-break-cancun`, `summer-alcohol`, `pre-game-party`, `conference-networking`, `social-media-influencer-party`, `wedding`(via business/party set) | **~14** | 🔴 **SATURATED. Avoid.** |
| **Condition / audience** | `ozempic-glp1-alcohol-hangover-2026`, `dhm-asian-flush-science-backed-solution`, `complete-guide-asian-flush-comprehensive`, `asian-flush-vs-alcohol-allergy`, `hangxiety-complete-guide-2026`, `dhm-women-hormonal`, `dhm-adults-over-50`, `shift-workers`, `alcohol-metabolism-genetic-testing` | **~9** | 🟢 GLP-1 & asian flush ALREADY EXIST. Only sub-angle gaps remain. |
| **Geo/country** | `dhm-availability-worldwide-guide`, `ultimate-mexico-travel-hangover`, country culture guides (`french-wine`,`german-beer`,`italian`,`spanish`,`british-pub`) | ~6 | 🟡 Thin template; avoid scaling. |
| **DHM science/explainer** | `what-is-dhm`(dhm-science-explained), `does-dhm-work`, `is-dhm-safe`, `dhm-randomized-controlled-trials`, `dhm-japanese-raisin-tree`, `dhm-product-forms-absorption`, `dhm-medication-interactions`, `dhm-supplement-stack-guide` | ~10 | ✅ Covered. |
| **Off-niche health/biohacking drift** | `alcohol-and-{bone,heart,immune,eye,thyroid,kidney,fertility,diabetes}-health`, `alcohol-and-{rem-sleep,autophagy,metabolic-flexibility}`, `wearable-alcohol-monitoring`, `quantum-health-monitoring`, `biotechnology-alcohol-treatment`, GABA/nootropic/longevity posts | **~50+** | ⚠️ **Heavy off-niche drift.** Weak hangover/affiliate fit. Do NOT add programmatic volume here. |

### Inventory takeaways (corrected)
1. The two "obvious" programmatic plays from the brief — **drink guides and brand-vs-brand comparisons — are already largely built** (6 drinks, ~26 comparisons). The site has been aggressively content-farmed already.
2. **~50+ posts are off-niche drift** (organ-health, wearables, "quantum health monitoring," nootropics). This is the corpus-quality liability behind the DCNI/recrawl problem in CLAUDE.md — NOT a place to add more pages.
3. Genuine programmatic headroom is **narrow and specific**: finish the drink set, open the remedy long-tail, complete the brand-review graph. These EXTEND proven winners without bloating the thin corpus.
4. **Operational constraint:** mass-edit moratorium caps post-dir PRs at 20 files. Programmatic must be small-batch.

---

## 2. Ranked programmatic template families (what's actually worth building)

Ranking: search demand × fit with proven winners × ease of genuine per-page uniqueness × affiliate potential × **moratorium/DCNI risk (lower = better)**.

### 🥇 #1 — Drink-guide GAP-FILL: "hangover from [missing drink]" / "[drink] hangover"
- **Head term × modifier set:** `[drink] hangover`, `hangover from [drink]`, `how to prevent a [drink] hangover`, `why does [drink] give me a hangover`.
- **Missing modifiers (the gap):** **beer, gin, rum, prosecco, margarita, cider, sangria, espresso martini, mimosa, sake (dedicated)**. Existing: vodka, whiskey, wine, tequila, champagne, hard seltzer. → **~8-10 net-new.**
- **Demand signals (strong):** GoodRx/Healthline/Livestrong/Cleveland Clinic all rank "which alcohol causes worst hangover" with per-drink congener data. Per-drink Reddit threads: "beer hangover vs liquor," "gin hangover worse?," "rum hangover," "prosecco/champagne headache," "espresso martini can't sleep." Beer is one of the highest-volume drink terms and is *missing*.
- **Per-page uniqueness (PASSES):** Each drink has a distinct, citable congener/mechanism story — beer = volume + carbonation + grain congeners; gin = low-congener "clean" claim to interrogate; rum (esp. dark) = high congeners + sugar; prosecco = carbonation accelerating absorption + sulfites; margarita = sugar/salt/tequila combo + dehydration; espresso martini = caffeine masking + late-night. Real data per page, not a swap. Mirror the existing ranking vodka/whiskey template exactly.
- **Est. pages:** 8-10. **Affiliate:** direct — prevention CTA → `/reviews`. **Fit:** highest (clones a proven winner). **Risk:** low (small batch, extends ranking template, high uniqueness).

### 🥈 #2 — "Does [remedy] work for a hangover?" — food/drink/OTC long tail
- **Head term × modifier set:** `does [remedy] work for hangovers`, `is [food/drink] good for a hangover`, `[remedy] for hangover`.
- **Open modifiers (gap):** Pedialyte, Liquid IV / electrolyte powders, coconut water, Gatorade/Powerade, pickle juice, banana, eggs, greasy food, coffee, green tea, honey, Emergen-C / vitamin C, Alka-Seltzer, Pepto, **ibuprofen vs acetaminophen (safety)**, CBD, Korean pear juice, bone broth, ginger ale. (Core *supplements* — NAC, milk thistle, magnesium, ginger, charcoal, prickly pear, B-vits, electrolytes — already covered; target the non-supplement remedies.)
- **Demand signals (strong, snippet-friendly):** classic high-volume "does X cure a hangover" PAA cluster; Healthline/MNT maintain individual answers; "ibuprofen or tylenol for hangover" + "is acetaminophen dangerous with alcohol" is a perennial high-intent safety query.
- **Per-page uniqueness (PASSES if disciplined):** each page = a real **yes/no/partial verdict + the evidence/mechanism**, then pivot to "what actually works → DHM + basics." Pre-validate each modifier has a genuine answer before building (skip ones with no real evidence to avoid filler).
- **Est. pages:** 15-20. **Affiliate:** medium (debunkers → DHM; safety/food pages capture top-of-funnel + internal-link DHM). **Fit:** good (same shape as `activated-charcoal-hangover`, `does-dhm-work`). **Risk:** low-medium (discipline required to avoid thin fillers; keep batches ≤20).

### 🥉 #3 — Complete the BRAND-REVIEW graph (reviews, NOT more comparisons)
- **Head term × modifier set:** `[brand] review`, `is [brand] worth it`, `does [brand] work`.
- **Gap:** ~26 brand *comparisons* exist but standalone *reviews* are missing for the **two most-searched products: ZBiotics and Cheers** (the site compares them but has no dedicated review), and possibly Morning Recovery. Add 3-5 reviews to complete the internal-link hub feeding `/reviews` (84% of affiliate clicks).
- **Demand signals (buyer-intent):** "ZBiotics review worth it," "Cheers Restore review reddit," "does Cheers work" all have standing demand and strong commercial intent.
- **Per-page uniqueness (PASSES):** real product spec + price-per-dose + pros/cons + verdict per brand (data already modeled in `topProducts.json`). Each review is genuinely distinct product analysis.
- **Est. pages:** 3-5. **Affiliate:** highest per-page (bottom-funnel, single-product buy intent). **Fit:** high (extends existing review set + comparison graph). **Risk:** low.

### #4 (conditional) — Condition sub-angle extensions (asian flush / GLP-1 / hangxiety)
- The HEAD pages exist (asian flush ×3, GLP-1 ×1, hangxiety ×1). Only **sub-angle gaps** remain — and demand is real & rising.
- **Worth adding (few, high-value):** `pepcid for asian flush` (specific, high-volume, currently only generic asian-flush coverage); `[Mounjaro/Zepbound/tirzepatide] and alcohol` (site only has the Ozempic/semaglutide angle — distinct drugs, distinct pharmacology, surging 2025-26 trend); `hangxiety supplements` specifics.
- **Est. pages:** 4-6. **Affiliate:** medium-high (asian-flush → DHM strong; GLP-1 informational). **Fit:** medium (extends existing). **Risk:** low if kept to genuinely distinct sub-questions. **Do NOT** build a sprawling GLP-1×drink matrix.

---

## 3. "Thin / avoid" list (the big traps on THIS site)

| Candidate | Why avoid |
|---|---|
| **More brand-vs-brand comparisons** | **~26 already exist.** The matrix is essentially built. Adding obscure pairs (NusaPure vs Fuller) = zero search + crawl-budget dilution + DCNI risk. |
| **More occasion × hangover guides** | **~14 already exist** (parties, travel, festivals, college). Saturated, near-duplicate advice, doorway risk. |
| **Per-scenario dosage landing pages** ("DHM for 6 drinks", "DHM for 200 lbs") | Site already has a dosage hub (weight bands 300/500/600mg) + interactive calculator. Spinning these into many near-identical pages = classic doorway/thin-content. Keep the calculator; don't fragment it. |
| **More off-niche health/biohacking** (organ-health, wearables, "quantum health monitoring", nootropics, longevity) | **~50+ already exist and are the corpus-quality liability** behind the recrawl/DCNI problem. Adding programmatic volume here actively harms the site. |
| **Geo/country × DHM matrix** | Facts don't vary by country except availability/regulation; scaling = thin. |
| **Big single-batch matrix dumps of anything** | **Violates the active mass-edit moratorium (>20 post files fails CI until 2026-07-15)** and triggers Google recrawl waves (the documented DCNI cause). Ship ≤20-file waves. |
| **Drink × brand cross-matrix** ("best DHM for wine hangover") | Combinatorial, mostly zero-search, thin. Handle via internal links from the drink guides instead. |

---

## 4. Demand-evidence appendix (signals/sources)

- **Drink congener/severity (per-page data + demand proof):** GoodRx "Which Alcohol Is Most Likely to Cause a Hangover" (ranks brandy/red wine/whiskey/bourbon/rum/tequila/champagne/beer/white wine/gin/vodka by congeners; dark spirits ≫ clear). Healthline, Livestrong, Cleveland Clinic, The Conversation hold competing content = validated demand. **Beer/gin/rum/prosecco** are high-interest drinks currently *missing* from the site.
- **Remedy efficacy (snippet intent):** Healthline/MNT individual "does X work for hangover" pages; "ibuprofen vs acetaminophen with alcohol" safety queries; "Pedialyte/Liquid IV for hangover", "pickle juice hangover", "coconut water hangover" all standing PAA clusters.
- **Brand reviews (buyer intent):** "ZBiotics review worth it", "Cheers Restore review reddit", "does Cheers work" — both products are compared on-site but lack a dedicated review page.
- **Condition trends:** GLP-1 + alcohol surging (r/Ozempic "lightweight on Ozempic"; distinct Mounjaro/Zepbound pharmacology not yet covered); "Pepcid for asian glow" high-volume vs site's generic asian-flush coverage.
- **Repo facts (ground truth from inventory):** 202 files in `src/newblog/data/posts/`; 6 drink guides; ~26 brand comparisons; 9 brand reviews (no ZBiotics/Cheers review); GLP-1 + asian-flush(×3) + hangxiety present; dosage guide (20KB, weight-band table) + `DosageCalculatorEnhanced.jsx`; product data in `src/data/topProducts.json`; ~50+ off-niche health posts. Active mass-edit moratorium in CLAUDE.md (>20 post-file PRs fail CI until 2026-07-15).

---

## 5. Recommended first pilot (smallest proof-of-concept)

**Ship the drink-guide gap-fill, 3 pages: `beer-hangover`, `gin-hangover`, `rum-hangover`.**

**Why:**
- **Beer** is a top-volume drink term *missing* from a site that already ranks vodka/whiskey/wine guides. **Gin** ("clean spirit" myth) and **rum** (dark = high congener) each own a distinct, citable mechanism → clean uniqueness.
- **Zero new template engineering** — clones the proven, already-ranking drink-guide structure. Lowest possible execution + indexation risk.
- **Well within the 20-file moratorium cap**; no `[mass-edit-allowed]` needed.
- Immediate affiliate path: each ends in DHM-prevention CTA → `/reviews` (the 84%-of-clicks money page).
- **Measurable in 4-6 weeks:** if these index and accrue GSC impressions like the existing drink guides, greenlight the rest of the drink gap (prosecco, margarita, cider, etc.), then move to the remedy long-tail (#2) and the ZBiotics/Cheers reviews (#3) — each as a separate ≤20-file wave.

**Success metric:** all 3 indexed within 2-3 weeks; impressions on "[drink] hangover" / "hangover from [drink]" within 6 weeks. If yes → finish drinks, then open remedy long-tail.
