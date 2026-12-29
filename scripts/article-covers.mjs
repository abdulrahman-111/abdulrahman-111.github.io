// Run from the project root with node scripts/article-covers.mjs.
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { mkdir, readFile, readdir } from 'node:fs/promises';
import process from 'node:process';

const each = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
const dot = (x, y, r = 11, fill = 'currentColor') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="none"/>`;
const wire = (path, width = 7, stroke = 'currentColor') =>
  `<path d="${path}" stroke="${stroke}" stroke-width="${width}"/>`;
const box = (x, y, w, h, r = 16, fill = '#0d1728', stroke = 'currentColor') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="4"/>`;
const text = (x, y, word, size = 34, fill = 'white') =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="${fill}" font-family="monospace" font-weight="bold" font-size="${size}">${word}</text>`;
const terminal = (a, b) =>
  box(51, 89, 400, 320, 28) +
  wire('M51 155h400', 3) +
  each(3, (i) => dot(90 + 31 * i, 124, 8)) +
  text(250, 247, a, 42) +
  text(250, 330, b, 33, 'currentColor');
const stack = (y, color) =>
  `<g transform="translate(250 ${y})"><path d="M-191 0L0 92 191 0V16L0 108 -191 16Z" fill="${color}"/><path d="M-191 0L0 -92 191 0 0 92Z" fill="#121e38" stroke="${color}" stroke-width="5"/></g>`;
const clock = (x, y, angle) =>
  `<g transform="translate(${x} ${y})"><circle r="116" fill="#102145" stroke="currentColor" stroke-width="8"/>${each(12, (i) => `<path d="M0 -88v-10" stroke="currentColor" stroke-width="6" transform="rotate(${i * 30})"/>`)}${wire('M0 0v-65', 10)}<g transform="rotate(${angle})">${wire('M0 0v-79', 8, 'white')}</g>${dot(0, 0)}</g>`;
const palette = {
  accent: '#42f5c8',
  blue: '#79d2ff',
  violet: '#baadff',
  award: '#ffcc87',
};
const pages = [
  [
    'rv32i-01',
    'RV32I   /   01',
    'Datapath',
    '#0b1b30',
    palette.accent,
    wire('M128 32v112m244-112v112M250 351v118M30 260h100') +
      '<path d="M65 100H195L250 169 305 100H435L346 360H154Z" stroke="currentColor" stroke-width="7" fill="#11263f"/>' +
      wire('M209 261h82M250 220v82', 14) +
      dot(128, 31) +
      dot(372, 31) +
      dot(250, 465),
  ],
  [
    'rv32i-02',
    'RV32I   /   02',
    'Byte|writes',
    '#0b1b30',
    palette.violet,
    stack(343, '#91accd') +
      stack(257, palette.blue) +
      stack(171, palette.violet) +
      each(
        4,
        (i) =>
          box(42 + 105 * i, 56, 97, 76, 10, i === 2 ? palette.violet : '#091426') +
          text(90 + 105 * i, 107, ['A1', 'B2', 'FF', 'D4'][i], 38, i === 2 ? '#091426' : '#dbefff'),
      ),
  ],
  [
    'rv32i-03',
    'RV32I   /   03',
    'Five stages',
    '#0b1b30',
    palette.blue,
    each(
      5,
      (i) =>
        box(21 + i * 93, 55, 82, 389, 13, '#11263f') +
        text(62 + i * 93, 110, ['IF', 'ID', 'EX', 'M', 'WB'][i], 32) +
        each(5, (j) =>
          box(
            32 + 93 * i,
            144 + j * 58,
            60,
            44,
            6,
            i === j ? palette.blue : i < j ? '#273d58' : '#091426',
            'none',
          ),
        ),
    ),
  ],
  [
    'rv32i-04',
    'RV32I   /   04',
    'Pipeline|hazards',
    '#0b1b30',
    palette.award,
    wire('M80 47v116Q80 266 186 266H319Q418 266 418 365v83M80 162V453', 16) +
      dot(80, 47, 22) +
      dot(80, 162, 22) +
      dot(80, 450, 22) +
      dot(418, 450, 22) +
      wire('M370 58l86 86m0-86-86 86', 18, palette.award) +
      text(199, 415, 'BEQ', 56),
  ],
  [
    'tcp-field-notes-01',
    'TCP FIELD NOTES   /   01',
    'Two clocks',
    '#0b1b30',
    palette.blue,
    clock(162, 170, 46) + clock(338, 332, 149),
  ],
  [
    'tcp-field-notes-02',
    'TCP FIELD NOTES   /   02',
    'TCP loss|or a stall?',
    '#0b1b30',
    palette.violet,
    wire('M74 26v448M427 26v448', 6) +
      each(
        5,
        (i) =>
          `<g transform="translate(${i % 2 ? 501 : 0} ${50 + 80 * i}) scale(${i % 2 ? -1 : 1} 1)">${i === 2 ? wire('M74 0l154 24m21-18 38 38m0-38-38 38', 9, palette.award) : wire('M74 0l347 55-38-29m38 29-42 13')}</g>`,
      ),
  ],
  [
    'tcp-field-notes-03',
    'TCP FIELD NOTES   /   03',
    'Packet|identity',
    '#0b1b30',
    palette.accent,
    wire('M250 124v115H93v99m157-99h157v99M250 239v99') +
      box(55, 52, 390, 93) +
      text(250, 114, 'IPv4', 48) +
      each(3, (i) => box(26 + i * 157, 330, 134, 110) + text(93 + i * 157, 400, '0' + (i + 1), 45)),
  ],
  [
    'from-terraform',
    'DEVOPS',
    'Terraform|to GitOps',
    '#0b1b30',
    palette.blue,
    stack(348, '#91accd') +
      stack(275, palette.accent) +
      stack(202, palette.blue) +
      wire('M175 95v104l76 39 76-39V95m-76 143V135L175 95l76-39 76 39-76 40', 10, '#dbefff'),
  ],
  [
    'building-a-unix',
    'SYSTEMS   /   C',
    'Unix shell',
    '#0b1b30',
    palette.accent,
    terminal('$ echo hi', 'hi'),
  ],
  [
    'from-mycat',
    'LINUX   /   C',
    'From mycat|to a shell',
    '#0b1b30',
    palette.blue,
    box(64, 35, 228, 298) +
      each(5, (i) => wire('M105 ' + (86 + i * 46) + 'h139', 6)) +
      box(150, 196, 305, 245) +
      wire('M217 260l63 58-63 58m83-1h85', 14),
  ],
  [
    'my-first',
    'LINUX   /   C',
    'File I/O',
    '#0b1b30',
    palette.accent,
    stack(346, '#91accd') +
      stack(285, palette.accent) +
      box(147, 39, 206, 265) +
      each(4, (i) => wire('M187 ' + (90 + i * 46) + 'h124', 8)) +
      wire('M250 310v121l-49-49m49 49 49-49', 10, '#dbefff'),
  ],
  [
    'my-journey',
    'LINUX   /   CLI',
    'Bash|scripting',
    '#0b1b30',
    palette.accent,
    terminal('#!/bin/bash', '$ ./run.sh'),
  ],
  [
    'my-simple',
    'VERSION CONTROL',
    'Git &amp;|GitHub',
    '#0b1b30',
    palette.blue,
    '<path d="M250 30 470 250 250 470 30 250Z" fill="#11263f" stroke="currentColor" stroke-width="6"/>' +
      wire('M151 132l184 184M238 219v137', 17, palette.blue) +
      [
        [238, 219],
        [238, 353],
        [335, 316],
      ]
        .map(([x, y]) => dot(x, y, 26, palette.accent))
        .join(''),
  ],
  [
    'rv32i-05',
    'RV32I   /   05',
    'Verilog',
    '#0b1b30',
    palette.accent,
    each(4, (i) =>
      wire(
        'M30 ' + (100 + i * 95) + 'h70v-52h78v52h78v-52h78v52h120',
        6,
        i === 2 ? '#dbefff' : 'currentColor',
      ),
    ) + box(238, 20, 114, 405, 12, '#42f5c822'),
  ],
  [
    'rv32i-06',
    'C7 SOC   /   06',
    'Memory|& devices',
    '#0b1b30',
    palette.accent,
    box(135, 129, 230, 210, 22) +
      text(250, 254, 'SoC', 68) +
      each(
        4,
        (i) =>
          wire('M' + (175 + i * 50) + ' 129V60M' + (175 + i * 50) + ' 339V410') +
          dot(175 + i * 50, 54) +
          dot(175 + i * 50, 421),
      ) +
      wire('M48 234H135M365 234H452'),
  ],
  [
    'rv32i-07',
    'C7 SOC   /   07',
    'Kernel|boot',
    '#0b1b30',
    palette.accent,
    terminal('C7> boot', 'PASS'),
  ],
  [
    'rv32i-08',
    'MINIOS   /   08',
    'Timer|interrupts',
    '#0b1b30',
    palette.violet,
    clock(237, 226, 114) + wire('M66 422H174L204 347L255 469L284 422H442', 8, palette.award),
  ],
  [
    'rv32i-10',
    'MINIOS   /   10',
    'System|tests',
    '#0b1b30',
    palette.blue,
    each(
      3,
      (i) =>
        box(50, 46 + i * 142, 400, 112, 18) +
        wire('M83 ' + (102 + 142 * i) + 'l20 20 38-43', 10, palette.accent) +
        text(295, 117 + 142 * i, ['IRQ', 'FIFO', 'UART'][i], 50),
    ),
  ],
  [
    'scheduling',
    'MINIOS   /   09',
    'Scheduling',
    '#0b1b30',
    palette.violet,
    clock(245, 179, 256) +
      each(
        4,
        (i) =>
          box(48 + 101 * i, 340, 92, 89, 15, i === 0 ? palette.violet : '#11263f') +
          text(94 + 101 * i, 399, 'P' + i, 38, i ? '#dbefff' : '#091426'),
      ),
  ],
  [
    'warsha',
    'MACHINE LEARNING',
    'Warsha|search',
    '#0b1b30',
    palette.violet,
    wire('M203 80v63H91v75m112-75h112v75M91 218v76H49v78m42-78h64v78', 6) +
      [
        [203, 80],
        [91, 218],
        [315, 218],
        [49, 372],
        [155, 372],
      ]
        .map(([x, y]) => dot(x, y, 20))
        .join('') +
      wire('M359 342l92 91', 27, '#dbefff') +
      '<circle cx="290" cy="273" r="103" stroke="#dbefff" stroke-width="13"/>',
  ],
  [
    'cityfix',
    'SOLVETHE17   /   1ST PLACE',
    'CityFix',
    '#0b1b30',
    palette.award,
    each(
      4,
      (i) =>
        box(
          38 + 107 * i,
          [262, 181, 99, 220][i],
          104,
          [180, 261, 343, 222][i],
          5,
          '#11263f',
          '#273d58',
        ) +
        each(i === 2 ? 6 : 3, (j) =>
          wire('M' + (69 + 107 * i) + ' ' + ([262, 181, 99, 220][i] + 45 + 42 * j) + 'h41', 9),
        ),
    ) +
      '<path d="M145 239Q48 145 48 118A97 97 0 1 1 242 118Q242 145 145 239Z" fill="currentColor"/>' +
      dot(145, 113, 37, '#091426'),
  ],
  [
    'designing-a-real',
    'COMPUTER VISION',
    'Smart|attendance',
    '#0b1b30',
    palette.violet,
    wire('M56 168V56h112M332 56h112v112M56 332v112h112M444 332v112H332', 12) +
      wire('M63 251Q250-25 437 251 250 527 63 251Z', 8, '#dbefff') +
      dot(250, 251, 85) +
      dot(250, 251, 48, '#091426') +
      dot(274, 223, 15, '#dbefff'),
  ],
];
const dir = 'public/blog/covers';
await mkdir(dir, { recursive: true });
const posts = await readdir('src/content/blog');
const font = (
  await readFile(
    'node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2',
  )
).toString('base64');
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
});
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (const [prefix, category, title, bg, color, art] of pages) {
    if (process.argv.includes('--course') && !/^rv32i-(0[5-8]|10)|^scheduling/.test(prefix))
      continue;
    const matches = posts.filter((name) => name.startsWith(prefix));
    if (matches.length !== 1) throw new Error(prefix);
    const id = matches[0].split('.')[0];
    await page.setContent(`<style>
 @font-face{font-family:cover;src:url(data:font/woff2;base64,${font})}
 body{margin:0;background:radial-gradient(ellipse at 81% 45%,${color}2e,transparent 55%),radial-gradient(rgba(145,172,205,.18) 1.5px,transparent 1.5px) 0 0/28px 28px,linear-gradient(130deg,${bg},#080f1e);color:${color};font:700 26px cover;display:flex;align-items:center;height:100vh}
 .copy{padding-left:65px;width:560px;z-index:1}
 .label{letter-spacing:3px;font-size:23px}
 h1{margin:24px 0 32px;color:white;font-size:104px;line-height:1;letter-spacing:-5px}
 .rule{width:85px;height:7px;background:currentColor}
 svg{position:absolute;right:35px;width:505px;fill:none;stroke-linecap:round;stroke-linejoin:round}
 </style>
 <div class="copy"><div class="label">${category}</div><h1>${title.split('|').join('<br>')}</h1><div class="rule"></div></div>
 <svg viewBox="0 0 500 500">${each(7, (i) => `<circle cx="250" cy="250" r="${225 + 37 * i}" stroke="currentColor" opacity=".13" stroke-width="2"/>`)}${art}</svg>`);
    await page.evaluate(async () => {
      await globalThis.document.fonts.ready;
      const h = globalThis.document.querySelector('h1');
      h.style.whiteSpace = 'nowrap';
      while (h.scrollWidth > 560)
        h.style.fontSize = parseFloat(globalThis.getComputedStyle(h).fontSize) - 1 + 'px';
    });
    const data = await page.screenshot();
    const base = dir + '/' + id;
    await sharp(data)
      .jpeg({ quality: 92, mozjpeg: true })
      .toFile(base + '.jpg');
    for (const size of [320, 640])
      await sharp(data)
        .resize(size)
        .webp({ quality: 90 })
        .toFile(base + '-' + size + '.webp');
  }
} finally {
  await browser.close();
}
