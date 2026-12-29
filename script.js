/**
 * Ludo Star - Complete Game Engine
 * Includes AI, Sound synthesizer (Web Audio API), Canvas rendering & Rules
 */

// সাউন্ড এফেক্ট জেনারেটর (Web Audio API - কোনো বাহ্যিক অডিও ফাইলের প্রয়োজন নেই)
class SoundFX {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }
  
  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
    }
  }

  playRoll() {
    if (!this.enabled) return;
    this.init();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(150, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(600, this.ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.15);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.15);
  }

  playMove() {
    if (!this.enabled) return;
    this.init();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(400, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(800, this.ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.08);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.08);
  }

  playCut() {
    if (!this.enabled) return;
    this.init();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(300, this.ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(80, this.ctx.currentTime + 0.25);
    gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.25);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.25);
  }

  playWin() {
    if (!this.enabled) return;
    this.init();
    const notes = [261.6, 329.6, 392.0, 523.3];
    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.2, this.ctx.currentTime + idx * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + idx * 0.1 + 0.3);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(this.ctx.currentTime + idx * 0.1);
      osc.stop(this.ctx.currentTime + idx * 0.1 + 0.3);
    });
  }
}

const sfx = new SoundFX();

// গেম কনফিগারেশন ও ডাটা
const DICE_SYMBOLS = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
const COLOR_NAMES = {
  red: 'লাল 🔴',
  green: 'সবুজ 🟢',
  yellow: 'হলুদ 🟡',
  blue: 'নীল 🔵'
};
const COLORS = ['red', 'green', 'yellow', 'blue'];

// লিনিয়ার পাথ ডেফিনিশন (15x15 গ্রিড স্থানাঙ্ক)
const COMMON_PATH = [
  {x: 6, y: 13}, {x: 6, y: 12}, {x: 6, y: 11}, {x: 6, y: 10}, {x: 6, y: 9},
  {x: 5, y: 8}, {x: 4, y: 8}, {x: 3, y: 8}, {x: 2, y: 8}, {x: 1, y: 8}, {x: 0, y: 8},
  {x: 0, y: 7},
  {x: 0, y: 6}, {x: 1, y: 6}, {x: 2, y: 6}, {x: 3, y: 6}, {x: 4, y: 6}, {x: 5, y: 6},
  {x: 6, y: 5}, {x: 6, y: 4}, {x: 6, y: 3}, {x: 6, y: 2}, {x: 6, y: 1}, {x: 6, y: 0},
  {x: 7, y: 0},
  {x: 8, y: 0}, {x: 8, y: 1}, {x: 8, y: 2}, {x: 8, y: 3}, {x: 8, y: 4}, {x: 8, y: 5},
  {x: 9, y: 6}, {x: 10, y: 6}, {x: 11, y: 6}, {x: 12, y: 6}, {x: 13, y: 6}, {x: 14, y: 6},
  {x: 14, y: 7},
  {x: 14, y: 8}, {x: 13, y: 8}, {x: 12, y: 8}, {x: 11, y: 8}, {x: 10, y: 8}, {x: 9, y: 8},
  {x: 8, y: 9}, {x: 8, y: 10}, {x: 8, y: 11}, {x: 8, y: 12}, {x: 8, y: 13}, {x: 8, y: 14},
  {x: 7, y: 14},
  {x: 6, y: 14}
];

// হোম স্ট্রিপ প্রতিটি রঙের জন্য
const HOME_PATHS = {
  red: [{x: 7, y: 13}, {x: 7, y: 12}, {x: 7, y: 11}, {x: 7, y: 10}, {x: 7, y: 9}, {x: 7, y: 8}],
  green: [{x: 1, y: 7}, {x: 2, y: 7}, {x: 3, y: 7}, {x: 4, y: 7}, {x: 5, y: 7}, {x: 6, y: 7}],
  yellow: [{x: 7, y: 1}, {x: 7, y: 2}, {x: 7, y: 3}, {x: 7, y: 4}, {x: 7, y: 5}, {x: 7, y: 6}],
  blue: [{x: 13, y: 7}, {x: 12, y: 7}, {x: 11, y: 7}, {x: 10, y: 7}, {x: 9, y: 7}, {x: 8, y: 7}]
};

const START_INDICES = { red: 0, green: 13, yellow: 26, blue: 39 };

const SAFE_SPOTS = [
  {x: 6, y: 13}, {x: 8, y: 12},
  {x: 2, y: 8},  {x: 1, y: 6},
  {x: 8, y: 1},  {x: 6, y: 2},
  {x: 12, y: 6}, {x: 13, y: 8}
];

// গেম স্টেট
let playerCount = 2;
let gameMode = 'friends'; // 'friends' অথবা 'ai'
let activeColors = [];
let currentTurnIndex = 0;
let diceValue = null;
let isRolling = false;
let waitingForMove = false;
let gameOver = false;

// ৪টি রঙের গুটি (tokens) স্টেট
const tokens = {
  red: [{ pos: -1 }, { pos: -1 }, { pos: -1 }, { pos: -1 }],
  green: [{ pos: -1 }, { pos: -1 }, { pos: -1 }, { pos: -1 }],
  yellow: [{ pos: -1 }, { pos: -1 }, { pos: -1 }, { pos: -1 }],
  blue: [{ pos: -1 }, { pos: -1 }, { pos: -1 }, { pos: -1 }]
};

// ক্যানভাস হ্যান্ডলার
const canvas = document.getElementById('ludoCanvas');
const ctx = canvas.getContext('2d');
const GRID_SIZE = 15;
let CELL = 40; // 600 / 15

function resizeCanvas() {
  const container = document.querySelector('.board-container');
  const size = Math.min(container.clientWidth - 16, 600);
  canvas.width = 600;
  canvas.height = 600;
  CELL = 600 / GRID_SIZE;
  drawBoard();
}

// বোর্ড ড্র ফাংশন
function drawBoard() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // বেস ব্যাকগ্রাউন্ড
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // বড় হোম বক্স
  drawBaseBox(0, 9, '#ff3344');   // Red (bottom-left)
  drawBaseBox(0, 0, '#00cc44');   // Green (top-left)
  drawBaseBox(9, 0, '#ffcc00');   // Yellow (top-right)
  drawBaseBox(9, 9, '#0088ff');   // Blue (bottom-right)

  // গ্রিড সেল ও সাধারণ ট্র্যাক
  drawGridTracks();

  // সেন্টার ট্রায়াঙ্গেল (Home)
  drawCenterTriangle();

  // স্টার / সেফ স্পট
  drawSafeSpots();

  // গুটি (Tokens) আঁকা
  drawTokens();
}

function drawBaseBox(gx, gy, color) {
  const x = gx * CELL;
  const y = gy * CELL;
  const w = 6 * CELL;

  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, w);

  // ভেতরের সাদা স্কয়ার
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(x + CELL * 0.8, y + CELL * 0.8, CELL * 4.4, CELL * 4.4, 12);
  ctx.fill();

  // ভেতরের ৪টি ঘরের বৃত্ত
  const circles = [
    {cx: x + CELL * 1.8, cy: y + CELL * 1.8},
    {cx: x + CELL * 4.2, cy: y + CELL * 1.8},
    {cx: x + CELL * 1.8, cy: y + CELL * 4.2},
    {cx: x + CELL * 4.2, cy: y + CELL * 4.2}
  ];

  circles.forEach(c => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(c.cx, c.cy, CELL * 0.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.stroke();
  });
}

function drawGridTracks() {
  ctx.lineWidth = 1;
  ctx.strokeStyle = '#e2e8f0';

  for (let r = 0; r < 15; r++) {
    for (let c = 0; c < 15; c++) {
      if ((r < 6 && c < 6) || (r < 6 && c > 8) || (r > 8 && c < 6) || (r > 8 && c > 8) || (r >= 6 && r <= 8 && c >= 6 && c <= 8)) {
        continue; // হোম বা সেন্টার বাদে
      }
      const x = c * CELL;
      const y = r * CELL;
      ctx.strokeRect(x, y, CELL, CELL);

      // নির্দিষ্ট রঙের হোম পাথের রঙ
      if (c === 7 && r >= 9 && r <= 13) { ctx.fillStyle = '#ff3344'; ctx.fillRect(x, y, CELL, CELL); }
      if (r === 7 && c >= 1 && c <= 5) { ctx.fillStyle = '#00cc44'; ctx.fillRect(x, y, CELL, CELL); }
      if (c === 7 && r >= 1 && r <= 5) { ctx.fillStyle = '#ffcc00'; ctx.fillRect(x, y, CELL, CELL); }
      if (r === 7 && c >= 9 && c <= 13) { ctx.fillStyle = '#0088ff'; ctx.fillRect(x, y, CELL, CELL); }

      // স্টার্টিং পয়েন্টের রঙ
      if (c === 6 && r === 13) { ctx.fillStyle = '#ff3344'; ctx.fillRect(x, y, CELL, CELL); }
      if (c === 1 && r === 6) { ctx.fillStyle = '#00cc44'; ctx.fillRect(x, y, CELL, CELL); }
      if (c === 8 && r === 1) { ctx.fillStyle = '#ffcc00'; ctx.fillRect(x, y, CELL, CELL); }
      if (c === 13 && r === 8) { ctx.fillStyle = '#0088ff'; ctx.fillRect(x, y, CELL, CELL); }
    }
  }
}

function drawCenterTriangle() {
  const x = 6 * CELL;
  const y = 6 * CELL;
  const w = 3 * CELL;
  const cx = x + w / 2;
  const cy = y + w / 2;

  // Green (Left)
  ctx.fillStyle = '#00cc44';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(cx, cy);
  ctx.lineTo(x, y + w);
  ctx.fill();

  // Yellow (Top)
  ctx.fillStyle = '#ffcc00';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(cx, cy);
  ctx.fill();

  // Blue (Right)
  ctx.fillStyle = '#0088ff';
  ctx.beginPath();
  ctx.moveTo(x + w, y);
  ctx.lineTo(x + w, y + w);
  ctx.lineTo(cx, cy);
  ctx.fill();

  // Red (Bottom)
  ctx.fillStyle = '#ff3344';
  ctx.beginPath();
  ctx.moveTo(x, y + w);
  ctx.lineTo(cx, cy);
  ctx.lineTo(x + w, y + w);
  ctx.fill();
}

function drawSafeSpots() {
  SAFE_SPOTS.forEach(spot => {
    const cx = spot.x * CELL + CELL / 2;
    const cy = spot.y * CELL + CELL / 2;
    ctx.fillStyle = '#ffd700';
    ctx.font = `${CELL * 0.55}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★', cx, cy);
  });
}

function getHomeTokenCoords(color, index) {
  let bx = 0, by = 0;
  if (color === 'red') { bx = 0; by = 9; }
  else if (color === 'green') { bx = 0; by = 0; }
  else if (color === 'yellow') { bx = 9; by = 0; }
  else if (color === 'blue') { bx = 9; by = 9; }

  const offsets = [
    {x: 1.8, y: 1.8},
    {x: 4.2, y: 1.8},
    {x: 1.8, y: 4.2},
    {x: 4.2, y: 4.2}
  ];
  return {
    x: (bx + offsets[index].x) * CELL,
    y: (by + offsets[index].y) * CELL
  };
}

function getTokenCanvasCoord(color, tokenIdx) {
  const pos = tokens[color][tokenIdx].pos;
  if (pos === -1) {
    return getHomeTokenCoords(color, tokenIdx);
  }
  if (pos >= 57) {
    return { x: 7.5 * CELL, y: 7.5 * CELL };
  }
  if (pos <= 50) {
    const start = START_INDICES[color];
    const gridIdx = (start + pos) % 52;
    const cell = COMMON_PATH[gridIdx];
    return { x: cell.x * CELL + CELL / 2, y: cell.y * CELL + CELL / 2 };
  } else {
    const homeStep = pos - 51;
    const cell = HOME_PATHS[color][homeStep];
    return { x: cell.x * CELL + CELL / 2, y: cell.y * CELL + CELL / 2 };
  }
}

function drawTokens() {
  const COLOR_FILLS = {
    red: '#ff1744',
    green: '#00e676',
    yellow: '#ffea00',
    blue: '#00b0ff'
  };

  activeColors.forEach(color => {
    tokens[color].forEach((tok, idx) => {
      if (tok.pos >= 57) return; // ইতিমধ্যে জয়ী

      const {x, y} = getTokenCanvasCoord(color, idx);
      
      // গুটির শ্যাডো
      ctx.beginPath();
      ctx.arc(x + 2, y + 2, CELL * 0.36, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.fill();

      // গুটির মেইন বডি
      ctx.beginPath();
      ctx.arc(x, y, CELL * 0.36, 0, Math.PI * 2);
      ctx.fillStyle = COLOR_FILLS[color];
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();

      // মাঝের ডট
      ctx.beginPath();
      ctx.arc(x, y, CELL * 0.14, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();

      // সক্রিয় চালযোগ্য গুটিতে হাইলাইট
      if (waitingForMove && getCurrentPlayer() === color && canMoveToken(color, idx, diceValue)) {
        ctx.beginPath();
        ctx.arc(x, y, CELL * 0.44, 0, Math.PI * 2);
        ctx.strokeStyle = '#ffff00';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    });
  });
}

function getCurrentPlayer() {
  return activeColors[currentTurnIndex];
}

// গেম লজিক
function rollDice() {
  if (isRolling || waitingForMove || gameOver) return;

  const player = getCurrentPlayer();
  // যদি AI এর চাল হয় এবং ইউজার ক্লিক করে
  if (gameMode === 'ai' && player !== 'red') return;

  executeDiceRoll(player);
}

function executeDiceRoll(player) {
  isRolling = true;
  sfx.playRoll();

  const diceElement = document.querySelector(`#dice-${player} .dice`);
  const diceBox = document.querySelector(`#dice-${player}`);
  diceBox.classList.add('rolling');

  let rolls = 0;
  const interval = setInterval(() => {
    const tempVal = Math.floor(Math.random() * 6) + 1;
    diceElement.textContent = DICE_SYMBOLS[tempVal - 1];
    rolls++;
    if (rolls > 8) {
      clearInterval(interval);
      diceBox.classList.remove('rolling');
      diceValue = Math.floor(Math.random() * 6) + 1;
      diceElement.textContent = DICE_SYMBOLS[diceValue - 1];
      isRolling = false;
      handleDiceResult(player, diceValue);
    }
  }, 50);
}

function handleDiceResult(player, value) {
  const playable = getPlayableTokens(player, value);

  if (playable.length === 0) {
    updateStatus(`${COLOR_NAMES[player]}: কোনো চাল নেই!`);
    setTimeout(nextTurn, 1000);
  } else if (playable.length === 1) {
    waitingForMove = true;
    updateStatus(`${COLOR_NAMES[player]} চাল দিচ্ছে...`);
    setTimeout(() => {
      moveToken(player, playable[0], value);
    }, 400);
  } else {
    waitingForMove = true;
    updateStatus(`${COLOR_NAMES[player]}: গুটি নির্বাচন করুন!`);
    drawBoard();

    // AI হলে অটো চয়েস
    if (gameMode === 'ai' && player !== 'red') {
      setTimeout(() => {
        aiChooseBestMove(player, playable, value);
      }, 700);
    }
  }
}

function getPlayableTokens(color, value) {
  const result = [];
  tokens[color].forEach((tok, idx) => {
    if (canMoveToken(color, idx, value)) {
      result.push(idx);
    }
  });
  return result;
}

function canMoveToken(color, idx, value) {
  const pos = tokens[color][idx].pos;
  if (pos === -1) {
    return value === 6; // ৬ ছাড়া বের হওয়া যায় না
  }
  return pos + value <= 57;
}

function moveToken(color, tokenIdx, steps) {
  waitingForMove = false;
  const currentPos = tokens[color][tokenIdx].pos;

  if (currentPos === -1) {
    tokens[color][tokenIdx].pos = 0;
    sfx.playMove();
  } else {
    tokens[color][tokenIdx].pos += steps;
    sfx.playMove();
  }

  // কাটার নিয়ম (Capture / Cut)
  checkTokenCut(color, tokenIdx);

  drawBoard();

  // জয়ের শর্ত পরীক্ষা
  if (checkWin(color)) {
    sfx.playWin();
    gameOver = true;
    showWinner(color);
    return;
  }

  // ৬ উঠলে পুনরায় চাল
  if (steps === 6) {
    updateStatus(`${COLOR_NAMES[color]}: ৬ উঠেছে! আবার চালুন 🎲`);
    if (gameMode === 'ai' && color !== 'red') {
      setTimeout(() => executeDiceRoll(color), 800);
    }
  } else {
    nextTurn();
  }
}

function checkTokenCut(color, tokenIdx) {
  const pos = tokens[color][tokenIdx].pos;
  if (pos === -1 || pos > 50) return; // হোম বা ঘরে কাটা যাবে না

  const myStart = START_INDICES[color];
  const myCommonIdx = (myStart + pos) % 52;
  const myCell = COMMON_PATH[myCommonIdx];

  // নিরাপদ ঘর কিনা যাচাই
  const isSafe = SAFE_SPOTS.some(s => s.x === myCell.x && s.y === myCell.y);
  if (isSafe) return;

  // অন্য কোনো খেলোয়াড়ের গুটি থাকলে কাটা যাবে
  activeColors.forEach(otherColor => {
    if (otherColor === color) return;
    tokens[otherColor].forEach((otherTok, oIdx) => {
      if (otherTok.pos >= 0 && otherTok.pos <= 50) {
        const otherCommonIdx = (START_INDICES[otherColor] + otherTok.pos) % 52;
        if (otherCommonIdx === myCommonIdx) {
          otherTok.pos = -1; // হোম বক্সে ফেরত
          sfx.playCut();
          updateStatus(`💥 ${COLOR_NAMES[color]} ${COLOR_NAMES[otherColor]}-এর গুটি কেটে দিয়েছে!`);
        }
      }
    });
  });
}

function checkWin(color) {
  return tokens[color].every(tok => tok.pos >= 57);
}

function showWinner(color) {
  const modal = document.getElementById('winner-modal');
  document.getElementById('winner-text').textContent = `বিজয়ী: ${COLOR_NAMES[color]} 🎉`;
  modal.classList.remove('hidden');
}

function nextTurn() {
  currentTurnIndex = (currentTurnIndex + 1) % activeColors.length;
  diceValue = null;
  waitingForMove = false;
  updateTurnUI();

  const nextPlayer = getCurrentPlayer();
  if (gameMode === 'ai' && nextPlayer !== 'red' && !gameOver) {
    setTimeout(() => {
      executeDiceRoll(nextPlayer);
    }, 900);
  }
}

function updateTurnUI() {
  const player = getCurrentPlayer();
  updateStatus(`${COLOR_NAMES[player]}-এর চাল 🎲`);

  COLORS.forEach(c => {
    const card = document.getElementById(`card-${c}`);
    if (c === player) {
      card.classList.add('active');
    } else {
      card.classList.remove('active');
    }
  });
  drawBoard();
}

function updateStatus(msg) {
  document.getElementById('turn-announcer').textContent = msg;
}

// AI ডিসিশন মেকিং
function aiChooseBestMove(player, playableIndices, val) {
  // অগ্রাধিকার ১: গুটি দিয়ে অন্য কাউকে কাটা
  for (let idx of playableIndices) {
    const targetPos = tokens[player][idx].pos + val;
    if (targetPos <= 50) {
      const commonIdx = (START_INDICES[player] + targetPos) % 52;
      for (let oColor of activeColors) {
        if (oColor === player) continue;
        if (tokens[oColor].some(t => t.pos >= 0 && t.pos <= 50 && (START_INDICES[oColor] + t.pos) % 52 === commonIdx)) {
          moveToken(player, idx, val);
          return;
        }
      }
    }
  }

  // অগ্রাধিকার ২: হোম থেকে নতুন গুটি বের করা (যদি ৬ ওঠে)
  if (val === 6) {
    const homeIdx = playableIndices.find(idx => tokens[player][idx].pos === -1);
    if (homeIdx !== undefined) {
      moveToken(player, homeIdx, val);
      return;
    }
  }

  // অগ্রাধিকার ৩: জয়ের সবচেয়ে কাছের গুটি এগিয়ে নেওয়া
  playableIndices.sort((a, b) => tokens[player][b].pos - tokens[player][a].pos);
  moveToken(player, playableIndices[0], val);
}

// ক্লিক ইন্টারঅ্যাকশন ক্যানভাসে
canvas.addEventListener('click', (e) => {
  if (!waitingForMove) return;
  const player = getCurrentPlayer();
  if (gameMode === 'ai' && player !== 'red') return;

  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const clickX = (e.clientX - rect.left) * scaleX;
  const clickY = (e.clientY - rect.top) * scaleY;

  const playable = getPlayableTokens(player, diceValue);
  for (let idx of playable) {
    const {x, y} = getTokenCanvasCoord(player, idx);
    const dist = Math.hypot(clickX - x, clickY - y);
    if (dist < CELL * 0.6) {
      moveToken(player, idx, diceValue);
      break;
    }
  }
});

// ডাইস ক্লিকে রোল
document.querySelectorAll('.dice-box').forEach(box => {
  box.addEventListener('click', () => {
    const col = box.getAttribute('data-color');
    if (col === getCurrentPlayer()) {
      rollDice();
    }
  });
});

// গেম সেটিংস হ্যান্ডলিং
document.querySelectorAll('.count-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.count-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    playerCount = parseInt(btn.getAttribute('data-count'), 10);
  });
});

document.querySelectorAll('.mode-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    gameMode = btn.getAttribute('data-mode');
  });
});

document.getElementById('start-game-btn').addEventListener('click', () => {
  document.getElementById('start-modal').classList.add('hidden');
  initGame();
});

document.getElementById('restart-btn').addEventListener('click', () => {
  document.getElementById('start-modal').classList.remove('hidden');
});

document.getElementById('play-again-btn').addEventListener('click', () => {
  document.getElementById('winner-modal').classList.add('hidden');
  document.getElementById('start-modal').classList.remove('hidden');
});

document.getElementById('sound-toggle').addEventListener('click', (e) => {
  sfx.enabled = !sfx.enabled;
  e.target.textContent = sfx.enabled ? '🔊' : '🔇';
});

function initGame() {
  gameOver = false;
  isRolling = false;
  waitingForMove = false;
  diceValue = null;
  currentTurnIndex = 0;

  // সক্রিয় প্লেয়ার সেট
  if (playerCount === 2) {
    activeColors = ['red', 'yellow'];
  } else if (playerCount === 3) {
    activeColors = ['red', 'green', 'yellow'];
  } else {
    activeColors = ['red', 'green', 'yellow', 'blue'];
  }

  // গুটি রিসেট
  COLORS.forEach(c => {
    tokens[c] = [{ pos: -1 }, { pos: -1 }, { pos: -1 }, { pos: -1 }];
    const card = document.getElementById(`card-${c}`);
    if (activeColors.includes(c)) {
      card.style.display = 'flex';
    } else {
      card.style.display = 'none';
    }
  });

  resizeCanvas();
  updateTurnUI();
}

window.addEventListener('resize', resizeCanvas);
window.addEventListener('load', () => {
  resizeCanvas();
});
