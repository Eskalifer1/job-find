# Implementer brief

The template `/build` fills before spawning `implementer`. The implementer has no memory of the
conversation, so the brief is the whole spec; what the brief does not say, the implementer guesses.
How the run itself goes is `.agents/skills/build/SKILL.md`.

**Fill every section; write `none` rather than delete one.** Paste facts (an API shape, Figma
values, copy) instead of pointing at the conversation. Point at a repo doc instead of restating it.

```markdown
# Brief: <stage name>

## Branch
<type>/<subject> — already created and checked out.

## Request
<the User's words, verbatim, plus the stage line from the plan>

## Acceptance criteria
- <observable behavior, one per line — what a User or a test sees, not how it is built>

## Scope
Touch: <paths or folders to create or change>
Leave alone: <paths that look related and are not part of this stage>

## Standards
Profiles: <ui | data | test, as many as the files need>
Feature doc: <docs/features/<feature>.md — the spec of what to build; its sections this stage covers>
Docs that decide this stage: <docs/agents/coding-standards/<doc>.md → section, docs/design.md → section>

## Facts
<what the feature doc does not hold: Figma values fetched for this stage (node id → sizes, spacing,
text), API edge cases from the samples. Everything the implementer cannot look up in the repo.>

## Tests
<the behaviors to cover and at which layer (docs/testing.md), the edge cases that must have a test>

## Not in this stage
<what a later stage does, so it is not built early>
```
