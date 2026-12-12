---
name: review-changes
description: Judge the branch's change against the request that asked for it — the full gate, the request's requirements, the standards and a11y axes the diff earns, one verdict per thing asked. Reads only. /review-changes [full|recheck]; /build's review step.
argument-hint: "[full|recheck]"
context: fork
agent: general-purpose
background: false
model: sonnet
effort: medium
allowed-tools: Bash, Read, Grep, Glob, Agent
---

# Judge the change — `$0` round

**Report what you find and stop. Change no file.** The agent that called this owns every fix.

**Read no `.scratch/` file the author wrote** except `.scratch/request.md` — the User's request,
copied verbatim. A critic handed the author's reasoning reproduces it and calls the result correct.
The request, the diff and the repo are the whole input; `review.diff`, `review-axes.md` and
`checks-*.log` are this skill's own tooling.

## 1. Where the change stands

!`.claude/bin/review-context.sh "$0" head`

**That block is the shape of the diff and cost no turn. Do not run `git diff`, `git status` or
`git log`.** The diff itself is `.scratch/review.diff`, already written: **read it once, whole.**

**An empty file list is a broken call, not a clean change.** Say so and stop. **Report a
suspiciously thin diff** rather than judging it — a file never `git add -N`'d is invisible here.

## 2. What the round covers

**`full` (the default)**: the gate, the requirements, every axis `RUN:` names, a verdict per thing
asked. **`recheck`** runs after a `full` round whose findings changed code: the gate, the verdicts,
and only the axes that found something the first time. **A `recheck` whose `DELTA` is under 20
lines runs no axis.** Say which under `AXES SKIPPED`.

## 3. Gate

**`GATE: skip`** — report `full gate: green, inputs unchanged` and run nothing. **`GATE: run`** —
`scripts/gate.sh full`, once. **Red stops this skill**: report what the script printed, verbatim.

## 4. Requirements

The request is `.scratch/request.md`. **Absent, the change itself is the only spec** — say so and
report section 6 as `none — no request on file`.

**A divergence is a part of the request the code does not meet, meets differently, or meets more
widely than asked** — a change that also refactors unrelated files diverges. Style, layering and
latent bugs are not divergences; section 5 and `/adversarial-review` own those.

## 5. Review axes

**`RUN:` is the list, and the appendix below holds their text or their paths.** Open no other
standards doc to invent an axis of your own.

- **`SPLIT: no`** — carry the axes yourself, in sequence, from the appendix.
- **`SPLIT: yes`** — one `subagent_type: review-axis` per axis, **all in one message**, each handed
  its axis path and the base from section 1. Launch them **last**, after sections 4 and 6 are
  written, and return in the same turn: their findings reach the caller as task notifications.
  `AXES RUN` then reads `launched: <axis, …> — findings arrive to the caller`.

**Invoking this skill is the request for those subagents.**

## 6. Asked for

Break the request into the things it asks for, one line each: **met, not met, or out of scope**,
with the file and line that meets it.

## 7. Report

**Terse, English — read inside another agent's context.**

```
GATE     <level>: green | red — the script's output verbatim
DIVERGE  none | file:line — part of the request — what stands instead — misses|differs|exceeds
AXES RUN <axis: n findings, …>   AXES SKIPPED <axis: reason, …>
FINDING  <high|medium|low> — file:line — rule, by doc and line — one-sentence claim
ASKED    <thing asked> — met|not met|out of scope — file:line
ASK      <a call genuinely open, both readings, a recommendation>
```

**A section with nothing to say is one word: `none`.**

## Appendix — the axes `RUN:` named

!`.claude/bin/review-context.sh "$0" axes`
