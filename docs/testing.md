# Testing

Which test layer a behavior gets, how a test is written, and the test-first loop. The gate that
runs them is `scripts/gate.sh`; CI is `.github/workflows/ci.yml`.

## Layers

| Layer | Tool | Where | What it proves |
| --- | --- | --- | --- |
| Unit | Vitest | `src/**/index.test.ts` | A pure function: parsing, formatting, pagination range, plural forms. |
| Integration | Vitest + RTL + MSW | `src/**/index.test.tsx` | A component or page against mocked HTTP: filters write the URL, pagination, the heart's return on a failure. |
| End to end | Playwright + axe | `e2e/<flow>.spec.ts` | A User flow in a real browser on demo mode, desktop and mobile, with zero axe violations. |

**Test behavior through what the User perceives**: `getByRole` with the accessible name first,
`getByLabelText` for fields, `getByText` for copy. `getByTestId` only when no role or text exists.
`userEvent`, never `fireEvent` — except an event no User can cause, such as an `<img>` `error`.

**A test reads UI text from `COPY`, at every layer.** Only data the API returns, such as a vacancy
title or a city name, is written literally.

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
- `scripts/gate.sh full` — fast + `vite build` + the size budgets (`size`, which runs only after a
  green build). The lefthook pre-commit runs this.
- `scripts/gate.sh e2e` — full + Playwright. CI runs this.
- `yarn test:e2e` — Playwright alone. `playwright.config.ts` builds the app with
  `VITE_API_BASE_URL` empty into `node_modules/.tmp/e2e-dist` and serves it with `vite preview` on
  port 4399, so the specs run on demo data whatever `.env` holds and never reach a real API.
  Chromium must be installed (`yarn playwright install chromium`).
- `yarn test:coverage` — Vitest with v8 coverage over `src/**/*.{ts,tsx}`, tests, `src/test/` and
  `src/mocks/` excluded. Untested files show as 0%. Not in the gate.
- `yarn size` — gzip budgets, checked by size-limit against an existing `dist/`: first-load JS 190 kB,
  details page chunk 6 kB, CSS 8 kB. Vite writes `dist/.vite/manifest.json` (`build.manifest`) and
  `.size-limit.ts` reads it, so no hashed chunk name is configured. First load is the `index.html`
  entry plus every chunk it imports statically, transitively, so a newly split initial chunk is
  counted with no edit. The details budget is the `VacancyDetailsPage` chunk plus static imports
  not already in first load. CSS is every `.css` file in `dist/`. The mock worker chunk is a
  dynamic import and in no budget. A missing manifest, entry, details key, chunk file or CSS file
  fails with a message; nothing is skipped.
- `yarn analyze` — treemap with gzip sizes in `bundle-report.html` (gitignored). Builds into
  `node_modules/.tmp/analyze-dist`, leaves `dist/` alone, loads the visualizer only in
  `--mode analyze`. Manual, not in the gate.
- `yarn vitest run <path>` — one file while iterating.

## End-to-end specs

- **One spec per flow** in `e2e/<flow>.spec.ts`: `filters`, `pagination`, `details`, `favorites`;
  `axe.spec.ts` scans six page states (list, empty result, page past the last, details, vacancy not
  found, unknown route) for WCAG 2.0–2.2 A and AA.
- **Specs import `COPY` through the `@/` alias**: `tsconfig.e2e.json` extends the app config for
  `e2e/` and `playwright.config.ts`, and Playwright resolves the alias from `tsconfig.json`.
- **Two projects, both Chromium**: `desktop` (Desktop Chrome) and `mobile` (Pixel 7). CI installs
  Chromium only, so no iPhone (WebKit) device.
- **Assert, never wait**: Playwright's web-first assertions retry; no fixed timeouts. An axe scan
  runs only after the state's own text is visible, so the scan sees the state it names, not the
  loading view.
- **The details flow is also walked by keyboard**: focus on the back link after opening a card, on
  the same card link after going back (`useRouteFocus`), and the tab title on list, search and
  details.
- **Failure paths stay in Vitest.** MSW answers in a service worker, which `page.route` does not
  see, and the integration tests already cover them.
- **A failed CI run uploads `test-results/` and `.scratch/checks-*.log`** (`include-hidden-files`,
  because `.scratch/` is a dot folder). Traces are kept (`retain-on-failure`). The
  gate's `--reporter=line` means no HTML report is written there.
