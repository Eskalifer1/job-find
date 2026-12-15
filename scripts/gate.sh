#!/bin/sh
# The whole deterministic gate in one call — agents, the pre-commit hook and CI all run this.
#
#   scripts/gate.sh [fast|full|e2e]
#
# fast: Biome, tsc, cspell, motion rule, Vitest. full: + vite build + size budgets (`yarn size`).
# e2e: + Playwright.
# Every check runs even after one fails, logs go to .scratch/checks-<name>.log, and a red run
# prints the head of each failed log itself — callers never read the logs back.

level="${1:-full}"
case "$level" in fast|e2e|--cached-full) ;; *) level=full ;; esac
root="${CLAUDE_PROJECT_DIR:-$(git rev-parse --show-toplevel 2>/dev/null || pwd)}"
cd "$root" || exit 1
mkdir -p .scratch

# Fingerprint: the commit, plus every uncommitted change and untracked file on top of it, plus the
# mtime and size of `.env` (never its content), so switching the API URL invalidates the cache.
env_stamp=$(stat -c '%Y %s' .env 2>/dev/null || stat -f '%m %z' .env 2>/dev/null)
now=$( { git rev-parse -q --verify HEAD; git diff HEAD 2>/dev/null; git ls-files -z --others --exclude-standard | xargs -0 cat 2>/dev/null; echo "$env_stamp"; } | shasum | cut -d' ' -f1)
green=$(cat .scratch/gate.green 2>/dev/null)
if [ "$level" = --cached-full ]; then
  case "$green" in "full $now"|"e2e $now") exit 0 ;; *) exit 1 ;; esac
fi
case "$green" in
  "e2e $now") echo "$level gate: green, inputs unchanged since the last green e2e gate"; exit 0 ;;
  "full $now") [ "$level" = e2e ] || { echo "$level gate: green, inputs unchanged since the last green full gate"; exit 0; } ;;
  "fast $now") [ "$level" = fast ] && { echo "fast gate: green, inputs unchanged since the last green fast gate"; exit 0; } ;;
esac

run() {
  name=$1
  shift
  if "$@" > ".scratch/checks-$name.log" 2>&1; then
    echo "$name: PASS"
  else
    echo "$name: FAIL"
    failed="$failed $name"
  fi
}

failed=""
run agent-config node scripts/sync-agent-config.mjs --check
run check yarn check
run typecheck yarn typecheck
run spellcheck yarn spellcheck
run motion scripts/check-motion.sh
run test yarn test

if [ -z "$failed" ] && [ "$level" != fast ]; then
  run build yarn build
  [ -z "$failed" ] && run size yarn size
fi

reached="$level"
if [ -z "$failed" ] && [ "$level" = e2e ]; then
  if [ -d e2e ] && ls e2e/*.spec.ts >/dev/null 2>&1; then
    run e2e yarn test:e2e --reporter=line
  else
    echo "e2e: SKIP — no specs in e2e/ yet"
    reached=full
  fi
fi

if [ -z "$failed" ]; then
  echo "$reached $now" > .scratch/gate.green
  echo "$level gate: green"
  exit 0
fi

for c in $failed; do
  echo
  echo "=== FAIL: $c — .scratch/checks-$c.log, first 60 lines ==="
  head -60 ".scratch/checks-$c.log"
done
exit 1
