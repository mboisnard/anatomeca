import { socketScrew } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import {
  boxBetween,
  cylinderX,
  cylinderY,
  hull,
  pressed,
  union,
  type Point,
  type Solid,
} from '../../../modelling/solid.ts';
import { chainPlanes } from '../chain-drive.ts';
import { facts } from '../facts.ts';
import { PUMP_CAM } from '../fuel.ts';
import { bankMiddle, camshaftAxis, camshaftHeight, VALVE_KINDS, type Bank, type ValveKind } from '../layout.ts';
import { bankOf, cylinderPosition, deckHeight, valveLean } from '../layout.ts';
import { ACTUATOR_LEAN, SLIDING } from '../valve-gear.ts';
import { alongWell, INJECTOR, PLUG, PUMP_SEAT, RAIL_BED } from '../wells.ts';
import { CASE, CASE_WALL, upperRoom } from './chain-case.ts';
import { HEAD } from './head.ts';
import { onBank } from './on-bank.ts';
import { ACTUATOR, CAM_BEARINGS, CAM_JOURNAL } from './valvetrain.ts';

/**
 * The camshaft housing of p. 22 of the course, upright. It is the cover of the head, and the five bearings of each
 * camshaft are bolted under it.
 */
const SEAT = camshaftHeight + 0.05;
const WALL = 5;
const ROUND = 8;
/** Its top, above the axes of the camshafts. */
export const COVER_TOP = camshaftHeight + ACTUATOR.seat;
const SPACING = facts.cylinderSpacing.value;
const CYLINDERS = [-1.5, -0.5, 0.5, 1.5].map((step) => step * SPACING);
/** Around a cam at its highest. */
const CAM_ROOM = 25.5;

/** Around its foot, wide enough for the screws. */
const RIM = 14;
function rim(): Solid {
  const { front, wall, inner, outer } = HEAD;
  return hull(...[front + 9, wall].flatMap((x) => [inner + 9, outer - 9].map((z) => (
    cylinderY(8, SEAT, SEAT + 7, { x, z })))));
}

function shell(inset: number): Solid {
  const { front, wall, inner, outer } = HEAD;
  const corners = [front + 1 + ROUND, wall + 8 - ROUND].flatMap((x) => [
    [x, SEAT - ROUND, inner + RIM + ROUND],
    [x, SEAT - ROUND, outer - RIM - ROUND],
    [x, SEAT + 18, inner + RIM + ROUND],
    [x, SEAT + 18, outer - RIM - ROUND],
    [x, COVER_TOP - ROUND, inner + RIM + 6 + ROUND],
    [x, COVER_TOP - ROUND, outer - RIM - 6 - ROUND],
  ] satisfies Point[]);
  return pressed(corners, ROUND - inset);
}

/** Half a bearing in the cover, and the cap that is screwed under it. */
function bearings(kind: ValveKind): { saddles: Solid[]; caps: Solid[] } {
  const [y, z] = camshaftAxis(kind);
  const saddles = CAM_BEARINGS.map(({ x, half }) => (
    boxBetween([x - half, y + 0.05, z - 27], [x + half, COVER_TOP - 2, z + 27])));
  const caps = CAM_BEARINGS.map(({ x, half }) => hull(
    cylinderX(20, x - half, x + half, { y, z, sides: 24 }),
    boxBetween([x - half, y - 9, z - 25], [x + half, y, z + 25]),
  ).intersect(boxBetween([x - half, y - 40, z - 40], [x + half, y - 0.05, z + 40]))
    .add(
      finish(
        'steel',
        union(...[-19.5, 19.5].map((side) => cylinderY(4.4, y - 13, y - 8, { x, z: z + side, sides: 6 }))),
      ),
    ));
  return { saddles, caps };
}

/** The seats of the actuators of a bank, square to the pins. */
function actuatorSeats(bank: Bank): { pads: Solid[]; holes: Solid[] } {
  const seats = SLIDING.filter(({ cylinder }) => bankOf(cylinder) === bank).map(({ kind, cylinder }) => {
    const [y, z] = camshaftAxis(kind);
    const lean = valveLean(kind) - Math.sign(valveLean(kind)) * ACTUATOR_LEAN;
    const x = cylinderPosition(cylinder) - bankMiddle(bank);
    function placed(solid: Solid): Solid {
      return solid.rotate([(lean * 180) / Math.PI, 0, 0]).translate([x, y, z]);
    }
    const pad = hull(
      ...[-ACTUATOR.ears, ACTUATOR.ears].map(
        (along) => cylinderY(6, ACTUATOR.seat - 7, ACTUATOR.seat - 0.05, { x: along, sides: 12 }),
      ),
      cylinderY(14, ACTUATOR.seat - 7, ACTUATOR.seat - 0.05),
    );
    return { pad: placed(pad), hole: placed(union(
      cylinderY(9.8, 0, 60),
      boxBetween([-23.2, ACTUATOR.seat - 0.05, -14.5], [23.2, ACTUATOR.seat + 20, 14.5]),
    )) };
  });
  return { pads: seats.map(({ pad }) => pad), holes: seats.map(({ hole }) => hole) };
}

function pumpTower(radius: number, from: number): Solid {
  const [, z] = camshaftAxis('exhaust');
  return cylinderY(radius, from, PUMP_SEAT, { x: PUMP_CAM.x, z });
}

function camshaftHousing(bank: Bank): Solid {
  const rear = CASE.rear - bankMiddle(bank);
  const chainRoom: readonly [number, number] = [HEAD.wall + 6, rear + 1];
  const below = boxBetween([-400, 0, -300], [400, SEAT, 300]);
  const supports = VALVE_KINDS.map(bearings);
  const { pads, holes } = actuatorSeats(bank);
  const wells = CYLINDERS.flatMap((x) => [PLUG, INJECTOR].map((from) => ({ x, from })));
  function wellsOf(margin: number, top: number): Solid[] {
    return wells.map(({ x, from }) => hull(...[SEAT - 14, top].map((y) => {
      const [, up, out] = alongWell(from, x, (y - from.up) / Math.cos((from.lean * Math.PI) / 180));
      return cylinderY(from.radius + margin, up - 0.5, up + 0.5, { x, z: out, sides: 20 });
    })));
  }
  const inside = union(
    shell(WALL),
    ...VALVE_KINDS.map((kind) => {
      const [y, z] = camshaftAxis(kind);
      return cylinderX(CAM_ROOM, HEAD.front + 6, HEAD.wall - 0.7, { y, z });
    }),
  ).subtract(union(...wellsOf(3, COVER_TOP + 2), ...supports.flatMap(({ saddles }) => saddles), bed(3.4)));
  function bed(margin: number): Solid {
    const { from, to, floor } = RAIL_BED;
    return boxBetween(
      [-178 - margin, floor - margin, from - margin],
      [178 + margin, COVER_TOP + 20, to + margin],
    );
  }
  const screws = [-180, -93, 0, 93].flatMap((x) => [HEAD.inner + 7, HEAD.outer - 7].map((z) => (
    socketScrew(5).translate([x, SEAT + 7, z]))));
  return onBank(bank, union(
    shell(0),
    rim(),
    upperRoom([HEAD.wall, rear], camshaftHeight, CASE_WALL),
    ...pads,
    pumpTower(18.9, SEAT + 5),
    ...wellsOf(3, COVER_TOP + 2),
  )
    .subtract(union(inside, upperRoom(chainRoom, camshaftHeight - 2), pumpTower(13.6, SEAT)))
    .subtract(union(below, ...wellsOf(0.4, COVER_TOP + 6), ...holes, bed(0)))
    .add(union(...supports.flatMap(({ caps }) => caps)))
    .subtract(union(...VALVE_KINDS.map((kind) => {
      const [y, z] = camshaftAxis(kind);
      return cylinderX(CAM_JOURNAL + 0.2, HEAD.front + 6, rear + 1, { y, z, sides: 28 });
    })))
    .add(union(...screws)));
}

export function rightCamshaftHousing(): Solid {
  return camshaftHousing('right');
}

export function leftCamshaftHousing(): Solid {
  return camshaftHousing('left');
}

/** Closes the chains of a head. The adjusters go on behind it, in two round covers with the magnets that work them. */
function chainCover(bank: Bank): Solid {
  const start = CASE.rear - bankMiddle(bank) + 0.05;
  const wheel = chainPlanes[bank] - bankMiddle(bank) + 29;
  const dome = Math.max(wheel, start + 6);
  const axes = VALVE_KINDS.map(camshaftAxis);
  const plate = upperRoom([start, start + 6], deckHeight + 0.05, CASE_WALL);
  const caps = axes.map(([y, z]) => hull(
    cylinderX(48, start, start + 5, { y, z }),
    cylinderX(42, start, dome + 5, { y, z }),
  ));
  const rooms = axes.map(([y, z]) => cylinderX(41.2, start - 1, dome, { y, z }));
  const magnets = axes.map(([y, z]) => union(
    cylinderX(19, dome + 5, dome + 15, { y, z }),
    boxBetween([dome + 6, y + 14, z - 5], [dome + 14, y + 34, z + 5]),
  ));
  const magnetSeats = axes.map(([y, z]) => cylinderX(23, dome, dome + 5.2, { y, z }));
  return onBank(bank, union(plate, ...caps, ...magnetSeats)
    .subtract(union(...rooms))
    .add(finish('black-plastic', union(...magnets))));
}

export function rightChainCover(): Solid {
  return chainCover('right');
}

export function leftChainCover(): Solid {
  return chainCover('left');
}
