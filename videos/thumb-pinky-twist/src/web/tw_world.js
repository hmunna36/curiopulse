// tw_world.js — thumb-pinky-twist (21 Dec 2026): the thumb that turns like a key. Built on fist3d.js + bwhand.js +
// s7_world.js (the 3D hand, its glass) and pb_world.js (the camp table, him, the raccoon). What it adds:
// - twGeo: the hand with a longer thumb whose tip travels from out (s 0) to the pinky's pad (s 1) and on down to the
//   palm's crease (dive 1: the score's 10), and whose ROLL is its own number (phi 0..1, a quarter turn): the nail turns
//   from the thumb's outer side (seen edge-on) to the palm's side (facing the camera). With phi held at 0 the thumb swings
//   across untwisted (the payoff).
// - twNailItem / twNailDraw: the thumbnail on its own turning normal, with a marker doodle face on it (the running device)
// - twCurl (a 3D curly arrow round the thumb), twKey (a brass key in its keyhole plate), twGauge (a quarter dial),
//   twBones + twSaddle + twStripe (the glass hand's thumb bones, the saddle at its root, a stripe that rolls),
//   twMarsh (a marshmallow: on the pinky's tip, squished, flying), twLockItems (the NO TWIST strap and its padlock),
//   twBadge + twCrease (the score's 7, 8, 9 down the pinky and the 10 on the palm's crease).
// Hand frame (fist3d.js): origin = the middle of the wrist, +y toward the fingers, +x toward the thumb, +z out of the palm.
'use strict';

const TWC = { nail: '#FBE2D6', nailEdge: '#DFA08A', nailHi: '#FFF6F0', lunula: '#FFF1EA', ink: '#1A1430',
  brass: '#E8B23A', brassHi: '#FFE493', brassDk: '#86560F', bone: '#F7F1DF', boneDk: '#C9BB98', leather: '#A0562A',
  leatherHi: '#D08A48', leatherDk: '#5A2A10', stitch: '#F8D49A', strap: '#E8343C', strapDk: '#7A1018', strapHi: '#FF8A90',
  marsh: '#FFFDF7', marshSh: '#E6DDCB', marshTan: '#E9B67A', stripe: '#FF4F6A', gauge: '#141428' };

// ---------------------------------------------------------------- vectors
const twAdd = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const twSub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const twScale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const twDot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const twCross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const twNorm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const twOrth = (v, d) => twSub(v, twScale(d, twDot(v, d)));   // v without its part along the unit vector d

// ---------------------------------------------------------------- the hand
// the thumb: its root (the saddle joint) stays put; OUT = relaxed beside the index finger. A real thumb is about half the
// hand's length from its root: 10.4 cm here (the sign-seven rig's was 7.4, too short to reach the pinky's tip)
const TW_OUT = [[2.7, 2.6, 0.9], [5.2, 6.2, 2.0], [6.8, 9.1, 2.5], [7.7, 11.5, 2.7]];
const TW_RAD = [1.36, 1.17, 1.05, 0.9];
const TW_MEET = [0.62, 0.4, 0.12];      // the pinky's bend when it meets the thumb (knuckle, middle, end; rad)
const TW_STRAIGHT = [0.04, 0.07, 0.04];
const TW_T10 = [-1.7, 7.15, 2.3];        // the thumb's tip on the palm's crease (the 10)

// the pinky's pad (palm side of its last bone, turned a little toward the thumb) and the normal there
function twPinkyPad(G, u = 0.72) {
  const F = G.f.L, th = F.dirs[2].th, d = F.dirs[2].d;
  const c = fkLerp(F.pts[2], F.pts[3], u), r = lerp(F.rad[2], F.rad[3], u);
  const n = twNorm(twOrth([0.25, -Math.sin(th), Math.cos(th)], twNorm(d)));
  return { p: twAdd(c, twScale(n, r)), n, c };
}
// A: {b: {I, M, R, L}: [b0, b1, b2], lean, s 0 (out) .. 1 (pad on the pinky's pad), dive 0..1 (on to the 10), phi (the
// roll, 0..1; default: the natural one, which follows s), t, tremble}
function twGeo(A = {}) {
  const G = s7Geo({ b: A.b, lean: A.lean, thumb: 0, t: A.t || 0, tremble: A.tremble });
  const s = clamp(A.s || 0, 0, 1.06), dv = clamp(A.dive || 0);
  const pad = twPinkyPad(G);
  const T6 = twAdd(pad.p, twScale(pad.n, 0.86));
  const p0 = TW_OUT[0];
  const at = (T, u, b) => [lerp(p0[0], T[0], u) + b[0], lerp(p0[1], T[1], u) + b[1], lerp(p0[2], T[2], u) + b[2]];
  const MEET = [p0, at(T6, 0.42, [0.75, 0.25, 0.85]), at(T6, 0.74, [0.45, 0.05, 0.55]), T6];
  const TEN = [p0, [1.5, 5.6, 3.3], [-0.3, 7.8, 3.95], TW_T10];
  // out -> meet along an arc lifted toward the camera (never through the fingers), then on to the 10
  const lift = 1.5 * Math.sin(Math.PI * clamp(s));
  let pts = TW_OUT.map((p, i) => fkLerp(p, MEET[i], clamp(s)));
  pts = pts.map((p, i) => (i === 0 ? p : [p[0] + 0.2 * lift * i / 3, p[1] + 0.3 * lift * i / 3, p[2] + lift * i / 3]));
  if (dv > 0) pts = pts.map((p, i) => fkLerp(p, TEN[i], E.inOutSine(dv)));
  G.thumb = { pts, rad: TW_RAD };
  G.thumbTip = pts[3];
  G.pad = pad; G.T6 = T6;
  G.phi = A.phi === undefined ? twAutoPhi(s) : A.phi;
  G.nail = twBoneFrame(pts[2], pts[3], G.phi);
  G.meta = twBoneFrame(pts[0], pts[1], G.phi);
  return G;
}
// the natural roll: a thumb that swings across turns with it (the saddle does it), most of it in the second half
function twAutoPhi(s) { return E.inOutSine(clamp((s - 0.02) / 0.96)); }
// a turning frame on the bone from A to B: a (along it), n (the nail's way: the thumb's outer side at phi 0, the palm's
// side at phi 1), b (across), r0 / r1 (the fixed pair the turn goes between), c (the point 56 % along)
function twBoneFrame(A, B, phi) {
  const a = twNorm(twSub(B, A));
  const r0 = twNorm(twOrth([1, 0.05, -0.05], a));
  const r1 = twNorm(twOrth(twNorm(twOrth([-0.08, -0.38, 1], a)), r0));
  const ang = clamp(phi, -0.35, 1.3) * Math.PI / 2;
  const n = twNorm(twAdd(twScale(r0, Math.cos(ang)), twScale(r1, Math.sin(ang))));
  return { a, n, b: twNorm(twCross(n, a)), r0, r1, c: fkLerp(A, B, 0.56) };
}

// ---------------------------------------------------------------- the nail and its face
// an item for fkDraw's depth sort (just in front of the thumb's last bone). o: {mood, look: [x, y] on screen, spin}
function twNailItem(c, pr, G, o = {}) {
  const cen = twNailCen(G);
  return { z: pr(cen)[3] - 0.35, fn: () => twNailDraw(c, pr, G, o) };
}
function twNailCen(G) {
  const T = G.thumb, R = lerp(T.rad[2], T.rad[3], 0.56);
  return twAdd(G.nail.c, twScale(G.nail.n, R * 0.92));
}
// the nail's outline: a plate rounded at its free edge, squarer at its root, curving back over the thumb at its sides
function twNailPts(pr, G, cen, k = 1) {
  const N = G.nail, L = 0.84 * k, Wd = 0.7 * k, P = [];
  for (let i = 0; i < 30; i++) {
    const th = (i / 30) * Math.PI * 2, ca = Math.cos(th), sa = Math.sin(th);
    const along = L * (ca > 0 ? ca : -Math.pow(Math.abs(ca), 0.55) * 0.9);
    const across = Wd * sa * (ca > 0 ? 1 : 0.94);
    const sink = -0.22 * (across * across) / (Wd * Wd);
    P.push(pr(twAdd(cen, twAdd(twScale(N.a, along), twAdd(twScale(N.b, across), twScale(N.n, sink))))));
  }
  return P;
}
function twNailDraw(c, pr, G, o = {}) {
  const N = G.nail, cen = twNailCen(G), f = fkFacing(pr, cen, N.n);
  if (f < 0.012) return;
  const P = twNailPts(pr, G, cen), Pi = twNailPts(pr, G, cen, 0.84);
  const path = (Q) => { c.beginPath(); Q.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); };
  paint(() => {
    c.save();
    path(P); c.fillStyle = TWC.nailEdge; c.fill();
    path(Pi); c.fillStyle = TWC.nail; c.fill();
    // the half-moon at its root and a sheen across it
    const q0 = pr(cen), kpx = q0[2];
    const lu = pr(twAdd(cen, twScale(N.a, -0.5)));
    c.save(); path(Pi); c.clip();
    ellipse(c, lu[0], lu[1], 0.34 * kpx, 0.2 * kpx * clamp(f * 2.5), TWC.lunula, Math.atan2(pr(twAdd(cen, N.b))[1] - q0[1], pr(twAdd(cen, N.b))[0] - q0[0]));
    const sh = pr(twAdd(cen, twAdd(twScale(N.a, 0.25), twScale(N.b, -0.22))));
    ellipse(c, sh[0], sh[1], 0.12 * kpx, 0.3 * kpx, rgba(TWC.nailHi, 0.55 * clamp(f * 2)), Math.atan2(pr(twAdd(cen, N.a))[1] - q0[1], pr(twAdd(cen, N.a))[0] - q0[0]));
    c.restore();
    // the face, drawn in the nail's own plane (an affine of its across / along axes)
    if (f > 0.07 && o.face !== false) {
      const qa = pr(twAdd(cen, N.a)), qb = pr(twAdd(cen, N.b));
      let ex = [qb[0] - q0[0], qb[1] - q0[1]];
      const ey = [q0[0] - qa[0], q0[1] - qa[1]];          // +y runs toward the nail's root: the face stands up the thumb
      if (ex[0] * ey[1] - ex[1] * ey[0] < 0) ex = [-ex[0], -ex[1]];
      const m = Object.assign({}, o.mood || {});
      if (o.look) {   // look at a point on screen: its direction in the face's own units
        const dx = o.look[0] - q0[0], dy = o.look[1] - q0[1], det = ex[0] * ey[1] - ex[1] * ey[0];
        if (Math.abs(det) > 1e-6) {
          let u = (dx * ey[1] - dy * ey[0]) / det, v = (ex[0] * dy - ex[1] * dx) / det;
          const l = Math.hypot(u, v) || 1; u /= l; v /= l;
          const w = clamp(o.lookW === undefined ? 1 : o.lookW);
          m.lx = lerp(m.lx || 0, u, w); m.ly = lerp(m.ly || 0, v, w);
        }
      }
      c.save();
      path(Pi); c.clip();
      c.transform(ex[0], ex[1], ey[0], ey[1], q0[0], q0[1]);
      if (o.nod) c.translate(0, 0.07 * o.nod);
      if (o.spin) c.rotate(o.spin);
      c.globalAlpha = clamp((f - 0.07) * 6);
      twFace(c, m, o.t || 0);
      c.restore();
    }
    c.lineWidth = Math.max(1.2, kpx * 0.045); c.strokeStyle = 'rgba(140,72,52,0.55)'; path(P); c.stroke();
    c.restore();
  });
}
// the doodle face (units: cm on the nail; x across, y from the nail's tip (-) to its root (+)). m: {eye (open, 1),
// lid 0..1, blink, pup (pupil size), lx, ly (-1..1: where it looks), brow (-1 cross .. +1 raised), skew (one brow up),
// mouth: smile | grin | flat | o | grit | wavy | frown | open, mo (how open), squeeze (>< eyes), spiral, sweat, wink}
const TW_FACES = {
  calm: { eye: 0.95, lid: 0.32, pup: 1, brow: 0.1, mouth: 'smile', mo: 0.35 },
  stare: { eye: 1.3, lid: 0, pup: 0.62, brow: 0.85, mouth: 'flat', mo: 0.2 },
  caught: { eye: 1.25, lid: 0, pup: 0.6, brow: 0.6, mouth: 'o', mo: 0.5 },
  grin: { eye: 1, lid: 0.45, pup: 1, brow: 0.45, mouth: 'grin', mo: 1 },
  strain: { eye: 1, squeeze: 1, brow: -0.9, mouth: 'grit', mo: 1, sweat: 1 },
  dizzy: { eye: 1, spiral: 1, brow: 0.5, mouth: 'wavy', mo: 0.6 },
  proud: { eye: 1, lid: 0.4, pup: 1, brow: 0.6, mouth: 'smile', mo: 0.8 },
  offended: { eye: 1.05, lid: 0.18, pup: 0.85, brow: -0.2, skew: 1, mouth: 'frown', mo: 0.5 },
  eager: { eye: 1.3, lid: 0, pup: 1.12, brow: 0.9, mouth: 'open', mo: 1 },
  determined: { eye: 1, lid: 0.25, pup: 0.9, brow: -0.7, mouth: 'flat', mo: 0.3 },
  wink: { eye: 1, lid: 0.3, pup: 1, brow: 0.6, mouth: 'grin', mo: 0.8, wink: 1 },
};
function twFace(c, m, t) {
  const ink = TWC.ink;
  c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = ink; c.fillStyle = ink;
  const eo = clamp(m.eye === undefined ? 1 : m.eye, 0.2, 1.5), lid = clamp(Math.max(m.lid || 0, m.blink || 0));
  const lx = clamp(m.lx || 0, -1, 1), ly = clamp(m.ly || 0, -1, 1);
  for (const sd of [-1, 1]) {
    const ex = sd * 0.205, ey = -0.13;
    c.lineWidth = 0.05;
    if ((m.squeeze || 0) > 0.5) {
      c.beginPath(); c.moveTo(ex + sd * 0.085, ey - 0.085); c.lineTo(ex - sd * 0.065, ey); c.lineTo(ex + sd * 0.085, ey + 0.085); c.stroke();
    } else if ((m.spiral || 0) > 0.5) {
      c.beginPath(); c.lineWidth = 0.032;
      for (let i = 0; i <= 30; i++) { const u = i / 30, a = u * Math.PI * 3.6 + t * 9 * sd, r = 0.02 + 0.13 * u; const px = ex + Math.cos(a) * r, py = ey + Math.sin(a) * r; i ? c.lineTo(px, py) : c.moveTo(px, py); }
      c.stroke();
    } else if ((m.wink || 0) > 0.5 && sd > 0) {
      c.beginPath(); c.moveTo(ex - 0.1, ey + 0.01); c.quadraticCurveTo(ex, ey - 0.08, ex + 0.1, ey + 0.01); c.stroke();
    } else {
      const rx = 0.125 + 0.02 * (eo - 1), ry = 0.15 * eo;
      ellipse(c, ex, ey, rx, ry, '#FFFFFF');
      c.save(); c.beginPath(); c.ellipse(ex, ey, rx, ry, 0, 0, 7); c.clip();
      const pr = 0.066 * (m.pup === undefined ? 1 : m.pup);
      circle(c, ex + lx * (rx - pr) * 0.85, ey + ly * (ry - pr) * 0.8, pr, ink);
      circle(c, ex + lx * (rx - pr) * 0.85 - pr * 0.35, ey + ly * (ry - pr) * 0.8 - pr * 0.4, pr * 0.32, '#FFFFFF');
      if (lid > 0.01) { c.fillStyle = TWC.nail; c.fillRect(ex - rx - 0.01, ey - ry - 0.01, 2 * rx + 0.02, (2 * ry + 0.02) * lid); }
      c.restore();
      c.beginPath(); c.ellipse(ex, ey, rx, ry, 0, 0, 7); c.lineWidth = 0.042; c.stroke();
      if (lid > 0.01) { const yl = ey - ry + 2 * ry * lid; c.beginPath(); c.moveTo(ex - rx * 0.98, yl); c.lineTo(ex + rx * 0.98, yl); c.lineWidth = 0.05; c.stroke(); }
    }
    // the brow
    const br = m.brow || 0, sk = (m.skew || 0) * sd;
    const by = ey - 0.215 - 0.075 * Math.max(0, br) * eo + 0.02 * Math.max(0, -br) - 0.08 * sk;
    const inner = by + 0.075 * Math.max(0, -br) - 0.035 * Math.max(0, br) + 0.03 * sk;
    c.beginPath(); c.moveTo(ex + sd * 0.12, by); c.lineTo(ex - sd * 0.1, inner); c.lineWidth = 0.05; c.stroke();
  }
  // the mouth
  const mo = clamp(m.mo === undefined ? 0.4 : m.mo), my = 0.26;
  c.lineWidth = 0.05;
  switch (m.mouth || 'smile') {
    case 'smile': c.beginPath(); c.moveTo(-0.17, my - 0.02); c.quadraticCurveTo(0, my + 0.1 + 0.1 * mo, 0.17, my - 0.02); c.stroke(); break;
    case 'flat': c.beginPath(); c.moveTo(-0.13, my + 0.03); c.lineTo(0.13, my + 0.03); c.stroke(); break;
    case 'o': ellipse(c, 0, my + 0.05, 0.06 + 0.03 * mo, 0.04 + 0.07 * mo, ink); break;
    case 'grin':
    case 'open': {
      const w = m.mouth === 'grin' ? 0.29 : 0.23, d = m.mouth === 'grin' ? 0.3 : 0.38;
      c.beginPath(); c.moveTo(-w, my - 0.05); c.quadraticCurveTo(0, my - 0.02, w, my - 0.05); c.quadraticCurveTo(w * 0.6, my + d * (0.5 + 0.5 * mo), 0, my + d * (0.55 + 0.45 * mo)); c.quadraticCurveTo(-w * 0.6, my + d * (0.5 + 0.5 * mo), -w, my - 0.05); c.closePath();
      c.fillStyle = ink; c.fill();
      c.save(); c.clip();
      if (m.mouth === 'grin') { c.fillStyle = '#FFFFFF'; c.fillRect(-w, my - 0.08, 2 * w, 0.1); }
      else ellipse(c, 0, my + d * 0.85, 0.12, 0.08, '#F06A78');
      c.restore();
      break;
    }
    case 'grit': {
      rrect(c, -0.2, my - 0.04, 0.4, 0.15, 0.05); c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = 0.042; c.stroke();
      c.beginPath(); c.moveTo(-0.2, my + 0.035); c.lineTo(0.2, my + 0.035);
      for (const x of [-0.1, 0, 0.1]) { c.moveTo(x, my - 0.04); c.lineTo(x, my + 0.11); }
      c.lineWidth = 0.028; c.stroke();
      break;
    }
    case 'wavy': {
      c.beginPath(); for (let i = 0; i <= 8; i++) { const x = -0.2 + i * 0.05, y = my + 0.04 + (i % 2 ? -0.035 : 0.035); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
      break;
    }
    case 'frown': c.beginPath(); c.moveTo(-0.14, my + 0.1); c.quadraticCurveTo(0, my - 0.06 - 0.05 * mo, 0.14, my + 0.1); c.stroke(); break;
  }
  // a bead of sweat
  if ((m.sweat || 0) > 0.01) {
    c.save(); c.globalAlpha *= clamp(m.sweat);
    const sy = -0.34 + 0.06 * ((t * 1.3) % 1);
    c.beginPath(); c.moveTo(0.4, sy - 0.11); c.quadraticCurveTo(0.47, sy, 0.4, sy + 0.04); c.quadraticCurveTo(0.33, sy, 0.4, sy - 0.11);
    c.fillStyle = '#8FD8FF'; c.fill(); c.lineWidth = 0.025; c.strokeStyle = ink; c.stroke();
    c.restore();
  }
}
// moods blend: numbers mix, the mouth (a word) switches at the middle
function twMix(a, b, k) {
  if (k <= 0) return a; if (k >= 1) return Object.assign({}, b);
  const o = {};
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const va = a[key], vb = b[key];
    if (typeof va === 'number' || typeof vb === 'number') o[key] = lerp(va || 0, vb || 0, k);
    else o[key] = k < 0.5 ? (va === undefined ? vb : va) : (vb === undefined ? va : vb);
  }
  return o;
}

// ---------------------------------------------------------------- the curly arrow round the thumb (3D, screen space)
// k: how far it has swept; o: {u (where along the last bone), r (cm), sweep (rad), col, back (alpha of the part behind)}
function twCurl(c, pr, G, k, o = {}) {
  if (k <= 0.01) return;
  const T = G.thumb, N = G.nail, cen = fkLerp(T.pts[2], T.pts[3], o.u === undefined ? 0.3 : o.u);
  const r = o.r || 1.95, a0 = o.a0 === undefined ? -0.5 : o.a0, sweep = (o.sweep || 4.6) * E.outCubic(clamp(k));
  const dc = pr(cen)[3], P = [];
  for (let i = 0; i <= 44; i++) {
    const a = a0 + (sweep * i) / 44;
    P.push(pr(twAdd(cen, twAdd(twScale(N.r0, r * Math.cos(a)), twAdd(twScale(N.r1, r * Math.sin(a)), twScale(N.a, 0.35 * i / 44))))));
  }
  const col = o.col || '#FFD447', w = Math.max(6, pr(cen)[2] * 0.36), al = clamp(o.alpha === undefined ? 1 : o.alpha);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.lineCap = 'round'; c.lineJoin = 'round';
  for (let i = 0; i < P.length - 1; i++) {
    const behind = (P[i][3] + P[i + 1][3]) / 2 > dc + 0.15;
    const a = (behind ? (o.back === undefined ? 0.35 : o.back) : 1) * al;
    line(c, P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], w + 7, rgba('#0B0B1A', 0.85 * a));
  }
  for (let i = 0; i < P.length - 1; i++) {
    const behind = (P[i][3] + P[i + 1][3]) / 2 > dc + 0.15;
    const a = (behind ? (o.back === undefined ? 0.35 : o.back) : 1) * al;
    line(c, P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], w, rgba(col, a));
  }
  // the head
  const A = P[P.length - 2], B = P[P.length - 1], an = Math.atan2(B[1] - A[1], B[0] - A[0]), hs = w * 2.1;
  c.translate(B[0], B[1]); c.rotate(an);
  c.beginPath(); c.moveTo(hs * 0.9, 0); c.lineTo(-hs * 0.45, -hs * 0.75); c.lineTo(-hs * 0.45, hs * 0.75); c.closePath();
  c.lineWidth = 7; c.strokeStyle = rgba('#0B0B1A', 0.85 * al); c.stroke(); c.fillStyle = rgba(col, al); c.fill();
  c.restore();
  softDot(gctx, B[0], B[1], w * 3, col, 0.4 * al);
}

// ---------------------------------------------------------------- the brass key in its keyhole plate (screen space)
// at (x, y), its shaft along `rot` (the bit at +x, in the plate), scale s; turn 0 (edge-on) .. 1 (its face to us); k: in
function twKey(x, y, s, rot, turn, k, o = {}) {
  if (k <= 0.01) return;
  const c = ctx, kk = E.outBack(clamp(k), 2), wf = Math.max(0.13, Math.abs(Math.sin(clamp(turn, -0.2, 1.2) * Math.PI / 2)));
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.translate(x, y); c.rotate(rot); c.scale(s * kk, s * kk);
  // the plate (it never turns): an oval of brass with a keyhole, screwed on
  ellipse(c, 96, 0, 44, 62, TWC.brassDk); ellipse(c, 96, 0, 40, 58, TWC.brass);
  ellipse(c, 88, -16, 14, 26, rgba(TWC.brassHi, 0.6));
  for (const sy of [-42, 42]) { circle(c, 96, sy, 5, TWC.brassDk); line(c, 92, sy, 100, sy, 2, TWC.brass); }
  circle(c, 96, -8, 9, '#1A0E04'); c.beginPath(); c.moveTo(91, -6); c.lineTo(101, -6); c.lineTo(104, 18); c.lineTo(88, 18); c.closePath(); c.fillStyle = '#1A0E04'; c.fill();
  // the shaft (into the keyhole), the collar, the bow (a ring) that narrows as the key turns
  rrect(c, -40, -7 * wf - 2, 136, 14 * wf + 4, 6 * wf + 2); c.fillStyle = TWC.brassDk; c.fill();
  rrect(c, -40, -7 * wf, 134, 14 * wf, 6 * wf); c.fillStyle = TWC.brass; c.fill();
  line(c, -36, -4 * wf, 90, -4 * wf, 3 * wf, rgba(TWC.brassHi, 0.8));
  rrect(c, -52, -14 * wf - 2, 16, 28 * wf + 4, 5); c.fillStyle = TWC.brassDk; c.fill();
  c.save(); c.scale(1, wf);
  ellipse(c, -100, 0, 54, 50, TWC.brassDk); ellipse(c, -100, 0, 50, 46, TWC.brass);
  ellipse(c, -100, 0, 22, 18, '#2A1A08');
  ellipse(c, -116, -22, 18, 9, rgba(TWC.brassHi, 0.85), -0.5);
  c.restore();
  c.restore();
  softDot(gctx, x, y, 140 * s, '#FFD36A', 0.25 * clamp(k));
}

// ---------------------------------------------------------------- a quarter dial: how far the nail has turned
function twGauge(x, y, r, deg, k, hot, t) {
  if (k <= 0.01) return;
  const c = ctx, kk = E.outBack(clamp(k), 2);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.translate(x, y); c.scale(kk, kk);
  const col = hot > 0.5 ? '#FF5A6E' : '#7FE9FF';
  // the back: a fan from 0 (left) to 90 (up), the pivot at the bottom right... 0 deg = pointing left, 90 = up
  c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r + 26, Math.PI, Math.PI * 1.5); c.closePath();
  c.fillStyle = 'rgba(14,14,32,0.9)'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#0B0B1A'; c.stroke();
  c.beginPath(); c.arc(0, 0, r, Math.PI, Math.PI * 1.5); c.lineWidth = 6; c.strokeStyle = rgba('#FFFFFF', 0.85); c.stroke();
  // the filled part (how far it got)
  const a1 = Math.PI + (clamp(deg, 0, 95) / 90) * Math.PI / 2;
  c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r - 4, Math.PI, a1); c.closePath(); c.fillStyle = rgba(col, 0.28 + 0.25 * hot); c.fill();
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI + (i / 6) * Math.PI / 2, L = i % 3 === 0 ? 22 : 12;
    line(c, Math.cos(a) * r, Math.sin(a) * r, Math.cos(a) * (r - L), Math.sin(a) * (r - L), 4, '#FFFFFF');
  }
  // the needle
  line(c, 0, 0, Math.cos(a1) * (r - 8), Math.sin(a1) * (r - 8), 9, '#0B0B1A');
  line(c, 0, 0, Math.cos(a1) * (r - 8), Math.sin(a1) * (r - 8), 5, col);
  circle(c, 0, 0, 10, col);
  // the reading
  c.font = `900 ${Math.round(r * 0.42)}px Montserrat`; c.textAlign = 'right'; c.textBaseline = 'alphabetic';
  const txt = `${Math.round(clamp(deg, 0, 99))}°`;
  c.lineWidth = 10; c.strokeStyle = '#0B0B1A'; c.strokeText(txt, -14, -16);
  c.fillStyle = hot > 0.5 ? '#FF8A9A' : '#FFFFFF'; c.fillText(txt, -14, -16);
  c.restore();
  if (hot > 0.01) softDot(gctx, x - r * 0.4, y - r * 0.4, r * 1.4, '#FF5A6E', 0.5 * hot * (0.8 + 0.2 * Math.sin(t * 20)));
}

// ---------------------------------------------------------------- inside: the thumb's bones, the saddle, the stripe
// the bones over the glass (white, knobby ends); the fingers' bones faint. k: in
function twBones(c, pr, G, k, o = {}) {
  if (k <= 0.01) return;
  c.save(); c.globalAlpha = clamp(k);
  const bone = (A, B, r, al) => {
    const a = pr(A), b = pr(B), w = r * (a[2] + b[2]) / 2;
    c.globalAlpha = clamp(k) * al;
    fkCap(c, a, b, w * 1.12, w * 1.12, TWC.boneDk);
    fkCap(c, a, b, w * 0.86, w * 0.86, TWC.bone);
    for (const q of [a, b]) { circle(c, q[0], q[1], w * 1.38, TWC.boneDk); circle(c, q[0], q[1], w * 1.15, TWC.bone); }
  };
  for (const kk of FK_ORD) {
    const F = G.f[kk];
    bone([F.pts[0][0] * 0.55 + 0.1, 1.6, 0], F.pts[0], 0.36, 0.45);
    for (let i = 0; i < 3; i++) bone(fkLerp(F.pts[i], F.pts[i + 1], 0.06), fkLerp(F.pts[i], F.pts[i + 1], 0.94), 0.34 * (1 - 0.1 * i), 0.45);
  }
  const T = G.thumb;
  for (let i = 0; i < 3; i++) bone(fkLerp(T.pts[i], T.pts[i + 1], 0.04), fkLerp(T.pts[i], T.pts[i + 1], 0.96), [0.48, 0.42, 0.38][i], 1);
  c.restore();
}
// the stripe painted along the thumb's first bone (its metacarpal): it sits on the bone's surface on the nail's side, so it
// rolls round with the turn (seen face-on at phi 1, at the bone's edge at phi 0)
function twStripe(c, pr, G, k, o = {}) {
  if (k <= 0.01) return;
  const T = G.thumb, M = G.meta, rb = 0.5, P = [];
  for (let i = 0; i <= 10; i++) P.push(fkLerp(T.pts[0], T.pts[1], 0.12 + 0.76 * i / 10));
  const f = fkFacing(pr, P[5], M.n);
  if (f < -0.05) return;
  const Q = P.map((p) => pr(twAdd(p, twScale(M.n, rb * 1.02))));
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.lineCap = 'round'; c.globalAlpha = clamp(k) * clamp((f + 0.05) * 5);
  poly(c, Q.map((q) => [q[0], q[1]]), Math.max(4, Q[5][2] * 0.34), TWC.strapDk);
  poly(c, Q.map((q) => [q[0], q[1]]), Math.max(3, Q[5][2] * 0.24), TWC.stripe);
  c.restore();
}
// a little leather riding saddle at the thumb's root, its seat under the bone's end; k: in, rock: a tilt (rad)
function twSaddle(c, pr, G, k, t, o = {}) {
  if (k <= 0.01) return null;
  const T = G.thumb, q0 = pr(T.pts[0]), q1 = pr(T.pts[1]);
  const ux = q1[0] - q0[0], uy = q1[1] - q0[1], l = Math.hypot(ux, uy) || 1;
  const s = q0[2] / 27 * E.outBack(clamp(k), 2.2), cx = q0[0] - (ux / l) * q0[2] * 1.15, cy = q0[1] - (uy / l) * q0[2] * 1.15;
  const rot = Math.atan2(uy, ux) + Math.PI / 2 + (o.rock || 0);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.translate(cx, cy); c.rotate(rot); c.scale(s, s);
  c.globalAlpha = clamp(k * 1.5);
  // the stirrup on its strap, hanging below the seat
  line(c, 6, 20, 10, 70, 7, TWC.leatherDk);
  c.beginPath(); c.moveTo(-6, 70); c.quadraticCurveTo(10, 98, 26, 70); c.lineWidth = 6; c.strokeStyle = '#B8BCC8'; c.stroke(); line(c, -8, 70, 28, 70, 6, '#B8BCC8');
  // the skirt (the flap), the seat dipping in the middle, the horn at the front, the cantle behind
  c.beginPath(); c.moveTo(-40, 6); c.quadraticCurveTo(-46, 40, -20, 46); c.lineTo(34, 46); c.quadraticCurveTo(54, 40, 46, 6); c.closePath();
  c.fillStyle = TWC.leatherDk; c.fill();
  c.beginPath(); c.moveTo(-36, 8); c.quadraticCurveTo(-40, 36, -18, 40); c.lineTo(30, 40); c.quadraticCurveTo(48, 34, 42, 8); c.closePath();
  c.fillStyle = TWC.leather; c.fill();
  c.beginPath(); c.moveTo(-62, -20); c.quadraticCurveTo(-50, -8, -30, -4); c.quadraticCurveTo(0, 6, 30, -4); c.quadraticCurveTo(52, -10, 60, -30);
  c.lineTo(68, -26); c.quadraticCurveTo(62, 14, 30, 16); c.lineTo(-30, 16); c.quadraticCurveTo(-64, 12, -70, -14); c.closePath();
  c.fillStyle = TWC.leatherDk; c.fill();
  c.beginPath(); c.moveTo(-58, -16); c.quadraticCurveTo(-48, -4, -30, 0); c.quadraticCurveTo(0, 9, 30, 0); c.quadraticCurveTo(50, -6, 58, -24);
  c.quadraticCurveTo(58, 8, 30, 10); c.lineTo(-30, 10); c.quadraticCurveTo(-58, 8, -58, -16); c.closePath();
  c.fillStyle = TWC.leatherHi; c.fill();
  // the horn
  rrect(c, 54, -52, 12, 28, 5); c.fillStyle = TWC.leatherDk; c.fill(); ellipse(c, 60, -54, 11, 6, TWC.leather);
  // stitching
  c.setLineDash([5, 5]); c.lineWidth = 2; c.strokeStyle = TWC.stitch;
  c.beginPath(); c.moveTo(-30, 36); c.lineTo(28, 36); c.moveTo(-50, -10); c.quadraticCurveTo(0, 12, 50, -14); c.stroke(); c.setLineDash([]);
  c.restore();
  return { x: cx, y: cy, s, rot };
}
// curved arrows on the saddle's seat: the bone rides it and is turned (k: in, sweep: how far)
function twSaddleArrows(c, S, k, t) {
  if (!S || k <= 0.01) return;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.translate(S.x, S.y); c.rotate(S.rot); c.scale(S.s, S.s);
  c.lineCap = 'round';
  const sw = E.outCubic(clamp(k));
  for (const sd of [-1, 1]) {
    c.beginPath(); c.arc(0, 40, 110, -Math.PI / 2 - sd * 0.15, -Math.PI / 2 - sd * (0.15 + 0.7 * sw), sd > 0);
    c.lineWidth = 16; c.strokeStyle = '#0B0B1A'; c.stroke(); c.lineWidth = 9; c.strokeStyle = '#FFD447'; c.stroke();
  }
  c.restore();
}

// ---------------------------------------------------------------- the marshmallow (screen space)
// at (x, y), size s (px of its height), rot; sq 0..1 squished between thumb and pinky; tan 0..1 toasted
function twMarsh(x, y, s, rot, sq = 0, o = {}) {
  const c = ctx, w = s * 0.92 * (1 + 0.55 * sq), h = s * (1 - 0.4 * sq);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.translate(x, y); c.rotate(rot);
  ellipse(c, 0, h * 0.5, w * 0.5, h * 0.17, 'rgba(0,0,0,0.18)');
  rrect(c, -w / 2, -h / 2, w, h, Math.min(w, h) * 0.3); c.fillStyle = TWC.marshSh; c.fill();
  rrect(c, -w / 2 + s * 0.04, -h / 2, w - s * 0.08, h - s * 0.05, Math.min(w, h) * 0.28); c.fillStyle = TWC.marsh; c.fill();
  ellipse(c, 0, -h / 2 + h * 0.13, w * 0.46, h * 0.15, '#FFFFFF');
  ellipse(c, -w * 0.2, -h * 0.05, w * 0.08, h * 0.22, 'rgba(255,255,255,0.9)');
  if (o.tan) { c.globalAlpha = clamp(o.tan); ellipse(c, w * 0.15, h * 0.25, w * 0.2, h * 0.12, TWC.marshTan); }
  c.restore();
}

// ---------------------------------------------------------------- the NO TWIST strap round the thumb, its padlock
// two items for fkDraw's depth sort: the strap's back half (behind the bone) and its front half with the padlock
function twLockItems(c, pr, G, k, t) {
  if (k <= 0.01) return [];
  const T = G.thumb, A = T.pts[1], B = T.pts[2], cen = fkLerp(A, B, 0.42), ax = twNorm(twSub(B, A));
  const r0 = twNorm(twOrth([0, 0, 1], ax)), r1 = twCross(ax, r0), rr = lerp(T.rad[1], T.rad[2], 0.42) + 0.16;
  const sc = 1 + 0.6 * (1 - E.outBack(clamp(k), 2.4));
  const P = [];
  for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2; P.push(pr(twAdd(cen, twAdd(twScale(r0, rr * sc * Math.cos(a)), twScale(r1, rr * sc * Math.sin(a)))))); }
  const dc = pr(cen)[3], w = pr(cen)[2] * 0.5;
  const half = (front) => () => {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.lineCap = 'round'; c.globalAlpha = clamp(k * 2);
    for (let i = 0; i < P.length - 1; i++) {
      const isF = (P[i][3] + P[i + 1][3]) / 2 <= dc;
      if (isF !== front) continue;
      line(c, P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], w + 5, TWC.strapDk);
      line(c, P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], w, front ? TWC.strap : '#A8202A');
      if (front) line(c, P[i][0], P[i][1] - w * 0.22, P[i + 1][0], P[i + 1][1] - w * 0.22, w * 0.22, rgba(TWC.strapHi, 0.8));
    }
    if (front) {   // the padlock, hanging from the strap's lowest point on screen
      let lo = P[0]; for (const q of P) if (q[1] > lo[1] && q[3] <= dc + 0.3) lo = q;
      const s = pr(cen)[2] / 34, sw = 0.12 * Math.sin(t * 7) * (1 - clamp(k - 1));
      c.translate(lo[0], lo[1]); c.rotate(sw); c.scale(s, s);
      c.beginPath(); c.arc(0, 18, 14, Math.PI, 0); c.lineWidth = 7; c.strokeStyle = '#B8BCC8'; c.stroke();
      rrect(c, -22, 16, 44, 36, 7); c.fillStyle = '#F2B632'; c.fill(); rrect(c, -22, 16, 44, 9, 4); c.fillStyle = '#FFD87A'; c.fill();
      circle(c, 0, 34, 5, '#5A3608'); c.fillStyle = '#5A3608'; c.fillRect(-2, 34, 4, 10);
    }
    c.restore();
  };
  return [{ z: dc + rr * 0.6, fn: half(false) }, { z: dc - rr * 1.2, fn: half(true) }];
}

// ---------------------------------------------------------------- the score: number badges and the palm's crease
function twBadge(x, y, r, num, k, col = '#FFD447', glow = 0) {
  if (k <= 0.01) return;
  const c = ctx, s = E.outBack(clamp(k), 2.4) * r;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.translate(x, y); c.scale(s / 40, s / 40);
  circle(c, 0, 0, 44, '#0B0B1A'); circle(c, 0, 0, 40, '#141428');
  c.lineWidth = 6; c.strokeStyle = col; c.beginPath(); c.arc(0, 0, 40, 0, 7); c.stroke();
  c.font = `900 ${String(num).length > 1 ? 42 : 50}px Montserrat`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = col; c.fillText(String(num), 0, 3);
  c.restore();
  if (glow > 0.01) softDot(gctx, x, y, s * 2.4, col, 0.6 * glow);
}
// the palm's crease where the 10 is (the same line fkDraw paints), lit up
function twCrease(c, pr, k, t) {
  if (k <= 0.01) return null;
  const P = [[-3.6, 6.9, 1.25], [-2.6, 7.18, 1.33], [-1.6, 7.4, 1.38], [-0.6, 7.58, 1.39], [0.4, 7.7, 1.38]].map(pr);
  const w = P[2][2] * 0.2;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.lineCap = 'round'; c.lineJoin = 'round';
  const pulse = 0.85 + 0.15 * Math.sin(t * 9);
  poly(c, P.map((q) => [q[0], q[1]]), w * 2.2, rgba('#0B3A24', 0.7 * k));
  poly(c, P.map((q) => [q[0], q[1]]), w, rgba('#6CFFB4', k * pulse));
  c.restore();
  for (const q of P) softDot(gctx, q[0], q[1], w * 5, '#4DFFB4', 0.45 * k * pulse);
  return P[2];
}

// ---------------------------------------------------------------- the thumb's edge over the hand
// the thumb and the palm are one skin colour, and without an edge the thumb melts into the palm (the first stills of
// 21 Dec 2026): a soft shadow it casts on the palm and a thin darker line round it. One item, drawn after the palm and
// the fingers behind it, before the thumb's own bones (their fills cover the inner half of the line and the seams).
function twCapPath(c, a, b, ra, rb) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
  if (L < Math.abs(ra - rb) + 0.5) { c.moveTo(a[0] + Math.max(ra, 0.5), a[1]); c.arc(a[0], a[1], Math.max(ra, 0.5), 0, 2 * Math.PI); c.closePath(); return; }
  const an = Math.atan2(dy, dx), d = Math.acos(clamp((ra - rb) / L, -1, 1));
  c.moveTo(a[0] + ra * Math.cos(an + d), a[1] + ra * Math.sin(an + d));
  c.arc(a[0], a[1], ra, an + d, an - d + 2 * Math.PI);
  c.arc(b[0], b[1], rb, an - d, an + d);
  c.closePath();
}
function twThumbEdgeItem(c, pr, G, o = {}) {
  const T = G.thumb, Tp = T.pts.map(pr);
  let zmax = -1e9;
  for (let i = 0; i < 3; i++) zmax = Math.max(zmax, (Tp[i][3] + Tp[i + 1][3]) / 2 - 0.05 * i);
  return { z: zmax + 0.012, fn: () => paint(() => {
    const k = Tp[2][2], al = o.alpha === undefined ? 1 : o.alpha;
    c.save();
    c.filter = `blur(${Math.max(2, k * 0.3).toFixed(1)}px)`;
    c.translate(k * 0.2, k * 0.32);
    c.beginPath();
    for (let i = 0; i < 3; i++) twCapPath(c, Tp[i], Tp[i + 1], T.rad[i] * Tp[i][2], T.rad[i + 1] * Tp[i + 1][2]);
    c.fillStyle = rgba('#6E2A1C', 0.3 * al); c.fill();
    c.restore();
    c.save();
    c.lineWidth = Math.max(2.5, k * 0.11); c.strokeStyle = rgba('#A0543C', 0.85 * al); c.lineJoin = 'round';
    c.beginPath();
    for (let i = 0; i < 3; i++) twCapPath(c, Tp[i], Tp[i + 1], T.rad[i] * Tp[i][2], T.rad[i + 1] * Tp[i + 1][2]);
    c.stroke();
    c.restore();
  }) };
}
