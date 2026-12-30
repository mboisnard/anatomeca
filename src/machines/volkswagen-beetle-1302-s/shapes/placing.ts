import type { Solid } from '../../../modelling/solid.ts';
import { bankMiddle, bankOf, sideOf, type Bank } from '../layout.ts';
import { DISTRIBUTOR } from '../stations.ts';

/** What was drawn on the right side of the engine, at its place along it: the other side is its reflection. */
export function onSide(bank: Bank, solid: Solid): Solid {
  return sideOf(bank) > 0 ? solid : solid.mirror([0, 0, 1]);
}

/** What was drawn for the right bank with its middle at x = 0. The left bank is the same, turned round. */
export function onBank(bank: Bank, solid: Solid): Solid {
  return solid.rotate([0, sideOf(bank) > 0 ? 0 : 180, 0]).translate([bankMiddle(bank), 0, 0]);
}

export function ofCylinder(cylinder: number, solid: Solid): Solid {
  return onSide(bankOf(cylinder), solid);
}

/** The distributor and what turns it lean around the crankshaft. */
export function withTheDistributor(upright: Solid): Solid {
  return upright.rotate([(-DISTRIBUTOR.lean * 180) / Math.PI, 0, 0]);
}
