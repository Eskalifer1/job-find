---
name: build
description: The default way any change is made here — brief, implementer subagent test-first, parallel review (requirements, standards, a11y, adversarial, browser), ≤2 fix rounds, docs, copy-ready commit. /build <what to do>
argument-hint: "<what to do>"
allowed-tools: Bash(scripts/gate.sh *), Bash(.agents/bin/standards.sh *), Bash(git diff *), Bash(git status *), Bash(git log *), Bash(git switch -c *), Bash(git branch --show-current), Read, Write, Edit, Grep, Glob, Agent, SendMessage
---

# Build

The request is the skill argument, or the User's last message when no argument was supplied.

## Where the tree stands

!`.agents/bin/build-context.sh`

Use the orientation above if it was expanded. Otherwise run `.agents/bin/build-context.sh` once.

## How this run behaves

- **This context orchestrates and triages; it writes no feature code.** The `implementer` subagent
  builds, other subagents review, so the code is never judged by the context that wrote it.
  **Invoking this skill is the request for those subagents.** Follow the dispatch instructions in
  `docs/agents/workflows.md` for your client.
- **Nothing is asked before the handoff.** Where the request reads two ways, take the likelier
  reading, log it under `ASSUMED`, and go on. The exception is an irreversible act outside the repo.
- **No agent commits, pushes or opens a PR** (`docs/git-workflow.md`). The run ends with text the
  User copies.
- **Uncommitted work listed above that this run did not make is the User's.** Log it under
  `BASELINE`, keep it out of the change and the `git add` line, and discount a finding that lands
  only on it.
- **`.scratch/build/log.md` is the record**, overwritten each run: one block per step that returned
  something. The handoff is assembled from it, not from memory.

## Steps

### 0 — record the request and branch

Write the request **verbatim** to `.scratch/request.md` and start `.scratch/build/log.md`. On
`main`, create the stage branch: `git switch -c <type>/<subject>` (`docs/git-workflow.md`). Already
on a feature branch for this stage, stay.

### 1 — brief

Read `CONTEXT.md`, the feature's doc in `docs/features/`, the other docs the request touches
(AGENTS.md → Where to look) and the code it lands in. **Fill `docs/agents/brief-template.md`** into
`.scratch/build/brief.md`; the feature doc is the spec, so the brief points at its sections rather
than restating them. A request for a feature with no doc yet writes that doc first, in the shape of
its siblings, and the brief points at it.

- **Figma data is fetched here, never by a subagent** — they cannot answer a permission prompt. One
  `get_design_context` per new component, on the node from the feature doc or `docs/design.md`,
  pasted under `Facts` and recorded in the feature doc at step 6.
- **A large request is cut into stages**, each one PR; build the first, list the rest in the handoff.

### 2 — implement

One `implementer`, prompt: `Read .scratch/build/brief.md and build it.` Log its
report. `STATUS red` that it could not fix goes straight to the handoff.

### 3 — review, in one message

Launch together:

- **One `review-changes`** in the background with the prompt `Mode: full`.
- **One `browser-check`** when the diff touches `src/app/`, `src/pages/`,
  `src/features/`, `src/shared/` or `src/styles/` — hand it the URLs and the acceptance criteria.
- **The `adversarial-review` skill** runs in this context. Invoke it after the other two are
  launched; its `Already known` is `none` on this first round.

Wait for the review report and the browser report; append each to the log.

### 4 — triage

- **A gate failure is always fixed.**
- **A finding names its rule or its failing input** (`review-boundaries.md`); taste is dropped with
  one log line.
- **A browser measurement is fact; whether it is wrong for this design is this context's call**,
  against the feature doc and `docs/design.md`.
- **A fix outside the brief goes to the User** as a numbered question, not into the change.

### 5 — fix rounds, at most 2

Send the surviving findings to the same implementer (its agent ID from step 2), one line each with
file, line and rule. Wait for its report, then launch a fresh `review-changes` with
`Mode: recheck <axes that had findings>`. Repeat `browser-check` if a finding was visual, and
`adversarial-review` with the earlier findings under `Already known` if it had any. Stop after
two rounds and report any remaining findings in the handoff.

### 6 — docs

`/docs-sync` when the change added behavior, a module, a config or a design fact; it applies its
plan without asking inside this run. A stage that built a feature always runs it, so the feature
doc's `Status` reads `built` and matches the code. A correction from the User about how code is written runs
`/learn`.

### 7 — final gate and handoff

`scripts/gate.sh e2e` when step 3 ran a browser check, `scripts/gate.sh full` otherwise — once,
last.

**The handoff, in Ukrainian** (AGENTS.md), assembled from the log:

- **Що зроблено** — a few lines, the way the User would say it.
- **Як перевірено** — the gate, what each review found, what was fixed, dropped and why.
- **Припущення** — every `ASSUMED` line.
- **Питання** — numbered, each with options and a recommendation; or none.
- **Далі** — the next stage.

Then **the copy-ready block, in English**, in the exact shape of `docs/git-workflow.md` → The
handoff: branch, `git add <paths> && git commit -m "…"` naming every path the change touched and
no `BASELINE` path, PR title and body.

**Stop there.** A change the User wants different is the next `/build`.
