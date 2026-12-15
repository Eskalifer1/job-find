import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const { cwd, tool_name: tool, tool_input: input } = JSON.parse(readFileSync(0, 'utf8'));
const files = new Set();
if (tool === 'apply_patch') {
  for (const match of (input.command ?? '').matchAll(
    /^\*\*\* (?:Add File|Update File|Move to): (.+)$/gm,
  )) {
    files.add(match[1].trimEnd());
  }
} else if (input.file_path) {
  files.add(input.file_path);
}

if (files.size) {
  const gate = fileURLToPath(new URL('gate-written-file.sh', import.meta.url));
  const result = spawnSync(gate, [...files], { cwd, encoding: 'utf8' });
  const feedback = result.stderr?.trim() || result.error?.message;
  if (feedback && tool === 'apply_patch') {
    process.stdout.write(
      JSON.stringify({
        hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: feedback },
      }),
    );
  } else if (feedback) {
    process.stderr.write(`${feedback}\n`);
    process.exitCode = 2;
  }
}
