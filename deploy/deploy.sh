#!/usr/bin/env bash
# Builds the site and publishes it as a new release on the server.
#
#   npm run deploy                 from your machine, through the `zyvenlabs` SSH alias
#   SKIP_BUILD=1 bash deploy/deploy.sh   publish the out/ that is already there (CI does this)
#
# Environment: DEPLOY_HOST (default: zyvenlabs), DEPLOY_USER (default: deploy), SITE_URL.
# A release is a directory named <UTC timestamp>-<commit>. Unchanged files are hard-linked
# from the live release, so an upload only carries what changed. Rollback: see README.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

HOST="${DEPLOY_HOST:-zyvenlabs}"
USER_NAME="${DEPLOY_USER:-deploy}"
SITE_URL="${SITE_URL:-https://zyvenlabs.com}"
BASE=/var/www/zyvenlabs
SSH=(ssh -l "$USER_NAME" -o BatchMode=yes -o ConnectTimeout=20)
# Extra curl options for the smoke test, e.g. CURL_OPTS="--resolve zyvenlabs.com:443:203.0.113.7".
# (The ${arr[@]+...} form below is for macOS, whose bash 3.2 treats an empty array as unset.)
read -r -a CURL_EXTRA <<<"${CURL_OPTS:-}"

if [[ -z "${SKIP_BUILD:-}" ]]; then
  npm run build
fi
for required in out/index.html out/404.html out/_csp.txt; do
  [[ -s "$required" ]] || { echo "missing $required: is the build complete?" >&2; exit 1; }
done

commit="$(git rev-parse --short=7 HEAD 2>/dev/null || echo local)"
[[ -z "$(git status --porcelain -- . ':!docs' 2>/dev/null)" ]] || commit="$commit-dirty"
release="$(date -u +%Y%m%d-%H%M%S)-$commit"

echo "== uploading $release"
# No --chmod here: macOS ships rsync 2.6.9, which rejects it. zyven-activate sets permissions.
rsync -az --delete --link-dest=../../current/ \
  -e "${SSH[*]}" out/ "$HOST:$BASE/releases/$release/"

echo "== activating"
"${SSH[@]}" "$HOST" zyven-activate "$release"

echo "== smoke test: $SITE_URL"
fail() { echo "SMOKE TEST FAILED: $1" >&2; echo "roll back with: ssh -l $USER_NAME $HOST zyven-rollback" >&2; exit 1; }
body="$(curl -fsS --max-time 30 ${CURL_EXTRA[@]+"${CURL_EXTRA[@]}"} "$SITE_URL/")" || fail "home page did not load"
grep -q "Zyven Labs" <<<"$body" || fail "home page is not the site"
headers="$(curl -fsSI --max-time 30 ${CURL_EXTRA[@]+"${CURL_EXTRA[@]}"} "$SITE_URL/cra")" || fail "/cra did not load"
grep -qi "^content-security-policy: default-src 'self'" <<<"$headers" || fail "security headers are missing"
code="$(curl -s -o /dev/null -w '%{http_code}' --max-time 30 ${CURL_EXTRA[@]+"${CURL_EXTRA[@]}"} "$SITE_URL/this-page-does-not-exist")"
[[ "$code" == "404" ]] || fail "missing pages return $code, not 404"
echo "ok: $release is live"
