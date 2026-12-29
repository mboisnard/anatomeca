import { finish } from '../../../modelling/finish.ts';
import { around, ring } from '../../../modelling/round.ts';
import { cylinderX, plateX, turnedX, union, type SidePoint, type Solid } from '../../../modelling/solid.ts';
import { splines, toothedWheel } from '../../../modelling/toothed-wheel.ts';
import { facts } from '../facts.ts';
import { wheels } from '../layout.ts';
import { along, middleOf } from '../section.ts';
import { SPLINES } from './rotor.ts';

/** Each wheel stands around its own shaft, as if that were the main axis. */
const SEAT = facts.gearBearingBore.value / 2;
const THIN_SEAT = facts.shaftBearingBore.value / 2;
const PARKING_SEAT = 21;
const WHEEL_SEAT = 22;
const [FAR_START, FAR_END] = along.farBearing;

/** One piece with its shaft, hollow where the shaft of the motor comes in. */
export function motorPinion(): Solid {
  const [start] = along.pinionBearing;
  const [from, to] = along.firstPair;
  const shaft = turnedX([
    [0, start - 5],
    [SEAT - 0.6, start - 5],
    [SEAT, start - 4],
    [SEAT, along.pinionBearing[1]],
    [PARKING_SEAT, along.pinionBearing[1]],
    [PARKING_SEAT, along.parkingWheel[1]],
    [24, along.parkingWheel[1]],
    [24, FAR_START - 4],
    [21, FAR_START],
    [SEAT, FAR_START],
    [SEAT, FAR_END - 1],
    [SEAT - 1, FAR_END],
    [0, FAR_END],
  ]);
  const room = 0.15;
  const [entry, end] = [start - 6, along.motorShaft[1] + 3];
  const socket = union(
    cylinderX(SPLINES.foot + room, entry, end),
    splines({ ...SPLINES, top: SPLINES.top + room, width: SPLINES.width + 2 * room }, entry, end),
  );
  return union(shaft, toothedWheel(wheels.motorPinion, [from, to])).subtract(socket);
}

/** Pressed on the shaft of the motor pinion: a pawl that falls between two of its teeth holds the car. */
export function parkingWheel(): Solid {
  const count = facts.parkingTeeth.value;
  const [root, tip] = [30.5, 39.5];
  const outline = Array.from({ length: count }, (_, i): SidePoint[] => {
    const middle = (i / count) * 2 * Math.PI;
    return ([[root, -0.23], [tip, -0.15], [tip, 0], [tip, 0.15], [root, 0.23], [root, 0.35]] as const)
      .map(([radius, beside]) => [radius * Math.sin(middle + beside), radius * Math.cos(middle + beside)]);
  }).flat();
  return plateX(outline, ...along.parkingWheel).subtract(cylinderX(PARKING_SEAT + 0.05, 170, 190));
}

export function intermediateWheel(): Solid {
  const [from, to] = along.firstPair;
  const dished = union(ring(44, 29, from - 1, from + 4), ring(44, 29, to - 4, to + 1));
  return union(toothedWheel(wheels.intermediateWheel, [from, to]), cylinderX(29, from - 2, to + 3))
    .subtract(union(dished, cylinderX(WHEEL_SEAT, from - 5, to + 5)));
}

/** One piece with the pinion that drives the axle. A brush rubs on its far end. */
export function intermediateShaft(): Solid {
  const [from, to] = along.secondPair;
  const [near, nearEnd] = along.intermediateBearing;
  const shaft = turnedX([
    [8, near],
    [THIN_SEAT - 1, near],
    [THIN_SEAT, near + 1],
    [THIN_SEAT, nearEnd],
    [19.4, nearEnd],
    [19.4, to],
    [WHEEL_SEAT - 0.05, to + 1],
    [WHEEL_SEAT - 0.05, along.firstPair[1] + 3],
    [THIN_SEAT + 4, along.firstPair[1] + 3],
    [THIN_SEAT + 4, FAR_START],
    [THIN_SEAT, FAR_START],
    [THIN_SEAT, FAR_END],
    [THIN_SEAT - 1, FAR_END + 1],
    [0, FAR_END + 1],
    [0, near + 30],
    [8, near + 26],
  ]);
  return union(shaft, toothedWheel(wheels.outputPinion, [from, to]));
}

/** Of the ring gear: what holds it to the case of the differential. */
export const RING = { bore: 50, rim: 88, web: [184, 196], bolts: { count: 8, away: 75, radius: 5 } } as const;

export function ringGear(): Solid {
  const [from, to] = along.secondPair;
  const { bore, rim, web, bolts } = RING;
  return toothedWheel(wheels.ringGear, [from, to], { plane: middleOf(along.secondPair) }).subtract(union(
    cylinderX(bore, from - 1, to + 1),
    cylinderX(rim, from - 1, web[0]),
    cylinderX(rim, web[1], to + 1),
    around(bolts.count, cylinderX(bolts.radius, from, to, { y: bolts.away }), 11),
  ));
}

/** Eight flanged screws, their heads towards the motor. */
export function ringBolts(): Solid {
  const { web, bolts } = RING;
  const head = union(
    cylinderX(10, web[0] - 2, web[0]),
    around(6, cylinderX(3, web[0] - 8, web[0] - 1, { y: 4.4 })),
    cylinderX(5.5, web[0] - 7, web[0] - 1),
    cylinderX(bolts.radius - 0.05, web[0] - 1, along.secondPair[1] - 0.5),
  );
  return finish('steel', around(bolts.count, head.translate([0, bolts.away, 0]), 11));
}
