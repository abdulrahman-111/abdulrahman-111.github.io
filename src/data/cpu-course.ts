export type CoursePhase = 'cpu' | 'soc' | 'minios';

export const phases: { id: CoursePhase; label: string; title: string; summary: string }[] = [
  {
    id: 'cpu',
    label: 'CPU',
    title: 'Build the CPU',
    summary: 'Labs 1–5 · Follow one instruction, then check hazards and RTL timing.',
  },
  {
    id: 'soc',
    label: 'SoC',
    title: 'Connect the board',
    summary: 'Labs 6–7 · Trace a device write and boot the kernel.',
  },
  {
    id: 'minios',
    label: 'MiniOS',
    title: 'Study MiniOS',
    summary: 'Labs 8–10 · Trace a trap, pick a task and test the queue.',
  },
];

export const lessons: {
  slug: string;
  phase: CoursePhase;
  label: string;
  title: string;
  goal: string;
  steps: string[];
  question: string;
  answer: string;
}[] = [
  {
    slug: 'rv32i-01-single-cycle-datapath',
    phase: 'cpu',
    label: 'Datapath',
    title: 'Build a single-cycle datapath',
    goal: 'Turn a 32-bit instruction into a register write.',
    steps: [
      'Connect a 32-bit register called PC to an adder with constant 4. Feed the sum through the next-PC mux to its D input. Send PC[25:2] to the 24-bit address input of a 32-bit ROM. The PC counts bytes while each ROM row holds four bytes.',
      'Use splitters for opcode [6:0], rd [11:7], funct3 [14:12], rs1 [19:15] and rs2 [24:20]. Build a 32-entry register file with two 32-to-1 read multiplexers. Tie x0 to zero. A 5-to-32 decoder on rd selects the write register when RegWrite is high. Never enable x0.',
      'For ADDI (opcode 0x13, funct3 0), sign-extend bits [31:20] to 32 bits. Add that immediate to rs1 in the arithmetic logic unit (ALU). For ADD (0x33, funct3 0, funct7 0), select rs2 instead. Drive the result onto the write bus and enable RegWrite on the rising edge. Default all unsupported opcodes to no writes.',
    ],
    question:
      'Load 00500093 and 40008193 into ROM rows 0 and 1. What changes after two rising edges?',
    answer:
      'The first ADDI puts 5 in x1. The second adds 0x400 to x1, so x3 holds 1,029 and PC is 8. If you get −1,019, bit 30 of the immediate is selecting subtraction. Check the opcode before using funct7.',
  },
  {
    slug: 'rv32i-02-single-cycle-memory',
    phase: 'cpu',
    label: 'Memory',
    title: 'Connect memory and control flow',
    goal: 'Give loads, stores and branches different paths through the same hardware.',
    steps: [
      'Add separate data RAM with a 32-bit word, asynchronous read and rising-edge write. Compute rs1 + offset in the ALU. LW (0x03, funct3 2) uses the I immediate. SW (0x23, funct3 2) joins [31:25] and [11:7] before sign extension. Index RAM with address [25:2] and use aligned addresses in this lab.',
      'For SW, route rs2 to RAM data and enable only MemWrite. For LW, disable MemWrite and select RAM output on the register write bus. Load the ten-word ROM below. Stop after five edges to check the store and load.',
      'Add a multiplexer before PC. For BEQ (0x63, funct3 0), compare the two registers. If equal, select PC plus the sign-extended bits [31,7,30:25,11:8,0] where the final zero is a literal bit. For JAL (0x6f), use [31,19:12,20,30:21,0] and write PC + 4 to rd unless rd is zero.',
    ],
    question: 'After five edges, what should RAM word 0 and x4 contain? Which PC follows 0x18?',
    answer:
      'x3 holds 5 + 10. The store copies 15 into RAM and LW reads 15 into x4. The branch compares x5 with itself, so PC becomes 0x18 + 8 = 0x20. Try changing one byte next using the masking circuit in the reading.',
  },
  {
    slug: 'rv32i-03-pipeline-registers',
    phase: 'cpu',
    label: 'Pipeline',
    title: 'Split execution into five stages',
    goal: 'Keep each instruction’s data and control bits together across clock edges.',
    steps: [
      'Duplicate the working circuit. Split it into fetch (IF), decode (ID), execute (EX), memory (MEM) and writeback (WB). Clock every boundary together. Start with all valid bits cleared.',
      'Latch PC, PC + 4 and instruction in IF/ID. In ID/EX latch PC, PC + 4, funct3, operands, source numbers, rd, immediate and decoded controls. EX/MEM needs PC + 4, funct3, the result, store value, rd and memory and writeback controls. MEM/WB carries PC + 4, load data, ALU result, rd and the selection and write controls. Carry a valid bit through every boundary. Gate both register and RAM writes with it.',
      'Test with independent instructions first. Put 00500093, 00a00113 and 00700193 in the first three ROM rows. Probe each valid bit and destination register. Run one edge at a time. Leave the dependent ten-word program for the next lab.',
    ],
    question: 'Where are the first three instructions just after the fourth rising edge?',
    answer:
      'The first is in WB, the second in MEM and the third in EX. After writeback the register values are 5, 10 and 7. A five-stage pipeline overlaps instructions. It does not finish the first one in a single edge.',
  },
  {
    slug: 'rv32i-04-hazards-and-debugging',
    phase: 'cpu',
    label: 'Hazards',
    title: 'Resolve dependencies and redirects',
    goal: 'Make the pipeline produce the same architectural results as the single-cycle CPU.',
    steps: [
      'Compare each used source in EX with valid, writing, nonzero destinations in EX/MEM and MEM/WB. Prefer the newer EX/MEM value if it is ready. Forward the selected value to the ALU, store data and branch comparator. Bypass a simultaneous WB write into the ID read ports.',
      'When an EX load feeds an ID operand, hold PC and IF/ID for one edge. Clear the next ID/EX valid bit so the load advances alone. The consumer can then use the MEM/WB value.',
      'Resolve a taken branch or jump in EX using its own saved PC. Redirect fetch and clear IF/ID and ID/EX on the next edge. Give that redirect priority over a stall. Keep older writes alive. Run the ten-word program and compare edges 4, 6, 7, 9 and 10 in the trace viewer.',
    ],
    question: 'Why is a visible 99 on a data bus after the branch harmless?',
    answer:
      'It belongs to the skipped ADDI at 0x1c. Its valid bit is clear, so x6 must not be written. If x6 changes, check the valid gate on the register write enable before changing the ALU.',
  },
  {
    slug: 'rv32i-05-verilog',
    phase: 'cpu',
    label: 'Verilog',
    title: 'Verify the Verilog pipeline',
    goal: 'Match the Logisim controls to Verilog signals, then remove 256 stalls from a loop without changing its answer.',
    steps: [
      'Open Load-use stall in riscVisualizer. Pause at cycle 5, identify the producer and predict which stages will hold.',
      'Run the comparison testbench from the source repository. Compare x2, retirement counts and stall counts for the two sum loops.',
      'Move the decrement between the load and add on paper. Mark the stage that now supplies the value.',
    ],
    question: 'Why are there still 1,797 clocks for 1,283 instructions after scheduling?',
    answer:
      'Four clocks fill the pipeline. The 255 taken loop branches each discard two slots. That leaves 1,283 + 4 + 510 = 1,797 clocks.',
  },
  {
    slug: 'rv32i-06-soc',
    phase: 'soc',
    label: 'SoC',
    title: 'Wire RAM, GPIO and UART into a SoC',
    goal: 'Trace a store from the CPU to an LED and a byte from the simulated serial port to the shell.',
    steps: [
      'Find RAM, the switch input and the output latch on the board diagram. Mark the access width for each.',
      'In GPIO board, set switches to 0xA5. Step past the input load and stop before the output store commits.',
      'Read the C7 transcript with switches at 0x55. Compare led on and led off with the input reading.',
    ],
    question: 'Why can the LEDs still read 0x55 after the switches change to 0xA5?',
    answer:
      'The input and output occupy separate registers. Software must read the new input and commit a store to the output latch.',
  },
  {
    slug: 'rv32i-07-boot',
    phase: 'soc',
    label: 'Boot',
    title: 'Boot MiniOS from the reset vector',
    goal: 'Follow the linker script, RAM image and startup assembly until the first task prints to the console.',
    steps: [
      'Open MiniOS boot in riscVisualizer or read the archived C7 log. Record both self-test lines and the board banner.',
      'Locate _start, the BSS boundaries and _stack_top in the article’s memory table. If you have the C7 build, compare these addresses with the ELF symbols.',
      'Compute the free gap between the end of BSS and the bottom of the reserved boot stack.',
    ],
    question: 'Why can the stack pointer begin at 0x80020000 when RAM ends at 0x8001FFFF?',
    answer:
      'The stack grows down. The first allocation subtracts from the one-past-end pointer before writing to the allocated frame.',
  },
  {
    slug: 'rv32i-08-traps',
    phase: 'minios',
    label: 'Traps',
    title: 'Take a timer interrupt and restore a task',
    goal: 'Follow a timer request into a 144-byte context frame and compare its return address with an ECALL.',
    steps: [
      'Run Timer interrupt in riscVisualizer. Record the saved PC, cause and return PC.',
      'Use the assembly excerpt in the article to label the saved x2, mepc and mstatus slots. Verify that the frame remains aligned.',
      'Compare the return PC after an interrupted instruction with the return PC after a completed ECALL.',
    ],
    question: 'A timer stops an instruction at 0x80001000. What PC should its task resume at?',
    answer:
      'Resume at 0x80001000 because the instruction did not commit. A handled four-byte ECALL at that address instead returns to 0x80001004.',
  },
  {
    slug: 'scheduling-toward-a-minios',
    phase: 'minios',
    label: 'Scheduling',
    title: 'Schedule tasks and put the shell to sleep',
    goal: 'Follow round-robin selection, system calls and wakeups, then use task counters to distinguish preemption from voluntary yields.',
    steps: [
      'Trace a yield from A and a sleep from B with C already waiting. Draw the ready queue after each operation.',
      'Run demo. Compare the two queue snapshots while the shell sleeps for twelve ticks.',
      'Run load on, capture ps twice, then run load off. Subtract the starting IRQ and YIELD counters for each worker.',
    ],
    question: 'If the same task returns after a timer tick, did a context change occur?',
    answer:
      'The dispatcher can choose the same frame again. A dispatch increases RUNS, but a context change requires a different selected task.',
  },
  {
    slug: 'rv32i-10-system-tests',
    phase: 'minios',
    label: 'System tests',
    title: 'Test the whole computer under load',
    goal: 'Check a bounded queue, measure preemption and compare one MiniOS workload on the Verilator board and QEMU.',
    steps: [
      'Run demo, then load on. Capture ps and sync before and after soak, a 1,000-tick sleep. Finish with load off.',
      'For each snapshot compute produced minus consumed and check that occupancy is between zero and four with zero errors.',
      'Compare bench on both machines or use the archived logs. Keep elapsed timer units separate from the integer result.',
    ],
    question:
      'One machine ends at 372 produced and 372 consumed. The other ends at 379 and 378. Can both be correct?',
    answer:
      'Yes. They imply occupancies of zero and one. Check each against its own queue reading and error counter. Timing can change the number of completed operations.',
  },
];
export function isCoursePost(id: string) {
  return lessons.some((lesson) => lesson.slug === id);
}
