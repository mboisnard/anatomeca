import { camLobe } from '../../../modelling/cam-lobe.ts';
import { poppetValve } from '../../../modelling/poppet-valve.ts';
import { cylinderX, union, type Solid } from '../../../modelling/solid.ts';
import { bucketTappet, nestedSprings } from '../../../modelling/valve-gear.ts';
import { facts } from '../facts.ts';
import { beltPlane, CYLINDERS, valvePosition } from '../layout.ts';
import { lobeAngle, LOBES, VALVE_KINDS } from '../motion.ts';
import { BLOCK_END } from './ends.ts';

const BASE_RADIUS = facts.camBaseDiameter.value / 2;
const JOURNAL_RADIUS = facts.camJournalDiameter.value / 2;
const STEM_RADIUS = facts.valveStemDiameter.value / 2;
const LOBE_HALF_WIDTH = 9;
export const CAMSHAFT_HALF_LENGTH = 178;
/** Section: in front of its first bearing, where a seal goes around it. */
export const CAMSHAFT_NOSE = 15.4;

/** The lobes are drawn from the lift table of the FIA form, at the angles of the declared timing. */
export function camshaft(): Solid {
  const lobes = CYLINDERS.flatMap((cylinder) => VALVE_KINDS.map((kind) => {
    const x = valvePosition(kind, cylinder);
    const shape = { lift: LOBES[kind].lift, baseRadius: BASE_RADIUS, angle: lobeAngle(kind, cylinder) };
    return camLobe(shape, x - LOBE_HALF_WIDTH, x + LOBE_HALF_WIDTH);
  }));
  const journals = [-170, -facts.boreSpacing.value, 0, facts.boreSpacing.value, 170].map((x) => (
    cylinderX(JOURNAL_RADIUS, x - 7, x + 7)));
  // Its sprocket is on a narrower end
  const nose = union(
    cylinderX(14, beltPlane - 7, -BLOCK_END - 1),
    cylinderX(CAMSHAFT_NOSE, -BLOCK_END - 11, -BLOCK_END - 1),
  );
  return union(cylinderX(11.5, -CAMSHAFT_HALF_LENGTH - 10, CAMSHAFT_HALF_LENGTH), nose, ...lobes, ...journals);
}

export function inletValve(): Solid {
  return poppetValve({
    headDiameter: facts.inletValveDiameter.value,
    stemDiameter: facts.valveStemDiameter.value,
    length: facts.inletValveLength.value,
  });
}

export function exhaustValve(): Solid {
  return poppetValve({
    headDiameter: facts.exhaustValveDiameter.value,
    stemDiameter: facts.valveStemDiameter.value,
    length: facts.exhaustValveLength.value,
  });
}

/** Rests on y = 0. The cup that holds the spring on the stem moves with the tappet. */
export function valveSpring(): Solid {
  const height = facts.valveSpringLength.value;
  return nestedSprings(
    { height, wire: facts.valveSpringWire.value, radius: facts.valveSpringDiameter.value / 2, turns: 5.2 },
    { height, wire: 2.6, radius: 10.5, turns: 6 },
  );
}

export function tappet(): Solid {
  return bucketTappet({
    radius: 17.4,
    bore: 15.8,
    height: facts.tappetHeight.value,
    skirt: 21,
    shimRadius: 15,
    clearance: facts.exhaustClearance.value,
    stemRadius: STEM_RADIUS,
    cupRadius: 14,
  });
}
