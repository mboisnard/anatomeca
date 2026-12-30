import type { Placement, Pose } from '../../core/machine.ts';
import { beltLinks, type Vector2 } from '../../core/mechanisms/belt.ts';
import type { MachineState } from '../../core/state.ts';
import type { Vector } from '../../core/vector.ts';
import { facts } from './facts.ts';
import { BELT_WIDTH, fanAxis, fanBelt } from './fan-drive.ts';
import {
  bankLean,
  bankMiddle,
  bankOf,
  BANKS,
  CYLINDERS,
  inBank,
  inPlane,
  leanTowards,
  linkageOf,
  localEnd,
  pushrodPosition,
  ROCKER_SHAFT,
  STEM,
  stemTip,
  VALVE_KINDS,
  valvePosition,
  type Bank,
  type ValveKind,
} from './layout.ts';
import {
  beltTravel,
  camshaftAngle,
  connectingRod,
  distributorAngle,
  fanAngle,
  piston,
  tappetTravel,
  valveTrain,
} from './motion.ts';
import type { PartId } from './parts.ts';
import { BELT_PLANE, CAMSHAFT_Y, DISTRIBUTOR, PLUG, PUMP, SPRING } from './stations.ts';

const MAIN_AXIS: Vector = [1, 0, 0];
const VALVES = VALVE_KINDS.flatMap((kind) => CYLINDERS.map((cylinder) => ({ kind, cylinder })));
const BELT = { path: fanBelt, plane: BELT_PLANE, links: Math.round(fanBelt.length / BELT_WIDTH) };
const fanShaft: Vector = [0, fanAxis.y, fanAxis.z];

/** Both banks have the same head: the left one is turned round. */
const onBothBanks = BANKS.map((bank): Placement => ({
  position: [bankMiddle(bank), 0, 0],
  rotation: { axis: [0, 1, 0], angle: bank === 'right' ? 0 : Math.PI },
}));

/** A tube follows its rod while the valve is closed. */
const TUBES = VALVES.map((valve) => rodPlacement(valve, linkageOf(valve.kind).foot, 0));

/** What stands still, but comes in several copies. */
const STILL = {
  'cylinder': CYLINDERS.map((cylinder): Placement => (
    turned(bankLean(bankOf(cylinder)), [valveMiddle(cylinder), 0, 0]))),
  'cylinder-head': onBothBanks,
  'head-nuts': onBothBanks,
  'rocker-shaft': onBothBanks,
  'rocker-cover': onBothBanks,
  'cover-clip': onBothBanks,
  'cylinder-jacket': onBothBanks,
  'pushrod-tube': TUBES,
  'spark-plug': CYLINDERS.map((cylinder): Placement => turned(
    bankOf(cylinder) === 'right' ? -PLUG.lean : PLUG.lean - Math.PI,
    inBank(bankOf(cylinder), [localEnd(cylinder) * PLUG.x, PLUG.y, PLUG.z]),
  )),
} as const satisfies Pose<PartId>;

interface Valve {
  kind: ValveKind;
  cylinder: number;
}

/** Where each moving part is, and each copy of a part. The parts that are not here never move. */
export function pose({ driveAngle }: MachineState): Pose<PartId> {
  // Drawn with the journal of cylinder 1 up, which is towards its side when it fires
  const crankshaft = turned(driveAngle + bankLean('right'));
  const pistons = CYLINDERS.map((cylinder) => piston(cylinder, driveAngle));
  const camshaft = turned(camshaftAngle(driveAngle), [0, CAMSHAFT_Y, 0]);
  const fan = turned(fanAngle(driveAngle), fanShaft);

  return {
    ...STILL,
    'crankshaft': crankshaft,
    'flywheel': crankshaft,
    'crankshaft-pulley': crankshaft,
    'crankshaft-gears': turned(driveAngle),
    'connecting-rod': CYLINDERS.map((cylinder) => connectingRod(cylinder, driveAngle)),
    'piston': pistons,
    'piston-rings': pistons,
    'piston-pin': pistons,
    'camshaft': camshaft,
    'camshaft-gear': camshaft,
    'oil-pump-gears': [
      camshaft,
      turned(-camshaftAngle(driveAngle), [0, PUMP.y - PUMP.gearRadius, 0]),
    ],
    'tappet': VALVES.map((valve) => tappet(valve, driveAngle)),
    'pushrod': VALVES.map((valve) => pushrod(valve, driveAngle)),
    'inlet-rocker': CYLINDERS.map((cylinder) => rocker({ kind: 'inlet', cylinder }, driveAngle)),
    'exhaust-rocker': CYLINDERS.map((cylinder) => rocker({ kind: 'exhaust', cylinder }, driveAngle)),
    'inlet-valve': CYLINDERS.map((cylinder) => openedValve({ kind: 'inlet', cylinder }, driveAngle)),
    'exhaust-valve': CYLINDERS.map((cylinder) => openedValve({ kind: 'exhaust', cylinder }, driveAngle)),
    'spring-retainer': VALVES.map((valve) => openedValve(valve, driveAngle)),
    'valve-spring': VALVES.map((valve) => valveSpring(valve, driveAngle)),
    'cooling-fan': fan,
    'generator-shaft': fan,
    'v-belt': beltLinks(BELT, beltTravel(driveAngle)),
    'distributor-shaft': distributorShaft(driveAngle),
  };
}

function turned(angle: number, position: Vector = [0, 0, 0]): Placement {
  return { position, rotation: { axis: MAIN_AXIS, angle } };
}

function valveMiddle(cylinder: number): number {
  return connectingRod(cylinder, 0).position?.[0] ?? 0;
}

/** On its lobe, square to the camshaft. */
function tappet({ kind, cylinder }: Valve, driveAngle: number): Placement {
  const bank = bankOf(cylinder);
  const face = facts.camBaseRadius.value + tappetTravel(kind, cylinder, driveAngle);
  return turned(bankLean(bank), inPlane(bank, pushrodPosition(kind, cylinder), [face, CAMSHAFT_Y]));
}

function pushrod(valve: Valve, driveAngle: number): Placement {
  const { foot, rodTurn } = valveTrain(valve.kind, valve.cylinder, driveAngle);
  return rodPlacement(valve, foot, rodTurn);
}

/** What stands on this foot, turned this far from the direction that the rod has at rest. */
function rodPlacement({ kind, cylinder }: Valve, at: Vector2, turn: number): Placement {
  const bank = bankOf(cylinder);
  const { foot, head } = linkageOf(kind);
  const direction = Math.atan2(head[1] - foot[1], head[0] - foot[0]) + turn;
  return turned(
    leanTowards(bank, [Math.cos(direction), Math.sin(direction)]),
    inPlane(bank, pushrodPosition(kind, cylinder), at),
  );
}

/** Its hub stands halfway between the rod and the valve. */
function rocker({ kind, cylinder }: Valve, driveAngle: number): Placement {
  const bank = bankOf(cylinder);
  const { rockerTurn } = valveTrain(kind, cylinder, driveAngle);
  const middle = (pushrodPosition(kind, cylinder) + valvePosition(kind, cylinder)) / 2;
  return { position: inPlane(bank, middle, ROCKER_SHAFT), rotation: turnedOnBank(bank, -rockerTurn) };
}

/** On the left, the part is turned round once it has turned on its own axis. */
function turnedOnBank(bank: Bank, angle: number): NonNullable<Placement['rotation']> {
  return bank === 'right'
    ? { axis: MAIN_AXIS, angle }
    : { axis: [0, Math.cos(angle / 2), -Math.sin(angle / 2)], angle: Math.PI };
}

/** What stands on the stem of a valve, this far under its tip. */
function onStem({ kind, cylinder }: Valve, below: number): Placement {
  const bank = bankOf(cylinder);
  const [outwards, up] = stemTip(kind);
  const at = [outwards - STEM[0] * below, up - STEM[1] * below] as const;
  return turned(leanTowards(bank, STEM), inPlane(bank, valvePosition(kind, cylinder), at));
}

function openedValve(valve: Valve, driveAngle: number): Placement {
  return onStem(valve, valveTrain(valve.kind, valve.cylinder, driveAngle).lift);
}

/** Pressed between the head and the retainer. */
function valveSpring(valve: Valve, driveAngle: number): Placement {
  const { lift } = valveTrain(valve.kind, valve.cylinder, driveAngle);
  return {
    ...onStem(valve, SPRING.below + SPRING.length),
    scale: [1, (SPRING.length - lift) / SPRING.length, 1],
  };
}

/** Its axis leans to the left, square to that of the crankshaft. */
function distributorShaft(driveAngle: number): Placement {
  const { x, z, lean } = DISTRIBUTOR;
  const [cosine, sine] = [Math.cos(lean), Math.sin(lean)];
  return { position: [x, z * sine, z * cosine], rotation: leanedTurn(distributorAngle(driveAngle), lean) };
}

/** A turn on an upright axis, then a lean around the main one: together, a single turn. */
function leanedTurn(turn: number, lean: number): NonNullable<Placement['rotation']> {
  const [c, s, k, l] = [Math.cos(turn / 2), Math.sin(turn / 2), Math.cos(lean / 2), Math.sin(-lean / 2)];
  const [x, y, z] = [l * c, k * s, l * s];
  const size = Math.hypot(x, y, z);
  return { axis: [x / size, y / size, z / size], angle: 2 * Math.atan2(size, k * c) };
}
