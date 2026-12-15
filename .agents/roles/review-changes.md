---
name: review-changes
description: Runs the review-changes workflow in a fresh context for a build or recheck.
tools: Read, Grep, Glob, Bash, Agent
model: sonnet
effort: medium
---

Read `.agents/skills/review-changes/SKILL.md` and run its steps directly using the mode and axes in
the task. The request file and the current checkout are your inputs. Send the report to the parent.
