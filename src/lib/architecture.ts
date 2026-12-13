import type { Blueprint, Position } from '../data/architecture';
const xml = (s: string) =>
  s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const tones = ['#79d2ff', '#baadff', '#5defcb'];
const ink = ['#095a8b', '#6436a4', '#086750'];
const col = (id: Position) => id.charCodeAt(0) - 97;
const x = (id: Position) => 40 + 420 * col(id);
const y = (id: Position) => 202 + 156 * (Number(id[1]) - 1);
const keys = (g: Blueprint) => Object.keys(g.nodes) as Position[];
export function connections(g: Blueprint) {
  return g.edges.map(([a, b, label]) => ({
    source: g.nodes[a]![0],
    target: g.nodes[b]![0],
    label,
  }));
}
export function svg(g: Blueprint) {
  const lines = connections(g)
    .map(({ source, target, label }) => source + ' → ' + target + ' (' + label + ').')
    .join(' ');
  const heading = g.columns
    .map(
      (name, i) =>
        `<text x="${40 + 420 * i}" y="115" fill="${tones[i]}" class="cap">0${i + 1} / ${xml(name.toUpperCase())}</text>`,
    )
    .join('');
  const boxes = keys(g)
    .map((id) => {
      const [title, detail] = g.nodes[id]!;
      const color = tones[col(id)];
      return `<g transform="translate(${x(id)},${y(id) - 53})">
 <rect width="280" height="106" rx="14" fill="#11263f" stroke="${color}" stroke-opacity=".62" stroke-width="1.5"/>
 <path d="M0 34V72" stroke="${color}" stroke-width="5" stroke-linecap="round"/>
 <text x="20" y="44" fill="#f3f8ff" font-size="21" font-weight="700">${xml(title)}</text>
 <text x="20" y="75" fill="#bed2e8" font-size="17">${xml(detail)}</text></g>`;
    })
    .join('');
  const routes = g.edges
    .map(([a, b, label]) => {
      const left = x(a) + 280,
        right = x(b),
        mid = (left + right) / 2;
      const from = y(a) + Math.sign(y(b) - y(a)) * 30,
        to = y(b) + Math.sign(y(a) - y(b)) * 30;
      const center = (from + to) / 2;
      return `<path d="M${left} ${from} C${mid + 20} ${from},${mid - 20} ${to},${right - 6} ${to}" stroke="#91accd" stroke-width="2.5" fill="none" marker-end="url(#arrow)"/>
 <circle cx="${left}" cy="${from}" fill="${tones[col(a)]}" r="4"/>
 <g transform="translate(${mid} ${center})"><rect x="-54" y="-14" width="108" height="28" rx="8" fill="#0a172b" stroke="#374f6c"/><text text-anchor="middle" y="5" fill="#ecf4ff" font-size="16">${xml(label)}</text></g>`;
    })
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="650" viewBox="0 0 1200 650" font-family="Arial, sans-serif">
 <title>${xml(g.title + ' — ' + g.scope)}</title><desc>${xml(lines + ' ' + g.note)}</desc>
 <defs><pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="10" cy="10" r="1" fill="#24384e"/></pattern>
 <marker id="arrow" markerWidth="6" markerHeight="6" orient="auto" refX="4" refY="3"><path d="M0 0L6 3L0 6Z" fill="#91accd"/></marker>
 <style>.cap{font: bold 15px monospace;letter-spacing:1px}</style></defs>
 <rect width="1200" height="650" fill="#0a172b"/><path d="M0 78h1200v514H0z" fill="url(#grid)"/>
 <text x="40" y="49" font-size="30" font-weight="700" fill="white">${xml(g.title)}</text>
 <text x="1160" y="46" text-anchor="end" fill="#b7cde9" font-size="18">${xml(g.scope)}</text>
 <path d="M40 76H1160M40 593H1160" stroke="#36516a"/>
 ${heading}${boxes}${routes}
 <text x="40" y="629" font-size="17" fill="#c7dbf1">${xml(g.note)}</text></svg>`;
}

function page(id: string, g: Blueprint) {
  const vertex = (
    key: string,
    value: string,
    left: number,
    top: number,
    w: number,
    h: number,
    style: string,
  ) =>
    `<mxCell id="${key}" value="${xml(value).replaceAll('\n', '&#xa;')}" vertex="1" parent="1" style="${style}"><mxGeometry x="${left}" y="${top}" width="${w}" height="${h}" as="geometry"/></mxCell>`;
  const text =
    'text;html=0;align=left;verticalAlign=middle;whiteSpace=wrap;strokeColor=none;fillColor=none;fontColor=#12243d;';
  const cells = [
    vertex('title', g.title, 40, 14, 640, 50, text + 'fontSize=28;fontStyle=1;'),
    vertex('scope', g.scope, 680, 14, 480, 50, text + 'align=right;fontSize=17;'),
    vertex('note', g.note, 40, 594, 1120, 48, text + 'fontSize=16;'),
  ];
  g.columns.forEach((name, i) =>
    cells.push(
      vertex(
        'col' + i,
        '0' + (i + 1) + ' / ' + name.toUpperCase(),
        40 + i * 420,
        90,
        280,
        34,
        text + 'fontSize=15;fontStyle=1;fontColor=' + ink[i] + ';',
      ),
    ),
  );
  for (const key of keys(g)) {
    const i = col(key);
    cells.push(
      vertex(
        key,
        g.nodes[key]!.join('\n'),
        x(key),
        y(key) - 53,
        280,
        106,
        `rounded=1;arcSize=14;whiteSpace=wrap;html=0;fontSize=17;spacing=7;strokeWidth=2;strokeColor=${ink[i]};fontColor=#12243d;fillColor=${['#e7f5ff', '#f0ecff', '#dffaf4'][i]};`,
      ),
    );
  }
  g.edges.forEach(([a, b, label], i) => {
    const delta = Math.sign(y(b) - y(a)) * 0.3;
    cells.push(
      `<mxCell id="edge${i}" value="${xml(label)}" source="${a}" target="${b}" edge="1" parent="1" style="edgeStyle=orthogonalEdgeStyle;rounded=1;exitX=1;exitY=${0.5 + delta};entryX=0;entryY=${0.5 - delta};strokeWidth=2;strokeColor=#4b637d;endArrow=block;endFill=1;labelBackgroundColor=#ffffff;fontColor=#183556;fontSize=14;"><mxGeometry relative="1" as="geometry"/></mxCell>`,
    );
  });
  return `<diagram id="${id}" name="${xml(g.title)}"><mxGraphModel grid="1" gridSize="10" page="1" pageScale="1" pageWidth="1200" pageHeight="650" background="#ffffff"><root><mxCell id="0"/><mxCell id="1" parent="0"/>${cells.join('')}</root></mxGraphModel></diagram>`;
}
export function drawio(graphs: Record<string, Blueprint>) {
  return (
    '<mxfile host="app.diagrams.net" compressed="false">' +
    Object.entries(graphs)
      .map(([id, g]) => page(id, g))
      .join('') +
    '</mxfile>'
  );
}
