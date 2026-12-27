import type { Look, Story } from '../../core/story.ts';
import type { Vector } from '../../core/vector.ts';
import { cite } from '../../sources.ts';
import { inputJoint, wheelJoint } from './layout.ts';
import type { PartId } from './parts.ts';

const QUARTER = Math.PI / 2;
const TURN = 4 * QUARTER;

const JOINT = ['cross', 'bearing-cup', 'needles', 'snap-ring', 'strap'] as const;
const SHAFT = ['slip-yoke', 'dust-cap', 'tube-shaft', 'tube', 'tube-yoke'] as const;
const WHEEL = ['wheel-shaft', 'inner-race', 'cage', 'ball', 'outer-race'] as const;

const BOTH_JOINTS: Look = { center: [0, 0, 0], radius: 315, from: [-0.35, 0.3, 1] };

function closeTo(center: Vector, radius: number, from: Vector): Look {
  return { center, radius, from };
}

export const story: Story<PartId> = [
  {
    id: 'angle',
    span: [0, TURN],
    parts: ['input-yoke', ...SHAFT, 'output-yoke', ...JOINT],
    look: BOTH_JOINTS,
    citations: [cite('us-army-tm-9-8000', 'p. 28-2')],
  },
  {
    id: 'cross',
    span: [0, TURN],
    parts: ['input-yoke', 'slip-yoke', ...JOINT],
    answers: ['cross'],
    look: closeTo(inputJoint, 85, [-0.35, 0.45, 1]),
    citations: [cite('us-army-tm-9-8000', 'p. 28-2')],
  },
  {
    // The cups are not among the parts: the needles have to be seen through them
    id: 'needles',
    span: [0, TURN],
    parts: ['cross', 'needles'],
    look: closeTo(inputJoint, 62, [-0.6, 0.5, 1]),
    citations: [cite('us-army-tm-9-8000', 'p. 28-3'), cite('dana-lubrication', 'U-Joint Kit Lube Procedures')],
  },
  {
    // The sleeve is not among the parts either: it hides the splines
    id: 'slip',
    span: [0, TURN],
    parts: ['tube-shaft', 'tube', 'dust-cap', 'tube-yoke'],
    answers: ['tube-shaft'],
    look: closeTo([-35, 20, 0], 120, [-0.55, 0.35, 1]),
    citations: [cite('us-army-tm-9-8000', 'p. 28-2'), cite('dana-10-series', 'p. 5')],
  },
  {
    id: 'uneven',
    span: [QUARTER, 2 * QUARTER],
    parts: ['input-yoke', ...SHAFT, ...JOINT],
    look: closeTo(inputJoint, 120, [-0.55, 0.35, 1]),
    citations: [cite('us-army-tm-9-8000', 'p. 28-2')],
  },
  {
    id: 'second-joint',
    span: [QUARTER, 2 * QUARTER],
    parts: ['input-yoke', 'tube-yoke', 'cross'],
    look: BOTH_JOINTS,
    citations: [cite('us-army-tm-9-8000', 'p. 28-2 and 28-3'), cite('michaud-chailly-joints', 'p. 829 and 831')],
  },
  {
    id: 'other-cardan',
    span: [0, TURN],
    parts: WHEEL,
    look: closeTo(wheelJoint, 215, [-0.35, 0.3, 1]),
    citations: [cite('larousse-cardan', 'cardan'), cite('ntn-snr-cvj', 'p. 3'), cite('us-army-tm-9-8000', 'p. 28-5')],
  },
  {
    // The outer race is seen through, or it would hide the answer
    id: 'balls',
    span: [0, TURN],
    parts: ['wheel-shaft', 'inner-race', 'cage', 'ball'],
    answers: ['ball'],
    look: closeTo(wheelJoint, 62, [-0.75, 0.35, 1]),
    citations: [cite('us-army-tm-9-8000', 'p. 28-5')],
  },
  {
    id: 'halfway',
    span: [0, TURN],
    parts: ['wheel-shaft', 'cage', 'ball'],
    look: closeTo(wheelJoint, 80, [0, 0.12, 1]),
    citations: [cite('us-army-tm-9-8000', 'p. 28-5'), cite('us-6267682', 'col. 1')],
  },
];
