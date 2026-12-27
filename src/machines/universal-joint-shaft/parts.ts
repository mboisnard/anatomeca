import type { Part } from '../../core/machine.ts';
import { cite } from '../../sources.ts';
import type { FactId } from './facts.ts';

export const groups = ['shafts', 'joints'] as const;

type GroupId = (typeof groups)[number];

export const parts = {
  'input-shaft': {
    group: 'shafts',
    roleCitations: [cite('us-army-tm-9-8000', 'p. 28-2 and 28-3')],
    facts: ['inputSpeed', 'bend'],
    furtherReading: cite('us-army-tm-9-8000', 'p. 28-2 to 28-5'),
    material: 'steel',
    explode: [-220, 0, 0],
  },
  'propeller-shaft': {
    group: 'shafts',
    roleCitations: [cite('us-army-tm-9-8000', 'p. 28-2 and 28-3'), cite('michaud-chailly-joints', 'p. 831')],
    facts: ['lowestSpeed', 'highestSpeed', 'jointSpacing', 'tubeDiameter'],
    furtherReading: cite('michaud-chailly-joints', 'p. 829-831'),
    material: 'painted-steel',
    explode: [0, 0, 0],
  },
  'output-shaft': {
    group: 'shafts',
    roleCitations: [cite('us-army-tm-9-8000', 'p. 28-3'), cite('michaud-chailly-joints', 'p. 831')],
    facts: ['inputSpeed', 'bend'],
    furtherReading: cite('us-army-tm-9-8000', 'p. 28-2 to 28-5'),
    material: 'steel',
    explode: [220, 0, 0],
  },
  'cross': {
    group: 'joints',
    roleCitations: [cite('us-army-tm-9-8000', 'p. 28-2')],
    facts: ['crossSpan'],
    furtherReading: cite('michaud-chailly-joints', 'p. 829'),
    material: 'polished-steel',
    explode: [0, 130, 0],
  },
  'bearing-cup': {
    group: 'joints',
    roleCitations: [cite('us-army-tm-9-8000', 'p. 28-3')],
    facts: ['crossSpan'],
    furtherReading: cite('us-army-tm-9-8000', 'p. 28-4'),
    material: 'brass',
    explode: [0, 240, 0],
  },
} as const satisfies Record<string, Part<FactId, GroupId>>;

export type PartId = keyof typeof parts;
