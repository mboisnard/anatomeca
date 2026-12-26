import type { Matrix4, MeshStandardMaterial } from 'three';
import type { Shade } from './contact-shade.ts';

/** The skin of a material, which no part has to draw. */
export interface Grain {
  /** Width of one bump, in millimetres. */
  size: number;
  /** Height of the bumps, in millimetres. */
  height: number;
  /** How uneven the shine is, from 0 to 1. */
  wear: number;
}

const NOISE = /* glsl */ `
  varying vec3 vMillimetres;
  uniform vec3 grain;
  uniform sampler2D shadeMap;
  uniform vec2 shadeSize;

  float speck(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise(vec3 p) {
    vec3 cell = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(speck(cell), speck(cell + vec3(1, 0, 0)), f.x),
          mix(speck(cell + vec3(0, 1, 0)), speck(cell + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(speck(cell + vec3(0, 0, 1)), speck(cell + vec3(1, 0, 1)), f.x),
          mix(speck(cell + vec3(0, 1, 1)), speck(cell + vec3(1, 1, 1)), f.x), f.y),
      f.z);
  }

  // A bump smaller than a pixel would only flicker
  float visible(float size) {
    vec3 step = fwidth(vMillimetres);
    return 1.0 - smoothstep(0.25, 0.8, max(step.x, max(step.y, step.z)) / size);
  }

  vec3 bumped(vec3 position, vec3 normal, float height, float facing) {
    vec3 dx = dFdx(position);
    vec3 dy = dFdy(position);
    vec3 r1 = cross(dy, normal);
    vec3 r2 = cross(normal, dx);
    float det = dot(dx, r1) * facing;
    vec3 slope = sign(det) * (dFdx(height) * r1 + dFdy(height) * r2);
    return normalize(abs(det) * normal - slope);
  }
`;

const WEAR = /* glsl */ `
  float stains = noise(vMillimetres / 19.0) * 0.6 + noise(vMillimetres / 5.3) * 0.4 - 0.5;
  diffuseColor.rgb *= 1.0 + stains * grain.z * 0.7;
`;

const SHINE = /* glsl */ `
  roughnessFactor = clamp(roughnessFactor * (1.0 + stains * grain.z * 1.6), 0.05, 1.0);
`;

const BUMPS = /* glsl */ `
  float fine = noise(vMillimetres / grain.x) * visible(grain.x);
  float coarse = noise(vMillimetres / (grain.x * 2.7) + 7.0) * visible(grain.x * 2.7);
  normal = bumped(-vViewPosition, normal, (fine + coarse * 1.4) * grain.y, faceDirection);
`;

const SHADE = /* glsl */ `
  float openness = texture2D(shadeMap, gl_FragCoord.xy / shadeSize).r;
  reflectedLight.indirectDiffuse *= openness;
  reflectedLight.indirectSpecular *= mix(openness, 1.0, 0.15);
  reflectedLight.directDiffuse *= mix(openness, 1.0, 0.6);
`;

/**
 * Adds the grain and the contact shade to a material of Three.js. The grain is computed from the place on the part, in
 * millimetres, so that it needs no picture to download and no unwrapped surface.
 */
export function addSurface(material: MeshStandardMaterial, grain: Grain, toMillimetres: Matrix4, shade: Shade): void {
  material.onBeforeCompile = (shader): void => {
    Object.assign(shader.uniforms, shade, {
      grain: { value: [grain.size, grain.height, grain.wear] },
      toMillimetres: { value: toMillimetres },
    });
    shader.vertexShader = `uniform mat4 toMillimetres;\nvarying vec3 vMillimetres;\n${shader.vertexShader}`
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vMillimetres = (toMillimetres * vec4(position, 1.0)).xyz;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${NOISE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${WEAR}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${SHINE}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${BUMPS}`)
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>\n${SHADE}`);
  };
}
