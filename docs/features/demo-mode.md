# Demo mode

The app running on MSW fixtures, so `yarn install && yarn dev` works for a reviewer without an API
token, and Vitest and Playwright never touch the network. How the code is written is
`docs/agents/coding-standards/`; this doc is what the feature does.

**Status: specified** — built in stage 3.

## When it runs

- **`VITE_API_BASE_URL` empty or missing** → MSW starts in the browser before the app renders, and
  a banner says the data is a demo. The env is parsed once with Zod at startup.
- **Vitest** forces it empty (`test.env` in `vite.config.ts`), so a test never reads the local
  `.env`; Playwright does the same through its `webServer.env`.

## What the handlers answer

The same handlers serve demo mode, Vitest and Playwright, and follow the real API:

- **`GET /vacancies`** filters by `q` (title and company name, case-insensitive), `city`,
  `salaryFrom` (a vacancy without a salary drops out), `remote=1`; 10 per page, newest first;
  answers `{ items, total, page, pages }`.
- **`GET /vacancies/:id`** → the vacancy, or `404`.
- **`GET /cities`** → the cities the fixtures use.
- **`POST` / `DELETE /favorites/:id`** → `204`; favorites live in memory and reset on reload.

## Fixtures

Parsed by the same Zod schemas as the API, and covering what the real data
holds: `null` salary and logo, a non-square logo, a 100-character title, 9 tags, multi-line
descriptions, a closed and a hot vacancy, dates relative to now, and enough vacancies for several
pages.
