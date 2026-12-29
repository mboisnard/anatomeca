import type { Part } from '../../core/machine.ts';
import type { Citations } from '../../core/source.ts';
import type { Vector } from '../../core/vector.ts';
import { cite } from '../../sources.ts';
import type { FactId } from './facts.ts';

export const groups = ['stator', 'rotor', 'gears', 'differential', 'parking', 'casing'] as const;

type GroupId = (typeof groups)[number];

const MOTOR = cite('ornl-benchmarking-2012', 'slide 22');
const MOTOR_SUMMARY = cite('ornl-benchmarking-2013', 'slide 10');
const REDUCER = cite('ornl-benchmarking-2012', 'slide 23');
const GEARS = cite('ornl-gearing-2013', 'p. 10 and 11');
const WINDING = cite('mcmaster-traction-machines', 'p. 54 and 64');
const LAMINATIONS = cite('mcmaster-traction-machines', 'p. 60');
const ASSEMBLY = cite('ornl-benchmarking-2012', 'slide 21');
const FIELD = cite('doe-electrical-science-4', 'module 12, p. 1 to 4');
const SYNCHRONOUS = cite('doe-electrical-science-4', 'module 12, p. 12 and 13');
const JACKET = cite('nrel-thermal-2016', 'p. 3');
const DIFFERENTIAL = cite('us-army-tm-9-8000', 'p. 29-1');

interface Described {
  facts?: readonly FactId[];
  citations?: Citations;
  explode: Part['explode'];
}

function stator({ facts = [], citations = [MOTOR, WINDING], explode }: Described) {
  return {
    group: 'stator',
    roleCitations: citations,
    facts,
    furtherReading: FIELD,
    material: 'copper',
    explode,
  } as const satisfies Part<FactId, GroupId>;
}

function rotor({ facts = [], citations = [MOTOR, LAMINATIONS], explode }: Described) {
  return {
    group: 'rotor',
    roleCitations: citations,
    facts,
    furtherReading: SYNCHRONOUS,
    material: 'steel',
    explode,
  } as const satisfies Part<FactId, GroupId>;
}

function gear({ facts = [], citations = [REDUCER, GEARS], explode }: Described) {
  return {
    group: 'gears',
    roleCitations: citations,
    facts,
    furtherReading: GEARS,
    material: 'steel',
    explode,
  } as const satisfies Part<FactId, GroupId>;
}

function inDifferential({ facts = [], citations = [DIFFERENTIAL, REDUCER], explode }: Described) {
  return {
    group: 'differential',
    roleCitations: citations,
    facts,
    furtherReading: DIFFERENTIAL,
    material: 'steel',
    explode,
  } as const satisfies Part<FactId, GroupId>;
}

function parking({ facts = [], explode }: Described) {
  return {
    group: 'parking',
    roleCitations: [REDUCER],
    facts,
    furtherReading: REDUCER,
    material: 'steel',
    explode,
  } as const satisfies Part<FactId, GroupId>;
}

function casing({ facts = [], citations = [ASSEMBLY], explode }: Described) {
  return {
    group: 'casing',
    roleCitations: citations,
    facts,
    furtherReading: citations[0],
    material: 'aluminium',
    casing: true,
    explode,
  } as const satisfies Part<FactId, GroupId>;
}

const BEARING = { material: 'polished-steel' } as const;

/** Where each line of parts goes: that of the motor stays, that of the axle goes up, the other one down. */
function intermediateLine(by: number): Vector {
  return [by, -190, 0];
}

function axleLine(by: number): Vector {
  return [by, 240, -40];
}

export const parts = {
  'stator-core': {
    ...stator({ facts: ['slots', 'statorDiameter', 'statorBore', 'statorLength', 'laminationThickness'], explode: [-420, 0, 0] }),
    material: 'steel',
  },
  'phase-a': stator({ facts: ['coilSpan', 'slots'], explode: [-420, 290, 0] }),
  'phase-b': stator({ facts: ['coilSpan', 'slots'], explode: [-420, -290, 0] }),
  'phase-c': stator({ facts: ['coilSpan', 'slots'], explode: [-420, 540, 0] }),
  'connection-ring': { ...stator({ explode: [-430, 0, 0] }), material: 'green-plastic' },
  'power-cable': {
    ...stator({ citations: [ASSEMBLY, cite('nissan-leaf-first-responders-2012', 'p. 10')], explode: [-690, 190, -108] }),
    material: 'orange-plastic',
  },
  'rotor-core': rotor({
    citations: [MOTOR, LAMINATIONS, cite('mcmaster-traction-machines', 'p. 97 to 99')],
    facts: ['rotorDiameter', 'rotorLength', 'airGap', 'skew', 'rotorMass'],
    explode: [0, 0, 0],
  }),
  'large-magnets': {
    ...rotor({ facts: ['poles', 'fieldLead', 'currentLead', 'magnets', 'largeMagnetWidth', 'largeMagnetThickness', 'magnetMass'], explode: [0, 190, 0] }),
    material: 'polished-steel',
  },
  'small-magnets': {
    ...rotor({ citations: [WINDING, LAMINATIONS, cite('mcmaster-traction-machines', 'p. 82')], facts: ['magnets', 'smallMagnetWidth', 'smallMagnetThickness', 'magnetLength'], explode: [0, 350, 0] }),
    material: 'polished-steel',
  },
  'end-plates': rotor({ citations: [MOTOR], explode: [0, -340, 0] }),
  'motor-shaft': rotor({ facts: ['shaftDiameter', 'topSpeed'], citations: [cite('ornl-motor-2013', 'slide 14'), MOTOR], explode: [0, -170, 0] }),
  'front-bearing': { ...rotor({ facts: ['motorBearingBore', 'motorBearingDiameter', 'motorBearingWidth'], citations: [MOTOR], explode: [50, 0, 0] }), ...BEARING },
  'rear-bearing': { ...rotor({ facts: ['rearBearingBore', 'rearBearingDiameter', 'rearBearingWidth'], citations: [MOTOR], explode: [-60, 0, 0] }), ...BEARING },
  'bearing-retainer': rotor({ citations: [MOTOR], explode: [30, 0, 0] }),
  'resolver-stator': { ...rotor({ facts: ['resolverTeeth'], citations: [MOTOR_SUMMARY], explode: [-150, 0, 0] }), furtherReading: MOTOR_SUMMARY },
  'resolver-rotor': { ...rotor({ facts: ['resolverLobes'], citations: [MOTOR_SUMMARY], explode: [-100, 0, 0] }), furtherReading: MOTOR_SUMMARY },
  'motor-pinion': gear({ facts: ['motorPinionTeeth', 'intermediateWheelTeeth', 'helix'], explode: [620, 0, 0] }),
  'intermediate-wheel': gear({ facts: ['intermediateWheelTeeth', 'motorPinionTeeth', 'motorToIntermediate'], explode: intermediateLine(700) }),
  'intermediate-shaft': gear({ facts: ['outputPinionTeeth', 'ringTeeth', 'intermediateToAxle'], explode: intermediateLine(560) }),
  'gear-bearing': {
    ...gear({
      facts: ['gearBearingBore', 'gearBearingDiameter', 'gearBearingWidth'],
      citations: [GEARS],
      explode: [[480, 0, 0], [710, 0, 0]],
    }),
    ...BEARING,
  },
  'shaft-bearing': {
    ...gear({
      facts: ['shaftBearingBore', 'shaftBearingDiameter', 'shaftBearingWidth'],
      explode: [intermediateLine(490), intermediateLine(790)],
    }),
    ...BEARING,
  },
  'ground-brush': { ...gear({ citations: [REDUCER, MOTOR_SUMMARY], explode: [1080, -190, 0] }), material: 'aluminium' },
  'ring-gear': gear({ facts: ['ringTeeth', 'outputPinionTeeth', 'totalRatio'], explode: axleLine(700) }),
  'ring-bolts': gear({ explode: axleLine(640) }),
  'differential-case': inDifferential({ facts: ['intermediateToAxle'], explode: axleLine(860) }),
  'cross-pin': { ...inDifferential({ explode: axleLine(540) }), material: 'polished-steel' },
  'planet': inDifferential({
    facts: ['planetTeeth', 'sideGearTeeth'],
    explode: [[540, 290, -40], [540, 190, -40]],
  }),
  'left-side-gear': inDifferential({ facts: ['sideGearTeeth', 'planetTeeth'], explode: axleLine(590) }),
  'right-side-gear': inDifferential({ facts: ['sideGearTeeth', 'planetTeeth'], explode: axleLine(500) }),
  'axle-bearing': {
    ...inDifferential({
      facts: ['axleBearingBore', 'axleBearingDiameter', 'axleBearingWidth'],
      citations: [REDUCER],
      explode: [axleLine(450), axleLine(910)],
    }),
    ...BEARING,
  },
  'parking-wheel': parking({ facts: ['parkingTeeth'], explode: [540, 0, 0] }),
  'parking-pawl': parking({ explode: [540, -60, 200] }),
  'parking-guide': parking({ explode: [500, -60, 260] }),
  'parking-rod': parking({ explode: [540, -60, 330] }),
  'parking-actuator': { ...parking({ explode: [540, 60, 330] }), material: 'black-plastic' },
  'housing': casing({
    facts: ['motorMass', 'jacketDiameter', 'jacketLength', 'channelWidth', 'channelHeight'],
    citations: [JACKET, ASSEMBLY],
    explode: [-690, 0, 0],
  }),
  'front-plate': casing({ citations: [MOTOR], explode: [190, 0, 0] }),
  'rear-cover': casing({ explode: [-760, 0, 0] }),
  'terminal-lid': casing({ explode: [-840, 0, 0] }),
  'resolver-cap': casing({ explode: [-840, 0, 0] }),
  'cover-seal': { ...casing({ explode: [-730, 0, 0] }), material: 'rubber' },
  'inner-case': casing({ facts: ['reducerMass'], citations: [REDUCER], explode: [320, 0, 0] }),
  'outer-case': casing({ facts: ['reducerMass'], citations: [REDUCER], explode: [960, 0, 0] }),
  'case-screws': { ...casing({ citations: [REDUCER], explode: [1040, 0, 0] }), material: 'steel' },
  'seals': { ...casing({ citations: [REDUCER], explode: [400, 0, 0] }), material: 'rubber' },
} as const satisfies Record<string, Part<FactId, GroupId>>;

export type PartId = keyof typeof parts;
