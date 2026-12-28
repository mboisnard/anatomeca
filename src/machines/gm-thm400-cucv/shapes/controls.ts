import { finish } from '../../../modelling/finish.ts';
import {
  boxBetween,
  cylinderX,
  cylinderY,
  cylinderZ,
  turnedX,
  turnedY,
  union,
  type ProfilePoint,
  type SidePoint,
  type Solid,
} from '../../../modelling/solid.ts';
import { toothedWheel } from '../../../modelling/toothed-wheel.ts';
import { coilY } from '../../../modelling/tube.ts';
import { controls, governor } from '../layout.ts';
import { plateY } from './turned.ts';

const { valves, joint, servo, modulator: modulatorPort } = controls;
const BORE = 6.6;

/** Across the gearbox: what was drawn along the shafts now points to the left of the truck. */
function across(solid: Solid): Solid {
  return solid.rotate([0, -90, 0]);
}

/** A spool: the wide parts close the passages of the bore, the narrow ones let the oil through. */
function spool(lands: readonly (readonly [from: number, to: number])[]): Solid {
  const [start, end] = [lands[0]?.[0] ?? 0, lands.at(-1)?.[1] ?? 0];
  const steps = lands.flatMap(([from, to], i): ProfilePoint[] => [
    ...i === 0 ? [] : [[3.4, from]] as const,
    [BORE - 0.15, from],
    [BORE - 0.15, to],
    ...i === lands.length - 1 ? [] : [[3.4, to]] as const,
  ]);
  return across(turnedX([[0, start], ...steps, [0, end]]));
}

/** Drawn at x = 0 and y = 0, like those that follow: each one then goes to its bore. */
export function shiftValve(): Solid {
  return spool([[-78, -66], [-58, -44], [-34, -22]]);
}

/** Moved by the lever of the driver. */
export function manualValve(): Solid {
  return union(
    spool([[-42, -30], [-14, 0], [22, 36], [70, 76]]),
    across(cylinderX(3.4, 76, 88)),
    across(cylinderX(BORE - 0.15, 88, 92)),
  );
}

/** From z = 0, where the bore is closed, back to the valve at rest. */
export function valveSpring(): Solid {
  return coilY({ radius: 4.6, wire: 1.2, height: controls.valveSpring.length, turns: 14 }).rotate([-90, 0, 0]);
}

/** The face of the case that closes the passages of the valve body, and the bottom of that body. */
export const CEILING = joint + 6.4;
const BOTTOM = -130;

/** Its outline, from above: distance to the left of the truck, and towards the back. */
const OUTLINE: readonly SidePoint[] = [
  [-50, 158],
  [-27, 158],
  [-20, 170],
  [18, 170],
  [40, 156],
  [40, 129],
  [92, 136],
  [95, 95],
  [100, 88],
  [98, 20],
  [66, 16],
  [44, 14],
  [18, -14],
  [-8, -16],
  [-27, 1],
  [-44, 12],
  [-60, 68],
  [-92, 74],
  [-96, 90],
  [-90, 98],
  [-62, 98],
  [-53, 102],
  [-53, 121],
];

/** Cast with a maze of passages on its upper face, where the case closes them. */
export function valveBody(): Solid {
  const block = plateY(OUTLINE, BOTTOM, CEILING);
  const bores = [
    cylinderZ(BORE, -56, 120, { x: valves.manual, y: valves.y }),
    cylinderZ(BORE, -80, 120, { x: valves.firstSecond, y: valves.y }),
    cylinderZ(BORE, -84, 120, { x: valves.secondThird, y: valves.y }),
  ];
  const plugs = [valves.firstSecond, valves.secondThird]
    .map((x) => cylinderZ(BORE, 74, 90, { x, y: valves.y }));
  const channels = [
    [-40, 126, 36, 130],
    [-40, 106, 60, 110],
    [-62, 78, 20, 82],
    [30, 72, 84, 76],
    [-52, 44, 60, 48],
    [-40, 28, 10, 32],
    [20, 26, 86, 30],
    [-22, 4, 8, 8],
    [-24, 46, -20, 78],
    [56, 48, 60, 74],
    [16, 108, 20, 128],
  ].map(([left = 0, front = 0, right = 0, back = 0]) => (
    boxBetween([front, joint + 2, left], [back, joint + 20, right])));
  const bolts = ([
    [-16, 163],
    [30, 150],
    [85, 128],
    [90, 60],
    [86, 22],
    [-10, -8],
    [-52, 64],
    [-86, 90],
    [60, 110],
    [-30, 112],
    [20, 60],
  ] as const).map(([z, x]) => cylinderY(5.4, -134, -129, { x, z }));
  return union(
    block.subtract(union(...bores, ...channels)),
    ...plugs,
    finish('steel', union(...bolts)),
  );
}

/** Takes the oil at the bottom of the pan. A pipe leads it to the case, and a bolt hangs it under the valve body. */
export function oilFilter(): Solid {
  const [floor, lid] = [-151, -139];
  const pipe = { x: -34, z: 20 };
  const hanger = { x: 80, z: -10 };
  const tray = plateY(TRAY, floor, lid).add(cylinderY(13, lid - 1, lid + 5, pipe));
  const tube = cylinderY(9, lid, CEILING, pipe).subtract(cylinderY(7.6, lid, CEILING + 1, pipe));
  const spacer = cylinderY(6, lid, BOTTOM, hanger);
  return union(tray, finish('steel', union(tube, spacer, cylinderY(7, floor - 3, floor, hanger))));
}

const TRAY: readonly SidePoint[] = [
  [-60, -42],
  [-52, -50],
  [52, -50],
  [60, -42],
  [60, 120],
  [52, 128],
  [-52, 128],
  [-60, 120],
];

/** Pushes the lower ear of the rear band up, against the other one that the case holds. Drawn at rest. */
export function rearServo(): Solid {
  return turnedY([
    [0, -23],
    [3.4, -23],
    [3.8, -30],
    [3.8, joint + 11],
    [19.6, joint + 11],
    [19.6, joint + 3],
    [0, joint + 3],
  ]).translate([servo.x, 0, servo.z]);
}

/** Closed by a cover that keeps the oil under the piston. */
export function servoCover(): Solid {
  const cover = cylinderY(24, joint - 7, joint, servo).subtract(cylinderY(18, joint - 4, joint + 1, servo));
  return union(cover, ...[0, 60, 120, 180, 240, 300].map((degrees) => {
    const angle = (degrees * Math.PI) / 180;
    return cylinderY(2.6, joint - 9, joint - 6, {
      x: servo.x + 21 * Math.cos(angle),
      z: servo.z + 21 * Math.sin(angle),
    });
  }));
}

/** Its weights fly out as the truck gains speed, and open a valve: the pressure that it lets out tells the speed. */
export function governorAssembly(): Solid {
  const { driven } = governor;
  const stem = turnedX([
    [0, -118],
    [9.25, -118],
    [9.25, -72],
    [7, -72],
    [7, -66],
    [9.25, -66],
    [9.25, -58],
    [6, -56],
    [6, -8],
    [0, -8],
  ]);
  const cage = [-1, 1].flatMap((side) => [
    boxBetween([-100, side > 0 ? 7 : -11, -9], [-80, side > 0 ? 11 : -7, 9]),
  ]);
  const weights = [-1, 1].map((side) => boxBetween([-117, side > 0 ? 9 : -17, -8], [-99, side > 0 ? 17 : -9, 8]));
  return across(union(
    toothedWheel(driven, [-8.5, 8.5]),
    finish('steel', stem),
    ...cage,
    finish('steel', union(...weights)),
  ));
}

/** A rubber wall between the depression of the engine and the oil: it tells how hard the driver asks. */
export function modulator(): Solid {
  const can = turnedX([
    [0, -96],
    [6, -96],
    [6, -112],
    [10, -112],
    [22, -114],
    [27, -117],
    [27, -121],
    [24, -132],
    [10, -137],
    [4, -138],
    [4, -154],
    [0, -154],
  ]);
  return across(can).translate([modulatorPort.x, modulatorPort.y, 0]);
}

/** Teeth on the lever shaft are left out: only the end that takes the lever of the driver shows. */
export function governorCover(): Solid {
  const cap = cylinderZ(24, -127, -119, governor).subtract(cylinderZ(19.5, -124, -118, governor));
  const ears = [45, 135, 225, 315].map((degrees) => {
    const angle = (degrees * Math.PI) / 180;
    return cylinderZ(3, -129, -119, {
      x: governor.x + 21.5 * Math.cos(angle),
      y: governor.y + 21.5 * Math.sin(angle),
    });
  });
  return union(cap, ...ears);
}
