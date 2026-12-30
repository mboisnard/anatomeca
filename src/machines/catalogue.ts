import type { Machine, MachineCard } from '../core/machine.ts';
import { audiA8CxyaCard } from './audi-a8-cxya/card.ts';
import { ferrari308QuattrovalvoleCard } from './ferrari-308-quattrovalvole/card.ts';
import { gmThm400CucvCard } from './gm-thm400-cucv/card.ts';
import { nissanLeafEm61Card } from './nissan-leaf-em61/card.ts';
import { renault4Gtl1128Card } from './renault-4-gtl-1128/card.ts';
import { renaultTwingoJh1Card } from './renault-twingo-jh1/card.ts';
import { universalJointShaftCard } from './universal-joint-shaft/card.ts';
import { volkswagenBeetle1302SCard } from './volkswagen-beetle-1302-s/card.ts';
import { volkswagenGolfGtiDxCard } from './volkswagen-golf-gti-dx/card.ts';

interface CatalogueEntry {
  card: MachineCard;
  /** The whole machine is only fetched by the page that shows it. */
  load: () => Promise<Machine>;
}

/** Every machine of the site, in the order the home page shows them. */
export const catalogue: readonly CatalogueEntry[] = [
  { card: volkswagenGolfGtiDxCard, load: async () => (await import('./volkswagen-golf-gti-dx/index.ts')).volkswagenGolfGtiDx },
  {
    card: ferrari308QuattrovalvoleCard,
    load: async () => (await import('./ferrari-308-quattrovalvole/index.ts')).ferrari308Quattrovalvole,
  },
  { card: audiA8CxyaCard, load: async () => (await import('./audi-a8-cxya/index.ts')).audiA8Cxya },
  {
    card: volkswagenBeetle1302SCard,
    load: async () => (await import('./volkswagen-beetle-1302-s/index.ts')).volkswagenBeetle1302S,
  },
  { card: renault4Gtl1128Card, load: async () => (await import('./renault-4-gtl-1128/index.ts')).renault4Gtl1128 },
  { card: renaultTwingoJh1Card, load: async () => (await import('./renault-twingo-jh1/index.ts')).renaultTwingoJh1 },
  { card: gmThm400CucvCard, load: async () => (await import('./gm-thm400-cucv/index.ts')).gmThm400Cucv },
  { card: nissanLeafEm61Card, load: async () => (await import('./nissan-leaf-em61/index.ts')).nissanLeafEm61 },
  { card: universalJointShaftCard, load: async () => (await import('./universal-joint-shaft/index.ts')).universalJointShaft },
];
