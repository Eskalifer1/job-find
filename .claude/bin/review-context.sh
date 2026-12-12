#!/bin/sh
# Everything a review round needs before its first turn, injected through a skill's `!` block.
#
#   review-context.sh full                 diff shape, gate state, axes, then the axes' text or paths
#   review-context.sh recheck <axis...>    the same, for a fix round, carrying only the named axes
#   review-context.sh tier                 the adversarial tier and lenses for the change
#
# The range is the branch against main plus the working tree. New files are visible because the
# write hook `git add -N`s them.

mode="${1:-full}"
[ $# -gt 0 ] && shift
root="${CLAUDE_PROJECT_DIR:-$(git rev-parse --show-toplevel 2>/dev/null || pwd)}"
cd "$root" || exit 0
mkdir -p .scratch

base=$(git merge-base main HEAD 2>/dev/null || git rev-parse -q --verify HEAD || git hash-object -t tree /dev/null)
names=$(git diff --name-only "$base" -- . ':!yarn.lock' 2>/dev/null)

# --- adversarial tier ----------------------------------------------------------------------------
if [ "$mode" = tier ]; then
  src=$(printf '%s\n' "$names" | grep -E '^src/.*\.(ts|tsx)$' | grep -vE '\.test\.(ts|tsx)$|^src/test/|^src/mocks/')
  files=$(printf '%s\n' "$src" | grep -c .)
  lines=0
  # shellcheck disable=SC2086
  [ "$files" -gt 0 ] && lines=$(git diff --numstat "$base" -- $src | awk '{s+=$1+$2} END {print s+0}')
  if [ "$files" -eq 0 ]; then tier=none
  elif [ "$files" -le 4 ] && [ "$lines" -le 150 ]; then tier=S
  elif [ "$files" -le 15 ] && [ "$lines" -le 600 ]; then tier=M
  else tier=L
  fi
  shared=$(printf '%s\n' "$src" | grep -E '^src/api/|^src/shared/|/useVacancySearch|/useFavorite|/queryKeys' | head -5)
  echo "BASE: $base"
  echo "SOURCE FILES: $files, CHANGED LINES: $lines"
  if [ -n "$shared" ] && [ "$tier" != none ]; then
    case "$tier" in S) tier=M ;; M) tier=L ;; esac
    echo "RAISED: shared code changed — $(printf '%s' "$shared" | tr '\n' ' ')"
  fi
  case "$tier" in
    none) echo "TIER: none — no executable source changed; report CLEAN and stop" ;;
    S) echo "TIER: S — 1 adversary, lens All" ;;
    M) echo "TIER: M — 3 adversaries: Contracts, State, Intent" ;;
    L) echo "TIER: L — 4 adversaries: Contracts, State, Intent, Surface" ;;
  esac
  echo "--- source files ---"
  printf '%s\n' "$src"
  exit 0
fi

# --- head ------------------------------------------------------------------------------------------
snap=.scratch/review.diff
new=.scratch/review.new
git diff "$base" -- . ':!yarn.lock' > "$new" 2>/dev/null
files=$(printf '%s\n' "$names" | grep -c .)
lines=$(( $(grep -cE '^[+-]' "$new") - $(grep -cE '^(\+\+\+|---)' "$new") ))

echo "=== the change: branch against main plus the working tree (base $base) ==="
git diff --stat "$base" -- . ':!yarn.lock' 2>/dev/null
echo "--- files ---"
if [ -z "$names" ]; then echo "(empty — the range came back with nothing; say so and stop)"; else printf '%s\n' "$names"; fi

if [ "$mode" = recheck ]; then
  axes="$*"
  if [ -s "$snap" ]; then delta=$(diff "$snap" "$new" | grep -c '^[<>]'); else delta=999; fi
  echo "--- round delta ---"
  echo "DELTA: $delta lines differ from the previous round"
  [ "$delta" -lt 20 ] && axes=""
  if [ -n "$axes" ]; then skipped=none; else skipped="every axis — none named, or a delta under 20 lines"; fi
else
  axes=standards
  skipped=none
  if printf '%s\n' "$names" | grep -Eq '^src/(app|pages|features|shared)/.*\.tsx$'; then
    axes="$axes a11y"
  else
    skipped="a11y (no rendered .tsx changed)"
  fi
fi
mv "$new" "$snap"

echo "--- gate ---"
now=$( { git rev-parse -q --verify HEAD; git diff HEAD 2>/dev/null; git ls-files -z --others --exclude-standard | xargs -0 cat 2>/dev/null; } | shasum | cut -d' ' -f1)
case "$(cat .scratch/gate.green 2>/dev/null)" in
  "full $now"|"e2e $now") echo "GATE: skip — inputs unchanged since the last green full gate" ;;
  *) echo "GATE: run" ;;
esac

if [ "$files" -gt 5 ] || [ "$lines" -gt 150 ]; then split=yes; else split=no; fi
echo "--- axes ---"
echo "RUN: ${axes:-none}"
echo "SKIPPED: $skipped"
[ -n "$axes" ] || exit 0

path_for() {
  case "$1" in
    standards) echo docs/agents/review/standards.md ;;
    a11y) echo .claude/skills/a11y-review/SKILL.md ;;
  esac
}

if [ "$split" = yes ]; then
  echo "SPLIT: yes — $files files, $lines changed lines. One review-axis subagent per axis, one message:"
  for a in $axes; do echo "  $a -> $(path_for "$a")  (base $base)"; done
  exit 0
fi

echo "SPLIT: no — $files files, $lines changed lines. Carry the axes yourself from the text below."
echo
echo "=== what a review may report — docs/agents/coding-standards/review-boundaries.md ==="
cat docs/agents/coding-standards/review-boundaries.md
for a in $axes; do
  p=$(path_for "$a")
  [ -f "$p" ] || continue
  echo
  echo "=== AXIS $a — $p (range: base $base) ==="
  # Skill frontmatter means nothing once inlined here.
  awk 'NR==1 && $0=="---" {fm=1; next} fm && $0=="---" {fm=0; next} !fm' "$p"
done
