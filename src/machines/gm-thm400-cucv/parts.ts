import type { Part } from '../../core/machine.ts';
import type { Citations } from '../../core/source.ts';
import type { Vector } from '../../core/vector.ts';
import { cite } from '../../sources.ts';
import type { FactId } from './facts.ts';
import { along } from './section.ts';

export const groups = ['converter', 'oil', 'clutches', 'gears', 'controls', 'casing'] as const;

type GroupId = (typeof groups)[number];
type Piece = Part<FactId, GroupId>;

const PATENT = 'us-patent-3321056';
const REPAIR = 'us-army-tm-9-2320-289-34';
const PARTS_LIST = 'us-army-tm-9-2320-289-34p';
const SECTION = cite(PATENT, 'fig. 1a');
const CLUTCH_CHART = cite(PATENT, 'col. 5 and 6');
const CONVERTER = cite('us-army-tm-9-8000', 'p. 21-15 to 21-17');
const SIMPSON = cite('us-army-tm-9-8000', 'p. 23-8 to 23-11');
const ONE_WAY = cite('us-army-tm-9-8000', 'p. 23-5');
const BAND = cite('us-army-tm-9-8000', 'p. 23-4');

/** Pulled apart, the parts line up as in the drawings of the Army: one row for the engine side, and so on down. */
const ROWS = { converter: 250, clutches: 0, gears: -250, controls: -470 } as const;

/** @param x where the part goes along its row, and where the drawing of the patent has it */
function apart(row: keyof typeof ROWS, to: number, x: number): Vector {
  return [to - along(x), ROWS[row], 0];
}

/** Plates stay in their order, with room to see each one. */
function spread(count: number, first: number, x: number): Vector[] {
  return Array.from({ length: count }, (_, i) => apart('clutches', first + 28 * i, x));
}

function turningSteel(explode: Piece['explode'], roleCitations: Citations, facts: readonly FactId[] = []) {
  return { roleCitations, facts, material: 'steel', explode } as const;
}

function inConverter(explode: Vector, facts: readonly FactId[]) {
  return {
    group: 'converter',
    ...turningSteel(explode, [CONVERTER, SECTION], facts),
    furtherReading: CONVERTER,
  } as const satisfies Piece;
}

function inOilPump(explode: Vector, facts: readonly FactId[] = []) {
  const citation = cite(REPAIR, 'p. 5-72 to 5-81');
  return {
    group: 'oil',
    ...turningSteel(explode, [citation, SECTION], facts),
    furtherReading: citation,
  } as const satisfies Piece;
}

function inClutch(explode: Piece['explode'], page: string, facts: readonly FactId[] = []) {
  return {
    group: 'clutches',
    ...turningSteel(explode, [CLUTCH_CHART, cite(REPAIR, page)], facts),
    furtherReading: CLUTCH_CHART,
  } as const satisfies Piece;
}

function oneWay(explode: Vector, page: string) {
  return {
    group: 'clutches',
    ...turningSteel(explode, [ONE_WAY, CLUTCH_CHART, cite(REPAIR, page)]),
    furtherReading: ONE_WAY,
    material: 'polished-steel',
  } as const satisfies Piece;
}

function inTrain(explode: Vector, facts: readonly FactId[] = []) {
  return {
    group: 'gears',
    ...turningSteel(explode, [SIMPSON, CLUTCH_CHART], facts),
    furtherReading: SIMPSON,
  } as const satisfies Piece;
}

interface Control {
  explode: Piece['explode'];
  page: string;
  roleCitations?: Citations;
  facts?: readonly FactId[];
}

function control({ explode, page, roleCitations = [CLUTCH_CHART], facts = [] }: Control) {
  const citation = cite(REPAIR, page);
  return {
    group: 'controls',
    ...turningSteel(explode, [citation, ...roleCitations], facts),
    furtherReading: citation,
  } as const satisfies Piece;
}

const FORWARD = 'p. 5-82 to 5-91';
const DIRECT = 'p. 5-92 to 5-102';
const INTERMEDIATE = 'p. 5-106 to 5-114';
const RATIO_TEETH = ['sunTeeth', 'planetTeeth', 'ringTeeth'] as const;
const VALVES = cite(PATENT, 'col. 8, 9, 14 and 15');

/** Pulled out of their bores, to the left of the truck. */
const VALVES_OUT: Vector = [-120, ROWS.controls, 190];

export const parts = {
  'converter-cover': inConverter(apart('converter', -730, 110), ['converterDiameter']),
  'turbine': inConverter(apart('converter', -590, 250), ['turbineBlades', 'turbinePulling', 'turbineCruising']),
  'stator': inConverter(apart('converter', -470, 480), ['statorBlades', 'converterRatio', 'statorCruising']),
  'converter-pump': inConverter(apart('converter', -340, 680), ['pumpBlades', 'converterDiameter']),
  'stator-shaft': { ...inConverter(apart('converter', -170, 880), []), furtherReading: SECTION },
  'pump-body': { ...inOilPump(apart('converter', 0, 960)), material: 'cast-iron' },
  'pump-driven-gear': inOilPump(apart('converter', 90, 998), ['oilPumpDrivenTeeth', 'oilPumpModule']),
  'pump-drive-gear': inOilPump(apart('converter', 160, 998), ['oilPumpDriveTeeth', 'oilPumpModule']),
  'pump-cover': { ...inOilPump(apart('converter', 250, 1150)), material: 'cast-iron' },
  'pump-bolts': inOilPump(apart('converter', 380, 1070)),
  'oil-filter': { ...inOilPump([90, ROWS.controls - 90, 0]), material: 'black-plastic' },
  'turbine-shaft': { ...inConverter(apart('converter', 560, 850), []), furtherReading: SECTION },
  'forward-housing': inClutch(apart('clutches', -760, 1470), FORWARD),
  'forward-piston': { ...inClutch(apart('clutches', -690, 1420), FORWARD, ['pistonTravel', 'forwardStop']), material: 'aluminium' },
  'forward-spring': inClutch(apart('clutches', -650, 1555), FORWARD, ['forwardSprings', 'clutchSpringCircle', 'forwardSpringSeat', 'forwardSpringLength']),
  'forward-waved-plate': inClutch(apart('clutches', -615, 1475), 'p. 5-84', ['forwardWavedThickness']),
  'forward-faced-plate': {
    ...inClutch(spread(5, -475, 1530).toReversed(), 'p. 5-84', [
      'forwardFacedPlates',
      'facedPlateDiameter',
      'facedPlateTeeth',
      'facedPlateThickness',
    ]),
  },
  'forward-steel-plate': inClutch(
    spread(4, -489, 1530).toReversed(),
    'p. 5-84',
    ['forwardSteelThickness', 'steelPlateBore'],
  ),
  'forward-hub': inClutch(apart('clutches', -320, 1610), FORWARD, ['facedPlateTeeth']),
  'direct-hub': inClutch(apart('clutches', -270, 1740), FORWARD, ['facedPlateTeeth']),
  'front-band': { ...inClutch(apart('clutches', -200, 1875), DIRECT), roleCitations: [BAND, cite(REPAIR, `p. 2-39 and ${DIRECT.slice(3)}`)] },
  'direct-faced-plate': inClutch(spread(5, -146, 1790), 'p. 5-94', [
    'directFacedPlates',
    'facedPlateDiameter',
    'facedPlateTeeth',
    'facedPlateThickness',
  ]),
  'direct-steel-plate': inClutch(spread(5, -132, 1790), 'p. 5-94', ['directSteelThickness', 'steelPlateBore']),
  'direct-spring': inClutch(apart('clutches', 20, 1765), DIRECT, ['directSprings', 'clutchSpringCircle', 'directSpringSeat', 'directSpringLength']),
  'direct-piston': { ...inClutch(apart('clutches', 50, 1900), DIRECT, ['pistonTravel', 'directStop']), material: 'aluminium' },
  'direct-housing': inClutch(apart('clutches', 130, 1860), DIRECT),
  'intermediate-rollers': oneWay(apart('clutches', 210, 2123), 'p. 5-93'),
  'intermediate-race': oneWay(apart('clutches', 250, 2128), 'p. 5-93'),
  'backing-plate': inClutch(apart('clutches', 290, 2070), INTERMEDIATE),
  'intermediate-faced-plate': inClutch(spread(3, 320, 2135), 'p. 5-102 and 5-106', [
    'intermediateFacedPlates',
    'intermediatePlateDiameter',
    'intermediatePlateTeeth',
    'facedPlateThickness',
  ]),
  'intermediate-steel-plate': inClutch(spread(2, 334, 2135), 'p. 5-106', [
    'intermediateSteelThickness',
    'intermediateSteelBore',
  ]),
  'intermediate-waved-plate': inClutch(apart('clutches', 390, 2170), 'p. 5-106', ['intermediateWavedThickness']),
  'intermediate-piston': {
    ...inClutch(apart('clutches', 430, 2270), INTERMEDIATE, ['pistonTravel', 'intermediateStop']),
    material: 'aluminium',
  },
  'intermediate-spring': inClutch(apart('clutches', 480, 2275), INTERMEDIATE, [
    'intermediateSprings',
    'intermediateSpringCircle',
    'intermediateSpringSeat',
    'intermediateSpringLength',
  ]),
  'centre-support': { ...inClutch(apart('clutches', 600, 2260), INTERMEDIATE), material: 'cast-iron' },
  'low-rollers': oneWay(apart('gears', -680, 2480), INTERMEDIATE),
  'rear-band': {
    ...inClutch(apart('gears', -600, 2570), 'p. 5-110 to 5-120', ['bandPlay', 'rearDrumDiameter']),
    roleCitations: [BAND, CLUTCH_CHART],
    furtherReading: BAND,
  },
  'reaction-carrier': inTrain(apart('gears', -500, 2570), ['planets', 'planetDistance', 'frontSetPlace', 'rearDrumDiameter']),
  'front-planet': inTrain(apart('gears', -390, 2682), [...RATIO_TEETH, 'planets', 'planetNeedles', 'helix']),
  'sun-gear': inTrain(apart('gears', -300, 2796), [...RATIO_TEETH, 'helix']),
  'sun-shaft': inTrain(apart('gears', -130, 2360)),
  'output-carrier': inTrain(apart('gears', 60, 2875), [...RATIO_TEETH, 'planets', 'planetDistance', 'rearSetPlace']),
  'rear-planet': inTrain(apart('gears', 170, 2915), [...RATIO_TEETH, 'planets', 'planetNeedles', 'helix']),
  'rear-ring': inTrain(apart('gears', 260, 2990), [...RATIO_TEETH, 'helix']),
  'main-shaft': inTrain(apart('gears', 440, 2420)),
  'output-shaft': inTrain(apart('gears', 670, 3420), ['governorWormTeeth', 'governorWormDiameter']),
  'valve-body': {
    ...control({
      explode: [-120, ROWS.controls, 0],
      page: 'p. 5-26 to 5-37',
      roleCitations: [VALVES],
      facts: ['panDepth', 'valveDepth'],
    }),
    material: 'cast-iron',
  },
  'manual-valve': control({
    explode: VALVES_OUT,
    page: 'p. 5-29',
    roleCitations: [VALVES],
    facts: ['manualValvePlace', 'manualValveTravel'],
  }),
  'first-second-valve': control({
    explode: VALVES_OUT,
    page: 'p. 5-30',
    roleCitations: [VALVES],
    facts: ['firstSecondValvePlace', 'shiftValveTravel'],
  }),
  'second-third-valve': control({
    explode: VALVES_OUT,
    page: 'p. 5-30',
    roleCitations: [VALVES],
    facts: ['secondThirdValvePlace', 'shiftValveTravel'],
  }),
  'valve-spring': control({
    explode: [-120, ROWS.controls, 240],
    page: 'p. 5-30',
    roleCitations: [VALVES],
    facts: ['valveSpringSeat', 'valveSpringLength'],
  }),
  'governor': control({
    explode: [260, ROWS.controls + 60, -60],
    page: 'p. 5-20 to 5-23',
    roleCitations: [VALVES],
    facts: ['governorTeeth', 'governorModule', 'governorPlace'],
  }),
  'governor-cover': control({ explode: [260, ROWS.controls + 60, -110], page: 'p. 5-20' }),
  'modulator': control({
    explode: [-420, ROWS.controls, -60],
    page: 'p. 5-6 to 5-15',
    roleCitations: [cite(PATENT, 'col. 7 and 8'), cite('us-army-tm-9-2320-289-20', 'p. 1-12')],
    facts: ['modulatorPlace', 'modulatorDepth'],
  }),
  'rear-servo': control({
    explode: [360, ROWS.controls, 0],
    page: 'p. 5-44 to 5-48',
    roleCitations: [cite(PATENT, 'col. 11')],
    facts: ['servoTravel', 'servoPlace', 'servoSide'],
  }),
  'servo-cover': control({ explode: [360, ROWS.controls - 50, 0], page: 'p. 5-44 to 5-48' }),
  'case': {
    group: 'casing',
    ...turningSteel([0, 620, 0], [SECTION, cite(PARTS_LIST, 'fig. 75')]),
    furtherReading: SECTION,
    material: 'aluminium',
    casing: true,
  },
  'case-rings': {
    group: 'casing',
    ...turningSteel([0, 300, 260], [cite(REPAIR, 'p. 5-106 to 5-108')]),
    furtherReading: cite(REPAIR, 'p. 5-106 to 5-108'),
    material: 'polished-steel',
  },
  'bell-cover': {
    group: 'casing',
    ...turningSteel([-120, ROWS.controls - 60, 0], [cite(REPAIR, 'p. 5-57')]),
    furtherReading: cite(REPAIR, 'p. 5-57'),
    material: 'painted-steel',
    casing: true,
  },
  'oil-pan': {
    group: 'casing',
    ...turningSteel([-120, ROWS.controls - 180, 0], [cite(PARTS_LIST, 'fig. 72 and 79')]),
    furtherReading: cite(PARTS_LIST, 'fig. 72'),
    material: 'painted-steel',
    casing: true,
  },
} as const satisfies Record<string, Piece>;

export type PartId = keyof typeof parts;
