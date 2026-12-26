import { afterEach, beforeEach, expect, test } from 'vitest';
import { Repository, type Outcome } from './repository.ts';

let repository: Repository;

beforeEach(() => {
  repository = new Repository();
});

afterEach(() => {
  repository.remove();
});

function stop(): Outcome {
  return repository.run('.hooks/claude/check-at-stop', [], JSON.stringify({ cwd: repository.path }));
}

function editOf(file: string): Outcome {
  return repository.run('.hooks/claude/lint-after-edit', [], JSON.stringify({ tool_input: { file_path: file } }));
}

/** `check` runs the tests, this one included: the hook is what is tested here, not the commands behind it. */
function replaceCheckBy(command: string): void {
  repository.write('package.json', JSON.stringify({ type: 'module', scripts: { check: command } }));
}

test('an agent cannot stop on a change that check refuses, and is told once', () => {
  replaceCheckBy('echo broken layer && exit 1');

  expect(stop()).toEqual({ code: 2, message: expect.stringContaining('broken layer') as string });
  expect(stop()).toMatchObject({ code: 0 });

  repository.write('src/core/other.ts', 'export {};\n');
  expect(stop()).toMatchObject({ code: 2 });
});

test('an agent stops freely when check passes, or when nothing but a document changed', () => {
  repository.write('README.md', 'A text\n');
  expect(stop()).toMatchObject({ code: 0 });

  replaceCheckBy('exit 0');
  expect(stop()).toMatchObject({ code: 0 });
});

test('an edit is fixed when a linter can, and handed back when it cannot', () => {
  expect(editOf(repository.write('src/core/fine.ts', 'export const fine = "yes"\n'))).toMatchObject({ code: 0 });

  const refused = editOf(repository.write('src/core/any.ts', 'export const loose: any = 1;\n'));
  expect(refused).toEqual({ code: 2, message: expect.stringContaining('no-explicit-any') as string });

  const rawColor = editOf(repository.write('src/ui/styles/raw.css', 'p {\n  color: #123456;\n}\n'));
  expect(rawColor).toEqual({ code: 2, message: expect.stringContaining('tokens.css') as string });
});

test('nobody pushes to master', () => {
  const push = repository.run('.hooks/git/pre-push', [], 'refs/heads/x abc refs/heads/master def\n');

  expect(push).toEqual({ code: 1, message: expect.stringContaining('pull request') as string });
});
