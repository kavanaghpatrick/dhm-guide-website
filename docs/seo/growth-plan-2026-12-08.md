# Growth Plan: Hill-Climbing Clicks and Affiliate Clicks

Date: 2026-12-08. Built by a 10-researcher workflow (GSC, PostHog, arcompare playbook, Amazon API, affiliate coverage, revival attribution, keyword gaps, conversion UX, technical SEO, monetization economics) plus synthesis, completeness critic, and simplicity filter.

## The story

What revived the site is simple: you shipped a lot of new pages and Google liked them. 92% of clicks since the Nov 28 turnaround come from pages that didn't exist in October, ranking fast in four patterns: "medication X and alcohol", "best liquor for no hangover", symptom pages, and "product A vs product B". The indexing pipeline ported from arcompare did its job.

The second story is the one that matters for money: the old money pages (dosage guide, timing guide, recovery drinks, /reviews, /compare) were demoted in mid-November, right when the mass-edit PRs landed, and never came back. Those few pages were where affiliate clicks came from. One honesty note on the size of that drop: the PostHog series behind "affiliate clicks fell from 15-32 to 2-9 a week" ran without the bot filter (the filtered query timed out), so the direction is confirmed by GSC's money-page declines but the magnitude isn't settled - the diagnosis step re-derives it from GSC page clicks. Either way, repairing those pages is worth more per click than anything else on this list, because that traffic actually buys. One hard rule on the repair: the trust-sweep language rules stay. Restore structure, depth, and schema - never the banned badge and fake-stat language.

The plan is now sequenced around the Dec 15 day-21 read, which everything downstream depends on and which must not be contaminated. Before Dec 15, only five things run: fix the dead Fuller Health listing (verified unbuyable today, shown at $59.99 on five money pages), diagnose the demoted pages, run the read-only index census (a 20-URL sample found most "zero impression" pages were simply never crawled - pruning on raw impressions would delete fine pages), spend 30-60 minutes confirming the /reviews product cards and mobile sticky CTA actually track and render (zero events ever recorded on surfaces that should carry half the mobile clicks - possibly a live revenue bug), and a 5-post pilot moving affiliate links from 80% deep in the article to the top, the way every proven converter on the site is built. Internal links, retitle pilots, the liver-cluster refresh, and the next content batch all wait until after the read.

What arcompare teaches, with receipts: indexation is the only proven pure-traffic lever; internal links measurably lift impressions; pages earn on their own clicks; a handful of pages produce half the money; and mass title/meta rewrites were tested three times and did nothing - so snippet work here is capped at small pre-registered pilots. Its live Amazon API check also proved dead listings silently eat clicks, which the Fuller Health find confirms on your own catalog; the cheap version of that protection (a weekly run of the link checker you already have) starts now, and the fuller API pipeline waits until the owner confirms the credential is actually licensed for dhm's Associates account. One number to watch honestly: daily impressions have slid about 48% from the Nov 30 peak. Re-read around Dec 22 before celebrating or scaling anything.

## Priorities (ranked)

### 1. Fix the dead Fuller Health listing today, then schedule the existing link checker weekly

- **Effort:** 1-2 hours, plus ~15 min to schedule the weekly check
- **Metric moved:** affiliate clicks: redirects a low-single-digit % of affiliate clicks from guaranteed-zero to earning; the weekly check caps future dead-link exposure at ~1 week instead of 7 months
- **Needs owner action:** no

**What:** B0CQN1SB8X (Fuller Health After Party) is 'Currently unavailable' per a live API check on Dec 8 but sits as product #7 in src/data/topProducts.json at $59.99 and appears in 5 posts (best-dhm-supplements, best-hangover-products-amazon, two dedicated comparison posts). Remove or mark unavailable, swap links to in-stock alternatives, re-verify. Then schedule a weekly read-only run of the existing scripts/check-affiliate-links.mjs --resolve - zero new code, and it would have caught this outage months ago.

**Why now:** Live Amazon Creators API call confirmed it today. Every click on this product earns zero commission and the displayed price is fiction on the best-converting pages. Pure deletion, fully verified, zero risk - the safest change on the list goes first.

### 2. Diagnose and repair the demoted money pages (surgical, trust-sweep preserved)

- **Effort:** 4-6 hours diagnosis plus targeted fixes; recovery timeline is weeks and partly out of your control
- **Metric moved:** clicks and affiliate clicks: honest +40-60 GSC clicks/28d and +5-8 affiliate clicks/week if positions partially recover; full recovery would be ~180 clicks/28d of the best-converting traffic on the site
- **Needs owner action:** no

**What:** Git-diff dhm-dosage-guide-2025.json, when-to-take-dhm-timing-guide-2025.json, best-hangover-recovery-drinks.json, best-liver-supplements.json, plus Reviews.modern.jsx and Compare.modern.jsx across the Nov mass-edit PRs (#462-464) and the revamp window; curl live prerendered HTML against pre-Nov versions (Pattern #11); run scripts/seo/gsc.py inspect and per-URL query pulls to see which queries demoted and when. Re-derive the affiliate-click before/after from GSC page clicks, since the PostHog series was bot-unfiltered. Repair means surgical restoration of whatever ranking-relevant element changed (headings, schema, word count, intro) - never a wholesale revert that reinstates banned trust-badge or fake-stat language. While in the /compare prerender path, copy the Product/ItemList JSON-LD from the /reviews branch of scripts/prerender-main-pages.js into the /compare branch (curl-verified gap, ~1 hour).

**Why now:** Four lenses independently found the same cliff: these pages lost ~180 GSC clicks/28d (dosage 100→22, timing 81→19, recovery-drinks 42→1), the demotion window matches the mass-edit PRs exactly, and GSC confirms the same URLs still rank for their queries but 5+ positions lower - demoted, not cannibalized. This loss exceeds everything the 570-page expansion has gained. Any URL-consolidation decision waits for January; don't plan it now.

### 3. Read-only index census of all 811 URLs, IndexNow catch-up today, and gate the Dec 15 read

- **Effort:** 1-2 hours (census half only; the IndexNow catch-up is one command)
- **Metric moved:** clicks: +10-25/month once discovered pages index at the cohort rate, plus it prevents wrongly pruning ~60-70 viable pages
- **Needs owner action:** no

**What:** Run python3 scripts/seo/gsc.py inspect over every sitemap URL (fits the 2,000/day quota), bucket by coverageState into a docs/seo/index-census CSV; include zbiotics-review in the run (zero impressions in 28 days on a 2,400/mo kd-0 query - find out if it's unindexed or canonicalized away). Today, run node scripts/seo/indexnow-submit.mjs --recent 8 (last ran Nov 26; the Dec 1 deploy was never submitted - that alone may explain some never-crawled pages) and resubmit the sitemap. Do NOT mass-touch content on undiscovered pages: Google discovering a 570-page drop over 3-6 weeks is normal. Re-census in 2 weeks and touch only pages still unknown then. Gate the Dec 15 pruning read on this census: only crawled-and-rejected pages count as failures.

**Why now:** A 20-URL sample found ~58% of zero-impression expansion pages were never crawled at all despite being in the live sitemap - roughly 60-70 pages. The planned 'zero impressions = STOP/prune' read would punish a discovery lag, not content failure. Indexed expansion pages average ~68 impressions each.

### 4. Real-browser check: do the /reviews product cards and mobile sticky CTA actually track and render?

- **Effort:** 30-60 min verification now; 1-2 hours property cleanup after Dec 15
- **Metric moved:** affiliate clicks: +1-3/week if the /reviews card or sticky bar turns out broken and gets fixed; otherwise a measurement unblock
- **Needs owner action:** no

**What:** Before Dec 15, 30-60 minutes: load /reviews in a real browser, click a ProductCardModern CTA, confirm affiliate_link_click arrives with the right placement - current code uses placement 'product_card' while all historical clicks logged 'product-card', and zero product_card events have ever fired. Confirm StickyMobileCTA (zero recorded interactions in 60 days despite mobile being ~half of affiliate clicks) actually renders; if it never shows, relax the show condition. Fix selectors in the global listener only - never add per-button onClick (double-count rule). After Dec 15, in the same files: make element_type/element_id/page_type always set in src/lib/posthog.js and src/hooks/useElementTracking.js (117 of 117 element_clicked events group to null), and add the canonical product_name map in src/hooks/useAffiliateTracking.js, keeping old property names for dashboard continuity.

**Why now:** This is a Pattern #15 situation: the best-converting page on the site may have silently broken tracking or a silently non-rendering CTA after the restyle. That's potentially a live revenue bug on a 51%-mobile click base, not an instrumentation nicety - and every future UX read depends on trustworthy properties.

### 5. Pilot moving affiliate links up: top 5 clicked expansion posts plus the timing-guide retrofit

- **Effort:** 1.5-2 hours pilot plus 30-min gate change; scale decision in 3-4 weeks
- **Metric moved:** affiliate clicks: honest +1-3/month from the pilot, scaling to +4-10/month if it proves out across all ~30 posts
- **Needs owner action:** no

**What:** The expansion template buries its 2 links at 74-86% content depth while the proven converters place the first link at 3-4%. Pilot on the top 5 expansion posts by GSC clicks plus copy the dosage_guide_top block pattern into when-to-take-dhm-timing-guide-2025.json (167 pv/60d, zero affiliate clicks ever - low risk, it copies a proven in-repo pattern). While touching each file, migrate any grandfathered amzn.to shortlinks to full tagged dp URLs per existing policy. Verify with node scripts/check-affiliate-links.mjs and tests/content-quality.spec.js; respect AFFILIATE_EXEMPT. Also make the 30-minute content-quality gate change now: future gated posts require first link within the first 30%, so the next expansion doesn't repeat the mistake. Measure affiliate_link_click on the pilot pages for 3-4 weeks, then scale to the remaining ~25 posts only if it moves.

**Why now:** PostHog scroll data: 112 of 133 affiliate clicks happen above 25% depth, and only ~1 in 4 engaged readers reaches 75%. But a 30-post bulk pass on an unproven template change is exactly what the pilot-first doctrine exists to prevent.

### 6. Weekly measurement ritual, the Dec 15 read, and dhm's own channel map

- **Effort:** 2-4 hours setup including the channel query, ~30 min/week recurring
- **Metric moved:** clicks indirectly: prevents crediting bot surges and optimizing dead inventory; the ignition screen redirects ~90% of would-be wasted optimization (66% vs 11% click probability above/below the line)
- **Needs owner action:** no

**What:** Clone arcompare's weekly loop: gsc.py export to docs/seo/gsc-queries-latest.csv, the ignition screen (≥20 impressions/week at position ≤12) to pick where effort lands, reads appended to docs/seo/reads-ledger.jsonl, plus a weekly indexation-coverage ratio (pages-with-impressions / pages-in-sitemap, seeded from priority 3's census) so eligibility regressions - the site's documented failure mode - never go unwatched again. Timebox the bot-fleet-tripwire port (from /Users/patrickkavanagh/arcompare-fable/scripts/seo/bot-fleet-tripwire.mjs, pointed at PostHog project 275753) to 1 hour; if it doesn't drop in cleanly, fall back to the manual PostHog-vs-GSC cross-check that already caught the July bot. Add a weekly cron for node scripts/seo/indexnow-submit.mjs --recent 8. First scheduled action: execute the Dec 15 day-21 read exactly as pre-registered, gated on the census, tracking three cohorts (new-page clicks, old-page recovery, per-pattern click rates). One-time addition: run the bot-filtered affiliate_link_click x entry-page x referrer join on dhm's PostHog data (method in arcompare's reports/amazon-8020-2026-10-02.md) to get dhm's own channel split and buys-per-entry by page class - this validates or re-ranks the Bing bet instead of assuming arcompare's 84%-non-Google shape transfers.

**Why now:** Every go/no-go downstream hangs on the Dec 15 read, and the site has been burned twice by unmeasured drift (the July 2026 bot surge contaminated a readout to ~92% bot exposures; the Nov 29 spike was partly the same fingerprint). The channel map is the one arcompare analysis the plan cited but never scheduled on dhm's own data.

### 7. After Dec 15: liver money-page refresh, then the internal-link push

- **Effort:** 4-5 hours total (refresh 2-3h, links 2h), after Dec 15
- **Metric moved:** clicks: +10-20/28d over 4-8 weeks if a share of the 166 cross onto page 1; the liver cluster is a 90-day play (pos 30-90 → 10-20 on the kd-6/13 heads) feeding the best-converting page on the site
- **Needs owner action:** no

**What:** Scheduled after the Dec 15 read so a sitewide link edit doesn't confound the one measurement everything depends on. Higher-value half first: refresh best-fatty-liver-supplements.json (kd 6, pos 30-50, the nearest-in winner on $6-CPC terrain) and best-liver-detox-supplements.json (kd 13) with current-year retitles, product boxes and comparison tables - links alone from pos 38-60 mostly move impressions; the refresh is what makes the low-kd subset reachable. Then add contextual links from the ~30 liver-adjacent posts (milk-thistle, nac, tudca, liver-pain slugs) to the three liver list pages, and feed the 166 new pages at positions 11-30 into scripts/add-hub-links.mjs / scripts/generate-related-posts.mjs so clicked pages link to same-cluster near-winners. Verify with scripts/check-broken-internal-links.mjs.

**Why now:** Internal-link dose is one of arcompare's three causally proven levers (placebo-clean, lifts impressions), the liver heads are ~60K/mo at the highest commercial value on the site, and best-liver-supplements converts at 40%+ when people reach it.

### 8. After Dec 15: a 5-page pre-registered retitle pilot, plus the two dhm product-review retitles

- **Effort:** 1.5-2 hours, after Dec 15
- **Metric moved:** clicks: honest +5-10/month from the pilot; more only if the read justifies scaling
- **Needs owner action:** no

**What:** Shrunk from 15 pages to 5: the two review pages with direct affiliate value (dhm1000-review, himalaya-partysmart-review) plus the 3 biggest-impression page-1 anomalies (theraflu-and-alcohol 823i pos 6.0, gaviscon-and-alcohol 654i, electrolit-vs-pedialyte 437i 0 clicks). Rewrite title + metaDescription to answer the dominant query, add a direct-answer first paragraph and FAQ schema where it fits, change nothing else, pre-register the read date in docs/seo/reads-ledger.jsonl, curl-verify prerendered output, resubmit via indexnow. In the same pass, do the minimal version of the 'dhm' head-term fix: retitle dhm1000-review and dhm-depot-review to lead with product names instead of bare 'DHM' (2 files). Scale to 15 anomaly pages, or to the sitewide dhm anchor consolidation, only if the day-14 read moves CTR and the Dec 15 read shows the head-term split persisting.

**Why now:** ~5,500 impressions/28d sit at page-1 positions with near-zero clicks - the only snippet profile that ever landed at arcompare. But arcompare also ran three retitle programs that were all null and Google rewrites 31% of titles, so this stays a pilot with a read date, not a program. Deferred past Dec 15 so it doesn't contaminate the cohort read.

### 9. Owner hour: affiliate program signups, rate verification, OneLink enable, Bing registration

- **Effort:** ~1 hour of owner signups and dashboard reads; implementation deferred
- **Metric moved:** revenue-per-click: provisionally 2-3x on the Double Wood click share and recovery of part of the 22% international leakage - single-digit dollars/quarter at today's base, but it multiplies everything else
- **Needs owner action:** yes

**What:** Owner applies at doublewoodsupplements.com/pages/affiliate-program (Impact) and zbioticsaffiliate.superfiliate.com, enables OneLink in the Associates dashboard for the 22% non-US click share, and does the bare Bing Webmaster Tools registration (15 min - starts Bing's indexing clock for free; no tooling port, revisit scripts only if Bing shows real clicks in 60 days). Verification gate: at signup, read the actual rates and terms inside each program dashboard and the real Amazon commission category/rate off Associates Central - the '10% Double Wood' and '1-3% Amazon' figures rest on single Dec 8 fetches with all external validators down, so the 2-3x multiplier is provisional until read from the dashboards. Same session: confirm whether the arcompare Creators API credential is licensed for dhm's Associates account and whether dhmguide-20 attribution actually works - the API price-refresh pipeline (the one genuinely new piece of the arcompare port) builds only after that confirmation. No dual-CTA or OneLink implementation code until traffic recovers enough that a 4-week PostHog comparison could detect a difference.

**Why now:** Double Wood products take ~18% of clicks and 22% of clicks are non-US earning exactly $0; applications take time to approve, so starting the clock now is rational even though implementation waits. These are rate multipliers that compound with every traffic win above.

### 10. Monetize the posts that are literally product reviews, plus the two high-traffic PostHog pages

- **Effort:** 1.5-2 hours
- **Metric moved:** affiliate clicks: +1-3/month immediately, more if the comparison posts' rankings improve
- **Needs owner action:** no

**What:** Add tagged dp links (ASINs from src/data/topProducts.json) to the ~10 true review/comparison posts with zero links (toniiq-ease review, double-wood review, double-wood-vs-toniiq, dhm-vs-milk-thistle, 6 X-vs-Y posts). Explicitly include the two top-7 human-traffic pages the GSC-impressions filter would miss: what-to-eat-before-drinking (89 pv/60d - one contextual ZBiotics/No Days Wasted inline CTA for pre-drinking intent) and alcohol-brain-health (78 pv/60d - milk thistle). Replace the 5 amazon.com/s search-results links (Good Morning Hangover Pills) with the dp link. Skip the ~10 'has impressions but no clicks' posts until they have clicks, and skip the other ~128 zero-link posts entirely (5 clicks and 3% of impressions combined).

**Why now:** Review pages with no product link are free money left out, and the two PostHog pages are top-7 human-traffic surfaces grep-verified to carry zero Amazon links. Everything else in the original 148-post pool stays untouched - the data says don't.

### 11. Homepage best-pick card

- **Effort:** 1-2 hours
- **Metric moved:** affiliate clicks: +1-3/month
- **Needs owner action:** no

**What:** The homepage is the #1 traffic page (111 pv/30d) with literally zero affiliate clicks. Add a compact best-pick card with an Amazon CTA above the fold on Home.modern.jsx, reusing the existing pick-card component from Reviews.modern.jsx and topProducts.json data, with honest 'what we would buy' framing - no banned badge language. One page, existing components, no new tracking handlers (global listener covers it).

**Why now:** The only conversion-ux opportunity the draft dropped entirely: highest-traffic page on the site, zero monetization, 1-2 hours of reuse-not-build.

### 12. After the Dec 15 read: one surgical batch of 10-15 pages from the already-gated ADMITS queue

- **Effort:** 8-12 hours, only after Dec 15
- **Metric moved:** clicks: +10-30/month initially, compounding as pages mature; the product-vs subset carries the highest affiliate intent
- **Needs owner action:** no

**What:** Filter docs/seo/prospector-queue.jsonl (159 pre-paid, SERP-gated rows) for in-niche, volume ≥2,000: ibuprofen-and-alcohol (18.1K/mo), tylenol-and-alcohol (12.1K), beef-liver-supplements (14.8K), plus product-vs gaps near zbiotics-vs-morning-recovery (the site's highest-CTR page at 7.1%). Build through the existing 3-file pipeline (posts/*.json + metadata/index.json + postRegistry.js), AFFILIATE_EXEMPT where medical, with the first-link-≤30% rule from priority 5 baked in. Aim the batch at whichever clusters the Dec 15 read says ignited.

**Why now:** The drug-and-alcohol pattern demonstrably ranks at positions 5-13 within weeks on this site, the queue is already paid for, and own-GSC-clicks is the only input that predicts ignition (rho +0.34 vs +0.03 for external volume). Gated on the read so it's a targeted bet, not a blind volume bet. (The zbiotics-review indexing check moved into priority 3's census.)

## Do not do

- Do not repair the demoted pages by reverting trust-sweep content. No Evidence-reviewed badges, citation-count chips, or unsourced efficacy numbers come back under any circumstances - restore structure, depth and schema, not the banned language.
- Do not run a mass title/meta rewrite wave. arcompare tested retitle programs three times with null or negative results and Google rewrites 31% of titles; snippet work is capped at the 5-page pre-registered pilot, scaling only on a positive day-14 read.
- Do not launch the next mass content expansion before the Dec 15 day-21 read, and do not run sitewide edits (internal links, anchor consolidation, retitles) in the days before it - they confound the one measurement everything else depends on.
- Do not prune or 301 'zero impression' pages based on raw GSC impressions. Most were never crawled by Google at all - only crawled-and-rejected pages from the index census count as failures.
- Do not mass-touch content on the 60-70 undiscovered pages to force crawling. Google discovering a 570-page drop over 3-6 weeks is normal; resubmit the sitemap, run IndexNow, re-census in 2 weeks, and touch only what's still unknown.
- Do not add affiliate links to the ~128 zero-link posts without traffic (5 clicks and 3% of impressions combined), or to the ~10 impressions-but-no-clicks posts until they have clicks.
- Do not 'fix' AFFILIATE_EXEMPT pages. breath-smells-like-alcohol-without-drinking is the #4 GSC clicker and correctly carries no links - the exemption system is working as designed on YMYL pages.
- Do not build the Amazon API price-refresh or nightly-check pipeline on the arcompare credential before the owner confirms in Associates Central that it is licensed for dhm's account and that dhmguide-20 attribution works. Until then the weekly check-affiliate-links.mjs --resolve run is the outage detector.
- Do not build the 3-product diversification blocks (the mega-ASIN hedge) now. Two ASINs carry ~1,150 post references, but observed outage rate is ~1 in 7 months; build the pilot only if the weekly link check flags Double Wood B074N712FM or No Days Wasted B0D4BWK6PH, and pre-agree the swap target for each now so an outage day isn't a planning day.
- Do not implement dual CTAs, direct-link fields, or the OneLink snippet until the programs' real rates are read from their dashboards and traffic recovers enough that a 4-week PostHog comparison could detect a difference.
- Do not chase No Days Wasted or Cheers direct affiliate programs yet. Both show only refer-a-friend programs; nodayswasted.co/pages/affiliate-program is a 404. That path is an owner partnership email, after the confirmed programs are live.
- Do not port Bing tooling or add it to the weekly ritual. The bare registration is 15 owner-minutes; revisit scripts only if Bing shows real clicks in 60 days.
- Do not trust unfiltered PostHog traffic or affiliate-click numbers. The Nov 29 'spike' and the headline affiliate-drop series both carry the known Chrome/Linux 1.00-pv scraper fingerprint risk; apply the behavioral filter and cross-check against GSC (the priority-2 diagnosis re-derives the drop from GSC page clicks).
- Do not commit or print Amazon API prices anywhere (24-hour retention rule), and never emit arcompare-20 tagged URLs on dhmguide pages.
- Do not add per-button onClick handlers to affiliate CTAs - the global listener in useAffiliateTracking.js already fires affiliate_link_click and a second handler double-counts.
- Do not declare the revival a success yet. Daily impressions have slid ~48% from the Nov 30 peak; re-read around Dec 22 before scaling anything on the strength of the surge.
- Do not let any of this trigger a Vercel cloud build. All deploys stay local prebuilt (TZ=UTC vercel build --prod, then vercel deploy --prebuilt --prod --archive=tgz); the weekly link check and any cron must be read-only jobs.

## Open questions

- What exactly demoted the money pages in mid-November? The timing matches the trust-sweep/mass-edit PRs (#462-464) but could also be a core update or the '2025' staleness signal - priority 2's diff-and-curl diagnosis answers this. Researchers also disagree on the dosage guide's current position (27 vs 17.3 vs query-level 6.9-7.8, likely different query mixes); re-pull during diagnosis.
- How big is the affiliate-click drop really? The 15-32 → 2-9/week series came from bot-unfiltered PostHog queries overlapping a known scraper window; priority 2 re-derives the before/after from GSC money-page clicks.
- Is the arcompare Creators API credential licensed for dhm's separate Associates account, and does commission attribution to dhmguide-20 actually work? The API accepted the tag, but the owner must confirm in Associates Central before any pipeline becomes load-bearing. Also: does dhm's store independently meet the Creators API eligibility bar, and should it apply for its own credentials?
- What are the actual commission rates - dhmguide-20's Amazon category rate, Double Wood's real terms on Impact, and ZBiotics' unpublished Superfiliate rate? All revenue math is provisional until the owner reads them off the dashboards at signup (priority 9's gate).
- Is the product_card vs product-card placement mismatch a tracking break or a render break, and why has StickyMobileCTA logged zero interactions in 60 days? Priority 4's real-browser check settles it. Related: why do /reviews CTR readings differ between researchers (54% on 63 pv vs 38% on 26 pv)?
- Will the new pages' impressions hold? Daily impressions are down ~48% from the Nov 30 peak - the Dec 15 read plus a re-read around Dec 22 answers this before any scaling decision.
- Why did zbiotics-review earn zero impressions in 28 days while sibling comparison pages earn clicks - unindexed, canonicalized away, or filtered? (2,400/mo kd-0 query at stake; now answered inside priority 3's census run.)
- Does arcompare's 84%-non-Google buy-entry shape hold on dhm? Priority 6's one-time channel-split query answers it and sets whether Bing ever deserves more than the 15-minute registration.

## Data-access caveats from the research pass

- Grok API: team credits exhausted - external validation of brand affiliate programs fell back to direct site fetches (monetization lens).
- Gemini CLI: broken ('client no longer supported') - same fallback.
- Google and DuckDuckGo web search: blocked by consent/CAPTCHA - brand-program findings (Double Wood 10%, ZBiotics portal, NDW/Cheers absence) rest solely on Dec 8 fetches of the brands' own pages.
- Amazon Associates dashboard: no API access - the commission rate, category, and real conversion rates behind all revenue math are unverified until the owner reads them off the dashboard (now an explicit gate in priority 9).
- PostHog: two HogQL queries timed out with the behavioral human-filter applied and were re-run unfiltered (the 47-vs-86 affiliate click series and the per-page click table may include bot clicks - now flagged in the narrative and re-derived from GSC in priority 2); element_clicked properties are all-null, so the 'sticky CTA never fires' finding is unverified until priority 4's check lands.
- GSC: data lags 2-3 days (windows end Dec 5) and query-level rows are heavily anonymized (query rows carry ~32 of 260 clicks), so striking-distance and query analyses understate reality; use the page dimension for click math.
- check-affiliate-links.mjs --resolve was not run in the coverage lens's pass, so the grandfathered amzn.to links' health is as-of their last verification (another lens did verify the top 5 ASINs live via the API); the weekly scheduled run in priority 1 closes this gap.
- Bing Webmaster Tools: no credentials exist for dhmguide.com - Bing/DDG traffic is entirely unmeasured today.
- Amazon Creators API credential storage on the arcompare side was found in ~/.zshrc (lines 156-158), but its licensing scope for dhm's Associates account was not verifiable from this machine - flagged as an owner question, not assumed.
