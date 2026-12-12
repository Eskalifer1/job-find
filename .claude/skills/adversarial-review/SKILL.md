---
name: adversarial-review
description: Hunt the bugs and regressions a change introduces — 1 to 4 read-only Sonnet adversaries by size (Contracts, State, Intent, Surface), merged and re-traced here, critical/high sent to a context-free refuter. /adversarial-review; /build's review step.
allowed-tools: Bash(.claude/bin/review-context.sh *), Bash(git diff *), Bash(git show *), Read, Grep, Glob, Agent
---

# Adversarial review

**Runs in the calling context**, because the merge needs every adversary's answer. Nothing here
changes a file. **Invoking this skill is the request for its subagents.**

## 1. Size and lenses

!`.claude/bin/review-context.sh tier`

**`TIER: none` — report `CLEAN — no executable source changed` and stop.** Otherwise the tier
names the lenses; it was raised one step when shared code changed (`src/api/`, `src/shared/`, the
URL state hook, the favorite mutation, query keys).

| Lens | Brief to paste into its prompt |
| --- | --- |
| **Contracts** | Every changed export, prop, schema, query key or constant: grep every call site and read what each caller got before and gets now. A Zod schema that no longer matches what the API sends (`null`, a missing field, a number as string). Stale names, JSDoc or comments tied to old behavior. A rule the standards docs state that the change breaks. |
| **State** | Query cache and URL: `undefined` before the first load, `keepPreviousData` showing the old list for the new filter, a superseded request not aborted, the optimistic toggle's snapshot and rollback across every cached list page and the detail entry, two fast clicks, a mutation settling after navigation, effects (deps, cleanup, stale closures), the filter draft not re-seeded on Back. |
| **Intent** | Walk every scenario from the request and the acceptance criteria through the code; then the same defect pattern in sibling files the change left alone; then what the change broke that worked before (`git diff <base>` of removed lines). |
| **Surface** | Every URL a User can produce: invalid params, a page past the end, an unknown vacancy id, a deep link and a reload, Back/Forward, 320px, keyboard only, a slow or failing API, demo mode vs live. |
| **All** | Tier S only: the four above, in that order of priority. |

## 2. Dispatch — one message

One `subagent_type: adversary` per lens, **all in one message**. Each prompt carries:

```
Lens: <name> — <its brief from the table>
Request: <the contents of .scratch/request.md, or the brief's request section>
Scenarios: <the acceptance criteria, one per line>
Base: <BASE from section 1>. The change is `git diff <BASE>` (working tree included).
Your area: <all changed source files | the files assigned to you>
Already known (skip): <findings /review-changes already raised, one line each, or none>
```

## 3. Merge, here

Their lists are a **union input, not a verdict**.

- **Dedupe** by location and wrong behavior; note which lenses found each.
- **Re-walk each candidate's trace in the code yourself.** It holds → a finding. It breaks → drop it,
  one line saying why.
- **Read each ledger.** A changed file nobody opened in full is yours to open before reporting.
- **Every surviving critical/high goes to a refuter** — except one that two lenses found
  independently and whose trace you re-walked yourself.

## 4. Refuters — one message

One `subagent_type: refuter` per candidate that needs one (at most 6), all in one message. Each gets
**only** the candidate block and the base — never the request or the other findings:

```
Base: <BASE>. Candidate: <location, trigger, wrong behavior, trace>
```

`REFUTED` → check the cited line yourself; it holds → drop the finding. `STANDS` → keep.
`PARTIAL` → narrow the finding to the part that holds.

## 5. Report

```
ADVERSARIAL  tier <S|M|L>, lenses <…>, refuted <n>
FINDING      <critical|high|medium|low> — file:line — trigger → wrong behavior — lenses — fix
DROPPED      <candidate — why, one line each, or none>
UNCOVERED    <what no ledger reached, or none>
VERDICT      BLOCK (any critical/high) | CONCERNS (2+ medium) | CLEAN
```
