import { CatmullRomCurve3, InstancedMesh, Matrix4, MeshBasicMaterial, SphereGeometry, Vector3, type Color } from 'three';
import type { MachineState } from '../../core/state.ts';
import type { Flow } from '../../core/story.ts';
import { FADED_LAYER } from '../surfaces/contact-shade.ts';

const DROPS = 60;
/** How many times a drop goes along the whole path while the machine turns once. */
const LAPS_PER_TURN = 2;
/** Spreads the drops evenly without ever lining them up. */
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

/** Drops that follow the path of a fluid. They only depend on the angle: they slow down and stop with the machine. */
export class FlowStream {
  readonly mesh: InstancedMesh<SphereGeometry, MeshBasicMaterial>;
  readonly #flow: Flow;
  readonly #path: CatmullRomCurve3;

  constructor(flow: Flow, color: Color) {
    this.#flow = flow;
    this.#path = new CatmullRomCurve3(flow.path.map((point) => new Vector3(...point)));
    const material = new MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      toneMapped: false,
    });
    this.mesh = new InstancedMesh(new SphereGeometry(1, 10, 8), material, DROPS);
    this.mesh.frustumCulled = false;
    this.mesh.layers.set(FADED_LAYER);
  }

  show(state: MachineState, visible: boolean): void {
    const amount = this.#flow.amountAt(state);
    this.mesh.visible = visible && amount > 0;
    if (!this.mesh.visible) return;
    const progress = (state.driveAngle / (2 * Math.PI)) * LAPS_PER_TURN;
    for (let drop = 0; drop < DROPS; drop++) this.mesh.setMatrixAt(drop, this.#dropAt(drop, progress, amount));
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
    this.mesh.dispose();
  }

  #dropAt(drop: number, progress: number, amount: number): Matrix4 {
    const along = (drop / DROPS + progress) % 1;
    const around = drop * GOLDEN_ANGLE;
    const away = this.#flow.radius * Math.sqrt(((drop * 7) % DROPS) / DROPS);
    const position = this.#path.getPointAt(along)
      .add(new Vector3(Math.cos(around) * away, Math.sin(around) * away, Math.sin(around * 2) * away));
    // They fade in and out at the ends, instead of appearing at once
    const size = this.#flow.radius * 0.34 * Math.sqrt(amount) * Math.min(1, along * 6, (1 - along) * 6);
    return new Matrix4().makeScale(size, size, size).setPosition(position);
  }
}
