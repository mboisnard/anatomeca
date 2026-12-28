import { finish } from '../../../modelling/finish.ts';
import { around, ring } from '../../../modelling/round.ts';
import { cylinderX, plateX, union, type Solid } from '../../../modelling/solid.ts';
import { bladings, type Blading } from '../blades.ts';
import { along, radiusAt, type DrawnPoint } from '../section.ts';
import { JOINTS } from './shafts.ts';
import { sheet, socket, turned } from './turned.ts';

/**
 * Every blade of a wheel, cut to the outline drawn between its shell and its core.
 * They stand on both sides of the saw cut rather than along it.
 */
function blades({ count, from, to, twist }: Blading, outline: readonly DrawnPoint[], thickness: number): Solid {
  const half = thickness / 2;
  const reach = 175;
  const blade = plateX([[-half, 10], [half, 10], [half, reach], [-half, reach]], from, to, twist);
  return around(count, blade, 180 / count).intersect(turned(outline));
}

/** The Army removes as many bolts to part it from the engine. */
const LUGS = 6;

/** Bolted to the engine by its lugs, and fixed to the pump: together they hold the oil. */
export function converterCover(): Solid {
  const shell = turned([
    [36, 1104],
    [36, 942],
    [108, 942],
    [130, 915],
    [132, 740],
    [140, 710],
    [172, 670],
    [176, 640],
    [160, 612],
    [100, 560],
    [75, 500],
    [58, 400],
    [62, 330],
    [82, 270],
    [110, 245],
    [140, 230],
    [145, 130],
    [160, 96],
    [190, 77],
    [350, 77],
    [350, 108],
    [190, 108],
    [182, 125],
    [180, 230],
    [160, 265],
    [120, 283],
    [100, 350],
    [97, 420],
    [110, 510],
    [140, 555],
    [200, 600],
    [212, 640],
    [200, 690],
    [172, 740],
    [172, 950],
    [100, 975],
    [90, 1104],
  ]);
  const lug = cylinderX(7.4, along(52), along(146), { y: radiusAt(171) })
    .subtract(cylinderX(4.2, along(40), along(110), { y: radiusAt(171) }));
  return union(shell, finish('steel', around(LUGS, lug)));
}

/** The back shell of the converter and the tube behind it, from the outside to the inside. */
const PUMP_SHELL: readonly DrawnPoint[] = [
  [270, 62],
  [490, 57],
  [535, 88],
  [575, 76],
  [645, 97],
  [658, 122],
  [700, 143],
  [775, 204],
  [800, 204],
  [850, 300],
  [855, 325],
  [848, 350],
  [852, 430],
  [845, 500],
  [826, 550],
  [832, 572],
  [800, 638],
  [770, 645],
  [700, 705],
  [683, 720],
  [682, 790],
  [700, 830],
  [698, 880],
  [692, 934],
  [1042, 934],
  [1042, 956],
  [662, 956],
  [660, 870],
  [672, 850],
  [670, 825],
  [655, 790],
  [655, 715],
  [690, 685],
  [745, 625],
  [780, 612],
  [797, 560],
  [796, 545],
  [812, 480],
  [822, 400],
  [818, 340],
  [810, 318],
  [822, 310],
  [790, 240],
  [768, 240],
  [695, 175],
  [640, 145],
  [628, 118],
  [570, 105],
  [540, 124],
  [480, 86],
  [390, 86],
  [380, 77],
  [270, 77],
];

/** Between the shell and the core. */
const PUMP_BLADE: readonly DrawnPoint[] = [
  [512, 126],
  [545, 120],
  [572, 100],
  [630, 112],
  [644, 140],
  [700, 172],
  [770, 232],
  [796, 236],
  [830, 310],
  [824, 345],
  [828, 400],
  [817, 485],
  [802, 548],
  [784, 616],
  [748, 630],
  [628, 470],
  [636, 445],
  [644, 380],
  [638, 335],
  [590, 270],
  [530, 247],
  [512, 247],
];

/** The back shell of the converter, its blades, and the tube that drives the oil pump. */
export function converterPump(): Solid {
  const shell = turned(PUMP_SHELL);
  const wheel = blades(bladings.pump, PUMP_BLADE, 1.2);
  const core = sheet([[498, 240], [530, 240], [592, 266], [636, 320], [654, 378], [644, 442], [572, 442]], 8);
  const slots = around(2, cylinderX(3.4, along(985), along(1050), { y: 24.6 }));
  return union(shell, wheel, core).subtract(slots);
}

/** Between the shell and the core. */
const TURBINE_BLADE: readonly DrawnPoint[] = [
  [478, 119],
  [383, 119],
  [264, 177],
  [209, 230],
  [158, 346],
  [138, 385],
  [137, 428],
  [152, 446],
  [174, 534],
  [194, 569],
  [220, 582],
  [258, 612],
  [360, 455],
  [336, 438],
  [299, 388],
  [300, 344],
  [326, 294],
  [370, 261],
  [440, 245],
  [478, 245],
];

export function turbine(): Solid {
  const shell = sheet([
    [198, 800],
    [198, 725],
    [215, 704],
    [262, 684],
    [278, 650],
    [255, 616],
    [215, 586],
    [188, 573],
    [168, 538],
    [146, 445],
    [131, 430],
    [133, 380],
    [152, 345],
    [196, 235],
    [215, 205],
    [262, 172],
    [380, 114],
    [478, 114],
  ], 9);
  const wheel = blades(bladings.turbine, TURBINE_BLADE, 1.2);
  const core = sheet([
    [412, 440],
    [336, 440],
    [298, 390],
    [298, 342],
    [324, 290],
    [370, 259],
    [440, 243],
    [478, 243],
  ], 8);
  const hub = turned([
    [206, 742],
    [232, 742],
    [234, 900],
    [226, 930],
    [262, 930],
    [288, 955],
    [292, 1016],
    [122, 1016],
    [122, 976],
    [178, 955],
    [182, 832],
    [206, 816],
  ]).subtract(socket(JOINTS.turbine, along(110), along(300)));
  const rivets = around(12, cylinderX(2.6, along(190), along(240), { y: radiusAt(770) }));
  return union(shell, wheel, finish('steel', core), hub, finish('polished-steel', rivets));
}

/** Of the one-way clutch: each one touches both the hub and the race of the fixed shaft. */
const ROLLER = { radius: 4.6, away: radiusAt(882.5) };

/** Its hub holds the rollers of a one-way clutch: it can only turn the way of the engine. */
export function stator(): Solid {
  const hub = turned([
    [302, 662],
    [645, 662],
    [645, 694],
    [552, 694],
    [541, 705],
    [541, 880],
    [640, 882],
    [640, 946],
    [566, 946],
    [566, 906],
    [506, 906],
    [506, 853],
    [402, 853],
    [402, 906],
    [250, 906],
    [250, 822],
    [352, 815],
    [346, 705],
    [335, 692],
    [302, 690],
  ]);
  const wheel = blades(bladings.stator, [[408, 455], [548, 455], [525, 668], [425, 668]], 4);
  const rim = turned([
    [398, 450],
    [460, 450],
    [460, 434],
    [552, 434],
    [552, 450],
    [605, 450],
    [605, 466],
    [398, 466],
  ]);
  const roller = finish('polished-steel', cylinderX(ROLLER.radius, along(410), along(498), { y: ROLLER.away }));
  const cage = ring(radiusAt(878), radiusAt(888), along(406), along(502))
    .subtract(around(14, cylinderX(ROLLER.radius + 0.4, along(400), along(510), { y: ROLLER.away })));
  return union(hub, wheel, rim, cage, around(14, roller));
}
