import type { Fact, FactTable } from '../../core/fact.ts';
import { cite } from '../../sources.ts';

const FORM_BOTTOM_END = cite('fia-b-241', 'p. 3');
const FORM_INLET = cite('fia-b-241', 'p. 4');
const FORM_EXHAUST = cite('fia-b-241', 'p. 5');
const FORM_PORTS = cite('fia-b-241', 'p. 14');
const DATA = cite('ferrari-308-qv-workshop-manual', 'p. B1 and B2');
const TIMING = cite('ferrari-308-qv-workshop-manual', 'p. B41');

/**
 * The European version, F 105 A. The American one has another compression and another exhaust timing. Where the
 * workshop manual gives a range and the FIA form no value, the value is the middle of the range.
 */
export const facts = {
  displacement: {
    value: 2926.9,
    unit: 'cm³',
    basis: 'published',
    citations: [cite('fia-b-241', 'p. 2'), DATA],
  },
  bankAngle: {
    value: 90,
    unit: '°',
    basis: 'published',
    citations: [cite('fia-b-241', 'p. 2'), DATA],
  },
  power: {
    value: 176.5,
    unit: 'kW',
    basis: 'published',
    citations: [DATA],
  },
  torque: {
    value: 259.9,
    unit: 'Nm',
    basis: 'published',
    citations: [DATA],
  },
  compressionRatio: {
    value: 9.2,
    unit: 'ratio',
    basis: 'published',
    citations: [DATA],
  },
  bore: {
    value: 81,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_BOTTOM_END, DATA],
  },
  stroke: {
    value: 71,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_BOTTOM_END, DATA],
  },
  rodLength: {
    value: 137,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_BOTTOM_END, cite('ferrari-308-qv-workshop-manual', 'p. B18')],
  },
  /** Without its bearing shells. */
  rodBigEndBore: {
    value: 47.1,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_BOTTOM_END, cite('ferrari-308-qv-workshop-manual', 'p. B18')],
  },
  /** Two rods share a journal, so this is also how far one bank is ahead of the other. */
  rodWidth: {
    value: 20.88,
    unit: 'mm',
    basis: 'published',
    citations: [cite('ferrari-308-qv-workshop-manual', 'p. B18')],
  },
  mainJournalDiameter: {
    value: 63,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_BOTTOM_END, cite('ferrari-308-qv-workshop-manual', 'p. B10')],
  },
  rodJournalDiameter: {
    value: 43.63,
    unit: 'mm',
    basis: 'published',
    citations: [cite('ferrari-308-qv-workshop-manual', 'p. B10')],
  },
  rodJournalWidth: {
    value: 42,
    unit: 'mm',
    basis: 'published',
    citations: [cite('ferrari-308-qv-workshop-manual', 'p. B18')],
  },
  rearJournalWidth: {
    value: 36,
    unit: 'mm',
    basis: 'published',
    citations: [cite('ferrari-308-qv-workshop-manual', 'p. B10')],
  },
  pistonDiameter: {
    value: 80.94,
    unit: 'mm',
    basis: 'published',
    citations: [cite('ferrari-308-qv-workshop-manual', 'p. B15')],
  },
  pistonPinDiameter: {
    value: 18.5,
    unit: 'mm',
    basis: 'published',
    citations: [cite('ferrari-308-qv-workshop-manual', 'p. B15')],
  },
  /** The seat of a liner in the block: its bore, and the recess for its flange. */
  linerSeatDiameter: {
    value: 87,
    unit: 'mm',
    basis: 'published',
    citations: [cite('ferrari-308-qv-workshop-manual', 'p. B3')],
  },
  linerRecessDiameter: {
    value: 93,
    unit: 'mm',
    basis: 'published',
    citations: [cite('ferrari-308-qv-workshop-manual', 'p. B3')],
  },
  linerRecessDepth: {
    value: 8,
    unit: 'mm',
    basis: 'published',
    citations: [cite('ferrari-308-qv-workshop-manual', 'p. B3')],
  },
  /** The least weight of each part: of the crankshaft alone, of the flywheel with its ring gear. */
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
  /** From the gasket to the plane of the camshafts. */
  headHeight: {
    value: 120.15,
    unit: 'mm',
    basis: 'published',
    citations: [cite('ferrari-308-qv-workshop-manual', 'p. B23')],
  },
  inletValveLean: {
    value: 15,
    unit: '°',
    basis: 'published',
    citations: [cite('ferrari-308-qv-workshop-manual', 'p. B23')],
  },
  exhaustValveLean: {
    value: 18.5,
    unit: '°',
    basis: 'published',
    citations: [cite('ferrari-308-qv-workshop-manual', 'p. B23')],
  },
  /** The form gives the largest diameter of each kind of valve. */
  inletValveDiameter: {
    value: 29,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_INLET, cite('ferrari-308-qv-workshop-manual', 'p. B23')],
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
    citations: [FORM_EXHAUST, cite('ferrari-308-qv-workshop-manual', 'p. B23')],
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
  tappetDiameter: {
    value: 32.99,
    unit: 'mm',
    basis: 'published',
    citations: [cite('ferrari-308-qv-workshop-manual', 'p. B23')],
  },
  /** Once fitted, with the valve closed. */
  valveSpringLength: {
    value: 38.65,
    unit: 'mm',
    basis: 'published',
    citations: [cite('ferrari-308-qv-workshop-manual', 'p. B28')],
  },
  innerSpringLength: {
    value: 35.05,
    unit: 'mm',
    basis: 'published',
    citations: [cite('ferrari-308-qv-workshop-manual', 'p. B28')],
  },
  camJournalDiameter: {
    value: 24.94,
    unit: 'mm',
    basis: 'published',
    citations: [cite('ferrari-308-qv-workshop-manual', 'p. B29')],
  },
  frontCamJournalWidth: {
    value: 40,
    unit: 'mm',
    basis: 'published',
    citations: [cite('ferrari-308-qv-workshop-manual', 'p. B29')],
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
    citations: [FORM_INLET, TIMING, cite('ferrari-308-qv-us-manual', 'p. 13 and 66')],
  },
  inletOpens: {
    value: 16,
    unit: '°',
    basis: 'published',
    citations: [TIMING],
  },
  inletCloses: {
    value: 48,
    unit: '°',
    basis: 'published',
    citations: [TIMING],
  },
  exhaustOpens: {
    value: 54,
    unit: '°',
    basis: 'published',
    citations: [TIMING],
  },
  exhaustCloses: {
    value: 10,
    unit: '°',
    basis: 'published',
    citations: [TIMING],
  },
  throttleDiameter: {
    value: 65,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_INLET],
  },
  /** Two round holes that overlap, one for each valve. */
  inletPortRadius: {
    value: 14.37,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_PORTS],
  },
  inletPortSpacing: {
    value: 14.97,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_PORTS],
  },
  /** An opening with round ends, wider along the engine. */
  exhaustPortWidth: {
    value: 45,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_PORTS],
  },
  exhaustPortRadius: {
    value: 15.5,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_PORTS],
  },
  exhaustManifoldPortWidth: {
    value: 47,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_PORTS],
  },
  exhaustManifoldPortRadius: {
    value: 16.5,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_PORTS],
  },
  exhaustOutletDiameter: {
    value: 50,
    unit: 'mm',
    basis: 'published',
    citations: [cite('fia-b-241', 'p. 12, photo J')],
  },
  boreSpacing: {
    value: 94,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 1,
    reason: 'measuredOnSections',
  },
  deckHeight: {
    value: 208,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 2,
    reason: 'measuredOnSections',
  },
  gasketThickness: {
    value: 1.3,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 0.3,
    reason: 'measuredOnSections',
  },
  compressionHeight: {
    value: 31,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 1.5,
    reason: 'measuredOnSections',
  },
  pistonPinLength: {
    value: 53,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 2,
    reason: 'measuredOnSections',
  },
  /** The axes of the valves cross that of the cylinder this far under the head. */
  valveAxesDrop: {
    value: 48,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 5,
    reason: 'valveAxesDrop',
  },
  valvePairSpacing: {
    value: 36,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 1,
    reason: 'measuredOnSections',
  },
  headHalfLength: {
    value: 226,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 10,
    reason: 'measuredOnSections',
  },
  camBaseDiameter: {
    value: 25.8,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 1,
    reason: 'measuredOnSections',
  },
  tappetHeight: {
    value: 6,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 1,
    reason: 'tappetHeight',
  },
  valveSpringDiameter: {
    value: 29,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 1.5,
    reason: 'measuredOnSections',
  },
  innerSpringDiameter: {
    value: 20,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 1,
    reason: 'measuredOnSections',
  },
  springRetainerDepth: {
    value: 9,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 2,
    reason: 'fitted',
  },
  sparkPlugHeight: {
    value: 10,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 2,
    reason: 'measuredOnSections',
  },
  flywheelDiameter: {
    value: 304,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 6,
    reason: 'measuredOnSections',
  },
  beltPitch: {
    value: 9.525,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 0.2,
    reason: 'beltPitch',
  },
  beltTeeth: {
    value: 96,
    unit: 'teeth',
    basis: 'estimated',
    tolerance: 1,
    reason: 'beltTeeth',
  },
  beltToothWidth: {
    value: 4.65,
    unit: 'mm',
    basis: 'derived',
    method: 'beltProfile',
    citations: [cite('iso-5296-1', 'p. 1-2, tables 1 and 2')],
  },
  beltToothHeight: {
    value: 1.91,
    unit: 'mm',
    basis: 'derived',
    method: 'beltProfile',
    citations: [cite('iso-5296-1', 'p. 1-2, tables 1 and 2')],
  },
  beltWidth: {
    value: 25.4,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 1.5,
    reason: 'beltWidth',
  },
  drivePulleyTeeth: {
    value: 20,
    unit: 'teeth',
    basis: 'estimated',
    tolerance: 1,
    reason: 'drivePulleyTeeth',
  },
  camshaftPulleyTeeth: {
    value: 30,
    unit: 'teeth',
    basis: 'estimated',
    tolerance: 1,
    reason: 'camshaftPulleyTeeth',
  },
  crankshaftGearTeeth: {
    value: 27,
    unit: 'teeth',
    basis: 'estimated',
    tolerance: 3,
    reason: 'timingGears',
  },
  timingGearTeeth: {
    value: 36,
    unit: 'teeth',
    basis: 'estimated',
    tolerance: 4,
    reason: 'timingGears',
  },
  timingShaftHeight: {
    value: 44.5,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 1.5,
    reason: 'measuredOnTimingDrawing',
  },
  timingShaftOffset: {
    value: 57,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 1.5,
    reason: 'measuredOnTimingDrawing',
  },
  timingGearPlane: {
    value: 228.5,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 3,
    reason: 'measuredOnSections',
  },
  beltPlane: {
    value: 280,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 4,
    reason: 'measuredOnSections',
  },
  /** Up to the line where the belt keeps its length: its back touches the roller, 1.3 mm further in. */
  tensionerRadius: {
    value: 33.7,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 1.5,
    reason: 'measuredOnTimingDrawing',
  },
  leftTensionerHeight: {
    value: 135,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 5,
    reason: 'measuredOnTimingDrawing',
  },
  rightTensionerHeight: {
    value: 180,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 5,
    reason: 'measuredOnTimingDrawing',
  },
  crankshaftPulleyDiameter: {
    value: 108,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 4,
    reason: 'measuredOnBeltDrawing',
  },
  coolantPumpPulleyDiameter: {
    value: 98.2,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 4,
    reason: 'pulleysThatRepeat',
  },
  alternatorPulleyDiameter: {
    value: 58.9,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 5,
    reason: 'pulleysThatRepeat',
  },
  vBeltWidth: {
    value: 10,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 2,
    reason: 'measuredOnSections',
  },
  vBeltPlane: {
    value: 366,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 5,
    reason: 'measuredOnSections',
  },
  coolantPumpHeight: {
    value: 168.6,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 5,
    reason: 'measuredOnTimingDrawing',
  },
  alternatorDrop: {
    value: 35,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 4,
    reason: 'measuredOnBeltDrawing',
  },
  alternatorOffset: {
    value: 250,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 5,
    reason: 'measuredOnBeltDrawing',
  },
} as const satisfies Record<string, Fact>;

export type FactId = keyof typeof facts;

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
