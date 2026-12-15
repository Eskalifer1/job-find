# Comments and documentation

What a comment carries, and what a JSDoc block adds to a signature. How a component documents its
props is `components.md`.

**No comment is the default. One is written only to answer _why_** — the reason behind a choice, the
constraint that forced it, the trap waiting for whoever changes it. What the code does and how is
read from the names and types; a comment that says it again is deleted, and code that cannot be
followed without one is renamed or split.

**One line, two at most**, in plain words. A longer explanation is a decision: it goes to the
standards, feature or design doc, not into the file. **A fourth line is refused as a file is written** by
`.agents/hooks/long-comment.awk`, run from the `PostToolUse` hook (`.agents/hooks/gate-written-file.sh`).
The awk skips JSDoc; the limit here does not.

**Deferred work is a GitHub issue**, and the code carries a comment naming the number that ends it.
A `TODO` is that issue not written: invisible to the board, immortal, silent about who decided what.
Superseded code is deleted — `git log` is the archive.

**JSDoc has no quota: an export, an interface or a prop gets one only when a caller would use it
wrongly without it** — a unit or a format the type cannot say (cents, an ISO string), a surprising
edge, a side effect, what it throws. It follows the same one-or-two-line limit. `hasCity(cities,
cityId): boolean` needs none.

Tags stay minimal: `@param` only where a parameter needs its own note, no types inside.
This also covers `src/test/` and `src/mocks/`; a spec documents itself through its titles.
