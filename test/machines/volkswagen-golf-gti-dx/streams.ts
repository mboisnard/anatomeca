import { toRadians } from '../../../src/core/angle.ts';
import type { Flow } from '../../../src/core/story.ts';
import type { PartId } from '../../../src/machines/volkswagen-golf-gti-dx/parts.ts';
import { pose } from '../../../src/machines/volkswagen-golf-gti-dx/pose.ts';
import { shapes } from '../../../src/machines/volkswagen-golf-gti-dx/shapes/index.ts';
import type { Solid } from '../../../src/modelling/solid.ts';
import { Passages } from '../passages.ts';

const passages = new Passages<PartId>({ pose, shapes });

/** Every copy of a part where it stands, with the crankshaft at this angle. */
export function placed(part: PartId, degrees: number): Solid {
  return passages.placed(part, { driveAngle: toRadians(degrees) });
}

/** The parts that the drops would cross, and how much of them. */
export function crossed(flows: readonly Flow<PartId>[], parts: readonly PartId[], degrees: number): object[] {
  return passages.crossed(flows, parts, { driveAngle: toRadians(degrees) });
}

/** How much of a sleeve around a passage is metal, from 0 to 1. */
export function enclosed(flow: Flow<PartId>, metal: Solid): number {
  return passages.enclosed(flow, metal, { driveAngle: 0 });
}
