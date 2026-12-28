import { Color } from 'three';
import type { Liquid, Tone } from '../../core/story.ts';

export type ToneColors = Readonly<Record<Tone | Liquid, Color>>;

/** The style sheet gives the colour of each tone, so that the view and the page agree. */
export function readTones(canvas: HTMLCanvasElement): ToneColors {
  const style = getComputedStyle(canvas);
  return {
    air: read('air'),
    fresh: read('fresh'),
    squeezed: read('squeezed'),
    burning: read('burning'),
    spent: read('spent'),
    north: read('north'),
    south: read('south'),
    oil: read('oil'),
    coolant: read('coolant'),
    current: read('current'),
  };

  function read(tone: Tone | Liquid): Color {
    return new Color(style.getPropertyValue(`--tone-${tone}`).trim());
  }
}

export function isLiquid(tone: Tone | Liquid): tone is Liquid {
  return tone === 'oil' || tone === 'coolant' || tone === 'current';
}
