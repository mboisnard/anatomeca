import { toRadians } from '../../../src/core/angle.ts';
import type { Flow } from '../../../src/core/story.ts';
import type { PartId } from '../../../src/machines/volkswagen-golf-gti-dx/parts.ts';
import { pose } from '../../../src/machines/volkswagen-golf-gti-dx/pose.ts';
import { shapes } from '../../../src/machines/volkswagen-golf-gti-dx/shapes/index.ts';
import { union, type Solid } from '../../../src/modelling/solid.ts';
import { tube } from '../../../src/modelling/tube.ts';
import { toMatrix } from '../../../src/viewer/placement.ts';

/** Round holes are made of flat faces: a few cubic millimetres of a drop can touch them. */
const FACETS = 12;
const solids = new Map<PartId, Solid>();

function shapeOf(part: PartId): Solid {
  const solid = solids.get(part) ?? shapes[part]();
  solids.set(part, solid);
  return solid;
}

/** Every copy of a part where it stands, with the crankshaft at this angle. */
export function placed(part: PartId, degrees: number): Solid {
  return union(...[pose({ driveAngle: toRadians(degrees) })[part] ?? {}].flat()
    .map((placement) => shapeOf(part).transform(toMatrix(placement).elements)));
}

/** Where the drops go. The view draws them along the same curve, and they fill four fifths of the passage. */
function stream({ path, radius, carrier }: Flow<PartId>, degrees: number, filling = 0.8): Solid {
  const drops = tube(path, { radius: radius * filling, steps: 120, sides: 10 });
  const [placement = {}] = carrier ? [pose({ driveAngle: toRadians(degrees) })[carrier] ?? []].flat() : [];
  return drops.transform(toMatrix(placement).elements);
}

/** The parts that the drops would cross, and how much of them. */
export function crossed(flows: readonly Flow<PartId>[], parts: readonly PartId[], degrees: number): object[] {
  const metal = parts.map((part) => [part, placed(part, degrees)] as const);
  return flows.flatMap((flow, index) => {
    const drops = stream(flow, degrees);
    return metal.map(([part, solid]) => ({ index, part, volume: Math.round(drops.intersect(solid).volume()) }))
      .filter(({ volume }) => volume > FACETS);
  });
}

/** How much of a sleeve around a passage is metal, from 0 to 1. */
export function enclosed(flow: Flow<PartId>, metal: Solid): number {
  const sleeve = stream(flow, 0, 1.4).subtract(stream(flow, 0, 1.15));
  return sleeve.intersect(metal).volume() / sleeve.volume();
}
