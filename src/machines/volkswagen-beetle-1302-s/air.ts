import type { Flow } from '../../core/story.ts';
import type { Vector } from '../../core/vector.ts';
import { fanAxis } from './fan-drive.ts';
import { bankMiddle, bankOf, BANKS, CYLINDERS, cylinderPosition, sideOf } from './layout.ts';
import type { PartId } from './parts.ts';
import { COOLER, FAN, FINS } from './stations.ts';

/** The air that cools the engine. The belt turns the fan: it blows as long as the engine runs. */
type AirFlow = Flow<PartId>;

function blow(path: readonly Vector[], radius: number): AirFlow {
  return { tone: 'air', path, radius, amountAt: () => 1 };
}

/** How far the drops spread around their stream. */
const WIDE = 8;

/** From the front of the housing into the middle of the fan, which throws it out this way, from the top. */
function throughFan(degrees: number, x: number): Vector[] {
  const angle = (degrees * Math.PI) / 180;
  function around(reach: number): Vector {
    return [x, fanAxis.y + reach * Math.cos(angle), fanAxis.z + reach * Math.sin(angle)];
  }
  return [
    [170, fanAxis.y + 25 * Math.cos(angle), fanAxis.z + 25 * Math.sin(angle)],
    [90, fanAxis.y + 32 * Math.cos(angle), fanAxis.z + 32 * Math.sin(angle)],
    [30, fanAxis.y + 48 * Math.cos(angle), fanAxis.z + 48 * Math.sin(angle)],
    around(70),
    around(FAN.radius + 9),
  ];
}

/** The middle of the space between two fins. */
function between(fin: number): number {
  return FINS.first + fin * FINS.pitch + (FINS.pitch + FINS.thick) / 2;
}

/** Outside the studs, but closer than the next cylinder: from the top of a barrel to its side. */
const HALF_ROUND = [[30, 66], [47, 45], [53, 24], [54, 6]] as const;

/** Around the barrel of a cylinder, from its top to its bottom, on one side of it. */
function aroundCylinder(cylinder: number, along: number, fin: number): Vector[] {
  const x = cylinderPosition(cylinder);
  const z = sideOf(bankOf(cylinder)) * between(fin);
  const bend = HALF_ROUND.map(([out, up]): Vector => [x + along * out, up, z]);
  return [...bend, ...bend.toReversed().map(([out, up]): Vector => [out, -up, z]), [x + along * 20, -120, z]];
}

/** The fan turns towards the right of the car: the air for the left side leaves it from below. */
const LEAVES = { right: [55, 80, 100, 120], left: [262, 250, 240, 228] } as const;
/** Between which fins each stream goes down. */
const CHOSEN = [2, 5, 8, 11] as const;

/** Down one leg of the housing, then between the fins of the cylinders on this side. */
export const overCylinders: readonly AirFlow[] = CYLINDERS.flatMap((cylinder) => {
  const bank = bankOf(cylinder);
  const side = sideOf(bank);
  const ahead = cylinderPosition(cylinder) > 0 ? 1 : -1;
  return [1, -1].map((along) => {
    const index = (ahead > 0 ? 0 : 2) + (along > 0 ? 0 : 1);
    const [fin, degrees] = [CHOSEN[index] ?? 2, LEAVES[bank][index] ?? 0];
    const z = side * between(fin);
    const x = ahead * 22;
    return blow([
      ...throughFan(degrees, x / 2),
      [x / 2, 172, side * 222],
      [x, 128, (z + side * 190) / 2],
      [x, 94, z],
      ...aroundCylinder(cylinder, along, fin),
    ], WIDE);
  });
});

/** Between two fins of each head, past its two ends. */
export const overHeads: readonly AirFlow[] = BANKS.flatMap((bank) => [1, -1].map((end) => {
  const side = sideOf(bank);
  const z = side * 217.1;
  const x = bankMiddle(bank) + end * 121;
  return blow([
    ...throughFan(side > 0 ? 65 : 255, end * 11),
    [end * 14, 172, side * 226],
    [end * 24, 128, side * 222],
    [end * 30, 104, z],
    [bankMiddle(bank) + end * 74, 82, z],
    [bankMiddle(bank) + end * 110, 66, z],
    [x, 40, z],
    [x, 0, z],
    [x, -80, z],
  ], WIDE);
}));

/** Two streams leave by the front of the housing, between the tubes of the oil cooler. */
export const overOil: readonly AirFlow[] = [
  [1, -82, 262],
  [3, -70, 285],
  [-2, -106, 255],
  [5, -118, 290],
].map(([plate = 0, z = 0, degrees = 0]) => {
  const y = COOLER.foot + 26 + 11.5 * (plate + 5) + 6.2;
  return blow([
    ...throughFan(degrees, 0),
    [14, y, z],
    [COOLER.from - 6, y, z],
    [COOLER.to + 4, y, z],
    [170, y, z],
  ], WIDE);
});
