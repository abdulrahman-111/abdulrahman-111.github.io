export interface Practice {
  kit: [string, string];
  term: [string, string];
  criterion: string;
  prompt: string;
  hint: string;
  choices: [string, string][];
  correct: number;
}

// The order of chapters can change without moving a question to the wrong article.
const course = '/blog/rv32i/';
export const practice: Record<string, Practice> = {
  'rv32i-01-single-cycle-datapath': {
    kit: ['Single-cycle diagrams', course + '#sc'],
    term: [
      'PC · Program counter',
      'The byte address of the instruction being fetched. In this ROM, one row holds four bytes.',
    ],
    criterion: 'I traced both register writes and checked the final values.',
    prompt:
      'The PC reads 0x14. Which ROM row should the address splitter select? Give the row in decimal.',
    hint: 'Convert the byte address to decimal first. The two lowest bits select a byte within a word.',
    correct: 1,
    choices: [
      [
        'Row 20',
        'You picked the byte address. Each ROM row holds four bytes. Which row starts at byte 20?',
      ],
      [
        'Row 5',
        '0x14 is 20 bytes. Dropping the two low bits divides by four. Row 5 starts at byte 20.',
      ],
      ['Row 4', 'Row 4 starts at 0x10. Advance one more word to reach 0x14.'],
    ],
  },
  'rv32i-02-single-cycle-memory': {
    kit: ['Ten-word ROM image', course + 'lab/integration.hex'],
    term: [
      'Byte lane',
      'One of four eight-bit positions in a word. A byte store changes only the selected lane.',
    ],
    criterion: 'I verified RAM word 0, x4, and the branch target after five clock edges.',
    prompt:
      'A word holds 0x11223344. Store the byte 0xAA at the base address plus one. Which word will a little-endian load return?',
    hint: 'Write the bytes in order of increasing address, starting with 44. Count offsets from zero.',
    correct: 2,
    choices: [
      [
        '0x11AA3344',
        'That replaces the byte at offset two. In this memory the lowest address contains 44.',
      ],
      ['0x112233AA', 'That replaces offset zero. Move the byte enable one lane higher.'],
      [
        '0x1122AA44',
        'The bytes in address order become 44, AA, 22, 11. Only the second byte changed.',
      ],
    ],
  },
  'rv32i-03-pipeline-registers': {
    kit: ['Pipeline atlas · PDF', '/course/C7-Logisim-Pipeline.pdf'],
    term: [
      'Valid bit',
      'A one marks a real instruction in the stage. A zero prevents stale control and data bits from changing state.',
    ],
    criterion:
      'I probed each pipeline register valid bit and traced three independent instructions.',
    prompt:
      'An ideal five-stage pipeline starts empty. If fetch begins in cycle 1, when does instruction 6 finish writeback?',
    hint: 'Draw five boxes for the first instruction. Each independent instruction after it needs one more cycle.',
    correct: 0,
    choices: [
      [
        'Cycle 10',
        'The first instruction finishes in cycle 5. Instructions 2 through 6 add five cycles.',
      ],
      [
        'Cycle 6',
        'Six instructions have entered by cycle 6. The last one still has four stages to cross.',
      ],
      [
        'Cycle 30',
        'That total runs all five stages separately for every instruction. Draw two rows with fetches one cycle apart.',
      ],
    ],
  },
  'rv32i-04-hazards-and-debugging': {
    kit: ['Replay the load stall', course + '#trace-6'],
    term: [
      'Bubble',
      'An invalid stage slot. During a load-use stall the load can advance while the dependent instruction waits in Decode.',
    ],
    criterion: 'I compared edges 6 and 7 for the stall and edges 9 and 10 for the redirect.',
    prompt:
      'At edge 6, LW is in Execute and ADD needs its result. Which stage should contain a bubble just after edge 7?',
    hint: 'The consumer must stay in Decode while the load continues toward RAM. Look at the slot between them.',
    correct: 1,
    choices: [
      [
        'Decode',
        'Discarding Decode would lose the dependent ADD. The IF/ID register must keep it.',
      ],
      [
        'Execute',
        'PCWrite and IFIDWrite fall to zero. IDEXFlush goes high, so the load advances to Memory and Execute becomes invalid.',
      ],
      [
        'Memory',
        'The older load needs that stage to read RAM. Blocking it would delay the value the ADD needs.',
      ],
    ],
  },
  'rv32i-05-verilog': {
    kit: [
      'Compare the benchmark runs',
      'https://abdulrahman-111.github.io/riscVisualizer/#/results/1',
    ],
    term: [
      'CPI · Cycles per instruction',
      'Divide clock cycles by retired instructions. Comparing elapsed times also requires the clock frequencies.',
    ],
    criterion: 'I explained why the scheduled loop drops from 2,053 to 1,797 cycles.',
    prompt:
      'The scheduled loop takes 1,797 clocks for 1,283 retired instructions. What is its CPI, rounded to two decimals?',
    hint: 'Keep the units in the requested order. Count clocks above the division line and completed instructions below.',
    correct: 2,
    choices: [
      [
        '0.71',
        'That is instructions per cycle. Reverse the ratio to get the cost of one instruction.',
      ],
      [
        '1.60',
        'That matches the original 2,053-clock run. The scheduled loop eliminates 256 stalls.',
      ],
      [
        '1.40',
        '1,797 divided by 1,283 is about 1.401. The 514 extra clocks cover four fill cycles and 255 two-slot redirects.',
      ],
    ],
  },
  'rv32i-06-soc': {
    kit: ['C7 address map · PDF', '/course/C7-Architecture.pdf'],
    term: [
      'MMIO · Memory-mapped I/O',
      'A load or store selects a device register by address. Some reads have side effects.',
    ],
    criterion: 'I traced separate input and output GPIO registers and the UART status offset.',
    prompt:
      'The UART has one received byte waiting. Which operation checks readiness while keeping the byte available for the shell?',
    hint: 'Find the difference between the data port and the status register. Check the required access width.',
    correct: 0,
    choices: [
      [
        'Read a byte at 0x10000005',
        'Status bit 0 reports RX ready. The pending character stays in the data register.',
      ],
      ['Read a byte at 0x10000000', 'This consumes the character. A second reader could miss it.'],
      [
        'Read a word at 0x10000005',
        'The status port is byte-wide. A word at this offset is also misaligned.',
      ],
    ],
  },
  'rv32i-07-boot': {
    kit: ['Read the C7 boot transcript', '/course/c7.txt'],
    term: [
      'BSS · Zero-initialized storage',
      'The linker reserves memory for zero-initialized objects. Startup clears it before the kernel runs.',
    ],
    criterion: 'I checked the reset vector, BSS range, and boot stack gap in the memory map.',
    prompt:
      'RAM is 131,072 bytes. The image through BSS uses 98,384 bytes and the boot stack reserves 4,096. How many bytes remain unassigned?',
    hint: 'The task stacks are already inside BSS. The boot stack is reserved separately.',
    correct: 1,
    choices: [
      ['32,688 bytes', 'This is the gap before reserving the boot stack. Subtract another 4,096.'],
      [
        '28,592 bytes',
        '131,072 − 98,384 − 4,096 = 28,592. The linker leaves this space between BSS and the boot stack.',
      ],
      [
        '24,496 bytes',
        'One extra stack was subtracted. All task stacks were already counted in BSS.',
      ],
    ],
  },
  'rv32i-08-traps': {
    kit: ['Inspect seven interrupt samples', '/course/irq.csv'],
    term: [
      'mepc · Machine exception PC',
      'A control register holding the address used by MRET. A kernel can change this address before returning.',
    ],
    criterion: 'I compared the return PC after a timer interrupt with an ECALL.',
    prompt:
      'An ECALL at 0x80001000 requests a service. The call completes. Where should that task resume on this RV32I core?',
    hint: 'Compare a completed service with an instruction that was interrupted before it could commit.',
    correct: 2,
    choices: [
      [
        '0x80001000',
        'This would request the service again. Retrying fits the timer example where the interrupted instruction never committed.',
      ],
      [
        '0x80001008',
        'This skips two four-byte instructions, including the first instruction after ECALL.',
      ],
      [
        '0x80001004',
        'Step past the four-byte ECALL. A timer interrupt at the same address would instead retry the interrupted instruction.',
      ],
    ],
  },
  'scheduling-toward-a-minios': {
    kit: ['Compare scheduling policies', '/playground/?lab=scheduler#sandbox'],
    term: [
      'Ready queue',
      'The ordered list of tasks eligible to run. The current task, idle task and sleeping tasks sit outside this queue.',
    ],
    criterion: 'I subtracted starting IRQ and YIELD counts to separate preemption from yields.',
    prompt:
      'A runs and C waits in the ready queue. B wakes on this tick before A rejoins the tail. Who runs next?',
    hint: 'Keep the existing head. Append the newly ready task, then append the interrupted task.',
    correct: 0,
    choices: [
      ['Task C', 'The queue becomes C, B, A. Dispatching C leaves B and A waiting in that order.'],
      [
        'Task B',
        'Reaching a deadline makes B eligible. It does not move B ahead of an earlier arrival.',
      ],
      [
        'Task A',
        'A was interrupted and goes to the tail in this rotation. Check who was already waiting.',
      ],
    ],
  },
  'rv32i-10-system-tests': {
    kit: ['Compare the two console logs', course + '#evidence'],
    term: [
      'Queue occupancy',
      'The number of items waiting in the buffer at one instant. Sequence errors must be checked separately.',
    ],
    criterion: 'I verified fairness, occupancy, and ordering errors across C7 and QEMU logs.',
    prompt:
      'A protected snapshot shows 379 produced, 378 consumed, one item queued and one sequence error. Does the queue pass?',
    hint: 'Check the count equation and the ordering counter independently.',
    correct: 1,
    choices: [
      [
        'Yes, the counts balance',
        'A duplicate can replace a missing item without changing occupancy. Inspect the error counter.',
      ],
      [
        'No, the ordering check failed',
        '379 − 378 = 1 is consistent with the queue. One sequence error still fails the run. The archived QEMU sample recorded zero errors.',
      ],
      [
        'No, the queue must be empty',
        'One item is legal in a four-slot buffer. Check whether any sequence number was lost or repeated.',
      ],
    ],
  },
};
