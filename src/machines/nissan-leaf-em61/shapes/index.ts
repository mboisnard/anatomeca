import type { Solid } from '../../../modelling/solid.ts';
import type { PartId } from '../parts.ts';
import * as bearings from './bearings.ts';
import * as cable from './cable.ts';
import * as differential from './differential.ts';
import * as gears from './gears.ts';
import * as motorCasing from './motor-casing.ts';
import * as parking from './parking.ts';
import * as reducerCasing from './reducer-casing.ts';
import * as resolver from './resolver.ts';
import * as rotor from './rotor.ts';
import * as stator from './stator.ts';
import * as windings from './windings.ts';

/** How each part is made. A part without a shape, or a shape without a part, does not compile. */
export const shapes: Readonly<Record<PartId, () => Solid>> = {
  'stator-core': stator.statorCore,
  'phase-a': () => windings.phaseCoils(0),
  'phase-b': () => windings.phaseCoils(1),
  'phase-c': () => windings.phaseCoils(2),
  'connection-ring': windings.connectionRing,
  'power-cable': cable.powerCable,
  'rotor-core': rotor.rotorCore,
  'large-magnets': rotor.largeMagnets,
  'small-magnets': rotor.smallMagnets,
  'end-plates': rotor.endPlates,
  'motor-shaft': rotor.motorShaft,
  'front-bearing': bearings.frontBearing,
  'rear-bearing': bearings.rearBearing,
  'bearing-retainer': bearings.bearingRetainer,
  'resolver-stator': resolver.resolverStator,
  'resolver-rotor': resolver.resolverRotor,
  'motor-pinion': gears.motorPinion,
  'intermediate-wheel': gears.intermediateWheel,
  'intermediate-shaft': gears.intermediateShaft,
  'gear-bearing': bearings.gearBearing,
  'shaft-bearing': bearings.shaftBearing,
  'ground-brush': reducerCasing.groundBrush,
  'ring-gear': gears.ringGear,
  'ring-bolts': gears.ringBolts,
  'differential-case': differential.differentialCase,
  'cross-pin': differential.crossPin,
  'planet': differential.planet,
  'left-side-gear': differential.leftSideGear,
  'right-side-gear': differential.rightSideGear,
  'axle-bearing': bearings.axleBearing,
  'parking-wheel': gears.parkingWheel,
  'parking-pawl': parking.parkingPawl,
  'parking-guide': parking.parkingGuide,
  'parking-rod': parking.parkingRod,
  'parking-actuator': parking.parkingActuator,
  'housing': motorCasing.housing,
  'front-plate': motorCasing.frontPlate,
  'rear-cover': motorCasing.rearCover,
  'terminal-lid': motorCasing.terminalLid,
  'resolver-cap': motorCasing.resolverCap,
  'cover-seal': motorCasing.coverSeal,
  'inner-case': reducerCasing.innerCase,
  'outer-case': reducerCasing.outerCase,
  'case-screws': reducerCasing.screws,
  'seals': bearings.seals,
};
