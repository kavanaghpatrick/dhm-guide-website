# CLAUDE.md - DHM Guide Website Development

## 🧘 SIMPLICITY FIRST - THE PRIME DIRECTIVE

### When facing ANY problem, ALWAYS ask in this order:
1. **"What can I DELETE to fix this?"** - Remove the cause, not add a bandaid
2. **"What existing code already does this?"** - Reuse before creating
3. **"Can I fix this by changing 1 line?"** - Smallest change that works
4. **"Is the problem a missing simple thing?"** - Often it's a typo or wrong parameter

### The Most Impactful Rule:
**"Every bug is an opportunity to DELETE code, not add it."**

When encountering issues:
- First, look for what unnecessary code is CAUSING the problem
- Second, find what we ALREADY HAVE that solves it
- Last resort, add the MINIMUM new code possible

### The Simplicity Test (Ask Before ANY Implementation):
1. **What existing code am I NOT using that could solve this?**
2. **What can I DELETE instead of adding?**
3. **Can I explain this fix in one sentence?**
4. **Will this fix create new edge cases?** (If yes, find a simpler approach)

---

## 🚀 COMPLETE DEVELOPMENT WORKFLOW (FOLLOW EXACTLY)

### The Proven Process:
```
1. Research (parallel Task agents - 3-6 minimum)
2. Create PRD/Plan with clear goals
3. External Validation (Grok API + Gemini CLI in parallel)
4. Simplicity Filter (reject 70-90% of complexity)
5. Update Plan based on filtered feedback
6. Implement (code or content changes)
7. Code Review (Grok API for critical issues)
8. Apply Filtered Fixes (only crashes, security, data loss)
9. Test & Deploy
10. Document learnings in this CLAUDE.md
```

### Step-by-Step Breakdown:

#### 1. Research Phase (MANDATORY PARALLEL EXECUTION)
**ALWAYS launch 3-6 parallel Task agents** - never sequential research

**Example - SEO Optimization**:
```
Task 1: Analyze current Google Search Console issues
Task 2: Review competitor SEO strategies
Task 3: Identify technical SEO problems in codebase
Task 4: Research best practices for health content SEO
Task 5: Check internal linking patterns
```

**Example - Feature Implementation**:
```
Task 1: Search existing component patterns
Task 2: Research Vue.js/Vite best practices for feature
Task 3: Analyze performance impact
Task 4: Review accessibility requirements
```

#### 2. Create PRD/Plan
Write clear, actionable plan with:
- **Problem statement** - What needs fixing and why
- **Current state** - Data showing the issue
- **Proposed solution** - Specific, measurable actions
- **Expected outcome** - Realistic impact estimates
- **Time estimate** - Honest, not padded

#### 3. External Validation (Grok + Gemini)
**Run BOTH in parallel** for cross-validation:

**Grok API (Technical/Pragmatic Review):**
```bash
python3 << 'EOF'
import json, subprocess, os
request = {
    "messages": [
        {"role": "system", "content": "You are a pragmatic technical reviewer. Focus on: 1) Is this over-engineered? 2) What can be cut? 3) What's the 80/20 fix?"},
        {"role": "user", "content": "[Your PRD/Plan content]"}
    ],
    "model": "grok-4",
    "temperature": 0
}
result = subprocess.run(
    ["curl", "-s", "-X", "POST", "https://api.x.ai/v1/chat/completions",
     "-H", f"Authorization: Bearer {os.environ.get('GROK_API_KEY')}",
     "-H", "Content-Type: application/json",
     "-d", json.dumps(request)],
    capture_output=True, text=True
)
response = json.loads(result.stdout)
print(response['choices'][0]['message']['content'])
EOF
```

**Gemini CLI (Completeness/Strategic Review):**
```bash
gemini --prompt "Review this plan for: 1) Missing details? 2) Realistic expectations? 3) Better approaches? [Your PRD/Plan]"
```

#### 4. Simplicity Filter (THE CRITICAL STEP)
**After receiving Grok + Gemini feedback, filter through these questions:**

**✅ ACCEPT feedback that:**
- Fixes bugs, security vulnerabilities, or crashes
- Prevents common failure cases
- Adds essential missing functionality
- Improves UX with minimal code
- Makes time estimates more realistic

**❌ REJECT feedback that:**
- Adds "nice to have" features
- Suggests enterprise patterns for simple sites
- Introduces abstraction "for future flexibility"
- Adds complex error handling for rare cases
- Suggests performance optimization before problems exist
- Extends timeline >2 weeks from original estimate
- Adds dependencies that don't save >4 hours of work

**The 4 Core Questions (MANDATORY):**
1. **"Does this solve a problem we actually have?"** (Not might have)
2. **"Can we ship without this?"** (If yes, skip it)
3. **"Is there a 10x simpler solution?"** (Usually yes)
4. **"Does this add more than 20 lines of code?"** (If yes, very suspicious)

#### 5. Update Plan Based on Filtered Feedback
- Document what was accepted and WHY
- Document what was rejected and WHY
- Create simplified version (typically 70-90% scope reduction)
- Reset expectations to realistic outcomes

#### 6. Implementation
**For Code Changes:**
- Create branch before risky changes
- Make smallest possible change that works
- Test locally before committing
- Follow existing patterns in codebase

**For Content/SEO Changes:**
- Update one aspect at a time (titles OR metas OR structure)
- Deploy to preview environment first
- Verify in Google Search Console tools
- Submit for reindexing if needed

#### 7. Code Review (Grok API)
**After implementation, get technical review:**
```bash
python3 << 'EOF'
import json, subprocess, os
with open('changed-file.js', 'r') as f:
    code = f.read()
request = {
    "messages": [
        {"role": "system", "content": "Focus on CRITICAL issues only: crashes, security, data loss. Ignore style, minor optimizations, and nice-to-haves."},
        {"role": "user", "content": f"Review this code:\\n{code}"}
    ],
    "model": "grok-4",
    "temperature": 0
}
# [curl command to Grok API]
EOF
```

#### 8. Apply Filtered Fixes
**ONLY implement fixes that prevent:**
- Application crashes
- Security vulnerabilities
- Data loss or corruption
- Common user-facing failures

**IGNORE suggestions for:**
- Type improvements (unless causing bugs)
- Code style changes
- Performance optimization (unless users complaining)
- Elaborate error handling
- Additional features

#### 9. Test & Deploy
- Run relevant tests locally (`npm run build` runs the dist tests too)
- Test 3-5 real scenarios on a local build (Vercel no longer builds previews)
- Merge, then deploy to production with `scripts/vercel/deploy-prebuilt.sh` (merging alone changes nothing live)
- Monitor for issues

#### 10. Document Learnings
**Add to this CLAUDE.md:**
- What worked well
- What was over-engineered initially
- How simplicity filter saved time
- New patterns discovered

---

## 🛡️ SIMPLICITY ENFORCEMENT EXAMPLES

### Real Patterns from This Project:
```
❌ BAD: Issue #30 - Create 154 custom hero images (2-3 hours)
✅ GOOD: Issue #30 - Remove hero image references (1 hour)
LESSON: Question the requirement before solving it

❌ BAD: Issue #31 - Expand all 9 thin content posts (3-5 hours)
✅ GOOD: Issue #31 - Pilot 2-3 posts, measure, then decide (1.5 hours)
LESSON: Data-driven pilots beat comprehensive planning

❌ BAD: Issue #33 - Custom meta descriptions for all 48 posts (4-8 hours)
✅ GOOD: Issue #33 - Top 10 custom + template rest (2.5 hours)
LESSON: 80/20 rule delivers same value in 1/3 the time

❌ BAD: Issue #34 - Create master tracking issue (60-80 hours overhead)
✅ GOOD: Issue #34 - Use GitHub Milestone (0 hours overhead)
LESSON: Use platform features instead of custom solutions
```

---

## 📁 DHM Guide Specific Context

### Content Strategy
- **Health content compliance** - Always verify medical claims against research
- **SEO-first approach** - Every change should consider search impact
- **User journey optimization** - Focus on conversion paths and user experience
- **Performance monitoring** - Track Core Web Vitals and loading times

### Technical Stack
- **Framework**: Vite + React + Tailwind CSS
- **Deployment**: Vercel, local prebuilt uploads only. `vercel.json` has `"ignoreCommand": "exit 0"`, so Vercel never builds from git (no production or preview builds; its builders bill by the minute). After merging to main, run `scripts/vercel/deploy-prebuilt.sh` (`--dry-run` to build and check without uploading). Never remove the ignoreCommand; `src/lib/__tests__/vercel-no-cloud-builds.test.js` guards it.
- **Analytics**: PostHog (primary), GA4, Vercel Speed Insights
- **CMS**: JSON-based blog posts in `/src/newblog/data/posts/`

### Analytics Stack (PostHog)
- **Dashboard**: https://us.posthog.com
- **Proxy**: `/ingest` → PostHog (bypasses ad blockers)
- **API Key**: `POSTHOG_PERSONAL_API_KEY` in ~/.zshrc

**Key Files:**
- `src/lib/posthog.js` - Initialization + tracking functions
- `src/hooks/useAffiliateTracking.js` - Amazon link clicks
- `src/hooks/useScrollTracking.js` - Scroll depth (25/50/75/90%)
- `src/hooks/useElementTracking.js` - CTAs, product cards, internal links
- `src/hooks/useEngagementTracking.js` - Time on page, rage clicks, copy

**Events Tracked:**
| Event | Purpose |
|-------|---------|
| `affiliate_link_click` | Amazon conversions |
| `scroll_depth_milestone` | Content engagement |
| `element_clicked` | UI interactions |
| `time_on_page_milestone` | Engagement depth |
| `rage_click_detected` | UX problems |

**Query Helper:**
```bash
./scripts/posthog-query.sh events     # Event counts
./scripts/posthog-query.sh affiliate  # Affiliate clicks
./scripts/posthog-query.sh scroll     # Scroll data
```

### SEO Priorities
1. **Indexability**: Ensure Google can crawl and index all pages
2. **Page Speed**: Sub-3 second loads, Core Web Vitals optimization
3. **Mobile First**: Responsive design, mobile CTR optimization
4. **Rich Snippets**: FAQ schema, structured data
5. **Internal Linking**: Topic clusters, hub architecture

### Common SEO Pitfalls to Avoid
- ❌ Canonical tags injected via JavaScript (move to server-side)
- ❌ Hero image 404 errors affecting Core Web Vitals
- ❌ Meta descriptions >160 chars truncated in desktop SERPs
- ❌ Redirect chains and soft 404s blocking indexing
- ❌ Thin content <1,000 words preventing ranking

---

## 🎯 Quick Command Reference

### Research (Parallel Task Agents)
```bash
# Always launch 3-6 parallel tasks
# Use Task tool with subagent_type="Explore" for codebase questions
# Use Task tool with subagent_type="general-purpose" for complex analysis
```

### Grok API Review
```bash
# Use Python for proper JSON escaping
python3 << 'EOF'
import json, subprocess, os
# [See Step 3 above for full example]
EOF
```

### Gemini CLI Review
```bash
gemini --prompt "Your question here"
```

### Git Workflow
```bash
# Create branch before risky changes
git checkout -b fix/issue-description

# Commit with clear message
git commit -m "Fix: [problem] by [solution] (closes #XX)"

# Push and create PR
git push origin fix/issue-description
gh pr create --title "Fix: [description]" --body "[details]"
```

### Production Deploy (local prebuilt, Vercel never builds)
```bash
# After the PR is merged to main:
scripts/vercel/deploy-prebuilt.sh --dry-run   # builds origin/main in a temp worktree + preflights
scripts/vercel/deploy-prebuilt.sh             # same, then vercel deploy --prebuilt --prod --archive=tgz
# Dry-run a PR branch before merging:
DEPLOY_REF=origin/branch-name scripts/vercel/deploy-prebuilt.sh --dry-run
# Regression watch: any git-sourced deployment that is not CANCELED means Vercel built something.
```

---

## 📋 Proven Patterns from Real Work

### Pattern 1: External AI Validation Prevents Over-Engineering
**What we learned:** Creating a comprehensive PRD without external review led to 60-80 hours of planned work. After Grok + Gemini + Simplicity Filter, we cut it to 12-20 hours while preserving 100% of core value.

**Application:** ALWAYS validate plans with external AIs before implementing.

### Pattern 2: Question Requirements Before Solving
**What we learned:** Issue #30 assumed hero images were required and planned to create them. Both Grok and Gemini asked "Why do you need hero images?" Removing references took 1 hour vs 2-3 hours to create images.

**Application:** Ask "Can we delete this requirement?" before building solutions.

### Pattern 3: Pilot Before Scaling
**What we learned:** Issue #31 planned to expand all 9 thin content posts. Without traffic data, we don't know which are worth expanding. Pilot 2-3, measure 4-6 weeks, then scale winners.

**Application:** Data-driven pilots beat comprehensive upfront work.

### Pattern 4: 80/20 Rule for Content Work
**What we learned:** Issue #33 planned custom meta descriptions for 48 posts. Top 10 by traffic = 80% of value. Template the rest.

**Application:** Prioritize by impact, use templates for long tail.

### Pattern 5: Platform Features Beat Custom Solutions
**What we learned:** Issue #34 created elaborate master tracking issue. This duplicated sub-issues and created 6-location update burden. GitHub Milestones solve this natively.

**Application:** Check if platform has built-in solution before building custom.

### Pattern 6: Pure Deletion Is the Safest Change (Issue #29)
**What we learned:** Issue #29 had an overly aggressive redirect rule blocking 16 comparison posts from Google indexing. The fix was pure deletion - removed 5 lines from vercel.json. No new code added, no complexity introduced. External validation (Gemini) confirmed zero critical issues. Actual time: 35 minutes (matched estimate).

**Application:**
- When debugging, ask "What can I DELETE?" before adding fixes
- Pure deletion changes have near-zero risk (no crashes, no security issues, no new edge cases)
- Question original decisions - the redirect was solving a non-existent problem
- Deletion is faster to implement AND review than addition

**Key insight:** The safest code change is removing unnecessary code. This had 100% success rate with zero risk.

### Pattern 7: Trust Existing Code - Check Before Building (Issue #30)
**What we learned:** Issue #30 needed to remove 40 missing hero image references. ULTRATHINK research revealed components ALREADY handled null images gracefully (line 822: `{post.image && ...}`). Zero code changes needed - just updated 40 JSON files to `"image": null`. Actual time: 45 minutes (25% faster than 1 hour estimate).

**Application:**
- ALWAYS research existing code behavior before implementing fixes
- Modern components often handle edge cases you don't expect
- Data changes are safer than code changes (no crashes, easy rollback)
- Question the scope: "Do we need to add anything, or just change data?"

**Key insight:** The best code fix is realizing you don't need to write code. Components already handled the edge case perfectly.

**Hidden Discovery:** Found 8 posts with malformed `image` field (dictionaries instead of strings) causing prerendering errors. Filed as separate issue - demonstrates value of ULTRATHINK deep analysis.

### Pattern 8: ULTRATHINK Uncovers Hidden Value (Issue #38)
**What we learned:** Issue #38 was a bug discovered during Issue #30's ULTRATHINK analysis. 8 posts had `image` as dict instead of string. ULTRATHINK research revealed 2 had extractable nested paths, 6 needed null. Actual time: 10 minutes (33% faster than 15-min estimate).

**Application:**
- ULTRATHINK research reveals opportunities others miss
- Not all malformed data is the same - some contains extractable value
- Verify file existence before extraction (women-hangover-hero.webp existed)
- Quick wins compound: Found during #30, fixed in 10 minutes as #38

**Key insight:** ULTRATHINK deep analysis finds bugs AND solutions in a single pass. Found the bug, analyzed all 8 cases, determined which had value to extract vs discard.

**Efficiency gain:** Build errors: 8 → 0. Posts working: 161 → 169 (100% success rate).

### Pattern #9: Data Trumps Assumptions - Validate with Real Traffic Before Content Work
**What we learned:** Content optimization tasks (expanding posts, fixing metas, adding FAQs) often assume all items in a list need equal attention. Traffic data reveals power law distribution: top 10-20% of content drives 80-90% of traffic.

**Application:**
- ALWAYS check GSC/analytics data BEFORE starting bulk content work
- Tier by traffic: High (fix first), Medium (template/defer), Low (skip entirely)
- Content with 0 impressions = redirect/delete, don't optimize
- Power law distribution: 1 item can represent 30-40% of total traffic
- Pilot approach: Fix top performer, measure 4-6 weeks, scale only if ROI proven

**Key insight:** Bulk content tasks hide extreme value concentration. Check data first to avoid wasting 60-99% of effort on items with minimal traffic.

**How to apply:**
1. Export GSC data for all items (impressions, clicks, position)
2. Sort by impressions descending
3. Calculate cumulative % of traffic
4. Fix only items representing meaningful traffic (typically top 10-20%)
5. Skip/defer items with <5% of total traffic

### Pattern #10: Dead Code Costs More Than Disk Space (Issue #32)
**What we learned:** Dead code's real cost isn't storage - it's analysis paralysis. The `public/_redirects` file (264 lines, 28KB) was copied to production but completely ignored by Vercel. This caused 4+ hours of ULTRATHINK investigation, 66KB of documentation, and confusion about which redirect system was active.

**The Hidden Costs:**
1. **Analysis Paralysis** - 10 parallel agents spent hours investigating rules that never executed
2. **False Debugging** - Attributed 46 GSC failures to inactive code (actual cause: Issue #29)
3. **Maintenance Burden** - Developers might update files that have zero effect
4. **Architecture Confusion** - Two redirect systems (vercel.json active, _redirects ignored)

**Application:**
- When changing platforms (Netlify → Vercel), audit and DELETE platform-specific files immediately
- Don't create "fallback" configurations for platforms that don't support fallbacks
- Verify code is actually EXECUTED, not just copied to production
- Test that config files work before assuming they do
- Use ULTRATHINK verification (10+ agents) before concluding code is dead

**Evidence of Dead Code:**
- Vercel official docs: "Does NOT support Netlify _redirects format"
- Live testing: 0 of 6 redirect rules worked from _redirects
- File existed in dist/ but Vercel never read it
- Generator script created 262 redundant individual rules (all caught by 1 wildcard)

**Key insight:** Dead code creates a false sense of backup. The `_redirects` file was added as "Netlify/Vercel fallback" but Vercel has no fallback support. This wasted more time investigating than the original problem.

**Resolution:** Deleted 329 lines (264 + 65 generator script). Clarified vercel.json is single source of truth.

**How to prevent:**
1. Research platform capabilities BEFORE creating "fallback" configs
2. Test that backup systems actually work
3. Delete platform-specific code immediately after migration
4. Don't gitignore generated config files - track them or don't generate them

### Pattern #11: Prerendered SPAs Have Dual SEO Sources
**What we learned:** Sites with prerendering have TWO sources of SEO metadata - client-side JS and prerendered HTML. Updating only the client-side code doesn't change what Google crawls.

**The Problem:**
- Changed SEO titles in JavaScript code
- Deployed to production
- Verified in browser dev tools - looked correct
- Checked live with curl - titles were WRONG
- Google crawlers saw old prerendered HTML, not new JS values

**Root Cause:**
- Prerender scripts set INITIAL HTML (what crawlers see)
- Client-side JS updates title AFTER page load (for SPA navigation)
- If you only update JS, prerendered HTML stays stale

**Application:**
- For prerendered pages: Update BOTH prerender scripts AND client-side hooks
- For dynamic content with JSON: Update JSON (single source of truth)
- Always verify SEO changes with `curl https://yoursite.com/page` not just browser
- Remember: Social crawlers (Twitter, Facebook) and Google bots don't execute JavaScript

**How to prevent:**
1. Search for all SEO metadata sources before making changes
2. Test with `curl` to see what crawlers actually receive
3. Update prerender scripts first, then verify client-side JS matches
4. Document which files control prerendered vs client-side SEO

**Key insight:** Prerendering adds a layer between code and production. Your browser shows client-side updates, but crawlers see prerendered HTML.

### Pattern #12: Batch Small Changes with Backward Compatibility (Issues #105-109, #125)
**What we learned:** PostHog analytics revealed 6 quick wins: button colors, CTA copy, touch targets, active states, table links, tracking properties. All 6 implemented in ~75 minutes with zero critical issues from Grok review.

**The Strategy:**
1. Group related small changes into single implementation pass
2. Keep backward compatibility when changing tracking properties (add new name, keep old)
3. Use Tailwind utility changes for UI tweaks - safer than custom CSS
4. Follow existing patterns (CVA for button variants, data attributes for tracking)

**Changes Made:**
- Button colors: `from-green-600` → `from-orange-500` (contrast improvement)
- CTA copy: "Buy on Amazon" → "Check Price on Amazon" (lower commitment)
- Touch targets: 44px → 48px (accessibility improvement)
- Active states: Added `opacity: 0.9` to existing `scale(0.97)` (feedback)
- Table links: Added "Action" column with orange "Check Price" buttons
- Tracking: Added `depth_percentage` and `milestone_seconds` while keeping old names

**Application:**
- Analytics data identifies specific, measurable improvements
- Batch small changes together for efficient implementation
- Always maintain backward compatibility for analytics (dashboards won't break)
- Grok review catches 0 critical issues = low-risk changes

**Key insight:** PostHog data → specific hypothesis → minimal code change → verify build → Grok review. This loop takes ~15 minutes per change when batched. Expected impact: +21% affiliate CTR from color, +10-20% from copy, +27% dead click reduction.

### Pattern #13: External AI Validation Catches Over-Optimistic Estimates (Issues #110-115)
**What we learned:** Initial plan projected 40-60% bounce reduction from above-fold changes. Both Grok and Gemini flagged this as "wildly inflated" - realistic target is 10-20%. External validation also identified:
- CLS risk from moving comparison table (cut from plan)
- Redundant features (#115 quick-pick CTA cut - redundant with comparison table)
- Screen squeeze risk on mobile from too many additions

**The 80/20 Filter Applied:**
- Original plan: 4 issues, ~80 min, inflated impact estimates
- Filtered plan: 2 issues (#110, #114), ~40 min, realistic 10-20% impact
- Cut: #113 (complex sticky CTA), #115 (redundant quick-pick)
- Simplified: Merged trust signals into single coherent addition

**Conflicting AI Advice Resolution:**
- Grok said: Cut #113 (sticky CTA), keep #115
- Gemini said: Cut #115 (quick-pick), keep #113
- Resolution: Cut BOTH complex features, focus on simple trust signals

**Application:**
- Always get Grok + Gemini reviews before implementing large plans
- Divide impact estimates by 3-4 for realistic expectations
- When AIs disagree, cut both features and find simpler solution
- CLS warnings are serious - don't move large components without testing
- Trust signals using existing data = low risk, high value

**Key insight:** External AI review is most valuable for catching inflated expectations and identifying cut candidates. Original plan would have taken 80+ min with questionable ROI. Filtered plan took 40 min with clear, achievable goals.

### Pattern #14: Stacking-Context Trap — Walk the Parent Chain, Don't Bump Z-Index (PRs #339, #340)
**What we learned:** Two PRs over 30 minutes both tried to fix the same mega-menu overlap by changing the dropdown. Neither worked because the bug was in an *ancestor*, not the dropdown. PR #339 removed an `opacity: 0.95` animation (one stacking-context creator) from the header. PR #340 worked because it severed the DOM relationship — portaled the dropdown to `document.body`. The header still had two stacking-context creators (`position: fixed` and `backdrop-filter: blur-md`), but they no longer mattered once the dropdown was no longer their descendant.

**Application:**
- When a layered element doesn't paint where you expect, **walk the parent chain in DevTools** looking for any of these on ancestors: `transform`, `opacity ≠ 1`, `filter`, `backdrop-filter`, `will-change` (transform/opacity), `isolation: isolate`, `contain: paint`, `mix-blend-mode`, `clip-path`. The first one you find is your culprit.
- "Z-index doesn't work" is rarely solved by a bigger number. It's solved by understanding which stacking context contains your element.
- For elements that must paint above arbitrary page content, **portal them to `document.body`** via `createPortal`. This breaks the DOM relationship that traps z-index.
- **Never style `<header>`, `<main>`, `<footer>`, or `<App>`** with `transform`, `opacity ≠ 1`, `filter`, or `motion.*` wrappers. These create stacking contexts that trap every descendant.
- Verify the fix with `document.elementsFromPoint(x, y)` in DevTools — that returns the actual paint order at a coordinate, ground truth.

**Key insight:** The mega-menu DOM lived inside the header. Even when we made the dropdown `position: fixed; z-50`, fixed-positioned elements DO NOT escape ancestor stacking contexts (only the offset parent changes). The portal was the fix.

### Pattern #15: Tailwind v4 Theme Tokens Live in `@theme`, Not `tailwind.config.js` (PR #341)
**What we learned:** For ~6 months after the Tailwind v3→v4 upgrade, all 12 custom z-index tokens (`z-header`, `z-modal`, `z-popover`, etc.) were defined in `tailwind.config.js` `theme.extend.zIndex` — and Tailwind v4 silently ignored them. NO classes were generated. Live `<header class="z-header">` resolved to `z-index: auto`. Page images scrolled over the fixed header. We discovered the bug only when looking at it head-on with `curl <site> | grep -oE "\.z-header\b"` and finding nothing.

**Application:**
- In Tailwind v4, **all custom design tokens go in a `@theme` block in CSS**, not in `tailwind.config.js`. The v3 `theme.extend.{colors,zIndex,spacing,fontFamily,...}` syntax is silently ignored. No error, no warning, no console output — just no generated classes.
- After ANY major build-tool upgrade (Tailwind, PostCSS, Vite, framework majors), run a smoke test against the BUILT output to verify tokens emit:
  ```bash
  npm run build && grep -oE "\\.z-(header|modal|popover|...)" dist/assets/*.css | sort -u
  ```
- **A build-time check (`scripts/verify-z-classes.mjs`) wired into `npm run build`** catches this class of regression structurally. Wired between `vite build` and prerender, so Vercel's CI naturally enforces it.
- IDE autocomplete is not authoritative. It reads the JS config object, not the actual emitted CSS. Trust the dist artifact, not the source-of-intent.

**Key insight:** Silent migration regressions are the worst category — no error, no test failure, just a feature that quietly stops working. The cure is testing the OUTPUT, not the INPUT. Same lesson applies to Vite, PostCSS, framework major upgrades.

### Pattern #16: Renumbering a Z-Index Scale Inverts Every Implicit Relationship (PR #341 latent issues)
**What we learned:** PR #341 fixed the broken `z-header` token by emitting it correctly, AND simultaneously bumped its value from 30 → 40 to outrank stock z-30 page content. That bump silently inverted three design relationships: `comparison: 35` (originally "above header") is now below header (40); `overlay: 40` is now tied with header; modal (50) is now only 10 above header instead of 20. Each was an intentional design decision encoded as a numeric gap, not a token name. The intent was preserved in a single inline comment that nobody re-read.

**Application:**
- Treat **the gaps between z-index tokens as intentional design**. Names tell you "this is the modal layer"; numbers tell you "the modal is 10 above the dropdown, 20 above the header." Both carry information.
- Prefer **additive changes** (insert a new token between two existing ones) over **renumbers** (change an existing token's value). Renumbers cascade through every consumer.
- Before bumping a token, run `grep -rn "z-{tokenname}" src/` AND `grep -rn "z-{tokenname-of-the-thing-just-below-it}" src/` to see what relationships you're moving.
- When you do renumber, audit every consumer afterward — verify the design intent expressed in original-value gaps is preserved or explicitly re-decided.

**Key insight:** A z-scale is a partial order, not a list. Names communicate "what" but the values communicate "in what relationship to siblings." Both pieces of information must move together when the scale changes.

---

## 🔄 Continuous Improvement

### After Each Task, Ask:
1. **What complexity did we add that we could delete?**
2. **What existing solution did we overlook?**
3. **How could this have been 10x simpler?**
4. **What pattern should we document for next time?**

### Update This File When:
- You discover a new simplification pattern
- External AI review reveals systematic over-engineering
- A "simple" fix takes 3x longer than expected (document why)
- You find a platform feature that replaces custom code

---

## Spec Artifact Commit Policy

For each `specs/issue-*/` directory, commit:
- `research.md`
- `requirements.md`
- `design.md`
- `tasks.md`

Do NOT commit:
- `.progress.md` (gitignored — working notes that change frequently)
- `.ralph-state.json` (gitignored — runtime state)

This ensures spec history is reviewable in PR while runtime artifacts stay out of the diff.

---

## ⚠️ Red Flags (STOP and Simplify)

If you find yourself:
- Adding >20 lines of code for a "simple" fix
- Creating new state variables to coordinate components
- Writing "just in case" error handling
- Building abstraction layers "for future flexibility"
- Spending >30 minutes on implementation before testing
- Creating custom solutions when platform features exist
- Estimating >4 hours without breaking into sub-tasks

**STOP. Apply the simplicity test. Find the 10x simpler approach.**

---

## 📈 Success Metrics

### How We Know This Workflow Works:
- **Pure deletion** beats building (redirects, unused features)
- **Trust existing code** - check before rebuilding (component null handling)
- **Data-driven content** - GSC traffic data prevents wasted optimization (33-99% time savings)
- **ULTRATHINK research** - parallel agents uncover hidden simplifications
- **Pilot first** - test 1-2 items before scaling to all
- **Platform features** - GitHub Milestones vs custom tracking (60-80 hrs saved)
- **External AI validation** - Grok/Gemini catch over-engineering (70% scope reduction typical)

**Typical Results**: 70-90% time reduction while preserving 80-95% of value

### Target for Future Work:
- **70-90% scope reduction** after external AI review
- **80/20 approach** for content work (focus on top 20%, template the rest)
- **Pilot-first strategy** for uncertain ROI (test 2-3, measure, scale winners)
- **<20 lines of code** for most fixes (if more, question the approach)
