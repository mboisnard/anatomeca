import { Color } from 'three';
import type { Tone } from '../../core/story.ts';

export type ToneColors = Readonly<Record<Tone, Color>>;

/** The style sheet gives the colour of each tone, so that the view and the page agree. */
export function readTones(canvas: HTMLCanvasElement): ToneColors {
  const style = getComputedStyle(canvas);
  return {
    air: read('air'),
    fresh: read('fresh'),
    squeezed: read('squeezed'),
    burning: read('burning'),
    spent: read('spent'),
  };

  function read(tone: Tone): Color {
    return new Color(style.getPropertyValue(`--tone-${tone}`).trim());
  }
}
