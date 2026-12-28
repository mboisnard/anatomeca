import { boxBetween, cylinderX, hull, union, type Solid } from './solid.ts';

/** In millimetres. */
interface CrankWeb {
  /** From the axis of the shaft to that of the journal that the web carries. */
  throwRadius: number;
  /** Around this journal, and around the shaft. */
  nose: number;
  hub: number;
  /** On the side opposite the journal. */
  counterweight: { radius: number; halfWidth: number };
}

/**
 * One cheek of a crankshaft: a round nose around the rod journal, and the counterweight on the other side.
 * @param side 1 when the journal points up, -1 when it points down
 */
export function crankWeb(
  { throwRadius, nose, hub, counterweight: { radius, halfWidth } }: CrankWeb,
  [from, to]: readonly [number, number],
  side: 1 | -1,
): Solid {
  const cheek = hull(
    cylinderX(nose, from, to, { y: side * throwRadius }),
    cylinderX(hub, from, to),
  );
  const [bottom, top] = side > 0 ? [-radius - 8, -10] : [10, radius + 8];
  const counterweight = cylinderX(radius, from, to)
    .intersect(boxBetween([from, bottom, -halfWidth], [to, top, halfWidth]));
  return union(cheek, counterweight);
}
