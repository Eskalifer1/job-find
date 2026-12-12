---
name: docs-sync
description: Sync the docs (CONTEXT.md, docs/, CLAUDE.md, README) with a change just made or decided, so they never drift. Proposes before writing, except inside /build. /docs-sync
---

## Two ways in

- **Called directly** — usually right after a conversation that settled something worth documenting (a new/changed term, a decision, a feature behavior), even before any code exists for it.
- **Called by `/build`** at its docs step, over everything that run changed.

## Process

### 1. Gather inputs — conversation first, diff as the safety net

- **Conversation**: has this session explicitly discussed or decided something that belongs in a doc — a term, a behavior, a decision — regardless of whether code exists for it yet? This is the primary signal when called directly.
- **Diff**: the branch against `main` plus the working tree — `git diff $(git merge-base main HEAD)`, which covers every new file the write hook `git add -N`'d. A check for anything the conversation didn't call out explicitly, and the primary signal when called from `/build`.

Use both when both are available.

If neither input has anything doc-relevant, say so and stop.

### 2. Classify what changed

Bucket by what kind of fact changed:

- **What one feature does** — its behavior, URL params, states, edge cases, look, breakpoints, copy → `docs/features/<feature>.md`. A new feature gets a new doc in the shape of its siblings (first line, `Status`, Figma nodes, behavior sections, a closing `Copy` table). A stage that builds what the doc specifies flips its `Status` to `built` and corrects every line the code settled differently.
- **What every surface shares** — a Figma node read, a token, an icon, an app-wide state → `docs/design.md`.
- **Domain language** (new/renamed entity, field, term) → `CONTEXT.md`'s glossary.
- **How code is written** — a pattern any feature would follow (fetching, URL state, components, …) → `docs/agents/coding-standards/*.md`, but that is `/learn`'s job, and this skill only points at it. A standard names a feature only as a one-line example; a rule that holds for one feature alone belongs in its feature doc.
- **Test layers or the test-first loop** → `docs/testing.md`.
- **Process/tooling/convention** → `CLAUDE.md`.
- **Agent-workflow convention** → the relevant `docs/agents/*.md`, `.claude/skills/*/SKILL.md` or `.claude/agents/*.md`.
- **Something deliberately not done, or how to run the project** → `README.md`.

A single change can land in more than one bucket. Read this list from CLAUDE.md's `## Where to look, by task` section at the start of each run rather than treating the list above as fixed.

### 3. Check each candidate doc before proposing anything

Open every doc a bucket points to and compare it against the change. Only flag what's actually invalidated — don't pad a doc with detail the change didn't add.

### 4. Grep pass for indirect staleness

The primary doc for a change isn't always the only place it's mentioned. Grep `CONTEXT.md`, `CLAUDE.md`, and all of `docs/` for the term(s)/slug(s)/identifier(s) involved — including the **old** name when something was renamed, since the diff itself won't contain it anymore. A hit outside the primary doc that **repeats** the rule is a finding too, not just one that disagrees: leave a pointer in the secondary doc rather than edit the same rule twice. One repeat is deliberate and is **not** a finding:

- **CLAUDE.md's `## Where to look, by task` bullets** restate the rules they point at on purpose — they are the only copy always in context.
A hit outside the primary doc that now disagrees is the drift this skill exists to catch.

### 5. Propose — don't write yet

Present a short plan to the user before touching any file: which docs you intend to update and why, and which candidate docs you checked and are leaving as-is (and why). Wait for confirmation or feedback.

Never apply edits before this checkpoint, even when the change seems obvious — **except when
called by `/build`**: that flow asks nothing before its handoff, so apply the plan and hand the
list of docs changed and left alone to the handoff report, where the user answers once.

### 6. Apply the confirmed updates

### 7. Deletion pass — fresh eyes, cutting only

Hand **every** doc written or edited in step 6 to **one** subagent, in a single call. Its only inputs are the file paths and `.claude/rules/writing-docs.md` — no transcript, no reason for the change. Its brief: return the lines to cut and why, grouped by file, never a rewrite or an addition.

**The pass reports the trace `writing-docs.md` asks for** — per file, the line count before and after, and the largest section it considered and kept with what makes it survive. **A file it returns no cuts for is reported as such and left alone**; padding a report with a cut that loses a condition is the one failure this pass can cause.

**One subagent for all of them, not one per file.** What the pass needs isolating from is the reason the edit was made, and that reason is the same for every file in the set; a context per file buys nothing and pays a fresh entry price each time.

Apply the cuts that hold.

### 8. Report

Close with a short report: which docs changed (one line each), what the deletion pass cut, which were checked and left alone, and anything still open.

## Known gaps (not solved by this skill)

- **State that changes outside git** — a dashboard setting, a deployed env var — is never in a diff. This skill can't catch that class of drift by design; it relies on being invoked directly, from conversation, whenever such state changes.
- **Decisions made in conversation but never invoked** — if this skill isn't called, nothing checks anything. There is no background watcher; outside `/build` it runs only when asked.
