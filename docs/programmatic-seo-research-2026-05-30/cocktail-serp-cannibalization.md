# Cocktail "[X] Hangover" — SERP Winnability & Cannibalization Analysis

**Date:** 2026-05-30
**Analyst:** Competitive / technical SEO research agent (the skeptical SERP + cannibalization lane)
**Scope:** Evaluate the "[cocktail] hangover" pSEO proposal (margarita, espresso martini, mojito, mimosa, piña colada, long island iced tea, bloody mary, vodka red bull, jägerbomb, aperol spritz, etc.) for DHM Guide — a low-authority YMYL Amazon-affiliate site (~50 visits/day) with a documented DCNI problem and 202 existing posts.

**Relationship to the sibling docs in this folder:** `cocktail-demand.md` (autocomplete demand) and `cocktail-uniqueness.md` (content-uniqueness / YMYL citability) both reach a *more bullish* conclusion than this doc — demand recommends ~13 cocktail pages + 2-3 category pages; uniqueness recommends ~11 standalone "DISTINCT" pages. **My mandate is the part neither fully priced: can a tiny low-authority site actually *win the SERP*, and does the page *cannibalize* what's already live?** Where I disagree with them, I say so and show why. Net: demand and uniqueness measure whether a page *deserves* to exist; this doc measures whether it can *rank and earn* on THIS domain. A page can pass both sibling tests and still be a bad build here.

---

## TL;DR (lead with the biggest risk)

**The single biggest competitive risk is structural and double-barreled:**

1. **AI Overviews + Reddit now eat exactly this class of informational SERP.** "Do mimosas give you a hangover?", "why does espresso martini wreck me", "worst cocktail for a hangover" are definitional / curiosity / listicle queries — precisely what Google answers inline with an AI Overview (zero-click) and backfills with Reddit threads. Tellingly, the demand doc found that **"reddit" appears INSIDE Google's own autocomplete** for nearly every high-demand term (`margarita hangover reddit`, `tequila hangover reddit`, `jägermeister hangover reddit`, `espresso martini hangover reddit`, `vodka redbull hangover reddit`, `aperol spritz hangover reddit`). That is direct evidence Google is steering these exact queries to forum results — the worst sign for a low-authority page hoping to rank above them. A page can be factually perfect and still earn ~0 clicks. **[EVIDENCE for the reddit-in-autocomplete signal: `cocktail-demand.md`; INFERENCE that this depresses low-DA CTR: high confidence.]**

2. **The site's own authority/indexation ceiling makes most of these pages dead-on-arrival.** The site has a documented DCNI problem, a DCNI-bucketing exercise was just run over **197 posts** (`docs/dcni-2026-04-29/`), a "DCNI Recovery Watchlist" dashboard was just provisioned (commit `328413e`), and a **mass-edit moratorium is in force** because prior mass edits *correlated with* DCNI growth. Layering net-new thin/templated informational cocktail pages onto a corpus Google already won't fully index, mid-recovery, is the wrong lever. **[EVIDENCE — repo.]**

**Combined verdict:** Low expected value, non-trivial downside, for THIS site, right now. **I concur with the folder's SYNTHESIS-RECOMMENDATION.md: defer cocktails; fix indexation first (Phase 0); pilot the beer/gin/rum spirit gap-fill (Phase 1) before any cocktail work.** If cocktails are ever built, the SERP-winnable AND cannibalization-clean subset is far smaller than the demand/uniqueness docs imply — realistically **2-3 pilot pages** (espresso martini, long island iced tea, ± vodka red bull), not 11-13.

**The honest tension to surface for synthesis:** the uniqueness doc is *right* that the caffeine-cluster drinks (espresso martini, vodka red bull, jägerbomb) are the most *defensible to write* (real CDC/FDA/NIAAA science, hard to duplicate a spirit guide). But "most defensible to write" ≠ "winnable to rank." Vodka red bull and jägerbomb sit on a topic with *genuine medical-authority competition* (the same CDC/FDA literature that makes them safe to write is published by sites that outrank us), plus heavy Reddit. So they are **safe but contested**. Espresso martini and LIIT are the sweet spot: distinct mechanism, no internal duplicate, AND less owned by medical authority. That nuance is this doc's main addition.

---

## ⚠️ Methodology & Its Limits (read before trusting the SERP verdicts)

Live SERP access was **not available this session** — same failure the demand doc hit.
- `WebSearch` returned **empty result sets** for every cocktail query attempted.
- Direct `WebFetch` of search HTML endpoints (DuckDuckGo/Bing) and of authority/lifestyle pages (Healthline, VinePair, Liquor.com) returned empty bodies or HTTP errors — outbound fetch is effectively blocked here. (Two Healthline URLs I tried returned hard **404s**, a useful reminder not to trust invented competitor URLs.)
- Therefore I **cannot present a scraped, ranked SERP listing**, and I do not invent one.

**The strongest live signal available this session was Google Autocomplete** (collected by the demand doc, archived in `cocktail_results.json` / `verify_results.json` / `verify2_results.json` / `merged.json`). I lean on it for the demand + reddit-steering evidence below, and label everything:
- **[EVIDENCE]** = verified from the repo or a sibling doc's archived data.
- **[INFERENCE]** = reasoned judgment from established SERP-behavior patterns (Jan-2026 cutoff), not a live scrape.

**Action item for whoever builds:** validate the 2-3 finalists with a real incognito Google search and/or a paid tool (Ahrefs/Semrush SERP overview) to confirm AIO presence, Reddit position, and incumbent authority before producing any page. Winnability confidence here is "moderate."

---

## 1. SERP Character & Winnability (per query)

**Dominant SERP forces for this query class [INFERENCE, high confidence, corroborated by autocomplete]:**
- **AI Overview** — hangover causation/prevention is health-adjacent + definitional → high AIO trigger rate; AIOs are the default zero-click outcome for "do X give you a hangover" / "why does X…" phrasing.
- **Reddit / forums** — corroborated directly: `<term> hangover reddit` is a live autocomplete completion for margarita/tequila, gin & tonic, jägermeister, vodka red bull, espresso martini, aperol spritz, sangria, negroni, bloody mary, and long island [EVIDENCE: `cocktail-demand.md`]. Google is actively surfacing forum results for these.
- **Established drinks/health publishers** — VinePair, Liquor.com, Thrillist, The Spruce Eats, EatingWell, Delish own the "worst cocktails for a hangover" roundup space; Healthline / GoodRx / Cleveland Clinic / Medical News Today own the medical "congeners / energy-drink+alcohol" space. DHM Guide sits below all of these and below Reddit.

**Demand basis [EVIDENCE — `cocktail-demand.md`, autocomplete STRICT counts, NOT search-volume estimates]:** there is no third-party volume tool in this research; the demand signal is Google Autocomplete completion counts. The two terms that surface even at the *category framing* level ("do margaritas give you a ___" and "do espresso martinis give you a ___" both autocomplete to "hangover") are margarita and espresso martini — i.e., the standout individual queries.

| # | Query | Demand (autocomplete STRICT / sibling tier) | Likely SERP character [INFERENCE] | Verdict |
|---|-------|---------------------------------------------|-----------------------------------|---------|
| 1 | **bloody mary hangover** | 28 — HIGH (highest on the list) | **Split intent**: overwhelmingly *"is it good FOR a hangover / cure"* (hair-of-the-dog) → AIO + Mayo/Cleveland/NHS authority + Reddit. | **Dominated** (authority + AIO own the "cure" answer) |
| 2 | **margarita hangover** | 13 name / ~28 +tequila — HIGH | AIO + drinks-lifestyle blogs (Liquor.com, Spruce Eats, RTD brands e.g. Cutwater) + Reddit. Highest-volume cause-intent term = most contested. | **Hard** (and overlaps tequila guide — §2) |
| 3 | **gin & tonic hangover** | 13 name / ~22 +gin — HIGH | Mixed cause/cure + "lighter hangover" angle; AIO + Reddit + the gin "clean spirit" discourse. | **Hard** (and uniqueness doc says it COLLAPSES into a gin guide — §2) |
| 4 | **jägerbomb hangover** | 13 — HIGH | Reddit + **genuine medical authority** (energy-drink+alcohol = CDC/FDA/Four-Loko literature) + AIO. | **Dominated** (real clinical lit owns it) |
| 5 | **vodka red bull hangover** | 8 — HIGH | Reddit + **genuine medical authority** (same AmED/CDC/FDA literature) + AIO. | **Dominated** (safe to write, hard to outrank) |
| 6 | **espresso martini hangover** | 6 — MEDIUM (+ strong trend) | Reddit-heavy ("wide awake drunk" crash is a classic experiential thread) + lifestyle blogs + likely AIO on caffeine-masking. Less owned by *medical* authority than #4/#5. | **Hard — best of the set** (see §3) |
| 7 | **mimosa hangover** | 6 — MEDIUM | Textbook question form ("do mimosas give you a hangover") → **AIO near-certain** + PAA; thin blog/forum beneath. | **Dominated** (AIO) + overlaps champagne guide (§2) |
| 8 | **sangria hangover** | 6 — MEDIUM | Cause intent; AIO + wine-headache content + Reddit. | **Hard (low value)** |
| 9 | **aperol spritz hangover** | 5 — MEDIUM (trending) | Trend-driven; lifestyle blogs + Reddit + AIO; "low ABV but sugar + sessionable" angle. | **Hard (low value)** |
| 10 | **mojito hangover** | 5 — MEDIUM | Lighter SERP; blogs + Reddit + possible AIO. | **Hard (low value)** + uniqueness doc says COLLAPSES → rum (§2) |
| 11 | **long island iced tea hangover** | 4 — BORDERLINE (but high reputation) | Reddit + "strongest cocktails" listicles + AIO. The "this drink destroys you" meme. | **Hard — second-best of the set** (no internal dup, distinct dose angle) |
| 12 | **worst cocktail for hangover** (category) | strong category autocomplete | **Roundup/listicle SERP** owned by VinePair/Thrillist/EatingWell/Delish + AIO synthesizing a ranked list. | **Dominated** (media listicles) + overlaps spread-out congener content (§2) |
| 13 | **piña colada hangover** | 1 — LOW | Thin SERP, near-zero demand. | **Do not build** (DCNI bait) |

**Winnability summary:**
- **Genuinely Winnable (clean low-authority win): ~0 of 13 outright.** None is an easy win — every high-demand term shows AIO and/or `reddit` in its own autocomplete.
- **Hard-but-possible with a genuinely distinctive structured answer:** **espresso martini, long island iced tea** (best two — distinct mechanism, no internal duplicate, less medical-authority competition). Then margarita (overlaps tequila), aperol spritz / sangria / mojito (low value).
- **Dominated / don't build for ranking reasons:** bloody mary (authority owns the "cure" answer), mimosa (AIO + champagne overlap), vodka red bull & jägerbomb (real medical authority), worst-cocktail roundup (media listicles), piña colada (no demand).

**Direct disagreement with the sibling docs, stated plainly:**
- **Bloody Mary** is the demand doc's #1 (28 suggestions) and the uniqueness doc's tier-1 "myth page." I rate it **Dominated** anyway: the intent is "*does it cure* a hangover," and the hair-of-the-dog "no, it doesn't" answer is exactly what an **AI Overview** states inline and what **Mayo/Cleveland Clinic/NHS** already own. A myth-debunk from a low-DA site is the easiest thing for an AIO to summarize without the click. Great page to *write*, poor page to *rank*. (Also a YMYL trap — see uniqueness doc's own caution about not recommending the practice.)
- **Vodka Red Bull / Jägerbomb** are the uniqueness doc's tier-1 "build first" picks (best YMYL safety). I agree they're the safest to *write* — but that safety comes *because* the topic has real CDC/FDA/NIAAA literature, which is **published by domains that outrank us**, plus heavy Reddit. Safe ≠ winnable. I'd demote both below espresso martini for *this* site.
- **Gin & Tonic** is a demand-doc HIGH (22) but a uniqueness-doc **COLLAPSES → gin guide**. The two siblings already conflict here; on SERP grounds I side with "don't build standalone" — it's a clear-spirit + sugary-mixer story a future gin guide owns, and the SERP is mixed-intent + Reddit.

---

## 2. Cannibalization / Duplication vs Existing Site Content

**Evidence-based from the repo. This is the strongest single objection, and it partially overrides the demand doc** (which prioritizes by search demand and under-weights internal overlap with already-live spirit guides).

### Existing drink/alcohol-type hangover guides already LIVE
[EVIDENCE — verified slugs/titles + congener-mention counts in `src/newblog/data/posts/`]

| Slug (live) | Title | What it already owns | Congener mentions |
|-------------|-------|----------------------|------------------:|
| `tequila-hangover-truth` | Does Tequila Give You Bad Hangovers? The Truth About Congeners | tequila + the "agave myth" — **margarita base** | **23** |
| `whiskey-hangover-why-it-happens-prevention-guide` | Why Whiskey Hangovers Are the Worst | whiskey — **old fashioned / manhattan / whiskey sour base** | 18 |
| `wine-hangover-guide` | Wine Hangover 101: Why Wine Causes the Worst Hangovers | wine / red-wine headache — **sangria base** | 16 |
| `vodka-hangover-why-it-happens-prevention-guide` | Why Vodka Hangovers Are Often Mild | vodka — **cosmo / moscow mule / vodka-cranberry base** | 13 |
| `rum-health-analysis-complete-spirits-impact-study-2025` | Rum Health Analysis (Spirits Impact) | rum (health angle) — **mojito / daiquiri / piña colada / rum-&-coke base** | 12 |
| `champagne-hangover-why-it-happens-prevention-guide` | Why Champagne Hangovers Hit Different | sparkling wine / carbonation — **mimosa / french 75 base** | 5 |
| `hard-seltzer-hangover-why-it-happens-prevention-guide` | Why Hard Seltzer Hangovers Sneak Up | hard seltzer | 7 |

Also: an **archived** (not live, body length 0) `archived/whiskey-vs-vodka-hangover.json` — "Whiskey vs Vodka: Which Causes Worse Hangovers?" — proves the site previously explored the "which is worse" intent.

**Two factual corrections to assumptions floating in the sibling docs:**
1. There is **no dedicated "congeners" post** and **no dedicated "worst alcohol for hangover" roundup** on the site. [EVIDENCE — slug scan returned NONE.] The "which drink is worst / congeners" material is **distributed across the spirit guides** (tequila 23×, whiskey 18×, wine 16×, vodka 13×). The uniqueness doc references `congeners-hangover-science-2025` and `mixing-different-types-of-alcohol-hangover` as existing posts — **those slugs do NOT exist in the repo.** The congener coverage is real but lives inside the spirit guides, not in standalone posts.
2. The uniqueness doc warns about overlap with `dhm-and-prosecco...` for mimosa — **that post does not exist either.** The real mimosa overlap is `champagne-hangover-why-it-happens-prevention-guide` (which already explains the CO2-acceleration mechanism and even mentions "mimosa" 4× in its body [EVIDENCE]).

### Cannibalization map (what to avoid, ranked by severity)

1. **"worst cocktail for hangover" roundup → overlaps the congener material spread across ALL spirit guides.** [EVIDENCE] No single dedicated post to collide with, but the "which drink wrecks you / congeners" intent is already told 5+ ways inside the spirit guides. A low-authority site spreading its thin ranking equity across yet another page on the same intent is self-defeating, and the SERP is media-listicle-owned anyway. **Do not build standalone.** Fold a cocktail angle into an existing spirit guide if wanted (mind the moratorium — §4).

2. **"margarita hangover" → overlaps `tequila-hangover-truth` (23 congener mentions, already debunks the agave myth, already mentions margarita).** [EVIDENCE] The uniqueness doc concedes this and says the margarita page must NOT lead with the tequila myth and must instead own "added sugar + triple sec + frozen/pitcher + salt rim." That's a *narrow* net-new surface (~600 words the doc admits) on the site's single most congener-dense post. High cannibalization risk for a "Hard"-to-win term. **Lean: fold into the tequila guide, don't build standalone.**

3. **"mimosa hangover" → overlaps `champagne-hangover-...` (already covers carbonation + mentions mimosa 4×).** [EVIDENCE] Net-new "OJ sugar + bottomless brunch" angle is thin, and the query is AIO-dominated. **Better as an internal section/anchor in the champagne post** than a new URL.

4. **gin & tonic / mojito / daiquiri / cosmo / moscow mule / old fashioned / manhattan / whiskey sour / rum & coke → each overlaps its base-spirit guide.** [EVIDENCE + the uniqueness doc agrees — it marks all of these **COLLAPSES → fold into spirit guide**.] These are clear/dark spirit + sugary-mixer stories the spirit guides own. **Do not build standalone.** (This is the demand doc's blind spot: gin & tonic ranks HIGH on demand but COLLAPSES on uniqueness AND overlaps a future gin guide.)

5. **Energy-drink cocktails (vodka red bull, jägerbomb) → no existing post, but they cannibalize *each other*** (same single caffeine-masking mechanism) and both lose to medical authority (§1).

### Posts with NO meaningful existing overlap (the only clean net-new candidates)
[EVIDENCE — nothing in the corpus targets these mechanisms]
- **espresso martini hangover** — caffeine + alcohol + the specific drink. Distinct mechanism, no existing post, less medical-authority competition than vodka red bull. **The cleanest pick.**
- **long island iced tea hangover** — 5 spirits, unusually high ethanol per glass disguised by flavor. Distinct dose angle, no existing post.
- **vodka red bull / jägerbomb** — clean of internal overlap, BUT lose on SERP authority (§1), so "clean" ≠ "build."

**Cannibalization verdict:** The demand doc's high-demand picks are disproportionately the **worst self-competition offenders** — bloody mary (YMYL/AIO), margarita (↔ tequila guide), gin & tonic (↔ future gin guide + COLLAPSES), mimosa (↔ champagne guide). Of everything proposed, only **espresso martini and long island iced tea** are simultaneously (a) clean of internal overlap, (b) genuinely distinct per the uniqueness doc, and (c) not owned by medical authority on the SERP. That three-way intersection — not raw demand — is the correct selection filter.

---

## 3. SERP-Feature Fit (snippet / PAA opportunities)

[INFERENCE — featured-snippet/PAA capture is achievable at low DA *when* the AIO doesn't fully absorb the query and the page is well-structured. For health-adjacent queries the AIO increasingly *replaces* the classic featured snippet, shrinking this lever. Validate per-term on a live SERP first.]

**Best snippet/PAA shape that is ALSO cannibalization-clean:**
- ⭐ **"why does espresso martini give me a hangover" / "do espresso martinis give you a hangover"** — clean mechanism (caffeine masks intoxication → over-drinking → crash + wrecked sleep), strong PAA/snippet shape, internal-overlap-free, and Google *category-completes* "do espresso martinis give you a ___" → "hangover" [EVIDENCE: demand doc]. **Single best snippet candidate that is also clean.**
- ⭐ **"why is a long island iced tea so bad for a hangover"** — definable structured answer (5 spirits = high ethanol per serving). Good PAA fit, no internal duplicate.
- ⚠️ **"do mimosas give you a hangover"** — perfect question form, but the MOST AIO-dominated (snippet likely *replaced* by AIO) AND duplicates the champagne post. Don't build standalone.
- ⚠️ **"does a bloody mary cure a hangover"** — strong question/PAA shape, but the answer is a myth-debunk that AIO + medical authority already own (§1). Skip for ranking.
- ⚠️ **"worst cocktail for hangover"** — listicle/snippet shape, media-owned + internal overlap. Skip.

**Reality check on the snippet lever [INFERENCE]:** For health/hangover queries Google increasingly serves an **AI Overview in place of** the classic featured snippet, and **FAQ rich results have been heavily curtailed since 2023** (Google now mostly restricts FAQ rich results to authoritative gov/health sites). So "we'll grab the snippet with FAQ schema at low DA" is a **weaker bet in this YMYL vertical** than in a non-health niche. Do not over-weight it in the revenue case.

---

## 4. Indexation Realism

[EVIDENCE — repo + sibling SYNTHESIS-RECOMMENDATION.md + `docs/dcni-2026-04-29/`]

The binding constraint on the entire proposal.

- **Documented DCNI problem, actively in recovery.** A DCNI-bucketing pass was just run over **197 posts** (`docs/dcni-2026-04-29/buckets.json|md`), classifying each SAVE/MERGE/REVIEW/DELETE, explicitly gated **"DO NOT DEPLOY until the moratorium expires (mid-July 2026) AND manual REVIEW sign-off."** A "DCNI Recovery Watchlist" PostHog dashboard was provisioned in commit `328413e`. [EVIDENCE]
- **Mass-edit moratorium in force** (issue #366, expires 2026-07-15): PRs modifying **>20 files** in `src/newblog/data/posts/` **FAIL CI** (`scripts/check-mass-edit.mjs`, `THRESHOLD = 20`), because prior mass edits (PRs #243/#246) *correlated with* DCNI growth via suspected recrawl waves. **[EVIDENCE]** **Honesty caveat (from SYNTHESIS-RECOMMENDATION.md):** that causal link is **Medium-confidence, NOT proven** — ~11 of the ~95 DCNI URLs are benign new-content indexing lag, affected URLs were low-traffic (the cost is *coverage potential*, not lost sessions), and rising Google traffic-share argues against it being the primary driver. So treat the moratorium as **cheap insurance**, not settled science — but the caution still points the same way: don't dump pages mid-recovery.
- **Corpus is already large relative to authority** (202 posts, ~50 PV/day), and the opportunity doc found ~50+ off-niche posts dragging the site-wide quality signal — i.e., crawl/index is already rationed and the right move is *pruning*, not adding.

**How many cocktail pages could realistically get indexed?** [INFERENCE grounded in the above]
- A 11-13-page cocktail batch (the demand/uniqueness recommendation) dropped onto a corpus mid-DCNI-recovery: realistically **a minority would index, slowly, and the batch would risk depressing the overall indexed ratio** by adding more "discovered-not-indexed" URLs and templated-content signals during a quality re-evaluation. **Expected incremental indexed *traffic* near-term: ~zero.**
- New-file *creation* of <20 files won't trip the >20-file guardrail mechanically (and the SYNTHESIS notes a separate `/pseo` dir would avoid the guard entirely), **but it runs against the moratorium's purpose** — avoiding recrawl waves that re-evaluate corpus quality. The spirit of the rule applies.

**Safe rollout cadence (concurs with SYNTHESIS-RECOMMENDATION.md's phasing):**
1. **Phase 0 first — fix the engine.** Pull fresh GSC data, fix existing indexation, prune off-niche bloat. Gate everything on existing indexation trending up. **No net-new pages until then.**
2. **Phase 1 is beer/gin/rum, NOT cocktails.** The proven, already-ranking spirit template family is lower-risk and lower-cannibalization than cocktails (and notably, building the **gin and rum** guides would *absorb* much of the cocktail demand the demand doc found — gin & tonic → gin guide; mojito/daiquiri/rum & coke/piña colada → rum guide — without spawning collapsing cocktail URLs). Ship as ONE ≤20-file batch; measure GSC 4-6 weeks.
3. **Cocktails are Phase 2 at the earliest, and only the 2-3 clean ones.** If (and only if) Phase 1 indexes AND earns impressions, pilot **espresso martini + long island iced tea** (± vodka red bull), each genuinely strong (≥1,200 words, unique mechanism, cited, internally linked to its spirit guide + `/reviews`), as a small wave. Wait 3-4 weeks, confirm GSC indexation, scale only on proof.
4. **Never bulk-edit existing posts** to cross-link a cocktail set (>20-file edits trip CI and risk a recrawl wave). Add internal links surgically, a few files at a time.
5. **Kill criterion (no sunk cost):** if the cocktail pilot sits in "Discovered/Crawled – currently not indexed" after 4-6 weeks, **abandon the cocktail program** — that's the authority ceiling answering the question.

---

## 5. Affiliate Intent (revenue honesty)

[EVIDENCE on funnel structure + INFERENCE on relative conversion. Concurs with SYNTHESIS-RECOMMENDATION.md's "low expected affiliate revenue per indexed page."]

- **Cocktail-hangover searchers are top/mid-funnel and largely non-commercial.** Intent is curiosity ("why did this drink wreck me") or harm-reduction *for a drink already consumed* — not buyer intent for a DHM supplement. [INFERENCE] The demand doc's intent split makes this worse for a chunk of the list: the **highest-demand term (bloody mary, 28) is a "cure" query**, and gin & tonic carries a big "cure/lighter hangover" slice — those searchers want a free remedy, not to buy a pill.
- **The path to `/reviews` (the affiliate page, confirmed live at `src/pages/Reviews.jsx`) is long and lossy:** cocktail page → realize they want prevention → internal link → reviews/product page → Amazon. Each hop sheds users. Compare to the site's **buyer-intent pages** (the many `*-review` / `*-vs-*` product-comparison posts, "does DHM work") where the searcher is already evaluating a purchase, and which the prior PostHog work shows drive ~84% of affiliate clicks. [EVIDENCE — funnel + buyer-intent corpus exist; INFERENCE — relative conversion.]
- **AIO/Reddit suppress the funnel at the source** (§1): even the informational traffic that *would* convert is reduced before the click. You'd funnel a fraction of an already-small, low-intent audience. [INFERENCE]
- **Net revenue read:** weight cocktail pages as **low expected affiliate revenue per indexed page** — below the existing spirit guides (which capture some "[spirit] hangover prevention" intent) and far below the buyer-intent review/comparison pages. **The revenue case does not offset the indexation cost + cannibalization risk.** Synthesis should NOT credit the cocktail program with material near-term affiliate upside; the beer/gin/rum gap-fill and the ZBiotics/Cheers review pages are both higher-ROI uses of the same effort.

---

## Bottom Line for Synthesis

1. **Biggest risk = AI Overviews + Reddit eating these SERPs (Google's own autocomplete steers nearly every high-demand cocktail term to `reddit`), on top of the site's DCNI/authority ceiling.** Pages can be correct and earn ~0 clicks/revenue. [EVIDENCE for reddit-steering + INFERENCE for CTR impact]
2. **Winnable cocktail queries for THIS site: effectively none outright.** The only build-worthy subset is the three-way intersection of *winnable-ish SERP × cannibalization-clean × genuinely distinct*: **espresso martini hangover, long island iced tea hangover** (± vodka red bull as a distant third). That is **2-3 pages, not the 11-13 the demand/uniqueness docs imply.**
3. **Where I disagree with the sibling docs (explicitly):**
   - **Bloody Mary** (demand #1, uniqueness tier-1) → I rate **Dominated**: "cure" intent owned by AIO + Mayo/Cleveland/NHS; great to write, poor to rank; plus YMYL caution.
   - **Vodka Red Bull / Jägerbomb** (uniqueness "build first") → safest to *write* but **contested to rank** (the CDC/FDA literature that makes them YMYL-safe is published by sites that outrank us) + heavy Reddit. Demote below espresso martini.
   - **Gin & Tonic** (demand HIGH) → don't build standalone; it COLLAPSES into a future gin guide (uniqueness agrees) and the SERP is mixed-intent + Reddit.
4. **Cannibalization is decisive:** the *high-demand* terms are the worst self-competition offenders — margarita ↔ tequila guide, mimosa ↔ champagne guide, gin & tonic ↔ future gin guide, "worst cocktail" ↔ congener material spread across all spirit guides. (Note: the uniqueness doc cites two non-existent posts — `congeners-hangover-science-2025` and `dhm-and-prosecco...`; the real overlaps are the spirit guides themselves.)
5. **Indexation reality:** don't add net-new pages while the corpus is mid-DCNI-recovery (197-post bucketing gated, watchlist live, moratorium THRESHOLD=20). The moratorium's causal basis is Medium-confidence, but the conclusion holds: pilot tiny, confirm GSC indexation, scale only on proof.
6. **Default recommendation: DEFER the cocktail pSEO program; do beer/gin/rum first.** Building the **gin and rum** spirit guides absorbs much of the cocktail demand (gin & tonic, mojito, daiquiri, rum & coke, piña colada all roll up into them) with lower cannibalization and a proven, already-ranking template — strictly better than spawning collapsing cocktail URLs. If cocktails ever happen, gate them behind Phase-0 indexation recovery + a successful spirit-gap pilot, and limit to espresso martini + LIIT.

**Confidence:** Cannibalization findings = **HIGH** (direct repo evidence, incl. correcting two non-existent-post references in the uniqueness doc). Indexation findings = **HIGH** (repo guardrails + DCNI bucketing + SYNTHESIS, with the Medium-confidence causal caveat noted). SERP-composition / winnability = **MODERATE** (reasoned inference + autocomplete reddit-steering evidence; live SERP scrape was blocked — validate the 2-3 finalists with a manual incognito Google check + a paid SERP tool before building anything).
