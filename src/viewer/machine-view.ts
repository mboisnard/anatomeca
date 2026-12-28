import { Box3, Group, Plane, Raycaster, Sphere, Vector2, Vector3, type Object3D } from 'three';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import type { Machine, Pose } from '../core/machine.ts';
import type { MachineState } from '../core/state.ts';
import type { Step } from '../core/story.ts';
import { Fluids } from './fluids/fluids.ts';
import { readTones } from './fluids/tones.ts';
import { PartMesh } from './part-mesh.ts';
import { Stage } from './stage.ts';
import type { Shade } from './surfaces/contact-shade.ts';
import { isCut, isFaded, isPickable, type Focus } from './visibility.ts';

export interface Display extends Focus {
  state: MachineState;
  /** 0 when the machine is assembled, 1 when it is pulled apart. */
  explosion: number;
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
/** Room left around a chosen part, and the least that stays in the picture compared to the whole machine. */
const AROUND_PART = { margin: 1.35, least: 0.25 };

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
    // Looking at nothing yet, so that the camera goes to the step or the part that the page opens on
    this.#shown = { ...display, step: undefined, selected: null };
    this.#parts = createParts(machine, models, { state: display.state, shade: stage.shade });

    const group = new Group();
    group.rotation.x = -machine.tilt;
    group.add(...[...this.#parts.values()].flatMap(({ meshes }) => meshes));
    this.#fluids = new Fluids(machine, readTones(stage.canvas));
    if (this.#fluids.objects.length) group.add(...this.#fluids.objects);
    stage.scene.add(group);
    group.updateMatrixWorld(true);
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
    const { explosion, casings, selected, step } = display;
    const before = this.#shown;
    this.#shown = display;
    const pose = this.#place(display);
    for (const [id, part] of this.#parts) {
      part.faded = isFaded(this.#machine, id, display);
      part.cut = isCut(this.#machine, id, display) ? this.#cutThrough(part.shift(explosion)) : null;
    }
    const open = step !== undefined || (casings !== 'whole' && explosion === 0);
    const cut = step?.sawn ? this.#cutThrough() : null;
    this.#fluids.show(display, { pose, visible: open && selected === null, cut });
    if (explosion !== before.explosion) this.#follow(selected);
    this.#turnTo(display, before);
    this.#stage.draw();
  }

  dispose(): void {
    this.#listening.abort();
    for (const part of this.#parts.values()) part.dispose();
    this.#fluids.dispose();
    this.#stage.dispose();
  }

  /** Moves the camera only for what the visitor has just asked to see. */
  #turnTo({ casings, selected, step }: Display, before: Display): void {
    if (step !== before.step) this.#lookAt(step);
    else if (step) return;
    else if (casings === 'cut' && casings !== before.casings) this.#faceTheCut();
    else if (selected !== before.selected) this.#stage.viewpoint.approach(this.#sphereOf(selected));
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
    // The layers only sort the parts for the contact shade
    ray.layers.enableAll();
    ray.setFromCamera(new Vector2((x / clientWidth) * 2 - 1, 1 - (y / clientHeight) * 2), this.#stage.viewpoint.camera);
    const hits = [...this.#parts]
      .filter(([id]) => isPickable(this.#machine, id, this.#shown))
      .flatMap(([id, part]) => ray.intersectObjects([...part.meshes], false)
        .filter(({ point }) => part.holds(point))
        .map(({ distance }) => ({ id, distance })));
    return hits.sort((a, b) => a.distance - b.distance)[0]?.id ?? null;
  }

  #place({ state, explosion }: Display): Pose {
    const pose = this.#machine.pose(state);
    for (const [id, part] of this.#parts) part.place(pose[id], explosion);
    return pose;
  }

  /** @param shift of the part that is sawn: the cut goes with it when the machine is pulled apart */
  #cutThrough(shift = new Vector3()): Plane | null {
    const { cut } = this.#machine;
    if (!cut) return null;
    const point = new Vector3(...cut.at).add(shift);
    return new Plane()
      .setFromNormalAndCoplanarPoint(new Vector3(...cut.towards).normalize().negate(), point)
      .applyMatrix4(this.#group.matrixWorld);
  }

  #faceTheCut(): void {
    const from = new Vector3(...this.#machine.cut?.from ?? [0, 0, 1]).applyQuaternion(this.#group.quaternion);
    this.#stage.viewpoint.glideTo(this.#sphereOf(this.#shown.selected), from);
  }

  #lookAt(step: Step | undefined): void {
    if (step?.look) {
      const { center, radius, from } = step.look;
      const upright = this.#group.quaternion;
      this.#stage.viewpoint.glideTo(
        new Sphere(new Vector3(...center).applyQuaternion(upright), radius),
        new Vector3(...from).applyQuaternion(upright),
      );
    } else this.#stage.viewpoint.glideTo(this.#sphereOf(this.#shown.selected));
  }

  #follow(selected: string | null): void {
    this.#stage.light(this.#sphereAt(this.#shown.explosion));
    this.#stage.viewpoint.follow(this.#sphereOf(selected));
  }

  /** What to frame: a part where it stands now, with a little of what is around it, or the whole machine. */
  #sphereOf(selected: string | null): Sphere {
    const whole = this.#sphereAt(this.#shown.explosion);
    const part = selected === null ? undefined : this.#parts.get(selected);
    if (!part) return whole;
    const { center, radius } = sphereAround(part.meshes);
    return new Sphere(center, Math.max(radius * AROUND_PART.margin, whole.radius * AROUND_PART.least));
  }

  #measure(display: Display): Sphere {
    this.#place(display);
    this.#stage.scene.updateMatrixWorld(true);
    return sphereAround([...this.#parts.values()].flatMap(({ meshes }) => meshes));
  }

  #sphereAt(explosion: number): Sphere {
    return new Sphere(
      this.#assembled.center.clone().lerp(this.#apart.center, explosion),
      this.#assembled.radius + (this.#apart.radius - this.#assembled.radius) * explosion,
    );
  }
}

function sphereAround(objects: readonly Object3D[]): Sphere {
  const box = new Box3();
  for (const object of objects) box.expandByObject(object);
  return box.getBoundingSphere(new Sphere());
}

function createParts(
  machine: Machine,
  models: Object3D,
  { state, shade }: { state: MachineState; shade: Shade },
): ReadonlyMap<string, PartMesh> {
  models.updateMatrixWorld(true);
  const pose = machine.pose(state);
  return new Map(Object.entries(machine.parts).map(([id, part], i) => {
    const model = models.getObjectByName(id);
    if (!model) throw new Error(`The file of ${machine.id} has no model for ${id}`);
    const placements = pose[id];
    const copies = Array.isArray(placements) ? placements.length : 1;
    return [id, new PartMesh(part, model, { copies, hatch: i % 2 ? 1 : -1, shade })];
  }));
}
