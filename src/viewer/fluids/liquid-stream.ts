import {
  CatmullRomCurve3,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  SphereGeometry,
  Vector3,
  type Color,
} from 'three';
import type { Placement } from '../../core/machine.ts';
import type { MachineState } from '../../core/state.ts';
import type { Flow } from '../../core/story.ts';
import { toMatrix } from '../placement.ts';
import { FADED_LAYER } from '../surfaces/contact-shade.ts';

/** From one drop to the next, in millimetres. */
const SPACING = 16;
/** How many of these a drop goes forward in a turn. A whole number, so that a turn ends as it started. */
const SPACINGS_PER_TURN = 5;
/** Of a drop, compared to its passage. */
const FILLING = 0.8;

/** Drops that fill a passage and follow each other, at the same speed in all the passages of a machine. */
export class LiquidStream {
  readonly mesh: InstancedMesh<SphereGeometry, MeshBasicMaterial>;
  readonly #flow: Flow;
  readonly #path: CatmullRomCurve3;

  constructor(flow: Flow, color: Color) {
    this.#flow = flow;
    this.#path = new CatmullRomCurve3(flow.path.map((point) => new Vector3(...point)), false, 'centripetal');
    const material = new MeshBasicMaterial({ color, transparent: true, depthWrite: false, toneMapped: false });
    const drops = Math.max(1, Math.round(this.#path.getLength() / SPACING));
    this.mesh = new InstancedMesh(new SphereGeometry(1, 12, 8), material, drops);
    this.mesh.frustumCulled = false;
    this.mesh.matrixAutoUpdate = false;
    this.mesh.layers.set(FADED_LAYER);
  }

  /** @param carrier where the part that carries it is */
  show(state: MachineState, visible: boolean, carrier: Placement = {}): void {
    const amount = this.#flow.amountAt(state);
    this.mesh.visible = visible && amount > 0;
    if (!this.mesh.visible) return;
    this.mesh.matrix.copy(toMatrix(carrier));
    const { count } = this.mesh;
    const progress = (state.driveAngle / (2 * Math.PI)) * SPACINGS_PER_TURN;
    for (let drop = 0; drop < count; drop++) {
      const along = ((drop + progress) % count) / count;
      // They grow and shrink over one spacing at the ends, instead of appearing at once
      const size = this.#flow.radius * FILLING * Math.sqrt(amount) * Math.min(1, along * count, (1 - along) * count);
      this.mesh.setMatrixAt(
        drop,
        new Matrix4().makeScale(size, size, size).setPosition(this.#path.getPointAt(along)),
      );
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
    this.mesh.dispose();
  }
}
