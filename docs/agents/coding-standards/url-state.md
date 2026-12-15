# URL state

How state that must survive a reload, the back button or a shared link lives in the URL. Which
params a feature owns and what they mean is its doc in `docs/features/`; the requests built from
them are `data-fetching.md`.

**The URL is the single source of truth** for that state, read and written through **nuqs**. No component reads
`searchParams` directly. A feature has two hooks in `features/<feature>/hooks/`, one per reader:

- **The form's hook** (`useVacancyFilters`) holds nuqs state — every key as raw text, so a field
  shows each keystroke and a typed trailing space — plus the setters, each with its write timing.
- **The request's hook** (`useVacancyListParams`) reads the committed URL through `useSearchParams`
  (nuqs writes with `shallow: false`), so a debounced write reaches the request once, when it lands.

**One Zod schema per param set decides what the text means** — trim, domain, default-to-absent —
field by field, each with its own `.catch`, so one bad value drops only itself. The nuqs parsers
are built from those field schemas (`createParser`), the request's hook reads through a nuqs
`createLoader`, and the query key and the request go through the schema; one generic serializer
writes params back to a query string. A key a no-op write must put back as spelled (`page`) stays
raw text in nuqs and is parsed for the request only.

**An invalid value is ignored, and the URL is left as it is.** It is absent from the request and
shows as empty in its field. A well-formed value the data cannot satisfy (a page past the last) is
not invalid; the feature doc says what it renders. A check that needs loaded data (an id from a
reference list) runs once that data is in, through one predicate both readers share.

**Empty and default values never reach the URL** — no `q=`, no `page=1`, no `remote=false`.

**A User change pushes a history entry; a change that means the same list writes none.** Compare
parsed values (an apostrophe's form included), never raw text; a same-list write only cancels what is pending and leaves every
other key as spelled. Text typed into a live field is debounced (nuqs `limitUrlUpdates`), so a
burst is one entry, and another filter written meanwhile carries the pending text in the same
entry. When the state paginates, every filter write drops the page.

**A field applied only on submit keeps local state**, seeded from its URL key and re-seeded during
render (not in an effect, not by a `key` remount, so focus stays) only when that key's value
changes or a reset counter bumps; writes of other keys leave its unapplied text alone.

**Navigation is links** — pagination, a reset, a filter shortcut are `<Link>` with the other params
kept, so they open in a new tab and need no JavaScript to be a valid target.

**A way back to a list returns through history only when the User came from that list.** The link
into the detail passes router `state`; with it, a plain click calls `navigate(-1)` and the params
and scroll come back. Without it, or with a modifier key held, it is an ordinary link to the list.
