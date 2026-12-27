import {
  DirectionalLight,
  NeutralToneMapping,
  PCFShadowMap,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  Sphere,
  Spherical,
  Vector3,
  WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { ContactShade, type Shade } from './contact-shade.ts';
import { Effort } from './effort.ts';
import { glide } from './glide.ts';
import { ImageQueue } from './image-queue.ts';
import { createStudio } from './studio.ts';

const FIELD_OF_VIEW = 32;
/** A machine never fills its own sphere, so the camera comes a bit closer. */
const SNUG = 0.8;
const KEY_STEP = Math.PI / 24;
/** Three quarters, slightly from above: the belt end and the front of the machine. */
const FIRST_LOOK = new Vector3(-0.72, 0.42, 1);
/** Past this, a phone draws more pixels than the eye sees. */
const MAX_PIXEL_RATIO = 2;
const LIGHT_PIXEL_RATIO = 0.75;
/** Once nothing has moved for this long, in milliseconds, the image gets its full quality back. */
const SETTLED = 250;
/** The chip draws one image while the next one gets ready. More would only delay what the visitor sees. */
const MAX_WAITING = 2;
/** How far a face darkens its neighbours, compared to the size of the machine. */
const SHADE_REACH = 0.09;

function fullPixelRatio(): number {
  return Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO);
}

/** The light, the camera and the canvas. It draws once when asked, and never by itself. */
export class Stage {
  readonly scene = new Scene();
  readonly camera = new PerspectiveCamera(FIELD_OF_VIEW);
  readonly canvas: HTMLCanvasElement;
  readonly #renderer: WebGLRenderer;
  readonly #controls: OrbitControls;
  readonly #shade = new ContactShade(this.scene, this.camera);
  readonly #light = new DirectionalLight(0xfff6ea, 1.7);
  readonly #resizing: ResizeObserver;
  #framed = new Sphere(new Vector3(), 1);
  readonly #effort = new Effort();
  readonly #queue: ImageQueue;
  #stopGliding: () => void = () => undefined;
  #frame = 0;
  #wanted = false;
  #settled = false;
  #settling: ReturnType<typeof setTimeout> | undefined;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.#renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.#queue = new ImageQueue(this.#renderer.getContext() as WebGL2RenderingContext);
    this.#renderer.setPixelRatio(fullPixelRatio());
    this.#renderer.toneMapping = NeutralToneMapping;
    this.#renderer.shadowMap.enabled = true;
    this.#renderer.shadowMap.type = PCFShadowMap;
    this.#light.castShadow = true;
    this.#light.shadow.mapSize.set(2048, 2048);
    this.#light.shadow.normalBias = 1;
    this.#light.shadow.radius = 5;
    this.scene.add(this.#light, this.#light.target);
    this.#lightStudio();

    this.#controls = new OrbitControls(this.camera, canvas);
    this.#controls.enablePan = false;
    this.#controls.addEventListener('change', this.draw);
    this.#controls.addEventListener('start', () => {
      this.#stopGliding();
    });
    // One finger turns the machine sideways and still scrolls the page, two fingers zoom
    canvas.style.touchAction = 'pan-y';
    canvas.addEventListener('keydown', this.#moveWithKeys);
    this.#resizing = new ResizeObserver(() => {
      this.#fitCanvas();
    });
    this.#resizing.observe(canvas);
  }

  /** Asks for one image, however many times it is called before the next frame. */
  readonly draw = (): void => {
    this.#wanted = true;
    this.#frame ||= requestAnimationFrame(this.#onFrame);
  };

  readonly #onFrame = (now: number): void => {
    for (const duration of this.#queue.collect(now)) this.#effort.record(duration);
    this.#wanted ||= this.#effort.unsure;
    if (this.#wanted && this.#queue.length < MAX_WAITING) {
      this.#wanted = false;
      this.#drawNow(now);
    }
    this.#frame = this.#wanted || this.#queue.length > 0 ? requestAnimationFrame(this.#onFrame) : 0;
  };

  #drawNow(now: number): void {
    const light = this.#effort.struggling && !this.#settled;
    this.#settled = false;
    this.#render(light);
    this.#queue.add(now);
    clearTimeout(this.#settling);
    if (light) {
      this.#settling = setTimeout(() => {
        this.#settled = true;
        this.draw();
      }, SETTLED);
    }
  }

  /** @param light fewer pixels and no contact shade, for a device that cannot follow */
  #render(light: boolean): void {
    const pixelRatio = light ? LIGHT_PIXEL_RATIO : fullPixelRatio();
    if (pixelRatio !== this.#renderer.getPixelRatio()) this.#renderer.setPixelRatio(pixelRatio);
    this.#shade.measure(this.#renderer, !light);
    this.#renderer.render(this.scene, this.camera);
  }

  /** Looks at this sphere for the first time. */
  frame(sphere: Sphere): void {
    this.#framed = new Sphere(new Vector3(), 1);
    this.camera.position.copy(FIRST_LOOK).setLength(this.#distanceTo(1));
    this.follow(sphere);
  }

  /** Keeps the angle and the zoom of the visitor while the machine grows or moves. */
  follow(sphere: Sphere): void {
    const ratio = sphere.radius / this.#framed.radius;
    const offset = this.camera.position.clone().sub(this.#framed.center).multiplyScalar(ratio);
    this.#framed = sphere.clone();
    this.camera.position.copy(sphere.center).add(offset);
    this.camera.near = sphere.radius / 50;
    this.camera.far = sphere.radius * 30;
    this.camera.updateProjectionMatrix();
    this.#controls.target.copy(sphere.center);
    this.#controls.minDistance = sphere.radius * 0.35;
    this.#controls.maxDistance = sphere.radius * 9;
    this.#controls.update();
    this.#aimLight(sphere);
    this.#shade.reach = this.#framed.radius * SHADE_REACH;
    this.draw();
  }

  /** Goes to look at a sphere, from a side of it or from the first one. The visitor can take over at any time. */
  glideTo(sphere: Sphere, direction = FIRST_LOOK): void {
    this.#stopGliding();
    const { center, radius } = this.#framed;
    const offset = this.camera.position.clone().sub(this.#controls.target);
    const start = {
      center: this.#controls.target.clone(),
      direction: offset.clone().normalize(),
      radius: radius * (offset.length() / this.#distanceTo(radius)),
    };
    const end = { center: sphere.center, direction: direction.clone().normalize(), radius: sphere.radius };
    this.#controls.minDistance = Math.min(center.distanceTo(sphere.center) + radius, sphere.radius) * 0.35;
    this.#framed = sphere.clone();
    this.#stopGliding = glide(start, end, (framing) => {
      this.#controls.target.copy(framing.center);
      this.camera.position.copy(framing.direction).setLength(this.#distanceTo(framing.radius)).add(framing.center);
      this.#controls.update();
      this.draw();
    });
  }

  /** What the materials need to darken the hollows. */
  get shade(): Shade {
    return this.#shade.uniforms;
  }

  dispose(): void {
    this.#stopGliding();
    cancelAnimationFrame(this.#frame);
    clearTimeout(this.#settling);
    this.#resizing.disconnect();
    this.#controls.dispose();
    this.canvas.removeEventListener('keydown', this.#moveWithKeys);
    this.scene.environment?.dispose();
    this.#light.dispose();
    this.#shade.dispose();
    this.#renderer.dispose();
  }

  #lightStudio(): void {
    const generator = new PMREMGenerator(this.#renderer);
    const studio = createStudio();
    this.scene.environment = generator.fromScene(studio, 0.02).texture;
    this.scene.environmentIntensity = 1.2;
    generator.dispose();
  }

  #aimLight({ center, radius }: Sphere): void {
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
  }

  /** How far a sphere fills the shorter side of the canvas. */
  #distanceTo(radius: number): number {
    const halfHeight = (FIELD_OF_VIEW * Math.PI) / 360;
    const halfAngle = Math.min(halfHeight, Math.atan(Math.tan(halfHeight) * this.camera.aspect));
    return (radius * SNUG) / Math.sin(halfAngle);
  }

  #fitCanvas(): void {
    const { clientWidth, clientHeight } = this.canvas;
    if (!clientWidth || !clientHeight) return;
    const before = this.#distanceTo(1);
    this.camera.aspect = clientWidth / clientHeight;
    this.camera.updateProjectionMatrix();
    this.#renderer.setSize(clientWidth, clientHeight, false);
    this.#shade.resize(clientWidth, clientHeight);
    this.#zoom(this.#distanceTo(1) / before);
  }

  #zoom(ratio: number): void {
    const { target } = this.#controls;
    this.camera.position.sub(target).multiplyScalar(ratio).add(target);
    this.#controls.update();
    this.draw();
  }

  readonly #moveWithKeys = (event: KeyboardEvent): void => {
    const turns: Partial<Record<string, readonly [theta: number, phi: number]>> = {
      ArrowLeft: [-KEY_STEP, 0],
      ArrowRight: [KEY_STEP, 0],
      ArrowUp: [0, -KEY_STEP],
      ArrowDown: [0, KEY_STEP],
    };
    const turn = turns[event.key];
    if (turn) this.#turn(...turn);
    else if (event.key === '+' || event.key === '=') this.#zoom(0.9);
    else if (event.key === '-') this.#zoom(1 / 0.9);
    else return;
    event.preventDefault();
  };

  #turn(theta: number, phi: number): void {
    const { target } = this.#controls;
    const around = new Spherical().setFromVector3(this.camera.position.clone().sub(target));
    around.theta += theta;
    around.phi += phi;
    this.camera.position.setFromSpherical(around.makeSafe()).add(target);
    this.#controls.update();
    this.draw();
  }
}
