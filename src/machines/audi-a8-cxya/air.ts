import type { Vector } from '../../core/vector.ts';
import { bankMiddle, bankOf, cylinderPosition, headFace, inBank, sideOf, type Bank } from './layout.ts';
import { besideTurbo, compressorOutlet, TURBO } from './turbochargers.ts';

/**
 * The way of the air outside the turbochargers, read on the figures of p. 69 to 71 of the course. They are views at an
 * angle: they give what follows what, and roughly where. Two coolers stand in the front corners of the car.
 */
export const PIPE = { suction: 24, trunk: 29, charge: 23, cold: 27, runner: 17 };

/** Where the cooler of a bank stands: its middle, then half its size. */
export const COOLER = { center: { x: -345, y: 60, z: 445 }, half: { x: 32, y: 112, z: 98 }, tank: 26, mouth: 104 };

function onSide(bank: Bank, [x, y, z]: Vector): Vector {
  return [x, y, sideOf(bank) * z];
}

/** From the air cleaner, which is not drawn, to the turbocharger of the right bank, then to that of the left one. */
export const SUCTION = {
  trunk: [[-322, 452, -236], [-322, 416, -232], [-312, 388, -204], [-292, 372, -160], [-268, 364, -124]],
  right: [[-268, 364, -124], [-226, 364, -88], [-182, 367, -68], besideTurbo('right', [TURBO.inlet.x, 0, 0])],
  left: [
    [-268, 364, -124],
    [-262, 360, -70],
    [-262, 359, -10],
    [-240, 360, 40],
    [-184, 365, 61],
    besideTurbo('left', [TURBO.inlet.x, 0, 0]),
  ],
} as const satisfies Record<string, readonly Vector[]>;

/** From the outlet of a compressor, through its damper, to the top of the cooler. */
export function chargePipe(bank: Bank): Vector[] {
  const { center, half, tank, mouth } = COOLER;
  const [x, y, z] = compressorOutlet(bank);
  // It leaves and arrives square to the flanges
  return [
    [x, y, z],
    [x - 14, y, z],
    onSide(bank, [-212, 298, 68]),
    onSide(bank, [-240, 290, 96]),
    onSide(bank, [-262, 276, 150]),
    onSide(bank, [-284, 252, 214]),
    onSide(bank, [-320, 214, 280]),
    onSide(bank, [center.x, center.y + half.y + tank / 2 + 2, center.z - mouth - 22]),
    onSide(bank, [center.x, center.y + half.y + tank / 2, center.z - mouth]),
  ];
}
/** The damper is the wider part of the pipe, between these two of its points. */
export const DAMPER = { from: 3, to: 5, radius: 44 };
/** It joins both outlets, right after the compressors. */
export const CONNECTING_PIPE = {
  from: onSide('right', [-228, 293, 84]),
  to: onSide('left', [-228, 293, 84]),
  radius: 17,
};

/** The middle of an inlet port on the outer side of a head, from the crankshaft and from the axis of the cylinder. */
export const INLET_PORT = { up: headFace + 57, out: 88, along: 13, radius: 15 };
/** The chamber that feeds the four cylinders of a bank, along the engine. */
export const PLENUM = { up: INLET_PORT.up - 24, out: INLET_PORT.out + 84, radius: 31, from: -152, to: 156 };
/** In front of it, with its plate in the middle. */
export const THROTTLE = { from: -214, to: -166, plate: -188, radius: 34 };

function besidePlenum(bank: Bank, x: number): Vector {
  return inBank(bank, [x + bankMiddle(bank), PLENUM.up, PLENUM.out]);
}

/** From the foot of the cooler up to the throttle. */
export function coldPipe(bank: Bank): Vector[] {
  const { center, half, tank, mouth } = COOLER;
  const [x, y, z] = besidePlenum('left', THROTTLE.from);
  return [
    onSide(bank, [center.x, center.y - half.y - tank / 2, center.z - mouth]),
    onSide(bank, [center.x, center.y - half.y - tank / 2 + 4, center.z - mouth - 26]),
    onSide(bank, [-330, y - 62, z + 6]),
    onSide(bank, [-292, y - 14, z]),
    [besidePlenum(bank, THROTTLE.from)[0] - 26, y, onSide(bank, [x, y, z])[2]],
    besidePlenum(bank, THROTTLE.from),
  ];
}

/** Down through the cooler. */
export function throughCooler(bank: Bank): Vector[] {
  const { center, half, tank } = COOLER;
  return [
    onSide(bank, [center.x, center.y + half.y + tank / 2, center.z - half.z + 26]),
    onSide(bank, [center.x, center.y + half.y, center.z - 18]),
    onSide(bank, [center.x, center.y, center.z]),
    onSide(bank, [center.x, center.y - half.y, center.z - 18]),
  ];
}

/** From the chamber of the manifold to the face of the head. */
export function inletRunner(cylinder: number): Vector[] {
  const bank = bankOf(cylinder);
  const x = cylinderPosition(cylinder);
  return [
    inBank(bank, [x, PLENUM.up, PLENUM.out]),
    inBank(bank, [x, PLENUM.up + 34, PLENUM.out - 12]),
    inBank(bank, [x, INLET_PORT.up + 10, INLET_PORT.out + 44]),
    inBank(bank, [x, INLET_PORT.up + 3, INLET_PORT.out + 18]),
    inBank(bank, [x, INLET_PORT.up, INLET_PORT.out]),
  ];
}

/** From the throttle to the runner of a cylinder. */
export function alongPlenum(cylinder: number): Vector[] {
  const bank = bankOf(cylinder);
  return [besidePlenum(bank, THROTTLE.from), besidePlenum(bank, THROTTLE.to), ...inletRunner(cylinder)];
}
