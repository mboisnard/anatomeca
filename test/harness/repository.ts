import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '../..');
const COPIED = ['.agents', '.browserslistrc', '.dependency-cruiser.js', '.githooks', 'eslint.config.js', 'knip.json', 'package.json', 'size-limit.config.ts', 'src', 'stylelint.config.js', 'tsconfig.json'];

export interface Outcome {
  code: number | null;
  message: string;
}

/** A throwaway copy of the project, in which a guardrail can be broken on purpose. */
export class Repository {
  readonly path = mkdtempSync(join(tmpdir(), 'anatomeca-'));

  constructor() {
    for (const name of COPIED) cpSync(join(ROOT, name), join(this.path, name), { recursive: true });
    mkdirSync(join(this.path, 'test'));
    symlinkSync(join(ROOT, 'node_modules'), join(this.path, 'node_modules'));
    writeFileSync(join(this.path, '.gitignore'), 'node_modules\n');

    this.run('git', ['init', '--quiet', '--initial-branch', 'master']);
    this.run('git', ['add', '.']);
    this.run('git', ['-c', 'user.name=test', '-c', 'user.email=test@example.org', 'commit', '--quiet', '-m', 'start']);
  }

  write(file: string, content: string): string {
    const path = join(this.path, file);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, content);
    return path;
  }

  run(command: string, args: readonly string[], input = ''): Outcome {
    // The variables git sets while it runs a hook would point these commands at the real repository
    const environment = Object.entries(process.env).filter(([name]) => !name.startsWith('GIT_'));
    const { status, stdout, stderr } = spawnSync(command, args, {
      cwd: this.path,
      input,
      encoding: 'utf8',
      env: Object.fromEntries(environment),
    });
    return { code: status, message: stdout + stderr };
  }

  remove(): void {
    rmSync(this.path, { recursive: true, force: true });
  }
}
