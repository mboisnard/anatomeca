import { rollerCamOutline } from '../../../core/mechanisms/roller-rocker.ts';
import { finish } from '../../../modelling/finish.ts';
import { poppetValve } from '../../../modelling/poppet-valve.ts';
import {
  boxBetween,
  cylinderX,
  cylinderY,
  hull,
  plateX,
  sphere,
  turnedX,
  turnedY,
  union,
  type Point,
  type SidePoint,
  type Solid,
} from '../../../modelling/solid.ts';
import { coilY } from '../../../modelling/tube.ts';
import { facts } from '../facts.ts';
import { PUMP_CAM, pumpCamOutline } from '../fuel.ts';
import { grooveAngle, LOBES, slideInGroove } from '../shut-off.ts';
import { ACTUATOR_LEAN, PIN, rocker, springTop } from '../valve-gear.ts';

/**
 * Outlines follow the figures of the course: p. 21 for what stands between a camshaft and its valves, p. 24 to 28 for
 * the camshafts. Sizes are chosen so that all of it fits between the valves.
 */
const SPACING = facts.cylinderSpacing.value;
const PAIR = facts.valvePairSpacing.value / 2;
const SLIDE = facts.camSlideDistance.value;
const BASE = facts.camBaseDiameter.value / 2;
/** Half the width of a track of a cam, and of the roller that follows it. */
const [TRACK, ROLLER] = [3.6, 3.3];

function valve(headDiameter: number, length: number): Solid {
  const plate = turnedY([
    [3, -springTop - 3],
    [8, -springTop - 3],
    [9, -springTop],
    [12.6, -springTop],
    [12.6, -springTop + 1.6],
    [6, -springTop + 3.4],
    [3, -springTop + 3.4],
  ], 16);
  return union(
    poppetValve({ headDiameter, stemDiameter: facts.valveStemDiameter.value, length, sides: 20 }),
    plate,
  );
}

export function inletValve(): Solid {
  return valve(facts.inletValveDiameter.value, facts.inletValveLength.value);
}

export function exhaustValve(): Solid {
  return valve(facts.exhaustValveDiameter.value, facts.exhaustValveLength.value);
}

/** Rests on y = 0. There are thirty-two of them: their wire has four sides. */
export function valveSpring(): Solid {
  return coilY({ height: facts.valveSpringLength.value, wire: 3.5, radius: 12.4, turns: 6.5, facets: [9, 4] });
}

/** A point drawn from the support, given from the tip of the valve. */
function fromSupport([along, across]: readonly [number, number]): SidePoint {
  return [across - rocker.support[1], along - rocker.support[0]];
}

/** Two cheeks of pressed steel hold the roller between them. They stay under the lobes that slide above them. */
export function rollerRocker(): Solid {
  const [pinZ, pinY] = fromSupport(rocker.roller);
  const [padZ, padY] = fromSupport(rocker.pad);
  const [pad, top] = [padY - rocker.pad[0], pinY + 1.4];
  const profile: SidePoint[] = [
    [-7, 1],
    [-6.5, 6],
    [0, 7.4],
    [8, top],
    [pinZ + 5, top],
    [padZ - 3, pad + 5.4],
    [padZ + 4.5, pad + 4.4],
    [padZ + 5, pad + 1.4],
    [padZ - 5, pad + 1.6],
    [pinZ + 3, pinY - 4],
    [pinZ - 5, pinY - 4],
    [6, 0.8],
  ];
  const [inner, outer] = [ROLLER + 0.5, ROLLER + 3];
  // The end that rests on the support, and the one that pushes the valve, join the two cheeks
  const cup = hull(boxBetween([-inner - 1, 2.4, -6.5], [inner + 1, 7, 6.5])).subtract(sphere(5.2, 8));
  const foot = plateX([
    [padZ - 5, pad + 1.4],
    [padZ - 2, pad + 0.25],
    [padZ, pad],
    [padZ + 2, pad + 0.25],
    [padZ + 5, pad + 1.4],
    [padZ + 4.5, pad + 4.4],
    [padZ - 3, pad + 4.4],
  ], -inner - 1, inner + 1);
  const cheeks = [[-outer, -inner], [inner, outer]] as const;
  return union(
    ...cheeks.map(([from, to]) => plateX(profile, from, to).subtract(sphere(5.2, 8))),
    cup,
    foot,
    finish('polished-steel', union(
      cylinderX(rocker.rollerRadius, -ROLLER, ROLLER, { y: pinY, z: pinZ, sides: 14 }),
      cylinderX(3, -outer - 0.4, outer + 0.4, { y: pinY, z: pinZ, sides: 8 }),
    )),
  );
}

/** How deep a support stands in the head, from the middle of its round end. */
export const SUPPORT = { radius: 5.9, foot: -34 };
export function rockerSupport(): Solid {
  const { radius, foot } = SUPPORT;
  return turnedY(
    [[0, foot], [radius, foot], [radius, -8], [3.4, -5.5], [3.4, -3.6], [4.9, -1], [4.6, 2], [0, 5]],
    12,
  );
}

const SHAFT = 11.8;
/** Around the shaft, inside the cams. */
const BORE = SHAFT + 0.15;

/** Two tracks for each lift: the lobes at their highest point along the stem of the valve, away from the cylinder. */
function lobe(middle: number): Solid {
  const outline = rollerCamOutline(rocker, LOBES.inlet.lift, 30);
  // The outside of the rocker is at +z when its valve stands upright
  return plateX(outline.map(([along, across]): SidePoint => [across, along]), middle - TRACK, middle + TRACK);
}

function track(middle: number): Solid {
  return cylinderX(BASE - 0.05, middle - TRACK - 0.2, middle + TRACK + 0.2, { sides: 26 });
}

/** On the cylinders that never stop. It is pressed on the splines of the shaft. */
export function fixedCams(): Solid {
  return union(
    lobe(-PAIR),
    lobe(PAIR),
    cylinderX(BASE - 1.5, -PAIR, PAIR, { sides: 28 }),
  ).subtract(cylinderX(BORE, -40, 40, { sides: 24 }));
}

interface Way {
  /** Along the shaft, where the pin enters, then the way in which it goes. */
  start: number;
  side: 1 | -1;
  /** Which way the pin goes around the cams: not the same on the camshafts that carry the piece turned round. */
  around: 1 | -1;
}

/** What a pin cuts in the drum on its way: from one side to the other while the camshaft turns by half a quarter. */
function groove({ start, side, around }: Way): Solid {
  const [slices, runIn] = [3, 0.12];
  const steps = Array.from({ length: slices + 3 }, (_, i) => Math.min(1 + runIn, Math.max(-runIn, (i - 1) / slices)));
  const cuts = steps.map((progress): Solid => {
    const along = start - side * SLIDE * slideInGroove(progress);
    return cylinderY(PIN.radius + 0.35, PIN.inside - 0.6, 24, { sides: 6 })
      .rotate([(-ACTUATOR_LEAN * 180) / Math.PI, 0, 0])
      .translate([along, 0, 0])
      .rotate([(around * grooveAngle(progress) * 180) / Math.PI, 0, 0]);
  });
  return union(...cuts.slice(1).map((cut, i) => hull(cut, cuts[i] ?? cut)));
}

/**
 * On the cylinders that can stop. Beside each lobe, a round track leaves the valve shut. Between them, two grooves meet
 * in a Y: a pin pushes the cams aside in one of them, another pin pushes them back in the other one.
 */
export function slidingCams(): Solid {
  const ways = ([1, -1] as const).flatMap((around) => [
    groove({ start: SLIDE / 2, side: 1, around }),
    groove({ start: -SLIDE * 1.5, side: -1, around }),
  ]);
  const drum = cylinderX(DRUM.radius, -PAIR + TRACK, DRUM.end).subtract(union(...ways));
  return union(
    lobe(-PAIR),
    lobe(PAIR),
    track(-PAIR - SLIDE),
    track(PAIR - SLIDE),
    cylinderX(PIN.inside - 1, -PAIR - SLIDE, PAIR, { sides: 28 }),
    drum,
  ).subtract(cylinderX(BORE, -40, 40, { sides: 24 }));
}
const DRUM = { radius: 19.4, end: 6.7 };

/** Where the five bearings of a camshaft stand, from the middle of its bank, and half their width. */
export const CAM_BEARINGS = [
  { x: -184, half: 8 },
  { x: -SPACING, half: 9 },
  { x: 0, half: 9 },
  { x: SPACING, half: 9 },
  { x: 200, half: 8 },
] as const;
export const CAM_JOURNAL = 14;
/** The wheel that tells the computer where the camshaft is: in front on the exhaust one, at the rear on the other. */
const SENDER = { exhaust: -196.5, inlet: 184.5 };
const CAMSHAFT_ENDS = { front: -200.5, rear: 219 };

/** Tongues around a ring, that pass in front of a sensor. */
function senderWheel(x: number): Solid {
  const [from, to] = [x - 1.5, x + 1.5];
  const gaps = [20, 110, 200].map((degrees) => (
    boxBetween([from - 1, 16, -9], [to + 1, 30, 9]).rotate([degrees, 0, 0])));
  return finish('steel', cylinderX(22, from, to).subtract(union(...gaps)));
}

function pumpCam(): Solid {
  return plateX(pumpCamOutline(48), PUMP_CAM.x - PUMP_CAM.half, PUMP_CAM.x + PUMP_CAM.half);
}

function shaft(kind: 'inlet' | 'exhaust'): Solid {
  const journals = CAM_BEARINGS.map(
    ({ x, half }) => cylinderX(CAM_JOURNAL, x - half + 0.4, x + half - 0.4, { sides: 28 }),
  );
  const { front, rear } = CAMSHAFT_ENDS;
  return union(
    turnedX([[0, front], [SHAFT - 1, front], [SHAFT, front + 1], [SHAFT, rear], [0, rear]], 24),
    ...journals,
    senderWheel(SENDER[kind]),
    ...kind === 'exhaust' ? [pumpCam()] : [],
  );
}

export function inletCamshaft(): Solid {
  return shaft('inlet');
}

export function exhaustCamshaft(): Solid {
  return shaft('exhaust');
}

/** An electric coil for each pin, under a ribbed lid. Drawn upright above the axis of its camshaft. */
export function camActuator(): Solid {
  const { foot, seat } = ACTUATOR;
  const body = hull(
    boxBetween([-15, seat, -13], [15, seat + 1, 13]),
    boxBetween([-13, seat + 30, -11], [13, seat + 31, 11]),
  );
  const ears = [-ACTUATOR.ears, ACTUATOR.ears].map(
    (x) => hull(
      cylinderY(4.6, seat, seat + 7, { x, sides: 12 }),
      cylinderY(4.6, seat, seat + 7, { x: x * 0.5, sides: 12 }),
    ),
  );
  const ribs = [-10, -5, 0, 5, 10].map((x) => boxBetween([x - 1.2, seat + 9, -14.2], [x + 1.2, seat + 28, 14.2]));
  const plug = hull(
    cylinderY(6, seat + 30, seat + 42, { x: -4, sides: 12 }),
    cylinderY(6, seat + 30, seat + 42, { x: 4, sides: 12 }),
  );
  const guide = cylinderY(9.5, foot, seat + 5, { sides: 20 }).subtract(union(...[-1, 1].map((side) => (
    cylinderY(PIN.radius + 0.3, foot - 1, PIN.outside + PIN.length + 0.5, { x: (side * SLIDE) / 2, sides: 10 })))));
  return union(body, ...ears, ...ribs, plug).subtract(cylinderY(9.3, foot, seat + 4.9, { sides: 20 }))
    .add(finish('machined-aluminium', guide));
}
/** From the axis of the camshaft up to the foot of the guide of the pins, then to the cover it is screwed on. */
export const ACTUATOR = { foot: 23.5, seat: 40, ears: 18.5 };

export function actuatorPin(): Solid {
  const tip: Point = [0, 0, 0];
  return cylinderY(PIN.radius, 0, PIN.length, { sides: 8 }).translate([...tip]);
}
