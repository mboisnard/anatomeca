/** The little that is asked of the graphics chip. */
export type Chip = Pick<WebGL2RenderingContext, 'SIGNALED' | 'SYNC_GPU_COMMANDS_COMPLETE' | 'SYNC_STATUS'
  | 'deleteSync' | 'fenceSync' | 'flush' | 'getSyncParameter' | 'isContextLost'>;

interface Image {
  sent: number;
  done: WebGLSync;
}

/** The images sent to the graphics chip. It works on its own: a slow one would otherwise pile up seconds of them. */
export class ImageQueue {
  readonly #gl: Chip;
  #waiting: Image[] = [];

  constructor(gl: Chip) {
    this.#gl = gl;
  }

  get length(): number {
    return this.#waiting.length;
  }

  /** To call once everything that makes an image is sent. */
  add(now: number): void {
    const done = this.#gl.fenceSync(this.#gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    this.#gl.flush();
    // Null once the browser has taken the graphics chip away: there is nothing to wait for
    if (done) this.#waiting.push({ sent: now, done });
  }

  /** Forgets the images that are finished, and says how long each one took, in milliseconds. */
  collect(now: number): number[] {
    const finished = this.#waiting.filter(({ done }) => this.#isOver(done));
    this.#waiting = this.#waiting.filter((image) => !finished.includes(image));
    for (const { done } of finished) this.#gl.deleteSync(done);
    return finished.map(({ sent }) => now - sent);
  }

  #isOver(done: WebGLSync): boolean {
    return this.#gl.isContextLost() || this.#gl.getSyncParameter(done, this.#gl.SYNC_STATUS) === this.#gl.SIGNALED;
  }
}
