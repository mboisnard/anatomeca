import { Effort } from './effort.ts';
import { ImageQueue } from './image-queue.ts';

/** Once nothing has moved for this long, in milliseconds, the image gets its full quality back. */
const SETTLED = 250;
/** The chip draws one image while the next one gets ready. More would only delay what the visitor sees. */
const MAX_WAITING = 2;

/** Decides when an image is drawn, and whether the device needs a lighter one. It never draws unless asked. */
export class ImagePacer {
  readonly #render: (light: boolean) => void;
  readonly #queue: ImageQueue;
  readonly #effort = new Effort();
  #frame = 0;
  #wanted = false;
  #settled = false;
  #settling: ReturnType<typeof setTimeout> | undefined;

  constructor(context: WebGL2RenderingContext, render: (light: boolean) => void) {
    this.#queue = new ImageQueue(context);
    this.#render = render;
  }

  /** Asks for one image, however many times it is called before the next frame. */
  readonly draw = (): void => {
    this.#wanted = true;
    this.#frame ||= requestAnimationFrame(this.#onFrame);
  };

  stop(): void {
    cancelAnimationFrame(this.#frame);
    clearTimeout(this.#settling);
  }

  readonly #onFrame = (now: number): void => {
    for (const duration of this.#queue.collect(now)) this.#effort.record(duration);
    this.#wanted ||= this.#effort.unsure;
    if (this.#wanted && this.#queue.length < MAX_WAITING) {
      this.#wanted = false;
      this.#drawNow(now);
    }
    this.#frame = this.#wanted || this.#queue.length > 0 ? requestAnimationFrame(this.#onFrame) : 0;
  };

  #drawNow(now: number): void {
    const light = this.#effort.struggling && !this.#settled;
    this.#settled = false;
    this.#render(light);
    this.#queue.add(now);
    clearTimeout(this.#settling);
    if (light) {
      this.#settling = setTimeout(() => {
        this.#settled = true;
        this.draw();
      }, SETTLED);
    }
  }
}
