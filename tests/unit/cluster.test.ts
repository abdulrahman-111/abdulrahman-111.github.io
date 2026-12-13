import { describe, expect, it } from 'vitest';
import { simulateCluster } from '../../src/lib/cluster';

const base = {
  replicas: 3,
  failed: false,
  traffic: 90,
  strategy: 'round-robin' as const,
  deployed: true,
};
describe('cluster simulation', () => {
  it('places replicas across nodes and distributes round-robin traffic', () => {
    const result = simulateCluster(base);
    expect(result.nodes.map((node) => node.pods.length)).toEqual([2, 1]);
    expect(result.nodes.map((node) => node.requests)).toEqual([60, 30]);
    expect(result.served).toBe(90);
  });
  it('reschedules after failure and recovers with capacity restored', () => {
    const failed = simulateCluster({ ...base, failed: true });
    expect(failed.nodes[1]?.pods).toHaveLength(0);
    expect(failed.dropped).toBe(30);
    expect(simulateCluster(base).dropped).toBe(0);
  });
  it('balances node load and handles an absent deployment', () => {
    const balanced = simulateCluster({ ...base, strategy: 'least-loaded' });
    expect(balanced.nodes.map((node) => node.requests)).toEqual([45, 45]);
    expect(simulateCluster({ ...base, deployed: false }).dropped).toBe(90);
  });
});
