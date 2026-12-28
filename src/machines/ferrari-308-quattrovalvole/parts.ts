import type { Part } from '../../core/machine.ts';
import type { Citation } from '../../core/source.ts';
import type { Vector } from '../../core/vector.ts';
import { cite } from '../../sources.ts';
import type { FactId } from './facts.ts';
import { BANKS, inBank, VALVE_KINDS } from './layout.ts';

export const groups = ['bottom-end', 'head', 'timing', 'intake', 'exhaust', 'ignition', 'accessories'] as const;

type GroupId = (typeof groups)[number];

function book(where: string): Citation {
  return cite('us-army-tm-9-8000', where);
}

function form(where: string): Citation {
  return cite('fia-b-241', where);
}

function workshop(where: string): Citation {
  return cite('ferrari-308-qv-workshop-manual', where);
}

function american(where: string): Citation {
  return cite('ferrari-308-qv-us-manual', where);
}

/** Pulled apart, what belongs to a bank leaves along it: first the copies of the right bank, then those of the left. */
function alongBanks(distance: number, copies = 1, outwards = 0, along = 0): Vector[] {
  return BANKS.flatMap((bank) => Array.from({ length: copies }, () => inBank(bank, [along, distance, outwards])));
}

/** The copies of the inlet valves come first, on both banks, then those of the exhaust valves. */
function ofBothKinds(distance: number): Vector[] {
  return VALVE_KINDS.flatMap(() => alongBanks(distance, 8));
}

export const parts = {
  'block': {
    group: 'bottom-end',
    roleCitations: [book('p. 3-1'), book('p. 3-2'), workshop('p. B1 and B8')],
    facts: ['bankAngle', 'boreSpacing', 'deckHeight', 'linerSeatDiameter'],
    furtherReading: book('p. 3-1'),
    material: 'aluminium',
    casing: true,
    explode: [0, 0, 0],
  },
  'cylinder-liner': {
    group: 'bottom-end',
    roleCitations: [workshop('p. B3, B4 and B8'), form('p. 3')],
    facts: ['bore', 'linerSeatDiameter', 'linerRecessDiameter', 'linerRecessDepth'],
    furtherReading: book('p. 3-2'),
    material: 'machined-aluminium',
    casing: true,
    explode: alongBanks(90, 4),
  },
  'crankshaft': {
    group: 'bottom-end',
    roleCitations: [book('p. 3-17'), book('p. 3-19'), american('p. 71, fig. 63')],
    facts: [
      'stroke',
      'mainJournalDiameter',
      'rodJournalDiameter',
      'rodJournalWidth',
      'rearJournalWidth',
      'crankshaftMass',
    ],
    furtherReading: cite('motorservice-crankshaft', 'p. 1-2'),
    material: 'steel',
    explode: [0, -300, 0],
  },
  'main-bearing-caps': {
    group: 'bottom-end',
    roleCitations: [book('p. 3-22'), form('p. 3'), workshop('p. B1 and B2')],
    facts: ['mainJournalDiameter'],
    furtherReading: book('p. 3-22'),
    material: 'aluminium',
    explode: [0, -420, 0],
  },
  'connecting-rod': {
    group: 'bottom-end',
    roleCitations: [book('p. 3-17')],
    facts: ['rodLength', 'rodBigEndBore', 'rodWidth', 'rodMass'],
    furtherReading: book('p. 3-17'),
    material: 'steel',
    explode: alongBanks(260, 4),
  },
  'piston': {
    group: 'bottom-end',
    roleCitations: [book('p. 3-8'), workshop('p. B15')],
    facts: ['pistonDiameter', 'compressionHeight'],
    furtherReading: cite('kolbenschmidt-pistons', 'p. 10-24'),
    material: 'machined-aluminium',
    explode: alongBanks(260, 4),
  },
  'piston-rings': {
    group: 'bottom-end',
    roleCitations: [book('p. 3-11'), workshop('p. B15 and B16')],
    failureCitations: [cite('motorservice-rings', 'p. 6-7')],
    facts: ['bore'],
    furtherReading: cite('motorservice-rings', 'p. 4-9'),
    material: 'polished-steel',
    explode: alongBanks(260, 4),
  },
  'piston-pin': {
    group: 'bottom-end',
    roleCitations: [book('p. 3-16')],
    failureCitations: [cite('kolbenschmidt-pistons', 'p. 50-51')],
    facts: ['pistonPinDiameter', 'pistonPinLength'],
    furtherReading: cite('kolbenschmidt-pistons', 'p. 50-59'),
    material: 'polished-steel',
    explode: alongBanks(260, 4),
  },
  'flywheel': {
    group: 'bottom-end',
    roleCitations: [book('p. 3-22'), form('p. 3')],
    facts: ['flywheelDiameter', 'flywheelMass'],
    furtherReading: book('p. 3-22'),
    material: 'cast-iron',
    explode: [220, -300, 0],
  },
  'flywheel-housing': {
    group: 'bottom-end',
    roleCitations: [workshop('p. B2')],
    facts: [],
    furtherReading: book('p. 3-22'),
    material: 'aluminium',
    casing: true,
    explode: [130, 0, 0],
  },
  'lower-housing': {
    group: 'bottom-end',
    roleCitations: [workshop('p. B1 and B2'), form('p. 5')],
    facts: [],
    furtherReading: book('p. 8-1 to 8-14'),
    material: 'aluminium',
    casing: true,
    explode: [0, -560, 0],
  },
  'head-gasket': {
    group: 'head',
    roleCitations: [book('p. 3-4')],
    facts: ['gasketThickness'],
    furtherReading: book('p. 3-4'),
    material: 'gasket',
    explode: alongBanks(360),
  },
  'cylinder-head': {
    group: 'head',
    roleCitations: [book('p. 3-2'), book('p. 3-4'), workshop('p. B1 and B23')],
    facts: [
      'headHeight',
      'headHalfLength',
      'compressionRatio',
      'inletPortRadius',
      'inletPortSpacing',
      'exhaustPortWidth',
      'exhaustPortRadius',
    ],
    furtherReading: book('p. 3-4'),
    material: 'aluminium',
    casing: true,
    explode: alongBanks(330, 1, 290),
  },
  'camshaft': {
    group: 'head',
    roleCitations: [book('p. 3-29'), book('p. 3-31'), form('p. 4')],
    facts: ['valveLift', 'camBaseDiameter', 'camJournalDiameter', 'frontCamJournalWidth'],
    furtherReading: book('p. 3-29'),
    material: 'polished-steel',
    explode: alongBanks(620, 2),
  },
  'tappet': {
    group: 'head',
    roleCitations: [book('p. 3-31'), american('p. 65'), workshop('p. B30')],
    facts: ['tappetDiameter', 'tappetHeight', 'timingClearance'],
    furtherReading: book('p. 3-31'),
    material: 'steel',
    explode: ofBothKinds(550),
  },
  'valve-spring': {
    group: 'head',
    roleCitations: [book('p. 2-7'), book('p. 3-28'), workshop('p. B28')],
    facts: [
      'valveSpringLength',
      'innerSpringLength',
      'valveSpringDiameter',
      'innerSpringDiameter',
      'springRetainerDepth',
    ],
    furtherReading: book('p. 3-28'),
    material: 'steel',
    explode: ofBothKinds(480),
  },
  'inlet-valve': {
    group: 'head',
    roleCitations: [book('p. 2-4'), book('p. 3-27'), form('p. 4')],
    facts: [
      'inletValveDiameter',
      'inletValveLength',
      'valveStemDiameter',
      'inletValveLean',
      'valvePairSpacing',
      'valveAxesDrop',
      'inletOpens',
      'inletCloses',
    ],
    furtherReading: cite('mahle-damage', 'p. 86-105'),
    material: 'polished-steel',
    explode: alongBanks(410, 8),
  },
  'exhaust-valve': {
    group: 'head',
    roleCitations: [book('p. 2-4'), book('p. 3-27'), form('p. 5')],
    facts: [
      'exhaustValveDiameter',
      'exhaustValveLength',
      'valveStemDiameter',
      'exhaustValveLean',
      'exhaustOpens',
      'exhaustCloses',
    ],
    furtherReading: cite('mahle-damage', 'p. 86-105'),
    material: 'steel',
    explode: alongBanks(410, 8),
  },
  'camshaft-cover': {
    group: 'head',
    roleCitations: [workshop('p. B1 and B2')],
    facts: [],
    furtherReading: form('photos C and D'),
    material: 'aluminium',
    casing: true,
    explode: alongBanks(700),
  },
  'crankshaft-gear': {
    group: 'timing',
    roleCitations: [american('p. 65'), workshop('p. B2')],
    facts: ['crankshaftGearTeeth', 'timingGearPlane'],
    furtherReading: book('p. 3-30'),
    material: 'steel',
    explode: [-260, 0, 0],
  },
  'timing-shaft': {
    group: 'timing',
    roleCitations: [american('p. 65'), workshop('p. B2 and B37')],
    facts: ['timingGearTeeth', 'drivePulleyTeeth', 'timingShaftHeight', 'timingShaftOffset'],
    furtherReading: book('p. 3-30'),
    material: 'steel',
    explode: [-340, 0, 0],
  },
  'camshaft-pulley': {
    group: 'timing',
    roleCitations: [book('p. 3-31'), workshop('p. B40')],
    facts: ['camshaftPulleyTeeth'],
    furtherReading: book('p. 3-31'),
    material: 'steel',
    explode: [-340, 0, 0],
  },
  'timing-belt': {
    group: 'timing',
    roleCitations: [cite('ntn-snr-timing', 'p. 3'), book('p. 3-30'), american('p. 65')],
    failureCitations: [cite('ntn-snr-timing', 'p. 3')],
    facts: ['beltTeeth', 'beltPitch', 'beltWidth', 'beltToothWidth', 'beltToothHeight', 'beltPlane'],
    furtherReading: cite('ntn-snr-timing', 'p. 3-8'),
    material: 'rubber',
    explode: [-340, 0, 0],
  },
  'tensioner': {
    group: 'timing',
    roleCitations: [book('p. 3-30'), american('p. 65')],
    facts: ['tensionerRadius', 'rightTensionerHeight', 'leftTensionerHeight'],
    furtherReading: book('p. 3-30'),
    material: 'steel',
    explode: [-340, 0, 0],
  },
  'timing-case': {
    group: 'timing',
    roleCitations: [workshop('p. B2 and B36')],
    facts: [],
    furtherReading: book('p. 3-30'),
    material: 'aluminium',
    casing: true,
    explode: [-140, 0, 0],
  },
  'belt-cover': {
    group: 'timing',
    roleCitations: [workshop('p. B2')],
    facts: [],
    furtherReading: form('photos C and D'),
    material: 'black-plastic',
    casing: true,
    explode: [-520, 0, 0],
  },
  'intake-manifold': {
    group: 'intake',
    roleCitations: [book('p. 4-9'), book('p. 4-42'), form('p. 4')],
    facts: ['inletPortRadius', 'inletPortSpacing'],
    furtherReading: book('p. 4-9'),
    material: 'aluminium',
    casing: true,
    explode: [0, 260, 0],
  },
  'plenum': {
    group: 'intake',
    roleCitations: [workshop('p. B1')],
    facts: [],
    furtherReading: book('p. 4-9'),
    material: 'aluminium',
    casing: true,
    explode: [0, 420, 0],
  },
  'throttle-body': {
    group: 'intake',
    roleCitations: [book('p. 4-15'), form('p. 4')],
    facts: ['throttleDiameter'],
    furtherReading: book('p. 4-15'),
    material: 'aluminium',
    explode: [0, 420, -160],
  },
  'right-exhaust-manifold': {
    group: 'exhaust',
    roleCitations: [book('p. 7-1'), form('p. 5 and 14')],
    facts: ['exhaustManifoldPortWidth', 'exhaustManifoldPortRadius', 'exhaustOutletDiameter'],
    furtherReading: book('p. 7-1'),
    material: 'steel',
    casing: true,
    explode: [0, -200, -420],
  },
  'left-exhaust-manifold': {
    group: 'exhaust',
    roleCitations: [book('p. 7-1'), form('p. 5 and 14')],
    facts: ['exhaustManifoldPortWidth', 'exhaustManifoldPortRadius', 'exhaustOutletDiameter'],
    furtherReading: book('p. 7-1'),
    material: 'steel',
    casing: true,
    explode: [0, -200, 420],
  },
  'spark-plug': {
    group: 'ignition',
    roleCitations: [book('p. 15-1'), form('p. 5')],
    facts: ['sparkPlugHeight'],
    furtherReading: cite('ngk-plugs', 'p. 3'),
    material: 'ceramic',
    explode: alongBanks(560, 4),
  },
  'distributor': {
    group: 'ignition',
    roleCitations: [book('p. 15-6'), form('p. 5'), workshop('p. B2')],
    facts: [],
    furtherReading: book('p. 15-1 to 15-17'),
    material: 'aluminium',
    casing: true,
    explode: alongBanks(560, 1, 0, 200),
  },
  'distributor-rotor': {
    group: 'ignition',
    roleCitations: [book('p. 15-6'), workshop('p. B1, B2 and C6')],
    facts: [],
    furtherReading: book('p. 15-6'),
    material: 'steel',
    explode: alongBanks(560, 1, 0, 110),
  },
  'ignition-leads': {
    group: 'ignition',
    roleCitations: [book('p. 15-6')],
    facts: [],
    furtherReading: book('p. 15-6'),
    material: 'rubber',
    explode: [60, 640, 0],
  },
  'crankshaft-pulley': {
    group: 'accessories',
    roleCitations: [book('p. 3-20'), workshop('p. B2'), american('p. 63')],
    facts: ['crankshaftPulleyDiameter', 'vBeltPlane'],
    furtherReading: american('p. 63'),
    material: 'painted-steel',
    explode: [-620, 0, 0],
  },
  'coolant-pump': {
    group: 'accessories',
    roleCitations: [book('p. 9-1'), book('p. 9-4'), american('p. 63')],
    failureCitations: [cite('motorservice-coolant-pumps', 'p. 22')],
    facts: ['coolantPumpHeight'],
    furtherReading: cite('motorservice-coolant-pumps', 'p. 5-12'),
    material: 'aluminium',
    casing: true,
    explode: [-560, 160, 0],
  },
  'coolant-pump-impeller': {
    group: 'accessories',
    roleCitations: [book('p. 9-4'), cite('motorservice-coolant-pumps', 'p. 7')],
    facts: ['coolantPumpPulleyDiameter'],
    furtherReading: book('p. 9-4'),
    material: 'steel',
    explode: [-700, 160, 0],
  },
  'alternator': {
    group: 'accessories',
    roleCitations: [book('p. 13-1'), book('p. 13-22'), american('p. 63')],
    facts: ['alternatorDrop', 'alternatorOffset'],
    furtherReading: book('p. 13-22 to 13-29'),
    material: 'aluminium',
    casing: true,
    explode: [-300, 0, 260],
  },
  'alternator-rotor': {
    group: 'accessories',
    roleCitations: [book('p. 13-22'), book('p. 13-26'), book('p. 13-29')],
    facts: ['alternatorPulleyDiameter'],
    furtherReading: book('p. 13-22 to 13-29'),
    material: 'steel',
    explode: [-480, 0, 260],
  },
  'v-belt': {
    group: 'accessories',
    roleCitations: [cite('motorservice-coolant-pumps', 'p. 18'), american('p. 63')],
    failureCitations: [cite('motorservice-coolant-pumps', 'p. 18')],
    facts: ['vBeltWidth', 'vBeltPlane'],
    furtherReading: cite('motorservice-coolant-pumps', 'p. 18'),
    material: 'rubber',
    explode: [-800, 0, 0],
  },
} as const satisfies Record<string, Part<FactId, GroupId>>;

export type PartId = keyof typeof parts;
