/* ============================================================================
 * app.js — Interactive Trainer Kit Controller (Full Hardware Chassis Edition)
 * Supports TOP BOARD, DIO-I (10 LEDs, 10 Switches, PSW A/B, Logic Probe),
 * Swappable Panels (P13, P15, P26, DIT-I), DTFFG-I (4-Digit 7-Seg, DPM, FGen)
 * and Interactive Lab Manual Modal
 * ============================================================================ */

(function () {
  const AUTO_PALETTE = [
    "#e11d48",
    "#2563eb",
    "#10b981",
    "#f97316",
    "#eab308",
    "#1e293b",
    "#9333ea",
  ];

  const engine = window.TrainerEngine.createEngine();

  // UI state
  let selectedSocketId = null;
  let pointerPos = null;
  let wireColorMode = "auto";
  let autoColorIdx = 0;
  let autoClkOn = false;
  let autoClkTimer = null;
  let autoClkHz = 1;
  let activeExpId = window.TRAINER_EXPERIMENTS[0].id;
  let lastCheckMessage = null;
  let hintSockets = [];
  let lastAddedWireId = null;

  // DOM refs
  const chassisEl = document.getElementById("trainer-chassis");
  const panelSurfaceEl = document.getElementById("panel-surface");
  const wireLayerEl = document.getElementById("wire-layer");
  const statusTextEl = document.getElementById("status-text");
  const wireCountPillEl = document.getElementById("wire-count-pill");
  const alertsBarEl = document.getElementById("alerts-bar");
  const expSelectEl = document.getElementById("experiment-select");
  const guideBodyEl = document.getElementById("guide-body");
  const headerPwrDotEl = document.getElementById("header-pwr-dot");
  const powerBtnEl = document.getElementById("btn-power");

  // Clock / Pulser
  const clkLedEl = document.getElementById("clk-led");
  const btnAutoClkEl = document.getElementById("btn-auto-clk");
  const clkFreqSelectEl = document.getElementById("clk-freq-select");
  const btnPulseClkEl = document.getElementById("btn-pulse-clk");
  const btnPswAEl = document.getElementById("btn-pswa");
  const btnPswBEl = document.getElementById("btn-pswb");

  // Top board
  const tbDpmScreenEl = document.getElementById("tb-dpm-screen");
  const tbDpmUnitEl = document.getElementById("tb-dpm-unit");
  const tbMaScreenEl = document.getElementById("tb-ma-screen");
  const needleVoltEl = document.getElementById("needle-volt");
  const needleAmpEl = document.getElementById("needle-amp");
  const analogVValEl = document.getElementById("analog-v-val");
  const analogAValEl = document.getElementById("analog-a-val");
  const tbPotSliderEl = document.getElementById("tb-pot-slider");
  const tbPotValEl = document.getElementById("tb-pot-val");
  const varSliderEl = document.getElementById("var-v-slider");
  const varBadgeEl = document.getElementById("var-v-badge");
  let fgenTtlTimer = null;

  // Right DTFFG-I
  const segDigit4El = document.getElementById("seg-digit-4");
  const segDigit3El = document.getElementById("seg-digit-3");
  const segDigit2El = document.getElementById("seg-digit-2");
  const segDigit1El = document.getElementById("seg-digit-1");
  const dpmScreenEl = document.getElementById("dpm-screen");
  const croCanvas = document.getElementById("mini-cro");
  const croCtx = croCanvas.getContext("2d");

  // Probe
  const probeHiEl = document.getElementById("probe-hi");
  const probeLoEl = document.getElementById("probe-lo");

  // Mini Experiment Card & Lab Manual Modal
  const miniProgressEl = document.getElementById("mini-progress");
  const miniExpTitleEl = document.getElementById("mini-exp-title");
  const miniExpDescEl = document.getElementById("mini-exp-desc");
  const miniHelperBtnEl = document.getElementById("btn-exp-helper-inline");
  const miniCheckMsgEl = document.getElementById("mini-check-msg");
  const manualModalEl = document.getElementById("manual-modal");
  const modalExpTitleEl = document.getElementById("modal-exp-title");
  const modalExpSubEl = document.getElementById("modal-exp-sub");

  /* -------------------- 1. BUILD DIO-I (10 LEDs + 10 SWITCHES) -------------------- */
  function buildDioPanel() {
    const ledsWrap = document.getElementById("dio-leds-container");
    ledsWrap.innerHTML = "";
    for (let i = 1; i <= 10; i++) {
      const cell = document.createElement("div");
      cell.className = "dio-led-cell";
      cell.innerHTML = `
        <div class="dio-led" id="led-R_L${i}" title="Logic Indicator L${i}"></div>
        <span class="dio-lbl">L${i}</span>
        <button type="button" class="jack" data-socket-id="R_L${i}" title="Logic Indicator L${i} Input"></button>
      `;
      ledsWrap.appendChild(cell);
    }

    const swWrap = document.getElementById("dio-switches-container");
    swWrap.innerHTML = "";
    for (let i = 1; i <= 10; i++) {
      const sw = `SW${i}`;
      const cell = document.createElement("div");
      cell.className = "dio-sw-cell";
      cell.innerHTML = `
        <button type="button" class="toggle-lever" id="lever-${sw}" title="Toggle ${sw} between LOW (0V) and HIGH (+5V)"></button>
        <span class="dio-lbl">${sw}</span>
        <button type="button" class="jack" data-socket-id="${sw}" title="${sw} Output (IP${i})"></button>
      `;
      swWrap.appendChild(cell);

      cell.querySelector(`#lever-${sw}`).addEventListener("click", () => {
        engine.state.switches[sw] = engine.state.switches[sw] ? 0 : 1;
        engine.solve();
        syncUI();
      });
    }
  }

  /* -------------------- 2. RENDER CENTER PANEL (P13 / P15 / P26 / DIT1) -------------------- */
  function toPctX(x) {
    return `${(x / 720) * 100}%`;
  }
  function toPctY(y) {
    return `${(y / 540) * 100}%`;
  }

  function bindAllStaticJacks() {
    chassisEl.querySelectorAll(".jack[data-socket-id]").forEach((el) => {
      if (!el.dataset.bound) {
        el.dataset.bound = "1";
        el.addEventListener("click", (e) => {
          e.stopPropagation();
          handleSocketClick(el.dataset.socketId);
        });
      }
    });
  }

  function renderActivePanel() {
    const panel = window.TRAINER_PANELS[engine.state.activePanel];
    panelSurfaceEl.classList.remove("panel-swap-anim");
    void panelSurfaceEl.offsetWidth; // restart crisp module slide-in animation
    panelSurfaceEl.classList.add("panel-swap-anim");
    panelSurfaceEl.classList.toggle("compact-sockets", !!panel.compactSockets);
    panelSurfaceEl.innerHTML = panel.buildSvg();

    // Render panel sockets using percentage coordinates so they scale cleanly with the 780x585 bay
    for (const sk of panel.sockets) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "socket-btn";
      btn.dataset.socketId = sk.id;
      btn.style.left = toPctX(sk.x);
      btn.style.top = toPctY(sk.y);
      btn.title = `Pin ${sk.num}: ${sk.label}`;
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        handleSocketClick(sk.id);
      });
      panelSurfaceEl.appendChild(btn);
    }

    // Render panel LEDs
    for (const led of panel.leds) {
      const el = document.createElement("div");
      el.className = "panel-led";
      el.id = `led-${led.id}`;
      el.style.left = toPctX(led.x);
      el.style.top = toPctY(led.y);
      el.title = led.label;
      panelSurfaceEl.appendChild(el);
    }

    // Render P26 Rotary Potentiometers
    for (const pot of panel.pots) {
      const wrap = document.createElement("div");
      wrap.className = "pot-knob-wrap";
      wrap.style.left = toPctX(pot.x);
      wrap.style.top = toPctY(pot.y);
      wrap.innerHTML = `
        <div class="pot-knob" id="knob-${pot.id}" title="Drag up/down or scroll to adjust ${pot.id} (-5V to +5V)">
          <div class="pot-pointer" id="ptr-${pot.id}"></div>
        </div>
        <div class="pot-readout" id="val-${pot.id}">+0.00V</div>
      `;
      panelSurfaceEl.appendChild(wrap);

      const knobEl = wrap.querySelector(`#knob-${pot.id}`);
      let dragging = false;
      let startY = 0;
      let startVal = 0;

      knobEl.addEventListener("mousedown", (e) => {
        e.preventDefault();
        dragging = true;
        startY = e.clientY;
        startVal = engine.state.pots[pot.id];
      });
      window.addEventListener("mousemove", (e) => {
        if (!dragging) return;
        const delta = (startY - e.clientY) * 0.05;
        const next = Math.max(-5, Math.min(5, Math.round((startVal + delta) * 20) / 20));
        engine.state.pots[pot.id] = next;
        engine.solve();
        syncUI();
      });
      window.addEventListener("mouseup", () => {
        dragging = false;
      });
      knobEl.addEventListener(
        "wheel",
        (e) => {
          e.preventDefault();
          const step = e.deltaY < 0 ? 0.25 : -0.25;
          const next = Math.max(
            -5,
            Math.min(5, Math.round((engine.state.pots[pot.id] + step) * 20) / 20)
          );
          engine.state.pots[pot.id] = next;
          engine.solve();
          syncUI();
        },
        { passive: false }
      );
    }

    // Render P26 R-2R switches
    for (const sw of panel.r2rSwitches) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "r2r-switch";
      btn.id = `r2r-${sw.id}`;
      btn.style.left = toPctX(sw.x);
      btn.style.top = toPctY(sw.y);
      btn.textContent = "0";
      btn.title = `Toggle ${sw.label} (0 = Lo, 1 = Hi)`;
      btn.addEventListener("click", () => {
        engine.state.r2r[sw.id] = engine.state.r2r[sw.id] ? 0 : 1;
        engine.solve();
        syncUI();
      });
      panelSurfaceEl.appendChild(btn);
    }

    bindAllStaticJacks();
    selectedSocketId = null;
    hintSockets = [];
    engine.solve();
    syncUI();
  }

  /* -------------------- 3. PATCH CORD WIRING -------------------- */
  function getSocketElement(socketId) {
    return chassisEl.querySelector(`[data-socket-id="${socketId}"]`);
  }

  function getSocketCenter(socketId) {
    const el = getSocketElement(socketId);
    if (!el) return null;
    const cRect = chassisEl.getBoundingClientRect();
    const sRect = el.getBoundingClientRect();
    return {
      x: sRect.left - cRect.left + sRect.width / 2,
      y: sRect.top - cRect.top + sRect.height / 2,
    };
  }

  function pickNextColor() {
    if (wireColorMode !== "auto") return wireColorMode;
    const c = AUTO_PALETTE[autoColorIdx % AUTO_PALETTE.length];
    autoColorIdx++;
    return c;
  }

  function formatSocketName(id) {
    if (id.startsWith("P13_")) return `P13 Pin ${id.slice(4)}`;
    if (id.startsWith("P15_")) return `P15 Pin ${id.slice(4)}`;
    if (id.startsWith("P26_")) return `P26 Pin ${id.slice(4)}`;
    if (id.startsWith("DIT1_")) return `DIT-I Pin ${id.slice(5)}`;
    if (id.startsWith("R_L")) return `DIO-I ${id.slice(2)}`;
    if (id === "R_CLK") return "Master CLK O/P";
    if (id === "R_VCC") return "Top Board +5V";
    if (id === "R_GND") return "Top Board GND";
    if (id === "R_P12") return "Top Board +12V";
    if (id === "R_N12") return "Top Board -12V";
    if (id === "TB_VVAR") return "Variable Supply (Vvar)";
    if (id === "TB_VGND") return "Variable Supply GND";
    if (id === "TB_POT_A") return "1KΩ Pot Terminal A";
    if (id === "TB_POT_W") return "1KΩ Pot Wiper";
    if (id === "TB_POT_B") return "1KΩ Pot Terminal B";
    if (id === "TB_VM_P") return "15V Voltmeter V(+)";
    if (id === "TB_VM_N") return "15V Voltmeter COM";
    if (id === "TB_AM_P") return "1A Ammeter A(+)";
    if (id === "TB_AM_N") return "1A Ammeter COM";
    if (id === "TB_DPM_P") return "Top DPM (+)";
    if (id === "TB_DPM_N") return "Top DPM (-)";
    if (id === "TB_MA_P") return "Milliammeter mA(+)";
    if (id === "TB_MA_N") return "Milliammeter mA(-)";
    if (id === "DPM_VM") return "DPM Vm(+)";
    if (id === "DPM_VNEG") return "DPM Vm(-)";
    if (id === "FGEN_OUT") return "Func Gen Wave O/P";
    if (id === "FGEN_TTL") return "Func Gen TTL Clock";
    if (id === "PROBE_IN") return "Logic Probe Input";
    return id;
  }

  function handleSocketClick(socketId) {
    hintSockets = [];
    if (!selectedSocketId) {
      selectedSocketId = socketId;
      statusTextEl.textContent = `Wiring from ${formatSocketName(socketId)} — click destination jack (Esc to cancel).`;
      syncUI();
      return;
    }

    if (selectedSocketId === socketId) {
      selectedSocketId = null;
      statusTextEl.textContent = "Selection cancelled.";
      syncUI();
      return;
    }

    const added = engine.addWire(selectedSocketId, socketId, pickNextColor());
    if (added) {
      const list = engine.state.wiresByPanel[engine.state.activePanel];
      lastAddedWireId = list[list.length - 1]?.id || null;
      statusTextEl.textContent = `Connected ${formatSocketName(selectedSocketId)} ↔ ${formatSocketName(socketId)}. Click any cord to unplug.`;
    } else {
      statusTextEl.textContent = `Cord between ${formatSocketName(selectedSocketId)} and ${formatSocketName(socketId)} already exists.`;
    }
    selectedSocketId = null;
    pointerPos = null;
    lastCheckMessage = null;
    syncUI();
  }

  chassisEl.addEventListener("mousemove", (e) => {
    if (!selectedSocketId) return;
    const rect = chassisEl.getBoundingClientRect();
    pointerPos = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    renderWires();
  });

  chassisEl.addEventListener("click", () => {
    if (selectedSocketId) {
      selectedSocketId = null;
      pointerPos = null;
      statusTextEl.textContent = "Click any jack socket to start a patch cord.";
      syncUI();
    }
  });

  function makeDroopPath(p1, p2, seed) {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const dist = Math.hypot(dx, dy);
    const sag = Math.min(88, 18 + dist * 0.19 + ((seed % 5) - 2) * 5);
    const cx = (p1.x + p2.x) / 2;
    const cy = Math.max(p1.y, p2.y) + sag;
    return `M ${p1.x} ${p1.y} Q ${cx} ${cy} ${p2.x} ${p2.y}`;
  }

  function renderWires() {
    const wires = engine.state.wiresByPanel[engine.state.activePanel] || [];
    wireCountPillEl.textContent = `${wires.length} cord${wires.length === 1 ? "" : "s"}`;

    const counts = {};
    for (const w of wires) {
      counts[w.a] = (counts[w.a] || 0) + 1;
      counts[w.b] = (counts[w.b] || 0) + 1;
    }

    chassisEl.querySelectorAll("[data-socket-id]").forEach((el) => {
      const id = el.dataset.socketId;
      el.classList.toggle("selected", id === selectedSocketId);
      el.classList.toggle("hint-target", hintSockets.includes(id));

      const logic = engine.state.socketLogic[id];
      const volt = engine.state.socketVoltages[id];
      el.classList.toggle("logic-high", logic === 1);

      // Update live real-time voltage/logic readout in native tooltip!
      if (!el.dataset.baseTitle) el.dataset.baseTitle = el.title || formatSocketName(id);
      if (engine.state.powerOn && volt !== null && volt !== undefined) {
        el.title = `${el.dataset.baseTitle}  •  LIVE: ${volt >= 0 ? "+" : ""}${volt.toFixed(2)}V (${logic === 1 ? "HIGH" : "LOW"})`;
      } else {
        el.title = `${el.dataset.baseTitle}  •  Floating`;
      }

      let badge = el.querySelector(".socket-badge");
      if (counts[id] > 1) {
        if (!badge) {
          badge = document.createElement("span");
          badge.className = "socket-badge";
          el.appendChild(badge);
        }
        badge.textContent = counts[id];
      } else if (badge) {
        badge.remove();
      }
    });

    const parts = [];
    wires.forEach((w, idx) => {
      const p1 = getSocketCenter(w.a);
      const p2 = getSocketCenter(w.b);
      if (!p1 || !p2) return;
      const d = makeDroopPath(p1, p2, idx);
      const isJustAdded = w.id === lastAddedWireId;
      const va = engine.state.socketVoltages[w.a];
      const isEnergized =
        engine.state.powerOn &&
        ((va !== null && va !== undefined && Math.abs(va) >= 2.2) ||
          w.a === "FGEN_OUT" ||
          w.b === "FGEN_OUT");
      parts.push(`
        <g class="wire-group${isJustAdded ? " just-added" : ""}" data-wire-id="${w.id}">
          <path class="wire-path-shadow" d="${d}" transform="translate(0,3)"/>
          <path class="wire-path" d="${d}" stroke="${w.color}"/>
          ${isEnergized ? `<path class="wire-flow-overlay" d="${d}"/>` : ""}
          <path class="wire-path-hit" d="${d}">
            <title>Click to unplug: ${formatSocketName(w.a)} ↔ ${formatSocketName(w.b)}</title>
          </path>
          <circle class="wire-plug" cx="${p1.x}" cy="${p1.y}" r="4.8" fill="${w.color}"/>
          <circle class="wire-plug" cx="${p2.x}" cy="${p2.y}" r="4.8" fill="${w.color}"/>
        </g>
      `);
    });
    lastAddedWireId = null;

    if (selectedSocketId && pointerPos) {
      const p1 = getSocketCenter(selectedSocketId);
      if (p1) {
        const d = makeDroopPath(p1, pointerPos, 0);
        parts.push(`<path class="wire-preview" d="${d}"/>`);
      }
    }

    wireLayerEl.innerHTML = parts.join("");
    wireLayerEl.querySelectorAll(".wire-group").forEach((g) => {
      g.addEventListener("click", (e) => {
        e.stopPropagation();
        engine.removeWire(g.dataset.wireId);
        lastCheckMessage = null;
        statusTextEl.textContent = "Unplugged patch cord.";
        syncUI();
      });
      g.addEventListener("mouseenter", () => {
        const wid = g.dataset.wireId;
        const wire = wires.find((w) => w.id === wid);
        if (!wire) return;
        const dsu = engine.getActiveDSU();
        const root = dsu.find(wire.a);
        wireLayerEl.querySelectorAll(".wire-group").forEach((other) => {
          const ow = wires.find((w) => w.id === other.dataset.wireId);
          const sameNet = ow && dsu.find(ow.a) === root;
          other.classList.toggle("net-glow", !!sameNet);
          other.classList.toggle("net-dim", !sameNet);
        });
      });
      g.addEventListener("mouseleave", () => {
        wireLayerEl.querySelectorAll(".wire-group").forEach((other) => {
          other.classList.remove("net-glow", "net-dim");
        });
      });
    });
  }

  /* -------------------- 4. CLOCK GENERATOR & DUAL PULSERS -------------------- */
  function pulseMasterClock() {
    btnPulseClkEl.classList.add("pressed");
    btnPswBEl.classList.add("pressed");
    engine.emitClockEdge(1);
    syncUI();
    setTimeout(() => {
      btnPulseClkEl.classList.remove("pressed");
      btnPswBEl.classList.remove("pressed");
      engine.emitClockEdge(0);
      syncUI();
    }, 105);
  }

  btnPulseClkEl.addEventListener("click", pulseMasterClock);

  btnPswAEl.addEventListener("mousedown", (e) => {
    e.preventDefault();
    btnPswAEl.classList.add("pressed");
    engine.setPulser("A", 1);
    syncUI();
  });

  btnPswBEl.addEventListener("mousedown", (e) => {
    e.preventDefault();
    btnPswBEl.classList.add("pressed");
    engine.emitClockEdge(1);
    engine.setPulser("B", 1);
    syncUI();
  });

  window.addEventListener("mouseup", () => {
    if (btnPswAEl.classList.contains("pressed")) {
      btnPswAEl.classList.remove("pressed");
      engine.setPulser("A", 0);
      syncUI();
    }
    if (btnPswBEl.classList.contains("pressed")) {
      btnPswBEl.classList.remove("pressed");
      engine.emitClockEdge(0);
      engine.setPulser("B", 0);
      syncUI();
    }
  });

  function restartAutoClock() {
    if (autoClkTimer) clearInterval(autoClkTimer);
    autoClkTimer = null;
    if (autoClkOn) {
      const halfPeriodMs = Math.round(500 / autoClkHz);
      autoClkTimer = setInterval(() => {
        engine.emitClockEdge(engine.state.clkLevel ? 0 : 1);
        syncUI();
      }, halfPeriodMs);
    }
  }

  btnAutoClkEl.addEventListener("click", () => {
    autoClkOn = !autoClkOn;
    btnAutoClkEl.textContent = autoClkOn ? "Auto CLK: ON" : "Auto CLK: OFF";
    btnAutoClkEl.classList.toggle("active", autoClkOn);
    if (!autoClkOn) engine.emitClockEdge(0);
    restartAutoClock();
    syncUI();
  });

  clkFreqSelectEl.addEventListener("change", () => {
    autoClkHz = Number(clkFreqSelectEl.value);
    restartAutoClock();
  });

  /* -------------------- 5. EXPERIMENTS, MINI CARD & LAB MANUAL MODAL -------------------- */
  function populateExperimentDropdown() {
    expSelectEl.innerHTML = "";
    window.TRAINER_EXPERIMENTS.forEach((exp) => {
      const opt = document.createElement("option");
      opt.value = exp.id;
      opt.textContent = exp.title;
      expSelectEl.appendChild(opt);
    });
    expSelectEl.value = activeExpId;
  }

  function getActiveExp() {
    return window.TRAINER_EXPERIMENTS.find((e) => e.id === activeExpId);
  }

  function switchPanel(panelId) {
    if (engine.state.activePanel === panelId) return;
    engine.state.activePanel = panelId;
    document.querySelectorAll(".tab-btn").forEach((b) =>
      b.classList.toggle("active", b.dataset.panel === panelId)
    );
    const curExp = getActiveExp();
    if (!curExp || curExp.panel !== panelId) {
      const match = window.TRAINER_EXPERIMENTS.find((e) => e.panel === panelId);
      if (match) {
        activeExpId = match.id;
        expSelectEl.value = activeExpId;
      }
    }
    lastCheckMessage = null;
    renderActivePanel();
  }

  function evaluateChecklist(exp) {
    const dsu = engine.getActiveDSU();
    return exp.checks.map((c) => ({
      ...c,
      done: dsu.connected(c.a, c.b),
    }));
  }

  function triggerHelperAction(exp) {
    if (!exp || !exp.helperAction) return;
    if (exp.helperAction.type === "reset7476") {
      engine.pulseReset7476();
      statusTextEl.textContent = "Cleared all four 7476 flip-flops to 0000.";
    } else if (exp.helperAction.type === "loadRing1000") {
      engine.loadRing1000();
      statusTextEl.textContent = "Loaded initial Ring Counter state 1000 (LED1 ON).";
    }
    syncUI();
  }

  function renderExperimentGuides() {
    const exp = getActiveExp();
    if (!exp) return;

    const results = evaluateChecklist(exp);
    const doneCount = results.filter((r) => r.done).length;
    const total = results.length;

    // Update bottom-right mini card
    miniExpTitleEl.textContent = exp.title;
    miniExpDescEl.textContent = exp.summary;
    miniProgressEl.textContent = `${doneCount}/${total}`;
    miniProgressEl.classList.toggle("complete", doneCount === total && total > 0);

    if (exp.helperAction) {
      miniHelperBtnEl.hidden = false;
      miniHelperBtnEl.textContent = exp.helperAction.label;
    } else {
      miniHelperBtnEl.hidden = true;
    }

    if (lastCheckMessage) {
      miniCheckMsgEl.hidden = false;
      miniCheckMsgEl.className = `mini-check-msg ${lastCheckMessage.ok ? "pass" : "partial"}`;
      miniCheckMsgEl.textContent = lastCheckMessage.text;
    } else {
      miniCheckMsgEl.hidden = true;
    }

    // Update Lab Manual modal content
    modalExpTitleEl.textContent = exp.title;
    modalExpSubEl.textContent = exp.summary;

    let html = `<div class="tip-box"><strong>Lab Tip:</strong> ${exp.tip}</div>`;

    html += `
      <div class="exp-card">
        <h3>Wiring Checklist (${doneCount}/${total}) <span style="font-weight:500;color:#94a3b8;font-size:11px;">— click any row to highlight its pins on the trainer</span></h3>
        <ul class="checklist">
          ${results
            .map(
              (r, idx) => `
            <li class="${r.done ? "done" : ""}" data-check-idx="${idx}">
              <span class="chk-icon">${r.done ? "✓" : "○"}</span>
              <span>${r.label}</span>
            </li>`
            )
            .join("")}
        </ul>
      </div>
    `;

    if (exp.table) {
      html += `
        <div class="exp-card">
          <h3>Live Truth / State Table</h3>
          <table class="truth-table">
            <thead><tr>${exp.table.headers.map((h) => `<th>${h}</th>`).join("")}</tr></thead>
            <tbody>
              ${exp.table.rows
                .map((row) => {
                  const isLive = engine.state.powerOn && exp.table.matchRow(engine.state, row);
                  return `<tr class="${isLive ? "live-row" : ""}">${row
                    .map((cell) => `<td>${cell}</td>`)
                    .join("")}</tr>`;
                })
                .join("")}
            </tbody>
          </table>
        </div>
      `;
    }

    guideBodyEl.innerHTML = html;

    guideBodyEl.querySelectorAll(".checklist li").forEach((li) => {
      li.addEventListener("click", () => {
        const idx = Number(li.dataset.checkIdx);
        const item = exp.checks[idx];
        if (item && item.hint) {
          hintSockets = item.hint;
          manualModalEl.hidden = true;
          statusTextEl.textContent = `Highlighted in green: connect ${formatSocketName(item.hint[0])} ↔ ${formatSocketName(item.hint[1])}`;
          renderWires();
        }
      });
    });
  }

  /* -------------------- 6. SYNC ALL VISUAL INDICATORS -------------------- */
  function syncUI() {
    const st = engine.state;

    // Power
    powerBtnEl.classList.toggle("on", st.powerOn);
    headerPwrDotEl.classList.toggle("on", st.powerOn);

    // 10 DIO-I Data Switches
    for (let i = 1; i <= 10; i++) {
      const sw = `SW${i}`;
      const lever = document.getElementById(`lever-${sw}`);
      if (lever) lever.classList.toggle("high", !!st.switches[sw]);
    }

    // 10 DIO-I Logic Indicator LEDs
    for (let i = 1; i <= 10; i++) {
      const lid = `R_L${i}`;
      const el = document.getElementById(`led-${lid}`);
      if (el) el.classList.toggle("on", st.powerOn && !!st.rackLeds[lid]);
    }

    // DIO-I Logic Probe
    probeHiEl.classList.toggle("hi-on", st.powerOn && st.probeState === "hi");
    probeLoEl.classList.toggle("lo-on", st.powerOn && st.probeState === "lo");

    // Clock LED
    clkLedEl.classList.toggle("on", st.powerOn && !!st.clkLevel);

    // Top Board Dual DPMs + Dual Analog Needles (15V Voltmeter & 1A Ammeter)
    tbDpmScreenEl.textContent = st.powerOn ? st.tbDpmText : "";
    tbDpmScreenEl.classList.toggle("off", !st.powerOn);
    tbDpmUnitEl.textContent = st.tbDpmMode === "V" ? "Vdc" : "mAdc";

    tbMaScreenEl.textContent = st.powerOn ? st.tbMaText : "";
    tbMaScreenEl.classList.toggle("off", !st.powerOn);

    // Smooth spring-damped CSS rotation on both analog meter needles!
    const vFrac = st.powerOn ? Math.max(0, Math.min(1, st.tbAnalogVolt / 15)) : 0;
    const vDeg = -65 + vFrac * 130;
    needleVoltEl.style.transform = `rotate(${vDeg.toFixed(1)}deg)`;
    analogVValEl.textContent = st.powerOn ? `${st.tbAnalogVolt.toFixed(1)}V` : "0.0V";

    const aFrac = st.powerOn ? Math.max(0, Math.min(1, st.tbAnalogAmp / 1.0)) : 0;
    const aDeg = -65 + aFrac * 130;
    needleAmpEl.style.transform = `rotate(${aDeg.toFixed(1)}deg)`;
    analogAValEl.textContent = st.powerOn ? `${st.tbAnalogAmp.toFixed(2)}A` : "0.00A";

    // Right 4-Digit 7-Segment Display (ALL 4 DIGITS LIVE!)
    segDigit4El.textContent = st.powerOn ? st.segDigits.d4 : "";
    segDigit3El.textContent = st.powerOn ? st.segDigits.d3 : "";
    segDigit2El.textContent = st.powerOn ? st.segDigits.d2 : "";
    segDigit1El.textContent = st.powerOn ? st.segDigits.d1 : "";
    [segDigit4El, segDigit3El, segDigit2El, segDigit1El].forEach((el) =>
      el.classList.toggle("off", !st.powerOn)
    );

    // Right DPM Screen
    dpmScreenEl.textContent = st.powerOn ? st.dpmText : "";
    dpmScreenEl.classList.toggle("off", !st.powerOn);

    // Center Panel LEDs
    const panel = window.TRAINER_PANELS[st.activePanel];
    for (const led of panel.leds) {
      const el = document.getElementById(`led-${led.id}`);
      if (el) el.classList.toggle("on", !!st.leds[led.id]);
    }

    // P26 Pots & R-2R
    if (st.activePanel === "P26") {
      for (const pot of panel.pots) {
        const v = st.pots[pot.id];
        const ptr = document.getElementById(`ptr-${pot.id}`);
        const read = document.getElementById(`val-${pot.id}`);
        if (ptr) ptr.style.transform = `rotate(${(v / 5.0) * 135}deg)`;
        if (read) read.textContent = `${v >= 0 ? "+" : ""}${v.toFixed(2)}V`;
      }
      for (const sw of panel.r2rSwitches) {
        const btn = document.getElementById(`r2r-${sw.id}`);
        const val = st.r2r[sw.id];
        if (btn) {
          btn.classList.toggle("high", !!val);
          btn.textContent = val ? "1" : "0";
        }
      }
    }

    // Alerts
    if (st.warnings.length > 0) {
      alertsBarEl.hidden = false;
      alertsBarEl.innerHTML = st.warnings.map((w) => `<div>⚠ ${w}</div>`).join("");
    } else {
      alertsBarEl.hidden = true;
    }

    renderWires();
    renderExperimentGuides();
  }

  /* -------------------- 7. MINI-CRO LIVE WAVEFORM -------------------- */
  function drawMiniCRO() {
    const w = croCanvas.width;
    const h = croCanvas.height;
    croCtx.fillStyle = "#061b12";
    croCtx.fillRect(0, 0, w, h);

    croCtx.strokeStyle = "rgba(34, 197, 94, 0.16)";
    croCtx.lineWidth = 1;
    for (let x = 0; x <= w; x += 26) {
      croCtx.beginPath();
      croCtx.moveTo(x, 0);
      croCtx.lineTo(x, h);
      croCtx.stroke();
    }
    croCtx.beginPath();
    croCtx.moveTo(0, h / 2);
    croCtx.lineTo(w, h / 2);
    croCtx.stroke();

    if (engine.state.powerOn && engine.state.dpmWave) {
      const { type, amp, dc } = engine.state.dpmWave;
      const cycles = 1.5 + engine.state.fgenFreq * 0.65;
      engine.state.fgenPhase += 0.04 * engine.state.fgenFreq;
      croCtx.strokeStyle = "#4ade80";
      croCtx.lineWidth = 2;
      croCtx.beginPath();
      for (let x = 0; x < w; x++) {
        const t = (x / w) * Math.PI * 2 * cycles + engine.state.fgenPhase;
        let v = dc;
        if (type === "sine") v = amp * Math.sin(t);
        else if (type === "tri") {
          const norm = ((t / (Math.PI * 2)) % 1 + 1) % 1;
          v = amp * (norm < 0.5 ? 4 * norm - 1 : 3 - 4 * norm);
        }
        const y = h / 2 - (v / 5.5) * (h / 2 - 4);
        if (x === 0) croCtx.moveTo(x, y);
        else croCtx.lineTo(x, y);
      }
      croCtx.stroke();
    }
    requestAnimationFrame(drawMiniCRO);
  }

  /* -------------------- 8. GLOBAL LISTENERS -------------------- */
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchPanel(btn.dataset.panel));
  });

  document.querySelectorAll("#wire-color-picker .swatch").forEach((sw) => {
    sw.addEventListener("click", () => {
      document.querySelectorAll("#wire-color-picker .swatch").forEach((b) => b.classList.remove("active"));
      sw.classList.add("active");
      wireColorMode = sw.dataset.color;
    });
  });

  document.getElementById("btn-undo-wire").addEventListener("click", () => {
    engine.undoWire();
    lastCheckMessage = null;
    syncUI();
  });

  document.getElementById("btn-clear-wires").addEventListener("click", () => {
    engine.clearWires();
    lastCheckMessage = null;
    statusTextEl.textContent = `Cleared all wires on Panel ${engine.state.activePanel}.`;
    syncUI();
  });

  powerBtnEl.addEventListener("click", () => {
    engine.state.powerOn = !engine.state.powerOn;
    if (engine.state.powerOn) engine.resetICs();
    engine.solve();
    syncUI();
  });

  varSliderEl.addEventListener("input", () => {
    engine.state.varVoltage = Number(varSliderEl.value);
    varBadgeEl.textContent = `${engine.state.varVoltage.toFixed(1)} V`;
    engine.solve();
    syncUI();
  });

  tbPotSliderEl.addEventListener("input", () => {
    engine.state.tbPotOhms = Number(tbPotSliderEl.value);
    tbPotValEl.textContent = `${engine.state.tbPotOhms}Ω`;
    engine.solve();
    syncUI();
  });

  document.querySelectorAll(".tb-mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tb-mode-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      engine.state.tbDpmMode = btn.dataset.tbmode;
      engine.solve();
      syncUI();
    });
  });

  document.querySelectorAll(".ma-range-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".ma-range-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      engine.state.tbMaRange = Number(btn.dataset.marange);
      engine.solve();
      syncUI();
    });
  });

  function restartFgenTtl() {
    if (fgenTtlTimer) clearInterval(fgenTtlTimer);
    const halfPeriodMs = Math.round(500 / engine.state.fgenFreq);
    fgenTtlTimer = setInterval(() => {
      if (!engine.state.powerOn) return;
      // Only trigger full solve if FGEN_TTL is actually wired to something!
      const wires = engine.state.wiresByPanel[engine.state.activePanel] || [];
      const used = wires.some((w) => w.a === "FGEN_TTL" || w.b === "FGEN_TTL");
      engine.state.fgenTtlLevel = engine.state.fgenTtlLevel ? 0 : 1;
      if (used) {
        engine.solve();
        syncUI();
      }
    }, halfPeriodMs);
  }

  const fgenFreqEl = document.getElementById("fgen-freq");
  const fgenFreqValEl = document.getElementById("fgen-freq-val");
  fgenFreqEl.addEventListener("input", () => {
    engine.state.fgenFreq = Number(fgenFreqEl.value);
    fgenFreqValEl.textContent = `${engine.state.fgenFreq} Hz`;
    restartFgenTtl();
  });

  document.querySelectorAll(".range-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".range-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      engine.state.dpmRange = Number(btn.dataset.range);
      engine.solve();
      syncUI();
    });
  });

  document.querySelectorAll(".wave-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".wave-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      engine.state.fgenWave = btn.dataset.wave;
      engine.solve();
    });
  });

  const fgenAmpEl = document.getElementById("fgen-amp");
  const fgenAmpValEl = document.getElementById("fgen-amp-val");
  fgenAmpEl.addEventListener("input", () => {
    engine.state.fgenAmp = Number(fgenAmpEl.value);
    fgenAmpValEl.textContent = `${engine.state.fgenAmp.toFixed(1)}V`;
    engine.solve();
  });

  expSelectEl.addEventListener("change", () => {
    activeExpId = expSelectEl.value;
    const exp = getActiveExp();
    lastCheckMessage = null;
    hintSockets = [];
    if (exp && exp.panel !== engine.state.activePanel) {
      switchPanel(exp.panel);
    } else {
      syncUI();
    }
  });

  miniHelperBtnEl.addEventListener("click", () => triggerHelperAction(getActiveExp()));

  document.getElementById("btn-check-wiring").addEventListener("click", () => {
    const exp = getActiveExp();
    if (!exp) return;
    const results = evaluateChecklist(exp);
    const missing = results.filter((r) => !r.done);
    if (missing.length === 0 && engine.state.warnings.length === 0) {
      lastCheckMessage = {
        ok: true,
        text: `All ${results.length}/${results.length} connections verified! Ready to run.`,
      };
    } else if (missing.length === 0) {
      lastCheckMessage = {
        ok: false,
        text: "All required wires present — check the warning bar below the kit.",
      };
    } else {
      hintSockets = missing[0].hint || [];
      lastCheckMessage = {
        ok: false,
        text: `${results.length - missing.length}/${results.length} done. Next: ${missing[0].label}`,
      };
    }
    syncUI();
  });

  document.getElementById("btn-auto-wire").addEventListener("click", () => {
    const exp = getActiveExp();
    if (!exp) return;
    if (exp.panel !== engine.state.activePanel) {
      switchPanel(exp.panel);
    }
    engine.setWires(exp.panel, exp.autoWires, AUTO_PALETTE);
    if (exp.onAutoWire) exp.onAutoWire(engine);
    lastCheckMessage = {
      ok: true,
      text: `Auto-wired "${exp.title}"! Use Pulse CLK / switches / knobs to test.`,
    };
    hintSockets = [];
    syncUI();
  });

  // Lab Manual Modal
  const openManual = () => {
    manualModalEl.hidden = false;
    renderExperimentGuides();
  };
  document.getElementById("btn-lab-manual").addEventListener("click", openManual);
  document.getElementById("btn-open-manual-2").addEventListener("click", openManual);
  document.getElementById("btn-close-modal").addEventListener("click", () => {
    manualModalEl.hidden = true;
  });
  manualModalEl.addEventListener("click", (e) => {
    if (e.target === manualModalEl) manualModalEl.hidden = true;
  });

  // Keyboard shortcuts
  window.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "SELECT") return;
    if (e.code === "Escape") {
      manualModalEl.hidden = true;
      if (selectedSocketId) {
        selectedSocketId = null;
        pointerPos = null;
        syncUI();
      }
    } else if (e.code === "Space") {
      e.preventDefault();
      pulseMasterClock();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      engine.undoWire();
      syncUI();
    }
  });

  window.addEventListener("resize", () => renderWires());

  /* -------------------- 9. BOOT -------------------- */
  buildDioPanel();
  populateExperimentDropdown();
  renderActivePanel();
  restartFgenTtl();
  drawMiniCRO();
})();
