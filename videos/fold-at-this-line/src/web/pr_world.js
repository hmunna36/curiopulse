// pr_world.js — a palm reader's tent on a fairground at night, in depth layers.
// - prTent(cam, t, o): the sky, a big wheel with coloured bulbs, the fair's lit stalls, two heavy curtains tied back with gold rope, a string of
//   bulbs, two star lanterns, a palm chart on the wall. o: {dy (camera height: + low, - high), chart (default on), lamps (default on), rose 0..1 (a pink spotlight)}
// - prTable(cam, t, o): the velvet table with its gold edge, stars, tassels; hides his legs. o: {y (back edge), props(): what stands on it, front (default on)}
// - prCandles, prCards, prBall (the crystal ball on its stand; o.inside(r) draws what is in it), prBallStand, prSign, prPrice, prHero (him, his left arm raised in 3D)
'use strict';
const PRW = { hz: 1010 };
let PR_CURT = null, PR_VAL = null, PR_STARS = null;
function prInit() {
  // the curtains, painted once: folds that fall from the top and are gathered at each side
  PR_CURT = mkCanvas(1500, 2300); const c = PR_CURT.getContext('2d'); c.translate(210, 190);
  const edge = (sd) => { const X = (x) => 540 + sd * x; return { X, top: [X(20), -190], a: [X(150), 330], b: [X(330), 610], tie: [X(372), 905], c: [X(300), 1180], end: [X(286), 2110] }; };
  for (const sd of [-1, 1]) {
    const e = edge(sd), path = () => { c.beginPath(); c.moveTo(540 - sd * 6, -190); c.lineTo(e.top[0], -190); c.bezierCurveTo(e.a[0], e.a[1], e.b[0], e.b[1], e.tie[0], e.tie[1]); c.bezierCurveTo(e.X(332), 980, e.X(300), 1080, e.c[0], e.c[1]); c.lineTo(e.end[0], e.end[1]); c.lineTo(e.X(800), 2110); c.lineTo(e.X(800), -190); c.closePath(); };
    path(); c.save(); c.clip(); const g = c.createLinearGradient(e.X(200), 0, e.X(760), 0); g.addColorStop(0, '#C2185F'); g.addColorStop(0.5, '#8E1668'); g.addColorStop(1, '#4A1062'); c.fillStyle = g; c.fillRect(-210, -190, 1500, 2300);
    for (let i = 0; i < 11; i++) {        // the folds above the rope: from the top bar to the gather
      const u = i / 10, x0 = lerp(30, 800, u), x1 = lerp(368, 452, Math.pow(u, 0.8)), y1 = 905 + 26 * u, w = lerp(20, 58, u); const F = (dx, col, lw) => { c.beginPath(); c.moveTo(e.X(x0 + dx), -190); c.bezierCurveTo(e.X(lerp(x0, 420, 0.36) + dx), 330, e.X(lerp(x0, 470, 0.7) + dx), 640, e.X(x1 + dx * 0.25), y1); c.lineWidth = lw; c.strokeStyle = col; c.stroke(); };
      F(0, 'rgba(58,6,74,0.50)', w * 0.8); F(w * 0.62, 'rgba(255,92,150,0.34)', w * 0.42);
      // and below it, falling straight
      const x2 = lerp(296, 800, u), G = (dx, col, lw) => { c.beginPath(); c.moveTo(e.X(x1 + dx * 0.25), y1 + 34); c.bezierCurveTo(e.X(lerp(x1, x2, 0.5) + dx), 1010, e.X(x2 + dx), 1120, e.X(x2 + dx), 2110); c.lineWidth = lw; c.strokeStyle = col; c.stroke(); };
      G(0, 'rgba(58,6,74,0.52)', w * 0.8); G(w * 0.62, 'rgba(255,92,150,0.30)', w * 0.42);
    }
    c.restore();
    // the gold braid along the edge
    for (const [lw, col] of [[17, '#7A3E06'], [11, '#FFC637'], [4, '#FFF0B0']]) { c.beginPath(); c.moveTo(e.top[0], -190); c.bezierCurveTo(e.a[0], e.a[1], e.b[0], e.b[1], e.tie[0], e.tie[1]); c.bezierCurveTo(e.X(332), 980, e.X(300), 1080, e.c[0], e.c[1]); c.lineTo(e.end[0], e.end[1]); c.lineWidth = lw; c.strokeStyle = col; c.lineCap = 'round'; c.stroke(); }
    // the rope that ties it back, with a tassel
    for (const [lw, col] of [[40, '#7A3E06'], [30, '#F2A71F']]) { c.beginPath(); c.moveTo(e.X(352), 926); c.quadraticCurveTo(e.X(410), 962, e.X(478), 930); c.lineWidth = lw; c.strokeStyle = col; c.stroke(); }
    c.setLineDash([9, 13]); c.beginPath(); c.moveTo(e.X(352), 926); c.quadraticCurveTo(e.X(410), 962, e.X(478), 930); c.lineWidth = 28; c.strokeStyle = 'rgba(255,240,180,0.75)'; c.stroke(); c.setLineDash([]);
    c.beginPath(); c.moveTo(e.X(396), 958); c.lineTo(e.X(378), 1082); c.lineTo(e.X(440), 1082); c.lineTo(e.X(424), 958); c.closePath(); c.fillStyle = '#F2A71F'; c.fill(); for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(e.X(400 + i * 4), 990); c.lineTo(e.X(382 + i * 11), 1082); c.lineWidth = 3; c.strokeStyle = '#9A5A08'; c.stroke(); } circle(c, e.X(410), 962, 19, '#FFD75A');
  }
  // the valance along the top
  PR_VAL = mkCanvas(1500, 420); const v = PR_VAL.getContext('2d'); for (let i = 0; i < 9; i++) { const x = i * 180 - 60; v.beginPath(); v.moveTo(x, 0); v.lineTo(x + 180, 0); v.lineTo(x + 180, 215); v.quadraticCurveTo(x + 90, 350, x, 215); v.closePath(); v.fillStyle = i % 2 ? '#5C1A9C' : '#D9266B'; v.fill(); v.beginPath(); v.moveTo(x, 215); v.quadraticCurveTo(x + 90, 350, x + 180, 215); v.lineWidth = 13; v.strokeStyle = '#FFC637'; v.stroke(); v.lineWidth = 3; for (let j = 1; j < 12; j++) { const u = j / 12, yy = (1 - u) * (1 - u) * 215 + 2 * u * (1 - u) * 350 + u * u * 215; v.beginPath(); v.moveTo(x + 180 * u, yy + 4); v.lineTo(x + 180 * u, yy + 30); v.lineWidth = 5; v.strokeStyle = '#F2A71F'; v.stroke(); } }
  const r = mulberry32(41); PR_STARS = [...Array(90)].map(() => [r(), r(), 1 + 2.2 * r() * r(), r() * 9]);
}
function prTent(cam, t, o = {}) {
  const dy = o.dy || 0, S = { hz: PRW.hz, dy };
  screenSpace(); const g = ctx.createLinearGradient(0, 200, 0, 1250); g.addColorStop(0, '#0D1257'); g.addColorStop(0.55, '#3A2BA6'); g.addColorStop(1, '#E0559A'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  wkLayers(cam, S, [
    [0.10, () => paint(() => { for (const [x, y, r, ph] of PR_STARS) { const a = 0.55 + 0.45 * Math.sin(t * loopW(1.6) + ph); circle(ctx, 60 + x * 960, 210 + y * 620, r, `rgba(255,246,220,${a})`); } })],
    [0.24, () => prWheel(545, 742, 236, t)],
    [0.36, () => { if (o.fair !== false) prFair(t); else { ctx.fillStyle = '#2A1550'; ctx.fillRect(-300, 1070, 1700, 1500); } }],
    [0.62, () => { ctx.drawImage(PR_CURT, -210, -190); }],
    [0.70, (lc) => { if (o.chart !== false) prChart(118, 640, 1, t); if (o.lamps !== false) { prStarLamp(66, 500, 0.86, t, '#FFB52E', 0); prStarLamp(1006, 474, 0.94, t, '#FF7A3C', 2); } prBulbs(-60, 318, 1140, 318, 118, 13, t); }],
    [0.80, () => ctx.drawImage(PR_VAL, -210, -60)],
  ]);
  if (o.rose > 0.01) { screenSpace(); const q = ctx.createRadialGradient(o.rx || 520, o.ry || 760, 60, o.rx || 520, o.ry || 760, 900); q.addColorStop(0, `rgba(255,120,180,${0.70 * o.rose})`); q.addColorStop(0.6, `rgba(226,40,130,${0.55 * o.rose})`); q.addColorStop(1, `rgba(150,16,110,${0.5 * o.rose})`); ctx.fillStyle = q; ctx.fillRect(0, 0, W, H); }
  applyCam(cam);
}
// the big wheel: turns once in the Short
function prWheel(x, y, r, t) {
  const a0 = t * loopW(0.22), cols = ['#FFD23F', '#FF5C8A', '#4FE3FF', '#7CFF9E'];
  paint(() => { line(ctx, x, y, x - 90, y + 330, 9, '#251A6B'); line(ctx, x, y, x + 90, y + 330, 9, '#251A6B'); for (let i = 0; i < 12; i++) { const a = a0 + i * PI / 6; line(ctx, x, y, x + r * Math.cos(a), y + r * Math.sin(a), 3.4, 'rgba(190,170,255,0.55)'); }
    for (const q of [r, r * 0.72]) { ctx.beginPath(); ctx.arc(x, y, q, 0, 7); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(206,190,255,0.75)'; ctx.stroke(); }
    for (let i = 0; i < 12; i++) { const a = a0 + i * PI / 6, px = x + r * Math.cos(a), py = y + r * Math.sin(a); rrect(ctx, px - 13, py + 3, 26, 20, 6); ctx.fillStyle = cols[i % 4]; ctx.fill(); line(ctx, px - 14, py + 3, px + 14, py + 3, 4, '#FFFFFF'); } });
  for (let i = 0; i < 24; i++) { const a = a0 + i * PI / 12, px = x + r * Math.cos(a), py = y + r * Math.sin(a), on = 0.6 + 0.4 * Math.sin(t * loopW(5) + i * 1.3), col = cols[i % 4]; circle(ctx, px, py, 6, col); softDot(gctx, px, py, 24, col, 0.42 * on); } circle(ctx, x, y, 17, '#FFD23F'); softDot(gctx, x, y, 60, '#FFD23F', 0.4);
}
// striped stalls with lit fronts at the wheel's foot
function prFair(t) {
  const st = (x, y, w, h, a, b) => { ctx.beginPath(); ctx.moveTo(x - w * 0.62, y - h * 0.52); ctx.lineTo(x, y - h * 1.12); ctx.lineTo(x + w * 0.62, y - h * 0.52); ctx.closePath(); ctx.fillStyle = a; ctx.fill(); paint(() => { for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x, y - h * 1.12); ctx.lineTo(x + k * w * 0.14, y - h * 0.52); ctx.lineTo(x + k * w * 0.40, y - h * 0.52); ctx.closePath(); ctx.fillStyle = b; ctx.fill(); } }); rrect(ctx, x - w / 2, y - h * 0.52, w, h * 0.7, 4); ctx.fillStyle = '#FFC24D'; ctx.fill(); rrect(ctx, x - w * 0.40, y - h * 0.40, w * 0.8, h * 0.5, 4); ctx.fillStyle = '#FFE9A8'; ctx.fill(); softDot(gctx, x, y - h * 0.2, w * 0.8, '#FFB648', 0.34); circle(ctx, x, y - h * 1.14, 7, '#FFFFFF'); };
  st(322, 1050, 150, 150, '#E8327A', '#FFFFFF'); st(742, 1056, 164, 164, '#2B9BE8', '#FFFFFF'); st(470, 1080, 130, 120, '#FF9A2E', '#FFF1D0'); st(610, 1084, 126, 116, '#23B58C', '#FFFFFF');
  ctx.fillStyle = '#2A1550'; ctx.fillRect(-300, 1070, 1700, 1500);
}
function prBulbs(x0, y0, x1, y1, sag, n, t) {
  const q = (u) => [lerp(x0, x1, u), lerp(y0, y1, u) + 4 * sag * u * (1 - u)]; ctx.beginPath(); for (let i = 0; i <= 30; i++) { const p = q(i / 30); ctx[i ? 'lineTo' : 'moveTo'](p[0], p[1]); } ctx.lineWidth = 5; ctx.strokeStyle = '#2A0F3E'; ctx.stroke();
  for (let i = 0; i < n; i++) { const p = q((i + 0.5) / n), col = ['#FFE08A', '#FF8FB4', '#8FE9FF'][i % 3], on = 0.72 + 0.28 * Math.sin(t * loopW(3) + i * 2.1); rrect(ctx, p[0] - 7, p[1] - 2, 14, 13, 3); ctx.fillStyle = '#3A1A4E'; ctx.fill(); ellipse(ctx, p[0], p[1] + 23, 12, 15, col); softDot(gctx, p[0], p[1] + 23, 62, col, 0.5 * on); }
}
function prStarLamp(x, y, s, t, col, ph) {
  const sw = 0.05 * Math.sin(t * loopW(0.9) + ph); ctx.save(); ctx.translate(x, y - 260 * s); ctx.rotate(sw); line(ctx, 0, 0, 0, 185 * s, 5, '#7A4704'); ctx.translate(0, 260 * s); moStar(ctx, 0, 0, 92 * s, '#7A4704', 0, 8, 0.6); moStar(ctx, 0, 0, 80 * s, col, 0, 8, 0.6); paint(() => { moStar(ctx, 0, 0, 52 * s, '#FFE9A8', 0.39, 8, 0.6); circle(ctx, 0, 0, 20 * s, '#FFFFFF'); }); ctx.restore();
  const a = 0.85 + 0.15 * Math.sin(t * loopW(4) + ph); softDot(gctx, x, y, 210 * s, col, 0.42 * a); softDot(gctx, x, y, 80 * s, '#FFE9A8', 0.6 * a);
}
// the palm chart: a gold hand on dark cloth
function prChart(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.03); line(ctx, -96, -150, 96, -150, 11, '#C67F12'); rrect(ctx, -88, -146, 176, 288, 8); ctx.fillStyle = '#1D2C8F'; ctx.fill();
  paint(() => { rrect(ctx, -78, -136, 156, 268, 6); ctx.lineWidth = 4; ctx.strokeStyle = '#FFC637'; ctx.stroke(); ctx.fillStyle = '#FFC637'; rrect(ctx, -36, -10, 72, 84, 24); ctx.fill(); for (const [q, h] of [[-27, 74], [-9, 90], [9, 84], [27, 64]]) { rrect(ctx, q - 8, -8 - h, 16, h + 24, 8); ctx.fill(); } ctx.save(); ctx.translate(-38, 36); ctx.rotate(-0.7); rrect(ctx, -8, -52, 16, 60, 8); ctx.fill(); ctx.restore();
    ctx.lineCap = 'round'; ctx.lineWidth = 4.5; ctx.strokeStyle = '#1D2C8F'; for (const [a, b, d, e, f, h] of [[-30, 14, 0, 8, 28, 22], [-30, 30, 0, 34, 24, 46], [-24, 24, -4, 44, -8, 70]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo(d, e, f, h); ctx.stroke(); } moStar(ctx, -52, 108, 9, '#FFC637', 0.2); moStar(ctx, 0, 110, 12, '#FFC637', 0); moStar(ctx, 52, 108, 9, '#FFC637', -0.2); });
  ctx.restore();
}
// ---------------------------------------------------------------- the table
function prTable(cam, t, o = {}) {
  applyCam(cam); const y = o.y || 1168, fy = y + 84, c = ctx;
  c.beginPath(); c.moveTo(-500, y); c.lineTo(1580, y); c.lineTo(1660, fy); c.lineTo(-580, fy); c.closePath(); c.fillStyle = '#2C3FC4'; c.fill();
  if (o.props) o.props();
  if (o.front === false) return;
  // the cloth's front: folds, a gold edge, stars, tassels
  c.fillStyle = '#1C2A98'; c.fillRect(-600, fy - 6, 2300, 1300);
  paint(() => { for (let i = 0; i < 17; i++) { const x = -560 + i * 132; const g = c.createLinearGradient(x, 0, x + 132, 0); g.addColorStop(0, 'rgba(8,10,60,0.55)'); g.addColorStop(0.35, 'rgba(92,122,255,0.34)'); g.addColorStop(0.75, 'rgba(8,10,60,0.05)'); g.addColorStop(1, 'rgba(8,10,60,0.55)'); c.fillStyle = g; c.fillRect(x, fy, 132, 1250); }
    for (let i = 0; i < 20; i++) { const x = -520 + i * 112, yy = fy + 150 + (i % 2) * 150; moStar(c, x, yy, 13, 'rgba(255,210,63,0.62)', i * 0.7); moStar(c, x + 50, yy + 300, 10, 'rgba(255,210,63,0.45)', i); } prStitch(c, 540, fy + 262, 1); });
  c.fillStyle = '#7A3E06'; c.fillRect(-600, fy - 12, 2300, 27); c.fillStyle = '#FFC637'; c.fillRect(-600, fy - 12, 2300, 19); paint(() => { c.fillStyle = 'rgba(255,246,200,0.8)'; c.fillRect(-600, fy - 9, 2300, 5); for (let i = 0; i < 58; i++) { const x = -590 + i * 40; line(c, x, fy + 14, x, fy + 41, 9, '#F2A71F'); line(c, x, fy + 14, x, fy + 20, 11, '#FFE08A'); } });
}
// gold thread on the cloth: a sun in a ring, two scrolls and stars
function prStitch(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.lineJoin = 'round'; const g = 'rgba(255,206,72,0.92)', d = 'rgba(214,150,30,0.95)';
  circle(c, 0, 0, 112, '#1A2790'); for (const [r, w, col] of [[106, 7, g], [90, 3, d]]) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
  moStar(c, 0, 0, 78, d, 0, 12, 0.62); moStar(c, 0, 0, 68, g, 0, 12, 0.60); circle(c, 0, 0, 33, '#1A2790'); circle(c, 0, 0, 27, g);
  for (const q of [-1, 1]) { c.strokeStyle = g; c.lineWidth = 8; c.beginPath(); c.moveTo(q * 128, 0); c.bezierCurveTo(q * 190, -70, q * 268, -40, q * 246, 10); c.bezierCurveTo(q * 230, 44, q * 184, 30, q * 196, 2); c.stroke(); c.beginPath(); c.moveTo(q * 150, 22); c.bezierCurveTo(q * 220, 86, q * 330, 66, q * 366, 8); c.stroke(); moStar(c, q * 384, -20, 20, g, 0.2); moStar(c, q * 292, -46, 12, g, 0.5); circle(c, q * 330, 52, 6, g); circle(c, q * 300, 62, 5, g); }
  c.restore();
}
function prCandles(x, y, s, t, n = 3) {
  const H1 = [92, 132, 74], X = [-34, 4, 42];
  ellipse(ctx, x + 4 * s, y, 74 * s, 17 * s, '#8A5406'); ellipse(ctx, x + 4 * s, y - 5 * s, 70 * s, 14 * s, '#F2A71F');
  for (let i = 0; i < n; i++) { const cx = x + X[i] * s, h = H1[i] * s, f = Math.sin(t * loopW(9) + i * 2) + 0.6 * Math.sin(t * loopW(17) + i); rrect(ctx, cx - 15 * s, y - h - 6 * s, 30 * s, h + 4 * s, 7 * s); ctx.fillStyle = '#FFF1D2'; ctx.fill(); ellipse(ctx, cx, y - h - 5 * s, 15 * s, 5 * s, '#FFDFA0'); const fy = y - h - 9 * s;
    paint(() => { line(ctx, cx, fy, cx, fy - 9 * s, 3 * s, '#3A1A10'); for (const [w, hh, col] of [[11, 40, '#FF9A1F'], [7, 27, '#FFE76A'], [3.6, 14, '#FFFFFF']]) { ctx.beginPath(); ctx.moveTo(cx + 2.2 * f * s, fy - (hh + 3 * f) * s); ctx.bezierCurveTo(cx + w * s, fy - hh * 0.45 * s, cx + w * s, fy - 3 * s, cx, fy - 2 * s); ctx.bezierCurveTo(cx - w * s, fy - 3 * s, cx - w * s, fy - hh * 0.45 * s, cx + 2.2 * f * s, fy - (hh + 3 * f) * s); ctx.fillStyle = col; ctx.fill(); } }); softDot(gctx, cx, fy - 15 * s, (72 + 5 * f) * s, '#FFA83A', 0.62); }
}
function prCards(x, y, s) { [['#D9266B', -0.30, 'moon'], ['#23B5A0', 0.02, 'sun'], ['#FFC637', 0.32, 'star']].forEach(([col, r, k], i) => { ctx.save(); ctx.translate(x + (i - 1) * 66 * s, y); ctx.scale(1, 0.55); ctx.rotate(r); rrect(ctx, -34 * s, -50 * s, 68 * s, 100 * s, 9 * s); ctx.fillStyle = '#FFF7E2'; ctx.fill(); paint(() => { rrect(ctx, -26 * s, -42 * s, 52 * s, 84 * s, 6 * s); ctx.fillStyle = col; ctx.fill(); if (k === 'moon') { circle(ctx, 0, 0, 17 * s, '#FFF7E2'); circle(ctx, 8 * s, -5 * s, 14 * s, col); } else moStar(ctx, 0, 0, 20 * s, '#FFF7E2', 0, k === 'sun' ? 10 : 5, 0.5); }); ctx.restore(); }); }
// ---------------------------------------------------------------- the crystal ball: a lens that shows what is inside (screen or world units, under the current transform)
function prBallStand(x, y, r) { const c = ctx; actor(() => { c.beginPath(); c.moveTo(x - r * 0.62, y + r * 0.74); c.quadraticCurveTo(x, y + r * 1.22, x + r * 0.62, y + r * 0.74); c.lineTo(x + r * 0.78, y + r * 1.34); c.lineTo(x - r * 0.78, y + r * 1.34); c.closePath(); c.fillStyle = PRC.brassDk; c.fill(); rrect(c, x - r * 0.86, y + r * 1.22, r * 1.72, r * 0.20, r * 0.08); c.fillStyle = PRC.brass; c.fill(); for (const q of [-1, 1]) circle(c, x + q * r * 0.66, y + r * 0.80, r * 0.12, PRC.brassHi); }); }
function prBall(x, y, r, t, inside, o = {}) {
  const c = ctx; circle(c, x, y, r + 9, '#2A1550'); circle(c, x, y, r, '#2A1C86');                          // one opaque disc first: the light needs its shape
  c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip();
  paint(() => { const g = c.createRadialGradient(x - r * 0.2, y - r * 0.25, r * 0.1, x, y, r); g.addColorStop(0, o.in1 || '#5A4BE0'); g.addColorStop(0.65, o.in2 || '#33209A'); g.addColorStop(1, '#170B52'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); for (let i = 0; i < 22; i++) { const a = hash(i * 3.7) * 7 + t * loopW(0.3), q = r * Math.sqrt(hash(i * 5.1)); circle(c, x + q * Math.cos(a), y + q * Math.sin(a), 1.5 + 2.5 * hash(i * 9.2), `rgba(230,220,255,${0.35 + 0.4 * Math.sin(t * loopW(3) + i)})`); } });
  if (inside) inside();
  paint(() => { const g = c.createRadialGradient(x, y, r * 0.72, x, y, r); g.addColorStop(0, 'rgba(120,220,255,0)'); g.addColorStop(0.86, 'rgba(120,220,255,0.22)'); g.addColorStop(1, 'rgba(190,240,255,0.75)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); });
  c.restore();
  paint(() => { c.beginPath(); c.arc(x, y, r - 3, 0, 7); c.lineWidth = Math.max(4, r * 0.026); c.strokeStyle = 'rgba(226,248,255,0.9)'; c.stroke(); c.lineCap = 'round'; c.beginPath(); c.arc(x, y, r * 0.86, PI * 1.12, PI * 1.36); c.lineWidth = r * 0.075; c.strokeStyle = 'rgba(255,255,255,0.88)'; c.stroke(); c.beginPath(); c.arc(x, y, r * 0.86, PI * 1.41, PI * 1.45); c.stroke(); c.beginPath(); c.arc(x, y, r * 0.88, PI * 0.12, PI * 0.30); c.lineWidth = r * 0.03; c.strokeStyle = 'rgba(255,255,255,0.45)'; c.stroke(); });
  const m = c.getTransform(), z = Math.hypot(m.a || 1, m.b || 0); gctx.save(); gctx.beginPath(); gctx.arc(x, y, r * 1.02, 0, 7); gctx.lineWidth = r * 0.12; gctx.strokeStyle = 'rgba(120,190,255,0.42)'; gctx.stroke(); gctx.restore();
}
// a sign on a cord: two lines of words and two lucky clovers
function prSign2(x, y, s, k, a, b, rot = 0) { if (k < 0.02) return; const c = ctx, z = s * E.outBack(clamp(k), 1.8); c.save(); c.translate(x, y); c.rotate(rot); c.scale(z, z); line(c, -86, -150, -120, -78, 6, '#7A4704'); line(c, -86, -150, 120, -78, 6, '#7A4704'); rrect(c, -166, -84, 332, 176, 18); c.fillStyle = '#7A3E06'; c.fill(); rrect(c, -156, -74, 312, 156, 13); c.fillStyle = '#FFF4D6'; c.fill(); paint(() => { c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 50px Montserrat'; c.fillStyle = '#4A1238'; c.fillText(a, 0, -30); c.font = '900 50px Montserrat'; c.fillStyle = '#0E8A62'; c.fillText(b, 0, 36); for (const q of [-124, 124]) { for (let i = 0; i < 4; i++) { const an = PI / 4 + i * PI / 2; circle(c, q + 11 * Math.cos(an), 36 + 11 * Math.sin(an), 10.5, '#19B27E'); } line(c, q, 40, q + 7, 60, 4, '#0E8A62'); } }); c.restore(); }

// ---------------------------------------------------------------- the hiker behind the table, one arm raised in 3D (his right one, on the screen's left; o.leftUp: the other)
// o: {x, y, s, face, hrot, hdx, hdy, arm: {w: [x, y] the wrist (world), u: world px per cm, yaw, roll, pitch, phi, geo: prGeo(...), draw: o for prDraw, after(P2, G)}, armL: false hides his other arm, post, table: {...} | false}
function prHero(cam, t, o) {
  const pose = Object.assign({}, o.pose || POSES.stand), st = { x: o.x, y: o.y, s: o.s, pose, face: o.face || FACES.calm, headRot: o.hrot || 0, headDX: o.hdx || 0, headDY: o.hdy || 0, noLegs: o.noLegs === true, hideArm: o.leftUp ? 'R' : 'L', noArms: o.armL === false };
  const r = charLayer(cam, st, t, { pal: o.pal || PAL, post: o.post, pre: (lc) => { lc.fillStyle = PAL.pants; lc.fillRect(o.x - 62 * o.s, o.y - 236 * o.s, 124 * o.s, 200 * o.s); } }), z = o.s * cam.zoom; let S = null;
  gctx.save(); gctx.setTransform(1, 0, 0, 1, 0, 0); gctx.globalCompositeOperation = 'destination-out'; gctx.globalAlpha = 0.9; gctx.drawImage(layerC, 0, 0, W / 2, H / 2); gctx.restore();   // he shuts out the lamps behind him
  if (o.arm) { const a = o.arm, V = a.V || prView(cam, a.w, a.u, a.yaw || 0, a.roll || 0, a.pitch || 0), P2 = flProj(V, a.phi || 0, a.L), G = a.geo; S = { P2, G, V }; screenSpace();
    if (!a.noSleeve) { const sh = toScreen(cam, ...toWorld(st, o.leftUp ? r.shR : r.shL)), e = P2.pa([0, -P2.L * (a.elbow || 1.5), 0]); actor(() => { line(ctx, sh[0] + (o.leftUp ? -6 : 6) * z, sh[1] + 12 * z, e[0], Math.max(e[1], 1400), 44 * z, PAL.coat); }); }
    if (a.under) a.under(P2, G); actor(() => { S.d = prDraw(ctx, P2, G, a.draw || {}); }); if (a.after) a.after(P2, G); }
  if (o.table !== false) prTable(cam, t, o.table || {});
  screenSpace(); return { r, st, S };
}
