import createKernel, { type CrossSection, type Manifold, type Vec2 } from 'manifold-3d';

/** Shapes are in millimetres, x along the main axis of the machine, y up, z towards the front. */
const kernel = await createKernel();
kernel.setup();

/** Fine enough to look round up close, coarse enough to stay light. */
const ROUND = { minAngle: 6, minEdgeLength: 0.9 };

export type Solid = Manifold;
export type Point = readonly [x: number, y: number, z: number];
/** Seen from the end of the main axis: z to the right, y up. */
export type SidePoint = readonly [z: number, y: number];
/** Around the axis of a turned part: its radius, and the position along the axis. */
export type ProfilePoint = readonly [radius: number, along: number];

export interface Axis {
  y?: number;
  z?: number;
}

const { Manifold: Kernel, CrossSection: Section } = kernel;

export function union(...solids: Solid[]): Solid {
  return Kernel.union(solids);
}

export function hull(...solids: Solid[]): Solid {
  return Kernel.hull(solids);
}

export function boxBetween([x0, y0, z0]: Point, [x1, y1, z1]: Point): Solid {
  return Kernel.cube([x1 - x0, y1 - y0, z1 - z0]).translate([x0, y0, z0]);
}

/** A box with rounded edges along the main axis. */
export function roundedBox([x0, y0, z0]: Point, [x1, y1, z1]: Point, radius: number): Solid {
  const section = Section.square([z1 - z0 - 2 * radius, y1 - y0 - 2 * radius])
    .translate([z0 + radius, y0 + radius])
    .offset(radius, 'Round', undefined, ROUND);
  return alongX(section, x0, x1);
}

export function cylinderX(radius: number, from: number, to: number, { y = 0, z = 0 }: Axis = {}): Solid {
  return coneX([radius, radius], from, to, { y, z });
}

export function coneX([start, end]: readonly [number, number], from: number, to: number, axis: Axis = {}): Solid {
  return Kernel.cylinder(to - from, start, end, ROUND).rotate([0, 90, 0]).translate([from, axis.y ?? 0, axis.z ?? 0]);
}

export function cylinderY(radius: number, from: number, to: number, { x = 0, z = 0 } = {}): Solid {
  return Kernel.cylinder(to - from, radius, radius, ROUND).rotate([-90, 0, 0]).translate([x, from, z]);
}

export function cylinderZ(radius: number, from: number, to: number, { x = 0, y = 0 } = {}): Solid {
  return Kernel.cylinder(to - from, radius, radius, ROUND).translate([x, y, from]);
}

/** A part turned on a lathe around the vertical axis, from its half section. */
export function turnedY(profile: readonly ProfilePoint[]): Solid {
  return Kernel.revolve(polygon(profile), ROUND).rotate([-90, 0, 0]);
}

/** A part turned on a lathe around the main axis, from its half section. */
export function turnedX(profile: readonly ProfilePoint[]): Solid {
  return Kernel.revolve(polygon(profile), ROUND).rotate([0, 90, 0]);
}

/** A flat outline seen from the end of the main axis, given a thickness. */
export function plateX(outline: readonly SidePoint[], from: number, to: number): Solid {
  return alongX(polygon(outline), from, to);
}

/** A toothed wheel with a gap at the top, centred on the main axis. */
export function toothedWheel(
  { teeth, radius, depth }: { teeth: number; radius: number; depth: number },
  from: number,
  to: number,
): Solid {
  const steps = [[0, -depth], [0.24, -depth], [0.36, 0], [0.64, 0], [0.76, -depth]] as const;
  const outline = Array.from({ length: teeth }, (_, tooth) => steps.map(([part, rise]): SidePoint => {
    const angle = ((tooth + part) / teeth) * 2 * Math.PI;
    return [(radius + rise) * Math.sin(angle), (radius + rise) * Math.cos(angle)];
  })).flat();
  return plateX(outline, from, to);
}

/** A wire wound around the vertical axis, resting on y = 0. */
export function coilY({ radius, wire, height, turns }: {
  radius: number;
  wire: number;
  height: number;
  turns: number;
}): Solid {
  const stepsPerTurn = 18;
  const beads = Array.from({ length: Math.round(turns * stepsPerTurn) + 1 }, (_, i) => {
    const angle = (i / stepsPerTurn) * 2 * Math.PI;
    const rise = wire / 2 + (height - wire) * (i / (turns * stepsPerTurn));
    return Kernel.cylinder(0.02, wire / 2, wire / 2, 8, true)
      .translate([radius - wire / 2, 0, 0])
      .rotate([0, (angle * 180) / Math.PI, 0])
      .translate([0, rise, 0]);
  });
  return union(...beads.slice(1).map((bead, i) => hull(beads[i] ?? bead, bead)));
}

/** Distance to the skin of a casting, negative inside. */
export type Skin = (x: number, y: number, z: number) => number;

/** A casting: soft skin, made of cells of the given size. Machined faces are then cut out of it. */
export function casting(skin: Skin, [min, max]: readonly [Point, Point], cell: number): Solid {
  return Kernel.levelSet(([x, y, z]) => -skin(x, y, z), { min: [...min], max: [...max] }, cell).simplify(0.2);
}

/** Accepts an outline drawn in either direction. */
function polygon(points: readonly (readonly [number, number])[]): CrossSection {
  const twiceArea = points.reduce((sum, [x, y], i) => {
    const [nextX, nextY] = points[(i + 1) % points.length] ?? [x, y];
    return sum + x * nextY - nextX * y;
  }, 0);
  const outline = points.map(([x, y]): Vec2 => [x, y]);
  return new Section([twiceArea < 0 ? outline.reverse() : outline]);
}

function alongX(section: CrossSection, from: number, to: number): Solid {
  return section.extrude(to - from).rotate([0, -90, 0]).translate([to, 0, 0]);
}
