# Review boundaries

Which findings a code review may report. What the code should look like is the rest of
`docs/agents/coding-standards/`. Held by review alone.

**A finding names the rule it breaks** — the doc and the line, or the failing input and the wrong
output. A finding that argues from taste is dropped without a reply.

**An accessibility finding names a WCAG 2.2 AA success criterion** — number and name. The level and
who enforces which part is `accessibility.md`.

**A security finding names the request or the input that exploits it** — the URL, the value typed,
the HTML that reaches the page.

**A correctness finding names the failing input and the wrong output it produces.** The lenses
are in `.agents/skills/adversarial-review/SKILL.md` section 1.

**A review axis never reads the request.** Whether the code meets what was asked is section 4 of
`.agents/skills/review-changes/SKILL.md`, which reads nothing else; every axis here judges the code
against the standards and the platform, and a requirement is not a rule it may cite.

**Missing extensibility is never a finding.** Reportable: an abstraction standing without a second
consumer in the repo. Not reportable: the absence of one.

**One language, no i18n layer, by design.** UI copy is Ukrainian, read from `COPY` in
`src/shared/copy/` (README → Deliberately not done). A Ukrainian literal in JSX instead of `COPY`
is a finding (`layers.md` → `shared/`); a missing translation layer is not.
