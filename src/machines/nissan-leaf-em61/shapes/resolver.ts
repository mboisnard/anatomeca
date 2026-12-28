import { toRadians } from '../../../core/angle.ts';
import { finish } from '../../../modelling/finish.ts';
import { around, ring } from '../../../modelling/round.ts';
import { boxBetween, cylinderX, plateX, union, type SidePoint, type Solid } from '../../../modelling/solid.ts';
import { facts } from '../facts.ts';
import { along } from '../section.ts';

const [FROM, TO] = along.resolver;
const TEETH = facts.resolverTeeth.value;
/** Of the seat on the shaft. */
const BORE = 12;
/** Of the seat in the cover. */
export const RESOLVER_RADIUS = 34;

/** Its lobes change the gap in front of the teeth as it turns. */
export function resolverRotor(): Solid {
  const outline = Array.from({ length: 96 }, (_, i): SidePoint => {
    const angle = (i / 96) * 2 * Math.PI;
    const radius = 18.6 + 1.2 * Math.cos(facts.resolverLobes.value * angle);
    return [radius * Math.sin(angle), radius * Math.cos(angle)];
  });
  return plateX(outline, FROM + 1, TO - 1).subtract(cylinderX(BORE + 0.05, FROM, TO));
}

/** Coils on teeth that stand still around the lobes. */
export function resolverStator(): Solid {
  const face = 20.2;
  const half = toRadians(180 / TEETH) * 0.62;
  const [beside, up] = [40 * Math.sin(half), 40 * Math.cos(half)];
  const shoe = ring(face + 1.4, face, FROM + 1, TO - 1)
    .intersect(plateX([[0, 0], [-beside, up], [beside, up]], FROM, TO));
  const tooth = boxBetween([FROM + 1, face + 0.6, -1.6], [TO - 1, 30, 1.6]);
  const coil = finish('copper', boxBetween([FROM - 0.5, 22.4, -3.2], [TO + 0.5, 28.2, 3.2]));
  return union(ring(RESOLVER_RADIUS, 28.6, FROM, TO), around(TEETH, union(coil, tooth, shoe)));
}
