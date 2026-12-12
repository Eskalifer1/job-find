---
paths:
  - "src/**/*.test.ts"
  - "src/**/*.test.tsx"
  - "e2e/**"
---

# Writing a test here

**Read `docs/testing.md` first** — the layer, role-first queries, MSW at the network, the render
helper in `src/test/`, fixed time.

- **A new test runs red first, for the right reason** — an assertion, not an import error.
- **`server.use(...)` overrides one handler for one test**; the default handlers stay the happy path.
- **No `vi.mock` of `src/api/` or `fetch`, no snapshot tests.**
