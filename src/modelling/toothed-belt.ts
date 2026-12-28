import { pitchRadius } from '../core/mechanisms/belt.ts';
import { boxBetween, cylinderX, plateX, union, type SidePoint, type Solid } from './solid.ts';

/** The section of a belt with straight teeth. Millimetres and radians. */
export interface BeltProfile {
  pitch: number;
  width: number;
  /** With its teeth. */
  height: number;
  toothHeight: number;
  /** At its foot. */
  toothWidth: number;
  /** How much the side of a tooth leans. */
  flank: number;
  /** From the line that keeps its length when the belt bends down to the foot of the teeth. */
  pitchLine: number;
}

/**
 * A belt of ISO 5296-1 with a pitch of 9.525 mm, from what its table 2 gives. From its pitch line to the foot of the
 * teeth, there is half of what table 5 leaves between the pitch diameter and the outside of a pulley.
 */
export function standardBelt(size: Pick<BeltProfile, 'pitch' | 'width' | 'toothHeight' | 'toothWidth'>): BeltProfile {
  return { ...size, height: 3.6, flank: (20 * Math.PI) / 180, pitchLine: 0.381 };
}

/** Between a tooth and its groove. */
const PLAY = 0.15;

/** One tooth of the belt and its share of the back, upright, with the pitch line at the origin and the tooth at -z. */
export function toothedLink({ pitch, width, height, toothHeight, toothWidth, flank, pitchLine }: BeltProfile): Solid {
  const [half, side] = [pitch / 2 + 0.2, width / 2];
  const foot = toothWidth / 2;
  const top = foot - toothHeight * Math.tan(flank);
  const [z, end] = [-pitchLine, -pitchLine - toothHeight];
  return union(
    boxBetween([-side, -half, z], [side, half, z + height - toothHeight]),
    plateX([[z + 0.1, -foot], [z + 0.1, foot], [z, foot], [end, top], [end, -top], [z, -foot]], -side, side),
  );
}

/** A wheel that the belt meshes with. The gap at the top holds a tooth of the belt. */
export function toothedWheel(belt: BeltProfile, teeth: number, hub: number): Solid {
  const [from, to] = [-belt.width / 2 - 2, belt.width / 2 + 2];
  const outside = pitchRadius(teeth, belt.pitch) - belt.pitchLine;
  const depth = belt.toothHeight + PLAY;
  const mouth = belt.toothWidth / 2 + PLAY;
  const bottom = mouth - depth * Math.tan(belt.flank);
  const groove = [[-mouth, 0], [-bottom, depth], [bottom, depth], [mouth, 0]] as const;
  const outline = Array.from({ length: teeth }, (_, i) => groove.map(([side, down]): SidePoint => {
    const angle = (i / teeth) * 2 * Math.PI;
    const [sine, cosine] = [Math.sin(angle), Math.cos(angle)];
    const height = Math.sqrt(outside ** 2 - mouth ** 2) - down;
    return [side * cosine + height * sine, height * cosine - side * sine];
  })).flat();
  return plateX(outline, from, to)
    .subtract(cylinderX(hub, from - 1, to + 1));
}
