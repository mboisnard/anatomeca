import { boxBetween, cylinderX, cylinderY, hull, union, type Solid } from './solid.ts';

/** In millimetres. */
interface Rod {
  /** Centre to centre. */
  length: number;
  /** Along the shaft: narrower when two rods share one journal. */
  width: number;
  /** Without its bearing shells. */
  bigEndDiameter: number;
  /** Of what turns inside the shells. */
  journalDiameter: number;
  pinDiameter: number;
}

/** A forged rod in two pieces, upright, with the centre of the big end at the origin. */
export function rod({ length, width, bigEndDiameter, journalDiameter, pinDiameter }: Rod): Solid {
  const [bigEnd, side] = [bigEndDiameter / 2, width / 2];
  const bosses = [-1, 1].map((end) => {
    const middle = end * (bigEnd + 5.7);
    return boxBetween([-9, -21, middle - 6], [9, 19, middle + 6]);
  });
  const beam = hull(
    boxBetween([-7, 26, -14], [7, 28, 14]),
    boxBetween([-7, length - 14, -9], [7, length - 12, 9]),
  );
  const recess = hull(
    boxBetween([2, 36, -9.5], [9, 38, 9.5]),
    boxBetween([2, length - 24, -5.5], [9, length - 22, 5.5]),
  );
  const ends = [cylinderX(bigEnd + 4.5, -side, side), cylinderX(pinDiameter / 2 + 4.5, -side, side, { y: length })];
  const body = union(...ends, ...bosses, beam);
  const bolts = [-1, 1].map((end) => cylinderY(4.5, -27, 23, { z: end * (bigEnd + 6.7) }));
  const split = boxBetween([-20, -0.4, -60], [20, 0.4, 60]);

  return union(body.subtract(union(recess, recess.mirror([1, 0, 0]), split)), ...bolts)
    .subtract(cylinderX(journalDiameter / 2 + 0.1, -20, 20))
    .subtract(cylinderX(pinDiameter / 2, -20, 20, { y: length }));
}
