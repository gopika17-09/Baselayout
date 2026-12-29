(() => {
  "use strict";

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const state = {
    width: 0,
    height: 0,
    dpr: 1,
    lastTime: 0,
    fps: 0,
    elapsed: 0,
    pointer: {
      x: 0,
      y: 0,
      active: false,
    },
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

  function bindEvents() {
    window.addEventListener("resize", resizeCanvas);

    canvas.addEventListener("pointermove", (e) => {
      state.pointer.x = e.clientX;
      state.pointer.y = e.clientY;
      state.pointer.active = true;
    });

    canvas.addEventListener("pointerleave", () => {
      state.pointer.active = false;
    });
  }

  function drawGrid() {
    const gridSize = 48;
    ctx.strokeStyle = "rgba(148, 163, 184, 0.08)";
    ctx.lineWidth = 1;

    ctx.beginPath();
    for (let x = 0; x <= state.width; x += gridSize) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, state.height);
    }
    for (let y = 0; y <= state.height; y += gridSize) {
      ctx.moveTo(0, y);
      ctx.lineTo(state.width, y);
    }
    ctx.stroke();
  }

  function drawCenterFrame() {
    const cx = state.width / 2;
    const cy = state.height / 2;
    const pulse = 0.5 + 0.5 * Math.sin(state.elapsed * 2.5);

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // Title
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "700 clamp(24px, 4vw, 44px) system-ui, sans-serif";
    ctx.fillText("G0616: BaseLayout", cx, cy - 16);

    // Subtitle
    ctx.fillStyle = `rgba(56, 189, 248, ${0.65 + pulse * 0.35})`;
    ctx.font = "500 15px system-ui, sans-serif";
    ctx.fillText("Canvas ready — 2D game loop running", cx, cy + 24);
    ctx.restore();
  }

  function drawPointerReticle() {
    if (!state.pointer.active) return;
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

  function drawHUD() {
    ctx.save();
    ctx.fillStyle = "rgba(148, 163, 184, 0.85)";
    ctx.font = "12px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(`FPS: ${state.fps}`, 14, 14);
    ctx.fillText(`Canvas: ${state.width} x ${state.height} @${state.dpr}x`, 14, 32);
    ctx.restore();
  }

  function update(dt) {
    state.elapsed += dt;
  }

  function render() {
    ctx.clearRect(0, 0, state.width, state.height);

    // Subtle background gradient
    const grad = ctx.createRadialGradient(
      state.width / 2,
      state.height / 2,
      0,
      state.width / 2,
      state.height / 2,
      Math.max(state.width, state.height) * 0.7
    );
    grad.addColorStop(0, "#162033");
    grad.addColorStop(1, "#0b0f17");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, state.width, state.height);

    drawGrid();
    drawCenterFrame();
    drawPointerReticle();
    drawHUD();
  }

  function gameLoop(timestamp) {
    if (!state.lastTime) state.lastTime = timestamp;
    const dt = Math.min((timestamp - state.lastTime) / 1000, 0.1);
    state.lastTime = timestamp;

    if (dt > 0) {
      state.fps = Math.round(1 / dt);
    }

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
