import { gear } from '../../../modelling/gear.ts';
import {
  boxBetween,
  cylinderX,
  hull,
  turnedX,
  union,
  type Solid,
} from '../../../modelling/solid.ts';
import { standardBelt, toothedLink, toothedWheel } from '../../../modelling/toothed-belt.ts';
import { facts } from '../facts.ts';
import { BANKS, camshaft, VALVE_KINDS, type Bank } from '../layout.ts';
import { beltPlane, drives, gearPlane, pulleyRadius, timingGears, timingShaft } from '../timing-drive.ts';
import { BEARING_END, NOSE_RADIUS } from './bottom-end.ts';
import { HEAD_END } from './head.ts';
import { NOSE } from './valvetrain.ts';

/**
 * What turns the camshafts. Outlines are measured on the longitudinal section of the workshop manual, p. B2, on its
 * drawing of a timing shaft, p. B37, and on the layout of the American manual, p. 65.
 */
const BELT = standardBelt({
  pitch: facts.beltPitch.value,
  width: facts.beltWidth.value,
  toothHeight: facts.beltToothHeight.value,
  toothWidth: facts.beltToothWidth.value,
});
/** Half a pulley along the engine: `toothedWheel` leaves 2 mm on each side of the belt. */
const HALF_PULLEY = BELT.width / 2 + 2;
const HALF_GEAR = 6.5;
/** What closes the two gears and the front of the block, open towards the block. */
const CASE = { front: -260, wall: 6, back: -BEARING_END - 1.1 };

export function beltLink(): Solid {
  // The tensioner bends the belt backwards: full pieces would run into each other there
  return toothedLink({ ...BELT, pitch: BELT.pitch - 0.1 });
}

/** It drives the gears of both shafts. A tooth points up. */
export function crankshaftGear(): Solid {
  const wheel = gear(timingGears.crankshaft, gearPlane - HALF_GEAR, gearPlane + HALF_GEAR);
  return union(wheel, cylinderX(24.5, gearPlane, -BEARING_END - 0.2))
    .subtract(cylinderX(NOSE_RADIUS + 0.3, -300, -200));
}

/** Its gear, its pulley and the shaft between them, around the origin. A tooth of each points up. */
export function timingShaftWithPulley(): Solid {
  const wheel = gear(timingGears.shaft, gearPlane - HALF_GEAR, gearPlane + HALF_GEAR);
  const recesses = [-1, 1].map((side) => {
    const face = gearPlane + side * HALF_GEAR;
    return cylinderX(33, Math.min(face, face - side * 4), Math.max(face, face - side * 4))
      .subtract(cylinderX(16, -300, -200));
  });
  const rim = turnedX([
    [pulleyRadius.drive - 4, -HALF_PULLEY - 1.5],
    [pulleyRadius.drive + 4, -HALF_PULLEY - 1.5],
    [pulleyRadius.drive + 3, -HALF_PULLEY + 0.1],
    [pulleyRadius.drive - 4, -HALF_PULLEY + 0.1],
  ]);
  const hollow = cylinderX(22, -HALF_PULLEY - 2, -4).subtract(cylinderX(14, -HALF_PULLEY - 2, -3));
  const pulley = union(toothedWheel(BELT, facts.drivePulleyTeeth.value, 9), rim)
    .subtract(hollow)
    .translate([beltPlane, 0, 0]);
  const shaft = union(
    cylinderX(9.5, beltPlane - HALF_PULLEY - 4, beltPlane + 10),
    cylinderX(13, beltPlane - HALF_PULLEY - 1, beltPlane - HALF_PULLEY + 5),
    cylinderX(12, beltPlane + 9, gearPlane + HALF_GEAR + 2),
    cylinderX(9, gearPlane, TIMING_SHAFT_END),
  );
  return union(wheel.subtract(union(...recesses)), pulley, shaft);
}
/** It turns in a bearing of the block. */
const TIMING_SHAFT_END = -205;

/** A hollow wheel, held on the end of its camshaft by a bolt and a dowel. */
export function camshaftPulley(): Solid {
  const inside = pulleyRadius.camshaft - 9;
  const hollow = cylinderX(inside, -HALF_PULLEY - 1, -2).subtract(cylinderX(18, -HALF_PULLEY - 1, -1));
  const back = cylinderX(inside, 3, HALF_PULLEY + 1).subtract(cylinderX(NOSE.radius + 6, 2, HALF_PULLEY + 2));
  // Five holes, 25 degrees apart: the dowel goes through the one that sets the timing best
  const holes = [-2, -1, 0, 1, 2].map((step) => cylinderX(2.6, -20, 20, { y: 25 }).rotate([step * 25, 0, 0]));
  const hub = cylinderX(NOSE.radius + 5, -HALF_PULLEY + 1, HALF_PULLEY - 2);
  const bolt = union(cylinderX(12, -HALF_PULLEY - 2, -HALF_PULLEY + 2), hexagon(9.5, -HALF_PULLEY - 8, -HALF_PULLEY));
  return union(toothedWheel(BELT, facts.camshaftPulleyTeeth.value, 14).subtract(union(hollow, back, ...holes)), hub)
    .subtract(cylinderX(NOSE.radius + 0.3, -HALF_PULLEY + 1.5, 30))
    .add(bolt);
}

/** The head of a bolt, across its corners. */
function hexagon(radius: number, from: number, to: number): Solid {
  return hull(...Array.from({ length: 6 }, (_, i) => {
    const angle = (i / 6) * 2 * Math.PI;
    return cylinderX(0.3, from, to, { y: radius * Math.cos(angle), z: radius * Math.sin(angle) });
  }));
}

/** From the line where the belt runs to its back. */
const BELT_BACK = BELT.height - BELT.toothHeight - BELT.pitchLine;

/** A smooth roller, with an edge on each side, and the bolt that holds it. */
export function beltTensioner(): Solid {
  const radius = facts.tensionerRadius.value - BELT_BACK - 0.05;
  const roller = turnedX([
    [15, -HALF_PULLEY],
    [radius - 5, -HALF_PULLEY],
    [radius - 5, -HALF_PULLEY + 4],
    [radius, -HALF_PULLEY + 4],
    [radius, HALF_PULLEY - 2],
    [15, HALF_PULLEY - 2],
  ]);
  return union(roller, cylinderX(15.1, -HALF_PULLEY + 2, HALF_PULLEY - 3), hexagon(12, -HALF_PULLEY - 7, 0));
}

/** The outline of the timing case, seen from the belts, this much wider. */
function around(margin: number, from: number, to: number): Solid {
  const shafts = BANKS.map((bank) => {
    const [, y, z] = timingShaft(bank);
    return cylinderX(timingGears.shaft.radius + 9 + margin, from, to, { y, z });
  });
  const foot = boxBetween([from, CASE_FOOT, -CASE_HALF - margin], [to, CASE_FOOT + 16, CASE_HALF + margin]);
  return union(hull(...shafts, foot), hull(...[88, 40].map((y) => cylinderX(20 + margin, from, to, { y }))));
}
/** It stands on the housing under the engine, and is open towards it. */
const CASE_FOOT = -86.9;
export const CASE_HALF = 100;

export function timingCase(): Solid {
  const { front, wall, back } = CASE;
  const bearings = BANKS.map((bank) => {
    const [, y, z] = timingShaft(bank);
    return { y, z };
  });
  const bosses = bearings.map((at) => cylinderX(29, front - 3, front + 16, at));
  const ribs = [-1, 1].map((side) => boxBetween([front - 5, -70, side * 34 - 2.5], [front + 2, 10, side * 34 + 2.5]));
  const flange = around(3, back - 7, back);
  return union(around(0, front, back), flange, ...bosses, ...ribs, cylinderX(40, front - 4, front + 8))
    .subtract(around(-wall, front + wall, back + 1)
      .add(boxBetween([front + wall, CASE_FOOT - 1, wall - CASE_HALF], [back + 1, CASE_FOOT + 4, CASE_HALF - wall]))
      .subtract(union(...bearings.map((at) => cylinderX(24, front, front + 16, at)))))
    .subtract(union(
      // The hub of the pulley turns in it
      cylinderX(24.6, front - 10, 0),
      ...bearings.map((at) => cylinderX(12.4, front - 10, 0, at)),
    ));
}

/** Along the engine, and how round their front edge is. */
const COVER = { front: beltPlane - HALF_PULLEY - 13, back: beltPlane + HALF_PULLEY + 0.6, edge: 9 };

/** Around the pulleys of one bank, seen from the belts. */
function coverOutline(bank: Bank, margin: number, [from, to]: readonly [number, number], edge = 0): Solid {
  const { tensioner } = drives[bank];
  const [, shaftY, shaftZ] = timingShaft(bank);
  function post(radius: number, y: number, z: number): Solid {
    const wide = radius + margin;
    return turnedX([
      [0, from],
      [wide - edge, from],
      [wide - edge * 0.3, from + edge * 0.3],
      [wide, from + edge],
      [wide, to],
      [0, to],
    ]).translate([0, y, z]);
  }
  const wheels = VALVE_KINDS.map((kind) => camshaft(kind, bank))
    .map(([, y, z]) => post(pulleyRadius.camshaft, y, z));
  const drive = post(pulleyRadius.drive, shaftY, shaftZ);
  const roller = post(facts.tensionerRadius.value - 6, tensioner[1], tensioner[2]);
  return union(hull(...wheels, drive), hull(...wheels, roller), hull(drive, roller));
}

/** Behind the wheels of a bank: a plate around the timing case, on two sleeves that rest on the end of the head. */
function backing(bank: Bank): Solid {
  const [from, to] = [COVER.back - 0.1, COVER.back + 3.4];
  const { tensioner: [, y, z] } = drives[bank];
  const sleeves = VALVE_KINDS.map((kind) => camshaft(kind, bank)).map(([x, up, across]) => ({
    outside: cylinderX(26, from, x - HEAD_END - 0.2, { y: up, z: across }),
    inside: cylinderX(20, from - 1, x - HEAD_END + 1, { y: up, z: across }),
  }));
  return union(coverOutline(bank, 13, [from, to]), ...sleeves.map(({ outside }) => outside))
    .subtract(union(
      ...sleeves.map(({ inside }) => inside),
      around(4, from - 1, to + 1),
      cylinderX(13, from - 1, to + 1, { y, z }),
    ));
}

/** A cover for each belt, screwed to the plate behind it. */
export function beltCovers(): Solid {
  const { front, back, edge } = COVER;
  return union(...BANKS.map((bank) => {
    const [first, second] = VALVE_KINDS.map((kind) => camshaft(kind, bank));
    const [, y, z] = timingShaft(bank);
    // Two ribs run from the camshafts down to the shaft that drives the belt
    const ribs = [first, second].filter((wheel) => wheel !== undefined).map((wheel) => hull(
      cylinderX(2.5, front - 2, front + 3, { y: wheel[1], z: wheel[2] }),
      cylinderX(2.5, front - 2, front + 3, { y, z }),
    ));
    return union(
      coverOutline(bank, 9, [front, back], edge),
      coverOutline(bank, 13, [back - 5, back]),
      ...ribs,
    ).subtract(coverOutline(bank, 6, [front + 3, back + 1], edge - 3)).add(backing(bank));
  }));
}
