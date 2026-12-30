import { plateX, type SidePoint, type Solid } from '../../../modelling/solid.ts';
import { SUMP_WALL } from '../stations.ts';

/** What many cuts leave in a casting are slivers thinner than this: they go. */
export const SLIVER = 0.05;

/** What is inside the walls of the sump, from one height to another: the crankcase has the same outline above it. */
export function insideTheSump(from: number, to: number, inset = 0): Solid {
  const outline = SUMP_WALL.map(([x, z]): SidePoint => [z - Math.sign(z) * inset, -x]);
  return plateX(outline, from, to).rotate([0, 0, 90]);
}
