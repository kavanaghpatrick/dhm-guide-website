#!/usr/bin/env bash
# scripts/vercel/deploy-prebuilt.sh
#
# Production deploy for dhmguide.com WITHOUT a Vercel cloud build.
# Owner directive (2026-12-03, applied to dhm 2026-12-08): Vercel's builders
# bill by the minute, so Vercel never builds. vercel.json carries
# "ignoreCommand": "exit 0", which skips every git-triggered build (production
# and preview), so merging to main no longer changes the live site. Deploys go
# out from this machine instead:
#
#   scripts/vercel/deploy-prebuilt.sh            build origin/main, check, upload
#   scripts/vercel/deploy-prebuilt.sh --dry-run  build and check, no upload
#
# It always builds a clean, detached worktree of origin/main in a temp folder,
# so uncommitted edits and agent worktrees in this checkout never ship.
#
# Traps it guards against (learned on arcompare and golfsim, Nov-Dec 2026):
#   - Wrong project: a prebuilt deploy with another project's ID would replace
#     that site's production. Abort unless the link is dhm's project.
#   - Lost lastmod dates: the sitemap and JSON-LD dateModified come from
#     `git log` per post. A shallow clone would fake them, so abort if shallow.
#   - Blank analytics key: `vercel pull` writes Sensitive vars as placeholders.
#     dhm has none today (the PostHog key is hardcoded in src/lib/posthog.js),
#     but abort if one appears, and check the BUILT bundle carries the key.
#   - Stale or foreign output: wipe .vercel/output first, and abort if
#     builds.json points outside the build folder.
#   - Missing routing: check config.json kept every vercel.json redirect, the
#     /ingest header and rewrites, and both api/ functions.
#   - Upload size: --archive=tgz uploads one archive instead of ~2,800 files.
set -euo pipefail

EXPECTED_PROJECT="prj_aYDeKmvlRqF0qOA4BLQ9HucYRi1P" # dhm-guide-website
DRY_RUN=0

fail() { echo "ABORT: $*" >&2; exit 1; }

# Anything but no argument or exactly --dry-run aborts, so a typo never deploys.
case "${1:-}" in "") ;; --dry-run) DRY_RUN=1 ;; *) fail "unknown argument: $1" ;; esac

REPO="$(git rev-parse --show-toplevel)"
cd "$REPO"

# 1. Right Vercel project.
[ -f .vercel/project.json ] || fail ".vercel/project.json missing; run 'vercel link' to dhm-guide-website"
linked=$(python3 -c 'import json;print(json.load(open(".vercel/project.json"))["projectId"])')
[ "$linked" = "$EXPECTED_PROJECT" ] || fail ".vercel/project.json points at $linked, not dhm-guide-website ($EXPECTED_PROJECT)"
[ "$(git rev-parse --is-shallow-repository)" = "false" ] || fail "shallow clone: lastmod dates would be wrong; run git fetch --unshallow"

# 2. Clean detached worktree of origin/main, outside the repo. DEPLOY_REF can
#    point a --dry-run at another ref (e.g. a PR branch); real deploys are
#    origin/main only.
git fetch -q origin
REF="${DEPLOY_REF:-origin/main}"
[ "$REF" = "origin/main" ] || [ "$DRY_RUN" = 1 ] || fail "real deploys build origin/main only (DEPLOY_REF=$REF needs --dry-run)"
SHA=$(git rev-parse "$REF")
WT="$(mktemp -d "${TMPDIR:-/tmp}/dhm-deploy.XXXXXX")/site"
cleanup() { cd "$REPO" && git worktree remove --force "$WT" >/dev/null 2>&1; rmdir "$(dirname "$WT")" 2>/dev/null || true; }
trap cleanup EXIT
git worktree add -q --detach "$WT" "$SHA"
mkdir -p "$WT/.vercel"
cp .vercel/project.json "$WT/.vercel/"
cd "$WT"
grep -q '"ignoreCommand": "exit 0"' vercel.json || fail "origin/main vercel.json lacks ignoreCommand exit 0; Vercel would also build on git"
echo "Building $REF ${SHA:0:7} in $WT"

# 3. Production env from Vercel; refuse hidden placeholders.
vercel pull --yes --environment=production >/dev/null
if grep -q SENSITIVE .vercel/.env.production.local 2>/dev/null; then
  fail "a Sensitive env var was pulled as a placeholder; patch it like arcompare's recipe before deploying"
fi

# 4. Clean local build (UTC to match Vercel's builders). The build itself runs
#    validate-posts, the prerenders and the dist tests, and fails on any of them.
pnpm install --frozen-lockfile >/dev/null
rm -rf .vercel/output
TZ=UTC vercel build --prod

# 5. Preflight the built output before anything is uploaded.
O=.vercel/output
STATIC=$O/static
python3 - <<'PY' || fail "routing preflight failed"
import json, re, sys
cfg = json.load(open(".vercel/output/config.json"))
src = json.load(open("vercel.json"))
routes = cfg.get("routes", [])
problems = []
if cfg.get("version") != 3:
    problems.append("config.json is not version 3")
locs = {r.get("headers", {}).get("Location") for r in routes if 300 <= (r.get("status") or 0) < 400}
for red in src.get("redirects", []):
    # Vercel compiles :slug* / :path* params to $1, so match the exact Location.
    want = re.sub(r":\w+\*?", "$1", red["destination"])
    if want not in locs:
        problems.append(f"redirect to {red['destination']} missing")
if not any((r.get("headers") or {}).get("Access-Control-Allow-Origin") for r in routes):
    problems.append("/ingest CORS header missing")
if sum("posthog.com" in (r.get("dest") or "") for r in routes) < 2:
    problems.append("PostHog proxy rewrites missing")
if not any(r.get("dest") == "/index.html" for r in routes):
    problems.append("SPA fallback rewrite missing")
if problems:
    sys.exit("; ".join(problems))
PY
for fn in gone newsletter-subscribe; do
  [ -f "$O/functions/api/$fn.func/.vc-config.json" ] || fail "function api/$fn missing from output"
done
want_posts=$(python3 -c 'import json;print(len(json.load(open("src/newblog/data/metadata/index.json"))))')
got_posts=$(find "$STATIC/never-hungover" -mindepth 2 -name index.html | wc -l | tr -d ' ')
[ "$got_posts" -eq "$want_posts" ] || fail "built $got_posts post pages but the index lists $want_posts"
[ -s "$STATIC/sitemap.xml" ] && [ -s "$STATIC/index.html" ] || fail "sitemap.xml or index.html missing"
KEY=$(grep -oE "phc_[A-Za-z0-9]+" src/lib/posthog.js | head -1)
[ -n "$KEY" ] || fail "no PostHog key found in src/lib/posthog.js"
grep -rqF "$KEY" "$STATIC/assets/" || fail "PostHog key is not in the built bundle (analytics would be dead)"
if grep -rlqF "SENSITIVE" "$STATIC/assets/"; then fail "a SENSITIVE placeholder is baked into the bundle"; fi
python3 - "$(pwd -P)" <<'PY'
import json, os, sys
root = sys.argv[1]
p = ".vercel/output/builds.json"
if os.path.exists(p):
    bad = [s for s in json.dumps(json.load(open(p))).split('"')
           if (s.startswith("/Users/") or s.startswith("/private/")) and not s.startswith(root + "/")
           and s != root and "/Library/Caches/com.vercel.cli/" not in s]
    if bad:
        sys.exit(f"ABORT: builds.json points outside the build folder: {bad[:3]}")
PY
echo "Preflight OK: $got_posts post pages, routing intact, analytics key present."

if [ "$DRY_RUN" = 1 ]; then
  echo "Dry run: not uploading."
  exit 0
fi

# 6. Upload the prebuilt output. No cloud build happens.
vercel deploy --prebuilt --prod --archive=tgz

# 7. The live sitemap should now match what was built.
sleep 5
if curl -sf https://www.dhmguide.com/sitemap.xml | cmp -s - "$STATIC/sitemap.xml"; then
  echo "Live sitemap matches this build (${SHA:0:7})."
else
  echo "WARNING: live sitemap differs from this build; check the deploy in Vercel." >&2
fi
