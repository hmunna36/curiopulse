// pp_hand.js — his hand as a STAGE (built on one-finger's fist3d.js and flip-your-hand's fl_arm.js).
// His forearm lies across the picture, fingers to the right; "up" is the arm frame's +z whether the back (phi PI) or the
// palm (phi 0) is on top, so things can stand on it, be pinched up from it, or be thrown off it.
// - ppHero(cam, t, o): the hiker with that arm in front of him and his other hand pinching (o.pinch = {T: where the two
//   fingertips meet, on screen, dir: the way they point, open 0..1, u: px per cm})
// - ppOn(P2, side, x, y, h): the screen point h cm above the hand's top at (x across, y toward the fingers)
// - ppTent: the skin pulled up like a tent (with the camper's cloth door) · ppRumple: loose skin lying in soft folds
// - ppGlass: a round window into the palm · ppSwell: the back of the hand blown up like an airbed · ppMitten: a baggy mitten
'use strict';
const PI = Math.PI;
const PPPAL = Object.assign({}, PAL, { shortSleeve: true });
const PPC = { skin: '#EFB28C', skinHi: '#FFD3B4', skinLn: '#C97B58', palm: '#F6BD9C', red: '#FF5A4E', in: '#4A1F4E', wool: '#E8434F', woolDk: '#B8253F', woolHi: '#FF8A7E', cuff: '#FFF1DC', cuffDk: '#E2C6A0' };
const PP_H = {
  flat: FL_HAND.flat,
  easy: { I: [0.04, 0.10, 0.08], M: [0.02, 0.08, 0.08], R: [0.05, 0.12, 0.08], L: [0.10, 0.16, 0.10], lean: { I: -0.09, M: 0, R: 0.06, L: 0.15 }, thumb: [[2.6, 1.9, 0.5], [4.9, 3.5, 0.8], [6.9, 4.9, 1.0], [8.5, 6.1, 0.9]] },
  back: { I: [0.04, 0.10, 0.08], M: [0.02, 0.08, 0.08], R: [0.05, 0.12, 0.08], L: [0.10, 0.16, 0.10], lean: { I: -0.09, M: 0, R: 0.06, L: 0.15 }, thumb: [[2.6, 2.0, 0.7], [3.9, 4.5, 1.5], [4.0, 6.6, 2.2], [3.6, 8.2, 2.5]] },
  cup: { I: [0.42, 0.40, 0.24], M: [0.40, 0.44, 0.28], R: [0.42, 0.46, 0.28], L: [0.46, 0.48, 0.3], lean: { I: -0.05, M: 0, R: 0.04, L: 0.1 }, thumb: [[2.7, 2.0, 0.6], [4.7, 4.2, 2.0], [5.8, 6.1, 3.1], [6.2, 7.8, 3.9]] },
  fist: { I: [1.50, 1.72, 1.0], M: [1.52, 1.74, 1.05], R: [1.54, 1.72, 1.05], L: [1.58, 1.7, 1.0], lean: { I: -0.02, M: 0, R: 0.02, L: 0.04 }, thumb: [[2.8, 2.1, 0.6], [4.15, 4.6, 1.3], [3.9, 6.9, 2.3], [2.7, 8.3, 3.3]] },
};
// ---------------------------------------------------------------- his other hand, pinching: seen from the side, fingertips down, in a teal
// fingerless glove (so nobody mixes it up with the hand being tested). T = where the two fingertips meet (screen), k px per cm, rot = the whole hand
// turned about T (+ = the palm goes over to the right), open 0..1 (the tips apart), o: {fan 0..1, arm: [x, y] the way the forearm leaves, press 0..1}
const PPG = { glove: '#17B3A6', gloveDk: '#0E8A80', gloveLt: '#58DDD0', cuff: '#0C6E68' };
function ppGloveHand(c, T, k, rot, open = 0, o = {}) {
  const op = clamp(open, 0, 1.4), fan = o.fan === undefined ? 1 : o.fan, cs = Math.cos(rot), sn = Math.sin(rot), P = (x, y) => [T[0] + (x * cs - y * sn) * k, T[1] + (x * sn + y * cs) * k];
  const cap = (a, b, ra, rb, col) => fkCap(c, P(...a), P(...b), ra * k, rb * k, col), SK = PAL.skin;
  const it = [0.62 + 1.25 * op, -0.35 - 0.55 * op], ij = [3.0 + 0.9 * op, -2.5 - 0.35 * op], im = [4.35 + 0.35 * op, -5.7], ik = [3.9, -9.9];
  const tt = [-0.68 - 1.15 * op, -0.35 - 0.45 * op], tj = [-3.0 - 0.75 * op, -4.0 - 0.2 * op], tb = [-1.7, -9.0];
  const wr = P(2.6, -16.2), far = o.arm ? [wr[0] + o.arm[0], wr[1] + o.arm[1]] : P(4.6, -30);
  actor(() => {
    // the forearm and the coat's sleeve
    const dx = far[0] - wr[0], dy = far[1] - wr[1], dl = Math.hypot(dx, dy) || 1, at = (d) => [wr[0] + dx / dl * d * k, wr[1] + dy / dl * d * k];
    fkCap(c, at(5.4), far, 3.5 * k, 3.9 * k, PAL.coat); fkCap(c, at(5.2), at(6.2), 3.65 * k, 3.7 * k, PAL.coatSh); fkCap(c, at(-0.6), at(4.6), 2.35 * k, 2.5 * k, SK);
    // little, ring and middle fingers, fanned out behind
    const F = [[[6.0, -12.9], [9.4 - 1.6 * (1 - fan), -11.3], [11.2 - 3.2 * (1 - fan), -9.0], [11.4 - 4.2 * (1 - fan), -7.0], 0.80], [[5.9, -11.7], [9.2 - 1.4 * (1 - fan), -9.0], [10.2 - 2.8 * (1 - fan), -6.1], [9.7 - 3.6 * (1 - fan), -3.9], 0.90], [[5.3, -10.6], [7.6 - 0.8 * (1 - fan), -7.0], [7.9 - 1.8 * (1 - fan), -3.9], [6.9 - 2.4 * (1 - fan), -1.9], 0.95]];
    for (const f of F) { const r = f[4]; cap(f[2], f[3], r * 0.92, r * 0.78, SK); cap(f[1], [lerp(f[1][0], f[2][0], 0.86), lerp(f[1][1], f[2][1], 0.86)], r * 1.06, r * 1.02, PPG.glove); cap(f[0], [lerp(f[0][0], f[1][0], 1), lerp(f[0][1], f[1][1], 1)], r * 1.12, r * 1.06, PPG.glove); }
    // the palm of the glove
    const H = [[-2.1, -8.4], [-2.3, -11.0], [-0.4, -15.4], [1.0, -16.8], [4.4, -16.8], [6.6, -14.0], [6.9, -11.6], [5.6, -9.4], [2.6, -9.2]].map((q) => P(...q));
    c.fillStyle = PPG.glove; fkSmooth(c, H); c.fill();
    cap([0.4, -16.4], [4.8, -16.6], 1.0, 1.0, PPG.cuff);
    // index finger
    cap(ij, it, 0.86, 0.76, SK); cap(im, [lerp(im[0], ij[0], 0.84), lerp(im[1], ij[1], 0.84)], 1.0, 0.98, PPG.glove); cap(ik, im, 1.12, 1.03, PPG.glove);
    // thumb
    cap(tj, tt, 1.06, 0.86, SK); cap(tj, [lerp(tj[0], tt[0], 0.22), lerp(tj[1], tt[1], 0.22)], 1.18, 1.14, PPG.glove); cap(tb, tj, 1.42, 1.18, PPG.glove);
  });
  paint(() => {
    const n = (a, b, u, r, s) => { const q = P(lerp(a[0], b[0], u), lerp(a[1], b[1], u)), a2 = P(...a), b2 = P(...b), an = Math.atan2(b2[1] - a2[1], b2[0] - a2[0]); c.save(); c.translate(q[0], q[1]); c.rotate(an); ellipse(c, 0, s * r * 0.42 * k, r * 0.86 * k, r * 0.40 * k, FKC.nailEdge); ellipse(c, 0.02 * k, s * r * 0.42 * k, r * 0.70 * k, r * 0.30 * k, FKC.nail); c.restore(); };
    n(ij, it, 0.80, 0.80, -1); n(tj, tt, 0.80, 0.90, 1);
    const q1 = P(0.6, -14.6), q2 = P(3.9, -11.2); c.beginPath(); c.moveTo(q1[0], q1[1]); const qm = P(0.9, -12.2); c.quadraticCurveTo(qm[0], qm[1], q2[0], q2[1]); c.lineWidth = 0.28 * k; c.lineCap = 'round'; c.strokeStyle = PPG.gloveLt; c.stroke();
  });
  return { wr, tips: [P(...it), P(...tt)] };
}
// ---------------------------------------------------------------- the hiker with his stage arm
// o: {x, y, s (rig), face, hrot, hdx, hdy, pose, arm: {w (world point of the wrist), u (world px per cm), yaw, tilt, phi, hand, glass, over(P2, G), under(P2, G), noArm},
//     pinch: {T [screen], k (screen px per cm), rot, open, fan, arm [dx, dy]} | null, pal, post, noLegs, noArmR}
function ppHero(cam, t, o) {
  const pose = Object.assign({}, o.pose || POSES.stand); let PH = null;
  const st = { x: o.x, y: o.y, s: o.s, pose, face: o.face || FACES.calm, headRot: o.hrot || 0, headDX: o.hdx || 0, headDY: o.hdy || 0, noLegs: o.noLegs, noArms: !!o.noArmsAll || (!!(o.pinch || o.noArmR) && !!o.arm), hideArm: o.arm ? 'L' : undefined };
  const r = charLayer(cam, st, t, { pal: o.pal || PPPAL, post: o.post });
  if (o.table) { applyCam(cam); ppTable(t, o.table === true ? 1166 : o.table); }
  screenSpace();
  let S = null;
  if (o.arm) {
    const a = o.arm, V = a.V || flView(cam, a.w, a.u, a.yaw === undefined ? 0.95 : a.yaw, PI / 2 + (a.tilt === undefined ? -0.03 : a.tilt), a.pitch || 0), P2 = flProj(V, a.phi, a.L), G = flGeo(a.hand || PP_H.flat);
    if (a.puff > 0.01) for (const k of FK_ORD) G.f[k].rad = G.f[k].rad.map((r, i) => r * (1 + (i < 2 ? 0.46 : 0.30) * a.puff));
    const sh = toScreen(cam, ...toWorld(st, r.shL)), e = P2.pa([0, -P2.L - 0.6, 0]), z = o.s * cam.zoom;
    S = { P2, G, V, u: a.u * cam.zoom, z };
    if (a.under) a.under(P2, G);
    actor(() => {
      const d = Math.hypot(e[0] - sh[0], e[1] - sh[1]) || 1, ux = (e[0] - sh[0]) / d, uy = (e[1] - sh[1]) / d;
      if (!a.noArm) line(ctx, sh[0], sh[1], e[0] - ux * 10 * z, e[1] - uy * 10 * z, 46 * z, PAL.coat);
      if (a.sleeve) { const kk = P2.pa([0, 0, 0])[2], el = P2.pa([0.1, -8.6, 0]); fkCap(ctx, [sh[0] + 8 * z, sh[1] + 14 * z], el, 25 * z, 3.4 * kk, PAL.coat); }   // the upper arm, behind the raised hand
      flDraw(ctx, P2, G, { t, watch: false, plain: true, extraPts: a.extraPts, noThumb: a.noThumb, marks: a.marks, items: a.items ? a.items(P2, G) : [] });
      if (a.sleeve) { const kk = P2.pa([0, 0, 0])[2], P = (y) => P2.pa([0.1, -y, 0]); fkCap(ctx, P(5.0), P(8.6), 3.25 * kk, 3.5 * kk, PAL.coat); const band = (y0, y1, r, col) => { const a1 = P(y0), b1 = P(y1), L = Math.hypot(b1[0] - a1[0], b1[1] - a1[1]) || 1, nx = -(b1[1] - a1[1]) / L * r * kk, ny = (b1[0] - a1[0]) / L * r * kk; ctx.beginPath(); ctx.moveTo(a1[0] + nx, a1[1] + ny); ctx.quadraticCurveTo(a1[0] + (b1[0] - a1[0]) * 0.8, a1[1] + (b1[1] - a1[1]) * 0.8, a1[0] - nx, a1[1] - ny); ctx.lineTo(b1[0] - nx, b1[1] - ny); ctx.quadraticCurveTo(b1[0] + (b1[0] - a1[0]) * 0.8, b1[1] + (b1[1] - a1[1]) * 0.8, b1[0] + nx, b1[1] + ny); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }; band(2.6, 4.4, 3.55, PAL.coatSh); band(2.95, 3.95, 3.62, PAL.coatHi); }
      else if (!a.noArm) { line(ctx, e[0] - ux * 16 * z, e[1] - uy * 16 * z, e[0] - ux * 1 * z, e[1] - uy * 1 * z, 56 * z, PAL.coatSh); line(ctx, e[0] - ux * 14 * z, e[1] - uy * 14 * z, e[0] - ux * 5 * z, e[1] - uy * 5 * z, 50 * z, PAL.coatHi); }
    });
    if (a.over) a.over(P2, G);
  }
  if (o.pinch) { screenSpace(); PH = ppGloveHand(ctx, o.pinch.T, o.pinch.k, o.pinch.rot, o.pinch.open || 0, o.pinch); }
  screenSpace();
  return { r, st, S, PH };
}
// ---------------------------------------------------------------- points on the stage
const PP_TOP = { back: 1.36, palm: 1.45 };
function ppOn(P2, side, x, y, h = 0) { return P2.ph([x, y, side === 'back' ? -(PP_TOP.back + h) : PP_TOP.palm + h]); }
// a smooth path through points
function ppCurve(c, P, close = false) { c.beginPath(); c.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length - 1; i++) { const m = [(P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2]; c.quadraticCurveTo(P[i][0], P[i][1], m[0], m[1]); } const e = P[P.length - 1]; c.lineTo(e[0], e[1]); if (close) c.closePath(); }
// ---------------------------------------------------------------- the skin pulled up like a tent
// at (x0, y0) on the hand, h cm high; o: {side, rx, ry, lean (cm the peak leans toward the fingers), door 0..1 (the camper's cloth door), dark, peek(c, p, k)}
function ppTent(c, P2, h, t, o = {}) {
  if (h < 0.05) return null;
  const side = o.side || 'back', x0 = o.x0 === undefined ? 0.2 : o.x0, y0 = o.y0 === undefined ? 5.0 : o.y0, rx = o.rx || 1.9, ry = (o.ry || 2.9) * (0.82 + 0.18 * clamp(h / 3)), ln = o.lean || 0, n = 14, pw = o.p || 1.75, tp = 0.07;
  const f = (v) => tp + (1 - tp) * Math.pow(1 - v, pw), at = (v, sy, sx = 0) => ppOn(P2, side, x0 + sx * rx * f(v), y0 + ln * v * v + sy * ry * f(v), h * v);
  const Lf = [], Rt = [];
  for (let i = 0; i <= n; i++) { const v = i / n; Lf.push(at(v, -1)); Rt.push(at(v, 1)); }
  const s2 = side === 'back' ? -1 : 1, base = [];
  for (let i = 0; i <= 12; i++) { const a = i / 12 * PI; base.push(ppOn(P2, side, x0 + s2 * rx * Math.sin(a), y0 + ry * Math.cos(a), 0)); }   // the near side of the foot, right to left
  c.beginPath(); c.moveTo(Lf[0][0], Lf[0][1]); for (const q of Lf) c.lineTo(q[0], q[1]); for (const q of Rt.slice().reverse()) c.lineTo(q[0], q[1]); for (const q of base) c.lineTo(q[0], q[1]); c.closePath();
  c.fillStyle = o.col || (side === 'back' ? PPC.skin : PPC.palm); c.fill();
  const top = at(1, 0), k = P2.ph([x0, y0, 0])[2];
  paint(() => {
    // stretch lines from the pinch down the sides, and the foot melting into the hand
    c.lineCap = 'round';
    for (const [sy, a] of [[-0.62, 0.5], [-0.3, 0.32], [0.34, 0.32], [0.64, 0.5]]) { const Q = []; for (let i = 2; i <= 11; i++) { const v = i / 13; const q = at(v, sy, s2 * 0.55 * (1 - Math.abs(sy))); Q.push(q); } ppCurve(c, Q); c.lineWidth = Math.max(2, k * 0.055); c.strokeStyle = rgba(PPC.skinLn, a); c.stroke(); }
    const Q = []; for (let i = 5; i <= 12; i++) Q.push(at(i / 13, -0.8, s2 * 0.2)); ppCurve(c, Q); c.lineWidth = Math.max(3, k * 0.13); c.strokeStyle = rgba('#FFE6D2', 0.75); c.stroke();
  });
  return { top, k, at };
}
// the camper's guy ropes: from just under the pinch to a woven bracelet at his wrist and a loop round his middle finger (nothing goes into the skin)
function ppGuys(c, P2, G, R, k, t) {
  if (!R || k < 0.05) return;
  const bl = [], pr = P2.ph, kk = R.k, a = R.at(0.86, 0);
  for (const [y, w, col] of [[0.55, 0.62, '#E8434F'], [0.55, 0.22, '#FFF1DC']]) { const A = []; for (let i = 0; i <= 14; i++) { const th = i / 14 * PI; A.push(pr([0.15 - 2.72 * Math.cos(th), y, -1.42 * Math.sin(th)])); } bl.push([A, w, col]); }
  actor(() => { ppCurve(c, bl[0][0]); c.lineCap = 'butt'; c.lineWidth = bl[0][1] * kk; c.strokeStyle = bl[0][2]; c.stroke(); }); paint(() => { ppCurve(c, bl[1][0]); c.lineWidth = bl[1][1] * kk; c.strokeStyle = bl[1][2]; c.setLineDash([kk * 0.3, kk * 0.26]); c.stroke(); c.setLineDash([]); });
  const F = G.f.M, l0 = pr(fkSegPt(G, 'M', 0, 0.42, 'back', 1.08)), lA = pr([F.pts[0][0] - 0.95, lerp(F.pts[0][1], F.pts[1][1], 0.42), F.pts[0][2]]), lB = pr([F.pts[0][0] + 0.95, lerp(F.pts[0][1], F.pts[1][1], 0.42), F.pts[0][2]]);
  c.beginPath(); c.moveTo(lA[0], lA[1]); c.quadraticCurveTo(l0[0], l0[1] - kk * 0.25, lB[0], lB[1]); c.lineWidth = 0.34 * kk; c.lineCap = 'round'; c.strokeStyle = '#E8434F'; c.stroke();
  const w0 = pr([0.15, 0.55, -1.46]); for (const e of [w0, l0]) { const m = [(a[0] + e[0]) / 2, (a[1] + e[1]) / 2 + 5 * Math.sin(t * loopW(5) + e[0])]; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(m[0], m[1], lerp(a[0], e[0], k), lerp(a[1], e[1], k)); c.lineCap = 'round'; c.lineWidth = 0.27 * kk; c.strokeStyle = '#8A5A3A'; c.stroke(); c.lineWidth = 0.17 * kk; c.strokeStyle = '#FFF4DC'; c.stroke();
    if (k > 0.9) [0.30, 0.52, 0.74].forEach((u, i) => { const x = (1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * m[0] + u * u * e[0], y = (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * m[1] + u * u * e[1], an = Math.atan2(e[1] - a[1], e[0] - a[0]) + (e[0] < a[0] ? PI : 0), z = 0.40 * kk; c.save(); c.translate(x, y); c.rotate(an); c.beginPath(); c.moveTo(-z, 0); c.lineTo(z, 0); c.lineTo(0.22 * z * Math.sin(t * loopW(8) + i * 2 + e[0]), 1.75 * z); c.closePath(); c.fillStyle = ['#FF4F5E', '#FFD447', '#22C3B4'][i]; c.fill(); c.restore(); }); }
  circle(c, a[0], a[1], 0.20 * kk, '#FFF4DC');
}
// ---------------------------------------------------------------- loose skin lying in soft folds across the back of the hand; amt 1 = loose, 0 = pulled flat
function ppRumple(c, P2, amt, t, o = {}) {
  const ys = o.ys || [2.9, 4.4, 5.9, 7.4], k0 = P2.ph([0, 5, 0])[2];
  if (amt > 0.03) paint(() => { for (let i = 0; i < ys.length; i++) {
    const y = ys[i], hh = (0.50 + 0.10 * (i % 2)) * amt, wd = 0.62, bow = (u) => 0.45 * Math.sin(u * PI) + 0.10 * Math.sin(u * 7 + i * 2);
    const ring = (dy, h) => { const Q = []; for (let j = 0; j <= 14; j++) { const u = j / 14, e = Math.pow(Math.sin(PI * Math.min(1, u * 0.94 + 0.06)), 0.7); Q.push(ppOn(P2, 'back', lerp(2.5, -2.7, u), y + bow(u) + dy * e, h * e)); } return Q; };
    const Lf = ring(-wd, -0.04), Tp = ring(0, hh), Rr = ring(wd, -0.04);
    c.beginPath(); c.moveTo(Lf[0][0], Lf[0][1]); for (const q of Tp) c.lineTo(q[0], q[1]); for (const q of Rr.slice().reverse()) c.lineTo(q[0], q[1]); c.closePath(); c.fillStyle = PPC.skin; c.fill();
    const m = ring(0, hh * 0.7)[7], e0 = ring(0, hh * 0.7)[3], an = Math.atan2(m[1] - e0[1], m[0] - e0[0]), blob = (q, rx, ry, col, al) => { c.save(); c.translate(q[0], q[1]); c.rotate(an); c.scale(rx, ry); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(${col},${al})`); g.addColorStop(0.55, `rgba(${col},${al * 0.55})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); c.restore(); };
    const L = Math.hypot(m[0] - e0[0], m[1] - e0[1]) * 1.9, sh2 = ring(wd * 1.05, 0.0)[7]; blob(sh2, L, k0 * 0.62, '196,112,76', 0.50 * amt); blob([m[0], m[1]], L * 0.95, k0 * 0.50, '255,226,204', 0.95 * amt);
  } });
  const g = clamp(1 - amt * 1.6);      // pulled flat: a tight shine
  if (g > 0.02 && o.shine !== false) paint(() => { for (const [x0, y0, y1, w] of [[-0.9, 2.2, 7.0, 0.30], [0.5, 3.0, 5.4, 0.14]]) { const P = []; for (let j = 0; j <= 8; j++) P.push(ppOn(P2, 'back', x0, lerp(y0, y1, j / 8), 0.02)); ppCurve(c, P); c.lineCap = 'round'; c.lineWidth = k0 * w; c.strokeStyle = rgba('#FFF4EA', 0.7 * g); c.stroke(); } });
}
// the four knuckles and the gaps between the curled fingers of a fist, so it reads as a fist
function ppKnuckles(c, P2, G, a = 1) {
  if (a < 0.05) return; const pr = P2.ph;
  paint(() => { c.lineCap = 'round'; for (const [p, q] of [['I', 'M'], ['M', 'R'], ['R', 'L']]) { const A = []; for (let i = 0; i <= 5; i++) { const v = lerp(0.04, 0.92, i / 5), m = fkSegPt(G, p, 0, v, 'back', 0.84), m2 = fkSegPt(G, q, 0, v, 'back', 0.84); A.push(pr([(m[0] + m2[0]) / 2, (m[1] + m2[1]) / 2, (m[2] + m2[2]) / 2])); } const k = A[0][2]; ppCurve(c, A); c.lineWidth = 0.12 * k; c.strokeStyle = `rgba(176,96,64,${0.62 * a})`; c.stroke(); } });
}
// a target ring lying on the palm
function ppRing(c, P2, side, x, y, r, col, k = 1, a = 1) {
  if (k <= 0.02) return;
  const P = []; for (let i = 0; i <= 28; i++) { const th = i / 28 * PI * 2; P.push(ppOn(P2, side, x + r * k * Math.sin(th), y + r * k * Math.cos(th), 0.02)); }
  const s = P2.ph([x, y, 0])[2];
  paint(() => { poly(c, P.map((q) => [q[0], q[1]]), s * 0.24, rgba('#3A1030', 0.45 * a), true); poly(c, P.map((q) => [q[0], q[1]]), s * 0.14, rgba(col, a), true); });
}

// ---------------------------------------------------------------- the hand in a baggy mitten (3D, palm or back up), and the wool pulled up from its palm
function ppMitt3(c, P2, t, o = {}) {
  const lo = o.loose === undefined ? 1 : o.loose, wb = 0.18 * Math.sin(t * loopW(7)) * lo, pts = [];
  for (let i = 0; i <= 10; i++) { const u = i / 10, y = lerp(0.6, 21.2, u), w = (u < 0.75 ? lerp(3.6, 5.1, Math.sin(u / 0.75 * PI / 2)) : 5.1 * Math.sqrt(Math.max(0.02, 1 - Math.pow((u - 0.75) / 0.25, 2)))) + 0.25 * Math.sin(u * 17 + 1) * lo + wb * u; for (const [x, z] of [[-w, 0], [w, 0], [-w * 0.72, 2.1], [w * 0.72, 2.1], [-w * 0.72, -2.1], [w * 0.72, -2.1]]) pts.push([0.2 + x, y, z]); }
  const Q = pts.map((p) => P2.ph(p)), kk = P2.ph([0, 5, 0])[2];
  actor(() => {
    c.fillStyle = PPC.wool; fkSmooth(c, fkHull(Q.map((q) => [q[0], q[1]]))); c.fill();
    const A = P2.ph([3.4, 3.4, 1.0]), B = P2.ph([6.6, 8.6, 1.7]); fkCap(c, A, B, 2.1 * A[2], 1.95 * B[2], PPC.wool);
    const cu0 = []; for (const y of [-2.6, 1.3]) for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; cu0.push(P2.ph([0.15 + 3.9 * Math.cos(a), y, 2.5 * Math.sin(a)])); } c.fillStyle = PPC.cuff; fkSmooth(c, fkHull(cu0.map((q) => [q[0], q[1]]))); c.fill();
  });
  paint(() => {
    c.lineCap = 'round'; for (let i = -3; i <= 3; i++) { const a = P2.ph([0.15 + i * 1.15, -2.3, 2.4]), b = P2.ph([0.15 + i * 1.15, 1.0, 2.4]); line(c, a[0], a[1], b[0], b[1], 0.24 * kk, PPC.cuffDk); }
    for (const [y, x0, x1] of [[10.4, -3.2, 2.8], [13.2, -2.4, 3.6], [16.2, -3.0, 2.2]]) { const P = []; for (let j = 0; j <= 6; j++) { const u = j / 6; P.push(P2.ph([lerp(x0, x1, u), y + 0.5 * Math.sin(u * PI), 2.2])); } ppCurve(c, P); c.lineWidth = 0.36 * kk; c.strokeStyle = PPC.woolDk; c.stroke(); }
    const P = []; for (let j = 0; j <= 6; j++) P.push(P2.ph([-3.7, lerp(4, 12, j / 6), 1.6])); ppCurve(c, P); c.lineWidth = 0.42 * kk; c.strokeStyle = rgba(PPC.woolHi, 0.85); c.stroke();
  });
}
// ---------------------------------------------------------------- the back of the hand swollen: h cm high. ppSwellPts goes into the hand's own hull (one skin, no seam);
// ppSwellTop(P2, h, y) = the point on top of it; ppSwellPaint lays the light, the dimples and a dent on it
const ppSwEnv = (y) => { const u = (y - 4.6) / 5.0; return Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 3.2)), 0.55); };
function ppSwellPts(h) { const P = []; if (h < 0.05) return P; for (let i = 0; i <= 12; i++) { const y = lerp(-0.2, 9.4, i / 12), e = h * ppSwEnv(y); for (let j = 0; j <= 8; j++) { const a = PI * j / 8; P.push([0.1 + 3.7 * Math.cos(a), y, -(0.9 + (0.46 + e) * Math.sin(a))]); } } return P; }
function ppSwellTop(P2, h, y) { return ppOn(P2, 'back', 0.1, y, h * ppSwEnv(y)); }
function ppSwellPaint(c, P2, h, t, o = {}) {
  const hot = clamp(h / 2.4), k = P2.ph([0, 5, 0])[2]; if (hot < 0.03) return; const at = (y, a) => { const e = h * ppSwEnv(y); return P2.ph([0.1 + 3.7 * Math.cos(a), y, -(0.9 + (0.46 + e) * Math.sin(a))]); };
  paint(() => {
    const soft = (q, r, col, al) => { const g = c.createRadialGradient(q[0], q[1], 0, q[0], q[1], r); g.addColorStop(0, `rgba(${col},${al})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); c.arc(q[0], q[1], r, 0, 7); c.fill(); };
    soft(at(3.2, PI * 0.62), 2.6 * k, '255,222,200', 0.75 * hot); soft(at(6.2, PI * 0.60), 2.2 * k, '255,222,200', 0.55 * hot); soft(at(4.6, PI * 0.86), 3.0 * k, '255,120,104', 0.26 * hot);
    if (o.dent) { const q = ppSwellTop(P2, h, o.dent[0]); ellipse(c, q[0], q[1] + 0.16 * k, 1.5 * k * o.dent[1], 0.42 * k * o.dent[1], 'rgba(190,104,72,0.45)'); }
    for (const a of [0.52, 0.66, 0.80]) { const q = at(8.5, PI * a); c.beginPath(); c.arc(q[0], q[1], 0.34 * k, 0.1 * PI, 0.9 * PI); c.lineCap = 'round'; c.lineWidth = 0.15 * k; c.strokeStyle = `rgba(190,106,74,${0.7 * hot})`; c.stroke(); }
  });
}
