import type { Part } from '../../core/machine.ts';
import type { Text } from '../../core/text.ts';
import { cite } from '../../sources.ts';
import type { FactId } from './facts.ts';

export const groups = {
  'bottom-end': { fr: 'Le bas moteur', en: 'The bottom end' },
  'head': { fr: 'La culasse et les soupapes', en: 'The head and the valves' },
  'timing': { fr: 'La distribution', en: 'The timing drive' },
  'accessories': { fr: 'Les accessoires', en: 'The accessories' },
} as const satisfies Record<string, Text>;

type GroupId = keyof typeof groups;

export const parts = {
  'block': {
    name: { fr: 'Bloc-cylindres', en: 'Cylinder block' },
    group: 'bottom-end',
    role: {
      text: {
        fr: 'C’est la fondation du moteur. Il contient les quatre cylindres, porte le vilebrequin et laisse passer l’eau et l’huile dans des conduits venus de fonderie.',
        en: 'The foundation of the engine. It holds the four cylinders, carries the crankshaft, and lets coolant and oil flow through passages cast into it.',
      },
      citations: [cite('us-army-tm-9-8000', 'p. 3-1'), cite('us-army-tm-9-8000', 'p. 3-2')],
    },
    facts: ['bore', 'boreSpacing', 'blockHeight', 'deckHeight'],
    furtherReading: cite('us-army-tm-9-8000', 'p. 3-1'),
    simplification: {
      fr: 'Le contour extérieur est lu sur des photos. Les conduits internes d’eau et d’huile ne sont pas dessinés.',
      en: 'The outer shape is read on photos. The internal coolant and oil passages are not drawn.',
    },
    material: 'cast-iron',
    casing: true,
    explode: [0, 0, -330],
  },
  'crankshaft': {
    name: { fr: 'Vilebrequin', en: 'Crankshaft' },
    group: 'bottom-end',
    role: {
      text: {
        fr: 'Il transforme le va-et-vient des pistons en rotation. Ses contrepoids, à l’opposé de chaque maneton, équilibrent les masses en mouvement.',
        en: 'It turns the up-and-down motion of the pistons into rotation. Its counterweights, opposite each rod journal, balance the moving masses.',
      },
      citations: [cite('us-army-tm-9-8000', 'p. 3-17'), cite('us-army-tm-9-8000', 'p. 3-19')],
    },
    facts: ['stroke', 'mainJournalDiameter', 'rodJournalDiameter', 'crankshaftMass'],
    furtherReading: cite('motorservice-crankshaft', 'p. 1-2'),
    simplification: {
      fr: 'La forme des contrepoids est estimée et les perçages d’huile ne sont pas dessinés.',
      en: 'The shape of the counterweights is estimated and the oil holes are not drawn.',
    },
    material: 'steel',
    explode: [0, -150, 0],
  },
  'main-bearing-caps': {
    name: { fr: 'Chapeaux de palier', en: 'Main bearing caps' },
    group: 'bottom-end',
    role: {
      text: {
        fr: 'Ces cinq pièces boulonnées sous le bloc maintiennent le vilebrequin. Elles portent la moitié basse des coussinets, alimentés en huile.',
        en: 'These five pieces bolted under the block hold the crankshaft. They carry the lower half of the bearings, fed with oil.',
      },
      citations: [cite('us-army-tm-9-8000', 'p. 3-22'), cite('fia-a-5096', 'p. 3')],
    },
    facts: ['mainJournalDiameter'],
    furtherReading: cite('us-army-tm-9-8000', 'p. 3-22'),
    simplification: {
      fr: 'Les coussinets ne sont pas dessinés.',
      en: 'The bearing shells are not drawn.',
    },
    material: 'cast-iron',
    explode: [0, -260, 0],
  },
  'connecting-rod': {
    name: { fr: 'Bielle', en: 'Connecting rod' },
    group: 'bottom-end',
    role: {
      text: {
        fr: 'Elle relie le piston au vilebrequin. Sa section en I la rend solide et légère, car elle doit encaisser la poussée du piston et ses changements de direction.',
        en: 'It connects the piston to the crankshaft. Its I-shaped section makes it strong and light, as it must take the thrust of the piston and its changes of direction.',
      },
      citations: [cite('us-army-tm-9-8000', 'p. 3-17')],
    },
    facts: ['rodLength', 'rodBigEndBore', 'rodMass'],
    furtherReading: cite('us-army-tm-9-8000', 'p. 3-17'),
    simplification: {
      fr: 'Le profil du corps et des vis est estimé.',
      en: 'The outline of the beam and of the bolts is estimated.',
    },
    material: 'steel',
    explode: [0, 0, 0],
  },
  'piston': {
    name: { fr: 'Piston', en: 'Piston' },
    group: 'bottom-end',
    role: {
      text: {
        fr: 'Il reçoit la poussée de la combustion et la transmet à la bielle. Le creux de sa tête fait partie de la chambre de combustion.',
        en: 'It takes the push of the combustion and passes it to the connecting rod. The bowl in its crown is part of the combustion chamber.',
      },
      citations: [cite('us-army-tm-9-8000', 'p. 3-8'), cite('fia-n-5096', 'p. 2')],
    },
    facts: ['pistonDiameter', 'compressionHeight', 'stroke', 'pistonMass'],
    furtherReading: cite('kolbenschmidt-pistons', 'p. 10-24'),
    simplification: {
      fr: 'Le volume du creux est celui du formulaire FIA, sa forme est estimée.',
      en: 'The volume of the bowl is that of the FIA form, its shape is estimated.',
    },
    material: 'machined-aluminium',
    explode: [0, 0, 0],
  },
  'piston-rings': {
    name: { fr: 'Segments', en: 'Piston rings' },
    group: 'bottom-end',
    role: {
      text: {
        fr: 'Les deux segments du haut retiennent la pression de la combustion. Le troisième racle l’huile pour qu’elle n’entre pas dans la chambre.',
        en: 'The two upper rings hold the pressure of the combustion. The third one scrapes the oil so that it stays out of the chamber.',
      },
      citations: [cite('us-army-tm-9-8000', 'p. 3-11')],
    },
    failure: {
      text: {
        fr: 'Selon Motorservice, les segments évacuent environ 70\u00a0% de la chaleur reçue par le piston. Sans eux, il gripperait ou fondrait en quelques minutes.',
        en: 'According to Motorservice, the rings carry away about 70% of the heat taken by the piston. Without them it would seize or melt within minutes.',
      },
      citations: [cite('motorservice-rings', 'p. 6-7')],
    },
    facts: ['bore'],
    furtherReading: cite('motorservice-rings', 'p. 4-9'),
    simplification: {
      fr: 'La hauteur des gorges est estimée.',
      en: 'The height of the grooves is estimated.',
    },
    material: 'polished-steel',
    explode: [0, 0, 0],
  },
  'piston-pin': {
    name: { fr: 'Axe de piston', en: 'Piston pin' },
    group: 'bottom-end',
    role: {
      text: {
        fr: 'C’est la charnière entre le piston et la bielle. Il traverse les deux.',
        en: 'The hinge between the piston and the connecting rod. It goes through both.',
      },
      citations: [cite('us-army-tm-9-8000', 'p. 3-16')],
    },
    failure: {
      text: {
        fr: 'Il casse par fatigue quand il est surchargé.',
        en: 'It breaks by fatigue when it is overloaded.',
      },
      citations: [cite('kolbenschmidt-pistons', 'p. 50-51')],
    },
    facts: ['pistonPinDiameter', 'pistonPinLength'],
    furtherReading: cite('kolbenschmidt-pistons', 'p. 50-59'),
    simplification: {
      fr: 'Son diamètre intérieur est estimé.',
      en: 'Its inner diameter is estimated.',
    },
    material: 'polished-steel',
    explode: [0, 0, 0],
  },
  'flywheel': {
    name: { fr: 'Volant moteur', en: 'Flywheel' },
    group: 'bottom-end',
    role: {
      text: {
        fr: 'Sa masse emmagasine l’énergie des temps moteurs et la restitue régulièrement. Il porte aussi l’embrayage.',
        en: 'Its mass stores the energy of the power strokes and gives it back smoothly. It also carries the clutch.',
      },
      citations: [cite('us-army-tm-9-8000', 'p. 3-22')],
    },
    facts: ['flywheelDiameter', 'flywheelMass'],
    furtherReading: cite('us-army-tm-9-8000', 'p. 3-22'),
    simplification: {
      fr: 'Le nombre de dents de la couronne de démarrage n’a pas été trouvé.',
      en: 'The number of teeth of the starter ring was not found.',
    },
    material: 'steel',
    explode: [190, -150, 0],
  },
  'crankshaft-pulley': {
    name: { fr: 'Poulie de vilebrequin', en: 'Crankshaft pulley' },
    group: 'bottom-end',
    role: {
      text: {
        fr: 'Elle entraîne, par une courroie trapézoïdale, l’alternateur et la pompe à eau.',
        en: 'It drives the alternator and the coolant pump through a V-belt.',
      },
      citations: [cite('vw-golf-manual', 'Repair Group 13')],
    },
    facts: ['crankshaftPulleyDiameter', 'vBeltPlane'],
    furtherReading: cite('vw-golf-manual', 'Repair Group 13'),
    simplification: {
      fr: 'Son profil est lu sur des photos. Son repère de calage n’est pas dessiné.',
      en: 'Its outline is read on photos. Its timing mark is not drawn.',
    },
    material: 'painted-steel',
    explode: [-340, -150, 0],
  },
  'oil-sump': {
    name: { fr: 'Carter d’huile', en: 'Oil sump' },
    group: 'bottom-end',
    role: {
      text: {
        fr: 'Ce bac ferme le bas du moteur et sert de réserve d’huile.',
        en: 'This tray closes the bottom of the engine and stores its oil.',
      },
      citations: [cite('us-army-tm-9-8000', 'p. 3-2'), cite('fia-a-5096', 'p. 5')],
    },
    facts: [],
    furtherReading: cite('us-army-tm-9-8000', 'p. 8-1 to 8-14'),
    simplification: {
      fr: 'Sa forme est lue sur des photos. La pompe à huile n’est pas encore dessinée.',
      en: 'Its shape is read on photos. The oil pump is not drawn yet.',
    },
    material: 'painted-steel',
    casing: true,
    explode: [0, -400, 0],
  },
  'head-gasket': {
    name: { fr: 'Joint de culasse', en: 'Head gasket' },
    group: 'head',
    role: {
      text: {
        fr: 'Serré entre le bloc et la culasse, il retient la pression de la combustion. Ses trous laissent passer l’eau et l’huile d’une pièce à l’autre.',
        en: 'Clamped between the block and the head, it holds the pressure of the combustion. Its holes let coolant and oil pass from one to the other.',
      },
      citations: [cite('us-army-tm-9-8000', 'p. 3-4')],
    },
    facts: ['gasketThickness'],
    furtherReading: cite('us-army-tm-9-8000', 'p. 3-4'),
    simplification: {
      fr: 'La position des passages d’eau est estimée.',
      en: 'The position of the coolant holes is estimated.',
    },
    material: 'gasket',
    explode: [0, 130, 0],
  },
  'cylinder-head': {
    name: { fr: 'Culasse', en: 'Cylinder head' },
    group: 'head',
    role: {
      text: {
        fr: 'Elle ferme le haut des cylindres et forme la chambre de combustion. Elle porte les soupapes, les bougies et l’arbre à cames.',
        en: 'It closes the top of the cylinders and forms the combustion chamber. It carries the valves, the spark plugs and the camshaft.',
      },
      citations: [cite('us-army-tm-9-8000', 'p. 3-2'), cite('us-army-tm-9-8000', 'p. 3-4')],
    },
    facts: ['headHeight', 'compressionRatio'],
    furtherReading: cite('us-army-tm-9-8000', 'p. 3-4'),
    simplification: {
      fr: 'L’extérieur est lu sur des photos. Les conduits d’air et d’eau sont simplifiés.',
      en: 'The outside is read on photos. The air and coolant passages are simplified.',
    },
    material: 'aluminium',
    casing: true,
    explode: [0, 250, -330],
  },
  'camshaft': {
    name: { fr: 'Arbre à cames', en: 'Camshaft' },
    group: 'head',
    role: {
      text: {
        fr: 'Chacun de ses huit lobes pousse une soupape au bon moment. Il fait un tour quand le vilebrequin en fait deux.',
        en: 'Each of its eight lobes pushes a valve at the right moment. It turns once while the crankshaft turns twice.',
      },
      citations: [cite('us-army-tm-9-8000', 'p. 3-29'), cite('us-army-tm-9-8000', 'p. 3-31'), cite('fia-a-5096', 'p. 2, 4-5')],
    },
    facts: ['camLift', 'camBaseDiameter', 'camJournalDiameter'],
    furtherReading: cite('fia-n-5096', 'p. 3'),
    simplification: {
      fr: 'Les lobes sont tracés à partir de la table de levée déclarée à la FIA. Leur largeur est estimée.',
      en: 'The lobes are drawn from the lift table declared to the FIA. Their width is estimated.',
    },
    material: 'polished-steel',
    explode: [0, 420, 0],
  },
  'tappet': {
    name: { fr: 'Poussoir', en: 'Tappet' },
    group: 'head',
    role: {
      text: {
        fr: 'Il fait le lien entre la came et la soupape. La pastille posée dessus règle le jeu entre les deux par son épaisseur.',
        en: 'The link between the cam and the valve. The shim that lies on top sets the clearance between them by its thickness.',
      },
      citations: [cite('us-army-tm-9-8000', 'p. 3-31'), cite('vw-golf-manual', 'Repair Group 15')],
    },
    facts: ['inletClearance', 'exhaustClearance'],
    furtherReading: cite('us-army-tm-9-8000', 'p. 3-31'),
    simplification: {
      fr: 'Son diamètre et sa hauteur sont estimés.',
      en: 'Its diameter and height are estimated.',
    },
    material: 'steel',
    explode: [0, 330, 0],
  },
  'valve-spring': {
    name: { fr: 'Ressorts de soupape', en: 'Valve springs' },
    group: 'head',
    role: {
      text: {
        fr: 'Ils referment la soupape et la gardent fermée. Il y en a deux par soupape, l’un dans l’autre.',
        en: 'They close the valve and keep it closed. Each valve has two, one inside the other.',
      },
      citations: [cite('us-army-tm-9-8000', 'p. 2-7'), cite('us-army-tm-9-8000', 'p. 3-28'), cite('fia-n-5096', 'p. 4')],
    },
    facts: ['valveSpringDiameter', 'valveSpringWire', 'valveSpringLength'],
    furtherReading: cite('us-army-tm-9-8000', 'p. 3-28'),
    simplification: {
      fr: 'Les deux ressorts ont ici la même longueur.',
      en: 'Both springs have the same length here.',
    },
    material: 'steel',
    explode: [0, 260, 0],
  },
  'inlet-valve': {
    name: { fr: 'Soupape d’admission', en: 'Inlet valve' },
    group: 'head',
    role: {
      text: {
        fr: 'Elle s’ouvre pour laisser entrer l’air et l’essence. Plus grande que celle d’échappement, elle est refroidie par le mélange qui passe.',
        en: 'It opens to let air and fuel in. Larger than the exhaust valve, it is cooled by the mixture that flows past.',
      },
      citations: [cite('us-army-tm-9-8000', 'p. 2-4'), cite('us-army-tm-9-8000', 'p. 3-27'), cite('fia-a-5096', 'p. 4-5')],
    },
    facts: ['inletValveDiameter', 'inletValveLength', 'valveStemDiameter', 'inletOpens', 'inletCloses'],
    furtherReading: cite('mahle-damage', 'p. 86-105'),
    simplification: {
      fr: 'L’arrondi sous la tête est estimé.',
      en: 'The curve under the head is estimated.',
    },
    material: 'polished-steel',
    explode: [0, 190, 0],
  },
  'exhaust-valve': {
    name: { fr: 'Soupape d’échappement', en: 'Exhaust valve' },
    group: 'head',
    role: {
      text: {
        fr: 'Elle s’ouvre pour laisser sortir les gaz brûlés. Exposée à une chaleur intense, elle peut dépasser 700\u00a0°C.',
        en: 'It opens to let the burnt gases out. Under intense heat, it can exceed 700 °C.',
      },
      citations: [cite('us-army-tm-9-8000', 'p. 2-4'), cite('us-army-tm-9-8000', 'p. 3-27')],
    },
    facts: ['exhaustValveDiameter', 'exhaustValveLength', 'valveStemDiameter', 'exhaustOpens', 'exhaustCloses'],
    furtherReading: cite('mahle-damage', 'p. 86-105'),
    simplification: {
      fr: 'L’arrondi sous la tête est estimé.',
      en: 'The curve under the head is estimated.',
    },
    material: 'steel',
    explode: [0, 190, 0],
  },
  'camshaft-cover': {
    name: { fr: 'Couvre-culasse', en: 'Camshaft cover' },
    group: 'head',
    role: {
      text: {
        fr: 'Il protège l’arbre à cames et retient l’huile qui le lubrifie. Le bouchon sert à remplir le moteur d’huile.',
        en: 'It protects the camshaft and keeps its oil in. The cap is where oil is poured into the engine.',
      },
      citations: [cite('fia-a-5096', 'photos C to E')],
    },
    facts: [],
    furtherReading: cite('fia-a-5096', 'photos C to E'),
    simplification: {
      fr: 'Dessiné d’après les photos du formulaire FIA. Sa fonction est déduite de sa place.',
      en: 'Drawn from the photos of the FIA form. Its function is deduced from its place.',
    },
    material: 'black-plastic',
    casing: true,
    explode: [0, 560, 0],
  },
  'spark-plug': {
    name: { fr: 'Bougie', en: 'Spark plug' },
    group: 'head',
    role: {
      text: {
        fr: 'Une étincelle saute entre ses deux électrodes et enflamme le mélange, juste avant que le piston n’arrive en haut.',
        en: 'A spark jumps between its two electrodes and lights the mixture, just before the piston reaches the top.',
      },
      citations: [cite('us-army-tm-9-8000', 'p. 15-1'), cite('vw-golf-manual', 'Repair Group 28')],
    },
    facts: ['idleAdvance'],
    furtherReading: cite('ngk-plugs', 'p. 3'),
    simplification: {
      fr: 'Dimensions courantes d’une bougie, inclinaison lue sur des photos.',
      en: 'Usual dimensions of a spark plug, lean read on photos.',
    },
    material: 'ceramic',
    explode: [0, 190, 150],
  },
  'timing-belt': {
    name: { fr: 'Courroie de distribution', en: 'Timing belt' },
    group: 'timing',
    role: {
      text: {
        fr: 'Ses dents lient le vilebrequin à l’arbre à cames pour que les soupapes s’ouvrent toujours au bon moment. Des fibres de verre l’empêchent de s’étirer.',
        en: 'Its teeth tie the camshaft to the crankshaft so that the valves always open at the right moment. Glass fibres keep it from stretching.',
      },
      citations: [cite('ntn-snr-timing', 'p. 3'), cite('us-army-tm-9-8000', 'p. 3-30')],
    },
    failure: {
      text: {
        fr: 'Sa rupture peut conduire les pistons à heurter les soupapes. Aucun document trouvé ne dit si c’est le cas sur ce moteur.',
        en: 'When it breaks, the pistons can hit the valves. No document found says whether they do in this engine.',
      },
      citations: [cite('ntn-snr-timing', 'p. 3')],
    },
    facts: ['beltTeeth', 'beltPitch', 'beltWidth'],
    furtherReading: cite('ntn-snr-timing', 'p. 3-8'),
    simplification: {
      fr: 'La forme exacte des dents est estimée.',
      en: 'The exact shape of the teeth is estimated.',
    },
    material: 'rubber',
    interlocks: true,
    explode: [-340, 0, 0],
  },
  'crankshaft-sprocket': {
    name: { fr: 'Pignon de vilebrequin', en: 'Crankshaft sprocket' },
    group: 'timing',
    role: {
      text: {
        fr: 'Il entraîne la courroie. Il a deux fois moins de dents que la roue de l’arbre à cames, qui tourne donc deux fois moins vite.',
        en: 'It drives the belt. It has half the teeth of the camshaft sprocket, which therefore turns at half its speed.',
      },
      citations: [cite('us-army-tm-9-8000', 'p. 3-31')],
    },
    facts: ['crankshaftSprocketTeeth'],
    furtherReading: cite('us-army-tm-9-8000', 'p. 3-31'),
    simplification: {
      fr: 'Le nombre de dents vient d’un catalogue de pièces.',
      en: 'The number of teeth comes from a parts catalogue.',
    },
    material: 'steel',
    explode: [-340, 0, 0],
  },
  'camshaft-sprocket': {
    name: { fr: 'Roue d’arbre à cames', en: 'Camshaft sprocket' },
    group: 'timing',
    role: {
      text: {
        fr: 'Elle fait tourner l’arbre à cames à la moitié de la vitesse du vilebrequin. Des repères servent à la caler.',
        en: 'It turns the camshaft at half the speed of the crankshaft. Marks are used to set its position.',
      },
      citations: [cite('us-army-tm-9-8000', 'p. 3-31')],
    },
    facts: ['camshaftSprocketTeeth'],
    furtherReading: cite('us-army-tm-9-8000', 'p. 3-31'),
    simplification: {
      fr: 'La forme des bras est estimée et les repères ne sont pas dessinés.',
      en: 'The shape of the spokes is estimated and the marks are not drawn.',
    },
    material: 'steel',
    explode: [-340, 0, 0],
  },
  'intermediate-shaft': {
    name: { fr: 'Arbre intermédiaire', en: 'Intermediate shaft' },
    group: 'timing',
    role: {
      text: {
        fr: 'Entraîné par la courroie, il fait tourner l’allumeur, qui entraîne à son tour la pompe à huile.',
        en: 'Driven by the belt, it turns the distributor, which in turn drives the oil pump.',
      },
      citations: [cite('vw-golf-manual', 'Repair Groups 13, 17 and 28')],
    },
    facts: ['intermediateSprocketTeeth', 'intermediateShaftHeight', 'intermediateShaftOffset'],
    furtherReading: cite('vw-golf-manual', 'Repair Groups 13, 17 and 28'),
    simplification: {
      fr: 'Sa position est lue sur des photos. L’allumeur et la pompe à huile ne sont pas encore dessinés.',
      en: 'Its position is read on photos. The distributor and the oil pump are not drawn yet.',
    },
    material: 'steel',
    explode: [-340, 0, 0],
  },
  'tensioner': {
    name: { fr: 'Galet tendeur', en: 'Belt tensioner' },
    group: 'timing',
    role: {
      text: {
        fr: 'Il appuie sur le dos de la courroie pour la garder tendue et l’empêcher de glisser sur les roues dentées.',
        en: 'It presses on the back of the belt to keep it tight and stop it from slipping on the sprockets.',
      },
      citations: [cite('us-army-tm-9-8000', 'p. 3-30')],
    },
    facts: ['tensionerRadius', 'tensionerHeight'],
    furtherReading: cite('ntn-snr-timing', 'p. 7-8'),
    simplification: {
      fr: 'Sa hauteur est lue sur des photos. Son écart sur le côté est calculé pour que la courroie soit juste tendue.',
      en: 'Its height is read on photos. Its sideways offset is computed so that the belt is exactly tight.',
    },
    material: 'steel',
    explode: [-340, 0, 0],
  },
  'belt-cover': {
    name: { fr: 'Carter de distribution', en: 'Belt cover' },
    group: 'timing',
    role: {
      text: {
        fr: 'Il met la courroie à l’abri. Il laisse dépasser le vilebrequin, qui porte la poulie.',
        en: 'It shelters the belt. The crankshaft comes out of it to carry the pulley.',
      },
      citations: [cite('fia-a-5096', 'photos C and D')],
    },
    facts: [],
    furtherReading: cite('fia-a-5096', 'photos C and D'),
    simplification: {
      fr: 'Dessiné d’après les photos du formulaire FIA. Sa fonction est déduite de sa place.',
      en: 'Drawn from the photos of the FIA form. Its function is deduced from its place.',
    },
    material: 'black-plastic',
    casing: true,
    explode: [-600, 0, 0],
  },
  'v-belt': {
    name: { fr: 'Courroie trapézoïdale', en: 'V-belt' },
    group: 'accessories',
    role: {
      text: {
        fr: 'Elle transmet la rotation du vilebrequin à l’alternateur et à la pompe à eau. Elle n’a pas de dents\u00a0: elle entraîne les poulies par ses flancs, serrés dans leur gorge.',
        en: 'It passes the rotation of the crankshaft to the alternator and the coolant pump. It has no teeth: it drives the pulleys by its sides, wedged in their groove.',
      },
      citations: [
        cite('vw-golf-manual', 'Repair Group 13'),
        cite('fia-n-5096', 'p. 6'),
        cite('motorservice-coolant-pumps', 'p. 18'),
      ],
    },
    failure: {
      text: {
        fr: 'Un couinement signale qu’elle patine. Trop tendue, elle surcharge les paliers de la pompe et de l’alternateur.',
        en: 'A squeal is a sign that it slips. Too tight, it overloads the bearings of the pump and of the alternator.',
      },
      citations: [cite('motorservice-coolant-pumps', 'p. 18')],
    },
    facts: ['vBeltLength', 'vBeltWidth', 'vBeltPlane'],
    furtherReading: cite('motorservice-coolant-pumps', 'p. 18'),
    simplification: {
      fr: 'Son épaisseur est estimée. Les stries de son dos sont ajoutées pour que l’on voie la courroie avancer.',
      en: 'Its thickness is estimated. The grooves across its back are added so that its motion can be seen.',
    },
    material: 'rubber',
    explode: [-720, 0, 0],
  },
  'alternator': {
    name: { fr: 'Alternateur', en: 'Alternator' },
    group: 'accessories',
    role: {
      text: {
        fr: 'Il transforme une part de la rotation du moteur en électricité, pour recharger la batterie et alimenter la voiture. Le courant naît dans son anneau fixe, le stator.',
        en: 'It turns part of the rotation of the engine into electricity, to recharge the battery and supply the car. The current is produced in its fixed ring, the stator.',
      },
      citations: [
        cite('us-army-tm-9-8000', 'p. 13-1'),
        cite('us-army-tm-9-8000', 'p. 13-22'),
        cite('fia-n-5096', 'p. 6'),
      ],
    },
    facts: ['alternatorHeight'],
    furtherReading: cite('us-army-tm-9-8000', 'p. 13-22 to 13-29'),
    simplification: {
      fr: 'Son contour est lu sur des photos. Son écart vers l’avant est calculé pour que la courroie soit juste tendue. Les bobinages, les diodes et la patte qui règle la tension ne sont pas dessinés.',
      en: 'Its outline is read on photos. Its offset to the front is computed so that the belt is exactly tight. The windings, the diodes and the bracket that sets the tension are not drawn.',
    },
    material: 'aluminium',
    casing: true,
    explode: [0, 60, 480],
  },
  'alternator-rotor': {
    name: { fr: 'Rotor d’alternateur et sa poulie', en: 'Alternator rotor and its pulley' },
    group: 'accessories',
    role: {
      text: {
        fr: 'Cet électroaimant tourne dans le stator et y fait naître le courant. Le ventilateur, derrière la poulie, fait passer l’air qui refroidit l’alternateur.',
        en: 'This electromagnet turns inside the stator and produces the current there. The fan, behind the pulley, moves the air that cools the alternator.',
      },
      citations: [
        cite('us-army-tm-9-8000', 'p. 13-22'),
        cite('us-army-tm-9-8000', 'p. 13-26'),
        cite('us-army-tm-9-8000', 'p. 13-29'),
        cite('fia-a-5096', 'photos D and E'),
      ],
    },
    facts: ['alternatorPulleyDiameter'],
    furtherReading: cite('us-army-tm-9-8000', 'p. 13-22 to 13-29'),
    simplification: {
      fr: 'L’intérieur suit le modèle courant que décrit le manuel. Aucun document ne montre celui de ce moteur. Le nombre de pales est estimé.',
      en: 'The inside follows the common design that the manual describes. No document shows that of this engine. The number of blades is estimated.',
    },
    material: 'steel',
    explode: [-190, 60, 480],
  },
  'coolant-pump': {
    name: { fr: 'Pompe à eau', en: 'Coolant pump' },
    group: 'accessories',
    role: {
      text: {
        fr: 'Elle fait circuler le liquide de refroidissement entre le moteur et le radiateur. Ici, la courroie trapézoïdale l’entraîne, et non la courroie de distribution.',
        en: 'It moves the coolant between the engine and the radiator. Here the V-belt drives it, not the timing belt.',
      },
      citations: [
        cite('us-army-tm-9-8000', 'p. 9-1'),
        cite('us-army-tm-9-8000', 'p. 9-4'),
        cite('vw-golf-manual', 'Repair Group 13'),
      ],
    },
    failure: {
      text: {
        fr: 'Une courroie trop tendue surcharge ses paliers et les abîme avant l’heure.',
        en: 'A belt that is too tight overloads its bearings and damages them early.',
      },
      citations: [cite('motorservice-coolant-pumps', 'p. 22')],
    },
    facts: ['coolantPumpOffset', 'coolantPumpDrop'],
    furtherReading: cite('motorservice-coolant-pumps', 'p. 5-12'),
    simplification: {
      fr: 'Son contour est lu sur des photos. Le thermostat, les durites et les joints ne sont pas dessinés.',
      en: 'Its outline is read on photos. The thermostat, the hoses and the seals are not drawn.',
    },
    material: 'aluminium',
    casing: true,
    explode: [0, -60, 480],
  },
  'coolant-pump-impeller': {
    name: { fr: 'Turbine de pompe à eau et sa poulie', en: 'Coolant pump impeller and its pulley' },
    group: 'accessories',
    role: {
      text: {
        fr: 'La poulie, l’arbre et la turbine tournent ensemble. Les pales de la turbine chassent le liquide vers l’extérieur, et le poussent ainsi dans le moteur.',
        en: 'The pulley, the shaft and the impeller turn together. The blades of the impeller throw the coolant outward, and so push it into the engine.',
      },
      citations: [cite('us-army-tm-9-8000', 'p. 9-4'), cite('motorservice-coolant-pumps', 'p. 7')],
    },
    facts: ['coolantPumpPulleyDiameter'],
    furtherReading: cite('us-army-tm-9-8000', 'p. 9-4'),
    simplification: {
      fr: 'La forme de la turbine et le nombre de ses pales sont estimés.',
      en: 'The shape of the impeller and the number of its blades are estimated.',
    },
    material: 'steel',
    explode: [-190, -60, 480],
  },
} as const satisfies Record<string, Part<FactId, GroupId>>;

export type PartId = keyof typeof parts;
