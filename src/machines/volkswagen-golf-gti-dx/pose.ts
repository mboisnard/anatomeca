import type { Placement, Pose } from '../../core/machine.ts';
import { beltLinks } from '../../core/mechanisms/belt.ts';
import { rodPlacement } from '../../core/mechanisms/slider-crank.ts';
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
  toothAngles,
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
    'crankshaft-sprocket': turned(driveAngle + toothAngles.crankshaft),
    'connecting-rod': CYLINDERS.map((cylinder) => (
      rodPlacement(CRANK, cylinderAngle(cylinder, driveAngle), cylinderPosition(cylinder)))),
    'piston': pistons,
    'piston-rings': pistons,
    'piston-pin': pistons,
    'camshaft': turned(camshaft, [0, camshaftHeight, 0]),
    'camshaft-sprocket': turned(camshaft + toothAngles.camshaft, [beltPlane, camshaftHeight, 0]),
    'intermediate-shaft': turned(intermediateShaftAngle(driveAngle) + toothAngles.intermediate, intermediateShaft),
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
