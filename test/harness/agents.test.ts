import { accessSync, constants, existsSync, readdirSync, readFileSync, realpathSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { expect, test } from 'vitest';

const ROOT = resolve(import.meta.dirname, '../..');

function read(file: string): string {
  return readFileSync(join(ROOT, file), 'utf8');
}

function documentsOf(folder: string): string[] {
  return readdirSync(join(ROOT, '.agents', folder), { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.md'))
    .map((file) => join('.agents', folder, file));
}

test('Claude Code reads the same skills and agents as any other tool', () => {
  for (const folder of ['skills', 'agents']) {
    expect(realpathSync(join(ROOT, '.claude', folder))).toBe(realpathSync(join(ROOT, '.agents', folder)));
  }
});

test('nothing hides AGENTS.md from Claude Code', () => {
  expect(['CLAUDE.md', 'CLAUDE.local.md', '.claude/CLAUDE.md'].filter((file) => existsSync(join(ROOT, file)))).toEqual([]);
});

test('AGENTS.md stays short enough to be read at each session', () => {
  expect(read('AGENTS.md').split('\n').length).toBeLessThan(100);
});

test('each hook that Claude Code calls exists and can run', () => {
  const hooks = [...read('.claude/settings.json').matchAll(/\.agents\/hooks\/[\w-]+/g)].map(([hook]) => hook);

  expect(hooks.length).toBeGreaterThan(0);
  for (const hook of hooks) accessSync(join(ROOT, hook), constants.X_OK);
});

test.each([...documentsOf('skills'), ...documentsOf('agents')])('%s says its name and when to use it', (file) => {
  expect(read(file)).toMatch(/^---\nname: [a-z-]+\ndescription: .{40,}\n/);
});

test('each command that the instructions give exists', () => {
  const { scripts } = JSON.parse(read('package.json')) as { scripts: Record<string, string> };
  const instructions = ['AGENTS.md', 'README.md', ...documentsOf('skills'), ...documentsOf('agents')].map(read).join('\n');
  const commands = [...instructions.matchAll(/node --run ([\w:]+)/g)].map(([, command]) => command);

  expect(commands.filter((command) => command !== undefined && !(command in scripts))).toEqual([]);
});
