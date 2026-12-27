import { toRadians } from '../../core/angle.ts';
import type { Look, Story } from '../../core/story.ts';
import { cite } from '../../sources.ts';
import { cylinderPosition, deckHeight } from './layout.ts';
import type { PartId } from './parts.ts';

const CYLINDER_1 = cylinderPosition(1);
const VALVE_GEAR = ['camshaft', 'tappet', 'valve-spring', 'inlet-valve', 'exhaust-valve'] as const;
const CRANK_GEAR = ['crankshaft', 'connecting-rod', 'piston', 'piston-rings', 'piston-pin'] as const;
const INSIDE: readonly PartId[] = [...CRANK_GEAR, ...VALVE_GEAR, 'spark-plug'];

/** Cylinder 1 from the camshaft to the crankshaft, slightly from the side so that the ports show behind. */
const FIRST_CYLINDER: Look = { center: [CYLINDER_1 + 20, deckHeight - 20, 0], radius: 200, from: [-0.75, 0.3, 1] };

function degrees(from: number, to: number): readonly [number, number] {
  return [toRadians(from), toRadians(to)];
}

/** Follows cylinder 1, which fires at 0° and at 720°. */
export const story: Story<PartId> = [
  {
    id: 'inside',
    span: degrees(0, 360),
    parts: [...INSIDE, 'flywheel'],
    citations: [cite('us-army-tm-9-8000', 'p. 2-1')],
  },
  {
    // The manifold is not among the parts: it has to be seen through
    id: 'air',
    span: degrees(0, 720),
    parts: ['throttle-body', 'inlet-valve', 'piston'],
    look: { center: [0, 345, -90], radius: 215, from: [0.35, 0.4, -1] },
    citations: [cite('us-army-tm-9-8000', 'p. 4-9 and 4-42'), cite('fia-a-5096', 'p. 4')],
  },
  {
    id: 'intake',
    span: degrees(360, 540),
    parts: INSIDE,
    look: FIRST_CYLINDER,
    citations: [cite('us-army-tm-9-8000', 'p. 2-4')],
  },
  {
    id: 'compression',
    span: degrees(540, 700),
    parts: INSIDE,
    look: FIRST_CYLINDER,
    citations: [cite('us-army-tm-9-8000', 'p. 2-4')],
  },
  {
    id: 'spark',
    span: degrees(700, 735),
    parts: INSIDE,
    look: { center: [CYLINDER_1, deckHeight, 0], radius: 75, from: [-0.6, 0.1, 1] },
    citations: [cite('us-army-tm-9-8000', 'p. 2-4 and 15-1')],
  },
  {
    id: 'power',
    span: degrees(735, 900),
    parts: INSIDE,
    answers: ['piston', 'piston-rings'],
    look: FIRST_CYLINDER,
    citations: [cite('us-army-tm-9-8000', 'p. 2-4')],
  },
  {
    id: 'exhaust',
    span: degrees(900, 1080),
    parts: INSIDE,
    look: FIRST_CYLINDER,
    citations: [cite('us-army-tm-9-8000', 'p. 2-4')],
  },
  {
    id: 'valves',
    span: degrees(1080, 1800),
    parts: [...VALVE_GEAR, 'timing-belt', 'camshaft-sprocket', 'crankshaft-sprocket', 'tensioner', 'crankshaft'],
    look: { center: [CYLINDER_1 / 2, deckHeight - 40, 0], radius: 250, from: [-0.45, 0.25, 1] },
    citations: [cite('us-army-tm-9-8000', 'p. 2-4 and 2-7')],
  },
  {
    id: 'turns',
    span: degrees(360, 1080),
    parts: INSIDE,
    citations: [cite('us-army-tm-9-8000', 'p. 2-18 and 3-18'), cite('vw-golf-manual', 'Repair Groups 10 and 13')],
  },
  {
    id: 'distributor',
    span: degrees(360, 1080),
    parts: ['distributor-rotor', 'ignition-leads', 'spark-plug', 'intermediate-shaft', 'piston'],
    answers: ['distributor-rotor'],
    look: { center: [40, 190, 90], radius: 175, from: [0.35, 0.75, 1] },
    citations: [cite('us-army-tm-9-8000', 'p. 15-6')],
  },
  {
    id: 'flywheel',
    span: degrees(360, 1080),
    parts: ['crankshaft', 'flywheel', 'connecting-rod', 'piston'],
    look: { center: [40, 60, 0], radius: 250, from: [1, 0.35, 0.9] },
    citations: [cite('us-army-tm-9-8000', 'p. 2-7')],
  },
];
