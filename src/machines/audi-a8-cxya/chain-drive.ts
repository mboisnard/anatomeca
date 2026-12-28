import type { Placement } from '../../core/machine.ts';
import {
  beltLinks,
  firstTeeth,
  pitchRadius,
  tightenBelt,
  type BeltPath,
  type Pulley,
  type Vector2,
} from '../../core/mechanisms/belt.ts';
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

/** A rail bends the chain that slides on it, along a wide arc. */
export interface Rail {
  center: Vector2;
  radius: number;
  /** From its centre to the chain, in radians from the top towards the left. */
  towards: number;
}
const RAIL_RADIUS = { guide: 260, tensioner: 110 };
/** How far a guide rail pushes a chain from its straight way. */
const GUIDED = 5;

/** A rail in the middle of the way from one sprocket to the next, that pushes the chain inwards by this much. */
function railBetween(from: Pulley, to: Pulley, radius: number, pushed: number): Rail {
  const [dz, dy] = [to.center[0] - from.center[0], to.center[1] - from.center[1]];
  const direction = Math.atan2(dy, dz) + Math.asin((to.radius - from.radius) / Math.hypot(dz, dy));
  const outwards = [-Math.sin(direction), Math.cos(direction)] as const;
  const [z, y] = ([0, 1] as const).map((axis) => (
    (from.center[axis] + to.center[axis] + (from.radius + to.radius) * outwards[axis]) / 2
    + (radius - pushed) * outwards[axis]));
  return { center: [z ?? NaN, y ?? NaN], radius, towards: Math.atan2(-outwards[0], -outwards[1]) };
}

function onRail({ center, radius }: Rail): Pulley {
  return { center, radius, outside: true };
}

function sprocketOf(kind: ValveKind, bank: Bank): Pulley {
  const [, y, z] = camshaft(kind, bank);
  return { center: [z, y], radius: sprocketRadius.camshaft };
}

export interface ChainDrive {
  path: BeltPath;
  links: number;
  /** One stands still, the other one is pushed against the loose side of the chain. */
  guide: Rail;
  tensioner: Rail;
  /** Where a pin of the chain is around each sprocket when cylinder 1 fires, in radians from the top to the left. */
  pins: readonly number[];
}

interface Loop {
  /** In the order in which a chain that runs clockwise meets them, seen from the belts with z to the right. */
  sprockets: readonly Pulley[];
  /** After which of them the tensioner stands, and after which the guide. */
  loose: number;
  tight: number;
  pitch: number;
  links: number;
  /** How far the tensioner can push. */
  travel: number;
}

function chainAround({ sprockets, loose, tight, pitch, links, travel }: Loop): ChainDrive {
  function rail(after: number, radius: number, pushed: number): Rail {
    const [from, to] = [sprockets[after], sprockets[(after + 1) % sprockets.length]];
    if (!from || !to) throw new RangeError('A chain goes from one sprocket to the next');
    return railBetween(from, to, radius, pushed);
  }
  const guide = rail(tight, RAIL_RADIUS.guide, GUIDED);
  function pulleysAt(pushed: number): Pulley[] {
    const rails = new Map([[loose, rail(loose, RAIL_RADIUS.tensioner, pushed)], [tight, guide]]);
    return sprockets.flatMap((sprocket, i) => {
      const after = rails.get(i);
      return after ? [sprocket, onRail(after)] : [sprocket];
    });
  }
  const { belt, offset } = tightenBelt({ pulleysAt, length: links * pitch, slack: 1, tight: travel });
  // The links are placed by their middle: the pins are half a link further
  const angles = firstTeeth(belt, pulleysAt(offset), pitch);
  const pins = pulleysAt(offset)
    .map(({ radius: wheel, outside }, i) => ({ outside, angle: (angles[i] ?? 0) + pitch / 2 / wheel }))
    .filter(({ outside }) => !outside)
    .map(({ angle }) => angle);
  return { path: belt, links, guide, tensioner: rail(loose, RAIL_RADIUS.tensioner, offset), pins };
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

/** One link in two is wider: it holds its neighbours between its plates. */
export const WIDE = 1.5;

export function chainLinks({ path, links }: ChainDrive, plane: number, travel: number): Placement[] {
  return beltLinks({ path, plane, links }, travel).map(
    (link, i) => (i % 2 === 0 ? link : { ...link, scale: [WIDE, 1, 1] }),
  );
}
