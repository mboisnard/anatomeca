import type { Solid } from '../../../modelling/solid.ts';
import type { PartId } from '../parts.ts';
import * as bearings from './bearings.ts';
import * as castings from './castings.ts';
import * as differential from './differential.ts';
import * as freeWheels from './free-wheels.ts';
import * as selection from './selection.ts';
import * as shafts from './shafts.ts';
import * as synchronisers from './synchronisers.ts';

/** How each part is made. A part without a shape, or a shape without a part, does not compile. */
export const shapes: Readonly<Record<PartId, () => Solid>> = {
  'primary-shaft': shafts.primaryShaft,
  'first-primary': shafts.firstPrimary,
  'second-primary': shafts.secondPrimary,
  'third-primary': shafts.thirdPrimary,
  'fourth-primary': shafts.fourthPrimary,
  'fifth-primary': freeWheels.fifthPrimary,
  'reverse-primary': shafts.reversePrimary,
  'primary-nut': shafts.primaryNut,
  'primary-rollers': bearings.primaryRollers,
  'secondary-shaft': shafts.secondaryShaft,
  'first-secondary': freeWheels.firstSecondary,
  'second-secondary': freeWheels.secondSecondary,
  'third-secondary': freeWheels.thirdSecondary,
  'fourth-secondary': freeWheels.fourthSecondary,
  'fifth-secondary': freeWheels.fifthSecondary,
  'thrust-washers': shafts.thrustWashers,
  'secondary-screw': shafts.secondaryScrew,
  'secondary-rollers': bearings.secondaryRollers,
  'shaft-bearing': bearings.shaftBearing,
  'first-second-hub': synchronisers.secondaryHub,
  'third-fourth-hub': synchronisers.secondaryHub,
  'fifth-hub': synchronisers.fifthHub,
  'first-second-sleeve': synchronisers.firstSecondSleeve,
  'third-fourth-sleeve': synchronisers.thirdFourthSleeve,
  'fifth-sleeve': synchronisers.fifthSleeve,
  'synchro-ring': synchronisers.synchroRing,
  'synchro-key': synchronisers.key,
  'first-second-fork': selection.firstSecondFork,
  'third-fourth-fork': selection.thirdFourthFork,
  'fifth-fork': selection.fifthFork,
  'reverse-idler': selection.idler,
  'reverse-shaft': selection.idlerShaft,
  'differential-ring': differential.ring,
  'differential-case': differential.differentialCase,
  'cross-pin': differential.crossPin,
  'planet': differential.planet,
  'left-side-gear': differential.leftSideGear,
  'right-side-gear': differential.rightSideGear,
  'large-bearing': bearings.largeBearing,
  'small-bearing': bearings.smallBearing,
  'gear-casing': castings.gearCasing,
  'clutch-casing': castings.clutchCasing,
  'joint-screws': castings.jointScrews,
  'end-cover': castings.endCover,
  'seals': castings.seals,
};
