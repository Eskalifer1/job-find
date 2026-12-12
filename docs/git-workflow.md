# Git workflow

How a change becomes a commit and a PR. What a change must pass first is `scripts/gate.sh`.

**The User commits, pushes, opens and merges the PR. An agent never does** — `git commit`,
`git push` and `gh pr` are denied in `.claude/settings.json`. An agent may create the branch
(`git switch -c`) and must leave the change uncommitted, with every new file `git add -N`'d so
`git diff` shows it.

**One branch and one PR per stage**, from an up-to-date `main`. Branch names are
`<type>/<short-kebab-subject>` with a Conventional Commit type: `feat/vacancy-list`,
`fix/salary-input-grouping`, `chore/agent-infra`.

**Commits are Conventional Commits in English**, checked by commitlint on lefthook `commit-msg`:
`feat: add vacancy list with skeleton loading`. The subject says what the User gets, in the
imperative, under 72 characters. No AI attribution trailer.

**The pre-commit hook runs `scripts/gate.sh full`.** A red gate refuses the commit; fix the code,
never `--no-verify`.

## The handoff an agent ends with

`/build` ends by giving the User copy-ready text, all in English:

````
Branch: feat/vacancy-list            (already created)

git add <every path the change touched> && git commit -m "feat: add vacancy list"

PR title: feat: add vacancy list
PR body:
## What
<two or three lines, what the User gets>
## How
<the notable decisions, one line each>
## Checks
- [x] scripts/gate.sh e2e green
- [x] reviewed: standards, a11y, adversarial; browser-checked at 320–1280
## Not done
<deliberate omissions, or "none">
````

**`git add` names paths, never `-A` or `.`** — work that is not part of the change stays out.
