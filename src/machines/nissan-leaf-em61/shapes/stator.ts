import { around } from '../../../modelling/round.ts';
import { cylinderX, plateX, union, type SidePoint, type Solid } from '../../../modelling/solid.ts';
import { facts } from '../facts.ts';
import { along } from '../section.ts';

const PITCH = 360 / facts.slots.value;
const RADIUS = facts.statorDiameter.value / 2;
const BORE = facts.statorBore.value / 2;
const [START, END] = [facts.slotStart.value / 2, facts.slotEnd.value / 2];
/** Half its width, near the bore and at its round end. With these, it has the 77.4 mm² of p. 63 of the thesis. */
const [NARROW, WIDE] = [1.5, 2.6];
/** Half the opening through which the wires went in. */
const MOUTH = 0.9;

/** Seen from the end of the shaft, for a slot at the top. */
function slotOutline(margin: number): SidePoint[] {
  const [narrow, wide] = [NARROW - margin, WIDE - margin];
  const round = Array.from({ length: 7 }, (_, i): SidePoint => {
    const angle = (i / 6) * Math.PI;
    return [wide * Math.cos(angle), END - WIDE + wide * Math.sin(angle)];
  });
  return [[-narrow, START + margin], [narrow, START + margin], ...round];
}

/** Thin sheets, seen as one block. */
export function statorCore(): Solid {
  const [from, to] = [along.stator[0] - 1, along.stator[1] + 1];
  const slot = plateX(slotOutline(0), from, to);
  const mouth = plateX([[-MOUTH, BORE - 1], [MOUTH, BORE - 1], [MOUTH, START + 1], [-MOUTH, START + 1]], from, to);
  return cylinderX(RADIUS, ...along.stator)
    .subtract(cylinderX(BORE, from, to))
    .subtract(around(facts.slots.value, union(slot, mouth), PITCH / 2))
    // The groove along the outside that the thesis shows on p. 60
    .subtract(cylinderX(1.2, from, to, { y: -RADIUS }));
}

/** The copper of one slot. The paper around it is left out. */
export function slotCopper(slot: number): Solid {
  const [from, to] = along.stator;
  return plateX(slotOutline(0.35), from - 0.3, to + 0.3).rotate([(slot + 0.5) * PITCH, 0, 0]);
}
