# 0001. A static site with Vite, Vue and plain Three.js

Accepted on 2026-12-26.

The site is built with Vite, Vue 3 and vite-ssg, and the 3D view uses Three.js with its WebGL renderer and no wrapper.
There is no backend and no WebAssembly in the browser.

## Why

- **GitHub Pages has no fallback route.** vite-ssg writes one HTML file per page and language, so a deep link answers
  200 and a search engine reads the text.
- **The framework stays small.** The same page weighs 40 kB of JavaScript with vite-ssg and 73 kB with Nuxt, whose
  server features have no use here (gzip, measured on 2026-12-26).
- **The scene comes from data.** One function moves every part at each frame. A component wrapper would only add weight:
  88 kB for TresJS, 172 kB for React Three Fiber.
- **WebGL is enough.** The Three.js manual still calls its WebGPU renderer experimental, and it weighs 119 kB more.
- **The motion is cheap.** It is a few trigonometric functions per frame. Rust would bring a second toolchain and no
  visible gain.

## What follows

TypeScript stays on 6.0 until vue-tsc and typescript-eslint support version 7. The Vue components would move to Nuxt
unchanged if the site ever needed a server.
