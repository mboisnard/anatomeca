import { toRadians } from '../../core/angle.ts';
import { direction, mesh, polar, type ToothedWheel } from '../../core/mechanisms/gear-pair.ts';
import type { Vector } from '../../core/vector.ts';
import { facts } from './facts.ts';

/**
 * The primary shaft is the main axis, x goes from the end cover to the engine, y up. The back of the car is towards z.
 * Angles around a shaft start from the top and go to the back.
 */
const TURN = 2 * Math.PI;
const HORIZONTAL = TURN / 2 / 2;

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

const HELIX = toRadians(facts.helix.value);

function onShafts(primary: number, secondary: number): readonly [ToothedWheel, ToothedWheel] {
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
function reverseSecondary(): ToothedWheel {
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
} as const satisfies Record<string, ToothedWheel>;
