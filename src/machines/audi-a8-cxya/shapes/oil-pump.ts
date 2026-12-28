import { chainSprocket } from '../../../modelling/chain.ts';
import { hexagonX } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import { boxBetween, cylinderX, cylinderY, hull, union, type Solid } from '../../../modelling/solid.ts';
import { smoothLine, tube } from '../../../modelling/tube.ts';
import { oilPump, oilPumpPlane, sprocketRadius } from '../chain-drive.ts';
import { facts } from '../facts.ts';
import { PUMP_ROOM } from './block.ts';
import { SUMP } from './housings.ts';

/** After the figures of p. 48 and 49 of the course. The pump hangs from the block by its flange. */
const [, Y, Z] = oilPump;
const BODY = { from: -196, to: -142, radius: 38 };

export function oilPumpHousing(): Solid {
  const top = PUMP_ROOM.top - 0.12;
  const body = hull(
    cylinderX(BODY.radius, BODY.from + 4, BODY.to, { y: Y, z: Z }),
    cylinderX(20, BODY.from + 4, BODY.to, { y: Y + 14, z: Z + 26 }),
  );
  const flange = hull(
    ...[-186, -128].flatMap((x) => [Z - 32, Z + 40].map((z) => cylinderY(9, top - 8, top, { x, z }))),
  );
  const neck = hull(
    boxBetween([-184, top - 10, Z - 24], [-136, top - 6, Z + 26]),
    boxBetween([-180, Y, Z - 22], [-144, Y + 6, Z + 22]),
  );
  const legs = [[-186, Z - 32], [-186, Z + 40], [-128, Z + 40]].map(
    ([x = 0, z = 0]) => cylinderY(8, top - 34, top - 6, { x, z }),
  );
  // From the strainer, in the lowest part of the sump, to the pump
  const way = [[-150, Y - 26, Z - 14], [-146, -118, 110], [-134, -148, 70], [-120, -172, 34]] as const;
  const suction = tube(smoothLine(way, 12), { radius: 13, steps: 14, sides: 12 });
  const strainer = hull(
    cylinderY(20, SUMP.bottom + 9, SUMP.bottom + 15, { x: -118, z: 32 }),
    cylinderY(13, -176, -172, { x: -120, z: 34 }),
  );
  return union(body, flange, neck, ...legs, finish('black-plastic', union(suction, strainer)))
    .subtract(cylinderX(8.3, -300, BODY.from + 20, { y: Y, z: Z }));
}

/** Drawn around its shaft, with a gap of its wheel at the top. */
export function oilPumpSprocket(): Solid {
  const windows = [0, 60, 120, 180, 240, 300].map((degrees) => (
    cylinderX(7, oilPumpPlane - 5, oilPumpPlane + 5, { y: 20 }).rotate([degrees, 0, 0])));
  const wheel = chainSprocket({
    teeth: facts.oilPumpSprocketTeeth.value,
    radius: sprocketRadius.oilPump,
    roller: 2.4,
    gapAt: 0,
  }, oilPumpPlane - 1.8, oilPumpPlane + 1.8);
  return union(
    wheel.subtract(union(...windows)),
    cylinderX(8, oilPumpPlane, BODY.from + 18),
    hexagonX(15, oilPumpPlane - 5, oilPumpPlane),
  );
}
