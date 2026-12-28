import { gear, ringTeeth, type Gear } from './gear.ts';
import { plateX, turnedX, type SidePoint, type Solid } from './solid.ts';

/** A gear that stands somewhere on its shaft. */
interface Wheel extends Gear {
  /** Where one of its teeth is around the shaft, in radians from the top. */
  toothAt: number;
}

/** The edges of a tooth are broken, or they would cut the hand that holds the wheel. */
const CHAMFER = 0.7;

interface Cut {
  /** See `gear`. */
  shift?: number;
  /**
   * Where the tooth is at the angle that the layout gives, halfway by default. Slanted teeth only mesh when both wheels
   * are drawn from the same plane.
   */
  plane?: number;
}

/** The teeth of a wheel around its body, both ends chamfered. */
export function toothedWheel(wheel: Wheel, [from, to]: readonly [number, number], cut: Cut = {}): Solid {
  const { shift = 0, plane = (from + to) / 2 } = cut;
  const ahead = (((from + to) / 2 - plane) * Math.tan(wheel.helix ?? 0)) / wheel.radius;
  const blank = gear({ ...wheel, shift }, from, to);
  const { max: [, tip] } = blank.boundingBox();
  const turned = turnedX([
    [0, from - 1],
    [0, to + 1],
    [tip - CHAMFER * 2, to + CHAMFER],
    [tip + 1, to - CHAMFER * 2 - 1],
    [tip + 1, from + CHAMFER * 2 + 1],
    [tip - CHAMFER * 2, from - CHAMFER],
  ]);
  return blank.intersect(turned).rotate([((wheel.toothAt + ahead) * 180) / Math.PI, 0, 0]);
}

/** The empty middle of a ring wheel, to cut out of its body. Its gaps are where `toothAt` says. */
export function ringWheel(wheel: Wheel, from: number, to: number): Solid {
  return ringTeeth(wheel, from, to).rotate([(wheel.toothAt * 180) / Math.PI, 0, 0]);
}

interface Splines {
  count: number;
  /** Radius of the foot and of the top. */
  foot: number;
  top: number;
  /** Width of a tooth. */
  width: number;
}

/** Straight teeth cut in a shaft, one of them at the top. */
export function splines({ count, foot, top, width }: Splines, from: number, to: number): Solid {
  const outline = Array.from({ length: count }, (_, i) => {
    const around = (i / count) * 2 * Math.PI;
    return [[foot, -1], [top, -0.8], [top, 0.8], [foot, 1]].map(([radius = 0, side = 0]): SidePoint => {
      const angle = around + (side * width) / 2 / radius;
      return [radius * Math.sin(angle), radius * Math.cos(angle)];
    });
  }).flat();
  return plateX(outline, from, to);
}
