import { camLobe } from '../../../modelling/cam-lobe.ts';
import { poppetValve } from '../../../modelling/poppet-valve.ts';
import { cylinderX, turnedX, union, type Solid } from '../../../modelling/solid.ts';
import { coilY } from '../../../modelling/tube.ts';
import { bucketTappet } from '../../../modelling/valve-gear.ts';
import { facts } from '../facts.ts';
import { cylinderPosition, ROWS } from '../layout.ts';
import { lobeAngle, LOBES } from '../motion.ts';

/** Outlines are measured on the drawings of the workshop manual, p. B23 for the valves, p. B29 for the camshaft. */
const BASE_RADIUS = facts.camBaseDiameter.value / 2;
const JOURNAL_RADIUS = facts.camJournalDiameter.value / 2;
const STEM_RADIUS = facts.valveStemDiameter.value / 2;
const LOBE_HALF_WIDTH = 8.2;
const SPACING = facts.boreSpacing.value;
/** Along a camshaft, from the middle of its bank. */
export const FRONT_BEARING = { from: -219.6, to: -219.6 + facts.frontCamJournalWidth.value };
export const NOSE = { radius: 12, end: -281 };
const CAMSHAFT_END = 226;
/** The collar beside the front bearing, and the one in front of it. */
const COLLAR = 16.5;
export const SEAL = 16.5;

/**
 * The same part four times. Both kinds of valves stay open as long and open as far, and the lobes of both banks follow
 * each other alike: only the angle at which it is fitted changes.
 */
export function camshaft(): Solid {
  const row = ROWS.left;
  const middle = row.reduce((sum, cylinder) => sum + cylinderPosition(cylinder), 0) / row.length;
  const lobes = row.flatMap((cylinder) => [-1, 1].map((side) => {
    const x = cylinderPosition(cylinder) - middle + (side * facts.valvePairSpacing.value) / 2;
    const shape = { lift: LOBES.inlet.lift, baseRadius: BASE_RADIUS, angle: lobeAngle(cylinder) };
    return camLobe(shape, x - LOBE_HALF_WIDTH, x + LOBE_HALF_WIDTH);
  }));
  const journals = [-SPACING, 0, SPACING].map((x) => cylinderX(JOURNAL_RADIUS, x - 12, x + 12));
  const ends = [
    cylinderX(JOURNAL_RADIUS, FRONT_BEARING.from - 1, FRONT_BEARING.to + 1),
    cylinderX(JOURNAL_RADIUS, 181, 218),
    // The two collars that keep it from sliding, then the one that the oil seal runs on
    cylinderX(COLLAR, FRONT_BEARING.to + 0.4, FRONT_BEARING.to + 3.8),
    turnedX([[0, -237], [18, -237], [18, -227], [14, -224], [SEAL, FRONT_BEARING.from - 0.1], [0, FRONT_BEARING.from]]),
  ];
  // What closes the head behind it
  const plug = cylinderX(SEAL, -FRONT_BEARING.from + 0.4, CAMSHAFT_END);
  const nose = cylinderX(NOSE.radius, NOSE.end, -230);
  return union(cylinderX(11.8, -230, CAMSHAFT_END), nose, plug, ...ends, ...lobes, ...journals);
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

/** There are thirty-two of them: their wire has fewer sides than that of a spring drawn once. */
const FACETS = { outer: [8, 4], inner: [6, 3] } as const;

/** Rests on y = 0. The inner spring is shorter: its seat is higher, and both end under the same cup. */
export function valveSpring(): Solid {
  const [outer, inner] = [facts.valveSpringLength.value, facts.innerSpringLength.value];
  return union(
    coilY({ height: outer, wire: 3.7, radius: facts.valveSpringDiameter.value / 2, turns: 5, facets: FACETS.outer }),
    coilY({ height: inner, wire: 2.6, radius: facts.innerSpringDiameter.value / 2, turns: 6, facets: FACETS.inner })
      .translate([0, outer - inner, 0]),
  );
}

export function tappet(): Solid {
  return bucketTappet({
    radius: facts.tappetDiameter.value / 2,
    bore: 14.9,
    height: facts.tappetHeight.value,
    skirt: 21,
    shimRadius: 14.5,
    // The lobe stands for what it does to the valve: the clearance is already taken up
    clearance: 0.15,
    stemRadius: STEM_RADIUS,
    cupRadius: 14,
  });
}
