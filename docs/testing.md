# Testing

Which test layer a behavior gets, how a test is written, and the test-first loop. The gate that
runs them is `scripts/gate.sh`; CI is `.github/workflows/ci.yml`.

## Layers

| Layer | Tool | Where | What it proves |
| --- | --- | --- | --- |
| Unit | Vitest | `src/**/index.test.ts` | A pure function: parsing, formatting, pagination range, plural forms. |
| Integration | Vitest + RTL + MSW | `src/**/index.test.tsx` | A component or page against mocked HTTP: filters write the URL, pagination, the heart's rollback. |
| End to end | Playwright + axe | `e2e/<flow>.spec.ts` | A User flow in a real browser on demo mode, desktop and mobile, with zero axe violations. |

**Test behavior through what the User perceives**: `getByRole` with the accessible name first,
`getByLabelText` for fields, `getByText` for copy. `getByTestId` only when no role or text exists.
`userEvent`, never `fireEvent` — except an event no User can cause, such as an `<img>` `error`.

**HTTP is mocked at the network, never at the module.** Integration tests use the MSW handlers
from `src/mocks/` and override one per test with `server.use(...)` for an error or an edge case.
`vi.mock` of `api/` or of `fetch` is not used.

**A test that needs the router or the query cache renders through the helper in `src/test/`**,
which gives each test a browser router on jsdom's history at a given URL — nuqs writes to `window.history`, which a memory router never sees.
Assert URL state on `window.location` and `history.length`.

**Time is fixed** with `vi.setSystemTime` in any test touching relative dates.

## The test-first loop

For a change with behavior, one seam at a time:

1. **Red** — write the smallest test that names the next behavior, run it, see it fail for the
   right reason (an assertion, not an import error).
2. **Green** — write the least code that passes it. The write hook runs the colocated test on save.
3. **Refactor** — with the test green, clean the code; the hook re-runs it.
4. Next behavior.

**Each loop covers one behavior, not one function.** A component's test file grows a `describe`
per behavior; a pure helper gets a table of inputs and outputs (`it.each`).

A change whose deliverable runs nothing — a doc, a config, a token value — gets no test, and the
handoff says so.

## Running

- `scripts/gate.sh fast` — Biome, tsc, cspell, the motion rule, Vitest.
- `scripts/gate.sh full` — fast + `vite build`. The lefthook pre-commit runs this.
- `scripts/gate.sh e2e` — full + Playwright. CI runs this.
- `yarn vitest run <path>` — one file while iterating.
