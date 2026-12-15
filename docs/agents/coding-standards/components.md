# Component conventions

How a React component is built here. Where the file goes is `layers.md` and `naming.md`; classes
and tokens are `styling.md`; server data is `data-fetching.md`; state in the URL is `url-state.md`; what a
given surface does is its doc in `docs/features/`.

## State

Climb only when the rung below stops working.

1. **Local `useState`** — UI ephemera nothing outside the component cares about: a form's draft, an
   image that failed to load.
2. **Lifted to the nearest common parent** — where the two siblings meet, not the top of the page.
3. **URL** — anything that survives a reload, the back button or a pasted link, such as a list's
   filters and page. Read and written only through the feature's URL state hook (`url-state.md`).
4. **Query cache** — anything mirroring the API, through `api/` query options
   (`data-fetching.md`). Never copied into `useState`.

**A value owned elsewhere is followed, never copied.** Seeding `useState` from a prop reads the
source once. A form editing URL state is the one deliberate copy (`url-state.md`).

**The React Compiler memoizes.** Write no `useMemo`, `useCallback` or `memo` unless a profiler
shows the compiler missed a case, and say so in a one-line comment.

## Loading, empty and failure

**Every surface that reads the query cache renders all four states** — loading (a skeleton with
`aria-busy` whenever the data is not cached, never the previous result), empty, and error with a
retry; a failed refetch that kept its data stays on the data. Which copy each state shows is the
feature's doc.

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
- **A component renders one thing.** A block with its own markup — a card's header, meta row, tag
  list, badges — is its own component in a nested folder, and the parent only composes. **Logic
  beyond rendering lives in a custom hook** (`hooks/use<Name>/`): measuring, effects, timers,
  derived state. A piece two surfaces render the same way moves to `shared/ui/` (`layers.md`).

## Composition

**A component receives what it renders.** It takes its data and any other feature's control as
props — a `ReactNode` slot — and neither fetches nor imports another feature; the page wires them
together (`layers.md`). A control the component's own data fully drives is rendered inside it.

**A stretched link makes a whole card clickable**: the title `<a>` carries
`after:absolute after:inset-0`, the card is `relative`, and anything interactive inside it sits
above with `relative z-10`. One tab stop per action; never wrap the card in `<a>`. **The card draws
the focus ring** (`has-[a:focus-visible]:outline-*`, the link `focus-visible:outline-none`), because a
line-clamped title clips the link's own ring.
