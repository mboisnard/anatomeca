import { flowOf } from '../../core/liquids.ts';
import type { Vector } from '../../core/vector.ts';
import {
  backRisers,
  blockInlet,
  frontRisers,
  HEAD_CHANNEL,
  headOutlet,
  HOSE,
  inJacket,
  onPump,
  OUTLET,
  PUMP_PIPES,
  pumpOutlet,
  SLOTS,
} from './coolant-ways.ts';
import { cylinderPosition, CYLINDERS, deckHeight, headFace } from './layout.ts';

/** The way of the coolant, stage by stage. */
const coolantThrough = flowOf('coolant');

/** In front of the wheel of the pump, where the two ways back meet. */
const EYE = onPump([87, 0, 0]);

/** Between the blades, which throw it outwards: drawn in the pump, so that it turns with them. */
const thrown = [0, 2, 4, 6].map((blade) => {
  const angle = ((blade + 0.5) * 2 * Math.PI) / 7;
  const path = [[82, 13], [73, 18], [71, 36]].map(([x = 0, r = 0]): Vector => (
    [x, r * Math.cos(angle), r * Math.sin(angle)]));
  return { ...coolantThrough(path, 3), carrier: 'coolant-pump-impeller' as const };
});

export const throughPump = [
  ...thrown,
  coolantThrough([...pumpOutlet.through.slice(0, -1).map(onPump), ...blockInlet.through.slice(1)], blockInlet.radius),
];

const [FIRST = 1] = CYLINDERS;
const HALF_WAVE = [-60, -45, -30, -15, 0, 15, 30, 45, 60];
/** From the inlet, along the front of the cylinders. */
const alongFront = CYLINDERS.flatMap((cylinder) => HALF_WAVE
  .filter((degrees) => cylinder !== FIRST || degrees >= 0)
  .map((degrees) => inJacket(cylinder, degrees, 172)));
/** From the inlet, around the first cylinder, then along the back. */
const alongBack = [
  inJacket(FIRST, -20, 160),
  ...[-35, -50, -70, -90, -110, -130, -145, -160].map((degrees) => inJacket(FIRST, degrees, 150)),
  ...CYLINDERS.flatMap((cylinder) => HALF_WAVE
    .filter((degrees) => cylinder !== FIRST || degrees > 0)
    .map((degrees) => inJacket(cylinder, 180 - degrees, 140))),
];
/** From the jacket to the head. */
const upSlots = SLOTS.map(({ cylinder, side, depth }) => {
  const x = cylinderPosition(cylinder) + side * 21;
  return coolantThrough([[x, deckHeight - 38, depth * 45.2], [x, headFace + 8, depth * 45.2]], 2.6);
});

export const aroundCylinders = [
  coolantThrough(alongFront, 3.4),
  coolantThrough(alongBack, 2),
  ...upSlots,
];

export const throughHead = [
  ...[...frontRisers, ...backRisers].map(({ through, radius }) => coolantThrough(through, radius)),
  ...[-HEAD_CHANNEL.end, HEAD_CHANNEL.end].map((end) => coolantThrough([
    [end, HEAD_CHANNEL.y, HEAD_CHANNEL.z],
    [OUTLET.x, HEAD_CHANNEL.y, HEAD_CHANNEL.z],
  ], 7)),
  coolantThrough([...headOutlet.through, [OUTLET.x, OUTLET.y, OUTLET.middle]], headOutlet.radius),
];

const { bypass, radiator } = PUMP_PIPES;
/** Cold: straight back to the pump. */
export const throughHose = [
  coolantThrough([
    [OUTLET.x, OUTLET.y, OUTLET.middle],
    ...HOSE,
    onPump([112, bypass.y, bypass.z]),
    onPump([106, 14, 2]),
    EYE,
  ], 7),
];
/** Warm: out to the radiator and back. It is not drawn: the drops leave the view, and come back into it. */
export const throughRadiator = [
  coolantThrough([
    [OUTLET.x, OUTLET.y, OUTLET.middle],
    [OUTLET.x, OUTLET.y, OUTLET.end + 20],
    [OUTLET.x, OUTLET.y - 6, 260],
  ], 9),
  coolantThrough([
    onPump([260, radiator.y - 18, 115]),
    onPump([215, radiator.y - 6, 35]),
    onPump([radiator.end + 10, radiator.y, radiator.z]),
    onPump([118, radiator.y, radiator.z]),
    onPump([106, -14, 2]),
    EYE,
  ], 8),
];

const insideEngine = [...throughPump, ...aroundCylinders, ...throughHead];
export const smallCircuit = [...insideEngine, ...throughHose];
export const largeCircuit = [...insideEngine, ...throughRadiator];
