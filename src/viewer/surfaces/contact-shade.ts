import { DataTexture, Vector2, type PerspectiveCamera, type Scene, type Texture, type WebGLRenderer } from 'three';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';

/** What is seen through is drawn on this layer: it must not darken what stands behind it. */
export const FADED_LAYER = 1;

/** One white pixel: every hollow is as open as the rest. */
const NO_SHADE = new DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
NO_SHADE.needsUpdate = true;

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

  /** @param width of the canvas in the page, in pixels */
  resize(width: number, height: number): void {
    // Shade is soft: one value per CSS pixel is enough, whatever the screen
    this.#pass.setSize(width, height);
  }

  /** @param radius how far a face darkens its neighbours, in millimetres */
  set reach(radius: number) {
    this.#pass.updateGtaoMaterial({ radius, distanceExponent: 1.4, thickness: radius, scale: 1.25, samples: 16 });
    this.#pass.updatePdMaterial({ radius: 6, samples: 12 });
  }

  /** @param wanted false leaves the image without shade, which costs nothing */
  measure(renderer: WebGLRenderer, wanted: boolean): void {
    renderer.getDrawingBufferSize(this.uniforms.shadeSize.value);
    this.uniforms.shadeMap.value = wanted ? this.#pass.gtaoMap : NO_SHADE;
    if (!wanted) return;
    this.#camera.layers.disable(FADED_LAYER);
    this.#pass.setSize(this.#pass.width, this.#pass.height);
    this.#pass.render(renderer, this.#pass.pdRenderTarget, this.#pass.gtaoRenderTarget, 0, false);
    this.#camera.layers.enable(FADED_LAYER);
    renderer.setRenderTarget(null);
  }

  dispose(): void {
    this.#pass.dispose();
  }
}
