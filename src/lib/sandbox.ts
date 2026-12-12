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

export type ScheduleSlice = { process: number; start: number; end: number };
export function scheduleProcesses(
  bursts: number[],
  algorithm: 'fcfs' | 'sjf' | 'rr',
  quantum = 2,
  arrivals = bursts.map(() => 0),
): ScheduleSlice[] {
  if (
    !bursts.length ||
    arrivals.length !== bursts.length ||
    bursts.some((n) => !Number.isInteger(n) || n < 1 || n > 20) ||
    arrivals.some((n) => !Number.isInteger(n) || n < 0 || n > 20) ||
    (algorithm === 'rr' && (!Number.isInteger(quantum) || quantum < 1 || quantum > 8))
  )
    return [];
  const remaining = [...bursts];
  const slices: ScheduleSlice[] = [];
  const queue: number[] = [];
  const admitted = new Set<number>();
  let time = 0;
  const admit = () =>
    arrivals
      .map((arrival, process) => ({ arrival, process }))
      .filter(({ arrival, process }) => arrival <= time && !admitted.has(process))
      .sort((a, b) => a.arrival - b.arrival || a.process - b.process)
      .forEach(({ process }) => {
        admitted.add(process);
        queue.push(process);
      });
  while (remaining.some((n) => n > 0)) {
    admit();
    if (!queue.length) {
      const next = Math.min(...arrivals.filter((_, i) => !admitted.has(i)));
      slices.push({ process: -1, start: time, end: next });
      time = next;
      continue;
    }
    if (algorithm === 'sjf')
      queue.sort((a, b) => remaining[a]! - remaining[b]! || arrivals[a]! - arrivals[b]! || a - b);
    const process = queue.shift()!;
    const duration =
      algorithm === 'rr' ? Math.min(remaining[process]!, quantum) : remaining[process]!;
    slices.push({ process, start: time, end: time + duration });
    time += duration;
    remaining[process]! -= duration;
    admit();
    if (remaining[process]! > 0) queue.push(process);
  }
  return slices;
}
export function scheduleMetrics(
  bursts: number[],
  slices: ScheduleSlice[],
  arrivals = bursts.map(() => 0),
) {
  if (!slices.length) return [];
  return bursts.map((burst, process) => {
    const completion = Math.max(
      ...slices.filter((slice) => slice.process === process).map((slice) => slice.end),
    );
    const turnaround = completion - arrivals[process]!;
    return { process, completion, turnaround, waiting: turnaround - burst };
  });
}
export function simulatePipeline(failure: 'none' | 'tests' | 'health') {
  return pipelineStages.map((name, index) => ({
    name,
    state:
      failure === 'tests'
        ? index === 1
          ? 'failed'
          : index > 1
            ? 'blocked'
            : 'passed'
        : failure === 'health' && index === 5
          ? 'failed'
          : 'passed',
  }));
}
export function portfolioCommand(input: string): string {
  const command = input.trim().toLowerCase();
  const responses: Record<string, string> = {
    help: 'Commands: help, whoami, about, experience, achievements, projects, projects --devops, research, contact, clear',
    whoami: 'Abdulrahman — software engineer and research assistant.',
    experience: 'Research assistant at Nile University; explore /about/#experience.',
    achievements: 'Explore research and certifications at /research/ and /certifications/.',
    'projects --devops': 'Explore the delivery pipeline at /projects/end-to-end-devops-pipeline/.',
    about: 'Abdulrahman builds software across systems, DevOps, and applied AI.',
    projects: 'Explore projects at /projects/',
    research: 'Explore research at /research/',
    contact: 'Find contact details on the home page at /#contact.',
    clear: '',
  };
  return Object.hasOwn(responses, command)
    ? responses[command]!
    : 'Unknown command. Type help to see available commands.';
}
export function classifySample(text: string) {
  const words = text.toLowerCase().match(/[a-z]+/g) ?? [];
  const positive = words.filter((word) =>
    ['good', 'great', 'helpful', 'love', 'easy'].includes(word),
  ).length;
  const negative = words.filter((word) =>
    ['bad', 'slow', 'broken', 'hate', 'difficult'].includes(word),
  ).length;
  return {
    positive,
    negative,
    label: positive > negative ? 'Positive' : negative > positive ? 'Negative' : 'Neutral',
  };
}
