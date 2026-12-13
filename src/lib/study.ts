export const key = 'portfolio-study-v1';
export const tasks = [
  'Find my hackathon result and identify my contribution.',
  'Recover a simulated release after its health check fails.',
  'Find the résumé for a cloud engineering role.',
  'Trace an image tag to Kubernetes and download the editable diagram.',
];
export interface Study {
  started: number;
  results: { task: string; completed: boolean; seconds: number }[];
  timings: { page: string; inp: number }[];
}
export function readStudy(): Study | null {
  try {
    return JSON.parse(sessionStorage.getItem(key) ?? 'null') as Study | null;
  } catch {
    return null;
  }
}
export function saveStudy(data: Study) {
  try {
    sessionStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}
