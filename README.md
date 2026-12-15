# Vacancies

A vacancy-search SPA: a list with search, filters and pagination, a details page, and favorites
saved through the API. React 19 + TypeScript, built from a Figma mock as a take-home for Work.ua.

## Run it

Requirements: Node 26 (`.nvmrc`) and any `yarn` on the PATH — it hands over to the Yarn 4 release
vendored in `.yarn/releases`. Node 25+ no longer ships Corepack, so on a fresh install run
`npm i -g yarn` first.

```sh
yarn install
cp .env.example .env    # optional: put your personal API URL in VITE_API_BASE_URL
yarn dev                # http://localhost:5173
```

**Without an API URL the app runs in demo mode** on mocked data (MSW), with a banner saying so,
so the project can be reviewed without a token.

| Command | What it does |
| --- | --- |
| `yarn dev` / `yarn build` / `yarn preview` | Vite dev server, production build, preview of the build |
| `yarn dev:demo` | Dev server in demo mode even when `.env` holds an API URL |
| `yarn test` | Vitest (unit and integration) |
| `yarn test:coverage` | Vitest with a coverage report that also counts source files no test imports (not part of the gate) |
| `yarn test:e2e` | Playwright on demo mode, desktop and mobile, with axe; builds and serves its own demo-mode copy of the app |
| `yarn size` | Gzip size budgets on an existing `dist/` (run `yarn build` first): first-load JS 190 kB, details chunk 6 kB, CSS 8 kB |
| `yarn analyze` | Treemap of the bundle with gzip sizes, written to the gitignored `bundle-report.html`; builds into `node_modules/.tmp`, so `dist/` stays as it was (not part of the gate) |
| `yarn check` / `yarn check:fix` | Biome lint and format |
| `yarn typecheck` / `yarn spellcheck` | `tsc -b` / cspell (English + Ukrainian) |
| `scripts/gate.sh [fast\|full\|e2e]` | Everything above in one call — what CI and the pre-commit hook run |

## Stack and why

- **Vite SPA, no SSR.** The API is personal (a token in the URL) and there is nothing to index.
- **React Router (data mode)** for routing, **TanStack Query** for server state, **the URL** as
  the single source of truth for filters and the page, so every search is a shareable link and the
  back button works.
- **Zod** validates every API response and the URL params.
- **nuqs** for the URL state the filter form edits — the live search's debounce, Back/Forward sync
  and history entries come from it instead of a hand-written layer.
- **Tailwind v4** with the Figma tokens in `@theme`; no UI kit. Classes combine through `cn()`
  (`clsx` + `tailwind-merge`, told about the custom type steps), and icons are `.svg` files
  imported as components with `vite-plugin-svgr`.
- **React Compiler** instead of hand-written memoization.
- **Biome** for lint and format. Oxc (`oxlint` + `oxfmt`) or ESLint + Prettier would do the same
  job; Biome is one fast tool with one config.
- **Native `<select>` and checkbox**, styled. A production design system would take an accessible
  headless Select (React Aria or Radix) for a searchable, styled list; for one city filter the
  native control is fully accessible and costs nothing.

## Quality

- Vitest + React Testing Library + MSW for logic and integration; Playwright + `@axe-core/playwright`
  for the main flows on desktop and mobile.
- Coverage of `src/` (`yarn test:coverage`, Vitest with the v8 provider, untested files counted):
  **95.4% statements, 91.7% branches, 99.2% functions, 99.2% lines**. It is a number to watch, not a
  gate.
- Bundle budgets, gzipped: first-load JS 190 kB, details page chunk 6 kB, CSS 8 kB. The mock server
  chunk is excluded because only demo mode loads it. CI fails a PR that goes over a budget.
- `scripts/gate.sh` runs Biome, `tsc`, cspell, a reduced-motion rule, Vitest, the build, the size
  budgets and Playwright. lefthook runs it before every commit and commitlint on the message; GitHub
  Actions runs it on every PR.

## Working with AI agents

[AGENTS.md](AGENTS.md) routes Claude Code and Codex to the same repository rules and workflows.
Start work with `/build` in Claude Code, `$build` in Codex, or a plain-language request.

1. The implementer works test-first from a brief. Independent agents review requirements,
   standards, accessibility, regressions and, for UI changes, the rendered app in headless Chrome.
2. The parent triages findings, runs at most two fix rounds and syncs the docs. The same gate
   runs for agents, pre-commit and CI.
3. The handoff gives me the exact paths, commit message and PR text to use.

Skills and roles load on demand. Review effort scales with the diff, and the gate reuses checks
when inputs are unchanged. Setup and maintenance are in the [AI workflow guide](docs/agents/workflows.md).

## Deliberately not done

- **i18n** — the UI is Ukrainian only. Every string already sits in one module
  (`src/shared/copy/`), so adding a locale means swapping it for `react-intl` or `i18next` catalogs
  without touching the components.
- **Dark mode, PWA/offline, SSR, error tracking (Sentry)** — out of scope for the task.
- **A "my favorites" page** — the API has no endpoint that lists favorites.
- **Optimistic favorite toggles** — the UI updates after the server confirms the change. A future
  improvement could update the heart immediately and roll it back if the request fails.
- **The token in the client bundle** — the API is designed to be called from the browser with a
  personal URL; a production app would proxy it through its own backend.
