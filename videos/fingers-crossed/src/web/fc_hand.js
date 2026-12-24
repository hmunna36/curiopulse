// fc_hand.js — Can You Cross Your RING Finger Over the Middle? 🤞 (25 Dec 2026). Loaded after fist3d.js and bwhand.js.
// What is new here (borrow it):
// - `fcGeo`: fist3d's hand whose fingers can CROSS: every joint of every finger set by hand (`b`), a sideways lean and a
//   bend to the side at each joint (`lean`, `tw`); `fcCross(P, over, under, u)` lays one finger over its neighbour (u 0..1,
//   it lifts on the way: over goes up, under ducks); `fcTry` is the try that fails (climb, slip);
// - `fcDraw`: the hand with PAINTED nails (pointer pink, middle blue, ring yellow, pinky violet) that wear doodle faces
//   (`FC_FACES`, `fcFace`: thumb-pinky-twist's moods, plus `shades`: sunglasses that slide down), a gold ring on the ring finger;
// - `fcInside`: the hand and forearm as glass with bones, the four little muscles between the hand bones (`fire`: they flash and
//   swell) and the nerve from the elbow to them (`pulse`: a light that runs along it either way);
// - `fcCar`: an old brass elevator car round one or two fingertips (header sign, up / down lamps, buttons, velvet), `fcShaft`,
//   `fcRope` (a velvet rope on two posts), `fcPuff`.
// Hand frame (fist3d.js): origin = the middle of the wrist, +y toward the fingers, +x toward the thumb, +z out of the palm.
// Seen from yaw PI it is the back of his right hand, thumb on the left; pitch -0.9 is his own view of it, palm down.
'use strict';

const FCC = {
  nail: { I: '#FF7FC4', M: '#59DCFF', R: '#FFD238', L: '#BC9BFF' },
  nailDk: { I: '#C43C86', M: '#1C8FBF', R: '#C48A06', L: '#7A55CC' },
  ink: '#1A1430', gold: '#F4B92E', goldHi: '#FFE9A6', goldDk: '#5E3606', velvet: '#C2264F', velvetDk: '#8A1238', velvetHi: '#E8507A',
  pink: '#D43C94', pinkDk: '#8E1C66', bone: '#FFF4DE', boneDk: '#C9A58C', mus: '#E8586E', musHot: '#FFE07A', nerve: '#FFE14A', nerveHot: '#FFFBD0',
};
const FC_LEAN = { I: -0.07, M: 0.0, R: 0.05, L: 0.13 };
const FC_P = {
  straight: [0.03, 0.08, 0.05], relax: [0.18, 0.28, 0.16], fold: [1.4, 1.62, 0.95], half: [0.7, 0.9, 0.5],
  over: [-0.2, 0.36, 0.24], under: [0.26, 0.2, 0.12], high: [-0.36, 0.12, 0.06], low: [0.42, 0.16, 0.08],
};
const fcMix3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const fcAdd = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
const fcCross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const fcNorm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

// a pose: {b: {k: [knuckle, middle, end]}, lean: {k}, tw: {k: [at the middle joint, at the end joint]}}
function fcPose(b = {}) {
  const P = { b: {}, lean: {}, tw: {} };
  for (const k of FK_ORD) { P.b[k] = (b[k] || FC_P.straight).slice(); P.lean[k] = FC_LEAN[k]; P.tw[k] = [0, 0]; }
  return P;
}
function fcPoseMix(A, B, u) {
  const P = { b: {}, lean: {}, tw: {} };
  for (const k of FK_ORD) { P.b[k] = fcMix3(A.b[k], B.b[k], u); P.lean[k] = lerp(A.lean[k], B.lean[k], u); P.tw[k] = [lerp(A.tw[k][0], B.tw[k][0], u), lerp(A.tw[k][1], B.tw[k][1], u)]; }
  return P;
}
// finger `ov` laid over its thumb-side neighbour `un`: u 0 (side by side) .. 1 (crossed). It lifts first, then comes across
function fcCross(P, ov, un, u) {
  if (u <= 0.001) return P;
  const lift = Math.sin(Math.PI * clamp(u)) * 0.2;
  P.b[ov] = fcMix3(P.b[ov], FC_P.over, clamp(u * 1.25)); P.b[ov][0] -= lift;
  P.b[un] = fcMix3(P.b[un], FC_P.under, clamp(u * 1.1));
  P.lean[ov] = lerp(P.lean[ov], -0.37, u); P.tw[ov] = [lerp(P.tw[ov][0], 0.03, u), lerp(P.tw[ov][1], 0.08, u)];
  P.lean[un] = lerp(P.lean[un], 0.29, u); P.tw[un] = [lerp(P.tw[un][0], 0.02, u), 0];
  return P;
}
// the try that fails: `c` 0..1 how far it has climbed onto its neighbour (it never gets past 0.55), pushing it along; the
// pinky is dragged up behind it
function fcTry(P, ov, un, c) {
  if (c <= 0.001) return P;
  P.b[ov] = fcMix3(P.b[ov], [-0.26, 0.3, 0.2], c); P.lean[ov] = lerp(P.lean[ov], -0.15, c); P.tw[ov] = [lerp(0, -0.03, c), lerp(0, 0.04, c)];
  P.b[un] = fcMix3(P.b[un], [-0.16, 0.16, 0.1], c); P.lean[un] = lerp(P.lean[un], -0.13, c); P.tw[un] = [lerp(0, -0.03, c), 0];   // the neighbour comes UP with it
  if (ov === 'R') { P.b.L = fcMix3(P.b.L, [-0.08, 0.5, 0.36], c); P.lean.L = lerp(P.lean.L, -0.02, c); P.lean.I = lerp(P.lean.I, -0.14, c); }
  return P;
}
// A: a pose (b, lean, tw) + {t, tremble: {k: 0..1}, thumb: 0 (out) .. 1 (over the folded ring and little fingers), chunk}
function fcGeo(A = {}) {
  const t = A.t || 0, G = { f: {} }, TR = A.tremble || {}, ch = A.chunk || 1.14;
  for (const k of FK_ORD) {
    const F = FK_F[k], b = A.b[k], tr = TR[k] || 0, tw = (A.tw && A.tw[k]) || [0, 0];
    const shk = tr * (0.06 * vnoise(t * 31 + F.x * 3, 3) + 0.035 * vnoise(t * 57, 7));
    let lean = (A.lean && A.lean[k] !== undefined ? A.lean[k] : FC_LEAN[k]) + shk * 0.5, th = 0;
    const r = F.r * ch, rad = [r, r * 0.95, r * 0.89, r * 0.8], pts = [[F.x, F.y, 0]], dirs = [];
    let p = pts[0];
    for (let i = 0; i < 3; i++) {
      th += b[i] + shk * (i === 1 ? 1 : 0.5); if (i) lean += tw[i - 1];
      const ct = Math.cos(th), sn = Math.sin(th), sl = Math.sin(lean), cl = Math.cos(lean);
      const d = [-sl * ct, cl * ct, sn], n = [-sl * sn, cl * sn, -ct];         // along the bone; out of its back
      dirs.push({ d, th, n });
      p = [p[0] + d[0] * F.len[i], p[1] + d[1] * F.len[i], p[2] + d[2] * F.len[i]];
      pts.push(p);
    }
    G.f[k] = { pts, rad, dirs, lift: 1 };
  }
  const out = [[2.85, 2.2, 0.7], [4.7, 4.6, 1.6], [5.9, 6.6, 2.0], [6.6, 8.3, 2.2]], hold = [[2.85, 2.2, 0.7], [3.6, 4.7, 2.9], [2.0, 6.3, 4.6], [-0.1, 6.9, 5.2]];
  const tk = E.inOutSine(clamp(A.thumb || 0));
  G.thumb = { pts: out.map((p, i) => fkLerp(p, hold[i], tk)), rad: [1.36, 1.14, 1.02, 0.86] };
  return G;
}
// a point on finger k: segment i, u along it, s radii out of its back (negative: its pad side)
function fcPt(G, k, i, u, s = 1) {
  const F = G.f[k], p = fkLerp(F.pts[i], F.pts[i + 1], u), r = lerp(F.rad[i], F.rad[i + 1], u) * s;
  return fcAdd(p, F.dirs[i].n, r);
}
const fcNailCen = (G, k) => fcPt(G, k, 2, 0.6, 0.94);

// ---------------------------------------------------------------- the nails' faces
const FC_FACES = {
  calm: { eye: 0.95, lid: 0.3, pup: 1, brow: 0.1, mouth: 'smile', mo: 0.35 },
  asleep: { eye: 1, lid: 1, blink: 1, pup: 1, brow: 0, mouth: 'flat', mo: 0.2 },
  stare: { eye: 1.3, lid: 0, pup: 0.62, brow: 0.85, mouth: 'flat', mo: 0.2 },
  caught: { eye: 1.25, lid: 0, pup: 0.6, brow: 0.6, mouth: 'o', mo: 0.5 },
  grin: { eye: 1, lid: 0.35, pup: 1, brow: 0.5, mouth: 'grin', mo: 1 },
  strain: { eye: 1, squeeze: 1, brow: -0.9, mouth: 'grit', mo: 1, sweat: 1 },
  dizzy: { eye: 1, spiral: 1, brow: 0.5, mouth: 'wavy', mo: 0.6 },
  proud: { eye: 1, lid: 0.4, pup: 1, brow: 0.6, mouth: 'smile', mo: 0.8 },
  offended: { eye: 1.05, lid: 0.18, pup: 0.85, brow: -0.2, skew: 1, mouth: 'frown', mo: 0.5 },
  annoyed: { eye: 1, lid: 0.45, pup: 0.9, brow: -0.6, mouth: 'flat', mo: 0.2 },
  eager: { eye: 1.3, lid: 0, pup: 1.12, brow: 0.9, mouth: 'open', mo: 1 },
  determined: { eye: 1, lid: 0.22, pup: 0.9, brow: -0.7, mouth: 'flat', mo: 0.3 },
  cool: { eye: 1, lid: 0.3, pup: 0.95, brow: 0.7, mouth: 'smile', mo: 0.6, skew: 0.8 },
};
function fcFaceMix(a, b, k) {
  if (k <= 0) return a; if (k >= 1) return Object.assign({}, b);
  const o = {};
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const va = a[key], vb = b[key];
    if (typeof va === 'number' || typeof vb === 'number') o[key] = lerp(va || 0, vb || 0, k);
    else o[key] = k < 0.5 ? (va === undefined ? vb : va) : (vb === undefined ? va : vb);
  }
  return o;
}
// units: 1 = about the nail's half length; x across, y from the nail's tip (-) to its root (+)
function fcFace(c, m, t, lidCol) {
  const ink = FCC.ink;
  c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = ink; c.fillStyle = ink;
  const eo = clamp(m.eye === undefined ? 1 : m.eye, 0.2, 1.5), lid = clamp(Math.max(m.lid || 0, m.blink || 0));
  const lx = clamp(m.lx || 0, -1, 1), ly = clamp(m.ly || 0, -1, 1);
  for (const sd of [-1, 1]) {
    const ex = sd * 0.225, ey = -0.13;
    c.lineWidth = 0.055;
    if ((m.squeeze || 0) > 0.5) { c.beginPath(); c.moveTo(ex + sd * 0.095, ey - 0.095); c.lineTo(ex - sd * 0.07, ey); c.lineTo(ex + sd * 0.095, ey + 0.095); c.stroke(); }
    else if ((m.spiral || 0) > 0.5) {
      c.beginPath(); c.lineWidth = 0.036;
      for (let i = 0; i <= 30; i++) { const u = i / 30, a = u * Math.PI * 3.6 + t * 9 * sd, r = 0.02 + 0.14 * u, px = ex + Math.cos(a) * r, py = ey + Math.sin(a) * r; i ? c.lineTo(px, py) : c.moveTo(px, py); }
      c.stroke();
    } else if ((m.wink || 0) > 0.5 && sd > 0) { c.beginPath(); c.moveTo(ex - 0.13, ey + 0.05); c.quadraticCurveTo(ex, ey - 0.09, ex + 0.13, ey + 0.05); c.lineWidth = 0.07; c.stroke(); }
    else if (lid > 0.92) { c.beginPath(); c.moveTo(ex - 0.12, ey); c.quadraticCurveTo(ex, ey + 0.1, ex + 0.12, ey); c.stroke(); }
    else {
      const rx = 0.14 + 0.02 * (eo - 1), ry = 0.165 * eo;
      ellipse(c, ex, ey, rx, ry, '#FFFFFF');
      c.save(); c.beginPath(); c.ellipse(ex, ey, rx, ry, 0, 0, 7); c.clip();
      const pr = 0.074 * (m.pup === undefined ? 1 : m.pup);
      circle(c, ex + lx * (rx - pr) * 0.9, ey + ly * (ry - pr) * 0.85, pr, ink);
      circle(c, ex + lx * (rx - pr) * 0.9 - pr * 0.35, ey + ly * (ry - pr) * 0.85 - pr * 0.4, pr * 0.32, '#FFFFFF');
      if (lid > 0.01) { c.fillStyle = lidCol; c.fillRect(ex - rx - 0.01, ey - ry - 0.01, 2 * rx + 0.02, (2 * ry + 0.02) * lid); }
      c.restore();
      c.beginPath(); c.ellipse(ex, ey, rx, ry, 0, 0, 7); c.lineWidth = 0.045; c.stroke();
      if (lid > 0.01) { const yl = ey - ry + 2 * ry * lid; c.beginPath(); c.moveTo(ex - rx * 0.98, yl); c.lineTo(ex + rx * 0.98, yl); c.lineWidth = 0.055; c.stroke(); }
    }
    const br = m.brow || 0, sk = (m.skew || 0) * sd, by = ey - 0.235 - 0.08 * Math.max(0, br) * eo + 0.02 * Math.max(0, -br) - 0.08 * sk;
    const inner = by + 0.085 * Math.max(0, -br) - 0.035 * Math.max(0, br) + 0.03 * sk;
    if (!((m.flip || 0) > 0.3)) { c.beginPath(); c.moveTo(ex + sd * 0.13, by); c.lineTo(ex - sd * 0.11, inner); c.lineWidth = 0.06; c.stroke(); }
  }
  const mo = clamp(m.mo === undefined ? 0.4 : m.mo), my = 0.27;
  c.lineWidth = 0.055;
  switch (m.mouth || 'smile') {
    case 'smile': c.beginPath(); c.moveTo(-0.18, my - 0.02); c.quadraticCurveTo(0, my + 0.1 + 0.12 * mo, 0.18, my - 0.02); c.stroke(); break;
    case 'flat': c.beginPath(); c.moveTo(-0.14, my + 0.03); c.lineTo(0.14, my + 0.03); c.stroke(); break;
    case 'o': ellipse(c, 0, my + 0.05, 0.06 + 0.035 * mo, 0.04 + 0.08 * mo, ink); break;
    case 'grin': case 'open': {
      const w = m.mouth === 'grin' ? 0.3 : 0.23, d = m.mouth === 'grin' ? 0.3 : 0.38;
      c.beginPath(); c.moveTo(-w, my - 0.05); c.quadraticCurveTo(0, my - 0.02, w, my - 0.05); c.quadraticCurveTo(w * 0.6, my + d * (0.5 + 0.5 * mo), 0, my + d * (0.55 + 0.45 * mo)); c.quadraticCurveTo(-w * 0.6, my + d * (0.5 + 0.5 * mo), -w, my - 0.05); c.closePath();
      c.fillStyle = ink; c.fill(); c.save(); c.clip();
      if (m.mouth === 'grin') { c.fillStyle = '#FFFFFF'; c.fillRect(-w, my - 0.08, 2 * w, 0.11); } else ellipse(c, 0, my + d * 0.85, 0.12, 0.08, '#F06A78');
      c.restore(); break;
    }
    case 'grit': {
      rrect(c, -0.21, my - 0.04, 0.42, 0.16, 0.05); c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = 0.045; c.stroke();
      c.beginPath(); c.moveTo(-0.21, my + 0.04); c.lineTo(0.21, my + 0.04); for (const x of [-0.1, 0, 0.1]) { c.moveTo(x, my - 0.04); c.lineTo(x, my + 0.12); } c.lineWidth = 0.03; c.stroke(); break;
    }
    case 'wavy': c.beginPath(); for (let i = 0; i <= 8; i++) { const x = -0.2 + i * 0.05, y = my + 0.04 + (i % 2 ? -0.035 : 0.035); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); break;
    case 'frown': c.beginPath(); c.moveTo(-0.15, my + 0.11); c.quadraticCurveTo(0, my - 0.06 - 0.05 * mo, 0.15, my + 0.11); c.stroke(); break;
  }
  if ((m.shades || 0) > 0.01) {                                   // sunglasses: 1 = on, 0.4 = slid down its nose
    const s = clamp(m.shades), y = -0.12 - 0.5 * clamp(m.flip || 0);                    // flip 0..1: pushed up onto its forehead
    c.save(); c.translate(0, y); c.rotate(0.04); c.scale(1, 1 - 0.18 * clamp(m.flip || 0)); if (s < 1) c.globalAlpha *= s;
    line(c, -0.52, -0.07, 0.52, -0.07, 0.085, '#0C0A18');
    for (const sd of [-1, 1]) { rrect(c, sd * 0.25 - 0.215, -0.12, 0.43, 0.29, 0.11); c.fillStyle = '#0C0A18'; c.fill(); c.beginPath(); c.moveTo(sd * 0.235 - 0.1, 0.08); c.lineTo(sd * 0.235 + 0.02, -0.06); c.lineWidth = 0.045; c.strokeStyle = 'rgba(255,255,255,0.75)'; c.stroke(); }
    c.restore();
  }
  if ((m.sweat || 0) > 0.01) {
    c.save(); c.globalAlpha *= clamp(m.sweat); const sy = -0.36 + 0.06 * ((t * 1.3) % 1);
    c.beginPath(); c.moveTo(0.44, sy - 0.12); c.quadraticCurveTo(0.52, sy, 0.44, sy + 0.05); c.quadraticCurveTo(0.36, sy, 0.44, sy - 0.12); c.fillStyle = '#9FE6FF'; c.fill(); c.lineWidth = 0.028; c.strokeStyle = ink; c.stroke(); c.restore();
  }
}
// one painted nail with its face. o: {mood, look: [x, y] on screen}
function fcNail(c, pr, G, k, o = {}) {
  const F = G.f[k], D = F.dirs[2], a = D.d, n = D.n, b = fcNorm(fcCross3(n, a)), cen = fcNailCen(G, k), f = fkFacing(pr, cen, n);
  if (f < 0.012) return;
  const z = F.rad[3] / 0.82, L = 0.98 * z, Wd = 0.76 * z;
  const pts = (s) => {
    const P = [];
    for (let i = 0; i < 30; i++) {
      const th = (i / 30) * Math.PI * 2, ca = Math.cos(th), sa = Math.sin(th), al = L * s * (ca > 0 ? ca : -Math.pow(Math.abs(ca), 0.55) * 0.9), ac = Wd * s * sa * (ca > 0 ? 1 : 0.94);
      P.push(pr(fcAdd(fcAdd(fcAdd(cen, a, al), b, ac), n, -0.2 * z * (ac * ac) / (Wd * Wd))));
    }
    return P;
  };
  const path = (Q) => { c.beginPath(); Q.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); };
  const P = pts(1), q0 = pr(cen);
  paint(() => {
    c.save();
    path(P); c.fillStyle = FCC.nail[k]; c.fill();
    const qa = pr(fcAdd(cen, a)), qb = pr(fcAdd(cen, b));
    let ex = [qb[0] - q0[0], qb[1] - q0[1]]; const ey = [q0[0] - qa[0], q0[1] - qa[1]];
    if (ex[0] * ey[1] - ex[1] * ey[0] < 0) ex = [-ex[0], -ex[1]];
    c.save(); path(P); c.clip();
    c.transform(ex[0], ex[1], ey[0], ey[1], q0[0], q0[1]); c.scale(z, z);
    ellipse(c, -0.42, -0.45, 0.13, 0.3, 'rgba(255,255,255,0.55)', 0.3);                     // the varnish's shine
    if (o.mood && f > 0.05) {
      const m = Object.assign({}, o.mood);
      if (o.look) {
        const dx = o.look[0] - q0[0], dy = o.look[1] - q0[1], det = ex[0] * ey[1] - ex[1] * ey[0];
        if (Math.abs(det) > 1e-6) { let u = (dx * ey[1] - dy * ey[0]) / det, v = (ex[0] * dy - ex[1] * dx) / det; const l = Math.hypot(u, v) || 1; m.lx = u / l; m.ly = v / l; }
      }
      c.globalAlpha = clamp((f - 0.05) * 6); c.translate(0, 0.02); c.scale(1.14, 1.14);
      fcFace(c, m, o.t || 0, FCC.nail[k]);
    }
    c.restore();
    path(P); c.lineWidth = Math.max(1.6, q0[2] * 0.055); c.strokeStyle = FCC.nailDk[k]; c.stroke();
    c.restore();
  });
}
// a gold ring round the ring finger's first bone (the half that faces us), with a small stone
function fcRingBand(c, pr, G, k = 'R', u = 0.5) {
  const F = G.f[k], p = fkLerp(F.pts[0], F.pts[1], u), D = F.dirs[0], r = lerp(F.rad[0], F.rad[1], u) * 0.98, sd = fcNorm(fcCross3(D.n, D.d)), cp = pr(p), w = Math.max(5, 0.27 * cp[2]);
  const ring = []; for (let i = 0; i <= 36; i++) { const a = (i / 36) * Math.PI * 2; ring.push(pr(fcAdd(fcAdd(p, D.n, Math.cos(a) * r), sd, Math.sin(a) * r))); }
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (const [col, ww] of [[FCC.goldDk, w * 1.45], [FCC.gold, w]]) {
    c.strokeStyle = col; c.lineWidth = ww; c.beginPath(); let pen = false;
    for (let i = 0; i < 36; i++) { const a = ring[i], b = ring[i + 1]; if ((a[3] + b[3]) / 2 > cp[3]) { pen = false; continue; } if (!pen) { c.moveTo(a[0], a[1]); pen = true; } c.lineTo(b[0], b[1]); }
    c.stroke();
  }
  const s = pr(fcAdd(p, D.n, r + 0.1));
  if (s[3] < cp[3]) paint(() => { circle(c, s[0], s[1], w * 0.82, FCC.goldDk); circle(c, s[0], s[1], w * 0.62, '#FF4D6A'); circle(c, s[0] - w * 0.18, s[1] - w * 0.2, w * 0.18, '#FFFFFF'); });
}

// ---------------------------------------------------------------- the drawing
// pr = the hand's projector, P2 = bwProj(...). o: {faces: {k: mood}, look: {k: [x, y]}, t, noArm, ring (default true), items}
// the hand's shape cut out of the glow layer: light behind it never blooms through the fingers
function fcCut(P2, G, o = {}) {
  gctx.save(); gctx.setTransform(0.5, 0, 0, 0.5, 0, 0); gctx.globalCompositeOperation = 'destination-out'; fcDraw(gctx, P2, G, { ...o, faces: {}, items: null, cut: true }); gctx.restore();
}
function fcDraw(c, P2, G, o = {}) {
  if (!o.cut && c === ctx) fcCut(P2, G, { noArm: o.noArm, ring: o.ring });
  const pr = P2.ph, items = o.noArm ? [] : bwArmItems(c, P2, { armCol: FKC.arm });
  const add = (z, fn) => items.push({ z, fn });
  const PPp = fkPalmPts().map(pr), pz = pr([0.2, 5.2, 0])[3];
  add(pz, () => { c.fillStyle = FKC.palm; fkSmooth(c, fkHull(PPp.map((q) => [q[0], q[1]]))); c.fill(); });
  const pf = fkFacing(pr, [0.3, 5, 1.3], [0, 0, 1]);
  add(pz - 0.05, () => paint(() => {
    if (pf < -0.05) {                                                           // the back of the hand: knuckles, cords under the skin
      const a = clamp(-pf * 3);
      for (const k of FK_ORD) {
        const F = FK_F[k], q = pr([F.x, F.y - 0.1, -1.0]);
        ellipse(c, q[0], q[1], F.r * q[2] * 0.62, F.r * q[2] * 0.4, rgba('#FFE2CE', 0.45 * a));
        c.beginPath(); c.arc(q[0], q[1] - F.r * q[2] * 0.1, F.r * q[2] * 0.5, 0.25 * Math.PI, 0.75 * Math.PI); c.lineWidth = Math.max(1.5, q[2] * 0.06); c.strokeStyle = rgba('#B36A4E', 0.35 * a); c.stroke();
        const a0 = pr([F.x * 0.35, 1.2, -1.3]), m = pr([F.x * 0.7, 5.0, -1.4]), b = pr([F.x, F.y - 0.9, -1.25]);
        c.beginPath(); c.moveTo(a0[0], a0[1]); c.quadraticCurveTo(m[0], m[1], b[0], b[1]); c.lineWidth = Math.max(2, m[2] * 0.2); c.strokeStyle = rgba('#FFE8D6', 0.28 * a); c.lineCap = 'round'; c.stroke();
      }
    } else if (pf > 0.05) {
      const a = clamp(pf * 3);
      const cr = (P, w) => { const Q = P.map(pr); c.beginPath(); c.moveTo(Q[0][0], Q[0][1]); for (let i = 1; i < Q.length; i++) c.lineTo(Q[i][0], Q[i][1]); c.lineWidth = Math.max(1.5, Q[0][2] * w); c.strokeStyle = rgba('#B36A4E', 0.5 * a); c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); };
      cr([[3.2, 3.4, 1.5], [2.4, 4.9, 1.45], [1.2, 6.2, 1.4]], 0.06); cr([[3.6, 6.4, 1.3], [1.4, 6.7, 1.4], [-0.6, 6.3, 1.45]], 0.05); cr([[-3.6, 6.9, 1.2], [-1.6, 7.4, 1.35], [0.4, 7.7, 1.35]], 0.05);
    }
  }));
  const T = G.thumb, Tp = T.pts.map(pr);
  for (let i = 0; i < 3; i++) add((Tp[i][3] + Tp[i + 1][3]) / 2 - 0.05 * i, () => fkCap(c, Tp[i], Tp[i + 1], T.rad[i] * Tp[i][2], T.rad[i + 1] * Tp[i + 1][2], FKC.thumb));
  { const np = fkLerp(T.pts[2], T.pts[3], 0.62), dn = fcNorm(fcAdd(T.pts[3], T.pts[2], -1)), nrm = fcNorm([dn[1] * 0.85, -dn[0] * 0.85, -0.5]), f = fkFacing(pr, np, nrm);
    if (f > 0.02) add(Tp[3][3] - 0.25, () => paint(() => { const q = pr(fcAdd(np, nrm, 0.78)), a2 = pr(T.pts[2]), b2 = pr(T.pts[3]), an = Math.atan2(b2[1] - a2[1], b2[0] - a2[0]); ellipse(c, q[0], q[1], 0.66 * q[2], 0.54 * q[2] * clamp(f * 3), FKC.nailEdge, an); ellipse(c, q[0], q[1], 0.54 * q[2], 0.43 * q[2] * clamp(f * 3), FKC.nail, an); })); }
  for (const k of FK_ORD) {
    const F = G.f[k], Pp = F.pts.map(pr), col = FK_F[k].col, bias = (o.bias && o.bias[k]) || 0, gz = (Pp[0][3] + Pp[1][3] + Pp[2][3] + Pp[3][3]) / 4 + bias;   // gz: its place as one thing (o.edge)
    if (o.edge) add(gz, () => { for (const [cc, g] of [['#B4694A', o.edge], [col, 0]]) for (let i = 0; i < 3; i++) fkCap(c, Pp[i], Pp[i + 1], F.rad[i] * Pp[i][2] + g, F.rad[i + 1] * Pp[i + 1][2] + g, cc); });
    else for (let i = 0; i < 3; i++) add((Pp[i][3] + Pp[i + 1][3]) / 2 + bias, () => fkCap(c, Pp[i], Pp[i + 1], F.rad[i] * Pp[i][2], F.rad[i + 1] * Pp[i + 1][2], col));
    for (let i = 1; i <= 2; i++) {                                              // the creases over the two outer joints
      const nn = fcNorm(fcAdd(F.dirs[i - 1].n, F.dirs[i].n)), f2 = fkFacing(pr, F.pts[i], nn); if (f2 < 0.02) continue;
      add(o.edge ? gz - 0.01 : Pp[i][3] - 0.03 + bias, () => paint(() => {
        const q = pr(fcPt(G, k, i - 1, 0.98, 0.96)), d0 = pr(F.pts[i - 1]), d1 = pr(F.pts[i]), an = Math.atan2(d1[1] - d0[1], d1[0] - d0[0]) + Math.PI / 2, w = F.rad[i] * q[2] * 0.44, ox = Math.cos(an - Math.PI / 2) * q[2] * 0.2, oy = Math.sin(an - Math.PI / 2) * q[2] * 0.2;
        c.strokeStyle = FKC.crease; c.lineWidth = Math.max(1.5, q[2] * 0.07); c.lineCap = 'round';
        for (const s of [-0.5, 0.6]) { c.beginPath(); c.moveTo(q[0] - Math.cos(an) * w + ox * s, q[1] - Math.sin(an) * w + oy * s); c.lineTo(q[0] + Math.cos(an) * w + ox * s, q[1] + Math.sin(an) * w + oy * s); c.stroke(); }
      }));
    }
    add(o.edge ? gz - 0.02 : (Pp[2][3] + Pp[3][3]) / 2 - 0.04 + bias, () => fcNail(c, pr, G, k, { mood: o.faces && o.faces[k], look: o.look && o.look[k], t: o.t }));
  }
  if (o.ring !== false) { const F = G.f.R, z = o.edge ? F.pts.map(pr).reduce((m, q) => m + q[3], 0) / 4 : (pr(F.pts[0])[3] + pr(F.pts[1])[3]) / 2; add(z - 0.06 + ((o.bias && o.bias.R) || 0), () => fcRingBand(c, pr, G)); }
  if (o.items) for (const it of o.items) items.push(it);
  items.sort((a, b) => b.z - a.z);
  for (const it of items) it.fn();
}

// ---------------------------------------------------------------- inside: glass, bones, the little muscles, the nerve
const FC_MC = { I: [1.5, 1.7, -0.1], M: [0.5, 1.8, -0.15], R: [-0.5, 1.7, -0.1], L: [-1.35, 1.5, 0.0] };       // where each hand bone starts
// the four muscles between the hand bones: [bone on one side, bone on the other]
const FC_IO = [['T', 'I'], ['I', 'M'], ['M', 'R'], ['R', 'L']];
function fcGapPt(G, a, b, u) {
  const at = (k) => (k === 'T' ? fkLerp(G.thumb.pts[0], G.thumb.pts[1], u * 0.95) : fkLerp(FC_MC[k], [FK_F[k].x, FK_F[k].y - 0.5, 0], u));
  return fkLerp(at(a), at(b), a === 'T' ? 0.62 : 0.5);
}
// the nerve's path from the elbow (s 0) to the hand (s 1): points in the arm / hand frame
function fcNervePts(L) {
  return [[-2.6, -L, -1.0], [-2.75, -L * 0.86, -0.4], [-2.55, -L * 0.6, 0.5], [-2.35, -L * 0.3, 0.9], [-2.1, -1.0, 1.1], [-1.95, 1.2, 1.1], [-1.5, 2.7, 1.0]];
}
function fcNerveArc() { return [[-1.5, 2.7, 1.0], [-0.6, 3.5, 0.9], [0.8, 3.75, 0.85], [2.2, 3.6, 0.9], [2.9, 3.9, 0.9]]; }
const fcGC = mkCanvas(W, H), fcGx = fcGC.getContext('2d', CP_CTX2D);
function fcGlass(c, P2, G, k, extra) {
  const x = tctx, col = '#8E4A86'; x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, W, H); x.fillStyle = col;
  fkSmooth(x, bwArmOutline(P2.pa, 0)); x.fill(); fkSmooth(x, bwJointOutline(P2)); x.fill(); fkSmooth(x, fkHull(fkPalmPts().map(P2.ph).map((q) => [q[0], q[1]]))); x.fill();
  const T = G.thumb, Tp = T.pts.map(P2.ph); for (let i = 0; i < 3; i++) fkCap(x, Tp[i], Tp[i + 1], T.rad[i] * Tp[i][2], T.rad[i + 1] * Tp[i + 1][2], col);
  for (const kk of FK_ORD) { const F = G.f[kk], Q = F.pts.map(P2.ph); for (let i = 0; i < 3; i++) fkCap(x, Q[i], Q[i + 1], F.rad[i] * Q[i][2], F.rad[i + 1] * Q[i + 1][2], col); }
  if (extra) extra(x, col);
  const g = fcGx; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
  for (let i = 0; i < 12; i++) g.drawImage(tintC, Math.cos(i * 0.5236) * 5, Math.sin(i * 0.5236) * 5);
  g.globalCompositeOperation = 'source-in'; g.fillStyle = '#FFD3EE'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'destination-out'; g.drawImage(tintC, 0, 0); g.globalCompositeOperation = 'source-over';
  paint(() => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 0.66 * k; c.drawImage(tintC, 0, 0); c.globalAlpha = 0.8 * k; c.drawImage(fcGC, 0, 0); c.restore(); });
}
// o: {extra(ctx, col) (more of him in the same glass), k (0..1 shown), pulse: s along the nerve (0 elbow .. 1 hand; < 0 none), fire 0..1 (the four muscles), lit 0..1 (the whole nerve
// glows), t, bones 0..1}
function fcInside(c, P2, G, o = {}) {
  const k = clamp(o.k === undefined ? 1 : o.k); if (k <= 0.01) return;
  fcGlass(c, P2, G, k, o.extra); if (o.under) o.under(k);
  const pr = P2.ph, bk = k * (o.bones === undefined ? 1 : o.bones);
  const bone = (A, B, r0, r1, col = FCC.bone) => { const a = pr(A), b = pr(B); fkCap(c, a, b, r0 * a[2] * 1.22, r1 * b[2] * 1.22, rgba('#5A2F58', 0.55 * bk)); fkCap(c, a, b, r0 * a[2], r1 * b[2], rgba(col, bk)); };
  paint(() => {
    // the forearm's two bones, the wrist's pebbles
    const L = BWK.L; bone([1.25, -0.7, -0.1], [1.0, -L, -0.2], 0.78, 0.62); bone([-1.2, -0.8, -0.2], [-1.0, -L, -0.3], 0.5, 0.86);
    for (const [x, y, r] of [[1.2, 0.35, 0.62], [0.2, 0.3, 0.6], [-0.85, 0.35, 0.56], [1.4, 1.25, 0.5], [0.55, 1.2, 0.56], [-0.4, 1.2, 0.54], [-1.2, 1.15, 0.46]]) { const q = pr([x, y, -0.1]); circle(c, q[0], q[1], r * q[2] * 1.18, rgba('#5A2F58', 0.5 * bk)); circle(c, q[0], q[1], r * q[2], rgba(FCC.bone, bk)); }
    for (const kk of FK_ORD) {
      const F = FK_F[kk], f = G.f[kk]; bone(FC_MC[kk], [F.x, F.y - 0.45, 0], 0.46, 0.56);
      for (let i = 0; i < 3; i++) bone(fkLerp(f.pts[i], f.pts[i + 1], 0.1), fkLerp(f.pts[i], f.pts[i + 1], 0.88), [0.5, 0.4, 0.32][i], [0.4, 0.34, 0.26][i]);
    }
    const T = G.thumb; for (let i = 0; i < 3; i++) bone(fkLerp(T.pts[i], T.pts[i + 1], i ? 0.1 : 0.02), fkLerp(T.pts[i], T.pts[i + 1], 0.88), [0.6, 0.5, 0.4][i], [0.52, 0.42, 0.3][i]);
  });
  // the four muscles
  const fire = clamp(o.fire || 0);
  FC_IO.forEach(([a, b], i) => {
    const q0 = pr(fcGapPt(G, a, b, 0.2)), q1 = pr(fcGapPt(G, a, b, 0.92)), an = Math.atan2(q1[1] - q0[1], q1[0] - q0[0]), len = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) * (1 - 0.1 * fire), w = q0[2] * 0.56 * (1 + 0.4 * fire), mx = (q0[0] + q1[0]) / 2, my = (q0[1] + q1[1]) / 2;
    paint(() => {
      c.save(); c.translate(mx, my); c.rotate(an); c.globalAlpha = k;
      const sp = (s) => { c.beginPath(); c.moveTo(-len / 2 * s, 0); c.quadraticCurveTo(0, -w * 1.5 * s, len / 2 * s, 0); c.quadraticCurveTo(0, w * 1.5 * s, -len / 2 * s, 0); c.closePath(); };
      sp(1.08); c.fillStyle = '#5A1030'; c.fill(); sp(1); c.fillStyle = mixH(FCC.mus, FCC.musHot, fire); c.fill();
      c.strokeStyle = rgba('#FFFFFF', 0.35 + 0.4 * fire); c.lineWidth = Math.max(1.5, w * 0.09); for (const s of [-0.45, 0, 0.45]) { c.beginPath(); c.moveTo(-len * 0.36, s * w * 0.4); c.quadraticCurveTo(0, s * w * 1.1, len * 0.36, s * w * 0.4); c.stroke(); }
      c.restore();
    });
    if (fire > 0.02) { gctx.save(); gctx.setTransform(0.5, 0, 0, 0.5, 0, 0); softDot(gctx, mx, my, len * 0.7, '#FFD24A', 0.55 * fire * k); gctx.restore(); }
  });
  // the nerve and its light
  const main = fkDense(fcNervePts(BWK.L), 8), arc = fkDense(fcNerveArc(), 6), lit = clamp(o.lit || 0);
  const PM = main.map(P2.pa).map((q) => [q[0], q[1]]), PA = arc.map(pr).map((q) => [q[0], q[1]]), wp = Math.max(4, pr([-2, 1, 1])[2] * 0.2);
  paint(() => {
    for (const [P, w] of [[PM, wp], [PA, wp * 0.8]]) { poly(c, P, w * 2, rgba('#5A3A08', 0.75 * k)); poly(c, P, w * 1.15, rgba(mixH('#D9A520', FCC.nerve, 0.4 + 0.6 * lit), k)); }
    FC_IO.forEach(([a, b], i) => { const q = pr(fcGapPt(G, a, b, 0.45)), s = PA[Math.min(PA.length - 1, Math.floor((3 - i) / 3 * (PA.length - 1)))]; line(c, s[0], s[1], q[0], q[1], wp * 1.3, rgba('#5A3A08', 0.7 * k)); line(c, s[0], s[1], q[0], q[1], wp * 0.75, rgba(mixH('#D9A520', FCC.nerve, 0.4 + 0.6 * lit), k)); });
  });
  if (lit > 0.02) { gctx.save(); gctx.setTransform(0.5, 0, 0, 0.5, 0, 0); poly(gctx, PM, wp * 3, rgba(FCC.nerve, 0.35 * lit * k)); poly(gctx, PA, wp * 2.4, rgba(FCC.nerve, 0.35 * lit * k)); gctx.restore(); }
  const res = { elbow: PM[0], path: PM.concat(PA), arm: PM };
  if (o.pulse !== undefined && o.pulse >= 0 && o.pulse <= 1) {
    const P = res.path, acc = polyLen(P), Lc = acc[acc.length - 1], q = polyAt(P, acc, o.pulse * Lc), back = o.pulse * Lc - (o.dir || 1) * wp * 14;
    paint(() => { const tail = []; for (let i = 0; i <= 10; i++) { const p = polyAt(P, acc, lerp(back, o.pulse * Lc, i / 10)); tail.push([p[0], p[1]]); } poly(c, tail, wp * 1.5, rgba(FCC.nerveHot, 0.9 * k)); circle(c, q[0], q[1], wp * 2.1, '#FFFFFF'); });
    gctx.save(); gctx.setTransform(0.5, 0, 0, 0.5, 0, 0); softDot(gctx, q[0], q[1], wp * 9, '#FFE14A', 0.7 * k); gctx.restore();
    res.pulseAt = [q[0], q[1]];
  }
  return res;
}

// ---------------------------------------------------------------- the elevator (screen space; drawn BEFORE the hand)
// the shaft's two rails behind the car, with floor marks
function fcShaft(x, w, y0, y1, a = 1, col = '#F4B92E') {
  if (a <= 0.01) return;
  paint(() => { ctx.save(); ctx.globalAlpha = a; for (const s of [-1, 1]) { line(ctx, x + s * w / 2, y0, x + s * w / 2, y1, 16, 'rgba(24,10,40,0.75)'); line(ctx, x + s * w / 2, y0, x + s * w / 2, y1, 7, col); for (let y = y0 + 40; y < y1; y += 84) line(ctx, x + s * (w / 2 - 14), y, x + s * (w / 2 + 14), y, 7, col); } ctx.restore(); });
}
// (x, y) = the middle of its floor; w, h = its inside. o: {k 0..1 (in), sign, up, dn 0..1 (the header lamps), btnUp, btnDn 0..1 (its
// buttons), tilt, sx, sy (shake), vip (gold and pink), lamp 0..1, smoke, t}
function fcCar(x, y, w, h, o = {}) {
  const c = ctx, vip = o.vip, v0 = vip ? '#F067B4' : FCC.velvetHi, v1 = vip ? FCC.pink : FCC.velvet, v2 = vip ? FCC.pinkDk : FCC.velvetDk, lamp = o.lamp === undefined ? 1 : o.lamp, u = w / 360;
  c.save(); c.translate(x + (o.sx || 0), y + (o.sy || 0)); c.rotate(o.tilt || 0);
  // the cables, up out of the frame
  for (const s of [-1, 1]) { line(c, s * w * 0.1, -h - 90 * u, s * w * 0.1, -h - 1500, 13 * u, '#20122E'); line(c, s * w * 0.1, -h - 90 * u, s * w * 0.1, -h - 1500, 6 * u, '#C9CFDC'); }
  rrect(c, -w / 2 - 26 * u, -h - 24 * u, w + 52 * u, h + 54 * u, 24 * u); c.fillStyle = FCC.goldDk; c.fill();
  rrect(c, -w / 2 - 19 * u, -h - 17 * u, w + 38 * u, h + 40 * u, 19 * u); c.fillStyle = FCC.gold; c.fill();
  rrect(c, -w / 2, -h, w, h, 10 * u); c.fillStyle = v1; c.fill();
  paint(() => {
    c.save(); rrect(c, -w / 2, -h, w, h, 10 * u); c.clip();
    const g = c.createLinearGradient(0, -h, 0, 0); g.addColorStop(0, v0); g.addColorStop(0.45, v1); g.addColorStop(1, v2); c.fillStyle = g; c.fillRect(-w / 2, -h, w, h);
    c.strokeStyle = rgba(v2, 0.75); c.lineWidth = 5 * u; const st = 62 * u;                       // the padded velvet
    for (let i = -8; i < 16; i++) { c.beginPath(); c.moveTo(-w / 2 + i * st, -h); c.lineTo(-w / 2 + i * st + h, 0); c.moveTo(w / 2 - i * st, -h); c.lineTo(w / 2 - i * st - h, 0); c.stroke(); }
    for (let iy = 0; iy < 9; iy++) for (let ix = -4; ix < 5; ix++) circle(c, ix * st + (iy % 2 ? st / 2 : 0), -h + iy * st / 2, 6.5 * u, FCC.goldHi);
    const lg = c.createRadialGradient(0, -h + 6 * u, 4, 0, -h + 6 * u, h * 0.95); lg.addColorStop(0, rgba('#FFF1B8', 0.75 * lamp)); lg.addColorStop(1, 'rgba(255,220,140,0)'); c.fillStyle = lg; c.fillRect(-w / 2, -h, w, h);
    c.restore();
    line(c, -w / 2 - 12 * u, -h - 6 * u, -w / 2 - 12 * u, 6 * u, 4 * u, FCC.goldHi);
  });
  ellipse(c, 0, -h + 9 * u, 40 * u, 13 * u, '#FFF8DC');
  // the floor
  rrect(c, -w / 2 - 26 * u, -4 * u, w + 52 * u, 34 * u, 10 * u); c.fillStyle = FCC.goldDk; c.fill(); rrect(c, -w / 2 - 20 * u, 0, w + 40 * u, 24 * u, 8 * u); c.fillStyle = FCC.gold; c.fill();
  paint(() => line(c, -w / 2 - 8 * u, 7 * u, w / 2 + 8 * u, 7 * u, 4 * u, FCC.goldHi));
  // the header: its sign between two arrow lamps
  const hw = w + 74 * u, hh = 78 * u, hy = -h - 24 * u - hh * 0.72;
  rrect(c, -hw / 2, hy - hh / 2, hw, hh, 18 * u); c.fillStyle = FCC.goldDk; c.fill(); rrect(c, -hw / 2 + 7 * u, hy - hh / 2 + 7 * u, hw - 14 * u, hh - 14 * u, 13 * u); c.fillStyle = '#1C1030'; c.fill();
  const tri = (tx, dir, on, col) => { c.beginPath(); c.moveTo(tx, hy - dir * 19 * u); c.lineTo(tx - 21 * u, hy + dir * 14 * u); c.lineTo(tx + 21 * u, hy + dir * 14 * u); c.closePath(); c.fillStyle = on > 0.02 ? mixH('#4A3A66', col, on) : '#4A3A66'; c.fill(); };
  paint(() => {
    tri(-hw / 2 + 42 * u, 1, o.up || 0, '#FFE14A'); tri(hw / 2 - 42 * u, -1, o.dn || 0, '#7FF0FF');
    let fs = 50 * u; c.font = `900 ${fs}px Montserrat`; const mw = hw - 150 * u, tw = c.measureText(o.sign || '').width; if (tw > mw) { fs *= mw / tw; c.font = `900 ${fs}px Montserrat`; }
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = o.signCol || (vip ? '#FF9AD6' : '#FFE27A'); c.fillText(o.sign || '', 0, hy + 3 * u);
  });
  // its button panel on the right wall
  if (!vip && o.panel !== false) {
    const bx = w / 2 - 30 * u, by = -h * 0.55;
    rrect(c, bx - 23 * u, by - 56 * u, 46 * u, 112 * u, 12 * u); c.fillStyle = FCC.goldDk; c.fill(); rrect(c, bx - 18 * u, by - 51 * u, 36 * u, 102 * u, 9 * u); c.fillStyle = FCC.goldHi; c.fill();
    paint(() => { for (const [d, on, col] of [[-1, o.btnUp || 0, '#FFC400'], [1, o.btnDn || 0, '#18C8F0']]) { const yy = by + d * 25 * u; circle(c, bx, yy, 17 * u, '#5E3606'); circle(c, bx, yy, 14 * u, on > 0.02 ? mixH('#FFFFFF', col, on) : '#FFFFFF'); c.beginPath(); c.moveTo(bx, yy + d * 8 * u); c.lineTo(bx - 8 * u, yy - d * 5 * u); c.lineTo(bx + 8 * u, yy - d * 5 * u); c.closePath(); c.fillStyle = '#5E3606'; c.fill(); } });
  }
  c.restore();
  gctx.save(); gctx.setTransform(0.5, 0, 0, 0.5, 0, 0);
  softDot(gctx, x + (o.sx || 0), y - h + 12 * u, 105 * u, '#FFE9A8', 0.5 * lamp);
  if ((o.up || 0) > 0.02) softDot(gctx, x - hw / 2 + 42 * u, y + hy, 60 * u, '#FFE14A', 0.8 * o.up);
  if ((o.dn || 0) > 0.02) softDot(gctx, x + hw / 2 - 42 * u, y + hy, 60 * u, '#5CEBFF', 0.8 * o.dn);
  gctx.restore();
}
// a velvet rope between two gold posts (screen space), k 0..1: the hook lets go and it swings down
function fcRope(x0, x1, y, h, k, t, col = '#D42A5C') {
  const c = ctx, s = h / 200;
  const open = clamp(k), x2 = lerp(x1, x0 + 30 * s, E.inOutSine(open)), y2 = lerp(y - h * 0.9, y - h * 0.18, E.inOutSine(open)), sag = lerp(70, 26, open) * s;
  for (const x of [x0, x1]) { ellipse(c, x, y, 44 * s, 13 * s, FCC.goldDk); ellipse(c, x, y - 5 * s, 38 * s, 11 * s, FCC.gold); line(c, x, y - 6 * s, x, y - h, 17 * s, FCC.goldDk); line(c, x, y - 6 * s, x, y - h, 10 * s, FCC.gold); circle(c, x, y - h - 8 * s, 19 * s, FCC.goldDk); circle(c, x, y - h - 8 * s, 14 * s, FCC.gold); circle(c, x - 4 * s, y - h - 13 * s, 4 * s, '#FFFFFF'); }
  const P = []; for (let i = 0; i <= 16; i++) { const u = i / 16; P.push([lerp(x0, x2, u), lerp(y - h * 0.9, y2, u) + sag * 4 * u * (1 - u) + 5 * s * Math.sin(t * 6 + u * 3) * open * (1 - open)]); }
  poly(c, P, 34 * s, '#7A0E30'); poly(c, P, 24 * s, col); paint(() => poly(c, P.map((p) => [p[0], p[1] - 6 * s]), 5 * s, 'rgba(255,255,255,0.4)'));
}
// a puff of smoke (screen space), u 0..1
function fcPuff(x, y, r, u, col = '#F3EEFF') {
  if (u <= 0 || u >= 1) return;
  const g = E.outCubic(u), sh = u < 0.55 ? 1 : 1 - E.inQuad((u - 0.55) / 0.45), cy = y - r * 0.9 * g;
  for (const [cc, gr] of [['#8F7FC0', 8], [col, 0]]) for (let i = 0; i < 7; i++) { const an = i * 0.898 + 0.4, d = i ? r * (0.3 + 0.34 * g) : 0, q = r * (i ? 0.34 + 0.16 * hash(i + 2) : 0.52) * sh * (0.55 + 0.5 * g); if (q > 2) circle(ctx, x + Math.cos(an) * d * sh, cy + Math.sin(an) * d * 0.62 * sh, q + gr * sh, cc); }
}
// the elevator's two buttons, big (screen space): up, dn 0..1 lit; press 0..1 (the UP one goes in)
function fcPanel(x, y, s, up, dn, press = 0) {
  const c = ctx; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.translate(x, y); c.scale(s, s);
  rrect(c, -86, -166, 172, 332, 44); c.fillStyle = FCC.goldDk; c.fill(); rrect(c, -74, -154, 148, 308, 36); c.fillStyle = FCC.goldHi; c.fill();
  for (const [d, on, col, pr] of [[-1, up, '#FFC400', press], [1, dn, '#18C8F0', 0]]) { const yy = d * 74; circle(c, 0, yy + 5, 62, FCC.goldDk); circle(c, 0, yy + 5 * pr, 55 - 4 * pr, on > 0.02 ? mixH('#FFFFFF', col, on) : '#FFFFFF'); paint(() => { c.beginPath(); c.moveTo(0, yy + d * 30); c.lineTo(-29, yy - d * 18); c.lineTo(29, yy - d * 18); c.closePath(); c.fillStyle = '#5E3606'; c.fill(); }); }
  c.restore(); if (up > 0.02) { gctx.save(); gctx.setTransform(0.5, 0, 0, 0.5, 0, 0); softDot(gctx, x, y - 74 * s, 150 * s, '#FFD238', 0.5 * up); gctx.restore(); }
}
// the floor display inside the elevator (screen space): an arrow (dir 1 up, -1 down, 0 none) and the floor
function fcFloor(x, y, s, txt, dir, t) {
  const c = ctx; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.translate(x, y); c.scale(s, s);
  rrect(c, -176, -84, 352, 168, 34); c.fillStyle = FCC.goldDk; c.fill(); rrect(c, -166, -74, 332, 148, 28); c.fillStyle = FCC.gold; c.fill(); rrect(c, -148, -58, 296, 116, 18); c.fillStyle = '#1C1030'; c.fill();
  paint(() => {
    c.font = '900 98px Montserrat'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#FFD238'; c.fillText(txt, 58, 5);
    if (dir) { const b = 7 * Math.sin(t * 13) * -dir; c.beginPath(); c.moveTo(-66, b - dir * 36); c.lineTo(-108, b + dir * 24); c.lineTo(-24, b + dir * 24); c.closePath(); c.fillStyle = dir > 0 ? '#FFD238' : '#59DCFF'; c.fill(); }
  });
  c.restore(); gctx.save(); gctx.setTransform(0.5, 0, 0, 0.5, 0, 0); softDot(gctx, x, y, 200 * s, '#FFD238', 0.2); gctx.restore();
}
