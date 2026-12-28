import { toRadians } from '../../core/angle.ts';
import type { Look, Story } from '../../core/story.ts';
import { cite } from '../../sources.ts';
import { camshaftHeight, deckHeight, distributorFace, inBank, journalPositions } from './layout.ts';
import type { PartId } from './parts.ts';
import { PLENUM } from './passages.ts';
import { beltPlane } from './timing-drive.ts';

const MANUAL = 'ferrari-308-qv-workshop-manual';
const [FIRST_JOURNAL = 0] = journalPositions;
const CRANK_GEAR = ['crankshaft', 'connecting-rod', 'piston', 'piston-rings', 'piston-pin'] as const;
const VALVE_GEAR = ['camshaft', 'tappet', 'valve-spring', 'inlet-valve', 'exhaust-valve'] as const;
const TIMING = ['crankshaft-gear', 'timing-shaft', 'camshaft-pulley', 'timing-belt', 'tensioner'] as const;
const INSIDE: readonly PartId[] = [...CRANK_GEAR, ...VALVE_GEAR, 'spark-plug'];

/** Straight along the crankshaft, as on a drawing: the two banks and their angle. */
const FROM_THE_BELTS: Look = { center: [0, 150, 0], radius: 300, from: [-1, 0.12, 0.12] };

function degrees(from: number, to: number): readonly [number, number] {
  return [toRadians(from), toRadians(to)];
}

/** From the crankshaft up to the camshafts, then the air and the sparks. The Golf tells the four strokes already. */
export const story: Story<PartId> = [
  {
    id: 'inside',
    span: degrees(0, 360),
    parts: [...INSIDE, 'flywheel'],
    citations: [cite('fia-b-241', 'p. 2'), cite(MANUAL, 'p. B1 and B2')],
  },
  {
    id: 'shared-journal',
    span: degrees(0, 360),
    parts: ['crankshaft', 'connecting-rod', 'piston', 'piston-pin'],
    look: { center: [FIRST_JOURNAL, 70, 0], radius: 150, from: [-0.75, 0.45, 0.9] },
    citations: [cite('ferrari-308-qv-us-manual', 'p. 71, fig. 63'), cite(MANUAL, 'p. B1')],
  },
  {
    id: 'quarter-turn',
    span: degrees(0, 180),
    parts: CRANK_GEAR,
    look: FROM_THE_BELTS,
    citations: [cite('ferrari-308-qv-us-manual', 'p. 14 and 71')],
  },
  {
    id: 'flat-crankshaft',
    span: degrees(0, 360),
    parts: ['crankshaft', 'flywheel'],
    look: { center: [0, 0, 0], radius: 260, from: [-0.5, 0.35, 1] },
    citations: [cite(MANUAL, 'p. B2 and B10'), cite('ferrari-308-qv-us-manual', 'p. 71, fig. 63')],
  },
  {
    id: 'firing-order',
    span: degrees(0, 720),
    parts: INSIDE,
    look: { center: [0, 190, 0], radius: 400, from: [-0.5, 1, 0.12] },
    citations: [cite('ferrari-308-qv-us-manual', 'p. 14')],
  },
  {
    id: 'four-valves',
    span: degrees(360, 1080),
    parts: ['inlet-valve', 'exhaust-valve', 'spark-plug', 'piston'],
    look: { center: inBank('left', [FIRST_JOURNAL + 20, deckHeight + 12, 0]), radius: 95, from: [-0.8, -0.35, 1] },
    citations: [cite('fia-b-241', 'p. 3 to 5'), cite(MANUAL, 'p. B23')],
  },
  {
    id: 'camshafts',
    span: degrees(360, 1080),
    parts: VALVE_GEAR,
    look: { center: inBank('left', [FIRST_JOURNAL + 40, camshaftHeight - 40, 0]), radius: 130, from: [-0.8, 0.9, 0.7] },
    citations: [cite('fia-b-241', 'p. 4'), cite(MANUAL, 'p. B1, B2 and B23')],
  },
  {
    id: 'two-belts',
    span: degrees(0, 720),
    parts: [...TIMING, 'camshaft', 'crankshaft'],
    look: { center: [beltPlane, 150, 20], radius: 370, from: [-1, -0.12, 0.3] },
    citations: [cite('ferrari-308-qv-us-manual', 'p. 65'), cite(MANUAL, 'p. B2 and B37')],
  },
  {
    // The manifolds and the chamber are not among the parts: they have to be seen through
    id: 'air',
    span: degrees(0, 720),
    parts: ['throttle-body', 'inlet-valve', 'piston'],
    look: { center: [0, PLENUM.bottom - 80, 0], radius: 250, from: [-0.8, 0.5, -1] },
    citations: [cite('fia-b-241', 'p. 4'), cite(MANUAL, 'p. B1')],
  },
  {
    id: 'two-distributors',
    span: degrees(0, 720),
    parts: ['distributor-rotor', 'ignition-leads', 'spark-plug', 'camshaft'],
    look: { center: [distributorFace('left') - 60, 240, 0], radius: 380, from: [1, 0.7, 0.35] },
    citations: [cite('fia-b-241', 'p. 5'), cite(MANUAL, 'p. B2 and C6')],
  },
];
