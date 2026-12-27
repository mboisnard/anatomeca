import { toRadians } from '../../core/angle.ts';
import type { Look, Story } from '../../core/story.ts';
import { cite } from '../../sources.ts';
import { aroundCylinders, largeCircuit, smallCircuit, throughHead, throughPump } from './coolant.ts';
import { coolantPump, cylinderPosition, deckHeight, oilFilter } from './layout.ts';
import { intoPump, throughFilter, toCamshaft, toCrankshaft, wholeLoop } from './oil.ts';
import type { PartId } from './parts.ts';

const CYLINDER_1 = cylinderPosition(1);
const VALVE_GEAR = ['camshaft', 'tappet', 'valve-spring', 'inlet-valve', 'exhaust-valve'] as const;
const CRANK_GEAR = ['crankshaft', 'connecting-rod', 'piston', 'piston-rings', 'piston-pin'] as const;
const PUMP_DRIVE = ['crankshaft-sprocket', 'timing-belt', 'intermediate-shaft', 'distributor-rotor'] as const;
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
  {
    id: 'oil-pump',
    chapter: 'oil',
    span: degrees(0, 720),
    parts: PUMP_DRIVE,
    flows: intoPump,
    answers: ['distributor-rotor'],
    look: { center: [60, 0, 60], radius: 190, from: [0.45, 0.3, 1] },
    citations: [cite('vw-golf-manual', 'Repair Groups 13, 17 and 28'), cite('vw-diesel-data-base', 'p. 185 and 211')],
  },
  {
    id: 'oil-filter',
    chapter: 'oil',
    span: degrees(0, 720),
    parts: ['distributor-rotor'],
    flows: [...intoPump, ...throughFilter],
    look: { center: [oilFilter[0], 32, 110], radius: 140, from: [-0.55, 0.2, 1] },
    citations: [cite('vw-diesel-data-base', 'p. 185 and 211'), cite('us-army-tm-9-8000', 'p. 8-7 to 8-9')],
  },
  {
    id: 'oil-crankshaft',
    chapter: 'oil',
    span: degrees(0, 720),
    parts: ['connecting-rod', 'piston', 'piston-pin', 'main-bearing-caps'],
    flows: toCrankshaft,
    look: { center: [0, 45, 20], radius: 215, from: [0.35, 0.3, 1] },
    citations: [cite('vw-diesel-data-base', 'p. 185, 186 and 211'), cite('us-army-tm-9-8000', 'p. 8-13')],
  },
  {
    id: 'oil-camshaft',
    chapter: 'oil',
    span: degrees(0, 720),
    parts: VALVE_GEAR,
    flows: toCamshaft,
    look: { center: [0, deckHeight + 30, 20], radius: 225, from: [0.3, 0.35, 1] },
    citations: [cite('vw-diesel-data-base', 'p. 211')],
  },
  {
    id: 'oil-return',
    chapter: 'oil',
    span: degrees(0, 720),
    parts: [...VALVE_GEAR, 'connecting-rod', 'piston', 'intermediate-shaft', 'distributor-rotor'],
    flows: wholeLoop,
    citations: [cite('vw-diesel-data-base', 'p. 211')],
  },
  {
    id: 'coolant-pump',
    chapter: 'coolant',
    span: degrees(0, 720),
    parts: ['crankshaft-pulley', 'v-belt', 'coolant-pump-impeller', 'timing-belt', 'crankshaft-sprocket'],
    flows: throughPump,
    answers: ['v-belt'],
    look: { center: [coolantPump[0] + 60, 45, 90], radius: 165, from: [0.75, 0.3, 1] },
    citations: [cite('vw-diesel-data-base', 'p. 211'), cite('us-army-tm-9-8000', 'p. 9-4')],
  },
  {
    id: 'coolant-block',
    chapter: 'coolant',
    span: degrees(0, 720),
    parts: ['piston', 'connecting-rod', 'inlet-valve', 'exhaust-valve'],
    flows: [...throughPump, ...aroundCylinders, ...throughHead],
    look: { center: [0, deckHeight - 20, 10], radius: 215, from: [-0.35, 0.45, 1] },
    citations: [cite('vw-diesel-data-base', 'p. 185, 186 and 212'), cite('us-army-tm-9-8000', 'p. 9-1 and 9-2')],
  },
  {
    id: 'coolant-cold',
    chapter: 'coolant',
    span: degrees(0, 720),
    parts: ['v-belt', 'coolant-pump-impeller', 'piston'],
    flows: smallCircuit,
    look: { center: [-45, 130, 60], radius: 240, from: [0.25, 0.25, 1] },
    citations: [
      cite('vw-diesel-data-base', 'p. 211 and 212'),
      cite('us-army-tm-9-8000', 'p. 9-6'),
      cite('fia-a-5096', 'photo D'),
    ],
  },
  {
    id: 'coolant-warm',
    chapter: 'coolant',
    span: degrees(0, 720),
    parts: ['v-belt', 'coolant-pump-impeller', 'piston'],
    flows: largeCircuit,
    look: { center: [-30, 115, 120], radius: 260, from: [1, 0.3, 0.55] },
    citations: [cite('vw-diesel-data-base', 'p. 211 and 212')],
  },
  {
    id: 'coolant-thermostat',
    chapter: 'coolant',
    span: degrees(0, 720),
    parts: ['v-belt', 'coolant-pump-impeller', 'piston'],
    flows: largeCircuit,
    citations: [
      cite('vw-diesel-data-base', 'p. 211'),
      cite('vw-classic-parts-coolant-pump', 'items 11 and (11)'),
      cite('vw-golf-manual', 'Thermostat'),
    ],
  },
];
