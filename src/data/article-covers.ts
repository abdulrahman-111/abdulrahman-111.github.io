export type CoverTone = 'accent' | 'blue' | 'violet' | 'award';

export interface ArticleCoverSpec {
  eyebrow: string;
  shortTitle: readonly [string] | readonly [string, string];
  tone: CoverTone;
  svg: string;
}

const each = (n: number, draw: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => draw(i)).join('');

const dot = (x: number, y: number, r = 11, fill = 'currentColor', cls = '') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="none"${cls ? ` class="${cls}"` : ''}/>`;

const wire = (d: string, width = 7, stroke = 'currentColor', cls = '') =>
  `<path d="${d}" stroke="${stroke}" stroke-width="${width}" fill="none"${cls ? ` class="${cls}"` : ''}/>`;

const box = (
  x: number,
  y: number,
  w: number,
  h: number,
  r = 16,
  fill = 'var(--color-console-bg-deep)',
  stroke = 'currentColor',
  cls = '',
) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="4"${cls ? ` class="${cls}"` : ''}/>`;

const label = (x: number, y: number, word: string, size = 34, fill = 'var(--color-console-text)') =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="${fill}" stroke="none" font-family="var(--font-mono)" font-weight="700" font-size="${size}">${word}</text>`;

const terminalArt = (cmd: string, out: string) =>
  box(51, 89, 400, 320, 26, 'var(--color-console-bg-deep)') +
  wire('M51 154h400', 3, 'var(--color-console-border)') +
  each(3, (i) => dot(90 + 31 * i, 122, 8, i === 0 ? 'var(--color-console-gold)' : 'currentColor')) +
  label(245, 245, cmd, 39) +
  label(218, 328, out, 33, 'currentColor') +
  `<rect x="330" y="298" width="18" height="36" rx="3" fill="currentColor" stroke="none" class="anim-blink"/>`;

const stackLayer = (y: number, color: string, cls = '') =>
  `<g transform="translate(250 ${y})"${cls ? ` class="${cls}"` : ''}><path d="M-185 0L0 88 185 0V16L0 104 -185 16Z" fill="${color}" stroke="none" opacity="0.88"/><path d="M-185 0L0 -88 185 0 0 88Z" fill="var(--color-console-panel)" stroke="${color}" stroke-width="4.5"/></g>`;

const clockFace = (x: number, y: number, angle: number, handCls: string) =>
  `<g transform="translate(${x} ${y})"><circle r="112" fill="var(--color-console-panel)" stroke="currentColor" stroke-width="7"/>${each(12, (i) => `<path d="M0 -84v-10" stroke="currentColor" stroke-width="5" transform="rotate(${i * 30})"/>`)}<g class="${handCls}">${wire('M0 0v-62', 9, 'currentColor')}</g><g transform="rotate(${angle})">${wire('M0 0v-76', 7, 'var(--color-console-text)')}</g>${dot(0, 0, 10, 'var(--color-console-text)')}</g>`;

export const articleCovers: Record<string, ArticleCoverSpec> = {
  'rv32i-01-single-cycle-datapath': {
    eyebrow: 'RV32I / 01',
    shortTitle: ['Datapath'],
    tone: 'accent',
    svg:
      wire('M128 32v112m244-112v112M250 351v118M30 260h100', 7, 'currentColor') +
      wire('M128 32v112', 7, 'var(--color-console-text)', 'anim-flow') +
      wire('M372 32v112', 7, 'var(--color-console-text)', 'anim-flow anim-delay-1') +
      wire('M250 351v118', 7, 'var(--color-console-text)', 'anim-flow anim-delay-2') +
      `<path d="M65 100H195L250 169 305 100H435L346 360H154Z" stroke="currentColor" stroke-width="7" fill="var(--color-console-panel)"/>` +
      wire('M209 261h82M250 220v82', 14, 'currentColor', 'anim-pulse') +
      dot(128, 31, 11, 'currentColor', 'anim-pulse') +
      dot(372, 31, 11, 'currentColor', 'anim-pulse anim-delay-1') +
      dot(250, 465, 11, 'currentColor', 'anim-pulse anim-delay-2'),
  },
  'rv32i-02-single-cycle-memory': {
    eyebrow: 'RV32I / 02',
    shortTitle: ['Byte', 'writes'],
    tone: 'violet',
    svg:
      stackLayer(343, 'var(--color-console-muted)', 'anim-float anim-delay-2') +
      stackLayer(257, 'var(--color-console-blue)', 'anim-float anim-delay-1') +
      stackLayer(171, 'currentColor', 'anim-float') +
      each(
        4,
        (i) =>
          box(
            42 + 105 * i,
            56,
            97,
            76,
            10,
            i === 2 ? 'currentColor' : 'var(--color-console-bg-deep)',
            'currentColor',
            i === 2 ? 'anim-pulse' : '',
          ) +
          label(
            90 + 105 * i,
            107,
            ['A1', 'B2', 'FF', 'D4'][i]!,
            36,
            i === 2 ? 'var(--color-console-bg-deep)' : 'var(--color-console-text)',
          ),
      ),
  },
  'rv32i-03-pipeline-registers': {
    eyebrow: 'RV32I / 03',
    shortTitle: ['Five', 'stages'],
    tone: 'blue',
    svg: each(
      5,
      (i) =>
        box(21 + i * 93, 55, 82, 389, 13, 'var(--color-console-panel)', 'currentColor') +
        label(62 + i * 93, 110, ['IF', 'ID', 'EX', 'M', 'WB'][i]!, 30) +
        each(5, (j) =>
          box(
            32 + 93 * i,
            144 + j * 58,
            60,
            44,
            6,
            i === j ? 'currentColor' : 'var(--color-console-bg-deep)',
            'var(--color-console-border)',
            i === j ? `anim-step-${i + 1}` : '',
          ),
        ),
    ),
  },
  'rv32i-04-hazards-and-debugging': {
    eyebrow: 'RV32I / 04',
    shortTitle: ['Pipeline', 'hazards'],
    tone: 'award',
    svg:
      wire('M80 47v116Q80 266 186 266H319Q418 266 418 365v83M80 162V453', 14, 'currentColor') +
      wire(
        'M80 47v116Q80 266 186 266H319Q418 266 418 365v83',
        8,
        'var(--color-console-text)',
        'anim-flow',
      ) +
      dot(80, 47, 20, 'currentColor') +
      dot(80, 162, 20, 'currentColor', 'anim-pulse') +
      dot(80, 450, 20, 'currentColor') +
      dot(418, 450, 20, 'currentColor', 'anim-pulse anim-delay-1') +
      wire('M370 58l86 86m0-86-86 86', 16, 'var(--color-console-gold)', 'anim-pulse') +
      label(199, 415, 'BEQ', 52),
  },
  'rv32i-05-verilog': {
    eyebrow: 'RV32I / 05',
    shortTitle: ['Verilog'],
    tone: 'accent',
    svg:
      each(
        4,
        (i) =>
          wire(
            `M30 ${100 + i * 95}h70v-52h78v52h78v-52h78v52h120`,
            6,
            i === 2 ? 'var(--color-console-text)' : 'currentColor',
          ) +
          wire(
            `M30 ${100 + i * 95}h70v-52h78v52h78v-52h78v52h120`,
            6,
            i === 2 ? 'currentColor' : 'var(--color-console-text)',
            `anim-flow anim-delay-${i % 3}`,
          ),
      ) +
      `<rect x="238" y="20" width="114" height="405" rx="12" fill="color-mix(in srgb, var(--color-console-accent) 14%, transparent)" stroke="currentColor" stroke-width="3" class="anim-scan"/>`,
  },
  'rv32i-06-soc': {
    eyebrow: 'C7 SOC / 06',
    shortTitle: ['Memory', '& devices'],
    tone: 'accent',
    svg:
      box(135, 129, 230, 210, 22, 'var(--color-console-panel)') +
      label(250, 252, 'SoC', 64) +
      each(
        4,
        (i) =>
          wire(`M${175 + i * 50} 129V60M${175 + i * 50} 339V410`, 6, 'currentColor') +
          wire(
            `M${175 + i * 50} 129V60`,
            6,
            'var(--color-console-text)',
            `anim-flow anim-delay-${i % 3}`,
          ) +
          dot(175 + i * 50, 54, 9, 'currentColor', `anim-pulse anim-delay-${i % 3}`) +
          dot(175 + i * 50, 421, 9, 'currentColor'),
      ) +
      wire('M48 234H135M365 234H452', 7, 'currentColor', 'anim-flow'),
  },
  'rv32i-07-boot': {
    eyebrow: 'C7 SOC / 07',
    shortTitle: ['Kernel', 'boot'],
    tone: 'accent',
    svg: terminalArt('C7> boot', 'PASS'),
  },
  'rv32i-08-traps': {
    eyebrow: 'MINIOS / 08',
    shortTitle: ['Timer', 'interrupts'],
    tone: 'violet',
    svg:
      clockFace(237, 222, 114, 'anim-spin') +
      wire('M66 422H174L204 347L255 469L284 422H442', 8, 'var(--color-console-gold)') +
      wire('M66 422H174L204 347L255 469L284 422H442', 8, 'var(--color-console-text)', 'anim-flow'),
  },
  'scheduling-toward-a-minios': {
    eyebrow: 'MINIOS / 09',
    shortTitle: ['Scheduling'],
    tone: 'violet',
    svg:
      clockFace(245, 179, 256, 'anim-spin-slow') +
      each(
        4,
        (i) =>
          `<g class="anim-step-${i + 1}">` +
          box(
            48 + 101 * i,
            340,
            92,
            89,
            15,
            i === 0 ? 'currentColor' : 'var(--color-console-panel)',
            'currentColor',
          ) +
          label(
            94 + 101 * i,
            398,
            `P${i}`,
            36,
            i === 0 ? 'var(--color-console-bg-deep)' : 'var(--color-console-text)',
          ) +
          `</g>`,
      ),
  },
  'rv32i-10-system-tests': {
    eyebrow: 'MINIOS / 10',
    shortTitle: ['System', 'tests'],
    tone: 'blue',
    svg: each(
      3,
      (i) =>
        box(50, 46 + i * 142, 400, 112, 18, 'var(--color-console-panel)') +
        wire(
          `M83 ${102 + 142 * i}l20 20 38-43`,
          10,
          'var(--color-console-accent)',
          `anim-pulse anim-delay-${i}`,
        ) +
        label(295, 117 + 142 * i, ['IRQ', 'FIFO', 'UART'][i]!, 48),
    ),
  },
  'tcp-field-notes-01-two-clocks': {
    eyebrow: 'TCP FIELD NOTES / 01',
    shortTitle: ['Two', 'clocks'],
    tone: 'blue',
    svg: clockFace(162, 170, 46, 'anim-spin') + clockFace(338, 332, 149, 'anim-spin-slow'),
  },
  'tcp-field-notes-02-loss-or-backpressure': {
    eyebrow: 'TCP FIELD NOTES / 02',
    shortTitle: ['TCP loss', 'or a stall?'],
    tone: 'violet',
    svg:
      wire('M74 26v448M427 26v448', 6, 'currentColor') +
      each(
        5,
        (i) =>
          `<g transform="translate(${i % 2 ? 501 : 0} ${50 + 80 * i}) scale(${i % 2 ? -1 : 1} 1)">` +
          (i === 2
            ? wire(
                'M74 0l154 24m21-18 38 38m0-38-38 38',
                9,
                'var(--color-console-gold)',
                'anim-pulse',
              )
            : wire('M74 0l347 55-38-29m38 29-42 13', 7, 'currentColor') +
              wire(
                'M74 0l347 55',
                7,
                'var(--color-console-text)',
                `anim-flow anim-delay-${i % 3}`,
              )) +
          `</g>`,
      ),
  },
  'tcp-field-notes-03-packet-identity': {
    eyebrow: 'TCP FIELD NOTES / 03',
    shortTitle: ['Packet', 'identity'],
    tone: 'accent',
    svg:
      wire('M250 124v115H93v99m157-99h157v99M250 239v99', 6, 'currentColor') +
      wire('M250 124v115H93v99m157-99h157v99', 6, 'var(--color-console-text)', 'anim-flow') +
      box(55, 52, 390, 93, 16, 'var(--color-console-panel)') +
      label(250, 114, 'IPv4', 46) +
      each(
        3,
        (i) =>
          box(
            26 + i * 157,
            330,
            134,
            110,
            16,
            'var(--color-console-panel)',
            'currentColor',
            `anim-step-${i + 1}`,
          ) + label(93 + i * 157, 400, `0${i + 1}`, 44),
      ),
  },
  'from-terraform-to-gitops': {
    eyebrow: 'DEVOPS',
    shortTitle: ['Terraform', 'to GitOps'],
    tone: 'blue',
    svg:
      stackLayer(348, 'var(--color-console-muted)', 'anim-float anim-delay-2') +
      stackLayer(275, 'var(--color-console-accent)', 'anim-float anim-delay-1') +
      stackLayer(202, 'currentColor', 'anim-float') +
      wire(
        'M175 95v104l76 39 76-39V95m-76 143V135L175 95l76-39 76 39-76 40',
        9,
        'var(--color-console-text)',
        'anim-pulse',
      ),
  },
  'building-a-unix-shell-in-stages': {
    eyebrow: 'SYSTEMS / C',
    shortTitle: ['Unix', 'shell'],
    tone: 'accent',
    svg: terminalArt('$ echo hi', 'hi'),
  },
  'from-mycat-to-my-own-shell': {
    eyebrow: 'LINUX / C',
    shortTitle: ['From mycat', 'to a shell'],
    tone: 'blue',
    svg:
      box(64, 35, 228, 298, 20, 'var(--color-console-panel)') +
      each(5, (i) => wire(`M105 ${86 + i * 46}h139`, 6, 'currentColor', 'anim-flow')) +
      box(150, 196, 305, 245, 20, 'var(--color-console-bg-deep)') +
      wire('M217 260l63 58-63 58m83-1h85', 13, 'var(--color-console-accent)', 'anim-blink'),
  },
  'my-first-linux-utility': {
    eyebrow: 'LINUX / C',
    shortTitle: ['File I/O'],
    tone: 'accent',
    svg:
      stackLayer(346, 'var(--color-console-muted)', 'anim-float anim-delay-1') +
      stackLayer(285, 'currentColor', 'anim-float') +
      box(147, 39, 206, 265, 16, 'var(--color-console-panel)') +
      each(4, (i) => wire(`M187 ${90 + i * 46}h124`, 7, 'currentColor')) +
      wire('M250 310v121l-49-49m49 49 49-49', 10, 'var(--color-console-text)', 'anim-float'),
  },
  'my-journey-learning-bash-scripting': {
    eyebrow: 'LINUX / CLI',
    shortTitle: ['Bash', 'scripting'],
    tone: 'accent',
    svg: terminalArt('#!/bin/bash', './run.sh'),
  },
  'my-simple-guide-to-git-and-github': {
    eyebrow: 'VERSION CONTROL',
    shortTitle: ['Git &', 'GitHub'],
    tone: 'blue',
    svg:
      `<path d="M250 30 470 250 250 470 30 250Z" fill="var(--color-console-panel)" stroke="currentColor" stroke-width="6"/>` +
      wire('M151 132l184 184M238 219v137', 16, 'currentColor') +
      wire('M151 132l184 184', 8, 'var(--color-console-text)', 'anim-flow') +
      dot(238, 219, 24, 'var(--color-console-accent)', 'anim-pulse') +
      dot(238, 353, 24, 'currentColor') +
      dot(335, 316, 24, 'var(--color-console-text)', 'anim-pulse anim-delay-1'),
  },
  'warsha-search-and-recommendations': {
    eyebrow: 'MACHINE LEARNING',
    shortTitle: ['Warsha', 'search'],
    tone: 'violet',
    svg:
      wire('M203 80v63H91v75m112-75h112v75M91 218v76H49v78m42-78h64v78', 6, 'currentColor') +
      wire('M203 80v63H91v75M91 218v76H49v78', 6, 'var(--color-console-text)', 'anim-flow') +
      [
        [203, 80],
        [91, 218],
        [315, 218],
        [49, 372],
        [155, 372],
      ]
        .map(([x, y], i) => dot(x!, y!, 18, 'currentColor', `anim-pulse anim-delay-${i % 3}`))
        .join('') +
      `<g class="anim-float">` +
      wire('M359 342l92 91', 24, 'var(--color-console-text)') +
      `<circle cx="290" cy="273" r="98" stroke="var(--color-console-text)" stroke-width="12" fill="none"/></g>`,
  },
  'cityfix-solvethe17-hackathon-journey': {
    eyebrow: 'SOLVETHE17 / 1ST PLACE',
    shortTitle: ['CityFix'],
    tone: 'award',
    svg:
      each(
        4,
        (i) =>
          box(
            38 + 107 * i,
            [262, 181, 99, 220][i]!,
            104,
            [180, 261, 343, 222][i]!,
            6,
            'var(--color-console-panel)',
            'var(--color-console-border)',
          ) +
          each(i === 2 ? 6 : 3, (j) =>
            wire(`M${69 + 107 * i} ${[262, 181, 99, 220][i]! + 45 + 42 * j}h41`, 8, 'currentColor'),
          ),
      ) +
      `<g class="anim-float"><path d="M145 239Q48 145 48 118A97 97 0 1 1 242 118Q242 145 145 239Z" fill="currentColor" stroke="none"/>${dot(145, 113, 35, 'var(--color-console-bg-deep)', 'anim-pulse')}</g>`,
  },
  'designing-a-real-time-multi-model-smart-attendance-pipeline': {
    eyebrow: 'COMPUTER VISION',
    shortTitle: ['Smart', 'attendance'],
    tone: 'violet',
    svg:
      wire(
        'M56 168V56h112M332 56h112v112M56 332v112h112M444 332v112H332',
        12,
        'currentColor',
        'anim-pulse',
      ) +
      wire('M63 251Q250-25 437 251 250 527 63 251Z', 8, 'var(--color-console-text)') +
      dot(250, 251, 82, 'currentColor') +
      dot(250, 251, 46, 'var(--color-console-bg-deep)', 'anim-pulse') +
      dot(274, 223, 15, 'var(--color-console-text)') +
      `<line x1="80" y1="251" x2="420" y2="251" stroke="var(--color-console-accent)" stroke-width="5" class="anim-scan"/>`,
  },
};
