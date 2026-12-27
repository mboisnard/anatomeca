import {
  DoubleSide,
  FrontSide,
  InstancedMesh,
  Matrix4,
  Vector3,
  type Mesh,
  type MeshStandardMaterial,
  type Object3D,
  type Plane,
} from 'three';
import type { Part, Placement } from '../core/machine.ts';
import type { Vector } from '../core/vector.ts';
import { toMatrix } from './placement.ts';
import { FADED_LAYER, type Shade } from './surfaces/contact-shade.ts';
import { createMaterial, isMaterial } from './surfaces/materials.ts';

const TRANSPARENT = 0.08;
const AT_REST: Placement = {};

type PieceMesh = InstancedMesh<Mesh['geometry'], MeshStandardMaterial>;

interface Drawing {
  copies: number;
  /** The direction of its hatching once sawn, 1 or -1. */
  hatch: number;
  shade: Shade;
}

/** One part of the machine, drawn as many times as the machine holds copies of it. */
export class PartMesh {
  /** One mesh for each material of the part. */
  readonly meshes: readonly PieceMesh[];
  readonly #part: Part;
  /** The file stores small whole numbers: this brings them back to millimetres. */
  readonly #toMillimetres: Matrix4;
  #faded = false;
  #cut: Plane | null = null;

  constructor(part: Part, model: Object3D, { copies, hatch, shade }: Drawing) {
    const pieces = [model, ...model.children].filter(isMesh);
    if (pieces.length === 0) throw new Error('The model of a part is empty');
    this.#part = part;
    this.#toMillimetres = model.matrixWorld.clone();
    this.meshes = pieces.map(({ geometry, material }) => {
      const name = Array.isArray(material) ? '' : material.name;
      const finish = createMaterial(isMaterial(name) ? name : part.material, {
        hatch,
        toMillimetres: this.#toMillimetres,
        shade,
      });
      const mesh = new InstancedMesh(geometry, finish, copies);
      mesh.frustumCulled = false;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      return mesh;
    });
  }

  /** @param explosion 0 when the machine is assembled, 1 when it is pulled apart */
  place(placements: Placement | readonly Placement[] = AT_REST, explosion: number): void {
    const copies = isList(placements) ? placements : [placements];
    const matrices = copies.map((placement, copy) => {
      const { x, y, z } = this.shift(explosion, copy);
      return toMatrix(placement).multiply(this.#toMillimetres).premultiply(new Matrix4().makeTranslation(x, y, z));
    });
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

  /** How far a copy has gone from its place in the machine. */
  shift(explosion: number, copy = 0): Vector3 {
    const { explode } = this.#part;
    const direction = isEach(explode) ? explode[copy] ?? [0, 0, 0] : explode;
    return new Vector3(...direction).multiplyScalar(explosion);
  }

  /** Nearly transparent, for what would hide the others. */
  set faded(faded: boolean) {
    if (faded === this.#faded) return;
    this.#faded = faded;
    for (const mesh of this.meshes) {
      mesh.material.transparent = faded;
      mesh.material.opacity = faded ? TRANSPARENT : 1;
      mesh.material.depthWrite = !faded;
      mesh.material.needsUpdate = true;
      mesh.castShadow = !faded;
      mesh.renderOrder = faded ? 1 : 0;
    }
    this.#sortLayers();
  }

  /** @param plane keeps what is on its positive side, or null for the whole part */
  set cut(plane: Plane | null) {
    if (plane === this.#cut) return;
    const opens = (plane === null) !== (this.#cut === null);
    this.#cut = plane;
    for (const { material } of this.meshes) {
      material.clippingPlanes = plane && [plane];
      material.clipShadows = true;
      material.side = plane ? DoubleSide : FrontSide;
      if (opens) material.needsUpdate = true;
    }
    this.#sortLayers();
  }

  /** Where the part was sawn away, nothing is left to click. */
  holds(point: Vector3): boolean {
    return !this.#cut || this.#cut.distanceToPoint(point) >= 0;
  }

  /** The contact shade knows neither glass nor saw: such a part would darken what now shows behind it. */
  #sortLayers(): void {
    for (const mesh of this.meshes) mesh.layers.set(this.#faded || this.#cut ? FADED_LAYER : 0);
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

function isEach(explode: Part['explode']): explode is readonly Vector[] {
  return Array.isArray(explode[0]);
}

function isList(placements: Placement | readonly Placement[]): placements is readonly Placement[] {
  return Array.isArray(placements);
}
