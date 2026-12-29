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
4. **`parts.ts`**: group, proofs, facts, material. The material has the colour of the real part, seen on a photo that
   `docs/research/colours.md` names. When none shows it, keep the bare matter. Never draw a brand name. `casing` when it
   hides moving parts, `explode` along the direction in which a mechanic takes it off, away from the parts already there.
5. **`shapes/`**: the solid, drawn at rest around its own origin. The outline may hold bare numbers, since no document
   gives it. The `simplification` of the part says so.
6. **`pose.ts`**: only when the part moves, or exists in several copies. Copies are a list of placements of one solid,
   never a union. A part that is not listed stays where it was drawn.
7. **`locales/<language>/machine.json`**: its name, role and simplification, and the name of each new fact, in every
   language. The check names what is missing.

The compiler refuses a part without a shape and a shape without a part.

Then read the texts around the new part. Those that say it is "not drawn yet", among the simplifications and the `limits`,
are now false. When the part answers a question that a visitor would ask, give it a step in `story.ts`.

## Read a dimension on a photo

- Take the scale from a known dimension **at the same depth**. What is nearer to the camera looks larger.
- Judge an angle against a neighbour that is known to be straight, not against the edge of the photo.
- Two photos of one part, from two sides, give its place in space: solve both cameras from points already known, and
  check that a distance you left free comes back right. One photo alone leaves the depth open.
- The value is `estimated`, and its tolerance covers what two readings of the photo give.

## Check

`node --run check` proves that each solid is closed, that no part runs into another over a cycle, and that the file stays
light. Then look at it, since no test sees an ugly shape:

```bash
node --run dev    # turn it, pull it apart, see through it, click it
```

When a document declares a weight, test it in `test/machines/<machine>/shapes.test.ts`: an outline that is wrong shows
there first. When the look of the machine changed, run `node --run pictures`.

## Traps

- **What turns and what stands still are two parts**, even under one name: the distributor and its rotor.
- **A ratio must bring everything back in place at the end of the cycle**, or the animation jumps when it starts again.
- **A collision is a fact to understand.** The rod ran into the block by 6 mm because the block was too narrow, not
  because the test was strict. Move or cut the shape, never raise the tolerance. A part that moves within
  its own tolerance is still honest, one that moves further is not.
- **A casing is a shell**: subtract its inside, or everything it holds collides with it.
- **A round shape is made of flat faces.** Leave 0.3 mm around what turns inside it.
- **Two parts that never touch pass the collision test.** What drives another part gets a test that it does: turned alone,
  it runs into it. See `test/machines/volkswagen-golf-gti-dx/shapes.test.ts`, and `src/modelling/gear.ts` for the teeth.
- **What carries a fluid is followed from one end to the other.** A pipe full of metal passes every other test: run a thin
  tube along each path of `flows`, and refuse any casting in its way. The same test file shows how.
- **Two passages that meet must overlap.** One that ends on a slant leaves a wedge of metal in the pipe, or a hole to the
  outside. Plug the pipe in a test: it holds one volume of air. See `test/machines/ferrari-308-quattrovalvole`.
- **A gap passes the collision test too.** Measure the area where two bolted parts touch, with `contact` of
  `test/machines/in-place.ts`, then look at the joint from below and from behind.
- **Triangles are counted with the copies.** A tooth of the belt is drawn 121 times: keep it under a hundred. `lighter`
  removes faces: use it on the rough skin of a casting, before what is milled in it.
- **A solid that several machines need** goes to `src/modelling`, which knows no machine.
