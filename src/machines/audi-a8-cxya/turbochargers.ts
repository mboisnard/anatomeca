import { toRadians } from '../../core/angle.ts';
import type { Placement } from '../../core/machine.ts';
import type { Vector } from '../../core/vector.ts';
import { facts } from './facts.ts';
import { bankMiddle, headFace, inBank, sideOf, type Bank } from './layout.ts';

/**
 * The two turbochargers stand between the banks, each above the exhaust manifold of its own bank. Lengths along the
 * engine are measured on the section of p. 75 of the course, at the scale of the cylinders, from the middle of a bank.
 */
export const TURBO = {
  /** Ends of the housing of the compressor: where the air comes in, and where it leaves. */
  inlet: { x: -115, radius: 24 },
  outlet: { x: -170, radius: 23 },
  compressor: { from: -51, to: -27, radius: facts.compressorDiameter.value / 2 },
  turbine: { from: 19, to: 58, radius: facts.turbineDiameter.value / 2 },
  /** The middles of the two channels around the turbine. */
  scrolls: [36, 59],
  /** Where the exhaust leaves for the catalytic converter. */
  exit: { x: 131, radius: 64, outwards: 18 },
  /** The place of its shaft, on the left bank. */
  axis: { y: facts.turbochargerHeight.value, z: facts.turbochargerOffset.value },
  /** Where it stands on its manifold: along the engine, then down from its axis. */
  foot: { x: 56, below: 62, radius: 41 },
} as const;

/** From the manifold to the axis, each of them leans towards the middle of the engine. Read on the figure of p. 74. */
const LEAN = toRadians(23);
export const turbochargerLean = -LEAN;

/** A point from the axis of a turbocharger: along the engine, away from its manifold, then away from the other one. */
export function besideTurbo(bank: Bank, [x, away, outwards]: Vector): Vector {
  return [
    x + bankMiddle(bank),
    TURBO.axis.y + away * Math.cos(LEAN) + outwards * Math.sin(LEAN),
    sideOf(bank) * (TURBO.axis.z - away * Math.sin(LEAN) + outwards * Math.cos(LEAN)),
  ];
}

/** No document gives their speed. Three turns for one of the crankshaft: the eye can still follow them. */
const TURNS = 3;

/**
 * They turn in opposite directions, as p. 74 says. The outlet of the compressors shows which way: the one of bank 1 as
 * the crankshaft.
 */
export function turbochargerShaft(bank: Bank, driveAngle: number): Placement {
  return {
    position: besideTurbo(bank, [0, 0, 0]),
    rotation: { axis: [1, 0, 0], angle: -sideOf(bank) * TURNS * driveAngle },
  };
}

/** The middle of an exhaust port on the inner side of a head, from the axis of the crankshaft and of its cylinder. */
export const EXHAUST_PORT = { up: headFace + 41, out: -80, along: 9, radius: 13 };

/** The way of the exhaust from the head to its turbocharger. The two halves of the manifold never meet. */
const HEADER = { up: EXHAUST_PORT.up + 6, out: EXHAUST_PORT.out - 45 };
const PORTS = [-1.5, -0.5, 0.5, 1.5].map((step) => step * facts.cylinderSpacing.value);
/** From the middle of the foot to that of each channel, along the engine. */
const APART = 14;
const [FIRST = 0, SECOND = 0, THIRD = 0, FOURTH = 0] = PORTS;

function onHeader(bank: Bank, x: number, rise = 0): Vector {
  return inBank(bank, [x + bankMiddle(bank), HEADER.up + rise, HEADER.out]);
}

function atPort(bank: Bank, x: number, away = 0): Vector {
  return inBank(bank, [x + bankMiddle(bank), EXHAUST_PORT.up, EXHAUST_PORT.out - away]);
}

/** Through the foot of the turbocharger, on one side or the other of the wall between the channels. */
function throughFoot(bank: Bank, side: -1 | 1, above: number): Vector {
  return besideTurbo(bank, [TURBO.foot.x + side * APART, -TURBO.foot.below + above, 0]);
}

/** From the port of a cylinder to the foot of the turbocharger, by its rank in the row. */
export function exhaustRunner(bank: Bank, rank: number): Vector[] {
  const side = rank < 2 ? -1 : 1;
  const x = PORTS[rank] ?? NaN;
  const start = [atPort(bank, x), atPort(bank, x, 18)];
  const end = [throughFoot(bank, side, -14), throughFoot(bank, side, 0)];
  const between: Record<number, Vector[]> = {
    0: [onHeader(bank, FIRST + 22), onHeader(bank, SECOND), onHeader(bank, THIRD - 40, 2)],
    1: [onHeader(bank, SECOND + 18), onHeader(bank, THIRD - 40, 2)],
    2: [onHeader(bank, THIRD + 18)],
    3: [onHeader(bank, FOURTH - 20, -5), onHeader(bank, FOURTH - 48, -1)],
  };
  return [...start, ...between[rank] ?? [], ...end];
}

/** A point around the shaft: along the engine, how far from the axis, then the angle from the middle of the engine. */
function aroundShaft(bank: Bank, [x, distance, degrees]: Vector): Vector {
  const angle = toRadians(degrees);
  return besideTurbo(bank, [x, distance * Math.sin(angle), -distance * Math.cos(angle)]);
}

/** From the foot, around the turbine in one of the two channels, into its blades, then out to the rear. */
export function throughTurbine(bank: Bank, side: -1 | 1): Vector[] {
  const [front, rear] = TURBO.scrolls;
  const x = side < 0 ? front : rear;
  const throat = side < 0 ? front + 6 : rear - 7;
  const around = [268, 225, 180, 135, 90, 50].map((degrees) => aroundShaft(bank, [x, SCROLL.turbine, degrees]));
  return [
    throughFoot(bank, side, 5),
    ...around,
    aroundShaft(bank, [throat, 38, 15]),
    aroundShaft(bank, [throat + 1, 25, -15]),
    aroundShaft(bank, [TURBO.turbine.to, 19, -60]),
    besideTurbo(bank, [TURBO.exit.x - 20, 0, 18]),
    besideTurbo(bank, [TURBO.exit.x, 0, TURBO.exit.outwards]),
  ];
}
/** From the axis to the middle of the channels around each wheel. */
export const SCROLL = { turbine: 45, compressor: 47 };

/** The outlet of a compressor, below its inlet and closer to the middle of the engine. */
export function compressorOutlet(bank: Bank, x: number = TURBO.outlet.x): Vector {
  return besideTurbo(bank, [x, -60, -22]);
}

/** Through the blades of the compressor, then around it in the channel that grows, down to the outlet. */
export function throughCompressor(bank: Bank): Vector[] {
  const { from, to } = TURBO.compressor;
  const around = [210, 180, 135, 90, 45, 0].map(
    (degrees) => aroundShaft(bank, [SCROLL_PLANE, SCROLL.compressor, degrees]),
  );
  return [
    besideTurbo(bank, [TURBO.inlet.x, 0, 0]),
    aroundShaft(bank, [from - 14, 9, 290]),
    aroundShaft(bank, [from, 14, 285]),
    aroundShaft(bank, [to - 8, 21, 275]),
    aroundShaft(bank, [DIFFUSER - 0.4, 28, 265]),
    aroundShaft(bank, [DIFFUSER, 35, 255]),
    aroundShaft(bank, [DIFFUSER, 42, 245]),
    aroundShaft(bank, [DIFFUSER - 7, 47, 228]),
    ...around,
    ...compressorNeck(bank),
  ];
}
/** Between the blades and this channel, a narrow gap all around: its middle, along the engine. */
const DIFFUSER = -29.6;
/** The plane of the channel around the compressor. */
export const SCROLL_PLANE = -47;

/** From the end of that channel to the outlet, which looks to the front. */
export function compressorNeck(bank: Bank): Vector[] {
  return [
    besideTurbo(bank, [SCROLL_PLANE - 6, -28, -SCROLL.compressor + 1]),
    besideTurbo(bank, [SCROLL_PLANE - 40, -56, -30]),
    compressorOutlet(bank, TURBO.outlet.x + 40),
    compressorOutlet(bank),
  ];
}
