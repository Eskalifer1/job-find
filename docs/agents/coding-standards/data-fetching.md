# Data fetching

How the app reads and writes API data. Where the code lives is `layers.md` → `api/`; URL params a
request is built from are `url-state.md`; what a given endpoint does is the feature's doc in
`docs/features/`.

## Reading

**Every read is a `queryOptions` object exported from `api/<domain>/`**, used by `useQuery`,
`queryClient.query(…).catch(noop)` (the prefetch) and `getQueryData` alike, so a key and its fetcher can never disagree.

**Keys come from one factory per domain** — `all`, `lists()`, `list(params)`, `detail(id)`. A key is
built from the parsed, normalized params, never from the raw query string, so `?page=1` and no page
share one cache entry.

**Every response is parsed by its Zod schema** inside the fetcher; the inferred type is the only
type for that shape (`typescript.md`). A parse failure throws and renders the error state.

**`signal` from the query function goes to `fetch`**, so a superseded request is aborted. The
client (`sendRequest`) also aborts every request, body read included, 10 s after it starts, with a
`TimeoutError`.

**Defaults** live once in the `QueryClient` (`src/app/`): `staleTime` 30 s; reference data that
does not change within a session (cities) overrides `staleTime` and `gcTime` with `Infinity`, and a
list a User returns to with Back keeps `gcTime` 30 min; retry up to 2 times on a
network error or 5xx, never on 4xx or a timeout; refetch on window focus stays on.

**A paginated or filtered list shows a skeleton while a result that is not cached loads**: no
`placeholderData`, so old results never stay on screen under new params, and every item on screen
is cache data a write reaches.

**A detail starts from the list cache**: `vacancyDetailQuery` (`features/vacancies/lib/`) seeds
`initialData` from the freshest cached list page holding the item, dated at the epoch so it is
always stale and always refetched. Every starter of the query uses it (the page, the hover
prefetch, the route loader): the seed must be in the cache when the fetch starts, because
`cancelQueries` reverts to the state at fetch start. Hovering or focusing a link to a detail
prefetches it. The detail reads with `retryOnMount: false`, so a request the loader already
failed is shown, not repeated.

**A read whose error may be an unverified URL value** (a city before the cities load) presents
its failure as loading until the value is checked, instead of disabling the request.

## Writing

**One mutation hook per action, in the feature that owns it.**

For a server-confirmed update, block repeat activation during the request. In `onSuccess`, cancel
matching reads before patching existing cache entries, then invalidate the affected queries. A
single-field patch preserves each entry's server-read timestamp. On failure, leave the cache intact
and show the feature's error feedback. See `docs/features/favorites.md` for an example.

**A write that fails without an answer from the server** (not an `ApiError`: a timeout, a dropped
connection) may have been applied, so the entity's lists and detail are invalidated.

### Optimistic mutations

1. `onMutate`: `cancelQueries` for the domain's `all` key, snapshot every cached copy of the
   entity (each list page and the detail), then write the new value into each with
   `setQueriesData` / `setQueryData`.
2. `onError`: restore the snapshot and show the failure toast the feature doc names.
3. `onSettled`: `invalidateQueries` for the domain's `all` key so the server's truth wins — only
   when this is the last mutation with its `mutationKey` in flight
   (`isMutating({ mutationKey }) === 1`). A refetch that starts while another entity's mutation is
   pending overwrites that one's optimistic value.

**Mutations of one entity are serialized** with a `scope` id of `<action>-<entityId>`, so a fast
double click lands in order and the last click wins.

**An idempotent endpoint answering `204`** is safe to retry on a network error, and its mutation
parses no body.
