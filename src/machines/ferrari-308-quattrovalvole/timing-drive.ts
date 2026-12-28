import { firstTeeth, pitchRadius, tightenBelt, type BeltPath, type Pulley } from '../../core/mechanisms/belt.ts';
import type { Vector } from '../../core/vector.ts';
import { facts } from './facts.ts';
import { camshaft, sideOf, type Bank, type ValveKind } from './layout.ts';

/**
 * What turns the camshafts, at the end opposite the flywheel. A gear of the crankshaft drives two shafts, one for each
 * bank. Each shaft carries a small pulley, whose belt turns the two camshafts of its bank.
 */
export const beltPlane = -facts.beltPlane.value;
export const gearPlane = -facts.timingGearPlane.value;

const TEETH = { crankshaft: facts.crankshaftGearTeeth.value, shaft: facts.timingGearTeeth.value };
const BETWEEN_AXES = Math.hypot(facts.timingShaftHeight.value, facts.timingShaftOffset.value);
const RADIUS_OF_A_TOOTH = BETWEEN_AXES / (TEETH.crankshaft + TEETH.shaft);
export const timingGears = {
  crankshaft: { teeth: TEETH.crankshaft, radius: RADIUS_OF_A_TOOTH * TEETH.crankshaft },
  shaft: { teeth: TEETH.shaft, radius: RADIUS_OF_A_TOOTH * TEETH.shaft },
};

const { value: PITCH } = facts.beltPitch;
export const pulleyRadius = {
  drive: pitchRadius(facts.drivePulleyTeeth.value, PITCH),
  camshaft: pitchRadius(facts.camshaftPulleyTeeth.value, PITCH),
  tensioner: facts.tensionerRadius.value,
};

/** On the axis of the crankshaft along the engine: only the height and the offset are its own. */
export function timingShaft(bank: Bank): Vector {
  return [0, facts.timingShaftHeight.value, sideOf(bank) * facts.timingShaftOffset.value];
}

function tensionerHeight(bank: Bank): number {
  return bank === 'left' ? facts.leftTensionerHeight.value : facts.rightTensionerHeight.value;
}

/** Seen from the belts, z to the right, in the order in which a belt that runs clockwise meets them. */
function pulleys(bank: Bank, tensionerOffset: number): Pulley[] {
  const side = sideOf(bank);
  const [first, second] = (bank === 'left' ? ['inlet', 'exhaust'] as const : ['exhaust', 'inlet'] as const)
    .map((kind): Pulley => {
      const [, y, z] = camshaft(kind, bank);
      return { center: [z, y], radius: pulleyRadius.camshaft };
    });
  const [, y, z] = timingShaft(bank);
  if (!first || !second) throw new RangeError('A bank has two camshafts');
  return [
    { center: [z, y], radius: pulleyRadius.drive },
    first,
    second,
    { center: [side * tensionerOffset, tensionerHeight(bank)], radius: pulleyRadius.tensioner, outside: true },
  ];
}

/**
 * From where the belt is loose to where it would stretch, as an offset from the middle of the engine. Both tensioners
 * press on the way back of their belt: from the outside of the engine on the left, from between the banks on the right.
 */
function tensionerTravel(bank: Bank): { slack: number; tight: number } {
  const { value: offset } = facts.timingShaftOffset;
  return bank === 'left'
    ? { slack: camshaft('inlet', bank)[2], tight: offset }
    : { slack: offset + pulleyRadius.drive, tight: -camshaft('exhaust', bank)[2] };
}

/** Where a tooth is around each wheel when cylinder 1 fires, in radians from the top towards the left. */
interface TeethAngles {
  shaft: number;
  camshaft: Readonly<Record<ValveKind, number>>;
}

interface BankDrive {
  belt: BeltPath;
  /** How far the belt is on its way when cylinder 1 fires, in millimetres. */
  start: number;
  tensioner: Vector;
  teeth: TeethAngles;
}

/** A tooth of the gear of the crankshaft points up when cylinder 1 fires. The other gear has a gap for each of them. */
function shaftTooth(bank: Bank): number {
  const [, y, z] = timingShaft(bank);
  const towards = Math.atan2(z, y);
  const { crankshaft, shaft } = TEETH;
  return towards + Math.PI + (crankshaft * towards - Math.PI) / shaft;
}

/** The gear and the pulley of a shaft are one piece: the belt has to follow the gear. */
function driveOf(bank: Bank): BankDrive {
  const { belt, offset } = tightenBelt({
    pulleysAt: (tensionerOffset) => pulleys(bank, tensionerOffset),
    length: facts.beltTeeth.value * PITCH,
    ...tensionerTravel(bank),
  });
  const [onShaft = 0, first = 0, second = 0] = firstTeeth(belt, pulleys(bank, offset), PITCH);
  const shaft = shaftTooth(bank);
  const start = (shaft - onShaft) * pulleyRadius.drive;
  const turned = start / pulleyRadius.camshaft;
  const [inlet, exhaust] = bank === 'left' ? [first, second] : [second, first];
  return {
    belt,
    start,
    tensioner: [beltPlane, tensionerHeight(bank), sideOf(bank) * offset],
    teeth: { shaft, camshaft: { inlet: inlet + turned, exhaust: exhaust + turned } },
  };
}

export const drives: Readonly<Record<Bank, BankDrive>> = { right: driveOf('right'), left: driveOf('left') };
