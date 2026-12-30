import { hexNut } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import { boxBetween, cylinderX, cylinderY, coneZ, cylinderZ, drilled, hull, lighter, union, type Solid } from '../../../modelling/solid.ts';
import { tube } from '../../../modelling/tube.ts';
import { facts } from '../facts.ts';
import { CYLINDER_END, STEM, VALVE_FACE, VALVE_KINDS, type ValveKind } from '../layout.ts';
import { PORT_RADIUS, PORTS } from '../passages.ts';
import { PLUG, ROCKER_ASIDE, ROCKER_BOX, SPIGOT_RADIUS, SPRING, STUD } from '../stations.ts';
import { HEAD_FACE, STUD_END } from './cylinder.ts';
import { tubeHoleInTheHead } from './pushrod-line.ts';
import { CLIP_HOLE, SUPPORTS, SUPPORT_STUD } from './rocker-gear.ts';

/** Drawn for the right bank, with the middle of its two cylinders at x = 0. */
const END = { at: 130.5, inner: 114 };
const HALF_SPACING = facts.cylinderSpacing.value / 2;
export const SIDES = [-1, 1] as const;
const TILT = (Math.atan2(-STEM[1], STEM[0]) * 180) / Math.PI;
/** Each valve seen from the middle of the head. */
export const VALVE_AT = {
  inlet: HALF_SPACING - facts.inletValveOffset.value,
  exhaust: HALF_SPACING + facts.exhaustValveOffset.value,
};
const DIAMETERS = { inlet: facts.inletDiameter.value, exhaust: facts.exhaustDiameter.value };

/** What stands on +z, moved to the axis of a valve: z is then counted from its face. */
function onValve(kind: ValveKind, side: number, solid: Solid): Solid {
  return solid.rotate([TILT, 0, 0]).translate([side * VALVE_AT[kind], VALVE_FACE[1], VALVE_FACE[0]]);
}

const VALVES = SIDES.flatMap((side) => VALVE_KINDS.map((kind) => ({ side, kind })));
const SPRING_SEAT = facts.inletLength.value - SPRING.below - SPRING.length;

export function cylinderHead(): Solid {
  // The face that rests on the cylinders is cut last, so that it stays flat
  const belowTheSeat = boxBetween([-150, -120, HEAD_FACE - 5], [150, 120, HEAD_FACE + 0.02]);
  const cast = lighter(union(core(), fins(), ...ports('outside'), ...plugBosses('outside'), rockerBox()), 0.35)
    .subtract(union(belowTheSeat, chambers(), ...ports('inside'), ...plugBosses('inside'), ...valveHoles(), ...studHoles()));
  return union(cast, ...guidesAndSeats(), ...portStuds());
}

/** The solid metal around each chamber, narrower than the fins so that the air passes. */
function core(): Solid {
  const chambersWalls = SIDES.map((side) => union(
    cylinderZ(54, HEAD_FACE, 238, { x: side * HALF_SPACING }),
    hull(
      cylinderZ(50, 236, 240, { x: side * HALF_SPACING }),
      ...VALVE_KINDS.map((kind) => cylinderZ(15, 262, 264, { x: side * VALVE_AT[kind], y: -6 })),
    ),
  ));
  const guides = VALVES.map(({ side, kind }) => onValve(kind, side, cylinderZ(13, 20, SPRING_SEAT - 4)));
  const studBosses = SIDES.flatMap((side) => [-1, 1].flatMap((along) => [
    cylinderZ(9, HEAD_FACE, STUD_END.above - 12, { x: side * HALF_SPACING + along * STUD.along, y: STUD.up }),
    cylinderZ(8, HEAD_FACE, ROCKER_BOX.bottom, { x: side * HALF_SPACING + along * STUD.along, y: -STUD.up }),
  ]));
  return union(...chambersWalls, ...guides, ...studBosses);
}

/** Large ones around the chambers, smaller ones around the ports. The air crosses them from top to bottom. */
function fins(): Solid {
  const large = Array.from({ length: 6 }, (_, i) => plate(HEAD_FACE + 3 + i * 6.6, [END.at, 72, -70], 30));
  const small = Array.from({ length: 6 }, (_, i) => plate(HEAD_FACE + 42.6 + i * 6.6, [END.inner + 4, 40, -58], 18));
  // Room for the flange of the intake
  const flange = boxBetween([-64, 25, 257], [64, 80, 300]);
  return union(...large, union(...small).subtract(flange));
}

/** A fin square to the axis of the cylinders, with round corners. */
function plate(at: number, [half, top, foot]: readonly [number, number, number], corner: number): Solid {
  const corners = SIDES.flatMap((side) => [top - corner, foot + corner].map((y) => (
    cylinderZ(corner, at, at + 2.2, { x: side * (half - corner), y }))));
  return hull(...corners);
}

/** The box where the rockers work, open towards its cover. The oil runs out by the tubes of the pushrods. */
function rockerBox(): Solid {
  const { floor, face } = ROCKER_BOX;
  const walls = boxOutline(0, floor, face).subtract(boxOutline(6, ROCKER_BOX.bottom, face + 1));
  const seats = VALVES.map(({ side, kind }) => onValve(kind, side, cylinderZ(17, 58, SPRING_SEAT)));
  const feet = SUPPORTS.map((x) => (
    cylinderZ(11, floor, SUPPORT_STUD.foot, { x, y: SUPPORT_STUD.y })));
  const inside = boxOutline(5, floor + 1, face);
  // Where the oil of each tube is kept from the fins
  const sockets = VALVES.map(({ side, kind }) => (
    cylinderZ(17, floor - 6, floor + 1, { x: side * VALVE_AT[kind] + ROCKER_ASIDE, y: -88.5 })));
  return union(walls, union(...seats, ...feet).intersect(inside), ...sockets);
}

/** @param inset how far inside the edge */
export function boxOutline(inset: number, from: number, to: number): Solid {
  const { halfLength, top, foot } = ROCKER_BOX;
  const corner = 12 - inset;
  return hull(...[
    [halfLength - inset - corner, top - inset - corner],
    [halfLength - inset - corner, foot + inset + corner],
  ].flatMap(([x = 0, y = 0]) => SIDES.map((side) => cylinderZ(corner, from, to, { x: side * x, y }))));
}

/** The hollow above each piston, and the round shoulder that holds the end of the cylinder. */
function chambers(): Solid {
  return union(...SIDES.map((side) => {
    const spigot = cylinderZ(SPIGOT_RADIUS.head, HEAD_FACE - 1, CYLINDER_END, { x: side * HALF_SPACING });
    return union(finish('machined-aluminium', spigot), chamber(side));
  }));
}

/** The hollow of a head, around its two valves and its spark plug. */
export function chamber(side: number): Solid {
  const valves = VALVE_KINDS.map((kind) => (
    onValve(kind, side, cylinderZ(DIAMETERS[kind] / 2 + 6.8, -14, 0.2))));
  const plug = cylinderZ(15, CYLINDER_END - 2, VALVE_FACE[0] - 1, { x: side * PLUG.x, y: PLUG.y + 3 });
  return hull(...valves, plug).intersect(cylinderZ(43, CYLINDER_END - 1, 260, { x: side * HALF_SPACING }));
}

function ports(where: 'outside' | 'inside'): Solid[] {
  return VALVES.map(({ side, kind }) => {
    const path = PORTS[kind](side);
    const radius = PORT_RADIUS[kind];
    if (where === 'inside') return union(drilled(path.slice(1), radius), mouthOf(kind, side));
    return union(tube(path, { radius: radius + 5, steps: 10, sides: 20 }), portFace(kind, side));
  });
}

/** Round to the eye where a visitor can look into it. */
function mouthOf(kind: ValveKind, side: number): Solid {
  const [[x, y, z] = [0, 0, 0]] = PORTS[kind](side);
  return kind === 'inlet'
    ? cylinderY(PORT_RADIUS.inlet, y - 8, y + 1, { x, z })
    : cylinderX(PORT_RADIUS.exhaust, Math.min(x - 13 * side, x + side), Math.max(x - 13 * side, x + side), { y, z });
}

/** The two inlet ports share one flange, which looks up. Each exhaust port looks along the engine. */
function portFace(kind: ValveKind, side: number): Solid {
  const [[x, y, z] = [0, 0, 0]] = PORTS[kind](side);
  if (kind === 'inlet') {
    return hull(cylinderY(17.5, y - 9, y, { x, z }), ...[0, INLET_STUD * side].map((at) => (
      cylinderY(8, y - 9, y, { x: at, z }))));
  }
  const [from, to] = [Math.min(x - 9 * side, x), Math.max(x - 9 * side, x)];
  return hull(
    cylinderX(21, from, to, { y, z }),
    ...EXHAUST_STUDS.map(([up, out]) => cylinderX(8, from, to, { y: y + up, z: z + out })),
  );
}

/** From the middle of the port, up then outwards. */
export const EXHAUST_STUDS = [[23, -17], [-23, 17]] as const;
export const INLET_STUD = 44;

function portStuds(): Solid[] {
  return SIDES.flatMap((side) => {
    const [[, y, z] = [0, 0, 0]] = PORTS.inlet(side);
    const [[x, exhaustY, exhaustZ] = [0, 0, 0]] = PORTS.exhaust(side);
    return [
      finish('steel', cylinderY(3.8, y - 12, y + 18, { x: INLET_STUD * side, z })),
      ...EXHAUST_STUDS.map(([up, out]) => finish('steel', cylinderX(
        3.8,
        Math.min(x - 8 * side, x + 18 * side),
        Math.max(x - 8 * side, x + 18 * side),
        { y: exhaustY + up, z: exhaustZ + out },
      ))),
    ];
  });
}

/** What stands on +z, moved to the axis of a spark plug: z is then counted from its electrodes. */
export function onPlug(side: number, solid: Solid): Solid {
  return solid.rotate([(-PLUG.lean * 180) / Math.PI, 0, 0]).translate([side * PLUG.x, PLUG.y, PLUG.z]);
}

function plugBosses(where: 'outside' | 'inside'): Solid[] {
  return SIDES.map((side) => onPlug(side, where === 'outside'
    ? cylinderZ(13, 3, 20)
    // The seat, then room for the spanner between the fins
    : union(cylinderZ(7.1, -6, 21), cylinderZ(14.5, 20, 75))));
}

/** The guides go through to the ports. */
function valveHoles(): Solid[] {
  return VALVES.map(({ side, kind }) => onValve(kind, side, union(
    cylinderZ(facts.stemDiameter.value / 2 + 0.1, 0, SPRING_SEAT + 12),
    cylinderZ(DIAMETERS[kind] / 2 + 2.4, -1, 7),
  )));
}

/** Pressed or shrunk in the light alloy: the report of 1946 says that they are of bronze. */
function guidesAndSeats(): Solid[] {
  return VALVES.map(({ side, kind }) => {
    const seat = DIAMETERS[kind] / 2;
    const ring = cylinderZ(seat + 2.5, 0.2, 7).subtract(union(
      cylinderZ(seat - 2.9, -1, 9),
      cylinderZ(seat + 0.05, -1, 1.62),
      coneZ([seat + 0.05, seat - 2.95], 1.6, 4.6),
    ));
    const guide = cylinderZ(6.5, 34, SPRING_SEAT + 6).subtract(cylinderZ(facts.stemDiameter.value / 2 + 0.1, 0, 90));
    return onValve(kind, side, finish('brass', union(ring, guide)));
  });
}

function studHoles(): Solid[] {
  const studs = SIDES.flatMap((side) => [-1, 1].flatMap((along) => [-1, 1].map((up) => {
    const x = side * HALF_SPACING + along * STUD.along;
    const seat = up > 0 ? STUD_END.above - 12 : ROCKER_BOX.bottom;
    return union(
      cylinderZ(STUD.radius + 0.2, HEAD_FACE - 1, 300, { x, y: up * STUD.up }),
      cylinderZ(10.2, seat, seat + 16, { x, y: up * STUD.up }),
    );
  })));
  const rods = VALVES.map(({ side, kind }) => (
    tubeHoleInTheHead().translate([side * VALVE_AT[kind] + ROCKER_ASIDE, 0, 0])));
  const clips = SIDES.map((side) => (
    cylinderX(2.3, Math.min(114.5 * side, 125 * side), Math.max(114.5 * side, 125 * side), CLIP_HOLE)));
  return [...studs, ...rods, ...clips];
}

/** The nuts of the cylinder studs, eight for a head. */
export function headNuts(): Solid {
  const nut = hexNut(9).subtract(cylinderY(STUD.radius + 0.05, -2, 20)).rotate([90, 0, 0]);
  return union(...SIDES.flatMap((side) => [-1, 1].flatMap((along) => {
    const x = side * HALF_SPACING + along * STUD.along;
    return [
      nut.translate([x, STUD.up, STUD_END.above - 11.5]),
      nut.translate([x, -STUD.up, ROCKER_BOX.bottom + 0.5]),
    ];
  })));
}
