# Component conventions

How a React component is built here. Where the file goes is `layers.md` and `naming.md`; classes
and tokens are `styling.md`; server data is `data-fetching.md`; filters and the page are
`url-state.md`.

## State

Climb only when the rung below stops working.

1. **Local `useState`** — UI ephemera nothing outside the component cares about: the draft of the
   filter form, a logo that failed to load.
2. **Lifted to the nearest common parent** — where the two siblings meet, not the top of the page.
3. **URL** — anything that survives a reload, the back button or a pasted link: `q`, `city`,
   `salaryFrom`, `remote`, `page`. Read and written only through the URL state hook
   (`url-state.md`).
4. **Query cache** — anything mirroring the API, through `api/` query options
   (`data-fetching.md`). Never copied into `useState`.

**A value owned elsewhere is followed, never copied.** Seeding `useState` from a prop reads the
source once. The filter draft is the one deliberate copy: it is re-seeded from the URL whenever the
URL changes (submit, back, a pasted link), so it never shows a stale filter.

**The React Compiler memoizes.** Write no `useMemo`, `useCallback` or `memo` unless a profiler
shows the compiler missed a case, and say so in a one-line comment.

## Loading, empty and failure

**Every surface that reads the query cache renders all four states** — first load (skeleton),
refetch with data shown (`keepPreviousData`, dimmed, `aria-busy`), empty, and error with a retry.
Which copy each state shows is `docs/design.md`.

**`&&` in JSX renders `0`.** Close a conditional on `null`: `{tags.length ? <Tags /> : null}`.

## The component file

- **A function declaration**, named export at the end (`imports.md`). Biome holds
  `useReactFunctionComponents`.
- **Props are an `interface` named `<Component>Props`**, declared above the component. A prop
  whose name and type say everything carries no JSDoc; one with a unit, a format or an edge case
  carries one line.
- **Semantic element first.** A link is `<a>`/`<Link>`, an action is `<button type="button">`,
  a list is `<ul>`; ARIA only where no element carries the meaning (`accessibility.md`).
- **One component per file.** A private piece is a nested folder (`naming.md`).

## Composition

**A component receives what it renders.** The card takes a vacancy and a `favoriteSlot` (or
`actions`) node; it does not fetch, and it does not import the favorites feature. The page wires
the two together (`layers.md`).

**A stretched link makes a whole card clickable**: the title `<a>` carries
`after:absolute after:inset-0`, the card is `relative`, and anything interactive inside the card
(the heart) sits above it with `relative z-10`. One tab stop per action; never wrap the card in
`<a>`.
