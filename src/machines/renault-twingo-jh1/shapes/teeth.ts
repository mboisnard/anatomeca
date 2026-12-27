import { gear } from '../../../modelling/gear.ts';
import { hull, plateX, turnedX, union, type ProfilePoint, type SidePoint, type Solid } from '../../../modelling/solid.ts';
import type { Wheel } from '../layout.ts';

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
  const ahead = (((from + to) / 2 - plane) * Math.tan(wheel.helix)) / wheel.radius;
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

/** The teeth that a sleeve slides over. They are the same on a hub, a ring and a wheel. */
export const DOGS = { foot: 31, top: 33.4, width: 2.6 } as const;

interface DogRing {
  count: number;
  /** The angles, in degrees, where there is no tooth. */
  without?: readonly number[];
  inner: number;
  outer: number;
  width: number;
}

/** A ring of straight teeth whose ends are pointed on the side where another tooth arrives. */
export function dogs(
  ring: DogRing,
  [from, to]: readonly [number, number],
  pointed: { from?: boolean; to?: boolean },
): Solid {
  const { count, inner, outer, width } = ring;
  const half = width / 2;
  const outline: SidePoint[] = [
    ...pointed.from
      ? [[-half, -from - half], [0, -from], [half, -from - half]] as const
      : [[-half, -from], [half, -from]] as const,
    ...pointed.to ? [[half, -to + half], [0, -to], [-half, -to + half]] as const : [[half, -to], [-half, -to]] as const,
  ];
  // Drawn flat, then stood up along the radius
  const tooth = plateX(outline, inner, outer).rotate([0, 0, 90]);
  const angles = Array.from({ length: count }, (_, i) => (i * 360) / count);
  return union(...angles.filter((angle) => !ring.without?.includes(angle)).map((angle) => tooth.rotate([angle, 0, 0])));
}

/** A turned part, drawn once for the side of the clutch and mirrored for the other one. */
export function turnedBeside(center: number, side: 1 | -1, profile: readonly ProfilePoint[]): Solid {
  return turnedX(profile.map(([radius, away]) => [radius, center + side * away]));
}

/** A hexagon along the main axis, given by the distance between its flats. */
export function hexagonX(flats: number, from: number, to: number): Solid {
  const corner = flats / Math.sqrt(3);
  const outline = Array.from({ length: 6 }, (_, i): SidePoint => {
    const angle = (i / 6) * 2 * Math.PI;
    return [corner * Math.sin(angle), corner * Math.cos(angle)];
  });
  return hull(plateX(outline, from + 0.6, to - 0.6), plateX(outline.map(([z, y]) => [z * 0.94, y * 0.94]), from, to));
}
