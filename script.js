(() => {
  "use strict";

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const menuOverlay = document.getElementById("menu-overlay");
  const gameHud = document.getElementById("game-hud");
  const buildBar = document.getElementById("build-bar");
  const upgradePanel = document.getElementById("upgrade-panel");
  const upgradeTitle = document.getElementById("upgrade-title");
  const upgradeInfo = document.getElementById("upgrade-info");
  const upgradeBtn = document.getElementById("upgrade-btn");
  const upgradeClose = document.getElementById("upgrade-close");
  const selectedInfo = document.getElementById("selected-building-info");
  const placementWarning = document.getElementById("placement-warning");
  const tutorialPanel = document.getElementById("tutorial-panel");
  const tutorialClose = document.getElementById("tutorial-close");
  const tutorialMessage = document.getElementById("tutorial-message");
  const stepPower = document.getElementById("step-power");
  const stepHouseBonus = document.getElementById("step-house-bonus");
  const stepFarmStorage = document.getElementById("step-farm-storage");
  const tutorialDone = document.getElementById("tutorial-done");
  const infoSwatch = document.getElementById("info-swatch");
  const infoName = document.getElementById("info-name");
  const infoRole = document.getElementById("info-role");
  const infoDesc = document.getElementById("info-desc");
  const infoStats = document.getElementById("info-stats");
  const startBtn = document.getElementById("start-btn");
  const continueBtn = document.getElementById("continue-btn");
  const menuSaveBtn = document.getElementById("menu-save-btn");
  const saveBtn = document.getElementById("save-btn");
  const muteBtn = document.getElementById("mute-btn");
  const volumeSlider = document.getElementById("volume-slider");
  const rotateBtn = document.getElementById("rotate-btn");
  const pauseBtn = document.getElementById("pause-btn");
  const removeBtn = document.getElementById("remove-btn");
  const restartBtn = document.getElementById("restart-btn");
  const menuBtn = document.getElementById("menu-btn");
  const clearBtn = document.getElementById("clear-btn");
  const pauseOverlay = document.getElementById("pause-overlay");
  const resumeBtn = document.getElementById("resume-btn");
  const pauseRestartBtn = document.getElementById("pause-restart-btn");
  const pauseMenuBtn = document.getElementById("pause-menu-btn");
  const selectedSectorLabel = document.getElementById("selected-sector-label");
  const hudSector = document.getElementById("hud-sector");
  const hudScore = document.getElementById("hud-score");
  const hudTarget = document.getElementById("hud-target");
  const hudTimer = document.getElementById("hud-timer");
  const timerChip = document.getElementById("timer-chip");
  const hudSelectedSwatch = document.getElementById("hud-selected-swatch");
  const hudSelectedName = document.getElementById("hud-selected-name");
  const hudAvailableCount = document.getElementById("hud-available-count");
  const hudScoreBreakdown = document.getElementById("hud-score-breakdown");
  const scoreChip = document.getElementById("score-chip");
  const victoryOverlay = document.getElementById("victory-overlay");
  const victoryTitle = document.getElementById("victory-title");
  const victoryTarget = document.getElementById("victory-target");
  const victoryScore = document.getElementById("victory-score");
  const nextLevelBtn = document.getElementById("next-level-btn");
  const victoryRestartBtn = document.getElementById("victory-restart-btn");
  const victoryMenuBtn = document.getElementById("victory-menu-btn");
  const keepBuildingBtn = document.getElementById("keep-building-btn");
  const gameoverOverlay = document.getElementById("gameover-overlay");
  const gameoverScore = document.getElementById("gameover-score");
  const gameoverTarget = document.getElementById("gameover-target");
  const retryLevelBtn = document.getElementById("retry-level-btn");
  const gameoverMenuBtn = document.getElementById("gameover-menu-btn");
  const levelCards = Array.from(document.querySelectorAll(".level-card"));
  const buildButtons = Array.from(document.querySelectorAll(".build-btn"));

  const SAVE_KEY = "g0616_baselayout_save_v1";

  const UPGRADE_COSTS = { 1: 30, 2: 60 }; // Cost to upgrade from level -> level+1
  const MAX_BUILDING_LEVEL = 3;

  const LEVEL_TARGETS = {
    1: 100,
    2: 200,
  };

  const LEVEL_TIMERS = {
    2: 60, // seconds
  };

  // Blocked terrain cells to shrink the usable building area on harder levels
  const LEVEL_OBSTACLES = {
    2: [
      "0,0", "1,0", "2,0", "0,1",
      "7,0", "8,0", "7,1",
      "5,4", "6,4", "5,5", "6,5",
      "0,6", "0,7", "1,7",
      "8,6", "8,7", "7,7",
    ],
  };

  // Moving blockers that patrol smoothly across selected grid cells
  const LEVEL_MOVING_BLOCKERS = {
    2: [
      { startCol: 1, startRow: 2, endCol: 7, endRow: 2, speed: 1.6 },
      { startCol: 3, startRow: 6, endCol: 3, endRow: 1, speed: 1.2 },
    ],
  };

  const SECTOR_GRIDS = {
    1: { cols: 12, rows: 8 },
    2: { cols: 9, rows: 8 }, // Smaller usable area + ridge obstacles
    3: { cols: 16, rows: 10 },
    4: { cols: 18, rows: 12 },
  };

  const BUILDINGS = {
    powerplant: {
      id: "powerplant",
      name: "Power Plant",
      role: "Energy",
      desc: "Generates steady electricity to keep base structures online.",
      stats: "Cost: 150 · Output: +20 PWR · Key: 1",
      short: "PWR",
      color: "#f59e0b",
      fill: "rgba(245, 158, 11, 0.28)",
      stroke: "#fbbf24",
      key: "1",
    },
    house: {
      id: "house",
      name: "House",
      role: "Population",
      desc: "Provides living quarters for workers and increases base capacity.",
      stats: "Cost: 80 · Capacity: +5 POP · Key: 2",
      short: "HSE",
      color: "#38bdf8",
      fill: "rgba(56, 189, 248, 0.26)",
      stroke: "#7dd3fc",
      key: "2",
    },
    factory: {
      id: "factory",
      name: "Factory",
      role: "Industry",
      desc: "Manufactures materials and components for base expansion.",
      stats: "Cost: 220 · Output: +10 MAT · Key: 3",
      short: "FAC",
      color: "#f97316",
      fill: "rgba(249, 115, 22, 0.28)",
      stroke: "#fb923c",
      key: "3",
    },
    farm: {
      id: "farm",
      name: "Farm",
      role: "Food",
      desc: "Produces food supplies needed to sustain your population.",
      stats: "Cost: 100 · Output: +12 FOOD · Key: 4",
      short: "FRM",
      color: "#22c55e",
      fill: "rgba(34, 197, 94, 0.26)",
      stroke: "#4ade80",
      key: "4",
    },
    storage: {
      id: "storage",
      name: "Storage",
      role: "Logistics",
      desc: "Expands stockpile capacity for food, power cells, and materials.",
      stats: "Cost: 120 · Capacity: +100 CAP · Key: 5",
      short: "STR",
      color: "#a855f7",
      fill: "rgba(168, 85, 247, 0.28)",
      stroke: "#c084fc",
      key: "5",
    },
  };

  // Symmetric adjacency bonus rules (orthogonal neighbors)
  const ADJACENCY_BONUSES = [
    { a: "factory", b: "powerplant", bonus: 20, label: "Industrial Grid" },
    { a: "house", b: "powerplant", bonus: 15, label: "Powered Home" },
    { a: "farm", b: "storage", bonus: 15, label: "Cold Storage" },
    { a: "factory", b: "storage", bonus: 15, label: "Supply Chain" },
    { a: "farm", b: "powerplant", bonus: 14, label: "Hydroponics" },
    { a: "house", b: "storage", bonus: 12, label: "Supply Access" },
    { a: "house", b: "farm", bonus: 10, label: "Fresh Market" },
    { a: "storage", b: "storage", bonus: 10, label: "Depot Hub" },
    { a: "factory", b: "house", bonus: 8, label: "Worker Commute" },
  ];

  const NEIGHBORS = [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ];

  const state = {
    width: 0,
    height: 0,
    dpr: 1,
    lastTime: 0,
    elapsed: 0,
    mode: "menu", // "menu" | "playing" | "paused" | "won" | "lost"
    selectedLevel: {
      id: "1",
      code: "01",
      name: "Outpost Alpha",
      diff: "Easy",
    },
    selectedBuilding: "powerplant",
    placementRotation: 0, // 0, 90, 180, 270 degrees
    grid: {
      cols: 12,
      rows: 8,
      cellSize: 48,
      originX: 0,
      originY: 0,
      cells: new Map(), // key "col,row" -> buildingId
      obstacles: new Set(), // key "col,row" blocked terrain
      movingBlockers: [], // { startCol, startRow, endCol, endRow, speed, progress, dir, col, row }
    },
    hoverCell: null,
    warning: null, // { col, row, timer }
    score: 0,
    spentScore: 0,
    completedLevels: [],
    unlockedLevels: ["1"],
    selectedPlacedKey: null,
    timeLeft: null, // seconds or null if untimed
    tutorialDismissed: false,
    victoryShown: false,
    gameOver: false,
    floatingPopups: [], // { x, y, text, color, life, maxLife }
    ripples: [], // { x, y, color, life, maxLife }
    spawnAnims: new Map(), // key "col,row" -> age in seconds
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

  function computeGridLayout() {
    const padX = 48;
    const padTop = 76;
    const padBottom = 166;
    const availW = Math.max(200, state.width - padX * 2);
    const availH = Math.max(200, state.height - padTop - padBottom);

    const cellSize = Math.floor(
      Math.min(availW / state.grid.cols, availH / state.grid.rows, 64)
    );
    state.grid.cellSize = Math.max(24, cellSize);
    state.grid.originX = Math.floor(
      (state.width - state.grid.cols * state.grid.cellSize) / 2
    );
    state.grid.originY = Math.floor(
      padTop + (availH - state.grid.rows * state.grid.cellSize) / 2
    );
  }

  function resizeCanvas() {
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);
    state.width = window.innerWidth;
    state.height = window.innerHeight;

    canvas.width = Math.floor(state.width * state.dpr);
    canvas.height = Math.floor(state.height * state.dpr);
    canvas.style.width = `${state.width}px`;
    canvas.style.height = `${state.height}px`;

    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    computeGridLayout();
  }

  function getAdjacencyBonus(typeA, typeB) {
    return ADJACENCY_BONUSES.find(
      (rule) =>
        (rule.a === typeA && rule.b === typeB) ||
        (rule.a === typeB && rule.b === typeA)
    );
  }

  function hasPair(typeA, typeB) {
    for (const [key, val] of state.grid.cells.entries()) {
      if (val !== typeA && val !== typeB) continue;
      const target = val === typeA ? typeB : typeA;
      const [col, row] = key.split(",").map(Number);
      for (const [dc, dr] of NEIGHBORS) {
        if (state.grid.cells.get(`${col + dc},${row + dr}`) === target) {
          return true;
        }
      }
    }
    return false;
  }

  function updateTutorial() {
    if (!tutorialPanel) return;
    const show =
      state.mode === "playing" &&
      state.selectedLevel.id === "1" &&
      !state.tutorialDismissed;
    tutorialPanel.classList.toggle("is-hidden", !show);
    if (!show) return;

    const donePower = Array.from(state.grid.cells.values()).includes("powerplant");
    const doneHouseBonus = hasPair("house", "powerplant");
    const doneFarmStorage = hasPair("farm", "storage");

    const setStep = (el, done) => {
      el.classList.toggle("is-done", done);
      el.querySelector(".step-check").textContent = done ? "✓" : "○";
    };

    setStep(stepPower, donePower);
    setStep(stepHouseBonus, doneHouseBonus);
    setStep(stepFarmStorage, doneFarmStorage);

    if (tutorialMessage) {
      if (!donePower) {
        tutorialMessage.innerHTML =
          "<strong>Step 1 — Select &amp; Place:</strong> Click <strong>Power Plant</strong> below (or press <strong>1</strong>), then left-click an empty grid cell.";
      } else if (!doneHouseBonus) {
        tutorialMessage.innerHTML =
          "<strong>Step 2 — Adjacency Bonus:</strong> Select <strong>House</strong> (<strong>2</strong>) and place it right next to the Power Plant for <strong>+15 bonus points</strong>.";
      } else if (!doneFarmStorage) {
        tutorialMessage.innerHTML =
          "<strong>Step 3 — Combo Pair:</strong> Place a <strong>Farm</strong> (<strong>4</strong>) next to a <strong>Storage</strong> (<strong>5</strong>) building to earn another <strong>+15 bonus</strong>.";
      } else {
        tutorialMessage.innerHTML =
          "<strong>Great job!</strong> You know how to select, place, and connect buildings for maximum adjacency bonuses.";
      }
    }

    tutorialDone.classList.toggle(
      "is-hidden",
      !(donePower && doneHouseBonus && doneFarmStorage)
    );
  }

  // Lightweight Web Audio API sound & ambient music engine (zero external files)
  const audio = {
    ctx: null,
    masterGain: null,
    muted: false,
    volume: 0.4,
    bgmTimer: null,
    bgmStep: 0,
    ensure() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return false;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : this.volume;
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === "suspended") this.ctx.resume();
      this.startBGM();
      return true;
    },
    setVolume(v) {
      this.volume = Math.max(0, Math.min(1, v));
      if (this.masterGain) {
        this.masterGain.gain.value = this.muted ? 0 : this.volume;
      }
    },
    toggleMute() {
      this.muted = !this.muted;
      if (this.masterGain) {
        this.masterGain.gain.value = this.muted ? 0 : this.volume;
      }
      if (muteBtn) muteBtn.textContent = this.muted ? "Audio: Off" : "Audio: On";
    },
    tone(freq, dur, type = "sine", gainVal = 0.2, delay = 0) {
      if (!this.ensure()) return;
      const t = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.exponentialRampToValueAtTime(gainVal, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    },
    playSelect() { this.tone(520, 0.06, "triangle", 0.14); },
    playPlace() {
      this.tone(240, 0.09, "triangle", 0.22);
      this.tone(360, 0.1, "sine", 0.15, 0.03);
    },
    playInvalid() { this.tone(140, 0.16, "sawtooth", 0.14); },
    playBonus() {
      this.tone(523, 0.12, "triangle", 0.18, 0);
      this.tone(659, 0.14, "triangle", 0.18, 0.06);
      this.tone(784, 0.18, "sine", 0.2, 0.12);
    },
    playWin() {
      [523, 659, 784, 1046].forEach((f, i) =>
        this.tone(f, 0.28, "triangle", 0.2, i * 0.1)
      );
    },
    playLose() {
      [330, 277, 220].forEach((f, i) =>
        this.tone(f, 0.28, "sawtooth", 0.14, i * 0.14)
      );
    },
    startBGM() {
      if (this.bgmTimer || !this.ctx) return;
      const notes = [196, 220, 261.6, 246.9, 196, 174.6, 220, 196];
      this.bgmTimer = window.setInterval(() => {
        if (this.muted || state.mode === "paused" || !this.ctx || this.ctx.state !== "running") return;
        const f = notes[this.bgmStep % notes.length];
        this.bgmStep++;
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.045, t + 0.18);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.85);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.9);
      }, 950);
    },
  };

  function saveGame(showFeedback = false) {
    try {
      const payload = {
        levelId: state.selectedLevel.id,
        score: state.score,
        spentScore: state.spentScore,
        timeLeft: state.timeLeft,
        completedLevels: state.completedLevels,
        unlockedLevels: state.unlockedLevels,
        cells: Array.from(state.grid.cells.entries()),
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
      if (continueBtn) continueBtn.classList.remove("is-hidden");
      if (showFeedback && saveBtn) {
        saveBtn.textContent = "Saved!";
        window.setTimeout(() => { saveBtn.textContent = "Save"; }, 1200);
      }
      if (showFeedback && menuSaveBtn) {
        menuSaveBtn.textContent = "Saved!";
        window.setTimeout(() => { menuSaveBtn.textContent = "Save Game"; }, 1200);
      }
    } catch (_) {
      // Ignore storage quota or private browsing errors
    }
  }

  function loadGame() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const data = JSON.parse(raw);
      if (Array.isArray(data.completedLevels)) {
        state.completedLevels = data.completedLevels;
      }
      if (Array.isArray(data.unlockedLevels)) {
        state.unlockedLevels = data.unlockedLevels;
      }
      const targetCard = levelCards.find((c) => c.dataset.level === String(data.levelId || "1"));
      if (targetCard) selectLevel(targetCard);

      state.spentScore = Number(data.spentScore) || 0;
      state.grid.cells = new Map(Array.isArray(data.cells) ? data.cells : []);
      if (typeof data.timeLeft === "number" && LEVEL_TIMERS[state.selectedLevel.id]) {
        state.timeLeft = data.timeLeft;
        hudTimer.textContent = `${Math.ceil(state.timeLeft)}s`;
      }
      recalculateScore();
      return true;
    } catch (_) {
      return false;
    }
  }

  function checkSavedGame() {
    try {
      if (localStorage.getItem(SAVE_KEY) && continueBtn) {
        continueBtn.classList.remove("is-hidden");
      }
    } catch (_) {
      // ignore
    }
  }

  function getCellType(entry) {
    return typeof entry === "string" ? entry : entry.type;
  }

  function getCellLevel(entry) {
    return typeof entry === "string" ? 1 : entry.level || 1;
  }

  function getCellRotation(entry) {
    return typeof entry === "string" ? 0 : entry.rotation || 0;
  }

  function rotatePlacement() {
    state.placementRotation = (state.placementRotation + 90) % 360;
    if (rotateBtn) rotateBtn.textContent = `Rotate (${state.placementRotation}°)`;
  }

  function removeSelectedBuilding() {
    const key = state.selectedPlacedKey;
    if (!key || !state.grid.cells.has(key)) return;
    state.grid.cells.delete(key);
    state.selectedPlacedKey = null;
    updateUpgradePanel();
    recalculateScore(true);
  }

  function getLevelMultiplier(level) {
    return 1 + (level - 1) * 0.5;
  }

  function updateUpgradePanel() {
    if (!upgradePanel) return;
    const key = state.selectedPlacedKey;
    if (state.mode !== "playing" || !key || !state.grid.cells.has(key)) {
      upgradePanel.classList.add("is-hidden");
      return;
    }

    const entry = state.grid.cells.get(key);
    const type = getCellType(entry);
    const lvl = getCellLevel(entry);
    const b = BUILDINGS[type];
    upgradePanel.classList.remove("is-hidden");
    upgradeTitle.textContent = `${b.name} · Lv.${lvl}`;

    if (lvl >= MAX_BUILDING_LEVEL) {
      upgradeInfo.textContent = `Max Level reached · Bonus: ${getLevelMultiplier(lvl).toFixed(1)}×`;
      upgradeBtn.textContent = "Max Level";
      upgradeBtn.disabled = true;
    } else {
      const cost = UPGRADE_COSTS[lvl];
      const curMult = getLevelMultiplier(lvl).toFixed(1);
      const nextMult = getLevelMultiplier(lvl + 1).toFixed(1);
      upgradeInfo.textContent = `Bonus: ${curMult}× → ${nextMult}× · Cost: ${cost} pts`;
      upgradeBtn.textContent = `Upgrade (${cost} pts)`;
      upgradeBtn.disabled = state.score < cost;
    }
  }

  function upgradeSelectedBuilding() {
    const key = state.selectedPlacedKey;
    if (!key || !state.grid.cells.has(key)) return;
    const entry = state.grid.cells.get(key);
    const type = getCellType(entry);
    const lvl = getCellLevel(entry);
    if (lvl >= MAX_BUILDING_LEVEL) return;
    const cost = UPGRADE_COSTS[lvl];
    if (state.score < cost) return;

    state.spentScore += cost;
    state.grid.cells.set(key, { type, level: lvl + 1 });
    const [col, row] = key.split(",").map(Number);
    spawnPopup(col, row, `Lv.${lvl + 1}!`, "#fde68a");
    recalculateScore(true);
    updateUpgradePanel();
  }

  function recalculateScore(animate = false) {
    const basePerBuilding = 10;
    const baseScore = state.grid.cells.size * basePerBuilding;
    let bonusScore = 0;
    const countedPairs = new Set();

    state.grid.cells.forEach((entryA, keyA) => {
      const typeA = getCellType(entryA);
      const lvlA = getCellLevel(entryA);
      const [col, row] = keyA.split(",").map(Number);
      NEIGHBORS.forEach(([dc, dr]) => {
        const keyB = `${col + dc},${row + dr}`;
        if (!state.grid.cells.has(keyB)) return;
        const pairKey = keyA < keyB ? `${keyA}|${keyB}` : `${keyB}|${keyA}`;
        if (countedPairs.has(pairKey)) return;
        countedPairs.add(pairKey);

        const entryB = state.grid.cells.get(keyB);
        const typeB = getCellType(entryB);
        const lvlB = getCellLevel(entryB);
        const rule = getAdjacencyBonus(typeA, typeB);
        if (rule) {
          const mult = Math.max(getLevelMultiplier(lvlA), getLevelMultiplier(lvlB));
          bonusScore += Math.round(rule.bonus * mult);
        }
      });
    });

    const total = Math.max(0, baseScore + bonusScore - state.spentScore);
    state.score = total;
    hudScore.textContent = String(total);
    hudScoreBreakdown.textContent = `(${baseScore} base · +${bonusScore} bonus)`;

    const target = LEVEL_TARGETS[state.selectedLevel.id];
    if (hudTarget) {
      if (target) {
        hudTarget.textContent = `/ ${target}`;
        hudTarget.classList.remove("is-hidden");
      } else {
        hudTarget.classList.add("is-hidden");
      }
    }

    if (animate && scoreChip) {
      scoreChip.classList.remove("is-updated");
      void scoreChip.offsetWidth;
      scoreChip.classList.add("is-updated");
      window.setTimeout(() => scoreChip.classList.remove("is-updated"), 220);
    }

    updateTutorial();

    if (
      state.mode === "playing" &&
      target &&
      total >= target &&
      !state.victoryShown &&
      !state.gameOver
    ) {
      state.victoryShown = true;
      state.mode = "won";
      if (!state.completedLevels.includes(state.selectedLevel.id)) {
        state.completedLevels.push(state.selectedLevel.id);
      }
      const nextUnlockId = String(Number(state.selectedLevel.id) + 1);
      if (!state.unlockedLevels.includes(nextUnlockId)) {
        state.unlockedLevels.push(nextUnlockId);
      }
      saveGame(false);
      audio.playWin();
      victoryTitle.textContent = `Level ${state.selectedLevel.id} Complete!`;
      victoryTarget.textContent = String(target);
      victoryScore.textContent = String(total);
      const nextId = String(Number(state.selectedLevel.id) + 1);
      const hasNext = levelCards.some((c) => c.dataset.level === nextId);
      nextLevelBtn.style.display = hasNext ? "" : "none";
      nextLevelBtn.textContent = `Proceed to Level ${nextId}`;
      victoryOverlay.classList.remove("is-hidden");
    }
  }

  function spawnRipple(col, row, color = "#38bdf8") {
    const cs = state.grid.cellSize;
    state.ripples.push({
      x: state.grid.originX + col * cs + cs / 2,
      y: state.grid.originY + row * cs + cs / 2,
      color,
      life: 0.45,
      maxLife: 0.45,
    });
  }

  function spawnPopup(col, row, text, color = "#fbbf24") {
    const cs = state.grid.cellSize;
    state.floatingPopups.push({
      x: state.grid.originX + col * cs + cs / 2,
      y: state.grid.originY + row * cs + cs * 0.35,
      text,
      color,
      life: 1.4,
      maxLife: 1.4,
    });
  }

  function resetLevelTimer() {
    const duration = LEVEL_TIMERS[state.selectedLevel.id];
    if (duration) {
      state.timeLeft = duration;
      timerChip.classList.remove("is-hidden");
      timerChip.classList.remove("is-low");
      hudTimer.textContent = `${duration}s`;
    } else {
      state.timeLeft = null;
      timerChip.classList.add("is-hidden");
      timerChip.classList.remove("is-low");
    }
  }

  function initMovingBlockers(levelId) {
    const defs = LEVEL_MOVING_BLOCKERS[levelId] || [];
    state.grid.movingBlockers = defs.map((d) => ({
      ...d,
      progress: 0,
      dir: 1,
      col: d.startCol,
      row: d.startRow,
    }));
  }

  function isCellBlockedByMover(col, row) {
    return state.grid.movingBlockers.some(
      (m) => Math.round(m.col) === col && Math.round(m.row) === row
    );
  }

  function restartLevel() {
    state.grid.cells.clear();
    state.floatingPopups = [];
    state.ripples = [];
    state.spawnAnims.clear();
    state.spentScore = 0;
    state.selectedPlacedKey = null;
    state.victoryShown = false;
    state.gameOver = false;
    state.mode = "playing";
    pauseOverlay.classList.add("is-hidden");
    victoryOverlay.classList.add("is-hidden");
    gameoverOverlay.classList.add("is-hidden");
    if (pauseBtn) pauseBtn.textContent = "Pause";
    clearPlacementWarning();
    initMovingBlockers(state.selectedLevel.id);
    resetLevelTimer();
    recalculateScore();
    updateTutorial();
  }

  function togglePause() {
    if (state.mode === "playing") {
      state.mode = "paused";
      pauseOverlay.classList.remove("is-hidden");
      if (pauseBtn) pauseBtn.textContent = "Resume";
    } else if (state.mode === "paused") {
      state.mode = "playing";
      pauseOverlay.classList.add("is-hidden");
      if (pauseBtn) pauseBtn.textContent = "Pause";
    }
  }

  function clearGrid() {
    restartLevel();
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
    state.tutorialDismissed = false;
    state.victoryShown = false;
    state.gameOver = false;
    victoryOverlay.classList.add("is-hidden");
    gameoverOverlay.classList.add("is-hidden");
    selectedSectorLabel.textContent = `${code} · ${name}`;
    hudSector.textContent = `G0616 · ${code} ${name}`;

    const spec = SECTOR_GRIDS[id] || SECTOR_GRIDS[1];
    state.grid.cols = spec.cols;
    state.grid.rows = spec.rows;
    state.grid.cells.clear();
    state.grid.obstacles = new Set(LEVEL_OBSTACLES[id] || []);
    initMovingBlockers(id);
    state.floatingPopups = [];
    resetLevelTimer();
    recalculateScore();
    computeGridLayout();
  }

  function selectBuilding(buildingId) {
    const b = BUILDINGS[buildingId];
    if (!b) return;
    state.selectedBuilding = buildingId;

    buildButtons.forEach((btn) => {
      const isSelected = btn.dataset.building === buildingId;
      btn.classList.toggle("is-selected", isSelected);
      btn.setAttribute("aria-pressed", String(isSelected));
      if (isSelected) {
        btn.style.borderColor = b.color;
        btn.style.background = b.fill;
        btn.style.boxShadow = `0 0 0 1px ${b.color}, 0 6px 18px ${b.fill}`;
      } else {
        btn.style.borderColor = "";
        btn.style.background = "";
        btn.style.boxShadow = "";
      }
    });

    infoSwatch.style.background = b.color;
    infoSwatch.style.boxShadow = `0 0 10px ${b.fill}`;
    infoName.textContent = b.name;
    infoRole.textContent = b.role;
    infoRole.style.color = b.color;
    infoRole.style.borderColor = b.color;
    infoDesc.textContent = b.desc;
    infoStats.textContent = b.stats;
    selectedInfo.style.borderColor = b.color;

    if (hudSelectedSwatch) hudSelectedSwatch.style.background = b.color;
    if (hudSelectedName) hudSelectedName.textContent = b.name;
    if (hudAvailableCount) hudAvailableCount.textContent = String(Object.keys(BUILDINGS).length);
    if (state.mode === "playing") audio.playSelect();
  }

  function startGame() {
    state.mode = "playing";
    state.gameOver = false;
    menuOverlay.classList.add("is-hidden");
    gameHud.classList.remove("is-hidden");
    buildBar.classList.remove("is-hidden");
    selectedInfo.classList.remove("is-hidden");
    gameoverOverlay.classList.add("is-hidden");
    selectBuilding(state.selectedBuilding);
    resetLevelTimer();
    updateTutorial();
    computeGridLayout();
  }

  function triggerPlacementWarning(col, row) {
    state.warning = { col, row, timer: 1.3 };
    placementWarning.classList.remove("is-hidden");
    audio.playInvalid();
  }

  function clearPlacementWarning() {
    state.warning = null;
    placementWarning.classList.add("is-hidden");
  }

  function openMenu() {
    state.mode = "menu";
    menuOverlay.classList.remove("is-hidden");
    gameHud.classList.add("is-hidden");
    buildBar.classList.add("is-hidden");
    selectedInfo.classList.add("is-hidden");
    pauseOverlay.classList.add("is-hidden");
    victoryOverlay.classList.add("is-hidden");
    gameoverOverlay.classList.add("is-hidden");
    if (pauseBtn) pauseBtn.textContent = "Pause";
    clearPlacementWarning();
    state.hoverCell = null;
    updateTutorial();
  }

  function getCellAt(x, y) {
    const col = Math.floor((x - state.grid.originX) / state.grid.cellSize);
    const row = Math.floor((y - state.grid.originY) / state.grid.cellSize);
    if (col < 0 || row < 0 || col >= state.grid.cols || row >= state.grid.rows) {
      return null;
    }
    return { col, row };
  }

  function bindEvents() {
    window.addEventListener("resize", resizeCanvas);

    levelCards.forEach((card) => {
      card.addEventListener("click", () => selectLevel(card));
    });

    buildButtons.forEach((btn) => {
      btn.addEventListener("click", () => selectBuilding(btn.dataset.building));
    });

    startBtn.addEventListener("click", startGame);
    continueBtn.addEventListener("click", () => {
      if (loadGame()) startGame();
    });
    menuSaveBtn.addEventListener("click", () => saveGame(true));
    saveBtn.addEventListener("click", () => saveGame(true));
    muteBtn.addEventListener("click", () => audio.toggleMute());
    volumeSlider.addEventListener("input", (e) => audio.setVolume(parseFloat(e.target.value)));
    rotateBtn.addEventListener("click", rotatePlacement);
    pauseBtn.addEventListener("click", togglePause);
    removeBtn.addEventListener("click", removeSelectedBuilding);
    restartBtn.addEventListener("click", restartLevel);
    menuBtn.addEventListener("click", openMenu);
    clearBtn.addEventListener("click", clearGrid);
    resumeBtn.addEventListener("click", togglePause);
    pauseRestartBtn.addEventListener("click", restartLevel);
    pauseMenuBtn.addEventListener("click", openMenu);
    tutorialClose.addEventListener("click", () => {
      state.tutorialDismissed = true;
      updateTutorial();
    });
    upgradeBtn.addEventListener("click", upgradeSelectedBuilding);
    upgradeClose.addEventListener("click", () => {
      state.selectedPlacedKey = null;
      updateUpgradePanel();
    });
    keepBuildingBtn.addEventListener("click", () => {
      state.mode = "playing";
      victoryOverlay.classList.add("is-hidden");
    });
    victoryRestartBtn.addEventListener("click", restartLevel);
    victoryMenuBtn.addEventListener("click", openMenu);
    nextLevelBtn.addEventListener("click", () => {
      const nextId = String(Number(state.selectedLevel.id) + 1);
      const nextCard = levelCards.find((c) => c.dataset.level === nextId);
      if (nextCard) {
        selectLevel(nextCard);
      }
      victoryOverlay.classList.add("is-hidden");
      startGame();
    });
    retryLevelBtn.addEventListener("click", () => {
      clearGrid();
      startGame();
    });
    gameoverMenuBtn.addEventListener("click", openMenu);

    window.addEventListener("keydown", (e) => {
      if (state.mode === "menu") return;
      if (e.key === "Escape") {
        openMenu();
        return;
      }
      if (e.code === "Space" && (state.mode === "playing" || state.mode === "paused")) {
        e.preventDefault();
        togglePause();
        return;
      }
      if (state.mode !== "playing") return;
      if (e.key.toLowerCase() === "r") {
        rotatePlacement();
        return;
      }
      if (e.key.toLowerCase() === "u" && state.hoverCell) {
        const key = `${state.hoverCell.col},${state.hoverCell.row}`;
        if (state.grid.cells.has(key)) {
          state.selectedPlacedKey = key;
          updateUpgradePanel();
        }
        return;
      }
      const match = Object.values(BUILDINGS).find((b) => b.key === e.key);
      if (match) {
        selectBuilding(match.id);
      }
    });

    canvas.addEventListener("pointermove", (e) => {
      state.pointer.x = e.clientX;
      state.pointer.y = e.clientY;
      state.pointer.active = true;
      state.hoverCell = state.mode === "playing" ? getCellAt(e.clientX, e.clientY) : null;
    });

    canvas.addEventListener("pointerleave", () => {
      state.pointer.active = false;
      state.hoverCell = null;
    });

    canvas.addEventListener("pointerdown", (e) => {
      if (state.mode !== "playing" || state.gameOver) return;
      const cell = getCellAt(e.clientX, e.clientY);
      if (!cell) return;
      const key = `${cell.col},${cell.row}`;

      if (e.button === 0 && e.shiftKey && state.grid.cells.has(key)) {
        state.selectedPlacedKey = key;
        updateUpgradePanel();
        return;
      }
      if (e.button === 2) {
        if (state.grid.cells.delete(key)) {
          if (state.selectedPlacedKey === key) state.selectedPlacedKey = null;
          recalculateScore(true);
        }
        if (state.warning && state.warning.col === cell.col && state.warning.row === cell.row) {
          clearPlacementWarning();
        }
      } else if (e.button === 0) {
        if (
          state.grid.cells.has(key) ||
          state.grid.obstacles.has(key) ||
          isCellBlockedByMover(cell.col, cell.row)
        ) {
          triggerPlacementWarning(cell.col, cell.row);
        } else {
          state.grid.cells.set(key, {
            type: state.selectedBuilding,
            level: 1,
            rotation: state.placementRotation,
          });
          state.spawnAnims.set(key, 0);
          spawnRipple(cell.col, cell.row, BUILDINGS[state.selectedBuilding].color);
          clearPlacementWarning();

          let bonusGained = 0;
          NEIGHBORS.forEach(([dc, dr]) => {
            const nKey = `${cell.col + dc},${cell.row + dr}`;
            const neighborEntry = state.grid.cells.get(nKey);
            if (!neighborEntry) return;
            const neighborType = getCellType(neighborEntry);
            const rule = getAdjacencyBonus(state.selectedBuilding, neighborType);
            if (rule) {
              bonusGained += rule.bonus;
              spawnPopup(
                cell.col + dc * 0.5,
                cell.row + dr * 0.5,
                `+${rule.bonus} ${rule.label}`,
                "#fbbf24"
              );
            }
          });

          if (bonusGained === 0) {
            spawnPopup(cell.col, cell.row, "+10", "#cbd5e1");
            audio.playPlace();
          } else {
            audio.playBonus();
          }
          recalculateScore(true);
        }
      }
    });

    canvas.addEventListener("contextmenu", (e) => {
      if (state.mode === "playing") e.preventDefault();
    });
  }

  function drawTacticalGrid() {
    const minor = 40;
    const major = minor * 4;

    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(148, 163, 184, 0.05)";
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

    ctx.strokeStyle = "rgba(56, 189, 248, 0.09)";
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
    ctx.strokeStyle = "rgba(56, 189, 248, 0.1)";
    ctx.lineWidth = 1;
    [0.35, 0.68, 1].forEach((scale) => {
      ctx.beginPath();
      ctx.arc(cx, cy, radius * scale, 0, Math.PI * 2);
      ctx.stroke();
    });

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

  function drawBuilding(col, row, buildingId, isGhost = false, level = 1, rotation = 0) {
    const b = BUILDINGS[buildingId];
    if (!b) return;
    const cs = state.grid.cellSize;
    const pad = Math.max(3, Math.floor(cs * 0.08));
    const x = state.grid.originX + col * cs + pad;
    const y = state.grid.originY + row * cs + pad;
    const size = cs - pad * 2;
    const cx = x + size / 2;
    const cy = y + size / 2;

    ctx.save();
    const animKey = `${col},${row}`;
    const animAge = state.spawnAnims.get(animKey);
    if (!isGhost && animAge !== undefined) {
      const t = Math.min(1, animAge / 0.22);
      // Smooth elastic pop-in curve
      const scale = t < 0.7 ? 0.65 + (t / 0.7) * 0.43 : 1.08 - ((t - 0.7) / 0.3) * 0.08;
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);
      ctx.translate(-cx, -cy);
    }
    ctx.globalAlpha = isGhost ? 0.55 : 1;

    // Building tile body
    ctx.fillStyle = b.fill;
    ctx.strokeStyle = level >= 2 ? "#fbbf24" : b.stroke;
    ctx.lineWidth = level >= 3 ? 3 : 2;
    ctx.beginPath();
    ctx.roundRect(x, y, size, size, 6);
    ctx.fill();
    ctx.stroke();

    // Level badge for upgraded buildings
    if (!isGhost && level >= 2) {
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.roundRect(x + size - 18, y + 2, 16, 12, 3);
      ctx.fill();
      ctx.fillStyle = "#fde68a";
      ctx.font = "700 9px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`L${level}`, x + size - 10, y + 8);
    }

    // Unique inner emblem color (rotated)
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.translate(-cx, -cy);
    ctx.fillStyle = b.color;
    ctx.strokeStyle = b.color;
    ctx.lineWidth = 2;

    const r = size * 0.26;
    if (buildingId === "powerplant") {
      // Lightning bolt
      ctx.beginPath();
      ctx.moveTo(cx + r * 0.15, cy - r);
      ctx.lineTo(cx - r * 0.55, cy + r * 0.1);
      ctx.lineTo(cx + r * 0.05, cy + r * 0.1);
      ctx.lineTo(cx - r * 0.15, cy + r);
      ctx.lineTo(cx + r * 0.55, cy - r * 0.1);
      ctx.lineTo(cx - r * 0.05, cy - r * 0.1);
      ctx.closePath();
      ctx.fill();
    } else if (buildingId === "house") {
      // House silhouette
      ctx.beginPath();
      ctx.moveTo(cx, cy - r * 0.9);
      ctx.lineTo(cx + r, cy - r * 0.05);
      ctx.lineTo(cx + r * 0.65, cy - r * 0.05);
      ctx.lineTo(cx + r * 0.65, cy + r * 0.85);
      ctx.lineTo(cx - r * 0.65, cy + r * 0.85);
      ctx.lineTo(cx - r * 0.65, cy - r * 0.05);
      ctx.lineTo(cx - r, cy - r * 0.05);
      ctx.closePath();
      ctx.fill();
    } else if (buildingId === "factory") {
      // Sawtooth roof factory
      ctx.beginPath();
      ctx.moveTo(cx - r, cy + r * 0.8);
      ctx.lineTo(cx - r, cy - r * 0.15);
      ctx.lineTo(cx - r * 0.25, cy - r * 0.15);
      ctx.lineTo(cx - r * 0.25, cy - r * 0.65);
      ctx.lineTo(cx + r * 0.4, cy - r * 0.15);
      ctx.lineTo(cx + r * 0.4, cy - r * 0.65);
      ctx.lineTo(cx + r, cy - r * 0.15);
      ctx.lineTo(cx + r, cy + r * 0.8);
      ctx.closePath();
      ctx.fill();
    } else if (buildingId === "farm") {
      // Crop rows
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.8, cy - r * 0.55);
      ctx.lineTo(cx + r * 0.8, cy - r * 0.55);
      ctx.moveTo(cx - r * 0.8, cy);
      ctx.lineTo(cx + r * 0.8, cy);
      ctx.moveTo(cx - r * 0.8, cy + r * 0.55);
      ctx.lineTo(cx + r * 0.8, cy + r * 0.55);
      ctx.stroke();
    } else if (buildingId === "storage") {
      // Crate / diamond box
      ctx.strokeRect(cx - r * 0.72, cy - r * 0.72, r * 1.44, r * 1.44);
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.72, cy - r * 0.72);
      ctx.lineTo(cx + r * 0.72, cy + r * 0.72);
      ctx.stroke();
    }
    ctx.restore();

    ctx.restore();
  }

  function drawBaseGrid() {
    const { cols, rows, cellSize, originX, originY, cells } = state.grid;
    const gridW = cols * cellSize;
    const gridH = rows * cellSize;

    ctx.save();
    // Base grid backdrop
    ctx.fillStyle = "rgba(15, 23, 38, 0.72)";
    ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(originX - 2, originY - 2, gridW + 4, gridH + 4, 8);
    ctx.fill();
    ctx.stroke();

    // Inner cell lines
    ctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let c = 1; c < cols; c++) {
      const x = originX + c * cellSize;
      ctx.moveTo(x, originY);
      ctx.lineTo(x, originY + gridH);
    }
    for (let r = 1; r < rows; r++) {
      const y = originY + r * cellSize;
      ctx.moveTo(originX, y);
      ctx.lineTo(originX + gridW, y);
    }
    ctx.stroke();
    ctx.restore();

    // Blocked terrain / ridge obstacles
    state.grid.obstacles.forEach((key) => {
      const [col, row] = key.split(",").map(Number);
      drawObstacleCell(col, row);
    });

    // Moving blockers
    drawMovingBlockers();

    // Placed buildings
    cells.forEach((entry, key) => {
      const [col, row] = key.split(",").map(Number);
      drawBuilding(
        col,
        row,
        getCellType(entry),
        false,
        getCellLevel(entry),
        getCellRotation(entry)
      );
    });

    // Active adjacency bonus connectors
    drawAdjacencyLinks();

    // Hover preview / invalid cell indicator
    if (state.hoverCell && !state.gameOver) {
      const hoverKey = `${state.hoverCell.col},${state.hoverCell.row}`;
      if (
        cells.has(hoverKey) ||
        state.grid.obstacles.has(hoverKey) ||
        isCellBlockedByMover(state.hoverCell.col, state.hoverCell.row)
      ) {
        drawInvalidCell(state.hoverCell.col, state.hoverCell.row, 0.75);
      } else {
        drawBuilding(
          state.hoverCell.col,
          state.hoverCell.row,
          state.selectedBuilding,
          true,
          1,
          state.placementRotation
        );
      }
    }

    // Active collision warning flash
    if (state.warning) {
      const pulse = 0.55 + 0.45 * Math.sin(state.elapsed * 18);
      drawInvalidCell(state.warning.col, state.warning.row, pulse);
    }

    // Floating bonus popups & placement success ripples
    drawRipples();
    drawFloatingPopups();
  }

  function drawRipples() {
    const maxR = state.grid.cellSize * 0.85;
    ctx.save();
    state.ripples.forEach((rp) => {
      const p = 1 - rp.life / rp.maxLife;
      ctx.globalAlpha = Math.max(0, (1 - p) * 0.75);
      ctx.strokeStyle = rp.color;
      ctx.lineWidth = 2.5 * (1 - p * 0.5);
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, maxR * (0.25 + p * 0.75), 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawAdjacencyLinks() {
    const cs = state.grid.cellSize;
    const countedPairs = new Set();

    ctx.save();
    state.grid.cells.forEach((entryA, keyA) => {
      const typeA = getCellType(entryA);
      const lvlA = getCellLevel(entryA);
      const [c1, r1] = keyA.split(",").map(Number);
      NEIGHBORS.forEach(([dc, dr]) => {
        const c2 = c1 + dc;
        const r2 = r1 + dr;
        const keyB = `${c2},${r2}`;
        const entryB = state.grid.cells.get(keyB);
        if (!entryB) return;
        const typeB = getCellType(entryB);
        const lvlB = getCellLevel(entryB);

        const pairKey = keyA < keyB ? `${keyA}|${keyB}` : `${keyB}|${keyA}`;
        if (countedPairs.has(pairKey)) return;
        countedPairs.add(pairKey);

        const rule = getAdjacencyBonus(typeA, typeB);
        if (!rule) return;
        const mult = Math.max(getLevelMultiplier(lvlA), getLevelMultiplier(lvlB));
        const bonusVal = Math.round(rule.bonus * mult);

        const x1 = state.grid.originX + c1 * cs + cs / 2;
        const y1 = state.grid.originY + r1 * cs + cs / 2;
        const x2 = state.grid.originX + c2 * cs + cs / 2;
        const y2 = state.grid.originY + r2 * cs + cs / 2;
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;

        const linkPulse = 0.68 + 0.32 * Math.sin(state.elapsed * 4);
        ctx.strokeStyle = `rgba(251, 191, 36, ${linkPulse})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        // Compact +bonus badge on link midpoint
        ctx.fillStyle = "#0f172a";
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(mx - 16, my - 9, 32, 18, 6);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#fde68a";
        ctx.font = "700 10px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`+${bonusVal}`, mx, my);
      });
    });
    ctx.restore();
  }

  function drawFloatingPopups() {
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "700 12px system-ui, sans-serif";

    state.floatingPopups.forEach((p) => {
      const progress = 1 - p.life / p.maxLife;
      ctx.globalAlpha = Math.max(0, 1 - progress);
      ctx.fillStyle = "#090f1a";
      ctx.fillText(p.text, p.x + 1, p.y + 1);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
    });
    ctx.restore();
  }

  function drawInvalidCell(col, row, alpha) {
    const cs = state.grid.cellSize;
    const pad = Math.max(2, Math.floor(cs * 0.06));
    const x = state.grid.originX + col * cs + pad;
    const y = state.grid.originY + row * cs + pad;
    const size = cs - pad * 2;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "rgba(239, 68, 68, 0.28)";
    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(x, y, size, size, 6);
    ctx.fill();
    ctx.stroke();

    // Red X marker
    const m = size * 0.28;
    ctx.beginPath();
    ctx.moveTo(x + m, y + m);
    ctx.lineTo(x + size - m, y + size - m);
    ctx.moveTo(x + size - m, y + m);
    ctx.lineTo(x + m, y + size - m);
    ctx.stroke();
    ctx.restore();
  }

  function drawObstacleCell(col, row) {
    const cs = state.grid.cellSize;
    const pad = Math.max(2, Math.floor(cs * 0.06));
    const x = state.grid.originX + col * cs + pad;
    const y = state.grid.originY + row * cs + pad;
    const size = cs - pad * 2;

    ctx.save();
    ctx.fillStyle = "rgba(51, 65, 85, 0.65)";
    ctx.strokeStyle = "rgba(100, 116, 139, 0.45)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, size, size, 5);
    ctx.fill();
    ctx.stroke();

    // Diagonal ridge hatch lines
    ctx.strokeStyle = "rgba(148, 163, 184, 0.18)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + 6, y + size - 6);
    ctx.lineTo(x + size - 6, y + 6);
    ctx.moveTo(x + 6, y + size * 0.5);
    ctx.lineTo(x + size * 0.5, y + 6);
    ctx.moveTo(x + size * 0.5, y + size - 6);
    ctx.lineTo(x + size - 6, y + size * 0.5);
    ctx.stroke();
    ctx.restore();
  }

  function drawMovingBlockers() {
    const cs = state.grid.cellSize;
    const pad = Math.max(4, Math.floor(cs * 0.1));
    const pulse = 0.65 + 0.35 * Math.sin(state.elapsed * 6);

    ctx.save();
    state.grid.movingBlockers.forEach((m) => {
      // Faint patrol track
      const sx = state.grid.originX + m.startCol * cs + cs / 2;
      const sy = state.grid.originY + m.startRow * cs + cs / 2;
      const ex = state.grid.originX + m.endCol * cs + cs / 2;
      const ey = state.grid.originY + m.endRow * cs + cs / 2;

      ctx.setLineDash([4, 6]);
      ctx.strokeStyle = "rgba(244, 63, 94, 0.25)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.setLineDash([]);

      // Blocker body (smooth floating position)
      const x = state.grid.originX + m.col * cs + pad;
      const y = state.grid.originY + m.row * cs + pad;
      const size = cs - pad * 2;
      const cx = x + size / 2;
      const cy = y + size / 2;

      ctx.fillStyle = "rgba(225, 29, 72, 0.32)";
      ctx.strokeStyle = `rgba(251, 113, 133, ${pulse})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(x, y, size, size, 8);
      ctx.fill();
      ctx.stroke();

      // Inner hazard diamond
      const r = size * 0.24;
      ctx.fillStyle = "#fb7185";
      ctx.beginPath();
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx + r, cy);
      ctx.lineTo(cx, cy + r);
      ctx.lineTo(cx - r, cy);
      ctx.closePath();
      ctx.fill();
    });
    ctx.restore();
  }

  function update(dt) {
    state.elapsed += dt;

    // Continuously animate moving blockers
    if (state.mode === "playing" && state.grid.movingBlockers.length > 0) {
      state.grid.movingBlockers.forEach((m) => {
        const dist = Math.hypot(m.endCol - m.startCol, m.endRow - m.startRow) || 1;
        m.progress += (m.speed / dist) * dt * m.dir;
        if (m.progress >= 1) {
          m.progress = 1;
          m.dir = -1;
        } else if (m.progress <= 0) {
          m.progress = 0;
          m.dir = 1;
        }
        m.col = m.startCol + (m.endCol - m.startCol) * m.progress;
        m.row = m.startRow + (m.endRow - m.startRow) * m.progress;
      });
    }
    if (
      state.mode === "playing" &&
      state.timeLeft !== null &&
      !state.victoryShown &&
      !state.gameOver
    ) {
      state.timeLeft = Math.max(0, state.timeLeft - dt);
      const secs = Math.ceil(state.timeLeft);
      hudTimer.textContent = `${secs}s`;
      timerChip.classList.toggle("is-low", secs <= 15);
      if (state.timeLeft <= 0) {
        state.gameOver = true;
        state.mode = "lost";
        audio.playLose();
        gameoverScore.textContent = String(state.score);
        gameoverTarget.textContent = String(LEVEL_TARGETS[state.selectedLevel.id] || 0);
        gameoverOverlay.classList.remove("is-hidden");
      }
    }
    if (state.warning) {
      state.warning.timer -= dt;
      if (state.warning.timer <= 0) {
        clearPlacementWarning();
      }
    }
    for (let i = state.floatingPopups.length - 1; i >= 0; i--) {
      const p = state.floatingPopups[i];
      p.life -= dt;
      p.y -= 28 * dt;
      if (p.life <= 0) {
        state.floatingPopups.splice(i, 1);
      }
    }
    for (let i = state.ripples.length - 1; i >= 0; i--) {
      const rp = state.ripples[i];
      rp.life -= dt;
      if (rp.life <= 0) {
        state.ripples.splice(i, 1);
      }
    }
    state.spawnAnims.forEach((age, key) => {
      const next = age + dt;
      if (next >= 0.22) {
        state.spawnAnims.delete(key);
      } else {
        state.spawnAnims.set(key, next);
      }
    });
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

    if (state.mode === "menu") {
      drawRadarSweep();
      drawStrategicNodes();
    } else {
      drawBaseGrid();
    }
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
    checkSavedGame();
    requestAnimationFrame(gameLoop);
  }

  init();
})();
