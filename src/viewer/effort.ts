/** Slower than this, a motion looks jerky. In milliseconds per image. A phone that saves its battery needs 33. */
const TOO_SLOW = 50;
/** The device is slow after this many slow images in a row, or after two that took this long together. */
const PROOF = { images: 4, total: 500 };

/** Decides how much work an image is worth: a device that cannot follow gets lighter images while things move. */
export class Effort {
  #slowInARow: number[] = [];
  #struggling = false;

  /** @param duration how long one image took, in milliseconds */
  record(duration: number): void {
    this.#slowInARow = duration > TOO_SLOW ? [...this.#slowInARow, duration].slice(-PROOF.images) : [];
    const total = this.#slowInARow.reduce((sum, slow) => sum + slow, 0);
    const { length } = this.#slowInARow;
    this.#struggling ||= length >= PROOF.images || (length >= 2 && total >= PROOF.total);
  }

  get struggling(): boolean {
    return this.#struggling;
  }

  /** One slow image proves nothing, it may have prepared the materials. The same one again tells. */
  get unsure(): boolean {
    return !this.#struggling && this.#slowInARow.length > 0;
  }
}
