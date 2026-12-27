/** The text is beside the view, instead of a screen further down. The style of the page changes at this width too. */
export function isTextBeside(): boolean {
  return window.matchMedia('(width >= 60rem)').matches;
}
