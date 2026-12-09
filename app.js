(() => {
  document.getElementById('year').textContent = new Date().getFullYear();

  // Tabs
  const tabs = document.querySelectorAll('.tab');
  const panels = document.querySelectorAll('.tab-panel');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      panels.forEach((p) => p.classList.remove('active'));
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      document.getElementById(`tab-${tab.dataset.tab}`).classList.add('active');
    });
  });

  // JSON Tool
  const jsonInput = document.getElementById('json-input');
  const jsonStatus = document.getElementById('json-status');

  function setStatus(el, msg, isError = false) {
    el.textContent = msg;
    el.classList.toggle('error', isError);
  }

  function transformJson(indent) {
    try {
      const parsed = JSON.parse(jsonInput.value);
      jsonInput.value = JSON.stringify(parsed, null, indent);
      setStatus(jsonStatus, indent ? 'Valid JSON formatted.' : 'Valid JSON minified.');
    } catch (err) {
      setStatus(jsonStatus, `Invalid JSON: ${err.message}`, true);
    }
  }

  document.getElementById('btn-format-json').addEventListener('click', () => transformJson(2));
  document.getElementById('btn-minify-json').addEventListener('click', () => transformJson(0));
  document.getElementById('btn-copy-json').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(jsonInput.value);
      setStatus(jsonStatus, 'Copied to clipboard.');
    } catch {
      setStatus(jsonStatus, 'Clipboard access unavailable.', true);
    }
  });

  // Base64 & URL Tool
  const textInput = document.getElementById('text-input');
  const textOutput = document.getElementById('text-output');
  const encodeStatus = document.getElementById('encode-status');

  function runTransform(fn, label) {
    try {
      textOutput.value = fn(textInput.value);
      setStatus(encodeStatus, `${label} complete.`);
    } catch (err) {
      setStatus(encodeStatus, `Error: ${err.message}`, true);
    }
  }

  document.getElementById('btn-b64-enc').addEventListener('click', () =>
    runTransform((v) => btoa(unescape(encodeURIComponent(v))), 'Base64 encode')
  );
  document.getElementById('btn-b64-dec').addEventListener('click', () =>
    runTransform((v) => decodeURIComponent(escape(atob(v.trim()))), 'Base64 decode')
  );
  document.getElementById('btn-url-enc').addEventListener('click', () =>
    runTransform((v) => encodeURIComponent(v), 'URL encode')
  );
  document.getElementById('btn-url-dec').addEventListener('click', () =>
    runTransform((v) => decodeURIComponent(v), 'URL decode')
  );

  // Grid Snake Mini-Game
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const scoreEl = document.getElementById('score');
  const bestEl = document.getElementById('best-score');
  const overlay = document.getElementById('game-overlay');
  const overlayText = document.getElementById('overlay-text');
  const pauseBtn = document.getElementById('btn-pause-game');

  const GRID = 20;
  const CELL = canvas.width / GRID;
  const BEST_KEY = 'sidashtekar_snake_best';

  let bestScore = Number(localStorage.getItem(BEST_KEY) || 0);
  bestEl.textContent = String(bestScore);

  let snake = [];
  let dir = { x: 1, y: 0 };
  let nextDir = { x: 1, y: 0 };
  let food = { x: 12, y: 10 };
  let score = 0;
  let timer = null;
  let running = false;
  let paused = false;

  function randomCell() {
    return Math.floor(Math.random() * GRID);
  }

  function spawnFood() {
    let candidate;
    do {
      candidate = { x: randomCell(), y: randomCell() };
    } while (snake.some((seg) => seg.x === candidate.x && seg.y === candidate.y));
    food = candidate;
  }

  function draw() {
    ctx.fillStyle = '#070b12';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = 'rgba(39, 50, 74, 0.35)';
    ctx.lineWidth = 1;
    for (let i = 1; i < GRID; i++) {
      const pos = i * CELL;
      ctx.beginPath();
      ctx.moveTo(pos, 0);
      ctx.lineTo(pos, canvas.height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, pos);
      ctx.lineTo(canvas.width, pos);
      ctx.stroke();
    }

    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(food.x * CELL + CELL / 2, food.y * CELL + CELL / 2, CELL * 0.36, 0, Math.PI * 2);
    ctx.fill();

    snake.forEach((seg, idx) => {
      ctx.fillStyle = idx === 0 ? '#38bdf8' : '#0284c7';
      ctx.fillRect(seg.x * CELL + 2, seg.y * CELL + 2, CELL - 4, CELL - 4);
    });
  }

  function endGame() {
    clearInterval(timer);
    timer = null;
    running = false;
    paused = false;
    pauseBtn.textContent = 'Pause';
    overlayText.textContent = `Game Over — Score: ${score}. Press Start to play again.`;
    overlay.classList.remove('hidden');
  }

  function step() {
    if (!running || paused) return;

    dir = nextDir;
    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

    if (
      head.x < 0 ||
      head.x >= GRID ||
      head.y < 0 ||
      head.y >= GRID ||
      snake.some((seg) => seg.x === head.x && seg.y === head.y)
    ) {
      endGame();
      return;
    }

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
      score += 1;
      scoreEl.textContent = String(score);
      if (score > bestScore) {
        bestScore = score;
        bestEl.textContent = String(bestScore);
        localStorage.setItem(BEST_KEY, String(bestScore));
      }
      spawnFood();
    } else {
      snake.pop();
    }

    draw();
  }

  function startGame() {
    clearInterval(timer);
    snake = [
      { x: 10, y: 10 },
      { x: 9, y: 10 },
      { x: 8, y: 10 },
    ];
    dir = { x: 1, y: 0 };
    nextDir = { x: 1, y: 0 };
    score = 0;
    scoreEl.textContent = '0';
    running = true;
    paused = false;
    pauseBtn.textContent = 'Pause';
    overlay.classList.add('hidden');
    spawnFood();
    draw();
    timer = setInterval(step, 115);
  }

  function togglePause() {
    if (!running) return;
    paused = !paused;
    pauseBtn.textContent = paused ? 'Resume' : 'Pause';
    overlayText.textContent = 'Paused';
    overlay.classList.toggle('hidden', !paused);
  }

  function setDirection(name) {
    const map = {
      up: { x: 0, y: -1 },
      down: { x: 0, y: 1 },
      left: { x: -1, y: 0 },
      right: { x: 1, y: 0 },
    };
    const candidate = map[name];
    if (!candidate) return;
    if (candidate.x + dir.x === 0 && candidate.y + dir.y === 0) return;
    nextDir = candidate;
  }

  document.getElementById('btn-start-game').addEventListener('click', startGame);
  pauseBtn.addEventListener('click', togglePause);

  document.querySelectorAll('.dpad-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!running) startGame();
      setDirection(btn.dataset.dir);
    });
  });

  window.addEventListener('keydown', (e) => {
    const activeTag = document.activeElement?.tagName;
    if (activeTag === 'TEXTAREA' || activeTag === 'INPUT') return;

    const keyMap = {
      ArrowUp: 'up',
      w: 'up',
      W: 'up',
      ArrowDown: 'down',
      s: 'down',
      S: 'down',
      ArrowLeft: 'left',
      a: 'left',
      A: 'left',
      ArrowRight: 'right',
      d: 'right',
      D: 'right',
    };

    if (e.code === 'Space') {
      e.preventDefault();
      if (!running) startGame();
      else togglePause();
      return;
    }

    const mapped = keyMap[e.key];
    if (mapped) {
      e.preventDefault();
      if (!running) startGame();
      setDirection(mapped);
    }
  });

  draw();
})();
