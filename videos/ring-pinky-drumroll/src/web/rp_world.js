// rp_world.js — Can Your RING and Pinky Do a Drumroll? (15 Dec 2026). Built on two-beats' camp at dusk (tb_world.js: the
// plate, the table and its gingham cloth, the kettle with a face on its stove, the lantern, the mug, the fire, the hero
// at the table), thumb-pinky-swap's tp_world.js (tpXf: a hand placed in the world; tpDrawHand; tpQuad), fist-edge-palm's
// fp_world.js (the 3D camera), one-finger's fist3d.js (cuffs round two fingers, glass, the cords on the back of the hand)
// and sign-seven's s7_world.js (s7Geo: every joint by hand; tags, rings, bursts). New here (borrow it):
// - `rpHandGeo`: a hand resting palm down on its fingertips, each finger lifted from its own tap list (`rpLift`: an arc
//   between two taps, the height from the gap, a rest after the last one), the pinky dragged down when the ring finger
//   taps (`rpDrag`); `rpWrist`: the wrist height that puts the resting fingertips on the cloth;
// - `rpStrap` (a thick fibrous band between the ring and little fingers' cords on the back of the hand, the junctura),
//   `rpThread` (the thin thread between index and middle), `rpMidBand` (the middle one, faint);
// - `rpPiano` (a roll-up silicone piano on the cloth: it unrolls, its keys light where a finger lands), `rpBowTie`,
//   `rpZzz` (sleep Zs), `rpNotes` (music notes that fly up from a key), `rpMark` (a tick or a cross in a dark disc),
//   `rpSpeed` (speed arcs over drumming fingers).
// World frame (cm): X to his right, Y up (the cloth is Y = 0.2), Z toward him (he sits at +Z).
'use strict';

const RP = {
  sc: 1.22,
  // the wrists on the table plan: his right hand drums, his left rests (and tries at the end)
  wR: { x: 9.5, z: 21, head: -0.13, pitch: 0.02, roll: 0.0 },
  wL: { x: -16, z: 23, head: 0.15, pitch: 0.02, roll: 0.0 },
  rest: { I: [0.3, 0.64, 0.26], M: [0.31, 0.64, 0.26], R: [0.33, 0.64, 0.26], L: [0.4, 0.62, 0.26] },
  lean: { I: -0.06, M: 0.0, R: 0.045, L: 0.11 },
  thumb: [[2.85, 2.2, 0.7], [4.9, 4.2, 2.9], [6.1, 5.9, 4.6], [6.7, 7.5, 5.8]],
  cloth: 0.2, keysH: 0.75,
};
const RP_COL = { IM: '#7FE9FF', RL: '#FF9A3C', strap: '#FFD447', thread: '#9FF3FF', bad: '#FF5A6E', ok: '#4DFFB4' };
let RP_WY = null;                // the resting wrist height (solved once)

// ---------------------------------------------------------------- the hand
// lifts: {I, M, R, L} in cm (how high each fingertip is off its surface); tr: a tremble 0..1 (clumsy)
function rpHandGeo(lifts, t, tr = 0) {
  const b = {};
  for (const k of FK_ORD) {
    const a = (lifts[k] || 0) / (9.5 * RP.sc), r = RP.rest[k];
    const w = tr * 0.03 * Math.sin(t * 47 + k.charCodeAt(0));
    b[k] = [r[0] - a + w, r[1] - 0.45 * a, r[2] - 0.15 * a];
  }
  const G = s7Geo({ b, lean: RP.lean, thumb: 0, t, chunk: 1.12 });
  G.thumb.pts = RP.thumb.map((p) => p.slice());
  return G;
}
// the wrist height that rests the fingertips on the cloth (from the resting pose, once)
function rpWrist() {
  if (RP_WY !== null) return RP_WY;
  const G = rpHandGeo({}, 0), X = tpXf(1, { ...RP.wR, y: 0, sc: RP.sc });
  let lo = 1e9;
  for (const k of FK_ORD) { const F = G.f[k], p = X.toW(F.pts[3]); lo = Math.min(lo, p[1] - F.rad[3] * RP.sc * 0.92); }
  const th = X.toW(G.thumb.pts[3]);
  RP_WY = RP.cloth - lo;
  console.log(`rpWrist: wrist y ${RP_WY.toFixed(2)} cm; thumb tip y ${(th[1] + RP_WY).toFixed(2)} cm`);
  return RP_WY;
}
// a finger's height (cm) at time tt from its tap list (sorted). Between two taps closer than `span` it arcs up and back
// down (higher for a longer gap); before the first tap of a run it rises, after the last it settles.
function rpLift(tt, L, span = 0.62) {
  let i = -1;
  for (let j = 0; j < L.length; j++) { if (L[j] <= tt) i = j; else break; }
  const p = i >= 0 ? L[i] : null, n = i + 1 < L.length ? L[i + 1] : null;
  const H = (g) => clamp(g * 7.2, 1.0, 3.3);
  if (p !== null && n !== null && n - p < span) { const g = n - p, u = (tt - p) / g; return H(g) * Math.pow(Math.sin(Math.PI * u), 0.75); }
  if (n !== null && n - tt < 0.22 && (p === null || n - p >= span)) { const u = 1 - (n - tt) / 0.22; return H(0.3) * Math.pow(Math.sin(Math.PI * (0.5 + 0.5 * u)), 0.75); }
  if (p !== null && tt - p < 0.16 && (n === null || n - p >= span)) { const u = (tt - p) / 0.16; return 0.9 * Math.sin(Math.PI * u) * (1 - u); }
  return 0;
}
// how hard finger a is dragged down by finger b's tap (0..1): a pulse round each of b's landings
function rpDrag(tt, Lb) {
  let v = 0;
  for (const x of Lb) { const d = tt - x; if (d > -0.14 && d < 0.1) v = Math.max(v, Math.exp(-Math.pow((d + 0.02) / 0.06, 2))); if (x > tt + 0.2) break; }
  return v;
}
// how fresh finger k's last landing is (1 at the landing, 0 after `life` s)
function rpHit(tt, L, life = 0.22) {
  let v = 0;
  for (const x of L) { const d = tt - x; if (d >= -0.01 && d < life) v = Math.max(v, 1 - d / life); if (x > tt) break; }
  return v;
}

// ---------------------------------------------------------------- inside: the strap, the thread, the middle band
// a band between two cords (a, b) at hand-frame heights ya (on a's cord) .. yb (on b's): w = width (cm), col
function rpBand(c, g, pr, G, a, b, ya, yb, w, col, k, o = {}) {
  if (k <= 0.01) return null;
  const A = pr(fkCordAt(G, a, ya)), B = pr(fkCordAt(G, b, yb));
  const A2 = pr(fkCordAt(G, a, ya - w)), B2 = pr(fkCordAt(G, b, yb - w));
  const s = E.outBack(clamp(k), 1.8), mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const ma = mid(A, A2), mb = mid(B, B2);
  const P = [[lerp(ma[0], A[0], s), lerp(ma[1], A[1], s)], [lerp(mb[0], B[0], s), lerp(mb[1], B[1], s)], [lerp(mb[0], B2[0], s), lerp(mb[1], B2[1], s)], [lerp(ma[0], A2[0], s), lerp(ma[1], A2[1], s)]];
  const sag = (o.sag || 0) * Math.hypot(B[0] - A[0], B[1] - A[1]) * 0.12;
  paint(() => {
    c.save(); c.lineJoin = 'round';
    c.beginPath(); c.moveTo(P[0][0], P[0][1]);
    c.quadraticCurveTo((P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2 + sag, P[1][0], P[1][1]);
    c.lineTo(P[2][0], P[2][1]);
    c.quadraticCurveTo((P[2][0] + P[3][0]) / 2, (P[2][1] + P[3][1]) / 2 + sag, P[3][0], P[3][1]);
    c.closePath();
    c.fillStyle = rgba('#4A2440', 0.55 * k); c.lineWidth = 6; c.strokeStyle = rgba('#4A2440', 0.55 * k); c.stroke();
    c.fillStyle = rgba(col, 0.95 * k); c.fill();
    // fibres along the band
    c.strokeStyle = rgba('#FFFFFF', 0.45 * k); c.lineWidth = 2;
    for (let i = 1; i < 4; i++) { const u = i / 4; c.beginPath(); c.moveTo(lerp(P[0][0], P[3][0], u), lerp(P[0][1], P[3][1], u)); c.quadraticCurveTo(lerp((P[0][0] + P[1][0]) / 2, (P[3][0] + P[2][0]) / 2, u), lerp((P[0][1] + P[1][1]) / 2, (P[3][1] + P[2][1]) / 2, u) + sag, lerp(P[1][0], P[2][0], u), lerp(P[1][1], P[2][1], u)); c.stroke(); }
    c.restore();
  });
  if ((o.glow || 0) > 0.01) { const m = mid(mid(A, B), mid(A2, B2)); softDot(g, m[0], m[1], Math.hypot(B[0] - A[0], B[1] - A[1]) * 0.9, col, 0.4 * o.glow * k); }
  return { mid: mid(mid(A, B), mid(A2, B2)), A, B };
}
function rpStrap(c, g, pr, G, k, o = {}) { return rpBand(c, g, pr, G, 'R', 'L', 6.9, 5.6, 1.15, RP_COL.strap, k, o); }
function rpMidBand(c, g, pr, G, k, o = {}) { return rpBand(c, g, pr, G, 'M', 'R', 6.4, 6.0, 0.45, '#E8C9A8', k * 0.7, o); }
// the thread between index and middle: one thin wavy line that flaps
function rpThread(c, g, pr, G, k, t, o = {}) {
  if (k <= 0.01) return null;
  const A = pr(fkCordAt(G, 'I', 6.6)), B = pr(fkCordAt(G, 'M', 6.8)), n = 18, fl = o.flap || 0;
  const Q = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, x = lerp(A[0], B[0], u), y = lerp(A[1], B[1], u);
    const nx = -(B[1] - A[1]), ny = B[0] - A[0], l = Math.hypot(nx, ny) || 1;
    const wv = Math.sin(u * Math.PI) * (5 + 14 * fl) * Math.sin(u * 9 + t * 23);
    Q.push([x + nx / l * wv, y + ny / l * wv]);
  }
  const d = clamp(k);
  paint(() => {
    const m = Math.max(2, Math.round(Q.length * d));
    poly(c, Q.slice(0, m), 7, rgba('#2A1838', 0.5));
    poly(c, Q.slice(0, m), 3, rgba(RP_COL.thread, 0.95));
  });
  if ((o.glow || 0) > 0.01) softDot(g, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, 40, RP_COL.thread, 0.35 * o.glow);
  return { mid: [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], A, B };
}

// ---------------------------------------------------------------- the roll-up piano on the cloth
// 15 white keys across X (x0..x1) at depth z (front edge za .. back zb), unrolled k (from the left end), lit: {index: 0..1}
const RPK = { x0: -4, x1: 22, za: 9, zb: -3, n: 15 };
function rpPianoKeyX(i) { return lerp(RPK.x0, RPK.x1, (i + 0.5) / RPK.n); }
function rpPiano(V, k, lit = {}) {
  if (k <= 0.01) return;
  screenSpace();
  const y = RP.cloth + 0.05, x1 = lerp(RPK.x0, RPK.x1, clamp(k)), m = 1.0;
  actor(() => tpQuad(V, [[RPK.x0 - m, y, RPK.zb - m - 2.5], [x1 + m, y, RPK.zb - m - 2.5], [x1 + m, y, RPK.za + m], [RPK.x0 - m, y, RPK.za + m]], '#2A2D36'));
  paint(() => {
    const w = (RPK.x1 - RPK.x0) / RPK.n;
    for (let i = 0; i < RPK.n; i++) {
      const xa = RPK.x0 + i * w + 0.12, xb = xa + w - 0.24;
      if (xa > x1) break;
      const lk = clamp(lit[i] || 0);
      tpQuad(V, [[xa, y + 0.02, RPK.zb], [Math.min(xb, x1), y + 0.02, RPK.zb], [Math.min(xb, x1), y + 0.02, RPK.za], [xa, y + 0.02, RPK.za]], lk > 0.01 ? mixH('#F7F5EE', '#FFE27A', lk) : '#F7F5EE');
    }
    for (let i = 0; i < RPK.n - 1; i++) {
      if ([2, 6, 9, 13].includes(i)) continue;
      const xc = RPK.x0 + (i + 1) * w;
      if (xc > x1) break;
      tpQuad(V, [[xc - w * 0.3, y + 0.04, RPK.zb], [xc + w * 0.3, y + 0.04, RPK.zb], [xc + w * 0.3, y + 0.04, RPK.zb + (RPK.za - RPK.zb) * 0.58], [xc - w * 0.3, y + 0.04, RPK.zb + (RPK.za - RPK.zb) * 0.58]], '#1A1C22');
    }
    // the brand strip and a power light at the back
    tpQuad(V, [[RPK.x0, y + 0.03, RPK.zb - 2.4], [Math.min(RPK.x0 + 5, x1), y + 0.03, RPK.zb - 2.4], [Math.min(RPK.x0 + 5, x1), y + 0.03, RPK.zb - 1.2], [RPK.x0, y + 0.03, RPK.zb - 1.2]], '#FF5A6E');
  });
  if (k < 0.99) {   // the roll at the moving end
    const q0 = fpP(V, [x1 + 0.6, y + 0.8, RPK.zb - 3.3]), q1 = fpP(V, [x1 + 0.6, y + 0.8, RPK.za + 1]);
    actor(() => line(ctx, q0[0], q0[1], q1[0], q1[1], Math.max(8, 1.8 * q0[2]), '#3A3E4A'));
  }
}

// ---------------------------------------------------------------- small props and marks (screen space)
// a red bow tie at (x, y), s px per unit (about 100 units wide), k 0..1 (pops on), spin (rad)
function rpBowTie(x, y, s, k, spin = 0) {
  if (k <= 0.01) return;
  const sc = E.outBack(clamp(k), 2.6) * s;
  screenSpace(); ctx.save(); ctx.translate(x, y); ctx.rotate(spin); ctx.scale(sc, sc);
  actor(() => {
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-50, -26); ctx.quadraticCurveTo(-58, 0, -50, 26); ctx.closePath(); ctx.fillStyle = '#E8384F'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(50, -26); ctx.quadraticCurveTo(58, 0, 50, 26); ctx.closePath(); ctx.fill();
    rrect(ctx, -12, -14, 24, 28, 7); ctx.fillStyle = '#C8203A'; ctx.fill();
  });
  paint(() => {
    ctx.fillStyle = rgba('#FFFFFF', 0.35);
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 32, -10, 9, 4, sd * 0.4, 0, 7); ctx.fill(); }
    for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) circle(ctx, sd * (22 + i * 9), 8 - i * 6, 2.6, rgba('#FFFFFF', 0.85));
  });
  ctx.restore();
}
// sleep Zs rising from (x, y): s scale, k 0..1
function rpZzz(x, y, s, k, t) {
  if (k <= 0.01) return;
  screenSpace();
  for (let i = 0; i < 3; i++) {
    const u = ((t * 0.55 + i / 3) % 1), a = k * Math.sin(Math.PI * u);
    if (a < 0.02) continue;
    ctx.save(); ctx.translate(x - u * 46 * s + 10 * s * Math.sin(u * 6 + i), y - u * 110 * s); ctx.rotate(0.2);
    ctx.font = `900 ${Math.round((28 + 26 * u) * s)}px Montserrat`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 7 * s; ctx.strokeStyle = rgba('#141428', 0.8 * a); ctx.strokeText('Z', 0, 0);
    ctx.fillStyle = rgba('#FFFFFF', a); ctx.fillText('Z', 0, 0);
    ctx.restore();
  }
}
// music notes flying up from (x, y): the k-th note was born `age` s ago
function rpNote(x, y, s, age, col, seed) {
  if (age < 0 || age > 0.9) return;
  const u = age / 0.9, a = Math.sin(Math.PI * Math.min(1, u * 1.3));
  screenSpace(); ctx.save(); ctx.translate(x + 30 * s * Math.sin(seed * 3.1 + u * 4), y - 160 * s * u); ctx.rotate(0.2 * Math.sin(seed + u * 5)); ctx.scale(s, s);
  paint(() => {
    ctx.fillStyle = rgba('#141428', 0.75 * a); ctx.beginPath(); ctx.ellipse(1, 3, 15, 11, -0.4, 0, 7); ctx.fill();
    ctx.fillStyle = rgba(col, a); ctx.beginPath(); ctx.ellipse(0, 0, 13, 9.5, -0.4, 0, 7); ctx.fill();
    ctx.fillRect(9, -44, 5, 44);
    ctx.beginPath(); ctx.moveTo(14, -44); ctx.quadraticCurveTo(30, -34, 26, -16); ctx.lineWidth = 5; ctx.strokeStyle = rgba(col, a); ctx.stroke();
  });
  ctx.restore();
}
// a big tick (ok) or cross (not ok) in a dark disc (screen space)
function rpMark(x, y, r, k, ok) {
  if (k <= 0.01) return;
  const s = E.outBack(clamp(k), 2.4) * Math.max(26, r);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(x, y); ctx.scale(s / 40, s / 40);
  circle(ctx, 0, 0, 40, '#141428'); ctx.lineWidth = 6; ctx.strokeStyle = ok ? RP_COL.ok : RP_COL.bad; ctx.beginPath(); ctx.arc(0, 0, 40, 0, 7); ctx.stroke();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 11; ctx.strokeStyle = ok ? RP_COL.ok : RP_COL.bad;
  ctx.beginPath();
  if (ok) { ctx.moveTo(-17, 2); ctx.lineTo(-5, 15); ctx.lineTo(19, -14); } else { ctx.moveTo(-15, -15); ctx.lineTo(15, 15); ctx.moveTo(15, -15); ctx.lineTo(-15, 15); }
  ctx.stroke(); ctx.restore();
}
// speed arcs over a point (screen space), k 0..1
function rpSpeed(x, y, r, k, t) {
  if (k <= 0.01) return;
  paint(() => {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const rr = r + i * r * 0.28, j = 0.06 * Math.sin(t * 30 + i);
      ctx.beginPath(); ctx.arc(x, y, rr, Math.PI * (1.18 + j), Math.PI * (1.82 + j)); ctx.lineWidth = 7 - i * 1.5; ctx.strokeStyle = rgba('#FFFFFF', (0.75 - i * 0.2) * k); ctx.stroke();
    }
    ctx.restore();
  });
}
// a down arrow from a label to a point (screen space)
function rpArrowDown(x, y0, y1, k, col) {
  if (k <= 0.01) return;
  const y = lerp(y0, y1, E.outCubic(clamp(k)));
  paint(() => {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [col2, w] of [['#141428', 18], [col, 10]]) {
      ctx.strokeStyle = col2; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y); ctx.moveTo(x - 22, y - 22); ctx.lineTo(x, y); ctx.lineTo(x + 22, y - 22); ctx.stroke();
    }
    ctx.restore();
  });
}
