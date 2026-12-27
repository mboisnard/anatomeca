import type { Placement, Pose } from '../../core/machine.ts';
import type { BeltPath } from '../../core/mechanisms/belt.ts';
import { rodAngle } from '../../core/mechanisms/slider-crank.ts';
import type { MachineState } from '../../core/state.ts';
import type { Vector } from '../../core/vector.ts';
import { facts } from './facts.ts';
import {
  alternator,
  beltPlane,
  camshaftHeight,
  coolantPump,
  cylinderPosition,
  CYLINDERS,
  distributor,
  distributorAxis,
  intermediateShaft,
  sparkPlugPlacement,
  springSeatHeight,
  sprocketRadius,
  tensioner,
  timingBelt,
  toothAngle,
  valvePosition,
  valveTipHeight,
  vBelt,
  vBeltPlane,
} from './layout.ts';
import {
  alternatorAngle,
  camshaftAngle,
  coolantPumpAngle,
  CRANK,
  cylinderAngle,
  intermediateShaftAngle,
  pistonPinHeight,
  rotorAngle,
  VALVE_KINDS,
  valveLift,
  type ValveKind,
  vBeltTravel,
} from './motion.ts';
import type { PartId } from './parts.ts';

const MAIN_AXIS: Vector = [1, 0, 0];
const VALVES = CYLINDERS.flatMap((cylinder) => VALVE_KINDS.map((kind) => ({ cylinder, kind })));
const TIMING_BELT = { path: timingBelt, plane: beltPlane, links: facts.beltTeeth.value };
/** The V-belt has no teeth: it is cut into pieces about as long as it is wide. */
const V_BELT = { path: vBelt, plane: vBeltPlane, links: Math.round(vBelt.length / facts.vBeltWidth.value) };
/** The belt meets the pulleys in this order. */
const [CRANKSHAFT_PULLEY, , CAMSHAFT_PULLEY, INTERMEDIATE_PULLEY] = [0, 1, 2, 1 + 2] as const;
const TOOTH_ANGLES = {
  crankshaft: toothAngle(CRANKSHAFT_PULLEY),
  camshaft: toothAngle(CAMSHAFT_PULLEY),
  intermediate: toothAngle(INTERMEDIATE_PULLEY),
};

/** Where each moving part is. The parts that are not here never move. */
export function pose({ driveAngle }: MachineState): Pose<PartId> {
  const crankshaft = turned(driveAngle);
  const camshaft = camshaftAngle(driveAngle);
  const pistons = CYLINDERS.map((cylinder): Placement => ({
    position: [cylinderPosition(cylinder), pistonPinHeight(cylinder, driveAngle), 0],
  }));

  return {
    'crankshaft': crankshaft,
    'flywheel': crankshaft,
    'crankshaft-pulley': crankshaft,
    'crankshaft-sprocket': turned(driveAngle + TOOTH_ANGLES.crankshaft),
    'connecting-rod': CYLINDERS.map((cylinder) => connectingRod(cylinder, driveAngle)),
    'piston': pistons,
    'piston-rings': pistons,
    'piston-pin': pistons,
    'camshaft': turned(camshaft, [0, camshaftHeight, 0]),
    'camshaft-sprocket': turned(camshaft + TOOTH_ANGLES.camshaft, [beltPlane, camshaftHeight, 0]),
    'intermediate-shaft': turned(intermediateShaftAngle(driveAngle) + TOOTH_ANGLES.intermediate, intermediateShaft),
    'tensioner': turned((-driveAngle * sprocketRadius.crankshaft) / facts.tensionerRadius.value, tensioner),
    'timing-belt': beltLinks(TIMING_BELT, driveAngle * sprocketRadius.crankshaft),
    'v-belt': beltLinks(V_BELT, vBeltTravel(driveAngle)),
    'alternator-rotor': turned(alternatorAngle(driveAngle), alternator),
    'coolant-pump-impeller': turned(coolantPumpAngle(driveAngle), coolantPump),
    'inlet-valve': CYLINDERS.map((cylinder) => valve('inlet', cylinder, driveAngle)),
    'exhaust-valve': CYLINDERS.map((cylinder) => valve('exhaust', cylinder, driveAngle)),
    'tappet': VALVES.map(({ kind, cylinder }) => valve(kind, cylinder, driveAngle)),
    'valve-spring': VALVES.map(({ kind, cylinder }) => valveSpring(kind, cylinder, driveAngle)),
    'distributor-rotor': { position: distributor, rotation: { axis: distributorAxis, angle: rotorAngle(driveAngle) } },
    'spark-plug': CYLINDERS.map(sparkPlugPlacement),
  };
}

function turned(angle: number, position: Vector = [0, 0, 0]): Placement {
  return { position, rotation: { axis: MAIN_AXIS, angle } };
}

/** The big end follows the rod journal, and the rod leans so that its other end stays above the crankshaft. */
function connectingRod(cylinder: number, driveAngle: number): Placement {
  const angle = cylinderAngle(cylinder, driveAngle);
  const journal: Vector = [
    cylinderPosition(cylinder),
    CRANK.crankRadius * Math.cos(angle),
    CRANK.crankRadius * Math.sin(angle),
  ];
  return turned(-rodAngle(CRANK, angle), journal);
}

function valve(kind: ValveKind, cylinder: number, driveAngle: number): Placement {
  return { position: [valvePosition(kind, cylinder), valveTipHeight - valveLift(kind, cylinder, driveAngle), 0] };
}

function valveSpring(kind: ValveKind, cylinder: number, driveAngle: number): Placement {
  const { value: length } = facts.valveSpringLength;
  return {
    position: [valvePosition(kind, cylinder), springSeatHeight, 0],
    scale: [1, (length - valveLift(kind, cylinder, driveAngle)) / length, 1],
  };
}

interface Belt {
  path: BeltPath;
  /** Where the belt is along the main axis. */
  plane: number;
  links: number;
}

/** A link is drawn with the belt going down, its inner side towards the back. */
function beltLinks({ path, plane, links }: Belt, travel: number): Placement[] {
  return Array.from({ length: links }, (_, link) => {
    const { position: [z, y], direction } = path.at((link * path.length) / links + travel);
    return turned(-direction - Math.PI / 2, [plane, y, z]);
  });
}
