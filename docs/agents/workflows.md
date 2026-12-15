# AI workflows

Claude Code and Codex load the same project instructions from `AGENTS.md`. Skill instructions
live in `.agents/skills/<name>/SKILL.md`. Invoke them with `/<name>` in Claude Code or
`$<name>` in Codex. The Markdown rules in `.agents/rules/` carry their path scopes.

## Delegation

| Action | Claude Code | Codex |
| --- | --- | --- |
| Start a named role | `Agent` with `subagent_type` | Spawn with the matching `agent_type` |
| Keep the context isolated | Pass the task prompt only | Spawn without forking the parent context |
| Resume the implementer | `SendMessage` on its agent ID | Send input to the same thread and wait again |
| Wait and free slots | Wait for task completion | Wait for results and close finished threads except the implementer until fixes are done |

On a Codex surface that exposes delegation without a role selector, use the role's name as the
task name and tell the fresh agent to follow `.agents/roles/<name>.md`. Pass the same task inputs.

`build` starts the `implementer`, then runs `review-changes` and, for UI diffs, `browser-check`
alongside the parent’s `adversarial-review` pass. `review-changes` runs small axes itself and
dispatches `review-axis` for larger diffs. Send refuters the candidate and range only. For the
`docs-sync` deletion pass, use one fresh general-purpose agent with the changed file paths and
the writing rule. If the client reports a concurrency cap, queue the same jobs as slots free up.

## Maintaining the configuration

- Edit roles in `.agents/roles/`. Model and tool metadata in the frontmatter configures Claude
  Code. Codex inherits the parent model and uses the role’s reasoning effort where specified.
- Edit shared hook scripts in `.agents/hooks/` and their event bindings in
  `.claude/settings.json`. Both clients use the same file gate and implementer stop gate.
- Context7 is declared in `.mcp.json`. The browser role uses the shared Chrome DevTools launcher.
  Codex makes the browser tools available on demand. Claude scopes the server to `browser-check`.
- The parent uses the signed-in Figma connection for design work and records the result in the
  design or feature doc. Other steps read that record.
- Run `node scripts/sync-agent-config.mjs` after changing roles, hook bindings, permissions,
  skills, rules or MCP settings. Commit the generated adapters with their source changes. The
  project gate checks for drift.

Codex loads the repository configuration in a trusted project. Review its hooks with `/hooks`
on first use and when their definitions change. Claude Code can follow the checked-in skill and
rule symlinks when Git checks them out as links. A shell edit goes through the shared file gate
explicitly in either client.
