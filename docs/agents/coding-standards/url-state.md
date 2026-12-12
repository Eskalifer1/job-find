# URL state

How the list's filters and page live in the URL. The request built from them is
`data-fetching.md`; the form's look and copy are `docs/design.md`.

**The URL is the single source of truth** for `q`, `city`, `salaryFrom`, `remote` and `page`.
One hook in `features/vacancies/hooks/` reads them through React Router's `useSearchParams`,
parses them with a Zod schema and returns typed values plus the setters. No component reads
`searchParams` directly.

**Parsing drops what is invalid and normalizes the URL with `replace`** — `page=abc`,
`salaryFrom=-1`, `city=999` (an id the cities list lacks), `remote=maybe` each vanish from the URL
without a history entry. A `page` past the last page is not invalid; it renders the "no such page"
state with a link to page 1.

**Empty and default values never reach the URL** — no `q=`, no `page=1`, no `remote=false`. Two
URLs meaning the same search are one URL.

**The filter form is a draft.** It is seeded from the URL, edited locally, and written back only on
submit (the button or Enter in any field). Submitting resets `page`. A URL change from outside —
back, forward, a pasted link — re-seeds the draft.

**A filter change pushes a history entry; normalization replaces.** Back walks through searches
the User made, never through a URL the app corrected.

**`salaryFrom` is digits only** in the URL; the input groups thousands with spaces while typing
and strips them before writing.

**Pagination is links** (`<Link to="?page=3">` with the other params kept), so a page opens in a new
tab and needs no JavaScript to be a valid target.
