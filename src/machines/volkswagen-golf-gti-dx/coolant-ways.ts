import type { Bore } from '../../core/liquids.ts';
import type { Vector } from '../../core/vector.ts';
import { facts } from './facts.ts';
import { coolantPump, cylinderPosition, CYLINDERS, deckHeight, headFace } from './layout.ts';

/**
 * Where the coolant passes, for the shapes and for what flows inside them.
 *
 * "Section": the drawings of the related 1.5 litre diesel engine, p. 185 and 186 of the report by Volkswagen, at the
 * scale of its stroke. "Photo D": the front of this engine in the FIA form, at the scale of its spark plugs. "Photo F":
 * its bare head. What none of them shows takes the shortest way, and the texts of the parts say so.
 */
const BORE = facts.bore.value / 2;

/**
 * Section: a jacket of about 8 mm goes around the row of cylinders. It reaches lower at the back, where nothing is in
 * its way. The slots of photo F open on it.
 */
export const JACKET = {
  inside: BORE + 5,
  outside: BORE + 12.5,
  /** At both ends of the block, less than this from the middle. */
  end: 181.5,
  back: deckHeight - 142,
  front: deckHeight - 81,
  top: deckHeight - 8,
};
const MIDDLE = (JACKET.inside + JACKET.outside) / 2;

/** A point in the middle of the jacket, seen from the axis of a cylinder: 0° is the front, 90° the flywheel. */
export function inJacket(cylinder: number, degrees: number, y: number): Vector {
  const angle = (degrees * Math.PI) / 180;
  const x = cylinderPosition(cylinder) + MIDDLE * Math.sin(angle);
  const limit = (JACKET.end + cylinderPosition(CYLINDERS.length) + JACKET.inside) / 2;
  return [Math.min(limit, Math.max(-limit, x)), y, MIDDLE * Math.cos(angle)];
}

/** One of the slots that lead from the block to the head. */
export interface Slot {
  cylinder: number;
  /** Towards the flywheel, or towards the belt. */
  side: number;
  /** In front of the cylinder, or behind it. */
  depth: number;
}

/** Photo F. Two of them are missing at the front, where the oil passes. */
export const SLOTS: readonly Slot[] = CYLINDERS.flatMap((cylinder) => [-1, 1].flatMap((side) => [-1, 1].map((depth) => (
  { cylinder, side, depth })))).filter(({ cylinder, side, depth }) => depth < 0 || side > 0 || cylinder % 2 !== 0);

/** Section: an opening at the front of the block, on the belt side. The pump is bolted there. */
export const INLET = { x: -147, y: 126 };
export const blockInlet: Bore = {
  through: [[INLET.x, INLET.y, 110], [INLET.x, INLET.y, 60], [INLET.x - 3, 146, 50]],
  radius: 6,
};
/** A point given from the axis of the pump, at the belt that drives it. */
export function onPump([x, y, z]: Vector): Vector {
  return [coolantPump[0] + x, coolantPump[1] + y, coolantPump[2] + z];
}
/** From the chamber of the pump up to the block, from the axis of the pump. Photo D shows an arm, not its inside. */
export const pumpOutlet: Bore = {
  through: [[75, 44, -8], [82, 85, -21], [85, 131, -27], [85, 131, -45]],
  radius: 8,
};
/** Photo D: two pipes of the pump, from its axis. The hose comes to the upper one, the radiator feeds the lower one. */
export const PUMP_PIPES = { bypass: { y: 42, z: 4, end: 168 }, radiator: { y: -48, z: 4, end: 174 } };

/** Section: the coolant surrounds the guides of the valves. One channel stands for all this space. */
export const HEAD_CHANNEL = { y: headFace + 46, z: 19, end: 172 };
export const headChannel: Bore = {
  through: [[-HEAD_CHANNEL.end, HEAD_CHANNEL.y, HEAD_CHANNEL.z], [HEAD_CHANNEL.end, HEAD_CHANNEL.y, HEAD_CHANNEL.z]],
  radius: 8,
};
export const frontRisers = SLOTS.filter(({ depth }) => depth > 0).map(({ cylinder, side }): Bore => {
  const x = cylinderPosition(cylinder);
  return {
    through: [[x + side * 24, headFace + 6, 45], [x + side * 27, HEAD_CHANNEL.y, HEAD_CHANNEL.z]],
    radius: 3,
  };
});
/** From the slots behind, between the valves of two cylinders. */
export const backRisers = CYLINDERS.slice(0, -1).map((cylinder): Bore => {
  const x = cylinderPosition(cylinder) + facts.boreSpacing.value / 2;
  return {
    through: [
      [x - 21, headFace + 8, -45],
      [x - 9, headFace + 18, -30],
      [x, headFace + 21, -15],
      [x, HEAD_CHANNEL.y, HEAD_CHANNEL.z],
    ],
    radius: 4,
  };
});

/** Photo D: a flange between the third and the fourth cylinder, where a hose starts and where the radiator is fed. */
export const OUTLET = { x: 94, y: headFace + 53, face: 64, middle: 114, end: 130 };
export const headOutlet: Bore = {
  through: [
    // It goes around the bolt of the head, away from the bore that brings the oil up
    [OUTLET.x - 24, HEAD_CHANNEL.y, HEAD_CHANNEL.z],
    [OUTLET.x - 24, OUTLET.y - 2, 45],
    [OUTLET.x, OUTLET.y, OUTLET.face - 1],
    [OUTLET.x, OUTLET.y, OUTLET.face + 2],
  ],
  radius: 6.5,
};
/** Photo D: the way of the hose, from the flange to the pump. Its depth is estimated. */
export const HOSE: readonly Vector[] = [
  [OUTLET.x - 28, OUTLET.y, OUTLET.middle],
  [OUTLET.x - 50, OUTLET.y, OUTLET.middle],
  [10, OUTLET.y - 16, 118],
  [-8, OUTLET.y - 60, 130],
  [-12, 130, 146],
  [-15, 85, 150],
  onPump([PUMP_PIPES.bypass.end + 27, 52, 4]),
  ...[8, -2, -14].map((past) => onPump([PUMP_PIPES.bypass.end + past, PUMP_PIPES.bypass.y, PUMP_PIPES.bypass.z])),
];
