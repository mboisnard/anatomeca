import { describe, expect, test } from 'vitest';
import { toRadians, wrapAngle } from '../../../src/core/angle.ts';
import { engage, settle, turnBy, type Selection } from '../../../src/core/selector.ts';
import type { MachineState } from '../../../src/core/state.ts';
import { facts } from '../../../src/machines/nissan-leaf-em61/facts.ts';
import {
  axleAngle,
  currentIn,
  CYCLE,
  effortAt,
  electricalAngle,
  fieldAngle,
  intermediateAngle,
  planetAngle,
  selector,
  SITUATIONS,
  slotAngle,
  wheelAngles,
  WINDING,
  type Situation,
} from '../../../src/machines/nissan-leaf-em61/motion.ts';

const TURN = 2 * Math.PI;
const SLOTS = Array.from({ length: WINDING.slots }, (_, slot) => slot);
const STEPS = 400;

function settled(situation: Situation, driveAngle: number): MachineState {
  return { driveAngle, selection: settle(selector, driveAngle, situation) };
}

/** Every moment while the car leaves one situation for another. */
function course(from: Situation, to: Situation): MachineState[] {
  const step = selector.passageAngle / STEPS;
  let driveAngle = 1.234;
  let selection: Selection = engage(settle(selector, driveAngle, from), to);
  const moments = [{ driveAngle, selection }];
  for (let i = 0; i < STEPS + 10; i++) {
    driveAngle += step;
    selection = turnBy(selector, selection, step);
    moments.push({ driveAngle, selection });
  }
  return moments;
}

/** What the magnets feel, whose north pole is in front of the angle `driveAngle`: positive when it turns them on. */
function torqueOn(state: MachineState): number {
  return -SLOTS.reduce((sum, slot) => {
    const field = Math.cos(WINDING.polePairs * (slotAngle(slot) - state.driveAngle));
    return sum + currentIn(slot, state) * field;
  }, 0);
}

/** Around the shaft: where the field of the coils leaves the stator for the rotor. */
function northPoleOf(state: MachineState): number {
  const [along, across] = SLOTS.reduce(([a, b], slot) => {
    // A quarter of a wave after the current that flows towards the reducer
    const angle = WINDING.polePairs * slotAngle(slot) + TURN / 4;
    const current = currentIn(slot, state);
    return [a + current * Math.cos(angle), b + current * Math.sin(angle)];
  }, [0, 0]);
  return Math.atan2(across, along) / WINDING.polePairs;
}

describe('the field and the rotor', () => {
  test('the current goes through four periods while the rotor turns once', () => {
    expect(electricalAngle(TURN) - electricalAngle(0)).toBeCloseTo(4 * TURN, 9);
  });

  test('the field turns exactly as fast as the rotor, at the angle that the page tells', () => {
    const poleWidth = TURN / WINDING.polePairs;
    for (let degrees = 0; degrees < 360; degrees += 5) {
      const driveAngle = toRadians(degrees);
      const late = wrapAngle(northPoleOf(settled('straight', driveAngle)) - fieldAngle(driveAngle), poleWidth);

      // The coils sit in slots: the field goes on by very small steps
      expect(Math.abs(late)).toBeLessThan(toRadians(1));
    }
  });

  test.each([['straight', 1], ['bend', 1], ['braking', -1]] as const)(
    'the force on the magnets keeps its direction all along the turn: %s',
    (situation, sign) => {
      const torques = Array.from({ length: 90 }, (_, i) => sign * torqueOn(settled(situation, (i / 90) * TURN)));

      expect(Math.min(...torques)).toBeGreaterThan(0);
      expect(Math.max(...torques) / Math.min(...torques)).toBeLessThan(1.1);
    },
  );

  test('the current fades before it comes back the other way', () => {
    const efforts = course('straight', 'braking').map(effortAt);

    expect(efforts[0]).toBe(1);
    expect(efforts.at(-1)).toBe(-1);
    efforts.slice(1).forEach((effort, i) => {
      expect(effort).toBeLessThanOrEqual(efforts[i] ?? NaN);
      expect(Math.abs(effort - (efforts[i] ?? NaN))).toBeLessThan(0.01);
    });
  });
});

test('the magnets take the share of the pull that the thesis gives at this angle', () => {
  const [pull, strongest] = [facts.fieldLead.value, 22.5].map((degrees) => (
    Math.sin(toRadians(degrees * WINDING.polePairs))));

  // McMaster, p. 99: "only 64.3% effective at a current excitation angle of 50° electrical"
  expect((pull ?? NaN) / (strongest ?? NaN)).toBeCloseTo(0.643, 3);
});

describe('the reducer', () => {
  /** The laboratory read 7000 revolutions per minute at 64 miles per hour, and 10,300 at 94.1. */
  test('the wheels turn as the measured speeds of the car ask for', () => {
    const metresPerTurn = [[64, 7000], [94.1, 10_300]].map(([speed = NaN, motorSpeed = NaN]) => {
      const perMinute = (speed * 1609.344) / 60;
      return perMinute / (axleAngle(motorSpeed * TURN) / TURN);
    });

    // A tyre 205/55 R16 is 1.98 m around before the car weighs on it
    metresPerTurn.forEach((distance) => {
      expect(distance).toBeGreaterThan(1.9);
      expect(distance).toBeLessThan(1.98);
    });
  });

  test('the wheels go the same way as the motor, the shaft between them the other way', () => {
    expect(axleAngle(facts.totalRatio.value * TURN)).toBeCloseTo(TURN, 4);
    expect(intermediateAngle(TURN)).toBeLessThan(0);
  });

  test('every shaft is back in place at the end of the cycle', () => {
    [intermediateAngle(CYCLE), axleAngle(CYCLE), electricalAngle(CYCLE) - electricalAngle(0)].forEach((angle) => {
      expect(wrapAngle(angle, TURN)).toBeCloseTo(0, 6);
    });
  });
});

describe('the differential', () => {
  test('both wheels turn together on a straight road, and the planets rest on their pin', () => {
    const state = settled('straight', 100);
    const { outer, inner } = wheelAngles(state);

    expect(outer).toBeCloseTo(inner, 9);
    expect(planetAngle(state)).toBe(0);
  });

  test('in a bend, one wheel gains what the other loses', () => {
    const state = settled('bend', 100);
    const { outer, inner } = wheelAngles(state);

    expect(outer).toBeGreaterThan(inner);
    expect((outer + inner) / 2).toBeCloseTo(axleAngle(100), 9);
    expect(outer / axleAngle(100)).toBeCloseTo(1 + facts.bendShare.value, 9);
  });

  test('the wheels keep the lead they took once the road is straight again', () => {
    const moments = course('bend', 'straight');
    const [last, end] = [moments.at(-2), moments.at(-1)].map((state) => (state ? planetAngle(state) : NaN));

    expect(end).toBeGreaterThan(0);
    expect(end).toBeCloseTo(last ?? NaN, 9);
  });
});

test.each(SITUATIONS.flatMap((from) => SITUATIONS.filter((to) => to !== from).map((to) => [from, to] as const)))(
  'nothing jumps from %s to %s',
  (from, to) => {
    const moments = course(from, to);
    moments.slice(1).forEach((state, i) => {
      const before = moments[i] ?? state;
      expect(Math.abs(planetAngle(state) - planetAngle(before))).toBeLessThan(0.02);
      SLOTS.forEach((slot) => {
        expect(Math.abs(currentIn(slot, state) - currentIn(slot, before))).toBeLessThan(0.1);
      });
    });
  },
);
