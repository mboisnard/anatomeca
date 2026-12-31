import { toDegrees } from '../../../core/angle.ts';
import { hexNut } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import { barSkin, blend, boxSkin } from '../../../modelling/skin.ts';
import {
  boxBetween,
  casting,
  cylinderX,
  cylinderY,
  cylinderZ,
  hull,
  lighter,
  plateX,
  roundedBox,
  union,
  type Point,
  type Skin,
  type Solid,
} from '../../../modelling/solid.ts';
import { facts } from '../facts.ts';
import {
  CAMSHAFT,
  cylinderPosition,
  CYLINDERS,
  DECK,
  DISTRIBUTOR_LEAN,
  onDistributor,
  TAPPET_LEAN,
  tappetPosition,
  VALVES,
} from '../layout.ts';
import {
  CAM_JOURNALS,
  CHAIN_END,
  CLAMP_STUD,
  CORNER_PORT,
  COVER_SCREWS,
  DISTRIBUTOR_BORE,
  DISTRIBUTOR_SEAT,
  FLYWHEEL_END,
  FUEL_PUMP,
  HEAD_BOLTS,
  JACKET,
  LINER,
  MAINS,
  OIL_FILTER,
  OIL_PUMP,
  PIT,
  RISER_RADIUS,
  RISERS,
  SUMP_SCREWS,
  TENSIONER,
} from '../stations.ts';
import { CAP_BOLT, SEAL } from './crank-gear.ts';
import { insideTheSump, SLIVER } from './outline.ts';
import { PLATE_EARS } from './timing.ts';

/** Cast iron painted black, milled where parts are bolted. Its outside is read on photos. */
const CELL = 4;
/** A casting comes out longer than the part: milling its ends leaves them flat, up to their edges. */
const ROUGH = 4;
const [CAM_Z, CAM_Y] = CAMSHAFT;
const MAIN_BORE = facts.mainJournalDiameter.value / 2 + 0.2;
/** Half of the space of one throw, between two bearings. */
const BAY = 29.5;
/** The ears around the passages of the coolant, at both ends of the top of the block. */
const EAR = { from: 116, to: 186 };
/** Where the block widens at the chain, for the rim of its cover. */
const CHAIN_FLANGE = 14;

const MIDDLE = (CHAIN_END + FLYWHEEL_END) / 2;
const HALF = (FLYWHEEL_END - CHAIN_END) / 2 + ROUGH;

function box(from: Point, to: Point, radius: number): Skin {
  const [center, half] = [
    from.map((start, axis) => (start + (to[axis] ?? start)) / 2),
    from.map((start, axis) => ((to[axis] ?? start) - start) / 2),
  ];
  return boxSkin([center[0] ?? 0, center[1] ?? 0, center[2] ?? 0], [half[0] ?? 0, half[1] ?? 0, half[2] ?? 0], radius);
}

/** The ledge that the sump is screwed to goes from screw to screw. */
function sumpLedge(): Skin[] {
  return SUMP_SCREWS.flatMap(([x, z], i) => {
    const [nextX, nextZ] = SUMP_SCREWS[(i + 1) % SUMP_SCREWS.length] ?? [x, z];
    // The two ends are open: the last bearings close them
    return x === nextX ? [barSkin([x, 5, z], [x, 6, z], 13)] : [barSkin([x, 5, z], [nextX, 5, nextZ], 13)];
  });
}

/** The face of the chain cover, a wall as high as the block. */
function chainFlange(): Skin[] {
  const middle = CHAIN_END + (CHAIN_FLANGE - ROUGH) / 2;
  return COVER_SCREWS.slice(1).map(([z, y], i) => {
    const [fromZ, fromY] = COVER_SCREWS[i] ?? [0, 0];
    return barSkin([middle, fromY, fromZ], [middle, y, z], 12);
  });
}

export function block(): Solid {
  const [from, to] = [MIDDLE - HALF, MIDDLE + HALF];
  const skin = blend(
    12,
    // Around the cylinders, then around the crankshaft, wider
    box([from, 80, -53], [to, DECK + 8, 62], 8),
    box([from, -8, -100], [to, 50, 92], 14),
    // On the left the wall slopes from the crankcase to the cylinders
    barSkin([from, 54, -76], [to, 54, -76], 22),
    barSkin([from, 78, -54], [to, 78, -54], 20),
    // The gallery of the camshaft and of the tappets
    box([from, 112, 30], [to, DECK + 8, 89], 6),
    barSkin([from, CAM_Y, CAM_Z], [to + 12, CAM_Y, CAM_Z], 27),
    box([from, 30, 60], [to, 125, 94], 10),
    ...[-1, 1].map((side) => box(
      [side > 0 ? EAR.from : -EAR.to - ROUGH, 176, -71],
      [side > 0 ? EAR.to + 8 : -EAR.from, DECK + 8, -40],
      6,
    )),
    // The oil pump hangs in the middle, and the shaft that turns it comes down from the distributor
    box([-46, -8, 80], [46, 40, 124], 14),
    barSkin(onDistributor([0, 20, 0]), onDistributor([0, 212, 0]), 21),
    barSkin([-38, 196, 100], [0, 196, 112], 12),
    barSkin([OIL_FILTER.x, OIL_FILTER.y, 80], [OIL_FILTER.x, OIL_FILTER.y, OIL_FILTER.face + 6], 38),
    ...[-1, 1].map((side) => {
      const y = FUEL_PUMP.y + side * 20;
      return barSkin([FUEL_PUMP.x, y, 84], [FUEL_PUMP.x, y, FUEL_PUMP.face + 4], 22);
    }),
    // Ribs on the left side, and the flange of the gearbox at the front
    ...[-85, 0, 85].map((x) => box([x - 3.5, 66, -62], [x + 3.5, 190, -46], 3)),
    box([FLYWHEEL_END - 14, -6, -104], [to, 128, 104], 8),
    ...sumpLedge(),
    ...chainFlange(),
    box([from, 8, -80], [CHAIN_END + CHAIN_FLANGE, 196, 60], 8),
    // Behind the hollow where the chain turns
    box([from, 60, 20], [CHAIN_END + CHAIN_FLANGE, 198, 126], 6),
    box([from, 86, 20], [CHAIN_END + CHAIN_FLANGE, 164, 148], 6),
  );
  const rough = casting(skin, [[from - 6, -14, -130], [to + 22, DECK + 12, 156]], CELL);
  const solid = rough.subtract(milled()).subtract(finish('cast-iron', cast()));
  return union(lighter(solid, SLIVER), ...fittings());
}

/** What the machines of the factory take away. */
function milled(): Solid {
  const far = 400;
  const lean = toDegrees(DISTRIBUTOR_LEAN);
  function leaning(solid: Solid): Solid {
    return solid.rotate([lean, 0, 0]).translate([0, 0, facts.distributorOffset.value]);
  }
  return finish('machined-iron', union(
    boxBetween([-far, DECK, -far], [far, far, far]),
    boxBetween([-far, -far, -far], [far, 0, far]),
    boxBetween([-far, -far, -far], [CHAIN_END, far, far]),
    // The bearing of the camshaft stands out at the front
    boxBetween([FLYWHEEL_END, -far, -far], [far, far, far])
      .subtract(cylinderX(25, FLYWHEEL_END - 1, FLYWHEEL_END + 10, { y: CAM_Y, z: CAM_Z })),
    cylinderX(MAIN_BORE, -far, far),
    cylinderX(SEAL.outer, SEAL.from, far),
    ...CYLINDERS.map((cylinder) => {
      const x = cylinderPosition(cylinder);
      return union(
        cylinderY(LINER.spigot + 0.1, 0, far, { x }),
        cylinderY(facts.linerDiameter.value / 2 + 0.1, LINER.seat, far, { x }),
      );
    }),
    ...HEAD_BOLTS.map(({ x, z }) => cylinderY(5, DECK - 46, far, { x, z })),
    camTunnel(),
    ...VALVES.map(({ kind, cylinder }) => (
      cylinderY(facts.tappetDiameter.value / 2 + 0.1, -10, 60)
        .rotate([-toDegrees(TAPPET_LEAN), 0, 0])
        .translate([tappetPosition(kind, cylinder), CAM_Y, CAM_Z]))),
    leaning(union(
      cylinderY(DISTRIBUTOR_BORE.gear, DISTRIBUTOR_BORE.step, far),
      cylinderY(DISTRIBUTOR_BORE.shaft, -20, far),
      boxBetween([-70, DISTRIBUTOR_SEAT, -20], [70, far, 70]),
      cylinderY(3.6, DISTRIBUTOR_SEAT - 13, far, CLAMP_STUD),
    )),
    // The gear of the camshaft turns through the wall of this bore
    ...OIL_PUMP.screws.map(([x, z]) => cylinderY(3.8, -1, 16, { x, z })),
    ...SUMP_SCREWS.map(([x, z]) => cylinderY(3.2, -1, 12, { x, z })),
    ...PLATE_EARS.map((at) => cylinderX(3, CHAIN_END, CHAIN_END + 16, at)),
    ...COVER_SCREWS.map(([z, y]) => cylinderX(3.2, CHAIN_END - 1, CHAIN_END + 11, { y, z })),
    ...MAINS.flatMap((x) => [-CAP_BOLT, CAP_BOLT].map((z) => cylinderY(5.2, -1, 34, { x, z }))),
    boxBetween([OIL_FILTER.x - 48, OIL_FILTER.y - 45, OIL_FILTER.face], [OIL_FILTER.x + 40, OIL_FILTER.y + 45, 300]),
    boxBetween([FUEL_PUMP.x - 34, FUEL_PUMP.y - 48, FUEL_PUMP.face], [FUEL_PUMP.x + 34, FUEL_PUMP.y + 48, 300]),
    cylinderZ(14, CAM_Z, 300, { x: FUEL_PUMP.x, y: FUEL_PUMP.y }),
  ));
}

/** One bore for each bearing of the camshaft: the smallest is at the front, since the shaft goes in from the chain. */
function camTunnel(): Solid {
  const at = { y: CAM_Y, z: CAM_Z };
  const large = facts.largeCamJournal.value / 2 + 0.1;
  const [last] = CAM_JOURNALS.slice(-1);
  const small = facts.smallCamJournal.value / 2 + 0.1;
  return union(
    cylinderX(large, -400, (last?.x ?? 0) - 12, at),
    cylinderX(small, 0, 400, at),
  );
}

/** What the sand of the mould leaves empty. */
function cast(): Solid {
  const inner = PIT.inner;
  const bays = CYLINDERS.map(cylinderPosition).map((x) => union(
    // Narrower at the top, where the liners come through
    plateX([[-88, -20], [88, -20], [88, 44], [50, LINER.foot + 6], [-46, LINER.foot + 6], [-84, 44]], x - BAY, x + BAY)
      .intersect(insideTheSump(-30, 200))
      // The oil pump is screwed beside the crankshaft
      .subtract(union(...OIL_PUMP.screws.map(([along, z]) => cylinderY(11, 0, 24, { x: along, z })))),
    // The oil that falls from the camshaft goes back to the sump through these windows
    boxBetween([x - BAY, 40, 60], [x + BAY, 118, 84]),
  ));
  // Between its bearings, the camshaft turns in an open space
  const chambers = ([[-158, -53], [-33, -14], [14, 33], [53, 160]] as const).map(([from, to]) => union(
    cylinderX(20.5, from, to, { y: CAM_Y, z: CAM_Z }),
    roundedBox([from, 105, 59], [to, 146, 86], 8),
  ));
  const jacket = union(
    ...CYLINDERS.map((cylinder) => cylinderY(JACKET.radius, JACKET.floor, 300, { x: cylinderPosition(cylinder) })),
    ...[-1, 1].flatMap((side) => [
      hull(...[-1, 1].map((end) => cornerPort(side * CORNER_PORT.x + end * (CORNER_PORT.halfLength - 7)))),
      boxBetween([side * 150 - 12, 182, -60], [side * 150 + 12, 196, -30]),
    ]),
    // Between two liners, up to the holes of the gasket
    ...RISERS.map(({ x, right, left }) => (
      hull(...[right, left].map((z) => cylinderY(RISER_RADIUS, 150, 300, { x, z }))))),
  );
  // The rods need more room than the bolts of the head leave
  const pit = union(
    boxBetween([PIT.from, PIT.floor, inner + 4], [PIT.to, 300, PIT.outer]),
    ...VALVES.map(({ kind, cylinder }) => {
      const x = tappetPosition(kind, cylinder);
      return boxBetween([x - 11, PIT.floor, inner - 6], [x + 11, 300, PIT.outer]);
    }),
  );
  return union(...bays, ...chambers, jacket, pit, timingRecess(), gearRoom());
}

function cornerPort(x: number): Solid {
  const middle = (CORNER_PORT.from + CORNER_PORT.to) / 2;
  return cylinderY((CORNER_PORT.to - CORNER_PORT.from) / 2, 182, 300, { x, z: middle });
}

/** Where the wheel of the camshaft reaches that of the distributor. */
function gearRoom(): Solid {
  return cylinderX(20, -12, 12, { y: CAM_Y, z: CAM_Z });
}

/** The chain turns in front of a hollow, from which the oil falls back to the sump. */
function timingRecess(): Solid {
  const deep = CHAIN_END + 9;
  const hollow = hull(
    cylinderX(57, CHAIN_END - 1, deep, { y: CAM_Y, z: CAM_Z }),
    cylinderX(37, CHAIN_END - 1, deep, { y: 12 }),
    cylinderX(8, CHAIN_END - 1, deep, { y: 92, z: -14 }),
  );
  const [left] = TENSIONER.z;
  const kept = union(
    // The bearings, the seat of the tensioner and that of the plate, which has its outline
    hull(
      cylinderX(25, CHAIN_END, deep, { y: CAM_Y, z: CAM_Z }),
      ...PLATE_EARS.map((at) => cylinderX(9.5, CHAIN_END, deep, at)),
    ),
    cylinderX(34, CHAIN_END, deep),
    boxBetween([CHAIN_END, 20, left - 20], [deep, TENSIONER.y[1] + 5, TENSIONER.z[1] + 5]),
  ).subtract(cylinderX(40, CHAIN_END - 1, CHAIN_END + 4, { y: CAM_Y, z: CAM_Z }));
  const window = hull(
    cylinderX(9, CHAIN_END, -140, { y: 52, z: 52 }),
    cylinderX(9, CHAIN_END, -140, { y: 70, z: 40 }),
  );
  return union(hollow.subtract(kept), window);
}

/** What is screwed into the block: the studs of the chain cover and a plug at the bottom of the coolant. */
function fittings(): Solid[] {
  const drain = hexNut(8).rotate([-90, 0, 0]).translate([20, 118, -52.5]);
  return [drain];
}
