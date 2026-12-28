import type { Solid } from '../../../modelling/solid.ts';
import { sparkPlug } from '../../../modelling/spark-plug.ts';
import type { PartId } from '../parts.ts';
import * as accessories from './accessories.ts';
import { beltCover } from './belt-cover.ts';
import * as bottomEnd from './bottom-end.ts';
import * as castings from './castings.ts';
import { bypassHose, coolantOutlet } from './coolant-spaces.ts';
import * as covers from './covers.ts';
import * as exhaust from './exhaust.ts';
import * as ignition from './ignition.ts';
import * as intake from './intake.ts';
import * as oilFilter from './oil-filter.ts';
import * as sealingFlanges from './sealing-flanges.ts';
import * as timing from './timing.ts';
import * as valvetrain from './valvetrain.ts';

/** How each part is made. A part without a shape, or a shape without a part, does not compile. */
export const shapes: Readonly<Record<PartId, () => Solid>> = {
  'block': castings.block,
  'crankshaft': bottomEnd.crankshaft,
  'main-bearing-caps': bottomEnd.mainBearingCaps,
  'connecting-rod': bottomEnd.connectingRod,
  'piston': bottomEnd.piston,
  'piston-rings': bottomEnd.pistonRings,
  'piston-pin': bottomEnd.pistonPin,
  'flywheel': bottomEnd.flywheel,
  'crankshaft-pulley': accessories.crankshaftPulley,
  'oil-sump': covers.oilSump,
  'front-seal-flange': sealingFlanges.frontSealFlange,
  'rear-seal-flange': sealingFlanges.rearSealFlange,
  'intermediate-shaft-flange': sealingFlanges.intermediateShaftFlange,
  'head-gasket': castings.headGasket,
  'cylinder-head': castings.cylinderHead,
  'camshaft': valvetrain.camshaft,
  'tappet': valvetrain.tappet,
  'valve-spring': valvetrain.valveSpring,
  'inlet-valve': valvetrain.inletValve,
  'exhaust-valve': valvetrain.exhaustValve,
  'camshaft-cover': covers.camshaftCover,
  'spark-plug': sparkPlug,
  'distributor': ignition.distributorHousing,
  'distributor-rotor': ignition.distributorRotor,
  'ignition-leads': ignition.ignitionLeads,
  'intake-manifold': intake.intakeManifold,
  'exhaust-manifold': exhaust.exhaustManifold,
  'throttle-body': intake.throttleBody,
  'timing-belt': timing.beltLink,
  'crankshaft-sprocket': timing.crankshaftSprocket,
  'camshaft-sprocket': timing.camshaftSprocket,
  'intermediate-shaft': timing.intermediateShaftWithSprocket,
  'tensioner': timing.beltTensioner,
  'belt-cover': beltCover,
  'v-belt': accessories.vBeltLink,
  'alternator': accessories.alternatorHousing,
  'alternator-rotor': accessories.alternatorRotor,
  'oil-filter': oilFilter.oilFilterOnBracket,
  'coolant-pump': accessories.coolantPumpHousing,
  'coolant-pump-impeller': accessories.coolantPumpImpeller,
  'coolant-outlet': coolantOutlet,
  'bypass-hose': bypassHose,
};
