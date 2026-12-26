# 0002. Layers, checked by a tool

Accepted on 2026-12-26.

The code has layers, and `.dependency-cruiser.js` refuses any import that breaks them.

```
src/core                types and mechanisms: pure functions     imports nothing
src/viewer              the 3D view, for any machine             imports core
src/machines/<machine>  data and motion of one machine           imports core and the sources
src/machines/catalogue  the cards, and how to load each machine  imports the cards, loads a machine on demand
src/ui                  pages and components                     imports the catalogue and the layers above
src/modelling           solids, at build time only               imports core
```

## Why

- **A new machine must not touch the rest.** The viewer reads the types of the core and never knows what a piston is.
  A locomotive or a gearbox enters as a new folder and one line in the catalogue: the build, the pages and the tests
  start from that list, and nothing else may name a machine.
- **A tenth machine must not slow the first one down.** Every page carries the catalogue, so it only holds the cards,
  which import nothing. The page of a machine loads the rest of it before it shows, and each machine has its own budget.
- **The motion is tested without a browser**, since the core and the machines import neither Vue nor Three.js.
- **Most of the code is written by agents.** A rule that only a page states is forgotten. A rule that fails the build is
  not, and `test/harness` breaks each one on purpose to prove that it fails.

## What follows

Names in the core, the viewer and the interface are neutral: `machine`, `part`, `driveAngle`, never `engine`,
`cylinder` or `crankAngle`. Those words belong to a machine.
