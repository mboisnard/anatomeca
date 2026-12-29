import { pitchRadius, type Pulley } from '../../core/mechanisms/belt.ts';
import { chainAround, type ChainDrive } from '../../core/mechanisms/chain.ts';
import type { Vector } from '../../core/vector.ts';
import { facts } from './facts.ts';
import { camshaft, type Bank, type ValveKind } from './layout.ts';

/**
 * What turns the camshafts, on the side of the gearbox, and the oil pump, on the side of the belts. A gear of the
 * crankshaft drives another one above it. That one carries two sprockets side by side, one for the chain of each bank.
 */
export const gearPlane = facts.timingGearPlane.value;
/** The chain of the right bank is closer to the gears: its cylinders are ahead of those of the left one. */
export const chainPlanes: Readonly<Record<Bank, number>> = { right: gearPlane + 13.5, left: gearPlane + 25.5 };
export const oilPumpPlane = -facts.oilPumpPlane.value;

export const intermediateShaft: Vector = [
  0,
  facts.intermediateShaftHeight.value,
  -facts.intermediateShaftOffset.value,
];
export const oilPump: Vector = [0, -facts.oilPumpDrop.value, facts.oilPumpOffset.value];

const TEETH = { crankshaft: facts.crankshaftGearTeeth.value, intermediate: facts.intermediateGearTeeth.value };
const RADIUS_OF_A_TOOTH = Math.hypot(intermediateShaft[1], intermediateShaft[2])
  / (TEETH.crankshaft + TEETH.intermediate);
/** A tooth of the gear of the crankshaft points up when cylinder 1 fires. The other gear has a gap for each of them. */
const TOWARDS = Math.atan2(intermediateShaft[2], intermediateShaft[1]);
export const timingGears = {
  crankshaft: { teeth: TEETH.crankshaft, radius: RADIUS_OF_A_TOOTH * TEETH.crankshaft },
  intermediate: {
    teeth: TEETH.intermediate,
    radius: RADIUS_OF_A_TOOTH * TEETH.intermediate,
    toothAt: TOWARDS + Math.PI + (TEETH.crankshaft * TOWARDS - Math.PI) / TEETH.intermediate,
  },
};

const PITCH = { timing: facts.timingChainPitch.value, oil: facts.oilPumpChainPitch.value };
export const sprocketRadius = {
  intermediate: pitchRadius(facts.intermediateSprocketTeeth.value, PITCH.timing),
  camshaft: pitchRadius(facts.camshaftSprocketTeeth.value, PITCH.timing),
  crankshaft: pitchRadius(facts.crankshaftOilPumpSprocketTeeth.value, PITCH.oil),
  oilPump: pitchRadius(facts.oilPumpSprocketTeeth.value, PITCH.oil),
};

function sprocketOf(kind: ValveKind, bank: Bank): Pulley {
  const [, y, z] = camshaft(kind, bank);
  return { center: [z, y], radius: sprocketRadius.camshaft };
}

const INTERMEDIATE: Pulley = {
  center: [intermediateShaft[2], intermediateShaft[1]],
  radius: sprocketRadius.intermediate,
};
const TIMING = {
  pitch: PITCH.timing,
  tight: 0,
  loose: 2,
  travel: 45,
};

export const timingChains: Readonly<Record<Bank, ChainDrive>> = {
  right: chainAround({
    ...TIMING,
    links: facts.rightTimingChainLinks.value,
    sprockets: [INTERMEDIATE, sprocketOf('inlet', 'right'), sprocketOf('exhaust', 'right')],
  }),
  left: chainAround({
    ...TIMING,
    links: facts.leftTimingChainLinks.value,
    sprockets: [INTERMEDIATE, sprocketOf('exhaust', 'left'), sprocketOf('inlet', 'left')],
  }),
};

export const oilPumpChain = chainAround({
  sprockets: [
    { center: [0, 0], radius: sprocketRadius.crankshaft },
    { center: [oilPump[2], oilPump[1]], radius: sprocketRadius.oilPump },
  ],
  loose: 0,
  tight: 1,
  pitch: PITCH.oil,
  links: facts.oilPumpChainLinks.value,
  travel: 30,
});
