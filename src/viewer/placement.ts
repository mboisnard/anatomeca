import { Matrix4, Quaternion, Vector3 } from 'three';
import type { Placement } from '../core/machine.ts';

/** Scaled, then turned, then moved. */
export function toMatrix({ position = [0, 0, 0], rotation, scale = [1, 1, 1] }: Placement): Matrix4 {
  const turn = new Quaternion();
  if (rotation) turn.setFromAxisAngle(new Vector3(...rotation.axis), rotation.angle);
  return new Matrix4().compose(new Vector3(...position), turn, new Vector3(...scale));
}
