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
  },
  overrides: [{ files: ['src/ui/styles/tokens.css'], rules: { 'color-no-hex': null } }],
};
