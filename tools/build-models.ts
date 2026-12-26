import { mkdirSync, writeFileSync } from 'node:fs';
import { catalogue } from '../src/machines/catalogue.ts';
import { toGlb } from './glb.ts';
import { solidsOf } from './solids.ts';

/** Turns the shapes of each machine into the file that the browser loads. */
const FOLDER = 'public/models';

mkdirSync(FOLDER, { recursive: true });
for (const { card } of catalogue) {
  writeFileSync(`${FOLDER}/${card.id}.glb`, await toGlb(await solidsOf(card)));
}
