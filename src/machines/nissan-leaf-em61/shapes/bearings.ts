import { ballBearing } from '../../../modelling/ball-bearing.ts';
import { hexagonX } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import { around, ring } from '../../../modelling/round.ts';
import { cylinderX, turnedX, union, type Solid } from '../../../modelling/solid.ts';
import { facts } from '../facts.ts';
import { axes } from '../layout.ts';
import { along, middleOf, type Span } from '../section.ts';

export function frontBearing(): Solid {
  return ballBearing({
    bore: facts.motorBearingBore.value,
    diameter: facts.motorBearingDiameter.value,
    width: facts.motorBearingWidth.value,
  }, 9).translate([middleOf(along.frontBearing), 0, 0]);
}

export function rearBearing(): Solid {
  return ballBearing({
    bore: facts.rearBearingBore.value,
    diameter: facts.rearBearingDiameter.value,
    width: facts.rearBearingWidth.value,
  }, 9).translate([middleOf(along.rearBearing), 0, 0]);
}

/** Drawn once for both ends of the motor pinion. The photos show nine balls. */
export function gearBearing(): Solid {
  return ballBearing({
    bore: facts.gearBearingBore.value,
    diameter: facts.gearBearingDiameter.value,
    width: facts.gearBearingWidth.value,
  }, 9);
}

/** Drawn once for both ends of the intermediate shaft. The photos show eight balls, larger ones. */
export function shaftBearing(): Solid {
  return ballBearing({
    bore: facts.shaftBearingBore.value,
    diameter: facts.shaftBearingDiameter.value,
    width: facts.shaftBearingWidth.value,
  }, 8);
}

export function axleBearing(): Solid {
  return ballBearing({
    bore: facts.axleBearingBore.value,
    diameter: facts.axleBearingDiameter.value,
    width: facts.axleBearingWidth.value,
  }, 9);
}

export const RETAINER = { outside: 53, screws: { count: 4, away: 45 } } as const;

/** Holds the bearing in the front plate, so that the rotor cannot move along. */
export function bearingRetainer(): Solid {
  const [face] = along.frontBearing;
  const { outside, screws } = RETAINER;
  const screw = finish('steel', union(hexagonX(8, face - 7, face - 3), cylinderX(2.9, face - 4, face + 10)));
  return union(
    ring(outside, 31, face - 3, face),
    around(screws.count, screw.translate([0, screws.away, 0]), 45),
  );
}

/** Of each oil seal: its two radii and where it stands. The last one is in the cover. */
export const SEALS = {
  pinion: { outside: 25, inside: facts.gearBearingBore.value / 2, span: [147.5, 153.5] },
  axle: { outside: 28, inside: 17, span: [86, 95] },
  farAxle: { outside: 28, inside: 17, span: [255, 263] },
} as const satisfies Record<string, { outside: number; inside: number; span: Span }>;

/** They keep the oil of the reducer away from the motor and from the road. */
export function seals(): Solid {
  const [, y, z] = axes.axle;
  const { pinion, axle, farAxle } = SEALS;
  return union(
    seal(pinion),
    seal(axle).translate([0, y, z]),
    seal(farAxle).translate([0, y, z]),
  );
}

function seal({ outside, inside, span: [from, to] }: { outside: number; inside: number; span: Span }): Solid {
  const lip = inside + 2.4;
  return turnedX([
    [inside, from + 1],
    [lip, from],
    [outside, from],
    [outside, to],
    [outside - 2, to],
    [outside - 2, from + 2],
    [lip, from + 2],
    [lip - 0.6, to - 1],
    [inside, to - 1.6],
  ]);
}
