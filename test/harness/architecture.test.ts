import { afterEach, beforeEach, expect, test } from 'vitest';
import { Repository, type Outcome } from './repository.ts';

let repository: Repository;

beforeEach(() => {
  repository = new Repository();
});

afterEach(() => {
  repository.remove();
});

function checkArchitecture(): Outcome {
  return repository.run('node_modules/.bin/depcruise', ['src']);
}

test('the project respects its own layers', () => {
  expect(checkArchitecture()).toMatchObject({ code: 0 });
});

test.each([
  ['core-is-pure', 'src/core/broken.ts', 'import \'vue\';'],
  ['core-is-pure', 'src/core/broken.ts', 'import \'../ui/routing/site.ts\';'],
  ['viewer-knows-no-machine-and-no-vue', 'src/viewer/broken.ts', 'import \'vue\';'],
  ['viewer-knows-no-machine-and-no-vue', 'src/viewer/broken.ts', 'import \'../ui/routing/site.ts\';'],
  ['a-machine-is-data', 'src/machines/one/broken.ts', 'import \'../../ui/routing/site.ts\';'],
  ['only-the-catalogue-names-a-machine', 'src/ui/broken.ts', 'import \'../machines/one/index.ts\';'],
  ['every-page-only-carries-cards', 'src/machines/catalogue.ts', 'import \'./one/index.ts\';'],
  ['every-page-only-carries-cards', 'src/machines/one/card.ts', 'import \'./index.ts\';'],
  ['modelling-knows-no-machine', 'src/modelling/broken.ts', 'import \'../sources.ts\';'],
  ['the-text-of-a-machine-stands-alone', 'src/ui/machine/article/broken.ts', 'import \'../stage/use-drive.ts\';'],
  ['the-view-does-not-reach-into-the-text', 'src/ui/machine/stage/broken.ts', 'import \'../article/PartList.vue\';'],
  ['shapes-stay-out-of-the-browser', 'src/ui/broken.ts', 'import \'../modelling/solid.ts\';'],
])('%s refuses %s with %s', (rule, file, code) => {
  repository.write('src/machines/one/index.ts', 'export const one = 1;\n');
  repository.write(file, `${code}\n`);

  const { code: status, message } = checkArchitecture();

  expect(status).not.toBe(0);
  expect(message).toContain(rule);
});

test('a machine cannot import another machine', () => {
  repository.write('src/machines/one/parts.ts', 'export const parts = [];\n');
  repository.write('src/machines/two/parts.ts', 'import \'../one/parts.ts\';\n');

  expect(checkArchitecture().message).toContain('a-machine-is-data');
});
