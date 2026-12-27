import { expect, test } from 'vitest';
import { byDocument } from '../../src/core/citations.ts';

test('a document appears once, each of its pages with all that it proves', () => {
  expect(byDocument([
    { citation: { source: 'form', page: 'p. 3' }, about: 'Lift' },
    { citation: { source: 'manual', page: 'p. 8' } },
    { citation: { source: 'form', page: 'p. 4' }, about: 'Weight' },
    { citation: { source: 'form', page: 'p. 3' }, about: 'Diameter' },
    { citation: { source: 'form', page: 'p. 3' }, about: 'Lift' },
  ])).toEqual([
    { source: 'form', pages: [{ page: 'p. 3', about: ['Lift', 'Diameter'] }, { page: 'p. 4', about: ['Weight'] }] },
    { source: 'manual', pages: [{ page: 'p. 8', about: [] }] },
  ]);
});
