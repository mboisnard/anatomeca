import { finish } from '../../../modelling/finish.ts';
import { cylinderX, plateX, turnedX, union, type ProfilePoint, type SidePoint, type Solid } from '../../../modelling/solid.ts';
import { splines } from '../../../modelling/toothed-wheel.ts';
import { coilY } from '../../../modelling/tube.ts';
import { along, radiusAt, type DrawnPoint } from '../section.ts';

function toProfile([x, y]: DrawnPoint): ProfilePoint {
  return [radiusAt(y), along(x)];
}

/** A part turned on a lathe, from its half section as the patent draws it. */
export function turned(points: readonly DrawnPoint[]): Solid {
  return turnedX(points.map(toProfile));
}

/** Pressed steel: the line of its outer face on the drawing, and its thickness in points, to the right of that line. */
export function sheet(line: readonly DrawnPoint[], thickness: number): Solid {
  const inner = line.map(([x, y], i): DrawnPoint => {
    const [fromX, fromY] = line[i - 1] ?? [x, y];
    const [toX, toY] = line[i + 1] ?? [x, y];
    const length = Math.hypot(toX - fromX, toY - fromY);
    return [x - ((toY - fromY) / length) * thickness, y + ((toX - fromX) / length) * thickness];
  });
  return turned([...line, ...inner.toReversed()]);
}

export function ring(outside: number, inside: number, from: number, to: number): Solid {
  return cylinderX(outside, from, to).subtract(cylinderX(inside, from - 1, to + 1));
}

/** Pressed in a bore, it carries what turns in it. */
export function bush([outside, inside]: readonly [number, number], from: number, to: number): Solid {
  return finish('brass', ring(outside, inside, along(from), along(to)));
}

/** The same solid at equal angles around the shafts, the first one where it was drawn. */
export function around(count: number, solid: Solid, first = 0): Solid {
  return union(...Array.from({ length: count }, (_, i) => solid.rotate([first + (i * 360) / count, 0, 0])));
}

/** Teeth all along two parts that turn together and can slide in each other. */
export interface Joint {
  count: number;
  foot: number;
  top: number;
  width: number;
}

/** What to cut in the outer part so that the inner one goes in, with some play in millimetres. */
export function socket({ count, foot, top, width }: Joint, from: number, to: number, play = 0.15): Solid {
  return splines({ count, foot: foot + play, top: top + play, width: width + 2 * play }, from, to)
    .add(cylinderX(foot + play, from, to));
}

/** A spring along the shafts, from x = 0, at the top of the circle where it stands with others. */
export function coilX({ away, ...coil }: { radius: number; wire: number; height: number; away: number }): Solid {
  return coilY({ ...coil, turns: 5, facets: [18, 6] }).rotate([0, 0, -90]).translate([0, away, 0]);
}

/** Seen from above, between two heights. */
export function plateY(outline: readonly SidePoint[], from: number, to: number): Solid {
  return plateX(outline.map(([left, back]): SidePoint => [left, -back]), from, to).rotate([0, 0, 90]);
}
