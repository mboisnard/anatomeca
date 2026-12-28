import { toDegrees } from '../../../core/angle.ts';
import { finish } from '../../../modelling/finish.ts';
import { boxBetween, cylinderX, cylinderZ, hull, turnedX, union, type Point, type Solid } from '../../../modelling/solid.ts';
import { tube } from '../../../modelling/tube.ts';
import {
  bankOf,
  camshaft,
  camshaftHeight,
  CYLINDERS,
  cylinderPosition,
  distributorFace,
  inBank,
  ROWS,
  sparkPlugPlacement,
  type Bank,
} from '../layout.ts';
import { terminalAngle } from '../motion.ts';

/**
 * A distributor at the end of each inlet camshaft. Its outline is measured on the section of the workshop manual,
 * p. B2, the way of the leads is that of its figure 5, p. C6. Both are drawn from the end of the head, at x = 0.
 */
const CAP = 52;
const TERMINALS = { distance: 33, top: 92 };

/** From the axis of the camshaft. */
function terminal(cylinder: number): { y: number; z: number } {
  const angle = terminalAngle(cylinder);
  return { y: TERMINALS.distance * Math.cos(angle), z: TERMINALS.distance * Math.sin(angle) };
}

/** The housing, and its cap with one terminal for each cylinder of the bank around that of the coil. */
export function distributorHousing(): Solid {
  const housing = turnedX([
    [15, 0.2],
    [41, 0.2],
    [41, 8],
    [30, 14],
    [30, 22],
    [54, 30],
    [54, CAP],
    [49, CAP],
    [49, 34],
    [15, 26],
  ]);
  const cap = turnedX([
    [49, CAP],
    [56, CAP],
    [56, CAP + 6],
    [53, CAP + 22],
    [48, CAP + 26],
    [0, CAP + 26],
    [0, CAP + 22],
    [47, CAP + 22],
  ]);
  const towers = [{ y: 0, z: 0 }, ...ROWS.right.map(terminal)].map((at) => cylinderX(8, CAP + 25, TERMINALS.top, at));
  const clips = [-1, 1].map((side) => boxBetween([26, -5, side * 55 - 2], [CAP + 9, 5, side * 55 + 2]));
  return union(housing, finish('black-plastic', union(cap, ...towers)), finish('steel', union(...clips)));
}

/** It turns with the camshaft, that its shaft continues. The arm points up. */
export function distributorRotor(): Solid {
  const arm = union(cylinderX(13, CAP - 6, CAP + 10), boxBetween([CAP - 2, 0, -7], [CAP + 9, 33, 7]));
  const contact = boxBetween([CAP + 8, -3, -4], [CAP + 12, 39, 4]);
  return union(
    cylinderX(10, 1, CAP),
    cylinderX(14.5, 6, 20),
    finish('black-plastic', arm),
    finish('polished-steel', contact),
  );
}

/** One lead per cylinder, with a boot at each end. They run along the cover, then go round the end of the head. */
export function ignitionLeads(): Solid {
  return union(...CYLINDERS.map((cylinder) => {
    const bank = bankOf(cylinder);
    const { position, rotation } = sparkPlugPlacement(cylinder);
    const boot = union(cylinderZ(10.5, 37.5, 84), cylinderZ(7.5, 82, 160))
      .subtract(cylinderZ(7.6, 30, 68))
      .rotate([toDegrees(rotation.angle), 0, 0])
      .translate([...position]);
    const { end, socket, way } = leadOf(cylinder, bank);
    return union(boot, socket, tube([...way, ...end], { radius: 3.5, steps: 26, sides: 6 }));
  }));
}

/** From the top of a plug to the terminal of its cylinder. */
function leadOf(cylinder: number, bank: Bank): { way: Point[]; end: Point[]; socket: Solid } {
  const x = cylinderPosition(cylinder);
  const row = [...ROWS[bank]].reverse().indexOf(cylinder);
  // The lead of the furthest cylinder runs the closest to the cover
  const [up, out] = [camshaftHeight + 58 + row * 2, -13 - (ROWS[bank].length - 1 - row) * 8];
  const [, shaftY, shaftZ] = camshaft('inlet', bank);
  const face = distributorFace(bank);
  const { y, z } = terminal(cylinder);
  const at = { y: shaftY + y, z: shaftZ + z };
  const tip = face + TERMINALS.top;
  return {
    way: [
      inBank(bank, [x, camshaftHeight + 34, 0]),
      inBank(bank, [x, camshaftHeight + 50, -1]),
      inBank(bank, [x + 20, up, out * 0.7]),
      inBank(bank, [Math.max(x + 45, 150), up, out]),
      inBank(bank, [face + 30, up + 6, out]),
      inBank(bank, [face + 76, up + 6, out]),
    ],
    end: [[tip + 26, at.y + 12, at.z], [tip + 30, at.y, at.z], [tip + 8, at.y, at.z]],
    socket: hull(cylinderX(10, tip - 10, tip + 4, at), cylinderX(5, tip + 4, tip + 18, at))
      .subtract(cylinderX(8.2, tip - 20, tip + 0.5, at)),
  };
}
