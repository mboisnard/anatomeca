import { mkdirSync, writeFileSync } from 'node:fs';
import { shapes } from '../src/machines/volkswagen-golf-gti-dx/shapes/index.ts';
import type { Solid } from '../src/modelling/solid.ts';
import { toGlb } from './glb.ts';

/** Turns the shapes of each machine into the file that the browser loads. */
const MACHINES: Readonly<Record<string, Readonly<Record<string, () => Solid>>>> = {
  'volkswagen-golf-gti-dx': shapes,
};
const FOLDER = 'public/models';

mkdirSync(FOLDER, { recursive: true });
for (const [machine, parts] of Object.entries(MACHINES)) {
  const solids = Object.entries(parts).map(([part, build]) => [part, build()] as const);
  writeFileSync(`${FOLDER}/${machine}.glb`, await toGlb(solids));
}
