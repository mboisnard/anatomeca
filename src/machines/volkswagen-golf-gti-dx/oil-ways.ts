import type { Bore } from '../../core/liquids.ts';
import type { Vector } from '../../core/vector.ts';
import { facts } from './facts.ts';
import { camshaftHeight, cylinderPosition, CYLINDERS, deckHeight, headFace, oilFilter } from './layout.ts';
import { cylinderAngle } from './motion.ts';

/**
 * Where the oil passes, for the shapes that are drilled and for what flows inside them.
 *
 * Two documents show some of it. "Section": the drawing of the related 1.5 litre diesel engine, p. 185 and 186 of the
 * report by Volkswagen, at the scale of its stroke. "Photo F": the bare head of this engine in the FIA form, at the
 * scale of its bolts. What neither shows is drawn the shortest way, and the texts of the parts say so.
 */

const SPACING = facts.boreSpacing.value;
/** The middle of each bearing of the crankshaft, and of the camshaft above it. */
const BEARINGS = [-2, -1, 0, 1, 2].map((bay) => bay * SPACING);

/** Section: the main gallery runs along the block, beside the cylinders, and the bore from the filter meets it. */
export const GALLERY = { y: 107, z: 49, end: 178 };
/**
 * Photo F: only one bolt hole has a small channel beside it, on this side of the fourth cylinder. Section: a bore as
 * wide goes up from the gallery to the gasket, as far in front of the crankshaft.
 */
export const RISER = { x: 99, z: 47 };
/** Section: a small bore along the head, beside the tappets. The drawing does not name it. */
export const HEAD_GALLERY = { x: 106, y: camshaftHeight - 44, z: 23.4, end: 180 };
/** From the pump up to the filter. Section: it ends above the way back. No document shows how it gets there. */
export const FILTER_INLET = { x: 115, y: 119, z: 104 };
const FROM_FILTER = oilFilter[0];
/** Where the bracket of the filter is bolted to the block. */
export const FILTER_PAD = 128;

export const gallery: Bore = {
  through: [[-GALLERY.end, GALLERY.y, GALLERY.z], [GALLERY.end, GALLERY.y, GALLERY.z]],
  radius: 6,
};
/** Section: these bores lean towards the top of each main bearing. */
export const mainBearingFeeds = BEARINGS.map((x): Bore => ({
  through: [[x, GALLERY.y, GALLERY.z], [x, 28, 3.7]],
  radius: 3,
}));
export const filterInlet: Bore = {
  through: [
    [118, -40, 80],
    [FILTER_INLET.x, -22, FILTER_INLET.z],
    [FILTER_INLET.x, FILTER_INLET.y, FILTER_INLET.z],
    [FROM_FILTER, FILTER_INLET.y, FILTER_INLET.z + 6],
    [FROM_FILTER, FILTER_INLET.y, FILTER_PAD + 2],
  ],
  radius: 4,
};
export const filterOutlet: Bore = {
  through: [[FROM_FILTER, GALLERY.y, FILTER_PAD + 2], [FROM_FILTER, GALLERY.y, GALLERY.z]],
  radius: 6,
};
/** The bracket leads the oil around the element of the filter, and takes it back from its middle. */
export const bracketInlet: Bore = {
  through: [[FROM_FILTER, FILTER_INLET.y, FILTER_PAD], [FILTER_INLET.x, 117, 141], [FILTER_INLET.x, 84, 141]],
  radius: 3.5,
};
export const bracketOutlet: Bore = {
  through: [[FROM_FILTER, 84, oilFilter[2]], [FROM_FILTER, GALLERY.y, 152], [FROM_FILTER, GALLERY.y, FILTER_PAD]],
  radius: 5,
};
export const riser: Bore = {
  through: [[RISER.x, GALLERY.y, RISER.z], [RISER.x, deckHeight + 1, RISER.z]],
  radius: 3.5,
};
export const headRiser: Bore = {
  through: [[RISER.x, headFace - 1, RISER.z], [HEAD_GALLERY.x, HEAD_GALLERY.y, HEAD_GALLERY.z]],
  radius: 3,
};
export const headGallery: Bore = {
  through: [
    [-HEAD_GALLERY.end, HEAD_GALLERY.y, HEAD_GALLERY.z],
    [HEAD_GALLERY.end, HEAD_GALLERY.y, HEAD_GALLERY.z],
  ],
  radius: 3.7,
};
export const camshaftBearingFeeds = BEARINGS.map((x): Bore => ({
  through: [[x, HEAD_GALLERY.y, HEAD_GALLERY.z], [x, camshaftHeight - 11, 6]],
  radius: 2.5,
}));

/**
 * Drilled in the crankshaft, as it stands when cylinder 1 fires, from a main bearing to the surface of a rod journal.
 * Section: the way they lean. Which bearing feeds which rod is not said: the one further from the middle is chosen.
 */
export const crankshaftFeeds = CYLINDERS.map((cylinder): Bore => {
  const x = cylinderPosition(cylinder);
  const bearing = x + (Math.sign(x) * SPACING) / 2;
  const side = Math.sign(Math.cos(cylinderAngle(cylinder, 0)));
  return { through: [[bearing, -27 * side, 0], [bearing, 0, 0], [x, 57 * side, 19.6 * side]], radius: 3 };
});

/** One of the holes that bring the oil back down. */
interface Drain {
  x: number;
  z: number;
  /** At the face of the gasket. */
  radius: number;
  /** From the trough of the camshaft, around the bolt of the head. */
  from: readonly Vector[];
  /** Out of the block, then between the wall of the crankcase and what turns in it. */
  out: readonly Vector[];
}

const TROUGH = camshaftHeight - 20;

/**
 * Photo F: four large holes, two at the front in bosses of their own and one at each back corner. The report counts
 * three returns on the related engine: those of the front, and one of the corners, are chosen here.
 */
export const DRAINS: readonly Drain[] = [
  {
    x: 0,
    z: 62,
    radius: 11,
    from: [[18, TROUGH, 30], [18, TROUGH - 5, 50]],
    out: [[2, 84, 56], [10, 61, 59], [22, 58, 74], [23, 40, 79], [23, -50, 79], [23, -105, 55]],
  },
  {
    x: -75,
    z: 54,
    radius: 7.5,
    from: [[-62, TROUGH, 30], [-64, TROUGH - 5, 46]],
    out: [[-74, 84, 56], [-71, 61, 61], [-67, 58, 74], [-66, 40, 79], [-66, -50, 79], [-62, -105, 55]],
  },
  {
    x: 176,
    z: -59,
    radius: 7,
    from: [[156, TROUGH, -30], [158, TROUGH - 5, -52]],
    out: [[156, 48, -77], [154, -50, -77], [120, -90, -35]],
  },
];
/** From the trough of the camshaft, then straight down to the gasket. */
export const headDrains = DRAINS.map(({ x, z, from }): Bore => ({
  through: [...from, [x, TROUGH - 16, z], [x, headFace - 1, z]],
  radius: 4,
}));
/** In the block, they pass outside the main gallery: its oil is under pressure, theirs is not. */
export const blockDrains = DRAINS.map(({ x, z, out: [out] }): Bore => {
  const beside = Math.sign(z) * Math.max(Math.abs(z), GALLERY.z + 14);
  return {
    through: [[x, deckHeight + 1, z], [x, 135, beside], [x, 100, beside], ...out ? [out] : []],
    radius: 6,
  };
});
