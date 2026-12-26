import { MeshStandardMaterial } from 'three';
import type { Material } from '../core/machine.ts';

interface Finish {
  color: number;
  metalness: number;
  roughness: number;
}

const FINISHES: Readonly<Record<Material, Finish>> = {
  'cast-iron': { color: 0x4b545c, metalness: 0.35, roughness: 0.72 },
  'steel': { color: 0x9aa3ab, metalness: 0.85, roughness: 0.42 },
  'polished-steel': { color: 0xc9cfd4, metalness: 0.95, roughness: 0.24 },
  'aluminium': { color: 0xa3aaaf, metalness: 0.65, roughness: 0.52 },
  'brass': { color: 0xc3a04f, metalness: 0.85, roughness: 0.35 },
  'copper': { color: 0xb87048, metalness: 0.85, roughness: 0.35 },
  'rubber': { color: 0x22262a, metalness: 0, roughness: 0.85 },
  'black-plastic': { color: 0x2b3036, metalness: 0, roughness: 0.55 },
  'ceramic': { color: 0xeef0ee, metalness: 0, roughness: 0.3 },
  'gasket': { color: 0x8a5a3c, metalness: 0.1, roughness: 0.8 },
  'painted-steel': { color: 0x353c43, metalness: 0.3, roughness: 0.5 },
};

/** One material per part, so that a part can light up or fade alone. */
export function createMaterial(material: Material): MeshStandardMaterial {
  return new MeshStandardMaterial(FINISHES[material]);
}
