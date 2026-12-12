#!/bin/sh
# PostToolUse hook for Edit|Write: Biome-fix the written file, spell-check it, check its place in
# the folder-per-unit layout, run its colocated test, and hand back the doc rule on a new doc.
#
# Exit 0: nothing to say (Claude sees nothing). Exit 2: stderr goes back to Claude. Other codes
# are hook errors Claude never sees, so internal failures are swallowed on purpose.

root="${CLAUDE_PROJECT_DIR:-$(pwd)}"

payload=$(node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{const j=JSON.parse(s);process.stdout.write((j.tool_name||"")+"\n"+(j.tool_input?.file_path||""))}catch{}})' 2>/dev/null) || exit 0
tool=$(printf '%s' "$payload" | head -1)
file=$(printf '%s' "$payload" | tail -1)
[ -n "$file" ] && [ -f "$file" ] || exit 0

case "$file" in "$root"/*) ;; *) exit 0 ;; esac
case "$file" in *"/node_modules/"*|*"/.scratch/"*|*"/.task/"*|*"/dist/"*) exit 0 ;; esac
rel=${file#"$root"/}

# A new file joins `git diff` at once, so the gate fingerprint and the reviews see it.
is_new=0
if ! git -C "$root" ls-files --error-unmatch -- "$file" >/dev/null 2>&1; then
  is_new=1
  git -C "$root" check-ignore -q -- "$file" || git -C "$root" add -N -- "$file" >/dev/null 2>&1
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
      [ -f "$t" ] || continue
      if command -v perl >/dev/null 2>&1; then
        set -- perl -e 'alarm shift; exec @ARGV' 300 yarn vitest run "${t#"$root"/}" --reporter dot
      else
        set -- yarn vitest run "${t#"$root"/}" --reporter dot
      fi
      test_out=$(cd "$root" && "$@" 2>&1)
      rc=$?
      if [ "$rc" -ne 0 ]; then
        [ "$rc" -eq 142 ] && test_out="$t hung and was killed after 5 minutes."
        note "$(printf '%s\n' "$test_out" | tail -40)"
      fi
      break
    done
    ;;
esac

case "$file" in
  *.ts|*.tsx|*.js)
    runs=$(awk -f "$root/.claude/hooks/long-comment.awk" "$file" 2>/dev/null)
    [ -n "$runs" ] && note "Comment runs over three lines, at line:length — $(printf '%s' "$runs" | tr '\n' ' '). Cut each to two lines, or move the reasoning to the doc that owns it."
    ;;
esac

# Path rules load with the tool result, after a new doc is already drafted; hand the rule back.
docnote=0
if [ "$tool" = "Write" ] && [ "$is_new" -eq 1 ]; then
  case "$rel" in
    docs/*.md|CLAUDE.md|CONTEXT.md|README.md|.claude/rules/*.md|.claude/skills/*.md|.claude/agents/*.md) docnote=1 ;;
  esac
fi

if [ "$docnote" -eq 1 ]; then
  printf '%s\n' "$file is a new doc, drafted before .claude/rules/writing-docs.md loaded. Read that rule, revise this doc against it, then run its deletion pass." >&2
  [ "$status" -eq 0 ] && exit 2
fi

[ "$status" -eq 0 ] && exit 0

printf '%s\n' "$file was written, then auto-formatted. What is left needs you:" >&2
printf '%s\n' "$out" >&2
printf '%s\n' "Fix it now. A correct unknown word goes into .cspell/project.txt; a red test needs the code, not another run." >&2
exit 2
