# 0002. Four layers, checked by a tool

Accepted on 2026-12-26.

The code has four layers, and `.dependency-cruiser.js` refuses any import that breaks them.

```
src/core       types and mechanisms: pure functions     imports nothing
src/viewer     the 3D view, for any machine             imports core
src/machines   one folder per machine: data and motion  imports core and the sources
src/ui         pages and components                     imports everything above
```

## Why

- **A new machine must not touch the rest.** The viewer reads the types of the core and never knows what a piston is.
  A locomotive or a gearbox enters as a new folder.
- **The motion is tested without a browser**, since the core and the machines import neither Vue nor Three.js.
- **Most of the code is written by agents.** A rule that only a page states is forgotten. A rule that fails the build is
  not, and `test/harness` breaks each one on purpose to prove that it fails.

## What follows

Names in the core, the viewer and the interface are neutral: `machine`, `part`, `driveAngle`, never `engine`,
`cylinder` or `crankAngle`. Those words belong to a machine.
