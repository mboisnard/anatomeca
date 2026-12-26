import type { Machine, MachineCard } from '../core/machine.ts';
import { universalJointShaftCard } from './universal-joint-shaft/card.ts';
import { volkswagenGolfGtiDxCard } from './volkswagen-golf-gti-dx/card.ts';

interface CatalogueEntry {
  card: MachineCard;
  /** The whole machine is only fetched by the page that shows it. */
  load: () => Promise<Machine>;
}

/** Every machine of the site, in the order the home page shows them. */
export const catalogue: readonly CatalogueEntry[] = [
  { card: volkswagenGolfGtiDxCard, load: async () => (await import('./volkswagen-golf-gti-dx/index.ts')).volkswagenGolfGtiDx },
  { card: universalJointShaftCard, load: async () => (await import('./universal-joint-shaft/index.ts')).universalJointShaft },
];
