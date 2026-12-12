import type { UserConfig } from '@commitlint/types';

const config: UserConfig = {
  extends: ['@commitlint/config-conventional'],
  // Printed after "Get help:" on a rejected message; a repo path works before anything is pushed.
  helpUrl: 'docs/git-workflow.md (the commit message is the PR title, e.g. "docs: add rules")',
};

export default config;
