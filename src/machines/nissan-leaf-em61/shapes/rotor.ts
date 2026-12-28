import { hexagonX } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import { around, ring } from '../../../modelling/round.ts';
import { boxBetween, cylinderX, turnedX, union, type SidePoint, type Solid } from '../../../modelling/solid.ts';
import { splines } from '../../../modelling/toothed-wheel.ts';
import { facts } from '../facts.ts';
import { along, type Span } from '../section.ts';

const POLES = facts.poles.value;
const SHAFT = facts.shaftDiameter.value / 2;
const RIM = facts.rotorDiameter.value / 2;
const ROWS_PER_HALF = facts.magnets.value / POLES / 3 / 2;
/** Between two magnets of a row, so that the eye can count them. */
const JOINT = 0.3;
/** The halves of the rotor, away from the reducer and towards it, turned against each other. */
const HALVES = [-1, 1] as const;

/** Where a magnet lies in its pole, seen from the end of the shaft, for a pole at the top. */
interface Seat {
  width: number;
  thickness: number;
  /** Of its middle: beside the axis of the pole, and from the shaft. */
  at: SidePoint;
  /** How much it leans, in degrees. */
  lean: number;
}

/** Read on the lamination of p. 60 of the thesis: a flat magnet under the rim, and two in a V below it. */
const LARGE: Seat = {
  width: facts.largeMagnetWidth.value,
  thickness: facts.largeMagnetThickness.value,
  at: [0, 59.6],
  lean: 0,
};
const SMALL: readonly Seat[] = [1, -1].map((side) => ({
  width: facts.smallMagnetWidth.value,
  thickness: facts.smallMagnetThickness.value,
  at: [side * 10.3, 47.4],
  // The V opens by 127 degrees, says p. 82
  lean: side * 26.5,
}));

/** A bar of the size of the magnet, or a little larger when it is the hole that holds it. */
function bar({ width, thickness, at: [beside, up], lean }: Seat, [from, to]: Span, [wide, thick] = [0, 0]): Solid {
  const [side, height] = [(width + wide) / 2, (thickness + thick) / 2];
  return boxBetween([from, -height, -side], [to, height, side]).rotate([-lean, 0, 0]).translate([0, up, beside]);
}

function inBothHalves(draw: (span: Span) => Solid): Solid {
  const [start, end] = along.rotor;
  return union(...HALVES.map((half) => (
    draw(half < 0 ? [start, 0] : [0, end]).rotate([(half * facts.skew.value) / 2, 0, 0]))));
}

/** Two stacks of thin sheets. Little iron is left at the rim: the field has to go through the magnets. */
export function rotorCore(): Solid {
  return inBothHalves(([from, to]) => {
    const through: Span = [from - 1, to + 1];
    const pole = union(
      bar(LARGE, through, [4, 0.25]),
      ...SMALL.map((seat) => bar(seat, through, [0.7, 0.25])),
      cylinderX(4.2, ...through, { y: 31 }),
      cylinderX(1.7, ...through, { y: 61.6 }).rotate([180 / POLES, 0, 0]),
    );
    return cylinderX(RIM, from, to).subtract(union(cylinderX(SHAFT + 0.05, ...through), around(POLES, pole)));
  });
}

function magnets(seats: readonly Seat[]): Solid {
  const { value: length } = facts.magnetLength;
  return inBothHalves(([from, to]) => {
    const start = (from + to - ROWS_PER_HALF * length) / 2;
    const rows = Array.from({ length: ROWS_PER_HALF }, (_, row) => {
      const near = start + row * length;
      return union(...seats.map((seat) => bar(seat, [near + JOINT / 2, near + length - JOINT / 2])));
    });
    return around(POLES, union(...rows));
  });
}

export function largeMagnets(): Solid {
  return magnets([LARGE]);
}

export function smallMagnets(): Solid {
  return magnets(SMALL);
}

/** They close both ends of the stack and keep the magnets in. */
export function endPlates(): Solid {
  return union(...[along.rearPlate, along.frontPlate].map((span) => ring(RIM - 1, SHAFT + 0.05, ...span)));
}

export const SPLINES = { count: 22, foot: 12.6, top: 14, width: 1.9 } as const;
const [SHAFT_START, SHAFT_END] = along.motorShaft;
const RESOLVER_SEAT = 12;

/** One steel shaft through the rotor. Its splines go into the first pinion of the reducer. */
export function motorShaft(): Solid {
  const [rear, front] = [along.rearBearing, along.frontBearing];
  const [rearSeat, frontSeat] = [facts.rearBearingBore.value / 2, facts.motorBearingBore.value / 2];
  const profile = turnedX([
    [0, SHAFT_START],
    [7, SHAFT_START],
    [8, SHAFT_START + 1],
    [8, along.resolver[0] - 1],
    [RESOLVER_SEAT, along.resolver[0] - 1],
    [RESOLVER_SEAT, rear[0] - 2],
    [rearSeat, rear[0] - 2],
    [rearSeat, rear[1]],
    [19, rear[1]],
    [19, along.rearPlate[0]],
    [SHAFT, along.rearPlate[0]],
    [SHAFT, along.frontPlate[1]],
    [21, along.frontPlate[1]],
    [21, front[0]],
    [frontSeat, front[0]],
    [frontSeat, front[1] + 2],
    [15, front[1] + 4],
    [15, along.frontFace],
    [SPLINES.foot, along.frontFace + 4],
    [SPLINES.foot, SHAFT_END - 1],
    [SPLINES.foot - 1, SHAFT_END],
    [0, SHAFT_END],
  ]);
  const teeth = splines(SPLINES, along.frontFace + 5, SHAFT_END - 1.5);
  const nut = finish('steel', hexagonX(20, SHAFT_START + 3, along.resolver[0] - 1.2));
  return union(profile, teeth, nut);
}
