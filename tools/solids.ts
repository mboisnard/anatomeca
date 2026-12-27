import type { MachineCard } from '../src/core/machine.ts';
import type { Solid } from '../src/modelling/solid.ts';

interface ShapesModule {
  shapes: Readonly<Record<string, () => Solid>>;
}

/** Builds every part of a machine from the shapes of its folder. */
export async function solidsOf({ id }: MachineCard): Promise<ReadonlyMap<string, Solid>> {
  const module: unknown = await import(`../src/machines/${id}/shapes/index.ts`);
  if (!holdsShapes(module)) throw new Error(`${id} exports no shapes`);
  return new Map(Object.entries(module.shapes).map(([part, build]) => [part, build()]));
}

function holdsShapes(module: unknown): module is ShapesModule {
  return typeof module === 'object' && module !== null && 'shapes' in module;
}
