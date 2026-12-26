/** ESLint reads types with plain TypeScript, which cannot open a .vue file. vue-tsc checks the real types. */
declare module '*.vue' {
  import type { DefineComponent } from 'vue';

  const component: DefineComponent;
  export default component;
}
