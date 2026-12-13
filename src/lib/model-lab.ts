export type Point = { x: number; y: number; label: 0 | 1 };

// Fixed toy data keeps the example reproducible; it is not a real-world benchmark.
export const training: Point[] = [
  { x: 15, y: 20, label: 0 },
  { x: 25, y: 34, label: 0 },
  { x: 19, y: 55, label: 0 },
  { x: 34, y: 18, label: 0 },
  { x: 38, y: 46, label: 0 },
  { x: 43, y: 69, label: 0 },
  { x: 55, y: 30, label: 0 },
  { x: 29, y: 77, label: 0 },
  { x: 56, y: 52, label: 1 },
  { x: 66, y: 20, label: 1 },
  { x: 74, y: 38, label: 1 },
  { x: 84, y: 23, label: 1 },
  { x: 64, y: 66, label: 1 },
  { x: 80, y: 61, label: 1 },
  { x: 72, y: 82, label: 1 },
  { x: 88, y: 77, label: 1 },
];
export const evaluation: Point[] = [
  { x: 12, y: 39, label: 0 },
  { x: 32, y: 27, label: 0 },
  { x: 35, y: 61, label: 0 },
  { x: 49, y: 42, label: 0 },
  { x: 46, y: 82, label: 0 },
  { x: 61, y: 40, label: 0 },
  { x: 52, y: 60, label: 1 },
  { x: 69, y: 29, label: 1 },
  { x: 76, y: 52, label: 1 },
  { x: 60, y: 79, label: 1 },
  { x: 89, y: 46, label: 1 },
  { x: 82, y: 85, label: 1 },
];
export function neighbors(point: Pick<Point, 'x' | 'y'>, data: Point[], k: number): Point[] {
  return data
    .map((p, index) => ({ p, index, distance: (p.x - point.x) ** 2 + (p.y - point.y) ** 2 }))
    .sort((a, b) => a.distance - b.distance || a.index - b.index)
    .slice(0, Math.max(1, Math.min(data.length, Math.floor(k))))
    .map(({ p }) => p);
}
export function score(point: Pick<Point, 'x' | 'y'>, data: Point[], k: number): number {
  const nearest = neighbors(point, data, k);
  return nearest.length ? nearest.reduce((sum, p) => sum + p.label, 0) / nearest.length : 0;
}
export function evaluate(data: Point[], examples: Point[], k: number, threshold: number) {
  const matrix = { tp: 0, fp: 0, tn: 0, fn: 0 };
  for (const p of examples) {
    const predicted = score(p, data, k) >= threshold;
    if (predicted && p.label) matrix.tp++;
    else if (predicted) matrix.fp++;
    else if (p.label) matrix.fn++;
    else matrix.tn++;
  }
  return {
    ...matrix,
    precision: matrix.tp + matrix.fp ? matrix.tp / (matrix.tp + matrix.fp) : null,
    recall: matrix.tp + matrix.fn ? matrix.tp / (matrix.tp + matrix.fn) : null,
  };
}
