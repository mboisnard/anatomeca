import type { RouteRecordRaw } from 'vue-router';
import { LANGUAGES } from '../core/text.ts';
import HomePage from './pages/HomePage.vue';
import LanguagePage from './pages/LanguagePage.vue';

export const routes: RouteRecordRaw[] = [
  { path: '/', component: LanguagePage },
  { path: `/:language(${LANGUAGES.join('|')})/`, component: HomePage },
];
