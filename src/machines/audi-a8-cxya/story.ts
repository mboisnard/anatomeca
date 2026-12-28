import { toRadians } from '../../core/angle.ts';
import type { Look, Story } from '../../core/story.ts';
import { cite } from '../../sources.ts';
import { COOLER, PLENUM, THROTTLE } from './air.ts';
import { chainPlanes } from './chain-drive.ts';
import { cooled, drawnIn, exhaust, intoCylinders, squeezed } from './gases.ts';
import { camshaftHeight, cylinderPosition, headFace, inBank } from './layout.ts';
import type { PartId } from './parts.ts';
import { besideTurbo, SCROLL_PLANE, TURBO } from './turbochargers.ts';

const COURSE = 'audi-ssp-920493';
const CRANK_GEAR = ['crankshaft', 'connecting-rod', 'piston', 'piston-rings', 'piston-pin'] as const;
const VALVE_GEAR = [
  'inlet-camshaft',
  'exhaust-camshaft',
  'fixed-cams',
  'sliding-cams',
  'roller-rocker',
  'rocker-support',
  'valve-spring',
  'inlet-valve',
  'exhaust-valve',
] as const;
const CHAINS = ['intermediate-gear', 'timing-chain', 'camshaft-adjuster', 'guide-rails', 'tensioning-rails'] as const;
const WHEELS = ['right-turbocharger-wheels', 'left-turbocharger-wheels'] as const;
const TURBINES = ['right-turbine-housing', 'left-turbine-housing'] as const;
const COMPRESSORS = ['right-compressor-housing', 'left-compressor-housing'] as const;
const MANIFOLDS = ['right-exhaust-manifold', 'left-exhaust-manifold'] as const;
const CHARGE_PIPES = ['right-charge-pipe', 'left-charge-pipe', 'connecting-pipe'] as const;
const INSIDE: readonly PartId[] = [...CRANK_GEAR, ...VALVE_GEAR, 'injector', 'spark-plug'];

/** A cylinder that can be shut off, close to the camera. */
const EIGHTH = cylinderPosition(8);
const SLIDING_CAMS: Look = {
  center: inBank('left', [EIGHTH, camshaftHeight + 4, 0]),
  radius: 105,
  from: [-0.35, 1, 0.75],
};

function degrees(from: number, to: number): readonly [number, number] {
  return [toRadians(from), toRadians(to)];
}

/** What a modern engine adds to the four strokes, that the Golf tells already. Then the air has its own chapter. */
export const story: Story<PartId> = [
  {
    id: 'inside',
    span: degrees(0, 720),
    parts: INSIDE,
    citations: [cite(COURSE, 'p. 6, 7 and 12')],
  },
  {
    id: 'hot-side-inside',
    span: degrees(0, 720),
    parts: [...MANIFOLDS, ...TURBINES, ...COMPRESSORS, ...WHEELS, 'bearing-housing', ...CRANK_GEAR],
    look: { center: [0, 250, 0], radius: 330, from: [-1, 0.55, 0.35] },
    citations: [cite(COURSE, 'p. 18, 73 and 74')],
  },
  {
    id: 'crankshaft',
    span: degrees(0, 720),
    parts: CRANK_GEAR,
    look: { center: [0, 60, 0], radius: 290, from: [-1, 0.35, 0.75] },
    citations: [cite(COURSE, 'p. 12 and 26')],
  },
  {
    id: 'direct-injection',
    span: degrees(90, 810),
    parts: ['injector', 'spark-plug', 'fuel-rail', 'piston', 'inlet-valve', 'exhaust-valve'],
    look: { center: inBank('left', [cylinderPosition(6), headFace + 40, 0]), radius: 130, from: [-1, 0.3, 0.9] },
    citations: [cite(COURSE, 'p. 18, 80 and 81')],
  },
  {
    id: 'rollers',
    span: degrees(360, 1080),
    parts: VALVE_GEAR,
    look: {
      center: inBank('left', [cylinderPosition(5), camshaftHeight - 40, 20]),
      radius: 110,
      from: [-1, 0.25, 0.8],
    },
    citations: [cite(COURSE, 'p. 6 and 21')],
  },
  {
    id: 'chains',
    span: degrees(0, 720),
    parts: [...CHAINS, 'crankshaft', 'inlet-camshaft', 'exhaust-camshaft'],
    look: { center: [chainPlanes.left, 170, 0], radius: 330, from: [1, 0.12, 0.35] },
    citations: [cite(COURSE, 'p. 31')],
  },
  {
    id: 'adjusters',
    span: degrees(0, 720),
    parts: ['camshaft-adjuster', 'timing-chain', 'inlet-camshaft', 'exhaust-camshaft'],
    look: { center: inBank('left', [chainPlanes.left, camshaftHeight, 0]), radius: 170, from: [1, 0.45, 0.5] },
    citations: [cite(COURSE, 'p. 29 and 30')],
  },
  {
    id: 'sliding-cams',
    span: degrees(0, 1080),
    settings: ['eight', 'four'],
    parts: [...VALVE_GEAR, 'cam-actuator', 'actuator-pin'],
    look: SLIDING_CAMS,
    citations: [cite(COURSE, 'p. 24 to 28')],
  },
  {
    id: 'four-cylinders',
    span: degrees(0, 1440),
    settings: ['four', 'four'],
    parts: INSIDE,
    look: { center: [0, 190, 0], radius: 390, from: [-0.6, 0.9, 0.45] },
    citations: [cite(COURSE, 'p. 26 and 27')],
  },
  {
    id: 'air-in',
    chapter: 'air',
    span: degrees(0, 720),
    parts: ['air-pipe', ...COMPRESSORS, ...WHEELS],
    flows: drawnIn,
    look: { center: [-180, 370, -50], radius: 270, from: [-1, 0.75, 0.25] },
    citations: [cite(COURSE, 'p. 69 and 70')],
  },
  {
    id: 'compressor',
    chapter: 'air',
    span: degrees(0, 360),
    parts: [...WHEELS, 'bearing-housing'],
    flows: squeezed,
    look: { center: besideTurbo('right', [SCROLL_PLANE + 20, 0, 0]), radius: 95, from: [-0.8, 0.45, -1] },
    citations: [cite(COURSE, 'p. 7, 70 and 75'), cite('us-army-tm-9-8000', 'p. 4-45 and 4-46')],
  },
  {
    id: 'cooler',
    chapter: 'air',
    span: degrees(0, 720),
    parts: [...CHARGE_PIPES, 'charge-air-cooler', ...COMPRESSORS],
    flows: squeezed,
    look: { center: [COOLER.center.x + 60, 170, 0], radius: 560, from: [-1, 0.5, 0.2] },
    citations: [cite(COURSE, 'p. 69 and 70')],
  },
  {
    id: 'throttle',
    chapter: 'air',
    span: degrees(0, 720),
    parts: ['throttle', 'right-cold-pipe', 'left-cold-pipe', 'inlet-valve', 'piston'],
    flows: [...cooled, ...intoCylinders],
    look: {
      center: inBank('left', [(THROTTLE.to + PLENUM.to) / 2, PLENUM.up + 20, PLENUM.out - 60]),
      radius: 270,
      from: [-0.75, 0.15, 1],
    },
    citations: [cite(COURSE, 'p. 69, 71 and 72')],
  },
  {
    id: 'two-streams',
    chapter: 'air',
    span: degrees(0, 720),
    parts: ['left-turbocharger-wheels', 'exhaust-valve', 'piston'],
    flows: exhaust,
    look: { center: besideTurbo('left', [20, -70, 10]), radius: 190, from: [-0.4, 0.8, -1] },
    citations: [cite(COURSE, 'p. 73')],
  },
  {
    id: 'turbine',
    chapter: 'air',
    span: degrees(0, 360),
    parts: [...WHEELS],
    flows: [...exhaust, ...squeezed],
    look: { center: [TURBO.turbine.from, TURBO.axis.y, 0], radius: 170, from: [0.6, 0.6, 1] },
    citations: [cite(COURSE, 'p. 74 and 75'), cite('us-army-tm-9-8000', 'p. 4-45 and 4-46')],
  },
];
