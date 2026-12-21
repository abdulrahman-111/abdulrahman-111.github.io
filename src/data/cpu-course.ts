export const lessons = [
  {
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
];
