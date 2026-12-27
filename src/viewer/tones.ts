import { Color } from 'three';
import { TONES, type Tone } from '../core/story.ts';

export type ToneColors = Readonly<Record<Tone, Color>>;

/** The style sheet gives the colour of each tone, so that the view and the page agree. */
export function readTones(canvas: HTMLCanvasElement): ToneColors {
  const style = getComputedStyle(canvas);
  const colors = TONES.map((tone) => [tone, new Color(style.getPropertyValue(`--tone-${tone}`).trim())]);
  return Object.fromEntries(colors) as Record<Tone, Color>;
}
