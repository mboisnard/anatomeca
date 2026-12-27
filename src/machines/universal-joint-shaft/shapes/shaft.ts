import { finish } from '../../../modelling/finish.ts';
import { cylinderX, turnedX, union, type ProfilePoint, type Solid } from '../../../modelling/solid.ts';
import { facts } from '../facts.ts';
import { splineEnd, tubeEnd, tubeStart } from '../layout.ts';
import { greaseFitting } from './cross.ts';
import { outerSpline } from './splines.ts';

/** What is welded into one shaft, and the cap of its sliding joint. Along x, from the centre of the first joint. */
const TUBE = facts.tubeDiameter.value / 2;
const INSIDE = TUBE - facts.tubeWall.value;
const NECK = 15;

export function tubeShaft(): Solid {
  const [teeth, flare] = [splineEnd + facts.splineLength.value, splineEnd + facts.tubeShaftNeck.value];
  const neck: ProfilePoint[] = [
    [0, splineEnd + 2],
    [14, splineEnd + 2],
    [14, teeth],
    [NECK, teeth + 1.5],
    [NECK, flare],
  ];
  const head: ProfilePoint[] = [
    [0, flare - 2],
    [NECK, flare - 2],
    [NECK + 1, flare + 2],
    [NECK + 4.5, flare + 6],
    [28.5, tubeStart - 6.5],
    [TUBE - 0.4, tubeStart - 4.5],
    [TUBE - 0.4, tubeStart],
  ];
  const pilot: ProfilePoint[] = [
    [0, tubeStart - 1],
    [TUBE - 0.4, tubeStart - 1],
    [TUBE - 0.4, tubeStart],
    [INSIDE - 0.15, tubeStart + 0.2],
    [INSIDE - 0.15, tubeStart + 13],
    [INSIDE - 1.5, tubeStart + 14.5],
    [0, tubeStart + 14.5],
  ];
  // Seen from inside the tube, the forged head is a bowl
  const bowl = turnedX([[0, 7], [16, 8.5], [24, 12], [25, 15], [0, 15]]).translate([tubeStart, 0, 0]);
  const chamfer = turnedX([[14.4, splineEnd], [18, splineEnd - 1], [18, splineEnd + 3], [17.6, splineEnd + 3]]);
  const teethOnly = finish('blue-plastic', outerSpline(splineEnd, teeth).subtract(chamfer));
  const center = cylinderX(3, splineEnd - 1, splineEnd + 8);
  return union(
    teethOnly,
    finish('polished-steel', turnedX(neck)),
    turnedX([...head, [0, tubeStart]]),
    finish('steel', turnedX(pilot)),
  ).subtract(union(bowl, center));
}

export function tube(): Solid {
  const pipe = cylinderX(TUBE, tubeStart + 0.4, tubeEnd - 0.4).subtract(cylinderX(INSIDE, tubeStart, tubeEnd));
  return union(pipe, ...[tubeStart, tubeEnd].map(weld));
}

/** The bead laid while the shaft turns: it closes the joint between the tube and its end. */
function weld(at: number): Solid {
  return finish('cast-iron', turnedX([
    [TUBE - 0.3, at - 3],
    [TUBE + 0.7, at - 2.6],
    [TUBE + 1.4, at - 1.2],
    [TUBE + 1.5, at],
    [TUBE + 1.4, at + 1.2],
    [TUBE + 0.7, at + 2.6],
    [TUBE - 0.3, at + 3],
  ]));
}

export function dustCap(): Solid {
  const end = facts.slipYokeLength.value;
  const shell = turnedX([
    [22.2, end - 23],
    [25.2, end - 23],
    [26, end - 22],
    [26, end + 8],
    [25, end + 9],
    [18.5, end + 9],
    [18.5, end + 5],
    [22.2, end + 3],
  ]);
  const lip = finish('rubber', turnedX([
    [NECK + 0.15, end + 3.5],
    [18.7, end + 2.5],
    [18.7, end + 8],
    [NECK + 0.15, end + 6.5],
  ]));
  const fitting = finish('brass', greaseFitting()).translate([end - 8, 25.6, 0]);
  return union(shell, lip, fitting);
}
