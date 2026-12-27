import { plateX, type SidePoint, type Solid } from '../../../modelling/solid.ts';
import { facts } from '../facts.ts';

interface Spline {
  teeth: number;
  /** Radius over the teeth. */
  major: number;
  depth: number;
}

const SLIP: Spline = { teeth: facts.splines.value, major: facts.splineDiameter.value / 2, depth: 2.4 };
/** Room between the teeth and their grooves, on each side. */
const ROOM = 0.12;

/** Teeth on a shaft, one of them pointing up. Those of the slip joint, unless told otherwise. */
export function outerSpline(from: number, to: number, spline = SLIP): Solid {
  return plateX(outline(spline, 0), from, to);
}

/** The hole that takes such teeth, to subtract from what slides over them. */
export function innerSpline(from: number, to: number, spline = SLIP): Solid {
  return plateX(outline(spline, ROOM), from, to);
}

/** Teeth as wide as their gaps halfway up, with sides that lean a little. */
function outline({ teeth, major, depth }: Spline, room: number): SidePoint[] {
  const [root, tip] = [major - depth + room, major + room];
  const quarter = Math.PI / (2 * teeth);
  return Array.from({ length: teeth }, (_, i) => {
    const middle = (i / teeth) * 2 * Math.PI;
    const [wide, narrow] = [quarter * 1.12 + room / root, quarter * 0.82 + room / tip];
    const tooth = [[root, -wide], [tip, -narrow], [tip, 0], [tip, narrow], [root, wide]] as const;
    return tooth.map(([radius, angle]): SidePoint => (
      [radius * Math.sin(middle + angle), radius * Math.cos(middle + angle)]));
  }).flat();
}
