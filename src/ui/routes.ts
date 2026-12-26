import type { RouteComponent, RouteRecordRaw } from 'vue-router';
import type { Machine } from '../core/machine.ts';
import { LANGUAGES } from '../core/text.ts';
import { catalogue } from '../machines/catalogue.ts';
import { machinePath, translatePath } from './addresses.ts';
import HomePage from './pages/HomePage.vue';

type CatalogueEntry = (typeof catalogue)[number];

export const routes: RouteRecordRaw[] = [
  ...LANGUAGES.map((language) => ({ path: translatePath('/', language), component: HomePage })),
  ...catalogue.flatMap(machineRoutes),
];

/** The router waits for the component before it shows the page: the machine comes with it, so no page opens empty. */
function machineRoutes({ card, load }: CatalogueEntry): RouteRecordRaw[] {
  let machine: Machine | undefined;

  async function loadPage(): Promise<RouteComponent> {
    const [page, loaded] = await Promise.all([import('./pages/MachinePage.vue'), load()]);
    machine = loaded;
    return page.default;
  }

  return LANGUAGES.map((language) => ({
    path: machinePath(card.id, language),
    component: loadPage,
    props: () => ({ machine }),
  }));
}
