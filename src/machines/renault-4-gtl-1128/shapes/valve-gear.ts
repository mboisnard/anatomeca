import { camLobe } from '../../../modelling/cam-lobe.ts';
import { hexNut } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import { gear } from '../../../modelling/gear.ts';
import { poppetValve } from '../../../modelling/poppet-valve.ts';
import { flatTappet, pushrod as rodWith, rocker } from '../../../modelling/pushrod-gear.ts';
import {
  boxBetween,
  cylinderX,
  cylinderY,
  hull,
  turnedY,
  union,
  type Solid,
} from '../../../modelling/solid.ts';
import { coilY } from '../../../modelling/tube.ts';
import { facts } from '../facts.ts';
import {
  distributorDrive,
  HEAD_FACE,
  linkageOf,
  ROCKER_SHAFT,
  tappetPosition,
  VALVES,
} from '../layout.ts';
import { lobeAngle, LOBES } from '../motion.ts';
import {
  BELT_PLANE,
  CAM_JOURNAL_HALF,
  CAM_JOURNALS,
  CHAIN_END,
  CHAIN_PLANE,
  ROCKER_SHAFT_END,
  ROCKER_STANDS,
  SPRING,
  STAND_FOOT,
} from '../stations.ts';

const BASE_RADIUS = facts.camWidth.value / 2;
const LOBE_HALF = 6;
/** Of the shaft between its lobes, then of its end that carries the pulley. */
export const CAM_CORE = 11;
export const CAM_SNOUT = 10;
/** The camshaft also works the fuel pump, with a round lobe that turns off its centre. */
export const FUEL_LOBE = { x: 125, radius: 15.5, offset: 2.5 };
const BALL = 4;

/** Around its own axis. The lobes follow the lift table of the FIA form, at the angles of the declared timing. */
export function camshaft(): Solid {
  const lobes = VALVES.map(({ kind, cylinder }) => {
    const x = tappetPosition(kind, cylinder);
    const shape = { lift: LOBES[kind].lift, baseRadius: BASE_RADIUS, angle: lobeAngle(kind, cylinder) };
    return camLobe(shape, x - LOBE_HALF, x + LOBE_HALF);
  });
  const journals = CAM_JOURNALS.map(({ x, radius }) => cylinderX(radius, x - CAM_JOURNAL_HALF, x + CAM_JOURNAL_HALF));
  const { x, radius, offset } = FUEL_LOBE;
  return union(
    cylinderX(CAM_CORE, CHAIN_END + 3, 180),
    // Its sprocket is centred on this end, and the plate that keeps it in place lies around it
    cylinderX(CAM_CORE, CHAIN_PLANE - 2, CHAIN_END + 4),
    cylinderX(CAM_SNOUT, 179, BELT_PLANE + 6),
    gear(distributorDrive.camshaft, -8, 8),
    cylinderX(radius, x - 6, x + 6, { y: offset }),
    ...journals,
    ...lobes,
  );
}

/** Upright, with its face at y = 0. */
export function tappet(): Solid {
  const radius = facts.tappetDiameter.value / 2;
  return flatTappet({
    foot: { radius, height: 3 },
    radius,
    height: 27,
    seat: facts.tappetSeat.value - BASE_RADIUS,
    ballRadius: BALL,
    bore: 8.2,
  });
}

const LINKAGE = linkageOf(facts.inletClearance.value);

/** Upright, from the centre of its lower ball. */
export function pushrod(): Solid {
  const { foot, head } = LINKAGE;
  const length = Math.hypot(head[0] - foot[0], head[1] - foot[1]);
  return rodWith({ length, radius: 3, ballRadius: BALL, cup: { ballRadius: BALL } });
}

const SHAFT_RADIUS = 6;

function rockerWithValve(aside: number): Solid {
  return rocker(LINKAGE, {
    aside,
    shaftRadius: SHAFT_RADIUS,
    hub: { radius: 8.8, width: 17 },
    rodBallRadius: BALL,
    pad: { radius: facts.rockerTipRadius.value, width: 7 },
  });
}

/** The tappets stand further from the axis of the cylinder than the valves do. */
const ASIDE = facts.tappetSpread.value - (facts.inletValveOffset.value + facts.exhaustValveOffset.value) / 2;
/** Around the shaft. On the side of the flywheel its rod is ahead of its valve, on the side of the chain behind it. */
export function frontRocker(): Solid {
  return rockerWithValve(-ASIDE);
}

export function rearRocker(): Solid {
  return rockerWithValve(ASIDE);
}

/** From the origin of the machine: the shaft, its four stands, and the springs that hold the rockers against them. */
export function rockerShaft(): Solid {
  const [z, y] = ROCKER_SHAFT;
  const foot = HEAD_FACE + STAND_FOOT;
  const shaft = cylinderX(SHAFT_RADIUS, -ROCKER_SHAFT_END, ROCKER_SHAFT_END, { y, z })
    .subtract(cylinderX(3.5, -ROCKER_SHAFT_END + 4, ROCKER_SHAFT_END - 4, { y, z }));
  const stands = ROCKER_STANDS.map((x) => union(
    hull(cylinderX(9.5, x - 12, x + 12, { y, z }), cylinderY(11, foot + 4, y + 9, { x, z: STAND_BOLT })),
    boxBetween([x - 12, foot, -1], [x + 12, foot + 5, STAND_BOLT + 12]),
  ).subtract(cylinderY(4.5, foot - 1, y + 20, { x, z: STAND_BOLT })));
  const bolts = ROCKER_STANDS.map((x) => union(
    hexNut(8).translate([x, y + 9, STAND_BOLT]),
    cylinderY(4.2, foot - 14, y + 10, { x, z: STAND_BOLT }),
  ));
  const gap = { from: 30, height: 85 - 2 * 30 };
  const springs = [-85, 0, 85].map((middle) => coilY({
    radius: 9.4,
    wire: 1.6,
    height: gap.height,
    turns: 7,
    facets: [14, 6],
  }).rotate([0, 0, -90]).translate([middle - gap.height / 2, y, z]));
  const ends = [-1, 1].map((side) => coilY({ radius: 9.4, wire: 1.6, height: 11, turns: 3, facets: [14, 6] })
    .rotate([0, 0, -90]).translate([side > 0 ? 158 : -169, y, z]));
  const clips = [-1, 1].map((side) => cylinderY(1.3, y - 12, y + 12, { x: side * (ROCKER_SHAFT_END - 4), z }));
  return union(
    shaft,
    finish('cast-iron', union(...stands)),
    finish('steel', union(...springs, ...ends, ...clips, ...bolts)),
  );
}

/** From the axis of the shaft towards the spark plugs. */
export const STAND_BOLT = 14;

export function inletValve(): Solid {
  return poppetValve({
    headDiameter: facts.inletDiameter.value,
    stemDiameter: facts.stemDiameter.value,
    length: facts.inletLength.value,
  });
}

export function exhaustValve(): Solid {
  return poppetValve({
    headDiameter: facts.exhaustDiameter.value,
    stemDiameter: facts.stemDiameter.value,
    length: facts.exhaustLength.value,
  });
}

/** Upright on y = 0. Its close coils are at the bottom, against the head. */
export function valveSpring(): Solid {
  return coilY({
    radius: facts.springDiameter.value / 2,
    wire: facts.springWire.value,
    height: SPRING.length,
    turns: 4.55,
    facets: [16, 7],
  });
}

/** The cup and the two half cones that hold the spring on the stem. The end of the stem is at the origin. */
export function springRetainer(): Solid {
  const stem = facts.stemDiameter.value / 2;
  const radius = facts.springDiameter.value / 2;
  return turnedY([
    [stem, -SPRING.retainer - 4],
    [8.6, -SPRING.retainer - 4],
    [9.4, -SPRING.retainer],
    [radius, -SPRING.retainer],
    [radius, -SPRING.retainer + 2],
    [8, -SPRING.retainer + 3.5],
    [stem, -SPRING.retainer + 3.5],
  ]);
}
