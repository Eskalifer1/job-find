---
paths:
  - "src/**/*.tsx"
---

# Writing a component here

Four things that compile clean and still break (`docs/agents/coding-standards/components.md` holds
the rest):

- **`&&` in JSX renders `0`.** Close a conditional on `null`.
- **A bare `transition` ignores reduced motion.** Write `motion-safe:transition-*`; the gate fails
  otherwise.
- **`searchParams` read directly skips parsing and normalization.** Go through the URL state hook.
- **A whole card wrapped in `<a>` nests the heart button inside a link.** Use the stretched title
  link.

**A comment answers _why_ in one or two lines**; the write hook refuses a longer run outside JSDoc.
