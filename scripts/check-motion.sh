#!/bin/sh
# Motion runs only for users who did not ask the OS to reduce it: every Tailwind `transition*` or
# `animate-*` class in src/ carries the `motion-safe:` variant. Tailwind does not do this on its own.
root="${CLAUDE_PROJECT_DIR:-$(git rev-parse --show-toplevel 2>/dev/null || pwd)}"
cd "$root" || exit 1

files=$(find src -type f \( -name '*.ts' -o -name '*.tsx' \) ! -name '*.test.*' 2>/dev/null)
[ -n "$files" ] || exit 0

# shellcheck disable=SC2086
hits=$(perl -ne '
  while (/(["\x27`])((?:(?!\1).)*)\1/g) {
    for my $cls (split /\s+/, $2) {
      next unless $cls =~ /(?:^|:)(?:transition(?:-[a-z]+|-\[[^\]]+\])?|animate-(?:\[[^\]]+\]|[a-z-]+))$/;
      next if $cls =~ /(?:^|:)(?:transition-(?:none|discrete)|animate-none)$/;
      next if $cls =~ /(?:^|:)motion-(?:safe|reduce):/;
      print "$ARGV:$.: $cls\n";
    }
  }
  close ARGV if eof;
' $files)

if [ -n "$hits" ]; then
  echo "Motion classes without the motion-safe: variant (docs/agents/coding-standards/styling.md):"
  printf '%s\n' "$hits"
  exit 1
fi
