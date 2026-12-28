import { socketScrew } from '../../../modelling/fasteners.ts';
import { boxBetween, cylinderX, cylinderY, hull, pressed, union, type Point, type Solid } from '../../../modelling/solid.ts';
import { camshaftHeight, journalPositions, onStem, VALVE_KINDS } from '../layout.ts';
import { HEAD_END, PLUG_WELL, RIM } from './head.ts';
import { SEAL } from './valvetrain.ts';

/**
 * The cover of the two camshafts of the left bank, upright. Its section is that of the workshop manual, p. B1 and B2,
 * its top that of the photos C and D of the FIA form.
 */
const SEAT = camshaftHeight + 0.1;
const TOP = camshaftHeight + 41;
const WALL = 3.5;
const ROUND = 9;

/** Its walls stand a little inside its flange. */
function shell(inset: number): Solid {
  const corners = [-1, 1].flatMap((end) => {
    const x = end * (HEAD_END - 3 - ROUND);
    return [
      [x, TOP - ROUND, RIM.inlet + 24],
      [x, TOP - ROUND, RIM.exhaust - 24],
      [x, SEAT, RIM.inlet + 7 + ROUND],
      [x, SEAT, RIM.exhaust - 7 - ROUND],
      [x, SEAT + 14, RIM.inlet + 7 + ROUND],
      [x, SEAT + 14, RIM.exhaust - 7 - ROUND],
    ] satisfies Point[];
  });
  return pressed(corners, ROUND - inset);
}

function flange(): Solid {
  const corners = [-1, 1].flatMap((end) => [RIM.inlet + 8, RIM.exhaust - 8].map((z) => (
    cylinderY(7, SEAT, SEAT + 6, { x: end * (HEAD_END - 8), z }))));
  return hull(...corners);
}

export function camshaftCover(): Solid {
  const wells = journalPositions.map((x) => cylinderY(PLUG_WELL + 4, SEAT, TOP + 3, { x }));
  const ribs = [-42, -34, 34, 42].map((z) => boxBetween([-200, TOP - 3, z - 1.6], [200, TOP + 2.5, z + 1.6]));
  const screws = [-3, -1, 1, 3].flatMap((step) => [RIM.inlet + 5, RIM.exhaust - 5].map((z) => (
    socketScrew(4.5).translate([step * 70, SEAT + 6, z]))));
  const ways = VALVE_KINDS.map((kind) => {
    const [y, z] = onStem(kind, 0);
    return cylinderX(SEAL + 0.6, -300, 300, { y, z });
  });
  return union(shell(0), flange(), ...ribs)
    .subtract(shell(WALL).subtract(union(...wells)))
    .add(union(...wells))
    .subtract(union(
      ...journalPositions.map((x) => cylinderY(PLUG_WELL + 1, 0, 600, { x })),
      ...ways,
      boxBetween([-300, 0, -200], [300, SEAT, 200]),
    ))
    .add(union(...screws));
}
