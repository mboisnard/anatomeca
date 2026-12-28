import { expect, test } from 'vitest';
import {
  crestAngle,
  phaseCurrent,
  slotCurrent,
  slotPhase,
  toothField,
  type Phase,
  type Winding,
} from '../../src/core/mechanisms/rotating-field.ts';

const PHASES: readonly Phase[] = [0, 1, 2];
const TWO_PAIRS: Winding = { slots: 24, polePairs: 2 };
const TURN = 2 * Math.PI;

/** The wave that all slots make together, as many times around the ring as there are pairs of poles. */
function waveOf(winding: Winding, electricalAngle: number): { height: number; at: number } {
  const { slots, polePairs } = winding;
  const parts = Array.from({ length: slots }, (_, slot) => {
    const current = slotCurrent(winding, slot, electricalAngle);
    const around = (slot / slots) * TURN * polePairs;
    return [current * Math.cos(around), current * Math.sin(around)] as const;
  });
  const [along, across] = [0, 1].map((axis) => parts.reduce((sum, part) => sum + (part[axis] ?? 0), 0));
  return { height: Math.hypot(along ?? 0, across ?? 0), at: Math.atan2(across ?? 0, along ?? 0) / polePairs };
}

/** The instants T1 to T5 of the handbook DOE-HDBK-1011/4-92, module 12, p. 4, where the phases lead as C, B, A. */
test.each([
  [0, [1, -0.5, -0.5]],
  [60, [0.5, 0.5, -1]],
  [120, [-0.5, 1, -0.5]],
  [180, [-1, 0.5, 0.5]],
  [240, [-0.5, -0.5, 1]],
])('shares the current between the three phases at %s degrees', (degrees, expected) => {
  const currents = PHASES.map((phase) => phaseCurrent(phase, (degrees / 360) * TURN));

  currents.forEach((current, phase) => {
    expect(current).toBeCloseTo(expected[phase] ?? NaN, 9);
  });
});

test('lays the coils as A, minus C, B, minus A, C, minus B', () => {
  const pattern = Array.from({ length: 12 }, (_, slot) => slotPhase(TWO_PAIRS, slot))
    .map(({ phase, sense }) => `${sense > 0 ? '+' : '-'}${'ABC'[phase] ?? ''}`);

  expect(pattern.join(' ')).toBe('+A +A -C -C +B +B -A -A +C +C -B -B');
});

test('makes one wave that keeps its height and turns once around for as many periods as there are pairs of poles', () => {
  const first = waveOf(TWO_PAIRS, 0);
  for (let degrees = 0; degrees <= 720; degrees += 7) {
    const electricalAngle = (degrees / 360) * TURN;
    const { height, at } = waveOf(TWO_PAIRS, electricalAngle);
    const late = (crestAngle(TWO_PAIRS, electricalAngle) - at) * TWO_PAIRS.polePairs;

    expect(height).toBeCloseTo(first.height, 9);
    expect(Math.cos(late)).toBeCloseTo(1, 9);
  }
  expect(crestAngle(TWO_PAIRS, 2 * TURN) - crestAngle(TWO_PAIRS, 0)).toBeCloseTo(TURN, 9);
});

test('makes a north pole in the teeth where the coils turn the field inwards', () => {
  const teeth = Array.from({ length: TWO_PAIRS.slots }, (_, tooth) => toothField(TWO_PAIRS, tooth, 0));
  // Added by hand from the currents of the slots: 1, 1, 0.5, 0.5, -0.5, -0.5, then the same the other way
  const pattern = [-0.5, 0, 0.5, 0.75, 1, 0.75, 0.5, 0, -0.5, -0.75, -1, -0.75];

  [...pattern, ...pattern].forEach((field, tooth) => {
    expect(teeth[tooth]).toBeCloseTo(field, 9);
  });
});

test('moves the poles by two teeth for a sixth of a period, at the same strength', () => {
  for (let tooth = 0; tooth < TWO_PAIRS.slots; tooth++) {
    const before = toothField(TWO_PAIRS, tooth, 0);
    expect(toothField(TWO_PAIRS, (tooth + 2) % TWO_PAIRS.slots, TURN / 6)).toBeCloseTo(before, 9);
  }
});
