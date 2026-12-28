import { sparkAt } from '../../core/mechanisms/four-stroke.ts';
import type { MachineState } from '../../core/state.ts';
import type { Flash, Flow } from '../../core/story.ts';
import { alongPlenum, chargePipe, coldPipe, SUCTION, throughCooler } from './air.ts';
import { facts } from './facts.ts';
import { bankOf, BANKS, CYLINDERS, ROWS, valvesOf, type Valve, type ValveKind } from './layout.ts';
import { cylinderAngle } from './motion.ts';
import type { PartId } from './parts.ts';
import { throughPort } from './ports.ts';
import { strokeOf, valveLift } from './shut-off.ts';
import { exhaustRunner, throughCompressor, throughTurbine } from './turbochargers.ts';
import { inWell, PLUG } from './wells.ts';

function amountOf(kind: ValveKind, cylinder: number): Flow['amountAt'] {
  return (state) => valveLift(kind, cylinder, state) / facts.valveLift.value;
}

/** What the turbochargers move never stops: four cylinders of a bank take turns, or two. */
function flowing(): number {
  return 0.8;
}

/** From the air cleaner to the blades of each compressor. */
export const drawnIn = BANKS.map((bank): Flow<PartId> => ({
  tone: 'air',
  path: [...SUCTION.trunk.slice(0, -1), ...SUCTION[bank]],
  radius: 15,
  amountAt: flowing,
}));

/** Squeezed, and hot: around the compressor, then to the cooler. */
export const squeezed = BANKS.map((bank): Flow<PartId> => ({
  tone: 'squeezed',
  path: [...throughCompressor(bank), ...chargePipe(bank).slice(1)],
  radius: 11,
  amountAt: flowing,
}));

/** Through the cooler, up to the throttle. */
export const cooled = BANKS.map((bank): Flow<PartId> => ({
  tone: 'air',
  path: [...throughCooler(bank), ...coldPipe(bank)],
  radius: 14,
  amountAt: flowing,
}));

function inwards(valve: Valve): Flow<PartId> {
  const { cylinder } = valve;
  return {
    tone: 'air',
    path: [...alongPlenum(cylinder), ...throughPort(valve).slice(1)],
    radius: 9,
    amountAt: amountOf('inlet', cylinder),
  };
}

/** From a valve to its half of the manifold, around the turbine in the channel of this half, then out. */
function outwards(valve: Valve): Flow<PartId> {
  const { cylinder } = valve;
  const bank = bankOf(cylinder);
  const rank = ROWS[bank].indexOf(cylinder);
  return {
    tone: 'spent',
    path: [
      ...throughPort(valve).reverse().slice(0, -1),
      ...exhaustRunner(bank, rank),
      ...throughTurbine(bank, rank < 2 ? -1 : 1),
    ],
    radius: 8,
    amountAt: amountOf('exhaust', cylinder),
  };
}

export const intoCylinders = valvesOf('inlet').map(inwards);
export const exhaust = valvesOf('exhaust').map(outwards);

export const flows: readonly Flow[] = [...drawnIn, ...squeezed, ...cooled, ...intoCylinders, ...exhaust];

/** A cylinder that is shut off gets no spark. */
function sparkOf(cylinder: number, state: MachineState): number {
  if (strokeOf(cylinder, state) === 'sealed') return 0;
  return sparkAt(cylinderAngle(cylinder, state.driveAngle));
}

export const sparks: readonly Flash[] = CYLINDERS.map((cylinder) => ({
  position: inWell(PLUG, cylinder).position ?? [0, 0, 0],
  radius: 26,
  brightnessAt: (state) => sparkOf(cylinder, state),
}));
