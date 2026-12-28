import { finish } from '../../../modelling/finish.ts';
import { barSkin, blend, boxSkin } from '../../../modelling/skin.ts';
import {
  boxBetween,
  casting,
  cylinderX,
  cylinderY,
  drilled,
  hull,
  lighter,
  roundedBox,
  turnedY,
  union,
  type Skin,
  type Solid,
} from '../../../modelling/solid.ts';
import { INLET_PORT } from '../air.ts';
import { facts } from '../facts.ts';
import {
  bankMiddle,
  camshaftHeight,
  deckHeight,
  headFace,
  VALVE_KINDS,
  type Bank,
  type ValveKind,
} from '../layout.ts';
import { valveLean } from '../layout.ts';
import { aboveValve, inPort, PORTS } from '../ports.ts';
import { EXHAUST_PORT } from '../turbochargers.ts';
import { fromTip, rocker, springSeat } from '../valve-gear.ts';
import { alongWell, INJECTOR, PLUG } from '../wells.ts';
import { CASE, CASE_WALL, SLOT, upperRoom } from './chain-case.ts';
import { onBank } from './on-bank.ts';
import { SUPPORT } from './valvetrain.ts';

/**
 * A head stands upright here, with the outside of the engine at +z. Its section is that of p. 81 of the course, its
 * trough that of p. 20 and 62. The camshafts are not in it: they hang in its cover.
 */
const CELL = 6.5;
const SOFT = 2;
const SPACING = facts.cylinderSpacing.value;
const CYLINDERS = [-1.5, -0.5, 0.5, 1.5].map((step) => step * SPACING);
/** Its front end, then the wall behind the last cylinder, from the middle of the bank. */
export const HEAD = { front: -209, wall: 192, inner: -112, outer: 104 };
const FOOT_HALF = 87;
/** The floor of the trough where the valves are worked, above the face of the head. */
const FLOOR = headFace + 80;
/** The last ones stand a little closer to their cylinder: the chains of the left bank run right behind them. */
export const HEAD_BOLTS = [-2, -1, 0, 1, 1.93].flatMap((bay) => [-47, 47].map((z) => ({ x: bay * SPACING, z })));
const BOLT = { radius: 5.5, seat: FLOOR + 1 };

const SEATS = { inlet: facts.inletValveDiameter.value / 2, exhaust: facts.exhaustValveDiameter.value / 2 };
const LENGTHS = { inlet: facts.inletValveLength.value, exhaust: facts.exhaustValveLength.value };

const VALVES = VALVE_KINDS.flatMap((kind) => CYLINDERS.flatMap((middle) => [-1, 1].map((end) => (
  { kind, middle, end, x: middle + (end * facts.valvePairSpacing.value) / 2 }))));

function well(from: typeof PLUG, solid: Solid, x: number): Solid {
  return solid.rotate([from.lean, 0, 0]).translate([x, from.up, from.out]);
}

/** Leans along a valve what is drawn upright from the tip of its stem. */
function onValve(kind: ValveKind, x: number, solid: Solid): Solid {
  const [up, out] = fromTip(kind, 0);
  return solid.rotate([(valveLean(kind) * 180) / Math.PI, 0, 0]).translate([x, up, out]);
}

function skin(rear: number): Skin {
  const middle = (HEAD.front + HEAD.wall) / 2;
  const half = (HEAD.wall - HEAD.front) / 2 + 5;
  const across = (HEAD.outer + HEAD.inner) / 2;
  const rimHalf = (HEAD.outer - HEAD.inner) / 2;
  return blend(
    9,
    boxSkin([middle, headFace + 32, 0], [half, 40, FOOT_HALF - 7], 6),
    boxSkin([middle, headFace + 108, across], [half, 34, rimHalf], 8),
    // The faces of the ports, with room for the bolts of both manifolds
    boxSkin([0, EXHAUST_PORT.up, EXHAUST_PORT.out + 10], [186, 26, 18], 5),
    boxSkin([0, INLET_PORT.up, INLET_PORT.out - 10], [180, 24, 18], 5),
    ...[-1, 0, 1].map(
      (bay) => barSkin(
        [bay * SPACING, headFace + 10, HEAD.outer - 22],
        [bay * SPACING, headFace + 84, HEAD.outer - 3],
        5,
      ),
    ),
    boxSkin([(HEAD.wall + rear) / 2, headFace + 10, 0], [(rear - HEAD.wall) / 2 + 5, 14, 60], 5),
  );
}

/** The two valves of a kind share one port, that opens on the side of the head. */
function ports(): Solid[] {
  return VALVES.map(({ kind, middle, end, x }) => {
    const { along, radius } = PORTS[kind];
    const inside = middle + end * along;
    return union(
      drilled([[x, ...aboveValve(kind, 20)], [inside, ...inPort(kind, 26)]], SEATS[kind] - 2.5),
      hull(
        drilled([[inside, ...inPort(kind, 26)], [inside, ...inPort(kind, -12)]], radius),
        drilled([[middle, ...inPort(kind, 14)], [middle, ...inPort(kind, -12)]], radius),
      ),
    );
  });
}

/** What the valves, their springs and the supports of the rockers stand in. */
function valveWays(): Solid[] {
  const { value: stem } = facts.valveStemDiameter;
  return VALVES.map(({ kind, x }) => {
    const face = -LENGTHS[kind];
    const [along, across] = rocker.support;
    const outwards = Math.sign(valveLean(kind));
    const reach = [across * outwards - 8, across * outwards + 8, 9, -9];
    return onValve(kind, x, union(
      cylinderY(13.4, -springSeat, 60, { sides: 16 }),
      cylinderY(stem / 2 + 0.4, face, 0, { sides: 8 }),
      cylinderY(SEATS[kind] - 2.5, face, face + 21, { sides: 20 }),
      // The valve closes on a cone
      turnedY([
        [0, face - 30],
        [SEATS[kind] + 1.2, face - 30],
        [SEATS[kind] + 1.2, face + 1.4],
        [SEATS[kind] + 0.1, face + 1.7],
        [SEATS[kind] - 2.9, face + 4.7],
        [0, face + 4.7],
      ], 24),
      cylinderY(
        SUPPORT.radius + 0.3,
        along + SUPPORT.foot,
        60,
        { z: across * outwards, sides: 12 },
      ),
      // The rocker passes close to the wells
      boxBetween([-7, -8, Math.min(...reach)], [7, 40, Math.max(...reach)]),
    ));
  });
}

/** A roof with two slopes, in line with the valves, over a round edge. */
function chamber(x: number): Solid {
  const roof = hull(
    boxBetween([x - 26, headFace + 11, -4], [x + 26, headFace + 12.5, 5]),
    cylinderY(41.5, headFace - 1, headFace + 0.4, { x, sides: 36 }),
  );
  return union(
    roof,
    well(PLUG, union(cylinderY(7.3, -12, 22, { sides: 16 }), cylinderY(PLUG.radius, 20.4, 260, { sides: 20 })), x),
    well(
      INJECTOR,
      union(cylinderY(3.8, -12, 40, { sides: 14 }), cylinderY(INJECTOR.radius, 36, 260, { sides: 20 })),
      x,
    ),
  );
}

/** The coolant goes around the seats and above the ports, as on the section. */
function coolant(): Solid[] {
  return CYLINDERS.flatMap((x) => [
    roundedBox([x - 30, headFace + 8, 47], [x + 30, headFace + 20, 74], 4),
    roundedBox([x - 30, headFace + 7, -70], [x + 30, headFace + 16, -46], 4),
    roundedBox([x - 9, headFace + 48, 24], [x + 9, headFace + 66, 42], 5),
    roundedBox([x - 9, headFace + 52, -52], [x + 9, headFace + 68, -33], 5),
  ]);
}

/** Between the wells, an open trough: the rockers and the cams move in it. */
function trough(): Solid {
  const wells = CYLINDERS.map((x) => hull(
    ...[PLUG, INJECTOR].flatMap((from) => [68, 140].map((distance) => {
      const [, y, z] = alongWell(from, x, distance);
      return cylinderY(from.radius + 2.4, y - 4, y + 4, { x, z, sides: 16 });
    })),
  ));
  const { front, wall, inner, outer } = HEAD;
  return union(...VALVE_KINDS.map((kind) => {
    const [from, to] = kind === 'inlet' ? [0, outer - 8] : [inner + 8, 0];
    return roundedBox([front + 7, FLOOR, from], [wall - 0.7, 700, to], 0.5);
  })).subtract(union(...wells));
}

function milled(rear: number): Solid {
  const { front, wall } = HEAD;
  return finish('machined-aluminium', union(
    boxBetween([-300, deckHeight - 100, -200], [300, headFace, 200]),
    boxBetween([-300, camshaftHeight, -200], [300, 700, 200]),
    boxBetween([-400, 0, -200], [front, 700, 200]),
    boxBetween([rear, 0, -200], [400, 700, 200]),
    boxBetween([-300, headFace - 1, EXHAUST_PORT.out - 60], [186, EXHAUST_PORT.up + 31, EXHAUST_PORT.out]),
    boxBetween([-300, headFace - 1, INLET_PORT.out], [186, INLET_PORT.up + 25, INLET_PORT.out + 60]),
    ...ports(),
    ...valveWays(),
    ...CYLINDERS.map(chamber),
    trough(),
    ...HEAD_BOLTS.flatMap(({ x, z }) => [
      cylinderY(BOLT.radius + 0.4, 0, 600, { x, z, sides: 12 }),
      cylinderY(10.4, BOLT.seat, 600, { x, z, sides: 14 }),
    ]),
    // The rear bearings of the camshafts come down between the trough and the chains
    ...VALVE_KINDS.map((kind) => {
      const [, z] = kind === 'inlet' ? [0, facts.inletCamshaftOffset.value] : [0, -facts.exhaustCamshaftOffset.value];
      return cylinderX(27, wall - 8, wall + 30, { y: camshaftHeight, z });
    }),
    upperRoom([wall + 6, rear + 1], headFace - 2).subtract(boxBetween([0, 600, -200], [300, 700, 200])),
  ));
}

function bolts(): Solid {
  return finish('steel', union(...HEAD_BOLTS.flatMap(({ x, z }) => [
    cylinderY(BOLT.radius, deckHeight - 40, BOLT.seat + 1, { x, z, sides: 12 }),
    cylinderY(9.6, BOLT.seat + 0.05, BOLT.seat + 2.5, { x, z, sides: 14 }),
    cylinderY(7, BOLT.seat + 2, BOLT.seat + 10, { x, z, sides: 6 }),
  ])));
}

function cylinderHead(bank: Bank): Solid {
  const rear = CASE.rear - bankMiddle(bank);
  const rough = casting(
    skin(rear),
    [[HEAD.front - 8, headFace - 10, HEAD.inner - 12], [HEAD.wall + 12, camshaftHeight + 10, HEAD.outer + 12]],
    CELL,
  );
  const chains = upperRoom([HEAD.wall, rear], headFace, CASE_WALL)
    .intersect(boxBetween([0, headFace, -200], [300, camshaftHeight, 200]));
  return onBank(bank, union(lighter(rough, SOFT), chains)
    .subtract(milled(rear))
    .subtract(union(...coolant()))
    .add(bolts()));
}

export function rightCylinderHead(): Solid {
  return cylinderHead('right');
}

export function leftCylinderHead(): Solid {
  return cylinderHead('left');
}

/** Slots for the coolant, around each cylinder. */
export function coolantHoles(x: number, from: number, to: number): Solid[] {
  return [-1, 1].flatMap((along) => [-1, 1].flatMap((side) => [
    hull(...[[16, 55], [24, 52]].map(([aside = 0, out = 0]) => (
      cylinderY(2.6, from, to, { x: x + along * aside, z: side * out, sides: 8 })))),
  ]));
}

/** Three sheets of steel. It goes on around the opening of the chains. */
function headGasket(bank: Bank): Solid {
  const [from, to] = [deckHeight + 0.05, headFace - 0.05];
  const rear = CASE.rear - bankMiddle(bank) - 1;
  const { front, wall } = HEAD;
  const sheet = union(
    hull(...[front + 8, wall].flatMap((x) => [-1, 1].map((side) => (
      cylinderY(6, from, to, { x, z: side * (FOOT_HALF - 14) }))))),
    boxBetween([wall - 2, from, SLOT.inner - CASE_WALL + 1], [rear, to, SLOT.outer + CASE_WALL - 1]),
  );
  return onBank(bank, sheet.subtract(union(
    boxBetween([wall + 6, 0, SLOT.inner], [rear + 6, 400, SLOT.outer]),
    ...CYLINDERS.flatMap((x) => [
      cylinderY(facts.bore.value / 2 + 0.6, 0, 400, { x, sides: 40 }),
      ...coolantHoles(x, deckHeight - 5, headFace + 5),
    ]),
    ...HEAD_BOLTS.map((at) => cylinderY(BOLT.radius + 0.5, 0, 400, { ...at, sides: 12 })),
  )));
}

export function rightHeadGasket(): Solid {
  return headGasket('right');
}

export function leftHeadGasket(): Solid {
  return headGasket('left');
}
