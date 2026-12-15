// Twin Orchard — spot the difference between two orchard pictures.
// State machine + HUD + input. The scene itself lives in scene.js,
// level data in levels.js, synthesised sound in audio.js.

import { LEVELS, DIFFS, PANEL_W, PANEL_H } from './levels.js';
import { drawScene } from './scene.js';
import { sfx } from './audio.js';

const W = 1280, H = 800;
const PANEL_Y = 126;
const PANEL_X = [20, 652];
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const G = {
  screen: 'title',          // title | playing | paused | levelclear | win | timeout
  level: 0,
  found: new Set(),
  foundAt: new Map(),
  score: 0,
  combo: 0,
  bestCombo: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintId: null,
  hintUntil: 0,
  timeLeft: 180,
  totalTime: 0,
  shake: 0,
  marks: [],                // fading mistake X marks {panel,x,y,at}
  particles: [],
  message: '',
  messageUntil: 0,
  kb: { active: false, panel: 0, x: 304, y: 280 },
  buttons: [],
  t: 0,
};

function level() { return LEVELS[G.level]; }
function remaining() { return level().diffs.length - G.found.size; }

function startLevel(i, keepScore = true) {
  G.level = i;
  G.found = new Set();
  G.foundAt = new Map();
  G.combo = 0;
  G.hintsLeft = level().hints;
  G.hintId = null;
  G.timeLeft = level().time;
  G.marks = [];
  G.particles = [];
  if (!keepScore) { G.score = 0; G.mistakes = 0; G.bestCombo = 0; G.totalTime = 0; }
  G.screen = 'playing';
  say(`${level().name} — find ${level().diffs.length} differences!`);
}

function say(text, secs = 2.6) {
  G.message = text;
  G.messageUntil = G.t + secs;
}

function burst(panel, x, y) {
  const cols = ['#ffd166', '#ff8fab', '#7bd3f7', '#b8e986', '#ffffff'];
  for (let i = 0; i < 22; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 40 + Math.random() * 130;
    G.particles.push({
      panel, x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 50,
      life: 0.75 + Math.random() * 0.4, age: 0,
      r: 2.4 + Math.random() * 3.4, c: cols[i % cols.length],
    });
  }
}

function guess(panel, x, y) {
  if (G.screen !== 'playing') return;
  let best = null, bestDist = Infinity;
  for (const id of level().diffs) {
    if (G.found.has(id)) continue;
    const d = DIFFS[id];
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist < d.r + 16 && dist < bestDist) { best = id; bestDist = dist; }
  }
  if (best) {
    G.found.add(best);
    G.foundAt.set(best, G.t);
    G.combo += 1;
    G.bestCombo = Math.max(G.bestCombo, G.combo);
    const gain = 100 + 25 * (G.combo - 1);
    G.score += gain;
    if (G.hintId === best) G.hintId = null;
    burst(0, DIFFS[best].x, DIFFS[best].y);
    burst(1, DIFFS[best].x, DIFFS[best].y);
    sfx.found(G.combo);
    if (remaining() === 0) {
      const bonus = Math.ceil(G.timeLeft) * 5;
      G.score += bonus;
      if (G.level === LEVELS.length - 1) { G.screen = 'win'; sfx.win(); }
      else { G.screen = 'levelclear'; sfx.levelClear(); }
      G.clearBonus = bonus;
    } else {
      say(`Found it — ${DIFFS[best].label}!  +${gain}${G.combo > 1 ? `  (combo x${G.combo})` : ''}`);
    }
  } else {
    G.mistakes += 1;
    G.combo = 0;
    G.score = Math.max(0, G.score - 25);
    G.timeLeft = Math.max(0, G.timeLeft - 5);
    G.shake = 0.35;
    G.marks.push({ panel, x, y, at: G.t });
    sfx.mistake();
    say('Not there — minus 5 seconds!');
    if (G.timeLeft <= 0) { G.screen = 'timeout'; sfx.lose(); }
  }
}

function useHint() {
  if (G.screen !== 'playing' || G.hintsLeft <= 0) return;
  const unfound = level().diffs.filter((id) => !G.found.has(id));
  if (!unfound.length) return;
  G.hintId = unfound[Math.floor(Math.random() * unfound.length)];
  G.hintUntil = G.t + 2.4;
  G.hintsLeft -= 1;
  G.score = Math.max(0, G.score - 50);
  sfx.hint();
  say('Hint: look inside the golden ring…');
}

// ---------- drawing helpers ----------
function rr(x, y, w, h, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
}
function text(str, x, y, size, fill, align = 'left', weight = 'bold', font = 'Georgia, serif') {
  ctx.fillStyle = fill;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function button(id, x, y, w, h, label, opts = {}) {
  const { fill = '#e5484d', fg = '#ffffff', size = 21, disabled = false } = opts;
  rr(x, y + 4, w, h, h / 2, 'rgba(0,0,0,.35)');
  rr(x, y, w, h, h / 2, disabled ? '#6e6478' : fill);
  rr(x + 4, y + 4, w - 8, h / 2 - 4, (h / 2 - 4) / 1.6, 'rgba(255,255,255,.22)');
  text(label, x + w / 2, y + h / 2 + 1, size, disabled ? '#cfc8d8' : fg, 'center');
  if (!disabled) G.buttons.push({ id, x, y, w, h });
}

function drawBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#3a2752');
  g.addColorStop(0.5, '#2b1d3a');
  g.addColorStop(1, '#1e1429');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,214,150,.14)';
  for (let i = 0; i < 60; i++) {
    const x = (i * 173) % W, y = (i * 97) % H;
    ctx.beginPath(); ctx.arc(x, y, 1.6, 0, Math.PI * 2); ctx.fill();
  }
}

function drawPanel(panel) {
  const x = PANEL_X[panel];
  const shakeX = G.shake > 0 ? Math.sin(G.t * 70) * 7 * G.shake : 0;
  // frame + shadow
  rr(x - 6 + shakeX, PANEL_Y - 2, PANEL_W + 12, PANEL_H + 16, 16, 'rgba(0,0,0,.45)');
  rr(x - 6 + shakeX, PANEL_Y - 8, PANEL_W + 12, PANEL_H + 12, 16, '#f7e8c9');
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x + shakeX, PANEL_Y, PANEL_W, PANEL_H, 10); ctx.clip();
  ctx.translate(x + shakeX, PANEL_Y);
  const variant = panel === 1 ? new Set(level().diffs) : new Set();
  drawScene(ctx, level().palette, variant, shot ? 1.2 : G.t);
  // found rings on BOTH panels
  for (const id of G.found) {
    const d = DIFFS[id];
    const age = G.t - (G.foundAt.get(id) ?? 0);
    const pop = shot ? 1 : 1 + Math.max(0, 0.55 - age * 1.4) * Math.sin(Math.min(age * 9, Math.PI / 2));
    const r = Math.max(27, d.r * 0.74) * pop;
    ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#e5484d'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2); ctx.stroke();
    // check badge
    const bx = d.x + r * 0.72, by = d.y - r * 0.72;
    ctx.fillStyle = '#2fbf71';
    ctx.beginPath(); ctx.arc(bx, by, 12, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bx - 5.5, by + 0.5); ctx.lineTo(bx - 1.5, by + 4.5); ctx.lineTo(bx + 6, by - 4.5);
    ctx.stroke();
  }
  // hint ring
  if (G.hintId && G.t < G.hintUntil && G.screen === 'playing') {
    const d = DIFFS[G.hintId];
    const r = Math.max(34, d.r * 0.95) + Math.sin(G.t * 7) * 5;
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4.5;
    ctx.setLineDash([12, 9]);
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }
  // mistake X marks
  for (const m of G.marks) {
    if (m.panel !== panel) continue;
    const age = G.t - m.at;
    if (age > 0.9) continue;
    ctx.strokeStyle = `rgba(229,72,77,${1 - age / 0.9})`;
    ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(m.x - 13, m.y - 13); ctx.lineTo(m.x + 13, m.y + 13);
    ctx.moveTo(m.x + 13, m.y - 13); ctx.lineTo(m.x - 13, m.y + 13);
    ctx.stroke();
  }
  // particles
  for (const pt of G.particles) {
    if (pt.panel !== panel) continue;
    ctx.globalAlpha = Math.max(0, 1 - pt.age / pt.life);
    ctx.fillStyle = pt.c;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // keyboard crosshair
  if (G.kb.active && G.kb.panel === panel && G.screen === 'playing') {
    const { x: cx, y: cy } = G.kb;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, cy, 17, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, 17, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 26, cy); ctx.lineTo(cx - 10, cy);
    ctx.moveTo(cx + 10, cy); ctx.lineTo(cx + 26, cy);
    ctx.moveTo(cx, cy - 26); ctx.lineTo(cx, cy - 10);
    ctx.moveTo(cx, cy + 10); ctx.lineTo(cx, cy + 26);
    ctx.stroke();
  }
  ctx.restore();
  // panel caption tab
  const label = panel === 0 ? 'ORIGINAL' : 'SPOT THE CHANGES';
  rr(x + 14, PANEL_Y + 12, panel === 0 ? 118 : 196, 30, 15, 'rgba(43,29,58,.78)');
  text(label, x + 14 + (panel === 0 ? 59 : 98), PANEL_Y + 28, 16, '#ffe9c9', 'center');
}

function fmtTime(s) {
  s = Math.max(0, Math.ceil(s));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function drawHUD() {
  // title block
  ctx.fillStyle = '#e5484d';
  ctx.beginPath(); ctx.arc(46, 52, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f5b841';
  ctx.beginPath(); ctx.arc(66, 52, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.5)';
  ctx.beginPath(); ctx.arc(40, 44, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4e9e4f';
  ctx.beginPath(); ctx.ellipse(58, 28, 11, 5.5, -0.5, 0, Math.PI * 2); ctx.fill();
  text('Twin Orchard', 100, 42, 37, '#fff3dc');
  text('a spot-the-difference picnic', 102, 76, 18, '#cdbfe0', 'left', 'italic');
  // remaining counter — the big pill in the middle
  const rem = remaining();
  rr(452, 18, 376, 82, 41, 'rgba(0,0,0,.4)');
  rr(452, 14, 376, 82, 41, '#fff3dc');
  text(String(rem), 512, 56, 58, rem === 0 ? '#2fbf71' : '#e5484d', 'center');
  text(rem === 1 ? 'difference left' : 'differences left', 548, 44, 25, '#4a3560');
  text(`of ${level().diffs.length} hidden in the ${level().short.toLowerCase()} picture`, 548, 74, 16.5, '#8a7a9e', 'left', 'italic');
  // right stats
  text(`Level ${G.level + 1}/3 · ${level().short}`, 1256, 34, 21, '#ffe9c9', 'right');
  text(`Score ${G.score}`, 1010, 72, 23, '#ffffff', 'right');
  const low = G.timeLeft < 30 && G.screen === 'playing';
  text(`⏱ ${fmtTime(G.timeLeft)}`, 1136, 72, 25, low ? '#ff8a8e' : '#b8e986', 'right');
  button('hint', 1152, 52, 108, 42, `Hint ×${G.hintsLeft}`, {
    fill: '#e8a33d', size: 19, disabled: G.hintsLeft <= 0 || G.screen !== 'playing',
  });
  // footer: found pips + message + instructions
  const total = level().diffs.length;
  for (let i = 0; i < total; i++) {
    const px = 44 + i * 40, py = 724;
    ctx.fillStyle = i < G.found.size ? '#2fbf71' : 'rgba(255,255,255,.18)';
    ctx.beginPath(); ctx.arc(px, py, 14, 0, Math.PI * 2); ctx.fill();
    if (i < G.found.size) {
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(px - 6, py + 0.5); ctx.lineTo(px - 2, py + 5); ctx.lineTo(px + 7, py - 5);
      ctx.stroke();
    } else {
      text('?', px, py + 1, 17, '#cdbfe0', 'center');
    }
  }
  text(`${G.found.size} found`, 44 + total * 40 + 8, 725, 20, '#ffe9c9');
  const msg = G.t < G.messageUntil ? G.message : '';
  if (G.combo > 1 && G.screen === 'playing' && !msg) {
    text(`combo ×${G.combo}`, 44 + total * 40 + 118, 725, 20, '#ffd166');
  }
  if (msg) text(msg, 712, 725, 21, '#ffffff', 'center', 'italic');
  text('Click either picture where they differ · wrong clicks cost 5s · H hint · R restart · P pause · M mute · arrows + Space also play',
       640, 766, 17.5, '#a794c2', 'center', 'normal');
  button('restart', 1128, 704, 132, 42, 'Restart', { fill: '#5b4a7a', size: 19 });
}

function card(w, h) {
  const x = (W - w) / 2, y = (H - h) / 2 + 26;
  ctx.fillStyle = 'rgba(24,14,36,.55)';
  ctx.fillRect(0, 0, W, H);
  rr(x, y + 8, w, h, 26, 'rgba(0,0,0,.45)');
  rr(x, y, w, h, 26, '#fff6e6');
  rr(x + 14, y + 3, w - 28, 10, 5, '#e5484d');
  return { x, y, w, h, cx: W / 2 };
}

function drawOverlay() {
  if (G.screen === 'title') {
    const c = card(600, 470);
    text('Twin Orchard', c.cx, c.y + 66, 54, '#4a3560', 'center');
    text('Two orchards. One picnic. A few sneaky changes.', c.cx, c.y + 112, 20, '#8a7a9e', 'center', 'italic');
    const lines = [
      'The right-hand picture has been quietly altered.',
      'Click either picture on every spot that differs —',
      'rings mark what you have found, the counter keeps score.',
      '',
      'Morning hides 5 changes · Noon 7 · Golden Hour 9',
      'Wrong clicks cost 5 seconds. Hints cost 50 points.',
      'Chain finds without a miss to build your combo!',
    ];
    lines.forEach((ln, i) => text(ln, c.cx, c.y + 156 + i * 30, 20.5, '#5a4a6e', 'center', 'normal'));
    button('start', c.cx - 130, c.y + 392, 260, 56, 'Start finding →', { size: 24 });
  } else if (G.screen === 'levelclear' || G.screen === 'win') {
    const win = G.screen === 'win';
    const c = card(620, win ? 438 : 500);
    text(win ? '🏆 Orchard Master!' : `${level().short} complete!`, c.cx, c.y + 58, 42, '#4a3560', 'center');
    text(win ? 'Every last change found, morning to dusk.'
             : `All ${level().diffs.length} differences found · time bonus +${G.clearBonus ?? 0}`,
         c.cx, c.y + 100, 20, '#8a7a9e', 'center', 'italic');
    const labels = level().diffs.map((id) => DIFFS[id].label);
    labels.forEach((ln, i) => {
      const col = labels.length > 6 ? i % 2 : 0;
      const row = labels.length > 6 ? Math.floor(i / 2) : i;
      const lx = labels.length > 6 ? c.x + 52 + col * 272 : c.x + 110;
      text(`✓ ${ln}`, lx, c.y + 142 + row * 31, 18.5, '#5a4a6e', 'left', 'normal');
    });
    const rows = labels.length > 6 ? Math.ceil(labels.length / 2) : labels.length;
    const sy = c.y + 152 + rows * 31;
    text(`Score ${G.score}   ·   Mistakes ${G.mistakes}   ·   Best combo ×${Math.max(G.bestCombo, 1)}`,
         c.cx, sy, 21, '#4a3560', 'center');
    if (win) button('again', c.cx - 140, c.y + c.h - 78, 280, 56, 'Play again', { size: 24 });
    else button('next', c.cx - 150, c.y + c.h - 78, 300, 56, `Next: ${LEVELS[G.level + 1].name} →`, { size: 22 });
  } else if (G.screen === 'timeout') {
    const c = card(560, 360);
    text('Out of time!', c.cx, c.y + 70, 44, '#4a3560', 'center');
    text(`The ${level().short.toLowerCase()} light faded with ${remaining()} still hiding.`,
         c.cx, c.y + 118, 20, '#8a7a9e', 'center', 'italic');
    text(`Score ${G.score} · ${G.found.size} of ${level().diffs.length} found`,
         c.cx, c.y + 166, 22, '#5a4a6e', 'center');
    button('retry', c.cx - 130, c.y + 240, 260, 56, 'Try again', { size: 24 });
  } else if (G.screen === 'paused') {
    const c = card(440, 300);
    text('Paused', c.cx, c.y + 76, 44, '#4a3560', 'center');
    text('The orchard waits for you.', c.cx, c.y + 122, 20, '#8a7a9e', 'center', 'italic');
    button('resume', c.cx - 110, c.y + 180, 220, 54, 'Resume', { size: 23 });
  }
}

function draw() {
  G.buttons = [];
  drawBackground();
  drawPanel(0);
  drawPanel(1);
  drawHUD();
  drawOverlay();
}

// ---------- input ----------
function canvasPos(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - rect.left) * (W / rect.width),
    y: (ev.clientY - rect.top) * (H / rect.height),
  };
}

canvas.addEventListener('pointerdown', (ev) => {
  const { x, y } = canvasPos(ev);
  for (const b of G.buttons) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      sfx.click();
      if (b.id === 'start') startLevel(0, false);
      else if (b.id === 'next') startLevel(G.level + 1);
      else if (b.id === 'again') startLevel(0, false);
      else if (b.id === 'retry') startLevel(G.level, false);
      else if (b.id === 'resume') G.screen = 'playing';
      else if (b.id === 'hint') useHint();
      else if (b.id === 'restart') startLevel(G.level);
      return;
    }
  }
  G.kb.active = false;
  for (let panel = 0; panel < 2; panel++) {
    const px = x - PANEL_X[panel], py = y - PANEL_Y;
    if (px >= 0 && px < PANEL_W && py >= 0 && py < PANEL_H) guess(panel, px, py);
  }
});

window.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (k === 'm') { say(sfx.toggleMute() ? 'Sound off' : 'Sound on'); return; }
  if (k === 'h') { useHint(); return; }
  if (k === 'r' && G.screen !== 'title') { startLevel(G.level); return; }
  if (k === 'p' || k === 'escape') {
    if (G.screen === 'playing') G.screen = 'paused';
    else if (G.screen === 'paused') G.screen = 'playing';
    return;
  }
  if (k === 'enter') {
    if (G.screen === 'title' || G.screen === 'win') startLevel(0, false);
    else if (G.screen === 'levelclear') startLevel(G.level + 1);
    else if (G.screen === 'timeout') startLevel(G.level, false);
    else if (G.screen === 'paused') G.screen = 'playing';
    return;
  }
  const step = ev.shiftKey ? 42 : 16;
  if (k.startsWith('arrow')) {
    ev.preventDefault();
    G.kb.active = true;
    if (k === 'arrowleft') G.kb.x -= step;
    if (k === 'arrowright') G.kb.x += step;
    if (k === 'arrowup') G.kb.y -= step;
    if (k === 'arrowdown') G.kb.y += step;
    G.kb.x = Math.max(8, Math.min(PANEL_W - 8, G.kb.x));
    G.kb.y = Math.max(8, Math.min(PANEL_H - 8, G.kb.y));
  }
  if (k === 'tab') { ev.preventDefault(); G.kb.active = true; G.kb.panel = 1 - G.kb.panel; }
  if (k === ' ' && G.screen === 'playing') {
    ev.preventDefault();
    G.kb.active = true;
    guess(G.kb.panel, G.kb.x, G.kb.y);
  }
});

// ---------- deterministic screenshot scenes ----------
function setupShot(name) {
  if (name === 'title') {
    G.screen = 'title'; G.level = 0; G.found = new Set();
    G.score = 0; G.timeLeft = LEVELS[0].time;
  } else if (name === 'play') {
    startLevel(0, false);
    G.found = new Set(['apples', 'cat']);
    G.score = 225; G.combo = 2; G.timeLeft = 142;
    say('Found it — the cat changed colour!  +125  (combo x2)', 999);
  } else if (name === 'level2') {
    startLevel(1, false);
    G.found = new Set(['sunRays', 'pears', 'blanket']);
    G.score = 975; G.combo = 3; G.timeLeft = 168; G.hintsLeft = 2;
    say('Found it — the picnic blanket changed!  +150  (combo x3)', 999);
  } else if (name === 'win') {
    startLevel(2, false);
    G.found = new Set(LEVELS[2].diffs);
    G.score = 3425; G.mistakes = 2; G.bestCombo = 6; G.timeLeft = 96;
    G.clearBonus = 480;
    G.screen = 'win';
  }
  G.t = 10;
  for (const id of G.found) G.foundAt.set(id, 0);
}

// ---------- main loop ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) {
    G.t += dt;
    if (G.screen === 'playing') {
      G.timeLeft -= dt;
      G.totalTime += dt;
      if (G.timeLeft <= 0) { G.timeLeft = 0; G.screen = 'timeout'; sfx.lose(); }
    }
    G.shake = Math.max(0, G.shake - dt);
    for (const pt of G.particles) {
      pt.age += dt;
      pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 260 * dt;
    }
    G.particles = G.particles.filter((pt) => pt.age < pt.life);
    G.marks = G.marks.filter((m) => G.t - m.at < 1);
  }
  draw();
  requestAnimationFrame(frame);
}

if (shot) setupShot(shot);
requestAnimationFrame(frame);
