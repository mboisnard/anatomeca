import { toDegrees } from '../../../core/angle.ts';
import type { Skin, Solid } from '../../../modelling/solid.ts';
import { bankLean, bankMiddle, sideOf, type Bank } from '../layout.ts';

/** Both banks are the mirror image of each other. What follows takes a solid of the left one. */

/** Where it stands in the engine, but for its place along it: from the middle of its bank. */
export function onSide(bank: Bank, solid: Solid): Solid {
  return (bank === 'left' ? solid : solid.mirror([0, 0, 1])).translate([bankMiddle(bank), 0, 0]);
}

/** Upright, with the outside of the engine at +z. */
export function onBank(bank: Bank, solid: Solid): Solid {
  return onSide(bank, solid.rotate([toDegrees(bankLean('left')), 0, 0]));
}

/** The distance to a skin drawn on an upright bank. */
export function skinOnBank(bank: Bank, skin: Skin): Skin {
  const lean = bankLean('left');
  const [cosine, sine] = [Math.cos(lean), Math.sin(lean)];
  const [side, middle] = [sideOf(bank), bankMiddle(bank)];
  return (x, y, z) => skin(x - middle, y * cosine + side * z * sine, side * z * cosine - y * sine);
}
