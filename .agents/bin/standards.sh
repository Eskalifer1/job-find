#!/bin/sh
# The coding standards a change needs, in one call.
#
#   standards.sh --list         profiles and the docs each adds, paths only
#   standards.sh ui data        full text of those profiles' docs, de-duplicated
#
# `core` is implied by every profile except `browser`. A doc that does not exist yet is skipped silently.

root="${CLAUDE_PROJECT_DIR:-$(git rev-parse --show-toplevel 2>/dev/null || pwd)}"
cd "$root" || exit 0
s=docs/agents/coding-standards

core="$s/layers.md $s/naming.md $s/imports.md $s/typescript.md $s/abstraction.md $s/documentation.md"

profile() {
  case "$1" in
    core) echo "$core" ;;
    ui)   echo "$core $s/components.md $s/styling.md $s/accessibility.md $s/responsive.md docs/design.md" ;;
    data) echo "$core $s/data-fetching.md $s/url-state.md" ;;
    test) echo "$core docs/testing.md" ;;
    browser) echo "$s/responsive.md $s/accessibility.md $s/url-state.md docs/design.md" ;;
    *)    echo "" ;;
  esac
}

if [ "$1" = "--list" ] || [ -z "$1" ]; then
  echo "Profiles — run \`.agents/bin/standards.sh <profile...>\` once for their union."
  echo
  echo "core  layers, naming, imports, typescript, abstraction, documentation — implied by all"
  echo "browser  responsive, accessibility, url-state, design — no core; for browser-check"
  for p in ui data test; do
    extra=""
    for f in $(profile "$p"); do
      case " $core " in *" $f "*) continue ;; esac
      extra="$extra $(basename "$f" .md)"
    done
    printf '%-5s core +%s\n' "$p" "$extra"
  done
  exit 0
fi

want=""
for p in "$@"; do
  set_p=$(profile "$p")
  [ -n "$set_p" ] || { echo "unknown profile: $p — run --list"; exit 2; }
  want="$want $set_p"
done

seen=""
for f in $want; do
  case " $seen " in *" $f "*) continue ;; esac
  seen="$seen $f"
  [ -f "$f" ] || continue
  echo
  echo "=== $f ==="
  cat "$f"
done
