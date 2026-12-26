import { BackSide, BoxGeometry, Mesh, MeshBasicMaterial, PlaneGeometry, Scene } from 'three';

/** A lamp of a photo studio: where it hangs around the machine, how large and how bright it is. */
interface Lamp {
  position: readonly [x: number, y: number, z: number];
  size: readonly [width: number, height: number];
  brightness: number;
}

/** Metal only shows what it reflects: large lamps against dark walls draw its edges. */
const LAMPS: readonly Lamp[] = [
  { position: [0, 4.6, 0.6], size: [5, 3.4], brightness: 9 },
  { position: [-4.6, 1.4, 1.6], size: [1.6, 5], brightness: 11 },
  { position: [4.6, 1, 2.4], size: [1, 5], brightness: 6 },
  { position: [1.8, 0.8, 4.7], size: [3.4, 1.6], brightness: 2.6 },
  { position: [-1.5, 1.6, -4.7], size: [4, 1.2], brightness: 5 },
];
const WALLS = 0.32;

/** What the machine reflects. It is never drawn itself. */
export function createStudio(): Scene {
  const studio = new Scene();
  studio.add(new Mesh(new BoxGeometry(10, 10, 10), glow(WALLS, BackSide)));
  for (const { position, size, brightness } of LAMPS) {
    const lamp = new Mesh(new PlaneGeometry(...size), glow(brightness));
    lamp.position.set(...position);
    lamp.lookAt(0, 0, 0);
    studio.add(lamp);
  }
  return studio;
}

function glow(brightness: number, side?: typeof BackSide): MeshBasicMaterial {
  const material = new MeshBasicMaterial(side === undefined ? {} : { side });
  material.color.setScalar(brightness);
  return material;
}
