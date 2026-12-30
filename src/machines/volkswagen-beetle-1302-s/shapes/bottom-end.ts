import { crossedHelices } from '../../../core/mechanisms/crossed-gears.ts';
import { rod } from '../../../modelling/connecting-rod.ts';
import { crankWeb } from '../../../modelling/crankshaft.ts';
import { finish } from '../../../modelling/finish.ts';
import { gear } from '../../../modelling/gear.ts';
import { hollowPin, ringedPiston, ringSet } from '../../../modelling/piston.ts';
import { boxBetween, cylinderX, cylinderY, hull, turnedX, union, type Solid } from '../../../modelling/solid.ts';
import { facts } from '../facts.ts';
import { CRANK_RADIUS, CYLINDERS, cylinderPosition } from '../layout.ts';
import { DISTRIBUTOR_GEAR, END_BEARING, FRONT_SEAL, JOURNAL_HALF, MAINS, SHELL_RADIUS, TIMING_GEARS } from '../stations.ts';

/** Outlines are estimated, then tuned until each part has its declared weight: only `facts` is documented. */
const MAIN_RADIUS = facts.mainJournalDiameter.value / 2;
const END_RADIUS = facts.endJournalDiameter.value / 2;
const JOURNAL_RADIUS = facts.crankPinDiameter.value / 2;
const CROWN = facts.pistonPinToCrown.value;

/** The face against which the flywheel is bolted. */
const CRANK_FRONT = 121;
const NOSE = -215.5;
const CHEEK = { throwRadius: CRANK_RADIUS, nose: 33, hub: 31, counterweight: { radius: 51, halfWidth: 36 } };

/** The journals of cylinders 1 and 4 point up when the crankshaft is drawn, the two others down. */
function journalSide(cylinder: number): 1 | -1 {
  return cylinder === 1 || cylinder === 4 ? 1 : -1;
}

export function crankshaft(): Solid {
  const mains = Object.values(MAINS).map(([from, to]) => cylinderX(MAIN_RADIUS, from - 1, to));
  const journals = CYLINDERS.map((cylinder) => {
    const x = cylinderPosition(cylinder);
    return cylinderX(JOURNAL_RADIUS, x - JOURNAL_HALF - 1, x + JOURNAL_HALF + 1, {
      y: journalSide(cylinder) * CRANK_RADIUS,
    });
  });
  // The first and the last cheek carry one journal, the others stand between a journal and its neighbour
  const cheeks = [
    crankWeb(CHEEK, [86, 95], -1),
    betweenJournals(48, 64),
    crankWeb(CHEEK, [12, 26], 1),
    crankWeb(CHEEK, [-26, -12], 1),
    betweenJournals(-64, -48),
    crankWeb(CHEEK, [-97, -86], -1),
  ];
  const tail = union(
    cylinderX(END_RADIUS, END_BEARING[0] - 0.5, MAINS.rear[0]),
    cylinderX(14.9, NOSE, END_BEARING[0]),
  );
  return union(...mains, ...journals, ...cheeks, tail)
    // The bolt of the flywheel at one end, that of the pulley at the other
    .subtract(union(cylinderX(14, 90, CRANK_FRONT + 1), cylinderX(10, NOSE - 1, NOSE + 34)));
}

/** A cheek that holds two journals, one up and one down. */
function betweenJournals(from: number, to: number): Solid {
  return hull(...[-1, 1].map((side) => cylinderX(CHEEK.nose, from, to, { y: side * CRANK_RADIUS })))
    .intersect(cylinderX(62, from, to));
}

/** The shells of the three main bearings, then the ring of the small one. The first also stops the crankshaft. */
export function mainBearings(): Solid {
  const shells = Object.values(MAINS).map(([from, to]) => (
    cylinderX(SHELL_RADIUS.main, from + 0.5, to - 0.5).subtract(cylinderX(MAIN_RADIUS + 0.05, from, to))));
  const [from, to] = END_BEARING;
  const last = cylinderX(SHELL_RADIUS.end, from, to).subtract(cylinderX(END_RADIUS + 0.05, from - 1, to + 1));
  return union(...shells, last);
}

/** Two gears on the tail of the crankshaft: one turns the camshaft, the other the distributor. */
export const DISTRIBUTOR_DRIVE = { teeth: [6, 12], radius: 27, shaftRadius: 12 } as const;

export function crankshaftGears(): Solid {
  const [from, to] = TIMING_GEARS;
  const { value: teeth } = facts.crankshaftGearTeeth;
  const radius = (facts.camshaftDrop.value * teeth) / (teeth + facts.camshaftGearTeeth.value);
  const [helix] = crossedHelices({
    angle: Math.PI / 2,
    radii: [DISTRIBUTOR_DRIVE.radius, DISTRIBUTOR_DRIVE.shaftRadius],
    teeth: DISTRIBUTOR_DRIVE.teeth,
  });
  return union(
    gear({ teeth, radius, helix: 0.42 }, from, to),
    cylinderX(28, from - 5, to + 3),
    gear({ teeth: DISTRIBUTOR_DRIVE.teeth[0], radius: DISTRIBUTOR_DRIVE.radius, helix }, ...DISTRIBUTOR_GEAR),
    cylinderX(24, END_BEARING[1] + 1, DISTRIBUTOR_GEAR[0]),
  ).subtract(cylinderX(END_RADIUS + 0.02, END_BEARING[0], MAINS.rear[0] + 5));
}

/** Pressed in the front of the crankcase, around the hub of the flywheel. */
export function crankshaftSeal(): Solid {
  const { from, to, outer } = FRONT_SEAL;
  const { sealRadius } = FLYWHEEL;
  return turnedX([
    [sealRadius + 0.1, from + 3],
    [sealRadius + 0.1, from + 5],
    [outer - 4, from + 7],
    [outer - 4, to],
    [outer - 0.05, to],
    [outer - 0.05, from + 0.02],
    [sealRadius + 3, from + 0.02],
  ]);
}

/** Those of the engine of 1941, in the British report. */
const STARTER_TEETH = 109;
const FLYWHEEL = { front: 163, back: 137, radius: 138, sealRadius: 35 };

/** Bolted by one large bolt in the middle, and kept from slipping by four pins. */
export function flywheel(): Solid {
  const { front, back, radius, sealRadius } = FLYWHEEL;
  const disc = turnedX([
    [14.2, CRANK_FRONT],
    [sealRadius, CRANK_FRONT],
    [sealRadius, back],
    [radius - 6, back],
    [radius - 6, back + 11],
    [radius - 12, back + 11],
    [radius - 12, front],
    [102, front],
    [96, back + 6.2],
    [46, back + 6.2],
    [40, back + 14],
    [14.2, back + 14],
  ]);
  const ring = gear({ teeth: STARTER_TEETH, radius: radius - 2 }, back + 1, back + 10)
    .subtract(cylinderX(radius - 7, back, front));
  const nut = finish('steel', union(
    cylinderX(24, back + 13, back + 19),
    cylinderX(14, 96, back + 19),
    hull(...Array.from({ length: 6 }, (_, i) => {
      const angle = (i * Math.PI) / 3;
      return cylinderX(1, back + 18, back + 34, { y: 19 * Math.cos(angle), z: 19 * Math.sin(angle) });
    })),
  ).subtract(cylinderX(8, 95, back + 40)));
  return union(disc, ring, nut);
}

/** Half of what the cap measures across: a lobe of the camshaft passes that close to it. */
const CAP_HALF = 37.2;

/** The web of its beam and the eye of its pin are thickened until it has its declared weight. */
export function connectingRod(): Solid {
  const { value: length } = facts.rodLength;
  const pinDiameter = facts.pistonPinDiameter.value;
  const half = JOURNAL_HALF - 0.2;
  const forged = rod({
    length,
    width: 2 * half,
    bigEndDiameter: facts.bigEndDiameter.value,
    journalDiameter: facts.crankPinDiameter.value,
    pinDiameter,
  });
  const web = hull(
    boxBetween([-6, 30, -13], [6, 32, 13]),
    boxBetween([-6, length - 22, -8.5], [6, length - 20, 8.5]),
  );
  const eye = cylinderX(pinDiameter / 2 + 7.5, -half, half, { y: length })
    .subtract(cylinderX(pinDiameter / 2, -half - 1, half + 1, { y: length }));
  return union(forged, web, eye).intersect(union(
    boxBetween([-half - 1, -40, -CAP_HALF], [half + 1, 1, CAP_HALF]),
    boxBetween([-half - 1, 0, -60], [half + 1, length + 40, 60]),
  ));
}

const RINGS = [
  { top: CROWN - 6, height: facts.topRingHeight.value },
  { top: CROWN - 12, height: facts.topRingHeight.value },
  { top: CROWN - 18, height: facts.oilRingHeight.value },
] as const;
/** Four copies: they look round all the same. */
const SIDES = 48;

/** With a flat crown, as on the photo of the form. */
export function piston(): Solid {
  return ringedPiston({
    diameter: facts.bore.value - 0.1,
    crown: CROWN,
    skirt: 30,
    pinDiameter: facts.pistonPinDiameter.value,
    rings: RINGS,
    hollow: cylinderY(3, CROWN - 0.3, CROWN + 1, { x: 34 }),
    sides: SIDES,
  });
}

export function pistonRings(): Solid {
  return ringSet(facts.bore.value, RINGS, SIDES);
}

/** The parts catalogue gives 63 mm for the pin of the smaller engine. */
export function pistonPin(): Solid {
  return hollowPin(facts.pistonPinDiameter.value, facts.pistonPinLength.value);
}
