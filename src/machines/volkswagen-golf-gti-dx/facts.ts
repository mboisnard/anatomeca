import type { Fact, FactTable } from '../../core/fact.ts';
import { cite } from '../../sources.ts';

const FORM_A = cite('fia-a-5096', 'p. 3');
const FORM_N = cite('fia-n-5096', 'p. 3');
const INLET_VALVE = cite('fia-a-5096', 'p. 4');
const EXHAUST_VALVE = cite('fia-a-5096', 'p. 5');
const MANUAL_BOTTOM_END = cite('vw-golf-manual', 'Repair Group 13');
const MANUAL_HEAD = cite('vw-golf-manual', 'Repair Group 15');
const MANUAL_IGNITION = cite('vw-golf-manual', 'Repair Group 28');

const BORE = 81.01;
const STROKE = 86.4;
const ROD_LENGTH = 144;
const COMPRESSION_HEIGHT = 33.3;
const CYLINDERS = 4;

export const facts = {
  bore: {
    value: BORE,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_A],
  },
  stroke: {
    value: STROKE,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_A],
  },
  displacement: {
    value: 1781,
    unit: 'cm³',
    basis: 'published',
    citations: [cite('fia-a-5096', 'p. 2')],
  },
  compressionRatio: {
    value: 10,
    unit: 'ratio',
    basis: 'published',
    citations: [cite('fia-n-5096', 'p. 2')],
  },
  power: {
    value: 82,
    unit: 'kW',
    basis: 'published',
    citations: [cite('vw-newsroom-golf-1-gti', 'table')],
  },
  torque: {
    value: 150,
    unit: 'Nm',
    basis: 'published',
    citations: [cite('vw-newsroom-golf-1-gti', 'table')],
  },
  tilt: {
    value: 15,
    unit: '°',
    basis: 'published',
    citations: [cite('fia-a-5096', 'p. 2')],
  },
  rodLength: {
    value: ROD_LENGTH,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_A],
  },
  rodBigEndBore: {
    value: 50.6,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_A],
  },
  compressionHeight: {
    value: COMPRESSION_HEIGHT,
    unit: 'mm',
    basis: 'published',
    citations: [cite('fia-n-5096', 'p. 2')],
  },
  pistonDiameter: {
    value: 80.98,
    unit: 'mm',
    basis: 'published',
    citations: [MANUAL_BOTTOM_END],
  },
  pistonPinDiameter: {
    value: 20,
    unit: 'mm',
    basis: 'published',
    citations: [MANUAL_BOTTOM_END],
  },
  pistonPinLength: {
    value: 54,
    unit: 'mm',
    basis: 'published',
    citations: [MANUAL_BOTTOM_END],
  },
  mainJournalDiameter: {
    value: 54,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_A],
  },
  rodJournalDiameter: {
    value: 47.8,
    unit: 'mm',
    basis: 'published',
    citations: [MANUAL_BOTTOM_END],
  },
  boreSpacing: {
    value: 88,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 1,
    reason: 'boreSpacing',
  },
  deckHeight: {
    value: STROKE / 2 + ROD_LENGTH + COMPRESSION_HEIGHT,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 0.8,
    reason: 'deckHeight',
  },
  computedDisplacement: {
    value: Math.round((CYLINDERS * STROKE * Math.PI * BORE ** 2) / 4 / 1000),
    unit: 'cm³',
    basis: 'derived',
    method: 'computedDisplacement',
    citations: [FORM_A],
  },
  blockHeight: {
    value: 277.8,
    unit: 'mm',
    basis: 'published',
    citations: [cite('fia-n-5096', 'p. 2')],
  },
  rodMass: {
    value: 572,
    unit: 'g',
    basis: 'published',
    citations: [FORM_A],
  },
  crankshaftMass: {
    value: 12_950,
    unit: 'g',
    basis: 'published',
    citations: [FORM_A],
  },
  flywheelMass: {
    value: 5050,
    unit: 'g',
    basis: 'published',
    citations: [FORM_A],
  },
  pistonMass: {
    value: 414,
    unit: 'g',
    basis: 'published',
    citations: [cite('fia-n-5096', 'p. 2')],
  },
  gasketThickness: {
    value: 1.6,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_N],
  },
  headHeight: {
    value: 132.9,
    unit: 'mm',
    basis: 'published',
    citations: [cite('fia-n-5096', 'p. 2')],
  },
  inletValveDiameter: {
    value: 40.1,
    unit: 'mm',
    basis: 'published',
    citations: [INLET_VALVE],
  },
  inletValveLength: {
    value: 98.7,
    unit: 'mm',
    basis: 'published',
    citations: [INLET_VALVE],
  },
  exhaustValveDiameter: {
    value: 33.3,
    unit: 'mm',
    basis: 'published',
    citations: [EXHAUST_VALVE],
  },
  exhaustValveLength: {
    value: 98.5,
    unit: 'mm',
    basis: 'published',
    citations: [EXHAUST_VALVE],
  },
  valveStemDiameter: {
    value: 7.95,
    unit: 'mm',
    basis: 'published',
    citations: [INLET_VALVE, EXHAUST_VALVE],
  },
  valveSpringDiameter: {
    value: 30.6,
    unit: 'mm',
    basis: 'published',
    citations: [cite('fia-n-5096', 'p. 4')],
  },
  valveSpringWire: {
    value: 3.8,
    unit: 'mm',
    basis: 'published',
    citations: [cite('fia-n-5096', 'p. 4')],
  },
  valveSpringLength: {
    value: 32.6,
    unit: 'mm',
    basis: 'published',
    citations: [cite('fia-n-5096', 'p. 4')],
  },
  camBaseDiameter: {
    value: 38,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_N],
  },
  camJournalDiameter: {
    value: 26,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_N],
  },
  camLift: {
    value: 10.8,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_N],
  },
  inletOpens: {
    value: 6,
    unit: '°',
    basis: 'published',
    citations: [FORM_N],
  },
  inletCloses: {
    value: 49,
    unit: '°',
    basis: 'published',
    citations: [FORM_N],
  },
  exhaustOpens: {
    value: 45,
    unit: '°',
    basis: 'published',
    citations: [FORM_N],
  },
  exhaustCloses: {
    value: 8,
    unit: '°',
    basis: 'published',
    citations: [FORM_N],
  },
  inletClearance: {
    value: 0.25,
    unit: 'mm',
    basis: 'published',
    citations: [MANUAL_HEAD],
  },
  exhaustClearance: {
    value: 0.45,
    unit: 'mm',
    basis: 'published',
    citations: [MANUAL_HEAD],
  },
  idleAdvance: {
    value: 6,
    unit: '°',
    basis: 'published',
    citations: [MANUAL_IGNITION],
  },
  beltTeeth: {
    value: 121,
    unit: 'teeth',
    basis: 'estimated',
    tolerance: 1,
    reason: 'partsCataloguesOnly',
  },
  beltPitch: {
    value: 9.525,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 0.01,
    reason: 'partsCataloguesOnly',
  },
  beltWidth: {
    value: 18,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 1,
    reason: 'partsCataloguesOnly',
  },
  crankshaftSprocketTeeth: {
    value: 22,
    unit: 'teeth',
    basis: 'estimated',
    tolerance: 1,
    reason: 'crankshaftSprocketTeeth',
  },
  camshaftSprocketTeeth: {
    value: 44,
    unit: 'teeth',
    basis: 'estimated',
    tolerance: 2,
    reason: 'camshaftSprocketTeeth',
  },
  intermediateSprocketTeeth: {
    value: 44,
    unit: 'teeth',
    basis: 'estimated',
    tolerance: 6,
    reason: 'intermediateSprocketTeeth',
  },
  inletValveOffset: {
    value: 18,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 2,
    reason: 'fitted',
  },
  exhaustValveOffset: {
    value: 21,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 2,
    reason: 'fitted',
  },
  tappetHeight: {
    value: 6.5,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 1.5,
    reason: 'fitted',
  },
  beltPlane: {
    value: 78,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 5,
    reason: 'readOnPhotos',
  },
  intermediateShaftHeight: {
    value: 75,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 10,
    reason: 'readOnPhotos',
  },
  intermediateShaftOffset: {
    value: 98,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 10,
    reason: 'readOnPhotos',
  },
  tensionerHeight: {
    value: 170,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 20,
    reason: 'readOnPhotos',
  },
  tensionerRadius: {
    value: 27,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 4,
    reason: 'readOnPhotos',
  },
  crankshaftPulleyDiameter: {
    value: 127,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 10,
    reason: 'crankshaftPulleyDiameter',
  },
  coolantPumpPulleyDiameter: {
    value: 127,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 5,
    reason: 'coolantPumpPulleyDiameter',
  },
  alternatorPulleyDiameter: {
    value: 63.5,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 6,
    reason: 'alternatorPulleyDiameter',
  },
  vBeltLength: {
    value: 950,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 15,
    reason: 'vBeltCatalogues',
  },
  vBeltWidth: {
    value: 9.5,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 0.5,
    reason: 'vBeltCatalogues',
  },
  vBeltPlane: {
    value: 100,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 8,
    reason: 'readOnPhotos',
  },
  alternatorHeight: {
    value: 199,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 10,
    reason: 'readOnPhotos',
  },
  coolantPumpDrop: {
    value: 5,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 10,
    reason: 'readOnPhotos',
  },
  coolantPumpOffset: {
    value: 145,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 10,
    reason: 'fitted',
  },
  flywheelDiameter: {
    value: 246,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 10,
    reason: 'readOnPhotos',
  },
  springRetainerDepth: {
    value: 9,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 1.5,
    reason: 'fitted',
  },
  sparkPlugTilt: {
    value: 52,
    unit: '°',
    basis: 'estimated',
    tolerance: 8,
    reason: 'readOnPhotos',
  },
  sparkPlugHeight: {
    value: 7,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 2,
    reason: 'fitted',
  },
  sparkPlugOffset: {
    value: 17,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 3,
    reason: 'fitted',
  },
  distributorPosition: {
    value: 134,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 10,
    reason: 'readOnPhotos',
  },
  distributorLean: {
    value: 10,
    unit: '°',
    basis: 'estimated',
    tolerance: 4,
    reason: 'readOnPhotos',
  },
  distributorOffset: {
    value: 131.5,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 15,
    reason: 'fitted',
  },
  distributorFirstTerminal: {
    value: 45,
    unit: '°',
    basis: 'estimated',
    tolerance: 45,
    reason: 'distributorFirstTerminal',
  },
  oilFilterDiameter: {
    value: 75,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 5,
    reason: 'readOnPhotos',
  },
  oilFilterPosition: {
    value: 92,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 8,
    reason: 'readOnPhotos',
  },
  oilFilterOffset: {
    value: 170,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 10,
    reason: 'fitted',
  },
} as const satisfies Record<string, Fact>;

export type FactId = keyof typeof facts;

/** Lift of the inlet cam (mm) by camshaft angle from its peak (°). */
export const inletLift: FactTable = {
  citations: [FORM_N],
  points: [
    [0, 10.8],
    [5, 10.71],
    [10, 10.442],
    [15, 9.996],
    [30, 7.646],
    [45, 4.118],
    [60, 0.818],
    [75, 0.129],
    [90, 0],
  ],
};

/** Lift of the exhaust cam (mm) by camshaft angle from its peak (°). */
export const exhaustLift: FactTable = {
  citations: [FORM_N],
  points: [
    [0, 10.8],
    [5, 10.708],
    [10, 10.432],
    [15, 9.975],
    [30, 7.564],
    [45, 3.975],
    [60, 0.805],
    [75, 0.223],
    [90, 0.007],
    [105, 0],
  ],
};

/** Cylinder and crankshaft angle (°) when it fires, from the belt end. */
export const firing: FactTable = {
  citations: [cite('vw-golf-manual', 'Repair Groups 10 and 13')],
  points: [[1, 0], [3, 180], [4, 360], [2, 540]],
};
