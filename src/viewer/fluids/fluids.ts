import type { Object3D, Plane } from 'three';
import type { Machine, Placement, Pose } from '../../core/machine.ts';
import type { MachineState } from '../../core/state.ts';
import type { Flow, Step } from '../../core/story.ts';
import { ChamberGas } from './chamber-gas.ts';
import { FlashLight } from './flash-light.ts';
import { FlowStream } from './flow-stream.ts';
import { LiquidStream } from './liquid-stream.ts';
import { isLiquid, type ToneColors } from './tones.ts';

/** What runs through the machine and is not a part: it only shows once the casings are open. */
export class Fluids {
  readonly objects: readonly Object3D[];
  readonly #gas: readonly ChamberGas[];
  readonly #lights: readonly FlashLight[];
  readonly #usualFlows: readonly Flow[];
  readonly #streams: ReadonlyMap<Flow, FlowStream | LiquidStream>;

  constructor({ phases, flows = [], flashes = [], story }: Machine, colors: ToneColors) {
    this.#gas = phases ? [new ChamberGas(phases, colors)] : [];
    this.#lights = flashes.map((flash) => new FlashLight(flash, colors.burning));
    this.#usualFlows = flows;
    this.#streams = new Map([...flows, ...story.flatMap((step) => step.flows ?? [])]
      .map((flow) => [flow, new (isLiquid(flow.tone) ? LiquidStream : FlowStream)(flow, colors[flow.tone])]));
    this.objects = [
      ...this.#gas.flatMap(({ meshes }) => meshes),
      ...[...this.#streams.values()].map(({ mesh }) => mesh),
      ...this.#lights.map(({ sprite }) => sprite),
    ];
  }

  /** @param cut leaves out the streams of the half that is sawn away */
  show(
    { state, step }: { state: MachineState; step?: Step | undefined },
    { pose, visible, cut = null }: { pose: Pose; visible: boolean; cut?: Plane | null },
  ): void {
    this.#showUsual(state, visible && !step?.flows, step);
    const followed = step?.flows ?? this.#usualFlows;
    for (const [flow, stream] of this.#streams) {
      stream.show(state, visible && followed.includes(flow), placementOf(pose, flow.carrier));
      stream.mesh.material.clippingPlanes = cut && [cut];
    }
  }

  /** What a machine always shows, unless a step follows something else. */
  #showUsual(state: MachineState, visible: boolean, step?: Step): void {
    for (const gas of this.#gas) gas.show(state, visible, step);
    for (const light of this.#lights) light.show(state, visible);
  }

  dispose(): void {
    for (const fluid of [...this.#gas, ...this.#lights, ...this.#streams.values()]) fluid.dispose();
  }
}

/** A part that exists in several copies carries nothing: the drops could only follow one of them. */
function placementOf(pose: Pose, part: string | undefined): Placement | undefined {
  const [placement] = [part === undefined ? [] : pose[part] ?? []].flat();
  return placement;
}
