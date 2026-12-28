import { boxBetween, hull, union, type ProfilePoint, type Solid } from './solid.ts';

/** A V-belt drives the pulleys by its sides. Everything is drawn with the middle of the belt at x = 0. */

/** From the line where the belt runs to its back, and to its narrow side. */
const [BACK, FRONT] = [2, 6];
/** How much half the belt narrows for each millimetre towards the axis. */
const FLANK = Math.tan((19 * Math.PI) / 180);
/** Half the width of a pulley. */
export const V_PULLEY_RIM = 7;

function halfBeltAt(width: number, height: number): number {
  return width / 2 - (BACK - height) * FLANK;
}

/**
 * A piece of belt about as long as the belt is wide, upright, with its narrow side at -z and a groove across its back.
 * It is shorter on the inside, so that two pieces do not run into each other around a pulley.
 */
export function vBeltLink(width: number): Solid {
  const half = width / 2 + 0.1;
  const narrow = halfBeltAt(width, -FRONT);
  const wide = halfBeltAt(width, BACK - 0.7);
  return union(
    hull(
      boxBetween([-narrow, -half + 0.8, -FRONT], [narrow, half - 0.8, -FRONT + 0.1]),
      boxBetween([-wide, -half, BACK - 0.8], [wide, half, BACK - 0.7]),
    ),
    boxBetween([-wide, -half + 1, BACK - 0.8], [wide, half - 1, BACK]),
  );
}

/** The edge of a pulley and its groove, from left to right. The belt only leaves it 0.3 mm on each side. */
export function groovedRim(diameter: number, width: number): ProfilePoint[] {
  const radius = diameter / 2;
  const [edge, bottom] = [halfBeltAt(width, 3) + 0.3, halfBeltAt(width, -FRONT - 2) + 0.3];
  return [
    [radius + 2, -V_PULLEY_RIM],
    [radius + 3, -V_PULLEY_RIM + 1],
    [radius + 3, -edge],
    [radius - FRONT - 2, -bottom],
    [radius - FRONT - 2, bottom],
    [radius + 3, edge],
    [radius + 3, V_PULLEY_RIM - 1],
    [radius + 2, V_PULLEY_RIM],
  ];
}
