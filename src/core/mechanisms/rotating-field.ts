import { toRadians } from '../angle.ts';

/** Coils of three phases in the slots of a ring. The two sides of each coil lie half a wave apart. */
export interface Winding {
  /** All around the ring. */
  slots: number;
  /** How many times the same pattern comes back around the ring: one north pole and one south pole each time. */
  polePairs: number;
}

/** A third of a wave lies between two phases, and the coils bring the current back between them: six groups in all. */
const GROUPS = 6;
const GROUP_ANGLE = toRadians(360 / GROUPS);
/** Around the ring, the phases come as A, minus C, B, minus A, C, minus B. */
const PHASE_OF_GROUP = [0, 2, 1] as const;

export type Phase = (typeof PHASE_OF_GROUP)[number];

/** Which phase fills a slot, and whether its current comes in or goes back there. */
export function slotPhase(winding: Winding, slot: number): { phase: Phase; sense: 1 | -1 } {
  const group = groupOf(winding, slot);
  return { phase: PHASE_OF_GROUP[group % PHASE_OF_GROUP.length] ?? 0, sense: group % 2 === 0 ? 1 : -1 };
}

/** From -1 to 1. A third of a period separates two phases. */
export function phaseCurrent(phase: Phase, electricalAngle: number): number {
  return Math.cos(electricalAngle - phase * 2 * GROUP_ANGLE);
}

/** From -1 to 1, counted the same way in every slot, whatever the coil. */
export function slotCurrent(winding: Winding, slot: number, electricalAngle: number): number {
  const { phase, sense } = slotPhase(winding, slot);
  return sense * phaseCurrent(phase, electricalAngle);
}

/**
 * How strong the field is in a tooth of the ring, from -1 to 1: above 0, the tooth is a north pole for what turns
 * inside. A tooth stands just before the slot of the same number, and the coils of half a wave of slots go round it.
 */
export function toothField(winding: Winding, tooth: number, electricalAngle: number): number {
  const reach = winding.slots / winding.polePairs / 2;
  const around = Array.from({ length: reach }, (_, i) => slotCurrent(winding, tooth + i, electricalAngle));
  const strongest = (reach / GROUPS) * 2 * 2;
  return -around.reduce((sum, current) => sum + current, 0) / strongest;
}

/**
 * Where the current is the strongest around the ring, in radians from the middle of slot 0. The coils stand still, the
 * place moves on: by one pair of poles for each period of the current. The poles of the field lie halfway between two
 * such places.
 */
export function crestAngle({ slots, polePairs }: Winding, electricalAngle: number): number {
  const groupWidth = slots / polePairs / GROUPS;
  const middleOfGroup = ((groupWidth - 1) / 2) * (toRadians(360) / slots);
  return middleOfGroup + electricalAngle / polePairs;
}

function groupOf({ slots, polePairs }: Winding, slot: number): number {
  const perPair = slots / polePairs;
  return Math.floor(((slot % perPair) / perPair) * GROUPS);
}
