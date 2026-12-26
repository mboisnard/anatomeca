import { InstancedMesh, Matrix4, Vector3, type Mesh, type MeshStandardMaterial, type Object3D } from 'three';
import type { Part, Placement } from '../core/machine.ts';
import { FADED_LAYER, type Shade } from './contact-shade.ts';
import { createMaterial, isMaterial } from './materials.ts';
import { toMatrix } from './placement.ts';

const SELECTED = 0x1c3fd0;
const TRANSPARENT = 0.13;
const AT_REST: Placement = {};

type PieceMesh = InstancedMesh<Mesh['geometry'], MeshStandardMaterial>;

/** One part of the machine, drawn as many times as the machine holds copies of it. */
export class PartMesh {
  /** One mesh for each material of the part. */
  readonly meshes: readonly PieceMesh[];
  readonly #part: Part;
  /** The file stores small whole numbers: this brings them back to millimetres. */
  readonly #toMillimetres: Matrix4;
  #faded = false;

  constructor(part: Part, model: Object3D, copies: number, shade: Shade) {
    const pieces = [model, ...model.children].filter(isMesh);
    if (pieces.length === 0) throw new Error(`The model of ${part.name.en} is empty`);
    this.#part = part;
    this.#toMillimetres = model.matrixWorld.clone();
    this.meshes = pieces.map(({ geometry, material }) => {
      const name = Array.isArray(material) ? '' : material.name;
      const finish = createMaterial(isMaterial(name) ? name : part.material, this.#toMillimetres, shade);
      const mesh = new InstancedMesh(geometry, finish, copies);
      mesh.frustumCulled = false;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      return mesh;
    });
  }

  /** @param explosion 0 when the machine is assembled, 1 when it is pulled apart */
  place(placements: Placement | readonly Placement[] = AT_REST, explosion: number): void {
    const { x, y, z } = new Vector3(...this.#part.explode).multiplyScalar(explosion);
    const moved = new Matrix4().makeTranslation(x, y, z);
    const copies = isList(placements) ? placements : [placements];
    const matrices = copies.map((placement) => (
      toMatrix(placement).multiply(this.#toMillimetres).premultiply(moved)));
    for (const mesh of this.meshes) {
      matrices.forEach((matrix, i) => {
        mesh.setMatrixAt(i, matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
      // Three.js would keep the bounds of the first position, and miss the clicks on the others
      mesh.boundingSphere = null;
      mesh.boundingBox = null;
    }
  }

  set selected(selected: boolean) {
    for (const { material } of this.meshes) {
      material.emissive.setHex(selected ? SELECTED : 0);
      material.emissiveIntensity = 0.55;
    }
  }

  /** Only the casings fade: they are what hides the others. */
  set seenThrough(seenThrough: boolean) {
    const faded = seenThrough && this.#part.casing === true;
    if (faded === this.#faded) return;
    this.#faded = faded;
    for (const mesh of this.meshes) {
      mesh.material.transparent = faded;
      mesh.material.opacity = faded ? TRANSPARENT : 1;
      mesh.material.depthWrite = !faded;
      mesh.material.needsUpdate = true;
      mesh.castShadow = !faded;
      mesh.layers.set(faded ? FADED_LAYER : 0);
      mesh.renderOrder = faded ? 1 : 0;
    }
  }

  /** A faded casing lets the clicks through to what it shows. */
  get pickable(): boolean {
    return !this.#faded;
  }

  dispose(): void {
    for (const mesh of this.meshes) {
      mesh.geometry.dispose();
      mesh.material.dispose();
      mesh.dispose();
    }
  }
}

function isMesh(object: Object3D): object is Mesh {
  return 'isMesh' in object;
}

function isList(placements: Placement | readonly Placement[]): placements is readonly Placement[] {
  return Array.isArray(placements);
}
