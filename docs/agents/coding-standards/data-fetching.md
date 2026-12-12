# Data fetching

How the app reads and writes API data. Where the code lives is `layers.md` → `api/`; the URL
parameters a list request is built from are `url-state.md`.

## Reading

**Every read is a `queryOptions` object exported from `api/<domain>/`**, used by `useQuery`,
`prefetchQuery` and `getQueryData` alike, so a key and its fetcher can never disagree.

**Keys come from one factory per domain** — `vacancyKeys.all`, `.lists()`, `.list(params)`,
`.detail(id)`; `cityKeys.all`. A key is built from the parsed, normalized params, never from the raw
query string, so `?page=1` and no page share one cache entry.

**Every response is parsed by its Zod schema** inside the fetcher; the inferred type is the only
type for that shape (`typescript.md`). A parse failure throws and renders the error state.

**`signal` from the query function goes to `fetch`**, so a superseded filter aborts its request.

**Defaults** live once in the `QueryClient` (`src/app/`): `staleTime` 30 s; cities override with
`Infinity`; retry up to 2 times on a network error or 5xx, never on 4xx; refetch on window focus
stays on.

**Lists keep the previous page** (`placeholderData: keepPreviousData`) so the list dims instead of
flashing a skeleton. **Details start from the list cache** (`placeholderData` from the vacancy in
any cached list page), and card hover or focus prefetches the details query.

## Writing — the favorite toggle

**Optimistic, through one mutation in `features/favorites/`**:

1. `onMutate`: `cancelQueries` for `vacancyKeys.all`, snapshot every matching list page and the
   detail entry, then write the new `isFavorite` into each with `setQueriesData` / `setQueryData`.
2. `onError`: restore the snapshot and show the toast from `docs/design.md`.
3. `onSettled`: `invalidateQueries` for `vacancyKeys.all`, so the server's truth wins.

**Mutations of one vacancy are serialized** with a mutation `scope` whose id is
`favorite-<vacancyId>`, so a fast double click lands in order and the last click wins.

**`POST` and `DELETE /favorites/:id` are idempotent and answer `204`** with no body, so the
mutation parses nothing and a network-error retry is safe; a 4xx is not retried.
