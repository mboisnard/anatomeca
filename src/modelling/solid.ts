import createKernel, { type CrossSection, type Manifold, type Vec2 } from 'manifold-3d';

/** Shapes are in millimetres, x along the main axis of the machine, y up, z towards the front. */
const kernel = await createKernel();
kernel.setup();

/** How far the flat sides of a circle may stay from the true one, in millimetres: it still looks round up close. */
const ROUNDNESS = 0.05;
const SIDES = { least: 8, most: 60 };
/** A twisted solid is made of slices that turn by this much at most, in degrees. */
const TWIST_STEP = 9;

export type Solid = Manifold;
export type Point = readonly [x: number, y: number, z: number];
/** Seen from the end of the main axis: z to the right, y up. */
export type SidePoint = readonly [z: number, y: number];
/** Around the axis of a turned part: its radius, and the position along the axis. */
export type ProfilePoint = readonly [radius: number, along: number];

interface Round {
  /** Flat faces around it: fewer for what is small, hidden, or there in many copies. */
  sides?: number;
}

export interface Axis extends Round {
  y?: number;
  z?: number;
}

const { Manifold: Kernel, CrossSection: Section } = kernel;

/** As round for a thin screw as for a wide wheel. A multiple of four, so that a circle reaches its full width. */
export function sidesOf(radius: number): number {
  const needed = radius > ROUNDNESS ? Math.PI / Math.acos(1 - ROUNDNESS / radius) : SIDES.least;
  return Math.min(SIDES.most, Math.max(SIDES.least, 4 * Math.ceil(needed / 4)));
}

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
    .offset(radius, 'Round', undefined, sidesOf(radius));
  return alongX(section, x0, x1);
}

export function cylinderX(radius: number, from: number, to: number, axis: Axis = {}): Solid {
  return coneX([radius, radius], from, to, axis);
}

export function coneX([start, end]: readonly [number, number], from: number, to: number, axis: Axis = {}): Solid {
  return Kernel.cylinder(to - from, start, end, axis.sides ?? sidesOf(Math.max(start, end)))
    .rotate([0, 90, 0])
    .translate([from, axis.y ?? 0, axis.z ?? 0]);
}

interface Upright extends Round {
  x?: number;
  z?: number;
}

export function cylinderY(radius: number, from: number, to: number, { x = 0, z = 0, sides }: Upright = {}): Solid {
  return Kernel.cylinder(to - from, radius, radius, sides ?? sidesOf(radius))
    .rotate([-90, 0, 0])
    .translate([x, from, z]);
}

interface Facing extends Round {
  x?: number;
  y?: number;
}

export function cylinderZ(radius: number, from: number, to: number, { x = 0, y = 0, sides }: Facing = {}): Solid {
  return Kernel.cylinder(to - from, radius, radius, sides ?? sidesOf(radius)).translate([x, y, from]);
}

export function coneZ([start, end]: readonly [number, number], from: number, to: number): Solid {
  return Kernel.cylinder(to - from, start, end, sidesOf(Math.max(start, end))).translate([0, 0, from]);
}

export function sphere(radius: number, sides = sidesOf(radius)): Solid {
  return Kernel.sphere(radius, sides);
}

/** A part turned on a lathe around the vertical axis, from its half section. */
export function turnedY(profile: readonly ProfilePoint[], sides = sidesOf(widest(profile))): Solid {
  return Kernel.revolve(polygon(profile), sides).rotate([-90, 0, 0]);
}

/** A part turned on a lathe around the main axis, from its half section. */
export function turnedX(profile: readonly ProfilePoint[], sides = sidesOf(widest(profile))): Solid {
  return Kernel.revolve(polygon(profile), sides).rotate([0, 90, 0]);
}

/**
 * A flat outline seen from the end of the main axis, given a thickness.
 * @param twist how much it turns around the axis from one end to the other, in radians. It is as drawn at `to`.
 */
export function plateX(outline: readonly SidePoint[], from: number, to: number, twist = 0): Solid {
  return alongX(polygon(outline), from, to, twist);
}

/** A solid whose edges and corners are all rounded: the smallest one that holds a ball at each of these points. */
export function pressed(corners: readonly Point[], radius: number): Solid {
  const ball = Kernel.sphere(radius, 20);
  return Kernel.hull(corners.map((corner) => ball.translate([...corner])));
}

/** What a drill removes when its holes meet at these points. */
export function drilled(through: readonly Point[], radius: number): Solid {
  // Mostly hidden: it needs fewer faces than a hole that a visitor looks at
  const tip = Kernel.sphere(radius, 12);
  return union(...through.slice(1).map((to, i) => (
    hull(tip.translate([...through[i] ?? to]), tip.translate([...to])))));
}

/** A solid given by its skin: each triangle lists its corners against the clock, seen from outside. */
export function fromTriangles(points: readonly Point[], triangles: readonly (readonly number[])[]): Solid {
  return new Kernel(new kernel.Mesh({
    numProp: 3,
    vertProperties: Float32Array.from(points.flat()),
    triVerts: Uint32Array.from(triangles.flat()),
  }));
}

/** Distance to the skin of a casting, negative inside. */
export type Skin = (x: number, y: number, z: number) => number;

/** A casting: soft skin, made of cells of the given size. Machined faces are then cut out of it. */
export function casting(skin: Skin, [min, max]: readonly [Point, Point], cell: number): Solid {
  return Kernel.levelSet(([x, y, z]) => -skin(x, y, z), { min: [...min], max: [...max] }, cell).simplify(0.4);
}

/** With fewer faces, none of them further than this from where it was: for a part that comes in many copies. */
export function lighter(solid: Solid, tolerance: number): Solid {
  return solid.simplify(tolerance);
}

/** The same, for a shape that is not drawn yet. */
export function light(shape: () => Solid, tolerance: number): () => Solid {
  return () => lighter(shape(), tolerance);
}

function widest(profile: readonly ProfilePoint[]): number {
  return Math.max(...profile.map(([radius]) => radius));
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

function alongX(section: CrossSection, from: number, to: number, twist = 0): Solid {
  const degrees = (twist * 180) / Math.PI;
  const slices = Math.ceil(Math.abs(degrees) / TWIST_STEP);
  return section.extrude(to - from, slices, degrees).rotate([0, -90, 0]).translate([to, 0, 0]);
}
