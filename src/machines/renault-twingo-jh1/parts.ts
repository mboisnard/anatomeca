import type { Part } from '../../core/machine.ts';
import type { Citations } from '../../core/source.ts';
import type { Vector } from '../../core/vector.ts';
import { cite } from '../../sources.ts';
import type { FactId } from './facts.ts';

export const groups = ['input', 'output', 'synchronisers', 'selection', 'differential', 'casing'] as const;

type GroupId = (typeof groups)[number];

const EXPLODED = cite('renault-jh-manual', 'p. 21-12');
const SECTION = cite('renault-jh-manual', 'p. 21-1');
const RATIOS = cite('renault-jh-manual', 'p. 21-4');
const BEARINGS = cite('ntn-snr-gearbox-bearings', 'p. 48');
const CONSTANT_MESH = cite('us-army-tm-9-8000', 'p. 22-6');
const SYNCHRONISER = cite('us-patent-2221893', 'p. 1 and 2');
const FORKS = cite('us-army-tm-9-8000', 'p. 22-2');
const IDLER = cite('us-army-tm-9-8000', 'p. 22-5');
const DIFFERENTIAL = cite('us-army-tm-9-8000', 'p. 29-1');

/** Where each line of parts goes: the primary shaft up, the differential down and back. */
const LINES = { primary: [170, -70], secondary: [0, 40], differential: [-130, 190], selection: [-190, -90] } as const;

function apart(line: keyof typeof LINES, along: number): Vector {
  const [y, z] = LINES[line];
  return [along, y, z];
}

function onShaft(line: 'primary' | 'secondary', along: number, facts: readonly FactId[]) {
  return {
    group: line === 'primary' ? 'input' : 'output',
    roleCitations: [CONSTANT_MESH, EXPLODED],
    facts,
    furtherReading: CONSTANT_MESH,
    material: 'steel',
    explode: apart(line, along),
  } as const satisfies Part<FactId, GroupId>;
}

function inDifferential(along: number, facts: readonly FactId[], roleCitations: Citations = [DIFFERENTIAL, SECTION]) {
  return {
    group: 'differential',
    roleCitations,
    facts,
    furtherReading: DIFFERENTIAL,
    material: 'steel',
    explode: apart('differential', along),
  } as const satisfies Part<FactId, GroupId>;
}

function synchroniser(explode: Part['explode'], facts: readonly FactId[]) {
  return {
    group: 'synchronisers',
    roleCitations: [CONSTANT_MESH, SYNCHRONISER, EXPLODED],
    facts,
    furtherReading: SYNCHRONISER,
    material: 'steel',
    explode,
  } as const satisfies Part<FactId, GroupId>;
}

function selection(explode: Vector, facts: readonly FactId[]) {
  return {
    group: 'selection',
    roleCitations: [FORKS, cite('renault-jh-manual', 'p. 21-29')],
    facts,
    furtherReading: FORKS,
    material: 'cast-iron',
    explode,
  } as const satisfies Part<FactId, GroupId>;
}

function turning(explode: Part['explode'], facts: readonly FactId[], group: GroupId) {
  return {
    group,
    roleCitations: [BEARINGS, SECTION],
    facts,
    furtherReading: BEARINGS,
    material: 'polished-steel',
    explode,
  } as const satisfies Part<FactId, GroupId>;
}

const CASING = { group: 'casing', roleCitations: [SECTION], facts: [], furtherReading: SECTION } as const;
/** How far the parts of each hub go along their shaft. */
const [FIRST_SECOND, THIRD_FOURTH, FIFTH] = [90, -130, -330];
const RING = 30;

export const parts = {
  'primary-shaft': {
    ...onShaft('primary', 0, ['shaftDistance']),
    explode: [0, 290, -110],
  },
  'first-primary': onShaft('primary', 190, ['firstPrimaryTeeth', 'firstSecondaryTeeth', 'helix']),
  'second-primary': onShaft('primary', 120, ['secondPrimaryTeeth', 'secondSecondaryTeeth', 'helix']),
  'third-primary': onShaft('primary', 40, ['thirdPrimaryTeeth', 'thirdSecondaryTeeth', 'helix']),
  'reverse-primary': onShaft('primary', -30, ['reversePrimaryTeeth', 'reverseSecondaryTeeth', 'idlerTeeth']),
  'fourth-primary': onShaft('primary', -80, ['fourthPrimaryTeeth', 'fourthSecondaryTeeth', 'helix']),
  'fifth-primary': onShaft('primary', -210, ['fifthPrimaryTeeth', 'fifthSecondaryTeeth', 'dogTeeth']),
  'primary-nut': {
    ...onShaft('primary', -400, []),
    roleCitations: [SECTION],
    furtherReading: SECTION,
  },
  'primary-rollers': turning(apart('primary', 240), [], 'input'),
  'secondary-shaft': {
    ...onShaft('secondary', 0, ['outputPinionTeeth', 'differentialRingTeeth', 'shaftDistance']),
    explode: [0, 90, 130],
  },
  'first-secondary': onShaft('secondary', 170, ['firstPrimaryTeeth', 'firstSecondaryTeeth', 'dogTeeth']),
  'second-secondary': onShaft('secondary', 30, ['secondPrimaryTeeth', 'secondSecondaryTeeth', 'dogTeeth']),
  'thrust-washers': {
    ...onShaft('secondary', 0, []),
    roleCitations: [EXPLODED],
    furtherReading: EXPLODED,
  },
  'third-secondary': onShaft('secondary', -30, ['thirdPrimaryTeeth', 'thirdSecondaryTeeth', 'dogTeeth']),
  'fourth-secondary': onShaft('secondary', -200, ['fourthPrimaryTeeth', 'fourthSecondaryTeeth', 'dogTeeth']),
  'fifth-secondary': onShaft('secondary', -260, ['fifthPrimaryTeeth', 'fifthSecondaryTeeth', 'helix']),
  'secondary-screw': {
    ...onShaft('secondary', -320, []),
    roleCitations: [SECTION],
    furtherReading: SECTION,
  },
  'secondary-rollers': turning(apart('secondary', 190), ['rollerBearingBore', 'rollerBearingDiameter'], 'output'),
  'shaft-bearing': turning(
    [apart('primary', -160), apart('secondary', -230)],
    ['shaftBearingBore', 'shaftBearingDiameter', 'shaftBearingWidth'],
    'casing',
  ),
  'first-second-hub': synchroniser(apart('secondary', FIRST_SECOND), ['dogTeeth']),
  'third-fourth-hub': synchroniser(apart('secondary', THIRD_FOURTH), ['dogTeeth']),
  'fifth-hub': synchroniser(apart('primary', FIFTH - 20), ['dogTeeth']),
  'first-second-sleeve': synchroniser(
    [FIRST_SECOND, LINES.secondary[0] - 110, LINES.secondary[1] + 20],
    ['dogTeeth', 'sleeveTravel'],
  ),
  'third-fourth-sleeve': synchroniser(
    [THIRD_FOURTH, LINES.secondary[0] - 110, LINES.secondary[1] + 20],
    ['reverseSecondaryTeeth', 'dogTeeth', 'sleeveTravel'],
  ),
  'fifth-sleeve': synchroniser(
    [FIFTH - 20, LINES.primary[0] + 110, LINES.primary[1]],
    ['dogTeeth', 'sleeveTravel'],
  ),
  'synchro-ring': {
    ...synchroniser([
      apart('secondary', FIRST_SECOND + RING),
      apart('secondary', FIRST_SECOND - RING),
      apart('secondary', THIRD_FOURTH + RING),
      apart('secondary', THIRD_FOURTH - RING),
      apart('primary', FIFTH + 2 * RING),
    ], ['dogTeeth', 'ringTravel']),
    material: 'brass',
  },
  'synchro-key': synchroniser([
    ...keysAround('secondary', FIRST_SECOND),
    ...keysAround('secondary', THIRD_FOURTH),
    ...keysAround('primary', FIFTH - 20),
  ], []),
  'first-second-fork': selection([60, -190, -40], ['sleeveTravel']),
  'third-fourth-fork': selection([-20, -230, 30], ['sleeveTravel']),
  'fifth-fork': selection([-160, -210, -130], ['sleeveTravel']),
  'reverse-idler': {
    ...selection([-40, -60, -190], ['idlerTeeth', 'idlerTravel', 'reverseSecondaryTeeth']),
    roleCitations: [IDLER],
    furtherReading: IDLER,
    material: 'steel',
  },
  'reverse-shaft': {
    ...selection([90, -60, -190], []),
    roleCitations: [IDLER],
    furtherReading: IDLER,
    material: 'polished-steel',
  },
  'differential-ring': inDifferential(-60, ['outputPinionTeeth', 'differentialRingTeeth'], [DIFFERENTIAL, RATIOS]),
  'differential-case': inDifferential(20, ['differentialDistance']),
  'cross-pin': { ...inDifferential(20, []), explode: [20, -10, 190], material: 'polished-steel' },
  'planet': {
    ...inDifferential(20, ['planetTeeth', 'sideGearTeeth']),
    explode: [[20, -70, 190], [20, -190, 190]],
  },
  'left-side-gear': inDifferential(-150, ['sideGearTeeth', 'planetTeeth']),
  'right-side-gear': inDifferential(200, ['sideGearTeeth', 'planetTeeth']),
  'large-bearing': turning(
    apart('differential', -10),
    ['largeBearingBore', 'largeBearingDiameter', 'largeBearingWidth'],
    'differential',
  ),
  'small-bearing': turning(
    apart('differential', 90),
    ['smallBearingBore', 'smallBearingDiameter', 'smallBearingWidth'],
    'differential',
  ),
  'gear-casing': { ...CASING, material: 'aluminium', casing: true, explode: [-560, 0, 0] },
  'clutch-casing': { ...CASING, material: 'aluminium', casing: true, explode: [420, 0, 0] },
  'joint-screws': { ...CASING, material: 'steel', casing: true, explode: [650, 0, 0] },
  'end-cover': { ...CASING, material: 'painted-steel', casing: true, explode: [-700, 0, 0] },
  'seals': { ...CASING, material: 'rubber', explode: [330, 0, 0] },
} as const satisfies Record<string, Part<FactId, GroupId>>;

export type PartId = keyof typeof parts;

/** Straight away from the shaft, each on its own side. */
function keysAround(line: 'primary' | 'secondary', along: number): Vector[] {
  const [y, z] = LINES[line];
  return [0, 120, 240].map((degrees) => {
    const angle = (degrees * Math.PI) / 180;
    return [along, y + 45 * Math.cos(angle), z + 45 * Math.sin(angle)];
  });
}
