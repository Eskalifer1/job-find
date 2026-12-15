#!/bin/sh
root=$(git rev-parse --show-toplevel) || exit 1
cd "$root" || exit 1

printf 'Branch: %s\n' "$(git branch --show-current)"
git log --oneline -1
printf '\nUncommitted files\n'
git status --short
printf '\nPrior run\n'
if [ -f .scratch/build/log.md ]; then head -20 .scratch/build/log.md; fi
.agents/bin/standards.sh --list
