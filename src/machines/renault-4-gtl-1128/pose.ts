import type { Placement, Pose } from '../../core/machine.ts';
import { beltLinks, type Vector2 } from '../../core/mechanisms/belt.ts';
import { chainLinks } from '../../core/mechanisms/chain.ts';
import { along } from '../../core/mechanisms/pushrod.ts';
import type { MachineState } from '../../core/state.ts';
import type { Vector } from '../../core/vector.ts';
import { facts } from './facts.ts';
import {
  CAMSHAFT,
  cylinderPosition,
  CYLINDERS,
  linkageOf,
  onDistributor,
  ROCKER_SHAFT,
  sideOf,
  STEM,
  STEM_END,
  TAPPET_LEAN,
  tappetPosition,
  VALVE_LEAN,
  valvePosition,
  VALVES,
  type ValveKind,
} from './layout.ts';
import {
  camshaftAngle,
  connectingRod,
  distributorAngle,
  pistonPinHeight,
  rotorAngle,
  tappetTravel,
  valveTrain,
} from './motion.ts';
import type { PartId } from './parts.ts';
import { plugAxis } from './passages.ts';
import { BELT_PLANE, CHAIN_PLANE, OIL_PUMP, SPRING } from './stations.ts';
import { sprocketRadius, timingChain } from './timing-drive.ts';
import { BELT_PIECES, beltRadius, beltTensioner, waterPump, waterPumpBelt } from './water-pump-drive.ts';

const MAIN_AXIS: Vector = [1, 0, 0];
/** The shaft of the distributor and of the oil pump, upwards. */
const [origin, above] = [onDistributor([0, 0, 0]), onDistributor([0, 1, 0])];
const DISTRIBUTOR_AXIS: Vector = [above[0] - origin[0], above[1] - origin[1], above[2] - origin[2]];
const BASE_RADIUS = facts.camWidth.value / 2;
const { foot, head } = linkageOf(facts.inletClearance.value);
/** How far a rod leans at rest, around the main axis. */
const ROD_LEAN = Math.atan2(head[0] - foot[0], head[1] - foot[1]);

interface Valve {
  kind: ValveKind;
  cylinder: number;
}

/** What stands still, but comes in several copies. */
const STILL = {
  'cylinder-liner': CYLINDERS.map((cylinder): Placement => ({ position: [cylinderPosition(cylinder), 0, 0] })),
  'spark-plug': CYLINDERS.map((cylinder): Placement => ({
    position: [cylinderPosition(cylinder), plugAxis.position[1], plugAxis.position[2]],
    rotation: { axis: MAIN_AXIS, angle: plugAxis.angle },
  })),
} as const satisfies Pose<PartId>;

/** Where each moving part is, and each copy of a part. The parts that are not here never move. */
export function pose({ driveAngle }: MachineState): Pose<PartId> {
  const crankshaft = turned(driveAngle);
  const camshaft = turned(camshaftAngle(driveAngle), at(0, CAMSHAFT));
  const beltTravel = camshaftAngle(driveAngle) * beltRadius.camshaft;
  const pump = turned(beltTravel / beltRadius.waterPump, at(0, waterPump));
  const distributor = distributorAngle(driveAngle);
  const pistons = CYLINDERS.map((cylinder): Placement => ({
    position: [cylinderPosition(cylinder), pistonPinHeight(cylinder, driveAngle), 0],
  }));

  return {
    ...STILL,
    'crankshaft': crankshaft,
    'crankshaft-sprocket': crankshaft,
    'flywheel': crankshaft,
    'connecting-rod': CYLINDERS.map((cylinder) => connectingRod(cylinder, driveAngle)),
    'piston': pistons,
    'piston-rings': pistons,
    'piston-pin': pistons,
    'camshaft': camshaft,
    'camshaft-sprocket': camshaft,
    'camshaft-pulley': camshaft,
    'water-pump-impeller': pump,
    'water-pump-pulley': pump,
    'belt-roller': turned(beltTravel / beltRadius.tensioner, at(0, beltTensioner)),
    'water-pump-belt': beltLinks({ path: waterPumpBelt, plane: BELT_PLANE, links: BELT_PIECES }, beltTravel),
    'distributor-gear': onItsShaft(distributor),
    'oil-pump-drive': onItsShaft(distributor),
    'oil-pump-idler': onItsShaft(-distributor, -OIL_PUMP.spacing),
    'distributor-rotor': onItsShaft(rotorAngle(driveAngle)),
    'timing-chain': chainLinks(timingChain, CHAIN_PLANE, driveAngle * sprocketRadius.crankshaft),
    'tappet': VALVES.map((valve) => tappet(valve, driveAngle)),
    'pushrod': VALVES.map((valve) => pushrod(valve, driveAngle)),
    'front-rocker': VALVES.filter(isInFront).map((valve) => rocker(valve, driveAngle)),
    'rear-rocker': VALVES.filter((valve) => !isInFront(valve)).map((valve) => rocker(valve, driveAngle)),
    'inlet-valve': CYLINDERS.map((cylinder) => openedValve({ kind: 'inlet', cylinder }, driveAngle)),
    'exhaust-valve': CYLINDERS.map((cylinder) => openedValve({ kind: 'exhaust', cylinder }, driveAngle)),
    'spring-retainer': VALVES.map((valve) => openedValve(valve, driveAngle)),
    'valve-spring': VALVES.map((valve) => valveSpring(valve, driveAngle)),
  };
}

/** A part drawn upright turns around the shaft of the distributor, or beside it. */
function onItsShaft(angle: number, aside = 0): Placement {
  return { position: onDistributor([0, 0, aside]), rotation: { axis: DISTRIBUTOR_AXIS, angle } };
}

function turned(angle: number, position: Vector = [0, 0, 0]): Placement {
  return { position, rotation: { axis: MAIN_AXIS, angle } };
}

/** A point of a plane across the crankshaft. */
function at(x: number, [z, y]: Vector2): Vector {
  return [x, y, z];
}

function isInFront({ kind, cylinder }: Valve): boolean {
  return sideOf(kind, cylinder) > 0;
}

function tappet({ kind, cylinder }: Valve, driveAngle: number): Placement {
  const face = BASE_RADIUS + tappetTravel(kind, cylinder, driveAngle);
  const push: Vector2 = [-Math.sin(TAPPET_LEAN), Math.cos(TAPPET_LEAN)];
  return turned(-TAPPET_LEAN, at(tappetPosition(kind, cylinder), along(CAMSHAFT, push, face)));
}

/** The planes of the linkage are seen from the chain: their angles go the other way around the main axis. */
function pushrod({ kind, cylinder }: Valve, driveAngle: number): Placement {
  const { foot: ball, rodTurn } = valveTrain(kind, cylinder, driveAngle);
  return turned(ROD_LEAN - rodTurn, at(tappetPosition(kind, cylinder), ball));
}

/** Halfway between its rod and its valve. */
function rocker({ kind, cylinder }: Valve, driveAngle: number): Placement {
  const middle = (tappetPosition(kind, cylinder) + valvePosition(kind, cylinder)) / 2;
  return turned(-valveTrain(kind, cylinder, driveAngle).rockerTurn, at(middle, ROCKER_SHAFT));
}

function openedValve({ kind, cylinder }: Valve, driveAngle: number): Placement {
  const { lift } = valveTrain(kind, cylinder, driveAngle);
  return turned(-VALVE_LEAN, at(valvePosition(kind, cylinder), along(STEM_END, STEM, -lift)));
}

function valveSpring({ kind, cylinder }: Valve, driveAngle: number): Placement {
  const { lift } = valveTrain(kind, cylinder, driveAngle);
  return {
    ...turned(-VALVE_LEAN, at(valvePosition(kind, cylinder), along(STEM_END, STEM, -SPRING.seat))),
    scale: [1, (SPRING.length - lift) / SPRING.length, 1],
  };
}
