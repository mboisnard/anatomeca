/** The layers of docs/decisions/0002: each arrow that is not allowed here is refused. */
export default {
  forbidden: [
    {
      name: 'core-is-pure',
      comment: 'The core computes: no Three.js, no Vue, no machine, so that it is tested without a browser',
      severity: 'error',
      from: { path: '^src/core' },
      to: { pathNot: '^src/core' },
    },
    {
      name: 'viewer-knows-no-machine-and-no-vue',
      comment: 'The viewer shows any machine through the types of the core',
      severity: 'error',
      from: { path: '^src/viewer' },
      to: { path: '^src/(ui|machines|sources)|node_modules/(vue|@vue|vue-router)/' },
    },
    {
      name: 'a-machine-is-data',
      comment: 'A machine knows the core and its sources, never how it is shown nor another machine',
      severity: 'error',
      from: { path: '^src/machines/([^/]+)/' },
      to: { path: '^src/(ui|viewer)/|^src/machines/([^/]+)/', pathNot: '^src/machines/$1/' },
    },
    {
      name: 'shapes-stay-out-of-the-browser',
      comment: 'The models are built ahead of time: a page loads the file, never the modelling kernel',
      severity: 'error',
      from: { path: '^src', pathNot: '^src/(modelling|machines/[^/]+/shapes)/' },
      to: { path: '^src/(modelling|machines/[^/]+/shapes)/' },
    },
    { name: 'no-cycle', severity: 'error', from: {}, to: { circular: true } },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.json' },
    enhancedResolveOptions: { extensions: ['.ts', '.vue', '.js'] },
  },
};
