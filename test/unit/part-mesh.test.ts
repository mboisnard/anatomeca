import { BoxGeometry, Matrix4, Mesh, Texture, Vector2, Vector3 } from 'three';
import { expect, test } from 'vitest';
import type { Part } from '../../src/core/machine.ts';
import { PartMesh } from '../../src/viewer/part-mesh.ts';

const CITATION = { source: 'any', page: 'p. 1' };
const SHADE = { shadeMap: { value: new Texture() }, shadeSize: { value: new Vector2() } };
const PLACES = [{ position: [0, 10, 0] }, { position: [0, -10, 0] }] as const;

function partThatGoes(explode: Part['explode']): PartMesh {
  const part: Part = {
    group: 'any',
    roleCitations: [CITATION],
    facts: [],
    furtherReading: CITATION,
    material: 'steel',
    explode,
  };
  return new PartMesh(part, new Mesh(new BoxGeometry()), { copies: PLACES.length, hatch: 1, shade: SHADE });
}

function heights({ meshes: [mesh] }: PartMesh): number[] {
  return PLACES.map((_, copy) => {
    const matrix = new Matrix4();
    mesh?.getMatrixAt(copy, matrix);
    return new Vector3().setFromMatrixPosition(matrix).y;
  });
}

test('the copies of a part leave the machine together', () => {
  const part = partThatGoes([0, 100, 0]);

  part.place(PLACES, 0.5);

  expect(heights(part)).toEqual([60, 40]);
});

test('each copy leaves the machine its own way when the part says so', () => {
  const part = partThatGoes([[0, 100, 0], [0, -100, 0]]);

  part.place(PLACES, 0.5);

  expect(heights(part)).toEqual([60, -60]);
});
