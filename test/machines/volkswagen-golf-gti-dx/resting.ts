import { Quaternion, Vector3 } from 'three';
import type { Vector } from '../../../src/core/vector.ts';
import type { Solid } from '../../../src/modelling/solid.ts';
import { toMatrix } from '../../../src/viewer/placement.ts';

/** Two faces this close touch each other. */
const TOUCH = 0.05;

/** Turns a solid so that this direction points along z, where the kernel can slice it. */
function facing(solid: Solid, towards: Vector): Solid {
  const turn = new Quaternion().setFromUnitVectors(new Vector3(...towards).normalize(), new Vector3(0, 0, 1));
  const angle = 2 * Math.acos(Math.min(1, turn.w));
  const { x, y, z } = new Vector3(turn.x, turn.y, turn.z).normalize();
  return angle < 1e-6 ? solid : solid.transform(toMatrix({ rotation: { axis: [x, y, z], angle } }).elements);
}

/**
 * How much of the face that a part turns to its holder really lies on it, from 0 to 1. The smallest distance between
 * them says nothing of it: a plate that touches by one corner passes.
 */
export function restingShare(part: Solid, holder: Solid, towards: Vector): number {
  const [upper, lower] = [facing(part, towards), facing(holder, towards)];
  const contacts = upper.translate([0, 0, TOUCH]).intersect(lower).decompose();
  const heights = new Set(contacts.map((contact) => Number(contact.boundingBox().max[2].toFixed(2))));
  const faces = [...heights].map((reached) => {
    const joint = reached - TOUCH;
    // Only where the part ends: the rest of its section goes on beside what holds it
    const face = upper.slice(joint - TOUCH).subtract(upper.slice(joint + TOUCH));
    return { touching: face.intersect(lower.slice(joint + TOUCH)).area(), all: face.area() };
  });
  const widest = faces.reduce((best, face) => (face.touching > best.touching ? face : best), { touching: 0, all: 1 });
  return widest.touching / widest.all;
}
