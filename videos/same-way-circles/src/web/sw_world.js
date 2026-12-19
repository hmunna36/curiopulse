// sw_world.js — Can You Circle Both Fingers the SAME Way? (19 Dec 2026). A snowy cabin kitchen at night, in 3D (the
// borrowed cameras of fp_world.js): a cobalt tiled wall with a snow window, copper pans and fairy lights, a teal table,
// a red enamel bowl of whipped cream. New here (borrow it):
// - `swPhase` (two fingertips on circles whose speed and direction change: the phases are integrated once into a table,
//   valid at negative time for the loop), `swRing` (a glowing comet ring with arrowheads that turn with the finger);
// - `swGeo`/`swXf` (a pointing hand placed by its fingertip, from left-hand-backwards), `swTipDir` (which way it points);
// - `swWhisk` (a wire whisk in 3D on any axis, spinning), `swBowl` (a bowl of cream with one or two whirlpools, from any
//   camera), `swTower` (cream piped into a swirl, coil by coil, with a cherry), `swSplat` (a cream splat that drips);
// - `swHero` (the hiker behind the table in an apron, his scalp opening like a lid on a brain with a gear and a crank).
// World frame (cm): X to his right, Y up (the table top is Y = 0), Z toward him (he sits at +Z). From the front (the
// camera at -Z) his right hand is on the left of the picture.
'use strict';

const SW = { sc: 1.5, plane: 31, tx: [-96, 96], tz: [-42, 43], wallA: 124, wallB: -132, bowl: [0, 0, 2], bowlR: 13.5, bowlH: 10, heroZ: 60, RU: 0.28,
  r: 5.6, w0: 2 * Math.PI * 1.05, w1: 2 * Math.PI * 2.5 };
const SWC = {
  ring: '#FFD447', bad: '#FF3D6E', one: '#4DFFB4', cyan: '#7FE9FF', orange: '#FF9A3C',
  steel: '#DCE6F5', steelSh: '#8EA3C4', steelDk: '#4A5C84', grip: '#E8304A', gripSh: '#A91C34',
  cream: '#FFF9EE', creamMid: '#F4E6D2', creamSh: '#DDC7AB', gold: '#FFC73A', goldSh: '#D0901A', goldDk: '#8E5A0A',
  cloth: '#12808C', clothHi: '#1A97A2', clothDk: '#0B5B66', bowl: '#E8344C', bowlSh: '#B31F38', bowlHi: '#FF7B87',
  brain: '#FF9DB8', brainSh: '#E56F92', brainDk: '#C24C74', ink: '#1B1230',
};

// ---------------------------------------------------------------- the fingertips' circles: phases over time
// rates in rad/s; + is clockwise for someone facing him (and for the viewer of the front shots)
let SW_T = null;
function swRateAt(tt) {
  const c = cu(), k = ramp(tt, c.now1, c.fast_end - 0.05, E.inOutSine);
  let R = lerp(SW.w0, SW.w1, k), Lq = R;
  // the slip: his left finger stalls, wobbles and goes the other way
  const f = ramp(tt, c.slip, c.flipped_on, E.inOutSine);
  Lq = Lq * (1 - 2 * f);
  // after the flip both calm down, still turning against each other
  const slow = ramp(tt, c.one1 - 0.1, c.one1 + 0.25, E.inOutSine);
  R = lerp(R, 2 * Math.PI * 1.25, slow); Lq = lerp(Lq, -2 * Math.PI * 1.25, slow);
  return [R, Lq];
}
function swJointRate(tt) { const c = cu(); return 2 * Math.PI * lerp(1.15, 1.45, ramp(tt, c.easy - 0.1, c.easy + 0.3, E.inOutSine)); }
function swPhase(tt) {
  if (!SW_T) {
    const n = Math.ceil((TLd.duration + 4) * 240), A = new Float64Array(n + 1), B = new Float64Array(n + 1), J = new Float64Array(n + 1);
    const i0 = 480;                                              // t = 0
    A[i0] = B[i0] = 1.42; J[i0] = 0;      // frame 0: both fingertips near the top of their rings
    for (let i = i0; i < n; i++) { const t = (i - i0) / 240, [r, l] = swRateAt(t); A[i + 1] = A[i] + r / 240; B[i + 1] = B[i] + l / 240; J[i + 1] = J[i] + swJointRate(t) / 240; }
    for (let i = i0; i > 0; i--) { A[i - 1] = A[i] - SW.w0 / 240; B[i - 1] = B[i] - SW.w0 / 240; J[i - 1] = J[i] - SW.w0 / 240; }
    SW_T = { n, i0, A, B, J };
  }
  const x = clamp((tt + 2) * 240, 0, SW_T.n - 1), i = Math.floor(x), f = x - i;
  return { R: lerp(SW_T.A[i], SW_T.A[i + 1], f), L: lerp(SW_T.B[i], SW_T.B[i + 1], f), J: lerp(SW_T.J[i], SW_T.J[i + 1], f) };
}
// a point on a circle in the plane z = C[2] (phase + is clockwise seen from the front)
function swOn(C, r, ph) { return [C[0] + r * Math.cos(ph), C[1] + r * Math.sin(ph), C[2]]; }

// ---------------------------------------------------------------- the ring (world plane z = C[2]); ph: where the finger is
// o: {dir 1 | -1, col, a, spd 0..1 (longer, hotter trail), w, arrows 0..1, full 0..1 (a whole even ring)}
function swRing(V, C, r, ph, o = {}) {
  const a = o.a === undefined ? 1 : o.a; if (a <= 0.01) return;
  const swOn = o.flat ? (D, q, p) => [D[0] + q * Math.cos(p), D[1], D[2] - q * Math.sin(p)] : (D, q, p) => [D[0] + q * Math.cos(p), D[1] + q * Math.sin(p), D[2]];   // flat: lying on the cream
  const dir = o.dir === undefined ? 1 : o.dir, col = o.col || SWC.ring, spd = o.spd || 0, N = 60;
  const q0 = fpP(V, C), k = q0[2], w = Math.max(5, 0.62 * k) * (o.w || 1);
  const P = []; for (let i = 0; i <= N; i++) { const q = fpP(V, swOn(C, r, (i / N) * Math.PI * 2)); P.push([q[0], q[1]]); }
  paint(() => {
    if (o.ink) { poly(ctx, P, w * 2.0, rgba(SWC.ink, 0.92 * a), true); poly(ctx, P, w * 1.1, rgba(col, a), true); }
    else { poly(ctx, P, w * 1.55, rgba('#12103A', 0.42 * a), true); poly(ctx, P, w * 0.62, rgba(col, 0.55 * a), true); }
  });
  // the comet behind the fingertip
  const span = lerp(1.15, 1.75, spd) * Math.PI, M = 34;
  for (let i = 0; i < M; i++) {
    const u0 = i / M, u1 = (i + 1.25) / M, al = Math.pow(1 - u0, 1.15);
    const A = fpP(V, swOn(C, r, ph - dir * span * u0)), B = fpP(V, swOn(C, r, ph - dir * span * u1));
    paint(() => {
      line(ctx, A[0], A[1], B[0], B[1], w * lerp(1.35, 0.5, u0), rgba(col, al * a));
      if (u0 < 0.5) line(ctx, A[0], A[1], B[0], B[1], w * lerp(0.55, 0.12, u0 * 2), rgba(o.ink ? mixH(col, '#FFFFFF', 0.5) : '#FFFFFF', al * a));
    });
    line(gctx, A[0], A[1], B[0], B[1], w * lerp(2.6, 1.0, u0), rgba(col, (o.ink ? 0.16 : 0.42) * al * a));
  }
  // two arrowheads riding the ring: they say which way it turns
  const ak = (o.arrows === undefined ? 1 : o.arrows) * a;
  if (ak > 0.02) for (const off of [0.62, 1.62]) {
    const p = ph - dir * off * Math.PI, A = fpP(V, swOn(C, r, p)), B = fpP(V, swOn(C, r, p + dir * 0.08));
    const an = Math.atan2(B[1] - A[1], B[0] - A[0]), s = w * 1.9 * ak;
    ctx.save(); ctx.translate(A[0], A[1]); ctx.rotate(an);
    paint(() => {
      ctx.beginPath(); ctx.moveTo(s * 1.25, 0); ctx.lineTo(-s * 0.8, -s * 1.05); ctx.lineTo(-s * 0.35, 0); ctx.lineTo(-s * 0.8, s * 1.05); ctx.closePath();
      ctx.lineJoin = 'round'; ctx.lineWidth = w * 0.9; ctx.strokeStyle = SWC.ink; ctx.stroke(); ctx.fillStyle = col; ctx.fill();
    });
    ctx.restore();
  }
  return { x: q0[0], y: q0[1], k, R: r * k };
}

// ---------------------------------------------------------------- the hands (a pointing hand placed by its fingertip)
function swGeo(t, tr = 0, bend = 0) {
  const b = { I: [0.04 + 0.16 * bend, 0.07 + 0.26 * bend, 0.04 + 0.16 * bend], M: S7P.fist, R: S7P.fist, L: S7P.fist };
  const G = s7Geo({ b, lean: { I: -0.02, M: 0, R: 0.03, L: 0.06 }, thumb: 0, t, chunk: 1.16, tremble: tr ? { I: tr } : {} });
  G.thumb.pts = TP_THUMB.wrap.map((p) => p.slice());
  return G;
}
function swXf(side, tip, o = {}) {
  const base = { head: o.head || 0, pitch: o.pitch === undefined ? 1.2 : o.pitch, roll: o.roll || 0, sc: o.sc || SW.sc };
  const G = o.G || swGeo(0), X0 = tpXf(side, { x: 0, y: 0, z: 0, ...base }), off = X0.toW(fkTip(G, 'I', 0.35));
  return tpXf(side, { x: tip[0] - off[0], y: tip[1] - off[1], z: tip[2] - off[2], ...base });
}
// the direction the pointer finger points in the world, and a point beyond its tip
function swTipDir(X, G) { return fv.norm(fv.sub(X.toW(fkTip(G, 'I', 1.4)), X.toW(fkTip(G, 'I', -1.0)))); }
function swHandsDraw(V, HH, o = {}) {
  screenSpace();
  const order = tbDepth(V, HH.L.X.wrist) > tbDepth(V, HH.R.X.wrist) ? ['L', 'R'] : ['R', 'L'];
  for (const sd of order) {
    actor(() => tpDrawHand(ctx, HH[sd].P2, HH[sd].G, {}));
    if (sd === 'L') { const w0 = HH.L.X.wrist, d = fv.norm(fv.sub(HH.L.X.elbow, w0)), at = (q) => fpP(V, fv.add(w0, fv.mul(d, q))), a = at(3.4), b = at(6.4); if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 12) { const w = 9.6 * (a[2] + b[2]) / 2 * (SW.sc / 1.5); actor(() => { ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineWidth = w; ctx.strokeStyle = SWC.grip; ctx.stroke(); }); } }
  }
  gctx.save(); gctx.globalCompositeOperation = 'destination-out';
  for (const sd of order) tpDrawHand(gctx, HH[sd].P2, HH[sd].G, {});
  gctx.restore();
}

// ---------------------------------------------------------------- the kitchen: two walls painted once
let SW_WA = null, SW_WB = null;
const SW_TW = 2000, SW_TH = 2200, SW_PX = 8;                      // px per cm; u -125..125 (to the right on screen), v -75..200
const swU = (u) => (u + 125) * SW_PX, swV = (v) => (200 - v) * SW_PX;
const SW_BULBS = { A: [], B: [] };
const SW_WIN = { A: [-68, 62, 44, 54], B: [-32, 44, 64, 66] };    // the windows: [u, v (bottom), width, height]
function swTiles(c, seed) {
  const g = c.createLinearGradient(0, 0, 0, SW_TH);
  g.addColorStop(0, '#2340A8'); g.addColorStop(0.45, '#3560DC'); g.addColorStop(1, '#2747B4');
  c.fillStyle = g; c.fillRect(0, 0, SW_TW, SW_TH);
  const r = mulberry32(seed), s = 12.5 * SW_PX;
  for (let y = 0; y < SW_TH; y += s) for (let x = 0; x < SW_TW; x += s) {
    const q = r(); c.fillStyle = q < 0.3 ? 'rgba(120,170,255,0.10)' : q > 0.75 ? 'rgba(10,16,90,0.13)' : 'rgba(0,0,0,0)'; rrect(c, x + 3, y + 3, s - 6, s - 6, 12); c.fill();
    c.strokeStyle = 'rgba(170,200,255,0.16)'; c.lineWidth = 3; c.stroke();
  }
}
function swWindow(c, [u, v, w, h]) {
  const x = swU(u), y = swV(v + h), ww = w * SW_PX, hh = h * SW_PX;
  c.save(); rrect(c, x - 22, y - 22, ww + 44, hh + 44, 18); c.fillStyle = '#E9EEFB'; c.fill(); c.lineWidth = 6; c.strokeStyle = '#9FB4DF'; c.stroke();
  c.beginPath(); c.rect(x, y, ww, hh); c.clip();
  const g = c.createLinearGradient(0, y, 0, y + hh); g.addColorStop(0, '#0B1450'); g.addColorStop(0.55, '#2B45B8'); g.addColorStop(1, '#5E86EA');
  c.fillStyle = g; c.fillRect(x, y, ww, hh);
  // a green aurora, stars, the moon
  for (const [a, b, col] of [[0.18, 0.2, 'rgba(90,255,190,0.35)'], [0.3, 0.3, 'rgba(110,220,255,0.25)']]) {
    c.beginPath(); c.moveTo(x - 10, y + hh * (a + 0.1)); c.bezierCurveTo(x + ww * 0.3, y + hh * (a - 0.16), x + ww * 0.6, y + hh * (a + b), x + ww + 10, y + hh * a);
    c.lineWidth = hh * 0.13; c.strokeStyle = col; c.stroke();
  }
  const r = mulberry32(5); for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(255,255,255,${0.4 + 0.5 * r()})`; c.beginPath(); c.arc(x + r() * ww, y + r() * hh * 0.5, 1.5 + 2 * r(), 0, 7); c.fill(); }
  c.fillStyle = '#FFF6D6'; c.beginPath(); c.arc(x + ww * 0.76, y + hh * 0.2, hh * 0.075, 0, 7); c.fill();
  // snowy hills and pines
  const hill = (yy, amp, col, ph) => { c.beginPath(); c.moveTo(x, y + hh); for (let i = 0; i <= 20; i++) c.lineTo(x + (i / 20) * ww, y + hh * yy - amp * Math.sin(i * 0.42 + ph)); c.lineTo(x + ww, y + hh); c.closePath(); c.fillStyle = col; c.fill(); };
  hill(0.7, 18, '#8FB0F5', 0.5);
  const pine = (px, py, s) => { for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(px, py - s * (1.0 - i * 0.22)); c.lineTo(px - s * (0.2 + i * 0.09), py - s * (0.58 - i * 0.24)); c.lineTo(px + s * (0.2 + i * 0.09), py - s * (0.58 - i * 0.24)); c.closePath(); c.fillStyle = '#17407A'; c.fill(); c.beginPath(); c.moveTo(px, py - s * (1.0 - i * 0.22)); c.lineTo(px - s * 0.1, py - s * (0.8 - i * 0.22)); c.lineTo(px + s * 0.1, py - s * (0.8 - i * 0.22)); c.closePath(); c.fillStyle = '#EAF3FF'; c.fill(); } };
  pine(x + ww * 0.16, y + hh * 0.9, hh * 0.4); pine(x + ww * 0.88, y + hh * 0.88, hh * 0.33); pine(x + ww * 0.36, y + hh * 0.84, hh * 0.22);
  hill(0.86, 14, '#E4EEFF', 2.1);
  c.restore();
  // the bars and a snowy sill
  c.fillStyle = '#E9EEFB'; c.fillRect(x + ww / 2 - 8, y, 16, hh); c.fillRect(x, y + hh * 0.46 - 8, ww, 16);
  rrect(c, x - 40, y + hh + 14, ww + 80, 26, 8); c.fillStyle = '#C9D6F2'; c.fill();
  c.beginPath(); c.moveTo(x, y + hh); c.quadraticCurveTo(x + ww * 0.25, y + hh - 34, x + ww * 0.5, y + hh - 10); c.quadraticCurveTo(x + ww * 0.8, y + hh - 40, x + ww, y + hh); c.closePath(); c.fillStyle = '#FFFFFF'; c.fill();
  // red curtains with dots, tied back
  for (const s of [-1, 1]) {
    const cx = s < 0 ? x - 34 : x + ww + 34;
    c.beginPath(); c.moveTo(cx, y - 44); c.lineTo(cx - s * ww * 0.36, y - 44); c.quadraticCurveTo(cx - s * ww * 0.3, y + hh * 0.4, cx - s * 10, y + hh * 0.62); c.quadraticCurveTo(cx - s * ww * 0.12, y + hh * 0.85, cx - s * ww * 0.14, y + hh + 10); c.lineTo(cx, y + hh + 10); c.closePath();
    c.fillStyle = '#E23450'; c.fill();
    c.save(); c.clip(); const rr = mulberry32(9 + s); for (let i = 0; i < 46; i++) { c.fillStyle = 'rgba(255,240,235,0.85)'; c.beginPath(); c.arc(cx - s * rr() * ww * 0.36, y - 40 + rr() * (hh + 50), 7, 0, 7); c.fill(); }
    for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(cx - s * (i + 0.6) * ww * 0.085, y - 44); c.quadraticCurveTo(cx - s * (i + 0.4) * ww * 0.07, y + hh * 0.4, cx - s * 12, y + hh * 0.62); c.lineWidth = 7; c.strokeStyle = 'rgba(140,10,40,0.35)'; c.stroke(); }
    c.restore();
  }
  line(c, x - 60, y - 46, x + ww + 60, y - 46, 14, '#B9803F');
}
function swPan(c, x, y, r, col, sh) { line(c, x, y - r * 2.1, x, y - r * 0.8, r * 0.22, '#7A4A22'); c.fillStyle = sh; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(x - r * 0.08, y - r * 0.06, r * 0.86, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,240,210,0.55)'; c.lineWidth = r * 0.12; c.beginPath(); c.arc(x, y, r * 0.62, 3.5, 4.8); c.stroke(); }
function swJar(c, x, y, w, h, col, lid) { rrect(c, x - w / 2, y - h, w, h, w * 0.18); c.fillStyle = 'rgba(220,235,255,0.9)'; c.fill(); rrect(c, x - w * 0.42, y - h * 0.72, w * 0.84, h * 0.68, w * 0.12); c.fillStyle = col; c.fill(); rrect(c, x - w * 0.46, y - h - w * 0.2, w * 0.92, w * 0.26, 5); c.fillStyle = lid; c.fill(); }
function swShelf(c, u0, u1, v) { rrect(c, swU(u0), swV(v), (u1 - u0) * SW_PX, 22, 6); c.fillStyle = '#B9773A'; c.fill(); c.fillStyle = 'rgba(70,30,5,0.35)'; c.fillRect(swU(u0), swV(v) + 14, (u1 - u0) * SW_PX, 8); for (const u of [u0 + 4, u1 - 4]) { c.beginPath(); c.moveTo(swU(u), swV(v) + 22); c.lineTo(swU(u), swV(v) + 70); c.lineTo(swU(u) + (u === u0 + 4 ? 46 : -46), swV(v) + 22); c.closePath(); c.fillStyle = '#8E5524'; c.fill(); } }
function swGarland(c, set, pts) {
  const cols = ['#FFD447', '#FF5A6E', '#4DFFB4', '#7FE9FF', '#FF9A3C'];
  let n = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b] = [pts[i], pts[i + 1]], P = [];
    for (let j = 0; j <= 16; j++) { const u = j / 16; P.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u) - 4 * 13 * u * (1 - u)]); }
    poly(c, P.map((p) => [swU(p[0]), swV(p[1])]), 5, '#12245E');
    for (let j = 1; j < 16; j += 3) { const p = P[j], col = cols[n++ % cols.length]; c.fillStyle = col; c.beginPath(); c.ellipse(swU(p[0]), swV(p[1]) + 12, 8, 12, 0, 0, 7); c.fill(); c.fillStyle = '#12245E'; c.fillRect(swU(p[0]) - 5, swV(p[1]) - 4, 10, 7); set.push([p[0], p[1] - 1.6, col, n]); }
  }
}
function swTex(fn, blur) {
  const a = mkCanvas(SW_TW, SW_TH), c = a.getContext('2d'); fn(c);
  const b = mkCanvas(SW_TW, SW_TH), d = b.getContext('2d'); d.filter = `blur(${blur}px)`; d.drawImage(a, 0, 0); d.filter = 'none'; return b;
}
function swInitKitchen() {
  SW_BULBS.A.length = 0; SW_BULBS.B.length = 0;
  SW_WA = swTex((c) => {                                         // the wall behind him (seen from the front)
    swTiles(c, 31);
    swWindow(c, SW_WIN.A);
    swShelf(c, 24, 78, 92);
    swPan(c, swU(33), swV(76), 52, '#F08A4A', '#B4531F'); swPan(c, swU(49), swV(78), 44, '#F7A25C', '#BE6226'); swPan(c, swU(64), swV(75), 56, '#EE8242', '#A94A1A');
    swJar(c, swU(31), swV(92.2), 74, 92, '#E8304A', '#FFF1DC'); swJar(c, swU(43), swV(92.2), 64, 74, '#FFD447', '#E8304A'); swJar(c, swU(55), swV(92.2), 74, 104, '#8E5A2E', '#FFF1DC'); swJar(c, swU(68), swV(92.2), 60, 66, '#4DC98A', '#FFD447');
    swShelf(c, -124, -92, 80); swJar(c, swU(-108), swV(80.2), 80, 100, '#FF9DB8', '#FFF1DC');
    swGarland(c, SW_BULBS.A, [[-125, 128], [-78, 128], [-22, 125], [24, 125], [80, 129], [125, 127]]);
  }, 2.2);
  SW_WB = swTex((c) => {                                         // the wall across the table (his own view)
    swTiles(c, 77);
    swWindow(c, SW_WIN.B);
    for (const s of [-1, 1]) { const u0 = s < 0 ? -118 : 48; swShelf(c, u0, u0 + 70, 72); for (let i = 0; i < 4; i++) swJar(c, swU(u0 + 10 + i * 16), swV(72.2), 70 + 10 * (i % 2), 80 + 24 * ((i + (s > 0 ? 1 : 0)) % 3), ['#FF5A6E', '#FFD447', '#4DC98A', '#FF9A3C'][(i + (s > 0 ? 2 : 0)) % 4], '#FFF1DC'); }
    for (let i = 0; i < 4; i++) { swPan(c, swU(-108 + i * 17), swV(54), 46 + 6 * (i % 2), '#F08A4A', '#B4531F'); swPan(c, swU(58 + i * 17), swV(54), 50 - 6 * (i % 2), '#F7A25C', '#BE6226'); }
    // the counter and the oven, glowing
    c.fillStyle = '#C98A4C'; c.fillRect(0, swV(6), SW_TW, 34); c.fillStyle = 'rgba(70,30,5,0.35)'; c.fillRect(0, swV(6) + 26, SW_TW, 12);
    c.fillStyle = '#1B327F'; c.fillRect(0, swV(6) + 36, SW_TW, SW_TH);
    for (let i = 0; i < 9; i++) { rrect(c, swU(-122 + i * 28), swV(0), 25 * SW_PX, 62 * SW_PX, 16); c.fillStyle = '#25429E'; c.fill(); c.strokeStyle = 'rgba(130,170,255,0.28)'; c.lineWidth = 5; c.stroke(); circle(c, swU(-112 + i * 28), swV(-8), 9, '#FFD447'); }
    rrect(c, swU(-112), swV(2), 46 * SW_PX, 60 * SW_PX, 20); c.fillStyle = '#E9EEFB'; c.fill(); rrect(c, swU(-107), swV(-10), 36 * SW_PX, 30 * SW_PX, 18); const g = c.createRadialGradient(swU(-89), swV(-25), 10, swU(-89), swV(-25), 190); g.addColorStop(0, '#FFE08A'); g.addColorStop(0.6, '#FF9A3C'); g.addColorStop(1, '#C2410C'); c.fillStyle = g; c.fill();
    swGarland(c, SW_BULBS.B, [[-125, 112], [-76, 116], [-34, 118], [34, 118], [76, 116], [125, 112]]);
  }, 2.6);
}
// draw a wall from a camera (the wall faces the camera nearly straight on; its keystone is ignored: it is out of focus)
function swWall(V, which, t) {
  const zw = which === 'A' ? SW.wallA : SW.wallB, img = which === 'A' ? SW_WA : SW_WB, sgn = which === 'A' ? -1 : 1;   // from the front, +X is on the left
  const q = fpP(V, [sgn * 0, 62.5, zw]), k = V.f / Math.max(20, Math.abs(zw - V.C[2])) * 1.0;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#2747B4'; ctx.fillRect(0, 0, W, H);
  ctx.translate(q[0], q[1]); if (V.roll) ctx.rotate(V.roll); ctx.scale(k / SW_PX, k / SW_PX); ctx.drawImage(img, -SW_TW / 2, -SW_TH / 2); ctx.restore();
  screenSpace();
  const at = (u, v) => { const x = u * k, y = -(v - 62.5) * k, c = Math.cos(V.roll || 0), s = Math.sin(V.roll || 0); return [q[0] + x * c - y * s, q[1] + x * s + y * c]; };
  for (const [u, v, col, i] of SW_BULBS[which]) { const p = at(u, v); if (p[0] < -60 || p[0] > W + 60 || p[1] < -60 || p[1] > H) continue; const tw = 0.7 + 0.3 * Math.sin(t * loopW(1.4 + (i % 3) * 0.5) + i * 1.9); softDot(gctx, p[0], p[1], 5.2 * k, col, 0.6 * tw); softDot(ctx, p[0], p[1], 1.7 * k, '#FFFFFF', 0.5 * tw); }
  // snow falling past the window
  const [wu, wv, ww, wh] = SW_WIN[which], rng = mulberry32(404);
  paint(() => { for (let i = 0; i < 34; i++) { const a = rng(), b = rng(), sp = 0.12 + 0.12 * rng(), sz = 0.35 + 0.45 * rng(); const fv2 = ((b + t * loopFrac(sp)) % 1 + 1) % 1, fu = (a + 0.03 * Math.sin(t * loopW(1.1) + i)) % 1; if (Math.abs(fu - 0.5) < 0.02) continue; const p = at(wu + 1 + fu * (ww - 2), wv + wh - 1 - fv2 * (wh - 5)); circle(ctx, p[0], p[1], sz * k, rgba('#FFFFFF', 0.9)); } });
  if (which === 'B') { const p = at(-89, -25); softDot(gctx, p[0], p[1], 30 * k, '#FF9A3C', 0.5); }
  return { at, k };
}
// a loop-safe drift: the nearest whole number of wraps in the video's length
function loopFrac(v) { const n = Math.max(1, Math.round(v * TLd.duration)); return n / TLd.duration; }

// ---------------------------------------------------------------- the table: a teal checked cloth
function swTable(V, o = {}) {
  screenSpace();
  const [x0, x1] = SW.tx, z0 = SW.tz[0], z1 = o.near || SW.tz[1];
  actor(() => tpQuad(V, [[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]], SWC.cloth));
  paint(() => {
    const st = 8;
    for (let x = x0; x < x1; x += st * 2) tpQuad(V, [[x, 0.02, z0], [x + st, 0.02, z0], [x + st, 0.02, z1], [x, 0.02, z1]], rgba(SWC.clothHi, 0.55));
    for (let z = z0; z < z1; z += st * 2) tpQuad(V, [[x0, 0.03, z], [x1, 0.03, z], [x1, 0.03, Math.min(z1, z + st)], [x0, 0.03, Math.min(z1, z + st)]], rgba(SWC.clothHi, 0.5));
  });
  if (V.C[2] < 0) { paint(() => tpQuad(V, [[x0, 0.05, z1 - 1.4], [x1, 0.05, z1 - 1.4], [x1, 0.05, z1], [x0, 0.05, z1]], rgba('#FFF4E2', 0.9))); }
  else paint(() => tpQuad(V, [[x0, 0.05, z0], [x1, 0.05, z0], [x1, 0.05, z0 + 1.4], [x0, 0.05, z0 + 1.4]], rgba('#FFF4E2', 0.9)));
}

// ---------------------------------------------------------------- the bowl of cream. S.swirl: {two 0..1, aR, aL (angles), amp 0..1, one 0..1, aJ}
function swSwirl(V, cx, cz, y, r0, ang, dir, amp) {
  if (amp <= 0.02) return;
  const arms = 3, N = 26;
  for (let pass = 0; pass < 2; pass++) for (let a = 0; a < arms; a++) {
    const P = [];
    for (let j = 1; j <= N; j++) { const u = j / N, rr = r0 * u, an = ang + (a / arms) * Math.PI * 2 - dir * 3.4 * Math.pow(u, 0.8); P.push(fpP(V, [cx + rr * Math.cos(an) + (pass ? 0 : 0.18), y, cz - rr * Math.sin(an) + (pass ? 0 : 0.18)])); }
    const k = P[N >> 1][2];
    for (let j = 0; j < P.length - 1; j++) { const u = j / N, w = Math.max(1.5, (pass ? 0.5 : 0.95) * k * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.1)) * (0.5 + 0.8 * u)) * amp; line(ctx, P[j][0], P[j][1], P[j + 1][0], P[j + 1][1], w, pass ? '#FFFFFF' : SWC.creamSh); }
  }
}
function swBowl(V, t, o = {}) {
  const [bx, by, bz] = SW.bowl, R = SW.bowlR, Hb = SW.bowlH, n = 44;
  if (tbDepth(V, [bx, by, bz]) < 8) return null;
  const pr = (P) => P.map((p) => fpP(V, p)), xy = (Q) => Q.map((q) => [q[0], q[1]]);
  const rim = pr(tbRing(bx, Hb, bz, R, n)), foot = pr(tbRing(bx, 0, bz, R * 0.5, n)), inner = pr(tbRing(bx, Hb - 0.2, bz, R * 0.93, n)), mid = pr(tbRing(bx, Hb * 0.45, bz, R * 0.86, n));
  screenSpace();
  // its shadow on the cloth
  paint(() => { const Q = pr(tbRing(bx - 1.5, 0.06, bz - 1.5, R * 0.78, n)); ctx.beginPath(); Q.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); ctx.fillStyle = 'rgba(3,30,50,0.45)'; ctx.fill(); });
  actor(() => { const hull = fkHull(xy(rim).concat(xy(foot)).concat(xy(mid))); tbPoly(hull, SWC.bowl); });
  // a band of white dots round the belly (only those turned to the camera)
  paint(() => { for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2 + 0.1, N3 = [Math.cos(a), -0.35, Math.sin(a)], P3 = [bx + R * 0.885 * Math.cos(a), Hb * 0.55, bz + R * 0.885 * Math.sin(a)]; if (fv.dot(N3, fv.sub(V.C, P3)) > 8) { const q = fpP(V, P3); circle(ctx, q[0], q[1], 0.62 * q[2], rgba('#FFF4E2', 0.95)); } } });
  actor(() => { tbPoly(xy(rim), SWC.bowlHi); });
  actor(() => { tbPoly(xy(inner), SWC.cream); });
  const cy = Hb - 0.2;
  paint(() => {
    const S = o.swirl || {};
    // a soft edge where the cream meets the bowl
    poly(ctx, xy(pr(tbRing(bx, cy, bz, R * 0.88, n))), Math.max(2, 0.5 * rim[0][2]), rgba(SWC.creamMid, 0.9), true);
    if ((S.two || 0) > 0.02) { swSwirl(V, bx + 5.6, bz, cy, 5.7, S.aR || 0, 1, S.two); swSwirl(V, bx - 5.6, bz, cy, 5.7, S.aL || 0, -1, S.two); }
    if ((S.one || 0) > 0.02) swSwirl(V, bx, bz, cy, 10.8, S.aJ || 0, 1, S.one);
    if (o.top) o.top(cy);
  });
  // the bowl's rim in front of the cream (from a low camera the cream's front edge is behind it)
  return { rim, cy, c: fpP(V, [bx, cy, bz]) };
}
// piped cream: N coils, each smaller; k 0..1 grows it; ck: the cherry's landing (0 in the air .. 1 landed), wob: a wobble
const SW_TWR = { N: 7, h: 3.15, R: 8.6 };
function swTower(V, k, t, o = {}) {
  if (k <= 0.01) return null;
  const [bx, , bz] = SW.bowl, y0 = SW.bowlH - 0.6, N = SW_TWR.N, wob = o.wob || 0;
  let top = null;
  for (let i = 0; i < N; i++) {
    const u = clamp(k * (N + 0.6) - i); if (u <= 0.01) break;
    const s = E.outBack(u, 1.6), R = SW_TWR.R * (1 - i / (N + 0.35)) * s, y = y0 + i * SW_TWR.h * 0.92, dx = wob * Math.sin(t * 13 + i * 0.5) * i * 0.16;
    const lo = tbRing(bx + dx, y, bz, R, 34).map((p) => fpP(V, p)), hi = tbRing(bx + dx, y + SW_TWR.h * s, bz, R * 0.8, 34).map((p) => fpP(V, p)), md = tbRing(bx + dx, y + SW_TWR.h * 0.45 * s, bz, R * 1.07, 34).map((p) => fpP(V, p));
    const hull = fkHull(lo.concat(hi).concat(md).map((q) => [q[0], q[1]]));
    actor(() => { ctx.beginPath(); fkSmooth(ctx, hull, true); ctx.fillStyle = i % 2 ? '#FFF6E6' : SWC.cream; ctx.fill(); });
    paint(() => {
      const cq = fpP(V, [bx + dx, y, bz]), kk = cq[2], rx = R * 1.0 * kk;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.ellipse(cq[0], cq[1] - SW_TWR.h * 0.28 * kk, rx * 0.93, Math.max(4, rx * 0.2), 0, 0.12 * Math.PI, 0.88 * Math.PI); ctx.lineWidth = 0.42 * kk; ctx.strokeStyle = rgba(SWC.creamSh, 0.85); ctx.stroke();
      // the twist of the piping bag
      for (let j = 0; j < 5; j++) { const a = -0.8 + j * 0.4 + 0.15 * i, x = cq[0] + Math.sin(a) * rx * 0.86; ctx.beginPath(); ctx.moveTo(x - 0.35 * kk, cq[1] - 0.3 * kk); ctx.quadraticCurveTo(x + 0.6 * kk, cq[1] - SW_TWR.h * 0.5 * kk, x + 0.9 * kk, cq[1] - SW_TWR.h * 0.95 * kk); ctx.lineWidth = 0.2 * kk; ctx.strokeStyle = rgba(SWC.creamSh, 0.55); ctx.stroke(); }
    });
    top = fpP(V, [bx + dx, y + SW_TWR.h * s, bz]); top.R = R;
  }
  if (top && k > 0.96) {                                         // the curl at the very top
    actor(() => { const kk = top[2]; ctx.beginPath(); ctx.moveTo(top[0] - 1.1 * kk, top[1] + 0.3 * kk); ctx.quadraticCurveTo(top[0] - 0.4 * kk, top[1] - 1.4 * kk, top[0] + 0.9 * kk, top[1] - 1.9 * kk); ctx.quadraticCurveTo(top[0] + 1.2 * kk, top[1] - 0.5 * kk, top[0] + 1.1 * kk, top[1] + 0.3 * kk); ctx.closePath(); ctx.fillStyle = SWC.cream; ctx.fill(); });
  }
  return top;
}
function swCherry(x, y, r, rot = 0) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(x, y); ctx.rotate(rot);
  actor(() => { circle(ctx, 0, 0, r, '#E8203E'); });
  paint(() => { ctx.beginPath(); ctx.moveTo(0, -r * 0.8); ctx.quadraticCurveTo(r * 0.2, -r * 2.0, r * 1.1, -r * 2.3); ctx.lineWidth = r * 0.2; ctx.strokeStyle = '#3E8E3A'; ctx.lineCap = 'round'; ctx.stroke(); ellipse(ctx, -r * 0.36, -r * 0.38, r * 0.26, r * 0.16, 'rgba(255,255,255,0.9)', -0.6); });
  ctx.restore();
}

// ---------------------------------------------------------------- a wire whisk: base (world), unit axis, spin (rad)
// o: {len, rad, k (pop), cream 0..1, blur 0..1, grip}
function swWhisk(V, base, axis, spin, o = {}) {
  const kp = o.k === undefined ? 1 : o.k; if (kp <= 0.01) return null;
  const s = E.outBack(clamp(kp), 2.4), len = (o.len || 13) * s, rad = (o.rad || 3.9) * s;
  const e1 = fv.norm(fv.cross(Math.abs(axis[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], axis)), e2 = fv.cross(axis, e1);
  const at = (h, r, a) => fv.add(fv.add(base, fv.mul(axis, h)), fv.add(fv.mul(e1, r * Math.cos(a)), fv.mul(e2, r * Math.sin(a))));
  const h0 = len * 0.26, prof = (u) => [h0 + (len - h0) * (1 - Math.cos(u * Math.PI)) / 2, rad * Math.pow(Math.sin(u * Math.PI * 0.985 + 0.015), 0.78) * (0.72 + 0.42 * u)];
  const k = fpP(V, at(len * 0.6, 0, 0))[2], wires = 4, N = 13;
  screenSpace();
  const loops = [];
  for (let i = 0; i < wires; i++) {
    const a = spin + (i / wires) * Math.PI, P = [];
    for (let j = 0; j <= N; j++) { const [h, r] = prof(j / N); P.push(fpP(V, at(h, r, a))); }
    for (let j = N; j >= 0; j--) { const [h, r] = prof(j / N); P.push(fpP(V, at(h, r, a + Math.PI))); }
    loops.push(P);
  }
  // the body of the blur: what a spinning whisk looks like
  const bl = o.blur || 0, tint = o.tint;
  if (tint) { const A = []; for (let i = 0; i < 12; i++) for (let j = 0; j <= N; j++) { const [h, r] = prof(j / N), q = fpP(V, at(h, r, (i / 12) * Math.PI * 2)); A.push([q[0], q[1]]); } const hull = fkHull(A); actor(() => { ctx.beginPath(); fkSmooth(ctx, hull, true); ctx.lineJoin = 'round'; ctx.lineWidth = 0.95 * k; ctx.strokeStyle = SWC.ink; ctx.stroke(); ctx.fillStyle = mixH(tint, '#FFFFFF', 0.18); ctx.fill(); }); }
  else if (bl > 0.02) { const A = []; for (let i = 0; i < 10; i++) for (let j = 1; j < N; j++) { const [h, r] = prof(j / N), q = fpP(V, at(h, r, (i / 10) * Math.PI * 2)); A.push([q[0], q[1]]); } const hull = fkHull(A); paint(() => { ctx.beginPath(); fkSmooth(ctx, hull, true); ctx.fillStyle = rgba('#EAF2FF', 0.26 * bl); ctx.fill(); }); }
  actor(() => { for (const P of loops) poly(ctx, P.map((q) => [q[0], q[1]]), Math.max(3, (tint ? 0.62 : 0.5) * k), tint ? mixH(tint, SWC.ink, 0.62) : SWC.steelDk); });
  paint(() => { for (const P of loops) poly(ctx, P.map((q) => [q[0], q[1]]), Math.max(2, (tint ? 0.36 : 0.3) * k), tint ? '#FFFFFF' : SWC.steel); });
  if ((o.cream || 0) > 0.02) {                                   // cream caught inside and dripping off it
    const q = fpP(V, at(len * 0.72, 0, 0)), q2 = fpP(V, at(len * 0.98, 0, 0)), cr = o.cream;
    paint(() => { const rng = mulberry32(o.seed || 3); for (let i = 0; i < 6; i++) { const u = rng(), a = rng() * 6.28 + spin * 0.15; circle(ctx, lerp(q[0], q2[0], u * 0.7) + Math.cos(a) * rad * 0.42 * k, lerp(q[1], q2[1], u * 0.7) + Math.sin(a) * rad * 0.34 * k, rad * (0.3 + 0.2 * rng()) * k * cr, SWC.cream); } });
  }
  // the grip: a red collar that sits on the fingertip like a thimble
  const g0 = fpP(V, at(-0.35 * s, 0, 0)), g1 = fpP(V, at(h0 + 0.5 * s, 0, 0)), wg = 2.15 * s * k;
  if (o.grip !== false) { if (tint) paint(() => line(ctx, g0[0], g0[1], g1[0], g1[1], wg + 0.95 * k, SWC.ink)); actor(() => line(ctx, g0[0], g0[1], g1[0], g1[1], wg, tint || SWC.grip)); paint(() => { const a = [lerp(g0[0], g1[0], 0.72), lerp(g0[1], g1[1], 0.72)]; line(ctx, a[0], a[1], g1[0], g1[1], wg * 0.86, SWC.steelSh); }); }
  return { tip: fpP(V, at(len, 0, 0)), mid: fpP(V, at(len * 0.6, 0, 0)), k, at };
}

// ---------------------------------------------------------------- a cream splat (any context's space); drip 0..1 runs down
function swSplat(c, x, y, r, seed, k, drip = 0) {
  if (k <= 0.01) return;
  const s = E.outBack(clamp(k), 2.2), rng = mulberry32(seed), n = 9;
  c.save(); c.translate(x, y); c.scale(s, s);
  const B = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + rng() * 0.4, d = r * (0.62 + 0.5 * rng()); B.push([Math.cos(a) * d, Math.sin(a) * d * 0.9, r * (0.2 + 0.2 * rng())]); }
  const drips = [[-0.34, 0.9, 0.17], [0.12, 1.35, 0.2], [0.46, 0.7, 0.14]];
  const blob = (dy, col, g) => {
    circle(c, 0, dy, r * 0.74 * g, col);
    for (const [bx, by, br] of B) { circle(c, bx, by + dy, br * g, col); line(c, 0, dy, bx, by + dy, br * 1.5 * g, col); }
    for (const [dx, dl, dw] of drips) if (drip > 0.01) line(c, dx * r, r * 0.4 + dy, dx * r, r * 0.4 + dl * r * drip + dy, dw * 2 * r * g, col);
  };
  blob(r * 0.07, SWC.creamSh, 1.04); blob(0, SWC.cream, 1);
  ellipse(c, -r * 0.24, -r * 0.26, r * 0.22, r * 0.12, 'rgba(255,255,255,0.95)', -0.5);
  c.restore();
}

// ---------------------------------------------------------------- the hiker behind the table
// S: {face, hrot, open 0..1 (the scalp's lid), crank (rad), gear 0..1, splats: [[x, y, r, seed, k, drip] in head units]}
function swLidPath(c) { c.beginPath(); c.moveTo(-66, -34); c.quadraticCurveTo(-70, -58, -30, -72); c.quadraticCurveTo(12, -90, 48, -66); c.quadraticCurveTo(70, -52, 66, -34); c.quadraticCurveTo(0, -18, -66, -34); c.closePath(); }
function swBrainDome(c, t, o = {}) {
  const j = o.jig || 0;
  for (const s of [-1, 1]) {
    const x = s * 29 + j * Math.sin(t * 40 + s), y = -62;
    c.save(); c.translate(x, y); c.scale(s, 1);
    actor(() => { c.beginPath(); c.moveTo(-28, 30); c.bezierCurveTo(-32, 0, -32, -30, -12, -40); c.bezierCurveTo(6, -48, 24, -34, 28, -16); c.bezierCurveTo(36, 0, 34, 22, 26, 32); c.closePath(); c.fillStyle = SWC.brain; c.fill(); });
    paint(() => { c.lineWidth = 4; c.strokeStyle = SWC.brainSh; c.lineCap = 'round'; for (const p of [[-14, -22, 2, -34, 14, -20], [-18, -4, -2, -16, 10, -4], [2, 6, 16, -6, 26, 6], [-16, 14, -4, 4, 6, 16]]) { c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[2], p[3], p[4], p[5]); c.stroke(); } ellipse(c, -2, -33, 10, 4, 'rgba(255,255,255,0.5)', -0.2); });
    c.restore();
  }
}
const swPress = (S) => { const ke = S.openE === undefined ? clamp(S.open || 0) : S.openE; return lerp(0.22, 1, E.outQuad(clamp(ke * 1.5))); };
function swHeadOpen(c, S, t, which) {
  const k = clamp(S.open || 0), ke = S.openE === undefined ? k : S.openE;
  if (k <= 0.005) return;
  if (which === 'back') {                                        // the hole and the brain
    ellipse(c, 0, -36, 62, 17, '#4A1226');
    const pr = swPress(S); c.save(); c.translate(0, -30); c.scale(1, pr); c.translate(0, 30);
    swBrainDome(c, t, { jig: S.jig || 0 });
    if ((S.gear === undefined ? 1 : S.gear) > 0.01) { line(c, 0, -60, 0, -96, 9, SWC.steelSh); swGear(c, 0, -96, 25, 10, S.crank || 0, { knob: S.knob === undefined ? 1 : S.knob }); }
    c.restore();
    // the front lip: his fringe again, over the brain's foot, with a thin skin edge
    paint(() => { c.beginPath(); c.moveTo(-64, -38); c.quadraticCurveTo(0, -8, 64, -38); c.lineTo(62, -22); c.quadraticCurveTo(20, -16, 2, -22); c.quadraticCurveTo(-40, -16, -62, -22); c.closePath(); c.fillStyle = PAL.hair; c.fill(); c.beginPath(); c.moveTo(-63, -38); c.quadraticCurveTo(0, -9, 63, -38); c.lineWidth = 5.5; c.strokeStyle = PAL.skin; c.lineCap = 'round'; c.stroke(); });
  } else {                                                       // the lid, hinged on his left (screen right)
    c.save(); c.translate(64, -36); c.rotate(ke * 2.0); c.translate(-64, 36);
    actor(() => { swLidPath(c); c.fillStyle = PAL.hair; c.fill(); });
    paint(() => { if (ke > 0.25) { ellipse(c, 0, -32, 62, 10, PAL.skinSh); ellipse(c, 0, -31, 55, 7, '#7A2A3C'); } line(c, -26, -58, 6, -68, 5, rgba(PAL.hairHi, 0.9)); });
    c.restore();
  }
}
// draws him; returns {head (screen), z (px per rig unit), toHead(x, y) -> screen, shR, shL}
function swHero(V, t, S, o = {}) {
  const pose = JSON.parse(JSON.stringify(POSES.sit)); pose.lean = S.lean || 0;
  const oY = -24 - 34 * SW.RU + (S.up || 0), q = fpP(V, [S.hx || 0, oY, SW.heroZ]), z = q[2] * SW.RU, cam = fp2D(q[0], q[1], z);
  const st = { x: 0, y: 0, s: 1, pose, face: S.face, noArms: true, noLegs: true, headRot: S.hrot || 0, headDY: S.hdy || 0, headDX: 0 };
  let hd = null;
  const rr = charLayer(cam, st, t, { pal: PAL, ambient: 0.0, post: (lc, r) => {
    // a cream apron over the coat (not on the patient)
    if (!S.gown) {
    lc.save(); lc.translate(r.P[0], r.P[1]); lc.rotate(pose.lean);
    actor(() => { lc.beginPath(); lc.moveTo(-40, -126); lc.lineTo(40, -126); lc.quadraticCurveTo(44, -60, 78, -48); lc.lineTo(84, 12); lc.lineTo(-84, 12); lc.lineTo(-78, -48); lc.quadraticCurveTo(-44, -60, -40, -126); lc.closePath(); lc.fillStyle = '#FFF4E2'; lc.fill(); });
    paint(() => { for (const s of [-1, 1]) line(lc, s * 37, -126, s * 30, -166, 9, '#E8304A'); line(lc, -40, -126, 40, -126, 9, '#E8304A'); rrect(lc, -26, -82, 52, 40, 8); lc.lineWidth = 4; lc.strokeStyle = '#E8304A'; lc.stroke(); });
    lc.restore();
    }
    lc.save(); lc.translate(r.head[0] + st.headDX, r.head[1] + st.headDY); lc.rotate(r.lean + st.headRot);
    if (S.open > 0.005) swHeadOpen(lc, S, t, 'back');
    if (S.splats) paint(() => { for (const p of S.splats) swSplat(lc, ...p); });
    lc.restore();
  } });
  hd = { a: rr.lean + st.headRot, x: rr.head[0] + st.headDX, y: rr.head[1] + st.headDY };
  gctx.save(); gctx.setTransform(1, 0, 0, 1, 0, 0); gctx.globalCompositeOperation = 'destination-out'; gctx.drawImage(layerC, 0, 0, W / 2, H / 2); gctx.restore();
  screenSpace();
  const toHead = (x, y) => { const c = Math.cos(hd.a), s = Math.sin(hd.a); return toScreen(cam, hd.x + x * c - y * s, hd.y + x * s + y * c); };
  return { r: rr, st, cam, z, a: hd.a, head: toHead(0, 0), toHead, shR: toScreen(cam, rr.shL[0], rr.shL[1]), shL: toScreen(cam, rr.shR[0], rr.shR[1]) };
}
// what goes on his head after his layer, in head units (the lid, the hamster): fn(ctx)
function swOnHead(hero, fn) {
  const p = hero.head;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(p[0], p[1]); ctx.rotate(hero.a); ctx.scale(hero.z, hero.z); fn(ctx); ctx.restore(); screenSpace();
}
function swUpperArms(V, hero, HH) {
  screenSpace(); const w = 46 * hero.z;
  actor(() => { for (const [sh, Xs] of [[hero.shR, HH.R.X], [hero.shL, HH.L.X]]) { const el = fpP(V, Xs.elbow); line(ctx, sh[0], sh[1], el[0], el[1], w, PAL.coat); circle(ctx, el[0], el[1], w * 0.52, PAL.coatSh); } });
}
