import { ViteSSG } from 'vite-ssg';
import App from './ui/App.vue';
import { openNewVersion } from './ui/routing/new-version.ts';
import { routes } from './ui/routing/routes.ts';
import './ui/styles/base.css';

export const createApp = ViteSSG(App, { routes, base: import.meta.env.BASE_URL }, ({ router }) => {
  if (!import.meta.env.SSR) router.onError((_, { fullPath }) => openNewVersion(router.resolve(fullPath).href));
});
