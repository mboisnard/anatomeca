import { facts } from './facts.ts';

export const GEARS = ['neutral', 'first', 'second', 'third', 'reverse'] as const;
export type Gear = (typeof GEARS)[number];

/** What turns by itself, each with its speed or its angle: the turns of all the other members follow from these. */
export interface Members {
  /** What the oil of the converter drives. */
  turbine: number;
  stator: number;
  /** Both sun wheels are one part, splined to the sun gear shaft. */
  sun: number;
  /** Of the rear set, at the end of the main shaft. */
  drivenRing: number;
  /** Around the intermediate one-way clutch: the plates of the intermediate clutch hold it. */
  outerRace: number;
}

export const STANDSTILL: Members = { turbine: 0, stator: 0, sun: 0, drivenRing: 0, outerRace: 0 };

const PULLING = { turbine: facts.turbinePulling.value, stator: 0 };
const CRUISING = { turbine: facts.turbineCruising.value, stator: facts.statorCruising.value };

/** Turns of the driven ring for one turn of the sun, while the carrier of the front set is held. */
const HELD_CARRIER = heldCarrierRatio(facts.sunTeeth.value / facts.ringTeeth.value);

/** Turns for one turn of the engine. */
const SPEEDS: Readonly<Record<Gear, Members>> = {
  neutral: { ...STANDSTILL, ...CRUISING },
  first: {
    ...PULLING,
    sun: PULLING.turbine / HELD_CARRIER,
    drivenRing: PULLING.turbine,
    // The one-way clutch takes its race along, since the sun turns backwards
    outerRace: PULLING.turbine / HELD_CARRIER,
  },
  second: { ...PULLING, sun: 0, drivenRing: PULLING.turbine, outerRace: 0 },
  third: { ...CRUISING, sun: CRUISING.turbine, drivenRing: CRUISING.turbine, outerRace: 0 },
  reverse: { ...PULLING, sun: PULLING.turbine, drivenRing: PULLING.turbine * HELD_CARRIER, outerRace: 0 },
};

/**
 * Turns of the engine that bring every part back in place, whatever the gear: they undo the fractions of the teeth and
 * of the slip. A visitor never sees the end of them: it would take years.
 */
export const TURNS = 8000 * 3 ** 5 * 7 * 13 * 67;

export function isGear(setting: string): setting is Gear {
  return GEARS.some((gear) => gear === setting);
}

/** The truck rolls on under power from one of these gears to another. */
export function isForward(gear: Gear): boolean {
  return gear === 'first' || gear === 'second' || gear === 'third';
}

export function speedsIn(gear: Gear): Members {
  return SPEEDS[gear];
}

/**
 * The sun drives the front ring the other way round. That ring is one with the rear carrier, which the rear set also
 * drives.
 */
function heldCarrierRatio(sunToRing: number): number {
  return -sunToRing * (2 + sunToRing);
}
