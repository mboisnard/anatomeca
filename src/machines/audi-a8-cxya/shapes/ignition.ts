import { toRadians } from '../../../core/angle.ts';
import { hexagonX } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import {
  boxBetween,
  cylinderX,
  cylinderY,
  cylinderZ,
  hull,
  turnedY,
  union,
  type Solid,
} from '../../../modelling/solid.ts';
import { smoothLine, tube } from '../../../modelling/tube.ts';
import { facts } from '../facts.ts';
import { PUMP_CAM, PUMP_ROLLER } from '../fuel.ts';
import { camshaftAxis, camshaftHeight, type Bank } from '../layout.ts';
import { INJECTOR, PLUG, PUMP_SEAT, RAIL, railAxis } from '../wells.ts';
import { COVER_TOP } from './covers.ts';
import { onBank } from './on-bank.ts';

/**
 * What goes down the wells in the middle of each cylinder, after p. 80 and 81 of the course. All of it is drawn upright
 * from its tip.
 */
function alongY(solid: Solid): Solid {
  return solid.rotate([0, 0, 90]);
}

export function sparkPlug(): Solid {
  const thread = cylinderY(6.9, 2, 21, { sides: 16 });
  const shell = union(
    cylinderY(8.6, 20.5, 26, { sides: 16 }),
    alongY(hexagonX(16, 26, 36)),
    cylinderY(8, 36, 40, { sides: 16 }),
  );
  const nose = turnedY([[0, -2.5], [1.1, -2.5], [1.1, 0], [3, 3], [3, 4], [0, 4]], 12);
  const earth = union(
    boxBetween([-1.3, -4.6, -5.5], [1.3, -3.4, 1.4]),
    boxBetween([-1.3, -4.6, -6.4], [1.3, 3, -5]),
  );
  return union(thread, shell, earth)
    .add(finish('ceramic', turnedY([[0, 38], [5, 38], [4.7, 62], [3.6, 63], [0, 63]], 12)))
    .add(finish('ceramic', nose))
    .add(finish('steel', cylinderY(2.6, 62, 68, { sides: 10 })));
}

/** From the plug up to the cover, that its head rests on. */
const COIL = { foot: 44, head: (COVER_TOP - PLUG.up) / Math.cos((PLUG.lean * Math.PI) / 180) + 4 };
export function ignitionCoil(): Solid {
  const { foot, head } = COIL;
  const boot = turnedY([[0, foot], [8.6, foot], [9.4, foot + 8], [9.4, head], [0, head]], 20)
    .subtract(cylinderY(5.6, foot - 1, foot + 25));
  const top = hull(boxBetween([-15, head, -13], [15, head + 16, 13]), boxBetween([-30, head, -9], [0, head + 10, 9]));
  const plug = boxBetween([-42, head + 2, -7], [-28, head + 11, 7]);
  return union(boot, top, plug);
}

/** Its tip has seven holes, that are too small to be seen: 0.19 mm. */
export function injector(): Solid {
  const tip = turnedY([[0, 0], [1.6, 0.3], [2.6, 1.5], [3.4, 3], [3.4, 37], [0, 37]], 12);
  const { distance, radius } = RAIL;
  const body = turnedY(
    [[0, 36], [7, 36], [9.6, 40], [9.6, 62], [7.6, 66], [7.6, 104], [9.4, 108], [9.4, 126], [0, 126]],
    14,
  );
  const head = turnedY([
    [0, 126],
    [9.4, 126],
    [5.5, 131],
    [5.5, distance - radius - 1],
    [0, distance - radius - 1],
  ], 14);
  const ring = turnedY(
    [
      [7.5, distance - radius - 11],
      [9, distance - radius - 11],
      [9, distance - radius - 7],
      [5, distance - radius - 7],
      [5, distance - radius - 11],
    ],
    12,
  );
  return union(
    finish('polished-steel', tip),
    finish('black-plastic', body),
    head,
    finish('rubber', ring),
    finish('black-plastic', boxBetween([-23, 151, -5], [-4, 159, 5])),
  );
}

/** Drawn along the engine, around its axis. Each injector is plugged into one of its cups. */
export function fuelRail(): Solid {
  const spacing = facts.cylinderSpacing.value;
  const middles = [-1.5, -0.5, 0.5, 1.5].map((step) => step * spacing);
  const half = 1.5 * spacing + 22;
  const cups = middles.map((x) => cylinderY(12, -24, 0, { x }));
  const holes = middles.map((x) => union(cylinderY(9.1, -25, -11.5, { x }), cylinderY(2, -12, 0, { x })));
  const inlet = cylinderY(8, 0, RAIL_INLET.up, { x: RAIL_INLET.x });
  return union(cylinderX(RAIL.radius, -half, half), ...cups, inlet, hexagon(half), hexagon(-half - 8))
    .subtract(union(cylinderX(6.5, -half + 4, half - 4), ...holes));
}

function hexagon(from: number): Solid {
  return hexagonX(19, from, from + 8);
}

/** Drawn upright from the seat of the pump, on the cover. */
export function fuelPump(): Solid {
  const flange = hull(cylinderY(24, 0.05, 6), ...[-34, 34].map((z) => cylinderY(8, 0.05, 6, { z })));
  const body = union(
    turnedY([[0, 5], [23, 5], [23, 30], [25, 32], [25, 46], [22, 49], [0, 49]], 32),
    cylinderY(3.4, PLUNGER.from, 1),
  );
  const connection = finish('brass', union(
    cylinderZ(6.5, 30, 39, { y: 20 }),
    cylinderZ(8, 20, 30, { y: 20 }),
  ));
  const valve = finish('black-plastic', union(
    cylinderZ(9, -42, -20, { y: 34 }),
    boxBetween([-6, 38, -43], [6, 54, -32]),
  ));
  const screws = finish('steel', union(...[-34, 34].map((z) => alongY(hexagonX(9, 6, 11)).translate([0, 0, z]))));
  return union(flange, body, connection, valve, screws);
}
/** The plunger of the pump comes down to its tappet, that pushes it. */
const PLUNGER = { from: camshaftHeight + PUMP_CAM.radius + PUMP_CAM.rise + 2 * PUMP_ROLLER + 14 - PUMP_SEAT };

/** Drawn from the axis of its roller. */
export function pumpTappet(): Solid {
  const half = 5;
  const cup = cylinderY(13, -1.5, 15)
    .subtract(union(boxBetween([-half - 0.6, -5, -8], [half + 0.6, 8, 8]), cylinderY(9, 11, 20)));
  return union(
    cup,
    finish('polished-steel', union(cylinderX(PUMP_ROLLER, -half, half), cylinderX(2.4, -11, 11))),
  );
}

/** Where the line from the pump is screwed on the rail, from its axis. */
const RAIL_INLET = { x: 150, up: 14 };

/** From each pump to the rail of its bank. */
function fuelLine(bank: Bank): Solid {
  const [, pumpOut] = camshaftAxis('exhaust');
  const [railUp, railOut] = railAxis;
  const { x, up } = RAIL_INLET;
  function overRail(distance: number): readonly [number, number] {
    const angle = toRadians(INJECTOR.lean);
    return [railUp + distance * Math.cos(angle), railOut + distance * Math.sin(angle)];
  }
  const through = smoothLine([
    [PUMP_CAM.x, PUMP_SEAT + 20, pumpOut + 39.1],
    [PUMP_CAM.x, PUMP_SEAT + 21, pumpOut + 50],
    [PUMP_CAM.x - 6, PUMP_SEAT + 25, pumpOut + 70],
    [x + 6, PUMP_SEAT + 25, railOut],
    [x, ...overRail(up + 18)],
    [x, ...overRail(up + 0.05)],
  ], 18);
  const nut = alongY(hexagonX(15, up + 0.05, up + 9)).translate([x, 0, 0]).rotate([INJECTOR.lean, 0, 0])
    .translate([0, railUp, railOut]);
  return onBank(bank, union(tube(through, { radius: 4, steps: 18, sides: 10 }), nut));
}

export function rightFuelLine(): Solid {
  return fuelLine('right');
}

export function leftFuelLine(): Solid {
  return fuelLine('left');
}
