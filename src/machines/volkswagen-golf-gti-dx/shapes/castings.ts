import { toDegrees } from '../../../core/angle.ts';
import { socketScrew } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import { barSkin, blend, boxSkin } from '../../../modelling/skin.ts';
import {
  boxBetween,
  casting,
  coneZ,
  cylinderX,
  cylinderY,
  cylinderZ,
  hull,
  roundedBox,
  union,
  type Solid,
} from '../../../modelling/solid.ts';
import { facts } from '../facts.ts';
import {
  camshaftHeight,
  coolantPump,
  cylinderPosition,
  CYLINDERS,
  deckHeight,
  distributor,
  headFace,
  intermediateShaft,
  oilFilter,
  onDistributor,
  sparkPlugPlacement,
  springSeatHeight,
  valvePosition,
} from '../layout.ts';
import { VALVE_KINDS, type ValveKind } from '../motion.ts';
import { HEAD_BACK, portCenter } from '../passages.ts';
import { leaned, SHANK } from './ignition.ts';
import {
  blockOilBosses,
  blockOilDrillings,
  drainHoles,
  headOilBosses,
  headOilDrillings,
  riserHole,
} from './oil-drillings.ts';
import { SHAFT_JOURNAL } from './timing.ts';

/** Outlines come from the photos of the FIA form: only the dimensions read from `facts` are documented. */
const BORE_RADIUS = facts.bore.value / 2;
const SPACING = facts.boreSpacing.value;
const BAYS = [-2, -1, 0, 1, 2].map((bay) => bay * SPACING);
const BLOCK_BOTTOM = deckHeight - facts.blockHeight.value;
const HALF_LENGTH = 187;
/** A casting comes out longer than the part: milling its ends leaves them flat, up to their edges. */
const ROUGH = HALF_LENGTH + 4;
/** As far in front of the cylinders as behind: on photo F, the coolant holes surround each bore evenly too. */
const HEAD_BOLTS = BAYS.flatMap((x) => [-41, 41].map((z) => ({ x, z })));
const HEAD_FRONT = 58;
/** The middle and the half of the depth of the head, for the skins drawn from their centre. */
const DEPTH = { z: (HEAD_BACK + HEAD_FRONT) / 2, half: (HEAD_FRONT - HEAD_BACK) / 2 };
const [, SHAFT_Y, SHAFT_Z] = intermediateShaft;
const CELL = 4;
/** Read on photos C and D of the FIA form. */
const CORE_PLUGS = [-90, 88];
/** Milled and drilled: what holds the engine is screwed there. */
const REAR_BOSSES = [[3, 27], [-30, 6], [58, -24], [15, -40]] as const;
const FRONT_BOSSES = [[3, -40], [67, -40], [45, 31]] as const;
/** A plate held by two screws closes an opening of the block. */
const PLATE = { x: 40, y: 112, face: 128 };
/** The flat face, at the front of the block, that the coolant pump is bolted to. */
export const COOLANT_PUMP_PAD = 107;

export function block(): Solid {
  const barrels = CYLINDERS.map((cylinder) => (
    barSkin([cylinderPosition(cylinder), 95, 0], [cylinderPosition(cylinder), 190, 0], 52)));
  const ribs = BAYS.flatMap((x) => [-1, 1].map((side) => boxSkin([x, 22, side * 93], [3.5, 58, 9], 3)));
  const skin = blend(
    14,
    boxSkin([0, 206, DEPTH.z], [ROUGH, 15, DEPTH.half], 5),
    ...barrels,
    boxSkin([0, 70, 0], [ROUGH, 22, 74], 8),
    boxSkin([0, 8, 0], [ROUGH, 62, 95], 10),
    boxSkin([0, BLOCK_BOTTOM + 6, 0], [ROUGH, 7, 104], 3),
    boxSkin([ROUGH, 62, 0], [6, 122, 106], 4),
    barSkin([-160, SHAFT_Y, SHAFT_Z], [165, SHAFT_Y, SHAFT_Z], 27),
    barSkin(onDistributor([0, -5, 0]), onDistributor([0, 60, 0]), 25),
    ...blockOilBosses(ROUGH),
    // Where the flange of the oil filter is bolted
    boxSkin([oilFilter[0], 122, PLATE.face - 20], [26, 24, 20], 8),
    boxSkin([PLATE.x, PLATE.y, PLATE.face - 20], [36, 34, 20], 8),
    // At the back: a ledge, the ribs above it, and two core plugs
    boxSkin([17, 82, -78], [107, 13, 22], 5),
    ...[134, 91, 49, 6, -37, -80].map((x) => boxSkin([x, 118, -62], [3, 34, 14], 2.5)),
    ...CORE_PLUGS.map((x) => barSkin([x, 160, -40], [x, 160, -54], 19)),
    ...REAR_BOSSES.map(([x, y]) => barSkin([x, y, -80], [x, y, -92], 14)),
    ...FRONT_BOSSES.map(([x, y]) => barSkin([x, y, 80], [x, y, 92], 14)),
    boxSkin([-150, coolantPump[1] - 3, COOLANT_PUMP_PAD - 10], [34, 34, 14], 4),
    ...HEAD_BOLTS.map(({ x, z }) => barSkin([x, 150, z * 0.96], [x, 200, z * 0.96], 12)),
    ...ribs,
  );
  const bays = CYLINDERS.map(cylinderPosition).map((x) => (
    roundedBox([x - 31, BLOCK_BOTTOM - 30, -86], [x + 31, 66, 86], 10)));

  const rough = casting(skin, [[-200, -70, -125], [200, 235, 170]], CELL);
  const milled = finish('steel', union(
    ...squareEnds(),
    boxBetween([-300, deckHeight, -200], [300, 300, 200]),
    boxBetween([-300, -200, -200], [300, BLOCK_BOTTOM, 200]),
    ...CYLINDERS.map((cylinder) => cylinderY(BORE_RADIUS, 0, 300, { x: cylinderPosition(cylinder) })),
    boxBetween([-190, coolantPump[1] - 46, COOLANT_PUMP_PAD], [-100, coolantPump[1] + 44, 200]),
    cylinderX(facts.mainJournalDiameter.value / 2 + 0.3, -300, 300),
    cylinderX(SHAFT_JOURNAL + 0.4, -300, 160, { y: SHAFT_Y, z: SHAFT_Z }),
    leaned(union(cylinderY(SHANK + 0.4, -20, 107), boxBetween([-30, 55, -30], [56, 118, 69])))
      .translate([...distributor]),
    ...HEAD_BOLTS.map(({ x, z }) => cylinderY(5.5, deckHeight - 60, 300, { x, z })),
    ...CORE_PLUGS.map((x) => cylinderZ(16, -200, -68, { x, y: 160 })),
    ...REAR_BOSSES.flatMap(([x, y]) => [cylinderZ(14, -200, -101, { x, y }), cylinderZ(5.5, -200, -88, { x, y })]),
    ...FRONT_BOSSES.flatMap(([x, y]) => [cylinderZ(14, 101, 200, { x, y }), cylinderZ(5.5, 88, 200, { x, y })]),
  ));
  const cast = union(
    ...bays,
    boxBetween([PLATE.x - 45, PLATE.y - 45, PLATE.face], [oilFilter[0] + 30, PLATE.y + 45, 200]),
    // Room for the oil filter beside the distributor
    cylinderY(facts.oilFilterDiameter.value / 2 + 1.5, -40, 104, { x: oilFilter[0], z: oilFilter[2] }),
    // Room for the bearing caps under the crankshaft
    boxBetween([-300, -200, -51], [300, 0, 51]),
    ...coolantPassages(deckHeight - 25, deckHeight + 5),
    ...blockOilDrillings(),
  );
  return union(rough.subtract(milled).subtract(cast), ...blockFittings());
}

/** What is screwed or pressed into the block, and the capacity cast on its back. */
function blockFittings(): Solid[] {
  const corePlugs = CORE_PLUGS.map((x) => (
    cylinderZ(15.9, -72, -66, { x, y: 160 }).subtract(cylinderZ(13, -80, -70, { x, y: 160 }))));
  const screws = [
    ...[-22, 22].map((x) => socketScrew(6).rotate([90, 0, 0]).translate([PLATE.x + x, PLATE.y, PLATE.face + 4])),
  ];
  const plate = hull(
    ...[-22, 22].map((x) => cylinderZ(12, PLATE.face - 0.5, PLATE.face + 4, { x: PLATE.x + x, y: PLATE.y })),
    ...[-22, 22].map((y) => cylinderZ(11, PLATE.face - 0.5, PLATE.face + 4, { x: PLATE.x, y: PLATE.y + y })),
  );
  return [finish('steel', union(...corePlugs)), ...screws, finish('aluminium', plate), castCapacity()];
}

/** "1.8" in raised figures. Seen from the back, x runs from right to left. */
function castCapacity(): Solid {
  const [bottom, depth] = [8, [-107, -100]] as const;
  function ring(y: number, size: number): Solid {
    return cylinderZ(size, ...depth, { x: 66, y }).subtract(cylinderZ(size - 5, -110, -90, { x: 66, y }));
  }
  return union(
    boxBetween([102, bottom, depth[0]], [107, bottom + 32, depth[1]]),
    boxBetween([106, bottom + 24, depth[0]], [112, bottom + 29, depth[1]]),
    cylinderZ(3, ...depth, { x: 90, y: bottom + 3 }),
    ring(bottom + 9.5, 9.5),
    ring(bottom + 24, 8),
  );
}

/** What a milling machine removes at both ends of a casting. */
function squareEnds(): Solid[] {
  return [-1, 1].map((side) => side * (HALF_LENGTH + 20))
    .map((x) => boxBetween([x - 20, -200, -200], [x + 20, 500, 200]));
}

/** Two slots at the front leave their place to the passages of the oil, as on photo F. */
function coolantPassages(from: number, to: number): Solid[] {
  const slots = CYLINDERS.flatMap((cylinder) => [-1, 1].flatMap((side) => [-1, 1].map((depth) => (
    { cylinder, side, depth }))));
  return slots.filter(({ cylinder, side, depth }) => (
    depth < 0 || side > 0 || cylinder % 2 !== 0)).map(({ cylinder, side, depth }) => {
    const x = cylinderPosition(cylinder);
    // Each slot follows the bore: it is further from the middle where it is nearer to the axis of the cylinder
    return hull(...[[14, 48.5], [28, 42.5]].map(([across = 0, z = 0]) => (
      cylinderY(2.8, from, to, { x: x + side * across, z: depth * z }))));
  });
}

/** An oval chamber, as on the photo of the bare head. */
function chamber(cylinder: number): Solid {
  const depth = headFace + 9;
  const [inlet, exhaust] = [valvePosition('inlet', cylinder), valvePosition('exhaust', cylinder)];
  return hull(
    cylinderY(21, headFace - 1, depth, { x: inlet }),
    cylinderY(18.5, headFace - 1, depth, { x: exhaust }),
    ...[-22, 22].map((side) => cylinderY(12, headFace - 1, depth, { x: cylinderPosition(cylinder) + side, z: 18 })),
  );
}

/** The opening on the manifold side: a rectangle whose corners are so round that its short sides are half circles. */
export function port(kind: ValveKind, cylinder: number, from: number, to: number): Solid {
  const [width, height] = kind === 'inlet'
    ? [facts.inletPortWidth.value, facts.inletPortHeight.value]
    : [facts.exhaustPortWidth.value, facts.exhaustPortHeight.value];
  const { x, y } = portCenter(kind, cylinder);
  const straight = (height - width) / 2;
  return hull(...[-straight, straight].map((up) => cylinderZ(width / 2, from, to, { x, y: y + up })));
}

/** The thread of the spark plug, and the well that lets the wrench in. */
function plugHole(cylinder: number): Solid {
  const { position, rotation } = sparkPlugPlacement(cylinder);
  return union(cylinderZ(7.1, -4, 40), coneZ([14, 19], 19, 110))
    .rotate([toDegrees(rotation.angle), 0, 0])
    .translate([...position]);
}

export function cylinderHead(): Solid {
  const base = camshaftHeight - headFace;
  const ports = CYLINDERS.flatMap((cylinder) => VALVE_KINDS.map((kind) => {
    const { x, y } = portCenter(kind, cylinder);
    return barSkin([valvePosition(kind, cylinder), headFace + 48, -12], [x, y, HEAD_BACK + 7], 21);
  }));
  const skin = blend(
    10,
    boxSkin([0, headFace + 24, DEPTH.z], [ROUGH, 26, DEPTH.half], 5),
    boxSkin([0, headFace + 72, 6], [ROUGH, 50, 54], 6),
    boxSkin([0, headFace + base - 12, 0], [ROUGH, 14, 56], 4),
    boxSkin([0, headFace + 58, HEAD_BACK + 5], [ROUGH, 40, 6], 3),
    // The columns between the spark plugs: at the front, two of them bring the oil back
    barSkin([78, headFace + 40, 50], [78, headFace + 86, 50], 13),
    ...headOilBosses(),
    ...ports,
  );
  const valves = CYLINDERS.flatMap((cylinder) => VALVE_KINDS.flatMap((kind) => {
    const x = valvePosition(kind, cylinder);
    const seat = (kind === 'inlet' ? facts.inletValveDiameter.value : facts.exhaustValveDiameter.value) / 2;
    return [
      cylinderY(facts.valveStemDiameter.value / 2 + 0.3, headFace, 400, { x }),
      cylinderY(17.6, springSeatHeight, 400, { x }),
      cylinderY(seat - 2, headFace, headFace + 34, { x }),
      cylinderY(seat + 0.5, headFace - 1, headFace + 13, { x }),
      hull(
        cylinderY(seat - 4, headFace + 24, headFace + 32, { x }),
        port(kind, cylinder, HEAD_BACK - 30, HEAD_BACK + 1),
      ),
    ];
  }));

  const milled = finish('machined-aluminium', union(
    boxBetween([-300, 0, -200], [300, headFace, 200]),
    boxBetween([-300, camshaftHeight, -200], [300, 500, 200]),
    boxBetween([-300, 0, -200], [300, 500, HEAD_BACK]),
    ...squareEnds(),
    ...CYLINDERS.flatMap((cylinder) => [chamber(cylinder), plugHole(cylinder)]),
    ...valves,
    cylinderX(facts.camJournalDiameter.value / 2 + 0.4, -300, 190, { y: camshaftHeight }),
    ...HEAD_BOLTS.flatMap((at) => [cylinderY(5.5, 0, 500, at), cylinderY(11, headFace + 50, 500, at)]),
    ...coolantPassages(headFace - 1, headFace + 14),
    ...headOilDrillings(),
  ));
  // Room at the front for the caps of the spark plugs
  const wells = CYLINDERS.map((cylinder) => (
    cylinderY(19, headFace + 16, headFace + 92, { x: cylinderPosition(cylinder), z: 70 })));
  // The trough where the camshaft turns, between its five bearings
  const trough = CYLINDERS.map(cylinderPosition).map((x) => (
    boxBetween([x - 33, camshaftHeight - 24, -34], [x + 33, 500, 34])));
  return casting(skin, [[-200, headFace - 10, -110], [200, camshaftHeight + 10, 90]], CELL)
    .subtract(milled)
    .subtract(union(...trough, ...wells));
}

export function headGasket(): Solid {
  const thickness = headFace - deckHeight;
  const outline = union(roundedPlate(thickness), ...drainHoles(0, thickness, 3));
  return outline.subtract(union(
    ...CYLINDERS.map((cylinder) => cylinderY(BORE_RADIUS + 1, -5, 5, { x: cylinderPosition(cylinder) })),
    ...HEAD_BOLTS.map(({ x, z }) => cylinderY(6, -5, 5, { x, z })),
    ...coolantPassages(-5, 5),
    ...drainHoles(-5, 5),
    riserHole(-5, 5),
  )).translate([0, deckHeight, 0]);
}

function roundedPlate(thickness: number): Solid {
  const corners = [-180, 180].flatMap((x) => (
    [HEAD_BACK + 6, HEAD_FRONT - 6].map((z) => cylinderY(6, 0, thickness, { x, z }))));
  return hull(...corners);
}
