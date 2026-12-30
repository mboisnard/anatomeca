import { flowOf, type Bore } from '../../core/liquids.ts';
import type { Flow } from '../../core/story.ts';
import { oilFilter } from './layout.ts';
import {
  blockDrains,
  bracketInlet,
  bracketOutlet,
  camshaftBearingFeeds,
  crankshaftFeeds,
  DRAINS,
  filterInlet,
  filterOutlet,
  GALLERY,
  gallery,
  HEAD_GALLERY,
  headDrains,
  headGallery,
  headRiser,
  mainBearingFeeds,
  riser,
} from './oil-ways.ts';
import type { PartId } from './parts.ts';

/** The way of the oil, stage by stage. The pump never stops while the engine turns. */
type OilFlow = Flow<PartId>;

const oilThrough = flowOf('oil');

function oilIn({ through, radius }: Bore): OilFlow {
  return oilThrough(through, radius);
}

const [filterX, , filterZ] = oilFilter;
/** How far down the filter the oil is drawn. */
const FILTER_BOTTOM = 4;

/** Up from the sump. Neither the pump nor its strainer is drawn: the drops pass where the related engine has them. */
export const intoPump: readonly OilFlow[] = [
  oilThrough([[10, -138, 36], [80, -138, 38], [112, -116, 54], [118, -80, 78], [118, -40, 80]], 6),
];

const [, , besideElement = filterX] = bracketInlet.through.map(([x]) => x);
const [, , behindElement = filterZ] = bracketInlet.through.map(([, , z]) => z);
/** Between two pleats of the element, which goes round the filter in 16 of them. */
const THROUGH_ELEMENT = [[5, 66], [10, 42], [15, 18]].map(([pleat = 0, y = 0]): OilFlow => {
  const angle = ((pleat + 0.5) * 2 * Math.PI) / 16;
  return oilThrough([
    [filterX + 30 * Math.cos(angle), y, filterZ - 30 * Math.sin(angle)],
    [filterX + 3 * Math.cos(angle), y, filterZ - 3 * Math.sin(angle)],
  ], 2);
});

export const throughFilter: readonly OilFlow[] = [
  oilThrough([
    ...filterInlet.through.slice(0, -1),
    ...bracketInlet.through,
    [besideElement, FILTER_BOTTOM, behindElement],
  ], bracketInlet.radius),
  ...THROUGH_ELEMENT,
  oilThrough([
    [filterX, FILTER_BOTTOM, filterZ],
    ...bracketOutlet.through.slice(0, -1),
    ...filterOutlet.through.slice(1),
  ], bracketOutlet.radius),
];

/** From the end of the bore of the filter, both ways. */
const alongGallery = gallery.through.map((end) => (
  oilThrough([[filterX, GALLERY.y, GALLERY.z], end], gallery.radius)));

export const toCrankshaft: readonly OilFlow[] = [
  ...alongGallery,
  ...mainBearingFeeds.map(oilIn),
  ...crankshaftFeeds.map((bore): OilFlow => ({ ...oilIn(bore), carrier: 'crankshaft' })),
];

export const toCamshaft: readonly OilFlow[] = [
  ...alongGallery,
  oilThrough([...riser.through.slice(0, 1), ...headRiser.through], headRiser.radius),
  ...headGallery.through.map((end) => (
    oilThrough([[HEAD_GALLERY.x, HEAD_GALLERY.y, HEAD_GALLERY.z], end], headGallery.radius))),
  ...camshaftBearingFeeds.map(oilIn),
];

/** It falls: nothing pushes it any more. */
const backToSump: readonly OilFlow[] = DRAINS.map(({ out }, i) => (
  oilThrough([...headDrains[i]?.through ?? [], ...blockDrains[i]?.through.slice(1, -1) ?? [], ...out], 4)));

/** The gallery feeds both ends of the machine, and is followed once. */
export const wholeLoop: readonly OilFlow[] = [
  ...new Set([...intoPump, ...throughFilter, ...toCrankshaft, ...toCamshaft, ...backToSump]),
];
