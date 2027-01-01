---
name: add-machine
description: Adds a new machine to the site, from the choice of its exact variant to its page. Use it for any issue that brings an engine, a gearbox, a turbine or another mechanism.
---

# Add a machine

One folder in `src/machines/<machine>`, one line in `src/machines/catalogue.ts`. The build, both pages, the sitemap and
the common tests follow by themselves. When something else must change, the architecture is at fault: say it in the pull
request.

1. **Read** its section in `docs/research/next-machines.md` or `iconic-cars.md`: the variant to model, the documents found, what is missing.
2. **Pick one exact variant**, with its code and years. "A V8" cannot be sourced. A principle that a manual describes is
   fine too, as the universal joint: the page then says that its dimensions are estimated. When the documents do not
   allow to place the moving parts, stop and tell the maintainer: a machine half invented is not published.
3. **Split the work** in one issue and one pull request each, with the skill `/implement-issue`:
   1. `facts.ts` and the sources, following `add-source`
   2. `motion.ts` and its tests, following `model-a-part`
   3. `layout.ts`, `shapes/`, `parts.ts`, `pose.ts`, `card.ts`, `index.ts`, `locales/`, the line of the catalogue,
      then `node --run pictures`
   4. `story.ts` and its texts: the scenario that explains the machine. The compiler asks for it.
   5. `cut.ts`, for a machine with something to open: where the saw passes, and through which parts. Shafts, pistons and
      valves stay whole, as on a technical drawing. What would hide the mechanism is sawn too.
4. **Test what its documents allow to prove** in `test/machines/<machine>`: a declared weight, a second table of the same
   motion, a displacement. `test/machines/every-machine.test.ts` already does the rest.
5. **Show the vehicle it comes from**, when it has one: a photo in `public/images/vehicles/<machine>.webp`, 480 by 320
   pixels, `photo` in `card.ts` and `vehicle` in `card.json`. Take it from Wikimedia Commons, in the public domain or
   under CC0, CC BY or CC BY-SA, with nobody in front. Check on the photo that it is the right model and year: the file
   name is not enough.
6. **Start a fresh `fact-checker`** on the whole folder before the page goes live.

Copy the shape of `volkswagen-golf-gti-dx`, not its content. Name the folder `<maker>-<model>-<variant>`: it is the
address of the page, so it never changes afterwards.

**Never copy a function of another machine.** When both need it, move it and use it from both: a motion to
`src/core/mechanisms`, a solid to `src/modelling`. Prove that the first machine did not change: same bytes in `models`.
For a piston engine, the strokes, the lobes, the rod, the belts, the piston, the valves and the spark plug are there
already. `test/harness/copies.test.ts` refuses a new copy, even renamed: its list of old ones only gets shorter.

## A good scenario

- **One idea per step**, in the order of cause and effect, with at most 45 words. Each step says something its cited page
  says. Four to ten steps.
- **Start whole, then go in**: the first step shows what moves, the next ones look at one place.
- **Ask a question** at two steps or more, when a visitor can guess from what they have just seen. It stays on screen
  above the text, which starts with the answer. A step never waits: it plays as soon as it opens.
- **`parts` holds what the step names**, and what holds it in place. The rest fades. When it happens inside a part, list
  that part in `sawn`: the cut of the machine opens it, and what flows on the side taken away goes with it.
- **Tie a word to its part** with `[words](part-id)` in the text, once per part and three at most: a click shows it alone.
- **A second subject is a chapter**: give its steps the same `chapter`, its title and its `note` in the texts. It gets a
  button of its own, and is told by itself. `flows` of a step says what it follows, instead of the gases.
- **Look at each step** on a computer and at the size of a phone: nothing that the text names is hidden or cut.

## When the machine does not fit

- **One angle is not enough**, as for the engaged gear of a gearbox: give the machine a `selector`, see
  `src/core/selector.ts`. The page shows its control, `settings` of a step engages one, and the pose reads
  `selection`. What changes speed with the gear follows `selection.angles`, never the drive angle times a
  ratio: it would jump.
- **The cylinders are not upright**, as in a V: compute each one upright, from the angle since it fired, then lean the
  result to its bank. Take from a drawing which cylinders share a journal: a flat crankshaft hides the mistake.
- **It is only back in place after thousands of turns**: `cycle` says so, and the angle slider keeps to two turns.
- **The copies of a part are placed around a shaft**: `explode` takes a list, one direction for each copy.
- **Nothing goes back and forth**, as in a turbine: what must be shown is a flow. `flows` in `src/core/story.ts` sends
  drops along a path, `flashes` lights a point. Both only depend on the state of the machine. A test proves that the
  drops meet no metal, as in `oil.test.ts` of the Golf.
- **Very large or very small**: the view frames any size, but look at the shadows and at the depth. Past a few metres,
  the hatching of a cut is too fine to see.
