import { describe, expect, test } from 'vitest';
import { catalogue } from '../../src/machines/catalogue.ts';
import { isFaded, isPickable, type Focus } from '../../src/viewer/visibility.ts';

const machines = await Promise.all(catalogue.map(async ({ card, load }) => [card.id, await load()] as const));
const NOTHING: Focus = { seeThrough: false, selected: null };

describe.each(machines)('%s', (_, machine) => {
  const parts = Object.keys(machine.parts);
  const casings = parts.filter((id) => machine.parts[id]?.casing);

  function solid(focus: Focus): string[] {
    return parts.filter((id) => !isFaded(machine, id, focus));
  }

  function pickable(focus: Focus): string[] {
    return parts.filter((id) => isPickable(machine, id, focus));
  }

  test('is solid when the visitor looks at nothing in particular', () => {
    expect(solid(NOTHING)).toEqual(parts);
  });

  test('leaves nothing solid but the chosen part, whichever it is', () => {
    for (const selected of parts) expect(solid({ ...NOTHING, selected })).toEqual([selected]);
  });

  test('lets a visitor go from the chosen part to any other, through the casings', () => {
    for (const selected of parts) {
      const others = parts.filter((id) => id === selected || !casings.includes(id));
      expect(pickable({ ...NOTHING, selected })).toEqual(others);
    }
  });

  test('only opens its casings when the visitor sees through it', () => {
    const inside = parts.filter((id) => !casings.includes(id));

    expect(solid({ ...NOTHING, seeThrough: true })).toEqual(inside);
    expect(pickable({ ...NOTHING, seeThrough: true })).toEqual(inside);
  });

  test('keeps to the parts of a step', () => {
    for (const step of machine.story) {
      expect(solid({ ...NOTHING, step })).toEqual(parts.filter((id) => step.parts.includes(id)));
      expect(pickable({ ...NOTHING, step })).toEqual(solid({ ...NOTHING, step }));
      for (const selected of parts) expect(solid({ ...NOTHING, step, selected })).toEqual([selected]);
    }
  });
});
