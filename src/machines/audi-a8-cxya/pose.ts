import type { Placement, Pose } from '../../core/machine.ts';
import { facing } from '../../core/mechanisms/bank.ts';
import { chainLinks } from '../../core/mechanisms/chain.ts';
import type { MachineState } from '../../core/state.ts';
import type { Vector } from '../../core/vector.ts';
import { COOLER, PLENUM, THROTTLE } from './air.ts';
import {
  chainPlanes,
  intermediateShaft,
  oilPump,
  oilPumpChain,
  oilPumpPlane,
  sprocketRadius,
  timingChains,
} from './chain-drive.ts';
import { pumpTappet, PUMP_CAM } from './fuel.ts';
import {
  bankLean,
  bankMiddle,
  BANKS,
  BEARINGS,
  camshaft,
  camshaftAxis,
  CYLINDERS,
  onBank,
  sideOf,
  VALVE_KINDS,
  valvesOf,
  type Bank,
  type ValveKind,
} from './layout.ts';
import { camshaftAngle, connectingRod, intermediateGearAngle, oilPumpAngle, piston } from './motion.ts';
import type { PartId } from './parts.ts';
import { besideTurbo, turbochargerLean, turbochargerShaft } from './turbochargers.ts';
import {
  actuatorPlacement,
  camsPlacement,
  FIXED,
  openedValve,
  pinPlacements,
  rockerPlacement,
  SLIDING,
  squeezedSpring,
  supportPlacement,
} from './valve-gear.ts';
import { INJECTOR, inWell, PLUG, PUMP_SEAT, railPlacement } from './wells.ts';

const VALVES = VALVE_KINDS.flatMap(valvesOf);
const [, EXHAUST_OUT] = camshaftAxis('exhaust');
/** The first gap of each wheel is where a pin of its chain is. The chains meet the camshafts in another order. */
const PINS: Readonly<Record<Bank, Readonly<Record<ValveKind, number>>>> = {
  right: pinsOf('right', ['inlet', 'exhaust']),
  left: pinsOf('left', ['exhaust', 'inlet']),
};
const [, OIL_PUMP_PIN = NaN] = oilPumpChain.pins;

function pinsOf(bank: Bank, order: readonly [ValveKind, ValveKind]): Record<ValveKind, number> {
  const [, first = NaN, second = NaN] = timingChains[bank].pins;
  const pins = { inlet: first, exhaust: first };
  pins[order[1]] = second;
  return pins;
}

/** What stands still, but comes in several copies. */
const STILL = {
  'main-bearing-shells': BEARINGS.map((x): Placement => ({ position: [x, 0, 0] })),
  'main-bearing-caps': BEARINGS.map((x): Placement => ({ position: [x, 0, 0] })),
  'cam-actuator': SLIDING.map(({ kind, cylinder }) => actuatorPlacement(kind, cylinder)),
  'rocker-support': VALVES.map(supportPlacement),
  'bearing-housing': BANKS.map((bank): Placement => (
    turned(sideOf(bank) * turbochargerLean, besideTurbo(bank, [0, 0, 0])))),
  'charge-air-cooler': BANKS.map((bank) => {
    const { x, y, z } = COOLER.center;
    return facing(sideOf(bank), 0, [x, y, sideOf(bank) * z]);
  }),
  'throttle': BANKS.map((bank) => (
    onBank(bank, [bankMiddle(bank) + (THROTTLE.from + THROTTLE.to) / 2, PLENUM.up, PLENUM.out]))),
  'injector': CYLINDERS.map((cylinder) => inWell(INJECTOR, cylinder)),
  'spark-plug': CYLINDERS.map((cylinder) => inWell(PLUG, cylinder)),
  'ignition-coil': CYLINDERS.map((cylinder) => inWell(PLUG, cylinder)),
  'fuel-rail': BANKS.map(railPlacement),
  'fuel-pump': BANKS.map((bank) => onBank(bank, [bankMiddle(bank) + PUMP_CAM.x, PUMP_SEAT, EXHAUST_OUT])),
} as const satisfies Pose<PartId>;

/** Where each moving part is, and each copy of a part. The parts that are not here never move. */
export function pose(state: MachineState): Pose<PartId> {
  const { driveAngle } = state;
  const pistons = CYLINDERS.map((cylinder) => piston(cylinder, driveAngle));
  return {
    ...STILL,
    'crankshaft': turned(driveAngle),
    'vibration-damper': turned(driveAngle),
    'connecting-rod': CYLINDERS.map((cylinder) => connectingRod(cylinder, driveAngle)),
    'piston': pistons,
    'piston-rings': pistons,
    'piston-pin': pistons,
    ...valveGear(state),
    ...chains(driveAngle),
    'right-turbocharger-wheels': turbochargerShaft('right', driveAngle),
    'left-turbocharger-wheels': turbochargerShaft('left', driveAngle),
    'pump-tappet': BANKS.map((bank) => pumpTappet(bank, driveAngle)),
  };
}

/** From the camshafts to the valves. The cams of four cylinders follow what the visitor chose. */
function valveGear(state: MachineState): Pose<PartId> {
  return {
    'inlet-camshaft': BANKS.map((bank) => camshaftPlacement('inlet', bank, state.driveAngle)),
    'exhaust-camshaft': BANKS.map((bank) => camshaftPlacement('exhaust', bank, state.driveAngle)),
    'fixed-cams': FIXED.map(({ kind, cylinder }) => camsPlacement(kind, cylinder, state)),
    'sliding-cams': SLIDING.map(({ kind, cylinder }) => camsPlacement(kind, cylinder, state)),
    'actuator-pin': SLIDING.flatMap(({ kind, cylinder }) => pinPlacements(kind, cylinder, state)),
    'roller-rocker': VALVES.map((valve) => rockerPlacement(valve, state)),
    'inlet-valve': valvesOf('inlet').map((valve) => openedValve(valve, state)),
    'exhaust-valve': valvesOf('exhaust').map((valve) => openedValve(valve, state)),
    'valve-spring': VALVES.map((valve) => squeezedSpring(valve, state)),
  };
}

/** The wheels and the chains at both ends of the engine. */
function chains(driveAngle: number): Pose<PartId> {
  const intermediate = intermediateGearAngle(driveAngle);
  return {
    'intermediate-gear': turned(intermediate, intermediateShaft),
    'timing-chain': BANKS.flatMap((bank) => (
      chainLinks(timingChains[bank], chainPlanes[bank], intermediate * sprocketRadius.intermediate))),
    'camshaft-adjuster': BANKS.flatMap((bank) => VALVE_KINDS.map((kind) => {
      const [, y, z] = camshaft(kind, bank);
      return turned(camshaftAngle(driveAngle) + PINS[bank][kind], [chainPlanes[bank], y, z]);
    })),
    'oil-pump-sprocket': turned(oilPumpAngle(driveAngle) + OIL_PUMP_PIN, oilPump),
    'oil-pump-chain': chainLinks(oilPumpChain, oilPumpPlane, driveAngle * sprocketRadius.crankshaft),
  };
}

/** Drawn with a lobe of the fuel pump along its bank. */
function camshaftPlacement(kind: ValveKind, bank: Bank, driveAngle: number): Placement {
  const [, y, z] = camshaft(kind, bank);
  return turned(bankLean(bank) + camshaftAngle(driveAngle), [bankMiddle(bank), y, z]);
}

function turned(angle: number, position: Vector = [0, 0, 0]): Placement {
  return { position, rotation: { axis: [1, 0, 0], angle } };
}
