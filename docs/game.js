import { createScene, FLOOR } from "./scene.js";

const stage = document.querySelector("#stage");
const gamePanel = stage.closest(".console");
const action = document.querySelector("#action");
const pause = document.querySelector("#pause");
const status = document.querySelector("#status");
const scoreDisplay = document.querySelector("#score");
const signalDisplay = document.querySelector("#signals");
const bestDisplay = document.querySelector("#best");

const playerX = 54;
const recordKey = "fila-de-eventos:recorde";
const gravity = 700;
const jumpSpeed = 258;
const intro = {
  distance: 0,
  y: FLOOR,
  playerX,
  obstacles: [{ x: 184, width: 20, height: 19 }, { x: 319, width: 23, height: 25 }],
  pickups: [{ x: 194, y: FLOOR - 40 }, { x: 331, y: FLOOR - 40 }],
};

function readRecord() {
  try {
    const value = Number(localStorage.getItem(recordKey));
    return Number.isSafeInteger(value) && value > 0 ? value : 0;
  } catch {
    return 0;
  }
}

function startGame(ctx) {
  const draw = createScene(ctx);
  let mode = "ready";
  let best = readRecord();
  let savedBest = best;
  let run;
  let frame;
  let previous;

  function saveRecord() {
    if (best <= savedBest) return;
    best = Math.max(best, readRecord());
    savedBest = best;
    try {
      localStorage.setItem(recordKey, String(best));
    } catch {
      // The current page still shows the record when storage is unavailable.
    }
  }

  function updateScore() {
    const score = Math.floor((run?.distance ?? 0) / 8) + (run?.signals ?? 0) * 25;
    best = Math.max(best, score);
    renderNumber(scoreDisplay, score, 4);
    renderNumber(signalDisplay, run?.signals ?? 0, 2);
    renderNumber(bestDisplay, best, 4);
    return score;
  }

  function renderNumber(element, value, digits) {
    const text = String(value).padStart(digits, "0");
    if (element.textContent !== text) element.textContent = text;
  }

  function showMode(next) {
    mode = next;
    action.textContent = { ready: "Jogar", playing: "Pular", paused: "Pular", over: "Jogar de novo" }[next];
    action.disabled = next === "paused";
    pause.disabled = next === "ready" || next === "over";
    pause.textContent = next === "paused" ? "Continuar" : "Pausar";
    if (next === "over") {
      status.textContent = `Fim de jogo! ${updateScore()} pontos e ${run.signals} sinais.`;
    } else {
      status.textContent = next === "paused" ? "Partida pausada" : "";
    }
  }

  function resume() {
    const focusAction = mode === "paused" && document.activeElement === pause;
    previous = undefined;
    showMode("playing");
    if (focusAction) action.focus({ preventScroll: true });
    frame = requestAnimationFrame(tick);
  }

  function togglePause() {
    if (mode === "paused") {
      resume();
    } else if (mode === "playing") {
      const focusPause = document.activeElement === action;
      cancelAnimationFrame(frame);
      saveRecord();
      showMode("paused");
      if (focusPause) pause.focus({ preventScroll: true });
    }
  }

  function primaryAction() {
    if (mode === "ready" || mode === "over") {
      run = {
        playerX, y: FLOOR, velocity: 0, distance: 0, signals: 0,
        nextObstacle: 0, obstacles: [], pickups: [],
      };
      addObstacle(275);
      updateScore();
      draw(run);
      resume();
    } else if (mode === "paused") {
      resume();
    } else if (run.y === FLOOR) {
      run.velocity = -jumpSpeed;
    }
  }

  function addObstacle(x) {
    const width = 18 + Math.floor(Math.random() * 7);
    const height = 16 + Math.floor(Math.random() * 12);
    run.obstacles.push({ x, width, height });
    run.pickups.push({ x: x + width / 2, y: FLOOR - 50 });
    const gap = 126 + Math.random() * 45 + Math.min(run.distance / 140, 35);
    run.nextObstacle = run.distance + gap;
  }

  function advance(seconds) {
    const speed = 153 + Math.min(run.distance / 31, 105);
    const shift = speed * seconds;
    run.distance += shift;
    run.velocity += gravity * seconds;
    run.y = Math.min(FLOOR, run.y + run.velocity * seconds);
    if (run.y === FLOOR && run.velocity > 0) run.velocity = 0;
    if (run.distance >= run.nextObstacle) addObstacle(stage.width + 12);

    for (const obstacle of run.obstacles) obstacle.x -= shift;
    for (const pickup of run.pickups) pickup.x -= shift;
    run.obstacles = run.obstacles.filter(({ x, width }) => x + width > 0);
    run.pickups = run.pickups.filter(({ x, y }) => {
      if (x < -6) return false;
      const collected = x + 5 > playerX + 3 && x - 5 < playerX + 15
        && y + 5 > run.y - 17 && y - 5 < run.y - 2;
      if (collected) run.signals += 1;
      return !collected;
    });

    return run.obstacles.some(({ x, width, height }) =>
      x + width > playerX + 4 && x < playerX + 14 && run.y - 2 > FLOOR - height
    );
  }

  function tick(now) {
    const seconds = previous === undefined ? 0 : Math.min((now - previous) / 1000, 0.05);
    previous = now;
    const hit = advance(seconds);
    updateScore();
    draw(run);
    if (hit) {
      showMode("over");
      saveRecord();
      return;
    }
    frame = requestAnimationFrame(tick);
  }

  action.addEventListener("click", primaryAction);
  pause.addEventListener("click", togglePause);
  stage.addEventListener("click", () => {
    primaryAction();
    action.focus({ preventScroll: true });
  });
  gamePanel.addEventListener("keydown", (event) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "Escape" && mode !== "ready" && mode !== "over") {
      event.preventDefault();
      if (!event.repeat) togglePause();
      return;
    }
    if (event.code !== "Space" && event.key !== "ArrowUp") return;
    const control = event.target instanceof Element && event.target.closest("a, button");
    if (control && (control !== action || event.code === "Space")) return;
    event.preventDefault();
    if (!event.repeat) primaryAction();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && mode === "playing") togglePause();
  });
  const visibility = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting && mode === "playing") togglePause();
  });
  visibility.observe(stage);
  window.addEventListener("pagehide", saveRecord);
  updateScore();
  showMode("ready");
  draw(intro);
}

const ctx = stage.getContext("2d");
if (ctx) {
  startGame(ctx);
} else {
  status.textContent = "Seu navegador não conseguiu carregar o jogo.";
}
