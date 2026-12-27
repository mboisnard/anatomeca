import {
  DirectionalLight,
  NeutralToneMapping,
  PCFShadowMap,
  PMREMGenerator,
  Scene,
  Vector3,
  WebGLRenderer,
  type Sphere,
  type WebGLRenderTarget,
} from 'three';
import { Viewpoint } from './camera/viewpoint.ts';
import { ImagePacer } from './pace/image-pacer.ts';
import { ContactShade, type Shade } from './surfaces/contact-shade.ts';
import { createStudio } from './surfaces/studio.ts';

/** Past this, a phone draws more pixels than the eye sees. */
const MAX_PIXEL_RATIO = 2;
const LIGHT_PIXEL_RATIO = 0.75;
/** How far a face darkens its neighbours, compared to the size of the machine. */
const SHADE_REACH = 0.09;

/** The canvas and its light. Puts together who looks, from where, and when an image is drawn. */
export class Stage {
  readonly scene = new Scene();
  readonly canvas: HTMLCanvasElement;
  readonly viewpoint: Viewpoint;
  readonly #renderer: WebGLRenderer;
  readonly #pacer: ImagePacer;
  readonly #shade: ContactShade;
  readonly #light = new DirectionalLight(0xfff6ea, 1.7);
  readonly #reflections: WebGLRenderTarget;
  readonly #resizing: ResizeObserver;
  /** Something moved since the shadows were computed. Turning around the machine does not change them. */
  #shadowsAreLate = true;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.#renderer = createRenderer(canvas);
    this.#pacer = new ImagePacer(contextOf(this.#renderer), this.#render);
    this.viewpoint = new Viewpoint(canvas, this.#pacer.draw);
    this.#shade = new ContactShade(this.scene, this.viewpoint.camera);
    this.#reflections = createReflections(this.#renderer);
    this.scene.environment = this.#reflections.texture;
    this.scene.environmentIntensity = 1.2;

    this.#light.castShadow = true;
    this.#light.shadow.mapSize.set(2048, 2048);
    this.#light.shadow.normalBias = 1;
    this.#light.shadow.radius = 5;
    this.scene.add(this.#light, this.#light.target);

    this.#resizing = new ResizeObserver(this.#fitCanvas);
    this.#resizing.observe(canvas);
  }

  /** Asks for one image of a scene that changed. Nothing is ever drawn otherwise. */
  draw(): void {
    this.#shadowsAreLate = true;
    this.#pacer.draw();
  }

  /** Lights a machine that fits in this sphere. */
  light({ center, radius }: Sphere): void {
    this.#light.target.position.copy(center);
    this.#light.position.copy(center).add(new Vector3(-0.5, 1.6, 1.1).multiplyScalar(radius * 2));
    Object.assign(this.#light.shadow.camera, {
      left: -radius,
      right: radius,
      top: radius,
      bottom: -radius,
      near: radius,
      far: radius * 7,
    });
    this.#light.shadow.camera.updateProjectionMatrix();
    this.#shade.reach = radius * SHADE_REACH;
  }

  /** What the materials need to darken the hollows. */
  get shade(): Shade {
    return this.#shade.uniforms;
  }

  dispose(): void {
    this.#pacer.stop();
    this.#resizing.disconnect();
    this.viewpoint.dispose();
    this.#reflections.dispose();
    this.#light.dispose();
    this.#shade.dispose();
    this.#renderer.dispose();
    // Otherwise the graphics card keeps it all until the browser collects the canvas
    this.#renderer.forceContextLoss();
  }

  /** @param light fewer pixels, no contact shade and late shadows, for a device that cannot follow */
  readonly #render = (light: boolean): void => {
    const pixelRatio = light ? LIGHT_PIXEL_RATIO : fullPixelRatio();
    if (pixelRatio !== this.#renderer.getPixelRatio()) this.#renderer.setPixelRatio(pixelRatio);
    if (this.#shadowsAreLate && !light) {
      this.#renderer.shadowMap.needsUpdate = true;
      this.#shadowsAreLate = false;
    }
    this.#shade.measure(this.#renderer, !light);
    this.#renderer.render(this.scene, this.viewpoint.camera);
  };

  readonly #fitCanvas = (): void => {
    const { clientWidth, clientHeight } = this.canvas;
    if (!clientWidth || !clientHeight) return;
    this.#renderer.setSize(clientWidth, clientHeight, false);
    this.#shade.resize(clientWidth, clientHeight);
    this.viewpoint.fit(clientWidth, clientHeight);
    this.#pacer.draw();
  };
}

function fullPixelRatio(): number {
  return Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO);
}

function createRenderer(canvas: HTMLCanvasElement): WebGLRenderer {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(fullPixelRatio());
  renderer.toneMapping = NeutralToneMapping;
  renderer.localClippingEnabled = true;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  return renderer;
}

function contextOf(renderer: WebGLRenderer): WebGL2RenderingContext {
  const context = renderer.getContext();
  if (!(context instanceof WebGL2RenderingContext)) throw new Error('The view needs WebGL 2');
  return context;
}

function createReflections(renderer: WebGLRenderer): WebGLRenderTarget {
  const generator = new PMREMGenerator(renderer);
  const reflections = generator.fromScene(createStudio(), 0.02);
  generator.dispose();
  return reflections;
}
