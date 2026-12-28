import { plateX, type SidePoint, type Solid } from './solid.ts';

/** Leans the push of a tooth on the next one. Nearly every gear is cut at this angle. */
const PRESSURE_ANGLE = (20 * Math.PI) / 180;
/** Height of a tooth above and below the pitch circle, in modules. */
const [ADDENDUM, DEDENDUM] = [1, 1.25];
/** What a tooth leaves free in the gap that holds it, in millimetres. */
const BACKLASH = 0.12;
const FLANK_POINTS = 3;

export interface Gear {
  teeth: number;
  /** Of the pitch circle, where the teeth roll on those of the other wheel. In millimetres. */
  radius: number;
  /** How much the teeth lean from the axis, in radians. They turn like a right-hand screw when it is positive. */
  helix?: number;
  /**
   * How far the teeth are moved outwards, in modules. A small pinion needs it, or the cutter would eat the foot of its
   * teeth. The other wheel takes the opposite, so that they stay at the same distance.
   */
  shift?: number;
}

/** How a cutter shapes a tooth, in modules below and above the pitch circle, and what it leaves free beside it. */
interface Cutter {
  below: number;
  above: number;
  /** In millimetres, along the pitch circle. */
  play: number;
}

/** A wheel with involute teeth, on the main axis. Halfway between its ends, a tooth points up. */
export function gear(wheel: Gear, from: number, to: number): Solid {
  return toothed(wheel, { below: DEDENDUM, above: ADDENDUM, play: BACKLASH }, from, to);
}

/** What the teeth of a ring wheel leave empty inside it. Halfway between its ends, a gap points up. */
export function ringTeeth(wheel: Gear, from: number, to: number): Solid {
  return toothed(wheel, { below: ADDENDUM, above: DEDENDUM, play: -BACKLASH }, from, to);
}

function toothed({ teeth, radius, helix = 0, shift = 0 }: Gear, cutter: Cutter, from: number, to: number): Solid {
  const module = (2 * radius * Math.cos(helix)) / teeth;
  const [root, tip] = [radius + (shift - cutter.below) * module, radius + (shift + cutter.above) * module];
  const pressure = Math.atan(Math.tan(PRESSURE_ANGLE) / Math.cos(helix));
  const base = radius * Math.cos(pressure);
  const halfTooth = (Math.PI / 2 + 2 * shift * Math.tan(PRESSURE_ANGLE)) / teeth - cutter.play / (2 * radius);

  /** Half the angle that the tooth takes at this distance from the axis. */
  function halfAngle(distance: number): number {
    return halfTooth + involute(pressure) - involute(Math.acos(Math.min(1, base / distance)));
  }
  const start = Math.max(root, base);
  const flank = Array.from({ length: FLANK_POINTS }, (_, i) => start + ((tip - start) * i) / (FLANK_POINTS - 1));
  const side = (root < base ? [root, ...flank] : flank).map((distance) => [distance, halfAngle(distance)] as const);
  const tooth = [...side.map(([distance, angle]) => [distance, -angle] as const), ...side.toReversed()];

  const outline = Array.from({ length: teeth }, (_, i) => tooth.map(([distance, angle]): SidePoint => {
    const around = (i / teeth) * 2 * Math.PI + angle;
    return [distance * Math.sin(around), distance * Math.cos(around)];
  })).flat();
  const twist = ((to - from) * Math.tan(helix)) / radius;
  return plateX(outline, from, to, twist).rotate([(twist * 90) / Math.PI, 0, 0]);
}

/** The angle that a taut thread uncovers when it unwinds from the base circle. */
function involute(pressure: number): number {
  return Math.tan(pressure) - pressure;
}
