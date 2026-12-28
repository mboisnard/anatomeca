import { lighter, type Solid } from '../../../modelling/solid.ts';
import { sparkPlug } from '../../../modelling/spark-plug.ts';
import type { PartId } from '../parts.ts';
import * as accessories from './accessories.ts';
import { block } from './block.ts';
import * as bottomEnd from './bottom-end.ts';
import { camshaftCover } from './covers.ts';
import * as exhaust from './exhaust.ts';
import { flywheelHousing } from './flywheel-housing.ts';
import { cylinderHead, headGasket } from './head.ts';
import { lowerHousing } from './housing.ts';
import * as ignition from './ignition.ts';
import * as intake from './intake.ts';
import * as timing from './timing.ts';
import * as valvetrain from './valvetrain.ts';

/**
 * Eight cylinders and thirty-two valves: with the faces of an engine half as big, a phone could not show them. How far
 * a face may move, in millimetres: for thin stems, for turned parts, and for the soft skin of castings.
 */
const [FINE, LIGHT, COARSE] = [0.15, 0.35, 0.7];

function light(shape: () => Solid, tolerance: number): () => Solid {
  return () => lighter(shape(), tolerance);
}

/** How each part is made. A part without a shape, or a shape without a part, does not compile. */
export const shapes: Readonly<Record<PartId, () => Solid>> = {
  'block': light(block, LIGHT),
  'cylinder-liner': bottomEnd.cylinderLiner,
  'crankshaft': light(bottomEnd.crankshaft, LIGHT),
  'main-bearing-caps': light(bottomEnd.mainBearingCaps, LIGHT),
  'connecting-rod': light(bottomEnd.connectingRod, LIGHT),
  'piston': light(bottomEnd.piston, LIGHT),
  'piston-rings': light(bottomEnd.pistonRings, LIGHT),
  'piston-pin': bottomEnd.pistonPin,
  'flywheel': light(bottomEnd.flywheel, LIGHT),
  'flywheel-housing': light(flywheelHousing, LIGHT),
  'lower-housing': light(lowerHousing, LIGHT),
  'cylinder-head': light(cylinderHead, LIGHT),
  'head-gasket': light(headGasket, COARSE),
  'camshaft': light(valvetrain.camshaft, LIGHT),
  'tappet': light(valvetrain.tappet, COARSE),
  'valve-spring': valvetrain.valveSpring,
  'inlet-valve': light(valvetrain.inletValve, FINE),
  'exhaust-valve': light(valvetrain.exhaustValve, FINE),
  'camshaft-cover': light(camshaftCover, LIGHT),
  'crankshaft-gear': light(timing.crankshaftGear, LIGHT),
  'timing-shaft': light(timing.timingShaftWithPulley, LIGHT),
  'camshaft-pulley': light(timing.camshaftPulley, LIGHT),
  'timing-belt': timing.beltLink,
  'tensioner': light(timing.beltTensioner, LIGHT),
  'timing-case': light(timing.timingCase, LIGHT),
  'belt-cover': light(timing.beltCovers, LIGHT),
  'intake-manifold': light(intake.intakeManifold, COARSE),
  'plenum': light(intake.plenum, LIGHT),
  'throttle-body': light(intake.throttleBody, LIGHT),
  'right-exhaust-manifold': light(exhaust.rightExhaustManifold, FINE),
  'left-exhaust-manifold': light(exhaust.leftExhaustManifold, FINE),
  'spark-plug': light(sparkPlug, COARSE),
  'distributor': light(ignition.distributorHousing, LIGHT),
  'distributor-rotor': light(ignition.distributorRotor, LIGHT),
  'ignition-leads': light(ignition.ignitionLeads, LIGHT),
  'crankshaft-pulley': light(accessories.crankshaftPulley, LIGHT),
  'coolant-pump': light(accessories.coolantPumpHousing, LIGHT),
  'coolant-pump-impeller': light(accessories.coolantPumpImpeller, LIGHT),
  'alternator': light(accessories.alternatorHousing, LIGHT),
  'alternator-rotor': light(accessories.alternatorRotor, LIGHT),
  'v-belt': accessories.vBeltLink,
};
