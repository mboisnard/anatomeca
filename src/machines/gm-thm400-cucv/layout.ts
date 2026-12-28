import { toRadians } from '../../core/angle.ts';
import { facts } from './facts.ts';

/**
 * The shafts are on the main axis: x goes from the engine to the back of the truck, y up, z to its left. Angles start
 * from the top and go to the left, the way the engine turns.
 */
const HELIX = toRadians(facts.helix.value);
const TEETH = { sun: facts.sunTeeth.value, planet: facts.planetTeeth.value, ring: facts.ringTeeth.value };
/** Of the teeth, across the gearbox. */
const MODULE = (2 * facts.planetDistance.value) / (TEETH.sun + TEETH.planet);

/** Both planetary sets have the same wheels. A planet leans like the ring around it, against the sun. */
export const wheels = {
  sun: { teeth: TEETH.sun, radius: (MODULE * TEETH.sun) / 2, helix: HELIX, toothAt: 0 },
  planet: { teeth: TEETH.planet, radius: (MODULE * TEETH.planet) / 2, helix: -HELIX, toothAt: 0 },
  ring: { teeth: TEETH.ring, radius: (MODULE * TEETH.ring) / 2, helix: -HELIX, toothAt: 0 },
} as const;

/** The middle of the teeth of each planetary set. */
export const sets = { front: facts.frontSetPlace.value, rear: facts.rearSetPlace.value } as const;

type PlateKind = 'faced' | 'steel' | 'waved';

/** Plates that a piston presses against a stop. */
interface Pack {
  stop: number;
  /** From the stop to the piston: 1 towards the back of the truck. */
  side: 1 | -1;
  /** From the stop to the piston. */
  plates: readonly PlateKind[];
  thickness: Readonly<Record<PlateKind, number>>;
}

const FACED = facts.facedPlateThickness.value;

export const packs = {
  forward: {
    stop: facts.forwardStop.value,
    side: -1,
    plates: ['faced', 'steel', 'faced', 'steel', 'faced', 'steel', 'faced', 'steel', 'faced', 'waved'],
    thickness: { faced: FACED, steel: facts.forwardSteelThickness.value, waved: facts.forwardWavedThickness.value },
  },
  direct: {
    stop: facts.directStop.value,
    side: 1,
    plates: ['faced', 'steel', 'faced', 'steel', 'faced', 'steel', 'faced', 'steel', 'faced', 'steel'],
    thickness: { faced: FACED, steel: facts.directSteelThickness.value, waved: 0 },
  },
  intermediate: {
    stop: facts.intermediateStop.value,
    side: 1,
    plates: ['faced', 'steel', 'faced', 'steel', 'faced', 'waved'],
    thickness: {
      faced: FACED,
      steel: facts.intermediateSteelThickness.value,
      waved: facts.intermediateWavedThickness.value,
    },
  },
} as const satisfies Record<string, Pack>;

/**
 * The middle of each plate of this kind along the shafts. Once the piston lets go, the play spreads between the stop,
 * the plates and the piston.
 * @param grip from 0 to 1
 */
export function platesOf({ stop, side, plates, thickness }: Pack, kind: PlateKind, grip: number): number[] {
  const play = ((1 - grip) * facts.pistonTravel.value) / (plates.length + 1);
  let edge = stop;
  return plates.flatMap((plate) => {
    const middle = edge + side * (play + thickness[plate] / 2);
    edge = middle + (side * thickness[plate]) / 2;
    return plate === kind ? [middle] : [];
  });
}

/** Where the piston touches the last plate, or waits for it. */
export function pistonFace({ stop, side, plates, thickness }: Pack, grip: number): number {
  const pressed = plates.reduce((sum, plate) => sum + thickness[plate], 0);
  return stop + side * (pressed + (1 - grip) * facts.pistonTravel.value);
}

/** The springs that push each piston back: from what holds them to the piston at rest, in millimetres. */
export const springs = {
  forward: {
    count: facts.forwardSprings.value,
    empty: 0,
    radius: facts.clutchSpringCircle.value / 2,
    held: facts.forwardSpringSeat.value,
    length: facts.forwardSpringLength.value,
  },
  direct: {
    count: facts.directSprings.value,
    /** Two places without a spring, opposite each other. */
    empty: 2,
    radius: facts.clutchSpringCircle.value / 2,
    held: facts.directSpringSeat.value,
    length: facts.directSpringLength.value,
  },
  intermediate: {
    count: facts.intermediateSprings.value,
    empty: 0,
    radius: facts.intermediateSpringCircle.value / 2,
    held: facts.intermediateSpringSeat.value,
    length: facts.intermediateSpringLength.value,
  },
} as const;

/** The oil pump: the converter turns the small wheel, which takes the large one along around an axis of its own. */
const PUMP = {
  module: facts.oilPumpModule.value,
  drive: facts.oilPumpDriveTeeth.value,
  driven: facts.oilPumpDrivenTeeth.value,
};
export const oilPump = {
  drive: { teeth: PUMP.drive, radius: (PUMP.module * PUMP.drive) / 2, toothAt: 0 },
  driven: { teeth: PUMP.driven, radius: (PUMP.module * PUMP.driven) / 2, toothAt: 0 },
  /** The axis of the large wheel is above that of the shafts: the teeth mesh at the bottom. */
  offset: (PUMP.module * (PUMP.driven - PUMP.drive)) / 2,
} as const;

/** The governor turns across the gearbox, below the output shaft. The leans of the two wheels make a right angle. */
const GOVERNOR = {
  module: facts.governorModule.value,
  drive: facts.governorWormTeeth.value,
  driven: facts.governorTeeth.value,
};
const DRIVE_RADIUS = facts.governorWormDiameter.value / 2;
const DRIVE_HELIX = Math.acos((GOVERNOR.module * GOVERNOR.drive) / (2 * DRIVE_RADIUS));
const DRIVEN_RADIUS = (GOVERNOR.module * GOVERNOR.driven) / (2 * Math.sin(DRIVE_HELIX));
export const governor = {
  x: facts.governorPlace.value,
  y: -(DRIVE_RADIUS + DRIVEN_RADIUS),
  drive: { teeth: GOVERNOR.drive, radius: DRIVE_RADIUS, helix: DRIVE_HELIX, toothAt: 0 },
  driven: { teeth: GOVERNOR.driven, radius: DRIVEN_RADIUS, helix: Math.PI / 2 - DRIVE_HELIX, toothAt: 0 },
} as const;

/**
 * What the lever and the speed of the truck command, under the shafts. The manuals only show it in perspective: which
 * part is beside which other comes from them, its place in millimetres is ours.
 */
export const controls = {
  /** The bottom of the case, the flat face that takes the oil pan. */
  joint: -facts.panDepth.value,
  /** The valves lie across the gearbox, the first one at the back. From the axis of the shafts down to theirs. */
  valves: {
    y: -facts.valveDepth.value,
    manual: facts.manualValvePlace.value,
    firstSecond: facts.firstSecondValvePlace.value,
    secondThird: facts.secondThirdValvePlace.value,
  },
  /** How far a shift valve goes when a gear comes in. */
  valveTravel: facts.shiftValveTravel.value,
  /** Between a shift valve at rest and the plug that closes its bore. */
  valveSpring: { held: facts.valveSpringSeat.value, length: facts.valveSpringLength.value },
  /** The manual valve, from neutral to reverse on one side and to the forward gears on the other. */
  manualTravel: facts.manualValveTravel.value,
  servo: { x: facts.servoPlace.value, z: -facts.servoSide.value },
  servoTravel: facts.servoTravel.value,
  /** On the right-hand side of the truck, near the bottom. */
  modulator: { x: facts.modulatorPlace.value, y: -facts.modulatorDepth.value },
} as const;
