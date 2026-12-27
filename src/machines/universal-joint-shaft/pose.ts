import type { Placement, Pose } from '../../core/machine.ts';
import type { MachineState } from '../../core/state.ts';
import { cross, rotationTo, scale, type Vector } from '../../core/vector.ts';
import { inputJoint, outputJoint } from './layout.ts';
import { pinsAt, SLANTED, STRAIGHT } from './motion.ts';
import type { PartId } from './parts.ts';

/** Every shape is drawn with its shaft along x and its first pin along y. */
export function pose({ driveAngle }: MachineState): Pose<PartId> {
  const { input, propeller, output } = pinsAt(driveAngle);

  return {
    'input-shaft': { position: inputJoint, rotation: rotationTo(STRAIGHT, input) },
    'propeller-shaft': { rotation: rotationTo(SLANTED, propeller) },
    'output-shaft': { position: outputJoint, rotation: rotationTo(STRAIGHT, output) },
    'cross': [crossOn(inputJoint, input, propeller), crossOn(outputJoint, propeller, output)],
    'bearing-cup': [...cupsOn(inputJoint, input, propeller), ...cupsOn(outputJoint, propeller, output)],
  };
}

function crossOn(position: Vector, first: Vector, second: Vector): Placement {
  return { position, rotation: rotationTo(cross(first, second), first) };
}

/** One cup at each end of the two pins. */
function cupsOn(position: Vector, first: Vector, second: Vector): Placement[] {
  const across = cross(first, second);
  return [first, scale(first, -1), second, scale(second, -1)]
    .map((end) => ({ position, rotation: rotationTo(across, end) }));
}
