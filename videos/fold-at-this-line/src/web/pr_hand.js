// pr_hand.js — his hand in 3D, built so that the fingers really start INSIDE the palm (on one-finger's fist3d.js and
// flip-your-hand's fl_arm.js). The rig's finger bones begin at the knuckles; over their first half lies one block of flesh
// (the pads and the webbing) that turns WITH the fingers. So the line where the fingers seem to meet the palm rides on the
// fingers, and the fold happens a good inch lower, along the palm reader's heart line, exactly as on a real hand.
// Hand frame (cm): origin = the wrist, +y to the fingers, +x to the thumb, +z out of the palm. `left` = his left hand (mirrored).
// - prGeo({fold, f: {I, M, R, L}, curl, spread, thumb, tremble, t}): fold 0..1 (1 = 90 degrees), one finger at a time through f
// - prView(cam, w, u, yaw, roll, pitch): the 3D camera tied to the 2D one · P2 = flProj(V, phi) (phi PI = the back)
// - prDraw(c, P2, G, o): forearm + hand, depth-sorted · prBase: the line at the foot of the fingers · prCrease: the fold in the palm
// - prBones: the bones, lit from the tips down · prGlass: the hand as glass · prHinge: a brass hinge on the fold that turns with it
'use strict';
const PI = Math.PI;
const PRPAL = Object.assign({}, PAL, { shortSleeve: true });
const PRC = { skin: '#EFB28C', pad: '#F1B892', ln: '#B4694B', gold: '#FFDD33', goldDk: '#4A1238', red: '#FF3348', pink: '#FF4F9A',
  bone: '#FFF6E2', boneDk: '#C9A67C', lit: '#FFC21F', glass: '#6A58C8', rim: '#CFEFFF', brass: '#F2A71F', brassHi: '#FFE08A', brassDk: '#7A4704' };
const PR_UB = 0.47;                                              // where the fingers seem to start: 0.47 of the first bone past the knuckle (about 2 cm)
const PR_LEAN = { I: -0.10, M: -0.02, R: 0.06, L: 0.17 };
const PR_THUMB = {
  side: [[2.7, 2.0, 0.6], [4.35, 4.2, 0.9], [5.15, 6.2, 0.9], [5.45, 8.0, 0.8]],
  out: [[2.7, 2.0, 0.6], [4.75, 4.3, 1.1], [6.2, 6.3, 1.3], [7.2, 8.0, 1.2]],
  over: [[2.7, 2.0, 0.6], [4.2, 4.4, 2.0], [4.4, 6.4, 3.2], [3.9, 8.0, 4.1]],
};
function prGeo(A = {}) {
  const t = A.t || 0, tr = A.tremble || 0, cl = A.curl || 0, sp = A.spread === undefined ? 1 : A.spread, G = { f: {} };
  for (const k of FK_ORD) {
    const F = FK_F[k], q = A.f && A.f[k] !== undefined ? A.f[k] : (A.fold || 0), r = F.r, lean = PR_LEAN[k] * sp * (1 - 0.45 * clamp(q));
    const sh = tr * (0.05 * vnoise(t * 29 + F.x * 3, 3) + 0.025 * vnoise(t * 53 + F.x, 7)), B = [PI / 2 * q + 0.03 + sh, 0.06 + 1.1 * cl + 0.4 * sh, 0.05 + 0.7 * cl];
    const pts = [[F.x, F.y, 0]], dirs = []; let th = 0, p = pts[0];
    for (let i = 0; i < 3; i++) { th += B[i]; const d = [-Math.sin(lean) * Math.cos(th), Math.cos(lean) * Math.cos(th), Math.sin(th)]; dirs.push({ d, th }); p = [p[0] + d[0] * F.len[i], p[1] + d[1] * F.len[i], p[2] + d[2] * F.len[i]]; pts.push(p); }
    G.f[k] = { pts, rad: [r, r * 0.95, r * 0.87, r * 0.75], dirs, lift: 1 - q };
  }
  const Ta = PR_THUMB[A.thumb || 'side'], Tb = PR_THUMB[A.thumb2 || A.thumb || 'side'], tk = A.thumbK || 0;
  G.thumb = { pts: Ta.map((p, i) => p.map((v, j) => lerp(v, Tb[i][j], tk))), rad: [1.3, 1.08, 0.97, 0.8] };
  return G;
}
// the camera: the wrist at world point w, u world px per cm; yaw + = the palm turns to the screen's left (his right hand: its thumb edge comes to us), roll = the picture turned, pitch - = from the wrist's side
function prView(cam, w, u, yaw, roll = 0, pitch = 0, left = false) { return Object.assign(flView(cam, w, u, yaw, roll, pitch), { mirror: left }); }
const prFc = (pr, p, n) => 2 * fkFacing(pr, p, n);                 // about -1..1: > 0 = the surface looks at us
const prN = (F) => [0, -Math.sin(F.dirs[0].th), Math.cos(F.dirs[0].th)];   // out of the palm side of a finger's first bone
const prOff = (p, n, d) => [p[0] + n[0] * d, p[1] + n[1] * d, p[2] + n[2] * d];
// the block of flesh over the first half of the first bones (its hull is drawn)
function prBlockPts(G) {
  const P = [];
  for (const k of FK_ORD) { const F = G.f[k], n = prN(F), r = FK_F[k].r, uc = Math.min(0.34, 1.22 * Math.tan(clamp(F.dirs[0].th, 0, 1.45) / 2) / FK_F[k].len[0]);
    P.push(prOff(F.pts[0], n, -r * 0.86));
    for (const [u, fr, bk] of [[uc, 1.30, 0.86], [0.26, 1.34, 0.80], [PR_UB, 1.10, 0.80]]) { const p = fkLerp(F.pts[0], F.pts[1], u); P.push(prOff(p, n, r * fr), prOff(p, n, -r * bk)); for (const s of [-1, 1]) P.push([p[0] + s * r * 1.03, p[1], p[2]], [p[0] + s * r * 0.78, p[1] + n[1] * r * fr * 0.72, p[2] + n[2] * r * fr * 0.72]); } }
  return P;
}
// what stands in front shuts out the lamps behind it: its outline is cut out of the glow layer before its own light goes on
// (27 Dec 2026: the glow layer lies over everything, so the fair's stalls and bulbs shone through his hand in white bands)
function prShut(fn, k = 0.94) { gctx.save(); gctx.setTransform(0.5, 0, 0, 0.5, 0, 0); gctx.globalCompositeOperation = 'destination-out'; gctx.globalAlpha = k; try { fn(gctx); } finally { gctx.restore(); } }
function prDraw(c, P2, G, o = {}) { if (c === ctx) prShut((g) => prDrawOn(g, P2, G, Object.assign({}, o, { items: [] }))); return prDrawOn(c, P2, G, o); }
// forearm + hand. o: {arm (default on), items, noThumb, nails (default on), creases 0..1 (the palm's own lines), knuck: {I..} 0..1 (a knuckle's bump swells), tint}
function prDrawOn(c, P2, G, o = {}) {
  const pr = P2.ph, items = [], add = (z, fn) => items.push({ z, fn }), hull = (P) => fkHull(P.map((q) => [q[0], q[1]])), W0 = P2.pa([0, 0, 0])[3];
  if (o.arm !== false) { add(W0 + 30, () => { c.fillStyle = FLC.arm; fkSmooth(c, flArmOutline(P2)); c.fill(); }); add(W0 + 28, () => { c.fillStyle = FLC.arm; fkSmooth(c, flJointOutline(P2)); c.fill(); }); }
  if (o.arm !== false && o.sleeve !== false) add(W0 + 27, () => { const at = (y) => P2.pa([0.12, -y, 0]), k = W0 ? at(1)[2] : 1, band = (y0, y1, r, col) => { const a = at(y0), b = at(y1), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L * r * k, ny = (b[0] - a[0]) / L * r * k; c.beginPath(); c.moveTo(a[0] + nx, a[1] + ny); c.quadraticCurveTo(a[0] + (b[0] - a[0]) * 0.55, a[1] + (b[1] - a[1]) * 0.55, a[0] - nx, a[1] - ny); c.lineTo(b[0] - nx, b[1] - ny); c.quadraticCurveTo(b[0] + (b[0] - a[0]) * 0.55, b[1] + (b[1] - a[1]) * 0.55, b[0] + nx, b[1] + ny); c.closePath(); c.fillStyle = col; c.fill(); }; fkCap(c, at(3.4), at(24), 3.35 * k, 4.3 * k, PAL.coat); band(0.0, 2.3, 3.45, PAL.coatSh); band(0.45, 1.75, 3.52, PAL.coatHi); });
  const pz = pr([0.2, 5.0, 0])[3], pf = prFc(pr, [0.2, 5, 1.2], [0, 0, 1]), M = G.f.M, nb = prN(M), mb = fkLerp(M.pts[0], M.pts[1], 0.3), bf = prFc(pr, mb, nb), palm = bf > 0.02;
  add(pz + 0.6, () => { c.fillStyle = PRC.skin; fkSmooth(c, hull(fkPalmPts().map(pr))); c.fill(); });
  add(pz + 0.55, () => paint(() => { if (pf > 0.05) prLines(c, pr, (o.creases === undefined ? 1 : o.creases) * clamp(pf * 2.4)); else if (pf < -0.05) prBackMarks(c, pr, clamp(-pf * 2.4)); }));
  // the block: in front of the fingers' feet when the palm side looks at us, behind the bones when the back does
  const bz = pr(mb)[3] + (palm ? -2.3 * Math.pow(clamp(bf), 1.3) : 1.6 * clamp(-bf));
  const shd = pf > -0.15 ? Math.pow(clamp(Math.sin(M.dirs[0].th)), 1.5) : 0;
  // (flat, seen from the palm side, the pads and the palm are ONE shape: no step across the hand; it parts when the fold is real)
  const flat = palm && M.dirs[0].th < 0.5;
  add(bz, () => { c.fillStyle = flat ? mixH(PRC.skin, PRC.pad, 0.5) : mixH(PRC.pad, '#B66C48', 0.46 * shd); fkSmooth(c, hull((flat ? prBlockPts(G).concat(fkPalmPts()) : prBlockPts(G)).map(pr))); c.fill(); });
  if (flat) add(bz - 0.005, () => paint(() => { if (pf > 0.05) prLines(c, pr, (o.creases === undefined ? 1 : o.creases) * clamp(pf * 2.4)); }));
  const FZ = [], near = Math.min(...FK_ORD.map((k) => { const P = G.f[k].pts; return (pr(P[1])[3] + pr(P[2])[3]) / 2; }));
  for (const k of FK_ORD) {
    const F = G.f[k], Q = F.pts.map(pr), u0 = palm ? PR_UB - 0.05 : 0, a = fkLerp(F.pts[0], F.pts[1], u0), A = pr(a), r0 = lerp(F.rad[0], F.rad[1], u0), col = FK_F[k].col;
    // one finger = one shape: a thin darker edge, then its three bones; the farther it is, the deeper its colour (four fingers seen from the side stay four)
    const far = clamp((( Q[1][3] + Q[2][3]) / 2 - near) / 6), tone = mixH(mixH(col, '#D58F69', 0.62 * far), '#B66C48', 0.30 * shd), seg = [[A, Q[1], r0, F.rad[1]], [Q[1], Q[2], F.rad[1], F.rad[2]], [Q[2], Q[3], F.rad[2], F.rad[3]]];
    const fz0 = (A[3] + Q[1][3] * 2 + Q[2][3] * 2 + Q[3][3]) / 6, fz = pf < -0.05 ? Math.max(fz0, pz + 0.68) : fz0;
    FZ.push(fz); add(fz, () => { paint(() => { for (const [a1, b1, ra, rb] of seg) fkCap(c, a1, b1, ra * a1[2] + 0.075 * a1[2], rb * b1[2] + 0.075 * b1[2], 'rgba(150,74,50,0.62)'); }); for (const [a1, b1, ra, rb] of seg) fkCap(c, a1, b1, ra * a1[2], rb * b1[2], tone); });
    if (!palm) { const kn = (o.knuck && o.knuck[k]) || 0, q = pr([FK_F[k].x, FK_F[k].y - 0.10, -0.62]), q2 = pr([FK_F[k].x, FK_F[k].y + 0.55, -0.62]), R = FK_F[k].r * q[2]; add(pf < -0.05 ? pz + 0.40 : fz - 0.01, () => paint(() => { const g = c.createRadialGradient(q[0], q[1] - R * 0.15, R * 0.1, q[0], q[1], R * (1.02 + 0.2 * kn)); g.addColorStop(0, `rgba(255,214,184,${0.72 + 0.25 * kn})`); g.addColorStop(0.62, 'rgba(255,205,172,0.35)'); g.addColorStop(1, 'rgba(255,205,172,0)'); c.fillStyle = g; c.beginPath(); c.arc(q[0], q[1], R * (1.02 + 0.2 * kn), 0, 7); c.fill();
      if (F.dirs[0].th < 0.6) for (const e of [-0.16, 0.16]) { const y = lerp(q[1], q2[1], 0.5 + e), h = R * 0.44; c.beginPath(); c.moveTo(q[0] - h, y + 2); c.quadraticCurveTo(q[0], y - R * 0.16, q[0] + h, y + 2); c.lineWidth = Math.max(2, R * 0.075); c.lineCap = 'round'; c.strokeStyle = 'rgba(176,100,72,0.55)'; c.stroke(); } })); }
    // the palm side's two other creases, and the nail on the back
    const n2 = [0, -Math.sin(F.dirs[2].th), Math.cos(F.dirs[2].th)];
    for (let i = 1; i <= 2; i++) { const thm = (F.dirs[i - 1].th + F.dirs[i].th) / 2, n = [0, -Math.sin(thm), Math.cos(thm)], f = prFc(pr, F.pts[i], n); if (f > 0.12) add(fz - 0.02, () => paint(() => prArc(c, pr, F.pts[i], n, F.rad[i] * 1.0, 0.95, rgba(PRC.ln, 0.62 * clamp(f * 1.6)), 0.10))); }
    const np = fkLerp(F.pts[2], F.pts[3], 0.62), fb = prFc(pr, np, [-n2[0], -n2[1], -n2[2]]);
    if (fb > 0.05 && o.nails !== false) add(fz - 0.02, () => paint(() => { const a0 = pr(fkSegPt(G, k, 2, 0.42, 'back', 0.9)), a1 = pr(fkSegPt(G, k, 2, 0.98, 'back', 0.84)), w = F.rad[3] * 0.64 * (a0[2] + a1[2]) / 2 * (0.45 + 0.55 * clamp(fb * 1.6)); fkCap(c, a0, a1, w, w * 0.92, FKC.nailEdge); fkCap(c, a0, a1, w * 0.8, w * 0.74, FKC.nail); }));
  }
  // folded over and seen from the palm side: the block's own face goes on last, so no finger ends in a round stub on it
  if (!flat && bf > 0.10) add(Math.min(...FZ) - 0.01, () => { const P = []; for (const k of FK_ORD) { const F = G.f[k], n = prN(F), r = FK_F[k].r, uc = Math.min(0.34, 1.22 * Math.tan(clamp(F.dirs[0].th, 0, 1.45) / 2) / FK_F[k].len[0]); for (const [u, fr] of [[uc, 1.30], [PR_UB - 0.01, 1.10]]) { const p = fkLerp(F.pts[0], F.pts[1], u); P.push(prOff(p, n, r * fr)); for (const q of [-1, 1]) P.push([p[0] + q * r * 0.86, p[1] + n[1] * r * fr * 0.80, p[2] + n[2] * r * fr * 0.80]); } } c.fillStyle = mixH(PRC.pad, '#B66C48', 0.46 * shd); fkSmooth(c, hull(P.map(pr))); c.fill(); });
  if (!o.noThumb) { const T = G.thumb, Tp = T.pts.map(pr); for (let i = 0; i < 3; i++) add((Tp[i][3] + Tp[i + 1][3]) / 2 - 0.05 * i + (o.thumbZ || 0), () => fkCap(c, Tp[i], Tp[i + 1], T.rad[i] * Tp[i][2], T.rad[i + 1] * Tp[i + 1][2], FKC.thumb));
    if (pf < -0.1) { const a = pr(fkLerp(T.pts[2], T.pts[3], 0.45).map((v, j) => v - (j === 2 ? 0.78 : 0))), b = pr(fkLerp(T.pts[2], T.pts[3], 1.0).map((v, j) => v - (j === 2 ? 0.68 : 0))); add(Tp[3][3] - 0.3 + (o.thumbZ || 0), () => paint(() => { const w = 0.5 * a[2]; fkCap(c, a, b, w, w * 0.9, FKC.nailEdge); fkCap(c, a, b, w * 0.8, w * 0.72, FKC.nail); })); } }
  for (const it of o.items || []) items.push(it);
  items.sort((a, b) => b.z - a.z); for (const it of items) it.fn();
  return { pf, bf, bz, pz };
}
// a short crease round the front of a bone at p (n = out of the palm side)
function prArc(c, pr, p, n, r, half, col, w) { const P = []; for (let j = 0; j <= 8; j++) { const a = lerp(-half, half, j / 8), s = Math.sin(a), q = Math.cos(a); P.push(pr([p[0] + r * s, p[1] + n[1] * r * q, p[2] + n[2] * r * q])); } poly(c, P, Math.max(1.6, P[4][2] * w), col); }
// the three lines of a palm (life, head, heart), and the marks on the back
const PR_HEART = [[-3.80, 6.85, 0.15], [-3.35, 6.98, 0.85], [-2.55, 7.22, 1.15], [-1.35, 7.74, 1.22], [-0.10, 8.10, 1.22], [1.02, 8.36, 1.16], [1.85, 8.86, 1.10]];
const PR_FOLD = [[-3.80, 6.85, 0.15], [-3.35, 6.98, 0.85], [-2.55, 7.22, 1.15], [-1.35, 7.74, 1.22], [-0.10, 8.06, 1.22], [1.05, 8.16, 1.20], [2.20, 8.02, 1.14], [3.20, 7.78, 0.95], [3.92, 7.60, 0.35]];
const PR_HEAD = [[3.92, 6.55, 0.35], [3.1, 6.62, 1.25], [1.7, 6.35, 1.4], [0.1, 5.65, 1.46], [-1.6, 4.75, 1.5], [-2.7, 4.2, 1.45]];
const PR_LIFE = [[3.92, 6.50, 0.35], [3.0, 6.30, 1.45], [1.85, 5.45, 1.62], [1.05, 4.2, 1.6], [0.75, 2.8, 1.55], [0.85, 1.5, 1.4]];
function prSpline(P, n = 6) {   // Catmull-Rom through 3D points
  const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], d = P[i + 1], e = P[Math.min(P.length - 1, i + 2)]; for (let j = 0; j < n; j++) { const u = j / n, u2 = u * u, u3 = u2 * u; o.push([0, 1, 2].map((m) => 0.5 * (2 * b[m] + (d[m] - a[m]) * u + (2 * a[m] - 5 * b[m] + 4 * d[m] - e[m]) * u2 + (3 * b[m] - a[m] - 3 * d[m] + e[m]) * u3))); } } o.push(P[P.length - 1]); return o; }
const PR_S = { heart: prSpline(PR_HEART), fold: prSpline(PR_FOLD), head: prSpline(PR_HEAD), life: prSpline(PR_LIFE) };
function prLines(c, pr, a) { if (a < 0.02) return; for (const [P, w] of [[PR_S.life, 0.15], [PR_S.head, 0.14], [PR_S.heart, 0.15]]) { const Q = P.map(pr); poly(c, Q, Math.max(2, Q[8][2] * w), rgba(PRC.ln, 0.62 * a)); } }
function prBackMarks(c, pr, a) {
  for (const k of FK_ORD) { const F = FK_F[k], q = [[F.x * 0.35, 1.4, -1.3], [F.x * 0.7, 4.8, -1.42], [F.x * 0.97, F.y - 1.1, -1.22]].map(pr); c.beginPath(); c.moveTo(q[0][0], q[0][1]); c.quadraticCurveTo(q[1][0], q[1][1], q[2][0], q[2][1]); c.lineWidth = Math.max(2, q[1][2] * 0.24); c.lineCap = 'round'; c.strokeStyle = rgba('#FFE3CD', 0.42 * a); c.stroke(); }
}
// a glowing line laid on the hand: points (hand frame) -> a dark edge, the colour, the glow. o: {w (cm), a, u (drawn up to), col, core, glow, edge}
function prStroke(c, pr, P, o = {}) {
  const a = o.a === undefined ? 1 : o.a, u = o.u === undefined ? 1 : clamp(o.u); if (a < 0.01 || u < 0.01) return null;
  const n = Math.max(2, Math.ceil(P.length * u)), Q = P.slice(0, n).map(pr), k = Q[Math.floor(n / 2)][2], w = (o.w || 0.30) * k, col = o.col || PRC.gold;
  paint(() => { if (o.edge !== 0) poly(c, Q, w * 1.75, rgba(PRC.goldDk, 0.62 * a)); poly(c, Q, w, rgba(col, a)); if (o.core !== 0) poly(c, Q, w * 0.36, rgba('#FFFFFF', 0.85 * a)); });
  if (o.glow !== 0) { gctx.save(); gctx.setTransform(0.5, 0, 0, 0.5, 0, 0); poly(gctx, Q, w * 2.0, rgba(o.gcol || col, 0.42 * a * (o.glow || 1))); gctx.restore(); }
  return Q;
}
// the line at the foot of the fingers: round the palm side of all four, on over the outer edges; it rides on the fingers
function prBasePts(G, u = PR_UB, out = 1.10) {
  const C = FK_ORD.map((k) => { const F = G.f[k]; return { p: fkLerp(F.pts[0], F.pts[1], u), n: prN(F), r: lerp(F.rad[0], F.rad[1], u) * out, d: F.dirs[0].d }; });
  const at = (q, a) => { const s = Math.sin(a), k = Math.cos(a); return { p: [q.p[0] + q.r * s, q.p[1] + q.n[1] * q.r * k, q.p[2] + q.n[2] * q.r * k], n: [s, q.n[1] * k, q.n[2] * k] }; };
  const A = [at(C[0], 1.9), at(C[0], 1.15), at(C[0], 0.25)];
  for (let i = 1; i < 4; i++) { const a = C[i - 1], b = C[i], n = [0, 1, 2].map((j) => (a.n[j] + b.n[j]) / 2), r = (a.r + b.r) / 2 * 0.92; A.push({ p: [0, 1, 2].map((j) => (a.p[j] + b.p[j]) / 2 + n[j] * r - (a.d[j] + b.d[j]) / 2 * 0.16), n }); A.push(at(b, i === 3 ? -0.25 : 0)); }
  A.push(at(C[3], -1.15), at(C[3], -1.9));
  const Pp = prSpline(A.map((q) => q.p), 7), Nn = prSpline(A.map((q) => q.n), 7);
  return Pp.map((p, i) => ({ p, n: Nn[i] }));
}
function prBase(c, P2, G, o = {}) {
  const P = prBasePts(G, o.ub || PR_UB).filter((q) => prFc(P2.ph, q.p, q.n) > -0.12).map((q) => q.p); if (P.length < 4) return null;
  return prStroke(c, P2.ph, o.rev ? P.reverse() : P, Object.assign({ w: 0.32 }, o));
}
const prBaseMid = (G) => { const F = G.f.R, n = prN(F), p = fkLerp(F.pts[0], F.pts[1], PR_UB); return prOff(p, n, F.rad[0] * 1.1); };
// the fold itself: a dark valley where the block meets the palm, and light in it (o.col)
function prDash(c, pr, P, o = {}) { const Q = P.map(pr), k = Q[Math.floor(Q.length / 2)][2], w = (o.w || 0.36) * k, a = o.a === undefined ? 1 : o.a; if (a < 0.02) return Q; paint(() => { c.save(); poly(c, Q, w * 1.7, rgba('#FFFFFF', 0.96 * a)); c.setLineDash([0.95 * k, 0.85 * k]); c.lineDashOffset = -(o.run || 0) * k; poly(c, Q, w, rgba(o.col || PRC.red, a)); c.restore(); }); gctx.save(); gctx.setTransform(0.5, 0, 0, 0.5, 0, 0); poly(gctx, Q, w * 2, rgba(o.col || PRC.red, 0.34 * a)); gctx.restore(); return Q; }
function prCrease(c, P2, k, o = {}) { if (k < 0.02) return null; const pr = P2.ph, P = o.heart ? PR_S.heart : PR_S.fold; if (!o.noDark) paint(() => { const Q = P.map(pr); poly(c, Q, Q[20][2] * 0.34 * k, rgba('#7A2F2A', 0.55 * k)); }); return o.col ? prStroke(c, pr, P, Object.assign({ w: 0.30 * (0.5 + 0.5 * k) }, o)) : null; }

// ---------------------------------------------------------------- glass and bones (drawn as paint: they sit in a lens)
function prGlass(c, P2, G, a = 1) {
  const x = tctx, pr = P2.ph, hull = (P) => fkHull(P.map((q) => [q[0], q[1]])); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, W, H);
  const body = (g) => { x.fillStyle = PRC.glass; x.lineJoin = 'round'; const f = (P) => { fkSmooth(x, P); x.fill(); if (g) { x.lineWidth = g; x.strokeStyle = PRC.glass; x.stroke(); } }; f(flArmOutline(P2)); f(flJointOutline(P2)); f(hull(fkPalmPts().map(pr))); f(hull(prBlockPts(G).map(pr)));
    const T = G.thumb, Tp = T.pts.map(pr); for (let i = 0; i < 3; i++) fkCap(x, Tp[i], Tp[i + 1], T.rad[i] * Tp[i][2] + g / 2, T.rad[i + 1] * Tp[i + 1][2] + g / 2, PRC.glass);
    for (const k of FK_ORD) { const F = G.f[k], Q = F.pts.map(pr); for (let i = 0; i < 3; i++) fkCap(x, Q[i], Q[i + 1], F.rad[i] * Q[i][2] + g / 2, F.rad[i + 1] * Q[i + 1][2] + g / 2, PRC.glass); } };
  body(14); x.globalCompositeOperation = 'source-in'; x.fillStyle = PRC.rim; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over'; body(0);
  paint(() => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a; c.drawImage(tintC, 0, 0); c.restore(); });
}
function prBone(c, a, b, r0, r1, col) {   // a bone with two round ends, on screen
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
  for (const [g, cc] of [[4, PRC.boneDk], [0, col]]) { fkCap(c, a, b, r0 * 0.66 + g, r1 * 0.62 + g, cc); for (const [p, r, s] of [[a, r0, 1], [b, r1, -1]]) for (const q of [-1, 1]) circle(c, p[0] + ux * s * r * 0.35 - uy * q * r * 0.42, p[1] + uy * s * r * 0.35 + ux * q * r * 0.42, r * 0.72 + g, cc); }
}
// o: {lit: {I..} how far the light has run from the fingertip to the knuckle (0..1), hot 0..1 (the part under the line), joints: {I..} 0..1 (the knuckles ring)}
function prBones(c, P2, G, o = {}) {
  const pr = P2.ph;
  paint(() => {
    for (const [x, y, r] of [[1.35, 0.9, 0.85], [-0.25, 0.75, 0.8], [-1.65, 0.95, 0.8], [0.6, 1.75, 0.7], [-0.9, 1.75, 0.7]]) { const q = pr([x, y, 0]); circle(c, q[0], q[1], r * q[2] + 4, PRC.boneDk); circle(c, q[0], q[1], r * q[2], PRC.bone); }
    const T = G.thumb.pts, tb = [[1.9, 1.9, 0.3], T[1], T[2], T[3]].map(pr); for (let i = 0; i < 3; i++) prBone(c, tb[i], tb[i + 1], (0.62 - 0.08 * i) * tb[i][2], (0.56 - 0.1 * i) * tb[i][2], PRC.bone);
    for (const k of FK_ORD) { const F = FK_F[k], a = pr([F.x * 0.5, 2.5, 0]), b = pr([F.x * 0.96, F.y - 0.72, 0]); prBone(c, a, b, 0.56 * a[2], 0.70 * b[2], PRC.bone); }
    for (const k of FK_ORD) {
      const F = G.f[k], L = (o.lit && o.lit[k]) || 0, len = FK_F[k].len, tot = len[0] + len[1] + len[2]; let far = 0;            // far = cm from the fingertip
      for (let i = 2; i >= 0; i--) { const g = i ? 0.10 : 0.12, a = pr(fkLerp(F.pts[i], F.pts[i + 1], g)), b = pr(fkLerp(F.pts[i], F.pts[i + 1], i === 2 ? 0.9 : 0.93)), on = clamp((L * tot - far) / (len[i] * 0.5)); far += len[i]; prBone(c, a, b, (0.60 - 0.07 * i) * a[2], (0.50 - 0.06 * i) * b[2], mixH(PRC.bone, PRC.lit, E.outCubic(on)));
        if (on > 0.02) { gctx.save(); gctx.setTransform(0.5, 0, 0, 0.5, 0, 0); line(gctx, a[0], a[1], b[0], b[1], 0.9 * a[2], rgba('#FFB020', 0.20 * on)); gctx.restore(); } }
      const h = (o.hot || 0) * clamp(L * 1.02 - 0.75) * 4; if (h > 0.02) { const a = pr(fkLerp(F.pts[0], F.pts[1], 0.08)), b = pr(fkLerp(F.pts[0], F.pts[1], PR_UB)); line(c, a[0], a[1], b[0], b[1], 0.52 * a[2], rgba('#FF5A1F', clamp(h))); gctx.save(); gctx.setTransform(0.5, 0, 0, 0.5, 0, 0); line(gctx, a[0], a[1], b[0], b[1], 1.0 * a[2], rgba('#FF6A20', 0.34 * clamp(h))); gctx.restore(); }
      const j = (o.joints && o.joints[k]) || 0; if (j > 0.01) { const q = pr([F.pts[0][0], F.pts[0][1] - 0.18, 0]), s = E.outBack(clamp(j), 2.4); circle(c, q[0], q[1], 0.70 * q[2] * s, '#FFFFFF'); circle(c, q[0], q[1], 0.50 * q[2] * s, '#FF3B6B'); circle(c, q[0], q[1], 0.17 * q[2] * s, '#FFFFFF'); gctx.save(); gctx.setTransform(0.5, 0, 0, 0.5, 0, 0); softDot(gctx, q[0], q[1], 1.7 * q[2], '#FF5A80', 0.5 * clamp(j)); gctx.restore(); }
    }
  });
}

// ---------------------------------------------------------------- a brass hinge on the fold: one leaf on the palm, one on the fingers' block, the barrel along the crease
function prHinge(c, P2, G, k, o = {}) {
  if (k < 0.02) return; const pr = P2.ph, F = G.f.M, th = (G.f.M.dirs[0].th + G.f.R.dirs[0].th) / 2, s = o.s || 1, hw = 2.75 * s, bx = -0.05, by = 7.92, bz = 1.34, lift = (o.lift || 0);
  const lo = (x, d) => pr([bx + x, by - d, bz + 0.10 + lift]), up = (x, d) => pr([bx + x, by + Math.cos(th) * d - Math.sin(th) * 0.10, bz + Math.sin(th) * d + Math.cos(th) * 0.10 + lift]);
  const leaf = (at, L) => { const e = 0.42, P = [at(-hw, 0), at(hw, 0), at(hw, L - e), at(hw - e, L), at(-hw + e, L), at(-hw, L - e)], kk = P[0][2]; actor(() => { for (const [cc, dy] of [[PRC.brassDk, 0.15 * kk], [PRC.brass, 0]]) { c.beginPath(); P.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q[0], q[1] + dy)); c.closePath(); c.fillStyle = cc; c.fill(); } });
    paint(() => { c.beginPath(); P.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q[0], q[1])); c.closePath(); c.lineWidth = 0.13 * kk; c.lineJoin = 'round'; c.strokeStyle = PRC.brassHi; c.stroke();
      [[-1.75, 0.38], [0, 0.70], [1.75, 0.38]].forEach(([x, u], i) => { const q = at(x * s, L * u), r = 0.36 * kk * s, tw = (o.turn || 0) * (1 + 0.3 * i); circle(c, q[0], q[1] + r * 0.16 + 0 * tw, r * 1.12, PRC.brassDk); circle(c, q[0], q[1], r, '#FFD35A'); circle(c, q[0] - r * 0.3, q[1] - r * 0.32, r * 0.3, '#FFF8DC'); }); }); };
  c.save(); const m = pr([bx, by, bz]); c.translate(m[0], m[1]); const z = E.outBack(clamp(k), 1.6); c.scale(z, z); c.translate(-m[0], -m[1]);
  leaf(lo, 2.75 * s); leaf(up, 2.55 * s);
  const A = pr([bx - hw - 0.35, by, bz + 0.30 + lift]), B = pr([bx + hw + 0.35, by, bz + 0.30 + lift]), r = 0.46 * m[2] * s, n = 5, dx = B[0] - A[0], dy = B[1] - A[1];
  actor(() => { c.lineCap = 'round'; line(c, A[0], A[1], B[0], B[1], r * 2.25, PRC.brassDk); circle(c, A[0], A[1], r * 0.95, PRC.brassHi); circle(c, B[0], B[1], r * 0.95, PRC.brassHi); });
  actor(() => { c.lineCap = 'butt'; for (let i = 0; i < n; i++) { const u0 = (i + 0.06) / n, u1 = (i + 0.94) / n; c.beginPath(); c.moveTo(A[0] + dx * u0, A[1] + dy * u0); c.lineTo(A[0] + dx * u1, A[1] + dy * u1); c.lineWidth = r * 1.9; c.strokeStyle = i % 2 ? '#FFC93F' : '#E2980F'; c.stroke(); } });
  paint(() => { const l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, sg = ny > 0 ? -1 : 1; c.lineCap = 'round'; line(c, A[0] + nx * r * 0.42 * sg, A[1] + ny * r * 0.42 * sg, B[0] + nx * r * 0.42 * sg, B[1] + ny * r * 0.42 * sg, r * 0.26, 'rgba(255,250,224,0.9)'); });
  c.restore();
}
