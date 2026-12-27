import { toRadians } from '../../core/angle.ts';
import type { Vector } from '../../core/vector.ts';
import { facts } from './facts.ts';

/**
 * The primary shaft is the main axis, x goes from the end cover to the engine, y up. The back of the car is towards z.
 * Angles around a shaft start from the top and go to the back.
 */
const TURN = 2 * Math.PI;
const HORIZONTAL = TURN / 2 / 2;

function polar(distance: number, around: number, [x, y, z]: Vector = [0, 0, 0]): Vector {
  return [x, y + distance * Math.cos(around), z + distance * Math.sin(around)];
}

function direction([, fromY, fromZ]: Vector, [, toY, toZ]: Vector): number {
  return Math.atan2(toZ - fromZ, toY - fromY);
}

const secondary = polar(facts.shaftDistance.value, HORIZONTAL + toRadians(facts.shaftSlope.value));

/** Where the three circles meet: the idler touches both wheels of the reverse gear. */
const idlerAngle = Math.acos(
  (facts.shaftDistance.value ** 2 + facts.idlerToPrimary.value ** 2 - facts.idlerToSecondary.value ** 2)
  / (2 * facts.shaftDistance.value * facts.idlerToPrimary.value),
);

export const axes = {
  primary: [0, 0, 0],
  secondary,
  idler: polar(facts.idlerToPrimary.value, direction([0, 0, 0], secondary) + idlerAngle),
  differential: polar(
    facts.differentialDistance.value,
    HORIZONTAL + toRadians(facts.differentialSlope.value),
    secondary,
  ),
} as const satisfies Record<string, Vector>;

/** What it takes to draw the teeth of a wheel. */
export interface Wheel {
  teeth: number;
  /** Of the pitch circle, in millimetres. */
  radius: number;
  /** In radians, positive for a right-hand screw. */
  helix: number;
  /** Where one of the teeth is around the shaft when nothing has turned yet. */
  toothAt: number;
}

const HELIX = toRadians(facts.helix.value);

/** A tooth of the driving wheel faces the driven wheel, which has a gap there. */
function mesh(
  [driving, driven]: readonly [number, number],
  [from, to]: readonly [Vector, Vector],
  helix: number,
): readonly [Wheel, Wheel] {
  const distance = Math.hypot(...to.map((along, axis) => along - (from[axis] ?? 0)));
  const towards = direction(from, to);
  const module = (2 * distance) / (driving + driven);
  return [
    { teeth: driving, radius: (module * driving) / 2, helix, toothAt: towards },
    { teeth: driven, radius: (module * driven) / 2, helix: -helix, toothAt: towards + TURN / 2 + TURN / driven / 2 },
  ];
}

function onShafts(primary: number, secondary: number): readonly [Wheel, Wheel] {
  return mesh([primary, secondary], [axes.primary, axes.secondary], HELIX);
}

const [firstPrimary, firstSecondary] = onShafts(facts.firstPrimaryTeeth.value, facts.firstSecondaryTeeth.value);
const [secondPrimary, secondSecondary] = onShafts(facts.secondPrimaryTeeth.value, facts.secondSecondaryTeeth.value);
const [thirdPrimary, thirdSecondary] = onShafts(facts.thirdPrimaryTeeth.value, facts.thirdSecondaryTeeth.value);
const [fourthPrimary, fourthSecondary] = onShafts(facts.fourthPrimaryTeeth.value, facts.fourthSecondaryTeeth.value);
const [fifthPrimary, fifthSecondary] = onShafts(facts.fifthPrimaryTeeth.value, facts.fifthSecondaryTeeth.value);
const [outputPinion, differentialRing] = mesh(
  [facts.outputPinionTeeth.value, facts.differentialRingTeeth.value],
  [axes.secondary, axes.differential],
  -HELIX,
);
const [reversePrimary, idler] = mesh(
  [facts.reversePrimaryTeeth.value, facts.idlerTeeth.value],
  [axes.primary, axes.idler],
  0,
);

/** The idler already meshes with the primary shaft: its teeth decide where those of the sleeve have to be. */
function reverseSecondary(): Wheel {
  const teeth = facts.reverseSecondaryTeeth.value;
  const ratio = idler.teeth / teeth;
  const towards = direction(axes.idler, axes.secondary);
  const late = idler.toothAt - towards;
  return {
    teeth,
    radius: facts.idlerToSecondary.value / (1 + ratio),
    helix: 0,
    toothAt: towards + TURN / 2 - late * ratio + TURN / teeth / 2,
  };
}

export const wheels = {
  firstPrimary,
  firstSecondary,
  secondPrimary,
  secondSecondary,
  thirdPrimary,
  thirdSecondary,
  fourthPrimary,
  fourthSecondary,
  fifthPrimary,
  fifthSecondary,
  outputPinion,
  differentialRing,
  reversePrimary,
  idler,
  reverseSecondary: reverseSecondary(),
} as const satisfies Record<string, Wheel>;
