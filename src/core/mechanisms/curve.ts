export type Points = readonly (readonly [x: number, y: number])[];

/**
 * A smooth curve through points sorted by x, constant past its ends. It never overshoots (Fritsch and Carlson), where a
 * usual spline would lift a closed valve.
 */
export function curveThrough(points: Points): (x: number) => number {
  const slopes = slopesOf(points);

  return (x) => {
    const next = points.findIndex(([px]) => px >= x);
    const [first, last] = [points.at(0), points.at(-1)];
    if (next === 0) return first?.[1] ?? 0;
    const [from, to] = [points[next - 1], points[next]];
    if (!from || !to) return last?.[1] ?? 0;

    const width = to[0] - from[0];
    const t = (x - from[0]) / width;
    return from[1] * (1 + 2 * t) * (1 - t) ** 2 + to[1] * t ** 2 * (3 - 2 * t)
      + width * t * (1 - t) * ((slopes[next - 1] ?? 0) * (1 - t) - (slopes[next] ?? 0) * t);
  };
}

function slopesOf(points: Points): number[] {
  const secants = points.slice(1).map(([x, y], i) => {
    const [px, py] = points[i] ?? [0, 0];
    return (y - py) / (x - px);
  });

  return points.map((_, i) => {
    const [before, after] = [secants[i - 1], secants[i]];
    if (before === undefined || after === undefined) return 0;
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
  });
}
