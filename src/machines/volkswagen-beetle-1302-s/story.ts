import { toRadians } from '../../core/angle.ts';
import type { Citation } from '../../core/source.ts';
import type { Look, Story } from '../../core/story.ts';
import { cite } from '../../sources.ts';
import { overCylinders, overHeads, overOil } from './air.ts';
import { cylinderPosition, pushrodPosition } from './layout.ts';
import { backToTheSump, throughCooler, throughPump, toBearings, upTheRods } from './oil.ts';
import type { PartId } from './parts.ts';

const CRANK_GEAR = ['crankshaft', 'connecting-rod', 'piston', 'piston-rings', 'piston-pin'] as const;
const VALVE_GEAR = [
  'camshaft',
  'tappet',
  'pushrod',
  'inlet-rocker',
  'exhaust-rocker',
  'rocker-shaft',
  'inlet-valve',
  'exhaust-valve',
  'valve-spring',
  'spring-retainer',
] as const;
const FAN_DRIVE: readonly PartId[] = ['crankshaft-pulley', 'v-belt', 'generator-shaft', 'cooling-fan'];

/** The engine of 1944, with the same layout. */
function manual(where: string): Citation {
  return cite('us-army-tm-e9-803', where);
}

function form(where: string): Citation {
  return cite('fia-5364', where);
}

/** From the front and a little above: both sides of the engine at once. */
const BOTH_SIDES: Look = { center: [10, 0, 0], radius: 330, from: [0.75, 0.75, 0.35] };
/** The way of one push, from the camshaft to a valve of cylinder 1. */
const ONE_SIDE: Look = { center: [pushrodPosition('inlet', 1), -50, 185], radius: 235, from: [1, 0.15, 0.25] };
const CUT_OPEN: Look = { center: [0, 90, 0], radius: 385, from: [1, 0.12, 0.2] };

function degrees(from: number, to: number): readonly [number, number] {
  return [toRadians(from), toRadians(to)];
}

/** Cylinder 1 fires at 0° and at 720°. */
export const story: Story<PartId> = [
  {
    id: 'inside',
    span: degrees(0, 360),
    parts: [...CRANK_GEAR, 'flywheel'],
    look: { center: [0, 0, 0], radius: 270, from: [-0.6, 0.75, 0.6] },
    citations: [form('p. 8'), manual('p. 62 and 71')],
  },
  {
    id: 'boxer',
    span: degrees(0, 720),
    parts: CRANK_GEAR,
    look: BOTH_SIDES,
    citations: [form('p. 8'), cite('bios-998', 'p. 14')],
  },
  {
    id: 'turns',
    span: degrees(0, 720),
    parts: [...CRANK_GEAR, 'spark-plug'],
    look: BOTH_SIDES,
    citations: [cite('bios-998', 'p. 14'), manual('p. 62')],
  },
  {
    id: 'mixture',
    span: degrees(0, 720),
    parts: ['carburettor', 'piston', 'inlet-valve', 'intake-sleeves'],
    look: { center: [-40, 150, 0], radius: 370, from: [-1, 0.4, 0.45] },
    citations: [form('p. 9 and 10'), manual('p. 81')],
  },
  {
    id: 'camshaft',
    span: degrees(0, 720),
    parts: ['crankshaft', 'crankshaft-gears', 'camshaft', 'camshaft-gear', 'tappet'],
    look: { center: [-15, -55, 0], radius: 215, from: [0.45, -0.35, 1] },
    citations: [cite('bios-998', 'p. 14'), form('p. 9')],
  },
  {
    id: 'pushrod',
    span: degrees(180, 720),
    parts: VALVE_GEAR,
    look: ONE_SIDE,
    citations: [manual('p. 66'), form('p. 9')],
  },
  {
    id: 'distributor',
    span: degrees(0, 720),
    parts: ['crankshaft', 'crankshaft-gears', 'distributor-shaft', 'ignition-leads', 'spark-plug', 'ignition-coil'],
    look: { center: [-90, 100, -20], radius: 330, from: [-1, 0.45, -0.7] },
    citations: [cite('bios-998', 'p. 14'), manual('p. 88'), cite('us-army-tm-9-8000', 'p. 15-6')],
  },
  {
    id: 'fan',
    chapter: 'air',
    span: degrees(0, 720),
    parts: FAN_DRIVE,
    flows: [...overCylinders, ...overHeads, ...overOil],
    look: { center: [-80, 140, 40], radius: 290, from: [-0.8, 0.35, 1] },
    citations: [form('p. 8 and 10'), manual('p. 87 and 88')],
  },
  {
    id: 'fins',
    chapter: 'air',
    span: degrees(0, 720),
    parts: ['cooling-fan', 'fan-housing', 'cylinder-jacket', 'cylinder', 'cylinder-head'],
    sawn: ['fan-housing', 'cylinder-jacket', 'cylinder-head'],
    flows: [...overCylinders, ...overHeads],
    look: CUT_OPEN,
    citations: [manual('p. 87 and 88'), cite('us-army-tm-9-8000', 'p. 3-4 and 3-5')],
  },
  {
    id: 'oil-in-the-wind',
    chapter: 'air',
    span: degrees(0, 720),
    parts: ['cooling-fan', 'oil-cooler'],
    flows: [...overOil, ...throughCooler],
    look: { center: [50, 190, -30], radius: 185, from: [1, 0.3, -0.55] },
    citations: [manual('p. 78 and 88'), cite('us-army-tm-9-8000', 'p. 9-12')],
  },
  {
    id: 'oil-pump',
    chapter: 'oil',
    span: degrees(0, 720),
    parts: ['oil-strainer', 'oil-pump-gears', 'camshaft', 'camshaft-gear', 'crankshaft-gears', 'oil-cooler'],
    flows: [...throughPump, ...throughCooler],
    look: { center: [-60, 20, 0], radius: 270, from: [-0.8, 0.35, -1] },
    citations: [manual('p. 76 to 80')],
  },
  {
    id: 'oil-bearings',
    chapter: 'oil',
    span: degrees(0, 720),
    parts: ['oil-cooler', 'crankshaft', 'main-bearings', 'camshaft', 'connecting-rod'],
    flows: [...throughCooler, ...toBearings],
    look: { center: [0, 20, 0], radius: 235, from: [0.35, 0.3, 1] },
    citations: [manual('p. 77'), cite('us-army-tm-9-8000', 'p. 8-13')],
  },
  {
    id: 'oil-rockers',
    chapter: 'oil',
    span: degrees(0, 720),
    parts: ['camshaft', 'tappet', 'inlet-rocker', 'exhaust-rocker', 'rocker-shaft'],
    flows: [...upTheRods, ...backToTheSump],
    look: { center: [cylinderPosition(1), -60, 190], radius: 235, from: [1, 0.12, 0.35] },
    citations: [manual('p. 76 and 77'), cite('us-army-tm-9-8000', 'p. 3-32')],
  },
];
