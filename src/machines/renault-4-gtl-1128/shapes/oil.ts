import { toDegrees } from '../../../core/angle.ts';
import { hexNut } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import { gear } from '../../../modelling/gear.ts';
import {
  boxBetween,
  cylinderY,
  cylinderZ,
  hull,
  turnedY,
  union,
  type Solid,
} from '../../../modelling/solid.ts';
import { DISTRIBUTOR_LEAN, distributorDrive, GEAR_HEIGHT, onDistributor } from '../layout.ts';
import { DISTRIBUTOR_BORE, OIL_FILTER, OIL_PUMP, STRAINER } from '../stations.ts';

const { gears: [GEARS_FROM, GEARS_TO], shaft: SHAFT, spacing, teeth } = OIL_PUMP;
const COVER = 9;
/** Inside the gear of the distributor. */
const SPLINE_TOP = GEAR_HEIGHT - 4;
/** Between two pairs of teeth and the wall that carries the oil around. */
const TIP = spacing / 2 + (spacing / teeth) + 0.3;

/** Around the shaft of the distributor, from the level of the crankshaft. */
export function leaned(solid: Solid): Solid {
  return solid.rotate([toDegrees(DISTRIBUTOR_LEAN), 0, 0]);
}

/** What is drawn upright on this shaft goes to its place. */
export function leaning(solid: Solid): Solid {
  return leaned(solid).translate([...onDistributor([0, 0, 0])]);
}

/** Three screws hang it under the block. Its lower cover carries the strainer, close to the bottom of the sump. */
export function oilPump(): Solid {
  const flange = hull(
    ...OIL_PUMP.screws.map(([x, z]) => cylinderY(8, -8, 0, { x, z })),
    cylinderY(12, -8, 0, { x: 0, z: 97 }),
  );
  const top = GEARS_TO + 8;
  const body = leaning(union(
    hull(...[0, -spacing].map((z) => cylinderY(TIP + 3, GEARS_FROM, top, { z }))),
    cylinderY(10, top - 1, top + 12),
  ));
  const legs = OIL_PUMP.screws.map(([x, z]) => hull(
    boxBetween([x * 0.6 - 4, -8, z * 0.9 + 9.7 - 4], [x * 0.6 + 4, -6, z * 0.9 + 9.7 + 4]),
    boxBetween([x * 0.5 - 4, top, z * 0.8 + 18 - 4], [x * 0.5 + 4, top + 1, z * 0.8 + 18 + 4]),
  ));
  const hollow = leaning(union(
    ...[0, -spacing].map((z) => cylinderY(TIP, GEARS_FROM - 1, GEARS_TO + 0.2, { z })),
    cylinderY(SHAFT + 0.1, GEARS_TO, 20),
    cylinderY(SHAFT + 0.1, GEARS_TO, GEARS_TO + 5, { z: -spacing }),
  ));
  const coverScrews = [[-19, 8], [19, 8], [-19, -spacing - 4], [19, -spacing - 4]] as const;
  const [low, high] = [GEARS_FROM - COVER, GEARS_FROM];
  const cover = leaning(hull(
    ...[0, -spacing].map((z) => cylinderY(TIP + 4, low, high, { z })),
    ...coverScrews.map(([x, z]) => cylinderY(6, low, high, { x, z })),
  ));
  const { x, z, radius, top: roof } = STRAINER;
  const pan = turnedY([
    [0, roof],
    [16, roof],
    [radius - 2, roof - 8],
    [radius, roof - 9],
    [radius, roof - 14],
    [radius - 2, roof - 14],
    [radius - 2, roof - 11],
    [15, roof - 3],
    [0, roof - 3],
  ]).translate([x, 0, z]);
  const arm = hull(
    cylinderY(10, roof - 3, roof + 4, { x, z: z + 14 }),
    leaning(cylinderY(10, GEARS_FROM - COVER - 5, GEARS_FROM - COVER + 2, { z: -spacing - 6 })),
  );
  const mesh = finish('steel', cylinderY(radius - 1.9, roof - 13.5, roof - 12.5, { x, z }));
  const screws = [
    ...OIL_PUMP.screws.map(([along, across]) => hexNut(7).rotate([180, 0, 0]).translate([along, -8, across])),
    ...coverScrews.map(([along, across]) => leaning(
      hexNut(6).rotate([180, 0, 0]).translate([along, GEARS_FROM - COVER, across]),
    )),
  ];
  const bowl = hull(
    cylinderY(8, roof - 2.9, roof - 1, { x, z: z + 14 }),
    cylinderY(10, roof - 4, roof - 2.9, { x, z }),
  );
  return union(union(flange, body, ...legs).subtract(hollow), cover, union(arm, pan).subtract(bowl), mesh, ...screws);
}

/** The long shaft goes up into the gear of the distributor, that turns it. Around its axis, already leaning. */
export function oilPumpDrive(): Solid {
  return leaned(union(
    pinion(),
    cylinderY(SHAFT, GEARS_TO - 1, SPLINE_TOP - 16),
    // The splines
    gear({ teeth: 10, radius: SHAFT - 0.7 }, SPLINE_TOP - 17, SPLINE_TOP).rotate([0, 0, 90]),
  ));
}

/** The other gear turns free, on a pin of the body. */
export function oilPumpIdler(): Solid {
  return leaned(union(pinion(), cylinderY(SHAFT, GEARS_TO - 1, GEARS_TO + 4.8)));
}

/** Eleven is odd: a tooth on one side faces a gap on the other, so that the two gears can be alike. */
function pinion(): Solid {
  return gear({ teeth, radius: spacing / 2 }, GEARS_FROM + 0.1, GEARS_TO).rotate([90, 0, 90]);
}

/** Worked by the wheel of the camshaft. Its ends slide on the block, and splines carry the shafts above and below. */
export function distributorGear(): Solid {
  const { distributor } = distributorDrive;
  // One of its gaps holds the tooth of the camshaft that is nearest when cylinder 1 fires
  const inAGap = (3 / 8) * (360 / distributor.teeth);
  const wheel = gear(distributor, -13, 13)
    .rotate([inAGap, 0, 90])
    .rotate([0, -90, 0])
    .translate([0, GEAR_HEIGHT, 0]);
  return leaned(union(wheel, cylinderY(9, DISTRIBUTOR_BORE.step + 0.2, GEAR_HEIGHT + 24))
    .subtract(union(
      cylinderY(SHAFT + 0.1, 0, SPLINE_TOP + 1),
      // The end of the shaft of the distributor goes into this slot
      boxBetween([-10, GEAR_HEIGHT + 17, -2.5], [10, GEAR_HEIGHT + 25, 2.5]),
    )));
}

/** Screwed on the side of the block, on a rubber ring. The paper inside is not drawn. */
export function oilFilter(): Solid {
  const { x, y, face } = OIL_FILTER;
  const can = turnedY([
    [0, 3],
    [33, 3],
    [37, 5],
    [38, 8],
    [38, 78],
    [34, 84],
    [0, 86],
  ]).rotate([90, 0, 0]);
  const seal = finish('rubber', cylinderZ(33, 0, 3).subtract(cylinderZ(28, -1, 4)));
  return union(can, seal).translate([x, y, face]);
}
