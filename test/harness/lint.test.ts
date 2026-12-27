import { afterAll, beforeAll, expect, test } from 'vitest';
import { Repository } from './repository.ts';

let repository: Repository;

beforeAll(() => {
  repository = new Repository();
});

afterAll(() => {
  repository.remove();
});

const LONG_FUNCTION = `export function long(): void {\n${'  Math.random();\n'.repeat(61)}}\n`;
const MANY_BRANCHES = `export function branchy(n: number): number {\n${
  Array.from({ length: 11 }, (_, i) => `  if (n === ${i}) return ${i + 1};\n`).join('')}  return n;\n}\n`;

test.each([
  ['a word of one machine in the core', 'src/core/a.ts', 'export const crankAngle = 1;\n', 'any machine'],
  ['a word of one machine in the viewer', 'src/viewer/a.ts', 'export const pistonColor = 1;\n', 'any machine'],
  ['a word of one machine in a component', 'src/ui/A.vue', '<script setup lang="ts">\nconst pistonColor = 1;\n</script>\n\n<template>\n  <p>{{ pistonColor }}</p>\n</template>\n', 'any machine'],
  ['an untyped value', 'src/core/b.ts', 'export const loose: any = 1;\n', 'no-explicit-any'],
  ['a type forced on a value', 'src/core/g.ts', 'export const forced = JSON.parse("1") as number;\n', 'consistent-type-assertions'],
  ['a dimension without its proof', 'src/machines/any/layout.ts', 'export const boreRadius = 40.5;\n', 'carries its proof'],
  ['a function that does too much', 'src/core/c.ts', LONG_FUNCTION, 'max-lines-per-function'],
  ['a function with too many branches', 'src/core/d.ts', MANY_BRANCHES, 'complexity'],
  ['a default export', 'src/core/e.ts', 'export default 1;\n', 'Export by name'],
  ['a rule disabled without a reason', 'src/core/f.ts', '// eslint-disable-next-line eqeqeq\nexport const f = 1;\n', 'require-description'],
])('ESLint refuses %s', (_, file, code, reason) => {
  const { code: status, message } = repository.run('node_modules/.bin/eslint', [repository.write(file, code)]);

  expect(status).toBe(1);
  expect(message).toContain(reason);
});

test('a mechanism may keep the name that mechanics gives it', () => {
  const file = repository.write('src/core/mechanisms/slider-crank.ts', 'export const crankRadius = 1;\n');

  expect(repository.run('node_modules/.bin/eslint', [file])).toMatchObject({ code: 0 });
});

test('Stylelint refuses a color that is not a token', () => {
  const file = repository.write('src/ui/styles/raw.css', 'p {\n  color: #123456;\n}\n');

  const { code, message } = repository.run('node_modules/.bin/stylelint', [file]);

  expect(code).toBe(2);
  expect(message).toContain('tokens.css');
});

test('knip refuses code that nobody uses', () => {
  repository.write('src/core/unused.ts', 'export const unused = 1;\n');

  const { code, message } = repository.run('node_modules/.bin/knip', []);

  expect(code).toBe(1);
  expect(message).toContain('src/core/unused.ts');
});
