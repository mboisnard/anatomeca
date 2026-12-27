import type { Part } from '../../core/machine.ts';
import { cite } from '../../sources.ts';
import type { FactId } from './facts.ts';

export const groups = ['shaft', 'joints', 'wheel'] as const;

type GroupId = (typeof groups)[number];

const PRINCIPLE = cite('us-army-tm-9-8000', 'p. 28-2');
const TWO_JOINTS = cite('us-army-tm-9-8000', 'p. 28-3');
const CONSTANT_VELOCITY = cite('us-army-tm-9-8000', 'p. 28-5');
const RZEPPA = cite('us-6267682', 'col. 1 and fig. 23');

export const parts = {
  'input-yoke': {
    group: 'shaft',
    roleCitations: [PRINCIPLE, TWO_JOINTS, cite('dana-lubrication', 'U-Joint Kit Lube Procedures, step 4')],
    facts: ['inputSpeed', 'allowedBend', 'endYokeLength', 'endYokeHub', 'endYokeBore', 'endYokeSplineDiameter', 'endYokeSplines', 'endYokeMass'],
    furtherReading: cite('dana-2-4-6641-1', 'Specifications'),
    material: 'cast-iron',
    explode: [-90, 0, 0],
  },
  'slip-yoke': {
    group: 'shaft',
    roleCitations: [PRINCIPLE],
    facts: ['yokeWidth', 'slipYokeLength', 'plugDistance', 'slipTravel', 'allowedBend'],
    furtherReading: cite('dana-2-3-8001kx', 'Specifications'),
    material: 'cast-iron',
    casing: true,
    explode: [-35, 20, 0],
  },
  'dust-cap': {
    group: 'shaft',
    roleCitations: [PRINCIPLE],
    facts: ['slipTravel'],
    furtherReading: cite('dana-10-series', 'p. 4 and 5'),
    material: 'painted-steel',
    explode: [10, -6, 0],
  },
  'tube-shaft': {
    group: 'shaft',
    roleCitations: [PRINCIPLE],
    facts: ['splines', 'splineDiameter', 'splineLength', 'slip', 'slipTravel', 'tubeShaftNeck', 'tubeShaftLength', 'tubeShaftMass'],
    furtherReading: cite('dana-2-40-1711', 'Specifications'),
    material: 'cast-iron',
    explode: [78, -45, 0],
  },
  'tube': {
    group: 'shaft',
    roleCitations: [cite('us-army-tm-9-8000', 'p. 28-1 and 28-2')],
    facts: ['lowestSpeed', 'highestSpeed', 'tubeDiameter', 'tubeWall', 'tubeLength'],
    furtherReading: cite('us-army-tm-9-8000', 'p. 28-1 and 28-2'),
    material: 'steel',
    casing: true,
    explode: [113, -65, 0],
  },
  'tube-yoke': {
    group: 'shaft',
    roleCitations: [TWO_JOINTS],
    facts: ['yokeWidth', 'tubeYokeLength', 'allowedBend', 'misassembledSpeed', 'tubeYokeMass'],
    furtherReading: cite('dana-2-28-367', 'Specifications'),
    material: 'cast-iron',
    explode: [147, -85, 0],
  },
  'output-yoke': {
    group: 'shaft',
    roleCitations: [PRINCIPLE, TWO_JOINTS],
    facts: ['allowedBend', 'endYokeLength', 'endYokeHub', 'endYokeBore', 'endYokeSplineDiameter', 'endYokeSplines', 'endYokeMass'],
    furtherReading: cite('us-army-tm-9-8000', 'p. 28-2 and 28-3'),
    material: 'cast-iron',
    explode: [230, -85, 0],
  },
  'cross': {
    group: 'joints',
    roleCitations: [PRINCIPLE, cite('dana-lubrication', 'U-Joint Kit Lube Procedures')],
    facts: ['crossSpan', 'pinDiameter', 'bend', 'crossMass'],
    furtherReading: cite('dana-5-153x', 'Specifications'),
    material: 'cast-iron',
    explode: [0, 115, 0],
  },
  'bearing-cup': {
    group: 'joints',
    roleCitations: [TWO_JOINTS, cite('dana-lubrication', 'U-Joint Kit Lube Procedures')],
    facts: ['cupDiameter', 'crossSpan'],
    furtherReading: cite('dana-lubrication', 'U-Joint Kit Lube Procedures'),
    material: 'steel',
    explode: [0, 285, 0],
  },
  'needles': {
    group: 'joints',
    roleCitations: [cite('dana-lubrication', 'U-Joint Kit Lube Procedures')],
    facts: ['needleDiameter', 'pinDiameter'],
    furtherReading: cite('dana-5-153x', 'Photos'),
    material: 'polished-steel',
    explode: [0, 200, 0],
  },
  'snap-ring': {
    group: 'joints',
    roleCitations: [cite('dana-lubrication', 'U-Joint Kit Lube Procedures, step 2')],
    facts: ['cupDiameter'],
    furtherReading: cite('dana-5-153x', 'Photos'),
    material: 'copper',
    explode: [0, 360, 0],
  },
  'strap': {
    group: 'joints',
    roleCitations: [cite('dana-lubrication', 'U-Joint Kit Lube Procedures, step 4')],
    facts: ['strapBoltSpacing'],
    furtherReading: cite('dana-2-70-18x', 'Specifications'),
    material: 'steel',
    explode: [0, 360, 0],
  },
  'wheel-shaft': {
    group: 'wheel',
    roleCitations: [cite('ntn-snr-cvj', 'p. 3'), CONSTANT_VELOCITY],
    facts: ['wheelShaftDiameter', 'inputSpeed'],
    furtherReading: cite('ntn-snr-cvj', 'p. 3'),
    material: 'painted-steel',
    explode: [-90, 0, 0],
  },
  'inner-race': {
    group: 'wheel',
    roleCitations: [CONSTANT_VELOCITY, RZEPPA],
    facts: ['trackRadius', 'trackOffsetRatio', 'ballSpacing'],
    furtherReading: RZEPPA,
    material: 'steel',
    explode: [0, 0, 0],
  },
  'cage': {
    group: 'wheel',
    roleCitations: [CONSTANT_VELOCITY, RZEPPA],
    facts: ['bend', 'ballSpacing'],
    furtherReading: RZEPPA,
    material: 'brass',
    explode: [60, -20, 0],
  },
  'ball': {
    group: 'wheel',
    roleCitations: [CONSTANT_VELOCITY, RZEPPA],
    facts: ['ballDiameter', 'ballSpacing', 'trackRadius'],
    furtherReading: CONSTANT_VELOCITY,
    material: 'polished-steel',
    explode: [110, -40, 0],
  },
  'outer-race': {
    group: 'wheel',
    roleCitations: [CONSTANT_VELOCITY, RZEPPA],
    facts: ['ballJointDiameter', 'trackRadius', 'trackOffsetRatio', 'bend'],
    furtherReading: cite('us-army-tm-9-8000', 'p. 28-5 and 28-6'),
    material: 'machined-aluminium',
    casing: true,
    explode: [190, -90, 0],
  },
} as const satisfies Record<string, Part<FactId, GroupId>>;

export type PartId = keyof typeof parts;
