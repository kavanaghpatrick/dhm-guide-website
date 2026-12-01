# DHMGuide.com — Content Strategy & Roadmap

**Date:** 2026-07-11
**Data:** DataForSEO US keyword gap (CLEAN_gaps.json — 1,037 on-topic keywords we do NOT rank top-20 for), SUMMARY.json (165 ranked kws, 30 striking-distance), niche_competitors.json. Synthesized from 9 parallel analyst passes.
**Owner:** Strategy Lead
**Status:** Decision-ready

---

## 1. Executive Summary

### The core gap
We **own the DHM-specific long-tail** — "best dhm supplement" (pos 7), "when to take dhm" (pos 6), "can you take dhm daily" (pos 5), the Flyby / No Days Wasted / NusaPure brand-review cluster (pos 8-11) — but we are **invisible (pos None) on every high-volume commercial head the niche is actually built on:**

| Head cluster | Distinct-head volume | CPC | Our position |
|---|---|---|---|
| **Liver supplement** (buyer intent) | ~90k across distinct heads | **$3.36–$5.76** | None |
| **Hangover cure** (traffic head) | ~67k across distinct heads | $0.31–$1.30 | None |
| **Hangover pills** (category buyer) | ~12k distinct heads | **$2.25–$5.69** | None |

The liver cluster is the single biggest missed opportunity on the site: **highest search volume AND highest CPC** ($4–5.76 = the strongest buying signal in the entire dataset, 4–5x the hangover-cure CPC of ~$1).

### The strategic thesis
**This is a RANKING + MONETIZATION problem on content we already own — not a "write 90 new posts" problem.**

Three facts drive everything below:

1. **The content already exists and ranks nowhere.** We have a 2,970-word `liver-health-supplements-complete-guide` whose meta literally says "best liver supplements… DHM, milk thistle, NAC" — and it ranks pos None **with zero affiliate links in it.** Same story for the hangover-cure posts. The fix is *consolidate + retarget + monetize existing pages*, not net-new.

2. **We are fragmenting our own authority.** 197 posts sit in a flat pile. We publish 3 same-day duplicates for "hangover cure," two identical "Is DHM Safe?" titles, two "liver detox vs myths" posts. Multiple thin pages split link equity and confuse Google on which URL to rank. Consolidating these collapses fragmented signals onto one strong page each — a *days-not-months* win.

3. **We leave money on the table on pages that already rank.** Three review posts ranking pos 8-11 for buyer-intent brand terms (`no-days-wasted`, `nusapure`, `fuller-health`) have **0 in-body Amazon links.** Fixing that converts existing traffic *today*.

**The play, in order:** (A) Quick-win the striking-distance pages + plug the affiliate leaks [days]. (B) Consolidate the duplicate clusters via 301 redirects to concentrate authority [~1 week]. (C) Retarget the surviving canonicals + build the money pages toward the three commercial heads [weeks]. Format matters: commercial heads want **"Best X 2026" listicles with comparison tables + product cards + FAQ schema**, not our default 3,000-word essays.

> **Sequencing constraint:** The **mass-edit moratorium is active until 2026-07-15** (>20 file changes in `src/newblog/data/posts/` fails CI). Batch all `relatedPosts` rewiring into sub-20-file PRs, or wait until after 2026-07-15, or use the `[mass-edit-allowed]` escape hatch with rationale. Money-page and single-post edits are unaffected.

---

## 2. QUICK WINS (do first — no new content)

These are on-page edits to pages already ranking pos 4-20 or already-ranking pages leaking revenue. All ~9 post-JSON files → ships as one normal PR (under the moratorium's 20-file limit). Architecture note: **editing `post.title` in the JSON changes BOTH the H1 and the `<title>` tag in one edit** (highest-leverage per-page field). A content-refresh commit auto-bumps `dateModified` (git-date-derived) = free freshness signal.

| # | Page | Target keyword(s) | Volume | Action |
|---|---|---|---|---|
| QW1 | `no-days-wasted-dhm-review-analysis` (pos 8) | "no days wasted" (1,000) + pills/review/detox variants | **~1,487 combined** | **ADD in-body Amazon CTA (currently 0 = revenue leak)** + refresh commit (freshness) + lead title with "No Days Wasted Review 2026 — Worth It?" |
| QW2 | `flyby-recovery-review-2025` (pos 8-11) | "flyby pill/pills" (70/70), "flyby recovery" (90), "flyby tablets" (70), "flyby hangover pill" (50) | **~600 combined** | Already schema+affiliate healthy. Refresh commit + add H2/anchor for the pos-15-16 variants ("flyby tablets", "flyby hangover pill"). Nearly automatic top-3. |
| QW3 | `nusapure-dhm-review-analysis` (pos 8) | "nusapure review" (90) | 90 | **ADD in-body Amazon CTA (0 = leak)** + refresh commit |
| QW4 | `fuller-health-after-party-review-2025` (pos 11) | "fuller health" (70) + "after party pill/pills" (50/70) | ~190 | **ADD in-body Amazon CTA (0 = leak)** + add "after party pills" H2/anchor + refresh commit |
| QW5 | `dhm-japanese-raisin-tree-complete-guide` (pos 15/18) | "what is dhm supplement" (140), "dhm alcohol" (210) | ~350 | **Only target post missing FAQ schema (faq_items=0) AND 0 internal links.** Add 5-item `faq` array (triggers FAQPage rich result) + internal links to dosage/reviews/when-to-take + H1 tweak. Best pure-SEO structural win. |
| QW6 | `dhm1000-review-2025` (pos 13) | "dhm 1000" (110) | 110 | Post uses "DHM1000" (no space); query is typed "DHM 1000". Add spaced variant to H1/first-para/FAQ + refresh commit. |
| QW7 | `when-to-take-dhm-timing-guide-2025` (pos 6) | "when to take dhm" (50) | 50 | Add 2-3 internal-link anchors *pointing in* from high-authority DHM posts. Nudge to top-3. |
| QW8 | `can-you-take-dhm-every-day-long-term-guide-2025` (pos 5) | "can you take dhm daily" (50) | 50 | Ensure exact-match phrase in H1/FAQ + refresh commit. Closest-to-top-3 in the set. |

**Why QW1/QW3/QW4 are the top priority:** they fix ranking-adjacent *revenue* (0 affiliate links on buyer-intent pages that already rank), not just position. Highest single-action ROI on the site.

---

## 3. THE ROADMAP — next ~20 content pieces (prioritized)

**Scoring:** `revenue-intent (CPC) × volume × feasibility`. Commercial/affiliate pieces rank above pure-informational. **P0** = highest revenue-intent × already-have-supporting-content. **P1** = strong intent, more build. **P2** = reach/authority, lower direct revenue.

> **Key format rule:** Commercial heads (liver, pills) → **"Best X 2026" listicle + comparison table + product cards + FAQ schema.** Informational heads (cure) → **numbered how-to listicle + featured-snippet paragraph + FAQ schema.** Drop "2025" from all titles (it's 2026). Add a medical-reviewer byline for YMYL trust.

### TIER P0 — Commercial heads, content mostly exists (ship first)

**1. `/best-liver-supplements` — NEW MONEY PAGE (or reframed pillar) — "Best Liver Support Supplements 2026"** ⭐ HIGHEST ROI ON THE SITE
- **Cluster/volume:** liver health supplement (33,100/$3.64) + liver support supplement (18,100/$4.24) + liver supplement (14,800/$5.12) + best supplement for liver (8,100/$5.50-5.76). **~90k distinct-head volume, CPC $3.36-$5.76.**
- **Intent:** Commercial. **Format:** "Best X 2026" listicle + comparison table + product cards + FAQ.
- **Pillar:** LIVER SUPPORT hub (pillar page).
- **Build:** Retarget existing `liver-health-supplements-complete-guide-evidence-based-options-2025` (2,970w, already has FAQ) from "evidence-based options" framing → "Best Liver Supplements 2026" listicle. **Add affiliate product blocks (currently 0 links).** Honest multi-ingredient basket: DHM (alcohol angle), milk thistle, NAC, TUDCA, artichoke — DHM as *one lead pick*, not forced.
- **Internal links:** ← 8 existing liver spokes (dhm-vs-milk-thistle, nac-vs-dhm, liver-detox posts, fatty-liver cluster). → /reviews + /compare.
- **Editorial constraint:** honest positioning — DHM = alcohol-related liver protection; recommend what these buyers actually want or the page loses trust (and E-E-A-T).

**2. `/best-hangover-pills` — NEW MONEY-PAGE HUB — "Best Hangover Pills 2026"** ⭐ PERFECT PRODUCT FIT
- **Cluster/volume:** hangover pills (5,400/$4.58) + best/good pills for hangover (1,000×2/$3.55-5.12) + prevent hangover pills (720/$5.69) + anti hangover pills (880/$3.80). **~12k distinct-head volume, CPC $2.25-$5.69.**
- **Intent:** Transactional. **Format:** roundup listicle + comparison table + FAQ.
- **Pillar:** HANGOVER CURE hub (commercial spoke).
- **Build:** NET-NEW category page. DHM literally *is* the hangover pill — yet we rank None for the generic category while owning 24 branded review/comparison posts. This hub *ranks the products we already review*, with affiliate blocks, and interlinks the existing brand reviews.
- **Internal links:** ← all brand review posts (flyby, no-days-wasted, nusapure, dhm1000, etc.). → /reviews.

**3. Broaden `/reviews` (Reviews.modern.jsx) — retarget "hangover pills" + "best hangover cure" heads** ⭐ LOWEST-EFFORT / HIGHEST-ROI ON-PAGE
- **Cluster/volume:** hangover pills (5,400/$4.58) + best hangover pills/pills for hangover (1,000/$3.55-5.12). CPC $3.55-$5.69.
- **Intent:** Transactional. **Format:** on-page edit (H1/title/schema/body copy).
- **Build:** Page H1/title currently say only "Best DHM Supplements 2026" → invisible to the generic "hangover pills" head. It already has the exact machinery (comparison table, product cards, Best-For filters, affiliate CTAs). Broaden H1/title/body to also say "hangover pills / best hangover cure." Striking-distance brand pill terms (flyby pills pos 8, no days wasted pills pos 8) confirm we're close.

**4. Consolidate + retarget the HANGOVER CURE pillar — "How to Cure a Hangover (2026): What Actually Works"**
- **Cluster/volume:** hangover cure / cure a hangover (40,500/$0.98) + how to cure a hangover (14,800/$0.31) + best cure for a hangover (12,100/$1.30). **~67k distinct-head volume** (biggest single head in the file). Informational, low CPC → **top-of-funnel + internal-link engine**, not direct revenue.
- **Intent:** Informational. **Format:** numbered how-to listicle + featured-snippet "there is no magic cure, but…" paragraph + FAQ schema.
- **Pillar:** HANGOVER CURE hub (pillar page).
- **Build:** Consolidate 3 same-day duplicates into ONE canonical (`how-to-cure-a-hangover-complete-science-guide` = strongest, 2,716w; merge + 301 `how-to-get-rid-of-hangover-fast` and `how-to-get-over-hangover`). Add FAQ schema (missing). Lead with honest snippet-bait, funnel to /reviews + #2 pills hub + dosage calculator.
- **Internal links:** → /reviews, /best-hangover-pills, /dhm-dosage-calculator; ← symptom spokes.

**5. `/best-liver-detox-supplements` — "Best Liver Detox & Cleanse Supplements 2026"** (reframe existing myth-busting post)
- **Cluster/volume:** supplement for liver detox (9,900/$3.58) + liver cleanse supplement (9,900/$3.30) + best supplement to cleanse liver (3,600/$5.22). ~23k, **CPC $3.30-$5.22 (highest sub-cluster CPC).**
- **Intent:** Commercial. **Format:** "best X" listicle + table + FAQ.
- **Pillar:** LIVER SUPPORT hub (spoke).
- **Build:** `best-liver-detox-science-based-methods-vs-marketing-myths-2025` (2,316w) is framed as myth-busting with NO FAQ and NO products. Add product picks + FAQ schema. Keep the honest "detox is mostly marketing, BUT these have evidence" reframe — that's the E-E-A-T differentiator. (First absorb `advanced-liver-detox…` via 301 — see §5.)

### TIER P1 — Strong intent, more build

**6. "How to Prevent a Hangover (2026): The Science-Backed Method"** — info→affiliate bridge
- **Cluster/volume:** how to prevent a hangover (9,900/$0.71) + before-bed/night-before variants (~1,500). ~11k. **Pre-purchase intent = best info-to-affiliate funnel.**
- **Format:** how-to listicle ending in DHM product CTA. **Pillar:** HANGOVER CURE. No post owns the exact "how to prevent a hangover" H1 today (only oblique coverage). Retitle/create. → /reviews + dosage calculator.

**7. "Best Supplements for Fatty Liver 2026"** — monetize existing 3-post fatty-liver cluster
- **Cluster/volume:** best fatty liver supplement (4,400/$4.52) + best supplement for a fatty liver (4,400/$4.32) + fatty liver food supplement (4,400/$3.54). ~13k, CPC $2.10-$4.52.
- **Format:** condition+product hybrid listicle + table. **Pillar:** LIVER SUPPORT (spoke). We have deep fatty-liver topical authority (NAFLD, diet, disease guide) but zero commercial page to monetize it.

**8. "Best Milk Thistle Supplement for Liver 2026"** — buyer spoke
- **Cluster/volume:** milk thistle supplement liver (1,300/$4.32) + best milk thistle for liver (260-210/$3.94-3.97). ~2k, CPC ~$4. **Format:** buyer listicle. **Pillar:** LIVER SUPPORT (spoke). We have `dhm-vs-milk-thistle` (comparison) but no milk-thistle-focused *buyer* spoke.

**9. "Best Hangover Recovery Drinks 2026" (Pedialyte vs Gatorade vs Liquid IV vs DHM stack)** — zero coverage today
- **Cluster/volume:** hangover drink cure / drinks cure (2,400×2/$3.93-4.26). ~5k, **CPC $4.26 (high commercial).** **Format:** comparison listicle + table. **Pillar:** HANGOVER CURE (spoke). Competitor Upside owns this; we have NOTHING. Opens a new affiliate SKU category (electrolytes) + positions DHM+electrolyte stacking. → /reviews.

**10. Consolidate the "cure a hangover FAST" cluster into one canonical** — retitle to exact head
- **Cluster/volume:** how can i cure a hangover fast (12,100/$0.82) + how to cure a hangover quick/fast variants (~12k). **~24k combined.** Informational. **Format:** numbered "emergency 60-min protocol" listicle + snippet-target. **Pillar:** HANGOVER CURE. This is the surviving canonical after merging `how-to-get-rid-of-hangover-fast` into the pillar (#4) — retitle to the exact "how to cure a hangover fast" query and snippet-optimize the numbered list.

**11. HANGOVER SYMPTOM HUB — align + FAQ the 3 existing symptom posts** (headache + nausea + hangxiety)
- **Cluster/volume:** hangover headache (4,400 head/$0.49) + hangover nausea (3,600 head) + hangxiety (2,400+1,900). ~12k combined. Informational, high "I feel bad NOW" intent. **Format:** align each post's title to the exact head query + add FAQ schema + interlink into the cure hub. **Pillar:** HANGOVER CURE (spokes). We have `hangover-headache-fast-relief`, `hangover-nausea-complete-guide`, `hangxiety-complete-guide-2026` — rank for none; the lever is on-page alignment, not new posts.

**12. DHM CONSOLIDATION PILLAR — designate one canonical DHM page** — capture "dhm supplement" + "dihydromyricetin benefits"
- **Cluster/volume:** dhm supplement (2,900/$2.27) + dihydromyricetin benefits (210/**$10.73** — highest CPC in file). 75 DHM posts cannibalize each other so these sit outside top-20. **Format:** designate `dhm-japanese-raisin-tree-complete-guide` (or `dhm-science-explained`) as THE DHM pillar; point the DHM long-tail + brand-review matrix at it. **Pillar:** DHM hub. → /dhm-dosage-calculator (under-linked) + /reviews + /compare.

**13. `/best-hangover-cure` — commercial reframe money page** — "Best Hangover Cure 2026: Prevention + The Products That Work"
- **Cluster/volume:** rides the #4 head (~67k) but as a *conversion* page. Reframes "cure" → "prevention beats cure, here's what works," anchored on our /research 70%-reduction data + reviews comparison table. **Format:** commercial pillar. **Pillar:** HANGOVER CURE. **Rank #2 behind liver** (lower CPC than liver but huge reach). *Pilot-gate this behind #1's results.*

### TIER P2 — Reach/authority, lower direct revenue

**14. "Best NAC Supplement for Liver 2026"** — nac supplement for liver (390-1,300/$2.75-3.80). Buyer spoke, LIVER SUPPORT. We have `nac-vs-dhm` comparison; add a NAC buyer angle.

**15. BUYER-EDUCATION / TRUST post — "How to Spot an Underdosed or Proprietary-Blend Hangover Supplement"** — beats Cheers/ZBiotics at their own game. Low direct volume; high E-E-A-T value reinforcing the money roundups. **Pillar:** DHM / cross-hub.

**16. ACETALDEHYDE / ALDH / gut-liver-axis mechanism explainer** — the mechanism cluster ZBiotics owns. Authority/differentiation, low commercial. **Pillar:** DHM science.

**17. Money-page → pillar UP-LINKS** (not a post — structural). Add a "Deep-dive guides" section to `/reviews`, `/compare`, `/guide` linking UP to the 3-4 pillars. Money pages currently do NOT link into the blog hubs — wasting their (highest) authority. Completes the two-way hub loop.

**18. `relatedPosts` internal-link discipline pass** (structural, staged <20-file PRs). Every spoke → parent pillar first; every pillar → all its spokes; every pillar → money page. This is THE mechanism that concentrates authority. **Respect the moratorium** — stage or use escape hatch.

**19. ASIAN FLUSH — lift existing footprint (NOT a gap — a ranking problem)** — "asian flush" (18,100, we rank pos 60), "what is asian flush" (2,400, pos 31). **NOT in the gap file** (we already rank). Designate `complete-guide-asian-flush-comprehensive` as a 4th pillar + add 1-2 supporting spokes to pull pos 60 → top-20. High volume but low affiliate intent (informational, low CPC) → funnel to /reviews only. Lower priority than liver/cure.

**20. Dedicated single-product REVIEW pages for pos-8-11 brand terms** — "cheers hangover pills review" (110), + convert striking-distance winners (no days wasted pos 8, nusapure pos 8, zbiotics alternative pos 11) into dedicated review money pages. Cheap incremental affiliate lift; below the two new pillars.

---

## 4. HUB ARCHITECTURE

Three pillars (+ one optional). Posts live at `/never-hungover/:slug`; money pages at `/`, `/reviews`, `/guide`, `/research`, `/compare`, `/dhm-dosage-calculator`. **The mechanism = disciplined population of each post's `relatedPosts[]` array + in-body contextual links, NOT new code.** `NewBlogPost.jsx` already auto-injects a `/reviews` CTA at ~30% and end of every post — so the pillar→/reviews funnel is ALREADY WIRED; the gap is funnels to /compare, /guide, /dhm-dosage-calculator, and money-page→pillar up-links.

```
PILLAR 1 — LIVER SUPPORT SUPPLEMENTS  ★ HIGHEST CPC / HIGHEST PRIORITY
  Pillar page:  /best-liver-supplements  (reframed liver-health-supplements-complete-guide)
  Spokes:       best-liver-detox-supplements, best-fatty-liver-supplements,
                best-milk-thistle-supplement, best-nac-supplement-for-liver,
                dhm-vs-milk-thistle, nac-vs-dhm, fatty-liver cluster (3), liver-health guides
  Funnels to:   /reviews  +  /compare   (buyer intent → both)

PILLAR 2 — HANGOVER CURE  (top-of-funnel + internal-link engine)
  Pillar page:  how-to-cure-a-hangover (consolidated canonical)
  Commercial spoke: /best-hangover-pills  (NEW money hub)
  Spokes:       how-to-prevent-a-hangover, cure-a-hangover-fast (canonical),
                best-hangover-recovery-drinks, symptom hub (headache/nausea/hangxiety),
                viral-cures-tested, how-long-does-hangover-last, drink-specific hangovers
  Funnels to:   /reviews  +  /best-hangover-pills  +  /dhm-dosage-calculator

PILLAR 3 — DHM  (CONSOLIDATION — we already own this; stop cannibalizing)
  Pillar page:  dhm-japanese-raisin-tree-complete-guide  (designate canonical)
  Spokes:       dhm-dosage-guide, when-to-take-dhm, dhm-safety (consolidated),
                dhm-science-explained, dhm-supplement-stack, ALL brand reviews +
                flyby-vs-* / double-wood-vs-* comparison matrix (already pos 8-16)
  Funnels to:   /dhm-dosage-calculator (under-linked!)  +  /reviews  +  /compare

PILLAR 4 (optional) — ASIAN FLUSH  (existing-ranking lift, not a gap)
  Pillar page:  complete-guide-asian-flush-comprehensive  (pos 60 → top-20)
  Funnels to:   /reviews only  (low affiliate intent)
```

**Funnel rules (the actual work):**
1. **Spoke → Pillar:** each spoke's `relatedPosts` lists its parent pillar FIRST + one in-body contextual link to the pillar.
2. **Pillar → Spoke:** each pillar body links out to ALL its spokes (comprehensive coverage = topical-completeness signal).
3. **Pillar → Money page:** /reviews CTA auto-fires; ADD explicit body links from Liver + DHM pillars to /compare and /dhm-dosage-calculator.
4. **Money page → Pillar:** add "Deep-dive guides" section on /reviews, /compare, /guide (roadmap #17).

---

## 5. CONSOLIDATION — merge/redirect/expand instead of building new

Do this **before/alongside** the retargeting — it collapses fragmented ranking signals onto one strong page each. Fastest-to-rank move on the site.

### Merge + 301 redirect (P0 — highest leverage)
| Winner (keep + expand) | Merge & redirect in | Why |
|---|---|---|
| `how-to-cure-a-hangover-complete-science-guide` (2,716w) | `how-to-get-rid-of-hangover-fast` (2,712w), `how-to-get-over-hangover` (990w, thin) | 3 same-day dupes all targeting cure/get-rid/get-over. Collapse to one canonical for the 40.5k head. |
| `dhm-safety-complete-guide-2025` (4,200w) | `is-dhm-safe-science-behind-side-effects-2025` (1,731w — **duplicate title**), `ultimate-dhm-safety-guide-hub-2025` (621w, thin orphan) | Two identical "Is DHM Safe?" titles splitting the same query. |
| `best-liver-detox-science-based-methods-vs-marketing-myths-2025` (2,272w) | `advanced-liver-detox-science-vs-marketing-myths-2025` (3,059w) | Near-identical "Science vs Marketing Myths" framing. Frees the "best-liver-detox" URL to consolidate toward the liver cluster. |
| `music-festival-survival-dhm-2025` (2,341w) | `festival-season-survival-dhm-guide-concert-music-festival-recovery` (1,034w, thin) | Exact duplicate intent. One-file quick win. |

**Preserve (do NOT merge):** `how-long-does-hangover-last` (distinct duration intent), `viral-hangover-cures-tested-science-2025` (6,205w, distinct TikTok angle), `can-you-take-dhm-every-day` (pos-5 keyword — protect it), `when-to-take-dhm` (pos-6). The 6 spirit-specific hangover posts (wine/tequila/vodka/whiskey/champagne/hard-seltzer) each target a distinct "[spirit] hangover" keyword — legitimately differentiated, keep.

### Expand (not merge)
- `hard-seltzer-hangover…` (548w) → bring up to the ~1,800w spirit-cluster norm (only weak link in an otherwise legit set).
- `dhm-randomized-controlled-trials` (259w) → merge into `dhm-science-explained` or the /research page.

### Rein in (P2 — respect the moratorium; batch or wait)
- **Brand-vs-brand matrix (23 posts / 49k words):** consolidate sub-800w thinnest into parent brand reviews or /compare; canonicalize the rest to the /compare pillar to stop intra-matrix competition; **freeze new permutations.**
- **Persona/lifestyle cluster (25 posts / 75k words — invented intent, ~zero volume):** the single biggest block of authority-diluting dead weight. Prune/consolidate `salary-negotiation-dhm`, `greek-life-success-dhm`, `social-media-influencer-party-dhm`, the 11 near-duplicate professional-angle posts, etc. into a handful of real guides ("DHM for college students", "DHM for business travel"). Lower priority than Clusters 1-3.

---

## 6. What NOT to chase

**Off-audience / no product fit (high volume, wrong buyer — do NOT build):**
- **Pet/dog liver supplements** (~61-64k vol, "dog liver support supplement", CPC $3.00) — wrong audience, nothing to affiliate. SKIP.
- **Beef liver / cod liver oil / desiccated organ-meat** (~48k vol, carnivore/organ-meat intent) — off-core, poor fit vs DHM/alcohol buyers. Optional low-priority affiliate at best; do not prioritize.

**Absent or trivial in the on-topic gap (data-grounded — do NOT build as new content):**
- **Electrolytes/hydration** (1 keyword, 320 vol), **sober-up**, **BAC/blood-alcohol**, **IV/drip therapy** (~2,730/mo total) — absent or too small. The ONE exception is "hangover recovery drinks" (roadmap #9, $4.26 CPC) which is a genuine commercial spoke.
- **"Asian flush" as NEW content** — NOT in the gap file. It's an *existing-ranking* problem (pos 31-60), handled as a lift (#19), not a new build.

**Query variants, not content gaps (capture via FAQ/H2 inside the head posts, NOT separate posts):**
- "home hangover cure", "hangover remedy", "what is the cure for a hangover", "anthony bourdain hangover cure", "best way to cure a hangover", and the dozens of "how do you cure a hangover" phrasings — all share ONE Google SERP. Absorb as FAQ entries / H2s in the pillar. Do not write a post per variant.

**Format anti-pattern:** do NOT write more 3,000-word essays for commercial heads. Google's SERP for "best liver supplement" / "hangover pills" is "Best X 2026" *listicles with comparison tables*. Match the format or don't rank.

**Volume-inflation caveat:** raw cluster sums (955k "cure", 547k "liver") are inflated ~8-40x by near-duplicate phrasings sharing one SERP. All numbers in this doc are **de-duplicated distinct-head volumes** — the honest addressable figures.

---

## Appendix: Verification notes
- Gap heads, volumes, CPCs, and positions above were re-pulled directly from `CLEAN_gaps.json` / `SUMMARY.json` and match the analyst findings.
- **Confirmed revenue leaks (0 `amzn.to` links):** `no-days-wasted-dhm-review-analysis`, `nusapure-dhm-review-analysis`, `fuller-health-after-party-review-2025`, AND `liver-health-supplements-complete-guide-evidence-based-options-2025` (the flagship liver post whose meta already says "best liver supplements"). `flyby-recovery-review-2025` = 7 links (healthy — the exception).
- **Confirmed "asian flush" is absent from the gap file** — validating it as a ranking-lift, not a content gap.
- All 16 pillar/consolidation candidate slugs verified to exist on disk.
