/** An object rather than a number, so that a gearbox can add the engaged gear. */
export interface MachineState {
  /** Radians. */
  driveAngle: number;
}
