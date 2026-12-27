import { finish } from '../../../modelling/finish.ts';
import { boxBetween, cylinderX, turnedX, union, type ProfilePoint, type Solid } from '../../../modelling/solid.ts';
import { facts } from '../facts.ts';
import { innerSpline, outerSpline } from './splines.ts';

/** The constant-velocity joint, around its centre, the wheel towards +x. Proportions read on fig. 23 of the patent. */
const TRACK = facts.trackRadius.value;
const OFFSET = TRACK * facts.trackOffsetRatio.value;
const BALL = facts.ballDiameter.value / 2;
const SPACING = facts.ballSpacing.value;
const SHAFT = facts.wheelShaftDiameter.value / 2;
const BELL = facts.ballJointDiameter.value / 2;
/** The cage slides between the two halves, which are spheres around the centre of the joint. */
const CAGE = { inside: 30.1, outside: 34, halfLength: 15.5 };
const ROOM = 0.15;
const SPLINE = { teeth: 27, major: SHAFT, depth: 1.1 };

export function ball(): Solid {
  return turnedX(arc(BALL, -90, 90));
}

/** The groove of the wheel half is centred towards the opening, that of the inner half towards the bottom. */
function grooves(center: number): Solid {
  const section = arc(BALL + 0.12, 0, 360).slice(1);
  const ring = turnedX(section.map(([radius, along]): ProfilePoint => [TRACK + radius, along]));
  const track = ring.rotate([0, 90, 0]).translate([center, 0, 0]);
  return finish('polished-steel', union(...[0, 1, 2].map((i) => track.rotate([i * SPACING, 0, 0]))));
}

export function outerRace(): Solid {
  const bell = turnedX([
    [0, -19],
    [BELL - 1.5, -19],
    [BELL, -17.5],
    [BELL, 11],
    [BELL - 1.2, 17],
    [BELL - 4.5, 23.5],
    [36.5, 29],
    [36, 36],
    [31, 37.5],
    [29.4, 39.5],
    [29.4, 47],
    [28.4, 48],
    [0, 48],
  ]);
  const seat = CAGE.outside + ROOM;
  const inside = union(
    turnedX(arc(seat, -90, 90)),
    turnedX([[0, 0], [seat, 0], [33.6, 17], [32.5, 25], [24, 32], [6, 39], [0, 39]]),
    turnedX([[0, -20], [32.5, -20], [31.5, -18.5], [28, -14], [0, -14]]),
  );
  const stub = finish('steel', union(
    turnedX([[0, 40], [15.5, 47], [15.5, 51], [SHAFT - 1, 53], [SHAFT - 1, 92], [10.5, 93], [0, 93]]),
    turnedX([[0, 92], [10.5, 92], [10.5, 113], [9.5, 114], [0, 114]]),
    outerSpline(55, 90, SPLINE),
    ...Array.from({ length: 12 }, (_, i) => turnedX([[10, 95 + i * 1.5], [11, 95.75 + i * 1.5], [10, 96.5 + i * 1.5]])),
  ));
  return union(bell, stub).subtract(union(finish('polished-steel', inside), grooves(-OFFSET)));
}

export function innerRace(): Solid {
  const sphere = turnedX(arc(CAGE.inside - ROOM, -90, 90));
  const slice = cylinderX(40, -11.5, 14.5);
  return sphere.intersect(slice).subtract(union(grooves(OFFSET), innerSpline(-20, 20, SPLINE)));
}

export function cage(): Solid {
  const { inside, outside, halfLength } = CAGE;
  const shell = turnedX([...arc(outside, -27.1, 27.1), ...arc(inside, -31, 31).toReversed()])
    .intersect(cylinderX(40, -halfLength, halfLength));
  const window = boxBetween([-BALL - 0.06, 20, -BALL - 1], [BALL + 0.06, 40, BALL + 1]);
  return shell.subtract(union(...[0, 1, 2, 3, 4, 5].map((i) => window.rotate([i * SPACING, 0, 0]))));
}

/** Its other end, towards the gearbox, carries a second joint that is not drawn. */
export function wheelShaft(): Solid {
  const bar = turnedX([
    [0, -165],
    [SHAFT - 2, -165],
    [SHAFT - 1.1, -164],
    [SHAFT - 1.1, -135],
    [SHAFT - 0.4, -132],
    [SHAFT - 0.4, -40],
    [SHAFT + 1.5, -36],
    [SHAFT + 1.5, -20],
    [SHAFT - 1.1, -14],
    [SHAFT - 1.1, 16],
    [SHAFT - 2, 17],
    [0, 17],
  ]);
  return union(bar, finish('steel', union(outerSpline(-163, -136, SPLINE), outerSpline(-12.5, 15.5, SPLINE))));
}

/** Points of a circle around the origin, from one angle to another. The angle is 0 in the plane of the balls. */
function arc(radius: number, from: number, to: number): ProfilePoint[] {
  const steps = Math.ceil((to - from) / 6);
  return Array.from({ length: steps + 1 }, (_, i): ProfilePoint => {
    const angle = ((from + ((to - from) * i) / steps) * Math.PI) / 180;
    return [Math.abs(angle) === Math.PI / 2 ? 0 : radius * Math.cos(angle), radius * Math.sin(angle)];
  });
}
