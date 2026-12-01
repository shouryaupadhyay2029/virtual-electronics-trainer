/* ============================================================================
 * experiments.js — Guided Lab Experiments, Live Wiring Checkers & Truth Tables
 * ============================================================================ */

window.TRAINER_EXPERIMENTS = [
  {
    id: "p13_johnson",
    panel: "P13",
    title: "P13: 4-Bit Johnson Counter (MOD-8)",
    summary:
      "Twisted-ring counter using two 7476 ICs. FF2→FF3→FF4 are already pre-wired on the PCB—just connect FF1→FF2 and twisted feedback Q4'→J1, Q4→K1.",
    tip: "Click 'Reset to 0000' (or touch pin 28 to GND then +5V), then press PSWB / Spacebar or enable Auto 1 Hz to step through all 8 states.",
    helperAction: { label: "Reset 7476 to 0000 (Clear)", type: "reset7476" },
    checks: [
      { label: "Disable Preset S: pin 8 → HIGH (+5V tag 6/15/20/26)", a: "P13_8", b: "RAIL_VCC", hint: ["P13_8", "P13_6"] },
      { label: "Disable Clear R: pin 28 → HIGH (+5V tag 6/15/20/26)", a: "P13_28", b: "RAIL_VCC", hint: ["P13_28", "P13_15"] },
      { label: "FF1 → FF2 (True): Q1 (9) → J2 (21)", a: "P13_9", b: "P13_21", hint: ["P13_9", "P13_21"] },
      { label: "FF1 → FF2 (Comp): Q1' (17) → K2 (27)", a: "P13_17", b: "P13_27", hint: ["P13_17", "P13_27"] },
      { label: "Twisted Feedback: Q4' (29) → J1 (7)", a: "P13_29", b: "P13_7", hint: ["P13_29", "P13_7"] },
      { label: "Twisted Feedback: Q4 (23) → K1 (16)", a: "P13_23", b: "P13_16", hint: ["P13_23", "P13_16"] },
      { label: "Clock: TTL CLK O/P → EXT CLK (2) or CLK (30)", a: "R_CLK", b: "P13_CLK_BUS", hint: ["R_CLK", "P13_2"] },
      { label: "LED1 Output: Q1 (9) → LED1 (40)", a: "P13_9", b: "P13_40", hint: ["P13_9", "P13_40"] },
      { label: "LED2 Output: Q2 (22) → LED2 (46)", a: "P13_22", b: "P13_46", hint: ["P13_22", "P13_46"] },
      { label: "LED3 Output: Q3 (10) → LED3 (52)", a: "P13_10", b: "P13_52", hint: ["P13_10", "P13_52"] },
      { label: "LED4 Output: Q4 (23) → LED4 (58)", a: "P13_23", b: "P13_58", hint: ["P13_23", "P13_58"] },
    ],
    autoWires: [
      ["P13_8", "P13_6", "#ef4444"],
      ["P13_28", "P13_15", "#ef4444"],
      ["P13_9", "P13_21", "#2563eb"],
      ["P13_17", "P13_27", "#1e293b"],
      ["P13_29", "P13_7", "#16a34a"],
      ["P13_23", "P13_16", "#f97316"],
      ["R_CLK", "P13_2", "#eab308"],
      ["P13_9", "P13_40", "#2563eb"],
      ["P13_22", "P13_46", "#16a34a"],
      ["P13_10", "P13_52", "#f97316"],
      ["P13_23", "P13_58", "#ef4444"],
    ],
    onAutoWire: (engine) => {
      engine.pulseReset7476();
    },
    table: {
      headers: ["Pulse", "Q1", "Q2", "Q3", "Q4"],
      rows: [
        ["0", "0", "0", "0", "0"],
        ["1", "1", "0", "0", "0"],
        ["2", "1", "1", "0", "0"],
        ["3", "1", "1", "1", "0"],
        ["4", "1", "1", "1", "1"],
        ["5", "0", "1", "1", "1"],
        ["6", "0", "0", "1", "1"],
        ["7", "0", "0", "0", "1"],
      ],
      matchRow: (st, row) =>
        st.ff7476.map(String).join("") === row.slice(1).join(""),
    },
  },

  {
    id: "p13_ring",
    panel: "P13",
    title: "P13: 4-Bit Ring Counter (MOD-4)",
    summary:
      "Same two 7476 ICs as Johnson Counter, but with STRAIGHT feedback: Q4 (23) → J1 (7) and Q4' (29) → K1 (16).",
    tip: "Because all 4 FFs share one R pin, reset gives 0000 (stuck!). Click 'Load 1000' below (or inject one 1 into J1) to start circulating the single 1.",
    helperAction: { label: "Load Initial State 1000", type: "loadRing1000" },
    checks: [
      { label: "Disable Preset S: pin 8 → HIGH (+5V)", a: "P13_8", b: "RAIL_VCC", hint: ["P13_8", "P13_6"] },
      { label: "Disable Clear R: pin 28 → HIGH (+5V)", a: "P13_28", b: "RAIL_VCC", hint: ["P13_28", "P13_15"] },
      { label: "FF1 → FF2 (True): Q1 (9) → J2 (21)", a: "P13_9", b: "P13_21", hint: ["P13_9", "P13_21"] },
      { label: "FF1 → FF2 (Comp): Q1' (17) → K2 (27)", a: "P13_17", b: "P13_27", hint: ["P13_17", "P13_27"] },
      { label: "Straight Feedback: Q4 (23) → J1 (7)", a: "P13_23", b: "P13_7", hint: ["P13_23", "P13_7"] },
      { label: "Straight Feedback: Q4' (29) → K1 (16)", a: "P13_29", b: "P13_16", hint: ["P13_29", "P13_16"] },
      { label: "Clock: TTL CLK O/P → EXT CLK (2) or CLK (30)", a: "R_CLK", b: "P13_CLK_BUS", hint: ["R_CLK", "P13_2"] },
      { label: "LED1–LED4: 9→40, 22→46, 10→52, 23→58", a: "P13_9", b: "P13_40", hint: ["P13_9", "P13_40"] },
      { label: "LED2 Output: Q2 (22) → LED2 (46)", a: "P13_22", b: "P13_46", hint: ["P13_22", "P13_46"] },
      { label: "LED3 Output: Q3 (10) → LED3 (52)", a: "P13_10", b: "P13_52", hint: ["P13_10", "P13_52"] },
      { label: "LED4 Output: Q4 (23) → LED4 (58)", a: "P13_23", b: "P13_58", hint: ["P13_23", "P13_58"] },
    ],
    autoWires: [
      ["P13_8", "P13_6", "#ef4444"],
      ["P13_28", "P13_15", "#ef4444"],
      ["P13_9", "P13_21", "#2563eb"],
      ["P13_17", "P13_27", "#1e293b"],
      ["P13_23", "P13_7", "#16a34a"],
      ["P13_29", "P13_16", "#f97316"],
      ["R_CLK", "P13_2", "#eab308"],
      ["P13_9", "P13_40", "#2563eb"],
      ["P13_22", "P13_46", "#16a34a"],
      ["P13_10", "P13_52", "#f97316"],
      ["P13_23", "P13_58", "#ef4444"],
    ],
    onAutoWire: (engine) => {
      engine.loadRing1000();
    },
    table: {
      headers: ["Pulse", "Q1", "Q2", "Q3", "Q4"],
      rows: [
        ["Start", "1", "0", "0", "0"],
        ["1", "0", "1", "0", "0"],
        ["2", "0", "0", "1", "0"],
        ["3", "0", "0", "0", "1"],
      ],
      matchRow: (st, row) =>
        st.ff7476.map(String).join("") === row.slice(1).join(""),
    },
  },

  {
    id: "p13_bcd",
    panel: "P13",
    title: "P13: 4-Bit BCD Counter (MOD-10)",
    summary:
      "Cascades IC 7493 (Q0→CLK1) and uses the onboard 7400 NAND (36, 42→37) + spare 7404 NOT (63→64) to detect count 10 (Q1·Q3) and reset 7493 at pin 62!",
    tip: "Also connects Q0–Q3 to the right-side BCD-to-7-Segment Converter (A4–D4) so you can watch decimal 0→9 live!",
    checks: [
      { label: "Clock to 7493: CLK (39 or R_CLK) → CLK0 (44)", a: "R_CLK", b: "P13_44", hint: ["P13_39", "P13_44"] },
      { label: "Cascade ÷2 into ÷8: Q0 (45) → CLK1 (50)", a: "P13_45", b: "P13_50", hint: ["P13_45", "P13_50"] },
      { label: "MOD-10 Detect: Q1 (51) → 7400 NAND (36)", a: "P13_51", b: "P13_36", hint: ["P13_51", "P13_36"] },
      { label: "MOD-10 Detect: Q3 (61) → 7400 NAND (42)", a: "P13_61", b: "P13_42", hint: ["P13_61", "P13_42"] },
      { label: "Invert NAND → AND: 7400 Out (37) → 7404 In (63)", a: "P13_37", b: "P13_63", hint: ["P13_37", "P13_63"] },
      { label: "Trigger Reset: 7404 Out (64) → 7493 Reset (62)", a: "P13_64", b: "P13_62", hint: ["P13_64", "P13_62"] },
      { label: "LED1 (LSB): Q0 (45) → LED1 (40)", a: "P13_45", b: "P13_40", hint: ["P13_45", "P13_40"] },
      { label: "LED2: Q1 (51) → LED2 (46)", a: "P13_51", b: "P13_46", hint: ["P13_51", "P13_46"] },
      { label: "LED3: Q2 (57) → LED3 (52)", a: "P13_57", b: "P13_52", hint: ["P13_57", "P13_52"] },
      { label: "LED4 (MSB): Q3 (61) → LED4 (58)", a: "P13_61", b: "P13_58", hint: ["P13_61", "P13_58"] },
    ],
    autoWires: [
      ["R_CLK", "P13_2", "#eab308"],
      ["P13_39", "P13_44", "#eab308"],
      ["P13_45", "P13_50", "#2563eb"],
      ["P13_51", "P13_36", "#16a34a"],
      ["P13_61", "P13_42", "#f97316"],
      ["P13_37", "P13_63", "#1e293b"],
      ["P13_64", "P13_62", "#ef4444"],
      ["P13_45", "P13_40", "#2563eb"],
      ["P13_51", "P13_46", "#16a34a"],
      ["P13_57", "P13_52", "#f97316"],
      ["P13_61", "P13_58", "#ef4444"],
      // Bonus: drive 7-segment display Digit 4!
      ["P13_45", "SEG_A4", "#2563eb"],
      ["P13_51", "SEG_B4", "#16a34a"],
      ["P13_57", "SEG_C4", "#f97316"],
      ["P13_61", "SEG_D4", "#ef4444"],
    ],
    onAutoWire: (engine) => {
      engine.state.cnt7493Q0 = 0;
      engine.state.cnt7493Upper = 0;
      engine.solve();
    },
    table: {
      headers: ["Dec", "Q3", "Q2", "Q1", "Q0"],
      rows: [
        ["0", "0", "0", "0", "0"],
        ["1", "0", "0", "0", "1"],
        ["2", "0", "0", "1", "0"],
        ["3", "0", "0", "1", "1"],
        ["4", "0", "1", "0", "0"],
        ["5", "0", "1", "0", "1"],
        ["6", "0", "1", "1", "0"],
        ["7", "0", "1", "1", "1"],
        ["8", "1", "0", "0", "0"],
        ["9", "1", "0", "0", "1"],
      ],
      matchRow: (st, row) => {
        const val = (st.cnt7493Upper << 1) | st.cnt7493Q0;
        return String(val) === row[0];
      },
    },
  },

  {
    id: "p13_jk",
    panel: "P13",
    title: "P13: JK Flip-Flop (IC 7476)",
    summary:
      "Uses FF1 (top half of left 7476). Toggle SW1 (J) and SW2 (K), then press PSWB / Spacebar to verify Hold, Reset, Set, and Toggle.",
    tip: "IC 7476 is negative-edge (falling-edge) triggered. Keep S (8) and R (28) at HIGH (+5V).",
    checks: [
      { label: "Disable Preset S: pin 8 → HIGH (+5V)", a: "P13_8", b: "RAIL_VCC", hint: ["P13_8", "P13_6"] },
      { label: "Disable Clear R: pin 28 → HIGH (+5V)", a: "P13_28", b: "RAIL_VCC", hint: ["P13_28", "P13_15"] },
      { label: "J Input: SW1 → J1 (7)", a: "SW1", b: "P13_7", hint: ["SW1", "P13_7"] },
      { label: "K Input: SW2 → K1 (16)", a: "SW2", b: "P13_16", hint: ["SW2", "P13_16"] },
      { label: "Clock: TTL CLK O/P → EXT CLK (2) or CLK (30)", a: "R_CLK", b: "P13_CLK_BUS", hint: ["R_CLK", "P13_2"] },
      { label: "Output Q: Q1 (9) → LED1 (40)", a: "P13_9", b: "P13_40", hint: ["P13_9", "P13_40"] },
      { label: "Output Q': Q1' (17) → LED2 (46)", a: "P13_17", b: "P13_46", hint: ["P13_17", "P13_46"] },
    ],
    autoWires: [
      ["P13_8", "P13_6", "#ef4444"],
      ["P13_28", "P13_15", "#ef4444"],
      ["SW1", "P13_7", "#2563eb"],
      ["SW2", "P13_16", "#16a34a"],
      ["R_CLK", "P13_2", "#eab308"],
      ["P13_9", "P13_40", "#f97316"],
      ["P13_17", "P13_46", "#1e293b"],
    ],
    table: {
      headers: ["J", "K", "Mode"],
      rows: [
        ["0", "0", "Hold"],
        ["0", "1", "Reset (Q=0)"],
        ["1", "0", "Set (Q=1)"],
        ["1", "1", "Toggle"],
      ],
      matchRow: (st, row) =>
        String(st.switches.SW1) === row[0] && String(st.switches.SW2) === row[1],
    },
  },

  {
    id: "p13_t",
    panel: "P13",
    title: "P13: T Flip-Flop (IC 7476)",
    summary:
      "Short J1 (7) and K1 (16) together and feed SW1 as the single T input. T=0 holds; T=1 toggles on every clock pulse!",
    tip: "Set SW1 = HIGH (1) and turn on Auto 1 Hz to watch LED1 & LED2 toggle at half the clock frequency (÷2 divider).",
    checks: [
      { label: "Disable Preset S: pin 8 → HIGH (+5V)", a: "P13_8", b: "RAIL_VCC", hint: ["P13_8", "P13_6"] },
      { label: "Disable Clear R: pin 28 → HIGH (+5V)", a: "P13_28", b: "RAIL_VCC", hint: ["P13_28", "P13_15"] },
      { label: "Short J1 & K1: pin 7 → pin 16", a: "P13_7", b: "P13_16", hint: ["P13_7", "P13_16"] },
      { label: "T Input: SW1 → J1/K1 (7 or 16)", a: "SW1", b: "P13_7", hint: ["SW1", "P13_7"] },
      { label: "Clock: TTL CLK O/P → EXT CLK (2) or CLK (30)", a: "R_CLK", b: "P13_CLK_BUS", hint: ["R_CLK", "P13_2"] },
      { label: "Output Q: Q1 (9) → LED1 (40)", a: "P13_9", b: "P13_40", hint: ["P13_9", "P13_40"] },
      { label: "Output Q': Q1' (17) → LED2 (46)", a: "P13_17", b: "P13_46", hint: ["P13_17", "P13_46"] },
    ],
    autoWires: [
      ["P13_8", "P13_6", "#ef4444"],
      ["P13_28", "P13_15", "#ef4444"],
      ["P13_7", "P13_16", "#2563eb"],
      ["SW1", "P13_7", "#16a34a"],
      ["R_CLK", "P13_2", "#eab308"],
      ["P13_9", "P13_40", "#f97316"],
      ["P13_17", "P13_46", "#1e293b"],
    ],
    table: {
      headers: ["T (SW1)", "Operation"],
      rows: [
        ["0", "Hold (No Change)"],
        ["1", "Toggle on Clock"],
      ],
      matchRow: (st, row) => String(st.switches.SW1) === row[0],
    },
  },

  {
    id: "p13_sr_latch",
    panel: "P13",
    title: "P13: SR Latch (IC 7400)",
    summary:
      "Tie Enable pin 42 permanently to HIGH (+5V) so the 4-NAND 7400 block acts as an active-HIGH SR Latch controlled directly by SW1 (S) and SW2 (R).",
    tip: "Try Set (1,0) → Hold (0,0) → Reset (0,1) → Hold (0,0), and notice both LEDs turn ON in the Invalid (1,1) state.",
    checks: [
      { label: "Enable Permanently HIGH: pin 42 → HIGH (+5V)", a: "P13_42", b: "RAIL_VCC", hint: ["P13_42", "P13_20"] },
      { label: "S Input: SW1 → pin 36", a: "SW1", b: "P13_36", hint: ["SW1", "P13_36"] },
      { label: "R Input: SW2 → pin 48", a: "SW2", b: "P13_48", hint: ["SW2", "P13_48"] },
      { label: "Output Q: pin 43 → LED1 (40)", a: "P13_43", b: "P13_40", hint: ["P13_43", "P13_40"] },
      { label: "Output Q': pin 49 → LED2 (46)", a: "P13_49", b: "P13_46", hint: ["P13_49", "P13_46"] },
    ],
    autoWires: [
      ["P13_42", "P13_26", "#ef4444"],
      ["SW1", "P13_36", "#2563eb"],
      ["SW2", "P13_48", "#16a34a"],
      ["P13_43", "P13_40", "#f97316"],
      ["P13_49", "P13_46", "#1e293b"],
    ],
    table: {
      headers: ["S (SW1)", "R (SW2)", "State"],
      rows: [
        ["0", "0", "Hold / Memory"],
        ["0", "1", "Reset (Q=0)"],
        ["1", "0", "Set (Q=1)"],
        ["1", "1", "Invalid (1, 1)"],
      ],
      matchRow: (st, row) =>
        String(st.switches.SW1) === row[0] && String(st.switches.SW2) === row[1],
    },
  },

  {
    id: "p13_sr_ff",
    panel: "P13",
    title: "P13: Clocked SR Flip-Flop (IC 7400)",
    summary:
      "Same 7400 block, but connect pin 42 to TTL CLK O/P (PSWB) instead of +5V. Now Q only updates when you pulse the clock!",
    tip: "Change SW1 (S) & SW2 (R)—notice LEDs stay locked until you press PSWB (Spacebar).",
    checks: [
      { label: "Clock Input: TTL CLK O/P → pin 42", a: "R_CLK", b: "P13_42", hint: ["R_CLK", "P13_42"] },
      { label: "S Input: SW1 → pin 36", a: "SW1", b: "P13_36", hint: ["SW1", "P13_36"] },
      { label: "R Input: SW2 → pin 48", a: "SW2", b: "P13_48", hint: ["SW2", "P13_48"] },
      { label: "Output Q: pin 43 → LED1 (40)", a: "P13_43", b: "P13_40", hint: ["P13_43", "P13_40"] },
      { label: "Output Q': pin 49 → LED2 (46)", a: "P13_49", b: "P13_46", hint: ["P13_49", "P13_46"] },
    ],
    autoWires: [
      ["R_CLK", "P13_42", "#eab308"],
      ["SW1", "P13_36", "#2563eb"],
      ["SW2", "P13_48", "#16a34a"],
      ["P13_43", "P13_40", "#f97316"],
      ["P13_49", "P13_46", "#1e293b"],
    ],
    table: {
      headers: ["S", "R", "On CLK Pulse"],
      rows: [
        ["0", "0", "Hold"],
        ["0", "1", "Reset (Q=0)"],
        ["1", "0", "Set (Q=1)"],
        ["1", "1", "Invalid"],
      ],
      matchRow: (st, row) =>
        String(st.switches.SW1) === row[0] && String(st.switches.SW2) === row[1],
    },
  },

  {
    id: "p13_dff",
    panel: "P13",
    title: "P13: D Flip-Flop (IC 7474)",
    summary:
      "Positive-edge triggered D Flip-Flop at bottom-left. Notice Q is on bottom (pin 60) and Q' is on top (pin 56); CLK is internally fed by the panel CLK bus!",
    tip: "Set SW1 (D = 0 or 1), then press PSWB (Spacebar) — Q copies D immediately on the rising edge!",
    checks: [
      { label: "Disable Clear R: pin 54 → HIGH (+5V)", a: "P13_54", b: "RAIL_VCC", hint: ["P13_54", "P13_20"] },
      { label: "Disable Preset S: pin 55 → HIGH (+5V)", a: "P13_55", b: "RAIL_VCC", hint: ["P13_55", "P13_26"] },
      { label: "Data Input: SW1 → D (59)", a: "SW1", b: "P13_59", hint: ["SW1", "P13_59"] },
      { label: "Clock: TTL CLK O/P → EXT CLK (2) or CLK (30)", a: "R_CLK", b: "P13_CLK_BUS", hint: ["R_CLK", "P13_2"] },
      { label: "Output Q (Bottom!): pin 60 → LED1 (40)", a: "P13_60", b: "P13_40", hint: ["P13_60", "P13_40"] },
      { label: "Output Q' (Top!): pin 56 → LED2 (46)", a: "P13_56", b: "P13_46", hint: ["P13_56", "P13_46"] },
    ],
    autoWires: [
      ["P13_54", "P13_20", "#ef4444"],
      ["P13_55", "P13_26", "#ef4444"],
      ["SW1", "P13_59", "#2563eb"],
      ["R_CLK", "P13_2", "#eab308"],
      ["P13_60", "P13_40", "#16a34a"],
      ["P13_56", "P13_46", "#1e293b"],
    ],
    table: {
      headers: ["D (SW1)", "CLK ↑", "Q (LED1)", "Q' (LED2)"],
      rows: [
        ["0", "↑", "0", "1"],
        ["1", "↑", "1", "0"],
      ],
      matchRow: (st, row) => String(st.switches.SW1) === row[0],
    },
  },

  {
    id: "p15_half_adder",
    panel: "P15",
    title: "P15: Half Adder (IC 7400 / 7404)",
    summary:
      "Connect mode jumper 20 → 19 (Add), feed SW1 (A) and SW2 (B) into pins 17 & 18, and view Sum (21) and Carry (22) on Lamp Driver LEDs L1 & L2.",
    tip: "Toggle SW1 (A) and SW2 (B) on the left rack to verify Sum = A ⊕ B and Carry = A · B.",
    checks: [
      { label: "Select Add Mode: jumper pin 20 → pin 19 (Add)", a: "P15_20", b: "P15_19", hint: ["P15_20", "P15_19"] },
      { label: "Input A: SW1 → pin 17", a: "SW1", b: "P15_17", hint: ["SW1", "P15_17"] },
      { label: "Input B: SW2 → pin 18", a: "SW2", b: "P15_18", hint: ["SW2", "P15_18"] },
      { label: "Sum Output: S/D (21) → L1 (51)", a: "P15_21", b: "P15_51", hint: ["P15_21", "P15_51"] },
      { label: "Carry Output: C (22) → L2 (52)", a: "P15_22", b: "P15_52", hint: ["P15_22", "P15_52"] },
    ],
    autoWires: [
      ["P15_20", "P15_19", "#ef4444"],
      ["SW1", "P15_17", "#2563eb"],
      ["SW2", "P15_18", "#16a34a"],
      ["P15_21", "P15_51", "#f97316"],
      ["P15_22", "P15_52", "#eab308"],
    ],
    table: {
      headers: ["A", "B", "Sum (L1)", "Carry (L2)"],
      rows: [
        ["0", "0", "0", "0"],
        ["0", "1", "1", "0"],
        ["1", "0", "1", "0"],
        ["1", "1", "0", "1"],
      ],
      matchRow: (st, row) =>
        String(st.p15Status.haA) === row[0] && String(st.p15Status.haB) === row[1],
    },
  },

  {
    id: "p15_half_sub",
    panel: "P15",
    title: "P15: Half Subtractor (IC 7400 / 7404)",
    summary:
      "Same Half Adder/Subtractor block, just move the mode jumper from 20 → 19 to 20 → 23 (Sub)! Now pin 21 = Difference (A ⊕ B) and pin 22 = Borrow (A' · B).",
    tip: "Notice the difference vs Half Adder: when A=0, B=1, Borrow (L2) lights ON!",
    checks: [
      { label: "Select Sub Mode: jumper pin 20 → pin 23 (Sub)", a: "P15_20", b: "P15_23", hint: ["P15_20", "P15_23"] },
      { label: "Input A: SW1 → pin 17", a: "SW1", b: "P15_17", hint: ["SW1", "P15_17"] },
      { label: "Input B: SW2 → pin 18", a: "SW2", b: "P15_18", hint: ["SW2", "P15_18"] },
      { label: "Difference Output: S/D (21) → L1 (51)", a: "P15_21", b: "P15_51", hint: ["P15_21", "P15_51"] },
      { label: "Borrow Output: C (22) → L2 (52)", a: "P15_22", b: "P15_52", hint: ["P15_22", "P15_52"] },
    ],
    autoWires: [
      ["P15_20", "P15_23", "#ef4444"],
      ["SW1", "P15_17", "#2563eb"],
      ["SW2", "P15_18", "#16a34a"],
      ["P15_21", "P15_51", "#f97316"],
      ["P15_22", "P15_52", "#eab308"],
    ],
    table: {
      headers: ["A", "B", "Diff (L1)", "Borrow (L2)"],
      rows: [
        ["0", "0", "0", "0"],
        ["0", "1", "1", "1"],
        ["1", "0", "1", "0"],
        ["1", "1", "0", "0"],
      ],
      matchRow: (st, row) =>
        String(st.p15Status.haA) === row[0] && String(st.p15Status.haB) === row[1],
    },
  },

  {
    id: "p15_full_adder",
    panel: "P15",
    title: "P15: Full Adder (IC 7483)",
    summary:
      "Connect SW1 (A), SW2 (B), and SW3 (Cin) to Full Adder pins 24, 25, 26, and observe Sum (27) and Carry Out Co (28) on L1 & L2.",
    tip: "Step through all 8 combinations of SW1, SW2, SW3 to verify Sum = A ⊕ B ⊕ Cin and Co = AB + Cin(A ⊕ B).",
    checks: [
      { label: "Input A: SW1 → pin 24", a: "SW1", b: "P15_24", hint: ["SW1", "P15_24"] },
      { label: "Input B: SW2 → pin 25", a: "SW2", b: "P15_25", hint: ["SW2", "P15_25"] },
      { label: "Carry In Cin: SW3 → pin 26", a: "SW3", b: "P15_26", hint: ["SW3", "P15_26"] },
      { label: "Sum Output: pin 27 → L1 (51)", a: "P15_27", b: "P15_51", hint: ["P15_27", "P15_51"] },
      { label: "Carry Out Co: pin 28 → L2 (52)", a: "P15_28", b: "P15_52", hint: ["P15_28", "P15_52"] },
    ],
    autoWires: [
      ["SW1", "P15_24", "#2563eb"],
      ["SW2", "P15_25", "#16a34a"],
      ["SW3", "P15_26", "#f97316"],
      ["P15_27", "P15_51", "#ef4444"],
      ["P15_28", "P15_52", "#eab308"],
    ],
    table: {
      headers: ["A", "B", "Cin", "Sum", "Co"],
      rows: [
        ["0", "0", "0", "0", "0"],
        ["0", "0", "1", "1", "0"],
        ["0", "1", "0", "1", "0"],
        ["0", "1", "1", "0", "1"],
        ["1", "0", "0", "1", "0"],
        ["1", "0", "1", "0", "1"],
        ["1", "1", "0", "0", "1"],
        ["1", "1", "1", "1", "1"],
      ],
      matchRow: (st, row) =>
        String(st.p15Status.faA) === row[0] &&
        String(st.p15Status.faB) === row[1] &&
        String(st.p15Status.faCin) === row[2],
    },
  },

  {
    id: "p15_alu_add",
    panel: "P15",
    title: "P15: 4-Bit ALU — Addition (IC 74181)",
    summary:
      "Configures IC 74181 for Binary Addition (A + B): M (38) = 0, Cn (37) = 1 (no carry-in), S3 S2 S1 S0 = 1 0 0 1 (pins 47..50). Demo sets A = 0101 (5) and B = 0011 (3) → F = 1000 (8)!",
    tip: "Move A0–A3 (29–32) or B0–B3 (33–36) between Lo (1–8) and Hi (9–16), or connect SW1–SW4 to test any 4-bit sum! Outputs F0–F3 drive L1–L4 AND Digit 4 (7-Segment)!",
    checks: [
      { label: "Arithmetic Mode: M (38) → Lo (GND)", a: "P15_38", b: "RAIL_GND", hint: ["P15_38", "P15_1"] },
      { label: "No Carry-In (Active-LOW): Cn (37) → Hi (+5V)", a: "P15_37", b: "RAIL_VCC", hint: ["P15_37", "P15_9"] },
      { label: "Select S3=1: pin 47 → Hi (+5V)", a: "P15_47", b: "RAIL_VCC", hint: ["P15_47", "P15_10"] },
      { label: "Select S2=0: pin 48 → Lo (GND)", a: "P15_48", b: "RAIL_GND", hint: ["P15_48", "P15_2"] },
      { label: "Select S1=0: pin 49 → Lo (GND)", a: "P15_49", b: "RAIL_GND", hint: ["P15_49", "P15_3"] },
      { label: "Select S0=1: pin 50 → Hi (+5V)", a: "P15_50", b: "RAIL_VCC", hint: ["P15_50", "P15_11"] },
      { label: "Outputs F0–F3 → L1–L4 (41→51, 45→52, 42→53, 46→54)", a: "P15_41", b: "P15_51", hint: ["P15_41", "P15_51"] },
      { label: "F1 → L2 (45 → 52)", a: "P15_45", b: "P15_52", hint: ["P15_45", "P15_52"] },
      { label: "F2 → L3 (42 → 53)", a: "P15_42", b: "P15_53", hint: ["P15_42", "P15_53"] },
      { label: "F3 → L4 (46 → 54)", a: "P15_46", b: "P15_54", hint: ["P15_46", "P15_54"] },
    ],
    autoWires: [
      // Mode M=0 (Arithmetic), Cn=1 (No carry-in), S = 1001 (A + B)
      ["P15_38", "P15_1", "#1e293b"],
      ["P15_37", "P15_9", "#ef4444"],
      ["P15_47", "P15_10", "#ef4444"],
      ["P15_48", "P15_2", "#1e293b"],
      ["P15_49", "P15_3", "#1e293b"],
      ["P15_50", "P15_11", "#ef4444"],
      // Operand A = 0101 (5): A0=1, A1=0, A2=1, A3=0
      ["P15_29", "P15_12", "#2563eb"],
      ["P15_30", "P15_4", "#2563eb"],
      ["P15_31", "P15_13", "#2563eb"],
      ["P15_32", "P15_5", "#2563eb"],
      // Operand B = 0011 (3): B0=1, B1=1, B2=0, B3=0
      ["P15_33", "P15_14", "#16a34a"],
      ["P15_34", "P15_15", "#16a34a"],
      ["P15_35", "P15_6", "#16a34a"],
      ["P15_36", "P15_7", "#16a34a"],
      // Outputs F0..F3 -> L1..L4 & Cn+4 -> L5 & 7-Segment Digit 4!
      ["P15_41", "P15_51", "#f97316"],
      ["P15_45", "P15_52", "#f97316"],
      ["P15_42", "P15_53", "#f97316"],
      ["P15_46", "P15_54", "#f97316"],
      ["P15_43", "P15_55", "#eab308"],
      ["P15_41", "SEG_A4", "#f97316"],
      ["P15_45", "SEG_B4", "#f97316"],
      ["P15_42", "SEG_C4", "#f97316"],
      ["P15_46", "SEG_D4", "#f97316"],
    ],
    table: {
      headers: ["S3 S2 S1 S0", "M", "Cn", "ALU Function"],
      rows: [
        ["1 0 0 1", "0", "1", "A + B (Add)"],
        ["0 1 1 0", "0", "0", "A - B (Sub)"],
        ["0 0 0 0", "0", "0", "A + 1 (Inc)"],
        ["1 1 1 1", "0", "1", "A - 1 (Dec)"],
      ],
      matchRow: (st, row) => {
        const sBits = `${(st.p15Status.aluS >> 3) & 1} ${(st.p15Status.aluS >> 2) & 1} ${(st.p15Status.aluS >> 1) & 1} ${st.p15Status.aluS & 1}`;
        return (
          sBits === row[0] &&
          String(st.p15Status.aluM) === row[1] &&
          String(st.p15Status.aluCn) === row[2]
        );
      },
    },
  },

  {
    id: "p15_alu_logic",
    panel: "P15",
    title: "P15: 4-Bit ALU — Logic Ops (IC 74181)",
    summary:
      "Sets M (38) = HIGH (+5V) for Logic Mode and connects SW1–SW4 to S0–S3 (50, 49, 48, 47) so you can toggle between XOR, AND, OR, NAND, NOR, and NOT live on A=0101 & B=0011!",
    tip: "With Auto-Wire loaded (A=0101, B=0011), flip SW4–SW1 to: 0110 (XOR → 0110), 1011 (AND → 0001), 1110 (OR → 0111), 0000 (NOT A → 1010)!",
    checks: [
      { label: "Logic Mode: M (38) → Hi (+5V)", a: "P15_38", b: "RAIL_VCC", hint: ["P15_38", "P15_9"] },
      { label: "S0 ← SW1 (50), S1 ← SW2 (49)", a: "SW1", b: "P15_50", hint: ["SW1", "P15_50"] },
      { label: "S1 ← SW2 (49)", a: "SW2", b: "P15_49", hint: ["SW2", "P15_49"] },
      { label: "S2 ← SW3 (48)", a: "SW3", b: "P15_48", hint: ["SW3", "P15_48"] },
      { label: "S3 ← SW4 (47)", a: "SW4", b: "P15_47", hint: ["SW4", "P15_47"] },
      { label: "Outputs F0–F3 → L1–L4 (41→51, 45→52, 42→53, 46→54)", a: "P15_41", b: "P15_51", hint: ["P15_41", "P15_51"] },
    ],
    autoWires: [
      ["P15_38", "P15_9", "#ef4444"],
      ["SW1", "P15_50", "#2563eb"],
      ["SW2", "P15_49", "#16a34a"],
      ["SW3", "P15_48", "#f97316"],
      ["SW4", "P15_47", "#eab308"],
      // A = 0101 (5), B = 0011 (3)
      ["P15_29", "P15_12", "#2563eb"],
      ["P15_30", "P15_4", "#2563eb"],
      ["P15_31", "P15_13", "#2563eb"],
      ["P15_32", "P15_5", "#2563eb"],
      ["P15_33", "P15_14", "#16a34a"],
      ["P15_34", "P15_15", "#16a34a"],
      ["P15_35", "P15_6", "#16a34a"],
      ["P15_36", "P15_7", "#16a34a"],
      ["P15_41", "P15_51", "#f97316"],
      ["P15_45", "P15_52", "#f97316"],
      ["P15_42", "P15_53", "#f97316"],
      ["P15_46", "P15_54", "#f97316"],
    ],
    table: {
      headers: ["SW4 SW3 SW2 SW1 (S)", "Logic Op", "For A=0101, B=0011"],
      rows: [
        ["0 0 0 0", "NOT A", "1010"],
        ["0 1 1 0", "A XOR B", "0110"],
        ["1 0 1 1", "A AND B", "0001"],
        ["1 1 1 0", "A OR B", "0111"],
        ["0 1 0 0", "A NAND B", "1110"],
        ["0 0 0 1", "A NOR B", "1000"],
      ],
      matchRow: (st, row) => {
        const sBits = `${(st.p15Status.aluS >> 3) & 1} ${(st.p15Status.aluS >> 2) & 1} ${(st.p15Status.aluS >> 1) & 1} ${st.p15Status.aluS & 1}`;
        return st.p15Status.aluM === 1 && sBits === row[0];
      },
    },
  },

  {
    id: "p26_mux",
    panel: "P26",
    title: "P26: 8:1 Analog Multiplexer (IC 4051)",
    summary:
      "Routes P1–P4 knobs (-5V to +5V) & Function Gen Sine Wave through IC 4051 to MUX O/P (32) and measures the selected channel on the DPM Voltmeter + Mini-CRO!",
    tip: "Drag knobs P1–P4 up/down to change their voltages, toggle SW1 (A), SW2 (B), SW3 (C) to select Ch 0–7, and watch DPM Vm(+) & Mini-CRO! Try Ch 4 (C=1,B=0,A=0) for the Sine wave!",
    checks: [
      { label: "Enable MUX: INH (28) → GND (39 or 30)", a: "P26_28", b: "RAIL_GND", hint: ["P26_28", "P26_39"] },
      { label: "Ch 0 Input: P1 (1) → pin 9", a: "P26_1", b: "P26_9", hint: ["P26_1", "P26_9"] },
      { label: "Ch 1 Input: P2 (2) → pin 17", a: "P26_2", b: "P26_17", hint: ["P26_2", "P26_17"] },
      { label: "Ch 2 Input: P3 (3) → pin 10", a: "P26_3", b: "P26_10", hint: ["P26_3", "P26_10"] },
      { label: "Ch 3 Input: P4 (4) → pin 18", a: "P26_4", b: "P26_18", hint: ["P26_4", "P26_18"] },
      { label: "Select A (LSB): SW1 → pin 25", a: "SW1", b: "P26_25", hint: ["SW1", "P26_25"] },
      { label: "Select B: SW2 → pin 26", a: "SW2", b: "P26_26", hint: ["SW2", "P26_26"] },
      { label: "Select C (MSB): SW3 → pin 27", a: "SW3", b: "P26_27", hint: ["SW3", "P26_27"] },
      { label: "Measure Output: MUX O/P (32) → DPM Vm(+)", a: "P26_32", b: "DPM_VM", hint: ["P26_32", "DPM_VM"] },
    ],
    autoWires: [
      ["P26_28", "P26_39", "#1e293b"],
      ["P26_1", "P26_9", "#ef4444"],
      ["P26_2", "P26_17", "#f97316"],
      ["P26_3", "P26_10", "#16a34a"],
      ["P26_4", "P26_18", "#2563eb"],
      ["FGEN_OUT", "P26_11", "#eab308"], // Bonus Ch 4 = Sine wave!
      ["P26_40", "P26_19", "#ef4444"],   // Bonus Ch 5 = +5V
      ["SW1", "P26_25", "#2563eb"],
      ["SW2", "P26_26", "#16a34a"],
      ["SW3", "P26_27", "#f97316"],
      ["P26_32", "DPM_VM", "#ef4444"],
    ],
    table: {
      headers: ["C", "B", "A", "Ch", "Pin"],
      rows: [
        ["0", "0", "0", "Ch 0", "9 (P1)"],
        ["0", "0", "1", "Ch 1", "17 (P2)"],
        ["0", "1", "0", "Ch 2", "10 (P3)"],
        ["0", "1", "1", "Ch 3", "18 (P4)"],
        ["1", "0", "0", "Ch 4", "11 (Sine)"],
        ["1", "0", "1", "Ch 5", "19 (+5V)"],
        ["1", "1", "0", "Ch 6", "12"],
        ["1", "1", "1", "Ch 7", "20"],
      ],
      matchRow: (st, row) =>
        st.muxStatus.enabled &&
        String(st.muxStatus.c) === row[0] &&
        String(st.muxStatus.b) === row[1] &&
        String(st.muxStatus.a) === row[2],
    },
  },

  {
    id: "p26_demux",
    panel: "P26",
    title: "P26: 1:8 Analog Demultiplexer (IC 4051)",
    summary:
      "IC 4051 is bidirectional! Feed one input (P1 knob) into pin 32 (DMUX I/P) and probe channel 0 (pin 9) on the DPM — voltage appears ONLY when C B A = 0 0 0!",
    tip: "Move the DPM Vm(+) wire across pins 9, 17, 10, 18 (Ch 0–3) and match SW3/SW2/SW1 to verify routing!",
    checks: [
      { label: "Enable DMUX: INH (28) → GND (39)", a: "P26_28", b: "RAIL_GND", hint: ["P26_28", "P26_39"] },
      { label: "Common Input: P1 (1) → DMUX I/P (32)", a: "P26_1", b: "P26_32", hint: ["P26_1", "P26_32"] },
      { label: "Select A, B, C: SW1→25, SW2→26, SW3→27", a: "SW1", b: "P26_25", hint: ["SW1", "P26_25"] },
      { label: "Select B: SW2 → pin 26", a: "SW2", b: "P26_26", hint: ["SW2", "P26_26"] },
      { label: "Select C: SW3 → pin 27", a: "SW3", b: "P26_27", hint: ["SW3", "P26_27"] },
      { label: "Probe Output: Ch 0 (9) → DPM Vm(+)", a: "P26_9", b: "DPM_VM", hint: ["P26_9", "DPM_VM"] },
    ],
    autoWires: [
      ["P26_28", "P26_39", "#1e293b"],
      ["P26_1", "P26_32", "#ef4444"],
      ["SW1", "P26_25", "#2563eb"],
      ["SW2", "P26_26", "#16a34a"],
      ["SW3", "P26_27", "#f97316"],
      ["P26_9", "DPM_VM", "#eab308"],
    ],
    table: {
      headers: ["C", "B", "A", "Active Output Pin"],
      rows: [
        ["0", "0", "0", "Pin 9 (Ch 0)"],
        ["0", "0", "1", "Pin 17 (Ch 1)"],
        ["0", "1", "0", "Pin 10 (Ch 2)"],
        ["0", "1", "1", "Pin 18 (Ch 3)"],
      ],
      matchRow: (st, row) =>
        st.muxStatus.enabled &&
        String(st.muxStatus.c) === row[0] &&
        String(st.muxStatus.b) === row[1] &&
        String(st.muxStatus.a) === row[2],
    },
  },

  {
    id: "p26_adc_dac",
    panel: "P26",
    title: "P26: R-2R DAC + 3-Bit Flash ADC",
    summary:
      "Connect the 4-bit R-2R Ladder DAC Output (38) to BOTH the DPM Voltmeter and the 3-Bit Flash ADC Input (33)!",
    tip: "Click the four round R-2R switches (B1 MSB → B4 LSB) at the bottom-right to watch the analog DAC voltage step from 0V to 4.69V and light up the 3-bit Flash ADC LEDs!",
    checks: [
      { label: "R-2R DAC O/P (38) → DPM Vm(+)", a: "P26_38", b: "DPM_VM", hint: ["P26_38", "DPM_VM"] },
      { label: "R-2R DAC O/P (38) → Flash ADC I/P (33)", a: "P26_38", b: "P26_33", hint: ["P26_38", "P26_33"] },
    ],
    autoWires: [
      ["P26_38", "DPM_VM", "#ef4444"],
      ["P26_38", "P26_33", "#2563eb"],
    ],
    table: {
      headers: ["B1 B2 B3 B4", "DAC V", "ADC (A2 A1 A0)"],
      rows: [
        ["0 0 0 0", "0.00 V", "0 0 0"],
        ["0 1 0 0", "1.25 V", "0 1 0"],
        ["1 0 0 0", "2.50 V", "1 0 0"],
        ["1 1 0 0", "3.75 V", "1 1 0"],
        ["1 1 1 1", "4.69 V", "1 1 1"],
      ],
      matchRow: (st, row) => {
        const cur = `${st.r2r.B1} ${st.r2r.B2} ${st.r2r.B3} ${st.r2r.B4}`;
        return cur === row[0];
      },
    },
  },

  /* ========================= PANEL DIT-I EXPERIMENTS ========================= */
  {
    id: "dit1_bin2gray",
    panel: "DIT1",
    title: "DIT-I: Binary to Gray Converter (IC 7486)",
    summary:
      "Uses 3 XOR gates of IC 7486! SW4–SW1 are Binary inputs (B3 B2 B1 B0), and Left Rack Indicators L4–L1 show Gray Code (G3=B3, G2=B3⊕B2, G1=B2⊕B1, G0=B1⊕B0).",
    tip: "Toggle SW4 (B3), SW3 (B2), SW2 (B1), SW1 (B0) and watch L4–L1 output the exact 4-bit Gray code!",
    checks: [
      { label: "G3 (MSB): SW4 (B3) → L4", a: "SW4", b: "R_L4", hint: ["SW4", "R_L4"] },
      { label: "XOR1 (G2=B3⊕B2): SW4→106, SW3→95, Y1(107)→L3", a: "SW4", b: "DIT1_106", hint: ["SW4", "DIT1_106"] },
      { label: "XOR1 Input B2: SW3 → pin 95", a: "SW3", b: "DIT1_95", hint: ["SW3", "DIT1_95"] },
      { label: "XOR1 Out G2: Y1 (107) → L3", a: "DIT1_107", b: "R_L3", hint: ["DIT1_107", "R_L3"] },
      { label: "XOR2 (G1=B2⊕B1): SW3→96, SW2→108, Y2(97)→L2", a: "SW3", b: "DIT1_96", hint: ["SW3", "DIT1_96"] },
      { label: "XOR2 Input B1: SW2 → pin 108", a: "SW2", b: "DIT1_108", hint: ["SW2", "DIT1_108"] },
      { label: "XOR2 Out G1: Y2 (97) → L2", a: "DIT1_97", b: "R_L2", hint: ["DIT1_97", "R_L2"] },
      { label: "XOR3 (G0=B1⊕B0): SW2→120, SW1→132, Y3(121)→L1", a: "SW2", b: "DIT1_120", hint: ["SW2", "DIT1_120"] },
      { label: "XOR3 Input B0: SW1 → pin 132", a: "SW1", b: "DIT1_132", hint: ["SW1", "DIT1_132"] },
      { label: "XOR3 Out G0: Y3 (121) → L1", a: "DIT1_121", b: "R_L1", hint: ["DIT1_121", "R_L1"] },
    ],
    autoWires: [
      ["SW4", "R_L4", "#ef4444"],
      ["SW4", "DIT1_106", "#ef4444"],
      ["SW3", "DIT1_95", "#f97316"],
      ["DIT1_107", "R_L3", "#f97316"],
      ["SW3", "DIT1_96", "#eab308"],
      ["SW2", "DIT1_108", "#16a34a"],
      ["DIT1_97", "R_L2", "#16a34a"],
      ["SW2", "DIT1_120", "#2563eb"],
      ["SW1", "DIT1_132", "#9333ea"],
      ["DIT1_121", "R_L1", "#2563eb"],
    ],
    table: {
      headers: ["Binary (SW4..1)", "Gray (L4..L1)"],
      rows: [
        ["0000", "0000"], ["0001", "0001"], ["0010", "0011"], ["0011", "0010"],
        ["0100", "0110"], ["0101", "0111"], ["0110", "0101"], ["0111", "0100"],
        ["1000", "1100"], ["1001", "1101"], ["1010", "1111"], ["1011", "1110"],
        ["1100", "1010"], ["1101", "1011"], ["1110", "1001"], ["1111", "1000"],
      ],
      matchRow: (st, row) => {
        const b = `${st.switches.SW4}${st.switches.SW3}${st.switches.SW2}${st.switches.SW1}`;
        return b === row[0];
      },
    },
  },

  {
    id: "dit1_gray2bin",
    panel: "DIT1",
    title: "DIT-I: Gray to Binary Converter (IC 7486)",
    summary:
      "Cascades 3 XOR gates of IC 7486: B3 = G3, B2 = B3 ⊕ G2, B1 = B2 ⊕ G1, B0 = B1 ⊕ G0. Inputs SW4–SW1 are Gray (G3..G0); L4–L1 show Binary (B3..B0)!",
    tip: "Notice each XOR output feeds into the next XOR gate's input (cascaded chain)!",
    checks: [
      { label: "B3 (MSB): SW4 (G3) → L4", a: "SW4", b: "R_L4", hint: ["SW4", "R_L4"] },
      { label: "B2 = B3 ⊕ G2: SW4→106, SW3→95, Y1(107)→L3", a: "SW4", b: "DIT1_106", hint: ["SW4", "DIT1_106"] },
      { label: "G2 Input: SW3 → pin 95", a: "SW3", b: "DIT1_95", hint: ["SW3", "DIT1_95"] },
      { label: "B2 Output: Y1 (107) → L3", a: "DIT1_107", b: "R_L3", hint: ["DIT1_107", "R_L3"] },
      { label: "Cascade B2 → XOR2: Y1 (107) → pin 96", a: "DIT1_107", b: "DIT1_96", hint: ["DIT1_107", "DIT1_96"] },
      { label: "G1 Input: SW2 → pin 108", a: "SW2", b: "DIT1_108", hint: ["SW2", "DIT1_108"] },
      { label: "B1 Output: Y2 (97) → L2", a: "DIT1_97", b: "R_L2", hint: ["DIT1_97", "R_L2"] },
      { label: "Cascade B1 → XOR3: Y2 (97) → pin 120", a: "DIT1_97", b: "DIT1_120", hint: ["DIT1_97", "DIT1_120"] },
      { label: "G0 Input: SW1 → pin 132", a: "SW1", b: "DIT1_132", hint: ["SW1", "DIT1_132"] },
      { label: "B0 Output: Y3 (121) → L1", a: "DIT1_121", b: "R_L1", hint: ["DIT1_121", "R_L1"] },
    ],
    autoWires: [
      ["SW4", "R_L4", "#ef4444"],
      ["SW4", "DIT1_106", "#ef4444"],
      ["SW3", "DIT1_95", "#f97316"],
      ["DIT1_107", "R_L3", "#f97316"],
      ["DIT1_107", "DIT1_96", "#eab308"],
      ["SW2", "DIT1_108", "#16a34a"],
      ["DIT1_97", "R_L2", "#16a34a"],
      ["DIT1_97", "DIT1_120", "#2563eb"],
      ["SW1", "DIT1_132", "#9333ea"],
      ["DIT1_121", "R_L1", "#2563eb"],
    ],
    table: {
      headers: ["Gray (SW4..1)", "Binary (L4..L1)"],
      rows: [
        ["0000", "0000"], ["0001", "0001"], ["0011", "0010"], ["0010", "0011"],
        ["0110", "0100"], ["0111", "0101"], ["0101", "0110"], ["0100", "0111"],
        ["1100", "1000"], ["1101", "1001"], ["1111", "1010"], ["1110", "1011"],
        ["1010", "1100"], ["1011", "1101"], ["1001", "1110"], ["1000", "1111"],
      ],
      matchRow: (st, row) => {
        const g = `${st.switches.SW4}${st.switches.SW3}${st.switches.SW2}${st.switches.SW1}`;
        return g === row[0];
      },
    },
  },

  {
    id: "dit1_gates",
    panel: "DIT1",
    title: "DIT-I: Basic Logic Gates (7400/7432/7408/7486)",
    summary:
      "Feeds SW1 (A) and SW2 (B) into NAND (7400), OR (7432), AND (7408), and XOR (7486) simultaneously—compare all 4 outputs live on L1–L4!",
    tip: "L1 = NAND (7400), L2 = OR (7432), L3 = AND (7408), L4 = XOR (7486).",
    checks: [
      { label: "7400 NAND: SW1→12, SW2→1, Y1(13)→L1", a: "DIT1_13", b: "R_L1", hint: ["DIT1_13", "R_L1"] },
      { label: "7432 OR: SW1→16, SW2→5, Y1(17)→L2", a: "DIT1_17", b: "R_L2", hint: ["DIT1_17", "R_L2"] },
      { label: "7408 AND: SW1→91, SW2→102, Y1(103)→L3", a: "DIT1_103", b: "R_L3", hint: ["DIT1_103", "R_L3"] },
      { label: "7486 XOR: SW1→95, SW2→106, Y1(107)→L4", a: "DIT1_107", b: "R_L4", hint: ["DIT1_107", "R_L4"] },
    ],
    autoWires: [
      ["SW1", "DIT1_12", "#2563eb"], ["SW2", "DIT1_1", "#16a34a"], ["DIT1_13", "R_L1", "#ef4444"],
      ["SW1", "DIT1_16", "#2563eb"], ["SW2", "DIT1_5", "#16a34a"], ["DIT1_17", "R_L2", "#f97316"],
      ["SW1", "DIT1_91", "#2563eb"], ["SW2", "DIT1_102", "#16a34a"], ["DIT1_103", "R_L3", "#eab308"],
      ["SW1", "DIT1_95", "#2563eb"], ["SW2", "DIT1_106", "#16a34a"], ["DIT1_107", "R_L4", "#9333ea"],
    ],
    table: {
      headers: ["A", "B", "NAND (L1)", "OR (L2)", "AND (L3)", "XOR (L4)"],
      rows: [
        ["0", "0", "1", "0", "0", "0"],
        ["0", "1", "1", "1", "0", "1"],
        ["1", "0", "1", "1", "0", "1"],
        ["1", "1", "0", "1", "1", "0"],
      ],
      matchRow: (st, row) =>
        String(st.switches.SW1) === row[0] && String(st.switches.SW2) === row[1],
    },
  },

  {
    id: "dit1_7490",
    panel: "DIT1",
    title: "DIT-I: Decade / BCD Counter (IC 7490)",
    summary:
      "Cascades IC 7490's ÷2 (CKA 87 → Qa 88) into its ÷5 stage (CKB 54 → Qb 79, Qc 90, Qd 78) to make a native MOD-10 BCD counter driving L1–L4 and 7-Segment Digit 4!",
    tip: "Press PSWB (Spacebar) or turn on Auto 1 Hz to watch Digit 4 count 0 → 9 → 0 automatically!",
    checks: [
      { label: "Clock to CKA: TTL CLK O/P → pin 87", a: "R_CLK", b: "DIT1_87", hint: ["R_CLK", "DIT1_87"] },
      { label: "Cascade ÷2 to ÷5: Qa (88) → CKB (54)", a: "DIT1_88", b: "DIT1_54", hint: ["DIT1_88", "DIT1_54"] },
      { label: "Disable Resets: R01(66), R02(55), R91(68), R92(57) → GND", a: "DIT1_66", b: "RAIL_GND", hint: ["DIT1_66", "DIT1_89"] },
      { label: "Outputs Qa..Qd → L1..L4 (88→L1, 79→L2, 90→L3, 78→L4)", a: "DIT1_88", b: "R_L1", hint: ["DIT1_88", "R_L1"] },
    ],
    autoWires: [
      ["R_CLK", "DIT1_87", "#eab308"],
      ["DIT1_88", "DIT1_54", "#2563eb"],
      ["DIT1_66", "DIT1_89", "#1e293b"],
      ["DIT1_55", "DIT1_89", "#1e293b"],
      ["DIT1_68", "DIT1_89", "#1e293b"],
      ["DIT1_57", "DIT1_89", "#1e293b"],
      ["DIT1_88", "R_L1", "#2563eb"],
      ["DIT1_79", "R_L2", "#16a34a"],
      ["DIT1_90", "R_L3", "#f97316"],
      ["DIT1_78", "R_L4", "#ef4444"],
      ["DIT1_88", "SEG_A4", "#2563eb"],
      ["DIT1_79", "SEG_B4", "#16a34a"],
      ["DIT1_90", "SEG_C4", "#f97316"],
      ["DIT1_78", "SEG_D4", "#ef4444"],
    ],
    onAutoWire: (engine) => {
      engine.state.dit1.cnt90Qa = 0;
      engine.state.dit1.cnt90Mod5 = 0;
      engine.solve();
    },
    table: {
      headers: ["Count", "Qd", "Qc", "Qb", "Qa"],
      rows: [
        ["0", "0", "0", "0", "0"], ["1", "0", "0", "0", "1"],
        ["2", "0", "0", "1", "0"], ["3", "0", "0", "1", "1"],
        ["4", "0", "1", "0", "0"], ["5", "0", "1", "0", "1"],
        ["6", "0", "1", "1", "0"], ["7", "0", "1", "1", "1"],
        ["8", "1", "0", "0", "0"], ["9", "1", "0", "0", "1"],
      ],
      matchRow: (st, row) => {
        const val = (st.dit1.cnt90Mod5 << 1) | st.dit1.cnt90Qa;
        return String(val) === row[0];
      },
    },
  },

  {
    id: "dit1_and_nand",
    panel: "DIT1",
    title: "DIT-I: AND Gate using NAND (IC 7400)",
    summary:
      "Uses 2 NAND gates on IC 7400: Gate 1 computes (A·B)', and Gate 2 (inputs 2 & 14 shorted) inverts it to Y = A · B on L1!",
    tip: "Toggle SW1 (A) and SW2 (B) — L1 lights ON only when both SW1=1 and SW2=1.",
    checks: [
      { label: "Input A: SW1 → pin 12", a: "SW1", b: "DIT1_12", hint: ["SW1", "DIT1_12"] },
      { label: "Input B: SW2 → pin 1", a: "SW2", b: "DIT1_1", hint: ["SW2", "DIT1_1"] },
      { label: "NAND 1 Out → NAND 2: pin 13 → pin 2", a: "DIT1_13", b: "DIT1_2", hint: ["DIT1_13", "DIT1_2"] },
      { label: "Make NAND 2 a NOT: short pin 2 → pin 14", a: "DIT1_2", b: "DIT1_14", hint: ["DIT1_2", "DIT1_14"] },
      { label: "AND Output: pin 3 → L1", a: "DIT1_3", b: "R_L1", hint: ["DIT1_3", "R_L1"] },
    ],
    autoWires: [
      ["SW1", "DIT1_12", "#2563eb"],
      ["SW2", "DIT1_1", "#16a34a"],
      ["DIT1_13", "DIT1_2", "#f97316"],
      ["DIT1_2", "DIT1_14", "#eab308"],
      ["DIT1_3", "R_L1", "#ef4444"],
    ],
    table: {
      headers: ["A (SW1)", "B (SW2)", "AND (L1)"],
      rows: [["0", "0", "0"], ["0", "1", "0"], ["1", "0", "0"], ["1", "1", "1"]],
      matchRow: (st, row) => String(st.switches.SW1) === row[0] && String(st.switches.SW2) === row[1],
    },
  },

  {
    id: "dit1_or_nand",
    panel: "DIT1",
    title: "DIT-I: OR Gate using NAND (IC 7400)",
    summary:
      "Uses 3 NAND gates on IC 7400 via De Morgan's Law: invert A (Gate 1), invert B (Gate 2), and NAND them on Gate 3 → Y = A + B on L1!",
    tip: "Toggle SW1 (A) and SW2 (B) — L1 lights ON whenever A=1 or B=1.",
    checks: [
      { label: "NOT A: SW1 → 12 and short 12 → 1", a: "SW1", b: "DIT1_12", hint: ["SW1", "DIT1_12"] },
      { label: "Short NAND 1 inputs: 12 → 1", a: "DIT1_12", b: "DIT1_1", hint: ["DIT1_12", "DIT1_1"] },
      { label: "NOT B: SW2 → 2 and short 2 → 14", a: "SW2", b: "DIT1_2", hint: ["SW2", "DIT1_2"] },
      { label: "Short NAND 2 inputs: 2 → 14", a: "DIT1_2", b: "DIT1_14", hint: ["DIT1_2", "DIT1_14"] },
      { label: "NAND 3 In 1 (A'): pin 13 → pin 38", a: "DIT1_13", b: "DIT1_38", hint: ["DIT1_13", "DIT1_38"] },
      { label: "NAND 3 In 2 (B'): pin 3 → pin 26", a: "DIT1_3", b: "DIT1_26", hint: ["DIT1_3", "DIT1_26"] },
      { label: "OR Output: pin 27 → L1", a: "DIT1_27", b: "R_L1", hint: ["DIT1_27", "R_L1"] },
    ],
    autoWires: [
      ["SW1", "DIT1_12", "#2563eb"], ["DIT1_12", "DIT1_1", "#2563eb"],
      ["SW2", "DIT1_2", "#16a34a"], ["DIT1_2", "DIT1_14", "#16a34a"],
      ["DIT1_13", "DIT1_38", "#f97316"], ["DIT1_3", "DIT1_26", "#eab308"],
      ["DIT1_27", "R_L1", "#ef4444"],
    ],
    table: {
      headers: ["A (SW1)", "B (SW2)", "OR (L1)"],
      rows: [["0", "0", "0"], ["0", "1", "1"], ["1", "0", "1"], ["1", "1", "1"]],
      matchRow: (st, row) => String(st.switches.SW1) === row[0] && String(st.switches.SW2) === row[1],
    },
  },

  {
    id: "dit1_nor_nand",
    panel: "DIT1",
    title: "DIT-I: NOR Gate using NAND (IC 7400)",
    summary:
      "Uses all 4 NAND gates of IC 7400: 3 gates form OR (pin 27), and Gate 4 (25 & 36 tied) inverts it to NOR = (A + B)' on L1!",
    tip: "Toggle SW1 (A) and SW2 (B) — L1 lights ON only when both SW1=0 and SW2=0.",
    checks: [
      { label: "NOT A: SW1 → 12 & 12 → 1", a: "DIT1_12", b: "DIT1_1", hint: ["DIT1_12", "DIT1_1"] },
      { label: "NOT B: SW2 → 2 & 2 → 14", a: "DIT1_2", b: "DIT1_14", hint: ["DIT1_2", "DIT1_14"] },
      { label: "OR Stage: 13 → 38 & 3 → 26", a: "DIT1_13", b: "DIT1_38", hint: ["DIT1_13", "DIT1_38"] },
      { label: "OR Stage In 2: 3 → 26", a: "DIT1_3", b: "DIT1_26", hint: ["DIT1_3", "DIT1_26"] },
      { label: "Invert OR → NOR: 27 → 25 & short 25 → 36", a: "DIT1_27", b: "DIT1_25", hint: ["DIT1_27", "DIT1_25"] },
      { label: "Short NAND 4 inputs: 25 → 36", a: "DIT1_25", b: "DIT1_36", hint: ["DIT1_25", "DIT1_36"] },
      { label: "NOR Output: pin 37 → L1", a: "DIT1_37", b: "R_L1", hint: ["DIT1_37", "R_L1"] },
    ],
    autoWires: [
      ["SW1", "DIT1_12", "#2563eb"], ["DIT1_12", "DIT1_1", "#2563eb"],
      ["SW2", "DIT1_2", "#16a34a"], ["DIT1_2", "DIT1_14", "#16a34a"],
      ["DIT1_13", "DIT1_38", "#f97316"], ["DIT1_3", "DIT1_26", "#eab308"],
      ["DIT1_27", "DIT1_25", "#9333ea"], ["DIT1_25", "DIT1_36", "#9333ea"],
      ["DIT1_37", "R_L1", "#ef4444"],
    ],
    table: {
      headers: ["A (SW1)", "B (SW2)", "NOR (L1)"],
      rows: [["0", "0", "1"], ["0", "1", "0"], ["1", "0", "0"], ["1", "1", "0"]],
      matchRow: (st, row) => String(st.switches.SW1) === row[0] && String(st.switches.SW2) === row[1],
    },
  },

  {
    id: "dit1_demorgan",
    panel: "DIT1",
    title: "DIT-I: Boolean Law — De Morgan (A·B)' = A' + B'",
    summary:
      "Builds LHS (A·B)' on IC 7400 (→ L1) and RHS A' + B' on IC 7404 + IC 7432 (→ L2) side-by-side so you can verify L1 = L2 for all 4 inputs!",
    tip: "Toggle SW1 (A) and SW2 (B) — L1 (LHS) and L2 (RHS) always match!",
    checks: [
      { label: "LHS (A·B)': SW1→12, SW2→1, Out 13 → L1", a: "DIT1_13", b: "R_L1", hint: ["DIT1_13", "R_L1"] },
      { label: "A' (7404): SW1 → 58, Out 47 → 16", a: "DIT1_47", b: "DIT1_16", hint: ["DIT1_47", "DIT1_16"] },
      { label: "B' (7404): SW2 → 59, Out 48 → 5", a: "DIT1_48", b: "DIT1_5", hint: ["DIT1_48", "DIT1_5"] },
      { label: "RHS (A'+B'): 7432 Out 17 → L2", a: "DIT1_17", b: "R_L2", hint: ["DIT1_17", "R_L2"] },
    ],
    autoWires: [
      ["SW1", "DIT1_12", "#2563eb"], ["SW2", "DIT1_1", "#16a34a"], ["DIT1_13", "R_L1", "#ef4444"],
      ["SW1", "DIT1_58", "#2563eb"], ["SW2", "DIT1_59", "#16a34a"],
      ["DIT1_47", "DIT1_16", "#f97316"], ["DIT1_48", "DIT1_5", "#eab308"], ["DIT1_17", "R_L2", "#9333ea"],
    ],
    table: {
      headers: ["A", "B", "LHS (L1)", "RHS (L2)"],
      rows: [["0", "0", "1", "1"], ["0", "1", "1", "1"], ["1", "0", "1", "1"], ["1", "1", "0", "0"]],
      matchRow: (st, row) => String(st.switches.SW1) === row[0] && String(st.switches.SW2) === row[1],
    },
  },

  {
    id: "dit1_consensus",
    panel: "DIT1",
    title: "DIT-I: Boolean Law — Consensus Theorem",
    summary:
      "Verifies A·B + A'·C + B·C (LHS → L1) = A·B + A'·C (RHS → L2) using IC 7404, 3 AND gates (7408), and 2 OR gates (7432)!",
    tip: "Test all 8 combinations of SW1 (A), SW2 (B), SW3 (C) — L1 and L2 match on every single row!",
    checks: [
      { label: "A' (7404): SW1 → 58 (Out 47)", a: "SW1", b: "DIT1_58", hint: ["SW1", "DIT1_58"] },
      { label: "A·B (7408 G1): 103 → 7432 G1 (16)", a: "DIT1_103", b: "DIT1_16", hint: ["DIT1_103", "DIT1_16"] },
      { label: "A'·C (7408 G2): 93 → 7432 G1 (5)", a: "DIT1_93", b: "DIT1_5", hint: ["DIT1_93", "DIT1_5"] },
      { label: "RHS Out: 7432 G1 (17) → L2", a: "DIT1_17", b: "R_L2", hint: ["DIT1_17", "R_L2"] },
      { label: "LHS Out (RHS + B·C): 7432 G2 (7) → L1", a: "DIT1_7", b: "R_L1", hint: ["DIT1_7", "R_L1"] },
    ],
    autoWires: [
      ["SW1", "DIT1_58", "#2563eb"],
      ["SW1", "DIT1_91", "#2563eb"], ["SW2", "DIT1_102", "#16a34a"],
      ["DIT1_47", "DIT1_104", "#f97316"], ["SW3", "DIT1_92", "#eab308"],
      ["SW2", "DIT1_128", "#16a34a"], ["SW3", "DIT1_116", "#eab308"],
      ["DIT1_103", "DIT1_16", "#ef4444"], ["DIT1_93", "DIT1_5", "#f97316"], ["DIT1_17", "R_L2", "#9333ea"],
      ["DIT1_17", "DIT1_6", "#9333ea"], ["DIT1_117", "DIT1_18", "#1e293b"], ["DIT1_7", "R_L1", "#ef4444"],
    ],
    table: {
      headers: ["A B C", "LHS (L1)", "RHS (L2)"],
      rows: [
        ["0 0 0", "0", "0"], ["0 0 1", "1", "1"], ["0 1 0", "0", "0"], ["0 1 1", "1", "1"],
        ["1 0 0", "0", "0"], ["1 0 1", "0", "0"], ["1 1 0", "1", "1"], ["1 1 1", "1", "1"],
      ],
      matchRow: (st, row) => `${st.switches.SW1} ${st.switches.SW2} ${st.switches.SW3}` === row[0],
    },
  },
];

// Inject mandatory real external power-supply checks & auto-wires for every experiment!
(function attachMandatoryPowerWires() {
  const DIT_IC_PWR = {
    "7400": { v: "DIT1_24", g: "DIT1_15", label: "IC 7400 (24=+5V, 15=GND)" },
    "7432": { v: "DIT1_28", g: "DIT1_19", label: "IC 7432 (28=+5V, 19=GND)" },
    "7404": { v: "DIT1_69", g: "DIT1_61", label: "IC 7404 (69=+5V, 61=GND)" },
    "7490": { v: "DIT1_56", g: "DIT1_89", label: "IC 7490 (56=+5V, 89=GND)" },
    "7408": { v: "DIT1_114", g: "DIT1_105", label: "IC 7408 (114=+5V, 105=GND)" },
    "7486": { v: "DIT1_118", g: "DIT1_109", label: "IC 7486 (118=+5V, 109=GND)" },
  };
  const DIT_EXP_ICS = {
    dit1_bin2gray: ["7486"],
    dit1_gray2bin: ["7486"],
    dit1_gates: ["7400", "7432", "7408", "7486"],
    dit1_7490: ["7490"],
    dit1_and_nand: ["7400"],
    dit1_or_nand: ["7400"],
    dit1_nor_nand: ["7400"],
    dit1_demorgan: ["7400", "7404", "7432"],
    dit1_consensus: ["7404", "7408", "7432"],
  };

  for (const exp of window.TRAINER_EXPERIMENTS) {
    if (exp.panel === "P13") {
      exp.checks.unshift(
        { label: "EXT POWER +5V: Top Board +5V → Pin 3", a: "R_VCC", b: "P13_VCC_BUS", hint: ["R_VCC", "P13_3"] },
        { label: "EXT POWER GND: Top Board GND → Pin 4", a: "R_GND", b: "P13_GND_BUS", hint: ["R_GND", "P13_4"] }
      );
      exp.autoWires.unshift(
        ["R_VCC", "P13_3", "#e11d48"],
        ["R_GND", "P13_4", "#1e293b"]
      );
    } else if (exp.panel === "P15") {
      exp.checks.unshift(
        { label: "EXT POWER +5V: Top Board +5V → Pin 57", a: "R_VCC", b: "P15_VCC_BUS", hint: ["R_VCC", "P15_57"] },
        { label: "EXT POWER GND: Top Board GND → Pin 58", a: "R_GND", b: "P15_GND_BUS", hint: ["R_GND", "P15_58"] }
      );
      exp.autoWires.unshift(
        ["R_VCC", "P15_57", "#e11d48"],
        ["R_GND", "P15_58", "#1e293b"]
      );
    } else if (exp.panel === "P26") {
      exp.checks.unshift(
        { label: "EXT POWER +12V: Top Board +12V → Pin 29", a: "R_P12", b: "P26_29", hint: ["R_P12", "P26_29"] },
        { label: "EXT POWER GND: Top Board GND → Pin 30", a: "R_GND", b: "P26_GND_BUS", hint: ["R_GND", "P26_30"] },
        { label: "EXT POWER -12V: Top Board -12V → Pin 31", a: "R_N12", b: "P26_31", hint: ["R_N12", "P26_31"] }
      );
      exp.autoWires.unshift(
        ["R_P12", "P26_29", "#f97316"],
        ["R_GND", "P26_30", "#1e293b"],
        ["R_N12", "P26_31", "#2563eb"]
      );
    } else if (exp.panel === "DIT1") {
      const ics = DIT_EXP_ICS[exp.id] || [];
      const pChecks = [];
      const pWires = [];
      for (const ic of ics) {
        const spec = DIT_IC_PWR[ic];
        pChecks.push(
          { label: `Power ${spec.label}: +5V → Pin ${spec.v.slice(5)}`, a: "R_VCC", b: spec.v, hint: ["R_VCC", spec.v] },
          { label: `Ground ${spec.label}: GND → Pin ${spec.g.slice(5)}`, a: "R_GND", b: spec.g, hint: ["R_GND", spec.g] }
        );
        pWires.push(["R_VCC", spec.v, "#e11d48"], ["R_GND", spec.g, "#1e293b"]);
      }
      exp.checks.unshift(...pChecks);
      exp.autoWires.unshift(...pWires);
    }
  }
})();
