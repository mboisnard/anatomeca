import {
  boxBetween,
  cylinderX,
  hull,
  plateX,
  toothedWheel,
  turnedX,
  union,
  type SidePoint,
  type Solid,
} from '../../../modelling/solid.ts';
import { facts } from '../facts.ts';
import { beltPlane, camshaftHeight, coolantPump, intermediateShaft, sprocketRadius, tensioner } from '../layout.ts';

const HALF_BELT = facts.beltWidth.value / 2;
const TOOTH = 3;
const [, SHAFT_Y, SHAFT_Z] = intermediateShaft;

/** One tooth of the belt and its share of the back, upright, with the pitch line at the origin and the tooth at -z. */
export function beltLink(): Solid {
  const half = facts.beltPitch.value / 2 + 0.5;
  return union(
    boxBetween([-HALF_BELT, -half, -0.4], [HALF_BELT, half, 2]),
    plateX([[-0.3, -2.3], [-0.3, 2.3], [-TOOTH + 0.3, 1.5], [-TOOTH + 0.3, -1.5]], -HALF_BELT, HALF_BELT),
  );
}

function sprocket(teeth: number, radius: number, hub: number): Solid {
  const [from, to] = [-HALF_BELT - 2, HALF_BELT + 2];
  return toothedWheel({ teeth, radius: radius - 0.4, depth: TOOTH }, from, to)
    .subtract(cylinderX(hub, from - 1, to + 1));
}

export function crankshaftSprocket(): Solid {
  return sprocket(facts.crankshaftSprocketTeeth.value, sprocketRadius.crankshaft, 15.2).translate([beltPlane, 0, 0]);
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
    sprocket(teeth, radius, 14).subtract(union(...windows, ...recess)),
    cylinderX(15, -HALF_BELT - 7, -HALF_BELT + 2),
  );
}

export function camshaftSprocket(): Solid {
  return spokedSprocket(facts.camshaftSprocketTeeth.value, sprocketRadius.camshaft);
}

/** The shaft and its wheel turn as one, around the origin. */
export function intermediateShaftWithSprocket(): Solid {
  const wheel = spokedSprocket(facts.intermediateSprocketTeeth.value, sprocketRadius.intermediate)
    .translate([beltPlane, 0, 0]);
  const helicalGear = toothedWheel({ teeth: 13, radius: 19, depth: 4 }, 88, 112);
  return union(wheel, cylinderX(14, beltPlane, 130), cylinderX(20, -180, -150), cylinderX(20, 112, 132), helicalGear);
}

export function beltTensioner(): Solid {
  const radius = facts.tensionerRadius.value - 2;
  const roller = turnedX([
    [9, -13],
    [radius - 6, -13],
    [radius - 4, -11],
    [radius, -11],
    [radius, 11],
    [radius - 4, 11],
    [radius - 6, 13],
    [9, 13],
  ]);
  return union(roller, cylinderX(12, -16, -12), cylinderX(8.9, -16, 22));
}

/** The nose of the coolant pump passes in a hollow of the cover, between the belt and the pulley. */
const PUMP_NOSE = 16;

/** The plastic cover, open towards the engine. */
export function beltCover(): Solid {
  function around(margin: number, from: number, to: number): Solid {
    return union(
      hull(
        cylinderX(sprocketRadius.camshaft + margin, from, to, { y: camshaftHeight }),
        cylinderX(sprocketRadius.intermediate + margin, from, to, { y: SHAFT_Y, z: SHAFT_Z }),
        cylinderX(facts.tensionerRadius.value + margin, from, to, { y: tensioner[1], z: tensioner[2] - 8 }),
      ),
      hull(
        cylinderX(sprocketRadius.crankshaft + margin + 8, from, to),
        cylinderX(sprocketRadius.intermediate + margin, from, to, { y: SHAFT_Y, z: SHAFT_Z }),
        cylinderX(facts.tensionerRadius.value + margin, from, to, { y: tensioner[1], z: tensioner[2] - 8 }),
      ),
    );
  }
  const [outside, inside] = [beltPlane - 20, beltPlane + 16];
  function hollow(clearance: number): Solid {
    return cylinderX(PUMP_NOSE + clearance, outside - 1, inside + 2, { y: coolantPump[1], z: coolantPump[2] });
  }
  return around(10, outside, inside)
    .subtract(hollow(3))
    .subtract(around(7.5, outside + 2.5, inside + 1).subtract(hollow(5)))
    .subtract(cylinderX(24, outside - 1, inside));
}
