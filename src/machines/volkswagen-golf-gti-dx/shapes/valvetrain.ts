import { camLobe } from '../../../modelling/cam-lobe.ts';
import { poppetValve } from '../../../modelling/poppet-valve.ts';
import {
  cylinderX,
  cylinderY,
  turnedY,
  union,
  type Solid,
} from '../../../modelling/solid.ts';
import { coilY } from '../../../modelling/tube.ts';
import { facts } from '../facts.ts';
import { beltPlane, CYLINDERS, valvePosition } from '../layout.ts';
import { lobeAngle, LOBES, VALVE_KINDS } from '../motion.ts';

const BASE_RADIUS = facts.camBaseDiameter.value / 2;
const JOURNAL_RADIUS = facts.camJournalDiameter.value / 2;
const STEM_RADIUS = facts.valveStemDiameter.value / 2;
const LOBE_HALF_WIDTH = 9;
const CAMSHAFT_HALF_LENGTH = 178;

/** The lobes are drawn from the lift table of the FIA form, at the angles of the declared timing. */
export function camshaft(): Solid {
  const lobes = CYLINDERS.flatMap((cylinder) => VALVE_KINDS.map((kind) => {
    const x = valvePosition(kind, cylinder);
    const shape = { lift: LOBES[kind].lift, baseRadius: BASE_RADIUS, angle: lobeAngle(kind, cylinder) };
    return camLobe(shape, x - LOBE_HALF_WIDTH, x + LOBE_HALF_WIDTH);
  }));
  const journals = [-170, -facts.boreSpacing.value, 0, facts.boreSpacing.value, 170].map((x) => (
    cylinderX(JOURNAL_RADIUS, x - 7, x + 7)));
  const nose = cylinderX(14, beltPlane - 7, -CAMSHAFT_HALF_LENGTH - 10);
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
  const shared = { height: facts.valveSpringLength.value, wire: facts.valveSpringWire.value };
  const outer = coilY({ ...shared, radius: facts.valveSpringDiameter.value / 2, turns: 5.2 });
  const inner = coilY({ ...shared, wire: 2.6, radius: 10.5, turns: 6 });
  return union(outer, inner);
}

/** The bucket between the lobe and the valve, with its shim on top. The tip of the stem touches it at the origin. */
export function tappet(): Solid {
  const top = facts.tappetHeight.value;
  const bucket = turnedY([
    [0, 0],
    [15.8, 0],
    [15.8, -21],
    [17.4, -21],
    [17.4, top - 1.8],
    [16.4, top - 0.8],
    [0, top - 0.8],
  ]);
  const cup = turnedY([[STEM_RADIUS, -9], [14, -9], [14, -5.5], [8, -2], [STEM_RADIUS, -2]]);
  return union(bucket, cup, cylinderY(15, top - 2, top - facts.exhaustClearance.value));
}
