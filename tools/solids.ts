import type { MachineCard } from '../src/core/machine.ts';
import type { Solid } from '../src/modelling/solid.ts';

interface ShapesModule {
  shapes: Readonly<Record<string, () => Solid>>;
}

/** Builds every part of a machine from the shapes of its folder. */
export async function solidsOf({ id }: MachineCard): Promise<ReadonlyMap<string, Solid>> {
  const { shapes } = await import(`../src/machines/${id}/shapes/index.ts`) as ShapesModule;
  return new Map(Object.entries(shapes).map(([part, build]) => [part, build()]));
}
