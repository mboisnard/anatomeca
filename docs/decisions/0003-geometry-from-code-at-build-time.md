# 0003. Parts are modelled in TypeScript and built ahead of time

Accepted on 2026-12-26.

Each part is a TypeScript function that takes the dimensions of the machine and returns a solid. A build step runs it
with Manifold and writes one GLB file per machine, which is the only thing the browser loads.

## Why

- **A dimension stays traceable.** The bore in the model is the bore in the data, with its source. A mesh drawn by hand
  in Blender loses that link.
- **A change can be reviewed.** The diff says "stroke 80 to 77.4", where a binary file says nothing.
- **The browser stays free.** Cutting one simplified engine block took 1.3 s at a phone's speed. Built ahead, it costs
  nothing.
- **Castings look like castings.** Rounded shapes blended together, then cut by sharp machining, read as cast metal.

## What follows

The viewer only knows the name of a node in a GLB file. If a cylinder head or a carburettor resists for more than two
days, a part made in Blender enters by the same door, with its source and license recorded.
