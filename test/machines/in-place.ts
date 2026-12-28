import { toRadians } from '../../src/core/angle.ts';
import type { Placement, Pose } from '../../src/core/machine.ts';
import type { MachineState } from '../../src/core/state.ts';
import type { Vector } from '../../src/core/vector.ts';
import { union, type Solid } from '../../src/modelling/solid.ts';
import { smoothLine, tube } from '../../src/modelling/tube.ts';
import { toMatrix } from '../../src/viewer/placement.ts';

/** More than the gap left between two parts bolted together, and the thin slice that measures where they touch. */
const [CLOSER, THIN] = [0.5, 0.1];

/** In degrees around its own axis, then in millimetres along the main axis. */
interface Push {
  slip?: number;
  slide?: number;
}

function moved({ position: [x, y, z] = [0, 0, 0], rotation }: Placement, { slip = 0, slide = 0 }: Push): Placement {
  const turned = rotation && { ...rotation, angle: rotation.angle + toRadians(slip) };
  return { position: [x + slide, y, z], ...turned && { rotation: turned } };
}

/** The parts of a machine where they really stand, to test that they touch, or that they do not. */
export class InPlace<PartId extends string> {
  readonly #shapes: Readonly<Record<PartId, () => Solid>>;
  readonly #pose: (state: MachineState) => Pose<PartId>;

  constructor(shapes: Readonly<Record<PartId, () => Solid>>, pose: (state: MachineState) => Pose<PartId>) {
    this.#shapes = shapes;
    this.#pose = pose;
  }

  /** Volume where two parts would be in the same place once something pushed the second, in cubic millimetres. */
  overlap([still, pushed]: readonly [PartId, PartId], state: MachineState, push?: Push): number {
    return this.placed(still, state).intersect(this.placed(pushed, state, push)).volume();
  }

  /** How much of two parts would touch if the first came this little closer to the second, in square millimetres. */
  contact([part, support]: readonly [PartId, PartId], [x, y, z]: Vector, state: MachineState): number {
    const solid = this.placed(part, state);
    const holder = this.placed(support, state);
    const [near, nearer] = [CLOSER - THIN, CLOSER].map((by) => (
      solid.translate([x * by, y * by, z * by]).intersect(holder).volume()));
    return ((nearer ?? 0) - (near ?? 0)) / THIN;
  }

  /** Every copy of a part. */
  placed(part: PartId, state: MachineState, push: Push = {}): Solid {
    const solid = this.#shapes[part]();
    return union(...[this.#pose(state)[part] ?? {}].flat()
      .map((placement) => solid.transform(toMatrix(moved(placement, push)).elements)));
  }
}

/** The castings that a thin thread would meet on its way along a stream: a pipe full of metal looks like any other. */
export function inTheWay(path: readonly Vector[], castings: readonly (readonly [string, Solid])[]): string[] {
  const thread = tube(smoothLine(path, 12), { radius: 3, steps: 60, sides: 8 });
  return castings.filter(([, casting]) => thread.intersect(casting).volume() > 1).map(([part]) => part);
}
