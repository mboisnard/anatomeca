import { expect, test } from 'vitest';
import { linkedWords } from '../../src/ui/machine/story/linked-words.ts';

test('a text without a link stays in one piece', () => {
  expect(linkedWords('It breathes in (twice).')).toEqual([{ text: 'It breathes in (twice).' }]);
});

test('the words tied to a part are cut out, wherever they are', () => {
  expect(linkedWords('[The rods](connecting-rod) turn the [crankshaft](crankshaft), then stop.')).toEqual([
    { text: 'The rods', part: 'connecting-rod' },
    { text: ' turn the ' },
    { text: 'crankshaft', part: 'crankshaft' },
    { text: ', then stop.' },
  ]);
});
