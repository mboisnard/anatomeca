/** Slower than this, a motion looks jerky. In milliseconds per image. */
const TOO_SLOW = 34;
/** Two images further apart than this do not belong to the same motion. */
const PAUSE = 500;
/** One slow image proves nothing: the first ones also prepare the materials. */
const PROOF = 6;

/** Decides how much work an image is worth: a device that cannot follow gets lighter images while things move. */
export class Effort {
  #last = -Infinity;
  #slowInARow = 0;
  #struggling = false;

  /** @param now when the image is drawn, in milliseconds */
  lighten(now: number): boolean {
    const wait = now - this.#last;
    this.#last = now;
    if (wait > PAUSE) this.#slowInARow = 0;
    else this.#slowInARow = wait > TOO_SLOW ? this.#slowInARow + 1 : 0;
    this.#struggling ||= this.#slowInARow >= PROOF;
    return this.#struggling;
  }
}
