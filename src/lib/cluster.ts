export type Strategy = 'round-robin' | 'least-loaded';
export type ClusterInput = {
  replicas: number;
  failed: boolean;
  traffic: number;
  strategy: Strategy;
  deployed: boolean;
};
export type Pod = { id: number; node: number; requests: number };

/** A deterministic teaching model, not a Kubernetes scheduler or performance forecast. */
export function simulateCluster(input: ClusterInput) {
  const replicas = Math.max(0, Math.min(8, Math.round(input.replicas)));
  const traffic = Math.max(0, Math.min(120, Math.round(input.traffic)));
  const availableNodes = input.failed ? [0] : [0, 1];
  const pods: Pod[] = input.deployed
    ? Array.from({ length: replicas }, (_, i) => ({
        id: i + 1,
        node: availableNodes[i % availableNodes.length]!,
        requests: 0,
      }))
    : [];
  // Round robin sends requests evenly; least-loaded accounts for the shared
  // capacity of a node and chooses the pod on the least busy node.
  for (let i = 0; i < traffic && pods.length; i++) {
    const pod =
      input.strategy === 'round-robin'
        ? pods[i % pods.length]!
        : pods.reduce((best, candidate) => {
            const nodeLoad = (node: number) =>
              pods.filter((p) => p.node === node).reduce((sum, p) => sum + p.requests, 0);
            return nodeLoad(candidate.node) < nodeLoad(best.node) ||
              (nodeLoad(candidate.node) === nodeLoad(best.node) &&
                candidate.requests < best.requests)
              ? candidate
              : best;
          });
    pod.requests++;
  }
  const nodes = [0, 1].map((id) => {
    const ready = id === 0 || !input.failed;
    const nodePods = pods.filter((pod) => pod.node === id);
    const requests = nodePods.reduce((sum, pod) => sum + pod.requests, 0);
    return {
      id,
      ready,
      pods: nodePods,
      requests,
      utilization: Math.min(100, Math.round((requests / 60) * 100)),
    };
  });
  const served = nodes.reduce((sum, node) => sum + Math.min(node.requests, 60), 0);
  return {
    pods,
    nodes,
    served,
    dropped: traffic - served,
    capacity: nodes.filter((node) => node.ready && node.pods.length).length * 60,
  };
}
