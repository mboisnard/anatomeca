import { rod } from '../../../modelling/connecting-rod.ts';
import { crankWeb } from '../../../modelling/crankshaft.ts';
import { gear } from '../../../modelling/gear.ts';
import { hollowPin, ringedPiston, ringSet } from '../../../modelling/piston.ts';
import {
  boxBetween,
  coneX,
  cylinderX,
  cylinderY,
  hull,
  turnedX,
  union,
  type Solid,
} from '../../../modelling/solid.ts';
import { facts } from '../facts.ts';
import { beltPlane, cylinderPosition, CYLINDERS } from '../layout.ts';
import { BLOCK_END } from './ends.ts';
import { crankshaftOilDrillings } from './oil-drillings.ts';

/** Outlines are estimated, then tuned until each part has its declared weight: only `facts` is documented. */
const CRANK_RADIUS = facts.stroke.value / 2;
const MAIN_RADIUS = facts.mainJournalDiameter.value / 2;
const ROD_JOURNAL_RADIUS = facts.rodJournalDiameter.value / 2;
const CROWN = facts.compressionHeight.value;
const SPACING = facts.boreSpacing.value;

const JOURNAL_HALF_WIDTH = 15;
const WEB = 14;
const CHEEK = { throwRadius: CRANK_RADIUS, nose: 29.5, hub: 33, counterweight: { radius: 62, halfWidth: 56 } };
/** Where the flywheel is bolted. */
const CRANK_END = 2 * SPACING + 26;
const NOSE_END = -2 * SPACING - 58;
const SPROCKET_END = beltPlane + facts.beltWidth.value / 2 + 2;
/** Where the two seals rub, measured on the section of the related 1.5 litre engine. */
export const SEAL_RADIUS = { front: 16, rear: 41 };

export function crankshaft(): Solid {
  const mains = [-2, -1, 0, 1, 2].map((bay) => cylinderX(
    MAIN_RADIUS,
    Math.max(-BLOCK_END, bay * SPACING - JOURNAL_HALF_WIDTH - 1),
    Math.min(BLOCK_END, bay * SPACING + JOURNAL_HALF_WIDTH + 1),
  ));
  const throws = CYLINDERS.map((cylinder) => {
    const side = cylinder === 1 || cylinder === 4 ? 1 : -1;
    const x = cylinderPosition(cylinder);
    const pin = cylinderX(ROD_JOURNAL_RADIUS, x - 15, x + 15, { y: side * CRANK_RADIUS });
    const webs = [x - 14 - WEB, x + 14].map((from) => crankWeb(CHEEK, [from, from + WEB], side));
    return union(pin, ...webs);
  });
  const flange = cylinderX(SEAL_RADIUS.rear, BLOCK_END, CRANK_END);
  const nose = union(
    coneX([14, 15], NOSE_END, NOSE_END + 4),
    cylinderX(15, NOSE_END + 4, -2 * SPACING),
    cylinderX(SEAL_RADIUS.front, SPROCKET_END, -2 * SPACING),
  );
  return union(...mains, ...throws, flange, nose).subtract(union(...crankshaftOilDrillings()));
}

export function flywheel(): Solid {
  const radius = facts.flywheelDiameter.value / 2;
  const disc = turnedX([
    [15, CRANK_END],
    [radius - 8, CRANK_END],
    [radius - 8, CRANK_END + 6],
    [radius - 4, CRANK_END + 6],
    [radius - 4, CRANK_END + 20],
    [96, CRANK_END + 20],
    [93, CRANK_END + 12],
    [52, CRANK_END + 12],
    [48, CRANK_END + 8],
    [15, CRANK_END + 8],
  ]);
  const ringGear = gear({ teeth: 129, radius: radius - 2 }, CRANK_END + 2, CRANK_END + 13)
    .subtract(cylinderX(radius - 9, CRANK_END, CRANK_END + 20));
  const bolts = around(6, 30).map(({ y, z }) => cylinderX(7, CRANK_END + 7, CRANK_END + 15, { y, z }));
  return union(disc, ringGear, ...bolts);
}

function around(count: number, radius: number): { y: number; z: number }[] {
  return Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * 2 * Math.PI;
    return { y: radius * Math.cos(angle), z: radius * Math.sin(angle) };
  });
}

export function connectingRod(): Solid {
  return rod({
    length: facts.rodLength.value,
    width: 25,
    bigEndDiameter: facts.rodBigEndBore.value,
    journalDiameter: facts.rodJournalDiameter.value,
    pinDiameter: facts.pistonPinDiameter.value,
  });
}

const RINGS = [
  { top: CROWN - 6, height: 1.6 },
  { top: CROWN - 11.5, height: 1.8 },
  { top: CROWN - 17, height: 4 },
] as const;
/** A bowl of the volume declared to the FIA, 11 cm³. */
const BOWL_RADIUS = 27;
const BOWL_DEPTH = 11_000 / (Math.PI * BOWL_RADIUS ** 2);

export function piston(): Solid {
  return ringedPiston({
    diameter: facts.pistonDiameter.value,
    crown: CROWN,
    skirt: 29,
    pinDiameter: facts.pistonPinDiameter.value,
    rings: RINGS,
    hollow: cylinderY(BOWL_RADIUS, CROWN - BOWL_DEPTH, CROWN + 1),
  });
}

export function pistonRings(): Solid {
  return ringSet(facts.bore.value, RINGS);
}

export function pistonPin(): Solid {
  return hollowPin(facts.pistonPinDiameter.value, facts.pistonPinLength.value);
}

/** The five caps that hold the crankshaft in the block. */
export function mainBearingCaps(): Solid {
  return union(...[-2, -1, 0, 1, 2].map((bay) => {
    const x = bay * SPACING;
    const cap = hull(
      boxBetween([x - 11, -26, -50], [x + 11, 0, 50]),
      boxBetween([x - 11, -44, -30], [x + 11, -40, 30]),
    );
    const bolts = [-1, 1].map((side) => cylinderY(8.5, -38, -20, { x, z: side * 40 }));
    return union(cap, ...bolts).subtract(cylinderX(MAIN_RADIUS + 0.2, x - 20, x + 20));
  }));
}
