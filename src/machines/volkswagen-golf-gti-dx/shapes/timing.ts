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
import { beltPlane, camshaftHeight, coolantPump, distributor, intermediateShaft, sprocketRadius, tensioner } from '../layout.ts';

const HALF_BELT = facts.beltWidth.value / 2;
const TOOTH = 3;
const [, SHAFT_Y, SHAFT_Z] = intermediateShaft;
/** The gear that turns the distributor. */
const [GEAR_X] = distributor;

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
  const helicalGear = toothedWheel({ teeth: 13, radius: 19, depth: 4 }, GEAR_X - 12, GEAR_X + 12);
  return union(wheel, cylinderX(14, beltPlane, 178), cylinderX(20, -180, -150), cylinderX(20, 166, 180), helicalGear);
}

export function beltTensioner(): Solid {
  const radius = facts.tensionerRadius.value - 2;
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
  return union(roller, cylinderX(8.9, -12.4, 22));
}

/** The nose of the coolant pump passes in a hollow of the cover, between the belt and the pulley. */
const PUMP_NOSE = 16;

/** Radius of its front edge, and height of the joint between its two halves. */
const EDGE = 6;
const SEAM = 238;

/** The plastic cover, open towards the engine. */
export function beltCover(): Solid {
  const lobes = [
    [
      { radius: sprocketRadius.camshaft, y: camshaftHeight, z: 0 },
      { radius: sprocketRadius.intermediate, y: SHAFT_Y, z: SHAFT_Z },
      { radius: facts.tensionerRadius.value, y: tensioner[1], z: tensioner[2] - 8 },
    ],
    [
      { radius: sprocketRadius.crankshaft + 8, y: 0, z: 0 },
      { radius: sprocketRadius.intermediate, y: SHAFT_Y, z: SHAFT_Z },
      { radius: facts.tensionerRadius.value, y: tensioner[1], z: tensioner[2] - 8 },
    ],
  ];
  /** The two lobes that shelter the belt, with a round edge at the front. */
  function around(margin: number, from: number, to: number, edge = EDGE): Solid {
    const round = [0, 0.13, 0.5, 1].map((part) => ({
      x: from + part * edge,
      inset: edge * (1 - Math.sqrt(part * (2 - part))),
    }));
    return union(...lobes.map((lobe) => hull(...lobe.flatMap(({ radius, y, z }) => [
      ...round.map(({ x, inset }) => cylinderX(radius + margin - inset, x, x + 0.01, { y, z })),
      cylinderX(radius + margin, to - 0.01, to, { y, z }),
    ]))));
  }
  const [outside, inside] = [beltPlane - 14.5, beltPlane + 16];
  function hollow(clearance: number): Solid {
    return cylinderX(PUMP_NOSE + clearance, outside - 1, inside + 2, { y: coolantPump[1], z: coolantPump[2] });
  }
  const flange = around(13, inside - 3, inside, 0).subtract(around(9, inside - 6, inside + 1, 0));
  // The upper half lifts off, just above the alternator
  const seam = boxBetween([-300, SEAM, -200], [0, SEAM + 1.4, 200])
    .subtract(around(8.8, outside + 1.2, inside + 1, EDGE - 1));
  return around(10, outside, inside)
    .subtract(hollow(3))
    .subtract(around(8, outside + 2, inside + 1, EDGE - 2).subtract(hollow(5)))
    .add(flange.subtract(hollow(3)))
    .subtract(seam)
    .subtract(cylinderX(24, outside - 1, inside + 1));
}
