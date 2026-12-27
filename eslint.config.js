import eslintComments from '@eslint-community/eslint-plugin-eslint-comments/configs';
import stylistic from '@stylistic/eslint-plugin';
import vitest from '@vitest/eslint-plugin';
import { defineConfig } from 'eslint/config';
import compat from 'eslint-plugin-compat';
import { importX } from 'eslint-plugin-import-x';
import playwright from 'eslint-plugin-playwright';
import vue from 'eslint-plugin-vue';
import vueAccessibility from 'eslint-plugin-vuejs-accessibility';
import tseslint from 'typescript-eslint';

const DEFAULT_EXPORT_FILES = ['**/*.vue', 'src/vue-files.d.ts', '**/*.config.{js,ts}', '.dependency-cruiser.js'];

const NO_DEFAULT_EXPORT = {
  selector: 'ExportDefaultDeclaration',
  message: 'Export by name, so that a name is the same everywhere',
};
// Words of one kind of machine: the layers that show any machine must not know them
const NO_MACHINE_WORD = {
  selector: 'Identifier[name=/engine|motor|cylinder|piston|crank|camshaft|valve|gearbox|locomotive/i]',
  message: 'This layer shows any machine: say machine, part or driveAngle, and leave this word to src/machines',
};
// 0, 1 and 2 are left for plain formulas, such as half a stroke
const NO_BARE_NUMBER = {
  selector: 'Literal[raw=/^(?![012]$)[0-9.]/]',
  message: 'A dimension comes from facts.ts, where it carries its proof',
};

export default defineConfig(
  { ignores: ['dist/', 'models/', 'public/', 'playwright-report/', 'test-results/'] },
  tseslint.configs.strictTypeChecked,
  tseslint.configs.stylisticTypeChecked,
  vue.configs['flat/recommended'],
  vueAccessibility.configs['flat/recommended'],
  eslintComments.recommended,
  compat.configs['flat/recommended'],
  stylistic.configs.customize({ indent: 2, quotes: 'single', semi: true, arrowParens: true, braceStyle: '1tbs' }),
  {
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    plugins: { 'import-x': importX },
    languageOptions: {
      parserOptions: {
        parser: tseslint.parser,
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
        extraFileExtensions: ['.vue'],
      },
    },
    rules: {
      '@stylistic/max-len': ['error', {
        code: 120,
        ignoreUrls: true,
        ignoreStrings: true,
        ignoreTemplateLiterals: true,
      }],
      // An assertion silences the compiler: narrow the type, or give the value the right one
      '@typescript-eslint/consistent-type-assertions': ['error', { assertionStyle: 'never' }],
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
      '@eslint-community/eslint-comments/require-description': 'error',
      'import-x/no-duplicates': 'error',
      'import-x/order': ['error', {
        groups: ['builtin', 'external', ['parent', 'sibling', 'index']],
        alphabetize: { order: 'asc', caseInsensitive: true },
      }],
      'eqeqeq': 'error',
      'func-style': ['error', 'declaration'],
      // Past these sizes a function does more than one thing: split it
      'complexity': ['error', 10],
      'max-depth': ['error', 3],
      'max-lines-per-function': ['error', { max: 60, skipBlankLines: true, skipComments: true }],
      'max-params': ['error', 4],
      'no-console': 'error',
      'no-restricted-syntax': ['error', NO_DEFAULT_EXPORT],
    },
  },
  {
    files: ['**/*.vue'],
    rules: {
      'no-undef': 'off',
      'vue/block-order': ['error', { order: ['script', 'template', 'style'] }],
      'vue/define-props-declaration': ['error', 'type-based'],
      'vue/define-emits-declaration': ['error', 'type-literal'],
      'vue/max-attributes-per-line': ['error', { singleline: 4 }],
      'vue/no-undef-components': 'error',
      'vue/no-unused-properties': 'error',
      'vue/no-v-html': 'error',
      'vue/prefer-use-template-ref': 'error',
      'vue/singleline-html-element-content-newline': 'off',
    },
  },
  { files: DEFAULT_EXPORT_FILES, rules: { 'no-restricted-syntax': 'off' } },
  {
    // A mechanism keeps the name that mechanics gives it, such as a crank
    files: ['src/core/**', 'src/viewer/**', 'src/ui/**'],
    ignores: ['src/core/mechanisms/**'],
    rules: { 'no-restricted-syntax': ['error', NO_DEFAULT_EXPORT, NO_MACHINE_WORD] },
  },
  {
    files: ['src/machines/*/{layout,motion,pose}.ts'],
    rules: { 'no-restricted-syntax': ['error', NO_DEFAULT_EXPORT, NO_BARE_NUMBER] },
  },
  { files: ['test/{unit,machines,harness}/**'], ...vitest.configs.recommended },
  { files: ['test/ui/**'], ...playwright.configs['flat/recommended'] },
);
