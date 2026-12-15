---
name: checks
description: Run the gate — Biome, tsc, cspell, the motion rule, Vitest; + vite build in full; + Playwright in e2e — and act on what went red. /checks [fast|full|e2e].
argument-hint: "[fast|full|e2e]"
allowed-tools: Bash(scripts/gate.sh *)
---

# Gate result

Run `scripts/gate.sh <level>` once with `fast`, `full` or `e2e`. An empty or unknown argument
means `full`. On red the gate prints the start of each failed log.

**Green** — say so in one line. **Red** — fix what it names when you own the change, then run
`scripts/gate.sh <level>` once more; otherwise report the failing lines verbatim.
