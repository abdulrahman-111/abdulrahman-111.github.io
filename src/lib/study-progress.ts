const prefix = 'cpu-course:';
const memory = new Map<string, string | null>();
let persistent = true;
export function readStudy(key: string) {
  if (persistent) {
    try {
      return localStorage.getItem(prefix + key);
    } catch {
      persistent = false;
    }
  }
  return memory.get(key) ?? null;
}
export function writeStudy(key: string, value: string | null) {
  memory.set(key, value);
  if (!persistent) return;
  try {
    if (value === null) localStorage.removeItem(prefix + key);
    else localStorage.setItem(prefix + key, value);
  } catch {
    persistent = false;
  }
}
export function storageStatus() {
  return persistent ? 'Saved in this browser' : 'Storage unavailable · This page only';
}
export function bindCompletion(box: HTMLInputElement, refresh: () => void) {
  const sync = () => {
    box.checked = readStudy(box.value) === 'done';
    refresh();
  };
  box.checked = readStudy(box.value) === 'done';
  box.onchange = () => {
    writeStudy(box.value, box.checked ? 'done' : null);
    refresh();
  };
  window.addEventListener('storage', sync);
  window.addEventListener('pageshow', sync);
}
