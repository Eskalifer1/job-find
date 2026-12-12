---
name: checks
description: Run the gate — Biome, tsc, cspell, the motion rule, Vitest; + vite build in full; + Playwright in e2e — and act on what went red. /checks [fast|full|e2e].
argument-hint: "[fast|full|e2e]"
allowed-tools: Bash(scripts/gate.sh *)
---

# Gate result

```!
scripts/gate.sh $ARGUMENTS 2>&1 || true
```

That is the gate's own output, already run — **do not run it again** to see it. An empty or unknown
argument meant `full`. On red, the head of every failed log is printed above; read no
`.scratch/checks-*.log` back.

**Green** — say so in one line. **Red** — fix what it names when you own the change, then run
`scripts/gate.sh <level>` once more; otherwise report the failing lines verbatim.
