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
