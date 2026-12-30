import { camLobe } from '../../../modelling/cam-lobe.ts';
import { hexagonX } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import { cylinderX, turnedX, union, type Solid } from '../../../modelling/solid.ts';
import { toothedWheel } from '../../../modelling/toothed-wheel.ts';
import { facts } from '../facts.ts';
import { CYLINDERS, bankOf, cylinderPosition, lobePosition, VALVE_KINDS } from '../layout.ts';
import { lobeAngle, LOBES } from '../motion.ts';
import { CAMSHAFT_JOURNAL_RADIUS, MAINS, PUMP, TIMING_GEARS } from '../stations.ts';

/** Drawn on the main axis. The width of a lobe is read on the photo of the parts catalogue. */
const HALF_LOBE = 7;

/** Four lobes for eight valves: each one pushes a valve on both sides of the engine. */
export function camshaft(): Solid {
  const lobes = CYLINDERS.filter((cylinder) => bankOf(cylinder) === 'right').flatMap((cylinder) => (
    VALVE_KINDS.map((kind) => {
      const x = lobePosition(kind, cylinderPosition(cylinder) > 0 ? 'front' : 'rear');
      const { lift } = LOBES[kind];
      const baseRadius = facts.camBaseRadius.value;
      return camLobe({ lift, baseRadius, angle: lobeAngle(kind, cylinder) }, x - HALF_LOBE, x + HALF_LOBE);
    })));
  const journals = Object.values(MAINS).map(([from, to]) => (
    cylinderX(CAMSHAFT_JOURNAL_RADIUS, from + 0.5, Math.min(to, 111))));
  return union(
    cylinderX(10, MAINS.rear[0], 111),
    ...journals,
    ...lobes,
    // Through its gear, to the shaft of the oil pump
    cylinderX(5.9, PUMP.to - 4.9, MAINS.rear[0]),
    cylinderX(24, TIMING_GEARS[1] + 0.1, MAINS.rear[0] - 1.2),
  );
}

/** Of light alloy, riveted to the end of the camshaft. It turns half as fast as the crankshaft. */
export function camshaftGear(): Solid {
  const [from, to] = TIMING_GEARS;
  const { value: teeth } = facts.camshaftGearTeeth;
  const radius = (facts.camshaftDrop.value * teeth) / (teeth + facts.crankshaftGearTeeth.value);
  const hollow = turnedX([[27, to + 1], [54, to + 1], [51, to - 6], [30, to - 6]]);
  const wheel = toothedWheel({ teeth, radius, helix: -0.42, toothAt: 0 }, TIMING_GEARS)
    .subtract(union(hollow, hollow.mirror([1, 0, 0]).translate([from + to, 0, 0]), cylinderX(7, from - 1, to + 1)));
  const rivets = [0, 1, 2, 3].map((i) => (
    finish('steel', hexagonX(9, from - 3, from + 1).translate([0, 17, 0]).rotate([45 + i * 90, 0, 0]))));
  return union(wheel, ...rivets);
}
