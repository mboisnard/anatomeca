import { InstancedMesh, Matrix4, Vector3, type Mesh, type MeshStandardMaterial } from 'three';
import type { Part, Placement } from '../core/machine.ts';
import { FADED_LAYER, type Shade } from './contact-shade.ts';
import { createMaterial } from './materials.ts';
import { toMatrix } from './placement.ts';

const SELECTED = 0x1c3fd0;
const TRANSPARENT = 0.13;
const AT_REST: Placement = {};

/** One part of the machine, drawn as many times as the machine holds copies of it. */
export class PartMesh {
  readonly mesh: InstancedMesh;
  readonly #material: MeshStandardMaterial;
  readonly #part: Part;
  /** The file stores small whole numbers: this brings them back to millimetres. */
  readonly #toMillimetres: Matrix4;

  constructor(part: Part, model: Mesh, copies: number, shade: Shade) {
    this.#part = part;
    this.#toMillimetres = model.matrixWorld.clone();
    this.#material = createMaterial(part.material, this.#toMillimetres, shade);
    this.mesh = new InstancedMesh(model.geometry, this.#material, copies);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
  }

  /** @param explosion 0 when the machine is assembled, 1 when it is pulled apart */
  place(placements: Placement | readonly Placement[] = AT_REST, explosion: number): void {
    const { x, y, z } = new Vector3(...this.#part.explode).multiplyScalar(explosion);
    const moved = new Matrix4().makeTranslation(x, y, z);
    const copies = isList(placements) ? placements : [placements];
    copies.forEach((placement, i) => {
      this.mesh.setMatrixAt(i, toMatrix(placement).multiply(this.#toMillimetres).premultiply(moved));
    });
    this.mesh.instanceMatrix.needsUpdate = true;
    // Three.js would keep the bounds of the first position, and miss the clicks on the others
    this.mesh.boundingSphere = null;
    this.mesh.boundingBox = null;
  }

  set selected(selected: boolean) {
    this.#material.emissive.setHex(selected ? SELECTED : 0);
    this.#material.emissiveIntensity = 0.55;
  }

  /** Only the casings fade: they are what hides the others. */
  set seenThrough(seenThrough: boolean) {
    const faded = seenThrough && this.#part.casing === true;
    if (faded === this.#material.transparent) return;
    this.#material.transparent = faded;
    this.#material.opacity = faded ? TRANSPARENT : 1;
    this.#material.depthWrite = !faded;
    this.#material.needsUpdate = true;
    this.mesh.castShadow = !faded;
    this.mesh.layers.set(faded ? FADED_LAYER : 0);
    this.mesh.renderOrder = faded ? 1 : 0;
  }

  /** A faded casing lets the clicks through to what it shows. */
  get pickable(): boolean {
    return !this.#material.transparent;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.#material.dispose();
    this.mesh.dispose();
  }
}

function isList(placements: Placement | readonly Placement[]): placements is readonly Placement[] {
  return Array.isArray(placements);
}
