import { finish } from '../../../modelling/finish.ts';
import { ring } from '../../../modelling/round.ts';
import { cylinderX, union, type Solid } from '../../../modelling/solid.ts';
import { splines } from '../../../modelling/toothed-wheel.ts';
import { facts } from '../facts.ts';
import { packs } from '../layout.ts';
import { along, radiusAt } from '../section.ts';
import { socket, type Joint } from './turned.ts';

/** Of each side of the friction lining on its steel core. */
const LINING = 0.6;

/** The teeth of the hubs that carry the faced plates. */
export const HUB_TEETH = { count: facts.facedPlateTeeth.value, foot: 55.6, top: 57.3, width: 4 } as const;
export const RACE_TEETH = { count: facts.intermediatePlateTeeth.value, foot: 60.2, top: 62.1, width: 3.9 } as const;

/** The tongues of the steel plates, in the slots of what surrounds them. */
interface Tongues {
  /** Radius of the plate itself, and at the end of its tongues. */
  body: number;
  top: number;
  count: number;
  width: number;
}
export const DRUM_TONGUES: Tongues = { body: 76.9, top: 80, count: 14, width: 10 };
export const CASE_TONGUES: Tongues = { body: 83.9, top: 88.4, count: 22, width: 11 };
/** Where the slots of the case stop, on the drawing of the patent: against the shoulder that holds the support. */
export const SLOTS_END = 2300;

/** Steel plates and their slots have the same outline, with some play between them. */
export function tongued({ body, top, count, width }: Tongues, from: number, to: number, play = 0): Solid {
  return splines({ count, foot: body - 2, top: top + play, width: width + 2 * play }, from, to)
    .add(cylinderX(body + play, from, to));
}

/** Its teeth are inside. Oil and friction linings on both faces, steel between them. */
function facedPlate(diameter: number, hub: Joint): Solid {
  const half = facts.facedPlateThickness.value / 2;
  const [outside, inside] = [diameter / 2, hub.top + 2];
  const core = cylinderX(outside - 0.3, LINING - half, half - LINING)
    .subtract(socket(hub, -half - 1, half + 1, 0.25));
  const lining = finish('gasket', union(
    ring(outside, inside, -half, LINING - half),
    ring(outside, inside, half - LINING, half),
  ));
  return union(core, lining);
}

function steelPlate(tongues: Tongues, bore: number, thickness: number): Solid {
  return tongued(tongues, -thickness / 2, thickness / 2).subtract(cylinderX(bore / 2, -thickness, thickness));
}

export function drumFacedPlate(): Solid {
  return facedPlate(facts.facedPlateDiameter.value, HUB_TEETH);
}

export function intermediateFacedPlate(): Solid {
  return facedPlate(facts.intermediatePlateDiameter.value, RACE_TEETH);
}

export function forwardSteelPlate(): Solid {
  return steelPlate(DRUM_TONGUES, facts.steelPlateBore.value, facts.forwardSteelThickness.value);
}

/** Its waves are too low to be seen, and the piston flattens them: it is drawn flat. */
export function forwardWavedPlate(): Solid {
  return steelPlate(DRUM_TONGUES, facts.steelPlateBore.value, facts.forwardWavedThickness.value);
}

export function directSteelPlate(): Solid {
  return steelPlate(DRUM_TONGUES, facts.steelPlateBore.value, facts.directSteelThickness.value);
}

export function intermediateSteelPlate(): Solid {
  return steelPlate(CASE_TONGUES, facts.intermediateSteelBore.value, facts.intermediateSteelThickness.value);
}

export function intermediateWavedPlate(): Solid {
  return steelPlate(CASE_TONGUES, facts.intermediateSteelBore.value, facts.intermediateWavedThickness.value);
}

/** Thick and flat, held by a ring in the case: the plates are pressed against it. */
export function backingPlate(): Solid {
  const [from, to] = [along(2044), packs.intermediate.stop];
  return tongued(CASE_TONGUES, from, to).subtract(cylinderX(radiusAt(700), from - 1, to + 1));
}
