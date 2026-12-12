---
paths:
  - "src/api/**"
  - "src/mocks/**"
  - "src/features/**/hooks/**"
---

# Touching data, the URL or mocks here

Three things that compile clean and still break (`docs/agents/coding-standards/data-fetching.md`
and `url-state.md` hold the rest):

- **An API shape typed by hand drifts.** Parse every response with its Zod schema and use the
  inferred type; no `as` on API data.
- **Fixtures that only cover the happy path hide the real API.** Type them by the same schemas and
  cover the cases `docs/features/demo-mode.md` → Fixtures lists.
- **The API URL carries a personal token.** Read it only from `import.meta.env.VITE_API_BASE_URL`;
  never log it or write it into a test, a fixture or a doc.
