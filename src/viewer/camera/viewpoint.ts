import { PerspectiveCamera, Sphere, Spherical, Vector3 } from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { glide } from './glide.ts';

const FIELD_OF_VIEW = 32;
/** A machine never fills its own sphere, so the camera comes a bit closer. */
const SNUG = 0.8;
const KEY_STEP = Math.PI / 24;
/** Three quarters, slightly from above: the belt end and the front of the machine. */
const FIRST_LOOK = new Vector3(-0.72, 0.42, 1);
const TURNS: Readonly<Partial<Record<string, readonly [theta: number, phi: number]>>> = {
  ArrowLeft: [-KEY_STEP, 0],
  ArrowRight: [KEY_STEP, 0],
  ArrowUp: [0, -KEY_STEP],
  ArrowDown: [0, KEY_STEP],
};
const ZOOMS: Readonly<Partial<Record<string, number>>> = { '+': 0.9, '=': 0.9, '-': 1 / 0.9 };

/** Where the visitor looks from. They move it by finger, mouse or keyboard, and the scenario can take them along. */
export class Viewpoint {
  readonly camera = new PerspectiveCamera(FIELD_OF_VIEW);
  readonly #canvas: HTMLCanvasElement;
  readonly #controls: OrbitControls;
  #framed = new Sphere(new Vector3(), 1);
  #stopGliding: () => void = () => undefined;

  /** @param onMove the image is out of date */
  constructor(canvas: HTMLCanvasElement, onMove: () => void) {
    this.#canvas = canvas;
    this.#controls = new OrbitControls(this.camera, canvas);
    this.#controls.enablePan = false;
    this.#controls.addEventListener('change', onMove);
    this.#controls.addEventListener('start', () => {
      this.#stopGliding();
    });
    // One finger turns the machine sideways and still scrolls the page, two fingers zoom
    canvas.style.touchAction = 'pan-y';
    canvas.addEventListener('keydown', this.#moveWithKeys);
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
  }

  /** Goes to look at a sphere from the side where the visitor already is. */
  approach(sphere: Sphere): void {
    this.glideTo(sphere, this.camera.position.clone().sub(this.#controls.target));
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
    });
  }

  /** Keeps the machine as large in the picture when the canvas changes shape. */
  fit(width: number, height: number): void {
    const before = this.#distanceTo(1);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.#zoom(this.#distanceTo(1) / before);
  }

  dispose(): void {
    this.#stopGliding();
    this.#controls.dispose();
    this.#canvas.removeEventListener('keydown', this.#moveWithKeys);
  }

  /** How far a sphere fills the shorter side of the canvas. */
  #distanceTo(radius: number): number {
    const halfHeight = (FIELD_OF_VIEW * Math.PI) / 360;
    const halfAngle = Math.min(halfHeight, Math.atan(Math.tan(halfHeight) * this.camera.aspect));
    return (radius * SNUG) / Math.sin(halfAngle);
  }

  #zoom(ratio: number): void {
    const { target } = this.#controls;
    this.camera.position.sub(target).multiplyScalar(ratio).add(target);
    this.#controls.update();
  }

  readonly #moveWithKeys = (event: KeyboardEvent): void => {
    const [turn, zoom] = [TURNS[event.key], ZOOMS[event.key]];
    if (turn) this.#turn(...turn);
    else if (zoom) this.#zoom(zoom);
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
  }
}
