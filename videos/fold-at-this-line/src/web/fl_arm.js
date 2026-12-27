// fl_arm.js — a forearm that really TWISTS (his right arm), built on one-finger's fist3d.js hand rig.
// Arm frame (cm): the middle of the wrist at the origin, +y toward the fingers, -y toward the elbow, palm side +z and thumb
// side +x when the palm is up (phi 0). phi is the turn: 0 = palm up (the two bones side by side), PI = palm down (the
// thumb-side bone lies across the other one). The hand turns as one piece about the little-finger-side bone's end; the skin
// of the forearm turns less and less toward the elbow (flRing), as it does on a real arm.
// - flProj(V, phi, L): the projectors (pa = arm frame, ph = hand frame) · flView: a camera tied to the scene's 2D camera
// - flGeo: the hand from joint angles (FL_HAND.flat / relaxed / knob) · flDraw: hand + forearm + watch, depth-sorted
// - flGlass: the same arm as glass with a bright outline · flBones: the two bones (they cross), with shoes (o.shoes)
// - flSkin(P2, u, a): a point on the forearm's skin that turns with it (u 0 wrist .. 1 elbow; a 0 thumb side, PI/2 palm
//   side, 3PI/2 back) · flWheel: the elbow end of the turning bone, a wheel in a ring, seen from above
'use strict';

const FLA = { L: 17, ax: -0.95 };
const FLC = { skin: '#F1B78F', arm: '#EFB28A', skinSh: '#CF8663', glass: '#7B3F8C', line: '#FFD9F4', bone: '#FFF4DE', boneDk: '#D8B98A',
  bone2: '#FFE2B0', strap: '#1CB3A4', strapDk: '#0F7A70', dial: '#FFFFFF', ring: '#FF6FA0', ringDk: '#C23E73' };

function flTurn(p, phi) {
  const c = Math.cos(phi), s = Math.sin(phi), x = p[0] - FLA.ax;
  return [FLA.ax + x * c - p[2] * s, p[1], x * s + p[2] * c];
}
function flProj(V, phi, L) { const pa = fkCam(V); return { V, pa, ph: (p) => pa(flTurn(p, phi)), phi, L: L || FLA.L }; }
// a 3D camera tied to the 2D one: the wrist at world point w, `u` world px per cm, looking at the arm from yaw / pitch;
// roll turns the picture (PI/2: fingers to the right, PI: fingers down)
function flView(cam, w, u, yaw, roll, pitch = 0) {
  const q = toScreen(cam, w[0], w[1]), D = 90;
  return { tx: 0, ty: 0, tz: 0, yaw, pitch, roll, D, f: u * cam.zoom * D, cx: q[0], cy: q[1], rotX: 0 };
}

// ---------------------------------------------------------------- the forearm
function flRing(P2, u, n = 24) {
  const L = P2.L, y = -u * L, w = Math.pow(1 - u, 0.85), phi = P2.phi * w, ax = FLA.ax * (1 - u);
  const wx = 2.55 + 1.15 * u + 0.75 * Math.sin(Math.PI * clamp(u * 1.05)), wz = 1.62 + 1.65 * u + 0.55 * Math.sin(Math.PI * u);
  const c = Math.cos(phi), s = Math.sin(phi), P = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, x = 0.12 + wx * Math.cos(a) - ax, z = wz * Math.sin(a);
    P.push([ax + x * c - z * s, y, x * s + z * c]);
  }
  return P;
}
function flSkinPt(P2, u, a, out = 1) {        // arm-frame point on the skin at angle a, and its outward normal
  const y = -u * P2.L, w = Math.pow(1 - u, 0.85), phi = P2.phi * w, ax = FLA.ax * (1 - u);
  const wx = 2.55 + 1.15 * u + 0.75 * Math.sin(Math.PI * clamp(u * 1.05)), wz = 1.62 + 1.65 * u + 0.55 * Math.sin(Math.PI * u);
  const c = Math.cos(phi), s = Math.sin(phi), x = 0.12 + wx * out * Math.cos(a) - ax, z = wz * out * Math.sin(a);
  const nx = Math.cos(a) / wx, nz = Math.sin(a) / wz, nl = Math.hypot(nx, nz);
  return { p: [ax + x * c - z * s, y, x * s + z * c], n: [(nx * c - nz * s) / nl, 0, (nx * s + nz * c) / nl], t: [(-nz * c - nx * s) / nl, 0, (-nz * s + nx * c) / nl] };
}
function flSkin(P2, u, a, out = 1) { const S = flSkinPt(P2, u, a, out), q = P2.pa(S.p); q.f = fkFacing(P2.pa, S.p, S.n); return q; }
function flArmOutline(P2) {
  const P = [];
  for (let i = 0; i <= 16; i++) for (const q of flRing(P2, 0.0 + i / 16)) P.push(P2.pa(q));
  const e = P2.pa([0.1, -P2.L, 0]);                        // a rounded elbow
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; P.push(P2.pa([0.1 + 3.35 * Math.cos(a), -P2.L - 1.0, 3.0 * Math.sin(a)]), P2.pa([0.1 + 2.3 * Math.cos(a), -P2.L - 2.0, 2.1 * Math.sin(a)])); }
  return fkHull(P.map((q) => [q[0], q[1]]));
}
function flJointOutline(P2) {
  const P = [];
  for (const u of [0, 0.05]) for (const q of flRing(P2, u)) P.push(P2.pa(q));
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; P.push(P2.ph([0.15 + 2.62 * Math.cos(a), 1.1, 1.35 * Math.sin(a)])); }
  return fkHull(P.map((q) => [q[0], q[1]]));
}
// a flat disc lying on the skin (the watch's face): polygon on screen, r in cm
function flDisc(P2, u, a, r, out = 1.04) {
  const S = flSkinPt(P2, u, a, out), P = [];
  for (let i = 0; i < 22; i++) { const th = i / 22 * Math.PI * 2, y = r * Math.cos(th), x = r * Math.sin(th); P.push(P2.pa([S.p[0] + S.t[0] * x, S.p[1] + y, S.p[2] + S.t[2] * x])); }
  return P;
}
function flPoly(c, P, col) { c.beginPath(); P.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); c.fillStyle = col; c.fill(); }
// the watch: a strap round the wrist end of the forearm and a white face on the back of it
function flWatch(c, P2, t) {
  const u0 = 0.07, u1 = 0.165, n = 40;
  const band = (ua, ub, col, out) => {
    for (let i = 0; i < n; i++) {
      const a0 = i / n * Math.PI * 2, a1 = (i + 1.15) / n * Math.PI * 2;
      const A = flSkin(P2, ua, a0, out), B = flSkin(P2, ua, a1, out), C = flSkin(P2, ub, a1, out), D = flSkin(P2, ub, a0, out);
      if (A.f + B.f < -0.05) continue;
      flPoly(c, [A, B, C, D], col);
    }
  };
  band(u0, u1, FLC.strapDk, 1.05); band(u0 + 0.014, u1 - 0.014, FLC.strap, 1.07);
  const S = flSkin(P2, 0.118, 1.5 * Math.PI, 1.08);
  if (S.f > 0.02) {
    flPoly(c, flDisc(P2, 0.118, 1.5 * Math.PI, 1.62, 1.16), '#23304F'); flPoly(c, flDisc(P2, 0.118, 1.5 * Math.PI, 1.36, 1.2), FLC.dial);
    paint(() => {
      const O = flSkinPt(P2, 0.118, 1.5 * Math.PI, 1.22), at = (r, th) => { const y = r * Math.cos(th), x = r * Math.sin(th); return P2.pa([O.p[0] + O.t[0] * x, O.p[1] + y, O.p[2] + O.t[2] * x]); };
      const w = Math.max(2.5, S[2] * 0.2);
      for (let i = 0; i < 4; i++) { const q = at(1.02, i * Math.PI / 2); circle(c, q[0], q[1], Math.max(1.6, S[2] * 0.1), '#23304F'); }
      const o = at(0, 0), h = at(0.62, 0.9), m = at(0.95, -0.5);
      line(c, o[0], o[1], h[0], h[1], w, '#23304F'); line(c, o[0], o[1], m[0], m[1], w * 0.7, '#E8503A');
    });
  }
}
// a few short hairs and freckles that ride with the skin, so its turning shows
function flMarks(c, P2) {
  paint(() => {
    const r = mulberry32(12);
    for (let i = 0; i < 26; i++) {
      const u = 0.24 + 0.62 * r(), a = 1.5 * Math.PI + (r() - 0.5) * 2.1, q = flSkin(P2, u, a, 1.0), q2 = flSkin(P2, u - 0.035, a + 0.1 * (r() - 0.5), 1.02);
      if (q.f > 0.08) line(c, q[0], q[1], q2[0], q2[1], Math.max(1.8, q[2] * 0.12), 'rgba(120,66,40,0.55)');
    }
    for (const [u, a] of [[0.42, 0.42], [0.55, 0.7], [0.66, 0.3], [0.36, 1.1]]) { const q = flSkin(P2, u, a, 1.0); if (q.f > 0.08) circle(c, q[0], q[1], Math.max(2, q[2] * 0.17), 'rgba(178,98,60,0.6)'); }
  });
}

// ---------------------------------------------------------------- the hand
const FL_HAND = {
  flat: { I: [0.10, 0.14, 0.10], M: [0.08, 0.12, 0.10], R: [0.10, 0.14, 0.10], L: [0.14, 0.18, 0.12], lean: { I: -0.10, M: 0, R: 0.07, L: 0.17 }, thumb: [[2.7, 2.0, 0.6], [4.75, 4.3, 1.2], [6.1, 6.4, 1.5], [6.9, 8.3, 1.4]] },
  relaxed: { I: [0.28, 0.34, 0.2], M: [0.32, 0.42, 0.25], R: [0.38, 0.48, 0.28], L: [0.42, 0.5, 0.3], lean: { I: -0.05, M: 0, R: 0.04, L: 0.1 }, thumb: [[2.7, 2.0, 0.6], [4.5, 4.4, 1.7], [5.5, 6.5, 2.5], [5.8, 8.3, 3.0]] },
  knob: { I: [0.18, 0.62, 0.62], M: [0.12, 0.66, 0.66], R: [0.16, 0.66, 0.66], L: [0.3, 0.7, 0.6], lean: { I: -0.12, M: 0, R: 0.08, L: 0.2 }, thumb: [[2.5, 2.0, 0.9], [3.7, 4.9, 3.4], [3.3, 7.9, 5.2], [2.3, 10.4, 5.9]] },
};
function flMixHand(A, B, u) {
  const o = { lean: {}, thumb: A.thumb.map((p, i) => p.map((v, j) => lerp(v, B.thumb[i][j], u))) };
  for (const k of FK_ORD) { o[k] = A[k].map((v, i) => lerp(v, B[k][i], u)); o.lean[k] = lerp(A.lean[k], B.lean[k], u); }
  return o;
}
function flGeo(H) {
  const G = { f: {} };
  for (const k of FK_ORD) {
    const F = FK_F[k], r = F.r, lean = H.lean[k], pts = [[F.x, F.y, 0]], dirs = [];
    let th = 0, p = pts[0];
    for (let i = 0; i < 3; i++) {
      th += H[k][i];
      const d = [-Math.sin(lean) * Math.cos(th), Math.cos(lean) * Math.cos(th), Math.sin(th)];
      dirs.push({ d, th }); p = [p[0] + d[0] * F.len[i], p[1] + d[1] * F.len[i], p[2] + d[2] * F.len[i]]; pts.push(p);
    }
    G.f[k] = { pts, rad: [r, r * 0.93, r * 0.85, r * 0.74], dirs, lift: 1 };
  }
  G.thumb = { pts: H.thumb, rad: [1.3, 1.08, 0.97, 0.8] };
  return G;
}
// hand + forearm. o: {watch (default on), items, t, marks}
function flDraw(c, P2, G, o = {}) {
  const zw = P2.pa([0, 0, 0])[3];
  const items = [
    { z: zw + 30, fn: () => { c.fillStyle = FLC.arm; fkSmooth(c, flArmOutline(P2)); c.fill(); if (o.marks !== false) flMarks(c, P2); } },
    { z: zw + 28, fn: () => { c.fillStyle = FLC.arm; fkSmooth(c, flJointOutline(P2)); c.fill(); } },
  ];
  if (o.watch !== false) items.push({ z: zw + 26, fn: () => flWatch(c, P2, o.t || 0) });
  fkDraw(c, P2.ph, G, { noArm: true, plain: o.plain, extraPts: o.extraPts, noThumb: o.noThumb, items: items.concat(o.items || []) });
}

// ---------------------------------------------------------------- glass
const flGC = mkCanvas(W, H), flGx = flGC.getContext('2d', CP_CTX2D);
function flGlass(c, P2, G, k, o = {}) {
  if (k <= 0.01) return;
  const x = tctx, col = o.col || FLC.glass;
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, W, H); x.fillStyle = col;
  fkSmooth(x, flArmOutline(P2)); x.fill(); fkSmooth(x, flJointOutline(P2)); x.fill();
  if (!o.armOnly) {
  fkSmooth(x, fkHull(fkPalmPts().map(P2.ph).map((q) => [q[0], q[1]]))); x.fill();
  const T = G.thumb, Tp = T.pts.map(P2.ph);
  for (let i = 0; i < 3; i++) fkCap(x, Tp[i], Tp[i + 1], T.rad[i] * Tp[i][2], T.rad[i + 1] * Tp[i + 1][2], col);
  for (const kk of FK_ORD) { const F = G.f[kk], Q = F.pts.map(P2.ph); for (let i = 0; i < 3; i++) fkCap(x, Q[i], Q[i + 1], F.rad[i] * Q[i][2], F.rad[i + 1] * Q[i + 1][2], col); }
  }
  const m = P2.pa([0, -P2.L * 0.5, 0]), g0 = x.createRadialGradient(m[0], m[1], 0, m[0], m[1], m[2] * 12);
  x.globalCompositeOperation = 'source-atop'; g0.addColorStop(0, 'rgba(190,120,215,0.75)'); g0.addColorStop(1, 'rgba(190,120,215,0)'); x.fillStyle = g0; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over';
  const g = flGx; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
  for (let i = 0; i < 12; i++) g.drawImage(tintC, Math.cos(i * 0.5236) * 5, Math.sin(i * 0.5236) * 5);
  g.globalCompositeOperation = 'source-in'; g.fillStyle = FLC.line; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'destination-out'; g.drawImage(tintC, 0, 0); g.globalCompositeOperation = 'source-over';
  paint(() => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = (o.a || 0.84) * k; c.drawImage(tintC, 0, 0); c.globalAlpha = 0.95 * k; c.drawImage(flGC, 0, 0); c.restore(); });
}

// ---------------------------------------------------------------- the two bones
// points along a bone from the elbow (v 0) to the wrist (v 1), in the arm frame, with a radius (cm)
function flUlna(P2, v) {
  const L = P2.L; return [lerp(-1.55, -1.75, v), lerp(-L + 0.3, -0.9, v), -0.55 + 0.35 * v, lerp(1.32, 0.62, Math.pow(v, 0.7)) + 0.22 * Math.exp(-Math.pow((v - 1) / 0.07, 2))];
}
function flRadius(P2, v, lift = 0) {
  const L = P2.L, phi = P2.phi, xa = lerp(1.6, -1.5, v), base = lerp(1.6, 1.75, v) + 0.7 * Math.sin(Math.PI * v), d = base - xa;
  const fr = Math.pow(Math.sin(phi / 2), 2);
  return [xa + d * Math.cos(phi), lerp(-L + 1.7, -0.9, v), d * Math.sin(phi) + 1.5 * fr * Math.sin(Math.PI * v) + lift, lerp(0.66, 1.2, Math.pow(v, 1.4)) + 0.42 * Math.exp(-Math.pow(v / 0.05, 2))];
}
function flBonePath(P2, fn) { const S = []; for (let i = 0; i <= 26; i++) { const p = fn(P2, i / 26), q = P2.pa(p); q.r = p[3] * q[2]; S.push(q); } return S; }
function flBoneDraw(c, S, col, colDk, glow) {
  const n = S.length;
  for (let i = 0; i < n - 1; i++) fkCap(c, S[i], S[i + 1], S[i].r + 3, S[i + 1].r + 3, colDk);
  for (let i = 0; i < n - 1; i++) fkCap(c, S[i], S[i + 1], S[i].r, S[i + 1].r, col);
  paint(() => { c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = Math.max(3, S[13].r * 0.28); c.beginPath(); for (let i = 3; i < n - 3; i++) { const q = S[i], x = q[0] - q.r * 0.38, y = q[1]; i === 3 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); });
  if (glow > 0.01) { gctx.save(); gctx.lineCap = 'round'; gctx.lineJoin = 'round'; gctx.strokeStyle = `rgba(255,225,150,${0.5 * glow})`; gctx.lineWidth = S[13].r * 3.2; gctx.beginPath(); S.forEach((q, i) => (i ? gctx.lineTo(q[0], q[1]) : gctx.moveTo(q[0], q[1]))); gctx.stroke(); gctx.restore(); }
}
// a sneaker (or a boot) on a bone's wrist end, toe pointing on along the arm. col = {shoe, shoeDk, sole, sock}
function flShoe(c, q, ang, k, s, side, col) {
  if (k <= 0.01) return;
  c.save(); c.translate(q[0], q[1]); c.rotate(ang); const z = s * E.outBack(clamp(k), 2.4); c.scale(z * side, z);
  rrect(c, -13, -34, 26, 30, 6); c.fillStyle = col.sock; c.fill();
  paint(() => { c.fillStyle = col.shoe; c.fillRect(-13, -29, 26, 6); });
  c.beginPath(); c.moveTo(-17, -10); c.lineTo(15, -10); c.quadraticCurveTo(20, 6, 40, 12); c.quadraticCurveTo(56, 17, 54, 32); c.lineTo(-17, 32); c.closePath(); c.fillStyle = col.shoe; c.fill();
  rrect(c, -20, 28, 77, 12, 6); c.fillStyle = col.sole; c.fill();
  paint(() => { c.strokeStyle = '#FFFFFF'; c.lineWidth = 4; c.lineCap = 'round'; for (const [x, y] of [[12, 2], [20, 8], [28, 13]]) { c.beginPath(); c.moveTo(x - 5, y + 3); c.lineTo(x + 4, y - 5); c.stroke(); } });
  c.restore();
}
const FL_SNEAK = { shoe: '#EF4638', sole: '#FFFFFF', sock: '#FFFFFF' }, FL_BOOT = { shoe: '#3E3A66', sole: '#1D1B3A', sock: '#FFB04A' };
// both bones, the nearer one last. o: {k (pop), glow: [ulna, radius], shoes 0..1, shoeS, col}
function flBones(c, P2, o = {}) {
  const k = o.k === undefined ? 1 : o.k; if (k <= 0.01) return;
  const U = flBonePath(P2, flUlna), R = flBonePath(P2, flRadius), gl = o.glow || [0, 0], n = U.length - 1;
  const dirA = (S) => Math.atan2(S[n][1] - S[n - 5][1], S[n][0] - S[n - 5][0]) - Math.PI / 2;
  const sh = o.shoes || 0, z = (o.shoeS || 0.052) * U[n][2];
  const un = () => { actor(() => { flBoneDraw(c, U, FLC.bone, FLC.boneDk, gl[0]); flShoe(c, U[n], dirA(U), clamp(sh * 2 - 0.6), z, o.side || -1, o.boot || FL_SNEAK); }); };
  const ra = () => { actor(() => { flBoneDraw(c, R, FLC.bone2, FLC.boneDk, gl[1]); flShoe(c, R[n], dirA(R), clamp(sh * 2), z, Math.cos(P2.phi) > 0 ? -(o.side || -1) : (o.side || -1), o.boot || FL_SNEAK); }); };
  if (U[13][3] >= R[13][3]) { un(); ra(); } else { ra(); un(); }
}

// ---------------------------------------------------------------- the wheel in the elbow (screen space, close)
// the top end of the turning bone: a round disc in a snug pink ring, spinning under the upper arm's round end. spin = the turn (rad).
// o: {press 0..1 (his fingertips push in), speed 0..1 (streaks), hum (upper-arm bone lifted, px)}
function flWheel(c, cx, cy, z, spin, t, o = {}) {
  const rx = 215 * z, ry = 88 * z, th = 74 * z, X = (a) => cx + a * z, Y = (b) => cy + b * z;
  // the other forearm bone behind it, with the notch that holds the ring
  actor(() => { c.beginPath(); c.moveTo(X(150), Y(1100)); c.lineTo(X(150), Y(150)); c.quadraticCurveTo(X(214), Y(60), X(210), Y(-60)); c.quadraticCurveTo(X(190), Y(-330), X(330), Y(-420)); c.quadraticCurveTo(X(520), Y(-430), X(520), Y(-160)); c.lineTo(X(410), Y(1100)); c.closePath(); c.fillStyle = FLC.boneDk; c.fill(); c.beginPath(); c.moveTo(X(172), Y(1100)); c.lineTo(X(172), Y(160)); c.quadraticCurveTo(X(236), Y(60), X(232), Y(-60)); c.quadraticCurveTo(X(214), Y(-310), X(336), Y(-398)); c.quadraticCurveTo(X(496), Y(-400), X(498), Y(-160)); c.lineTo(X(390), Y(1100)); c.closePath(); c.fillStyle = FLC.bone; c.fill(); });
  // the ring's back half
  c.lineCap = 'butt'; c.beginPath(); c.ellipse(cx, cy + th * 0.5, rx + 20 * z, ry + 16 * z, 0, Math.PI, Math.PI * 2); c.lineWidth = 50 * z; c.strokeStyle = FLC.ringDk; c.stroke();
  actor(() => {
    // the shaft and the wheel's side
    c.beginPath(); c.moveTo(X(-92), Y(1100)); c.lineTo(X(-84), Y(330)); c.quadraticCurveTo(X(-100), Y(190), cx - rx * 0.92, cy + th); c.lineTo(cx + rx * 0.92, cy + th); c.quadraticCurveTo(X(100), Y(190), X(84), Y(330)); c.lineTo(X(92), Y(1100)); c.closePath(); c.fillStyle = FLC.bone2; c.fill();
    c.beginPath(); c.ellipse(cx, cy + th, rx, ry, 0, 0, Math.PI); c.lineTo(cx - rx, cy); c.ellipse(cx, cy, rx, ry, 0, Math.PI, 0, true); c.lineTo(cx + rx, cy + th); c.closePath(); c.fillStyle = FLC.boneDk; c.fill();
  });
  paint(() => { for (let i = 0; i < 16; i++) { const a = spin + i / 16 * Math.PI * 2, s = Math.sin(a); if (s < 0.05) continue; const px = cx + rx * Math.cos(a), py = cy + ry * s; line(c, px, py + 4 * z, px, py + th - 2 * z, (i % 4 ? 7 : 20) * z * (0.35 + 0.65 * s), i % 4 ? 'rgba(150,100,50,0.7)' : '#E8503A'); } });
  // the top: grooves like a record, a coral label with a star
  ellipse(c, cx, cy, rx, ry, FLC.bone2);
  paint(() => {
    c.save(); c.translate(cx, cy); c.scale(1, ry / rx); c.rotate(spin);
    c.beginPath(); c.arc(0, 0, rx * 0.84, 0, 7); c.lineWidth = 8 * z; c.strokeStyle = 'rgba(190,138,76,0.7)'; c.stroke(); c.beginPath(); c.arc(0, 0, rx * 0.44, 0, 7); c.fillStyle = 'rgba(214,168,104,0.55)'; c.fill();
    c.lineCap = 'round'; c.lineWidth = rx * 0.17; c.strokeStyle = '#E8503A'; c.beginPath(); c.moveTo(-rx * 0.74, 0); c.lineTo(rx * 0.74, 0); c.stroke(); circle(c, rx * 0.74, 0, rx * 0.15, '#E8503A');
    c.restore();
  });
  // the ring's front half, buckled to the other bone
  c.lineCap = 'butt'; c.beginPath(); c.ellipse(cx, cy + th * 0.52, rx + 20 * z, ry + 16 * z, 0, 0.02, Math.PI - 0.02); c.lineWidth = 56 * z; c.strokeStyle = FLC.ringDk; c.stroke(); c.lineWidth = 44 * z; c.strokeStyle = FLC.ring; c.stroke();
  paint(() => { c.beginPath(); c.ellipse(cx, cy + th * 0.44, rx + 20 * z, ry + 16 * z, 0, 0.5, 2.2); c.lineWidth = 9 * z; c.strokeStyle = 'rgba(255,255,255,0.65)'; c.lineCap = 'round'; c.stroke(); });
  for (const a of [0.02, 0.26]) { const px = cx + (rx + 24 * z) * Math.cos(a), py = cy + th * 0.52 + (ry + 16 * z) * Math.sin(a); circle(c, px, py, 17 * z, FLC.ringDk); circle(c, px, py, 9 * z, '#FFE9F3'); }
  // the upper arm's round end, resting just above
  const h = (o.hum === undefined ? 40 : o.hum) * z;
  actor(() => { c.beginPath(); c.moveTo(X(-150), Y(-1100) - h); c.lineTo(X(-120), Y(-420) - h); c.quadraticCurveTo(X(-250), Y(-330) - h, X(-196), Y(-190) - h); c.quadraticCurveTo(X(-150), Y(-88) - h, cx, Y(-84) - h); c.quadraticCurveTo(X(170), Y(-88) - h, X(196), Y(-210) - h); c.quadraticCurveTo(X(210), Y(-340) - h, X(130), Y(-420) - h); c.lineTo(X(150), Y(-1100) - h); c.closePath(); c.fillStyle = FLC.bone; c.fill(); });
  paint(() => { c.beginPath(); c.moveTo(X(-150), Y(-250) - h); c.quadraticCurveTo(X(-120), Y(-150) - h, X(-20), Y(-136) - h); c.lineWidth = 16 * z; c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineCap = 'round'; c.stroke(); });
  // streaks round the wheel while it spins
  const v = clamp(Math.abs(o.speed || 0)); if (v > 0.05) paint(() => { for (let i = 0; i < 3; i++) { const a0 = 0.35 + i * 0.9 + (o.speed > 0 ? 0 : 0.3); c.beginPath(); c.ellipse(cx, cy + th * 0.5, rx + (92 + i * 13) * z, ry + (58 + i * 8) * z, 0, a0, a0 + 0.62); c.lineWidth = (13 - i * 2) * z * v; c.strokeStyle = `rgba(255,255,255,${0.9 * v})`; c.lineCap = 'round'; c.stroke(); } });
}
