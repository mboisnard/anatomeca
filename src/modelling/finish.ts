import type { Material } from '../core/machine.ts';
import type { Solid } from './solid.ts';

const finishes = new Map<number, Material>();

/**
 * Gives a solid a material of its own, which its faces keep once joined to others or cut out of them: a steel bolt in
 * an iron block, or the machined face that a cutter leaves in a casting. The other faces take the material of the part.
 */
export function finish(material: Material, solid: Solid): Solid {
  const marked = solid.asOriginal();
  finishes.set(marked.originalID(), material);
  return marked;
}

/** The triangles of a solid by material, as indices of its mesh. The faces without a finish come under `null`. */
export function trianglesByFinish(solid: Solid): ReadonlyMap<Material | null, readonly number[]> {
  const { runIndex, runOriginalID, triVerts } = solid.getMesh();
  const groups = new Map<Material | null, number[]>();
  runOriginalID.forEach((original, run) => {
    const material = finishes.get(original) ?? null;
    const group = groups.get(material) ?? [];
    for (let corner = runIndex[run] ?? 0; corner < (runIndex[run + 1] ?? triVerts.length); corner++) group.push(corner);
    groups.set(material, group);
  });
  return groups;
}
