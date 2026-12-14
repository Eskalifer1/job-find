# Layers and structure

Which layer code belongs to and what each may hold. Names are `naming.md`; imports are
`imports.md`. The import fences are machine-enforced by `style/noRestrictedImports` overrides in
`biome.json`, which are the source of truth.

## Layers

```
src/
  app/        Router, providers, error boundary, the app shell. Composes pages.
  pages/      One folder per route. Thin: reads the route, composes features.
  features/   vacancies/ — the business behavior. Features never import each other.
  api/        The backend boundary: fetch client, Zod schemas, query keys and query options.
  shared/     Domain-free code: ui primitives, icons, format helpers, generic hooks.
  mocks/      MSW handlers and fixtures, shared by demo mode, Vitest and Playwright.
  styles/     index.css — Tailwind and the @theme tokens.
  test/       Vitest setup and render helpers.
```

Imports flow downward: `app → pages → features → api → shared`. **Sideways is forbidden** — a
feature never imports another feature, a page never imports another page.

- **One feature needs another's UI → compose them in the page** (a `ReactNode` slot). An action
  on the feature's own entity is not another feature: saving a vacancy lives in
  `features/vacancies`, so the card renders its heart itself.
- **Code a second layer needs moves down** to the layer that owns it: `api/` when it reads an API
  shape, `shared/` when it does not. The second call site is the trigger, not the third.

`mocks/` imports `api/` (schemas and types, so fixtures cannot drift) and is imported only by
`main.tsx` (demo mode), `src/test/` and `e2e/`.

## `api/` — the backend boundary

Every request that leaves the browser lives here, and nowhere above it calls `fetch`.

- **`api/client/`** — the one `fetch` wrapper: base URL from `import.meta.env.VITE_API_BASE_URL`,
  `AbortSignal` passed through, a non-2xx answer thrown as `ApiError` carrying `status`, every body
  parsed by the caller's Zod schema. A schema mismatch is an error, never a silent `as`.
- **`api/<domain>/`** (`vacancies/`, `cities/`) — the schema, the inferred types, the query key
  factory and the `queryOptions` / mutation functions for that domain. Data-fetching rules are
  `data-fetching.md`.

**A call answers in the shape the UI reads.** Mapping the API's shape onto the UI's happens once,
here, so an API change touches `api/` and nothing above it.

## `features/`

One folder per business feature; what each one does is its doc in `docs/features/`. Inside a
feature:
`components/<Name>/`, `hooks/<useName>/`, `lib/<name>/` — each a folder with `index.ts(x)`
(`naming.md`). Create a segment when there is something to put in it.

## `shared/`

No business-domain knowledge. A **component** moves here only when a second feature uses it and it
would make sense in any app. A **generic function** (a formatter, a guard) may start here on first
use if it is inherently generic. Segments: `ui/`, `icons/`, `lib/`, `hooks/`, `constants/`,
`copy/`.

**`shared/copy/` is the one domain-aware exception**: every UI string lives in its `COPY` object,
grouped by surface (`COPY.list`, `COPY.card`, `COPY.details`), so the text is reviewed in one place
and an i18n layer later replaces one module. Components read `COPY`; JSX holds no Ukrainian
literal. Plural and date wording are functions there too, built on `Intl`.

## `pages/` and `app/`

A page reads route params and the URL state hook, renders its own `<title>` (React hoists it into
`<head>`), and composes features.
It holds no fetching and no business rules. `app/` owns `createBrowserRouter`, `QueryClientProvider`,
the toaster, the error boundary and the shell; nothing imports `app/` except `main.tsx`.
