import type { Source } from '../src/core/source.ts';
import { sources } from '../src/sources.ts';
import { statusOf, verdictOf } from './links.ts';

/** Prints a Markdown list of the documents that are gone, and nothing when all are there. */
const registry: Readonly<Record<string, Source>> = sources;

for (const [id, { title, url }] of Object.entries(registry)) {
  if (url === null) continue;
  const status = await statusOf(url);
  const verdict = verdictOf(status);
  if (verdict === 'dead') process.stdout.write(`- [ ] \`${id}\`, [${title}](${url}): ${status}\n`);
  if (verdict === 'unknown') process.stderr.write(`${id}: no proof either way (${status ?? 'no answer'})\n`);
}
