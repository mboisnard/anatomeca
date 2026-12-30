import type { Bore } from '../../../core/liquids.ts';
import { barSkin, pipeSkin } from '../../../modelling/skin.ts';
import { cylinderY, drilled, type Skin, type Solid } from '../../../modelling/solid.ts';
import { deckHeight, headFace } from '../layout.ts';
import {
  blockDrains,
  camshaftBearingFeeds,
  crankshaftFeeds,
  DRAINS,
  FILTER_INLET,
  FILTER_PAD,
  filterInlet,
  filterOutlet,
  GALLERY,
  gallery,
  headDrains,
  headGallery,
  headRiser,
  mainBearingFeeds,
  RISER,
  riser,
} from '../oil-ways.ts';

/** What the drill removes for the oil, and the metal that a casting needs around it. */
export function drill({ through, radius }: Bore): Solid {
  return drilled(through, radius);
}

/** What the drains leave at the face of the gasket, on both sides. */
export function drainHoles(from: number, to: number, margin = 0): Solid[] {
  return DRAINS.map(({ x, z, radius }) => cylinderY(radius + margin, from, to, { x, z }));
}

export function riserHole(from: number, to: number): Solid {
  return cylinderY(riser.radius, from, to, RISER);
}

function drainBosses(from: number, to: number): Skin[] {
  return DRAINS.map(({ x, z, radius }) => barSkin([x, from, z], [x, to, z], radius + 4));
}

/** @param end where the block ends on each side, before it is milled */
export function blockOilBosses(end: number): Skin[] {
  const { y, z } = GALLERY;
  const inlet = { ...FILTER_INLET, z: FILTER_INLET.z - 2 };
  return [
    barSkin([-end, y, z], [end, y, z], 11),
    barSkin([RISER.x, y, RISER.z], [RISER.x, 205, RISER.z], 8),
    barSkin([inlet.x, -30, inlet.z], [inlet.x, inlet.y, inlet.z], 10),
    // The way back from the filter crosses the space behind the pad of its bracket
    pipeSkin(filterOutlet.through.map(([x, up, depth]) => [x, up, Math.min(depth, FILTER_PAD - 12)] as const), 11),
    ...drainBosses(130, 205),
    ...blockDrains.map(({ through }) => pipeSkin(through, 10)),
  ];
}

export function blockOilDrillings(): Solid[] {
  return [
    ...[gallery, ...mainBearingFeeds, filterInlet, filterOutlet, riser, ...blockDrains].map(drill),
    // As wide as those of the head and of the gasket where they meet
    ...drainHoles(deckHeight - 12, deckHeight + 1),
  ];
}

export function headOilBosses(): Skin[] {
  // From the trough to its hole, each return needs metal around it too
  return [...drainBosses(headFace + 2, headFace + 86), ...headDrains.map(({ through }) => pipeSkin(through, 8))];
}

export function headOilDrillings(): Solid[] {
  return [
    ...[headRiser, headGallery, ...camshaftBearingFeeds, ...headDrains].map(drill),
    ...drainHoles(headFace - 1, headFace + 30),
  ];
}

export function crankshaftOilDrillings(): Solid[] {
  return crankshaftFeeds.map(drill);
}
