import type { RouteComponent, RouteRecordRaw } from 'vue-router';
import type { Machine } from '../../core/machine.ts';
import { LANGUAGES, type Language, type MachineTexts } from '../../core/text.ts';
import { catalogue } from '../../machines/catalogue.ts';
import { loadMachineTexts, loadSiteTexts } from '../language/texts.ts';
import HomePage from '../pages/HomePage.vue';
import { machinePath, translatePath } from './addresses.ts';

type CatalogueEntry = (typeof catalogue)[number];

export const routes: RouteRecordRaw[] = [
  ...LANGUAGES.map((language) => ({ path: translatePath('/', language), component: () => loadHome(language) })),
  ...catalogue.flatMap(machineRoutes),
];

/** The router waits for the component before it shows the page: its texts come with it, so no page opens empty. */
async function loadHome(language: Language): Promise<RouteComponent> {
  await loadSiteTexts(language);
  return HomePage;
}

function machineRoutes({ card, load }: CatalogueEntry): RouteRecordRaw[] {
  return LANGUAGES.map((language) => {
    let props: { machine: Machine; texts: MachineTexts } | undefined;

    async function loadPage(): Promise<RouteComponent> {
      const [page, machine, texts] = await Promise.all([
        import('../pages/MachinePage.vue'),
        load(),
        loadMachineTexts(card.id, language),
        loadSiteTexts(language),
      ]);
      props = { machine, texts };
      return page.default;
    }

    return { path: machinePath(card.id, language), component: loadPage, props: () => props ?? {} };
  });
}
