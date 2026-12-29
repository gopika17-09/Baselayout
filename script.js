(() => {
  "use strict";

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const menuOverlay = document.getElementById("menu-overlay");
  const gameHud = document.getElementById("game-hud");
  const startBtn = document.getElementById("start-btn");
  const menuBtn = document.getElementById("menu-btn");
  const selectedSectorLabel = document.getElementById("selected-sector-label");
  const hudSector = document.getElementById("hud-sector");
  const levelCards = Array.from(document.querySelectorAll(".level-card"));

  const state = {
    width: 0,
    height: 0,
    dpr: 1,
    lastTime: 0,
    elapsed: 0,
    mode: "menu", // "menu" | "playing"
    selectedLevel: {
      id: "1",
      code: "01",
      name: "Outpost Alpha",
      diff: "Easy",
    },
    pointer: {
      x: 0,
      y: 0,
      active: false,
    },
    nodes: [
      { nx: 0.18, ny: 0.28, label: "A-1" },
      { nx: 0.36, ny: 0.62, label: "B-4" },
      { nx: 0.54, ny: 0.24, label: "HQ" },
      { nx: 0.72, ny: 0.68, label: "C-2" },
      { nx: 0.84, ny: 0.32, label: "D-7" },
    ],
  };

  function resizeCanvas() {
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);
    state.width = window.innerWidth;
    state.height = window.innerHeight;

    canvas.width = Math.floor(state.width * state.dpr);
    canvas.height = Math.floor(state.height * state.dpr);
    canvas.style.width = `${state.width}px`;
    canvas.style.height = `${state.height}px`;

    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
  }

  function selectLevel(card) {
    levelCards.forEach((btn) => {
      const active = btn === card;
      btn.classList.toggle("is-selected", active);
      btn.setAttribute("aria-checked", String(active));
    });

    const id = card.dataset.level;
    const code = id.padStart(2, "0");
    const name = card.dataset.name;
    const diff = card.dataset.diff;

    state.selectedLevel = { id, code, name, diff };
    selectedSectorLabel.textContent = `${code} · ${name}`;
    hudSector.textContent = `G0616 · ${code} ${name}`;
  }

  function startGame() {
    state.mode = "playing";
    menuOverlay.classList.add("is-hidden");
    gameHud.classList.remove("is-hidden");
  }

  function openMenu() {
    state.mode = "menu";
    menuOverlay.classList.remove("is-hidden");
    gameHud.classList.add("is-hidden");
  }

  function bindEvents() {
    window.addEventListener("resize", resizeCanvas);

    levelCards.forEach((card) => {
      card.addEventListener("click", () => selectLevel(card));
    });

    startBtn.addEventListener("click", startGame);
    menuBtn.addEventListener("click", openMenu);

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && state.mode === "playing") {
        openMenu();
      }
    });

    canvas.addEventListener("pointermove", (e) => {
      state.pointer.x = e.clientX;
      state.pointer.y = e.clientY;
      state.pointer.active = true;
    });

    canvas.addEventListener("pointerleave", () => {
      state.pointer.active = false;
    });
  }

  function drawTacticalGrid() {
    const minor = 40;
    const major = minor * 4;

    ctx.lineWidth = 1;

    // Minor grid lines
    ctx.strokeStyle = "rgba(148, 163, 184, 0.06)";
    ctx.beginPath();
    for (let x = 0; x <= state.width; x += minor) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, state.height);
    }
    for (let y = 0; y <= state.height; y += minor) {
      ctx.moveTo(0, y);
      ctx.lineTo(state.width, y);
    }
    ctx.stroke();

    // Major sector lines
    ctx.strokeStyle = "rgba(56, 189, 248, 0.11)";
    ctx.beginPath();
    for (let x = 0; x <= state.width; x += major) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, state.height);
    }
    for (let y = 0; y <= state.height; y += major) {
      ctx.moveTo(0, y);
      ctx.lineTo(state.width, y);
    }
    ctx.stroke();
  }

  function drawRadarSweep() {
    const cx = state.width * 0.5;
    const cy = state.height * 0.5;
    const radius = Math.min(state.width, state.height) * 0.42;
    const angle = state.elapsed * 0.35;

    ctx.save();
    // Concentric rings
    ctx.strokeStyle = "rgba(56, 189, 248, 0.1)";
    ctx.lineWidth = 1;
    [0.35, 0.68, 1].forEach((scale) => {
      ctx.beginPath();
      ctx.arc(cx, cy, radius * scale, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Rotating sweep arc
    ctx.strokeStyle = "rgba(56, 189, 248, 0.25)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
    ctx.stroke();

    ctx.restore();
  }

  function drawStrategicNodes() {
    const pts = state.nodes.map((n) => ({
      x: n.nx * state.width,
      y: n.ny * state.height,
      label: n.label,
    }));

    ctx.save();
    // Dashed supply lines
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.2)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < pts.length - 1; i++) {
      ctx.moveTo(pts[i].x, pts[i].y);
      ctx.lineTo(pts[i + 1].x, pts[i + 1].y);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Nodes
    const pulse = 0.5 + 0.5 * Math.sin(state.elapsed * 2.2);
    pts.forEach((p, idx) => {
      const isHQ = idx === 2;
      ctx.fillStyle = isHQ ? "rgba(56, 189, 248, 0.9)" : "rgba(148, 163, 184, 0.65)";
      ctx.beginPath();
      ctx.arc(p.x, p.y, isHQ ? 5 : 3.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(56, 189, 248, ${isHQ ? 0.35 + pulse * 0.35 : 0.22})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, (isHQ ? 14 : 9) + (isHQ ? pulse * 4 : 0), 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "rgba(148, 163, 184, 0.65)";
      ctx.font = "11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
      ctx.fillText(p.label, p.x + 12, p.y + 4);
    });
    ctx.restore();
  }

  function drawActiveSectorHint() {
    if (state.mode !== "playing") return;

    const cx = state.width / 2;
    const cy = state.height / 2;

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(226, 232, 240, 0.85)";
    ctx.font = "700 22px system-ui, sans-serif";
    ctx.fillText(`Sector ${state.selectedLevel.code}: ${state.selectedLevel.name}`, cx, cy - 10);

    ctx.fillStyle = "rgba(148, 163, 184, 0.8)";
    ctx.font = "13px system-ui, sans-serif";
    ctx.fillText("Tactical grid active · Press Esc to return to menu", cx, cy + 18);
    ctx.restore();
  }

  function drawPointerReticle() {
    if (!state.pointer.active || state.mode !== "playing") return;
    const { x, y } = state.pointer;

    ctx.save();
    ctx.strokeStyle = "rgba(56, 189, 248, 0.7)";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x - 16, y);
    ctx.lineTo(x - 6, y);
    ctx.moveTo(x + 6, y);
    ctx.lineTo(x + 16, y);
    ctx.moveTo(x, y - 16);
    ctx.lineTo(x, y - 6);
    ctx.moveTo(x, y + 6);
    ctx.lineTo(x, y + 16);
    ctx.stroke();
    ctx.restore();
  }

  function update(dt) {
    state.elapsed += dt;
  }

  function render() {
    const grad = ctx.createRadialGradient(
      state.width / 2,
      state.height / 2,
      0,
      state.width / 2,
      state.height / 2,
      Math.max(state.width, state.height) * 0.72
    );
    grad.addColorStop(0, "#142033");
    grad.addColorStop(1, "#090f1a");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, state.width, state.height);

    drawTacticalGrid();
    drawRadarSweep();
    drawStrategicNodes();
    drawActiveSectorHint();
    drawPointerReticle();
  }

  function gameLoop(timestamp) {
    if (!state.lastTime) state.lastTime = timestamp;
    const dt = Math.min((timestamp - state.lastTime) / 1000, 0.1);
    state.lastTime = timestamp;

    update(dt);
    render();
    requestAnimationFrame(gameLoop);
  }

  function init() {
    resizeCanvas();
    bindEvents();
    requestAnimationFrame(gameLoop);
  }

  init();
})();
