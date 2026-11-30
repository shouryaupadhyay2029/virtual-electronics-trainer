/* ============================================================================
 * app.js — Interactive UI, Patch-Cord Canvas, Rotary Knobs, CRO & Guide Runner
 * ============================================================================ */

(function () {
  const AUTO_PALETTE = [
    "#ef4444",
    "#2563eb",
    "#16a34a",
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
  let autoClkTimer = null;
  let activeExpId = window.TRAINER_EXPERIMENTS[0].id;
  let lastCheckMessage = null;
  let hintSockets = [];

  // DOM refs
  const chassisEl = document.getElementById("trainer-chassis");
  const panelSurfaceEl = document.getElementById("panel-surface");
  const wireLayerEl = document.getElementById("wire-layer");
  const statusTextEl = document.getElementById("status-text");
  const statusDotEl = document.getElementById("status-dot");
  const wireCountPillEl = document.getElementById("wire-count-pill");
  const alertsBarEl = document.getElementById("alerts-bar");
  const expSelectEl = document.getElementById("experiment-select");
  const guideBodyEl = document.getElementById("guide-body");
  const segDigit4El = document.getElementById("seg-digit-4");
  const segDigit3El = document.getElementById("seg-digit-3");
  const dpmScreenEl = document.getElementById("dpm-screen");
  const powerBtnEl = document.getElementById("btn-power");
  const clkLedEl = document.getElementById("clk-led");
  const pswbBtnEl = document.getElementById("btn-pswb");
  const chkAutoClkEl = document.getElementById("chk-auto-clk");
  const croCanvas = document.getElementById("mini-cro");
  const croCtx = croCanvas.getContext("2d");

  /* -------------------- 1. BUILD LEFT RACK SWITCHES -------------------- */
  function buildLeftSwitches() {
    const container = document.getElementById("logic-switches-container");
    container.innerHTML = "";
    ["SW1", "SW2", "SW3", "SW4"].forEach((sw, idx) => {
      const item = document.createElement("div");
      item.className = "sw-item";
      item.innerHTML = `
        <div class="sw-info">
          <span class="sw-name">${sw}</span>
          <span class="sw-state-tag" id="tag-${sw}">L (0)</span>
        </div>
        <button class="toggle-lever" id="lever-${sw}" title="Toggle ${sw} between LOW (0V) and HIGH (+5V)"></button>
        <div class="socket-anchor" data-socket-id="${sw}" title="${sw} Output (IP${idx + 1})"></div>
      `;
      container.appendChild(item);

      item.querySelector(`#lever-${sw}`).addEventListener("click", () => {
        engine.state.switches[sw] = engine.state.switches[sw] ? 0 : 1;
        engine.solve();
        syncUI();
      });
    });
  }

  /* -------------------- 2. RENDER CENTER PANEL (P13 / P26) -------------------- */
  function renderActivePanel() {
    const panel = window.TRAINER_PANELS[engine.state.activePanel];
    panelSurfaceEl.classList.toggle("compact-sockets", !!panel.compactSockets);
    panelSurfaceEl.innerHTML = panel.buildSvg();

    // Render interactive sockets
    for (const sk of panel.sockets) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "socket-btn";
      btn.dataset.socketId = sk.id;
      btn.style.left = `${sk.x}px`;
      btn.style.top = `${sk.y}px`;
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
      el.style.left = `${led.x}px`;
      el.style.top = `${led.y}px`;
      el.title = led.label;
      panelSurfaceEl.appendChild(el);
    }

    // Render P26 Rotary Potentiometers (drag up/down or scroll wheel!)
    for (const pot of panel.pots) {
      const wrap = document.createElement("div");
      wrap.className = "pot-knob-wrap";
      wrap.style.left = `${pot.x}px`;
      wrap.style.top = `${pot.y}px`;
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

    // Render P26 R-2R DAC toggle switches
    for (const sw of panel.r2rSwitches) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "r2r-switch";
      btn.id = `r2r-${sw.id}`;
      btn.style.left = `${sw.x}px`;
      btn.style.top = `${sw.y}px`;
      btn.textContent = "0";
      btn.title = `Toggle ${sw.label} (0 = Lo, 1 = Hi)`;
      btn.addEventListener("click", () => {
        engine.state.r2r[sw.id] = engine.state.r2r[sw.id] ? 0 : 1;
        engine.solve();
        syncUI();
      });
      panelSurfaceEl.appendChild(btn);
    }

    // Bind rack sockets once (safe to re-bind idempotently)
    document.querySelectorAll(".socket-anchor").forEach((el) => {
      if (!el.dataset.bound) {
        el.dataset.bound = "1";
        el.addEventListener("click", (e) => {
          e.stopPropagation();
          handleSocketClick(el.dataset.socketId);
        });
      }
    });

    selectedSocketId = null;
    hintSockets = [];
    engine.solve();
    syncUI();
  }

  /* -------------------- 3. PATCH CORD WIRING INTERACTION -------------------- */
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
    if (id.startsWith("R_L")) return `Indicator ${id.slice(2)}`;
    if (id === "R_CLK") return "TTL CLK O/P";
    if (id === "R_VCC") return "Rack +5V";
    if (id === "R_GND") return "Rack GND";
    if (id === "R_P12") return "Rack +12V";
    if (id === "R_N12") return "Rack -12V";
    if (id === "DPM_VM") return "DPM Vm(+)";
    if (id === "FGEN_OUT") return "Func Gen O/P";
    return id;
  }

  function handleSocketClick(socketId) {
    hintSockets = [];
    if (!selectedSocketId) {
      selectedSocketId = socketId;
      statusDotEl.classList.add("wiring");
      statusTextEl.textContent = `Wiring from ${formatSocketName(socketId)} — click destination socket (or Esc to cancel).`;
      syncUI();
      return;
    }

    if (selectedSocketId === socketId) {
      selectedSocketId = null;
      statusDotEl.classList.remove("wiring");
      statusTextEl.textContent = "Selection cancelled.";
      syncUI();
      return;
    }

    const added = engine.addWire(selectedSocketId, socketId, pickNextColor());
    if (added) {
      statusTextEl.textContent = `Connected ${formatSocketName(selectedSocketId)} ↔ ${formatSocketName(socketId)}. Click any wire to unplug.`;
    } else {
      statusTextEl.textContent = `Wire between ${formatSocketName(selectedSocketId)} and ${formatSocketName(socketId)} already exists.`;
    }
    selectedSocketId = null;
    pointerPos = null;
    statusDotEl.classList.remove("wiring");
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
      statusDotEl.classList.remove("wiring");
      statusTextEl.textContent = "Selection cancelled.";
      syncUI();
    }
  });

  function makeDroopPath(p1, p2, seed) {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const dist = Math.hypot(dx, dy);
    const sag = Math.min(95, 22 + dist * 0.22 + ((seed % 5) - 2) * 5);
    const cx = (p1.x + p2.x) / 2;
    const cy = Math.max(p1.y, p2.y) + sag;
    return `M ${p1.x} ${p1.y} Q ${cx} ${cy} ${p2.x} ${p2.y}`;
  }

  function renderWires() {
    const wires = engine.state.wiresByPanel[engine.state.activePanel] || [];
    wireCountPillEl.textContent = `${wires.length} cord${wires.length === 1 ? "" : "s"}`;

    // Count stacked plugs per socket
    const counts = {};
    for (const w of wires) {
      counts[w.a] = (counts[w.a] || 0) + 1;
      counts[w.b] = (counts[w.b] || 0) + 1;
    }

    // Update socket badges + selected/hint styles
    chassisEl.querySelectorAll("[data-socket-id]").forEach((el) => {
      const id = el.dataset.socketId;
      el.classList.toggle("selected", id === selectedSocketId);
      el.classList.toggle("hint-target", hintSockets.includes(id));

      const logic = engine.state.socketLogic[id];
      el.classList.toggle("logic-high", logic === 1);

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

    // Render SVG cords
    const parts = [];
    wires.forEach((w, idx) => {
      const p1 = getSocketCenter(w.a);
      const p2 = getSocketCenter(w.b);
      if (!p1 || !p2) return;
      const d = makeDroopPath(p1, p2, idx);
      parts.push(`
        <g class="wire-group" data-wire-id="${w.id}">
          <path class="wire-path-shadow" d="${d}" transform="translate(0,3)"/>
          <path class="wire-path" d="${d}" stroke="${w.color}"/>
          <path class="wire-path-hit" d="${d}">
            <title>Click to unplug: ${formatSocketName(w.a)} ↔ ${formatSocketName(w.b)}</title>
          </path>
          <circle class="wire-plug" cx="${p1.x}" cy="${p1.y}" r="5" fill="${w.color}"/>
          <circle class="wire-plug" cx="${p2.x}" cy="${p2.y}" r="5" fill="${w.color}"/>
        </g>
      `);
    });

    // Live preview cord while connecting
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
        const wid = g.dataset.wireId;
        engine.removeWire(wid);
        lastCheckMessage = null;
        statusTextEl.textContent = "Unplugged patch cord.";
        syncUI();
      });
    });
  }

  /* -------------------- 4. CLOCK PULSER & AUTO CLOCK -------------------- */
  function pulseClockOnce() {
    pswbBtnEl.classList.add("pressed");
    engine.emitClockEdge(1);
    syncUI();
    setTimeout(() => {
      pswbBtnEl.classList.remove("pressed");
      engine.emitClockEdge(0);
      syncUI();
    }, 110);
  }

  pswbBtnEl.addEventListener("mousedown", (e) => {
    e.preventDefault();
    pswbBtnEl.classList.add("pressed");
    engine.emitClockEdge(1);
    syncUI();
  });

  window.addEventListener("mouseup", () => {
    if (pswbBtnEl.classList.contains("pressed")) {
      pswbBtnEl.classList.remove("pressed");
      engine.emitClockEdge(0);
      syncUI();
    }
  });

  chkAutoClkEl.addEventListener("change", () => {
    if (chkAutoClkEl.checked) {
      if (autoClkTimer) clearInterval(autoClkTimer);
      autoClkTimer = setInterval(() => {
        engine.emitClockEdge(engine.state.clkLevel ? 0 : 1);
        syncUI();
      }, 500);
    } else {
      clearInterval(autoClkTimer);
      autoClkTimer = null;
      engine.emitClockEdge(0);
      syncUI();
    }
  });

  /* -------------------- 5. EXPERIMENTS SIDEBAR & CHECKER -------------------- */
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
    // Pick first matching experiment for this panel if current belongs to the other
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

  function renderGuideSidebar() {
    const exp = getActiveExp();
    if (!exp) return;

    const results = evaluateChecklist(exp);
    const doneCount = results.filter((r) => r.done).length;
    const total = results.length;

    let html = "";
    if (lastCheckMessage) {
      html += `<div class="check-result ${lastCheckMessage.ok ? "pass" : "partial"}">${lastCheckMessage.text}</div>`;
    }

    html += `
      <div class="exp-card">
        <h3>${exp.title}</h3>
        <p>${exp.summary}</p>
        <div class="tip-box">${exp.tip}</div>
        ${
          exp.helperAction
            ? `<button class="helper-btn" id="btn-exp-helper">${exp.helperAction.label}</button>`
            : ""
        }
      </div>
    `;

    html += `
      <div class="exp-card">
        <h3>Wiring Checklist (${doneCount}/${total}) <span style="font-weight:500;color:#94a3b8;font-size:10.5px;">— click item to highlight pins</span></h3>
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

    // Bind checklist highlight click
    guideBodyEl.querySelectorAll(".checklist li").forEach((li) => {
      li.addEventListener("click", () => {
        const idx = Number(li.dataset.checkIdx);
        const item = exp.checks[idx];
        if (item && item.hint) {
          hintSockets = item.hint;
          statusTextEl.textContent = `Hint highlighted in green: connect ${formatSocketName(item.hint[0])} ↔ ${formatSocketName(item.hint[1])}`;
          renderWires();
        }
      });
    });

    // Bind helper button (e.g., Reset 7476 to 0000 or Load 1000)
    const helperBtn = document.getElementById("btn-exp-helper");
    if (helperBtn && exp.helperAction) {
      helperBtn.addEventListener("click", () => {
        if (exp.helperAction.type === "reset7476") {
          engine.pulseReset7476();
          statusTextEl.textContent = "Cleared all four 7476 flip-flops to 0000.";
        } else if (exp.helperAction.type === "loadRing1000") {
          engine.loadRing1000();
          statusTextEl.textContent = "Loaded initial Ring Counter state 1000 (LED1 ON).";
        }
        syncUI();
      });
    }
  }

  /* -------------------- 6. SYNC ALL VISUAL INDICATORS -------------------- */
  function syncUI() {
    const st = engine.state;

    // Switches
    ["SW1", "SW2", "SW3", "SW4"].forEach((sw) => {
      const val = st.switches[sw];
      const lever = document.getElementById(`lever-${sw}`);
      const tag = document.getElementById(`tag-${sw}`);
      if (lever) lever.classList.toggle("high", !!val);
      if (tag) {
        tag.classList.toggle("high", !!val);
        tag.textContent = val ? "H (1)" : "L (0)";
      }
    });

    // Clock LED
    clkLedEl.classList.toggle("on", st.powerOn && !!st.clkLevel);

    // Power Button
    powerBtnEl.classList.toggle("on", st.powerOn);

    // 7-Segment Displays
    segDigit4El.textContent = st.powerOn ? st.segDigits.d4 : "";
    segDigit3El.textContent = st.powerOn ? st.segDigits.d3 : "";
    segDigit4El.classList.toggle("off", !st.powerOn);
    segDigit3El.classList.toggle("off", !st.powerOn);

    // DPM Screen
    dpmScreenEl.textContent = st.powerOn ? st.dpmText : "";
    dpmScreenEl.classList.toggle("off", !st.powerOn);

    // Left Rack Logic Indicators (DIO-I L1..L4)
    ["R_L1", "R_L2", "R_L3", "R_L4"].forEach((lid) => {
      const el = document.getElementById(`led-${lid}`);
      if (el) el.classList.toggle("on", !!st.rackLeds[lid]);
    });

    // Panel LEDs
    const panel = window.TRAINER_PANELS[st.activePanel];
    for (const led of panel.leds) {
      const el = document.getElementById(`led-${led.id}`);
      if (el) el.classList.toggle("on", !!st.leds[led.id]);
    }

    // P26 Pots & R-2R switches
    if (st.activePanel === "P26") {
      for (const pot of panel.pots) {
        const v = st.pots[pot.id];
        const ptr = document.getElementById(`ptr-${pot.id}`);
        const read = document.getElementById(`val-${pot.id}`);
        if (ptr) {
          const deg = (v / 5.0) * 135; // -135° to +135°
          ptr.style.transform = `rotate(${deg}deg)`;
        }
        if (read) {
          read.textContent = `${v >= 0 ? "+" : ""}${v.toFixed(2)}V`;
        }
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

    // Alerts / Warnings
    if (st.warnings.length > 0) {
      alertsBarEl.hidden = false;
      alertsBarEl.innerHTML = st.warnings.map((w) => `<div>⚠ ${w}</div>`).join("");
    } else {
      alertsBarEl.hidden = true;
    }

    renderWires();
    renderGuideSidebar();
  }

  /* -------------------- 7. LIVE MINI-CRO ANIMATION -------------------- */
  function drawMiniCRO() {
    const w = croCanvas.width;
    const h = croCanvas.height;
    croCtx.fillStyle = "#061b12";
    croCtx.fillRect(0, 0, w, h);

    // Grid
    croCtx.strokeStyle = "rgba(34, 197, 94, 0.16)";
    croCtx.lineWidth = 1;
    for (let x = 0; x <= w; x += 24) {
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
      engine.state.fgenPhase += 0.08;
      croCtx.strokeStyle = "#4ade80";
      croCtx.lineWidth = 2;
      croCtx.beginPath();
      for (let x = 0; x < w; x++) {
        const t = (x / w) * Math.PI * 4 + engine.state.fgenPhase;
        let v = dc;
        if (type === "sine") {
          v = amp * Math.sin(t);
        } else if (type === "tri") {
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

  /* -------------------- 8. GLOBAL EVENT LISTENERS -------------------- */
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchPanel(btn.dataset.panel));
  });

  document.querySelectorAll("#wire-color-picker .swatch").forEach((sw) => {
    sw.addEventListener("click", () => {
      document
        .querySelectorAll("#wire-color-picker .swatch")
        .forEach((b) => b.classList.remove("active"));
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

  document.getElementById("btn-check-wiring").addEventListener("click", () => {
    const exp = getActiveExp();
    if (!exp) return;
    const results = evaluateChecklist(exp);
    const missing = results.filter((r) => !r.done);
    if (missing.length === 0 && engine.state.warnings.length === 0) {
      lastCheckMessage = {
        ok: true,
        text: `All ${results.length}/${results.length} connections verified! Ready to run & test.`,
      };
    } else if (missing.length === 0) {
      lastCheckMessage = {
        ok: false,
        text: `All required wires are present, but check the red warning banner below the kit!`,
      };
    } else {
      hintSockets = missing[0].hint || [];
      lastCheckMessage = {
        ok: false,
        text: `${results.length - missing.length}/${results.length} complete. Next missing: ${missing[0].label}`,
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
      text: `Auto-wired "${exp.title}"! Use PSWB / switches / knobs to test it.`,
    };
    hintSockets = [];
    syncUI();
  });

  // Keyboard shortcuts: Space = pulse clock, Escape = cancel wiring, Ctrl+Z = undo wire
  window.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "SELECT") return;
    if (e.code === "Escape" && selectedSocketId) {
      selectedSocketId = null;
      pointerPos = null;
      statusDotEl.classList.remove("wiring");
      syncUI();
    } else if (e.code === "Space") {
      e.preventDefault();
      pulseClockOnce();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      engine.undoWire();
      syncUI();
    }
  });

  window.addEventListener("resize", () => renderWires());

  /* -------------------- 9. BOOT -------------------- */
  buildLeftSwitches();
  populateExperimentDropdown();
  renderActivePanel();
  drawMiniCRO();
})();
