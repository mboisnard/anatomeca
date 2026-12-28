import type { Phases, Placement } from '../../core/machine.ts';
import type { Phase } from '../../core/mechanisms/rotating-field.ts';
import type { Flow } from '../../core/story.ts';
import { rotationTo, type Vector } from '../../core/vector.ts';
import { cite } from '../../sources.ts';
import { at, endOf, firstSlots } from './coils.ts';
import { facts } from './facts.ts';
import { currentIn, fieldIn, slotAngle } from './motion.ts';
import type { PartId } from './parts.ts';
import { along, type Span } from './section.ts';

const HALF_TURN = Math.PI;
const [, STATOR_FACE] = along.stator;
const [, ROTOR_FACE] = along.frontPlate;
/** The poles of the stator are petals on its face towards the reducer, one on each tooth. */
const TEETH = { count: facts.slots.value, root: 66.5, half: 2.9, face: [STATOR_FACE - 1, STATOR_FACE + 0.7] } as const;
/** Half its height when the field is the strongest, then when there is none. */
const PETAL = { tallest: 11, shortest: 0.01 } as const;
/** Those of the rotor are larger spots on its end plate. */
const POLES = {
  count: facts.poles.value,
  away: 51,
  high: 8,
  half: 13,
  face: [ROTOR_FACE - 1, ROTOR_FACE + 0.7],
} as const;

type Pole = 'north' | 'south';
type Spot = Phases<Pole>['chambers'][number] & { within: PartId };

/** A flat spot across the shaft, stretched by a height and a width. */
function spot(angle: number, away: number, [high, half]: readonly [number, number], [from, to]: Span): Placement {
  const outwards: Vector = [0, Math.cos(angle), Math.sin(angle)];
  return {
    position: at(from, away, angle),
    // The cylinder of the view stands on its base: its height goes along the shaft
    rotation: rotationTo(outwards, [1, 0, 0]),
    scale: [high, to - from, half],
  };
}

function tooth(index: number): Spot {
  const angle = slotAngle(index) - HALF_TURN / TEETH.count;
  return {
    within: 'stator-core',
    phaseAt: (state) => (fieldIn(index, state) >= 0 ? 'north' : 'south'),
    fillAt: (state) => {
      const high = Math.max(PETAL.shortest, PETAL.tallest * Math.abs(fieldIn(index, state)));
      return spot(angle, TEETH.root + high, [high, TEETH.half], TEETH.face);
    },
  };
}

/** Those of the magnets never change: they turn with the rotor. The one at the top is a north pole. */
function pole(index: number): Spot {
  const angle = (index / POLES.count) * 2 * HALF_TURN;
  const kind = index % 2 === 0 ? 'north' : 'south';
  return {
    within: 'rotor-core',
    phaseAt: () => kind,
    fillAt: ({ driveAngle }) => spot(driveAngle + angle, POLES.away, [POLES.high, POLES.half], POLES.face),
  };
}

export const phases: Phases<Pole> = {
  kinds: { north: { tone: 'north' }, south: { tone: 'south' } },
  citations: [
    cite('doe-electrical-science-4', 'module 12, p. 1 to 4'),
    cite('mcmaster-traction-machines', 'p. 64'),
    cite('ornl-benchmarking-2012', 'slide 22'),
  ],
  chambers: [
    ...Array.from({ length: TEETH.count }, (_, index) => tooth(index)),
    ...Array.from({ length: POLES.count }, (_, index) => pole(index)),
  ],
};

/** Once around a coil, on its outer rope, in the direction of a current above 0. */
function loop(slot: number): Vector[] {
  const [far, near] = [endOf(slot, 1, 1), endOf(slot, -1, 1).toReversed()];
  return [...far, ...near, ...far.slice(0, 1)];
}

const BEAD = 5;

/** The current goes forth and back: one stream for each direction. Its drops grow and shrink with the current. */
function currentsOf(phase: Phase): Flow<PartId>[] {
  return firstSlots(phase).slice(0, 2).flatMap((slot) => {
    const path = loop(slot);
    return [
      { tone: 'current', path, radius: BEAD, amountAt: (state) => Math.max(0, currentIn(slot, state)) },
      {
        tone: 'current',
        path: path.toReversed(),
        radius: BEAD,
        amountAt: (state) => Math.max(0, -currentIn(slot, state)),
      },
    ] satisfies Flow<PartId>[];
  });
}

/** In the first two coils of each phase: the others do the same, a quarter of a turn further. */
export const currents: readonly Flow<PartId>[] = ([0, 1, 2] as const).flatMap(currentsOf);
