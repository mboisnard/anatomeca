import { finish } from '../../../modelling/finish.ts';
import { cylinderZ, union, type Solid } from '../../../modelling/solid.ts';

/** Along the front axis: the electrodes are at the origin, the terminal at the far end. */
export function sparkPlug(): Solid {
  const ribs = [42, 46, 50, 54].map((z) => cylinderZ(5.7, z, z + 2));
  const hexagon = cylinderZ(10.4, 24, 34).intersect(union(...[0, 60, 120].map((angle) => (
    cylinderZ(10.4, 24, 34).scale([1, 0.5, 1]).rotate([0, 0, angle])))));
  const thread = Array.from({ length: 11 }, (_, i) => cylinderZ(7, 3 + i * 1.5, 3.8 + i * 1.5));
  const shell = union(
    cylinderZ(6.4, 1, 20),
    ...thread,
    cylinderZ(9.6, 20, 24),
    hexagon,
    cylinderZ(8.6, 34, 37),
    cylinderZ(1.1, -3.4, 2, { x: 4.8 }),
    cylinderZ(1.1, 0, 6).rotate([0, -90, 0]).translate([5.4, 0, -3.2]),
  );
  const terminal = union(cylinderZ(2.6, 58, 60), cylinderZ(3.4, 60, 67));
  const insulator = union(cylinderZ(5.1, 36, 58), ...ribs);
  return union(finish('steel', shell), insulator, finish('steel', terminal), finish('steel', cylinderZ(1.3, -1.5, 2)));
}
