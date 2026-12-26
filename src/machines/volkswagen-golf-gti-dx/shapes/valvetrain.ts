import { lobeOutline } from '../../../core/mechanisms/cam.ts';
import {
  cylinderX,
  cylinderY,
  plateX,
  turnedY,
  union,
  type Solid,
} from '../../../modelling/solid.ts';
import { coilY } from '../../../modelling/tube.ts';
import { facts } from '../facts.ts';
import { beltPlane, CYLINDERS, valvePosition } from '../layout.ts';
import { lobeAngle, lobeLiftFromPeak, VALVE_KINDS } from '../motion.ts';

const BASE_RADIUS = facts.camBaseDiameter.value / 2;
const JOURNAL_RADIUS = facts.camJournalDiameter.value / 2;
const STEM_RADIUS = facts.valveStemDiameter.value / 2;
const LOBE_HALF_WIDTH = 9;
const CAMSHAFT_HALF_LENGTH = 178;

/** The lobes are drawn from the lift table of the FIA form, at the angles of the declared timing. */
export function camshaft(): Solid {
  const lobes = CYLINDERS.flatMap((cylinder) => VALVE_KINDS.map((kind) => {
    const x = valvePosition(kind, cylinder);
    const angle = lobeAngle(kind, cylinder);
    const outline = lobeOutline((fromPeak) => lobeLiftFromPeak(kind, fromPeak), BASE_RADIUS, 120);
    // From the peak along +x of the drawing, to an angle that goes from the top towards the front
    return plateX(outline.map(([along, across]) => [
      along * Math.sin(angle) + across * Math.cos(angle),
      along * Math.cos(angle) - across * Math.sin(angle),
    ]), x - LOBE_HALF_WIDTH, x + LOBE_HALF_WIDTH);
  }));
  const journals = [-170, -facts.boreSpacing.value, 0, facts.boreSpacing.value, 170].map((x) => (
    cylinderX(JOURNAL_RADIUS, x - 7, x + 7)));
  const nose = cylinderX(14, beltPlane - 7, -CAMSHAFT_HALF_LENGTH - 10);
  return union(cylinderX(11.5, -CAMSHAFT_HALF_LENGTH - 10, CAMSHAFT_HALF_LENGTH), nose, ...lobes, ...journals);
}

/** The tip of the stem is at the origin, the head hangs below. */
function valve(headDiameter: number, length: number): Solid {
  const head = headDiameter / 2;
  const cone = 1.6;
  return turnedY([
    [0, -length],
    [head - 0.8, -length],
    [head, -length + 0.8],
    [head, -length + cone],
    [head - 3, -length + cone + 3],
    [head * 0.5, -length + 8],
    [STEM_RADIUS + 1.5, -length + 15],
    [STEM_RADIUS, -length + 24],
    [STEM_RADIUS, -7.5],
    [STEM_RADIUS - 0.8, -7],
    [STEM_RADIUS - 0.8, -5.5],
    [STEM_RADIUS, -5],
    [STEM_RADIUS, -0.6],
    [STEM_RADIUS - 0.6, 0],
    [0, 0],
  ]);
}

export function inletValve(): Solid {
  return valve(facts.inletValveDiameter.value, facts.inletValveLength.value);
}

export function exhaustValve(): Solid {
  return valve(facts.exhaustValveDiameter.value, facts.exhaustValveLength.value);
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
