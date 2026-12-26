import type { RouteRecordRaw } from 'vue-router';
import { LANGUAGES } from '../core/text.ts';
import { machines } from '../machines/catalogue.ts';
import { machinePath, translatePath } from './addresses.ts';
import HomePage from './pages/HomePage.vue';

export const routes: RouteRecordRaw[] = LANGUAGES.flatMap((language) => [
  { path: translatePath('/', language), component: HomePage },
  ...machines.map((machine) => ({
    path: machinePath(machine.id, language),
    component: () => import('./pages/MachinePage.vue'),
    props: { machine },
  })),
]);
