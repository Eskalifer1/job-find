---
paths:
  - "src/**/*.test.ts"
  - "src/**/*.test.tsx"
  - "e2e/**"
---

# Writing a test here

Three things that pass and still prove nothing (`docs/testing.md` holds the rest):

- **A test never seen red may not test anything.** Run it red first, failing on an assertion.
- **A mocked module skips the code under test.** Override MSW handlers with `server.use(...)`; no
  `vi.mock` of `src/api/` or `fetch`.
- **A snapshot asserts whatever rendered.** Assert roles, names and text instead.
