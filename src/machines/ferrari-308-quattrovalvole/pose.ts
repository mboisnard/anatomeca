import type { Placement, Pose } from '../../core/machine.ts';
import { beltLinks } from '../../core/mechanisms/belt.ts';
import type { MachineState } from '../../core/state.ts';
import type { Vector } from '../../core/vector.ts';
import { alternator, coolantPump, vBelt, vBeltPlane } from './accessory-drive.ts';
import { facts } from './facts.ts';
import {
  bankLean,
  bankOf,
  bankPlacement,
  BANKS,
  camshaft,
  CYLINDERS,
  cylinderPosition,
  distributorFace,
  inBank,
  sparkPlugPlacement,
  springSeatDepth,
  stemAngle,
  tipDepth,
  VALVE_KINDS,
  valvePoint,
  valvesOf,
  type Bank,
  type Valve,
} from './layout.ts';
import {
  alternatorAngle,
  beltTravel,
  camshaftAngle,
  camshaftTurn,
  connectingRod,
  coolantPumpAngle,
  piston,
  rotorAngle,
  timingShaftAngle,
  valveLift,
  vBeltTravel,
} from './motion.ts';
import type { PartId } from './parts.ts';
import { beltPlane, drives, timingShaft } from './timing-drive.ts';

const MAIN_AXIS: Vector = [1, 0, 0];
const CAMSHAFTS = BANKS.flatMap((bank) => VALVE_KINDS.map((kind) => ({ bank, kind })));
const VALVES = VALVE_KINDS.flatMap(valvesOf);
/** The V-belt has no teeth: it is cut into pieces about as long as it is wide. */
const V_BELT = { path: vBelt, plane: vBeltPlane, links: Math.round(vBelt.length / facts.vBeltWidth.value) };

/** What stands still, but comes in several copies. */
const STILL = {
  'cylinder-liner': CYLINDERS.map((cylinder): Placement => leaned(bankOf(cylinder), [cylinderPosition(cylinder), 0, 0])),
  'cylinder-head': BANKS.map(bankPlacement),
  'head-gasket': BANKS.map(bankPlacement),
  'camshaft-cover': BANKS.map(bankPlacement),
  // Both sides are the same casting, turned round
  'intake-manifold': [{}, { rotation: { axis: [0, 1, 0], angle: Math.PI } }],
  'spark-plug': CYLINDERS.map(sparkPlugPlacement),
  'distributor': BANKS.map((bank): Placement => ({ position: distributorPosition(bank) })),
} as const satisfies Pose<PartId>;

/** Where each moving part is, and each copy of a part. The parts that are not here never move. */
export function pose({ driveAngle }: MachineState): Pose<PartId> {
  // Drawn with the journal of cylinder 1 up, which is towards its bank when it fires
  const crankshaftAngle = driveAngle + bankLean('right');
  const crankshaft = turned(crankshaftAngle);
  const pistons = CYLINDERS.map((cylinder) => piston(cylinder, driveAngle));

  return {
    ...STILL,
    'crankshaft': crankshaft,
    'flywheel': crankshaft,
    'crankshaft-pulley': turned(crankshaftAngle, [vBeltPlane, 0, 0]),
    'crankshaft-gear': turned(driveAngle),
    'connecting-rod': CYLINDERS.map((cylinder) => connectingRod(cylinder, driveAngle)),
    'piston': pistons,
    'piston-rings': pistons,
    'piston-pin': pistons,
    'camshaft': CAMSHAFTS.map(({ kind, bank }) => turned(camshaftTurn(kind, bank, driveAngle), camshaft(kind, bank))),
    'tappet': VALVES.map((valve) => openedValve(valve, driveAngle)),
    'inlet-valve': valvesOf('inlet').map((valve) => openedValve(valve, driveAngle)),
    'exhaust-valve': valvesOf('exhaust').map((valve) => openedValve(valve, driveAngle)),
    'valve-spring': VALVES.map((valve) => valveSpring(valve, driveAngle)),
    'distributor-rotor': BANKS.map((bank) => turned(rotorAngle(bank, driveAngle), distributorPosition(bank))),
    ...timingDrive(driveAngle),
    'v-belt': beltLinks(V_BELT, vBeltTravel(driveAngle)),
    'alternator-rotor': turned(alternatorAngle(driveAngle), alternator),
    'coolant-pump-impeller': turned(coolantPumpAngle(driveAngle), coolantPump),
  };
}

/** From the gear of the crankshaft to the four camshafts. */
function timingDrive(driveAngle: number): Pose<PartId> {
  const travel = beltTravel(driveAngle);
  return {
    'timing-shaft': BANKS.map((bank) => (
      turned(timingShaftAngle(driveAngle) + drives[bank].teeth.shaft, timingShaft(bank)))),
    'camshaft-pulley': CAMSHAFTS.map(({ kind, bank }) => {
      const [, y, z] = camshaft(kind, bank);
      return turned(camshaftAngle(driveAngle) + drives[bank].teeth.camshaft[kind], [beltPlane, y, z]);
    }),
    'timing-belt': BANKS.flatMap((bank) => {
      const { belt, start } = drives[bank];
      return beltLinks({ path: belt, plane: beltPlane, links: facts.beltTeeth.value }, start + travel);
    }),
    'tensioner': BANKS.map((bank) => turned(-travel / facts.tensionerRadius.value, drives[bank].tensioner)),
  };
}

function turned(angle: number, position: Vector = [0, 0, 0]): Placement {
  return { position, rotation: { axis: MAIN_AXIS, angle } };
}

function leaned(bank: Bank, upright: Vector): Placement {
  return turned(bankLean(bank), inBank(bank, upright));
}

/** In line with the inlet camshaft that turns its rotor. */
function distributorPosition(bank: Bank): Vector {
  const [, y, z] = camshaft('inlet', bank);
  return [distributorFace(bank), y, z];
}

/** A tappet stays on the tip of its valve. */
function openedValve(valve: Valve, driveAngle: number): Placement {
  const { kind, cylinder } = valve;
  return turned(
    stemAngle(kind, bankOf(cylinder)),
    valvePoint(valve, tipDepth + valveLift(kind, cylinder, driveAngle)),
  );
}

function valveSpring(valve: Valve, driveAngle: number): Placement {
  const { kind, cylinder } = valve;
  const { value: length } = facts.valveSpringLength;
  return {
    ...turned(stemAngle(kind, bankOf(cylinder)), valvePoint(valve, springSeatDepth)),
    scale: [1, (length - valveLift(kind, cylinder, driveAngle)) / length, 1],
  };
}
