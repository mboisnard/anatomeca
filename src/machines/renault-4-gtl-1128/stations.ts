import { toRadians } from '../../core/angle.ts';
import { facts } from './facts.ts';

/**
 * Where the parts stand, for the shapes and for what flows between them. Read on photos of this engine taken apart, and
 * on those of the FIA form: no document gives these numbers. All are in millimetres, from the origin of the machine.
 */
type Span = readonly [from: number, to: number];

/** The two milled ends of the block. */
export const CHAIN_END = -185;
export const FLYWHEEL_END = 190;
/** Five bearings, between the cylinders and at both ends. */
export const MAINS = [-2, -1, 0, 1, 2].map((bay) => bay * facts.cylinderSpacing.value);

/** The middle of the chain, in front of the block, and the inside of its cover. */
export const CHAIN_PLANE = -196;
export const COVER_INSIDE = -212;

export const FLYWHEEL: Span = [203, 230.5];

/** The camshaft: four bearings, a wheel in the middle, and a pulley past the flywheel. */
export const CAM_JOURNALS = [
  { x: -170, radius: facts.largeCamJournal.value / 2 },
  { x: -43, radius: facts.largeCamJournal.value / 2 },
  { x: 43, radius: facts.largeCamJournal.value / 2 },
  { x: 172, radius: facts.smallCamJournal.value / 2 },
] as const;
export const CAM_JOURNAL_HALF = 8;
export const BELT_PLANE = 268;

/** The pit where the tappets slide, along the block: open at the top, under the head. */
export const PIT = { from: -168, to: 168, inner: 53.5, outer: 80, floor: 166 };

/** The liners stand on a ledge of the block. Above it, the coolant is all around them. */
export const LINER = { seat: 100, foot: 72, spigot: 37.6, collar: 186 };
/** The hollow around the liners, up to the top of the block. */
export const JACKET = { floor: 108, radius: facts.linerDiameter.value / 2 + 4 };

/** Ten bolts hold the head. */
export const HEAD_BOLTS = [-168.7, -85.6, 0, 85.6, 168.7].flatMap((x) => [-39.8, 45.7].map((z) => ({ x, z })));

/** The milled side of the head that carries the manifold, and the other one, with the spark plugs. */
export const MANIFOLD_FACE = -70;
export const PLUG_SIDE = 82;
/** The two ends of the head. */
export const HEAD_END = 183;
/** Where the electrodes are: from the axis of the cylinder, then up from the joint face of the head. */
export const PLUG = { z: 25, up: 10 };

/** The six screws of the water pump, across the end of the head then up from its joint face. */
export const PUMP_SCREWS = [[-61, 55], [-20, 57], [-61, 10], [-18, 10], [28, 10], [66, 30]] as const;
/** How far they go into the head. */
export const PUMP_SCREW_DEPTH = 6;

/** The passages of the coolant in the corners of the joint face of the head. */
export const CORNER_PORT = { x: 154, halfLength: 18, from: -65, to: -51 };

/** The holes of the gasket between two cylinders, where the coolant goes up from the block to the head. */
export const RISERS = [-1, 0, 1].map((bay) => ({ x: bay * facts.cylinderSpacing.value, right: 28.4, left: -26 }));
export const RISER_RADIUS = 3.6;
/** In the head, what the coolant fills is reduced to one channel, and to the bores that lead to it. */
export const COOLANT = { z: 20, up: 36, radius: 7, cross: 9 };
/** Two windows in the end of the head face those of the water pump: from the joint face up, then across. */
export const WINDOWS = {
  fromPump: { up: [16, 30], z: [CORNER_PORT.from, CORNER_PORT.to] },
  toPump: { up: [29, 43], z: [-32, 24] },
} as const;

/** Where its wheel turns, then its two large pipes, for the hoses of the radiator: their inner ends and their lean. */
export const PUMP = {
  wheel: HEAD_END + 9,
  inlet: { x: HEAD_END + 19, y: facts.waterPumpHeight.value - 12, z: 47, lean: toRadians(38) },
  outlet: { x: HEAD_END + 23, y: facts.blockHeight.value + 57.2, z: -42, lean: toRadians(-140) },
};

/** The floor on which the valve springs stand, along the stem from its end. */
export const SPRING = { seat: 38.5, length: 32, retainer: 6.5 };
/** The two ends of the shaft of the rockers, and the four stands that hold it. */
export const ROCKER_SHAFT_END = 176;
export const ROCKER_STANDS = [-127.5, -42.5, 42.5, 127.5];
/** Where the stands rest in the head, above its joint face. */
export const STAND_FOOT = 62;

/**
 * The cover of the chain, seen from the chain: its screws in the block, with z then y. The seventh and the eighth are
 * studs with a nut.
 */
export const COVER_SCREWS = [
  [84, 9],
  [114, 55],
  [146, 101],
  [145, 156],
  [105, 194],
  [53.5, 194],
  [21.5, 172],
  [-24, 120],
  [-65.5, 73],
  [-69.5, 8.5],
] as const;
/** What pushes the chain: the body, the axis of its plunger and its two screws. */
export const TENSIONER = {
  z: [-52, -14],
  y: [36, 76],
  plunger: 60,
  screws: [[-41, 43], [-22, 67]],
} as const;

/** The screws of the sump, along x then z, in the order of its edge. The last ones stand at the flywheel. */
export const SUMP_SCREWS = [
  [180, -70],
  [137.6, -93],
  [72, -93],
  [6.8, -93],
  [-58.6, -93],
  [-122.5, -93],
  [-174, -70],
  [-174, 68],
  [-104, 82.7],
  [-50, 109],
  [6.5, 126.5],
  [61, 100],
  [120, 85],
  [180, 68],
] as const;

/** The walls of the sump go down inside its screws. They bulge where the rods come close. */
export const SUMP_WALL = [
  [FLYWHEEL_END - 1, -63],
  [137.6, -86],
  [-122.5, -86],
  [CHAIN_END, -63],
  [CHAIN_END, 61],
  [-154, 76],
  [-128, 78],
  [-104, 78],
  [-50, 102],
  [6.5, 120],
  [61, 93],
  [120, 79],
  [142, 78],
  [FLYWHEEL_END - 1, 61],
] as const;

/** The oil pump hangs from the block: three screws, along x then z, and the height of its lower cover. */
export const OIL_PUMP = {
  screws: [[7, 109], [-19, 91], [34, 88]],
  gears: [-74, -52],
  shaft: 5.5,
  /** Between the two gears, and how many teeth each has: counted on a photo of the pump taken apart. */
  spacing: 28,
  teeth: 11,
} as const;
/** The round strainer that hangs near the bottom of the sump, under the crankshaft. */
export const STRAINER = { x: -4, z: 6, radius: 47, top: -92 } as const;

/** The milled seat of the distributor, along its shaft. */
export const DISTRIBUTOR_SEAT = 203;
/** The stud beside it, on the side of the chain. */
export const CLAMP_STUD = { x: -29 };
/** What passes down through the block to the gear, then to the pump. */
export const DISTRIBUTOR_BORE = { gear: 13.6, shaft: 8, step: 108 };

/** Where the filter is screwed, on the side of the block. */
export const OIL_FILTER = { x: -65, y: 90, face: 121 };
/** The petrol pump, that a lobe of the camshaft works. */
export const FUEL_PUMP = { x: 125, y: 122, face: 114 };
