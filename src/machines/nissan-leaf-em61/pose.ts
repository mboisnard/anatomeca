import type { Placement, Pose } from '../../core/machine.ts';
import type { MachineState } from '../../core/state.ts';
import { add, cross, rotationTo, scale, type Vector } from '../../core/vector.ts';
import { axes } from './layout.ts';
import { axleAngle, intermediateAngle, planetAngle, wheelAngles } from './motion.ts';
import type { PartId } from './parts.ts';
import { along, middleOf } from './section.ts';

const { motor: MOTOR, intermediate: INTERMEDIATE, axle: AXLE } = axes;

/** Where each moving part is. The parts that are not here never move. */
export function pose(state: MachineState): Pose<PartId> {
  const rotor = turned(state.driveAngle, MOTOR);
  const intermediate = turned(intermediateAngle(state.driveAngle), INTERMEDIATE);
  const axle = axleAngle(state.driveAngle);
  const carrier = turned(axle, AXLE);
  const { outer, inner } = wheelAngles(state);

  return {
    'rotor-core': rotor,
    'large-magnets': rotor,
    'small-magnets': rotor,
    'end-plates': rotor,
    'motor-shaft': rotor,
    'resolver-rotor': rotor,
    'motor-pinion': rotor,
    'parking-wheel': rotor,
    'intermediate-wheel': intermediate,
    'intermediate-shaft': intermediate,
    'ring-gear': carrier,
    'ring-bolts': carrier,
    'differential-case': carrier,
    'cross-pin': carrier,
    'planet': [0, Math.PI].map((side) => planet(axle + side, -planetAngle(state))),
    'left-side-gear': turned(outer, AXLE),
    'right-side-gear': turned(inner, AXLE),
    'gear-bearing': [
      still(MOTOR, middleOf(along.pinionBearing)),
      still(MOTOR, middleOf(along.farBearing)),
    ],
    'shaft-bearing': [
      still(INTERMEDIATE, middleOf(along.intermediateBearing)),
      still(INTERMEDIATE, middleOf(along.farBearing)),
    ],
    'axle-bearing': [still(AXLE, middleOf(along.axleBearing)), still(AXLE, middleOf(along.farAxleBearing))],
  };
}

/** The car goes forwards when the shafts turn this way: from the top towards the front. */
function turned(angle: number, position: Vector): Placement {
  return { position, rotation: { axis: [1, 0, 0], angle } };
}

function still([x, y, z]: Vector, by: number): Placement {
  return { position: [x + by, y, z] };
}

/**
 * On the pin, at an angle around the axle, turned on itself. One of its teeth points to a side gear when it rests.
 */
function planet(around: number, spin: number): Placement {
  const [, y, z] = AXLE;
  const outwards: Vector = [0, Math.cos(around), Math.sin(around)];
  const tooth: Vector = [-1, 0, 0];
  const beside = cross(outwards, tooth);
  return {
    position: [along.crossPin, y, z],
    rotation: rotationTo(outwards, add(scale(tooth, Math.cos(spin)), scale(beside, Math.sin(spin)))),
  };
}
