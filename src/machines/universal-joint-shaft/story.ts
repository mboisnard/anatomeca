import type { Story } from '../../core/story.ts';
import { cite } from '../../sources.ts';
import { inputJoint, outputJoint } from './layout.ts';
import type { PartId } from './parts.ts';

const TURN = 2 * Math.PI;
const JOINT = ['cross', 'bearing-cup'] as const;

export const story: Story<PartId> = [
  {
    id: 'angle',
    span: [0, TURN],
    parts: ['input-shaft', 'propeller-shaft', 'output-shaft', ...JOINT],
    citations: [cite('us-army-tm-9-8000', 'p. 28-2')],
  },
  {
    id: 'cross',
    span: [0, TURN],
    parts: ['input-shaft', 'propeller-shaft', ...JOINT],
    look: { center: inputJoint, radius: 75, from: [-0.6, 0.4, 1] },
    citations: [cite('us-army-tm-9-8000', 'p. 28-2')],
  },
  {
    id: 'uneven',
    span: [0, TURN],
    parts: ['input-shaft', 'propeller-shaft', ...JOINT],
    look: { center: inputJoint, radius: 110, from: [-0.2, 0.9, 1] },
    citations: [cite('us-army-tm-9-8000', 'p. 28-2')],
  },
  {
    id: 'second-joint',
    span: [0, TURN],
    parts: ['propeller-shaft', 'output-shaft', ...JOINT],
    look: { center: outputJoint, radius: 110, from: [0.5, 0.5, 1] },
    citations: [cite('us-army-tm-9-8000', 'p. 28-2 and 28-3')],
  },
];
