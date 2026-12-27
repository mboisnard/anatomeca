---
name: model-a-part
description: Draws or changes a part of a machine, with its shape, its place, its motion and its sheet. Use it for any work in src/machines/<machine>, src/modelling or src/core/mechanisms.
---

# Model a part

The files of a machine, in the order to change them. Each only reads the ones before it.

1. **`facts.ts`**: the dimensions that place or move the part, and those a visitor reads. Follow `add-source`.
2. **`layout.ts`**: where things are, computed from the facts. No number but 0, 1 and 2: the lint refuses the others.
   Millimetres, origin on the main axis, x along it, y up, z to the front.
3. **`motion.ts`**: angles and distances as functions of `driveAngle`. A mechanism that another machine could use goes to
   `src/core/mechanisms`, as a pure function. Write the test first, against numbers that you did not compute with the same
   formula: a second table, a value worked out by hand. See it fail.
4. **`shapes/`**: the solid, drawn at rest around its own origin. The outline may hold bare numbers, since no document
   gives it. The `simplification` of the part says so.
5. **`parts.ts`**: group, proofs, facts, material. `casing` when it hides moving parts, `interlocks` when its teeth sink into
   its neighbours, `explode` along the direction in which a mechanic takes it off.
6. **`pose.ts`**: only when the part moves, or exists in several copies. Copies are a list of placements of one solid,
   never a union.
7. **`locales/<language>/machine.json`**: its name, role and simplification, and the name of each new fact, in every
   language. The check names what is missing.

The compiler refuses a part without a shape and a shape without a part.

## Check

`node --run check` proves that each solid is closed, that no part runs into another over a cycle, and that the file stays
light. Then look at it, since no test sees an ugly shape:

```bash
node --run dev    # turn it, pull it apart, see through it, click it
```

When a document declares a weight, test it in `test/machines/<machine>/shapes.test.ts`: an outline that is wrong shows
there first. When the look of the machine changed, run `node --run pictures`.

## Traps

- **A collision is a fact to understand.** The rod ran into the block by 6 mm because the block was too narrow, not
  because the test was strict. Move or cut the shape, never raise the tolerance.
- **A casing is a shell**: subtract its inside, or everything it holds collides with it.
- **A round shape is made of flat faces.** Leave 0.3 mm around what turns inside it.
- **Triangles are counted with the copies.** A tooth of the belt is drawn 121 times: keep it under a hundred.
- **A solid that several machines need** goes to `src/modelling`, which knows no machine.
