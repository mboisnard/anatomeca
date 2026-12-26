import { Document, NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { meshopt } from '@gltf-transform/functions';
import { MeshoptEncoder } from 'meshoptimizer';
import { BufferAttribute, BufferGeometry } from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Material } from '../src/core/machine.ts';
import { trianglesByFinish } from '../src/modelling/finish.ts';
import type { Solid } from '../src/modelling/solid.ts';
import { creasedNormals } from './normals.ts';

/** Two faces that meet at a wider angle keep a sharp edge between them. */
const CREASE = Math.PI / 6;

/** One node per part, named after it, in a compressed binary file. */
export async function toGlb(solids: ReadonlyMap<string, Solid>): Promise<Uint8Array> {
  const document = new Document();
  const buffer = document.createBuffer();
  const scene = document.createScene();

  for (const [part, solid] of solids) {
    const mesh = document.createMesh(part);
    for (const [finish, { position, normal, index }] of toArrays(solid)) {
      const primitive = document.createPrimitive()
        .setAttribute('POSITION', document.createAccessor().setType('VEC3').setArray(position).setBuffer(buffer))
        .setAttribute('NORMAL', document.createAccessor().setType('VEC3').setArray(normal).setBuffer(buffer))
        .setIndices(document.createAccessor().setType('SCALAR').setArray(index).setBuffer(buffer));
      if (finish) primitive.setMaterial(document.createMaterial(finish));
      mesh.addPrimitive(primitive);
    }
    scene.addChild(document.createNode(part).setMesh(mesh));
  }

  await MeshoptEncoder.ready;
  await document.transform(meshopt({ encoder: MeshoptEncoder, level: 'high' }));
  return new NodeIO()
    .registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({ 'meshopt.encoder': MeshoptEncoder })
    .writeBinary(document);
}

interface Arrays {
  position: Float32Array<ArrayBuffer>;
  normal: Float32Array<ArrayBuffer>;
  index: Uint32Array<ArrayBuffer>;
}

/** The triangles of each material. The normals are those of the whole solid, so that no seam shows between two. */
function toArrays(solid: Solid): Map<Material | null, Arrays> {
  const { numProp, vertProperties, triVerts } = solid.getMesh();
  if (numProp !== 3) throw new Error('A solid has positions only');

  const normals = creasedNormals(vertProperties, triVerts, CREASE);
  return new Map([...trianglesByFinish(solid)].map(([finish, corners]) => {
    const position = corners.flatMap((corner) => [...pointAt(vertProperties, triVerts[corner] ?? 0)]);
    const normal = corners.flatMap((corner) => [...pointAt(normals, corner)]);
    const { attributes, index } = mergeVertices(new BufferGeometry()
      .setAttribute('position', new BufferAttribute(Float32Array.from(position), 3))
      .setAttribute('normal', new BufferAttribute(Float32Array.from(normal), 3)), 1e-3);
    return [finish, {
      position: Float32Array.from(attributes.position?.array ?? []),
      normal: Float32Array.from(attributes.normal?.array ?? []),
      index: Uint32Array.from(index?.array ?? []),
    }];
  }));
}

function pointAt(array: Float32Array, index: number): Float32Array {
  return array.subarray(index * 3, index * 3 + 3);
}
