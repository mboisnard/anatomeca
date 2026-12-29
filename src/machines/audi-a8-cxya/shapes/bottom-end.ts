import { toRadians } from '../../../core/angle.ts';
import { chainSprocket } from '../../../modelling/chain.ts';
import { rod } from '../../../modelling/connecting-rod.ts';
import { crankWeb } from '../../../modelling/crankshaft.ts';
import { finish } from '../../../modelling/finish.ts';
import { gear as toothed } from '../../../modelling/gear.ts';
import { hollowPin, ringedPiston, ringSet } from '../../../modelling/piston.ts';
import {
  boxBetween,
  coneX,
  cylinderX,
  cylinderY,
  cylinderZ,
  hull,
  turnedX,
  turnedY,
  union,
  type Solid,
} from '../../../modelling/solid.ts';
import { gearPlane, oilPumpChain, oilPumpPlane, sprocketRadius, timingGears } from '../chain-drive.ts';
import { facts, sharedJournals } from '../facts.ts';
import { journalPositions, valveLean, VALVE_KINDS } from '../layout.ts';
import { connectingRod as rodPlacement } from '../motion.ts';
import { fromTip } from '../valve-gear.ts';

/**
 * Outlines are measured on the figures of the course: p. 10 for the bearing caps, p. 12 for the crankshaft, p. 15 and
 * 16 for the pistons and the rods.
 */
const SPACING = facts.cylinderSpacing.value;
const CRANK_RADIUS = facts.stroke.value / 2;
export const MAIN_RADIUS = facts.mainJournalDiameter.value / 2;
const ROD_JOURNAL_RADIUS = facts.rodJournalDiameter.value / 2;
const ROD_WIDTH = facts.rodBearingWidth.value;
const CROWN = facts.compressionHeight.value;

/** The middle of the five bearings, and half their width. */
export const BEARINGS = [-2, -1, 0, 1, 2].map((bay) => bay * SPACING);
export const BEARING_HALF = 11;
/** How far the counterweights reach: they stop short of the skirts of the pistons. */
export const COUNTERWEIGHT = 82;
const CHEEK = {
  throwRadius: CRANK_RADIUS,
  nose: 34,
  hub: 38,
  counterweight: { radius: COUNTERWEIGHT, halfWidth: 58 },
};
/** The end on the side of the gearbox, inside the oil seal, then the one that holds the damper. */
export const FLANGE = { radius: 44, end: 256 };
export const NOSE = { radius: 26, end: -234 };
export const GEAR_WIDTH = 13;

/** Each journal carries the rods of two cylinders, and points where the motion puts them when cylinder 1 fires. */
function throwOf(x: number, cylinder: number): Solid {
  const [half, far] = [ROD_WIDTH + 0.4, SPACING / 2 - BEARING_HALF];
  const { position: [, y, z] = [0, 1, 0] } = rodPlacement(cylinder, 0);
  const webs = [[-far, -half], [half, far]] as const;
  return union(
    cylinderX(ROD_JOURNAL_RADIUS, x - half - 1, x + half + 1, { y: CRANK_RADIUS }),
    ...webs.map(([from, to]) => crankWeb(CHEEK, [x + from, x + to], 1)),
  ).rotate([(Math.atan2(z, y) * 180) / Math.PI, 0, 0]);
}

/** As it stands when cylinder 1 fires, with a tooth of its gear at the top. */
export function crankshaft(): Solid {
  const journals = BEARINGS.map((x) => cylinderX(MAIN_RADIUS, x - BEARING_HALF - 1, x + BEARING_HALF + 1));
  const throws = sharedJournals.points.map(([right], i) => throwOf(journalPositions[i] ?? NaN, right));
  const [front = 0, , , , rear = 0] = BEARINGS;
  const [from, to] = [gearPlane - GEAR_WIDTH / 2, gearPlane + GEAR_WIDTH / 2];
  const gear = toothed(timingGears.crankshaft, from, to);
  const sprocket = chainSprocket({
    teeth: facts.crankshaftOilPumpSprocketTeeth.value,
    radius: sprocketRadius.crankshaft,
    roller: 2.4,
    gapAt: oilPumpChain.pins[0] ?? 0,
  }, oilPumpPlane - 1.9, oilPumpPlane + 1.9);
  return union(
    ...journals,
    ...throws,
    finish('steel', union(gear, sprocket)),
    cylinderX(38, rear + BEARING_HALF, to + 1),
    cylinderX(FLANGE.radius, to, FLANGE.end),
    cylinderX(NOSE.radius, NOSE.end + 2, front - BEARING_HALF),
    coneX([NOSE.radius - 2, NOSE.radius], NOSE.end, NOSE.end + 2.1),
  ).subtract(union(
    cylinderX(17, FLANGE.end - 30, FLANGE.end + 1),
    cylinderX(9, NOSE.end - 1, NOSE.end + 30),
  ));
}

export function connectingRod(): Solid {
  return rod({
    length: facts.rodLength.value,
    width: ROD_WIDTH - 0.5,
    bigEndDiameter: facts.rodJournalDiameter.value + 3,
    journalDiameter: facts.rodJournalDiameter.value + 0.7,
    pinDiameter: facts.pistonPinDiameter.value,
  });
}

/** Around a piston, that is there eight times: it still looks round. */
const SIDES = 28;
const RINGS = [
  { top: CROWN - 5, height: 1.3 },
  { top: CROWN - 11, height: 1.4 },
  { top: CROWN - 16, height: 2.2 },
] as const;

/** Room for the heads of the valves, in line with their stems. */
function valvePockets(): Solid[] {
  return VALVE_KINDS.flatMap((kind) => {
    const radius = (kind === 'inlet' ? facts.inletValveDiameter : facts.exhaustValveDiameter).value / 2 + 1.5;
    const [up] = fromTip(kind, 0);
    const turn = (valveLean(kind) * 180) / Math.PI;
    // Where the axis of the valve meets the top of the piston
    const [, middle] = fromTip(kind, -(up - facts.deckHeight.value) / Math.cos(valveLean(kind)));
    return [-1, 1].map((end) => cylinderY(radius, 0, 20, { sides: 14 })
      .rotate([turn, 0, 0])
      .translate([(end * facts.valvePairSpacing.value) / 2, CROWN - 0.8, middle]));
  });
}

/** The skirt is only there on the two sides that push on the cylinder. */
export function piston(): Solid {
  const sides = [-1, 1].map((side) => boxBetween([side * 38 - 9.5, -30, -34], [side * 38 + 9.5, 4, 34]));
  const dish = turnedY([[0, CROWN - 2], [22, CROWN - 2], [30, CROWN + 0.1], [30, CROWN + 1], [0, CROWN + 1]], 14);
  return ringedPiston({
    diameter: facts.bore.value - 0.6,
    crown: CROWN,
    skirt: 22,
    pinDiameter: facts.pistonPinDiameter.value,
    rings: RINGS,
    hollow: union(dish, ...sides, ...valvePockets()),
    sides: SIDES,
  });
}

export function pistonRings(): Solid {
  return ringSet(facts.bore.value, RINGS, SIDES);
}

export function pistonPin(): Solid {
  return hollowPin(facts.pistonPinDiameter.value, 56);
}

/** Half a ring above each journal and half a ring below. */
export const SHELL = { thickness: 2.4, half: 9 };
export function mainBearingShells(): Solid {
  const outer = MAIN_RADIUS + SHELL.thickness;
  const halves = boxBetween([-300, -0.15, -60], [300, 0.15, 60]);
  return union(...BEARINGS.map((x) => (
    cylinderX(outer, x - SHELL.half, x + SHELL.half, { sides: 40 }).subtract(
      cylinderX(MAIN_RADIUS + 0.15, x - 20, x + 20, { sides: 40 }),
    ))))
    .subtract(halves);
}

/** Across the engine, a cap is as wide as the crankcase. Its lowest point, and its bolts: four up, one on each side. */
export const CAP = { half: 90.5, bottom: -66, bolts: [-74, -51, 51, 74] };
export function mainBearingCaps(): Solid {
  return union(...BEARINGS.map((x) => {
    const [from, to] = [x - BEARING_HALF + 0.6, x + BEARING_HALF - 0.6];
    const cap = hull(
      boxBetween([from, -34, -CAP.half], [to, -0.2, CAP.half]),
      boxBetween([from, CAP.bottom, -58], [to, CAP.bottom + 1, 58]),
    );
    const seats = CAP.bolts.map((z) => cylinderY(8.6, CAP.bottom - 1, -38, { x, z, sides: 12 }));
    const heads = CAP.bolts.flatMap((z) => [
      cylinderY(8.2, -40.5, -37.9, { x, z, sides: 12 }),
      cylinderY(5.8, -49, -40, { x, z, sides: 6 }),
    ]);
    return cap
      .subtract(union(cylinderX(MAIN_RADIUS + SHELL.thickness + 0.1, x - 20, x + 20, { sides: 40 }), ...seats))
      .add(finish('steel', union(...heads)));
  }));
}

/** Its rim holds a ring that slips in thick oil, and carries both belts of the accessories, which are not drawn. */
const ROUND = 48;
export function vibrationDamper(): Solid {
  const [front, back] = [-264, -226];
  const grooves = [-260, -254, -248, -240, -234].map((x) => (
    turnedX([[76.5, x - 1.6], [82, x - 2.8], [82, x + 2.8], [76.5, x + 1.6]], ROUND)));
  const wheel = turnedX([
    [9, NOSE.end - 0.1],
    [30, NOSE.end - 0.1],
    [30, back - 14],
    [58, back - 10],
    [58, back],
    [80, back],
    [80, front],
    [62, front],
    [58, front + 14],
    [30, front + 18],
    [9, front + 18],
  ], ROUND);
  const head = union(cylinderX(19, front + 14, front + 18.1), cylinderX(13, front + 4, front + 15));
  const spokes = [30, 90, 150, 210, 270, 330].map((degrees) => cylinderX(8, -300, -200, {
    y: 44 * Math.cos(toRadians(degrees)),
    z: 44 * Math.sin(toRadians(degrees)),
  }));
  return wheel.subtract(union(...grooves, ...spokes)).add(finish('steel', head));
}

/** What the transverse bolts hold the caps with, from the outside of the block. */
export function crossBolts(wallAt: (x: number, side: number) => number): Solid[] {
  return BEARINGS.flatMap((x) => [-1, 1].map((side) => {
    const wall = wallAt(x, side);
    return cylinderZ(7.5, side > 0 ? wall - 1 : -wall - 4, side > 0 ? wall + 4 : 1 - wall, { x, y: -21, sides: 10 });
  }));
}
