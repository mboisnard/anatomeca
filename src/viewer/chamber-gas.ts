import { Color, DoubleSide, LatheGeometry, Mesh, MeshBasicMaterial, Vector2, type Object3D } from 'three';
import { TONES, type MachineState, type Phases, type Tone } from '../core/machine.ts';
import { FADED_LAYER } from './contact-shade.ts';
import { toMatrix } from './placement.ts';

/** Radius 1 and height 1, standing on y = 0: the machine says how to stretch it. */
const OUTLINE = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([radius, height]) => new Vector2(radius, height));
const OPACITY: Readonly<Record<Tone, number>> = { fresh: 0.35, squeezed: 0.5, burning: 0.85, spent: 0.35 };

/** What fills each chamber, in the colour of its phase. It only shows through the casings. */
export class ChamberGas {
  readonly meshes: readonly Object3D[];
  readonly #phases: Phases;
  readonly #fills: readonly Mesh<LatheGeometry, MeshBasicMaterial>[];
  readonly #colors: Readonly<Record<Tone, Color>>;

  /** @param canvas where the style sheet gives the colour of each tone */
  constructor(phases: Phases, canvas: HTMLCanvasElement) {
    const style = getComputedStyle(canvas);
    this.#phases = phases;
    this.#colors = Object.fromEntries(TONES.map((tone) => (
      [tone, new Color(style.getPropertyValue(`--tone-${tone}`).trim())]))) as Record<Tone, Color>;
    this.#fills = phases.chambers.map(() => {
      const material = new MeshBasicMaterial({
        transparent: true,
        depthWrite: false,
        side: DoubleSide,
        toneMapped: false,
      });
      const fill = new Mesh(new LatheGeometry(OUTLINE, 40), material);
      fill.matrixAutoUpdate = false;
      fill.layers.set(FADED_LAYER);
      return fill;
    });
    this.meshes = this.#fills;
  }

  show(state: MachineState, visible: boolean): void {
    this.#fills.forEach((fill, i) => {
      const chamber = this.#phases.chambers[i];
      const tone = chamber && this.#phases.kinds[chamber.phaseAt(state)]?.tone;
      fill.visible = visible && tone !== undefined;
      if (!chamber || !tone) return;
      fill.matrix.copy(toMatrix(chamber.fillAt(state)));
      fill.material.color.copy(this.#colors[tone]);
      fill.material.opacity = OPACITY[tone];
    });
  }

  dispose(): void {
    for (const { geometry, material } of this.#fills) {
      geometry.dispose();
      material.dispose();
    }
  }
}
