import { toDegrees, toRadians } from '../../core/angle.ts';
import type { Placement } from '../../core/machine.ts';
import { evenLift } from '../../core/mechanisms/cam.ts';
import { followerLift, peakAngles, startAngles, type Lobe } from '../../core/mechanisms/four-stroke.ts';
import { rodPlacement, sliderHeight } from '../../core/mechanisms/slider-crank.ts';
import { facts, firing } from './facts.ts';

type ValveKind = 'inlet' | 'exhaust';

const CRANK = { crankRadius: facts.stroke.value / 2, rodLength: facts.rodLength.value };
const CYLINDERS_PER_BANK = firing.points.length / 2;
const firingAngle = startAngles(firing.points);

/** How far a cylinder is in its own cycle: 0 when it fires. Cylinder 1 fires when the drive angle is 0. */
export function cylinderAngle(cylinder: number, driveAngle: number): number {
  return driveAngle - firingAngle(cylinder);
}

/** How far a bank leans from the top, in radians. The crankshaft turns from cylinders 1 to 4 towards 5 to 8. */
export function bankLean(cylinder: number): number {
  const half = toRadians(facts.bankAngle.value) / 2;
  return cylinder <= CYLINDERS_PER_BANK ? -half : half;
}

/** From the axis of the crankshaft to the pin of the piston, along the bank, in millimetres. */
export function pistonPinHeight(cylinder: number, driveAngle: number): number {
  return sliderHeight(CRANK, cylinderAngle(cylinder, driveAngle));
}

/** Leans to its bank what was placed for an upright cylinder. All that turns there does it around the main axis. */
function inBank(cylinder: number, { position: [x, y, z] = [0, 0, 0], rotation }: Placement): Placement {
  const lean = bankLean(cylinder);
  const [cosine, sine] = [Math.cos(lean), Math.sin(lean)];
  return {
    position: [x, y * cosine - z * sine, y * sine + z * cosine],
    rotation: { axis: [1, 0, 0], angle: lean + (rotation?.angle ?? 0) },
  };
}

/** In the plane where its rod swings, as the rod. */
export function piston(cylinder: number, driveAngle: number): Placement {
  return inBank(cylinder, { position: [0, pistonPinHeight(cylinder, driveAngle), 0] });
}

export function connectingRod(cylinder: number, driveAngle: number): Placement {
  return inBank(cylinder, rodPlacement(CRANK, cylinderAngle(cylinder, driveAngle), 0));
}

const peaks = peakAngles({
  inletOpens: facts.inletOpens.value,
  inletCloses: facts.inletCloses.value,
  exhaustOpens: facts.exhaustOpens.value,
  exhaustCloses: facts.exhaustCloses.value,
});
/** An exhaust valve opens before the end of the first half turn, an inlet valve before the end of the second. */
const LOBES: Readonly<Record<ValveKind, Lobe>> = {
  exhaust: lobe(peaks.exhaust, Math.PI - toRadians(facts.exhaustOpens.value)),
  inlet: lobe(peaks.inlet, 2 * Math.PI - toRadians(facts.inletOpens.value)),
};

/**
 * The documents give the highest lift, and the angles between which the valve is open. In between, the curve is only
 * smooth. They count the clearance already: nothing is left to take up.
 */
function lobe(peak: number, opens: number): Lobe {
  const halfOpening = toDegrees(peak - opens) / 2;
  return { peak, lift: evenLift([[0, facts.valveLift.value], [halfOpening, 0]]), clearance: 0 };
}

/** How far the two valves of this kind are open, in millimetres. */
export function valveLift(kind: ValveKind, cylinder: number, driveAngle: number): number {
  return followerLift(LOBES[kind], cylinderAngle(cylinder, driveAngle));
}
