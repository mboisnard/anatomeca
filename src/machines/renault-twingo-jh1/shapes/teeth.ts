import { plateX, turnedX, union, type ProfilePoint, type SidePoint, type Solid } from '../../../modelling/solid.ts';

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
