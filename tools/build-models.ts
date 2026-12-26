import { mkdirSync, writeFileSync } from 'node:fs';
import { machines } from '../src/machines/catalogue.ts';
import { toGlb } from './glb.ts';
import { solidsOf } from './solids.ts';

/** Turns the shapes of each machine into the file that the browser loads. */
const FOLDER = 'public/models';

mkdirSync(FOLDER, { recursive: true });
for (const machine of machines) {
  writeFileSync(`${FOLDER}/${machine.id}.glb`, await toGlb(await solidsOf(machine)));
}
