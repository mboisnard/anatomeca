# Specification

Anatomeca lets someone who knows nothing about mechanics take a real, named machine apart, run it, and check every
statement against an industrial document.

Other free sites already show engines that explode in 3D. None of those reviewed in December 2026 ties each value of a
named machine to a source the visitor can open. That proof is what this project must do better than anyone.

## Principles

1. **Real machines.** A page shows one exact model, with its code and years. Never "an engine".
2. **Nothing false.** A simplification may leave something out, and says so. It never states something untrue.
3. **Every value has a basis.** `published`: a document states it. `derived`: computed from published values, with the
   method shown. `estimated`: our judgement, with its reason and tolerance. A computed or estimated value says so at
   first sight. A value without a mark is published.
4. **No document, no machine.** A machine enters the collection only when enough reliable documents describe it.
5. **Every language is an equal.** The site opens in English, and each page says the same in French, with the same depth.
6. **Smooth on a phone.** The budgets below fail the build.

## What a visitor does

- **Choose** a machine from the home page. A small photo shows the vehicle it comes from.
- **Turn** it by hand or let it run, from very slow to fast, or place it at an angle. Every part follows the real mechanical law.
- **Take it apart** with one control that stops anywhere, while the machine keeps turning.
- **See inside** through a transparent block, then through a section cut.
- **Pick a part** in the 3D view or in the list, and read what it does, what happens without it and its main
  values. One closed section holds the rest: how the values were found, what the drawing simplifies, and each document
  with what it proves.
- **Follow the scenario** of the machine: a few steps with one idea each, in slow motion, close to what they explain.
  A click on the name of a part shows it alone. Each step plays by itself when it opens, and can be played again.
  A chapter of its own follows what runs through the machine, such as its oil.
- **Check** everything in the last sections of the page: each document, each estimate, what the model leaves out.
- **Report an error** from any part.
- **Share** the address of a part or a step.

Three interactions must feel perfect: turning the machine, pulling it apart while it turns, picking a part.

## Reliability of a source

- **A.** Manufacturer, standard, government or military manual, patent, peer-reviewed paper.
- **B.** Recognised technical publisher, university, museum.
- **C.** Specialist site or enthusiasts. Never the only proof of a value.

Forums, content farms and generated pages prove nothing. A copyrighted manual is cited by title and page, never
re-hosted, and never linked to an unauthorised copy.

## Milestones

Each one ends with something a visitor can observe.

| Milestone | Outcome | Why at this point |
|---|---|---|
| 1. First engine | I take a classic Volkswagen four-cylinder apart while it turns, and check its values | One machine done well decides whether the idea works |
| 2. Learning path | I follow the scenario, the glossary, the spark, the air and the fuel | The first engine must teach a beginner before a second one comes |
| 3. Inside it | I cut the engine, follow oil and water, see what a failure does | Needs documents on internal galleries |
| 4. Old and modern | I compare it with a recent Volkswagen engine | The electronics make sense once the mechanics are known |
| 5. Transmissions | I change gear in a manual gearbox, then an automatic one, down to the drive shafts | Proves that the site is not limited to engines |
| 6. The collection | Electric, motorcycle, mower, Twingo, Ferrari, then marine, locomotive, aircraft and Formula 1 | Each one is chosen for the new idea it teaches |

## Budgets

| Budget | Limit | Checked by |
|---|---|---|
| JavaScript that every page loads | 60 kB gzip | CI |
| Text and data of one machine | 25 kB gzip | CI |
| 3D viewer | 200 kB gzip | CI |
| Models of one machine | 1.5 MB transferred | CI |
| Triangles of one machine | 300,000 | CI |
| Draw calls, machine assembled | 100 | CI |
| Fluid on a mid-range phone | no visible stutter | a person, once per machine |

## Refused for now

- **Power, consumption or temperature simulation.** Each figure would need its own validation.
- **An engine builder.** An imaginary engine breaks the first principle.
- **Sound, augmented reality, accounts, scores.** None serves the first visit.
- **Repair instructions.** The manual gives them, and we link to it.
