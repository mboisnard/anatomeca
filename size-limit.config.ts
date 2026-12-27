import { globSync } from 'node:fs';
import { basename } from 'node:path';

/** vite.config.ts gives this name to the data of each machine: a new machine has nothing to add here. */
const machines = globSync('dist/assets/machine-data-*.js');
const texts = globSync('dist/assets/{site,machine}-texts-*.js');
if (machines.length === 0) throw new Error('No dist/assets/machine-data-*.js: build the site, or repair the chunk names');

export default [
  { name: 'JavaScript that every page loads', path: 'dist/assets/app-*.js', limit: '60 kB', gzip: true },
  { name: '3D viewer', path: 'dist/assets/machine-view-*.js', limit: '200 kB', gzip: true },
  ...[...machines, ...texts].map((path) => ({ name: basename(path), path, limit: '25 kB', gzip: true })),
];
