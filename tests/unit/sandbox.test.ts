import { describe, expect, it } from 'vitest';
import {
  pipelineResult,
  recommendPeers,
  scheduleRoundRobin,
  scheduleProcesses,
  scheduleMetrics,
  simulatePipeline,
  portfolioCommand,
  classifySample,
} from '../../src/lib/sandbox';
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

describe('expanded playground simulations', () => {
  it('compares scheduling order and calculates waiting and turnaround', () => {
    const fcfs = scheduleProcesses([5, 3, 7], 'fcfs');
    const sjf = scheduleProcesses([5, 3, 7], 'sjf');
    expect(fcfs.map((s) => s.process)).toEqual([0, 1, 2]);
    expect(sjf.map((s) => s.process)).toEqual([1, 0, 2]);
    expect(scheduleMetrics([5, 3, 7], sjf).map((m) => m.waiting)).toEqual([3, 0, 8]);
    expect(scheduleMetrics([5, 3, 7], fcfs).map((m) => m.turnaround)).toEqual([5, 8, 15]);
  });
  it('distinguishes a failed health check from a blocked deployment', () => {
    expect(simulatePipeline('health').map((s) => s.state)).toEqual([
      'passed',
      'passed',
      'passed',
      'passed',
      'passed',
      'failed',
    ]);
    expect(simulatePipeline('tests')).toEqual(pipelineResult(true));
  });
  it('keeps terminal input to a fixed command list', () => {
    expect(portfolioCommand(' HELP ')).toContain('Commands:');
    expect(portfolioCommand('rm -rf /')).toContain('Unknown command');
    expect(portfolioCommand('clear')).toBe('');
    expect(portfolioCommand('research')).toContain('Unknown command');
    expect(portfolioCommand('help')).not.toContain('research');
    expect(portfolioCommand('projects --devops')).toContain(
      '/projects/end-to-end-devops-pipeline/',
    );
    expect(portfolioCommand('achievements')).not.toContain('/research/');
  });
  it('counts only known words in the illustrative classifier', () => {
    expect(classifySample('Helpful, easy, but slow')).toEqual({
      positive: 2,
      negative: 1,
      label: 'Positive',
    });
    expect(classifySample('unknown')).toEqual({ positive: 0, negative: 0, label: 'Neutral' });
  });
});

describe('scheduling with arrivals', () => {
  it('includes idle gaps and uses arrival times in metrics', () => {
    const slices = scheduleProcesses([3, 2, 1], 'fcfs', 2, [2, 3, 9]);
    expect(slices).toEqual([
      { process: -1, start: 0, end: 2 },
      { process: 0, start: 2, end: 5 },
      { process: 1, start: 5, end: 7 },
      { process: -1, start: 7, end: 9 },
      { process: 2, start: 9, end: 10 },
    ]);
    expect(scheduleMetrics([3, 2, 1], slices, [2, 3, 9]).map((m) => m.waiting)).toEqual([0, 2, 0]);
  });
  it('admits arrivals before requeueing a round-robin process', () => {
    expect(scheduleProcesses([4, 1], 'rr', 2, [0, 1]).map((s) => s.process)).toEqual([0, 1, 0]);
    expect(scheduleProcesses([1], 'fcfs', 2, [-1])).toEqual([]);
  });
});
