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

> The app is built in stages, one PR each; until the last one, some commands below (`test:e2e`)
> describe where the project is going rather than what is merged.

| Command | What it does |
| --- | --- |
| `yarn dev` / `yarn build` / `yarn preview` | Vite dev server, production build, preview of the build |
| `yarn dev:demo` | Dev server in demo mode even when `.env` holds an API URL |
| `yarn test` | Vitest (unit and integration) |
| `yarn test:e2e` | Playwright on demo mode, desktop and mobile, with axe |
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
- `scripts/gate.sh` runs Biome, `tsc`, cspell, a reduced-motion rule, Vitest, the build and
  Playwright. lefthook runs it before every commit and commitlint on the message; GitHub Actions runs
  it on every PR.

## Working with AI agents

I use Claude Code personally, so the repo is set up **Claude-first**: `CLAUDE.md` is a short
switchboard that routes each kind of task to the one doc that answers it, and everything else loads
on demand.

- **One flow for every change, `/build`**: a brief → an `implementer` subagent (Sonnet) builds it
  test-first on its own branch → in parallel, `/review-changes` (requirements, coding standards,
  accessibility), `/adversarial-review` (1–4 read-only bug hunters sized to the diff, with a
  context-free refuter for serious claims) and a `browser-check` subagent measuring the UI in
  headless Chrome from 320 to 1280px → triage, at most two fix rounds → docs sync. The code is never
  judged by the context that wrote it.
- **Deterministic guardrails over instructions**: a post-write hook formats, spell-checks and runs
  the colocated test on every file an agent writes; a stop hook keeps the implementer working until
  the gate is green; the same `scripts/gate.sh` runs in the agent, the git hook and CI.
- **Agents never commit, push or open PRs** (denied in `.claude/settings.json`); I review the diff
  and do those myself from the text the flow prepares.
- **Token budget**: unused tools denied so their schemas leave the prompt, skills inject the gate
  and diff output through shell blocks instead of spending turns, review axes split across
  subagents only when the diff is large, the gate skips itself when nothing changed.

**In a team** with mixed agents, the shared rules would move to `AGENTS.md` and `.agents/skills/`
(read by Codex, Cursor, Copilot and others), with `CLAUDE.md` importing `AGENTS.md` and keeping only
Claude-specific settings, hooks and subagents.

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
