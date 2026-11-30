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
];
