import { describe, expect, it } from 'vitest';
import { pipelineResult, recommendPeers, scheduleRoundRobin } from '../../src/lib/sandbox';
describe('project lab algorithms', () => {
  it('blocks all downstream stages when the quality gate fails', () => {
    expect(pipelineResult(true).map((stage) => stage.state)).toEqual([
      'passed',
      'failed',
      'blocked',
      'blocked',
      'blocked',
      'blocked',
    ]);
    expect(pipelineResult(false).every((stage) => stage.state === 'passed')).toBe(true);
  });
  it('preserves CPU work and fairness for one-unit quantum', () => {
    const slices = scheduleRoundRobin([5, 3, 7], 1);
    expect(slices.slice(0, 3).map((slice) => slice.process)).toEqual([0, 1, 2]);
    expect(slices.at(-1)?.end).toBe(15);
    for (const [process, total] of [5, 3, 7].entries())
      expect(
        slices.filter((s) => s.process === process).reduce((sum, s) => sum + s.end - s.start, 0),
      ).toBe(total);
  });
  it('rejects invalid scheduling inputs', () => {
    expect(scheduleRoundRobin([1, 2], 0)).toEqual([]);
    expect(scheduleRoundRobin([NaN], 2)).toEqual([]);
  });
  it('returns no recommendations when no interests are selected', () => {
    expect(recommendPeers([])).toEqual([]);
  });
  it('ranks overlap and ignores repeated interests', () => {
    expect(recommendPeers(['Docker', 'Linux', 'Python'])[0]?.name).toBe('Sara');
    expect(recommendPeers(['Python', 'Python'])).toEqual(recommendPeers(['Python']));
  });
});
