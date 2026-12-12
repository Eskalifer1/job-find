---
paths:
  - "src/**/*.tsx"
---

# Writing a component here

**Read `docs/agents/coding-standards/components.md` and `styling.md` before building one** — the
state ladder, the four loading states, the stretched-link card, tokens and `motion-safe:`.

Four things that compile clean and still break:

- **`&&` in JSX renders `0`.** Close a conditional on `null`.
- **A bare `transition` ignores reduced motion.** Write `motion-safe:transition-*`; the gate fails
  otherwise.
- **`searchParams` read directly skips the parsing and normalization.** Go through the URL state
  hook (`url-state.md`).
- **A whole card wrapped in `<a>` nests the heart button inside a link.** Use the stretched title
  link (`components.md` → Composition).

**A comment answers _why_ in one or two lines**; the write hook refuses a longer run outside JSDoc.
