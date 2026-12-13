import { describe, expect, it } from 'vitest';
import { evaluate, neighbors, score } from '../../src/lib/model-lab';

describe('model lab', () => {
  const points = [
    { x: 0, y: 0, label: 0 as const },
    { x: 2, y: 0, label: 1 as const },
    { x: 4, y: 0, label: 1 as const },
  ];
  it('sorts by distance and breaks ties in input order', () => {
    expect(neighbors({ x: 1, y: 0 }, points, 2)).toEqual(points.slice(0, 2));
    expect(score({ x: 1, y: 0 }, points, 2)).toBe(0.5);
  });
  it('calculates a confusion matrix and undefined precision', () => {
    expect(
      evaluate(
        points,
        [
          { x: 0, y: 0, label: 0 },
          { x: 4, y: 0, label: 1 },
        ],
        1,
        0.5,
      ),
    ).toEqual({ tp: 1, fp: 0, tn: 1, fn: 0, precision: 1, recall: 1 });
    expect(evaluate(points, [{ x: 0, y: 0, label: 1 }], 1, 1).precision).toBeNull();
  });
});
