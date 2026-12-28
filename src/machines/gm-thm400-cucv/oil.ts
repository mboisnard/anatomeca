import type { Flow } from '../../core/story.ts';
import type { Vector } from '../../core/vector.ts';
import { bladeAngle, bladings, type Blading } from './blades.ts';
import type { PartId } from './parts.ts';
import { along, radiusAt, type DrawnPoint } from './section.ts';

const WIDTH = 2.6;

/** Halfway between the shell and the core, from the engine side of each wheel to the next one. */
const WAYS = {
  pump: [[682, 570], [738, 510], [742, 420], [724, 320], [664, 220], [590, 175], [520, 170]],
  turbine: [[470, 175], [390, 190], [290, 240], [230, 320], [215, 410], [240, 480], [282, 520], [306, 536]],
  stator: [[424, 560], [480, 560], [534, 560]],
} as const satisfies Record<keyof typeof bladings, readonly DrawnPoint[]>;

/** The oil between two blades follows them, and the wheel carries it along. */
function streamsIn(blading: Blading, way: readonly DrawnPoint[], carrier: PartId): Flow<PartId>[] {
  return Array.from({ length: blading.count }, (_, i) => {
    return {
      tone: 'oil',
      carrier,
      radius: WIDTH,
      amountAt: () => 1,
      path: way.map(([x, y]): Vector => {
        const angle = (i / blading.count) * 2 * Math.PI + bladeAngle(blading, along(x));
        return [along(x), radiusAt(y) * Math.cos(angle), radiusAt(y) * Math.sin(angle)];
      }),
    };
  });
}

/** The pump throws the oil at the turbine, which sends it back through the stator. */
export const converterOil: readonly Flow<PartId>[] = [
  ...streamsIn(bladings.pump, WAYS.pump, 'converter-pump'),
  ...streamsIn(bladings.turbine, WAYS.turbine, 'turbine'),
  ...streamsIn(bladings.stator, WAYS.stator, 'stator'),
];
