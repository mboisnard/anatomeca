import { lighter, type Solid } from '../../../modelling/solid.ts';
import type { PartId } from '../parts.ts';
import { block } from './block.ts';
import {
  connectingRod,
  crankshaft,
  mainBearingCaps,
  mainBearingShells,
  piston,
  pistonPin,
  pistonRings,
  vibrationDamper,
} from './bottom-end.ts';
import { leftCamshaftHousing, leftChainCover, rightCamshaftHousing, rightChainCover } from './covers.ts';
import { leftExhaustManifold, rightExhaustManifold } from './exhaust.ts';
import { leftCylinderHead, leftHeadGasket, rightCylinderHead, rightHeadGasket } from './head.ts';
import { frontCover, lowerSump, timingCover, upperSump } from './housings.ts';
import {
  fuelPump,
  fuelRail,
  ignitionCoil,
  injector,
  leftFuelLine,
  pumpTappet,
  rightFuelLine,
  sparkPlug,
} from './ignition.ts';
import {
  airPipe,
  chargeAirCooler,
  connectingPipe,
  leftChargePipe,
  leftColdPipe,
  leftIntakeManifold,
  rightChargePipe,
  rightColdPipe,
  rightIntakeManifold,
  throttle,
} from './intake.ts';
import { oilPumpHousing, oilPumpSprocket } from './oil-pump.ts';
import {
  camshaftAdjuster,
  guideRails,
  intermediateGear,
  oilPumpChainLink,
  oilPumpChainRails,
  tensioningRails,
  timingChainLink,
} from './timing.ts';
import {
  bearingHousing,
  leftCompressorHousing,
  leftTurbineHousing,
  leftTurbochargerWheels,
  rightCompressorHousing,
  rightTurbineHousing,
  rightTurbochargerWheels,
} from './turbocharger.ts';
import {
  actuatorPin,
  camActuator,
  exhaustCamshaft,
  exhaustValve,
  fixedCams,
  inletCamshaft,
  inletValve,
  rockerSupport,
  rollerRocker,
  slidingCams,
  valveSpring,
} from './valvetrain.ts';

/**
 * How far a surface may move to have fewer faces, in millimetres: the engine has more than five hundred solids on the
 * screen. What slides or rolls on another part keeps all of its faces.
 */
const [FINE, LIGHT] = [0.12, 0.3];

/** Each part, drawn where its placement expects it: at its place in the engine, or around its own axis. */
export const shapes: Readonly<Record<PartId, () => Solid>> = {
  'block': () => lighter(block(), FINE),
  'crankshaft': () => lighter(crankshaft(), LIGHT),
  'main-bearing-shells': mainBearingShells,
  'main-bearing-caps': () => lighter(mainBearingCaps(), FINE),
  'connecting-rod': () => lighter(connectingRod(), LIGHT),
  'piston': () => lighter(piston(), FINE),
  'piston-rings': () => lighter(pistonRings(), FINE),
  'piston-pin': () => lighter(pistonPin(), LIGHT),
  'vibration-damper': () => lighter(vibrationDamper(), LIGHT),
  'front-cover': () => lighter(frontCover(), LIGHT),
  'timing-cover': () => lighter(timingCover(), LIGHT),
  'upper-sump': () => lighter(upperSump(), LIGHT),
  'lower-sump': () => lighter(lowerSump(), LIGHT),
  'right-head-gasket': () => lighter(rightHeadGasket(), LIGHT),
  'left-head-gasket': () => lighter(leftHeadGasket(), LIGHT),
  'right-cylinder-head': () => lighter(rightCylinderHead(), FINE),
  'left-cylinder-head': () => lighter(leftCylinderHead(), FINE),
  'right-camshaft-housing': () => lighter(rightCamshaftHousing(), LIGHT),
  'left-camshaft-housing': () => lighter(leftCamshaftHousing(), LIGHT),
  'inlet-camshaft': () => lighter(inletCamshaft(), LIGHT),
  'exhaust-camshaft': () => lighter(exhaustCamshaft(), LIGHT),
  'fixed-cams': () => lighter(fixedCams(), FINE),
  'sliding-cams': () => lighter(slidingCams(), FINE),
  'cam-actuator': () => lighter(camActuator(), LIGHT),
  'actuator-pin': actuatorPin,
  'roller-rocker': rollerRocker,
  'rocker-support': rockerSupport,
  'inlet-valve': () => lighter(inletValve(), FINE),
  'exhaust-valve': () => lighter(exhaustValve(), FINE),
  'valve-spring': valveSpring,
  'intermediate-gear': () => lighter(intermediateGear(), LIGHT),
  'timing-chain': timingChainLink,
  'camshaft-adjuster': () => lighter(camshaftAdjuster(), LIGHT),
  'guide-rails': guideRails,
  'tensioning-rails': tensioningRails,
  'right-chain-cover': () => lighter(rightChainCover(), LIGHT),
  'left-chain-cover': () => lighter(leftChainCover(), LIGHT),
  'oil-pump': () => lighter(oilPumpHousing(), LIGHT),
  'oil-pump-sprocket': () => lighter(oilPumpSprocket(), FINE),
  'oil-pump-chain': oilPumpChainLink,
  'oil-pump-chain-rails': oilPumpChainRails,
  'right-exhaust-manifold': () => lighter(rightExhaustManifold(), LIGHT),
  'left-exhaust-manifold': () => lighter(leftExhaustManifold(), LIGHT),
  'right-turbine-housing': () => lighter(rightTurbineHousing(), LIGHT),
  'left-turbine-housing': () => lighter(leftTurbineHousing(), LIGHT),
  'bearing-housing': () => lighter(bearingHousing(), LIGHT),
  'right-compressor-housing': () => lighter(rightCompressorHousing(), LIGHT),
  'left-compressor-housing': () => lighter(leftCompressorHousing(), LIGHT),
  'right-turbocharger-wheels': () => lighter(rightTurbochargerWheels(), FINE),
  'left-turbocharger-wheels': () => lighter(leftTurbochargerWheels(), FINE),
  'air-pipe': () => lighter(airPipe(), LIGHT),
  'right-charge-pipe': () => lighter(rightChargePipe(), LIGHT),
  'left-charge-pipe': () => lighter(leftChargePipe(), LIGHT),
  'connecting-pipe': () => lighter(connectingPipe(), LIGHT),
  'charge-air-cooler': () => lighter(chargeAirCooler(), LIGHT),
  'right-cold-pipe': () => lighter(rightColdPipe(), LIGHT),
  'left-cold-pipe': () => lighter(leftColdPipe(), LIGHT),
  'throttle': () => lighter(throttle(), LIGHT),
  'right-intake-manifold': () => lighter(rightIntakeManifold(), LIGHT),
  'left-intake-manifold': () => lighter(leftIntakeManifold(), LIGHT),
  'injector': () => lighter(injector(), LIGHT),
  'fuel-rail': () => lighter(fuelRail(), LIGHT),
  'fuel-pump': () => lighter(fuelPump(), LIGHT),
  'pump-tappet': () => lighter(pumpTappet(), LIGHT),
  'right-fuel-line': rightFuelLine,
  'left-fuel-line': leftFuelLine,
  'spark-plug': () => lighter(sparkPlug(), LIGHT),
  'ignition-coil': () => lighter(ignitionCoil(), LIGHT),
};
