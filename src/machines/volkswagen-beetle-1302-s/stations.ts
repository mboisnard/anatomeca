import { facts } from './facts.ts';

/**
 * Where things stand, for the shapes and for what flows between them. Read on photos and on the sizes that the parts
 * catalogue gives: no document gives them. A bank is seen from its own head, with its middle at x = 0.
 */
type Span = readonly [from: number, to: number];

/** The three main bearings, then the small one behind the gears. */
export const MAINS = { rear: [-119, -97], middle: [-12, 12], front: [95, 121] } as const satisfies Record<string, Span>;
export const END_BEARING: Span = [-189, -174];
/** Outside the shells: the parts catalogue gives 65 mm for the main ones and 51 mm for the small one. */
export const SHELL_RADIUS = { main: 32.5, end: 25.5 };

export const TIMING_GEARS: Span = [-143, -123];
export const DISTRIBUTOR_GEAR: Span = [-166, -148];
/** Half of what a rod takes on its journal, less than the space between two cheeks. */
export const JOURNAL_HALF = 11;

export const CAMSHAFT_Y = -facts.camshaftDrop.value;
export const CAMSHAFT_JOURNAL_RADIUS = 12.5;
/** The camshaft turns the first gear of the oil pump, which turns the one below it. */
export const PUMP = { from: -192, to: -150, bodyRadius: 34, gearRadius: 13.5, y: CAMSHAFT_Y - 13.5 };

/** The seats of the cylinders in the crankcase. Form 1269 gives them for the 1200. */
export const CYLINDER_SEAT = 100;
export const SPIGOT_RADIUS = { foot: 45, head: 47 };
/** The four studs of a cylinder: along the engine, then up. */
export const STUD = { along: 40.4, up: 38, radius: 4 };
/** The sides of the fins are cut flat, or two neighbours would touch. */
export const FIN = { radius: 62, flat: 55.5 };
/** Along a cylinder, from the axis of the crankshaft. Their count comes from a photo of an engine of 1945. */
export const FINS = { count: 14, first: 106.6, pitch: 6.6, thick: 2.2 };
/** A pushrod: its round ends, and the hole where the oil goes up. */
export const ROD = { radius: 4.5, bore: 2.2 };

/** The ribbed bottom of the crankcase. */
export const SUMP = { floor: -170, bottom: -177, halfWidth: 122 };
/** The round plate under the strainer. */
export const STRAINER = { x: -30, radius: 50 };

/** The shaft that turns the distributor stands on the left of the crankshaft, and leans to the left. */
export const DISTRIBUTOR = { x: -157, z: -39, seat: 112, stemRadius: 13.5, lean: (18 * Math.PI) / 180 };
/** The stand that carries the generator: its foot on the crankcase. */
export const STAND = { from: -184, to: -112, inner: 34, outer: 98, foot: 98 };
export const FRONT_SEAL = { from: 120.8, to: 131, outer: 45 };

/** The rocker box: its floor, the face that its cover presses, and the far side of the cover. */
export const ROCKER_BOX = { floor: 287, bottom: 293.6, face: 325.4, end: 378, halfLength: 118, top: 14, foot: -106 };
/** Where the rockers of a bank are, from the axis of the valve to that of the rod. */
export const ROCKER_ASIDE = facts.bankOffset.value / 2;
export const SPRING = { below: 6.5, length: 33 };

/** The fan and its housing. */
export const FAN = { back: -33, front: 36, radius: facts.fanDiameter.value / 2 };
export const HOUSING = { half: 42, wall: 1.6 };
/** The fan turns on one end of the shaft of the generator, the pulley on the other. */
export const GENERATOR = { rear: -186, front: -47, radius: 52.5 };
export const BELT_PLANE = -212;
/** The oil cooler stands on the crankcase, in a box in front of the fan housing. */
export const COOLER = { from: 52, to: 98, outer: -146, inner: -54, foot: 100, top: 268 };
export const COOLER_BOX = { to: 110, outer: -154, inner: -46, foot: 104, top: 330 };

/** The intake pipe runs behind the fan housing, and carries the carburettor. */
export const INTAKE = { x: -70, y: 153, outer: 17, bore: 14.5, ends: 196 };
export const CARBURETTOR = { x: -70, z: -8, foot: 243, mouth: 338, bore: 17 };
export const FUEL_PUMP = { x: -152, z: 8, foot: 98 };
export const MUFFLER = { x: -262, y: -142, radius: 54, halfLength: 190 };

/** What covers the cylinders of a bank, seen from its head: open on the leg of the fan housing. */
export const JACKET = {
  half: 134,
  narrow: 113.4,
  step: 202,
  wall: 1.4,
  inner: 104.2,
  outer: 251,
  top: 76,
  leg: 100,
  skirt: -40,
};
/** Where the oil goes in and out of the cooler. */
export const COOLER_OIL = { in: 62, out: 88, z: -76 };
/** From the filler, through the stand of the generator, to the crankcase. */
export const FILLER = { x: -134, z: 56, radius: 9 };

/** Where the electrodes of a spark plug are, seen from its head, and how far it leans from the axis of its cylinder. */
export const PLUG = { x: facts.cylinderSpacing.value / 2 + 2, y: 17, z: 222, lean: Math.PI / 4 };
