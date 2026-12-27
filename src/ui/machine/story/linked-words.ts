/** A piece of a sentence. Some name a part of the machine, which the visitor can ask to see. */
export interface Words {
  text: string;
  part?: string;
}

/** In a text, `[words](part)` ties the words to a part. */
const LINK = /\[([^\]]+)\]\(([^)]+)\)/;

export function linkedWords(text: string): Words[] {
  // Around each link, split gives what comes before it, its words, its part, then what follows
  const pieces = text.split(new RegExp(LINK, 'g'));
  return Array.from({ length: Math.ceil(pieces.length / 3) }, (_, i) => {
    const [before = '', words, part] = pieces.slice(i * 3, i * 3 + 3);
    return [{ text: before }, ...words && part ? [{ text: words, part }] : []];
  }).flat().filter((piece) => piece.text !== '');
}
