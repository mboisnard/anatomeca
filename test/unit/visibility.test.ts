import { describe, expect, test } from 'vitest';
import { settle } from '../../src/core/selector.ts';
import { catalogue } from '../../src/machines/catalogue.ts';
import { isCut, isFaded, isPickable, type Focus } from '../../src/viewer/visibility.ts';

const machines = await Promise.all(catalogue.map(async ({ card, load }) => [card.id, await load()] as const));
const NOTHING: Focus = { casings: 'whole', selected: null };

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

    expect(solid({ ...NOTHING, casings: 'glass' })).toEqual(inside);
    expect(pickable({ ...NOTHING, casings: 'glass' })).toEqual(inside);
  });

  test('is only sawn when the visitor asks, or where a step says so', () => {
    const sawn = machine.cut?.parts ?? [];
    const cutOpen: Focus = { ...NOTHING, casings: 'cut' };

    function open(focus: Focus): string[] {
      return parts.filter((id) => isCut(machine, id, focus));
    }

    expect(open(NOTHING)).toEqual([]);
    expect(open(cutOpen)).toEqual(parts.filter((id) => sawn.includes(id)));
    expect(solid(cutOpen)).toEqual(parts);
    for (const selected of parts) expect(open({ ...cutOpen, selected })).toEqual(sawn.filter((id) => id === selected));
    for (const step of machine.story) {
      const { sawn: opened = [] } = step;
      expect(open({ ...cutOpen, step })).toEqual(parts.filter((id) => opened.includes(id)));
      expect(open({ ...NOTHING, step })).toEqual(open({ ...cutOpen, step }));
    }
  });

  test('leaves only what carries the torque, when it can tell', () => {
    const { pathAt, selector } = machine;
    const states = selector?.settings.map((setting) => ({ driveAngle: 1, selection: settle(selector, 1, setting) }))
      ?? [{ driveAngle: 1 }];

    for (const state of states) {
      const focus: Focus = { ...NOTHING, casings: 'path', state };
      expect(solid(focus)).toEqual(parts.filter((id) => pathAt?.(state).includes(id) ?? true));
      expect(solid(focus)).not.toEqual([]);
    }
  });

  test('keeps to the parts of a step', () => {
    for (const step of machine.story) {
      expect(solid({ ...NOTHING, step })).toEqual(parts.filter((id) => step.parts.includes(id)));
      expect(pickable({ ...NOTHING, step })).toEqual(solid({ ...NOTHING, step }));
      for (const selected of parts) expect(solid({ ...NOTHING, step, selected })).toEqual([selected]);
    }
  });
});
