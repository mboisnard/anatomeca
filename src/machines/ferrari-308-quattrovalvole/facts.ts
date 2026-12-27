import type { Fact, FactTable } from '../../core/fact.ts';
import { cite } from '../../sources.ts';

const FORM_BOTTOM_END = cite('fia-b-241', 'p. 3');
const FORM_INLET = cite('fia-b-241', 'p. 4');
const FORM_EXHAUST = cite('fia-b-241', 'p. 5');
const FERRARI = cite('ferrari-308-gtb-quattrovalvole', 'Technical Details');

/** The European version, declared to the FIA. The American one has another compression and another exhaust timing. */
export const facts = {
  displacement: {
    value: 2926.9,
    unit: 'cm³',
    basis: 'published',
    citations: [cite('fia-b-241', 'p. 2')],
  },
  bankAngle: {
    value: 90,
    unit: '°',
    basis: 'published',
    citations: [cite('fia-b-241', 'p. 2')],
  },
  power: {
    value: 176,
    unit: 'kW',
    basis: 'published',
    citations: [FERRARI],
  },
  torque: {
    value: 260,
    unit: 'Nm',
    basis: 'published',
    citations: [FERRARI],
  },
  compressionRatio: {
    value: 9.2,
    unit: 'ratio',
    basis: 'published',
    citations: [FERRARI],
  },
  bore: {
    value: 81,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_BOTTOM_END],
  },
  stroke: {
    value: 71,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_BOTTOM_END],
  },
  rodLength: {
    value: 137,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_BOTTOM_END],
  },
  /** Without its bearing shells. */
  rodBigEndBore: {
    value: 47.1,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_BOTTOM_END],
  },
  mainJournalDiameter: {
    value: 63,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_BOTTOM_END],
  },
  /** The form gives the least weight of each part: of the crankshaft alone, of the flywheel with its ring gear. */
  rodMass: {
    value: 460,
    unit: 'g',
    basis: 'published',
    citations: [FORM_BOTTOM_END],
  },
  crankshaftMass: {
    value: 14_000,
    unit: 'g',
    basis: 'published',
    citations: [FORM_BOTTOM_END],
  },
  flywheelMass: {
    value: 5400,
    unit: 'g',
    basis: 'published',
    citations: [FORM_BOTTOM_END],
  },
  /** The form gives the largest diameter of each kind of valve. */
  inletValveDiameter: {
    value: 29,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_INLET],
  },
  inletValveLength: {
    value: 101.54,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_INLET],
  },
  exhaustValveDiameter: {
    value: 26,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_EXHAUST],
  },
  exhaustValveLength: {
    value: 104,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_EXHAUST],
  },
  valveStemDiameter: {
    value: 7,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_INLET, FORM_EXHAUST],
  },
  /** The highest, of both kinds of valves, with the clearance below. */
  valveLift: {
    value: 7.9,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_INLET],
  },
  /** The form declares the lift with it, the manual the timing. The engine runs with less. */
  timingClearance: {
    value: 0.5,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_INLET, cite('ferrari-308-qv-us-manual', 'p. 13 and 66')],
  },
  inletOpens: {
    value: 16,
    unit: '°',
    basis: 'estimated',
    tolerance: 1,
    reason: 'timingOfTheAmericanVersion',
  },
  inletCloses: {
    value: 48,
    unit: '°',
    basis: 'estimated',
    tolerance: 1,
    reason: 'timingOfTheAmericanVersion',
  },
  exhaustOpens: {
    value: 54,
    unit: '°',
    basis: 'estimated',
    tolerance: 4,
    reason: 'exhaustTiming',
  },
  exhaustCloses: {
    value: 10,
    unit: '°',
    basis: 'estimated',
    tolerance: 4,
    reason: 'exhaustTiming',
  },
} as const satisfies Record<string, Fact>;

/**
 * When each cylinder fires, in degrees of crankshaft: 1-5-3-7-4-8-2-6. The manual gives the order. The quarter turn
 * between two cylinders comes from the angle of the banks and from the flat crankshaft of its figure 63. This manual is
 * that of the American version, which has the same bore, stroke and angle between its banks.
 */
export const firing: FactTable = {
  citations: [cite('ferrari-308-qv-us-manual', 'p. 14 and 71')],
  points: [[1, 0], [5, 90], [3, 180], [7, 270], [4, 360], [8, 450], [2, 540], [6, 630]],
};

/** The two cylinders that share each journal of the crankshaft, from the belts to the flywheel. */
export const sharedJournals: FactTable = {
  citations: [cite('ferrari-308-qv-us-manual', 'p. 71, fig. 63')],
  points: [[1, 8], [2, 7], [3, 6], [4, 5]],
};
