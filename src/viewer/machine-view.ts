import { Box3, Group, Raycaster, Sphere, Vector2, Vector3, type Object3D } from 'three';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import type { Machine } from '../core/machine.ts';
import type { MachineState } from '../core/state.ts';
import type { Step } from '../core/story.ts';
import { Fluids } from './fluids/fluids.ts';
import { PartMesh } from './part-mesh.ts';
import { Stage } from './stage.ts';
import type { Shade } from './surfaces/contact-shade.ts';

export interface Display {
  state: MachineState;
  /** 0 when the machine is assembled, 1 when it is pulled apart. */
  explosion: number;
  seeThrough: boolean;
  selected: string | null;
  /** The step of the scenario on screen. It decides what is seen through and where the camera is. */
  step?: Step | undefined;
}

interface Setup {
  machine: Machine;
  /** The file of the machine, as built by tools/build-models.ts. */
  model: ArrayBuffer;
  display: Display;
  /** The visitor clicked a part, or nothing. */
  onPick: (part: string | null) => void;
}

/** Past this many pixels, a press is a turn of the machine and not a click. */
const CLICK_SLACK = 6;

/** Shows any machine: it only knows the parts, their places and their materials. */
export class MachineView {
  readonly #machine: Machine;
  readonly #stage: Stage;
  readonly #group: Group;
  readonly #parts: ReadonlyMap<string, PartMesh>;
  readonly #fluids: Fluids;
  readonly #assembled: Sphere;
  readonly #apart: Sphere;
  readonly #listening = new AbortController();
  #shown: Display;

  /** Reads the model, then draws the machine as asked. */
  static async open(canvas: HTMLCanvasElement, setup: Setup): Promise<MachineView> {
    const stage = new Stage(canvas);
    try {
      const { scene } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(setup.model, '');
      return new MachineView(stage, scene, setup);
    } catch (error) {
      stage.dispose();
      throw error;
    }
  }

  private constructor(stage: Stage, models: Object3D, { machine, display, onPick }: Setup) {
    this.#stage = stage;
    this.#machine = machine;
    // Without its step, so that the camera goes to it even when the page opens there
    this.#shown = { ...display, step: undefined };
    this.#parts = createParts(machine, models, stage.shade);

    const group = new Group();
    group.rotation.x = -machine.tilt;
    group.add(...[...this.#parts.values()].flatMap(({ meshes }) => meshes));
    this.#fluids = new Fluids(machine, stage.canvas);
    if (this.#fluids.objects.length) group.add(...this.#fluids.objects);
    stage.scene.add(group);
    this.#group = group;

    this.#apart = this.#measure({ ...display, explosion: 1 });
    this.#assembled = this.#measure({ ...display, explosion: 0 });
    const sphere = this.#sphereAt(display.explosion);
    stage.light(sphere);
    stage.viewpoint.frame(sphere);
    this.show(display);
    this.#listenToClicks(onPick);
  }

  show(display: Display): void {
    const { explosion, selected, step } = display;
    this.#place(display);
    for (const [id, part] of this.#parts) {
      part.selected = id === selected;
      part.faded = this.#isFaded(id, display);
    }
    this.#fluids.show(display.state, step !== undefined || (explosion === 0 && this.#isOpen(display)));
    if (explosion !== this.#shown.explosion) this.#follow(this.#sphereAt(explosion));
    if (step !== this.#shown.step) this.#lookAt(step);
    this.#shown = display;
    this.#stage.draw();
  }

  dispose(): void {
    this.#listening.abort();
    for (const part of this.#parts.values()) part.dispose();
    this.#fluids.dispose();
    this.#stage.dispose();
  }

  #listenToClicks(onPick: Setup['onPick']): void {
    const { signal } = this.#listening;
    let start = new Vector2();
    this.#stage.canvas.addEventListener('pointerdown', ({ clientX, clientY }) => {
      start = new Vector2(clientX, clientY);
    }, { signal });
    this.#stage.canvas.addEventListener('pointerup', ({ clientX, clientY, offsetX, offsetY }) => {
      if (start.distanceTo(new Vector2(clientX, clientY)) < CLICK_SLACK) onPick(this.#partAt(offsetX, offsetY));
    }, { signal });
  }

  /** The part under a point of the canvas, in pixels from its corner. */
  #partAt(x: number, y: number): string | null {
    const { clientWidth, clientHeight } = this.#stage.canvas;
    const ray = new Raycaster();
    ray.setFromCamera(new Vector2((x / clientWidth) * 2 - 1, 1 - (y / clientHeight) * 2), this.#stage.viewpoint.camera);
    const hits = [...this.#parts]
      .filter(([, part]) => part.pickable)
      .flatMap(([id, { meshes }]) => (
        ray.intersectObjects([...meshes], false).map(({ distance }) => ({ id, distance }))));
    return hits.sort((a, b) => a.distance - b.distance)[0]?.id ?? null;
  }

  #place({ state, explosion }: Display): void {
    const pose = this.#machine.pose(state);
    for (const [id, part] of this.#parts) part.place(pose[id], explosion);
  }

  /** The casings let the inside show, because the visitor asked for it or chose a part that they hide. */
  #isOpen({ explosion, seeThrough, selected }: Display): boolean {
    return seeThrough || (explosion === 0 && selected !== null && !this.#machine.parts[selected]?.casing);
  }

  #isFaded(id: string, display: Display): boolean {
    if (display.step) return !display.step.parts.includes(id);
    return this.#machine.parts[id]?.casing === true && this.#isOpen(display);
  }

  #lookAt(step: Step | undefined): void {
    if (step?.look) {
      const { center, radius, from } = step.look;
      const upright = this.#group.quaternion;
      this.#stage.viewpoint.glideTo(
        new Sphere(new Vector3(...center).applyQuaternion(upright), radius),
        new Vector3(...from).applyQuaternion(upright),
      );
    } else this.#stage.viewpoint.glideTo(this.#sphereAt(this.#shown.explosion));
  }

  #follow(sphere: Sphere): void {
    this.#stage.light(sphere);
    this.#stage.viewpoint.follow(sphere);
  }

  #measure(display: Display): Sphere {
    this.#place(display);
    this.#stage.scene.updateMatrixWorld(true);
    const box = new Box3();
    for (const mesh of [...this.#parts.values()].flatMap(({ meshes }) => meshes)) box.expandByObject(mesh);
    return box.getBoundingSphere(new Sphere());
  }

  #sphereAt(explosion: number): Sphere {
    return new Sphere(
      this.#assembled.center.clone().lerp(this.#apart.center, explosion),
      this.#assembled.radius + (this.#apart.radius - this.#assembled.radius) * explosion,
    );
  }
}

function createParts(machine: Machine, models: Object3D, shade: Shade): ReadonlyMap<string, PartMesh> {
  models.updateMatrixWorld(true);
  const pose = machine.pose({ driveAngle: 0 });
  return new Map(Object.entries(machine.parts).map(([id, part]) => {
    const model = models.getObjectByName(id);
    if (!model) throw new Error(`The file of ${machine.id} has no model for ${id}`);
    const placements = pose[id];
    return [id, new PartMesh(part, model, Array.isArray(placements) ? placements.length : 1, shade)];
  }));
}
