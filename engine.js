/* ============================================================================
 * engine.js — Real-Time Digital & Analog Circuit Simulation Engine
 * Simulates Panel P13 (7476, 7400, 7474, 7493, 7495, 7404) & Panel P26 (4051,
 * Flash ADC, Weighted Binary DAC, R-2R DAC) + Trainer Rack Instruments
 * ============================================================================ */

window.TrainerEngine = (function () {
  const MUX_CHANNELS = [
    "P26_9",  // Ch 0
    "P26_17", // Ch 1
    "P26_10", // Ch 2
    "P26_18", // Ch 3
    "P26_11", // Ch 4
    "P26_19", // Ch 5
    "P26_12", // Ch 6
    "P26_20", // Ch 7
  ];

  function createEngine() {
    const state = {
      powerOn: true,
      activePanel: "P13",

      // Left rack (DIO-I) controls: 10 Data Switches + Dual Pulsers + Master Clock
      switches: {
        SW1: 0, SW2: 0, SW3: 0, SW4: 0, SW5: 0,
        SW6: 0, SW7: 0, SW8: 0, SW9: 0, SW10: 0,
      },
      clkLevel: 0,
      pswA: 0,
      pswB: 0,

      // Top board controls
      varVoltage: 5.0,
      tbPotOhms: 500,    // 1KΩ Potentiometer wiper-to-B resistance (50..1000 Ω)
      tbDpmMode: "V",    // "V" (20Vdc) or "mA" (200mAdc)
      tbMaRange: 200,    // 200 (200mAdc) or 2 (2mAdc)

      // Right rack (DTFFG-I) controls
      dpmRange: 200, // 2 or 200
      fgenWave: "sine", // "sine" or "tri"
      fgenAmp: 3.0,
      fgenFreq: 2,
      fgenTtlLevel: 0,
      fgenPhase: 0,

      // Panel P26 controls
      pots: { P1: 1.0, P2: 2.0, P3: 3.0, P4: 4.0 },
      r2r: { B1: 0, B2: 0, B3: 0, B4: 0 },

      // Panel P13 internal IC states
      ff7476: [0, 0, 0, 0], // Q1, Q2, Q3, Q4
      prevClk7476: 0,

      sr7400Nand1: 1,
      sr7400Nand2: 1,
      sr7400Q: 0,
      sr7400Qbar: 1,
      spareNotOut: 0,

      dff7474Q: 0,
      prevClk7474: 0,

      cnt7493Q0: 0,
      cnt7493Upper: 0, // 0..7 -> Q1, Q2, Q3
      prevClk7493_0: 0,
      prevClk7493_1: 0,

      sr7495: [0, 0, 0, 0], // QA, QB, QC, QD
      prevClk7495_1: 0,
      prevClk7495_2: 0,

      // Wires stored separately per panel
      wiresByPanel: {
        P13: [],
        P15: [],
        P26: [],
        DIT1: [],
      },

      // DIT-I internal IC states (two 7476s, one 7495, one 7490, combinational latch cache)
      dit1: {
        jk: [0, 0, 0, 0], // L1, L2, R1, R2
        prevJkClk: [0, 0, 0, 0],
        sr95: [0, 0, 0, 0],
        prev95Ck1: 0,
        prev95Ck2: 0,
        cnt90Qa: 0,
        cnt90Mod5: 0, // 0..4 -> Qb, Qc, Qd
        prev90A: 0,
        prev90B: 0,
        gates: {}, // Cached combinational outputs across relaxation passes
      },

      rackLeds: {
        R_L1: false, R_L2: false, R_L3: false, R_L4: false, R_L5: false,
        R_L6: false, R_L7: false, R_L8: false, R_L9: false, R_L10: false,
      },
      probeState: "float", // "hi" | "lo" | "float"
      tbDpmText: "+0.00",
      tbMaText: "+0.0",
      tbAnalogVolt: 0,
      tbAnalogAmp: 0,

      // Panel P15 status snapshot for live truth tables
      p15Status: {
        haA: 0, haB: 0, haSD: 0, haC: 0, haMode: "none",
        faA: 0, faB: 0, faCin: 0, faSum: 0, faCo: 0,
        aluA: 0, aluB: 0, aluS: 0, aluM: 0, aluCn: 1, aluF: 0, aluCn4: 1, aluEq: 0,
      },

      // Computed outputs after solve()
      socketVoltages: {},
      socketLogic: {},
      leds: {},
      segDigits: { d4: "0", d3: "0", d2: "0", d1: "0" },
      dpmValue: 0,
      dpmText: "+0.00",
      dpmWave: null, // { type, amp, dc } if AC waveform present at Vm(+)
      muxStatus: { enabled: false, channel: 0, inhFloating: true },
      warnings: [],
    };

    function resetICs() {
      state.ff7476 = [0, 0, 0, 0];
      state.sr7400Q = 0;
      state.sr7400Qbar = 1;
      state.dff7474Q = 0;
      state.cnt7493Q0 = 0;
      state.cnt7493Upper = 0;
      state.sr7495 = [0, 0, 0, 0];
      state.prevClk7476 = 0;
      state.prevClk7474 = 0;
      state.prevClk7493_0 = 0;
      state.prevClk7493_1 = 0;
      state.prevClk7495_1 = 0;
      state.prevClk7495_2 = 0;
    }

    // Union-Find helper
    function makeDSU() {
      const parent = new Map();
      function find(x) {
        if (!parent.has(x)) parent.set(x, x);
        let r = x;
        while (parent.get(r) !== r) r = parent.get(r);
        let cur = x;
        while (parent.get(cur) !== r) {
          const nxt = parent.get(cur);
          parent.set(cur, r);
          cur = nxt;
        }
        return r;
      }
      function union(a, b) {
        const ra = find(a);
        const rb = find(b);
        if (ra !== rb) parent.set(ra, rb);
      }
      function connected(a, b) {
        return find(a) === find(b);
      }
      return { find, union, connected };
    }

    function buildBaseDSU(panelId, extraLink) {
      const dsu = makeDSU();
      // Top Board power supplies ONLY — center panels are NOT pre-powered!
      // User MUST physically wire Top Board +5V / +12V / -12V / GND to the panel's power jacks!
      dsu.union("RAIL_VCC", "R_VCC");
      dsu.union("RAIL_GND", "R_GND");
      dsu.union("RAIL_GND", "TB_VGND");

      if (panelId === "P13") {
        // Internal PCB rails on P13 (only energized once user wires R_VCC -> P13_3 & R_GND -> P13_4!)
        ["P13_6", "P13_15", "P13_20", "P13_26", "P13_3", "P13_5"].forEach((s) =>
          dsu.union("P13_VCC_BUS", s)
        );
        ["P13_35", "P13_41", "P13_47", "P13_53", "P13_1", "P13_4"].forEach((s) =>
          dsu.union("P13_GND_BUS", s)
        );
        // Common panel CLK bus (2, 30, 39 share the internal CLK rail)
        ["P13_2", "P13_30", "P13_39"].forEach((s) => dsu.union("P13_CLK_BUS", s));
      } else if (panelId === "P15") {
        // Internal PCB rails on P15 (only energized once user wires R_VCC -> P15_57 & R_GND -> P15_58!)
        ["P15_1", "P15_2", "P15_3", "P15_4", "P15_5", "P15_6", "P15_7", "P15_8", "P15_58"].forEach((s) =>
          dsu.union("P15_GND_BUS", s)
        );
        ["P15_9", "P15_10", "P15_11", "P15_12", "P15_13", "P15_14", "P15_15", "P15_16", "P15_57"].forEach((s) =>
          dsu.union("P15_VCC_BUS", s)
        );
      } else if (panelId === "DIT1") {
        // On DIT-I, every IC has its own V+ and G sockets — user must power each IC they use!
      } else {
        // Panel P26 internal PCB rails (only energized once user wires +12V->29, GND->30, -12V->31!)
        ["P26_40", "P26_41"].forEach((s) => dsu.union("P26_5V_BUS", s));
        ["P26_30", "P26_39", "P26_34"].forEach((s) => dsu.union("P26_GND_BUS", s));
      }

      // User patch cords
      const wires = state.wiresByPanel[panelId] || [];
      for (const w of wires) {
        dsu.union(w.a, w.b);
      }

      // Optional dynamic link (e.g., IC 4051 active switch path)
      if (extraLink) {
        dsu.union(extraLink[0], extraLink[1]);
      }

      return dsu;
    }

    function resolveNets(dsu, drivers) {
      // drivers: Array of { node, v, label, wave? }
      const netMap = new Map();
      const shortWarnings = [];

      for (const d of drivers) {
        const root = dsu.find(d.node);
        if (!netMap.has(root)) {
          netMap.set(root, { v: d.v, drivers: [d], wave: d.wave || null });
        } else {
          const entry = netMap.get(root);
          entry.drivers.push(d);
          if (d.wave && !entry.wave) entry.wave = d.wave;
          // Check driver contention (> 1.5V mismatch between two strong drivers)
          if (Math.abs(entry.v - d.v) > 1.5) {
            shortWarnings.push(
              `Short circuit / contention between ${entry.drivers[0].label} (${entry.v.toFixed(1)}V) and ${d.label} (${d.v.toFixed(1)}V)!`
            );
          }
          // Average voltage on contention
          entry.v = (entry.v + d.v) / 2;
        }
      }

      // ---- REAL RESISTIVE & SERIES-AMMETER NODAL SOLVER (Ohm's Law + Kirchhoff!) ----
      // Handles Top Board 1KΩ Pot (TB_POT_A - TB_POT_W - TB_POT_B) + 3 Series Ammeters:
      //   1) 1A Analog Ammeter (TB_AM_P <-> TB_AM_N, Rshunt = 0.5 Ω)
      //   2) Milliammeter DPM (TB_MA_P <-> TB_MA_N, Rshunt = 1.0 Ω)
      //   3) Top DPM in mA mode (TB_DPM_P <-> TB_DPM_N, Rshunt = 1.0 Ω when tbDpmMode === "mA")
      const rLower = Math.max(10, Math.min(990, state.tbPotOhms)); // Wiper <-> B
      const rUpper = Math.max(10, 1000 - rLower);                  // A <-> Wiper
      const branches = [
        { id: "POT_UP", a: dsu.find("TB_POT_A"), b: dsu.find("TB_POT_W"), r: rUpper },
        { id: "POT_DN", a: dsu.find("TB_POT_W"), b: dsu.find("TB_POT_B"), r: rLower },
        { id: "AM_1A",  a: dsu.find("TB_AM_P"),  b: dsu.find("TB_AM_N"),  r: 0.5 },
        { id: "DPM_MA", a: dsu.find("TB_MA_P"),  b: dsu.find("TB_MA_N"),  r: 1.0 },
      ];
      if (state.tbDpmMode === "mA") {
        branches.push({ id: "TB_DPM_MA", a: dsu.find("TB_DPM_P"), b: dsu.find("TB_DPM_N"), r: 1.0 });
      }

      // Collect all net roots touched by resistive/ammeter branches
      const passiveRoots = new Set();
      for (const br of branches) {
        if (br.a !== br.b) {
          if (!netMap.has(br.a)) passiveRoots.add(br.a);
          if (!netMap.has(br.b)) passiveRoots.add(br.b);
        }
      }

      // Build adjacency list & Gauss-Seidel nodal voltage solver (60 iterations converges accurately)
      const solvedV = new Map();
      for (const [root, entry] of netMap.entries()) solvedV.set(root, entry.v);
      for (const root of passiveRoots) solvedV.set(root, 0);

      if (passiveRoots.size > 0) {
        const adj = new Map();
        for (const root of passiveRoots) adj.set(root, []);
        for (const br of branches) {
          if (br.a === br.b) continue;
          const g = 1 / br.r;
          if (adj.has(br.a)) adj.get(br.a).push({ other: br.b, g });
          if (adj.has(br.b)) adj.get(br.b).push({ other: br.a, g });
        }

        // Propagate reachability from driven nets so truly floating passive clusters stay undriven
        const reachable = new Set(netMap.keys());
        let changed = true;
        while (changed) {
          changed = false;
          for (const br of branches) {
            if (reachable.has(br.a) && !reachable.has(br.b)) { reachable.add(br.b); changed = true; }
            if (reachable.has(br.b) && !reachable.has(br.a)) { reachable.add(br.a); changed = true; }
          }
        }

        for (let iter = 0; iter < 80; iter++) {
          for (const root of passiveRoots) {
            if (!reachable.has(root)) continue;
            const edges = adj.get(root);
            let num = 0;
            let den = 0;
            for (const e of edges) {
              if (!reachable.has(e.other)) continue;
              num += e.g * (solvedV.get(e.other) ?? 0);
              den += e.g;
            }
            if (den > 0) solvedV.set(root, num / den);
          }
        }

        // Register solved reachable passive nodes into netMap (without flagging contention)
        for (const root of passiveRoots) {
          if (reachable.has(root)) {
            netMap.set(root, { v: solvedV.get(root), drivers: [{ label: "Passive/Meter Node" }], wave: null });
          }
        }
      }

      // Compute exact current through each ammeter branch (in Amperes)
      const branchCurrents = {};
      for (const br of branches) {
        if (br.a === br.b || !netMap.has(br.a) || !netMap.has(br.b)) {
          branchCurrents[br.id] = 0;
        } else {
          const va = netMap.get(br.a).v;
          const vb = netMap.get(br.b).v;
          branchCurrents[br.id] = (va - vb) / br.r;
        }
      }

      function getVoltage(node, defaultV) {
        const root = dsu.find(node);
        const entry = netMap.get(root);
        return entry ? entry.v : defaultV;
      }

      function isDriven(node) {
        return netMap.has(dsu.find(node));
      }

      function getLogic(node, defaultBit) {
        const root = dsu.find(node);
        const entry = netMap.get(root);
        if (!entry) return defaultBit;
        return entry.v >= 2.2 ? 1 : 0;
      }

      function getWave(node) {
        const root = dsu.find(node);
        const entry = netMap.get(root);
        return entry ? entry.wave : null;
      }

      function getCurrent(branchId) {
        return branchCurrents[branchId] || 0;
      }

      return { getVoltage, isDriven, getLogic, getWave, getCurrent, shortWarnings };
    }

    function getBaseRackDrivers() {
      const drivers = [
        { node: "RAIL_VCC", v: 5.0, label: "+5V Rail" },
        { node: "RAIL_GND", v: 0.0, label: "GND Rail" },
        { node: "R_P12", v: 12.0, label: "Top Board +12V" },
        { node: "R_N12", v: -12.0, label: "Top Board -12V" },
        { node: "TB_VVAR", v: state.varVoltage, label: "Variable Supply" },
        { node: "R_CLK", v: state.clkLevel ? 5.0 : 0.0, label: "Master TTL CLK" },
        { node: "PSWA_P", v: state.pswA ? 5.0 : 0.0, label: "PSW A (⊓)" },
        { node: "PSWA_N", v: state.pswA ? 0.0 : 5.0, label: "PSW A (⊔)" },
        { node: "PSWB_P", v: (state.pswB || state.clkLevel) ? 5.0 : 0.0, label: "PSW B (⊓)" },
        { node: "PSWB_N", v: (state.pswB || state.clkLevel) ? 0.0 : 5.0, label: "PSW B (⊔)" },
        { node: "FGEN_TTL", v: state.fgenTtlLevel ? 5.0 : 0.0, label: "Func Gen TTL O/P" },
        {
          node: "FGEN_OUT",
          v: 0.0,
          label: "Func Gen",
          wave: { type: state.fgenWave, amp: state.fgenAmp, dc: 0 },
        },
      ];
      for (let i = 1; i <= 10; i++) {
        const k = `SW${i}`;
        drivers.push({ node: k, v: state.switches[k] ? 5.0 : 0.0, label: k });
      }
      return drivers;
    }

    function solveP13() {
      const dsu = buildBaseDSU("P13", null);
      const warningsSet = new Set();

      // Check REAL external power on Panel P13: +5V -> pin 3 (or HIGH rail) AND GND -> pin 4 (or LOW rail)!
      const hasVcc = dsu.connected("P13_VCC_BUS", "RAIL_VCC");
      const hasGnd = dsu.connected("P13_GND_BUS", "RAIL_GND");
      const p13Powered = hasVcc && hasGnd;

      if (!p13Powered) {
        const missing = [];
        if (!hasVcc) missing.push("Top Board +5V → P13 Pin 3");
        if (!hasGnd) missing.push("Top Board GND → P13 Pin 4");
        warningsSet.add(`No Power on Panel P13! Connect ${missing.join(" and ")} to power the ICs & LEDs.`);
        const nets = resolveNets(dsu, getBaseRackDrivers());
        nets.shortWarnings.forEach((w) => warningsSet.add(w));
        state.leds = { P13_LED1: false, P13_LED2: false, P13_LED3: false, P13_LED4: false };
        updateRackInstruments(nets, warningsSet);
        return nets;
      }

      // Multi-pass relaxation (handles ripple counter 7493 + 7400 NAND + 7404 NOT -> Reset feedback!)
      let nets = null;

      for (let pass = 0; pass < 8; pass++) {
        const drivers = getBaseRackDrivers();

        // 7476 Outputs
        drivers.push({ node: "P13_9", v: state.ff7476[0] ? 5 : 0, label: "Q1 (pin 9)" });
        drivers.push({ node: "P13_17", v: state.ff7476[0] ? 0 : 5, label: "Q1' (pin 17)" });
        drivers.push({ node: "P13_22", v: state.ff7476[1] ? 5 : 0, label: "Q2 (pin 22)" });
        drivers.push({ node: "P13_10", v: state.ff7476[2] ? 5 : 0, label: "Q3 (pin 10)" });
        drivers.push({ node: "P13_23", v: state.ff7476[3] ? 5 : 0, label: "Q4 (pin 23)" });
        drivers.push({ node: "P13_29", v: state.ff7476[3] ? 0 : 5, label: "Q4' (pin 29)" });

        // 7400 SR Outputs
        drivers.push({ node: "P13_37", v: state.sr7400Nand1 ? 5 : 0, label: "7400 NAND1 (pin 37)" });
        drivers.push({ node: "P13_38", v: state.sr7400Nand2 ? 5 : 0, label: "7400 NAND2 (pin 38)" });
        drivers.push({ node: "P13_43", v: state.sr7400Q ? 5 : 0, label: "7400 Q (pin 43)" });
        drivers.push({ node: "P13_49", v: state.sr7400Qbar ? 5 : 0, label: "7400 Q' (pin 49)" });

        // 7474 D-FF Outputs
        drivers.push({ node: "P13_60", v: state.dff7474Q ? 5 : 0, label: "7474 Q (pin 60)" });
        drivers.push({ node: "P13_56", v: state.dff7474Q ? 0 : 5, label: "7474 Q' (pin 56)" });

        // 7493 Counter Outputs
        const q0 = state.cnt7493Q0;
        const q1 = (state.cnt7493Upper >> 0) & 1;
        const q2 = (state.cnt7493Upper >> 1) & 1;
        const q3 = (state.cnt7493Upper >> 2) & 1;
        drivers.push({ node: "P13_45", v: q0 ? 5 : 0, label: "7493 Q0 (pin 45)" });
        drivers.push({ node: "P13_51", v: q1 ? 5 : 0, label: "7493 Q1 (pin 51)" });
        drivers.push({ node: "P13_57", v: q2 ? 5 : 0, label: "7493 Q2 (pin 57)" });
        drivers.push({ node: "P13_61", v: q3 ? 5 : 0, label: "7493 Q3 (pin 61)" });

        // 7495 Shift Register Outputs
        drivers.push({ node: "P13_14", v: state.sr7495[0] ? 5 : 0, label: "7495 QA (pin 14)" });
        drivers.push({ node: "P13_19", v: state.sr7495[1] ? 5 : 0, label: "7495 QB (pin 19)" });
        drivers.push({ node: "P13_25", v: state.sr7495[2] ? 5 : 0, label: "7495 QC (pin 25)" });
        drivers.push({ node: "P13_34", v: state.sr7495[3] ? 5 : 0, label: "7495 QD (pin 34)" });

        // Spare 7404 NOT Output (pin 64)
        drivers.push({ node: "P13_64", v: state.spareNotOut ? 5 : 0, label: "7404 NOT Out (pin 64)" });

        nets = resolveNets(dsu, drivers);
        if (pass === 7) {
          nets.shortWarnings.forEach((w) => warningsSet.add(w));
        }

        // ---- 1. Evaluate 7476 (4 JK FFs) ----
        const s7476 = nets.getLogic("P13_8", 1); // TTL floating = HIGH
        const r7476 = nets.getLogic("P13_28", 1);
        const clk7476 = nets.getLogic("P13_CLK_BUS", 0);

        if (s7476 === 0 && r7476 === 0) {
          state.ff7476 = [1, 1, 1, 1];
        } else if (s7476 === 0) {
          state.ff7476 = [1, 1, 1, 1];
        } else if (r7476 === 0) {
          state.ff7476 = [0, 0, 0, 0];
        } else if (state.prevClk7476 === 1 && clk7476 === 0) {
          // Falling edge: sample all 4 stages synchronously!
          const j1 = nets.getLogic("P13_7", 1);
          const k1 = nets.getLogic("P13_16", 1);
          const j2 = nets.getLogic("P13_21", 1);
          const k2 = nets.getLogic("P13_27", 1);
          // Pre-wired internally on Panel P13: Q2 -> J3, Q2' -> K3, Q3 -> J4, Q3' -> K4
          const j3 = state.ff7476[1];
          const k3 = 1 - state.ff7476[1];
          const j4 = state.ff7476[2];
          const k4 = 1 - state.ff7476[2];

          const pairs = [
            [j1, k1],
            [j2, k2],
            [j3, k3],
            [j4, k4],
          ];
          const next = state.ff7476.map((q, idx) => {
            const [j, k] = pairs[idx];
            if (j === 0 && k === 0) return q;
            if (j === 0 && k === 1) return 0;
            if (j === 1 && k === 0) return 1;
            return 1 - q;
          });
          state.ff7476 = next;
        }
        state.prevClk7476 = clk7476;

        // ---- 2. Evaluate 7400 (Quad NAND SR Latch / FF) ----
        const inS = nets.getLogic("P13_36", 1);
        const inEN = nets.getLogic("P13_42", 1);
        const inR = nets.getLogic("P13_48", 1);
        state.sr7400Nand1 = inS && inEN ? 0 : 1;
        state.sr7400Nand2 = inR && inEN ? 0 : 1;
        if (state.sr7400Nand1 === 0 && state.sr7400Nand2 === 0) {
          state.sr7400Q = 1;
          state.sr7400Qbar = 1;
        } else if (state.sr7400Nand1 === 0 && state.sr7400Nand2 === 1) {
          state.sr7400Q = 1;
          state.sr7400Qbar = 0;
        } else if (state.sr7400Nand1 === 1 && state.sr7400Nand2 === 0) {
          state.sr7400Q = 0;
          state.sr7400Qbar = 1;
        } else if (state.sr7400Q === 1 && state.sr7400Qbar === 1) {
          // Exiting invalid state settles to 0, 1
          state.sr7400Q = 0;
          state.sr7400Qbar = 1;
        }

        // ---- 3. Evaluate 7474 (Positive-Edge D Flip-Flop) ----
        const r7474 = nets.getLogic("P13_54", 1);
        const s7474 = nets.getLogic("P13_55", 1);
        const d7474 = nets.getLogic("P13_59", 1);
        const clk7474 = nets.getLogic("P13_CLK_BUS", 0);
        if (s7474 === 0 && r7474 === 0) {
          state.dff7474Q = 1;
        } else if (s7474 === 0) {
          state.dff7474Q = 1;
        } else if (r7474 === 0) {
          state.dff7474Q = 0;
        } else if (state.prevClk7474 === 0 && clk7474 === 1) {
          // Positive edge triggered!
          state.dff7474Q = d7474;
        }
        state.prevClk7474 = clk7474;

        // ---- 4. Evaluate Spare 7404 Inverter (63 -> 64) ----
        const in63 = nets.getLogic("P13_63", 1);
        state.spareNotOut = in63 ? 0 : 1;

        // ---- 5. Evaluate 7493 (4-Bit Binary Ripple Counter) ----
        const rst7493 = nets.getLogic("P13_62", 0); // Active-HIGH; default 0 if open
        const clk7493_0 = nets.getLogic("P13_44", 0);
        const clk7493_1 = nets.getLogic("P13_50", 0);

        if (rst7493 === 1) {
          state.cnt7493Q0 = 0;
          state.cnt7493Upper = 0;
        } else {
          if (state.prevClk7493_0 === 1 && clk7493_0 === 0) {
            state.cnt7493Q0 = 1 - state.cnt7493Q0;
          }
          if (state.prevClk7493_1 === 1 && clk7493_1 === 0) {
            state.cnt7493Upper = (state.cnt7493Upper + 1) & 7;
          }
        }
        state.prevClk7493_0 = clk7493_0;
        state.prevClk7493_1 = clk7493_1;

        // ---- 6. Evaluate 7495 (4-Bit Shift Register) ----
        const mode95 = nets.getLogic("P13_13", 0);
        const clk95_1 = nets.getLogic("P13_32", 0);
        const clk95_2 = nets.getLogic("P13_33", 0);
        if (mode95 === 0 && state.prevClk7495_1 === 1 && clk95_1 === 0) {
          const ser = nets.getLogic("P13_12", 0);
          state.sr7495 = [ser, state.sr7495[0], state.sr7495[1], state.sr7495[2]];
        } else if (mode95 === 1 && state.prevClk7495_2 === 1 && clk95_2 === 0) {
          state.sr7495 = [
            nets.getLogic("P13_11", 0),
            nets.getLogic("P13_18", 0),
            nets.getLogic("P13_24", 0),
            nets.getLogic("P13_31", 0),
          ];
        }
        state.prevClk7495_1 = clk95_1;
        state.prevClk7495_2 = clk95_2;
      }

      // Compute LED Driver states (Active-HIGH: 7404 sinks current from +5V when input is HIGH)
      state.leds = {
        P13_LED1: nets.isDriven("P13_40") && nets.getLogic("P13_40", 0) === 1,
        P13_LED2: nets.isDriven("P13_46") && nets.getLogic("P13_46", 0) === 1,
        P13_LED3: nets.isDriven("P13_52") && nets.getLogic("P13_52", 0) === 1,
        P13_LED4: nets.isDriven("P13_58") && nets.getLogic("P13_58", 0) === 1,
      };

      updateRackInstruments(nets, warningsSet);
      return nets;
    }

    function solveP26() {
      const warningsSet = new Set();

      // Check REAL external power on Panel P26: +12V -> 29, GND -> 30, -12V -> 31!
      const baseDsu = buildBaseDSU("P26", null);
      const hasP12 = baseDsu.connected("P26_29", "R_P12");
      const hasGnd = baseDsu.connected("P26_GND_BUS", "RAIL_GND");
      const hasN12 = baseDsu.connected("P26_31", "R_N12");
      const has5vReg = hasP12 && hasGnd;
      const hasFullPower = hasP12 && hasGnd && hasN12;

      if (!has5vReg) {
        const missing = [];
        if (!hasP12) missing.push("Top Board +12V → P26 Pin 29");
        if (!hasGnd) missing.push("Top Board GND → P26 Pin 30");
        if (!hasN12) missing.push("Top Board -12V → P26 Pin 31");
        warningsSet.add(`No Power on Panel P26! Connect ${missing.join(", ")} to power IC 4051, knobs & ADC/DAC.`);
        state.muxStatus = { enabled: false, channel: 0, inhFloating: true, a: 0, b: 0, c: 0 };
        state.leds = { P26_ADC_L0: false, P26_ADC_L1: false, P26_ADC_L2: false };
        const deadNets = resolveNets(baseDsu, getBaseRackDrivers());
        deadNets.shortWarnings.forEach((w) => warningsSet.add(w));
        updateRackInstruments(deadNets, warningsSet);
        return deadNets;
      }

      if (!hasN12) {
        warningsSet.add("Missing -12V on Panel P26! Connect Top Board -12V → P26 Pin 31 to power IC 4051 VEE (-5V) & negative knob range.");
      }

      // Pass 1: Determine IC 4051 Select (A, B, C) & INH (7805 generates +5V on P26_5V_BUS when +12V & GND connected)
      const baseDrivers = getBaseRackDrivers();
      baseDrivers.push({ node: "P26_5V_BUS", v: 5.0, label: "7805 +5V" });
      baseDrivers.push({ node: "P26_1", v: hasFullPower ? state.pots.P1 : Math.max(0, state.pots.P1), label: "P1 Knob" });
      baseDrivers.push({ node: "P26_2", v: hasFullPower ? state.pots.P2 : Math.max(0, state.pots.P2), label: "P2 Knob" });
      baseDrivers.push({ node: "P26_3", v: hasFullPower ? state.pots.P3 : Math.max(0, state.pots.P3), label: "P3 Knob" });
      baseDrivers.push({ node: "P26_4", v: hasFullPower ? state.pots.P4 : Math.max(0, state.pots.P4), label: "P4 Knob" });

      const preNets = resolveNets(baseDsu, baseDrivers);

      // Select pins A(25), B(26), C(27) have 10k pull-downs to GND -> default 0!
      const selA = preNets.getLogic("P26_25", 0);
      const selB = preNets.getLogic("P26_26", 0);
      const selC = preNets.getLogic("P26_27", 0);
      const selectedChannel = selC * 4 + selB * 2 + selA;

      // INH(28) has NO pull-down on Panel P26 -> must be explicitly driven LOW (0) AND full ±12V power present!
      const inhDriven = preNets.isDriven("P26_28");
      const inhVal = inhDriven ? preNets.getLogic("P26_28", 1) : 1;
      const muxEnabled = hasFullPower && inhDriven && inhVal === 0;
      state.muxStatus = {
        enabled: muxEnabled,
        channel: selectedChannel,
        inhFloating: !inhDriven,
        a: selA,
        b: selB,
        c: selC,
      };

      // Pass 2: Build full DSU WITH IC 4051 bidirectional switch link when enabled!
      const extraLink = muxEnabled ? [MUX_CHANNELS[selectedChannel], "P26_32"] : null;
      const fullDsu = buildBaseDSU("P26", extraLink);

      // 2-pass relaxation so IC 4051 -> Weighted Binary DAC -> Flash ADC -> DPM works seamlessly
      const r2rVal =
        state.r2r.B1 * 8 + state.r2r.B2 * 4 + state.r2r.B3 * 2 + state.r2r.B4;
      const r2rOut = (5.0 * r2rVal) / 16.0;

      let weightedOut = 0;
      let a0 = 0, a1 = 0, a2 = 0;
      let nets = null;

      for (let pass = 0; pass < 3; pass++) {
        const fullDrivers = getBaseRackDrivers();
        fullDrivers.push({ node: "P26_5V_BUS", v: 5.0, label: "7805 +5V" });
        fullDrivers.push({ node: "P26_1", v: hasFullPower ? state.pots.P1 : Math.max(0, state.pots.P1), label: "P1 Knob" });
        fullDrivers.push({ node: "P26_2", v: hasFullPower ? state.pots.P2 : Math.max(0, state.pots.P2), label: "P2 Knob" });
        fullDrivers.push({ node: "P26_3", v: hasFullPower ? state.pots.P3 : Math.max(0, state.pots.P3), label: "P3 Knob" });
        fullDrivers.push({ node: "P26_4", v: hasFullPower ? state.pots.P4 : Math.max(0, state.pots.P4), label: "P4 Knob" });
        fullDrivers.push({ node: "P26_21", v: weightedOut, label: "Weighted DAC O/P" });
        fullDrivers.push({ node: "P26_38", v: r2rOut, label: "R-2R DAC O/P" });
        fullDrivers.push({ node: "P26_35", v: a0 ? 5 : 0, label: "ADC A0 (LSB)" });
        fullDrivers.push({ node: "P26_36", v: a1 ? 5 : 0, label: "ADC A1" });
        fullDrivers.push({ node: "P26_37", v: a2 ? 5 : 0, label: "ADC A2 (MSB)" });

        nets = resolveNets(fullDsu, fullDrivers);

        const wbB3 = nets.getLogic("P26_5", 0);
        const wbB2 = nets.getLogic("P26_6", 0);
        const wbB1 = nets.getLogic("P26_7", 0);
        const wbB0 = nets.getLogic("P26_8", 0);
        weightedOut = (5.0 * (wbB3 * 8 + wbB2 * 4 + wbB1 * 2 + wbB0)) / 16.0;

        const adcIn = nets.getVoltage("P26_33", 0);
        const adcClamped = Math.max(0, Math.min(4.999, adcIn));
        const adcCode = Math.floor((adcClamped / 5.0) * 8);
        a0 = (adcCode >> 0) & 1;
        a1 = (adcCode >> 1) & 1;
        a2 = (adcCode >> 2) & 1;
      }

      nets.shortWarnings.forEach((w) => warningsSet.add(w));

      // Helpful reminder if user wired IC 4051 channels/output but forgot INH -> GND
      const p26Wires = state.wiresByPanel.P26;
      const usesMux = p26Wires.some(
        (w) =>
          w.a === "P26_32" ||
          w.b === "P26_32" ||
          MUX_CHANNELS.includes(w.a) ||
          MUX_CHANNELS.includes(w.b)
      );
      if (usesMux && !inhDriven) {
        warningsSet.add(
          "IC 4051 INH (pin 28) is floating! Connect pin 28 -> GND (pin 39 or 30) to enable the MUX/DEMUX."
        );
      }

      state.leds = {
        P26_ADC_L0: a0 === 1,
        P26_ADC_L1: a1 === 1,
        P26_ADC_L2: a2 === 1,
      };

      updateRackInstruments(nets, warningsSet);
      return nets;
    }

    function updateRackInstruments(nets, warningsSet) {
      // ALL 4 DIGITS of BCD to 7-Segment Converter (Digits 4, 3, 2, 1)
      function readBcdDigit(n) {
        const val =
          nets.getLogic(`SEG_D${n}`, 0) * 8 +
          nets.getLogic(`SEG_C${n}`, 0) * 4 +
          nets.getLogic(`SEG_B${n}`, 0) * 2 +
          nets.getLogic(`SEG_A${n}`, 0);
        return val <= 9 ? String(val) : "-";
      }
      state.segDigits = {
        d4: readBcdDigit(4),
        d3: readBcdDigit(3),
        d2: readBcdDigit(2),
        d1: readBcdDigit(1),
      };

      // Right-Rack DPM Voltmeter on DPM_VM - DPM_VNEG (DPM_VNEG defaults to 0V GND)
      const vmDriven = nets.isDriven("DPM_VM");
      const vNeg = nets.isDriven("DPM_VNEG") ? nets.getVoltage("DPM_VNEG", 0) : 0;
      const vm = vmDriven ? nets.getVoltage("DPM_VM", 0) - vNeg : 0;
      const wave = nets.getWave("DPM_VM");
      state.dpmValue = vm;
      state.dpmWave = wave ? { ...wave, dc: vm } : vmDriven ? { type: "dc", amp: 0, dc: vm } : null;

      if (state.dpmRange === 2 && Math.abs(vm) >= 2.0) {
        state.dpmText = vm < 0 ? "-1.   " : " 1.   "; // Classic 2V over-range
      } else {
        const sign = vm < -0.005 ? "-" : "+";
        const abs = Math.abs(vm);
        state.dpmText =
          state.dpmRange === 2
            ? `${sign}${abs.toFixed(3)}`
            : `${sign}${abs.toFixed(2)}`;
      }

      // Top-Board DPM 20V / 200mA (Real Mode Switch!)
      if (state.tbDpmMode === "V") {
        const tbDpmDriven = nets.isDriven("TB_DPM_P");
        const tbDpmV = tbDpmDriven
          ? nets.getVoltage("TB_DPM_P", 0) - (nets.isDriven("TB_DPM_N") ? nets.getVoltage("TB_DPM_N", 0) : 0)
          : 0;
        state.tbDpmText = Math.abs(tbDpmV) >= 20
          ? (tbDpmV < 0 ? "-1.   " : " 1.   ")
          : `${tbDpmV < -0.005 ? "-" : "+"}${Math.abs(tbDpmV).toFixed(2)}`;
      } else {
        const iMa = nets.getCurrent("TB_DPM_MA") * 1000;
        state.tbDpmText = Math.abs(iMa) >= 200
          ? (iMa < 0 ? "-1.   " : " 1.   ")
          : `${iMa < -0.05 ? "-" : "+"}${Math.abs(iMa).toFixed(1)}`;
      }

      // Top-Board Milliammeter DPM (200mAdc / 2mAdc — Real Series Current!)
      const maVal = nets.getCurrent("DPM_MA") * 1000;
      if (state.tbMaRange === 2) {
        state.tbMaText = Math.abs(maVal) >= 2.0
          ? (maVal < 0 ? "-1.   " : " 1.   ")
          : `${maVal < -0.0005 ? "-" : "+"}${Math.abs(maVal).toFixed(3)}`;
      } else {
        state.tbMaText = Math.abs(maVal) >= 200.0
          ? (maVal < 0 ? "-1.   " : " 1.   ")
          : `${maVal < -0.05 ? "-" : "+"}${Math.abs(maVal).toFixed(1)}`;
      }

      // Top-Board Analog 15V Voltmeter (DC or AC RMS!)
      const tbVmDriven = nets.isDriven("TB_VM_P");
      const tbVmWave = nets.getWave("TB_VM_P");
      let tbVmV = 0;
      if (tbVmWave && tbVmWave.amp > 0) {
        tbVmV = tbVmWave.type === "tri" ? tbVmWave.amp / Math.sqrt(3) : tbVmWave.amp / Math.SQRT2;
      } else if (tbVmDriven) {
        tbVmV = Math.abs(
          nets.getVoltage("TB_VM_P", 0) - (nets.isDriven("TB_VM_N") ? nets.getVoltage("TB_VM_N", 0) : 0)
        );
      }
      state.tbAnalogVolt = Math.min(15, tbVmV);

      // Top-Board Analog 1A Series Ammeter
      const ampVal = Math.abs(nets.getCurrent("AM_1A"));
      state.tbAnalogAmp = Math.min(1.0, ampVal);

      // Rack Logic Indicators (DIO-I L1..L10 — available on all panels!)
      state.rackLeds = {};
      for (let i = 1; i <= 10; i++) {
        const lid = `R_L${i}`;
        state.rackLeds[lid] = nets.isDriven(lid) && nets.getLogic(lid, 0) === 1;
      }

      // DIO-I Logic Probe
      if (!nets.isDriven("PROBE_IN")) {
        state.probeState = "float";
      } else {
        const pv = nets.getVoltage("PROBE_IN", 0);
        state.probeState = pv >= 2.2 ? "hi" : "lo";
      }

      // Record live voltage & logic for EVERY jack (Center Panel + All Chassis Jacks!)
      state.socketLogic = {};
      state.socketVoltages = {};
      const allIds = [
        "R_VCC", "R_GND", "R_P12", "R_N12", "R_CLK",
        "TB_VVAR", "TB_VGND", "TB_POT_A", "TB_POT_W", "TB_POT_B",
        "TB_VM_P", "TB_VM_N", "TB_AM_P", "TB_AM_N", "TB_DPM_P", "TB_DPM_N", "TB_MA_P", "TB_MA_N",
        "PSWA_P", "PSWA_N", "PSWB_P", "PSWB_N", "PROBE_IN",
        "DPM_VM", "DPM_VNEG", "FGEN_OUT", "FGEN_TTL",
      ];
      for (let i = 1; i <= 10; i++) allIds.push(`SW${i}`, `R_L${i}`);
      for (let d = 1; d <= 4; d++) allIds.push(`SEG_A${d}`, `SEG_B${d}`, `SEG_C${d}`, `SEG_D${d}`);
      const panel = window.TRAINER_PANELS[state.activePanel];
      for (const sk of panel.sockets) allIds.push(sk.id);

      for (const id of allIds) {
        state.socketVoltages[id] = nets.isDriven(id) ? nets.getVoltage(id, 0) : null;
        state.socketLogic[id] = nets.isDriven(id) ? nets.getLogic(id, 0) : null;
      }

      state.warnings = Array.from(warningsSet);
    }

    // Authentic SN74181 4-bit ALU (active-HIGH operands A, B in 0..15)
    function compute74181(A, B, S, M, Cn) {
      const nA = (~A) & 0xf;
      const nB = (~B) & 0xf;
      if (M === 1) {
        // 16 Logic Functions (bitwise)
        let F = 0;
        switch (S & 0xf) {
          case 0: F = nA; break;
          case 1: F = (~(A | B)) & 0xf; break;
          case 2: F = nA & B; break;
          case 3: F = 0; break;
          case 4: F = (~(A & B)) & 0xf; break;
          case 5: F = nB; break;
          case 6: F = A ^ B; break;
          case 7: F = A & nB; break;
          case 8: F = nA | B; break;
          case 9: F = (~(A ^ B)) & 0xf; break;
          case 10: F = B; break;
          case 11: F = A & B; break;
          case 12: F = 0xf; break;
          case 13: F = A | nB; break;
          case 14: F = A | B; break;
          case 15: F = A; break;
        }
        return { F, Cn4: 1, AeqB: F === 0xf ? 1 : 0, Gbar: 1, Pbar: 1 };
      } else {
        // 16 Arithmetic Functions (Cn is active-LOW: Cn=0 adds +1)
        const cin = Cn === 0 ? 1 : 0;
        let sum = 0;
        switch (S & 0xf) {
          case 0: sum = A + cin; break;
          case 1: sum = (A | B) + cin; break;
          case 2: sum = (A | nB) + cin; break;
          case 3: sum = 0xf + cin; break;
          case 4: sum = A + (A & nB) + cin; break;
          case 5: sum = (A | B) + (A & nB) + cin; break;
          case 6: sum = A + nB + cin; break; // A - B - 1 + cin (A - B when Cn=0)
          case 7: sum = (A & nB) + 0xf + cin; break;
          case 8: sum = A + (A & B) + cin; break;
          case 9: sum = A + B + cin; break;  // A + B (+1 if Cn=0)
          case 10: sum = (A | nB) + (A & B) + cin; break;
          case 11: sum = (A & B) + 0xf + cin; break;
          case 12: sum = A + A + cin; break;
          case 13: sum = (A | B) + A + cin; break;
          case 14: sum = (A | nB) + A + cin; break;
          case 15: sum = A + 0xf + cin; break;
        }
        const F = sum & 0xf;
        const Cn4 = sum > 0xf ? 0 : 1; // Active-LOW carry out
        const AeqB = F === 0xf ? 1 : 0;
        const Gbar = Cn4;
        const Pbar = F === 0xf ? 0 : 1;
        return { F, Cn4, AeqB, Gbar, Pbar };
      }
    }

    function solveP15() {
      const dsu = buildBaseDSU("P15", null);
      const warningsSet = new Set();

      // Check REAL external power on Panel P15: +5V -> pin 57 (or Hi tags) AND GND -> pin 58 (or Lo tags)!
      const hasVcc = dsu.connected("P15_VCC_BUS", "RAIL_VCC");
      const hasGnd = dsu.connected("P15_GND_BUS", "RAIL_GND");
      if (!hasVcc || !hasGnd) {
        const missing = [];
        if (!hasVcc) missing.push("Top Board +5V → P15 Pin 57");
        if (!hasGnd) missing.push("Top Board GND → P15 Pin 58");
        warningsSet.add(`No Power on Panel P15! Connect ${missing.join(" and ")} to power the Adders, ALU & Lamps.`);
        const deadNets = resolveNets(dsu, getBaseRackDrivers());
        deadNets.shortWarnings.forEach((w) => warningsSet.add(w));
        state.leds = { P15_L1: false, P15_L2: false, P15_L3: false, P15_L4: false, P15_L5: false, P15_L6: false };
        updateRackInstruments(deadNets, warningsSet);
        return deadNets;
      }

      // Detect Half Adder (20<->19) vs Half Subtractor (20<->23) jumper
      const addJumper = dsu.connected("P15_20", "P15_19");
      const subJumper = dsu.connected("P15_20", "P15_23");
      let haMode = "none";
      if (addJumper && subJumper) {
        haMode = "both";
        warningsSet.add("Half Adder/Subtractor: do NOT connect pin 20 to BOTH 19 (Add) and 23 (Sub) at once!");
      } else if (addJumper) {
        haMode = "add";
      } else if (subJumper) {
        haMode = "sub";
      }

      // Multi-pass combinational solve (supports cascading e.g. Half Adder -> Full Adder -> Lamp Driver!)
      let nets = null;
      let haSD = 0, haC = 0;
      let faSum = 0, faCo = 0;
      let aluRes = { F: 0, Cn4: 1, AeqB: 0, Gbar: 1, Pbar: 1 };

      for (let pass = 0; pass < 4; pass++) {
        const drivers = getBaseRackDrivers();
        // Half Adder / Subtractor Outputs
        drivers.push({ node: "P15_21", v: haSD ? 5 : 0, label: "Half Adder S/D (pin 21)" });
        drivers.push({ node: "P15_22", v: haC ? 5 : 0, label: "Half Adder C (pin 22)" });

        // Full Adder Outputs
        drivers.push({ node: "P15_27", v: faSum ? 5 : 0, label: "Full Adder Sum (pin 27)" });
        drivers.push({ node: "P15_28", v: faCo ? 5 : 0, label: "Full Adder Co (pin 28)" });

        // ALU 74181 Outputs
        drivers.push({ node: "P15_39", v: aluRes.Gbar ? 5 : 0, label: "ALU G' (pin 39)" });
        drivers.push({ node: "P15_43", v: aluRes.Cn4 ? 5 : 0, label: "ALU Cn+4 (pin 43)" });
        drivers.push({ node: "P15_40", v: aluRes.Pbar ? 5 : 0, label: "ALU P' (pin 40)" });
        drivers.push({ node: "P15_44", v: aluRes.AeqB ? 5 : 0, label: "ALU A=B (pin 44)" });
        drivers.push({ node: "P15_41", v: (aluRes.F & 1) ? 5 : 0, label: "ALU F0 (pin 41)" });
        drivers.push({ node: "P15_45", v: (aluRes.F & 2) ? 5 : 0, label: "ALU F1 (pin 45)" });
        drivers.push({ node: "P15_42", v: (aluRes.F & 4) ? 5 : 0, label: "ALU F2 (pin 42)" });
        drivers.push({ node: "P15_46", v: (aluRes.F & 8) ? 5 : 0, label: "ALU F3 (pin 46)" });

        nets = resolveNets(dsu, drivers);
        if (pass === 3) {
          nets.shortWarnings.forEach((w) => warningsSet.add(w));
        }

        // 1. Half Adder / Subtractor
        const haA = nets.getLogic("P15_17", 0);
        const haB = nets.getLogic("P15_18", 0);
        haSD = haA ^ haB;
        if (haMode === "add") {
          haC = haA & haB;
        } else if (haMode === "sub") {
          haC = (1 - haA) & haB;
        } else {
          haC = 0;
        }

        // 2. Full Adder (IC 7483)
        const faA = nets.getLogic("P15_24", 0);
        const faB = nets.getLogic("P15_25", 0);
        const faCin = nets.getLogic("P15_26", 0);
        const faTotal = faA + faB + faCin;
        faSum = faTotal & 1;
        faCo = (faTotal >> 1) & 1;

        // 3. 4-Bit ALU (IC 74181)
        const aluA =
          (nets.getLogic("P15_32", 0) << 3) |
          (nets.getLogic("P15_31", 0) << 2) |
          (nets.getLogic("P15_30", 0) << 1) |
          nets.getLogic("P15_29", 0);
        const aluB =
          (nets.getLogic("P15_36", 0) << 3) |
          (nets.getLogic("P15_35", 0) << 2) |
          (nets.getLogic("P15_34", 0) << 1) |
          nets.getLogic("P15_33", 0);
        const aluS =
          (nets.getLogic("P15_47", 0) << 3) |
          (nets.getLogic("P15_48", 0) << 2) |
          (nets.getLogic("P15_49", 0) << 1) |
          nets.getLogic("P15_50", 0);
        const aluCn = nets.getLogic("P15_37", 1); // Active-LOW carry-in defaults to 1 (no carry)
        const aluM = nets.getLogic("P15_38", 0);

        aluRes = compute74181(aluA, aluB, aluS, aluM, aluCn);

        state.p15Status = {
          haA, haB, haSD, haC, haMode,
          faA, faB, faCin, faSum, faCo,
          aluA, aluB, aluS, aluM, aluCn,
          aluF: aluRes.F, aluCn4: aluRes.Cn4, aluEq: aluRes.AeqB,
        };
      }

      // Friendly reminder if user wired Half Adder inputs/outputs but forgot mode jumper 20->19 or 20->23
      const p15Wires = state.wiresByPanel.P15;
      const usesHA = p15Wires.some((w) =>
        ["P15_17", "P15_18", "P15_21", "P15_22"].includes(w.a) ||
        ["P15_17", "P15_18", "P15_21", "P15_22"].includes(w.b)
      );
      if (usesHA && haMode === "none") {
        warningsSet.add("Half Adder/Subtractor mode not selected: connect pin 20 → 19 (Add) or pin 20 → 23 (Sub)!");
      }

      // Lamp Driver (IC 7404 — 6 active-HIGH LEDs L1..L6)
      state.leds = {
        P15_L1: nets.isDriven("P15_51") && nets.getLogic("P15_51", 0) === 1,
        P15_L2: nets.isDriven("P15_52") && nets.getLogic("P15_52", 0) === 1,
        P15_L3: nets.isDriven("P15_53") && nets.getLogic("P15_53", 0) === 1,
        P15_L4: nets.isDriven("P15_54") && nets.getLogic("P15_54", 0) === 1,
        P15_L5: nets.isDriven("P15_55") && nets.getLogic("P15_55", 0) === 1,
        P15_L6: nets.isDriven("P15_56") && nets.getLogic("P15_56", 0) === 1,
      };

      updateRackInstruments(nets, warningsSet);
      return nets;
    }

    function solveDIT1() {
      const dsu = buildBaseDSU("DIT1", null);
      const warningsSet = new Set();
      const d = state.dit1;

      // Per-IC real power check on DIT-I! Each IC only operates when its OWN V+ -> +5V AND G -> GND!
      const icPower = {
        "7400":   { vcc: "DIT1_24",  gnd: "DIT1_15",  pins: ["DIT1_12","DIT1_1","DIT1_13","DIT1_2","DIT1_14","DIT1_3","DIT1_38","DIT1_26","DIT1_27","DIT1_25","DIT1_36","DIT1_37"] },
        "7432":   { vcc: "DIT1_28",  gnd: "DIT1_19",  pins: ["DIT1_16","DIT1_5","DIT1_17","DIT1_6","DIT1_18","DIT1_7","DIT1_42","DIT1_30","DIT1_31","DIT1_29","DIT1_40","DIT1_41"] },
        "7476L":  { vcc: "DIT1_10",  gnd: "DIT1_33",  pins: ["DIT1_8","DIT1_20","DIT1_9","DIT1_21","DIT1_43","DIT1_32","DIT1_44","DIT1_22","DIT1_11","DIT1_23","DIT1_35","DIT1_45","DIT1_34","DIT1_46"] },
        "7404":   { vcc: "DIT1_69",  gnd: "DIT1_61",  pins: ["DIT1_58","DIT1_47","DIT1_59","DIT1_48","DIT1_60","DIT1_49","DIT1_82","DIT1_72","DIT1_81","DIT1_71","DIT1_80","DIT1_70"] },
        "7495":   { vcc: "DIT1_83",  gnd: "DIT1_64",  pins: ["DIT1_50","DIT1_39","DIT1_62","DIT1_51","DIT1_63","DIT1_52","DIT1_94","DIT1_73","DIT1_84","DIT1_74","DIT1_85","DIT1_75"] },
        "7490":   { vcc: "DIT1_56",  gnd: "DIT1_89",  pins: ["DIT1_54","DIT1_66","DIT1_55","DIT1_68","DIT1_57","DIT1_87","DIT1_88","DIT1_78","DIT1_79","DIT1_90"] },
        "7408":   { vcc: "DIT1_114", gnd: "DIT1_105", pins: ["DIT1_102","DIT1_91","DIT1_103","DIT1_92","DIT1_104","DIT1_93","DIT1_116","DIT1_128","DIT1_117","DIT1_126","DIT1_115","DIT1_127"] },
        "7486":   { vcc: "DIT1_118", gnd: "DIT1_109", pins: ["DIT1_106","DIT1_95","DIT1_107","DIT1_96","DIT1_108","DIT1_97","DIT1_120","DIT1_132","DIT1_121","DIT1_130","DIT1_119","DIT1_131"] },
        "7476R":  { vcc: "DIT1_100", gnd: "DIT1_123", pins: ["DIT1_98","DIT1_110","DIT1_99","DIT1_111","DIT1_133","DIT1_122","DIT1_134","DIT1_112","DIT1_101","DIT1_113","DIT1_125","DIT1_135","DIT1_124","DIT1_136"] },
      };

      const ditWires = state.wiresByPanel.DIT1 || [];
      const touched = new Set();
      for (const w of ditWires) { touched.add(w.a); touched.add(w.b); }

      const isPowered = {};
      for (const [icName, spec] of Object.entries(icPower)) {
        const vOk = dsu.connected(spec.vcc, "RAIL_VCC");
        const gOk = dsu.connected(spec.gnd, "RAIL_GND");
        isPowered[icName] = vOk && gOk;
        const used = spec.pins.some((p) => touched.has(p));
        if (used && !isPowered[icName]) {
          const miss = [];
          if (!vOk) miss.push(`+5V → pin ${spec.vcc.slice(5)} (V+)`);
          if (!gOk) miss.push(`GND → pin ${spec.gnd.slice(5)} (G)`);
          warningsSet.add(`IC ${icName} has no power! Connect ${miss.join(" and ")}.`);
        }
      }

      const gateSpecs = [
        // 7400 Quad NAND
        { ic: "7400", out: "DIT1_13", a: "DIT1_12", b: "DIT1_1", op: "nand", lbl: "7400 Y1" },
        { ic: "7400", out: "DIT1_3", a: "DIT1_2", b: "DIT1_14", op: "nand", lbl: "7400 Y2" },
        { ic: "7400", out: "DIT1_27", a: "DIT1_38", b: "DIT1_26", op: "nand", lbl: "7400 Y3" },
        { ic: "7400", out: "DIT1_37", a: "DIT1_25", b: "DIT1_36", op: "nand", lbl: "7400 Y4" },
        // 7432 Quad OR
        { ic: "7432", out: "DIT1_17", a: "DIT1_16", b: "DIT1_5", op: "or", lbl: "7432 Y1" },
        { ic: "7432", out: "DIT1_7", a: "DIT1_6", b: "DIT1_18", op: "or", lbl: "7432 Y2" },
        { ic: "7432", out: "DIT1_31", a: "DIT1_42", b: "DIT1_30", op: "or", lbl: "7432 Y3" },
        { ic: "7432", out: "DIT1_41", a: "DIT1_29", b: "DIT1_40", op: "or", lbl: "7432 Y4" },
        // 7404 Hex NOT
        { ic: "7404", out: "DIT1_47", a: "DIT1_58", op: "not", lbl: "7404 Y1" },
        { ic: "7404", out: "DIT1_48", a: "DIT1_59", op: "not", lbl: "7404 Y2" },
        { ic: "7404", out: "DIT1_49", a: "DIT1_60", op: "not", lbl: "7404 Y3" },
        { ic: "7404", out: "DIT1_72", a: "DIT1_82", op: "not", lbl: "7404 Y4" },
        { ic: "7404", out: "DIT1_71", a: "DIT1_81", op: "not", lbl: "7404 Y5" },
        { ic: "7404", out: "DIT1_70", a: "DIT1_80", op: "not", lbl: "7404 Y6" },
        // 7408 Quad AND
        { ic: "7408", out: "DIT1_103", a: "DIT1_102", b: "DIT1_91", op: "and", lbl: "7408 Y1" },
        { ic: "7408", out: "DIT1_93", a: "DIT1_92", b: "DIT1_104", op: "and", lbl: "7408 Y2" },
        { ic: "7408", out: "DIT1_117", a: "DIT1_116", b: "DIT1_128", op: "and", lbl: "7408 Y3" },
        { ic: "7408", out: "DIT1_127", a: "DIT1_126", b: "DIT1_115", op: "and", lbl: "7408 Y4" },
        // 7486 Quad XOR
        { ic: "7486", out: "DIT1_107", a: "DIT1_106", b: "DIT1_95", op: "xor", lbl: "7486 Y1" },
        { ic: "7486", out: "DIT1_97", a: "DIT1_96", b: "DIT1_108", op: "xor", lbl: "7486 Y2" },
        { ic: "7486", out: "DIT1_121", a: "DIT1_120", b: "DIT1_132", op: "xor", lbl: "7486 Y3" },
        { ic: "7486", out: "DIT1_131", a: "DIT1_130", b: "DIT1_119", op: "xor", lbl: "7486 Y4" },
      ];

      const jkSpecs = [
        { ic: "7476L", ck: "DIT1_8", pr: "DIT1_20", cr: "DIT1_9", j: "DIT1_21", k: "DIT1_43", q: "DIT1_32", qb: "DIT1_44", lbl: "7476-L1" },
        { ic: "7476L", ck: "DIT1_22", pr: "DIT1_11", cr: "DIT1_23", j: "DIT1_35", k: "DIT1_45", q: "DIT1_34", qb: "DIT1_46", lbl: "7476-L2" },
        { ic: "7476R", ck: "DIT1_98", pr: "DIT1_110", cr: "DIT1_99", j: "DIT1_111", k: "DIT1_133", q: "DIT1_122", qb: "DIT1_134", lbl: "7476-R1" },
        { ic: "7476R", ck: "DIT1_112", pr: "DIT1_101", cr: "DIT1_113", j: "DIT1_125", k: "DIT1_135", q: "DIT1_124", qb: "DIT1_136", lbl: "7476-R2" },
      ];

      let nets = null;
      for (let pass = 0; pass < 8; pass++) {
        const drivers = getBaseRackDrivers();

        // ONLY drive outputs of ICs that actually have V+ and G connected!
        for (const g of gateSpecs) {
          if (!isPowered[g.ic]) continue;
          const val = d.gates[g.out] ?? 0;
          drivers.push({ node: g.out, v: val ? 5 : 0, label: g.lbl });
        }

        jkSpecs.forEach((s, i) => {
          if (!isPowered[s.ic]) return;
          drivers.push({ node: s.q, v: d.jk[i] ? 5 : 0, label: `${s.lbl} Q` });
          drivers.push({ node: s.qb, v: d.jk[i] ? 0 : 5, label: `${s.lbl} Q'` });
        });

        if (isPowered["7495"]) {
          drivers.push({ node: "DIT1_94", v: d.sr95[0] ? 5 : 0, label: "7495 Qa" });
          drivers.push({ node: "DIT1_73", v: d.sr95[1] ? 5 : 0, label: "7495 Qb" });
          drivers.push({ node: "DIT1_84", v: d.sr95[2] ? 5 : 0, label: "7495 Qc" });
          drivers.push({ node: "DIT1_74", v: d.sr95[3] ? 5 : 0, label: "7495 Qd" });
        }

        if (isPowered["7490"]) {
          const qa90 = d.cnt90Qa;
          const qb90 = (d.cnt90Mod5 >> 0) & 1;
          const qc90 = (d.cnt90Mod5 >> 1) & 1;
          const qd90 = (d.cnt90Mod5 >> 2) & 1;
          drivers.push({ node: "DIT1_88", v: qa90 ? 5 : 0, label: "7490 Qa" });
          drivers.push({ node: "DIT1_79", v: qb90 ? 5 : 0, label: "7490 Qb" });
          drivers.push({ node: "DIT1_90", v: qc90 ? 5 : 0, label: "7490 Qc" });
          drivers.push({ node: "DIT1_78", v: qd90 ? 5 : 0, label: "7490 Qd" });
        }

        nets = resolveNets(dsu, drivers);
        if (pass === 7) {
          nets.shortWarnings.forEach((w) => warningsSet.add(w));
        }

        // 1. Evaluate powered combinational logic gates
        for (const g of gateSpecs) {
          if (!isPowered[g.ic]) { d.gates[g.out] = 0; continue; }
          const va = nets.getLogic(g.a, 0);
          const vb = g.b ? nets.getLogic(g.b, 0) : 0;
          let y = 0;
          if (g.op === "nand") y = va && vb ? 0 : 1;
          else if (g.op === "or") y = va || vb ? 1 : 0;
          else if (g.op === "and") y = va && vb ? 1 : 0;
          else if (g.op === "xor") y = va ^ vb;
          else if (g.op === "not") y = va ? 0 : 1;
          d.gates[g.out] = y;
        }

        // 2. Evaluate powered 7476 JK Flip-Flops
        const nextJk = [...d.jk];
        jkSpecs.forEach((s, i) => {
          if (!isPowered[s.ic]) { nextJk[i] = 0; return; }
          const pr = nets.getLogic(s.pr, 1);
          const cr = nets.getLogic(s.cr, 1);
          const ck = nets.getLogic(s.ck, 0);
          if (pr === 0) nextJk[i] = 1;
          else if (cr === 0) nextJk[i] = 0;
          else if (d.prevJkClk[i] === 1 && ck === 0) {
            const j = nets.getLogic(s.j, 1);
            const k = nets.getLogic(s.k, 1);
            if (j === 0 && k === 1) nextJk[i] = 0;
            else if (j === 1 && k === 0) nextJk[i] = 1;
            else if (j === 1 && k === 1) nextJk[i] = 1 - d.jk[i];
          }
          d.prevJkClk[i] = ck;
        });
        d.jk = nextJk;

        // 3. Evaluate powered 7495 Shift Register
        if (isPowered["7495"]) {
          const mode95 = nets.getLogic("DIT1_52", 0);
          const ck1 = nets.getLogic("DIT1_85", 0);
          const ck2 = nets.getLogic("DIT1_75", 0);
          if (mode95 === 0 && d.prev95Ck1 === 1 && ck1 === 0) {
            const ser = nets.getLogic("DIT1_50", 0);
            d.sr95 = [ser, d.sr95[0], d.sr95[1], d.sr95[2]];
          } else if (mode95 === 1 && d.prev95Ck2 === 1 && ck2 === 0) {
            d.sr95 = [
              nets.getLogic("DIT1_39", 0),
              nets.getLogic("DIT1_62", 0),
              nets.getLogic("DIT1_51", 0),
              nets.getLogic("DIT1_63", 0),
            ];
          }
          d.prev95Ck1 = ck1;
          d.prev95Ck2 = ck2;
        }

        // 4. Evaluate powered 7490 Decade Counter
        if (isPowered["7490"]) {
          const r01 = nets.getLogic("DIT1_66", 0);
          const r02 = nets.getLogic("DIT1_55", 0);
          const r91 = nets.getLogic("DIT1_68", 0);
          const r92 = nets.getLogic("DIT1_57", 0);
          const cka = nets.getLogic("DIT1_87", 0);
          const ckb = nets.getLogic("DIT1_54", 0);

          if (r91 === 1 && r92 === 1) {
            d.cnt90Qa = 1;
            d.cnt90Mod5 = 4;
          } else if (r01 === 1 && r02 === 1) {
            d.cnt90Qa = 0;
            d.cnt90Mod5 = 0;
          } else {
            if (d.prev90A === 1 && cka === 0) d.cnt90Qa = 1 - d.cnt90Qa;
            if (d.prev90B === 1 && ckb === 0) d.cnt90Mod5 = (d.cnt90Mod5 + 1) % 5;
          }
          d.prev90A = cka;
          d.prev90B = ckb;
        }
      }

      state.leds = {};
      updateRackInstruments(nets, warningsSet);
      return nets;
    }

    function solve() {
      if (!state.powerOn) {
        state.leds = {};
        state.rackLeds = {
          R_L1: false, R_L2: false, R_L3: false, R_L4: false, R_L5: false,
          R_L6: false, R_L7: false, R_L8: false, R_L9: false, R_L10: false,
        };
        state.segDigits = { d4: "", d3: "", d2: "", d1: "" };
        state.dpmText = "";
        state.tbDpmText = "";
        state.tbMaText = "";
        state.tbAnalogVolt = 0;
        state.tbAnalogAmp = 0;
        state.dpmWave = null;
        state.probeState = "float";
        state.warnings = ["Main Trainer Power (PWR) is OFF. Click PWR in the top-right bar to power the kit."];
        return;
      }
      if (state.activePanel === "P13") {
        solveP13();
      } else if (state.activePanel === "P15") {
        solveP15();
      } else if (state.activePanel === "DIT1") {
        solveDIT1();
      } else {
        solveP26();
      }
    }

    function addWire(a, b, color) {
      if (a === b) return false;
      const list = state.wiresByPanel[state.activePanel];
      // Prevent exact duplicate wire between same two sockets
      const exists = list.some(
        (w) => (w.a === a && w.b === b) || (w.a === b && w.b === a)
      );
      if (exists) return false;
      list.push({ id: `w_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, a, b, color });
      solve();
      return true;
    }

    function removeWire(wireId) {
      const list = state.wiresByPanel[state.activePanel];
      const idx = list.findIndex((w) => w.id === wireId);
      if (idx >= 0) {
        list.splice(idx, 1);
        solve();
        return true;
      }
      return false;
    }

    function undoWire() {
      const list = state.wiresByPanel[state.activePanel];
      if (list.length > 0) {
        list.pop();
        solve();
        return true;
      }
      return false;
    }

    function clearWires() {
      state.wiresByPanel[state.activePanel] = [];
      solve();
    }

    function setWires(panelId, wirePairs, palette) {
      state.wiresByPanel[panelId] = wirePairs.map((pair, idx) => ({
        id: `auto_${idx}_${Date.now()}`,
        a: pair[0],
        b: pair[1],
        color: pair[2] || palette[idx % palette.length],
      }));
      solve();
    }

    function getActiveDSU() {
      return buildBaseDSU(state.activePanel, null);
    }

    // Convenience: emit clock/pulser edge
    function emitClockEdge(level) {
      state.clkLevel = level ? 1 : 0;
      solve();
    }

    function setPulser(which, level) {
      if (which === "A") state.pswA = level ? 1 : 0;
      else state.pswB = level ? 1 : 0;
      solve();
    }

    // Helper for Johnson/Ring counter quick-reset (momentarily clears 7476 to 0000)
    function pulseReset7476() {
      state.ff7476 = [0, 0, 0, 0];
      solve();
    }

    // Helper for Ring Counter quick-load 1000
    function loadRing1000() {
      state.ff7476 = [1, 0, 0, 0];
      solve();
    }

    return {
      state,
      solve,
      resetICs,
      addWire,
      removeWire,
      undoWire,
      clearWires,
      setWires,
      getActiveDSU,
      emitClockEdge,
      setPulser,
      pulseReset7476,
      loadRing1000,
    };
  }

  return { createEngine };
})();
