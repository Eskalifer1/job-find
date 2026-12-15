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

## How navigation and data work

- **First load.** The page draws skeleton cards, then the list. Opening a vacancy by its link starts
  its request in parallel with the page's code, not after it.
- **Filters.** Search applies 300 ms after the last key, city and remote at once, salary with
  "Знайти" or Enter. Each change goes to the URL and returns to page 1. The previous list stays on
  screen, dimmed, until the new one lands. Invalid params are ignored.
- **Pagination.** Page numbers are real links, so they open in a new tab. The next page is loaded
  in advance. A page past the last one says so and links to the first.
- **List to vacancy.** Hovering or focusing a card loads its details in advance. The vacancy opens at
  once from the list's data and refreshes in the background.
- **Back to the list.** "До списку вакансій" goes back in history, so the filters, page and scroll
  position return. On a vacancy opened by a direct link it leads to `/`.
- **Saving a vacancy.** The heart changes after the server confirms, in the list and the details
  together. On an error it stays as it was and a toast says so.
- **Failures.** A network error or a 5xx is retried twice, then shows a message with a retry button.
  An unknown vacancy or address shows a not-found page with a link to the list.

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
- `vercel.json` sends a Content Security Policy and other security headers. Styles allow
  `unsafe-inline`, because sonner injects its stylesheet at runtime; scripts do not.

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

- **A state manager (Redux, Zustand)** — there is no global client state to keep in one. Vacancies
  and cities are server data, cached by TanStack Query; filters and the page live in the URL; the
  rest is local to a component. A store would hold a second copy of data that already has an owner.
  In a codebase already on Redux Toolkit I would use it for shared client state.
- **A form library (React Hook Form, Formik)** — the only form is four filters with no validation
  messages. Three of them read and write the URL through nuqs, and the salary is read from
  `FormData` on submit. A library would add one more state to keep in sync with the URL. For a
  form with many fields, validation errors or steps I would take React Hook Form with Zod.
- **i18n** — the UI is Ukrainian only. Every string already sits in one module
  (`src/shared/copy/`), so adding a locale means swapping it for `react-intl` or `i18next` catalogs
  without touching the components.
- **Next.js and SSR** — Work.ua's vacancy lists Vite and no Next.js, and describes moving server
  pages to React step by step, so a Vite app is closer to the code this would join. SSR would also
  gain little here: the data sits behind a personal URL and the site is `noindex`, so there is
  nothing to rank. The cost: a shared vacancy link previews with the app's general title and
  description, and an unknown vacancy answers 200, not 404. A public job site needs its vacancy
  pages rendered on the server.
- **Dark mode** — the mock has one light theme. Colors are already tokens in `@theme`, so a second
  set of values is where it would start.
- **PWA/offline** — a vacancy list is only useful fresh, and saving a vacancy needs the network.
- **Error tracking (Sentry)** — it needs an account and a key. Render errors show a fallback page
  but are not reported anywhere.
- **A "my favorites" page** — the API has no endpoint that lists favorites.
- **Optimistic favorite toggles** — the UI updates after the server confirms the change. A future
  improvement could update the heart immediately and roll it back if the request fails.
- **The token in the client bundle** — the API is designed to be called from the browser with a
  personal URL; a production app would proxy it through its own backend.
