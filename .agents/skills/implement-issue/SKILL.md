---
name: implement-issue
description: Takes an open Anatomeca issue to a merged pull request, with a green CI and its facts checked. Run it as /implement-issue, with a number or alone to take the next issue.
disable-model-invocation: true
argument-hint: [issue number]
---

# Implement issue $ARGUMENTS

The acceptance criteria are the contract. The work ends once the pull request is merged and the site is deployed.

Without a number, take the next issue: the smallest number in the earliest milestone, among the open issues that are not
an epic, have no open blocker and no open pull request. When there is none, say what the maintainer must decide to free
the next one, and stop. `/loop /implement-issue` works through the board that way.

```bash
gh issue list --state open --limit 100 --json number,title,milestone,labels
gh api 'repos/{owner}/{repo}/issues/<issue>/dependencies/blocked_by' --jq '[.[] | select(.state == "open") | .number]'
gh pr list --state open --json number,headRefName
```

1. **Read** the issue, its parent epic and the code it touches. Resume its branch, named `<issue>-*`, when there is one.
   Ask the maintainer only when a criterion is ambiguous, or when the work needs a new dependency, a new layer or a
   looser rule.
2. **Branch** in a worktree of its own, and move the issue to In progress on the board:

   ```bash
   git fetch origin master
   git worktree add --no-track -b <issue>-<short-description> ../anatomeca-worktrees/<issue> origin/master
   cd ../anatomeca-worktrees/<issue> && pnpm install --frozen-lockfile
   ```

3. **Implement.** A motion or a value is proven by a test that you saw fail first. What only the eye can judge is proven
   by a screenshot that you look at. The hooks run the checks: a refusal is fixed in the code, never in the rule.
   Work found on the way becomes an issue, it does not enter the branch.
4. **Verify** the built site: `node --run check && node --run build && node --run size && node --run test:ui`.
5. **Check the facts** when the branch adds or changes a value, a text or a source of a machine. Start a fresh
   `fact-checker` with the worktree, the base commit and the head commit, and nothing else. Fix what it contradicts,
   then start a new one. Its verdict only counts for the commit it names.
6. **Open** the pull request with its template, move the issue to In review, and wait for the CI. A failure goes back to
   step 3.
7. **Merge** once the `CI gate` is green, the facts are checked and every criterion is met. Name the commit that was
   checked, then wait for the deployment and move the issue to Done:

   ```bash
   gh pr merge <number> --rebase --match-head-commit <commit>
   ```

   Leave it open and say why when it loosens a rule, a budget or a test, or when a criterion asks for the eye of the
   maintainer.

End with the link, what the fact checker could not verify, and what is left to the maintainer.
