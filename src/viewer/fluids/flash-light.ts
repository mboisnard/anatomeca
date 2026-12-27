import { AdditiveBlending, CanvasTexture, Sprite, SpriteMaterial, type Color } from 'three';
import type { MachineState } from '../../core/state.ts';
import type { Flash } from '../../core/story.ts';
import { FADED_LAYER } from '../surfaces/contact-shade.ts';

const TEXTURE_SIZE = 128;

/** A glow that faces the camera, such as a spark. */
export class FlashLight {
  readonly sprite: Sprite;
  readonly #flash: Flash;

  constructor(flash: Flash, color: Color) {
    this.#flash = flash;
    this.sprite = new Sprite(new SpriteMaterial({
      map: createGlow(color),
      blending: AdditiveBlending,
      depthTest: false,
      toneMapped: false,
    }));
    this.sprite.position.set(...flash.position);
    this.sprite.layers.set(FADED_LAYER);
    this.sprite.renderOrder = 2;
  }

  show(state: MachineState, visible: boolean): void {
    const brightness = this.#flash.brightnessAt(state);
    this.sprite.visible = visible && brightness > 0;
    this.sprite.scale.setScalar(this.#flash.radius * 2 * (0.5 + brightness / 2));
    this.sprite.material.opacity = brightness;
  }

  dispose(): void {
    this.sprite.material.map?.dispose();
    this.sprite.material.dispose();
  }
}

/** White in the middle, then the colour of the flame, then nothing. */
function createGlow(color: Color): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = TEXTURE_SIZE;
  canvas.height = TEXTURE_SIZE;
  const context = canvas.getContext('2d');
  const middle = TEXTURE_SIZE / 2;
  const gradient = context?.createRadialGradient(middle, middle, 0, middle, middle, middle);
  if (context && gradient) {
    const flame = color.getStyle();
    gradient.addColorStop(0, 'white');
    gradient.addColorStop(0.18, 'white');
    gradient.addColorStop(0.35, flame);
    gradient.addColorStop(1, 'transparent');
    context.fillStyle = gradient;
    context.fillRect(0, 0, TEXTURE_SIZE, TEXTURE_SIZE);
  }
  return new CanvasTexture(canvas);
}
