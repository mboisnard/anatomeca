import type { Solid } from '../../../modelling/solid.ts';
import { sparkPlug } from '../../../modelling/spark-plug.ts';
import type { PartId } from '../parts.ts';
import { FUEL_PUMP } from '../stations.ts';
import { block } from './block.ts';
import * as breathing from './breathing.ts';
import * as cooling from './cooling.ts';
import * as covers from './covers.ts';
import * as crankGear from './crank-gear.ts';
import { cylinderHead, headGasket } from './head.ts';
import * as ignition from './ignition.ts';
import * as oil from './oil.ts';
import * as timing from './timing.ts';
import * as valveGear from './valve-gear.ts';

export const shapes: Readonly<Record<PartId, () => Solid>> = {
  'block': block,
  'cylinder-liner': crankGear.cylinderLiner,
  'crankshaft': crankGear.crankshaft,
  'crankshaft-seal': crankGear.crankshaftSeal,
  'main-bearing-caps': crankGear.mainBearingCaps,
  'connecting-rod': crankGear.connectingRod,
  'piston': crankGear.piston,
  'piston-rings': crankGear.pistonRings,
  'piston-pin': crankGear.pistonPin,
  'flywheel': crankGear.flywheel,
  'camshaft': valveGear.camshaft,
  'tappet': valveGear.tappet,
  'pushrod': valveGear.pushrod,
  'front-rocker': valveGear.frontRocker,
  'rear-rocker': valveGear.rearRocker,
  'rocker-shaft': valveGear.rockerShaft,
  'inlet-valve': valveGear.inletValve,
  'exhaust-valve': valveGear.exhaustValve,
  'valve-spring': valveGear.valveSpring,
  'spring-retainer': valveGear.springRetainer,
  'timing-chain': timing.timingChainLink,
  'crankshaft-sprocket': timing.crankshaftSprocket,
  'camshaft-sprocket': timing.camshaftSprocket,
  'camshaft-plate': timing.camshaftPlate,
  'chain-tensioner': timing.chainTensioner,
  'timing-cover': timing.timingCover,
  'cylinder-head': cylinderHead,
  'head-gasket': headGasket,
  'rocker-cover': covers.rockerCover,
  'oil-sump': covers.oilSump,
  'oil-pump': oil.oilPump,
  'oil-pump-drive': oil.oilPumpDrive,
  'oil-pump-idler': oil.oilPumpIdler,
  'oil-filter': oil.oilFilter,
  'distributor-gear': oil.distributorGear,
  'distributor': ignition.distributor,
  'distributor-rotor': ignition.distributorRotor,
  'ignition-leads': ignition.ignitionLeads,
  'spark-plug': sparkPlug,
  'water-pump': cooling.waterPumpBody,
  'water-pump-impeller': cooling.waterPumpImpeller,
  'water-pump-pulley': cooling.waterPumpPulley,
  'camshaft-pulley': cooling.camshaftPulley,
  'belt-tensioner': cooling.beltTensionerArm,
  'belt-roller': cooling.beltRoller,
  'water-pump-belt': cooling.waterPumpBelt,
  'fuel-pump': () => cooling.fuelPump(FUEL_PUMP),
  'manifold': breathing.manifold,
  'carburettor': breathing.carburettor,
  'air-filter': breathing.airFilter,
};
