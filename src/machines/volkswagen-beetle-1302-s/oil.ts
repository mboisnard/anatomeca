import type { Flow } from '../../core/story.ts';
import type { Vector } from '../../core/vector.ts';
import {
  bankOf,
  CYLINDERS,
  inPlane,
  linkageOf,
  pushrodPosition,
  sideOf,
  VALVE_KINDS,
  type ValveKind,
} from './layout.ts';
import {
  COOLING_LOOP,
  DRILLING,
  FROM_THE_COOLER,
  GALLERY,
  RETURN,
  SUCTION,
  TO_THE_BEARINGS,
  TO_THE_CAMSHAFT,
  TO_THE_COOLER,
} from './oil-ways.ts';
import type { PartId } from './parts.ts';
import { CAMSHAFT_Y, PUMP, ROCKER_BOX, ROD } from './stations.ts';

type OilFlow = Flow<PartId>;

/** The camshaft turns the pump: the oil never stops while the engine runs. */
function oilThrough(path: readonly Vector[], radius: number): OilFlow {
  return { tone: 'oil', path, radius, amountAt: () => 1 };
}

/** Between the teeth and the wall: over the upper gear, and under the lower one. */
const AROUND_THE_GEARS = [1, -1].map((up) => oilThrough([0, 45, 90, 135, 180].map((degrees): Vector => {
  const angle = (degrees * Math.PI) / 180;
  const reach = PUMP.gearRadius + 1;
  const middle = PUMP.y + up * PUMP.gearRadius;
  return [-178, middle + up * reach * Math.sin(angle), reach * Math.cos(angle)];
}), 3));

/** Up from the lowest point of the crankcase, through the two gears. */
export const throughPump: readonly OilFlow[] = [oilThrough(SUCTION, 6), ...AROUND_THE_GEARS];

export const throughCooler: readonly OilFlow[] = [
  oilThrough(TO_THE_COOLER, DRILLING),
  oilThrough(COOLING_LOOP, 2.2),
];

export const toBearings: readonly OilFlow[] = [
  oilThrough(FROM_THE_COOLER, DRILLING),
  oilThrough(GALLERY, DRILLING),
  ...[...TO_THE_BEARINGS, ...TO_THE_CAMSHAFT].map((way) => oilThrough(way, DRILLING)),
];

const RODS = VALVE_KINDS.flatMap((kind) => CYLINDERS.map((cylinder) => ({ kind, cylinder })));

/** Inside each pushrod, from its tappet to its rocker. */
export const upTheRods = RODS.map(({ kind, cylinder }): OilFlow => {
  const { foot, head } = linkageOf(kind);
  const bank = bankOf(cylinder);
  const x = pushrodPosition(kind, cylinder);
  return oilThrough([inPlane(bank, x, foot), inPlane(bank, x, head)], ROD.bore);
});

/** How far under its rod the oil comes back, in the same tube. */
const UNDER = 7;

function backPath(kind: ValveKind, cylinder: number): Vector[] {
  const { foot: [near, low], head: [far, high] } = linkageOf(kind);
  const x = pushrodPosition(kind, cylinder);
  const side = sideOf(bankOf(cylinder));
  function under(outwards: number): Vector {
    return [x, low + ((outwards - near) / (far - near)) * (high - low) - UNDER, side * outwards];
  }
  const { z: sump } = RETURN;
  return [
    ...[ROCKER_BOX.bottom + 6, 240, 200, 160, 125, 100, sump + 5].map(under),
    [x, CAMSHAFT_Y - 14, side * sump],
    [x, -145, side * sump],
  ];
}

/** Around the rods, inside their tubes, then down to the sump. */
export const backToTheSump = RODS.map(({ kind, cylinder }) => oilThrough(backPath(kind, cylinder), RETURN.radius - 1));

export const wholeLoop: readonly OilFlow[] = [
  ...throughPump,
  ...throughCooler,
  ...toBearings,
  ...upTheRods,
  ...backToTheSump,
];
