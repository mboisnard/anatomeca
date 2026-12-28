import type { Placement, Pose } from '../../core/machine.ts';
import { planetTurn } from '../../core/mechanisms/planetary.ts';
import { settle } from '../../core/selector.ts';
import type { MachineState } from '../../core/state.ts';
import { facts } from './facts.ts';
import { controls, governor, oilPump, packs, platesOf, sets, springs } from './layout.ts';
import {
  applied,
  manualValveAt,
  selector,
  shiftOf,
  TEETH,
  turnsAt,
  valveOpening,
  type Element,
  type Turns,
} from './motion.ts';
import type { PartId } from './parts.ts';

const TURN = 2 * Math.PI;
const TRAVEL = facts.pistonTravel.value;

/** How firmly each clutch or band holds, from 0 to 1. */
type Grips = Readonly<Record<Element, number>>;

/** Where each moving part is. The parts that are not here never move. */
export function pose(state: MachineState): Pose<PartId> {
  const { driveAngle, selection = settle(selector, driveAngle) } = state;
  const shift = shiftOf(selection);
  const turns = turnsAt(state);
  const grips: Grips = {
    forwardClutch: applied('forwardClutch', shift),
    intermediateClutch: applied('intermediateClutch', shift),
    directClutch: applied('directClutch', shift),
    rearBand: applied('rearBand', shift),
  };
  const { valves, valveTravel, manualTravel } = controls;
  const opening = {
    firstSecond: valveTravel * valveOpening('intermediateClutch', shift),
    secondThird: valveTravel * valveOpening('directClutch', shift),
  };
  return {
    ...converterAt(driveAngle, turns),
    ...forwardClutchAt(turns, grips.forwardClutch),
    ...directClutchAt(turns, grips.directClutch),
    ...intermediateClutchAt(turns, grips.intermediateClutch),
    ...gearTrainAt(turns),
    'rear-band': { scale: [1, 1 - BAND_SQUEEZE * grips.rearBand, 1 - BAND_SQUEEZE * grips.rearBand] },
    'rear-servo': { position: [0, controls.servoTravel * grips.rearBand, 0] },
    'governor': {
      position: [governor.x, governor.y, 0],
      rotation: { axis: [0, 0, 1], angle: (turns.output * governor.drive.teeth) / governor.driven.teeth },
    },
    'manual-valve': { position: [valves.manual, valves.y, manualTravel * manualValveAt(shift)] },
    'first-second-valve': { position: [valves.firstSecond, valves.y, opening.firstSecond] },
    'second-third-valve': { position: [valves.secondThird, valves.y, opening.secondThird] },
    'valve-spring': [
      springOf(valves.firstSecond, opening.firstSecond),
      springOf(valves.secondThird, opening.secondThird),
    ],
  };
}

/** How much smaller the band becomes around its drum when the servo pulls its ends together. */
const BAND_SQUEEZE = (2 * facts.bandPlay.value) / facts.rearDrumDiameter.value;

function converterAt(engine: number, turns: Turns): Pose<PartId> {
  const { drive, driven, offset } = oilPump;
  return {
    'converter-cover': turned(engine),
    'converter-pump': turned(engine),
    'pump-drive-gear': turned(engine),
    'pump-driven-gear': {
      position: [0, offset, 0],
      rotation: { axis: [1, 0, 0], angle: (engine * drive.teeth) / driven.teeth },
    },
    'turbine': turned(turns.turbine),
    'turbine-shaft': turned(turns.turbine),
    'stator': turned(turns.stator),
  };
}

function forwardClutchAt({ turbine, drivenRing }: Turns, grip: number): Pose<PartId> {
  const { forward } = packs;
  return {
    'forward-housing': turned(turbine),
    'direct-hub': turned(turbine),
    'forward-piston': turned(turbine, TRAVEL * grip),
    'forward-spring': springsAt(springs.forward, turbine, grip, -1),
    'forward-steel-plate': platesOf(forward, 'steel', grip).map((x) => turned(turbine, x)),
    'forward-waved-plate': platesOf(forward, 'waved', grip).map((x) => turned(turbine, x)),
    'forward-faced-plate': platesOf(forward, 'faced', grip).map((x) => turned(drivenRing, x)),
    'forward-hub': turned(drivenRing),
  };
}

/** Its hub is the end of the forward housing: it turns with the turbine. */
function directClutchAt({ turbine, sun }: Turns, grip: number): Pose<PartId> {
  const { direct } = packs;
  return {
    'direct-housing': turned(sun),
    'direct-piston': turned(sun, -TRAVEL * grip),
    'direct-spring': springsAt(springs.direct, sun, grip, 1),
    'direct-steel-plate': platesOf(direct, 'steel', grip).map((x) => turned(sun, x)),
    'direct-faced-plate': platesOf(direct, 'faced', grip).map((x) => turned(turbine, x)),
  };
}

/** The case holds the steel plates: the faced ones and their race stop with them. */
function intermediateClutchAt({ sun, outerRace }: Turns, grip: number): Pose<PartId> {
  const { intermediate } = packs;
  return {
    'intermediate-rollers': turned(sun),
    'intermediate-race': turned(outerRace),
    'intermediate-faced-plate': platesOf(intermediate, 'faced', grip).map((x) => turned(outerRace, x)),
    'intermediate-steel-plate': platesOf(intermediate, 'steel', grip).map((x) => turned(0, x)),
    'intermediate-waved-plate': platesOf(intermediate, 'waved', grip).map((x) => turned(0, x)),
    'intermediate-piston': turned(0, -TRAVEL * grip),
    'intermediate-spring': springsAt(springs.intermediate, 0, grip, 1),
  };
}

function gearTrainAt({ sun, drivenRing, output, reactionCarrier }: Turns): Pose<PartId> {
  return {
    'sun-shaft': turned(sun),
    'sun-gear': turned(sun),
    'low-rollers': turned(reactionCarrier),
    'reaction-carrier': turned(reactionCarrier),
    'front-planet': planetsAt(sets.front, sun, reactionCarrier),
    'output-carrier': turned(output),
    'output-shaft': turned(output),
    'rear-planet': planetsAt(sets.rear, sun, output),
    'rear-ring': turned(drivenRing),
    'main-shaft': turned(drivenRing),
  };
}

function planetsAt(x: number, sun: number, carrier: number): Placement[] {
  const away = facts.planetDistance.value;
  return Array.from({ length: facts.planets.value }, (_, i) => {
    const place = (i / facts.planets.value) * TURN;
    const angle = place + carrier;
    return {
      position: [x, away * Math.cos(angle), away * Math.sin(angle)],
      // At its place around the sun, a planet stands as if its carrier had brought it there from the top
      rotation: { axis: [1, 0, 0], angle: angle + planetTurn(TEETH, sun, angle) },
    };
  });
}

interface Springs {
  count: number;
  /** Places left without a spring, at equal distances. */
  empty: number;
  /** Where the housing holds them. */
  held: number;
  length: number;
}

/** @param side where the piston is: 1 towards the back of the truck */
function springsAt(springs: Springs, angle: number, grip: number, side: 1 | -1): Placement[] {
  const { count, empty, held, length } = springs;
  const squeezed = 1 - (TRAVEL * grip) / length;
  const places = count + empty;
  const filled = Array.from({ length: places }, (_, i) => i).filter((i) => empty === 0 || i % (places / empty) !== 0);
  return filled.map((i) => ({
    position: [side > 0 ? held : held - length * squeezed, 0, 0],
    rotation: { axis: [1, 0, 0], angle: angle + (i / places) * TURN },
    scale: [squeezed, 1, 1],
  }));
}

/** Between a shift valve and the plug of its bore. */
function springOf(x: number, opening: number): Placement {
  const { valves, valveSpring } = controls;
  return {
    position: [x, valves.y, valveSpring.held],
    scale: [1, 1, 1 - opening / valveSpring.length],
  };
}

/** The way the engine turns, once the part has gone along the shafts. */
function turned(angle: number, x = 0): Placement {
  return { position: [x, 0, 0], rotation: { axis: [1, 0, 0], angle } };
}
