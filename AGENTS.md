Open a linked doc only when its trigger applies to the current task.

## What this repo is

A vacancy-search SPA (`CONTEXT.md`). Vite, React 19 with the React Compiler, TypeScript strict,
React Router data mode, TanStack Query, Zod, Tailwind v4 tokens from Figma, MSW, Vitest + RTL,
Playwright + axe. Yarn 4, Node 26.

## Which language to write in

**Talk to the User in Ukrainian** — every reply and every handoff. **Write English in everything
that outlives the session** — code, comments, docs, commits, PR text — except UI copy, which is
Ukrainian. Subagent reports are English.

## How we work

- **Code changes use the `build` skill**, including requests in plain language. The `implementer`
  subagent builds, other subagents review, and the parent triages. Use `/build` in Claude Code or
  `$build` in Codex.
- **No agent commits, pushes or opens a PR.** The User does all three from the copy-ready text the
  handoff ends with (`docs/git-workflow.md`). An agent may create the branch.
- **Use the native file-edit tool** to run the post-write gate. Fix its output before continuing.
  For shell edits or sessions with hooks disabled, run `.agents/hooks/gate-written-file.sh <paths…>`
  on the changed files. The gate also makes new paths visible to `git diff` with `git add -N`.
- **`scripts/gate.sh [fast|full|e2e]` is the whole gate**; the `checks` skill runs it. On
  `all versions … are quarantined` from Yarn, take the newest version that resolves.
- **Library APIs come from context7**, at the version in `package.json`, not from memory, and an
  API marked deprecated there is not used.
- **Figma is fetched by this context only**, one frame per component, and recorded — in the
  feature doc, or `docs/design.md` when shared — so it is never fetched twice (Starter plan budget).
- **The API URL in `.env` carries a personal token** — never read, print or commit it.
- **Skills, hooks and `settings.json`: sketch the change and get a nod before building it.**

## Keep docs current

Use `docs-sync` once a conversation settles something worth documenting. `build` runs it at its
docs step. Use `learn` in the same turn as a correction to how code is written and report its judgment.

## Where to look, by task

`<standards>` is `docs/agents/coding-standards/`. Load the matching `.agents/rules/` files before
editing when they have not been loaded by path. Their frontmatter lists the paths they cover.

- **Creating a file under `src/`, or deciding where code belongs** — layers, folders, names,
  imports, comments: `<standards>/layers.md`, `<standards>/naming.md`, `<standards>/imports.md`,
  `<standards>/documentation.md`.
- **Writing a type, or reaching for `any`, `as`, `!`**: `<standards>/typescript.md`.
- **Reusing something, repeating a check, or typing a bare string a constant should hold**:
  `<standards>/abstraction.md`.
- **Working on a feature — what it does, its URL params, states, edge cases, look and copy**:
  `docs/features/<feature>.md` (`vacancy-list`, `vacancy-details`, `favorites`, `demo-mode`). Its
  `Status` line says whether it is specified or built.
- **Building a component — state, loading/empty/error states, composition, a clickable card**:
  `<standards>/components.md`.
- **Fetching, caching, prefetching, query keys, an optimistic mutation**:
  `<standards>/data-fetching.md`.
- **State in the URL — search params, normalization, a form editing them, links back to a list**:
  `<standards>/url-state.md`.
- **Styling — tokens, motion, focus**: `<standards>/styling.md`; **viewports, targets, 320px**:
  `<standards>/responsive.md`; **Figma nodes, tokens, icons, app-wide states, the copy rule**:
  `docs/design.md`; **keyboard and screen-reader promises**: `<standards>/accessibility.md`.
- **Writing or running tests, choosing a layer, touching CI**: `docs/testing.md`.
- **Branch names, commit messages, the handoff text**: `docs/git-workflow.md`.
- **Writing an implementer brief**: `docs/agents/brief-template.md`.
- **What a review may report**: `<standards>/review-boundaries.md`.
- **Changing AI workflows or choosing a subagent tool**: `docs/agents/workflows.md`.
