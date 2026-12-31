import { MeshStandardMaterial } from 'three';
import type { Material } from '../../core/machine.ts';
import { addSurface, type Grain, type Surface } from './surface.ts';

interface Finish {
  color: number;
  metalness: number;
  roughness: number;
  grain: Grain;
}

const FINISHES: Readonly<Record<Material, Finish>> = {
  'cast-iron': { color: 0x3f4244, metalness: 0.55, roughness: 0.62, grain: { size: 0.9, height: 0.16, wear: 0.7 } },
  'machined-iron': { color: 0x6a6d70, metalness: 0.9, roughness: 0.5, grain: { size: 0.5, height: 0.01, wear: 0.3 } },
  'steel': { color: 0x9c9e9f, metalness: 1, roughness: 0.36, grain: { size: 0.5, height: 0.008, wear: 0.22 } },
  'polished-steel': { color: 0xbfc1c2, metalness: 1, roughness: 0.18, grain: { size: 0.4, height: 0.002, wear: 0.15 } },
  'aluminium': { color: 0x9da0a2, metalness: 0.9, roughness: 0.52, grain: { size: 0.8, height: 0.09, wear: 0.32 } },
  'machined-aluminium': { color: 0x96999c, metalness: 1, roughness: 0.42, grain: { size: 0.4, height: 0.004, wear: 0.16 } },
  'brass': { color: 0xc09a4a, metalness: 1, roughness: 0.3, grain: { size: 0.5, height: 0.006, wear: 0.5 } },
  'copper': { color: 0xb8704a, metalness: 1, roughness: 0.3, grain: { size: 0.5, height: 0.006, wear: 0.5 } },
  'rubber': { color: 0x1b1c1d, metalness: 0, roughness: 0.82, grain: { size: 0.5, height: 0.03, wear: 0.35 } },
  'black-plastic': { color: 0x1d1e20, metalness: 0, roughness: 0.48, grain: { size: 0.7, height: 0.03, wear: 0.25 } },
  'dark-brown-plastic': { color: 0x5b2d1b, metalness: 0, roughness: 0.42, grain: { size: 0.7, height: 0.02, wear: 0.25 } },
  'blue-plastic': { color: 0x1d3fb0, metalness: 0, roughness: 0.42, grain: { size: 0.7, height: 0.02, wear: 0.2 } },
  'green-plastic': { color: 0x128a35, metalness: 0, roughness: 0.42, grain: { size: 0.7, height: 0.02, wear: 0.2 } },
  'orange-plastic': { color: 0xe2470f, metalness: 0, roughness: 0.46, grain: { size: 0.7, height: 0.02, wear: 0.2 } },
  'red-plastic': { color: 0xa32a18, metalness: 0, roughness: 0.46, grain: { size: 0.7, height: 0.02, wear: 0.2 } },
  'white-plastic': { color: 0xd8d4c4, metalness: 0, roughness: 0.5, grain: { size: 0.7, height: 0.02, wear: 0.2 } },
  'brown-plastic': { color: 0x8f6c4e, metalness: 0, roughness: 0.46, grain: { size: 0.7, height: 0.02, wear: 0.2 } },
  'ceramic': { color: 0xeceae4, metalness: 0, roughness: 0.16, grain: { size: 2, height: 0.004, wear: 0.15 } },
  'gasket': { color: 0x6f4d38, metalness: 0.1, roughness: 0.8, grain: { size: 0.5, height: 0.05, wear: 0.6 } },
  'red-paint': { color: 0xae1015, metalness: 0, roughness: 0.56, grain: { size: 0.45, height: 0.05, wear: 0.2 } },
  'red-rubber': { color: 0xb81a1c, metalness: 0, roughness: 0.42, grain: { size: 0.5, height: 0.01, wear: 0.2 } },
  'painted-steel': { color: 0x1c1d1f, metalness: 0, roughness: 0.34, grain: { size: 1.6, height: 0.012, wear: 0.4 } },
};

/** The file of a machine names the materials of its solids. */
export function isMaterial(name: string): name is Material {
  return name in FINISHES;
}

/** One material per part, so that a part can light up or fade alone. */
export function createMaterial(material: Material, setting: Omit<Surface, 'grain'>): MeshStandardMaterial {
  const { grain, ...finish } = FINISHES[material];
  const surface = new MeshStandardMaterial(finish);
  addSurface(surface, { ...setting, grain });
  return surface;
}
