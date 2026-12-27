import type { Placement, Pose } from '../../core/machine.ts';
import type { MachineState } from '../../core/state.ts';
import { rotationTo, type Vector } from '../../core/vector.ts';
import { facts } from './facts.ts';
import { turnsIn, type Gear } from './gears.ts';
import { axes } from './layout.ts';
import { differentialAngle, engagement, ringLag, shiftAt, type Shafts, type Shift } from './motion.ts';
import type { PartId } from './parts.ts';

const TURN = 2 * Math.PI;
/** The three keys of a hub. */
const KEYS = [0, 1, 2].map((key) => (key * TURN) / (1 + 2));
const { primary: PRIMARY, secondary: SECONDARY, idler: IDLER, differential: DIFFERENTIAL } = axes;

interface Synchroniser {
  shaft: Vector;
  hub: number;
  /** The gears that its sleeve engages, towards the clutch and away from it. */
  right: Gear;
  left?: Gear;
}

const FIRST_SECOND: Synchroniser = {
  shaft: SECONDARY,
  hub: facts.firstSecondHub.value,
  right: 'first',
  left: 'second',
};
const THIRD_FOURTH: Synchroniser = {
  shaft: SECONDARY,
  hub: facts.thirdFourthHub.value,
  right: 'third',
  left: 'fourth',
};
const FIFTH: Synchroniser = { shaft: PRIMARY, hub: facts.fifthHub.value, right: 'fifth' };

/** Where each moving part is. The parts that are not here never move. */
export function pose(state: MachineState): Pose<PartId> {
  const shift = shiftAt(state);
  const { primary, secondary } = shift;
  const differential = turned(differentialAngle(secondary), DIFFERENTIAL);
  const slides = {
    firstSecond: slideOf(FIRST_SECOND, shift),
    thirdFourth: slideOf(THIRD_FOURTH, shift),
    fifth: slideOf(FIFTH, shift),
  };
  const synchronisers = [FIRST_SECOND, THIRD_FOURTH, FIFTH];

  return {
    ...wheelsAt(shift),
    'first-second-hub': turned(secondary, SECONDARY, FIRST_SECOND.hub),
    'third-fourth-hub': turned(secondary, SECONDARY, THIRD_FOURTH.hub),
    'fifth-hub': turned(primary, PRIMARY, FIFTH.hub),
    'first-second-sleeve': turned(secondary, SECONDARY, FIRST_SECOND.hub + slides.firstSecond),
    'third-fourth-sleeve': turned(secondary, SECONDARY, THIRD_FOURTH.hub + slides.thirdFourth),
    'fifth-sleeve': turned(primary, PRIMARY, FIFTH.hub + slides.fifth),
    'synchro-ring': synchronisers.flatMap((synchroniser) => ringsOf(synchroniser, shift)),
    'synchro-key': synchronisers.flatMap((synchroniser) => keysOf(synchroniser, shift)),
    'first-second-fork': { position: [slides.firstSecond, 0, 0] },
    'third-fourth-fork': { position: [slides.thirdFourth, 0, 0] },
    'fifth-fork': { position: [slides.fifth, 0, 0] },
    'shaft-bearing': [PRIMARY, SECONDARY].map((shaft) => still(shaft, facts.shaftBearings.value)),
    'secondary-rollers': still(SECONDARY),
    'differential-ring': differential,
    'differential-case': differential,
    'cross-pin': differential,
    'left-side-gear': differential,
    'right-side-gear': differential,
    'planet': [0, TURN / 2].map((side) => ({
      ...still(DIFFERENTIAL, facts.crossPin.value),
      rotation: rotationTo(outwards(side - differentialAngle(secondary)), [-1, 0, 0]),
    })),
    'large-bearing': still(DIFFERENTIAL),
    'small-bearing': still(DIFFERENTIAL),
  };
}

function wheelsAt(shift: Shift & Shafts): Pose<PartId> {
  const { primary, secondary } = shift;
  const onPrimary = turned(primary, PRIMARY);
  const onSecondary = turned(secondary, SECONDARY);
  function free(gear: Gear): Placement {
    return turned(primary * turnsIn(gear), SECONDARY);
  }
  return {
    'primary-shaft': onPrimary,
    'first-primary': onPrimary,
    'second-primary': onPrimary,
    'third-primary': onPrimary,
    'fourth-primary': onPrimary,
    'reverse-primary': onPrimary,
    'primary-nut': onPrimary,
    'fifth-primary': turned(secondary / turnsIn('fifth'), PRIMARY),
    'secondary-shaft': onSecondary,
    'fifth-secondary': onSecondary,
    'secondary-screw': onSecondary,
    'thrust-washers': onSecondary,
    'first-secondary': free('first'),
    'second-secondary': free('second'),
    'third-secondary': free('third'),
    'fourth-secondary': free('fourth'),
    'reverse-idler': turned(
      (-primary * facts.reversePrimaryTeeth.value) / facts.idlerTeeth.value,
      IDLER,
      facts.idlerTravel.value * engagement('reverse', shift),
    ),
  };
}

function slideOf({ right, left }: Synchroniser, shift: Shift): number {
  return facts.sleeveTravel.value * (engagement(right, shift) - (left ? engagement(left, shift) : 0));
}

/** What the shaft of a hub turned by. */
function turnOf({ shaft }: Synchroniser, { primary, secondary }: Shafts): number {
  return shaft === PRIMARY ? primary : secondary;
}

/** A key pushes a ring against its cone, then leaves the notch of the sleeve and lets it go on. */
function keysOf(synchroniser: Synchroniser, shift: Shift & Shafts): Placement[] {
  const slide = slideOf(synchroniser, shift);
  const pushed = pushedBy(slide);
  return KEYS.map((key) => {
    const angle = key - turnOf(synchroniser, shift);
    const [, y, z] = synchroniser.shaft;
    const sunk = Math.abs(pushed);
    return {
      position: [synchroniser.hub + pushed, y - sunk * Math.cos(angle), z - sunk * Math.sin(angle)],
      rotation: { axis: [1, 0, 0], angle },
    };
  });
}

function ringsOf(synchroniser: Synchroniser, shift: Shift & Shafts): Placement[] {
  const { shaft, hub, right, left } = synchroniser;
  const [x, y, z] = shaft;
  const pushed = pushedBy(slideOf(synchroniser, shift));
  const turn = turnOf(synchroniser, shift);
  const towardsClutch = turned(turn + ringLag(right, shift), shaft, hub + Math.max(0, pushed));
  if (!left) return [towardsClutch];
  return [towardsClutch, {
    position: [x + hub + Math.min(0, pushed), y, z],
    // Drawn for the other side, it is turned around
    rotation: rotationTo([-1, 0, 0], outwards(-turn - ringLag(left, shift))),
  }];
}

function pushedBy(slide: number): number {
  return Math.sign(slide) * Math.min(Math.abs(slide), facts.ringTravel.value);
}

/** The engine turns clockwise seen from its own front: against the main axis. */
function turned(angle: number, [x, y, z]: Vector, along = 0): Placement {
  return { position: [x + along, y, z], rotation: { axis: [1, 0, 0], angle: -angle } };
}

/** Straight away from a shaft, at an angle from the top. */
function outwards(angle: number): Vector {
  return [0, Math.cos(angle), Math.sin(angle)];
}

function still([x, y, z]: Vector, along = 0): { position: Vector } {
  return { position: [x + along, y, z] };
}
