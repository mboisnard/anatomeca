import type { PartId } from '../../../src/machines/renault-4-gtl-1128/parts.ts';
import { pose } from '../../../src/machines/renault-4-gtl-1128/pose.ts';
import { shapes } from '../../../src/machines/renault-4-gtl-1128/shapes/index.ts';
import { Passages } from '../passages.ts';

/** The parts of the engine where they stand, and what flows between them. */
export const passages = new Passages<PartId>({ pose, shapes });

export const START = { driveAngle: 0 };
