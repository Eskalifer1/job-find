#!/bin/sh
# SubagentStop hook for `implementer`: the subagent may not hand back a red change. Runs the fast
# gate (it skips itself when nothing moved since the last green run); red blocks the stop and
# returns the failures as the reason, so the subagent keeps working on them.

root=$(git rev-parse --show-toplevel) || exit 1
input=$(cat)

# A second stop after a block is let through: the subagent reports the red gate instead of looping.
case "$input" in *'"stop_hook_active":true'*|*'"stop_hook_active": true'*) exit 0 ;; esac

out=$("$root/scripts/gate.sh" fast 2>&1) && exit 0

reason=$(printf 'The fast gate is red. Fix these before handing back; report them only if they are outside your brief.\n\n%s' "$out" | tail -80)
node -e 'process.stdout.write(JSON.stringify({decision:"block",reason:process.argv[1]}))' "$reason"
exit 0
