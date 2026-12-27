import { globSync } from 'node:fs';
import { basename } from 'node:path';
import { expect, test } from 'vitest';

const FILES = globSync('{src,tools,test}/**/*.{ts,vue}').map((path) => basename(path));

test('a component is named like its tag, and every other file in small letters with dashes', () => {
  const misnamed = FILES.filter((file) => !(file.endsWith('.vue')
    ? /^[A-Z][a-z]+([A-Z][a-z]+)*\.vue$/
    : /^[a-z0-9]+(-[a-z0-9]+)*(\.(test|spec|d|phone\.spec|desktop\.spec))?\.ts$/).test(file));

  expect(misnamed.sort()).toEqual([]);
});
