# Standards axis

The review axis that judges a change against this repo's written coding standards. What may be
reported at all is `docs/agents/coding-standards/review-boundaries.md`; accessibility is its own
axis (`.agents/skills/a11y-review/SKILL.md`).

## Read first

`.agents/bin/standards.sh` with the profiles the changed files earn — `ui` for a `.tsx`, `data` for
`src/api/` or a hook reading the query cache or the URL, `test` for a test file — in one call. Those
docs are the rule book; a finding cites one of them by path and line.

## What to walk, per changed file

1. **Place** — the layer and folder (`layers.md`, `naming.md`). Biome holds the import fences;
   report what it cannot see: domain logic in `shared/`, fetching in a component, a page holding
   business rules.
2. **Shape** — one primary export, exports last, no barrel (`imports.md`); a value with meaning is
   a named constant (`abstraction.md`); types inferred from the Zod schema, no `as` on API data
   (`typescript.md`).
3. **State** — the ladder in `components.md`: URL state read only through the URL hook, server data
   only through `api/` query options, nothing from the query cache copied into `useState`.
4. **Data** — keys from the factory, `signal` passed, an optimistic mutation's pending value and
   its `scope` (`data-fetching.md`); empty values out of the URL, normalization with `replace`
   (`url-state.md`).
5. **Styling** — tokens over arbitrary values, `motion-safe:`, no focus utilities (`styling.md`).
6. **Tests** — the layer matches `docs/testing.md`; queries by role; MSW at the network, no
   `vi.mock` of `api/`.
7. **Comments** — only a _why_, one or two lines, JSDoc included; one that restates the code is a
   finding, a missing JSDoc is not (`documentation.md`).

## Report

One line per finding, in the `FINDING` shape `/review-changes` section 7 gives:
`<high|medium|low> — file:line — doc:line — one-sentence claim`. Zero findings is one line.
