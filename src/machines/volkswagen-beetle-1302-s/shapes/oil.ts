import { hexNut } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import { gear } from '../../../modelling/gear.ts';
import { boxBetween, coneX, cylinderX, cylinderY, cylinderZ, hull, union, type Solid } from '../../../modelling/solid.ts';
import { tube } from '../../../modelling/tube.ts';
import { COOLER, COOLER_OIL, PUMP, STRAINER, SUMP } from '../stations.ts';
import { SUCTION } from './oil-ways.ts';

/** The two gears of the pump, along the engine. */
const GEARS = { from: PUMP.from + 2.2, to: PUMP.from + 28 };
/** Counted on the photo of an engine of 1945, cut open. */
const TEETH = 9;

/** In line with the camshaft. Its body slides in the crankcase, its lid closes it from outside. */
export function oilPump(): Solid {
  const { from, to, bodyRadius, gearRadius, y } = PUMP;
  const axes = [y + gearRadius, y - gearRadius];
  const rooms = axes.map((at) => cylinderX(gearRadius + 3.3, from - 1, GEARS.to + 0.2, { y: at }));
  // On both sides of the point where the teeth meet: the oil comes in on the right, and goes out on the left
  const ways = [-1, 1].map((side) => hull(...[8, 36].map((z) => cylinderX(5, -175, -165, { y, z: side * z }))));
  const body = cylinderX(bodyRadius - 0.1, from, to, { y })
    .subtract(union(
      ...rooms,
      ...ways,
      cylinderX(6.1, from, to + 1, { y: y + gearRadius }),
      cylinderX(6.1, from, to - 4, { y: y - gearRadius }),
    ));
  const corners = [[-31, -27], [-31, 27], [31, -27], [31, 27]] as const;
  const lid = hull(...corners.map(([up, z]) => cylinderX(9, from - 6, from - 0.1, { y: y + up, z })));
  const nuts = corners.map(([up, z]) => hexNut(5).rotate([0, 0, 90]).translate([from - 6, y + up, z]));
  return union(body, finish('steel', lid), ...nuts);
}

/** Drawn on the main axis. The first one goes with the camshaft, by the end of its shaft. */
export function pumpGear(): Solid {
  const wheel = gear({ teeth: TEETH, radius: PUMP.gearRadius }, GEARS.from, GEARS.to);
  return union(wheel, cylinderX(6, GEARS.from, PUMP.to - 5));
}

export function pumpDrive(): Solid {
  return cylinderX(6, PUMP.to - 5.1, -140);
}

/** A cone of wire mesh in the lowest oil, with the pipe that leads to the pump. */
export function oilStrainer(): Solid {
  const { x, radius } = STRAINER;
  const plate = cylinderY(radius, SUMP.bottom - 3, SUMP.bottom - 0.1, { x });
  const nut = hexNut(6).rotate([180, 0, 0]).translate([radius - 7, SUMP.bottom - 3, 0]);
  const nuts = Array.from({ length: 6 }, (_, i) => nut.rotate([0, i * 60, 0]).translate([x, 0, 0]));
  const mesh = finish('steel', hoop([34, 16], SUMP.bottom - 1, -160).translate([x, 0, 0]));
  const pipe = tube(SUCTION.slice(0, 5), { radius: 8, steps: 30, sides: 14 })
    .subtract(tube(SUCTION.slice(0, 5), { radius: 6.6, steps: 30, sides: 14 }))
    .intersect(boxBetween([-147, -200, -200], [100, 0, 200]));
  return union(plate, ...nuts, mesh, finish('steel', pipe));
}

/** A thin wall around the vertical axis, wide at the bottom. */
function hoop([low, high]: readonly [number, number], from: number, to: number): Solid {
  const wall = coneX([low, high], from, to).subtract(coneX([low - 1.4, high - 1.4], from - 0.01, to + 0.01));
  return wall.rotate([0, 0, 90]);
}

/** Flat tubes that stand in the wind of the fan. The oil goes up on one side, and comes down on the other. */
export function oilCooler(): Solid {
  const { from, to, outer, inner, foot, top } = COOLER;
  const socket = boxBetween([from + 0.5, foot + 0.1, -98], [to - 0.5, foot + 10, -50]);
  const low = boxBetween([from + 2, foot + 6, outer], [to - 2, foot + 16, inner]);
  const high = boxBetween([from + 2, top - 11, outer], [to - 2, top, inner]);
  const tubes = Array.from({ length: 8 }, (_, i) => {
    const z = COOLER_OIL.z + (i - 5) * 12;
    return boxBetween([from + 3, foot + 10, z - 3], [to - 3, top - 5, z + 3]);
  });
  const plates = Array.from({ length: 11 }, (_, i) => {
    const y = foot + 26 + i * 11.5;
    return boxBetween([from + 5, y, outer + 2], [to - 5, y + 0.9, inner - 2]);
  });
  const way = COOLING_LOOP.slice(1).map((to_, i) => hull(...[COOLING_LOOP[i] ?? to_, to_].map(([x, y]) => (
    cylinderZ(2.3, COOLER_OIL.z - 2.3, COOLER_OIL.z + 2.3, { x, y })))));
  return union(socket, low, high, ...tubes, ...plates).subtract(union(...way));
}

/** Seen from the side of the engine. */
export const COOLING_LOOP = [
  [COOLER_OIL.in, COOLER.foot - 1],
  [COOLER_OIL.in, COOLER.top - 6],
  [COOLER_OIL.out, COOLER.top - 6],
  [COOLER_OIL.out, COOLER.foot - 1],
] as const;
