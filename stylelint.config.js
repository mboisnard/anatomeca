const RAW_COLOR_FUNCTIONS = ['rgb', 'rgba', 'hsl', 'hsla', 'hwb', 'lab', 'lch', 'oklab', 'oklch', 'color'];

/** @type {import('stylelint').Config} */
export default {
  extends: ['stylelint-config-standard', 'stylelint-config-html/vue'],
  reportDescriptionlessDisables: true,
  reportNeedlessDisables: true,
  rules: {
    'color-no-hex': [true, { message: 'Use a color of src/ui/styles/tokens.css' }],
    'color-named': ['never', { message: 'Use a color of src/ui/styles/tokens.css' }],
    'function-disallowed-list': RAW_COLOR_FUNCTIONS,
    // A page that sets its own sizes ends up unlike the others
    'declaration-property-value-allowed-list': [{
      '/^(margin|padding|gap|row-gap|column-gap)/': [/^(0|auto|var\(--space-[a-z0-9]+\)|\s)+$/],
      '/radius$/': [/^(0|50%|var\(--radius\))$/],
      'font-size': [/^var\(--text-[a-z]+\)$/],
      'z-index': [],
    }, { message: 'Use a size of src/ui/styles/tokens.css' }],
  },
  overrides: [{ files: ['src/ui/styles/tokens.css'], rules: { 'color-no-hex': null, 'declaration-property-value-allowed-list': null } }],
};
