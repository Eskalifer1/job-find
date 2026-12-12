#!/bin/sh
# Everything a review round needs before its first turn, injected through a skill's `!` block.
#
#   review-context.sh <full|recheck> head   diff stat, files, round delta, gate state, axes, split
#   review-context.sh <full|recheck> axes   the text (or paths) of the axes `head` chose
#   review-context.sh tier                  the adversarial tier and lenses for the change
#
# The range is the branch against main plus the working tree. New files are visible because the
# write hook `git add -N`s them.

round="${1:-full}"
mode="${2:-head}"
[ "$round" = tier ] && mode=tier
root="${CLAUDE_PROJECT_DIR:-$(git rev-parse --show-toplevel 2>/dev/null || pwd)}"
cd "$root" || exit 0
mkdir -p .scratch

if git rev-parse --verify -q HEAD >/dev/null; then
  base=$(git merge-base main HEAD 2>/dev/null || echo HEAD)
else
  base=$(git hash-object -t tree /dev/null)
fi
names=$(git diff --name-only "$base" -- . ':!yarn.lock' 2>/dev/null)

# --- adversarial tier --------------------------------------------------------------------------
if [ "$mode" = tier ]; then
  src=$(printf '%s\n' "$names" | grep -E '^src/.*\.(ts|tsx)$' | grep -vE '\.test\.(ts|tsx)$|^src/test/|^src/mocks/')
  files=$(printf '%s\n' "$src" | grep -c .)
  lines=0
  [ "$files" -gt 0 ] && lines=$(git diff --numstat "$base" -- $src | awk '{s+=$1+$2} END {print s+0}')
  if [ "$files" -eq 0 ]; then tier=none
  elif [ "$files" -le 4 ] && [ "$lines" -le 150 ]; then tier=S
  elif [ "$files" -le 15 ] && [ "$lines" -le 600 ]; then tier=M
  else tier=L
  fi
  raise=""
  shared=$(printf '%s\n' "$src" | grep -E '^src/api/|^src/shared/|/useVacancySearch|/useFavorite|/queryKeys' | head -5)
  if [ -n "$shared" ] && [ "$tier" != none ]; then
    raise="raised: shared code changed ($(printf '%s' "$shared" | tr '\n' ' '))"
    case "$tier" in S) tier=M ;; M) tier=L ;; esac
  fi
  echo "BASE: $base"
  echo "SOURCE FILES: $files, CHANGED LINES: $lines"
  case "$tier" in
    none) echo "TIER: none — no executable source changed; report CLEAN and stop" ;;
    S) echo "TIER: S — 1 adversary, lens All" ;;
    M) echo "TIER: M — 3 adversaries: Contracts, State, Intent" ;;
    L) echo "TIER: L — 4 adversaries: Contracts, State, Intent, Surface" ;;
  esac
  [ -n "$raise" ] && echo "$raise"
  echo "--- source files ---"
  printf '%s\n' "$src"
  exit 0
fi

snap=".scratch/review.diff"

# --- axes text ------------------------------------------------------------------------------------
if [ "$mode" = axes ]; then
  axes=$(cat .scratch/review.axes 2>/dev/null)
  delta=$(cat .scratch/review.delta 2>/dev/null)
  split=$(cat .scratch/review.split 2>/dev/null)
  if [ "$round" = recheck ] && [ -n "$delta" ] && [ "$delta" -lt 20 ] 2>/dev/null; then
    echo "(no axis runs on a recheck of $delta lines — nothing to load)"
    exit 0
  fi
  path_for() {
    case "$1" in
      standards) echo docs/agents/review/standards.md ;;
      a11y) echo .claude/skills/a11y-review/SKILL.md ;;
    esac
  }
  if [ "$split" = yes ]; then
    echo "One \`review-axis\` subagent per axis carries these and reads its own file."
    echo "**Read none of them here.** Hand each subagent its path and the base \`$base\`:"
    echo
    for a in $axes; do echo "  $a -> $(path_for "$a")"; done
    exit 0
  fi
  out=".scratch/review-axes.md"
  : > "$out"
  for f in docs/agents/coding-standards/review-boundaries.md; do
    { echo; echo "=== what a review may report — $f ==="; cat "$f"; } >> "$out"
  done
  for a in $axes; do
    p=$(path_for "$a")
    [ -f "$p" ] && { echo; echo "=== AXIS $a — $p ==="; cat "$p"; } >> "$out"
  done
  if [ "$(wc -c < "$out")" -gt 28000 ]; then
    echo "The axes are too long to inline. **Read \`$out\` once, in full, before section 5.**"
  else
    cat "$out"
  fi
  exit 0
fi

# --- head -----------------------------------------------------------------------------------------
new=".scratch/review.new"
git diff "$base" -- . ':!yarn.lock' > "$new" 2>/dev/null
files=$(printf '%s\n' "$names" | grep -c .)
lines=$(( $(grep -cE '^[+-]' "$new") - $(grep -cE '^(\+\+\+|---)' "$new") ))

echo "=== the change: this branch against main, plus the working tree (base $base) ==="
git diff --stat "$base" -- . ':!yarn.lock' 2>/dev/null
echo "--- files ---"
if [ -z "$names" ]; then echo "(empty — the range came back with nothing; say so and stop)"; else printf '%s\n' "$names"; fi

axes="standards"
skipped=""
if printf '%s\n' "$names" | grep -Eq '^src/(app|pages|features|shared)/.*\.tsx$'; then
  axes="$axes a11y"
else
  skipped="a11y (no rendered .tsx changed)"
fi
printf '%s' "$axes" > .scratch/review.axes

echo "--- round delta ---"
if [ "$round" != recheck ] || [ ! -s "$snap" ]; then
  echo "DELTA: n/a — first round"
  : > .scratch/review.delta
else
  delta=$(diff "$snap" "$new" | grep -c '^[<>]')
  echo "DELTA: $delta lines differ from the previous round"
  echo "$delta" > .scratch/review.delta
fi
mv "$new" "$snap"

echo "--- gate ---"
now=$( { git diff "$base"; git ls-files --others --exclude-standard | xargs cat 2>/dev/null; } | shasum | cut -d' ' -f1)
case "$(cat .scratch/gate.green 2>/dev/null)" in
  "full $now"|"e2e $now") echo "GATE: skip — inputs unchanged since the last green full gate" ;;
  *) echo "GATE: run" ;;
esac

if [ "$files" -gt 5 ] || [ "$lines" -gt 150 ]; then split=yes; else split=no; fi
printf '%s' "$split" > .scratch/review.split
echo "--- axes ---"
echo "RUN: $axes"
echo "SKIPPED: ${skipped:-none}"
if [ "$split" = yes ]; then
  echo "SPLIT: yes — $files files, $lines changed lines. One review-axis subagent per axis, one message."
else
  echo "SPLIT: no — $files files, $lines changed lines. Carry the axes yourself from the appendix."
fi
