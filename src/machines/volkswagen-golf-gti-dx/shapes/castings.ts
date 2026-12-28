import { toDegrees } from '../../../core/angle.ts';
import { hexNut, socketScrew } from '../../../modelling/fasteners.ts';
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
  lighter,
  roundedBox,
  union,
  type Solid,
} from '../../../modelling/solid.ts';
import { INLET, OUTLET } from '../coolant-ways.ts';
import { facts } from '../facts.ts';
import {
  blockBottom,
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
import {
  blockCoolantBosses,
  blockCoolantSpaces,
  coolantSlots,
  headCoolantSpaces,
  headOutletBoss,
  outletFoot,
} from './coolant-spaces.ts';
import { BLOCK_END, CAM_SEAL_RING, COVER_LUGS } from './ends.ts';
import { leaned, SEAT, SHANK } from './ignition.ts';
import {
  blockOilBosses,
  blockOilDrillings,
  drainHoles,
  headOilBosses,
  headOilDrillings,
  riserHole,
} from './oil-drillings.ts';
import { SHAFT_JOURNAL } from './timing.ts';
import { CAMSHAFT_HALF_LENGTH, CAMSHAFT_NOSE } from './valvetrain.ts';

/** Outlines come from the photos of the FIA form: only the dimensions read from `facts` are documented. */
const BORE_RADIUS = facts.bore.value / 2;
const SPACING = facts.boreSpacing.value;
const BAYS = [-2, -1, 0, 1, 2].map((bay) => bay * SPACING);
/** A casting comes out longer than the part: milling its ends leaves them flat, up to their edges. */
const ROUGH = BLOCK_END + 4;
/** As far in front of the cylinders as behind: on photo F, the coolant holes surround each bore evenly too. */
const HEAD_BOLTS = BAYS.flatMap((x) => [-41, 41].map((z) => ({ x, z })));
/** Section: where their washers lie, above the face of the head. */
const HEAD_BOLT_SEAT = headFace + 72;
const HEAD_FRONT = 58;
/** The middle and the half of the depth of the head, for the skins drawn from their centre. */
const DEPTH = { z: (HEAD_BACK + HEAD_FRONT) / 2, half: (HEAD_FRONT - HEAD_BACK) / 2 };
const [, SHAFT_Y, SHAFT_Z] = intermediateShaft;
const CELL = 4;
/** What many cuts leave in a casting are slivers thinner than this: they go. */
export const SLIVER = 0.05;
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
  const ribs = BAYS.flatMap((x) => [-1, 1].map((side) => boxSkin([x, 22, side * 93], [3.5, 58, 9], 3)));
  const skin = blend(
    14,
    boxSkin([0, 206, DEPTH.z], [ROUGH, 15, DEPTH.half], 5),
    ...blockCoolantBosses(COOLANT_PUMP_PAD),
    boxSkin([0, 70, 0], [ROUGH, 22, 74], 8),
    boxSkin([0, 8, 0], [ROUGH, 62, 95], 10),
    boxSkin([0, blockBottom + 6, 0], [ROUGH, 7, 104], 3),
    boxSkin([ROUGH, 62, 0], [6, 122, 106], 4),
    // The end behind the belt: the belt cover rests on it, and is screwed to two lugs at the back
    boxSkin([-ROUGH, 140, 0], [8, 75, 62], 6),
    ...COVER_LUGS.map(({ y, z }) => barSkin([-ROUGH, y, z], [-172, y, z], 10)),
    // At the front, it goes as far as the flange of the pump
    boxSkin([-ROUGH, INLET.y - 4, 76], [22, 26, 29], 6),
    barSkin([-160, SHAFT_Y, SHAFT_Z], [165, SHAFT_Y, SHAFT_Z], 27),
    // Its flange is screwed above it and below
    ...[-35, 0, 35].map((up) => barSkin([-ROUGH, SHAFT_Y + up, SHAFT_Z], [-178, SHAFT_Y + up, SHAFT_Z], up ? 13 : 32)),
    barSkin(onDistributor([0, -5, 0]), onDistributor([0, 60, 0]), 25),
    ...blockOilBosses(ROUGH),
    // Where the flange of the oil filter is bolted
    boxSkin([oilFilter[0], 122, PLATE.face - 20], [31, 29, 20], 8),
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
    roundedBox([x - 31, blockBottom - 30, -86], [x + 31, 66, 86], 10)));

  const rough = casting(skin, [[-200, -70, -125], [200, 235, 170]], CELL);
  const milled = finish('machined-iron', union(
    ...squareEnds(),
    boxBetween([-300, deckHeight, -200], [300, 300, 200]),
    boxBetween([-300, -200, -200], [300, blockBottom, 200]),
    ...CYLINDERS.map((cylinder) => cylinderY(BORE_RADIUS, 0, 300, { x: cylinderPosition(cylinder) })),
    boxBetween([-190, coolantPump[1] - 46, COOLANT_PUMP_PAD], [-100, coolantPump[1] + 44, 200]),
    boxBetween([-190, INLET.y - 24, COOLANT_PUMP_PAD], [-100, INLET.y + 24, 200]),
    cylinderX(facts.mainJournalDiameter.value / 2 + 0.3, -300, 300),
    cylinderX(SHAFT_JOURNAL + 0.4, -300, 160, { y: SHAFT_Y, z: SHAFT_Z }),
    leaned(union(cylinderY(SHANK + 0.4, -20, 107), boxBetween([-30, SEAT, -30], [56, 118, 69])))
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
    ...blockCoolantSpaces(),
    ...blockOilDrillings(),
  );
  return union(lighter(rough.subtract(milled).subtract(cast), SLIVER), ...blockFittings());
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
  return [-1, 1].map((side) => side * (BLOCK_END + 20))
    .map((x) => boxBetween([x - 20, -200, -200], [x + 20, 500, 200]));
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

/** From the electrodes to the collar of the plug. */
const PLUG_SEAT = 20;

/** The thread of the spark plug, and the well that lets the wrench in. */
function plugHole(cylinder: number): Solid {
  const { position, rotation } = sparkPlugPlacement(cylinder);
  return union(cylinderZ(7.1, -4, 40), coneZ([14, 19], PLUG_SEAT, 110))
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
    // Section: its wall passes behind the wells of the bolts
    boxSkin([0, headFace + 72, 2], [ROUGH, 50, 58], 6),
    boxSkin([0, headFace + base - 12, 0], [ROUGH, 14, 56], 4),
    boxSkin([0, headFace + 58, HEAD_BACK + 5], [ROUGH, 40, 6], 3),
    // The columns between the spark plugs: at the front, two of them bring the oil back
    barSkin([78, headFace + 40, 50], [78, headFace + 86, 50], 13),
    ...headOilBosses(),
    headOutletBoss(),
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
        port(kind, cylinder, HEAD_BACK - 1, HEAD_BACK + 1),
      ),
    ];
  }));

  const milled = finish('machined-aluminium', union(
    boxBetween([-300, 0, -200], [300, headFace, 200]),
    boxBetween([-300, camshaftHeight, -200], [300, 500, 200]),
    boxBetween([-300, 0, -200], [300, 500, HEAD_BACK]),
    outletFoot(OUTLET.face, 200, 1.5),
    ...squareEnds(),
    ...CYLINDERS.flatMap((cylinder) => [chamber(cylinder), plugHole(cylinder)]),
    ...valves,
    // Closed at the end of the flywheel
    cylinderX(facts.camJournalDiameter.value / 2 + 0.4, -300, CAMSHAFT_HALF_LENGTH + 1, { y: camshaftHeight }),
    // The wells of the last bolts leave a wall at both ends
    union(...HEAD_BOLTS.map((at) => cylinderY(10.5, HEAD_BOLT_SEAT, 500, at)))
      .intersect(boxBetween([3 - BLOCK_END, 0, -200], [BLOCK_END - 3, 500, 200])),
    ...headCoolantSpaces(),
    ...headOilDrillings(),
  ));
  // Room at the front for the caps of the spark plugs
  const wells = CYLINDERS.map((cylinder) => (
    cylinderY(19, headFace + 16, headFace + 92, { x: cylinderPosition(cylinder), z: 70 })));
  // The trough where the camshaft turns, between its five bearings
  const trough = CYLINDERS.map(cylinderPosition).map((x) => (
    boxBetween([x - 33, camshaftHeight - 24, -34], [x + 33, 500, 34])));
  const rough = casting(skin, [[-200, headFace - 10, -110], [200, camshaftHeight + 10, 90]], CELL);
  const machined = lighter(rough.subtract(milled).subtract(union(...trough, ...wells)), SLIVER);
  return union(machined, ...headBolts(), camshaftSeal());
}

/** They go through the head and the gasket, into the block. */
function headBolts(): Solid[] {
  return HEAD_BOLTS.flatMap(({ x, z }) => [
    hexNut(10).translate([x, HEAD_BOLT_SEAT, z]),
    finish('steel', cylinderY(5.2, deckHeight - 50, HEAD_BOLT_SEAT + 1, { x, z })),
  ]);
}

/** Section: the oil seal at the nose of the camshaft, in a ring that stands out of the head and under its cover. */
function camshaftSeal(): Solid {
  const [from, to] = [-BLOCK_END - 10, -BLOCK_END];
  const [at, ring, lip] = [{ y: camshaftHeight }, 23, CAMSHAFT_NOSE + 0.1];
  return union(
    cylinderX(CAM_SEAL_RING.radius, from, -CAM_SEAL_RING.inside, at).subtract(cylinderX(ring, from - 1, 0, at)),
    finish('rubber', cylinderX(ring + 0.1, from, to, at).subtract(cylinderX(lip, from - 1, to + 1, at))),
  );
}

export function headGasket(): Solid {
  const thickness = headFace - deckHeight;
  const outline = union(roundedPlate(thickness), ...drainHoles(0, thickness, 3));
  return outline.subtract(union(
    ...CYLINDERS.map((cylinder) => cylinderY(BORE_RADIUS + 1, -5, 5, { x: cylinderPosition(cylinder) })),
    ...HEAD_BOLTS.map(({ x, z }) => cylinderY(6, -5, 5, { x, z })),
    ...coolantSlots(-5, 5),
    ...drainHoles(-5, 5),
    riserHole(-5, 5),
  )).translate([0, deckHeight, 0]);
}

function roundedPlate(thickness: number): Solid {
  const corners = [-180, 180].flatMap((x) => (
    [HEAD_BACK + 6, HEAD_FRONT - 6].map((z) => cylinderY(6, 0, thickness, { x, z }))));
  return hull(...corners);
}
