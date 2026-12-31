import { toRadians } from '../../core/angle.ts';
import type { Look, Story } from '../../core/story.ts';
import { cite } from '../../sources.ts';
import { aroundLiners, throughHead, throughPump, wholeCircuit } from './coolant.ts';
import { CAMSHAFT, cylinderPosition, HEAD_FACE } from './layout.ts';
import type { PartId } from './parts.ts';
import { CARBURETTOR, plugAxis } from './passages.ts';
import { BELT_PLANE, CHAIN_PLANE, FLYWHEEL_END, HEAD_END } from './stations.ts';

const CYLINDER_1 = cylinderPosition(1);
const VALVES = ['inlet-valve', 'exhaust-valve', 'valve-spring', 'spring-retainer'] as const;
const ROCKERS = ['front-rocker', 'rear-rocker', 'rocker-shaft'] as const;
const VALVE_GEAR = ['camshaft', 'tappet', 'pushrod', ...ROCKERS, ...VALVES] as const;
const CRANK_GEAR = ['crankshaft', 'connecting-rod', 'piston', 'piston-rings', 'piston-pin'] as const;
const CHAIN_DRIVE = ['timing-chain', 'crankshaft-sprocket', 'camshaft-sprocket', 'chain-tensioner'] as const;
const PUMP_DRIVE = [
  'camshaft',
  'camshaft-pulley',
  'water-pump-belt',
  'belt-roller',
  'belt-tensioner',
  'water-pump-pulley',
  'water-pump-impeller',
] as const;
const INSIDE: readonly PartId[] = [...CRANK_GEAR, ...VALVE_GEAR, 'spark-plug'];

/** Cylinder 1 from the rockers to the crankshaft, a little from the side so that the rods show beside it. */
const FIRST_CYLINDER: Look = { center: [CYLINDER_1 - 10, 170, 20], radius: 205, from: [-0.8, 0.25, 1] };
/** The same cylinder, from the chain: the camshaft on the right, the valve at the top left. */
const ACROSS: Look = { center: [CYLINDER_1, 225, 20], radius: 130, from: [-1, 0.12, 0.42] };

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
    id: 'air',
    span: degrees(0, 720),
    parts: ['carburettor', 'air-filter', 'inlet-valve', 'piston'],
    look: { center: [0, HEAD_FACE + 105, CARBURETTOR.z / 2], radius: 215, from: [-0.45, 0.35, -1] },
    citations: [
      cite('us-army-tm-9-8000', 'p. 4-9, 4-11, 4-13 and 4-14'),
      cite('motor-sport-small-engines', 'p. 22'),
      cite('fia-5313', 'group A, p. 3, 4 and 12'),
    ],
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
    look: { center: [CYLINDER_1, plugAxis.position[1], 10], radius: 80, from: [-0.6, 0.15, 1] },
    citations: [cite('us-army-tm-9-8000', 'p. 2-4 and 15-6')],
  },
  {
    id: 'power',
    span: degrees(735, 900),
    parts: INSIDE,
    look: FIRST_CYLINDER,
    citations: [cite('us-army-tm-9-8000', 'p. 2-4')],
  },
  {
    id: 'exhaust',
    span: degrees(900, 1080),
    parts: INSIDE,
    look: FIRST_CYLINDER,
    citations: [cite('us-army-tm-9-8000', 'p. 2-4'), cite('la-4l-de-sylvie-manifold', 'Dépose du collecteur')],
  },
  {
    id: 'turns',
    span: degrees(360, 1080),
    parts: INSIDE,
    citations: [
      cite('us-army-tm-9-8000', 'p. 2-18 and 3-18'),
      cite('la-4l-de-sylvie-valves', 'whole page'),
      cite('club-r9-r11-valves', 'p. 3'),
      cite('la-4l-de-sylvie-ignition', 'Réglage de l’écartement des contacts'),
    ],
  },
  {
    id: 'distributor',
    span: degrees(360, 1080),
    parts: ['distributor-rotor', 'ignition-leads', 'spark-plug', 'distributor-gear', 'camshaft', 'oil-pump-drive'],
    look: { center: [5, 195, 85], radius: 180, from: [-0.5, 0.6, 1] },
    citations: [
      cite('us-army-tm-9-8000', 'p. 3-31 and 15-6'),
      cite('la-4l-de-sylvie-oil-pump', 'whole page'),
    ],
  },
  {
    id: 'oil-pump',
    span: degrees(0, 720),
    parts: ['oil-pump-drive', 'oil-pump-idler', 'distributor-gear', 'camshaft', 'distributor-rotor'],
    look: { center: [0, 60, 80], radius: 160, from: [-0.75, 0.15, 1] },
    citations: [cite('la-4l-de-sylvie-oil-pump', 'whole page'), cite('us-army-tm-9-8000', 'p. 3-31 and 8-6.1')],
  },
  {
    id: 'flywheel',
    span: degrees(360, 1080),
    parts: ['crankshaft', 'flywheel', 'connecting-rod', 'piston'],
    look: { center: [FLYWHEEL_END / 4, 60, 0], radius: 260, from: [1, 0.35, 0.9] },
    citations: [cite('us-army-tm-9-8000', 'p. 2-7 and 3-22')],
  },
  {
    id: 'low-camshaft',
    chapter: 'valves',
    span: degrees(1080, 1800),
    parts: [...VALVE_GEAR, ...CHAIN_DRIVE, 'crankshaft'],
    look: { center: [-20, 200, 40], radius: 235, from: [-0.7, 0.25, 1] },
    citations: [
      cite('fia-5313', 'group A, p. 4'),
      cite('us-army-tm-9-8000', 'p. 3-29 to 3-32'),
      cite('fia-a-5096', 'p. 2, 4-5'),
    ],
  },
  {
    id: 'pushrods',
    chapter: 'valves',
    span: degrees(810, 1150),
    parts: VALVE_GEAR,
    look: ACROSS,
    citations: [cite('us-army-tm-9-8000', 'p. 3-31 and 3-32')],
  },
  {
    id: 'rockers',
    chapter: 'valves',
    span: degrees(810, 1150),
    parts: [...ROCKERS, ...VALVES, 'pushrod'],
    look: { center: [CYLINDER_1, HEAD_FACE + 90, 0], radius: 75, from: [-1, 0.45, 0.6] },
    citations: [
      cite('us-army-tm-9-8000', 'p. 3-32 and 3-33'),
      cite('fia-5313', 'group A, p. 4 and group N, p. 3'),
    ],
  },
  {
    id: 'clearance',
    chapter: 'valves',
    span: degrees(1080, 1440),
    parts: [...ROCKERS, ...VALVES, 'pushrod'],
    look: { center: [CYLINDER_1, HEAD_FACE + 92, -35], radius: 42, from: [0.35, 0.35, -1] },
    citations: [
      cite('us-army-tm-9-8000', 'p. 3-33 and 3-34'),
      cite('la-4l-de-sylvie-valves', 'whole page'),
      cite('club-r9-r11-valves', 'whole sheet'),
    ],
  },
  {
    id: 'why-low',
    chapter: 'valves',
    span: degrees(0, 720),
    parts: ['camshaft', 'tappet', 'pushrod', 'crankshaft'],
    look: { center: [0, CAMSHAFT[1] + 30, 40], radius: 200, from: [-0.4, 0.15, 1] },
    citations: [cite('motor-sport-small-engines', 'p. 22')],
  },
  {
    id: 'chain',
    chapter: 'valves',
    span: degrees(0, 720),
    parts: [...CHAIN_DRIVE, 'camshaft', 'crankshaft'],
    look: { center: [CHAIN_PLANE, CAMSHAFT[1] / 2 + 5, 35], radius: 135, from: [-1, 0.12, 0.35] },
    citations: [
      cite('us-army-tm-9-8000', 'p. 3-29 to 3-31'),
      cite('motor-sport-small-engines', 'p. 22'),
      cite('fia-5313', 'group A, p. 4'),
      cite('fia-a-5096', 'p. 4'),
      cite('ntn-snr-timing', 'p. 3'),
    ],
  },
  {
    id: 'liners',
    chapter: 'liners',
    span: degrees(0, 720),
    parts: ['block', 'cylinder-liner', 'piston', 'connecting-rod', 'crankshaft'],
    sawn: ['block'],
    look: { center: [0, 130, 0], radius: 205, from: [-0.45, 0.4, 1] },
    citations: [
      cite('us-army-tm-9-8000', 'p. 3-2'),
      cite('motor-sport-small-engines', 'p. 22'),
      cite('la-4l-de-sylvie-teardown', 'Dépose des pistons et chemises'),
    ],
  },
  {
    id: 'coolant-around',
    chapter: 'liners',
    span: degrees(0, 720),
    parts: ['cylinder-liner', 'piston'],
    flows: aroundLiners,
    look: { center: [40, 145, 0], radius: 125, from: [-0.45, 0.35, 1] },
    citations: [
      cite('us-army-tm-9-8000', 'p. 3-2 and 9-1'),
      cite('motor-sport-small-engines', 'p. 22'),
      cite('la-4l-de-sylvie-teardown', 'Blocage des chemises'),
    ],
  },
  {
    id: 'new-liners',
    chapter: 'liners',
    span: degrees(0, 720),
    parts: ['cylinder-liner', 'block', 'piston'],
    sawn: ['block'],
    look: { center: [CYLINDER_1 / 2, 150, 0], radius: 150, from: [-0.5, 0.7, 1] },
    citations: [cite('motor-sport-small-engines', 'p. 22')],
  },
  {
    id: 'water-pump',
    chapter: 'coolant',
    span: degrees(0, 720),
    parts: PUMP_DRIVE,
    flows: throughPump,
    look: { center: [BELT_PLANE - 40, HEAD_FACE + 10, 20], radius: 165, from: [1, 0.25, 0.8] },
    citations: [
      cite('us-army-tm-9-8000', 'p. 9-4'),
      cite('fia-5313', 'group A, p. 11'),
      cite('la-4l-de-sylvie-belts', 'Courroie de pompe à eau'),
    ],
  },
  {
    id: 'coolant-head',
    chapter: 'coolant',
    span: degrees(0, 720),
    parts: ['cylinder-liner', 'inlet-valve', 'exhaust-valve', 'water-pump-impeller'],
    flows: wholeCircuit,
    look: { center: [20, HEAD_FACE - 10, 0], radius: 220, from: [-0.35, 0.45, 1] },
    citations: [cite('us-army-tm-9-8000', 'p. 9-1 and 9-2'), cite('la-4l-de-sylvie-water-pump', 'whole page')],
  },
  {
    id: 'radiator',
    chapter: 'coolant',
    span: degrees(0, 720),
    parts: ['water-pump', 'water-pump-pulley', 'cylinder-liner'],
    flows: [...throughHead, ...throughPump],
    look: { center: [HEAD_END - 20, HEAD_FACE + 45, 0], radius: 150, from: [-0.7, 0.7, 0.3] },
    citations: [cite('us-army-tm-9-8000', 'p. 9-1 and 9-2'), cite('la-4l-de-sylvie-water-pump', 'whole page')],
  },
];
