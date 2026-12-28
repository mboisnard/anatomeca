import type { Vector } from '../../core/vector.ts';
import { INLET_PORT } from './air.ts';
import { facts } from './facts.ts';
import { bankOf, cylinderPosition, headFace, inBank, valvePosition, type Valve, type ValveKind } from './layout.ts';
import { EXHAUST_PORT } from './turbochargers.ts';
import { fromTip } from './valve-gear.ts';

/** Where the gases go through a head. The two valves of a kind share one port, that opens on the side of the head. */
export const PORTS = { inlet: INLET_PORT, exhaust: EXHAUST_PORT };
const LENGTHS = { inlet: facts.inletValveLength.value, exhaust: facts.exhaustValveLength.value };
/** How much a port goes down on its way into the head. */
const SLOPE = { inlet: 0.5, exhaust: 0.2 };

type OnBank = readonly [up: number, out: number];

/** The middle of a port, this far inside the head. */
export function inPort(kind: ValveKind, distance: number): OnBank {
  const { up, out } = PORTS[kind];
  return [up - distance * SLOPE[kind], out - Math.sign(out) * distance];
}

/** Along the axis of a valve, from the face of its head. */
export function aboveValve(kind: ValveKind, height: number): OnBank {
  return fromTip(kind, height - LENGTHS[kind]);
}

/** From the face of the head down past one valve, and into the cylinder. */
export function throughPort(valve: Valve): Vector[] {
  const { kind, cylinder, end } = valve;
  const [bank, middle, x] = [bankOf(cylinder), cylinderPosition(cylinder), valvePosition(valve)];
  const inside = middle + end * PORTS[kind].along;
  return [
    inBank(bank, [inside, ...inPort(kind, 0)]),
    inBank(bank, [inside, ...inPort(kind, 26)]),
    inBank(bank, [x, ...aboveValve(kind, 20)]),
    // Beside the head of the open valve
    inBank(bank, [x + end * -5, ...aboveValve(kind, 2)]),
    inBank(bank, [x + end * -8, ...aboveValve(kind, -14)]),
    inBank(bank, [(x + middle) / 2, headFace - 40, 0]),
  ];
}
