import { finish } from '../../../modelling/finish.ts';
import { around, ring } from '../../../modelling/round.ts';
import { cylinderX, union, type Solid } from '../../../modelling/solid.ts';
import { ringWheel, toothedWheel } from '../../../modelling/toothed-wheel.ts';
import { oilPump } from '../layout.ts';
import { along, radiusAt } from '../section.ts';
import { turned } from './turned.ts';

const [FROM, TO] = [along(953), along(1044)];
/** Around the large wheel. */
const POCKET = 47.6;
/** The Army counts them. */
export const PUMP_BOLTS = { count: 6, away: radiusAt(432), radius: 4 };
/** Those that join the two halves of the pump. */
const JOIN = { away: radiusAt(708), radius: 3.9 };

/** Where the teeth end. Cut full height, those of such close numbers would catch each other on the way out. */
const TIPS = { drive: oilPump.drive.radius + 2.3, driven: oilPump.driven.radius - 2.3 };

/** Two tangs in its bore go into the slots of the converter tube. */
export function driveGear(): Solid {
  const tangs = around(2, cylinderX(3.1, along(989), TO, { y: 24.7 })
    .subtract(cylinderX(radiusAt(954), -500, 500)));
  const wheel = toothedWheel(oilPump.drive, [FROM, TO]).intersect(cylinderX(TIPS.drive, FROM, TO));
  return union(
    wheel.subtract(cylinderX(radiusAt(928), FROM - 1, TO + 1)),
    tangs,
  );
}

/** Drawn around its own axis. */
export function drivenGear(): Solid {
  return cylinderX(POCKET - 0.25, FROM, TO)
    .subtract(ringWheel(oilPump.driven, FROM - 4, TO + 4).add(cylinderX(TIPS.driven, FROM - 1, TO + 1)));
}

/** Holds both wheels, and the crescent that parts the oil drawn in from the oil pushed out. */
export function pumpBody(): Solid {
  const casting = turned([
    [1046, 373.6],
    [975, 385],
    [975, 505],
    [1000, 512],
    [1022, 545],
    [1018, 580],
    [985, 605],
    [968, 650],
    [900, 662],
    [868, 700],
    [878, 738],
    [905, 752],
    [918, 800],
    [905, 832],
    [762, 835],
    [762, 862],
    [825, 866],
    [825, 926],
    [1046, 926],
  ]);
  const pocket = cylinderX(POCKET, FROM - 0.2, along(1060), { y: oilPump.offset });
  const tip = TIPS.driven - 0.3;
  const crescent = cylinderX(tip, along(945), along(1046), { y: oilPump.offset })
    .subtract(cylinderX(TIPS.drive + 0.3, along(940), along(1050)))
    .intersect(cylinderX(26, along(940), along(1050), { y: oilPump.offset + tip }));
  const bush = finish('brass', ring(radiusAt(925), radiusAt(933), along(830), along(948)));
  const seal = finish('rubber', ring(radiusAt(866), radiusAt(933), along(768), along(800)));
  return union(casting.subtract(pocket).subtract(bolts(PUMP_BOLTS.radius + 0.4)), crescent, bush, seal);
}

/** Rings in the grooves of its sleeve: the oil goes to the clutch without a leak. */
const SEALS = [1300, 1390];

/** Closes the pump. Its sleeve takes the oil to the forward clutch. */
export function pumpCover(): Solid {
  const casting = turned([
    [1047, 373.6],
    [1102, 373.6],
    [1102, 490],
    [1115, 512],
    [1140, 560],
    [1190, 650],
    [1190, 874],
    [1268, 874],
    [1275, 921],
    [1412, 921],
    [1412, 984.6],
    [1047, 984.6],
  ]);
  const grooves = SEALS.map((x) => ring(40, radiusAt(934), along(x - 6), along(x + 6)));
  const seals = SEALS.map((x) => ring(radiusAt(915), radiusAt(934), along(x - 5), along(x + 6)));
  const heads = around(5, cylinderX(5.6, along(1189), along(1220), { y: JOIN.away }), 36);
  return union(casting.subtract(union(...grooves)).subtract(bolts(PUMP_BOLTS.radius + 0.4)), finish('steel', heads), finish('polished-steel', union(...seals)));
}

function bolts(radius: number): Solid {
  const { count, away } = PUMP_BOLTS;
  return around(count, cylinderX(radius, along(940), along(1240), { y: away }));
}

/** They hold the pump in the case. */
export function pumpBolts(): Solid {
  const { count, away, radius } = PUMP_BOLTS;
  const shanks = around(count, cylinderX(radius, along(965), along(1215), { y: away }));
  const heads = around(count, cylinderX(6.4, along(938), along(975), { y: away }));
  return union(shanks, heads);
}
