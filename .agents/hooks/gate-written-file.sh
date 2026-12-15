#!/bin/sh
# Check written files from the repo root. Stderr and exit 2 return feedback to the editing agent.
root=$(git rev-parse --show-toplevel) || exit 1

if [ "$#" -gt 1 ]; then
  result=0
  for file do
    "$root/.agents/hooks/gate-written-file.sh" "$file" || result=2
  done
  exit "$result"
fi

file=${1:-}
[ -n "$file" ] && [ -f "$file" ] && [ ! -L "$file" ] || exit 0
case "$file" in /*) ;; *) file="$PWD/$file" ;; esac
dir=$(cd -P "$(dirname "$file")" && pwd) || exit 1
file="$dir/${file##*/}"

case "$file" in "$root"/*) ;; *) exit 0 ;; esac
rel=${file#"$root"/}
git -C "$root" check-ignore -q -- "$rel" && exit 0
cd "$root" || exit 1

# A new file joins `git diff` at once, so the gate fingerprint and the reviews see it.
is_new=0
if ! git -C "$root" ls-files --error-unmatch -- "$file" >/dev/null 2>&1; then
  is_new=1
  git add -N -- "$rel" || exit 2
fi

out=""
status=0
note() { out="$out
$1"; status=1; }

case "$file" in
  *.ts|*.tsx|*.js|*.mjs|*.cjs|*.css|*.json|*.jsonc)
    if [ -x "$root/node_modules/.bin/biome" ]; then
      biome_out=$("$root/node_modules/.bin/biome" check --write --no-errors-on-unmatched "$file" 2>&1) || note "$biome_out"
    fi
    ;;
esac

case "$file" in
  *.ts|*.tsx|*.js|*.css|*.json|*.jsonc|*.md|*.sh|*.yml)
    if [ -x "$root/node_modules/.bin/cspell" ]; then
      spell_out=$("$root/node_modules/.bin/cspell" lint --no-progress --show-suggestions --no-must-find-files "$file" 2>&1) || note "$spell_out"
    fi
    ;;
esac

# One folder per unit: src/**/<Name>/index.ts(x), its test beside it as index.test.ts(x).
case "$rel" in
  src/main.tsx|src/vite-env.d.ts|src/test/*|src/styles/*|*.d.ts) ;;
  src/*/index.ts|src/*/index.tsx|src/*/index.test.ts|src/*/index.test.tsx) ;;
  src/*.ts|src/*.tsx)
    note "$rel breaks the folder-per-unit layout: move it to <name>/index.ts(x), its test to <name>/index.test.ts(x) (docs/agents/coding-standards/naming.md)."
    ;;
esac

# Run the colocated test when an implementation file is written. A test file written first is
# expected to be red (test-first), so it runs only through the gate.
case "$rel" in
  src/*/index.ts|src/*/index.tsx)
    dir=${file%/*}
    for t in "$dir/index.test.ts" "$dir/index.test.tsx"; do
      [ -f "$t" ] && [ -x "$root/node_modules/.bin/vitest" ] || continue
      # Vitest's own testTimeout bounds a hung test; the hook timeout is the backstop.
      test_out=$(cd "$root" && node_modules/.bin/vitest run "${t#"$root"/}" --reporter dot 2>&1) ||
        note "$(printf '%s\n' "$test_out" | tail -40)"
      break
    done
    ;;
esac

case "$file" in
  *.ts|*.tsx|*.js)
    runs=$(awk -f "$root/.agents/hooks/long-comment.awk" "$file" 2>/dev/null)
    [ -n "$runs" ] && note "Comment runs over three lines, at line:length — $(printf '%s' "$runs" | tr '\n' ' '). Cut each to two lines, or move the reasoning to the doc that owns it."
    ;;
esac

# Path rules load with the tool result, after a new doc is already drafted; hand the rule back.
docnote=0
if [ "$is_new" -eq 1 ]; then
  case "$rel" in
    docs/*.md|AGENTS.md|CONTEXT.md|README.md|.agents/rules/*.md|.agents/skills/*.md|.agents/roles/*.md) docnote=1 ;;
  esac
fi

if [ "$docnote" -eq 1 ]; then
  printf '%s\n' "$file is a new doc. Read .agents/rules/writing-docs.md if it is not in context yet, revise this doc against it, then run its deletion pass." >&2
  [ "$status" -eq 0 ] && exit 2
fi

[ "$status" -eq 0 ] && exit 0

printf '%s\n' "$file was written, then auto-formatted. What is left needs you:" >&2
printf '%s\n' "$out" >&2
printf '%s\n' "Fix it now. A correct unknown word goes into .cspell/project.txt; a red test needs the code, not another run." >&2
exit 2
