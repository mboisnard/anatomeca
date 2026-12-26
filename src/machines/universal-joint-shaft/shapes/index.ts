import {
  boxBetween,
  cylinderX,
  cylinderY,
  cylinderZ,
  hull,
  turnedX,
  union,
  type Solid,
} from '../../../modelling/solid.ts';
import { facts } from '../facts.ts';
import type { PartId } from '../parts.ts';

const HALF_PIN = facts.crossSpan.value / 2;
const TUBE = facts.tubeDiameter.value / 2;
const HALF_SHAFT = facts.jointSpacing.value / 2;
const PIN = 8;
const CUP = 13;
/** A fork starts here, far enough from the joint for the other fork to swing. */
const FORK = 56;

/** The fork of a shaft that comes from -x: two arms that hold a pin along y, centred on the origin. */
function yoke(): Solid {
  const arm = hull(
    cylinderY(19, HALF_PIN - 13, HALF_PIN),
    boxBetween([-FORK, HALF_PIN - 18, -16], [-FORK + 4, HALF_PIN - 6, 16]),
  );
  const rim = HALF_PIN - 4;
  const base = turnedX([[0, -FORK - 14], [TUBE, -FORK - 14], [rim, -FORK - 4], [rim, -FORK + 4], [0, -FORK + 4]]);
  return union(base, arm, arm.rotate([180, 0, 0])).subtract(cylinderY(CUP + 0.3, -HALF_PIN - 5, HALF_PIN + 5));
}

function endShaft(): Solid {
  const splines = Array.from({ length: 16 }, (_, i) => (
    boxBetween([-190, 17, -2], [-130, 22, 2]).rotate([(i * 360) / 16, 0, 0])));
  return union(yoke(), cylinderX(26, -110, -FORK - 10), cylinderX(20, -190, -105), ...splines);
}

/** One solid for the tube and its two forks, so that they cannot leave the same plane. */
function propellerShaft(): Solid {
  const end = yoke().translate([HALF_SHAFT, 0, 0]);
  const tube = cylinderX(TUBE, -HALF_SHAFT + FORK + 10, HALF_SHAFT - FORK - 10)
    .subtract(cylinderX(TUBE - 3, -HALF_SHAFT + FORK + 14, HALF_SHAFT - FORK - 14));
  return union(end, end.rotate([0, 180, 0]), tube);
}

function cross(): Solid {
  const reach = HALF_PIN - 3;
  return union(
    cylinderY(PIN, -reach, reach),
    cylinderZ(PIN, -reach, reach),
    cylinderY(PIN + 4, -HALF_PIN + 20, HALF_PIN - 20),
    cylinderZ(PIN + 4, -HALF_PIN + 20, HALF_PIN - 20),
  );
}

function bearingCup(): Solid {
  return cylinderY(CUP, HALF_PIN - 16, HALF_PIN).subtract(cylinderY(PIN + 0.2, HALF_PIN - 17, HALF_PIN - 2.5));
}

/** How each part is made. A part without a shape, or a shape without a part, does not compile. */
export const shapes: Readonly<Record<PartId, () => Solid>> = {
  'input-shaft': endShaft,
  'propeller-shaft': propellerShaft,
  'output-shaft': () => endShaft().rotate([0, 180, 0]),
  'cross': cross,
  'bearing-cup': bearingCup,
};
