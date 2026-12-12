# URL state

How state that must survive a reload, the back button or a shared link lives in the URL. Which
params a feature owns and what they mean is its doc in `docs/features/`; the requests built from
them are `data-fetching.md`.

**The URL is the single source of truth** for that state. One hook per feature, in
`features/<feature>/hooks/`, reads it through React Router's `useSearchParams`, parses it with a
Zod schema and returns typed values plus the setters. No component reads `searchParams` directly.

**Parsing drops what is invalid and normalizes the URL with `replace`** — a malformed or
out-of-domain value vanishes without a history entry. A well-formed value the data cannot satisfy
(a page past the last) is not invalid; the feature doc says what it renders. A check that needs
loaded data (an id from a reference list) runs once that data is in.

**One schema per param set holds every rule** — trim, domain, default-to-absent — declared field by
field, each with its own `.catch`, so one bad value drops only itself. The URL hook, the query key
and the request all go through it, and one generic serializer writes the result back to a query
string.

**Empty and default values never reach the URL** — no `q=`, no `page=1`, no `remote=false`.

**A User change pushes a history entry; normalization replaces.** Back walks through what the User
did, never through a URL the app corrected.

**A form editing URL state is a draft.** It is seeded from the URL, edited locally, and written back
on submit. A URL change from outside — back, forward, a pasted link — re-seeds it. When the state
paginates, a submit resets the page.

**The URL holds the plain value, the field holds the display.** A formatted input (digits grouped
with spaces) strips its formatting before writing.

**Navigation is links** — pagination, a reset, a filter shortcut are `<Link>` with the other params
kept, so they open in a new tab and need no JavaScript to be a valid target.

**A way back to a list returns through history only when the User came from that list.** The link
into the detail passes router `state`; with it, a plain click calls `navigate(-1)` and the params
and scroll come back. Without it, or with a modifier key held, it is an ordinary link to the list.
