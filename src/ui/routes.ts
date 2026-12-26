import type { RouteRecordRaw } from 'vue-router';
import { LANGUAGES } from '../core/text.ts';
import { translatePath } from './addresses.ts';
import HomePage from './pages/HomePage.vue';

export const routes: RouteRecordRaw[] = LANGUAGES.map((language) => ({
  path: translatePath('/', language),
  component: HomePage,
}));
