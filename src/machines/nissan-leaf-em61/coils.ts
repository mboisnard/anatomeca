import { polar } from '../../core/mechanisms/gear-pair.ts';
import { slotPhase, type Phase } from '../../core/mechanisms/rotating-field.ts';
import type { Vector } from '../../core/vector.ts';
import { facts } from './facts.ts';
import { slotAngle, WINDING } from './motion.ts';
import { along } from './section.ts';

/**
 * The way of the wires. Each slot holds eight turns of many thin strands: they are drawn as thick ropes. The ends of
 * the three phases are drawn one inside the other, so that the eye can follow each of them.
 */
export const ROPE = 2.8;
/** How far the ropes of a coil stand out of the laminations: those of the first coil of a pair, then of the second. */
const LEVELS = [[3.6, 8.1], [12.6, 17.1]] as const;
/** From the shaft to the ropes of each phase. */
const TIERS = [82.6, 76.2, 69.8] as const;
export const COIL_ENDS = [-1, 1] as const;
export type CoilEnd = (typeof COIL_ENDS)[number];

export function tierOf(phase: Phase): number {
  return TIERS[phase];
}

/** The slots where the coils of a phase go in: two by two, side by side. */
export function firstSlots(phase: Phase): number[] {
  return Array.from({ length: facts.slots.value }, (_, slot) => slot).filter((slot) => {
    const { phase: own, sense } = slotPhase(WINDING, slot);
    return own === phase && sense === 1;
  });
}

/** Around the shaft of the motor, from the top. */
export function at(x: number, radius: number, angle: number): Vector {
  return polar(radius, angle, [x, 0, 0]);
}

/** The rope that brings a coil from one slot to the other, past the laminations. */
export function endOf(slot: number, end: CoilEnd, level: 0 | 1): Vector[] {
  const face = end < 0 ? along.stator[0] : along.stator[1];
  const height = LEVELS[slot % 2 === 0 ? 0 : 1][level];
  const [from, to] = [slotAngle(slot), slotAngle(slot + facts.coilSpan.value)];
  const radius = tierOf(slotPhase(WINDING, slot).phase);
  const bend = (to - from) / 14;
  const over = Array.from({ length: 7 }, (_, i) => (
    at(face + end * height, radius, from + bend + (i / 6) * (to - from - 2 * bend))));
  return [...leg(from), ...over, ...leg(to).toReversed()];

  function leg(angle: number): Vector[] {
    return [at(face, radius, angle), at(face + end * height * 0.55, radius, angle)];
  }
}
