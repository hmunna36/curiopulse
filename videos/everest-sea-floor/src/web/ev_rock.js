// The Top of EVEREST Is the Bottom of a SEA: the world, part two. The mud that buried the sea bug and turned to rock; the
// magnifying glass on the summit; the Earth from above with INDIA (amber) sailing north into ASIA (green); the gap between
// them; the race on a ruler; the squeeze, the button, the elevator, the long ride up the mountain.
// INDIA and ASIA are stylised slabs of crust, never today's borders. Prefix ev / EV (this video's own).
'use strict';

const EV_LAY = [['#EBC27C', '#C8974C'], ['#C7875A', '#9E6238'], ['#93B5AA', '#69897F'], ['#E5AE58', '#B98136'], ['#C0745A', '#8F4E3C'], ['#E2D0A6', '#B9A57C']];
const EV_IND = { rock: '#F0A23C', dk: '#B96A22', lt: '#FFD08A', top: '#7CCB4B', topDk: '#4E9A30' };
const EV_ASI = { rock: '#5FA36B', dk: '#37724A', lt: '#A6DBA0', top: '#8ED957', topDk: '#5AA838' };

// a layer of mud or rock from its wavy top to yBot, with grains and a darker foot
function evBand(yTop, yBot, i, o = {}) {
  const [col, sh] = EV_LAY[i % EV_LAY.length], a = o.amp === undefined ? 8 : o.amp, f = (x) => yTop + a * Math.sin(x * 0.011 + i * 2.3) + a * 0.5 * Math.sin(x * 0.029 + i);
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-700, yBot + 14); for (let x = -700; x <= 1800; x += 40) ctx.lineTo(x, f(x)); ctx.lineTo(1800, yBot + 14); ctx.closePath(); ctx.fill();
  paint(() => {
    ctx.lineWidth = 7; ctx.strokeStyle = rgba('#FFFFFF', 0.28); ctx.beginPath(); for (let x = -700; x <= 1800; x += 40) (x === -700 ? ctx.moveTo(x, f(x) + 5) : ctx.lineTo(x, f(x) + 5)); ctx.stroke();
    for (let j = 0; j < 46; j++) { const q = EVG.specks[(j + i * 31) % 250], x = -100 + 1280 * q[0], y = yTop + 22 + (yBot - yTop - 26) * q[1]; if (yBot - yTop > 40) (j % 4 ? ellipse(ctx, x, y, 5 + 6 * q[2], 3 + 2 * q[3], rgba(sh, 0.75)) : line(ctx, x - 22, y, x + 26, y + 3, 4, rgba(sh, 0.6))); }
  });
}

// ---------------------------------------------------------------- the magnifying glass (screen space); fn draws what it shows
function evLens(cx, cy, r, a, fn) {
  screenSpace();
  const hx = cx + Math.cos(a) * r, hy = cy + Math.sin(a) * r;
  line(ctx, hx + Math.cos(a) * 20, hy + Math.sin(a) * 20, hx + Math.cos(a) * 250, hy + Math.sin(a) * 250, 46, '#7A4520');
  line(ctx, hx - Math.cos(a) * 6, hy - Math.sin(a) * 6, hx + Math.cos(a) * 40, hy + Math.sin(a) * 40, 54, '#E9B23C');
  circle(ctx, cx, cy, r + 24, '#E9B23C');
  paint(() => circle(ctx, cx, cy, r + 10, '#9A6A16'));
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip(); fn(); screenSpace();
  const g = ctx.createRadialGradient(cx - r * 0.4, cy - r * 0.45, r * 0.1, cx, cy, r); g.addColorStop(0, 'rgba(255,255,255,0.24)'); g.addColorStop(0.55, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(20,20,60,0.30)'); ctx.fillStyle = g; ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  ctx.restore();
  paint(() => { ctx.beginPath(); ctx.arc(cx, cy, r - 24, Math.PI * 1.08, Math.PI * 1.42); ctx.lineWidth = 15; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.stroke(); ctx.beginPath(); ctx.arc(cx, cy, r - 24, Math.PI * 1.48, Math.PI * 1.54); ctx.stroke(); });
}
// the summit rock close up: limestone beds, snow on the ledges
function evRockWall(x0, o = {}) {
  screenSpace();
  const g = ctx.createLinearGradient(0, 300, 0, 1700); g.addColorStop(0, '#E0BD7E'); g.addColorStop(0.5, '#C99C5C'); g.addColorStop(1, '#966C48');
  const edge = [[x0 + 60, -20], [x0 + 20, 300], [x0 + 70, 520], [x0 - 10, 760], [x0 + 46, 980], [x0 - 60, 1180], [x0 - 400, 1260], [-20, 1300]];
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(W + 20, -20); edge.forEach((p) => ctx.lineTo(p[0], p[1])); ctx.lineTo(-20, H + 20); ctx.lineTo(W + 20, H + 20); ctx.closePath(); ctx.fill();
  paint(() => {
    ctx.save(); ctx.beginPath(); ctx.moveTo(W + 20, -20); edge.forEach((p) => ctx.lineTo(p[0], p[1])); ctx.lineTo(-20, H + 20); ctx.lineTo(W + 20, H + 20); ctx.closePath(); ctx.clip();
    for (let j = 0; j < 22; j++) { const y = 40 + j * 88; ctx.beginPath(); for (let x = -20; x <= W + 20; x += 40) (x === -20 ? ctx.moveTo(x, y + 60) : ctx.lineTo(x, y + 60 - (x / W) * 130 + 7 * Math.sin(x * 0.02 + j * 1.7))); ctx.lineWidth = j % 3 ? 5 : 13; ctx.strokeStyle = j % 3 ? rgba('#7F6444', 0.55) : rgba('#F0DDB0', 0.7); ctx.stroke(); }
    for (let i = 0; i < 70; i++) { const q = EVG.specks[(i * 2 + 7) % 250]; circle(ctx, W * q[0], H * q[1], 3 + 4 * q[2], i % 2 ? rgba('#6F553A', 0.5) : rgba('#FFF3D2', 0.6)); }
    ctx.restore();
  });
  for (const [x, y, w] of [[x0 + 20, 296, 330], [x0 + 44, 978, 250], [760, 1190, 420]]) { ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(x - 20, y + 8); ctx.quadraticCurveTo(x + w * 0.3, y - 40, x + w, y - 14); ctx.quadraticCurveTo(x + w * 0.8, y + 26, x + w * 0.55, y + 12); ctx.quadraticCurveTo(x + w * 0.3, y + 34, x - 20, y + 8); ctx.closePath(); ctx.fill(); }
}
// what the glass shows: the old sea floor with its crumbs: sea lily rings, shells, a ribbed tail (px around cx, cy)
function evRockMacro(cx, cy, r) {
  const g = ctx.createRadialGradient(cx, cy, 20, cx, cy, r); g.addColorStop(0, '#F2DDAE'); g.addColorStop(1, '#C69D62'); ctx.fillStyle = g; ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  for (let i = 0; i < 60; i++) { const q = EVG.specks[i]; ellipse(ctx, cx + (q[0] - 0.5) * 2 * r, cy + (q[1] - 0.5) * 2 * r, 5 + 11 * q[2], 4 + 7 * q[3], i % 3 ? rgba('#A97F45', 0.45) : rgba('#FFF4D8', 0.7), q[0] * 3); }
  const star = (x, y, s) => { circle(ctx, x, y, s, '#FFF1CF'); ctx.lineWidth = s * 0.16; ctx.strokeStyle = '#8A6230'; ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.stroke(); ctx.fillStyle = '#8A6230'; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? s * 0.2 : s * 0.5; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); ctx.fill(); };
  star(cx - r * 0.66, cy - r * 0.42, 32); star(cx + r * 0.7, cy + r * 0.28, 26); star(cx - r * 0.44, cy + r * 0.72, 24);
  for (const [x, y, s, a] of [[0.62, -0.55, 38, 0.4], [-0.78, 0.22, 30, -0.5]]) { ctx.save(); ctx.translate(cx + r * x, cy + r * y); ctx.rotate(a); ctx.fillStyle = '#E9C88E'; ctx.beginPath(); ctx.arc(0, 0, s, Math.PI, 0); ctx.closePath(); ctx.fill(); for (let j = -2; j <= 2; j++) line(ctx, 0, 0, j * s * 0.42, -s * 0.82, 4, '#8A6230'); ctx.restore(); }
}

// ---------------------------------------------------------------- the Earth from above (world: the seam is y = 0, north is up)
function evOcean(cam, t) {
  screenSpace();
  const g = ctx.createRadialGradient(540, 900, 100, 540, 960, 1200); g.addColorStop(0, '#27B7E8'); g.addColorStop(0.6, '#1583CF'); g.addColorStop(1, '#0C4E9E'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  applyCam(cam);
  paint(() => { for (let i = 0; i < 60; i++) { const q = EVG.specks[i], x = -100 + 1280 * q[0], y = -300 + 2300 * q[1], w = 26 + 34 * q[2]; ctx.beginPath(); ctx.arc(x, y, w, Math.PI * 1.15, Math.PI * 1.85); ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.strokeStyle = rgba('#9BE8FF', 0.42); ctx.stroke(); } });
}
const EV_COAST = [[-500, 40], [-260, -40], [-60, 30], [120, -46], [270, -6], [400, 34], [540, 22], [690, 38], [820, -8], [950, 70], [1080, 190], [1180, 300], [1320, 240], [1560, 420]];
function evAsia(t) {
  const shape = (dy) => { ctx.beginPath(); ctx.moveTo(-600, -1700); EV_COAST.forEach((p, i) => { if (!i) { ctx.lineTo(p[0], p[1] + dy); return; } const a = EV_COAST[i - 1], mx = (a[0] + p[0]) / 2; ctx.bezierCurveTo(mx, a[1] + dy, mx, p[1] + dy, p[0], p[1] + dy); }); ctx.lineTo(1660, -1700); ctx.closePath(); };
  paint(() => { shape(34); ctx.fillStyle = rgba('#BFF4FF', 0.85); ctx.fill(); });
  shape(0); ctx.fillStyle = '#5DBB63'; ctx.fill();
  paint(() => {
    ctx.save(); shape(0); ctx.clip();
    for (let i = 0; i < 34; i++) { const q = EVG.specks[i + 70], x = -100 + 1280 * q[0], y = -1000 + 980 * q[1]; ellipse(ctx, x, y, 50 + 90 * q[2], 22 + 34 * q[3], i % 3 ? '#4FA856' : '#86D36B', q[0]); }
    for (let i = 0; i < 12; i++) { const q = EVG.specks[i + 120], x = 60 + 960 * q[0], y = -940 + 760 * q[1]; evFill(ctx, [[x, y - 44], [x + 40, y + 18], [x - 40, y + 18]], '#3C8A49'); evFill(ctx, [[x, y - 44], [x + 14, y - 20], [x - 14, y - 20]], '#FFFFFF'); }
    ctx.restore();
  });
}
const EV_INDIA = [[-268, 44], [-150, -6], [-20, 14], [120, -12], [262, 30], [306, 96], [246, 156], [196, 250], [142, 380], [86, 520], [22, 652], [-28, 640], [-84, 500], [-132, 372], [-166, 268], [-246, 250], [-318, 188], [-300, 110]];
function evIndiaPath(c, dy = 0) {
  const P = EV_INDIA, n = P.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + dy];
  c.beginPath(); const s = m(P[n - 1], P[0]); c.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const e = m(P[i], P[(i + 1) % n]); c.quadraticCurveTo(P[i][0], P[i][1] + dy, e[0], e[1]); } c.closePath();
}
// INDIA as a raft: (x, y) = the middle of its north coast. o: {sx, sy, rot, wake 0..1}
function evIndia(x, y, t, o = {}) {
  const wk = o.wake || 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(o.sx || 1, o.sy || 1);
  paint(() => {
    if (wk > 0.01) for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {        // the V of its wake
      const u = ((t * 1.5 + i / 4) % 1), k = 1 - u;
      ctx.beginPath(); ctx.moveTo(s * (250 + 40 * u), 60 + 160 * u); ctx.quadraticCurveTo(s * (330 + 130 * u), 330 + 260 * u, s * (300 + 210 * u), 720 + 380 * u); ctx.lineWidth = 22 * k + 5; ctx.lineCap = 'round'; ctx.strokeStyle = rgba('#EFFCFF', 0.75 * k * wk); ctx.stroke();
    }
    evIndiaPath(ctx, 34); ctx.fillStyle = rgba('#D8F8FF', 0.9); ctx.fill();
  });
  evIndiaPath(ctx, 22); ctx.fillStyle = '#B2641E'; ctx.fill();
  evIndiaPath(ctx, 0); ctx.fillStyle = '#FFB23E'; ctx.fill();
  paint(() => {
    ctx.save(); evIndiaPath(ctx, 0); ctx.clip();
    for (let i = 0; i < 16; i++) { const q = EVG.specks[i + 150]; ellipse(ctx, -260 + 520 * q[0], 40 + 560 * q[1], 30 + 46 * q[2], 14 + 22 * q[3], i % 3 ? '#F29A2A' : '#8CCB4A', q[0]); }
    ctx.restore();
    ctx.font = '400 150px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 22; ctx.strokeStyle = '#7A3A0C'; ctx.strokeText('INDIA', 0, 196); ctx.fillStyle = '#FFFFFF'; ctx.fillText('INDIA', 0, 196);
    if (wk > 0.01) for (let i = 0; i < 12; i++) { const u = (t * 2.4 + i * 0.37) % 1, xx = -260 + i * 47; circle(ctx, xx, 26 - 46 * Math.sin(u * Math.PI) - 8, 17 - 9 * u, rgba('#FFFFFF', 0.95)); }   // the bow wave
  });
  ctx.restore();
}
// the peaks along the seam: k(i) = how far each one is up
function evPeaks(x, y, k, o = {}) {
  const n = o.n || 9, step = o.step || 72;
  const order = [0, 8, 1, 7, 2, 6, 3, 5, 4].filter((i) => i < n);
  for (const i of order) {
    const u = k(i); if (u <= 0.01) continue;
    const h = (o.h || 1) * ([96, 138, 176, 226, 312, 240, 190, 148, 108][i]) * u, w = h * 0.50 + 22, xx = x + (i - (n - 1) / 2) * step;
    evFill(ctx, [[xx, y - h], [xx + w, y + 24], [xx - w, y + 24]], '#8C7FA8');
    paint(() => { evFill(ctx, [[xx, y - h], [xx + w, y + 24], [xx + w * 0.12, y + 24], [xx + w * 0.1, y - h * 0.5]], '#645787'); });
    evFill(ctx, [[xx, y - h], [xx + w * 0.46, y - h * 0.54], [xx + w * 0.22, y - h * 0.6], [xx + w * 0.04, y - h * 0.46], [xx - w * 0.18, y - h * 0.6], [xx - w * 0.46, y - h * 0.54]], '#FFFFFF');
  }
}
function evClouds(cam, t, p, a, seed = 0) {            // soft clouds between us and the ground
  const c2 = wkLayerCam(cam, p, { hz: 0 }); applyCam(c2);
  for (let i = 0; i < 12; i++) { const q = EVG.specks[i + 200 + seed], x = -200 + 1480 * q[0], y = -900 + 2800 * q[1]; if (Math.abs(x - 540) > 290) evCloud(ctx, x, y, 1.25 + 0.5 * q[2], a); }   // never over the middle, where the story is
  applyCam(cam);
}

// ---------------------------------------------------------------- slabs of crust in section: side -1 = INDIA (left), 1 = ASIA
function evSlab(side, face, top, o = {}) {
  const P = side < 0 ? EV_IND : EV_ASI, out = side < 0 ? -700 : 1800, j = (y, i) => face + side * 14 * Math.sin(i * 2.1 + side) + side * 8 * Math.sin(y * 0.02);
  const pts = []; for (let i = 0; i <= 12; i++) { const y = top + 26 + i * 130; pts.push([j(y, i), y]); }
  ctx.fillStyle = P.rock; ctx.beginPath(); ctx.moveTo(out, top); ctx.lineTo(face, top); pts.forEach((p) => ctx.lineTo(p[0], p[1])); ctx.lineTo(out, pts[12][1]); ctx.closePath(); ctx.fill();
  paint(() => {
    for (let i = 0; i < 12; i++) { const y = top + 110 + i * 118; ctx.beginPath(); for (let k = 0; k <= 10; k++) { const x = lerp(face - side * 0 + side * 24, face + side * 620, k / 10); k ? ctx.lineTo(x, y + 12 * Math.sin(k * 1.1 + i)) : ctx.moveTo(x, y); } ctx.lineWidth = i % 2 ? 7 : 14; ctx.strokeStyle = rgba(i % 2 ? P.lt : P.dk, 0.55); ctx.stroke(); }
    for (let i = 0; i < 26; i++) { const q = EVG.specks[(i * 3 + (side < 0 ? 0 : 40)) % 250], x = face + side * (34 + 420 * q[0]), y = top + 70 + 1200 * q[1]; evFill(ctx, [[x, y], [x + 26, y + 8], [x + 14, y + 28]], rgba(P.dk, 0.55)); }
  });
  ctx.fillStyle = P.top; ctx.beginPath(); ctx.moveTo(out, top - 26); ctx.lineTo(face - side * 12, top - 26); ctx.quadraticCurveTo(face - side * 26, top + 10, face - side * 2, top + 30);
  for (let i = 0; i <= 16; i++) { const x = lerp(face + side * 6, face + side * 640, i / 16); ctx.lineTo(x, top + 26 + 16 * Math.abs(Math.sin(i * 1.9))); } ctx.lineTo(out, top + 30); ctx.closePath(); ctx.fill();
  if (o.label !== false) paint(() => {
    ctx.save(); ctx.translate(face + side * (o.lx || 92), o.ly || top + 330); ctx.rotate(side * Math.PI / 2); ctx.font = `400 ${o.size || 130}px Anton`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 20; ctx.strokeStyle = side < 0 ? '#7A3A0C' : '#1D4A2C'; const tx = side < 0 ? 'INDIA' : 'ASIA'; ctx.globalAlpha = o.la === undefined ? 1 : o.la; ctx.strokeText(tx, 0, 0); ctx.fillStyle = '#FFFFFF'; ctx.fillText(tx, 0, 0); ctx.restore();
  });
}
function evDaySky(t, hy = 1500, o = {}) {
  screenSpace();
  const g = ctx.createLinearGradient(0, 0, 0, hy); g.addColorStop(0, o.c1 || '#1F86E8'); g.addColorStop(0.6, o.c2 || '#7CCBF7'); g.addColorStop(1, o.c3 || '#FFF0CC'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (const [i, x0, y, s] of [[0, 190, 318, 1.15], [1, 905, 250, 1.3], [2, 560, 160, 0.9], [3, 60, 640, 0.8], [4, 1010, 560, 0.85]]) evCloud(ctx, x0 + 30 * Math.sin(t * loopW(0.3) + i), y + (o.cy || 0), s * (o.cs || 1), 1, { shade: o.cshade });
}
function evCobweb(c, x, y, r, a0, a1) {               // a fan of threads round a corner
  paint(() => {
    for (let i = 0; i <= 5; i++) { const a = lerp(a0, a1, i / 5); line(c, x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, 3, 'rgba(255,255,255,0.85)'); }
    for (let k = 1; k <= 4; k++) { c.beginPath(); for (let i = 0; i <= 5; i++) { const a = lerp(a0, a1, i / 5), q = (r * k) / 4.4; if (!i) c.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); else { const am = lerp(a0, a1, (i - 0.5) / 5); c.quadraticCurveTo(x + Math.cos(am) * q * 0.86, y + Math.sin(am) * q * 0.86, x + Math.cos(a) * q, y + Math.sin(a) * q); } } c.lineWidth = 2.6; c.strokeStyle = 'rgba(255,255,255,0.8)'; c.stroke(); }
  });
}
function evSpider(c, x, y0, y, t, s = 1) {
  paint(() => line(c, x, y0, x, y, 2.6, 'rgba(255,255,255,0.9)'));
  actor(() => {
    for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) { const a = 0.15 * Math.sin(t * 7 + i); poly(c, [[x, y], [x + sd * (24 + i * 3) * s, y - (22 - i * 13) * s], [x + sd * (36 + i * 2) * s, y + (2 + i * 13) * s + 10 * a]], 4.5 * s, '#2A1B3D'); }
    circle(c, x, y, 21 * s, '#3A2456');
  });
  paint(() => { for (const sd of [-1, 1]) { circle(c, x + sd * 8 * s, y - 2 * s, 8 * s, '#FFFFFF'); circle(c, x + sd * 8 * s, y + 1 * s, 4 * s, '#120A1E'); } });
}

// ---------------------------------------------------------------- the race: a ruler in cm, his fingernail, INDIA, a snail
const EVR = { x0: 150, cm: 168, y: 872 };
function evRuler(x, y, w, h) {
  evRR(ctx, x, y, w, h, 16, '#FFD65A');
  paint(() => {
    evRR(ctx, x, y + h - 22, w, 22, 12, '#E0A92C');
    ctx.font = '400 64px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#3A2A10';
    for (let i = 0; i <= 50; i++) { const xx = EVR.x0 + i * EVR.cm / 10; if (xx > x + w - 14) break; line(ctx, xx, y + 4, xx, y + (i % 10 ? (i % 5 ? 18 : 30) : 46), i % 10 ? 4 : 7, '#3A2A10'); line(ctx, xx, y + h - 4, xx, y + h - (i % 10 ? (i % 5 ? 18 : 30) : 46), i % 10 ? 4 : 7, '#3A2A10'); if (i % 10 === 0 && i > 0) ctx.fillText(String(i / 10), xx, y + h / 2 + 2); }
    ctx.font = '400 40px Anton'; ctx.fillText('cm', EVR.x0 + 2, y + h / 2 + 4);
  });
}
// his finger pointing right: the nail bed starts at EVR.x0; L = how far the nail reaches past it (px)
function evFinger(y, L, t) {
  const x = EVR.x0;
  actor(() => {
    line(ctx, -420, y + 70, -40, y + 24, 190, PAL.coat); line(ctx, -120, y + 22, -60, y + 18, 150, PAL.coatSh);
    ctx.fillStyle = PAL.skin; ctx.beginPath(); ctx.moveTo(-60, y - 62); ctx.lineTo(x - 70, y - 60); ctx.quadraticCurveTo(x + 46, y - 56, x + 50, y + 8); ctx.quadraticCurveTo(x + 46, y + 70, x - 70, y + 72); ctx.lineTo(-60, y + 78); ctx.closePath(); ctx.fill();
  });
  actor(() => {                                 // the nail: it grows, and curls a little as it does
    const e = x + 24 + L, dip = 26 * clamp(L / 650);
    ctx.fillStyle = '#FFD9DF'; ctx.beginPath(); ctx.moveTo(x - 64, y - 44); ctx.quadraticCurveTo(x - 20, y - 60, x + 24, y - 52); ctx.quadraticCurveTo((x + e) / 2, y - 62, e, y - 40 + dip); ctx.quadraticCurveTo(e + 20, y - 16 + dip, e, y + 6 + dip); ctx.quadraticCurveTo((x + e) / 2, y - 14, x + 24, y - 4); ctx.quadraticCurveTo(x - 30, y + 2, x - 64, y - 8); ctx.quadraticCurveTo(x - 78, y - 26, x - 64, y - 44); ctx.closePath(); ctx.fill();
  });
  paint(() => {
    const e = x + 24 + L, dip = 26 * clamp(L / 650);
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(x + 24, y - 50); ctx.quadraticCurveTo((x + e) / 2, y - 59, e - 2, y - 38 + dip); ctx.quadraticCurveTo(e + 14, y - 16 + dip, e - 2, y + 2 + dip); ctx.quadraticCurveTo((x + e) / 2, y - 18, x + 24, y - 7); ctx.quadraticCurveTo(x + 40, y - 28, x + 24, y - 50); ctx.closePath(); ctx.fill();
    ellipse(ctx, x - 46, y - 26, 13, 13, 'rgba(255,255,255,0.75)'); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x - 26, y - 42); ctx.lineTo(x + 12, y - 44); ctx.stroke();
    for (const d of [-150, -128]) { ctx.beginPath(); ctx.moveTo(x + d, y - 54); ctx.quadraticCurveTo(x + d + 14, y, x + d, y + 60); ctx.lineWidth = 5; ctx.strokeStyle = rgba(PAL.skinSh, 0.8); ctx.stroke(); }
  });
}
function evSnail(c, x, y, s, t, o = {}) {
  const st = Math.sin(t * 16);
  c.save(); c.translate(x, y); c.scale(s, s);
  actor(() => {
    c.fillStyle = '#B7E06A'; c.beginPath(); c.moveTo(-74 - 8 * st, 0); c.quadraticCurveTo(-30, -24, 30, -20); c.quadraticCurveTo(44, -66, 70, -62); c.quadraticCurveTo(96, -54, 84, -16); c.quadraticCurveTo(80, 2, 56, 2); c.closePath(); c.fill();
    line(c, 62, -56, 56, -88, 6, '#B7E06A'); line(c, 78, -56, 88, -86, 6, '#B7E06A'); circle(c, 55, -92, 12, '#FFFFFF'); circle(c, 90, -90, 12, '#FFFFFF');
    circle(c, -8, -48, 45, '#E2572E');
  });
  paint(() => { c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i * 0.36, r = 40 - i * 0.92; const px = -8 + Math.cos(a) * r, py = -48 + Math.sin(a) * r; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.lineWidth = 7; c.strokeStyle = '#FFC56B'; c.stroke(); const lk = o.back ? -5 : 4; circle(c, 55 + lk, -92, 5.5, '#1A1024'); circle(c, 90 + lk, -90, 5.5, '#1A1024'); c.beginPath(); c.arc(74, -34, 12, 0.2, 2.4); c.lineWidth = 5; c.strokeStyle = '#5A7A20'; c.stroke(); });
  c.restore();
}
function evCalendar(x, y, s, k, txt, done) {           // a wall calendar whose pages fly; done = the year is over
  if (k <= 0.01) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(x, y); const z = s * E.outBack(clamp(k), 1.6); ctx.scale(z, z); ctx.rotate(0.04);
  evRR(ctx, -130, -110, 260, 230, 20, '#FFFFFF'); evRR(ctx, -130, -110, 260, 70, 20, '#F0283F');
  paint(() => { for (const i of [-1, 1]) line(ctx, i * 62, -128, i * 62, -92, 12, '#3A3F5C'); ctx.font = `400 ${done ? 88 : 108}px Anton`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = done ? '#E0182F' : '#20263F'; ctx.fillText(txt, 0, 46); });
  ctx.restore();
}

// ---------------------------------------------------------------- the squeeze: the sea floor between INDIA and ASIA, in section
// o: {gap: the width between them, A: how high the fold stands, w: its width, top: the sea floor's y, sea: water above it 0..1}
function evFoldY(x, i, o) { return o.top + i * 92 - o.A * Math.exp(-Math.pow((x - 540) / o.w, 2)) * (1 - 0.05 * i) + (o.wr || 0) * 10 * Math.sin((x - 540) * 0.045 + i * 0.9); }
function evSqueeze(cam, t, o) {
  const L = 540 - o.gap / 2, R = 540 + o.gap / 2;
  applyCam(cam);
  if (o.sea > 0.01) {                          // what is left of the sea, between their shores
    const y = o.top - 120 * o.sea, g = ctx.createLinearGradient(0, y, 0, o.top); g.addColorStop(0, '#5FE3E4'); g.addColorStop(1, '#1C97CC');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(L - 60, o.top + 60); for (let x = L - 60; x <= R + 60; x += 20) ctx.lineTo(x, y + 9 * Math.sin(x * 0.03 + t * 8)); ctx.lineTo(R + 60, o.top + 60); ctx.closePath(); ctx.fill();
    paint(() => { ctx.beginPath(); for (let x = L - 60; x <= R + 60; x += 20) (x === L - 60 ? ctx.moveTo(x, y + 9 * Math.sin(x * 0.03 + t * 8)) : ctx.lineTo(x, y + 9 * Math.sin(x * 0.03 + t * 8))); ctx.lineWidth = 12; ctx.strokeStyle = '#FFFFFF'; ctx.stroke(); });
  }
  for (let i = 0; i < 12; i++) {
    const [col, sh] = EV_LAY[i % 6];
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-200, 3200); for (let x = -200; x <= 1280; x += 20) ctx.lineTo(x, evFoldY(x, i, o)); ctx.lineTo(1280, 3200); ctx.closePath(); ctx.fill();
    paint(() => { ctx.beginPath(); for (let x = L - 40; x <= R + 40; x += 20) (x === L - 40 ? ctx.moveTo(x, evFoldY(x, i, o) + 6) : ctx.lineTo(x, evFoldY(x, i, o) + 6)); ctx.lineWidth = 8; ctx.strokeStyle = rgba('#FFFFFF', 0.28); ctx.stroke(); for (let j = 0; j < 16; j++) { const q = EVG.specks[(j + i * 17) % 250], x = lerp(L, R, q[0]); ellipse(ctx, x, evFoldY(x, i, o) + 26 + 50 * q[1], 6 + 6 * q[2], 3 + 2 * q[3], rgba(sh, 0.8)); } });
  }
}
// the button in the rock
function evPanel(x, y, s, lit, press) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  evRR(ctx, -150, -290, 300, 580, 34, '#B9802A'); evRR(ctx, -136, -276, 272, 552, 28, '#FFCB4A');
  paint(() => { for (const [a, b] of [[-112, -250], [112, -250], [-112, 250], [112, 250]]) { circle(ctx, a, b, 13, '#B9802A'); line(ctx, a - 7, b - 5, a + 7, b + 5, 4, '#6E4A12'); } });
  for (const up of [1, 0]) {
    const yy = up ? -126 : 126, on = up ? lit : 0;
    circle(ctx, 0, yy, 106, '#7A5214'); circle(ctx, 0, yy + (up ? 8 * press : 0), 90, on > 0.5 ? '#FFF6C9' : '#E9EEF6');
    paint(() => { ctx.fillStyle = on > 0.5 ? '#FF7A00' : '#6A748C'; ctx.beginPath(); const d = up ? -1 : 1, q = yy + (up ? 8 * press : 0); ctx.moveTo(0, q + d * 50); ctx.lineTo(48, q - d * 32); ctx.lineTo(-48, q - d * 32); ctx.closePath(); ctx.fill(); });
    if (on > 0.01) evGlow(0, yy, 260, '#FFB23E', 0.6 * on);
  }
  ctx.restore();
}

// ---------------------------------------------------------------- the elevator: a brass car. (x, y) = the middle of its floor
// 250 wide, 400 tall at s 1. o: {open 0..1, m: metres on its display, bug: {...} | null, up: 0..1 the arrow is lit}
function evLift(c, x, y, s, t, o = {}) {
  const w = 250, h = 400, k = clamp(o.open === undefined ? 1 : o.open), glow = c === ctx;
  c.save(); c.translate(x, y); c.scale(s, s);
  evRR(c, -w / 2 - 30, -h - 30, w + 60, h + 62, 24, '#A86E1E'); evRR(c, -w / 2 - 18, -h - 18, w + 36, h + 38, 16, '#FFC940');
  const g = c.createLinearGradient(0, -h, 0, 0); g.addColorStop(0, '#FFF6DA'); g.addColorStop(1, '#FFD292'); rrect(c, -w / 2, -h, w, h, 6); c.fillStyle = g; c.fill();
  paint(() => {
    for (let i = 0; i < 7; i++) { c.fillStyle = rgba('#F08A5A', 0.28); c.fillRect(-w / 2 + 8 + i * 35, -h, 16, h - 60); }
    line(c, -w / 2, -150, w / 2, -150, 9, '#C98A2A');
    ['#EBC27C', '#C7875A', '#93B5AA'].forEach((q, i) => { c.fillStyle = q; c.fillRect(-w / 2, -44 + i * 15, w, 15); });
    ellipse(c, 0, -h + 6, 66, 18, '#FFFFFF');
  });
  if (glow) { evSolid((g) => { g.fillStyle = '#000'; g.fillRect(-w / 2 - 30, -h - 30, w + 60, h + 62); }); evGlow(0, -h + 24, 120, '#FFE2A0', 0.4 * k); }
  if (o.bug) { evChair(c, 0, -214, 0.82); evBug(c, 0, -217, 0.77, t, o.bug); }
  if (k < 0.995) for (const sd of [-1, 1]) {           // the two door leaves
    const dw = (w / 2) * (1 - k); if (dw < 2) continue;
    const x0 = sd < 0 ? -w / 2 : w / 2 - dw; c.fillStyle = '#E8EDF6'; c.fillRect(x0, -h, dw, h);
    paint(() => { c.fillStyle = rgba('#8C9AB8', 0.6); c.fillRect(sd < 0 ? x0 + dw - 7 : x0, -h, 7, h); c.fillStyle = rgba('#FFFFFF', 0.8); c.fillRect(x0 + dw * 0.25, -h + 20, Math.max(1, dw * 0.16), h - 60); });
  }
  // the display
  evRR(c, -100, -h - 104, 200, 72, 18, '#1A1430');
  paint(() => { c.font = '400 46px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#FFB52E'; c.fillText(`${fmt(o.m === undefined ? 0 : o.m)} m`, 16, -h - 66); c.fillStyle = (o.up === undefined ? 1 : o.up) > 0.5 ? '#7CFF6B' : '#3A3350'; c.beginPath(); c.moveTo(-76, -h - 84); c.lineTo(-58, -h - 52); c.lineTo(-94, -h - 52); c.closePath(); c.fill(); });
  c.restore();
}
// the long way up: a cliff on the left whose rock changes with height, brass rails on the right, clouds going by.
// World: the sea is y = 0, the summit y = -EVH; cam.x stays near 540.
const EVH = 4300;
function evRideSky(t, u) {
  screenSpace();
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mixH('#48B4F2', '#0B2FA6', u)); g.addColorStop(0.6, mixH('#A6E4FB', '#2E7FE8', u)); g.addColorStop(1, mixH('#E9FBF2', '#9ED6FB', u)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
const evCliffX = (y) => 470 + 46 * Math.sin(y * 0.0031) + 24 * Math.sin(y * 0.0083 + 1) + 12 * Math.sin(y * 0.021);
function evCliff(cam, t) {
  applyCam(cam);
  const y0 = cam.y - 1050, y1 = cam.y + 1050;
  const bands = [[0, '#4FAE57', '#2F7E3C'], [-640, '#8A6F48', '#64502F'], [-1500, '#5A5690', '#3E3B70'], [-2350, '#EDB144', '#BC8022'], [-2900, '#CFA262', '#A0763C'], [-3720, '#FFFFFF', '#BFD6F8']];
  for (let i = 0; i < bands.length; i++) {
    const a = i === 0 ? 900 : bands[i][0], b = i + 1 < bands.length ? bands[i + 1][0] : -EVH - 900, lo = Math.min(a, y1), hi = Math.max(b - 60, y0);
    if (lo <= hi) continue;
    ctx.fillStyle = bands[i][1]; ctx.beginPath(); ctx.moveTo(-100, lo); ctx.lineTo(evCliffX(lo), lo); for (let y = lo; y > hi; y -= 30) ctx.lineTo(evCliffX(y) + 9 * Math.sin(y * 0.11), y); ctx.lineTo(evCliffX(hi), hi); ctx.lineTo(-100, hi + (i + 1 < bands.length ? 40 : 0)); ctx.closePath(); ctx.fill();
    paint(() => { for (let y = Math.floor(lo / 74) * 74; y > hi; y -= 74) { const q = EVG.specks[Math.abs(Math.round(y / 74)) % 250], x = evCliffX(y); line(ctx, x - 40 - 300 * q[0], y, x - 10 - 300 * q[0] + 120, y - 16, 9, rgba(bands[i][2], 0.8)); evFill(ctx, [[x - 4, y], [x - 70, y + 14], [x - 20, y + 40]], rgba(bands[i][2], 0.55)); if (i >= 4) ellipse(ctx, x - 120 - 200 * q[1], y + 30, 60 + 60 * q[2], 15, '#FFFFFF'); } });
  }
}
function evRails(cam, x, w) {
  applyCam(cam);
  const y0 = cam.y - 1000, y1 = Math.min(cam.y + 1000, 60);
  for (let y = Math.ceil(y0 / 150) * 150; y < y1; y += 150) line(ctx, x - w / 2, y, x + w / 2, y, 14, '#8A5A1C');
  for (const s of [-1, 1]) line(ctx, x + s * w / 2, y0, x + s * w / 2, y1, 20, '#E0A52E');
  paint(() => { for (let y = Math.ceil(y0 / 300) * 300; y < y1; y += 300) line(ctx, evCliffX(y) - 20, y + 60, x - w / 2, y, 12, '#8A5A1C'); });
}
