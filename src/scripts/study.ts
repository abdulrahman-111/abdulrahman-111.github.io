import { key, tasks, readStudy, saveStudy } from '../lib/study';
const data = readStudy();
if (data?.started && tasks[data.results.length] && location.pathname !== '/assessment/') {
  const task = tasks[data.results.length]!;
  const bar = document.createElement('aside');
  bar.className = 'study-bar';
  bar.setAttribute('aria-label', 'Current study task');
  const prompt = document.createElement('span');
  prompt.textContent = task;
  bar.append(prompt);
  for (const label of ['Done', 'Skip', 'Leave']) {
    const button = document.createElement('button');
    button.textContent = label;
    button.onclick = () => {
      if (label === 'Leave') sessionStorage.removeItem(key);
      else {
        data.results.push({
          task,
          completed: label === 'Done',
          seconds: Math.round((Date.now() - data.started) / 1000),
        });
        data.started = 0;
        saveStudy(data);
      }
      location.assign('/assessment/');
    };
    bar.append(button);
  }
  document.body.append(bar);
  const active = () => readStudy()?.started === data.started && data.started !== 0;
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) location.reload();
  });
  const sample = { page: location.pathname, inp: 0 };
  void import('web-vitals').then(({ onINP }) => {
    onINP(
      ({ value }) => {
        if (!active()) return;
        sample.inp = Math.round(value);
        if (!data.timings.includes(sample)) data.timings.push(sample);
        saveStudy(data);
      },
      { reportAllChanges: true },
    );
  });
}
