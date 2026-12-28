# Anatomeca

Anatomeca is the anatomy of machines: real engines and mechanisms that you take apart and run in 3D, in French and
in English. Every value says where it comes from, and every part leads to the document that proves it.

The site is at <https://mboisnard.github.io/anatomeca/>. What it does and will do is in the
[specification](docs/specification.md), and the work in progress on the
[board](https://github.com/users/mboisnard/projects/3).

## Run it

It needs the Node version of `.nvmrc` and pnpm (`npm install --global pnpm`), then:

```
git config core.hooksPath .githooks   # once per clone
pnpm install --frozen-lockfile
pnpm dev                               # http://localhost:5173/anatomeca/
node --run check                       # lint, architecture, types and tests: what the hooks and the CI run
```

## How it is made

- **A static site.** Vue renders each page to HTML at build time, and Three.js draws the machine in the browser.
- **Machines are data.** A machine describes its parts, its dimensions with their sources, and its motion. The viewer
  shows any of them without knowing what an engine is.
- **Written with coding agents, inside guardrails.** The rules live in [AGENTS.md](AGENTS.md). Hooks and the CI
  enforce them, and the tests of `test/harness` break each one on purpose to prove that it holds.

The [decision records](docs/decisions) explain the choices.

## License

The code is under the [Apache License 2.0](LICENSE). Anatomeca is an independent project: the manufacturers and
models it names belong to their owners, who have no part in it.

The photos in `public/images/vehicles` keep the licence of their authors. The page of each machine names both, and so
does its `card.ts`.
