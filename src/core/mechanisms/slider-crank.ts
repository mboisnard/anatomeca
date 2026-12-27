import type { Placement } from '../machine.ts';

export interface SliderCrank {
  /** From the axis of the crank to its pin: half the stroke. */
  crankRadius: number;
  /** Centre to centre. */
  rodLength: number;
}

/** Distance from the axis of the crank to the sliding end of the rod. The angle is 0 at top dead centre. */
export function sliderHeight({ crankRadius, rodLength }: SliderCrank, angle: number): number {
  return crankRadius * Math.cos(angle) + Math.sqrt(rodLength ** 2 - (crankRadius * Math.sin(angle)) ** 2);
}

/** How far the rod leans from the line of the slider. */
export function rodAngle({ crankRadius, rodLength }: SliderCrank, angle: number): number {
  return Math.asin((crankRadius * Math.sin(angle)) / rodLength);
}

/** A rod drawn upright from its pin, for a slider above the crank. The crank turns from the top towards +z. */
export function rodPlacement(crank: SliderCrank, angle: number, along: number): Placement {
  return {
    position: [along, crank.crankRadius * Math.cos(angle), crank.crankRadius * Math.sin(angle)],
    rotation: { axis: [1, 0, 0], angle: -rodAngle(crank, angle) },
  };
}

/** What is left between the slider and the end of its chamber, which is that many times smaller at the top. */
export function chamberHeight(crank: SliderCrank, compressionRatio: number, angle: number): number {
  const left = (2 * crank.crankRadius) / (compressionRatio - 1);
  return left + sliderHeight(crank, 0) - sliderHeight(crank, angle);
}
