# 0005. A harness that any agent can use

Accepted on 2026-12-26.

Most of the code is written by coding agents. What guides them lives in `AGENTS.md` and `.agents`, and one command,
`node --run check`, decides whether their work is acceptable.

## Why

- **One command, four moments.** The agent runs it, a hook runs it before the end of a turn, git runs it before a push,
  the CI runs it before a merge. The answer is the same everywhere, so nothing is discovered late.
- **Tools check what tools can.** Layers, types, complexity, unused code, neutral words, colors and sizes, weight of the
  pages. A page of advice is forgotten, a failure is not.
- **Fresh eyes check the rest.** No tool knows whether a document really states a value: the `fact-checker` agent opens
  it. There is no agent for what `check` already covers.
- **The rules are tested.** An agent under pressure loosens a rule more easily than it fixes a design. `test/harness`
  breaks each rule on purpose, and the settings ask the maintainer before an edit to a rule.
- **No tied hands.** Codex, Copilot, OpenCode and Gemini CLI read `AGENTS.md` and `.agents/skills` themselves. Claude
  Code reads `AGENTS.md`, and finds the skills and agents through links in `.claude`.

## What follows

`.claude` stays a real folder: Claude Code refuses to create a worktree when it is a link. Only the wiring of the hooks
is specific to a tool, and another tool would add its own file that calls the same scripts.
