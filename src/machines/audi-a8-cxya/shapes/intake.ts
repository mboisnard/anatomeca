import { socketScrew } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import {
  boxBetween,
  coneX,
  cylinderX,
  cylinderZ,
  drilled,
  hull,
  pressed,
  roundedBox,
  union,
  type Point,
  type Solid,
} from '../../../modelling/solid.ts';
import { smoothLine, tube } from '../../../modelling/tube.ts';
import {
  chargePipe,
  coldPipe,
  CONNECTING_PIPE,
  COOLER,
  DAMPER,
  INLET_PORT,
  inletRunner,
  PIPE,
  PLENUM,
  SUCTION,
  THROTTLE,
} from '../air.ts';
import { bankLean, bankMiddle, ROWS, sideOf, type Bank } from '../layout.ts';
import { TURBO } from '../turbochargers.ts';
import { onBank, onSide } from './on-bank.ts';

/** Drawn after the figures of p. 69 to 72 of the course. */
const WALL = 2.6;
const GAP = 0.05;

/** Made of round joints, so that its wall stays closed even inside a tight bend. */
function pipe(through: readonly Point[], radius: number, steps: number): Solid {
  const line = smoothLine(through, steps);
  return union(...line.slice(1).map((to, i) => pressed([line[i] ?? to, to], radius)));
}

/** Along its bank from the middle of this one, with the outside of the engine at +z. */
function fromMiddle(bank: Bank, points: readonly Point[]): Point[] {
  return points.map(([x, y, z]): Point => [x - bankMiddle(bank), y, sideOf(bank) * z]);
}

/** From the air cleaner to both turbochargers, all of one piece. */
export function airPipe(): Solid {
  const ways = [
    { through: SUCTION.trunk, radius: PIPE.trunk, steps: 8 },
    { through: SUCTION.right, radius: PIPE.suction, steps: 7 },
    { through: SUCTION.left, radius: PIPE.suction, steps: 12 },
  ];
  const flanges = [SUCTION.right, SUCTION.left].map((way) => {
    const [x, y, z] = way[way.length - 1] ?? [0, 0, 0];
    return cylinderX(TURBO.inlet.radius + 9, x - 8, x - GAP, { y, z });
  });
  // The hose that lets both halves move bends more easily than the rest
  const [, , middle] = SUCTION.left;
  const folds = [-12, -4, 4, 12].map((z) => (
    cylinderZ(PIPE.suction + WALL + 2.5, middle[2] + z - 1.8, middle[2] + z + 1.8, { x: middle[0], y: middle[1] })));
  const [mouth] = SUCTION.trunk;
  const ends = [SUCTION.right, SUCTION.left].map((way) => {
    const [x, y, z] = way[way.length - 1] ?? [0, 0, 0];
    return cylinderX(PIPE.suction, x - 12, x + 1, { y, z });
  });
  return union(
    ...ways.map(({ through, radius, steps }) => pipe(through, radius + WALL, steps)),
    ...flanges,
    ...folds,
  ).subtract(union(
    ...ways.map(({ through, radius, steps }) => pipe(through, radius, steps)),
    ...ends,
    boxBetween([mouth[0] - 60, mouth[1], mouth[2] - 60], [mouth[0] + 60, mouth[1] + 60, mouth[2] + 60]),
    ...[SUCTION.right, SUCTION.left].map((way) => {
      const [x, , z] = way[way.length - 1] ?? [0, 0, 0];
      return boxBetween([x - GAP, 200, Math.min(0, 3 * z)], [x + 40, 500, Math.max(0, 3 * z)]);
    }),
  ));
}

/** From a compressor to the top of the cooler. Its wide part takes the noise out of the air. */
function chargeAirPipe(bank: Bank): Solid {
  const through = fromMiddle(bank, chargePipe(bank));
  const [start = [0, 0, 0], ...rest] = through;
  const [end = [0, 0, 0]] = rest.toReversed();
  const [front, middle, back] = [DAMPER.from, DAMPER.from + 1, DAMPER.to].map((i) => through[i] ?? start);
  function barrel(radius: number): Solid {
    return union(
      drilled([front ?? start, middle ?? start], radius * 0.62),
      drilled([middle ?? start, back ?? start], radius * 0.62),
    );
  }
  const stub = { x: CONNECTING_PIPE.to[0] - bankMiddle(bank), y: CONNECTING_PIPE.to[1] };
  const whole = pipe(through, PIPE.charge + WALL, 16);
  return onSide(bank, union(
    whole,
    barrel(DAMPER.radius),
    cylinderX(TURBO.outlet.radius + 8, start[0] - 9, start[0] - GAP, { y: start[1], z: start[2] }),
    cylinderZ(CONNECTING_PIPE.radius + WALL, STUB, CONNECTING_PIPE.to[2], stub),
    cylinderZ(PIPE.charge + WALL + 3, end[2] - 12, end[2] - GAP, { x: end[0], y: end[1] }),
  ).subtract(union(
    pipe(through, PIPE.charge, 16),
    cylinderZ(PIPE.charge, end[2] - 12, end[2], { x: end[0], y: end[1] }),
    cylinderZ(CONNECTING_PIPE.radius, STUB - 1, CONNECTING_PIPE.to[2], stub),
    cylinderX(PIPE.charge, start[0] - 12, start[0] + 1, { y: start[1], z: start[2] }),
    boxBetween([start[0] - GAP, 0, 0], [start[0] + 60, 400, 200]),
    boxBetween([-500, 0, end[2] - GAP], [0, 400, 700]),
  )));
}
const STUB = 20;

export function rightChargePipe(): Solid {
  return chargeAirPipe('right');
}

export function leftChargePipe(): Solid {
  return chargeAirPipe('left');
}

/** It goes over both stubs, held by two clamps. */
export function connectingPipe(): Solid {
  const { from: [x, y], radius } = CONNECTING_PIPE;
  const inner = radius + WALL + GAP;
  const at = { x, y };
  const clamps = [-29, 29].flatMap((z) => [
    cylinderZ(inner + 4.4, z - 4, z + 4, at),
    boxBetween([x - 5, y + inner + 2, z - 5], [x + 5, y + inner + 11, z + 5]),
  ]);
  return cylinderZ(inner + 3, -36, 36, at)
    .add(finish('steel', union(...clamps)))
    .subtract(cylinderZ(inner, -70, 70, at));
}

/** Drawn around its middle. The air goes down in flat pipes. */
export function chargeAirCooler(): Solid {
  const { half: { x, y, z }, tank, mouth: face } = COOLER;
  const [count, thickness] = [16, 5];
  const pitch = (2 * z) / count;
  const middles = Array.from({ length: count }, (_, i) => -z + (i + 0.5) * pitch);
  const pipes = middles.map((middle) => (
    boxBetween([-x + 3, -y - 1, middle - thickness / 2], [x - 3, y + 1, middle + thickness / 2])));
  const ways = middles.map((middle) => (
    boxBetween([-x + 4.2, -y - 6, middle - thickness / 2 + 0.9], [x - 4.2, y + 6, middle + thickness / 2 - 0.9])));
  const fins = middles.slice(1).map((middle) => (
    boxBetween([-x + 7, -y, middle - pitch + thickness / 2 - 0.1], [x - 7, y, middle - thickness / 2 + 0.1])));
  const cheeks = [-1, 1].map((side) => {
    const [a, b] = [side * (z - 5), side * (z + 3)];
    return boxBetween([-x + 2, -y, Math.min(a, b)], [x - 2, y, Math.max(a, b)]);
  });
  const tanks = [-1, 1].map((side) => {
    const [low, high] = side > 0 ? [y, y + tank] : [-y - tank, -y];
    const middle = side * (y + tank / 2);
    const neck = side > 0 ? PIPE.charge : PIPE.cold;
    const mouth = side > 0 ? 0 : -side;
    return union(
      roundedBox([-x, low - (side > 0 ? 0 : 6), -face], [x, high + (side > 0 ? 6 : 0), face], 5),
      hull(
        cylinderZ(neck + WALL, -face + GAP, -z + 24, { y: middle }),
        boxBetween([-x, low, -z + 30], [x, high, -z + 31]),
      ),
    )
      .subtract(union(
        roundedBox(
          [-x + WALL, low - (side > 0 ? -1.5 : 6 - WALL), -z - 6 + WALL],
          [x - WALL, high - (side > 0 ? WALL - 6 : 1.5), z + 6 - WALL],
          3,
        ),
        cylinderZ(neck, -z - 20, -z + 26 + mouth, { y: middle }),
      ));
  });
  return union(...pipes, ...fins, ...cheeks)
    .add(finish('black-plastic', union(...tanks)))
    .subtract(union(...ways));
}

/** From the foot of the cooler to the throttle. */
function coldAirPipe(bank: Bank): Solid {
  const through = fromMiddle(bank, coldPipe(bank));
  const [start = [0, 0, 0], ...rest] = through;
  const [end = [0, 0, 0]] = rest.toReversed();
  return onSide(bank, union(
    pipe(through, PIPE.cold + WALL, 15),
    coneX([PIPE.cold + WALL, THROTTLE.radius + WALL], end[0] - 26, end[0] - GAP, { y: end[1], z: end[2] }),
    cylinderZ(PIPE.cold + WALL + 3, start[2] - 14, start[2] - GAP, { x: start[0], y: start[1] }),
  ).subtract(union(
    pipe(through, PIPE.cold, 15),
    coneX([PIPE.cold, THROTTLE.radius], end[0] - 26, end[0] + 0.5, { y: end[1], z: end[2] }),
    cylinderZ(PIPE.cold, start[2] - 14, start[2] + 1, { x: start[0], y: start[1] }),
    boxBetween([-600, -300, start[2] - GAP], [0, start[1] + PIPE.cold + 10, 900]),
    boxBetween([end[0] - GAP, end[1] - 80, end[2] - 80], [end[0] + 80, end[1] + 80, end[2] + 80]),
  )));
}

export function rightColdPipe(): Solid {
  return coldAirPipe('right');
}

export function leftColdPipe(): Solid {
  return coldAirPipe('left');
}

/** Drawn around the middle of its plate. The motor that turns this plate stands beside it. */
export function throttle(): Solid {
  const half = (THROTTLE.to - THROTTLE.from) / 2 - GAP;
  const { radius } = THROTTLE;
  const body = union(
    cylinderX(radius + 5, -half, half),
    ...[45, 135, 225, 315].map((degrees) => cylinderX(7, -half, half, { y: radius + 9 }).rotate([degrees, 0, 0])),
    roundedBox([-half + 3, radius - 4, -26], [half - 3, radius + 34, 30], 8),
  );
  const plate = cylinderX(radius - 0.6, -1.2, 1.2).rotate([0, 0, OPENED]);
  return body
    .add(finish('black-plastic', roundedBox([-half + 5, radius + 30, -22], [half - 5, radius + 40, 26], 4)))
    .subtract(cylinderX(radius, -half - 1, half + 1))
    .add(finish('brass', plate))
    .add(finish('steel', cylinderZ(4, -radius - 3, radius + 3)));
}
/** How far its plate is turned from shut, in degrees. */
const OPENED = 62;

/** A chamber below the bank, with a bent pipe up to each cylinder. */
function intakeManifold(bank: Bank): Solid {
  const ways = ROWS.left.map((cylinder) => {
    // Upright again: these points lean with their bank
    const [cosine, sine] = [Math.cos(bankLean('left')), Math.sin(bankLean('left'))];
    return inletRunner(cylinder).map(([x, y, z]): Point => (
      [x - bankMiddle('left'), y * cosine + z * sine, z * cosine - y * sine]));
  });
  const { up, out, radius, from, to } = PLENUM;
  const at = { y: up, z: out };
  const face = INLET_PORT.out + GAP;
  const plates = ways.map(([[x] = [0]]) => hull(
    ...[-1, 1].map(
      (side) => cylinderZ(INLET_PORT.radius + 6, face, face + 9, { x: x + side * INLET_PORT.along, y: INLET_PORT.up }),
    ),
    ...[-1, 1].map((side) => cylinderZ(6, face, face + 9, { x: x + side * 32, y: INLET_PORT.up + 14, sides: 10 })),
  ));
  const mouths = ways.map(([[x] = [0]]) => hull(
    ...[-1, 1].map((side) => (
      cylinderZ(INLET_PORT.radius, face - 1, face + 1, { x: x + side * INLET_PORT.along, y: INLET_PORT.up }))),
    cylinderZ(PIPE.runner, face + 17, face + 18, { x, y: INLET_PORT.up + 3 }),
  ));
  const necks = ways.map(([[x] = [0]]) => hull(
    ...[-1, 1].map((side) => (
      cylinderZ(INLET_PORT.radius + 4, face, face + 1, { x: x + side * INLET_PORT.along, y: INLET_PORT.up }))),
    cylinderZ(PIPE.runner + WALL, face + 17, face + 18, { x, y: INLET_PORT.up + 3 }),
  ));
  const screws = ways.flatMap(([[x] = [0]]) => [-1, 1].map((side) => (
    socketScrew(5).rotate([90, 0, 0]).translate([x + side * 32, INLET_PORT.up + 14, face + 9]))));
  const chamber = hull(cylinderX(radius + 4, THROTTLE.to + 30, to - 10, at), cylinderX(radius - 4, to, to + 5, at));
  const ribs = [-105, -58, -12, 34, 82, 128].map((x) => cylinderX(radius + 7, x - 1.5, x + 1.5, { ...at, sides: 28 }));
  return onBank(bank, union(
    chamber,
    coneX([THROTTLE.radius + WALL + 1, radius + 4], THROTTLE.to + GAP, from + 18, at),
    ...[45, 135, 225, 315].map((degrees) => (
      cylinderX(8, 0, 9, { y: THROTTLE.radius + 8 }).rotate([degrees, 0, 0])
        .translate([THROTTLE.to + GAP, up, out]))),
    ...ribs,
    ...plates,
    ...necks,
    ...ways.map((way) => tube(way, { radius: PIPE.runner + WALL, steps: 9, sides: 12 })),
  ).subtract(union(
    hull(cylinderX(radius, from + 18, to - 10, at), cylinderX(radius - 8, to, to + 1, at)),
    coneX([THROTTLE.radius, radius], THROTTLE.to - 1, from + 18.1, at),
    ...mouths,
    ...ways.map((way) => tube(way, { radius: PIPE.runner, steps: 9, sides: 12 })),
    boxBetween([-300, INLET_PORT.up - 60, face - 40], [300, INLET_PORT.up + 60, face]),
  )).add(union(...screws)));
}

export function rightIntakeManifold(): Solid {
  return intakeManifold('right');
}

export function leftIntakeManifold(): Solid {
  return intakeManifold('left');
}
