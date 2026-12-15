---
name: review-changes
description: Judge the branch's change against its request — full gate, requirements, the standards and a11y axes the diff earns, a verdict per thing asked. Reads only. /review-changes [full | recheck <axis...>]
argument-hint: "[full | recheck <axis...>]"
context: fork
agent: general-purpose
model: sonnet
effort: medium
allowed-tools: Bash(scripts/gate.sh *), Bash(.agents/bin/review-context.sh *), Read, Grep, Glob, Agent
---

# Judge the change

Run in a fresh review context. In Codex, if this skill was loaded in the parent, dispatch the
`review-changes` role with only the mode and axes. The review role runs the steps below directly.

**Report what you find and stop. Change no file.** The agent that called this owns every fix.

**Read no `.scratch/` file the author wrote** except `.scratch/request.md` — the User's request,
copied verbatim. A critic handed the author's reasoning reproduces it and calls the result correct.
The request, the diff and the repo are the whole input; `review.diff` and `checks-*.log` are this
skill's own tooling.

## 1. Where the change stands

Run `.agents/bin/review-context.sh full` or `.agents/bin/review-context.sh recheck <axes>` once,
using only the requested mode and the axis names `standards` and `a11y`. Its output holds the shape
of the diff, gate state and axes. Read `.scratch/review.diff` once, whole.

**An empty file list is a broken call, not a clean change.** Say so and stop. **Report a
suspiciously thin diff** rather than judging it — a file never `git add -N`'d is invisible here.

## 2. What the round covers

**`full` (the default)**: the gate, the requirements, every axis `RUN:` names, a verdict per thing
asked. **`recheck <axis…>`** runs after a round whose findings changed code: the gate, the verdicts,
and only the axes the caller named — none when `DELTA` is under 20 lines.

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

**`RUN:` in section 1 is the list.** Open no other standards doc to invent an axis of your own.

- **`SPLIT: no`** — section 1 printed `review-boundaries.md` and each axis's text; carry them
  yourself, in sequence.
- **`SPLIT: yes`** — one `review-axis` per axis in parallel, each handed
  the axis path and base section 1 printed. **Wait for every one**, then fold their `FINDING` lines
  into section 7 as they wrote them. **Invoking this skill is the request for those subagents.**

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
