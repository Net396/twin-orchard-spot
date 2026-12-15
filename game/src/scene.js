// The orchard scene, drawn entirely with canvas vector shapes.
// drawScene(ctx, palette, variant, t) paints one 608x560 panel at the
// current transform origin. `variant` is a Set of difference ids (see
// levels.js) applied to this copy — the left panel passes an empty set,
// the right panel passes the level's planted differences. Everything
// else is pixel-identical between the two copies, including the seeded
// scatter of flowers and grass tufts.

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const FLOWERS = (() => {
  const rnd = seeded(20261215);
  const cols = ['#ff8fab', '#ffd166', '#ffffff', '#c77dff', '#ff9770'];
  return Array.from({ length: 90 }, () => ({
    x: 12 + rnd() * 584, y: 408 + rnd() * 140,
    r: 2.4 + rnd() * 2.6, c: cols[Math.floor(rnd() * cols.length)],
  }));
})();

const TUFTS = (() => {
  const rnd = seeded(777);
  return Array.from({ length: 70 }, () => ({
    x: 8 + rnd() * 592, y: 400 + rnd() * 150, h: 7 + rnd() * 9,
  }));
})();

function circle(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ctx.fill();
}
function rr(ctx, x, y, w, h, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
}
function poly(ctx, pts, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fill();
}
function line(ctx, x1, y1, x2, y2, stroke, w = 2) {
  ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}

function drawCloud(ctx, x, y, s, p) {
  ellipse(ctx, x, y + 8 * s, 52 * s, 17 * s, p.cloudShade);
  circle(ctx, x - 34 * s, y + 4 * s, 20 * s, p.cloud);
  circle(ctx, x - 8 * s, y - 8 * s, 27 * s, p.cloud);
  circle(ctx, x + 24 * s, y - 2 * s, 22 * s, p.cloud);
  ellipse(ctx, x, y + 8 * s, 50 * s, 15 * s, p.cloud);
}

function drawBird(ctx, x, y, s, col) {
  ctx.strokeStyle = col; ctx.lineWidth = 2.4 * s; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 11 * s, y);
  ctx.quadraticCurveTo(x - 4 * s, y - 7 * s, x, y);
  ctx.quadraticCurveTo(x + 4 * s, y - 7 * s, x + 11 * s, y);
  ctx.stroke();
}

function drawTree(ctx, x, groundY, s, p, fruit) {
  // trunk + branches
  poly(ctx, [[x - 9 * s, groundY], [x - 4 * s, groundY - 92 * s],
             [x + 5 * s, groundY - 92 * s], [x + 10 * s, groundY]], '#7a4a2b');
  line(ctx, x, groundY - 78 * s, x - 34 * s, groundY - 116 * s, '#7a4a2b', 7 * s);
  line(ctx, x + 2 * s, groundY - 84 * s, x + 36 * s, groundY - 122 * s, '#7a4a2b', 7 * s);
  // canopy blobs
  const cy = groundY - 150 * s;
  circle(ctx, x - 46 * s, cy + 26 * s, 42 * s, p.leafDark);
  circle(ctx, x + 48 * s, cy + 24 * s, 44 * s, p.leafDark);
  circle(ctx, x, cy - 18 * s, 56 * s, p.leaf);
  circle(ctx, x - 40 * s, cy - 2 * s, 40 * s, p.leaf);
  circle(ctx, x + 42 * s, cy - 4 * s, 42 * s, p.leaf);
  circle(ctx, x - 18 * s, cy - 34 * s, 34 * s, p.leafLight);
  circle(ctx, x + 26 * s, cy - 28 * s, 30 * s, p.leafLight);
  circle(ctx, x + 2 * s, cy + 18 * s, 38 * s, p.leaf);
  if (fruit) {
    const spots = [[-52, 6], [-24, -30], [8, -48], [38, -22], [58, 14],
                   [-38, 34], [2, 6], [30, 38], [-6, 52], [52, 44], [-62, 40], [16, -14]];
    for (const [dx, dy] of spots) {
      circle(ctx, x + dx * s, cy + dy * s, 7.5 * s, fruit);
      circle(ctx, x + dx * s - 2.4 * s, cy + dy * s - 2.4 * s, 2.2 * s, 'rgba(255,255,255,.75)');
      ellipse(ctx, x + dx * s + 4 * s, cy + dy * s - 8 * s, 4.6 * s, 2.4 * s, p.leafLight, -0.6);
    }
  }
}

function drawHouse(ctx, p, has) {
  // chimney + smoke (smoke drawn before roof so it rises behind)
  rr(ctx, 438, 138, 28, 62, 3, '#a85f4d');
  rr(ctx, 434, 132, 36, 12, 3, '#8a4a3a');
  if (!has('smoke')) {
    circle(ctx, 452, 116, 10, 'rgba(255,255,255,.85)');
    circle(ctx, 462, 98, 14, 'rgba(255,255,255,.7)');
    circle(ctx, 478, 76, 18, 'rgba(255,255,255,.5)');
    circle(ctx, 498, 54, 22, 'rgba(255,255,255,.32)');
  }
  // walls
  rr(ctx, 314, 212, 182, 172, 6, p.houseWall);
  ctx.fillStyle = 'rgba(180,120,70,.18)';
  for (let y = 240; y < 380; y += 28) ctx.fillRect(314, y, 182, 3);
  // roof
  poly(ctx, [[296, 220], [405, 138], [514, 220], [492, 220], [405, 160], [318, 220]], p.roof);
  ctx.strokeStyle = 'rgba(0,0,0,.16)'; ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    const t = i / 5;
    line(ctx, 318 + 87 * t, 220 - 60 * t, 492 - 87 * t, 220 - 60 * t, 'rgba(0,0,0,.13)', 3);
  }
  // weather vane
  line(ctx, 405, 142, 405, 108, '#5a4632', 3);
  const dir = has('vane') ? -1 : 1;
  line(ctx, 405 - 20 * dir, 116, 405 + 20 * dir, 116, '#5a4632', 3);
  poly(ctx, [[405 + 20 * dir, 116], [405 + 10 * dir, 110], [405 + 10 * dir, 122]], '#e8a33d');
  circle(ctx, 405, 106, 4.5, '#e8a33d');
  // round attic window
  circle(ctx, 405, 196, 15, p.trim);
  circle(ctx, 405, 196, 11.5, '#ffe9a8');
  line(ctx, 405, 185, 405, 207, p.trim, 2.5);
  line(ctx, 394, 196, 416, 196, p.trim, 2.5);
  // windows
  const win = (x, dark) => {
    rr(ctx, x - 21, 226, 42, 46, 5, p.trim);
    rr(ctx, x - 16, 231, 32, 36, 3, dark ? '#3d4a63' : '#bfe6f7');
    if (!dark) {
      poly(ctx, [[x - 16, 231], [x - 4, 231], [x - 12, 267], [x - 16, 267]], 'rgba(255,255,255,.55)');
      poly(ctx, [[x - 16, 231], [x - 6, 231], [x - 10, 250], [x - 16, 252]], '#ff8fab');
      poly(ctx, [[x + 16, 231], [x + 6, 231], [x + 10, 250], [x + 16, 252]], '#ff8fab');
    }
    line(ctx, x, 231, x, 267, p.trim, 3);
    rr(ctx, x - 25, 272, 50, 8, 3, p.trim);
    for (let i = -1; i <= 1; i++) {
      circle(ctx, x + i * 14, 270, 5, '#e5484d');
      circle(ctx, x + i * 14 + 6, 272, 4, '#ff8fab');
    }
  };
  win(340, has('window'));
  win(470, false);
  // door
  const doorCol = has('door') ? '#b23a6e' : '#1f8a80';
  ctx.fillStyle = p.trim;
  ctx.beginPath();
  ctx.moveTo(380, 384); ctx.lineTo(380, 292);
  ctx.quadraticCurveTo(380, 260, 405, 260);
  ctx.quadraticCurveTo(430, 260, 430, 292);
  ctx.lineTo(430, 384); ctx.closePath(); ctx.fill();
  ctx.fillStyle = doorCol;
  ctx.beginPath();
  ctx.moveTo(386, 384); ctx.lineTo(386, 294);
  ctx.quadraticCurveTo(386, 266, 405, 266);
  ctx.quadraticCurveTo(424, 266, 424, 294);
  ctx.lineTo(424, 384); ctx.closePath(); ctx.fill();
  circle(ctx, 405, 296, 10, '#ffe9a8');
  ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(405, 296, 10, 0, Math.PI * 2); ctx.stroke();
  line(ctx, 405, 286, 405, 306, 'rgba(0,0,0,.25)', 2.5);
  circle(ctx, 418, 338, 4, '#f5b841');
  // welcome mat + pots
  ellipse(ctx, 405, 390, 34, 7, '#c65b4a');
  for (const px of [362, 448]) {
    poly(ctx, [[px - 11, 384], [px + 11, 384], [px + 8, 362], [px - 8, 362]], '#c96f4a');
    circle(ctx, px, 356, 10, '#4e9e4f');
    circle(ctx, px - 6, 350, 4, '#ff8fab');
    circle(ctx, px + 6, 352, 4, '#ffd166');
  }
}

function drawCat(ctx, x, y, body, stripe) {
  ellipse(ctx, x, y + 26, 30, 7, 'rgba(0,0,0,.16)');
  // tail
  ctx.strokeStyle = body; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 22, y + 18);
  ctx.quadraticCurveTo(x + 48, y + 16, x + 44, y - 14);
  ctx.stroke();
  ctx.strokeStyle = stripe; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(x + 45, y - 4); ctx.lineTo(x + 44, y - 12); ctx.stroke();
  // body + head
  ellipse(ctx, x, y + 8, 26, 22, body);
  ellipse(ctx, x - 2, y + 16, 15, 13, 'rgba(255,255,255,.55)');
  circle(ctx, x - 4, y - 20, 19, body);
  poly(ctx, [[x - 20, y - 30], [x - 16, y - 48], [x - 4, y - 36]], body);
  poly(ctx, [[x + 2, y - 36], [x + 12, y - 48], [x + 14, y - 28]], body);
  poly(ctx, [[x - 17, y - 33], [x - 15, y - 43], [x - 8, y - 35]], '#ffb3c1');
  poly(ctx, [[x + 5, y - 35], [x + 11, y - 43], [x + 12, y - 32]], '#ffb3c1');
  // stripes
  ctx.strokeStyle = stripe; ctx.lineWidth = 3.4;
  for (const dx of [-14, -4, 6]) {
    ctx.beginPath(); ctx.moveTo(x + dx, y - 36); ctx.lineTo(x + dx, y - 29); ctx.stroke();
  }
  // face: happy closed eyes, nose, whiskers
  ctx.strokeStyle = '#40342a'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(x - 11, y - 20, 4.5, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 4, y - 20, 4.5, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  poly(ctx, [[x - 6, y - 13], [x - 1, y - 13], [x - 3.5, y - 9.5]], '#e56b8c');
  line(ctx, x - 16, y - 11, x - 28, y - 13, 'rgba(64,52,42,.6)', 1.6);
  line(ctx, x - 16, y - 8, x - 27, y - 6, 'rgba(64,52,42,.6)', 1.6);
  line(ctx, x + 9, y - 11, x + 21, y - 13, 'rgba(64,52,42,.6)', 1.6);
  line(ctx, x + 9, y - 8, x + 20, y - 6, 'rgba(64,52,42,.6)', 1.6);
  ellipse(ctx, x - 16, y + 26, 11, 6, body);
  ellipse(ctx, x + 10, y + 26, 11, 6, body);
}

export function drawScene(ctx, p, variant, t = 0) {
  const has = (id) => variant.has(id);
  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, 380);
  sky.addColorStop(0, p.skyTop); sky.addColorStop(0.55, p.skyMid); sky.addColorStop(1, p.skyBot);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, 608, 560);
  // sun
  if (!has('sunRays')) {
    ctx.strokeStyle = p.sun; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.13;
      line(ctx, 512 + Math.cos(a) * 46, 78 + Math.sin(a) * 46,
               512 + Math.cos(a) * 62, 78 + Math.sin(a) * 62, p.sun, 5);
    }
  }
  circle(ctx, 512, 78, 40, p.sun);
  circle(ctx, 512, 78, 31, p.sunCore);
  // clouds
  if (!has('cloud')) drawCloud(ctx, 150, 66, 1.05, p);
  drawCloud(ctx, 316, 40, 0.62, p);
  drawCloud(ctx, 52, 196, 0.5, p);
  // birds
  drawBird(ctx, 306, 66, 1, 'rgba(50,60,90,.8)');
  drawBird(ctx, 338, 52, 0.85, 'rgba(50,60,90,.8)');
  if (!has('birds')) drawBird(ctx, 366, 72, 0.7, 'rgba(50,60,90,.8)');
  drawBird(ctx, 214, 110, 0.65, 'rgba(50,60,90,.6)');
  // kite
  const kiteA = has('kite') ? '#7b5ea7' : '#e5484d';
  const kiteB = has('kite') ? '#2ec4b6' : '#f5b841';
  poly(ctx, [[66, 88], [94, 124], [66, 168], [38, 124]], kiteA);
  poly(ctx, [[66, 88], [94, 124], [66, 124]], kiteB);
  poly(ctx, [[66, 124], [38, 124], [66, 168]], kiteB);
  line(ctx, 66, 168, 92, 226, 'rgba(90,70,50,.55)', 1.6);
  for (let i = 0; i < 3; i++) {
    const bx = 72 + i * 7, by = 182 + i * 16;
    poly(ctx, [[bx, by], [bx - 9, by - 5], [bx - 8, by + 6]], i % 2 ? kiteA : kiteB);
    poly(ctx, [[bx, by], [bx + 9, by - 5], [bx + 8, by + 6]], i % 2 ? kiteB : kiteA);
  }
  // hills
  ctx.fillStyle = p.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 352);
  ctx.quadraticCurveTo(130, 268, 300, 330);
  ctx.quadraticCurveTo(460, 282, 608, 340);
  ctx.lineTo(608, 560); ctx.lineTo(0, 560); ctx.closePath(); ctx.fill();
  // distant pines on the hill
  for (const [px, py, ps] of [[36, 322, 1], [84, 306, 0.8], [252, 318, 0.9], [560, 316, 1], [596, 330, 0.75]]) {
    poly(ctx, [[px, py - 44 * ps], [px - 15 * ps, py], [px + 15 * ps, py]], p.leafDark);
    poly(ctx, [[px, py - 58 * ps], [px - 11 * ps, py - 22 * ps], [px + 11 * ps, py - 22 * ps]], p.leaf);
    ctx.fillStyle = '#7a4a2b'; ctx.fillRect(px - 2.5 * ps, py, 5 * ps, 9 * ps);
  }
  ctx.fillStyle = p.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, 392);
  ctx.quadraticCurveTo(200, 348, 400, 382);
  ctx.quadraticCurveTo(520, 362, 608, 388);
  ctx.lineTo(608, 560); ctx.lineTo(0, 560); ctx.closePath(); ctx.fill();
  // grass
  const g = ctx.createLinearGradient(0, 380, 0, 560);
  g.addColorStop(0, p.grass); g.addColorStop(1, p.grassDark);
  ctx.fillStyle = g; ctx.fillRect(0, 404, 608, 156);
  // stone path from the door
  ctx.fillStyle = p.path;
  ctx.beginPath();
  ctx.moveTo(382, 392); ctx.lineTo(428, 392);
  ctx.quadraticCurveTo(420, 470, 372, 560);
  ctx.lineTo(292, 560);
  ctx.quadraticCurveTo(352, 470, 382, 392);
  ctx.closePath(); ctx.fill();
  for (const [sx, sy, sr] of [[404, 412, 15], [398, 444, 18], [382, 482, 21], [356, 526, 24]]) {
    ellipse(ctx, sx, sy, sr, sr * 0.42, 'rgba(190,160,110,.55)');
    ellipse(ctx, sx - 3, sy - 2, sr * 0.7, sr * 0.3, 'rgba(255,246,220,.7)');
  }
  // house, then trees in front of its edges
  drawHouse(ctx, p, has);
  drawTree(ctx, 108, 404, 1.12, p, has('apples') ? '#f5b841' : '#e5484d');
  drawTree(ctx, 542, 410, 0.94, p, has('pears') ? null : '#a8d94e');
  // swing hanging from the apple tree
  line(ctx, 56, 300, 48, 372, '#8a6a45', 2.5);
  line(ctx, 84, 306, 92, 372, '#8a6a45', 2.5);
  rr(ctx, 38, 372, 64, 9, 4, '#b07a45');
  // lantern string between the trees, over the garden
  ctx.strokeStyle = 'rgba(90,70,50,.65)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(150, 196);
  ctx.quadraticCurveTo(310, 252, 492, 210);
  ctx.stroke();
  const lanternCols = ['#ff8fab', '#ffd166', '#7bd3f7', '#b8e986', '#ff9770', '#c77dff', '#ffd166'];
  for (let i = 0; i < 7; i++) {
    const u = (i + 0.5) / 7;
    const lx = (1 - u) * (1 - u) * 150 + 2 * (1 - u) * u * 310 + u * u * 492;
    const ly = (1 - u) * (1 - u) * 196 + 2 * (1 - u) * u * 252 + u * u * 210;
    const col = has('lanterns') && i === 3 ? '#e5484d' : lanternCols[i];
    line(ctx, lx, ly, lx, ly + 9, 'rgba(90,70,50,.65)', 2);
    ellipse(ctx, lx, ly + 21, 10, 12.5, col);
    ellipse(ctx, lx - 3, ly + 17, 3.4, 5, 'rgba(255,255,255,.55)');
    rr(ctx, lx - 5, ly + 7, 10, 4, 2, '#8a5a3b');
    rr(ctx, lx - 5, ly + 31, 10, 4, 2, '#8a5a3b');
  }
  // butterfly
  const bf = has('butterfly') ? '#4a90e2' : '#ff8c42';
  const flap = 0.75 + Math.sin(t * 6) * 0.25;
  ellipse(ctx, 252, 172, 13 * flap, 9, bf, -0.5);
  ellipse(ctx, 272, 172, 13 * flap, 9, bf, 0.5);
  ellipse(ctx, 254, 186, 9 * flap, 7, bf, 0.5);
  ellipse(ctx, 270, 186, 9 * flap, 7, bf, -0.5);
  ellipse(ctx, 262, 180, 3.4, 11, '#40342a');
  line(ctx, 262, 170, 254, 160, '#40342a', 1.8);
  line(ctx, 262, 170, 270, 160, '#40342a', 1.8);
  // laundry line: apple tree to house wall
  ctx.strokeStyle = 'rgba(90,70,50,.7)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(150, 306);
  ctx.quadraticCurveTo(232, 330, 316, 300);
  ctx.stroke();
  const shirt = has('laundry') ? '#4a90e2' : '#e5484d';
  poly(ctx, [[182, 318], [196, 310], [214, 310], [228, 320], [216, 330], [216, 356], [194, 356], [194, 330]], shirt);
  ctx.fillStyle = 'rgba(255,255,255,.75)';
  ctx.fillRect(194, 336, 22, 5); ctx.fillRect(194, 346, 22, 5);
  rr(ctx, 238, 316, 30, 38, 3, '#fff6e6');
  ctx.fillStyle = '#ffd166'; ctx.fillRect(238, 330, 30, 6);
  poly(ctx, [[282, 308], [306, 304], [304, 340], [294, 332], [286, 340]], '#7bd3f7');
  for (const px of [198, 212, 244, 262, 290]) rr(ctx, px, 306, 5, 10, 2, '#e8a33d');
  // fence
  for (let x = 6; x < 608; x += 34) {
    const painted = has('fence') && x >= 210 && x < 244;
    const col = painted ? '#5aa9e6' : '#d9b380';
    poly(ctx, [[x, 402], [x + 11, 390], [x + 22, 402], [x + 22, 448], [x, 448]], col);
    ctx.fillStyle = 'rgba(120,80,40,.35)';
    ctx.fillRect(x + 9, 404, 2.5, 42);
  }
  ctx.fillStyle = 'rgba(160,115,65,.85)';
  ctx.fillRect(0, 412, 608, 7);
  ctx.fillRect(0, 434, 608, 7);
  // bushes along the fence
  for (const bx of [30, 160, 300, 470, 586]) {
    circle(ctx, bx, 446, 24, p.leafDark);
    circle(ctx, bx - 18, 454, 17, p.leaf);
    circle(ctx, bx + 18, 454, 17, p.leaf);
    circle(ctx, bx - 8, 438, 4, '#ff8fab');
    circle(ctx, bx + 10, 444, 4, '#ffd166');
    circle(ctx, bx + 2, 452, 3.4, '#ffffff');
  }
  // beehive under the apple tree
  ellipse(ctx, 36, 372, 30, 8, 'rgba(0,0,0,.15)');
  const hiveRows = has('beehive') ? 3 : 4;
  for (let i = 0; i < hiveRows; i++) {
    ellipse(ctx, 36, 356 - i * 15, 27 - i * 3.4, 12, i % 2 ? '#e8a33d' : '#f5c04e');
  }
  ellipse(ctx, 36, 356 - hiveRows * 15 + 4, 12, 8, '#d98e2b');
  ellipse(ctx, 36, 360, 7, 5, '#7a4a2b');
  circle(ctx, 66, 322, 4, '#f5c04e'); circle(ctx, 66, 322, 2, '#40342a');
  circle(ctx, 8, 306, 3.4, '#f5c04e'); circle(ctx, 8, 306, 1.7, '#40342a');
  // balloons tied to the fence
  const balloon = (x, y, col) => {
    ellipse(ctx, x, y, 19, 24, col);
    ellipse(ctx, x - 6, y - 8, 5.5, 9, 'rgba(255,255,255,.55)', -0.4);
    poly(ctx, [[x - 4, y + 23], [x + 4, y + 23], [x, y + 30]], col);
  };
  line(ctx, 478, 348, 490, 410, 'rgba(90,70,50,.6)', 1.6);
  line(ctx, 512, 336, 494, 410, 'rgba(90,70,50,.6)', 1.6);
  balloon(512, 312, '#4a90e2');
  balloon(470, 326, '#ffd166');
  if (!has('balloons')) {
    line(ctx, 492, 322, 492, 410, 'rgba(90,70,50,.6)', 1.6);
    balloon(492, 298, '#ff6b9d');
  }
  // tulip bed, bottom left
  ellipse(ctx, 70, 452, 66, 20, '#6b4a2f');
  ellipse(ctx, 70, 448, 62, 17, '#7d5836');
  const tulip = has('tulips') ? '#9b5de5' : '#ff6b9d';
  const tulipSpots = [[26, 428], [48, 418], [70, 424], [92, 416], [112, 428], [38, 440], [82, 438], [102, 442]];
  for (const [tx, ty] of tulipSpots) {
    line(ctx, tx, ty + 24, tx, ty + 6, '#3f9448', 3);
    poly(ctx, [[tx, ty + 18], [tx - 9, ty + 8], [tx - 2, ty + 20]], '#4e9e4f');
    poly(ctx, [[tx - 7, ty - 6], [tx - 3, ty + 1], [tx, ty - 8], [tx + 3, ty + 1], [tx + 7, ty - 6],
               [tx + 6, ty + 8], [tx - 6, ty + 8]], tulip);
  }
  // picnic blanket
  const check = has('blanket') ? '#4a90e2' : '#e5484d';
  poly(ctx, [[66, 470], [196, 452], [252, 506], [104, 534]], '#fff6e6');
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(66, 470); ctx.lineTo(196, 452); ctx.lineTo(252, 506); ctx.lineTo(104, 534);
  ctx.closePath(); ctx.clip();
  ctx.fillStyle = check;
  for (let i = 0; i < 6; i++) ctx.fillRect(58 + i * 34, 444, 17, 100);
  ctx.globalAlpha = 0.55;
  for (let i = 0; i < 4; i++) ctx.fillRect(58, 452 + i * 24, 210, 12);
  ctx.globalAlpha = 1;
  ctx.restore();
  // plates, cake, lemonade on the blanket
  ellipse(ctx, 118, 494, 17, 7, '#ffffff');
  ellipse(ctx, 118, 493, 12, 5, '#ffd9a0');
  circle(ctx, 112, 490, 4.5, '#e5484d'); circle(ctx, 124, 491, 4.5, '#e5484d');
  ellipse(ctx, 168, 508, 18, 7.5, '#ffffff');
  poly(ctx, [[154, 506], [182, 506], [176, 488], [160, 488]], '#ffb3c1');
  ctx.fillStyle = '#fff6e6'; ctx.fillRect(158, 494, 20, 4);
  circle(ctx, 168, 485, 4.5, '#e5484d');
  rr(ctx, 196, 486, 13, 22, 3, 'rgba(255,240,180,.9)');
  ctx.fillStyle = '#ffd94d'; ctx.fillRect(198, 494, 9, 12);
  line(ctx, 206, 486, 214, 472, '#e5484d', 3);
  circle(ctx, 92, 514, 8, '#f5b841'); circle(ctx, 92, 514, 5, '#ffd98a');
  // picnic basket
  if (!has('basket')) {
    ctx.strokeStyle = '#a8743c'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(216, 452, 24, Math.PI, 0); ctx.stroke();
    poly(ctx, [[188, 452], [244, 452], [236, 492], [196, 492]], '#c98d4e');
    ctx.fillStyle = 'rgba(120,75,35,.5)';
    for (let i = 0; i < 3; i++) ctx.fillRect(192 + i * 2, 460 + i * 10, 48 - i * 4, 3.4);
    rr(ctx, 186, 446, 60, 11, 5, '#a8743c');
    poly(ctx, [[196, 446], [216, 432], [228, 446]], '#fff6e6');
    circle(ctx, 234, 440, 7, '#e5484d');
  }
  // cat on the path edge
  drawCat(ctx, 300, 470, has('cat') ? '#9aa5b1' : '#f59a3d', has('cat') ? '#6e7885' : '#d97c26');
  // crate of apples
  poly(ctx, [[360, 492], [424, 492], [418, 532], [366, 532]], '#b07a45');
  ctx.fillStyle = 'rgba(90,55,25,.55)';
  ctx.fillRect(362, 504, 60, 4); ctx.fillRect(364, 518, 56, 4);
  const crateApples = [[374, 486], [392, 482], [410, 486], [383, 474], [401, 474]];
  crateApples.forEach(([ax, ay], i) => {
    if (has('crate') && i === 3) return;
    circle(ctx, ax, ay, 10, i % 2 ? '#f5b841' : '#e5484d');
    circle(ctx, ax - 3, ay - 3, 2.6, 'rgba(255,255,255,.7)');
    line(ctx, ax, ay - 9, ax + 2, ay - 14, '#7a4a2b', 2.4);
  });
  rr(ctx, 358, 488, 68, 8, 3, '#8a5a30');
  // watering can
  const can = has('watering') ? '#f07f3c' : '#1f8a80';
  ellipse(ctx, 452, 512, 34, 7, 'rgba(0,0,0,.16)');
  poly(ctx, [[430, 512], [434, 468], [472, 468], [476, 512]], can);
  ellipse(ctx, 453, 468, 19, 6, can);
  ellipse(ctx, 453, 467, 12, 4, 'rgba(0,0,0,.28)');
  poly(ctx, [[434, 492], [404, 462], [412, 454], [438, 478]], can);
  ellipse(ctx, 406, 456, 11, 6, can, -0.7);
  ctx.strokeStyle = can; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(482, 490, 16, -Math.PI / 2, Math.PI / 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(442, 478); ctx.lineTo(440, 504); ctx.stroke();
  // mailbox
  ctx.fillStyle = '#8a5a3b'; ctx.fillRect(552, 448, 10, 66);
  ellipse(ctx, 557, 518, 26, 6, 'rgba(0,0,0,.16)');
  rr(ctx, 526, 404, 62, 44, 8, '#e5484d');
  ctx.fillStyle = '#c23a3e';
  ctx.beginPath(); ctx.arc(557, 404, 31, Math.PI, 0); ctx.fill();
  circle(ctx, 557, 426, 13, '#fff6e6');
  circle(ctx, 557, 426, 9, '#ffd166');
  line(ctx, 557, 420, 557, 432, '#c98d4e', 2.4);
  line(ctx, 551, 426, 563, 426, '#c98d4e', 2.4);
  if (has('mailbox')) {
    line(ctx, 584, 420, 584, 448, '#8a5a3b', 4);
    poly(ctx, [[584, 448], [584, 434], [600, 441]], '#ffd166');
  } else {
    line(ctx, 584, 420, 584, 388, '#8a5a3b', 4);
    poly(ctx, [[584, 388], [584, 404], [600, 396]], '#ffd166');
  }
  // mushrooms, bottom right
  const mushroom = (x, y, s) => {
    rr(ctx, x - 5 * s, y - 14 * s, 10 * s, 16 * s, 4 * s, '#fff3dc');
    ctx.fillStyle = '#e5484d';
    ctx.beginPath(); ctx.arc(x, y - 12 * s, 15 * s, Math.PI, 0); ctx.fill();
    circle(ctx, x - 6 * s, y - 20 * s, 2.8 * s, '#ffffff');
    circle(ctx, x + 5 * s, y - 24 * s, 2.2 * s, '#ffffff');
    circle(ctx, x + 1 * s, y - 16 * s, 2 * s, '#ffffff');
  };
  mushroom(508, 530, 1);
  mushroom(540, 538, 0.72);
  if (has('mushrooms')) mushroom(478, 542, 0.85);
  // scattered flowers + grass tufts (identical in both panels)
  for (const f of FLOWERS) {
    if (f.y > 452 && f.x > 56 && f.x < 262) continue; // keep the blanket clear
    circle(ctx, f.x, f.y, f.r, f.c);
    circle(ctx, f.x, f.y, f.r * 0.42, '#fff3b0');
  }
  ctx.strokeStyle = p.grassDark; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  for (const tuft of TUFTS) {
    ctx.beginPath();
    ctx.moveTo(tuft.x, tuft.y);
    ctx.lineTo(tuft.x - 3, tuft.y - tuft.h);
    ctx.moveTo(tuft.x + 3, tuft.y);
    ctx.lineTo(tuft.x + 5, tuft.y - tuft.h * 0.8);
    ctx.stroke();
  }
  // soft vignette inside the panel
  const v = ctx.createRadialGradient(304, 280, 240, 304, 280, 470);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(40,20,10,.16)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, 608, 560);
}
