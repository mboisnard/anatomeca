import type { Part } from '../../core/machine.ts';
import type { Citation } from '../../core/source.ts';
import type { Vector } from '../../core/vector.ts';
import { cite } from '../../sources.ts';
import type { FactId } from './facts.ts';
import { bankOf, BANKS, CYLINDERS, sideOf, VALVE_KINDS } from './layout.ts';

export const groups = ['bottom-end', 'cylinders', 'valve-train', 'cooling', 'oil', 'intake', 'exhaust', 'ignition'] as const;

type GroupId = (typeof groups)[number];

function book(where: string): Citation {
  return cite('us-army-tm-9-8000', where);
}

/** The form of the car itself, then that of its sister with the smaller engine, which has more photos. */
function form(where: string): Citation {
  return cite('fia-5364', where);
}

function sister(where: string): Citation {
  return cite('fia-5363', where);
}

/** The engine of 1944, with the same layout. */
function manual(where: string): Citation {
  return cite('us-army-tm-e9-803', where);
}

function report(where: string): Citation {
  return cite('bios-998', where);
}

/** Pulled apart, what belongs to a side leaves by it. */
function outwards(distance: number, up = 0): Vector[] {
  return CYLINDERS.map((cylinder) => [0, up, sideOf(bankOf(cylinder)) * distance]);
}

function perBank(distance: number, up = 0): Vector[] {
  return BANKS.map((bank) => [0, up, sideOf(bank) * distance]);
}

/** The copies of the inlet valves come first, then those of the exhaust valves. */
function perValve(distance: number, up = 0): Vector[] {
  return VALVE_KINDS.flatMap(() => outwards(distance, up));
}

const bottomEnd = {
  'right-crankcase': {
    group: 'bottom-end',
    roleCitations: [report('p. 14'), manual('p. 77')],
    facts: ['camshaftDrop'],
    furtherReading: report('p. 14'),
    material: 'aluminium',
    casing: true,
    explode: [0, 0, 130],
  },
  'left-crankcase': {
    group: 'bottom-end',
    roleCitations: [report('p. 14'), manual('p. 77, 78 and 84')],
    facts: ['camshaftDrop'],
    furtherReading: report('p. 14'),
    material: 'aluminium',
    casing: true,
    explode: [0, 0, -130],
  },
  'crankshaft': {
    group: 'bottom-end',
    roleCitations: [form('p. 8'), book('p. 3-17'), book('p. 3-19'), report('p. 14')],
    facts: ['stroke', 'mainJournalDiameter', 'crankPinDiameter', 'crankshaftMass'],
    furtherReading: cite('motorservice-crankshaft', 'p. 1-2'),
    material: 'steel',
    explode: [0, 0, 0],
  },
  'main-bearings': {
    group: 'bottom-end',
    roleCitations: [form('p. 8'), book('p. 3-22'), report('p. 14')],
    facts: ['mainJournalDiameter', 'endJournalDiameter'],
    furtherReading: book('p. 3-22'),
    material: 'machined-aluminium',
    explode: [0, 170, 0],
  },
  'connecting-rod': {
    group: 'bottom-end',
    roleCitations: [form('p. 8'), book('p. 3-17')],
    facts: ['rodLength', 'bigEndDiameter', 'rodMass'],
    furtherReading: book('p. 3-17'),
    material: 'steel',
    explode: outwards(215),
  },
  'piston': {
    group: 'bottom-end',
    roleCitations: [form('p. 3, photo M'), book('p. 3-8')],
    facts: ['bore', 'stroke', 'pistonPinToCrown', 'pistonMass'],
    furtherReading: cite('kolbenschmidt-pistons', 'p. 10-24'),
    material: 'machined-aluminium',
    explode: outwards(245),
  },
  'piston-rings': {
    group: 'bottom-end',
    roleCitations: [book('p. 3-11')],
    failureCitations: [cite('motorservice-rings', 'p. 6-7')],
    facts: ['bore', 'topRingHeight', 'oilRingHeight'],
    furtherReading: cite('motorservice-rings', 'p. 4-9'),
    material: 'polished-steel',
    explode: outwards(275),
  },
  'piston-pin': {
    group: 'bottom-end',
    roleCitations: [book('p. 3-16')],
    failureCitations: [cite('kolbenschmidt-pistons', 'p. 50-51')],
    facts: ['pistonPinDiameter', 'pistonPinLength'],
    furtherReading: cite('kolbenschmidt-pistons', 'p. 50-59'),
    material: 'polished-steel',
    explode: outwards(245, -90),
  },
  'crankshaft-seal': {
    group: 'bottom-end',
    roleCitations: [manual('p. 80')],
    facts: [],
    furtherReading: manual('p. 80'),
    material: 'rubber',
    explode: [180, 0, 0],
  },
  'flywheel': {
    group: 'bottom-end',
    roleCitations: [book('p. 3-22'), report('p. 13'), manual('p. 71 and 80')],
    facts: ['flywheelMass'],
    furtherReading: book('p. 3-22'),
    material: 'steel',
    explode: [230, 0, 0],
  },
} as const satisfies Record<string, Part<FactId, GroupId>>;

const cylinders = {
  'cylinder': {
    group: 'cylinders',
    roleCitations: [form('p. 8'), report('p. 14'), book('p. 3-4 and 3-5')],
    facts: ['bore', 'stroke', 'cylinderSpacing', 'bankOffset'],
    furtherReading: book('p. 3-4 and 3-5'),
    material: 'cast-iron',
    casing: true,
    explode: outwards(370),
  },
  'cylinder-studs': {
    group: 'cylinders',
    roleCitations: [report('p. 14'), form('p. 3, photo L')],
    facts: [],
    furtherReading: report('p. 14'),
    material: 'steel',
    explode: [0, -330, 0],
  },
  'cylinder-head': {
    group: 'cylinders',
    roleCitations: [form('p. 8'), report('p. 14'), book('p. 3-4')],
    facts: ['compressionRatio', 'chamberVolume', 'headVolume', 'chamberDepth', 'valveTilt'],
    furtherReading: book('p. 3-4'),
    material: 'aluminium',
    casing: true,
    explode: perBank(520),
  },
  'head-nuts': {
    group: 'cylinders',
    roleCitations: [report('p. 14'), form('p. 3, photo L')],
    facts: [],
    furtherReading: report('p. 14'),
    material: 'steel',
    explode: perBank(600),
  },
  'rocker-cover': {
    group: 'cylinders',
    roleCitations: [manual('p. 66')],
    facts: [],
    furtherReading: manual('p. 66'),
    material: 'painted-steel',
    casing: true,
    explode: perBank(840),
  },
  'cover-clip': {
    group: 'cylinders',
    roleCitations: [manual('p. 66')],
    facts: [],
    furtherReading: manual('p. 66'),
    material: 'steel',
    explode: perBank(890),
  },
} as const satisfies Record<string, Part<FactId, GroupId>>;

const valveTrain = {
  'crankshaft-gears': {
    group: 'valve-train',
    roleCitations: [form('p. 9'), report('p. 14')],
    facts: ['crankshaftGearTeeth', 'camshaftGearTeeth'],
    furtherReading: report('p. 14'),
    material: 'steel',
    explode: [-150, 0, 0],
  },
  'camshaft-gear': {
    group: 'valve-train',
    roleCitations: [form('p. 9'), book('p. 3-31')],
    facts: ['camshaftGearTeeth', 'crankshaftGearTeeth', 'camshaftDrop'],
    furtherReading: book('p. 3-31'),
    material: 'machined-aluminium',
    explode: [-150, -190, 0],
  },
  'camshaft': {
    group: 'valve-train',
    roleCitations: [form('p. 9'), report('p. 14'), book('p. 3-30')],
    facts: ['camBaseRadius', 'inletCamReach', 'exhaustCamReach'],
    furtherReading: book('p. 3-30'),
    material: 'steel',
    explode: [0, -190, 0],
  },
  'tappet': {
    group: 'valve-train',
    roleCitations: [form('p. 9'), book('p. 3-31')],
    facts: ['tappetSeat'],
    furtherReading: book('p. 3-31'),
    material: 'steel',
    explode: perValve(150, -190),
  },
  'pushrod': {
    group: 'valve-train',
    roleCitations: [form('p. 9'), manual('p. 63 and 77'), book('p. 3-32')],
    facts: ['pushrodLength', 'tappetSeat', 'pushrodDrop'],
    furtherReading: book('p. 3-32'),
    material: 'steel',
    explode: perValve(250, -190),
  },
  'pushrod-tube': {
    group: 'valve-train',
    roleCitations: [manual('p. 76')],
    facts: ['pushrodDrop'],
    furtherReading: manual('p. 76'),
    material: 'steel',
    casing: true,
    explode: perValve(360, -190),
  },
  'inlet-rocker': {
    group: 'valve-train',
    roleCitations: [manual('p. 66'), book('p. 3-32')],
    facts: ['rockerRatio', 'valveClearance', 'inletLift', 'screwTipRadius'],
    furtherReading: manual('p. 66'),
    material: 'steel',
    explode: outwards(745),
  },
  'exhaust-rocker': {
    group: 'valve-train',
    roleCitations: [manual('p. 66'), book('p. 3-32')],
    facts: ['rockerRatio', 'valveClearance', 'exhaustLift', 'screwTipRadius'],
    furtherReading: manual('p. 66'),
    material: 'steel',
    explode: outwards(745),
  },
  'rocker-shaft': {
    group: 'valve-train',
    roleCitations: [manual('p. 66 and 67')],
    facts: ['rockerShaftLength'],
    furtherReading: manual('p. 67'),
    material: 'steel',
    explode: perBank(690),
  },
  'inlet-valve': {
    group: 'valve-train',
    roleCitations: [form('p. 9'), book('p. 3-27')],
    facts: ['inletDiameter', 'inletLift', 'inletLength', 'stemDiameter'],
    furtherReading: book('p. 3-27'),
    material: 'steel',
    explode: outwards(450),
  },
  'exhaust-valve': {
    group: 'valve-train',
    roleCitations: [form('p. 9'), book('p. 3-27')],
    facts: ['exhaustDiameter', 'exhaustLift', 'exhaustLength', 'stemDiameter'],
    furtherReading: book('p. 3-27'),
    material: 'steel',
    explode: outwards(450),
  },
  'valve-spring': {
    group: 'valve-train',
    roleCitations: [form('p. 9'), book('p. 3-28')],
    facts: ['springDiameter'],
    furtherReading: book('p. 3-28'),
    material: 'steel',
    explode: perValve(590),
  },
  'spring-retainer': {
    group: 'valve-train',
    roleCitations: [book('p. 3-28')],
    facts: [],
    furtherReading: book('p. 3-28'),
    material: 'steel',
    explode: perValve(625),
  },
} as const satisfies Record<string, Part<FactId, GroupId>>;

const cooling = {
  'cooling-fan': {
    group: 'cooling',
    roleCitations: [form('p. 8'), manual('p. 87 and 88')],
    facts: ['fanBlades', 'fanDiameter', 'fanInletDiameter', 'fanRatio'],
    furtherReading: manual('p. 87 and 88'),
    material: 'steel',
    explode: [-110, 420, 0],
  },
  'fan-housing': {
    group: 'cooling',
    roleCitations: [manual('p. 88'), sister('p. 3, photos J and K')],
    facts: [],
    furtherReading: manual('p. 88'),
    material: 'painted-steel',
    casing: true,
    explode: [0, 420, 0],
  },
  'fan-cover': {
    group: 'cooling',
    roleCitations: [manual('p. 88')],
    facts: [],
    furtherReading: manual('p. 88'),
    material: 'painted-steel',
    explode: [-190, 420, 0],
  },
  'cylinder-jacket': {
    group: 'cooling',
    roleCitations: [manual('p. 87'), sister('p. 3, photo J')],
    facts: [],
    furtherReading: manual('p. 87'),
    material: 'painted-steel',
    casing: true,
    explode: perBank(330, 230),
  },
  'generator': {
    group: 'cooling',
    roleCitations: [form('p. 10 and supplement 9'), manual('p. 87 and 92')],
    facts: ['generatorOffset'],
    furtherReading: manual('p. 92'),
    material: 'painted-steel',
    casing: true,
    explode: [-290, 420, 0],
  },
  'generator-shaft': {
    group: 'cooling',
    roleCitations: [manual('p. 87 and 88'), form('p. 10')],
    facts: ['generatorPulleyDiameter', 'fanRatio'],
    furtherReading: manual('p. 88'),
    material: 'painted-steel',
    explode: [-520, 420, 0],
  },
  'generator-stand': {
    group: 'cooling',
    roleCitations: [manual('p. 87'), cite('fia-5848', 'p. 6, photos I and J')],
    facts: ['generatorOffset'],
    furtherReading: manual('p. 87'),
    material: 'aluminium',
    explode: [-290, 250, 0],
  },
  'crankshaft-pulley': {
    group: 'cooling',
    roleCitations: [form('p. 10'), sister('p. 3, photo O')],
    facts: ['fanRatio', 'generatorPulleyDiameter'],
    furtherReading: form('p. 10'),
    material: 'painted-steel',
    explode: [-260, 0, 0],
  },
  'v-belt': {
    group: 'cooling',
    roleCitations: [form('p. 10')],
    facts: ['beltLength', 'beltWidth', 'fanRatio'],
    furtherReading: form('p. 10'),
    material: 'rubber',
    explode: [-390, 0, 0],
  },
} as const satisfies Record<string, Part<FactId, GroupId>>;

const oil = {
  'oil-pump': {
    group: 'oil',
    roleCitations: [manual('p. 76 and 80'), book('p. 8-6')],
    facts: [],
    furtherReading: manual('p. 76'),
    material: 'cast-iron',
    casing: true,
    explode: [-330, -190, 0],
  },
  'oil-pump-gears': {
    group: 'oil',
    roleCitations: [manual('p. 76 and 80'), book('p. 8-6')],
    facts: [],
    furtherReading: book('p. 8-6'),
    material: 'steel',
    explode: [-260, -190, 0],
  },
  'oil-strainer': {
    group: 'oil',
    roleCitations: [manual('p. 77')],
    facts: ['oilVolume'],
    furtherReading: manual('p. 77'),
    material: 'steel',
    explode: [0, -260, 0],
  },
  'oil-cooler': {
    group: 'oil',
    roleCitations: [form('p. 8'), manual('p. 78 and 88'), book('p. 9-12')],
    facts: ['oilVolume'],
    furtherReading: manual('p. 78'),
    material: 'painted-steel',
    explode: [90, 250, 0],
  },
  'cooler-box': {
    group: 'oil',
    roleCitations: [sister('p. 3, photo J'), book('p. 9-12')],
    facts: [],
    furtherReading: sister('p. 3, photo J'),
    material: 'painted-steel',
    casing: true,
    explode: [220, 420, 0],
  },
} as const satisfies Record<string, Part<FactId, GroupId>>;

const intake = {
  'fuel-pump': {
    group: 'intake',
    roleCitations: [form('p. 10'), manual('p. 84')],
    facts: [],
    furtherReading: manual('p. 84'),
    material: 'aluminium',
    explode: [-260, 330, -20],
  },
  'carburettor': {
    group: 'intake',
    roleCitations: [form('p. 10'), manual('p. 81')],
    facts: [],
    furtherReading: manual('p. 81'),
    material: 'aluminium',
    explode: [-170, 700, 0],
  },
  'intake-pipe': {
    group: 'intake',
    roleCitations: [form('p. 9'), manual('p. 81')],
    facts: [],
    furtherReading: form('p. 9'),
    material: 'steel',
    explode: [-170, 620, 0],
  },
  'intake-sleeves': {
    group: 'intake',
    roleCitations: [form('p. 9')],
    facts: [],
    furtherReading: form('p. 9'),
    material: 'rubber',
    explode: [-170, 560, 0],
  },
  'intake-stubs': {
    group: 'intake',
    roleCitations: [form('p. 9'), sister('p. 3, photo P')],
    facts: [],
    furtherReading: form('p. 9'),
    material: 'aluminium',
    explode: [-170, 500, 0],
  },
} as const satisfies Record<string, Part<FactId, GroupId>>;

const exhaust = {
  'heat-exchangers': {
    group: 'exhaust',
    roleCitations: [sister('p. 3, photo Q'), report('p. 85')],
    facts: [],
    furtherReading: sister('p. 3, photo Q'),
    material: 'steel',
    explode: [0, -330, 0],
  },
  'muffler': {
    group: 'exhaust',
    roleCitations: [form('p. 3 and 4'), book('p. 7-2')],
    facts: [],
    furtherReading: book('p. 7-2'),
    material: 'steel',
    casing: true,
    explode: [-220, -330, 0],
  },
} as const satisfies Record<string, Part<FactId, GroupId>>;

const ignition = {
  'distributor': {
    group: 'ignition',
    roleCitations: [form('p. 10'), manual('p. 89'), book('p. 15-6')],
    facts: [],
    furtherReading: book('p. 15-6'),
    material: 'aluminium',
    casing: true,
    explode: [-260, 400, -120],
  },
  'distributor-shaft': {
    group: 'ignition',
    roleCitations: [report('p. 14'), manual('p. 84')],
    facts: [],
    furtherReading: report('p. 14'),
    material: 'steel',
    explode: [-260, 220, -80],
  },
  'ignition-coil': {
    group: 'ignition',
    roleCitations: [form('p. 10'), manual('p. 88 and 89'), book('p. 15-1')],
    facts: [],
    furtherReading: book('p. 15-1 to 15-17'),
    material: 'painted-steel',
    explode: [-260, 560, -120],
  },
  'ignition-leads': {
    group: 'ignition',
    roleCitations: [manual('p. 88'), book('p. 15-6')],
    facts: [],
    furtherReading: book('p. 15-1 to 15-17'),
    material: 'rubber',
    explode: [-370, 620, 0],
  },
  'spark-plug': {
    group: 'ignition',
    roleCitations: [manual('p. 62'), book('p. 15-6')],
    facts: [],
    furtherReading: cite('ngk-plugs', 'p. 1'),
    material: 'ceramic',
    explode: outwards(560, 150),
  },
} as const satisfies Record<string, Part<FactId, GroupId>>;

export const parts = {
  ...bottomEnd,
  ...cylinders,
  ...valveTrain,
  ...cooling,
  ...oil,
  ...intake,
  ...exhaust,
  ...ignition,
} as const satisfies Record<string, Part<FactId, GroupId>>;

export type PartId = keyof typeof parts;
