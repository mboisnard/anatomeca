import type { PartId } from '../../../src/machines/volkswagen-beetle-1302-s/parts.ts';
import { pose } from '../../../src/machines/volkswagen-beetle-1302-s/pose.ts';
import { shapes } from '../../../src/machines/volkswagen-beetle-1302-s/shapes/index.ts';
import { Passages } from '../passages.ts';

/** The parts of the engine where they stand, and what flows between them. */
export const passages = new Passages<PartId>({ pose, shapes });

export const START = { driveAngle: 0 };
