import { lighter, type Solid } from '../../../modelling/solid.ts';
import { sparkPlug } from '../../../modelling/spark-plug.ts';
import type { PartId } from '../parts.ts';
import * as bottomEnd from './bottom-end.ts';
import * as camshaft from './camshaft.ts';
import * as crankcase from './crankcase.ts';
import * as cylinder from './cylinder.ts';
import * as exhaust from './exhaust.ts';
import * as fan from './fan.ts';
import * as intake from './fuel.ts';
import * as head from './head.ts';
import * as housing from './housing.ts';
import * as ignition from './ignition.ts';
import * as oil from './oil.ts';
import * as pushrods from './pushrod-line.ts';
import * as rockers from './rocker-gear.ts';

/** Fins cost many faces. How far one may move, in millimetres: for thin parts, for the others, for hidden ones. */
const [FINE, LIGHT, COARSE] = [0.05, 0.15, 0.3];

function light(shape: () => Solid, tolerance: number): () => Solid {
  return () => lighter(shape(), tolerance);
}

/** How each part is made. A part without a shape, or a shape without a part, does not compile. */
export const shapes: Readonly<Record<PartId, () => Solid>> = {
  'right-crankcase': light(crankcase.rightCrankcase, LIGHT),
  'left-crankcase': light(crankcase.leftCrankcase, LIGHT),
  'crankshaft': light(bottomEnd.crankshaft, LIGHT),
  'main-bearings': light(bottomEnd.mainBearings, FINE),
  'connecting-rod': light(bottomEnd.connectingRod, LIGHT),
  'piston': light(bottomEnd.piston, LIGHT),
  'piston-rings': light(bottomEnd.pistonRings, LIGHT),
  'piston-pin': bottomEnd.pistonPin,
  'crankshaft-seal': light(bottomEnd.crankshaftSeal, LIGHT),
  'flywheel': light(bottomEnd.flywheel, LIGHT),
  'cylinder': cylinder.finnedCylinder,
  'cylinder-studs': cylinder.cylinderStuds,
  'cylinder-head': light(head.cylinderHead, COARSE),
  'head-nuts': light(head.headNuts, LIGHT),
  'rocker-cover': light(rockers.rockerCover, LIGHT),
  'cover-clip': light(rockers.coverClip, LIGHT),
  'crankshaft-gears': light(bottomEnd.crankshaftGears, FINE),
  'camshaft-gear': light(camshaft.camshaftGear, FINE),
  'camshaft': light(camshaft.camshaft, LIGHT),
  'tappet': light(pushrods.tappet, LIGHT),
  'pushrod': light(pushrods.valvePushrod, FINE),
  'pushrod-tube': light(pushrods.pushrodTube, COARSE),
  'inlet-rocker': light(() => rockers.valveRocker('inlet'), COARSE),
  'exhaust-rocker': light(() => rockers.valveRocker('exhaust'), COARSE),
  'rocker-shaft': light(rockers.rockerShaft, LIGHT),
  'inlet-valve': light(() => rockers.valveOf('inlet'), FINE),
  'exhaust-valve': light(() => rockers.valveOf('exhaust'), FINE),
  'valve-spring': rockers.valveSpring,
  'spring-retainer': light(rockers.springRetainer, FINE),
  'cooling-fan': light(fan.coolingFan, FINE),
  'fan-housing': light(housing.fanHousing, LIGHT),
  'fan-cover': light(housing.fanCover, LIGHT),
  'cylinder-jacket': light(housing.cylinderJacket, LIGHT),
  'generator': light(fan.generator, LIGHT),
  'generator-shaft': light(fan.generatorShaft, LIGHT),
  'generator-stand': light(housing.generatorStand, LIGHT),
  'crankshaft-pulley': light(fan.crankshaftPulley, LIGHT),
  'v-belt': fan.beltLink,
  'oil-pump': light(oil.oilPump, LIGHT),
  'oil-pump-gears': light(oil.pumpGear, FINE),
  'oil-strainer': light(oil.oilStrainer, COARSE),
  'oil-cooler': light(oil.oilCooler, FINE),
  'cooler-box': light(housing.coolerBox, LIGHT),
  'fuel-pump': light(intake.fuelPump, LIGHT),
  'carburettor': light(intake.carburettor, LIGHT),
  'intake-pipe': light(intake.inletPipe, COARSE),
  'intake-sleeves': light(intake.intakeSleeves, LIGHT),
  'intake-stubs': light(intake.intakeStubs, COARSE),
  'heat-exchangers': light(exhaust.heatExchangers, COARSE),
  'muffler': light(exhaust.muffler, COARSE),
  'distributor': light(ignition.distributor, LIGHT),
  'distributor-shaft': light(ignition.distributorShaft, FINE),
  'ignition-coil': light(ignition.ignitionCoil, LIGHT),
  'ignition-leads': light(ignition.ignitionLeads, COARSE),
  'spark-plug': light(sparkPlug, COARSE),
};
