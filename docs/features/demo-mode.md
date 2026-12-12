# Demo mode

The app running on MSW fixtures, so `yarn install && yarn dev` works for a reviewer without an API
token, and Vitest and Playwright never touch the network. How the code is written is
`docs/agents/coding-standards/`; this doc is what the feature does.

**Status: built** (stage 3).

## When it runs

- **`VITE_API_BASE_URL` empty, whitespace or missing** → MSW starts in the browser before the app
  renders, and a banner says the data is a demo. The env is parsed once with Zod at startup; a set
  value that is not an http(s) URL throws, without printing it.
- **`yarn dev:demo`** forces demo mode over a local `.env`.
- **Requests go to `/api/...` on the current origin**, so handlers never collide with SPA routes
  such as `/vacancies/:id`.
- **A worker that fails to start** (insecure origin, private window) is logged and the app renders
  anyway, so its error states show instead of a blank page.
- **Vitest** forces it empty (`test.env` in `vite.config.ts`), so a test never reads the local
  `.env`; Playwright does the same through its `webServer.env`.

## What the handlers answer

The same handlers serve demo mode, Vitest and Playwright, and follow the real API:

- **`GET /vacancies`** filters by `q` (title and company name, trimmed, case-insensitive), `city`,
  `salaryFrom` (compared with the top bound, `to ?? from`; a vacancy without a salary drops out),
  `remote=1`; 10 per page, newest first; answers `{ items, total, page, pages }`.
- **Numbers in the path or query are plain digits only** — `1e0`, `0x1`, `2.0`, a sign or an unsafe
  integer is not a number. An empty `city` or `salaryFrom` is no filter; a `city` that is not a
  known id matches nothing; an invalid `page` is page 1; a page past the last answers `items: []`
  with the requested `page`; an empty result has `pages: 0`.
- **`GET /vacancies/:id`** → the vacancy, or `404`.
- **`GET /cities`** → the cities the fixtures use.
- **`POST` / `DELETE /favorites/:id`** → `204`; favorites live in memory, start with the ones the
  fixtures mark, and reset on reload.

## Fixtures

Parsed by the same Zod schemas as the API, and covering what the real data
holds: `null` salary and logo, a non-square logo, a 100-character title, 9 tags, multi-line
descriptions, a closed and a hot vacancy, dates relative to now in an order that does not change
with the time of day, and enough vacancies for several pages.

## Copy

| Where | Text |
| --- | --- |
| Banner | `COPY.demo.banner` in `src/shared/copy/` |
