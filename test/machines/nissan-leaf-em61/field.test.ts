import { describe, expect, test } from 'vitest';
import { engage, settle, turnBy, type Selection } from '../../../src/core/selector.ts';
import type { MachineState } from '../../../src/core/state.ts';
import { facts } from '../../../src/machines/nissan-leaf-em61/facts.ts';
import { currents, phases } from '../../../src/machines/nissan-leaf-em61/field.ts';
import { fieldAngle, fieldIn, selector, slotAngle, type Situation } from '../../../src/machines/nissan-leaf-em61/motion.ts';
import { toMatrix } from '../../../src/viewer/placement.ts';

const TURN = 2 * Math.PI;
const TEETH = facts.slots.value;
const ANGLES = [0, 0.13, 0.4, 0.77, 1.3, 2.6, 5.1];

function at(driveAngle: number, situation: Situation = 'straight'): MachineState {
  return { driveAngle, selection: settle(selector, driveAngle, situation) };
}

function toothAngle(tooth: number): number {
  return slotAngle(tooth) - TURN / TEETH / 2;
}

/** Where the four north poles of the coils are, from the sum of what all the teeth show. */
function northPole(state: MachineState): number {
  const pairs = facts.poles.value / 2;
  const [across, up] = [Math.sin, Math.cos].map((part) => Array.from({ length: TEETH }, (_, tooth) => (
    fieldIn(tooth, state) * part(pairs * toothAngle(tooth)))).reduce((sum, share) => sum + share, 0));
  return Math.atan2(across ?? NaN, up ?? NaN) / pairs;
}

/** Between two angles that come back every quarter of a turn, from -45 to 45 degrees. */
function apart(angle: number, other: number): number {
  const quarter = TURN / 4;
  const turned = (angle - other) / quarter;
  return (turned - Math.round(turned)) * quarter;
}

describe('the field that the coils make', () => {
  test.each(ANGLES)('has its north poles where the motion says, when the rotor is at %s rad', (angle) => {
    expect(apart(northPole(at(angle)), fieldAngle(angle))).toBeCloseTo(0, 6);
  });

  test('turns with the rotor, always as far ahead', () => {
    for (const angle of ANGLES) expect(apart(northPole(at(angle)) - angle, northPole(at(0)))).toBeCloseTo(0, 6);
  });

  test('is as far behind the rotor when the car slows down as it was ahead', () => {
    for (const angle of ANGLES) {
      expect(apart(northPole(at(angle, 'braking')), fieldAngle(angle, -1))).toBeCloseTo(0, 6);
      expect(apart(northPole(at(angle)) - angle, angle - northPole(at(angle, 'braking')))).toBeCloseTo(0, 6);
    }
  });

  test('changes sides when it is gone, so that no pole jumps', () => {
    const step = selector.passageAngle / 2000;
    let state: MachineState & { selection: Selection } = { driveAngle: 0, selection: engage(settle(selector, 0, 'straight'), 'braking') };
    for (let i = 0; i < 2000; i++) {
      const next = { driveAngle: state.driveAngle + step, selection: turnBy(selector, state.selection, step) };
      for (let tooth = 0; tooth < TEETH; tooth++) {
        expect(Math.abs(fieldIn(tooth, next) - fieldIn(tooth, state))).toBeLessThan(0.02);
      }
      state = next;
    }
  });

  test('never jumps from one tooth of its picture to the next image', () => {
    const step = TURN / 4 / 300;
    for (let tooth = 0; tooth < TEETH; tooth++) {
      for (let i = 0; i < 300; i++) {
        expect(Math.abs(fieldIn(tooth, at((i + 1) * step)) - fieldIn(tooth, at(i * step)))).toBeLessThan(0.03);
      }
    }
  });
});

describe('the poles in the view', () => {
  const spots = phases.chambers.map((chamber) => ({ kind: chamber.phaseAt(at(0)), fill: chamber.fillAt(at(0)) }));

  test('are as many as the teeth and the poles of the rotor, half of them north', () => {
    expect(spots).toHaveLength(TEETH + facts.poles.value);
    expect(spots.slice(TEETH).filter(({ kind }) => kind === 'north')).toHaveLength(facts.poles.value / 2);
  });

  test('stand on the faces of the stator and of the rotor, and stay flat', () => {
    for (const { fill } of spots) {
      const { elements } = toMatrix(fill);
      // The height of the cylinder goes along the shaft
      expect(Math.abs(elements[4])).toBeLessThan(2);
      expect(Math.hypot(elements[5], elements[6])).toBeCloseTo(0, 6);
    }
  });
});

test('the beads of a coil go one way, then the other, never both', () => {
  for (const angle of ANGLES) {
    const amounts = currents.map(({ amountAt }) => amountAt(at(angle)));
    for (let i = 0; i < amounts.length; i += 2) expect(Math.min(amounts[i] ?? NaN, amounts[i + 1] ?? NaN)).toBe(0);
    expect(Math.max(...amounts)).toBeGreaterThan(0.8);
  }
});
