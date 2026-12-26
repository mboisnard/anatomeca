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

const PARTS_CATALOGUES_ONLY = {
  fr: 'Relevé dans des catalogues de pièces en ligne seulement, aucun document du constructeur trouvé.',
  en: 'Read in online parts catalogues only, no document of the manufacturer found.',
};

const READ_ON_PHOTOS = {
  fr: 'Aucun document ne donne cette cote. Elle est lue sur les photos du formulaire FIA, à l’échelle du bloc.',
  en: 'No document gives this dimension. It is read on the photos of the FIA form, at the scale of the block.',
};
const FITTED = {
  fr: 'Aucun document ne donne cette cote. Elle est choisie pour que les pièces voisines s’assemblent sans se toucher.',
  en: 'No document gives this dimension. It is chosen so that the parts around it fit without touching.',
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
  blockHeight: {
    label: { fr: 'Hauteur minimale du bloc', en: 'Minimum height of the block' },
    value: 277.8,
    unit: 'mm',
    basis: 'published',
    citations: [cite('fia-n-5096', 'p. 2')],
  },
  rodMass: {
    label: { fr: 'Masse minimale d’une bielle', en: 'Minimum mass of a rod' },
    value: 572,
    unit: 'g',
    basis: 'published',
    citations: [FORM_A],
  },
  crankshaftMass: {
    label: { fr: 'Masse minimale du vilebrequin nu', en: 'Minimum mass of the bare crankshaft' },
    value: 12_950,
    unit: 'g',
    basis: 'published',
    citations: [FORM_A],
  },
  flywheelMass: {
    label: { fr: 'Masse minimale, avec la couronne de démarrage', en: 'Minimum mass, with the starter ring' },
    value: 5050,
    unit: 'g',
    basis: 'published',
    citations: [FORM_A],
  },
  pistonMass: {
    label: { fr: 'Masse minimale d’un piston', en: 'Minimum mass of a piston' },
    value: 414,
    unit: 'g',
    basis: 'published',
    citations: [cite('fia-n-5096', 'p. 2')],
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
    label: { fr: 'Diamètre maximal de la tête', en: 'Largest head diameter' },
    value: 40.1,
    unit: 'mm',
    basis: 'published',
    citations: [INLET_VALVE],
  },
  inletValveLength: {
    label: { fr: 'Longueur', en: 'Length' },
    value: 98.7,
    unit: 'mm',
    basis: 'published',
    citations: [INLET_VALVE],
  },
  exhaustValveDiameter: {
    label: { fr: 'Diamètre maximal de la tête', en: 'Largest head diameter' },
    value: 33.3,
    unit: 'mm',
    basis: 'published',
    citations: [EXHAUST_VALVE],
  },
  exhaustValveLength: {
    label: { fr: 'Longueur', en: 'Length' },
    value: 98.5,
    unit: 'mm',
    basis: 'published',
    citations: [EXHAUST_VALVE],
  },
  valveStemDiameter: {
    label: { fr: 'Diamètre de la queue', en: 'Stem diameter' },
    value: 7.95,
    unit: 'mm',
    basis: 'published',
    citations: [INLET_VALVE, EXHAUST_VALVE],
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
  valveSpringLength: {
    label: { fr: 'Longueur maximale du grand ressort d’admission, sous 24,8\u00a0kg', en: 'Largest length of the large inlet spring, under 24.8 kg' },
    value: 32.6,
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
    label: { fr: 'Ouverture avant le point mort haut, mesurée avec 1\u00a0mm de jeu', en: 'Opens before top dead centre, measured with 1 mm of clearance' },
    value: 6,
    unit: '°',
    basis: 'published',
    citations: [FORM_N],
  },
  inletCloses: {
    label: { fr: 'Fermeture après le point mort bas, mesurée avec 1\u00a0mm de jeu', en: 'Closes after bottom dead centre, measured with 1 mm of clearance' },
    value: 49,
    unit: '°',
    basis: 'published',
    citations: [FORM_N],
  },
  exhaustOpens: {
    label: { fr: 'Ouverture avant le point mort bas, mesurée avec 1\u00a0mm de jeu', en: 'Opens before bottom dead centre, measured with 1 mm of clearance' },
    value: 45,
    unit: '°',
    basis: 'published',
    citations: [FORM_N],
  },
  exhaustCloses: {
    label: { fr: 'Fermeture après le point mort haut, mesurée avec 1\u00a0mm de jeu', en: 'Closes after top dead centre, measured with 1 mm of clearance' },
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
    reason: {
      fr: 'Relevé dans un catalogue de pièces, pour des moteurs Volkswagen proches. Rien ne prouve encore que c’est aussi celui du DX.',
      en: 'Read in a parts catalogue, for related Volkswagen engines. Nothing proves yet that the DX has the same.',
    },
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
  inletValveOffset: {
    label: { fr: 'Du centre du cylindre à la soupape d’admission', en: 'From the centre of the cylinder to the inlet valve' },
    value: 18,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 2,
    reason: FITTED,
  },
  exhaustValveOffset: {
    label: { fr: 'Du centre du cylindre à la soupape d’échappement', en: 'From the centre of the cylinder to the exhaust valve' },
    value: 21,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 2,
    reason: FITTED,
  },
  tappetHeight: {
    label: { fr: 'Du dos de la came au sommet de la queue de soupape', en: 'From the back of the cam to the tip of the valve stem' },
    value: 6.5,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 1.5,
    reason: FITTED,
  },
  beltPlane: {
    label: { fr: 'Du premier cylindre au milieu de la courroie', en: 'From the first cylinder to the middle of the belt' },
    value: 78,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 5,
    reason: READ_ON_PHOTOS,
  },
  intermediateShaftHeight: {
    label: { fr: 'Hauteur de l’arbre intermédiaire au-dessus du vilebrequin', en: 'Height of the intermediate shaft above the crankshaft' },
    value: 75,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 10,
    reason: READ_ON_PHOTOS,
  },
  intermediateShaftOffset: {
    label: { fr: 'Écart de l’arbre intermédiaire vers l’avant', en: 'Offset of the intermediate shaft to the front' },
    value: 98,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 10,
    reason: READ_ON_PHOTOS,
  },
  tensionerHeight: {
    label: { fr: 'Hauteur du galet tendeur au-dessus du vilebrequin', en: 'Height of the tensioner above the crankshaft' },
    value: 170,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 20,
    reason: READ_ON_PHOTOS,
  },
  tensionerRadius: {
    label: { fr: 'Rayon du galet tendeur', en: 'Radius of the tensioner' },
    value: 27,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 4,
    reason: READ_ON_PHOTOS,
  },
  flywheelDiameter: {
    label: { fr: 'Diamètre du volant moteur', en: 'Flywheel diameter' },
    value: 246,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 10,
    reason: READ_ON_PHOTOS,
  },
  springRetainerDepth: {
    label: { fr: 'Du sommet de la queue de soupape au haut du ressort', en: 'From the tip of the valve stem to the top of the spring' },
    value: 9,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 1.5,
    reason: FITTED,
  },
  sparkPlugTilt: {
    label: { fr: 'Inclinaison de la bougie vers l’avant', en: 'Lean of the spark plug to the front' },
    value: 52,
    unit: '°',
    basis: 'estimated',
    tolerance: 8,
    reason: READ_ON_PHOTOS,
  },
  sparkPlugHeight: {
    label: { fr: 'Hauteur des électrodes au-dessus du plan de joint', en: 'Height of the electrodes above the gasket' },
    value: 7,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 2,
    reason: FITTED,
  },
  sparkPlugOffset: {
    label: { fr: 'Écart des électrodes vers l’avant', en: 'Offset of the electrodes to the front' },
    value: 17,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 3,
    reason: FITTED,
  },
} as const satisfies Record<string, Fact>;

export type FactId = keyof typeof facts;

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
