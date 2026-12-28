import type { Placement } from '../../core/machine.ts';
import { FOUR_STROKES } from '../../core/mechanisms/four-stroke.ts';
import { bankMiddle, camshaftAxis, onBank, type Bank } from './layout.ts';
import { camshaftAngle } from './motion.ts';

/**
 * A cam with four lobes at the end of each exhaust camshaft works the fuel pump of its bank: four strokes for one turn
 * of the camshaft (p. 80 of the course). Its size and its rise are not given.
 */
export const PUMP_CAM = { x: 182, half: 5.5, radius: 18, rise: 2.5 };
const LOBES = 4;
export const PUMP_ROLLER = 6;

/** Seen from the end of the camshaft, when one of its lobes points up. */
export function pumpCamOutline(points: number, turned = 0): (readonly [across: number, up: number])[] {
  return Array.from({ length: points }, (_, i) => {
    const angle = (i / points) * 2 * Math.PI;
    const distance = PUMP_CAM.radius + PUMP_CAM.rise * Math.cos(LOBES * angle);
    return [distance * Math.sin(angle + turned), distance * Math.cos(angle + turned)] as const;
  });
}

/** From the axis of the camshaft up to that of the roller that rests on this cam. */
export function pumpRollerHeight(turned: number): number {
  const heights = pumpCamOutline(720, turned)
    .filter(([across, up]) => up > 0 && Math.abs(across) < PUMP_ROLLER)
    .map(([across, up]) => up + Math.sqrt(PUMP_ROLLER ** 2 - across ** 2));
  return Math.max(...heights);
}

/** The camshaft of a bank is drawn with a lobe of this cam up, along the axis of the pump. */
export function pumpTappet(bank: Bank, driveAngle: number): Placement {
  const [up, out] = camshaftAxis('exhaust');
  // Four lobes: a quarter of a turn later, everything is the same
  const turned = camshaftAngle(driveAngle % (FOUR_STROKES / LOBES));
  return onBank(bank, [bankMiddle(bank) + PUMP_CAM.x, up + pumpRollerHeight(turned), out]);
}
