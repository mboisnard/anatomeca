import { toDegrees } from '../../../core/angle.ts';
import type { ChainDrive, Rail } from '../../../core/mechanisms/chain.ts';
import { chainLink, chainSprocket } from '../../../modelling/chain.ts';
import { hexagonX } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import { gear } from '../../../modelling/gear.ts';
import { boxBetween, cylinderX, plateX, turnedX, union, type SidePoint, type Solid } from '../../../modelling/solid.ts';
import { splines } from '../../../modelling/toothed-wheel.ts';
import {
  chainPlanes,
  gearPlane,
  oilPumpChain,
  oilPumpPlane,
  sprocketRadius,
  timingChains,
  timingGears,
} from '../chain-drive.ts';
import { facts } from '../facts.ts';
import { BANKS } from '../layout.ts';
import { GEAR_WIDTH } from './bottom-end.ts';

/** Outlines follow the figures of p. 31 to 35 of the course, at the scale of the chains. */
const LINK = { pitch: facts.timingChainPitch.value, height: 3.7, inside: 2.7, outside: 3.6, pin: 2 };
const SPROCKET_HALF = 2.3;
const ROLLER = 2.4;

/** Seen from its middle. One link in two is stretched along the engine, so that its plates stand outside the others. */
export function timingChainLink(): Solid {
  return chainLink(LINK);
}

export function oilPumpChainLink(): Solid {
  return chainLink({ ...LINK, pitch: facts.oilPumpChainPitch.value, height: 3.2, inside: 2.1, outside: 2.9 });
}

/** The gear in the middle, its two sprockets, and the long shaft with the small gear of the coolant pump. */
const FRONT_GEAR = { from: -206, to: -198, count: 40, foot: 25.4, top: 28.3, width: 2.2 };
export const SHAFT_RADIUS = 12;
export function intermediateGear(): Solid {
  const [from, to] = [gearPlane - GEAR_WIDTH / 2, gearPlane + GEAR_WIDTH / 2];
  const wheel = gear(timingGears.intermediate, from, to).rotate([toDegrees(timingGears.intermediate.toothAt), 0, 0]);
  const windows = [0, 72, 144, 216, 288].map((degrees) => (
    cylinderX(9.5, from - 1, to + 1, { y: 39, sides: 16 }).rotate([degrees, 0, 0])));
  // Two wheels side by side, pushed apart by a spring so that no tooth has any play
  const slit = turnedX([[52, gearPlane - 0.4], [60, gearPlane - 0.4], [60, gearPlane + 0.4], [52, gearPlane + 0.4]]);
  const sprockets = BANKS.map((bank) => chainSprocket({
    teeth: facts.intermediateSprocketTeeth.value,
    radius: sprocketRadius.intermediate,
    roller: ROLLER,
    gapAt: timingChains[bank].pins[0] ?? 0,
  }, chainPlanes[bank] - SPROCKET_HALF, chainPlanes[bank] + SPROCKET_HALF));
  const front = splines(FRONT_GEAR, FRONT_GEAR.from, FRONT_GEAR.to);
  const end = chainPlanes.left + 4;
  return union(
    wheel.subtract(union(slit, ...windows)),
    ...sprockets,
    cylinderX(17, to - 1, end),
    cylinderX(SHAFT_RADIUS, FRONT_GEAR.from, end),
    front,
    finish('steel', union(
      hexagonX(15, end, end + 5),
      hexagonX(13, FRONT_GEAR.from - 5, FRONT_GEAR.from),
    )),
  );
}

/**
 * Drawn around its sprocket, whose first gap is at the top. The drum behind it holds the vanes that oil pushes to turn
 * the camshaft a little ahead of its chain, or behind it.
 */
export function camshaftAdjuster(): Solid {
  const drum = turnedX([
    [12, 3],
    [37, 3],
    [40, 5],
    [40, 24],
    [37, 26],
    [12, 26],
  ], 36);
  const notches = [40, 130, 220, 310].map((degrees) => (
    boxBetween([4, 37.5, -1.5], [30, 50, 1.5]).rotate([degrees, 0, 0])));
  const screws = [0, 90, 180, 270].map((degrees) => (
    cylinderX(3.6, 25, 27.2, { y: 28, sides: 8 }).rotate([degrees + 20, 0, 0])));
  const wheel = chainSprocket({
    teeth: facts.camshaftSprocketTeeth.value,
    radius: sprocketRadius.camshaft,
    roller: ROLLER,
    gapAt: 0,
  }, -SPROCKET_HALF, SPROCKET_HALF);
  return union(
    wheel,
    cylinderX(37, -SPROCKET_HALF, 4, { sides: 36 }),
    drum.subtract(union(...notches)),
    cylinderX(16, -9.8, 0, { sides: 24 }),
    // The valve that sends the oil to one side of the vanes or to the other. It also holds the adjuster
    finish('steel', union(hexagonX(20, 26, 28.4), cylinderX(12.2, 12, 27, { sides: 24 }))),
    finish('steel', union(...screws)),
  ).subtract(cylinderX(12, -20, 1, { sides: 24 }));
}

/** Half the height of a link and what is left before its back. */
const BACK = LINK.height + 0.3;

/** The part of a rail that a chain slides on, and the arm behind it. */
interface Arm {
  /** Half the angle that it covers. */
  half: number;
  /** How thick it is in its middle. */
  depth: number;
}

function arc(rail: Rail, { half, depth }: Arm): { shoe: SidePoint[]; arm: SidePoint[] } {
  const [z, y] = rail.center;
  const steps = [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1];
  function at(distance: number, share: number): SidePoint {
    const angle = rail.towards + share * half;
    return [z + distance * Math.sin(angle), y + distance * Math.cos(angle)];
  }
  const face = rail.radius - BACK;
  return {
    shoe: [...steps.map((share) => at(face, share)), ...steps.toReversed().map((share) => at(face - 3, share))],
    arm: [
      ...steps.map((share) => at(face - 3, share)),
      ...steps.toReversed().map((share) => at(face - 5 - depth * (1 - share ** 2), share)),
    ],
  };
}

/** Its shoe is where the chain slides. */
function railAt(plane: number, rail: Rail, arm: Arm): Solid {
  const { shoe, arm: back } = arc(rail, arm);
  return union(plateX(shoe, plane - 5, plane + 5), finish('black-plastic', plateX(back, plane - 4, plane + 4)));
}

/** Not every chain has a guide. */
function guideAt(plane: number, { guide }: ChainDrive, arm: Arm): Solid[] {
  return guide ? [railAt(plane, guide, arm)] : [];
}

/** They stand still, on the side of each chain that pulls. */
export function guideRails(): Solid {
  return union(...BANKS.flatMap((bank) => guideAt(chainPlanes[bank], timingChains[bank], { half: 0.24, depth: 9 })));
}

/** They press on the other side of each chain, pushed by a piston that is not drawn. */
export function tensioningRails(): Solid {
  return union(...BANKS.map((bank) => (
    railAt(chainPlanes[bank], timingChains[bank].tensioner, { half: 0.5, depth: 11 }))));
}

/** A spring blade pushes the upper one. Both are read on the figure of p. 48. */
export function oilPumpChainRails(): Solid {
  return union(
    ...guideAt(oilPumpPlane, oilPumpChain, { half: 0.17, depth: 6 }),
    railAt(oilPumpPlane, oilPumpChain.tensioner, { half: 0.36, depth: 7 }),
  );
}
