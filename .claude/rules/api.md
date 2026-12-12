---
paths:
  - "src/api/**"
  - "src/mocks/**"
  - "src/features/**/hooks/**"
---

# Touching data, the URL or mocks here

**Read `docs/agents/coding-standards/data-fetching.md` and `url-state.md` first** — query options
and key factory, `signal`, retry policy, the optimistic toggle with `scope`, URL normalization.

- **Every response is parsed by its Zod schema**; the inferred type is the only type. No `as` on
  API data.
- **Fixtures in `src/mocks/` are typed by the same schemas** and cover the real edge cases: `null`
  salary and logo, a non-square logo, a 100-character title, 9 tags, a closed vacancy, a hot one.
- **The API URL carries a personal token.** Read it only from `import.meta.env.VITE_API_BASE_URL`;
  never log it, never write it into a test, a fixture or a doc.
