import type { Object3D } from 'three';
import type { Machine } from '../../core/machine.ts';
import type { MachineState } from '../../core/state.ts';
import { ChamberGas } from './chamber-gas.ts';
import { FlashLight } from './flash-light.ts';
import { FlowStream } from './flow-stream.ts';
import { readTones } from './tones.ts';

/** What runs through the machine and is not a part: it only shows once the casings are seen through. */
export class Fluids {
  readonly objects: readonly Object3D[];
  readonly #shown: readonly { show: (state: MachineState, visible: boolean) => void; dispose: () => void }[];

  constructor({ phases, flows = [], flashes = [] }: Machine, canvas: HTMLCanvasElement) {
    const colors = readTones(canvas);
    const gas = phases ? [new ChamberGas(phases, colors)] : [];
    const streams = flows.map((flow) => new FlowStream(flow, colors[flow.tone]));
    const lights = flashes.map((flash) => new FlashLight(flash, colors.burning));
    this.#shown = [...gas, ...streams, ...lights];
    this.objects = [
      ...gas.flatMap(({ meshes }) => meshes),
      ...streams.map(({ mesh }) => mesh),
      ...lights.map(({ sprite }) => sprite),
    ];
  }

  show(state: MachineState, visible: boolean): void {
    for (const fluid of this.#shown) fluid.show(state, visible);
  }

  dispose(): void {
    for (const fluid of this.#shown) fluid.dispose();
  }
}
