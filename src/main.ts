import { ViteSSG } from 'vite-ssg';
import App from './ui/App.vue';
import { routes } from './ui/routing/routes.ts';
import './ui/styles/base.css';

export const createApp = ViteSSG(App, { routes, base: import.meta.env.BASE_URL });
