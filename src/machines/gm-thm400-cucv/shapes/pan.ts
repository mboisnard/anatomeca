import { finish } from '../../../modelling/finish.ts';
import { cylinderY, union, type SidePoint, type Solid } from '../../../modelling/solid.ts';
import { controls } from '../layout.ts';
import { plateY } from './turned.ts';

const { joint } = controls;

/** Narrower at the front right, as the Army draws it. */
const PAN: readonly SidePoint[] = [[-106, 196], [106, 196], [106, -66], [-76, -66], [-76, 26], [-106, 82]];
/** The list of parts gives how many. */
const BOLTS = 13;

/** Every wall of the pan, moved outwards by the same distance. */
export function panOutline(by: number): SidePoint[] {
  return PAN.map((corner, i): SidePoint => {
    const before = outwards(PAN.at(i - 1) ?? corner, corner);
    const after = outwards(corner, PAN[(i + 1) % PAN.length] ?? corner);
    const reach = by / (1 + before[0] * after[0] + before[1] * after[1]);
    return [corner[0] + (before[0] + after[0]) * reach, corner[1] + (before[1] + after[1]) * reach];
  });
}

function outwards(from: SidePoint, to: SidePoint): SidePoint {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  return [(from[1] - to[1]) / length, (to[0] - from[0]) / length];
}

/** At equal distances along the edge of the pan. */
export function panBolts(): { x: number; z: number }[] {
  const corners = panOutline(6.6);
  const sides = corners.map((from, i) => {
    const to = corners[(i + 1) % corners.length] ?? from;
    return { from, to, length: Math.hypot(to[0] - from[0], to[1] - from[1]) };
  });
  const step = sides.reduce((sum, { length }) => sum + length, 0) / BOLTS;
  let first = step / 2;
  return sides.flatMap(({ from, to, length }) => {
    const bolts: { x: number; z: number }[] = [];
    for (; first < length; first += step) {
      const share = first / length;
      bolts.push({ x: from[1] + (to[1] - from[1]) * share, z: from[0] + (to[0] - from[0]) * share });
    }
    first -= length;
    return bolts;
  });
}

export function oilPan(): Solid {
  const bowl = plateY(panOutline(1.6), -158, joint - 1.5).subtract(plateY(PAN, -156.4, joint));
  const rail = plateY(panOutline(12), joint - 3.2, joint - 0.4).subtract(plateY(PAN, -130, -90));
  const bolts = panBolts().map((bolt) => cylinderY(5, joint - 8.5, joint - 3, bolt));
  const gasket = plateY(panOutline(12), joint - 0.4, joint).subtract(plateY(PAN, -130, -90));
  return union(bowl, rail, finish('steel', union(...bolts)), finish('gasket', gasket));
}
