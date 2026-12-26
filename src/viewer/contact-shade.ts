import { Vector2, type PerspectiveCamera, type Scene, type Texture, type WebGLRenderer } from 'three';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';

/** What is seen through is drawn on this layer: it must not darken what stands behind it. */
export const FADED_LAYER = 1;

/** How much ambient light reaches each pixel, for the materials to read. */
export interface Shade {
  shadeMap: { value: Texture };
  shadeSize: { value: Vector2 };
}

/** Darkens the hollows and the places where two parts nearly touch. */
export class ContactShade {
  readonly uniforms: Shade;
  readonly #pass: GTAOPass;
  readonly #camera: PerspectiveCamera;

  constructor(scene: Scene, camera: PerspectiveCamera) {
    this.#camera = camera;
    this.#pass = new GTAOPass(scene, camera);
    this.#pass.output = GTAOPass.OUTPUT.Off;
    this.uniforms = { shadeMap: { value: this.#pass.gtaoMap }, shadeSize: { value: new Vector2(1, 1) } };
  }

  /** @param width of the image in pixels */
  resize(width: number, height: number, pixelRatio: number): void {
    // Shade is soft: one value per CSS pixel is enough, whatever the screen
    this.#pass.setSize(width, height);
    this.uniforms.shadeSize.value.set(width * pixelRatio, height * pixelRatio);
  }

  /** @param radius how far a face darkens its neighbours, in millimetres */
  set reach(radius: number) {
    this.#pass.updateGtaoMaterial({ radius, distanceExponent: 1.4, thickness: radius, scale: 1.25, samples: 16 });
    this.#pass.updatePdMaterial({ radius: 6, samples: 12 });
  }

  measure(renderer: WebGLRenderer): void {
    this.#camera.layers.disable(FADED_LAYER);
    this.#pass.setSize(this.#pass.width, this.#pass.height);
    this.#pass.render(renderer, null as never, null as never, 0, false);
    this.#camera.layers.enable(FADED_LAYER);
    renderer.setRenderTarget(null);
  }

  dispose(): void {
    this.#pass.dispose();
  }
}
