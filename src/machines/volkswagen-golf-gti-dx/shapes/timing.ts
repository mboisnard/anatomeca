import { toDegrees } from '../../../core/angle.ts';
import { hexNut } from '../../../modelling/fasteners.ts';
import { gear } from '../../../modelling/gear.ts';
import {
  cylinderX,
  plateX,
  turnedX,
  union,
  type SidePoint,
  type Solid,
} from '../../../modelling/solid.ts';
import { standardBelt, toothedLink, toothedWheel } from '../../../modelling/toothed-belt.ts';
import { facts } from '../facts.ts';
import {
  beltPlane,
  distributor,
  distributorDrive,
  sprocketRadius,
  toothAngles,
} from '../layout.ts';
import { BLOCK_END } from './ends.ts';

const BELT = standardBelt({
  pitch: facts.beltPitch.value,
  width: facts.beltWidth.value,
  toothHeight: facts.beltToothHeight.value,
  toothWidth: facts.beltToothWidth.value,
});
const HALF_BELT = BELT.width / 2;
/** The gear that turns the distributor. */
const [GEAR_X] = distributor;
/** Radius of the two bearings of the shaft, measured on the section of the related 1.5 litre engine. */
export const SHAFT_JOURNAL = 21;
/** Where the seal of its flange rubs, measured there too. */
export const SHAFT_NOSE = 16;

/** The stud that holds the tensioner. */
const STUD = 4.5;

export function beltLink(): Solid {
  return toothedLink(BELT);
}

export function crankshaftSprocket(): Solid {
  return toothedWheel(BELT, facts.crankshaftSprocketTeeth.value, 15.2).translate([beltPlane, 0, 0]);
}

/** A large wheel is emptied between its hub and its rim. */
function spokedSprocket(teeth: number, radius: number): Solid {
  const rim = radius - 11;
  const windows = Array.from({ length: 5 }, (_, i) => {
    const middle = ((i + 0.5) / 5) * 2 * Math.PI;
    const corners = [[29, -0.34], [rim, -0.46], [rim + 3, 0], [rim, 0.46], [29, 0.34]] as const;
    return plateX(corners.map(([distance, side]): SidePoint => (
      [distance * Math.sin(middle + side), distance * Math.cos(middle + side)])), -30, 30);
  });
  const recess = [-1, 1].map((side) => cylinderX(rim + 2, side > 0 ? 5 : -20, side > 0 ? 20 : -5)
    .subtract(cylinderX(22, -30, 30)));
  return union(
    toothedWheel(BELT, teeth, 14).subtract(union(...windows, ...recess)),
    cylinderX(15, -HALF_BELT - 2.5, -HALF_BELT + 2),
  );
}

export function camshaftSprocket(): Solid {
  return spokedSprocket(facts.camshaftSprocketTeeth.value, sprocketRadius.camshaft);
}

/** The shaft and its wheel turn as one, around the origin. */
export function intermediateShaftWithSprocket(): Solid {
  const wheel = spokedSprocket(facts.intermediateSprocketTeeth.value, sprocketRadius.intermediate)
    .translate([beltPlane, 0, 0]);
  // When cylinder 1 fires, one of its teeth points to the distributor, at the front
  const helicalGear = gear(distributorDrive.shaft, GEAR_X - 10, GEAR_X + 10)
    .rotate([90 + facts.distributorForwardLean.value - toDegrees(toothAngles.intermediate), 0, 0]);
  const shaft = union(
    cylinderX(11, beltPlane, 100),
    cylinderX(SHAFT_NOSE, beltPlane + HALF_BELT + 2, -174),
    cylinderX(SHAFT_JOURNAL, -174, -158),
    cylinderX(SHAFT_JOURNAL, 98, 116),
    cylinderX(14.5, 110, GEAR_X + 10),
  );
  return union(wheel, shaft, helicalGear);
}

export function beltTensioner(): Solid {
  const radius = facts.tensionerRadius.value - 2;
  const face = -BLOCK_END - beltPlane;
  const roller = turnedX([
    [9, -12],
    [radius - 6, -12],
    [radius - 4, -11],
    [radius, -11],
    [radius, 11],
    [radius - 4, 11],
    [radius - 6, 13],
    [9, 13],
  ]);
  // Section: its hub stands on the head, and the stud that holds it goes through the belt cover
  const stud = union(cylinderX(STUD, -12.4, 0), hexNut(8).rotate([0, 0, 90]).translate([-12.4, 0, 0]));
  return union(roller, cylinderX(8.9, -12.4, 14), cylinderX(11, 13.5, face), stud);
}
