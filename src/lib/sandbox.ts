export const pipelineStages = ['Commit', 'Tests', 'Image', 'GitOps', 'Deploy', 'Healthy'] as const;
export function pipelineResult(failTests: boolean) {
  return pipelineStages.map((name, index) => ({
    name,
    state: failTests ? (index === 1 ? 'failed' : index > 1 ? 'blocked' : 'passed') : 'passed',
  }));
}
export function scheduleRoundRobin(bursts: number[], quantum: number) {
  if (
    !Number.isInteger(quantum) ||
    quantum < 1 ||
    quantum > 8 ||
    bursts.some((n) => !Number.isInteger(n) || n < 1 || n > 20)
  )
    return [];
  const remaining = [...bursts];
  const slices: { process: number; start: number; end: number }[] = [];
  let time = 0;
  while (remaining.some((n) => n > 0)) {
    remaining.forEach((left, process) => {
      if (!left) return;
      const duration = Math.min(left, quantum);
      slices.push({ process, start: time, end: time + duration });
      time += duration;
      remaining[process] = left - duration;
    });
  }
  return slices;
}
const people = [
  { name: 'Mina', skills: ['Python', 'ML', 'SQL'] },
  { name: 'Sara', skills: ['Docker', 'Linux', 'Python'] },
  { name: 'Omar', skills: ['React', 'SQL', 'TypeScript'] },
  { name: 'Nour', skills: ['ML', 'Python', 'Linux'] },
];
export function recommendPeers(skills: string[]) {
  if (!skills.length) return [];
  const selected = new Set(skills);
  return people
    .map((person) => {
      const overlap = person.skills.filter((skill) => selected.has(skill)).length;
      const union = new Set([...selected, ...person.skills]).size;
      return { ...person, score: union ? overlap / union : 0 };
    })
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
    .slice(0, 3);
}
