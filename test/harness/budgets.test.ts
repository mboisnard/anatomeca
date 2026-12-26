import { randomBytes } from 'node:crypto';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { Repository, type Outcome } from './repository.ts';

let repository: Repository;

beforeEach(() => {
  repository = new Repository();
  repository.write('dist/assets/app-12345678.js', '');
  repository.write('dist/assets/machine-view-12345678.js', '');
});

afterEach(() => {
  repository.remove();
});

function checkSizes(): Outcome {
  return repository.run('node', ['--run', 'size']);
}

/** Random, so that gzip cannot make it smaller than its bytes. */
function writeMachine(name: string, bytes: number): void {
  repository.write(`dist/assets/machine-data-${name}-12345678.js`, randomBytes(bytes).toString('hex'));
}

test('each machine has a budget of its own', () => {
  writeMachine('light', 20_000);
  writeMachine('other', 20_000);
  expect(checkSizes()).toMatchObject({ code: 0 });

  writeMachine('heavy', 26_000);
  const { code, message } = checkSizes();

  expect(code).toBe(1);
  expect(message).toContain('machine-data-heavy');
});

test('a build whose machines cannot be found is refused', () => {
  const { code, message } = checkSizes();

  expect(code).toBe(1);
  expect(message).toContain('machine-data-*.js');
});
