---
name: implement-issue
description: Takes an open Anatomeca issue to a pull request that closes it, checked by a fresh judge before it is opened. Run it as /implement-issue.
disable-model-invocation: true
argument-hint: <issue number>
---

# Implement issue #$ARGUMENTS

The acceptance criteria are the contract. Stop at the open pull request: the maintainer merges.

## 1. Read

Read the issue, its parent epic and the code it touches. Look for a branch or a pull request named `$ARGUMENTS-*` and
resume from it when there is one. Ask the maintainer only when a criterion is ambiguous, or when the work needs a new
dependency, a new layer or a looser rule.

## 2. Branch

```bash
git fetch origin master
git worktree add --no-track -b $ARGUMENTS-<short-description> ../anatomeca-worktrees/$ARGUMENTS origin/master
cd ../anatomeca-worktrees/$ARGUMENTS && pnpm install --frozen-lockfile
```

Move the issue to In progress on the board.

## 3. Implement

- Write the test that proves a criterion, see it fail, then make it pass. A visual criterion is proven by a screenshot
  that you look at yourself.
- The hooks lint each edit and run `node --run check` when you stop. A refusal is fixed in the code, never in the rule.
- Work found on the way becomes an issue with `new-issue`, it does not enter the branch.

## 4. Verify

```bash
node --run check && node --run build && node --run size && node --run test:ui
```

Then group the commits: one per step a reviewer reads, each passing `check`.

## 5. Judge

Start a fresh `issue-judge` agent with the issue number, the worktree, the base commit and the head commit, and nothing
else: no summary, no hint. When the branch adds or changes a value, a text or a source of a machine, start a
`fact-checker` with the same inputs.

Fix every gap, then start new agents. After a second refusal, ask the maintainer. A verdict only counts for the commit
it names.

## 6. Open

Push, open the pull request with the template, quote the verdicts and the commands, and move the issue to In review.
Wait for the CI. A failure goes back to step 3.

End with the link, the verdicts, the state of the CI, and what is left to the maintainer.
