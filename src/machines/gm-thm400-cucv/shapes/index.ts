import type { Solid } from '../../../modelling/solid.ts';
import type { PartId } from '../parts.ts';
import * as casing from './case.ts';
import * as clutches from './clutches.ts';
import * as controls from './controls.ts';
import * as converter from './converter.ts';
import * as train from './gear-train.ts';
import * as oilPump from './oil-pump.ts';
import * as pan from './pan.ts';
import * as plates from './plates.ts';
import * as shafts from './shafts.ts';

/** How each part is made. A part without a shape, or a shape without a part, does not compile. */
export const shapes: Readonly<Record<PartId, () => Solid>> = {
  'converter-cover': converter.converterCover,
  'converter-pump': converter.converterPump,
  'turbine': converter.turbine,
  'stator': converter.stator,
  'stator-shaft': shafts.statorShaft,
  'pump-body': oilPump.pumpBody,
  'pump-cover': oilPump.pumpCover,
  'pump-drive-gear': oilPump.driveGear,
  'pump-driven-gear': oilPump.drivenGear,
  'pump-bolts': oilPump.pumpBolts,
  'oil-filter': controls.oilFilter,
  'turbine-shaft': shafts.turbineShaft,
  'forward-housing': clutches.forwardHousing,
  'forward-piston': clutches.forwardPiston,
  'forward-spring': clutches.forwardSpring,
  'forward-steel-plate': plates.forwardSteelPlate,
  'forward-waved-plate': plates.forwardWavedPlate,
  'forward-faced-plate': plates.drumFacedPlate,
  'forward-hub': clutches.forwardHub,
  'direct-hub': clutches.directHub,
  'direct-housing': clutches.directHousing,
  'direct-piston': clutches.directPiston,
  'direct-spring': clutches.directSpring,
  'direct-steel-plate': plates.directSteelPlate,
  'direct-faced-plate': plates.drumFacedPlate,
  'front-band': train.frontBand,
  'intermediate-race': train.intermediateRace,
  'intermediate-rollers': train.intermediateRollers,
  'backing-plate': plates.backingPlate,
  'intermediate-faced-plate': plates.intermediateFacedPlate,
  'intermediate-steel-plate': plates.intermediateSteelPlate,
  'intermediate-waved-plate': plates.intermediateWavedPlate,
  'intermediate-piston': train.intermediatePiston,
  'intermediate-spring': clutches.intermediateSpring,
  'centre-support': train.centreSupport,
  'low-rollers': train.lowRollers,
  'main-shaft': shafts.mainShaft,
  'sun-shaft': shafts.sunShaft,
  'sun-gear': shafts.sunGear,
  'reaction-carrier': train.reactionCarrier,
  'front-planet': train.planet,
  'rear-band': train.rearBand,
  'output-carrier': train.outputCarrier,
  'rear-planet': train.planet,
  'rear-ring': train.rearRing,
  'output-shaft': shafts.outputShaft,
  'valve-body': controls.valveBody,
  'manual-valve': controls.manualValve,
  'first-second-valve': controls.shiftValve,
  'second-third-valve': controls.shiftValve,
  'valve-spring': controls.valveSpring,
  'governor': controls.governorAssembly,
  'governor-cover': controls.governorCover,
  'modulator': controls.modulator,
  'rear-servo': controls.rearServo,
  'servo-cover': controls.servoCover,
  'case': casing.gearboxCase,
  'case-rings': casing.caseRings,
  'bell-cover': casing.bellCover,
  'oil-pan': pan.oilPan,
};
