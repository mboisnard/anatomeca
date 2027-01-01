import { globSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';

interface Written {
  name: string;
  machine: string;
  /** Its parameters and its body, without its name, its comments or its layout: a renamed copy is still a copy. */
  text: string;
}

const PRINTER = ts.createPrinter({ removeComments: true });

/** The functions that two machines or more hold word for word, by their names, in the order of the alphabet. */
export function copiesBetweenMachines(root: string): string[] {
  const written = globSync('src/machines/*/**/*.ts', { cwd: root }).flatMap((path) => functionsOf(root, path));
  const byText = Map.groupBy(written, ({ text }) => text);
  const copied = [...byText.values()].filter((same) => new Set(same.map(({ machine }) => machine)).size > 1);
  return [...new Set(copied.flatMap((same) => same.map(({ name }) => name)))].sort();
}

function functionsOf(root: string, path: string): Written[] {
  const file = ts.createSourceFile(path, readFileSync(join(root, path), 'utf8'), ts.ScriptTarget.Latest);
  const machine = path.split('/')[2] ?? '';
  return file.statements.filter(ts.isFunctionDeclaration).map(({ name, parameters, body }) => ({
    name: name?.text ?? '',
    machine,
    text: [...parameters, ...body ? [body] : []]
      .map((node) => PRINTER.printNode(ts.EmitHint.Unspecified, node, file)).join('\n'),
  }));
}
