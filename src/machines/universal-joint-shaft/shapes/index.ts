import type { Solid } from '../../../modelling/solid.ts';
import type { PartId } from '../parts.ts';
import * as ballJoint from './ball-joint.ts';
import * as cross from './cross.ts';
import * as forks from './forks.ts';
import * as shaft from './shaft.ts';

/** How each part is made. A part without a shape, or a shape without a part, does not compile. */
export const shapes: Readonly<Record<PartId, () => Solid>> = {
  'input-yoke': forks.endYoke,
  'slip-yoke': forks.slipYoke,
  'dust-cap': shaft.dustCap,
  'tube-shaft': shaft.tubeShaft,
  'tube': shaft.tube,
  'tube-yoke': forks.tubeYoke,
  'output-yoke': forks.endYoke,
  'cross': cross.cross,
  'bearing-cup': cross.bearingCup,
  'needles': cross.needles,
  'snap-ring': cross.snapRing,
  'strap': cross.strap,
  'wheel-shaft': ballJoint.wheelShaft,
  'inner-race': ballJoint.innerRace,
  'cage': ballJoint.cage,
  'ball': ballJoint.ball,
  'outer-race': ballJoint.outerRace,
};
