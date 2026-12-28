import { toDegrees } from '../../../core/angle.ts';
import type { Solid } from '../../../modelling/solid.ts';
import { bankLean, type Bank } from '../layout.ts';

/** Leans to its bank a solid drawn upright. What is at +z goes outwards on the left, inwards on the right. */
export function leanedSolid(bank: Bank, solid: Solid): Solid {
  return solid.rotate([toDegrees(bankLean(bank)), 0, 0]);
}
