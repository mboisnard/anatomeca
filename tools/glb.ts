import { Document, NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { meshopt } from '@gltf-transform/functions';
import { MeshoptEncoder } from 'meshoptimizer';
import { BufferAttribute, BufferGeometry } from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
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
    const { position, normal, index } = toArrays(solid);
    const primitive = document.createPrimitive()
      .setAttribute('POSITION', document.createAccessor().setType('VEC3').setArray(position).setBuffer(buffer))
      .setAttribute('NORMAL', document.createAccessor().setType('VEC3').setArray(normal).setBuffer(buffer))
      .setIndices(document.createAccessor().setType('SCALAR').setArray(index).setBuffer(buffer));
    scene.addChild(document.createNode(part).setMesh(document.createMesh(part).addPrimitive(primitive)));
  }

  await MeshoptEncoder.ready;
  await document.transform(meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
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

function toArrays(solid: Solid): Arrays {
  const { numProp, vertProperties, triVerts } = solid.getMesh();
  if (numProp !== 3) throw new Error('A solid has positions only');

  const corners = new BufferGeometry()
    .setAttribute('position', new BufferAttribute(vertProperties, 3))
    .setIndex(new BufferAttribute(triVerts, 1))
    .toNonIndexed()
    .setAttribute('normal', new BufferAttribute(creasedNormals(vertProperties, triVerts, CREASE), 3));
  const { attributes, index } = mergeVertices(corners, 1e-3);
  return {
    position: Float32Array.from(attributes.position?.array ?? []),
    normal: Float32Array.from(attributes.normal?.array ?? []),
    index: Uint32Array.from(index?.array ?? []),
  };
}
