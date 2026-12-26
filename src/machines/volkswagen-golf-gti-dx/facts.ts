import type { Fact, FactTable } from '../../core/fact.ts';
import { cite } from '../../sources.ts';

const FORM_A = cite('fia-a-5096', 'p. 3');
const FORM_N = cite('fia-n-5096', 'p. 3');
const MANUAL_BOTTOM_END = cite('vw-golf-manual', 'Repair Group 13');
const MANUAL_HEAD = cite('vw-golf-manual', 'Repair Group 15');
const MANUAL_IGNITION = cite('vw-golf-manual', 'Repair Group 28');

const BORE = 81.01;
const STROKE = 86.4;
const ROD_LENGTH = 144;
const COMPRESSION_HEIGHT = 33.3;
const CYLINDERS = 4;

const PARTS_CATALOGUES_ONLY = {
  fr: 'Relevé dans des catalogues de pièces en ligne seulement, aucun document du constructeur trouvé.',
  en: 'Read in online parts catalogues only, no document of the manufacturer found.',
};

export const facts = {
  bore: {
    label: { fr: 'Alésage (diamètre d’un cylindre)', en: 'Bore (diameter of a cylinder)' },
    value: BORE,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_A],
  },
  stroke: {
    label: { fr: 'Course (trajet du piston)', en: 'Stroke (travel of the piston)' },
    value: STROKE,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_A],
  },
  displacement: {
    label: { fr: 'Cylindrée', en: 'Displacement' },
    value: 1781,
    unit: 'cm³',
    basis: 'published',
    citations: [cite('fia-a-5096', 'p. 2')],
  },
  compressionRatio: {
    label: { fr: 'Rapport volumétrique', en: 'Compression ratio' },
    value: 10,
    unit: 'ratio',
    basis: 'published',
    citations: [cite('fia-n-5096', 'p. 2')],
  },
  power: {
    label: { fr: 'Puissance, à 5\u00a0800\u00a0tr/min', en: 'Power, at 5,800 rpm' },
    value: 82,
    unit: 'kW',
    basis: 'published',
    citations: [cite('vw-newsroom-golf-1-gti', 'table')],
  },
  torque: {
    label: { fr: 'Couple, à 3\u00a0500\u00a0tr/min', en: 'Torque, at 3,500 rpm' },
    value: 150,
    unit: 'Nm',
    basis: 'published',
    citations: [cite('vw-newsroom-golf-1-gti', 'table')],
  },
  tilt: {
    label: { fr: 'Inclinaison vers l’arrière dans la voiture', en: 'Lean to the rear in the car' },
    value: 15,
    unit: '°',
    basis: 'published',
    citations: [cite('fia-a-5096', 'p. 2')],
  },
  rodLength: {
    label: { fr: 'Longueur de bielle, d’axe en axe', en: 'Rod length, centre to centre' },
    value: ROD_LENGTH,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_A],
  },
  rodBigEndBore: {
    label: { fr: 'Alésage de la tête de bielle, sans coussinets', en: 'Big-end bore, without shells' },
    value: 50.6,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_A],
  },
  compressionHeight: {
    label: { fr: 'Hauteur entre l’axe et le sommet du piston', en: 'Height from the pin to the top of the piston' },
    value: COMPRESSION_HEIGHT,
    unit: 'mm',
    basis: 'published',
    citations: [cite('fia-n-5096', 'p. 2')],
  },
  pistonDiameter: {
    label: { fr: 'Diamètre du piston', en: 'Piston diameter' },
    value: 80.98,
    unit: 'mm',
    basis: 'published',
    citations: [MANUAL_BOTTOM_END],
  },
  pistonPinDiameter: {
    label: { fr: 'Diamètre de l’axe de piston', en: 'Piston pin diameter' },
    value: 20,
    unit: 'mm',
    basis: 'published',
    citations: [MANUAL_BOTTOM_END],
  },
  pistonPinLength: {
    label: { fr: 'Longueur de l’axe de piston', en: 'Piston pin length' },
    value: 54,
    unit: 'mm',
    basis: 'published',
    citations: [MANUAL_BOTTOM_END],
  },
  mainJournalDiameter: {
    label: { fr: 'Diamètre des tourillons', en: 'Main journal diameter' },
    value: 54,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_A],
  },
  rodJournalDiameter: {
    label: { fr: 'Diamètre des manetons', en: 'Rod journal diameter' },
    value: 47.8,
    unit: 'mm',
    basis: 'published',
    citations: [MANUAL_BOTTOM_END],
  },
  boreSpacing: {
    label: { fr: 'Entraxe des cylindres', en: 'Distance between cylinders' },
    value: 88,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 1,
    reason: {
      fr: 'Valeur répétée par des sites de passionnés, aucun document du constructeur trouvé.',
      en: 'A value repeated by enthusiast sites, no document of the manufacturer found.',
    },
  },
  deckHeight: {
    label: { fr: 'De l’axe du vilebrequin au haut du bloc', en: 'From the crankshaft axis to the top of the block' },
    value: STROKE / 2 + ROD_LENGTH + COMPRESSION_HEIGHT,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 0.8,
    reason: {
      fr: 'Hauteur du sommet du piston au point mort haut. Le formulaire FIA annonce un écart de 0,8 mm avec le haut du bloc, mais ses propres volumes de chambre le ramènent presque à zéro.',
      en: 'Height of the top of the piston at top dead centre. The FIA form declares a gap of 0.8 mm with the top of the block, but its own chamber volumes bring it close to zero.',
    },
  },
  computedDisplacement: {
    label: { fr: 'Cylindrée recalculée', en: 'Displacement, recomputed' },
    value: Math.round((CYLINDERS * STROKE * Math.PI * BORE ** 2) / 4 / 1000),
    unit: 'cm³',
    basis: 'derived',
    method: {
      fr: '4 × π × alésage² ÷ 4 × course. Elle retombe sur la valeur publiée.',
      en: '4 × π × bore² ÷ 4 × stroke. It matches the published value.',
    },
    citations: [FORM_A],
  },
  gasketThickness: {
    label: { fr: 'Épaisseur du joint de culasse serré', en: 'Thickness of the tightened head gasket' },
    value: 1.6,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_N],
  },
  headHeight: {
    label: { fr: 'Hauteur minimale de la culasse', en: 'Minimum height of the cylinder head' },
    value: 132.9,
    unit: 'mm',
    basis: 'published',
    citations: [cite('fia-n-5096', 'p. 2')],
  },
  inletValveDiameter: {
    label: { fr: 'Diamètre de la tête', en: 'Head diameter' },
    value: 40,
    unit: 'mm',
    basis: 'published',
    citations: [MANUAL_HEAD],
  },
  inletValveLength: {
    label: { fr: 'Longueur', en: 'Length' },
    value: 98.7,
    unit: 'mm',
    basis: 'published',
    citations: [MANUAL_HEAD],
  },
  exhaustValveDiameter: {
    label: { fr: 'Diamètre de la tête', en: 'Head diameter' },
    value: 33,
    unit: 'mm',
    basis: 'published',
    citations: [MANUAL_HEAD],
  },
  exhaustValveLength: {
    label: { fr: 'Longueur', en: 'Length' },
    value: 98.5,
    unit: 'mm',
    basis: 'published',
    citations: [MANUAL_HEAD],
  },
  valveStemDiameter: {
    label: { fr: 'Diamètre de la queue', en: 'Stem diameter' },
    value: 7.97,
    unit: 'mm',
    basis: 'published',
    citations: [MANUAL_HEAD],
  },
  valveSpringDiameter: {
    label: { fr: 'Diamètre extérieur du grand ressort', en: 'Outer diameter of the large spring' },
    value: 30.6,
    unit: 'mm',
    basis: 'published',
    citations: [cite('fia-n-5096', 'p. 4')],
  },
  valveSpringWire: {
    label: { fr: 'Diamètre de son fil', en: 'Diameter of its wire' },
    value: 3.8,
    unit: 'mm',
    basis: 'published',
    citations: [cite('fia-n-5096', 'p. 4')],
  },
  camBaseDiameter: {
    label: { fr: 'Diamètre du cercle de base d’une came', en: 'Base circle of a cam lobe' },
    value: 38,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_N],
  },
  camJournalDiameter: {
    label: { fr: 'Diamètre des paliers de l’arbre à cames', en: 'Camshaft bearing diameter' },
    value: 26,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_N],
  },
  camLift: {
    label: { fr: 'Levée d’une came', en: 'Lift of a cam lobe' },
    value: 10.8,
    unit: 'mm',
    basis: 'published',
    citations: [FORM_N],
  },
  inletOpens: {
    label: { fr: 'Ouverture, avant le point mort haut', en: 'Opens, before top dead centre' },
    value: 6,
    unit: '°',
    basis: 'published',
    citations: [FORM_N],
  },
  inletCloses: {
    label: { fr: 'Fermeture, après le point mort bas', en: 'Closes, after bottom dead centre' },
    value: 49,
    unit: '°',
    basis: 'published',
    citations: [FORM_N],
  },
  exhaustOpens: {
    label: { fr: 'Ouverture, avant le point mort bas', en: 'Opens, before bottom dead centre' },
    value: 45,
    unit: '°',
    basis: 'published',
    citations: [FORM_N],
  },
  exhaustCloses: {
    label: { fr: 'Fermeture, après le point mort haut', en: 'Closes, after top dead centre' },
    value: 8,
    unit: '°',
    basis: 'published',
    citations: [FORM_N],
  },
  inletClearance: {
    label: { fr: 'Jeu à chaud (0,20 à 0,30)', en: 'Warm clearance (0.20 to 0.30)' },
    value: 0.25,
    unit: 'mm',
    basis: 'published',
    citations: [MANUAL_HEAD],
  },
  exhaustClearance: {
    label: { fr: 'Jeu à chaud (0,40 à 0,50)', en: 'Warm clearance (0.40 to 0.50)' },
    value: 0.45,
    unit: 'mm',
    basis: 'published',
    citations: [MANUAL_HEAD],
  },
  idleAdvance: {
    label: { fr: 'Avance à l’allumage au ralenti', en: 'Ignition advance at idle' },
    value: 6,
    unit: '°',
    basis: 'published',
    citations: [MANUAL_IGNITION],
  },
  beltTeeth: {
    label: { fr: 'Dents de la courroie', en: 'Teeth of the belt' },
    value: 121,
    unit: 'teeth',
    basis: 'estimated',
    tolerance: 1,
    reason: PARTS_CATALOGUES_ONLY,
  },
  beltPitch: {
    label: { fr: 'Distance entre deux dents', en: 'Distance between two teeth' },
    value: 9.525,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 0.01,
    reason: PARTS_CATALOGUES_ONLY,
  },
  beltWidth: {
    label: { fr: 'Largeur de la courroie', en: 'Width of the belt' },
    value: 18,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 1,
    reason: PARTS_CATALOGUES_ONLY,
  },
  crankshaftSprocketTeeth: {
    label: { fr: 'Dents du pignon de vilebrequin', en: 'Teeth of the crankshaft sprocket' },
    value: 22,
    unit: 'teeth',
    basis: 'estimated',
    tolerance: 1,
    reason: PARTS_CATALOGUES_ONLY,
  },
  camshaftSprocketTeeth: {
    label: { fr: 'Dents de la roue d’arbre à cames', en: 'Teeth of the camshaft sprocket' },
    value: 44,
    unit: 'teeth',
    basis: 'estimated',
    tolerance: 2,
    reason: {
      fr: 'Relevé dans un catalogue de pièces. Le double du pignon de vilebrequin, comme l’exige un moteur à quatre temps.',
      en: 'Read in a parts catalogue. Twice the crankshaft sprocket, as a four-stroke engine requires.',
    },
  },
  intermediateSprocketTeeth: {
    label: { fr: 'Dents de la roue d’arbre intermédiaire', en: 'Teeth of the intermediate shaft sprocket' },
    value: 44,
    unit: 'teeth',
    basis: 'estimated',
    tolerance: 6,
    reason: {
      fr: 'Nombre introuvable. Choisi pour que l’allumeur tourne deux fois moins vite que le vilebrequin.',
      en: 'Number not found. Chosen so that the distributor turns at half the speed of the crankshaft.',
    },
  },
} as const satisfies Record<string, Fact>;

export const inletLift: FactTable = {
  label: {
    fr: 'Levée de la came d’admission (mm) selon l’angle de l’arbre à cames depuis son sommet (°)',
    en: 'Lift of the inlet cam (mm) by camshaft angle from its peak (°)',
  },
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

export const exhaustLift: FactTable = {
  label: {
    fr: 'Levée de la came d’échappement (mm) selon l’angle de l’arbre à cames depuis son sommet (°)',
    en: 'Lift of the exhaust cam (mm) by camshaft angle from its peak (°)',
  },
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

export const firing: FactTable = {
  label: {
    fr: 'Allumage\u00a0: cylindre et angle du vilebrequin (°), dans l’ordre 1-3-4-2 à partir de la courroie',
    en: 'Firing: cylinder and crankshaft angle (°), in the order 1-3-4-2 from the belt end',
  },
  citations: [cite('vw-golf-manual', 'Repair Groups 10 and 13')],
  points: [[1, 0], [3, 180], [4, 360], [2, 540]],
};
