import type { Machine } from '../../src/core/machine.ts';
import type { MachineState } from '../../src/core/state.ts';
import type { Flow } from '../../src/core/story.ts';
import { union, type Solid } from '../../src/modelling/solid.ts';
import { tube } from '../../src/modelling/tube.ts';
import { toMatrix } from '../../src/viewer/placement.ts';

interface Drawn<PartId extends string> {
  pose: Machine<PartId>['pose'];
  shapes: Readonly<Record<PartId, () => Solid>>;
}

/** Round holes are made of flat faces: a few cubic millimetres of a drop can touch them. */
const FACETS = 12;

/** Follows the streams of a machine among its parts, to prove that they stay in their passages. */
export class Passages<PartId extends string> {
  readonly #drawn: Drawn<PartId>;
  readonly #solids = new Map<PartId, Solid>();

  constructor(drawn: Drawn<PartId>) {
    this.#drawn = drawn;
  }

  /** Every copy of a part where it stands. */
  placed(part: PartId, state: MachineState): Solid {
    return union(...[this.#drawn.pose(state)[part] ?? {}].flat()
      .map((placement) => this.#shapeOf(part).transform(toMatrix(placement).elements)));
  }

  /** The parts that the drops would cross, and how much of them. */
  crossed(flows: readonly Flow<PartId>[], parts: readonly PartId[], state: MachineState): object[] {
    const metal = parts.map((part) => [part, this.placed(part, state)] as const);
    return flows.flatMap((flow, index) => {
      const drops = this.#stream(flow, state);
      return metal.map(([part, solid]) => ({ index, part, volume: Math.round(drops.intersect(solid).volume()) }))
        .filter(({ volume }) => volume > FACETS);
    });
  }

  /** How much of a sleeve around a passage is metal, from 0 to 1. */
  enclosed(flow: Flow<PartId>, metal: Solid, state: MachineState): number {
    const sleeve = this.#stream(flow, state, 1.4).subtract(this.#stream(flow, state, 1.15));
    return sleeve.intersect(metal).volume() / sleeve.volume();
  }

  /** Where the drops go. The view draws them along the same curve, and they fill four fifths of the passage. */
  #stream({ path, radius, carrier }: Flow<PartId>, state: MachineState, filling = 0.8): Solid {
    const drops = tube(path, { radius: radius * filling, steps: 120, sides: 10 });
    const [placement = {}] = carrier ? [this.#drawn.pose(state)[carrier] ?? []].flat() : [];
    return drops.transform(toMatrix(placement).elements);
  }

  #shapeOf(part: PartId): Solid {
    const solid = this.#solids.get(part) ?? this.#drawn.shapes[part]();
    this.#solids.set(part, solid);
    return solid;
  }
}
