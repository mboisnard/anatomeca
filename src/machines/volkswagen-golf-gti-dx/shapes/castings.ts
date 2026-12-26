import { toDegrees } from '../../../core/angle.ts';
import { barSkin, blend, boxSkin } from '../../../modelling/skin.ts';
import {
  boxBetween,
  casting,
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
  headFace,
  intermediateShaft,
  sparkPlugPlacement,
  springSeatHeight,
  valvePosition,
} from '../layout.ts';
import { VALVE_KINDS } from '../motion.ts';

/** Outlines come from the photos of the FIA form: only the dimensions read from `facts` are documented. */
const BORE_RADIUS = facts.bore.value / 2;
const SPACING = facts.boreSpacing.value;
const BAYS = [-2, -1, 0, 1, 2].map((bay) => bay * SPACING);
const BLOCK_BOTTOM = deckHeight - facts.blockHeight.value;
const HALF_LENGTH = 187;
const HEAD_BOLTS = BAYS.flatMap((x) => [-52, 52].map((z) => ({ x, z })));
const [, SHAFT_Y, SHAFT_Z] = intermediateShaft;
const CELL = 4;
/** The flat face, at the front of the block, that the coolant pump is bolted to. */
export const COOLANT_PUMP_PAD = 107;

export function block(): Solid {
  const barrels = CYLINDERS.map((cylinder) => (
    barSkin([cylinderPosition(cylinder), 95, 0], [cylinderPosition(cylinder), 190, 0], 52)));
  const ribs = BAYS.flatMap((x) => [-1, 1].map((side) => boxSkin([x, 22, side * 93], [3.5, 58, 9], 3)));
  const skin = blend(
    14,
    boxSkin([0, 206, 0], [HALF_LENGTH, 15, 72], 5),
    ...barrels,
    boxSkin([0, 70, 0], [HALF_LENGTH - 5, 22, 74], 8),
    boxSkin([0, 8, 0], [HALF_LENGTH - 3, 62, 95], 10),
    boxSkin([0, BLOCK_BOTTOM + 6, 0], [HALF_LENGTH, 7, 104], 3),
    boxSkin([HALF_LENGTH - 5, 62, 0], [6, 122, 106], 4),
    barSkin([-160, SHAFT_Y, SHAFT_Z], [130, SHAFT_Y, SHAFT_Z], 27),
    barSkin([100, SHAFT_Y, SHAFT_Z], [100, SHAFT_Y + 45, SHAFT_Z], 25),
    boxSkin([62, SHAFT_Y - 22, SHAFT_Z + 18], [32, 34, 16], 6),
    boxSkin([-20, 112, -66], [70, 10, 16], 5),
    boxSkin([-150, coolantPump[1] - 3, COOLANT_PUMP_PAD - 10], [34, 34, 14], 4),
    ...ribs,
  );
  const bays = CYLINDERS.map(cylinderPosition).map((x) => (
    roundedBox([x - 31, BLOCK_BOTTOM - 30, -86], [x + 31, 66, 86], 10)));

  return casting(skin, [[-200, -70, -125], [200, 235, 140]], CELL).subtract(union(
    ...squareEnds(),
    boxBetween([-300, deckHeight, -200], [300, 300, 200]),
    boxBetween([-300, -200, -200], [300, BLOCK_BOTTOM, 200]),
    ...CYLINDERS.map((cylinder) => cylinderY(BORE_RADIUS, 0, 300, { x: cylinderPosition(cylinder) })),
    ...bays,
    boxBetween([-190, coolantPump[1] - 46, COOLANT_PUMP_PAD], [-100, coolantPump[1] + 44, 200]),
    // Room for the bearing caps under the crankshaft
    boxBetween([-300, -200, -51], [300, 0, 51]),
    cylinderX(facts.mainJournalDiameter.value / 2 + 0.3, -300, 300),
    cylinderX(20.5, -300, 134, { y: SHAFT_Y, z: SHAFT_Z }),
    cylinderY(16, SHAFT_Y, 200, { x: 100, z: SHAFT_Z }),
    ...HEAD_BOLTS.map(({ x, z }) => cylinderY(5.5, deckHeight - 60, 300, { x, z })),
    ...coolantPassages(deckHeight - 25, deckHeight + 5),
  ));
}

/** What a milling machine removes at both ends of a casting. */
function squareEnds(): Solid[] {
  return [-1, 1].map((side) => side * (HALF_LENGTH + 20))
    .map((x) => boxBetween([x - 20, -200, -200], [x + 20, 500, 200]));
}

function coolantPassages(from: number, to: number): Solid[] {
  const places = CYLINDERS.map(cylinderPosition)
    .flatMap((x) => [x - 20, x + 20])
    .flatMap((x) => [{ x, z: -51 }, { x, z: 51 }]);
  return places.map(({ x, z }) => hull(...[x - 6, x + 6].map((end) => cylinderY(3, from, to, { x: end, z }))));
}

/** An oval chamber, as on the photo of the bare head. */
function chamber(cylinder: number): Solid {
  const depth = headFace + 9;
  const [inlet, exhaust] = [valvePosition('inlet', cylinder), valvePosition('exhaust', cylinder)];
  return hull(
    cylinderY(21, headFace - 1, depth, { x: inlet }),
    cylinderY(18.5, headFace - 1, depth, { x: exhaust }),
    cylinderY(10, headFace - 1, depth, { x: (inlet + exhaust) / 2, z: 20 }),
  );
}

/** The thread of the spark plug, and the well that lets the wrench in. */
function plugHole(cylinder: number): Solid {
  const { position, rotation } = sparkPlugPlacement(cylinder);
  return union(cylinderZ(7.1, -4, 40), cylinderZ(14, 19, 110))
    .rotate([toDegrees(rotation.angle), 0, 0])
    .translate([...position]);
}

export function cylinderHead(): Solid {
  const base = camshaftHeight - headFace;
  const ports = CYLINDERS.flatMap((cylinder) => VALVE_KINDS.map((kind) => valvePosition(kind, cylinder)))
    .map((x) => barSkin([x, headFace + 60, -12], [x, headFace + 34, -74], 21));
  const skin = blend(
    10,
    boxSkin([0, headFace + 24, 0], [HALF_LENGTH, 26, 72], 5),
    boxSkin([0, headFace + 72, -4], [HALF_LENGTH - 6, 50, 44], 6),
    boxSkin([0, headFace + base - 12, 0], [HALF_LENGTH, 14, 56], 4),
    boxSkin([0, headFace + 36, -76], [HALF_LENGTH - 8, 22, 6], 3),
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
        cylinderZ(14, -110, -80, { x, y: headFace + 38 }),
      ),
    ];
  }));

  return casting(skin, [[-200, headFace - 10, -110], [200, camshaftHeight + 10, 90]], CELL).subtract(union(
    boxBetween([-300, 0, -200], [300, headFace, 200]),
    boxBetween([-300, camshaftHeight, -200], [300, 500, 200]),
    boxBetween([-300, 0, -200], [300, 500, -81]),
    ...squareEnds(),
    ...CYLINDERS.flatMap((cylinder) => [chamber(cylinder), plugHole(cylinder)]),
    ...valves,
    // The trough where the camshaft turns, between its five bearings
    ...CYLINDERS.map(cylinderPosition).map((x) => (
      boxBetween([x - 33, camshaftHeight - 24, -34], [x + 33, 500, 34]))),
    cylinderX(facts.camJournalDiameter.value / 2 + 0.4, -300, 190, { y: camshaftHeight }),
    ...HEAD_BOLTS.flatMap((at) => [cylinderY(5.5, 0, 500, at), cylinderY(11, headFace + 50, 500, at)]),
  ));
}

export function headGasket(): Solid {
  const outline = roundedPlate(headFace - deckHeight);
  return outline.subtract(union(
    ...CYLINDERS.map((cylinder) => cylinderY(BORE_RADIUS + 1, -5, 5, { x: cylinderPosition(cylinder) })),
    ...HEAD_BOLTS.map(({ x, z }) => cylinderY(6, -5, 5, { x, z })),
    ...coolantPassages(-5, 5),
  )).translate([0, deckHeight, 0]);
}

function roundedPlate(thickness: number): Solid {
  const corners = [-1, 1].flatMap((dx) => [-1, 1].map((dz) => cylinderY(6, 0, thickness, { x: dx * 180, z: dz * 65 })));
  return hull(...corners);
}

const SHEET = 2;

/** A pressed steel tray, deeper in the middle. */
export function oilSump(): Solid {
  const flange = roundedPlateAt(-4, BLOCK_BOTTOM - 3).subtract(roundedPlateAt(8 + SHEET, BLOCK_BOTTOM - 3));
  const drainPlug = cylinderX(9, 92, 104, { y: -148, z: 20 });
  return union(tray(0).subtract(tray(SHEET)), flange, drainPlug)
    .subtract(boxBetween([-300, BLOCK_BOTTOM - 0.2, -200], [300, 50, 200]));
}

/** The outside of the tray, or its inside once moved in by the thickness of the sheet. */
function tray(inset: number): Solid {
  const shallow = hull(
    roundedPlateAt(8 + inset, BLOCK_BOTTOM - 1),
    roundedBox([-150 + inset, -108 + inset, -78 + inset], [150 - inset, -88, 78 - inset], 6),
  );
  const deep = hull(
    roundedBox([-128 + inset, -110 + inset, -74 + inset], [128 - inset, -88, 74 - inset], 6),
    roundedBox([-96 + inset, -172 + inset, -64 + inset], [96 - inset, -146, 64 - inset], 10),
  );
  return union(shallow, deep);
}

function roundedPlateAt(inset: number, y: number): Solid {
  const corners = [-1, 1].flatMap((dx) => [-1, 1].map((dz) => (
    cylinderY(8, y, y + 3, { x: dx * (HALF_LENGTH - 9 - inset), z: dz * (94 - inset) }))));
  return hull(...corners);
}

/** The pressed steel cover above the camshaft, with its oil filler cap. */
export function camshaftCover(): Solid {
  const top = camshaftHeight + 42;
  function shell(inset: number): Solid {
    return hull(
      roundedBox([-181 + inset, camshaftHeight - 1, -50 + inset], [181 - inset, camshaftHeight + 20, 50 - inset], 0.5),
      roundedBox([-170 + inset, camshaftHeight + 8, -36 + inset], [170 - inset, top - inset, 36 - inset], 12),
    );
  }
  const flange = hull(...[-1, 1].flatMap((dx) => [-1, 1].map((dz) => (
    cylinderY(6, camshaftHeight + 0.3, camshaftHeight + 3.5, { x: dx * 180, z: dz * 50 })))));
  const ribs = [-96, -32, 32, 96].map((x) => cylinderZ(4, -30, 30, { x, y: top - 1.5 }));
  const cap = union(cylinderY(24, top - 4, top + 6, { x: 128 }), cylinderY(20, top + 6, top + 14, { x: 128 }));
  return union(shell(0), flange, ...ribs, cap)
    .subtract(shell(2))
    .subtract(boxBetween([-300, 0, -200], [300, camshaftHeight + 0.3, 200]))
    .subtract(cylinderX(15, -300, -170, { y: camshaftHeight }));
}
