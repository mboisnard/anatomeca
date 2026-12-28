import { hexNut } from '../../../modelling/fasteners.ts';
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
  type Point,
  type Skin,
  type Solid,
} from '../../../modelling/solid.ts';
import { facts } from '../facts.ts';
import {
  camshaftHeight,
  deckHeight,
  headFace,
  journalPositions,
  onStem,
  springSeatDepth,
  tipDepth,
  VALVE_KINDS,
  valveLean,
  type ValveKind,
} from '../layout.ts';
import { portFace } from '../passages.ts';
import { coolantHoles, DECK_HALF, NUT_SEAT, STUD_RADIUS, STUDS } from './block.ts';
import { FRONT_BEARING, SEAL } from './valvetrain.ts';

/**
 * The head of the left bank, upright, with its middle at x = 0 and the exhaust at +z. The other one is the same, turned
 * by half a turn. Its outline is measured on the section of the workshop manual, p. B23, its length on p. B2 and B29.
 */
const CELL = 4.5;
/** How far its soft skin may move to have fewer faces. What is milled stays exact. */
const SOFT = 1;
const SPACING = facts.boreSpacing.value;
/** Half its length: where it is bolted to the block, then around the camshafts. */
const HALF_LENGTH = { foot: 208.4, top: facts.headHalfLength.value };
export const HEAD_END = HALF_LENGTH.top;
/** Across the bank, at the level of the camshafts: towards the intake, then towards the exhaust. */
export const RIM = { inlet: -83, exhaust: 92 };
const [RIM_MIDDLE, RIM_HALF] = [(RIM.inlet + RIM.exhaust) / 2, (RIM.exhaust - RIM.inlet) / 2];
const SEAT = { inlet: 25 / 2, exhaust: 23.5 / 2 };
const VALVE = { inlet: facts.inletValveDiameter.value / 2, exhaust: facts.exhaustValveDiameter.value / 2 };
const LENGTH = { inlet: facts.inletValveLength.value, exhaust: facts.exhaustValveLength.value };
/** The middle of the five bearings of a camshaft, and half their width. */
const BEARINGS = [
  { x: -199.6, half: 19.8 },
  ...[-1, 0, 1].map((bay) => ({ x: bay * SPACING, half: 12 })),
  { x: 199.6, half: 19.8 },
];

/** The two valves of one kind, for each cylinder. */
const VALVES = VALVE_KINDS.flatMap((kind) => journalPositions.flatMap((middle) => [-1, 1].map((side) => (
  { kind, middle, side, x: middle + (side * facts.valvePairSpacing.value) / 2 }))));

/** Leans to the axis of a valve what is drawn upright, with the axis of its camshaft at the origin. */
function onValve(kind: ValveKind, x: number, solid: Solid): Solid {
  const [up, out] = onStem(kind, 0);
  return solid.rotate([(valveLean(kind) * 180) / Math.PI, 0, 0]).translate([x, up, out]);
}

/** On the axis of a valve, this far above the face that closes the cylinder. */
function aboveValve(kind: ValveKind, x: number, height: number): Point {
  const [up, out] = onStem(kind, tipDepth + LENGTH[kind] - height);
  return [x, up, out];
}

/** A flat face as high as the flange that rests on it: three bars side by side, before they are milled. */
function pads(kind: ValveKind): Skin[] {
  const { up, out, outwards: [rise, away] } = portFace(kind);
  const [depth, half, length] = kind === 'inlet' ? [7, 18, 172] : [7, 12, 180];
  return [-half, 0, half].map((aside) => {
    const [y, z] = [up - depth * rise - aside * away, out - depth * away + aside * rise];
    return barSkin([-length, y, z], [length, y, z], 12);
  });
}

function skin(): Skin {
  const ports = VALVES.flatMap(({ kind, middle, side, x }) => {
    const { up, out, along, outwards: [rise, away] } = portFace(kind);
    const mouth: Point = [middle + side * along, up + 6 * rise, out + 6 * away];
    return [barSkin(aboveValve(kind, x, 26), mouth, along > 7.2 ? 19 : 20)];
  });
  return blend(
    8,
    boxSkin([0, headFace + 22, 0], [HALF_LENGTH.foot + 5, 26, DECK_HALF - 3], 5),
    boxSkin([0, headFace + 66, 0], [HALF_LENGTH.foot + 5, 50, 64], 8),
    boxSkin([0, headFace + 106, RIM_MIDDLE], [HALF_LENGTH.top + 5, 16, RIM_HALF], 5),
    // The faces that both manifolds are bolted to
    ...VALVE_KINDS.flatMap(pads),
    ...ports,
  );
}

/** What the gases go through: the ports of the two valves of a kind meet before they reach the face of the head. */
function ports(): Solid[] {
  return VALVES.map(({ kind, middle, side, x }) => {
    const { up, out, along, radius, outwards: [rise, away] } = portFace(kind);
    function onAxis(distance: number): Point {
      return [middle + side * along, up + distance * rise, out + distance * away];
    }
    return union(
      drilled([aboveValve(kind, x, 22), onAxis(-16)], SEAT[kind] + 0.5),
      drilled([onAxis(-16), onAxis(20)], radius),
    );
  });
}

/** What the valves, their springs and their tappets move in. */
function valveWays(): Solid[] {
  const { value: stem } = facts.valveStemDiameter;
  return VALVES.map(({ kind, x }) => {
    const face = -tipDepth - LENGTH[kind];
    return onValve(kind, x, union(
      cylinderY(facts.tappetDiameter.value / 2 + 0.25, -springSeatDepth, 20),
      cylinderY(stem / 2 + 0.3, face, 0),
      cylinderY(SEAT[kind], face, face + 24),
      cylinderY(VALVE[kind] + 1.1, face - 30, face + 3.1),
    ));
  });
}

/** Under a flat roof, on the axis of the cylinder: the plug, and the well that lets the wrench in. */
function chamber(x: number): Solid {
  const dome = turnedY([[0, -1], [39, -1], [39, 0], [30, 4.5], [0, 5]]).translate([0, headFace, 0]);
  const plug = headFace + facts.sparkPlugHeight.value;
  return union(
    dome.translate([x, 0, 0]),
    cylinderY(7.1, headFace, plug + 21, { x }),
    cylinderY(PLUG_WELL, plug + 19.9, 400, { x }),
  );
}
export const PLUG_WELL = 13;

/** The coolant, around the seats and the ports, as on the section. */
function coolant(): Solid[] {
  return journalPositions.flatMap((x) => [
    roundedBox([x - 27, headFace + 8, 47], [x + 27, headFace + 17, 62], 4),
    roundedBox([x - 27, headFace + 8, -62], [x + 27, headFace + 20, -46], 5),
    ...coolantHoles(x, headFace - 1, headFace + 12),
  ]);
}

/** The camshafts lie half in the head. Between their bearings, their lobes turn in a trough. */
function camshaftWays(): Solid[] {
  return VALVE_KINDS.flatMap((kind) => {
    const [y, z] = onStem(kind, 0);
    // Each bearing stops where the next trough starts
    const troughs = BEARINGS.slice(1).map(({ x, half }, i) => {
      const before = BEARINGS[i] ?? { x, half };
      return boxBetween([before.x + before.half, y - 23, z - 23], [x - half, y + 1, z + 23]);
    });
    return [
      cylinderX(facts.camJournalDiameter.value / 2 + 0.2, -300, 300, { y, z }),
      cylinderX(SEAL + 0.6, -300, FRONT_BEARING.from + 0.3, { y, z }),
      cylinderX(SEAL + 0.6, -FRONT_BEARING.from, 300, { y, z }),
      ...troughs,
    ];
  });
}

/** Both manifolds are bolted to a flat face: everything beyond it is milled away. */
function portFaces(): Solid[] {
  return VALVE_KINDS.map((kind) => {
    const { up, out, outwards: [rise, away] } = portFace(kind);
    const beyond = union(
      boxBetween([-300, 0, -24], [300, 60, 24]),
      boxBetween([-300, 0, -30], [300, 14, 30]),
    );
    return beyond.rotate([(Math.atan2(away, rise) * 180) / Math.PI, 0, 0]).translate([0, up, out]);
  });
}

function milled(): Solid {
  return finish('machined-aluminium', union(
    boxBetween([-300, deckHeight - 100, -200], [300, headFace, 200]),
    boxBetween([-300, camshaftHeight, -200], [300, 500, 200]),
    boxBetween([-300, 0, -200], [-HALF_LENGTH.top, 500, 200]),
    boxBetween([HALF_LENGTH.top, 0, -200], [300, 500, 200]),
    ...portFaces(),
    ...ports(),
    ...valveWays(),
    ...journalPositions.map(chamber),
    ...camshaftWays(),
    ...STUDS.flatMap(({ x, z }) => [
      cylinderY(STUD_RADIUS + 0.4, 0, 500, { x, z }),
      cylinderY(11.5, headFace + NUT_SEAT, 500, { x, z }),
    ]),
  ));
}

/** Half a bearing above each journal, held by two studs. */
function bearingCaps(): Solid[] {
  return VALVE_KINDS.flatMap((kind) => {
    const [y, z] = onStem(kind, 0);
    return BEARINGS.map(({ x, half }) => {
      const from = y + 0.1;
      const cap = hull(
        cylinderX(18, x - half + 0.6, x + half - 0.6, { y, z }),
        boxBetween([x - half + 0.6, y, z - 22], [x + half - 0.6, y + 9, z + 22]),
      ).subtract(boxBetween([x - half, y - 40, z - 40], [x + half, from, z + 40]));
      const nuts = [-18, 18].map((side) => hexNut(5.5).translate([x, y + 9.4, z + side]));
      const bore = cylinderX(facts.camJournalDiameter.value / 2 + 0.2, x - 30, x + 30, { y, z });
      return union(cap, ...nuts).subtract(bore);
    });
  });
}

export function cylinderHead(): Solid {
  const nuts = STUDS.map(({ x, z }) => (
    hexNut(10).subtract(cylinderY(STUD_RADIUS + 0.1, -2, 40)).translate([x, headFace + NUT_SEAT, z])));
  return lighter(casting(skin(), [[-236, headFace - 8, -135], [236, camshaftHeight + 8, 110]], CELL), SOFT)
    .subtract(milled())
    .subtract(union(...coolant()))
    .add(union(...bearingCaps(), finish('steel', union(...nuts))));
}

export function headGasket(): Solid {
  const thickness = headFace - deckHeight - 0.4;
  const corner = 6;
  const sheet = hull(...[-1, 1].flatMap((end) => [-1, 1].map((side) => (
    cylinderY(corner, 0, thickness, { x: end * (HALF_LENGTH.foot - corner), z: side * (DECK_HALF - 4 - corner) })))));
  return sheet.subtract(union(
    ...journalPositions.flatMap((x) => [
      cylinderY(facts.bore.value / 2 + 0.8, -5, 5, { x }),
      ...coolantHoles(x, -5, 5),
    ]),
    ...STUDS.map((at) => cylinderY(STUD_RADIUS + 0.4, -5, 5, at)),
  )).translate([0, deckHeight + 0.2, 0]);
}
