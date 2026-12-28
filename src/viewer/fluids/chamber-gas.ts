import { DoubleSide, LatheGeometry, Mesh, MeshBasicMaterial, Vector2, type Object3D } from 'three';
import type { Phases } from '../../core/machine.ts';
import type { MachineState } from '../../core/state.ts';
import type { Step, Tone } from '../../core/story.ts';
import { toMatrix } from '../placement.ts';
import { FADED_LAYER } from '../surfaces/contact-shade.ts';
import type { ToneColors } from './tones.ts';

/** Radius 1 and height 1, standing on y = 0: the machine says how to stretch it. */
const OUTLINE = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([radius, height]) => new Vector2(radius, height));
const OPACITY: Readonly<Record<Tone, number>> = {
  air: 0.2,
  fresh: 0.35,
  squeezed: 0.5,
  burning: 0.85,
  spent: 0.35,
  north: 0.85,
  south: 0.85,
};

/** What fills each chamber, in the colour of its phase. It only shows through the casings. */
export class ChamberGas {
  readonly meshes: readonly Object3D[];
  readonly #phases: Phases;
  readonly #fills: readonly Mesh<LatheGeometry, MeshBasicMaterial>[];
  readonly #colors: ToneColors;

  constructor(phases: Phases, colors: ToneColors) {
    this.#phases = phases;
    this.#colors = colors;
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

  /** @param step leaves out what belongs to a part that it lets fade */
  show(state: MachineState, visible: boolean, step?: Step): void {
    this.#fills.forEach((fill, i) => {
      const chamber = this.#phases.chambers[i];
      const tone = chamber && this.#phases.kinds[chamber.phaseAt(state)]?.tone;
      const faded = step && chamber?.within !== undefined && !step.parts.includes(chamber.within);
      fill.visible = visible && !faded && tone !== undefined;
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
