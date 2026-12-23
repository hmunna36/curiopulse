// kd_world.js — Can Your INDEX Knuckle Dip Like Your Pinky's? (23 Dec 2026). Borrow it:
// - `kdWorld(cam, t, o)`: Antarctica at sunset in depth layers (sky, sun, clouds, far ice mountains, icebergs with their
//   mirror images, a glitter path, a floe with a penguin colony, an expedition camp: dome tent, flag, lantern, sled), and
//   his snowy floe; `kdSnow(t, o)` the same snow seen from above (for shots that look down at a hand);
// - the hiker in a red parka with a fur collar and a bobble hat (`KDPAL`, `kdHero`);
// - `kdGeo` / `kdDraw`: fist3d's hand with a palm whose ring and pinky bones really hinge at the wrist (`phi`: the CMC
//   joints), so those two knuckles sink when the fist tightens; `kdSleeve` (red sleeve, white fur cuff);
// - `kdPeng`: four small penguins, one a knuckle (index: yellow scarf; middle: dark glasses; ring: green beanie; pinky: a
//   grey chick), with moods, flippers, boxing gloves, a hard hat, a swim ring;
// - inside the hand: `kdGlass`, `kdBones` (four palm bones and the wrist's pebbles), `kdPlate` + `kdBolt` (the two that are
//   bolted), `kdHinge` (the two that swing); `kdDots` (a sticker on every knuckle: cyan = fixed, orange = it can sink);
// - `kdBag` (a heavy bag that dents, swings and keeps the prints of two knuckles), `kdRim` (a hand that has become a bowl), `kdPane`
//   (an ice pane that cracks where two knuckles land: not used in this Short).
// Hand frame (fist3d.js): origin = the middle of the wrist, +y toward the fingers, +x toward the thumb, +z out of the palm.
'use strict';

const KD = { HX: 540, HY: 1500, HS: 1, Z0: 2.86, KA: [532, 1150], PX: 58, D: 46, HZ: 1015 };
const KDPAL = Object.assign({}, PAL, { coat: '#E5374B', coatSh: '#A81D35', coatHi: '#FF7F88', coatDk: '#7B1228', strap: '#FFC23A', strapSh: '#C98412', pants: '#27408C', pantsSh: '#172861' });
const KDC = { fur: '#FFF7EE', furSh: '#E3D6E4', hat: '#13A8A0', hatSh: '#0C6F78', steel: '#C7D3E6', steelDk: '#4C5C84', steelHi: '#FFFFFF', brass: '#FFC23A', brassDk: '#8A5406', bone: '#FFF4DF', boneSh: '#D9BFA6' };
const kdBack = (x) => E.outBack(clamp(x), 1.7);

// ---------------------------------------------------------------- the place
let KD_CL = null, KD_STAR = null;
function kdInit() {
  const r = mulberry32(31);
  KD_CL = [...Array(7)].map((_, i) => ({ x: -200 + i * 240 + r() * 90, y: 560 + r() * 270, s: 0.8 + r() * 0.9 }));
}
function kdCloud(c, x, y, s) {
  const P = [[-90, 0, 74, 13], [-20, -12, 86, 20], [64, -4, 82, 15], [130, 3, 52, 9]];
  for (const [col, dy] of [['#A94FB4', 9], ['#FFB3A6', 0]]) { c.fillStyle = col; c.beginPath(); for (const [cx, cy, rx, ry] of P) { c.moveTo(x + (cx + rx) * s, y + (cy + dy) * s); c.ellipse(x + cx * s, y + (cy + dy) * s, rx * s, ry * s, 0, 0, Math.PI * 2); } c.fill(); }
}
// an iceberg: its foot at (x, y); lit from the right by the low sun
function kdBerg(c, x, y, s, k = 0, mir = false) {
  const T = [[[-120, 0], [-104, -70], [-60, -118], [-22, -92], [18, -176], [62, -128], [92, -60], [128, 0]], [[-90, 0], [-84, -48], [-40, -70], [-8, -142], [40, -120], [70, -52], [104, -34], [112, 0]], [[-150, 0], [-140, -52], [-96, -60], [-70, -104], [66, -112], [84, -66], [136, -58], [150, 0]]][k % 3];
  c.save(); c.translate(x, y); c.scale(s, mir ? -s * 0.55 : s);
  c.beginPath(); T.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.closePath(); c.fillStyle = '#4C8BE6'; c.fill();
  const q = T.length >> 1, top = T[q];
  c.beginPath(); c.moveTo(top[0], top[1]); for (let i = q + 1; i < T.length; i++) c.lineTo(T[i][0], T[i][1]); c.lineTo(top[0] + 12, 0); c.lineTo(top[0] - 14, top[1] * 0.45); c.closePath(); c.fillStyle = '#FFC9B8'; c.fill();
  c.beginPath(); c.moveTo(T[2][0], T[2][1]); c.lineTo(T[3][0], T[3][1]); c.lineTo(T[3][0] - 8, T[3][1] * 0.4); c.lineTo(T[2][0] + 6, T[2][1] * 0.35); c.closePath(); c.fillStyle = '#8FD0FF'; c.fill();
  c.beginPath(); c.moveTo(T[0][0], 0); c.lineTo(T[T.length - 1][0], 0); c.lineTo(T[T.length - 1][0] - 6, -13); c.lineTo(T[0][0] + 5, -13); c.closePath(); c.fillStyle = '#6FF0EA'; c.fill();
  c.restore();
}
function kdMini(c, x, y, s, i, r, t) {                   // one of the colony, far away (feet at x, y)
  const hop = Math.max(0, Math.sin(t * loopW(2 + 2 * r[1]) + 9 * r[0]) - 0.75) * 16, w = 0.12 * Math.sin(t * loopW(1.4 + r[2]) + i);
  c.save(); c.translate(x, y - hop); c.rotate(w); c.scale(s, s);
  ellipse(c, 0, -17, 10, 17, '#1C2450'); ellipse(c, 0, -14, 6.5, 12.5, '#FFF3EA'); circle(c, 0, -33, 8, '#1C2450'); ellipse(c, 4, -32, 5, 2.2, '#FF9A2E');
  c.restore();
}
// o: {dy: the camera's height (+ low, - high), camp: false hides the tent}
function kdWorld(cam, t, o = {}) {
  const lo = { hz: KD.HZ, dy: o.dy || 0 };
  screenSpace();
  const hy = clamp(wkHorizon(cam, 0.2, lo), 60, H - 40);
  let g = ctx.createLinearGradient(0, Math.min(0, hy - 900), 0, hy);
  g.addColorStop(0, '#2233A6'); g.addColorStop(0.36, '#6B3CC0'); g.addColorStop(0.64, '#EE5AA0'); g.addColorStop(0.86, '#FF8E5C'); g.addColorStop(1, '#FFD37C');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, hy + 3);
  g = ctx.createLinearGradient(0, hy, 0, hy + 560);
  g.addColorStop(0, '#FF9E7A'); g.addColorStop(0.1, '#E0619F'); g.addColorStop(0.32, '#6A55CC'); g.addColorStop(0.7, '#2B57C8'); g.addColorStop(1, '#1F6FD0');
  ctx.fillStyle = g; ctx.fillRect(0, hy, W, H - hy);
  let sunX = 0;
  wkLayers(cam, lo, [
    [0.1, (c2) => {
      const x = o.sunX || 905, y = KD.HZ - 46; sunX = toScreen(c2, x, y)[0];
      circle(ctx, x, y, 56, '#FFF3C4'); softDot(gctx, x, y, 330, '#FF9A4A', 0.6); softDot(gctx, x, y, 90, '#FFE9A8', 0.85);
    }],
    [0.13, () => { paint(() => { for (const q of KD_CL) kdCloud(ctx, q.x, q.y, q.s); }); }],
    [0.2, () => {
      const P = [[-300, 0], [-210, -96], [-140, -54], [-40, -170], [60, -88], [150, -128], [260, -44], [360, -110], [470, -36], [560, -78], [640, -30], [760, 0]];
      ctx.beginPath(); P.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](p[0] + 60, KD.HZ + p[1])); ctx.closePath(); ctx.fillStyle = '#7A5CD0'; ctx.fill();
      paint(() => { for (const i of [1, 3, 5, 7, 9]) { const p = P[i], n = P[i + 1]; ctx.beginPath(); ctx.moveTo(p[0] + 60, KD.HZ + p[1]); ctx.lineTo(n[0] + 60, KD.HZ + n[1]); ctx.lineTo(n[0] + 30, KD.HZ + 0); ctx.lineTo(p[0] + 46, KD.HZ + p[1] * 0.4); ctx.closePath(); ctx.fillStyle = '#FFA6B4'; ctx.fill(); } });
    }],
    [0.34, () => {
      paint(() => { ctx.globalAlpha = 0.34; kdBerg(ctx, 170, KD.HZ + 40, 1.05, 0, true); kdBerg(ctx, 760, KD.HZ + 30, 0.7, 1, true); ctx.globalAlpha = 1; });
      kdBerg(ctx, 170, KD.HZ + 40, 1.05, 0); kdBerg(ctx, 760, KD.HZ + 30, 0.7, 1); kdBerg(ctx, 1160, KD.HZ + 50, 1.0, 2);
    }],
  ]);
  screenSpace();
  paint(() => wkGlitter(t, { x: sunX, y0: hy + 4, y1: hy + 430, n: 34, col: '#FFE6B0', glow: '#FFB04A', a: 0.9 }));
  wkLayers(cam, lo, [
    [0.55, () => {                                         // the colony's floe
      ctx.beginPath(); ctx.moveTo(-420, KD.HZ + 118); ctx.quadraticCurveTo(-60, KD.HZ + 84, 392, KD.HZ + 108); ctx.quadraticCurveTo(440, KD.HZ + 124, 380, KD.HZ + 142); ctx.lineTo(-420, KD.HZ + 160); ctx.closePath(); ctx.fillStyle = '#E6F1FF'; ctx.fill();
      ctx.beginPath(); ctx.moveTo(-420, KD.HZ + 134); ctx.quadraticCurveTo(60, KD.HZ + 138, 414, KD.HZ + 124); ctx.lineTo(380, KD.HZ + 146); ctx.lineTo(-420, KD.HZ + 166); ctx.closePath(); ctx.fillStyle = '#5AB8F2'; ctx.fill();
      actor(() => wkCrowd(ctx, t, { x0: -60, x1: 350, y: KD.HZ + 116, n: 10, s: 1.25, seed: 5, draw: kdMini }));
    }],
    [0.8, () => {                                          // his floe: snow, the camp
      const y = KD.HZ + 214;
      ctx.beginPath(); ctx.moveTo(-600, y + 26); ctx.quadraticCurveTo(-100, y - 14, 420, y + 14); ctx.quadraticCurveTo(900, y - 20, 1700, y + 24); ctx.lineTo(1700, 3400); ctx.lineTo(-600, 3400); ctx.closePath();
      const s = ctx.createLinearGradient(0, y, 0, y + 330); s.addColorStop(0, '#FFE3DC'); s.addColorStop(0.16, '#D9E6FF'); s.addColorStop(1, '#7FA9F2'); ctx.fillStyle = s; ctx.fill();
      if (o.camp !== false) kdCamp(t, y);
    }],
  ]);
}
function kdCamp(t, y) {
  const c = ctx;
  // the dome tent, lit from inside
  c.beginPath(); c.moveTo(716, y + 46); c.quadraticCurveTo(726, y - 142, 862, y - 146); c.quadraticCurveTo(1002, y - 142, 1012, y + 46); c.closePath(); c.fillStyle = '#FF8A1F'; c.fill();
  c.beginPath(); c.moveTo(862, y - 146); c.quadraticCurveTo(1002, y - 142, 1012, y + 46); c.lineTo(930, y + 46); c.quadraticCurveTo(930, y - 90, 862, y - 146); c.closePath(); c.fillStyle = '#FFB13B'; c.fill();
  c.beginPath(); c.moveTo(792, y + 46); c.quadraticCurveTo(796, y - 78, 850, y - 82); c.quadraticCurveTo(900, y - 78, 904, y + 46); c.closePath(); c.fillStyle = '#FFE59A'; c.fill();
  softDot(gctx, 850, y - 14, 120, '#FFC25A', 0.7);
  // a flag on a pole
  line(c, 668, y + 50, 668, y - 236, 7, '#E9EEF8');
  const w = (u) => 9 * Math.sin(t * loopW(5) - u * 4) * u;
  c.beginPath(); c.moveTo(668, y - 232); for (let i = 1; i <= 8; i++) c.lineTo(668 - i * 14, y - 232 + w(i / 8)); for (let i = 8; i >= 0; i--) c.lineTo(668 - i * 14, y - 160 + w(i / 8)); c.closePath(); c.fillStyle = '#13C4B4'; c.fill();
  // a lantern on a crate
  rrect(c, 236, y - 14, 104, 74, 8); c.fillStyle = '#B5672C'; c.fill(); paint(() => { line(c, 240, y + 22, 336, y + 22, 5, '#7E4217'); });
  rrect(c, 262, y - 80, 52, 62, 10); c.fillStyle = '#FFE9A8'; c.fill(); rrect(c, 256, y - 90, 64, 14, 6); c.fillStyle = '#26345F'; c.fill(); rrect(c, 256, y - 24, 64, 12, 5); c.fill();
  softDot(gctx, 288, y - 50, 120, '#FFC25A', 0.75); softDot(gctx, 288, y - 50, 40, '#FFF0C0', 0.9);
}
// snow seen from above (hand-only shots that look down): screen space
function kdSnow(t, o = {}) {
  screenSpace();
  const g = ctx.createLinearGradient(0, 0, W * 0.35, H);
  g.addColorStop(0, o.a || '#FFB9C6'); g.addColorStop(0.3, o.b || '#C9B8FF'); g.addColorStop(0.66, o.c || '#7FA8FF'); g.addColorStop(1, o.d || '#3F6FE6');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  paint(() => {
    const r = mulberry32(o.seed || 3);
    for (let i = 0; i < 13; i++) { const x = r() * W, y = r() * H, s = 90 + r() * 170; ellipse(ctx, x, y + s * 0.1, s, s * 0.3, 'rgba(60,84,214,0.17)', -0.15); ellipse(ctx, x - 8, y - s * 0.07, s * 0.92, s * 0.22, 'rgba(255,240,246,0.30)', -0.15); }
    for (let i = 0; i < 46; i++) { const x = r() * W, y = r() * H, a = Math.max(0, Math.sin(t * loopW(1.2 + 2 * r()) + 20 * r())); circle(ctx, x, y, 1.5 + 2.4 * r(), rgba('#FFFFFF', 0.75 * a)); }
  });
}

// ---------------------------------------------------------------- the hiker, dressed for it
// S: {face, hrot, hdx, hdy, lean, armR (pose of his free arm), headband}
function kdHero(cam, t, S = {}) {
  const p = JSON.parse(JSON.stringify(POSES.stand)); p.lean = S.lean || 0;
  p.armR = S.armR || { a: 0.24, b: 0.16 };
  const st = { x: KD.HX + (S.dx || 0), y: KD.HY + 2.2 * Math.sin(t * loopW(1.7)), s: KD.HS, pose: p, face: S.face || FACES.calm, headRot: S.hrot || 0, headDX: S.hdx || 0, headDY: S.hdy || 0, hideArm: 'L' };
  const r = charLayer(cam, st, t, { pal: KDPAL, post: (c, r2) => {
    c.save(); c.translate(st.x, st.y); c.scale(st.s, st.s);
    // the fur collar (under his chin), then the bobble hat in head space
    const cy = -376, F = [[-66, 6], [-50, 15], [-32, 21], [-11, 24], [11, 24], [32, 21], [50, 15], [66, 6]];
    c.beginPath(); for (const [x, y] of F) { c.moveTo(x + 17, cy + y); c.arc(x, cy + y, 17, 0, Math.PI * 2); } c.fillStyle = KDC.fur; c.fill();
    c.save(); c.translate(r2.head[0] + (st.headDX || 0), r2.head[1] + (st.headDY || 0)); c.rotate(r2.lean + (st.headRot || 0));
    c.beginPath(); c.moveTo(-68, -34); c.bezierCurveTo(-72, -98, -34, -116, 2, -116); c.bezierCurveTo(42, -116, 74, -92, 68, -34); c.closePath(); c.fillStyle = S.headband ? KDC.hat : KDC.hat; c.fill();
    paint(() => { for (const x of [-34, 0, 34]) { c.beginPath(); c.moveTo(x * 1.28, -52); c.quadraticCurveTo(x * 1.1, -92, x * 0.45, -112); c.lineWidth = 7; c.strokeStyle = KDC.hatSh; c.lineCap = 'round'; c.stroke(); } });
    rrect(c, -73, -62, 146, 31, 15); c.fillStyle = KDC.fur; c.fill();
    const wob = 4 * Math.sin(t * loopW(3)) + (S.pom || 0);
    c.beginPath(); for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2, x = wob + Math.cos(a) * 14, y = -124 + Math.sin(a) * 13; c.moveTo(x + 13, y); c.arc(x, y, 13, 0, Math.PI * 2); } c.fillStyle = KDC.fur; c.fill();
    c.restore(); c.restore();
  } });
  gctx.save(); gctx.setTransform(1, 0, 0, 1, 0, 0); gctx.globalCompositeOperation = 'destination-out'; gctx.drawImage(layerC, 0, 0, W / 2, H / 2); gctx.restore();
  return { r, st, head: toWorld(st, r.head) };
}

// ---------------------------------------------------------------- the hand: a palm whose two outer bones hinge at the wrist
const KDB = { I: [1.75, 1.75, -0.25], M: [0.55, 1.9, -0.3], R: [-0.65, 1.8, -0.25], L: [-1.75, 1.55, -0.15] };   // where each palm bone starts
const KD_DIP = { R: 0.21, L: 0.42 };                       // the swing at a full squeeze, rad (12 and 24 degrees: a little more than life, so it reads)
function kdRot(p, b, a) { const c = Math.cos(a), s = Math.sin(a), y = p[1] - b[1], z = p[2] - b[2]; return [p[0], b[1] + y * c - z * s, b[2] + y * s + z * c]; }
// A: {grip 0 (loose) .. 1 (tight), dip 0..1 (how far the two hinges have swung; default grip), open 0..1 (a flat hand), cup
// 0..1 (a bowl), thumb 0..1 (out), tremble 0..1, spread, t}
function kdGeo(A = {}) {
  const g = clamp(A.grip === undefined ? 1 : A.grip), t = A.t || 0, op = clamp(A.open || 0), cp = clamp(A.cup || 0), tr = A.tremble || 0;
  const L0 = { I: 0.13, M: 0.12, R: 0.14, L: 0.17 }, lift = {}, trem = {};
  for (const k of FK_ORD) { lift[k] = lerp(L0[k] * (1 - g), k === 'L' ? 0.95 : 0.97, op) * (1 - 0.42 * cp); trem[k] = tr; }
  const FL = { I: [2.35, 2.3, 1.9], M: [2.6, 2.5, 2.0], R: [2.42, 2.4, 1.9], L: [2.0, 1.9, 1.7] }, OL = { I: [4.25, 2.5, 2.05], M: [4.7, 2.95, 2.2], R: [4.35, 2.8, 2.1], L: [3.45, 2.15, 1.85] };
  for (const k of FK_ORD) FK_F[k].len = FL[k].map((v, i) => lerp(v, OL[k][i], op));
  const G = fkGeo({ lift, squeeze: g * (1 - op), thumb: Math.max(A.thumb || 0, op), tremble: trem, t });
  if (op < 1) {                                            // the thumb lies across the front of the index and middle fingers (looser: it rests lower and out)
    const T0 = [[3.0, 2.6, 0.9], [4.85, 6.2, 2.2], [4.35, 9.1, 3.35], [1.75, 10.15, 2.45]], T1 = [[3.0, 2.6, 0.9], [5.1, 6.0, 2.5], [4.85, 8.7, 3.9], [2.7, 9.95, 3.6]], jj = 0.06 * tr * Math.sin(t * 60);
    G.thumb.pts = G.thumb.pts.map((p, i) => fkLerp(fkLerp(T1[i], T0[i], clamp(g)), p, op).map((v) => v + jj)); G.thumb.rad = [1.4, 1.2, 1.06, 0.74];
  }
  const d = A.dip === undefined ? g : A.dip;
  G.phi = { I: 0, M: 0, R: KD_DIP.R * d, L: KD_DIP.L * d };
  for (const k of ['R', 'L']) {
    const a = G.phi[k], F = G.f[k], c = Math.cos(a), s = Math.sin(a);
    F.pts = F.pts.map((p) => { const q = kdRot(p, KDB[k], a); q[0] += (k === 'L' ? 0.5 : 0.18) * Math.abs(d) * (0.4 + cp); return q; });
    F.dirs = F.dirs.map((o) => ({ d: [o.d[0], o.d[1] * c - o.d[2] * s, o.d[1] * s + o.d[2] * c], th: o.th + a }));
  }
  for (const k of FK_ORD) G.f[k].rad = G.f[k].rad.map((v) => v * lerp(1.24, 1.1, op));
  return G;
}
function kdPalmPts(G) {
  const P = [], a = G.phi, sw = (p, k, w = 1) => { const q = kdRot(p, KDB[k], a[k] * w); return q; };
  for (let i = 0; i < 12; i++) { const an = (i / 12) * Math.PI * 2; P.push([0.15 + 2.65 * Math.cos(an), 0.2, 1.25 * Math.sin(an)]); }
  for (const k of FK_ORD) { const F = FK_F[k], q = [[F.x, F.y - 0.3, 1.1], [F.x, F.y - 0.55, -0.86], [F.x, F.y + F.r * 0.3, 0]]; for (const p of q) P.push(k === 'R' || k === 'L' ? sw(p, k) : p); }
  P.push([3.95, 6.2, 0.2], [3.9, 7.4, -0.3], [3.15, 3.0, 1.95], [3.75, 4.7, 1.55], [0.6, 5.0, 1.5], [1.2, 4.6, -1.32], [0.4, 3.0, -1.35]);
  for (const p of [[-3.75, 6.3, 0.1], [-3.62, 7.2, -0.35], [-3.0, 3.6, 1.65], [-2.4, 5.6, 1.6], [-2.3, 4.6, -1.1]]) P.push(sw(p, 'L'));
  P.push([-3.2, 2.8, 0.4]);
  return P;
}
// the rim of a hand that has become a bowl: the raised pinky side, the heel of the hand and the thumb's pad, drawn over what it
// holds. k 0..1 (how far it has folded)
function kdRim(c, P2, G, k) {
  k = clamp((k - 0.42) / 0.5); if (k <= 0.12) return; const pr = P2.ph, a = G.phi.L, L = (p) => pr(kdRot(p, KDB.L, a)), e = E.outCubic(k);
  const A = L([-3.45, 7.5, 0.7]), B = L([-3.5, 5.0, 1.15]), C = L([-2.9, 2.7, 1.15]), D = pr([-1.1, 1.75, 1.35]), F = pr([1.4, 1.75, 1.5]), J = pr([3.2, 2.7, 1.75]), M = pr([4.35, 5.2, 1.9]);
  const R = [0.62, 0.95, 1.08, 0.86, 0.92, 1.2, 1.12].map((v) => v * e), P = [A, B, C, D, F, J, M];
  actor(() => { for (let i = 0; i < 6; i++) fkCap(c, P[i], P[i + 1], R[i] * P[i][2], R[i + 1] * P[i + 1][2], '#F3B78F'); });
  paint(() => { const q = (p, r) => [p[0] - 0.1 * p[2], p[1] - r * p[2] * 0.42]; const H1 = [A, B, C].map((p, i) => q(p, R[i])); poly(c, H1, 0.24 * B[2] * e, 'rgba(255,238,220,0.7)'); const H2 = [J, M].map((p, i) => q(p, R[5 + i])); poly(c, H2, 0.26 * M[2] * e, 'rgba(255,238,220,0.55)'); });
}
// the top of a knuckle (where its penguin stands), and the way up from it
function kdTop(G, k, out = 0.92) { const p = G.f[k].pts[0], a = G.phi[k]; return [p[0], p[1] - 0.25 + Math.sin(a) * out, p[2] - Math.cos(a) * out]; }
const kdHullPts = (P, pr) => fkHull(P.map(pr).map((q) => [q[0], q[1]]));
// the sleeve and its fur cuff round the forearm, as depth-sorted items
function kdSleeve(c, P2, o = {}) {
  const u0 = o.u0 === undefined ? 0.12 : o.u0, hull = (a, b, gr) => { const P = []; for (let i = 0; i <= 8; i++) for (const q of bwArmRing(lerp(a, b, i / 8), 0)) P.push(P2.pa([q[0] * gr, q[1], q[2] * gr])); return fkHull(P.map((q) => [q[0], q[1]])); };
  const z0 = P2.pa([0, 0, 0])[3], col = o.col || KDPAL.coat;
  const cuff = () => { const R = bwArmRing(u0, 0), k = P2.pa([0, -BWK.L * u0, 0])[2]; c.beginPath(); for (let i = 0; i < R.length; i++) { const q = P2.pa([R[i][0] * 1.24, R[i][1], R[i][2] * 1.24]), r = 0.82 * k; c.moveTo(q[0] + r, q[1]); c.arc(q[0], q[1], r, 0, Math.PI * 2); } fkSmooth(c, hull(u0 - 0.01, u0 + 0.02, 1.24), false); c.fillStyle = KDC.fur; c.fill(); };
  return [{ z: z0 + 5.8, fn: () => { c.fillStyle = col; fkSmooth(c, hull(u0, 1, 1.3)); c.fill(); } }, { z: z0 + 5.6, fn: cuff }];
}
// draw the hand. o: {items, noSleeve, u0}
function kdDraw(c, P2, G, o = {}) {
  const pr = P2.ph, items = [], add = (z, fn) => items.push({ z, fn });
  for (const it of bwArmItems(c, P2, o)) items.push(it);
  if (!o.noSleeve) for (const it of kdSleeve(c, P2, o)) items.push(it);
  const PP = kdPalmPts(G), pz = pr([0.2, 5.2, 0])[3], back = fkFacing(pr, [0.3, 5, -1.3], [0, 0, -1]);
  add(pz, () => { c.fillStyle = FKC.palm; fkSmooth(c, kdHullPts(PP, pr)); c.fill(); });
  add(pz - 0.05, () => paint(() => {
    if (back > 0.05) for (const k of FK_ORD) {           // the cords under the skin of the back of the hand
      const a0 = pr([KDB[k][0] * 0.8, 1.6, -1.3]), q = kdTop(G, k, 0.95), b = pr(q), m = pr([(KDB[k][0] + q[0]) / 2, 4.9, (q[2] - 1.4) / 2 - 0.2]);
      c.beginPath(); c.moveTo(a0[0], a0[1]); c.quadraticCurveTo(m[0], m[1], b[0], b[1]); c.lineWidth = Math.max(2, m[2] * 0.2); c.strokeStyle = rgba('#FFE8D6', 0.34 * clamp(back * 3)); c.lineCap = 'round'; c.stroke();
    } else {                                              // the palm's creases
      const cr = (P, w) => { const Q = P.map(pr); c.beginPath(); c.moveTo(Q[0][0], Q[0][1]); c.quadraticCurveTo(Q[1][0], Q[1][1], Q[2][0], Q[2][1]); c.lineWidth = Math.max(2, Q[0][2] * w); c.strokeStyle = rgba('#B0614A', 0.55); c.lineCap = 'round'; c.stroke(); };
      cr([[3.1, 3.2, 1.6], [2.5, 5.0, 1.5], [1.0, 6.4, 1.4]], 0.09); cr([[3.5, 6.3, 1.3], [1.2, 6.6, 1.45], [-1.0, 6.0, 1.5]], 0.08); cr([kdRot([-3.5, 6.7, 1.2], KDB.L, G.phi.L), [-1.4, 7.5, 1.4], [0.6, 7.8, 1.35]], 0.08);
    }
  }));
  const T = G.thumb, Tp = T.pts.map(pr);
  for (let i = 0; i < 3; i++) add((Tp[i][3] + Tp[i + 1][3]) / 2 - 0.05 * i, () => fkCap(c, Tp[i], Tp[i + 1], T.rad[i] * Tp[i][2], T.rad[i + 1] * Tp[i + 1][2], FKC.thumb));
  { const fist = !(o.open > 0.5), n = fist ? [-0.1, 0.94, -0.3] : [-0.25, 0.35, 0.9], u = fkLerp(T.pts[2], T.pts[3], fist ? 0.72 : 0.7), f = fkFacing(pr, u, n);
    if (f > 0.05) add(Tp[3][3] - 0.9, () => paint(() => {
      const rr = lerp(T.rad[2], T.rad[3], 0.72) * 0.86, q = pr([u[0] + n[0] * rr, u[1] + n[1] * rr, u[2] + n[2] * rr]), an = Math.atan2(Tp[3][1] - Tp[2][1], Tp[3][0] - Tp[2][0]), w = (fist ? 0.78 : 0.6) * q[2], h = (fist ? 0.52 : 0.46) * q[2] * clamp(f * 3);
      c.save(); c.translate(q[0], q[1]); c.rotate(an); rrect(c, -w, -h, w * 2, h * 2, h * 0.9); c.fillStyle = FKC.nailEdge; c.fill(); rrect(c, -w * 0.84, -h * 0.8, w * 1.72, h * 1.6, h * 0.75); c.fillStyle = FKC.nail; c.fill(); c.beginPath(); c.moveTo(-w * 0.5, -h * 0.42); c.lineTo(w * 0.5, -h * 0.42); c.lineWidth = h * 0.22; c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineCap = 'round'; c.stroke();
      if (fist) { const j2 = pr(fkLerp(T.pts[2], T.pts[3], 0.06)); c.rotate(0); c.restore(); c.save(); c.translate(j2[0], j2[1]); c.rotate(an + Math.PI / 2); for (const e of [-0.13, 0.13]) { c.beginPath(); c.moveTo(-0.5 * q[2], e * q[2]); c.quadraticCurveTo(0, (e + 0.1) * q[2], 0.5 * q[2], e * q[2]); c.lineWidth = Math.max(1.5, 0.07 * q[2]); c.strokeStyle = FKC.crease; c.stroke(); } }
      c.restore(); })); }
  for (const k of FK_ORD) {
    const F = G.f[k], Pp = F.pts.map(pr), col = FK_F[k].col;
    for (let i = 0; i < 3; i++) add((Pp[i][3] + Pp[i + 1][3]) / 2, () => fkCap(c, Pp[i], Pp[i + 1], F.rad[i] * Pp[i][2], F.rad[i + 1] * Pp[i + 1][2], col));
    // the nail, the creases over the outer joints, and a soft shine on the knuckle
    const th2 = F.dirs[2].th, f = fkFacing(pr, fkLerp(F.pts[2], F.pts[3], 0.62), [0, Math.sin(th2), -Math.cos(th2)]);
    if (f > 0.02) add((Pp[2][3] + Pp[3][3]) / 2 - 0.02, () => paint(() => { const n0 = pr(fkSegPt(G, k, 2, 0.4, 'back', 0.9)), n1 = pr(fkSegPt(G, k, 2, 0.97, 'back', 0.84)), w = F.rad[3] * 0.62 * (n0[2] + n1[2]) / 2 * (0.5 + 0.5 * clamp(f * 3)); fkCap(c, n0, n1, w, w * 0.92, FKC.nailEdge); fkCap(c, n0, n1, w * 0.8, w * 0.74, FKC.nail); }));
    add(Pp[0][3] - 1.2, () => paint(() => { const q = pr(kdTop(G, k, 0.62)); ellipse(c, q[0], q[1], 0.5 * q[2], 0.24 * q[2], 'rgba(255,240,226,0.5)'); }));
    for (let i = 1; i <= 2; i++) {
      const thm = (F.dirs[i - 1].th + F.dirs[i].th) / 2, f2 = fkFacing(pr, F.pts[i], [0, Math.sin(thm), -Math.cos(thm)]);
      if (f2 < 0.02) continue;
      add(Pp[i][3] - 0.9, () => paint(() => { const q = pr(fkSegPt(G, k, i - 1, 0.98, 'back', 0.96)), an = Math.atan2(Pp[i][1] - Pp[i - 1][1], Pp[i][0] - Pp[i - 1][0]) + Math.PI / 2, w = F.rad[i] * q[2] * 0.42; for (const e of [-0.1, 0.12]) { c.strokeStyle = FKC.crease; c.lineWidth = Math.max(1.5, q[2] * 0.07); c.lineCap = 'round'; const ox = -Math.sin(an) * e * q[2], oy = Math.cos(an) * e * q[2]; c.beginPath(); c.moveTo(q[0] + ox - Math.cos(an) * w, q[1] + oy - Math.sin(an) * w); c.lineTo(q[0] + ox + Math.cos(an) * w, q[1] + oy + Math.sin(an) * w); c.stroke(); } }));
    }
  }
  if (o.items) for (const it of o.items) items.push(it);
  items.sort((a, b) => b.z - a.z);
  for (const it of items) it.fn();
}

// ---------------------------------------------------------------- inside: glass, bones, bolts, hinges
function kdGlass(c, P2, G, k) {
  if (k <= 0.01) return;
  const x = tctx, pr = P2.ph, col = '#4C7DF2';
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, W, H); x.fillStyle = col;
  fkSmooth(x, bwArmOutline(P2.pa, 0)); x.fill(); fkSmooth(x, bwJointOutline(P2)); x.fill(); fkSmooth(x, kdHullPts(kdPalmPts(G), pr)); x.fill();
  const T = G.thumb, Tp = T.pts.map(pr); for (let i = 0; i < 3; i++) fkCap(x, Tp[i], Tp[i + 1], T.rad[i] * Tp[i][2], T.rad[i + 1] * Tp[i + 1][2], col);
  for (const kk of FK_ORD) { const F = G.f[kk], Pp = F.pts.map(pr); for (let i = 0; i < 3; i++) fkCap(x, Pp[i], Pp[i + 1], F.rad[i] * Pp[i][2], F.rad[i + 1] * Pp[i + 1][2], col); }
  x.globalCompositeOperation = 'source-atop';
  const q = pr([0.2, 5, -1]), g = x.createRadialGradient(q[0], q[1], 0, q[0], q[1], q[2] * 7.5); g.addColorStop(0, 'rgba(150,222,255,0.85)'); g.addColorStop(1, 'rgba(150,222,255,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.globalCompositeOperation = 'source-over';
  const o = tmpx; o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = 1; o.globalCompositeOperation = 'source-over'; o.filter = 'none'; o.clearRect(0, 0, W, H);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832; o.drawImage(tintC, Math.cos(a) * 7, Math.sin(a) * 7); }
  o.globalCompositeOperation = 'source-in'; o.fillStyle = '#D6F6FF'; o.fillRect(0, 0, W, H); o.globalCompositeOperation = 'destination-out'; o.drawImage(tintC, 0, 0); o.globalCompositeOperation = 'source-over';
  paint(() => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 0.84 * k; c.drawImage(tintC, 0, 0); c.globalAlpha = 0.95 * k; c.drawImage(tmpC, 0, 0); c.restore(); });
}
// the palm's bones. o: {k, lit: {I, M, R, L: 0..1}, tint: {I: '#..'}}
function kdBones(c, P2, G, o = {}) {
  const k = clamp(o.k === undefined ? 1 : o.k), pr = P2.ph; if (k <= 0.01) return;
  const bone = (a, b, ra, rb, col, sh) => { const A = pr(a), B = pr(b), s = kdBack(k); for (const [cc, gr] of [[sh, 1.28], [col, 1]]) { fkCap(c, A, B, ra * 0.72 * A[2] * gr * s, rb * 0.72 * B[2] * gr * s, cc); c.beginPath(); c.arc(A[0], A[1], ra * A[2] * gr * s, 0, 7); c.arc(B[0], B[1], rb * B[2] * gr * s, 0, 7); c.fillStyle = cc; c.fill(); } };
  // the wrist's pebbles
  const W1 = [[2.0, 0.1], [0.75, 0.35], [-0.6, 0.35], [-1.9, 0.05], [1.5, -1.0], [0.2, -1.1], [-1.2, -1.0]];
  actor(() => { for (const [x, y] of W1) { const q = pr([x, y, -0.35]); circle(c, q[0], q[1], 0.84 * q[2] * kdBack(k), '#7C5A86'); circle(c, q[0], q[1], 0.7 * q[2] * kdBack(k), '#EAD6C4'); } });
  const ord = FK_ORD.slice().sort((a, b) => pr(G.f[b].pts[0])[3] - pr(G.f[a].pts[0])[3]);
  for (const kk of ord) {
    const F = G.f[kk], li = (o.lit && o.lit[kk]) || 0, col = mixH(KDC.bone, (o.tint && o.tint[kk]) || '#FFFFFF', li);
    actor(() => { bone(F.pts[1], F.pts[2], 0.42, 0.4, '#CDBFD6', '#5B4B86'); bone(F.pts[0], F.pts[1], 0.5, 0.44, '#DCCFDF', '#5B4B86'); });
    actor(() => bone(KDB[kk], F.pts[0], 0.62, 0.74, col, '#4A3A72'));
    if (li > 0.01) { const A = pr(KDB[kk]), B = pr(F.pts[0]); gctx.save(); gctx.setTransform(0.5, 0, 0, 0.5, 0, 0); line(gctx, lerp(A[0], B[0], 0.42), lerp(A[1], B[1], 0.42), B[0], B[1], 0.9 * A[2], rgba((o.tint && o.tint[kk]) || '#FFFFFF', 0.16 * li)); gctx.restore(); }
  }
}
// a steel plate across the two bases, and a big hex bolt. at = a point on the back of the hand
function kdPlate(c, P2, k) {
  if (k <= 0.01) return; const s = kdBack(k), z = -1.55, m = [0.92, 2.5], q = (x, y) => P2.ph([m[0] + (x - m[0]) * s, m[1] + (y - m[1]) * s, z]);
  const poly4 = (gr, col, dz) => { const P = [[3.15, 1.15], [-1.3, 1.15], [-1.3, 3.85], [3.15, 3.85]].map(([x, y]) => { const r = q(m[0] + (x - m[0]) * gr, m[1] + (y - m[1]) * gr); return [r[0], r[1] + dz]; }); c.beginPath(); c.moveTo((P[0][0] + P[3][0]) / 2, (P[0][1] + P[3][1]) / 2); for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4]; c.arcTo(a[0], a[1], b[0], b[1], 0.5 * q(0, 2)[2] * s); } c.closePath(); c.fillStyle = col; c.fill(); };
  actor(() => { poly4(1.06, KDC.steelDk, 0.3 * q(0, 2)[2]); poly4(1, KDC.steel, 0); });
  paint(() => { const a = q(2.7, 3.45), b = q(-0.8, 3.45); line(c, a[0], a[1], b[0], b[1], 0.12 * a[2], 'rgba(255,255,255,0.75)'); });
}
const KD_BOLTS = { I: [2.0, 2.5, -1.6], M: [-0.15, 2.5, -1.6] };
// (q = [x, y, px per cm]) r cm, spin rad, up = px it still has to fall, sy = how foreshortened (1 = seen from straight above)
function kdBolt(c, q, r, spin, up, sy = 0.8, hot = 0) {
  const R = r * q[2], th = 0.62 * q[2], hex = (dy, gr, col) => { c.beginPath(); for (let i = 0; i < 6; i++) { const a = spin + (i * Math.PI) / 3; c[i ? 'lineTo' : 'moveTo'](q[0] + Math.cos(a) * R * gr, q[1] - up + dy + Math.sin(a) * R * gr * sy); } c.closePath(); c.fillStyle = col; c.fill(); };
  actor(() => {
    if (up > 2) { c.fillStyle = KDC.steelDk; rrect(c, q[0] - R * 0.36, q[1] - up, R * 0.72, Math.min(up, R * 2.6) + 4, R * 0.1); c.fill(); paint(() => { for (let i = 1; i < 6; i++) { const y = q[1] - up + i * R * 0.42; if (y < q[1]) line(c, q[0] - R * 0.36, y + 5, q[0] + R * 0.36, y - 5, R * 0.1, '#93A4C8'); } }); }
    ellipse(c, q[0], q[1] - up + 0.1 * q[2], R * 1.22, R * 1.22 * sy, '#8596BC');
    hex(-th * 0.2, 1, KDC.steelDk); hex(-th * 0.6, 1, '#7487B2'); hex(-th, 1, mixH(KDC.steel, '#FFE08A', hot));
  });
  paint(() => { ellipse(c, q[0], q[1] - up - th, R * 0.56, R * 0.56 * sy, mixH('#EEF4FF', '#FFF3C0', hot)); ellipse(c, q[0] - R * 0.2, q[1] - up - th - R * 0.2 * sy, R * 0.16, R * 0.1, '#FFFFFF'); });
}
// a brass door hinge at the foot of a palm bone: the barrel lies across it; one leaf stays on the wrist, one swings
function kdHinge(c, P2, G, kk, k, hot = 0, o = {}) {
  if (k <= 0.01) return; const pr = P2.ph, b = [KDB[kk][0] + (o.dx || 0), KDB[kk][1] + (o.dy || 0), KDB[kk][2]], a = G.phi[kk], s = kdBack(k), w = 0.62 * s, z = o.z === undefined ? -0.62 : o.z;
  const at = (x, y, an) => pr(kdRot([b[0] + x, b[1] + y, b[2] + z], [b[0], b[1], b[2] + z], an));
  const leaf = (y0, y1, an, col) => { const P = [at(-w, y0, an), at(w, y0, an), at(w * 0.86, y1, an), at(-w * 0.86, y1, an)]; const up = 0.16 * P[0][2]; for (const [cc, dy] of [[KDC.brassDk, up], [col, 0]]) { c.beginPath(); P.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1] + dy)); c.closePath(); c.lineJoin = 'round'; c.fillStyle = cc; c.fill(); c.lineWidth = 0.1 * P[0][2]; c.strokeStyle = cc === col ? '#8A5406' : cc; c.stroke(); } paint(() => { for (const u of [0.4, 0.78]) { const p = at(0, lerp(y0, y1, u), an); const q = 0.2 * p[2] * s; circle(c, p[0], p[1], q, '#6E4204'); circle(c, p[0], p[1], q * 0.76, '#D9DEE8'); line(c, p[0] - q * 0.5, p[1] - q * 0.3, p[0] + q * 0.5, p[1] + q * 0.3, q * 0.3, '#4A5068'); } }); };
  const lit = mixH('#EFA91F', '#FFE08A', hot);
  actor(() => { leaf(-0.1, -1.7 * s, 0, lit); leaf(0.1, 2.0 * s, a, lit); });
  const A = at(-w * 1.3, 0, 0), B = at(w * 1.3, 0, 0), r = 0.44 * A[2] * s, dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, n = 5;
  actor(() => { c.lineCap = 'butt'; c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.lineWidth = r * 2.4; c.strokeStyle = '#6E4204'; c.stroke(); circle(c, A[0], A[1], r * 0.86, '#6E4204'); circle(c, B[0], B[1], r * 0.86, '#6E4204'); circle(c, A[0], A[1], r * 0.62, '#FFE9A6'); circle(c, B[0], B[1], r * 0.62, '#FFE9A6'); });
  actor(() => { c.lineCap = 'butt'; for (let i = 0; i < n; i++) { const u0 = (i + 0.07) / n, u1 = (i + 0.93) / n; c.beginPath(); c.moveTo(A[0] + dx * u0, A[1] + dy * u0); c.lineTo(A[0] + dx * u1, A[1] + dy * u1); c.lineWidth = r * 2; c.strokeStyle = i % 2 ? '#FFCB45' : '#E39A12'; c.stroke(); } });
  paint(() => { c.lineCap = 'butt'; for (const [o2, w2, cc] of [[-0.46, 0.3, 'rgba(255,248,214,0.9)'], [0.62, 0.36, 'rgba(120,66,0,0.32)']]) { c.beginPath(); c.moveTo(A[0] + nx * r * o2 * Math.sign(ny || 1), A[1] + ny * r * o2 * Math.sign(ny || 1)); c.lineTo(B[0] + nx * r * o2 * Math.sign(ny || 1), B[1] + ny * r * o2 * Math.sign(ny || 1)); c.lineWidth = r * w2; c.strokeStyle = cc; c.stroke(); } c.lineCap = 'round'; });
  if (hot > 0.01) { const q = at(0, 0, 0); gctx.save(); gctx.setTransform(0.5, 0, 0, 0.5, 0, 0); softDot(gctx, q[0], q[1], 1.9 * q[2], '#FF9A2A', 0.22 * hot); gctx.restore(); }
}

// ---------------------------------------------------------------- the four penguins
const KP = {
  I: { body: '#1B2654', h: 1.0, w: 1.0, scarf: '#FFD23C', scarfSh: '#D8941A' },
  M: { body: '#202C5E', h: 1.12, w: 0.98, shades: true },
  R: { body: '#1B2654', h: 1.0, w: 1.04, cap: '#38C96B', capSh: '#1E8A46' },
  L: { body: '#9FB0CE', bodySh: '#7F92B6', h: 0.8, w: 0.98, chick: true },
};
// (x, y) = under its feet, s = px per unit (100 units tall). o: {mood, look [x, y], rot, sq (squash), fl [left, right] (flippers:
// 0 down .. 3 straight up, rad), beak 0..1, blink, glove 0..1, hat 0..1 (a hard hat), ring 0..1 (a swim ring), hop (units), turn -1..1}
function kdPeng(c, x, y, s, id, t, o = {}) {
  const K = KP[id], m = o.mood || 'calm', sq = o.sq || 0, L = o.look || [0, 0], tn = (o.turn || 0) * 8, bl = o.blink || 0;
  const h = K.h * 100, w = K.w, f = h / 100;
  c.save(); c.translate(x, y - (o.hop || 0) * s); c.rotate(o.rot || 0); c.scale(s * (1 + 0.6 * sq), s * (1 - sq)); c.lineCap = 'round'; c.lineJoin = 'round';
  const fl = o.fl || [0.28, 0.28], flip = (sd) => {
    const a = fl[sd < 0 ? 0 : 1], bx = sd * 27 * w, by = -58 * f, L2 = 34 * f, ex = bx + sd * Math.sin(a) * L2, ey = by + Math.cos(a) * L2, nx = Math.cos(a) * 9, ny = -sd * Math.sin(a) * 9;
    const L3 = L2 * 0.98, mx = bx + sd * Math.sin(a) * L3 * 0.42, my = by + Math.cos(a) * L3 * 0.42;
    c.save(); c.translate(mx, my); c.rotate(-sd * a); c.beginPath(); c.moveTo(0, -L3 * 0.52); c.bezierCurveTo(12.5, -L3 * 0.4, 11.5, L3 * 0.3, sd * 3, L3 * 0.58); c.bezierCurveTo(-11.5, L3 * 0.3, -12.5, -L3 * 0.4, 0, -L3 * 0.52); c.closePath(); c.fillStyle = K.bodySh || '#141C42'; c.fill(); c.restore();
    const g = clamp(o.glove || 0); if (g > 0.01) { const q = kdBack(g), an = Math.atan2(ey - by, ex - bx); c.save(); c.translate(ex, ey); c.rotate(an); c.scale(q, q); rrect(c, -14, -9.5, 11, 19, 3); c.fillStyle = '#FFFFFF'; c.fill(); c.beginPath(); c.ellipse(9, 0, 16.5, 14.5, 0, 0, Math.PI * 2); c.fillStyle = '#E8162F'; c.fill(); c.beginPath(); c.ellipse(4, -sd * 12, 9.5, 6.2, -sd * 0.35, 0, Math.PI * 2); c.fillStyle = '#C20E25'; c.fill(); paint(() => { ellipse(c, 13, -4, 5, 2.8, '#FF9AA6'); line(c, -8.5, -8, -8.5, 8, 2, '#D5DCEB'); }); c.restore(); }
  };
  actor(() => {
    for (const sd of [-1, 1]) { ellipse(c, sd * 13, -3.5, 13, 6.5, '#FF9A1F'); }
    c.beginPath(); c.moveTo(0, -h); c.bezierCurveTo(24 * w, -h, 29 * w, -h * 0.84, 28 * w, -h * 0.66); c.bezierCurveTo(37 * w, -h * 0.42, 37 * w, -3, 0, -3); c.bezierCurveTo(-37 * w, -3, -37 * w, -h * 0.42, -28 * w, -h * 0.66); c.bezierCurveTo(-29 * w, -h * 0.84, -24 * w, -h, 0, -h); c.closePath(); c.fillStyle = K.body; c.fill();
    if (K.chick) { c.beginPath(); c.moveTo(-5, -h + 2); c.quadraticCurveTo(-9, -h - 14, 1, -h - 12); c.quadraticCurveTo(10, -h - 17, 6, -h + 2); c.closePath(); c.fill(); }
  });
  paint(() => {
    ellipse(c, tn * 0.4, -h * 0.36, 23 * w, h * 0.3, K.chick ? '#E9EFFA' : '#FFFCF6');
    // the face: two white cheeks (a chick has a dark cap instead)
    if (K.chick) { c.beginPath(); c.ellipse(tn, -h * 0.78, 22, 17, 0, 0, 7); c.fillStyle = '#FFFFFF'; c.fill(); c.beginPath(); c.moveTo(tn - 24, -h * 0.8); c.quadraticCurveTo(tn, -h * 1.12, tn + 24, -h * 0.8); c.quadraticCurveTo(tn, -h * 0.92, tn - 24, -h * 0.8); c.fillStyle = '#2B355F'; c.fill(); }
    else { ellipse(c, tn - 9.5, -h * 0.79, 12.5, 14.5, '#FFFCF6'); ellipse(c, tn + 9.5, -h * 0.79, 12.5, 14.5, '#FFFCF6'); ellipse(c, tn, -h * 0.71, 15, 10, '#FFFCF6'); }
    for (const sd of [-1, 1]) ellipse(c, tn + sd * 17, -h * 0.7, 5.5, 3.6, 'rgba(255,120,130,0.6)');
    const ey = -h * 0.8;
    if (K.shades && m !== 'shock') { for (const sd of [-1, 1]) { rrect(c, tn + sd * 10.5 - 9.5, ey - 7, 19, 14, 5); c.fillStyle = '#0E1330'; c.fill(); line(c, tn + sd * 10.5 - 5, ey - 3, tn + sd * 10.5, ey - 4, 2.4, '#8FE8FF'); } line(c, tn - 3, ey - 3, tn + 3, ey - 3, 3, '#0E1330'); }
    else for (const sd of [-1, 1]) {
      const ex = tn + sd * 9.5;
      if (m === 'happy' || m === 'whee') { c.beginPath(); c.moveTo(ex - 6, ey + 2.5); c.quadraticCurveTo(ex, ey - 7, ex + 6, ey + 2.5); c.lineWidth = 3.6; c.strokeStyle = '#10142E'; c.stroke(); }
      else if (m === 'strain') { line(c, ex - 5.5 * sd, ey, ex + 5.5 * sd, ey - 4.5, 3.6, '#10142E'); line(c, ex - 5.5 * sd, ey, ex + 5.5 * sd, ey + 4.5, 3.6, '#10142E'); }
      else if (bl > 0.6 || m === 'sleep') line(c, ex - 5.5, ey, ex + 5.5, ey, 3.4, '#10142E');
      else { const b = m === 'shock' ? 1.5 : 1; if (b > 1) circle(c, ex, ey, 9, '#FFFFFF'); circle(c, ex + L[0] * 3, ey + L[1] * 3, 4.6 * (b > 1 ? 0.9 : 1), '#10142E'); circle(c, ex + L[0] * 3 - 1.5, ey + L[1] * 3 - 1.8, 1.7, '#FFFFFF'); }
      const bt = { smug: 4, flat: 3, sad: -5, shock: -3, strain: 5 }[m]; if (bt && !(K.shades && m !== 'shock')) line(c, ex - 6, ey - 10 - (sd < 0 ? bt : -bt) * 0.5 * 1, ex + 6, ey - 10 - (sd < 0 ? -bt : bt) * 0.5, 3.2, '#10142E');
    }
    const bo = clamp(o.beak || (m === 'whee' || m === 'shock' ? 0.8 : 0)), by = -h * 0.72;
    if (bo > 0.05) { c.beginPath(); c.ellipse(tn, by + 3 + 3 * bo, 6.5, 3 + 6 * bo, 0, 0, 7); c.fillStyle = '#8A1E32'; c.fill(); }
    c.beginPath(); c.moveTo(tn - 8, by); c.quadraticCurveTo(tn, by - 8, tn + 8, by); c.quadraticCurveTo(tn + L[0] * 2, by + 6 - 3 * bo, tn - 8, by); c.closePath(); c.fillStyle = '#FF9A1F'; c.fill();
    if (bo > 0.05) { c.beginPath(); c.moveTo(tn - 6, by + 4 + 7 * bo); c.quadraticCurveTo(tn, by + 10 + 8 * bo, tn + 6, by + 4 + 7 * bo); c.quadraticCurveTo(tn, by + 6 + 7 * bo, tn - 6, by + 4 + 7 * bo); c.fillStyle = '#F07F10'; c.fill(); }
  });
  if (K.scarf) { actor(() => { const sw = 5 * Math.sin(t * loopW(4)); rrect(c, 9, -h * 0.6, 11, 27 , 4); c.fillStyle = K.scarfSh; c.save(); c.translate(14, -h * 0.6); c.rotate(-0.25 + sw * 0.02); rrect(c, -6, 0, 12, 29, 4); c.fill(); c.restore(); rrect(c, -29, -h * 0.655, 58, 12.5, 6); c.fillStyle = K.scarf; c.fill(); }); }
  if (K.cap && !(o.hat > 0.01)) actor(() => { c.beginPath(); c.moveTo(-25, -h * 0.89); c.bezierCurveTo(-25, -h - 13, 25, -h - 13, 25, -h * 0.89); c.closePath(); c.fillStyle = K.cap; c.fill(); rrect(c, -27, -h * 0.94, 54, 9.5, 4.5); c.fillStyle = '#F7FFF9'; c.fill(); circle(c, 0, -h - 12, 7.5, '#F7FFF9'); });
  if ((o.ring || 0) > 0.01) { const r = kdBack(o.ring); actor(() => { c.beginPath(); c.ellipse(0, -h * 0.33, 40 * r, 15 * r, 0, 0, 7); c.lineWidth = 15 * r; c.strokeStyle = '#FF4F9A'; c.stroke(); }); paint(() => { c.setLineDash([16, 17]); c.beginPath(); c.ellipse(0, -h * 0.33, 40 * r, 15 * r, 0, 0, 7); c.lineWidth = 15 * r; c.strokeStyle = '#FFFFFF'; c.lineCap = 'butt'; c.stroke(); c.setLineDash([]); c.lineCap = 'round'; }); actor(() => { ellipse(c, 0, -h * 0.5, 25 * w, h * 0.14, K.body); }); paint(() => ellipse(c, 0, -h * 0.5, 17 * w, h * 0.12, K.chick ? '#E9EFFA' : '#FFFCF6')); }
  if ((o.hat || 0) > 0.01) { const k = clamp(o.hat), dy = -60 * (1 - kdBack(k)); actor(() => { c.beginPath(); c.moveTo(-28, -h * 0.9 + dy); c.bezierCurveTo(-28, -h - 19 + dy, 28, -h - 19 + dy, 28, -h * 0.9 + dy); c.closePath(); c.fillStyle = '#FFC21A'; c.fill(); rrect(c, -35, -h * 0.93 + dy, 70, 8, 4); c.fillStyle = '#E09A08'; c.fill(); }); paint(() => { rrect(c, -4.5, -h - 13 + dy, 9, 15, 4); c.fillStyle = '#FFE48A'; c.fill(); }); }
  flip(-1); actor(() => flip(1));
  c.restore();
}

// ---------------------------------------------------------------- the ice pane between him and us
// P = the two points where the knuckles land (screen), t0 = the hit. Before it: a frosted sheet; at t0 it cracks from both
// points; from t0 + 0.24 it falls apart
function kdPane(t, t0, P) {
  const d = t - t0, gone = d > 0.26;
  screenSpace();
  if (!gone) paint(() => {
    const g = ctx.createLinearGradient(0, 200, W, H); g.addColorStop(0, 'rgba(150,226,255,0.24)'); g.addColorStop(0.5, 'rgba(120,206,255,0.08)'); g.addColorStop(1, 'rgba(150,226,255,0.24)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const e = ctx.createRadialGradient(W / 2, 900, 430, W / 2, 900, 1080); e.addColorStop(0, 'rgba(236,250,255,0)'); e.addColorStop(0.6, 'rgba(214,243,255,0.12)'); e.addColorStop(1, 'rgba(240,252,255,0.85)'); ctx.fillStyle = e; ctx.fillRect(0, 0, W, H);
    const fr = mulberry32(12); for (let i = 0; i < 26; i++) { const sd = i % 2, x0 = sd ? W + 10 : -10, y0 = 60 + fr() * (H - 120), L = 110 + 190 * fr(), a = (sd ? Math.PI : 0) + (fr() - 0.5) * 1.1; line(ctx, x0, y0, x0 + Math.cos(a) * L, y0 + Math.sin(a) * L, 7, 'rgba(255,255,255,0.75)'); for (let j = 1; j < 5; j++) { const px = x0 + Math.cos(a) * L * j / 5, py = y0 + Math.sin(a) * L * j / 5, l2 = L * 0.24 * (1 - j / 6); for (const q of [-0.9, 0.9]) line(ctx, px, py, px + Math.cos(a + q) * l2, py + Math.sin(a + q) * l2, 5, 'rgba(255,255,255,0.7)'); } }
    for (const [x, w] of [[-120, 90], [120, 30], [640, 130], [860, 40]]) { ctx.beginPath(); ctx.moveTo(x + 420, 0); ctx.lineTo(x + 420 + w, 0); ctx.lineTo(x + w - 260, H); ctx.lineTo(x - 260, H); ctx.closePath(); ctx.fillStyle = 'rgba(255,255,255,0.13)'; ctx.fill(); }
  });
  if (d >= 0 && !gone) {
    const gk = E.outQuint(clamp(d / 0.1));
    P.forEach((p, j) => {
      const r = mulberry32(90 + j), n = 13;
      const rays = [...Array(n)].map((_, i) => { const a = (i / n) * 6.283 + r() * 0.3, L = (300 + 520 * r()) * gk, pts = [[p[0], p[1]]]; for (let q = 1; q <= 5; q++) { const b = a + (r() - 0.5) * 0.34; pts.push([p[0] + Math.cos(b) * L * q / 5, p[1] + Math.sin(b) * L * q / 5]); } return pts; });
      paint(() => {
        for (const R of rays) { poly(ctx, R.map((q) => [q[0] + 5, q[1] + 7]), 14, 'rgba(24,52,140,0.6)'); poly(ctx, R, 9, '#FFFFFF'); }
        for (const q of [1, 2, 3]) for (let i = 0; i < n; i++) if ((i * 7 + q * 3 + j) % 4) { const a = rays[i][q], b = rays[(i + 1) % n][q]; line(ctx, a[0], a[1], b[0], b[1], 6, 'rgba(255,255,255,0.95)'); }
        for (let i = 0; i < 14; i++) { const a = i * 0.45 + j, R1 = (58 + 26 * r()) * gk; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + Math.cos(a) * R1, p[1] + Math.sin(a) * R1); ctx.lineTo(p[0] + Math.cos(a + 0.4) * R1 * 0.8, p[1] + Math.sin(a + 0.4) * R1 * 0.8); ctx.closePath(); ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.95)' : 'rgba(178,230,255,0.9)'; ctx.fill(); }
      });
      gctx.save(); gctx.setTransform(0.5, 0, 0, 0.5, 0, 0); softDot(gctx, p[0], p[1], 190, '#9FE4FF', 0.3 * (1 - clamp(d / 0.26))); gctx.restore();
    });
  }
  if (gone && d < 1.25) {
    const u = d - 0.26, r = mulberry32(7), m = [(P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2];
    for (let i = 0; i < 46; i++) {
      const a = r() * 6.283, R0 = 80 + 620 * Math.sqrt(r()), sp = 260 + 700 * r(), x = m[0] + Math.cos(a) * (R0 + sp * u), y = m[1] + Math.sin(a) * (R0 + sp * u * 0.8) + 1500 * u * u, s = (26 + 70 * r()) * (1 - 0.35 * u), sp2 = (r() - 0.5) * 9, fc = Math.cos(u * 7 * (r() + 0.4) + i);
      if (y > H + 120 || x < -120 || x > W + 120) continue;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a + sp2 * u); ctx.scale(1, 0.25 + 0.75 * Math.abs(fc));
      ctx.beginPath(); ctx.moveTo(-s, -s * 0.5); ctx.lineTo(s * 0.7, -s * 0.8); ctx.lineTo(s, s * 0.4); ctx.lineTo(-s * 0.3, s * 0.9); ctx.closePath(); ctx.fillStyle = fc > 0 ? '#D8F6FF' : '#7FCBFF'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#FFFFFF'; ctx.stroke(); ctx.restore();
    }
  }
}

// ---------------------------------------------------------------- small things on the screen
function kdTag(txt, x, y, k, col, to, size = 56) {        // a pill with a leader
  if (k <= 0.01) return;
  const s = E.outBack(clamp(k), 2.2); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.font = `900 ${size}px Montserrat`; const w = ctx.measureText(txt).width + size, h = size * 1.45; ctx.restore();
  if (to) { screenSpace(); paint(() => { const u = clamp(k * 1.5 - 0.3), y0 = y + h * 0.5 * Math.sign(to[1] - y); line(ctx, x, y0, lerp(x, to[0], u), lerp(y0, to[1], u), 9, '#141432'); line(ctx, x, y0, lerp(x, to[0], u), lerp(y0, to[1], u), 5, col); if (u >= 1) { circle(ctx, to[0], to[1], 13, '#141432'); circle(ctx, to[0], to[1], 9, col); } }); }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(x, y); ctx.scale(s, s); rrect(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = '#141432'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = col; ctx.stroke(); ctx.font = `900 ${size}px Montserrat`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(txt, 0, size * 0.05); ctx.restore();
  gctx.save(); gctx.setTransform(0.5, 0, 0, 0.5, 0, 0); gctx.globalCompositeOperation = 'destination-out'; gctx.fillStyle = '#000'; rrect(gctx, x - w * s / 2 - 8, y - h * s / 2 - 8, w * s + 16, h * s + 16, h * s / 2); gctx.fill(); gctx.restore();
}
function kdArrow(x, y, L, k, col, rot = 0) {              // a fat arrow, its tip at (x, y): pointing down, or turned by rot
  if (k <= 0.01) return; const s = E.outBack(clamp(k), 2.4);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-52, -58); ctx.lineTo(-22, -58); ctx.lineTo(-22, -L); ctx.lineTo(22, -L); ctx.lineTo(22, -58); ctx.lineTo(52, -58); ctx.closePath(); ctx.lineJoin = 'round'; ctx.lineWidth = 14; ctx.strokeStyle = '#141432'; ctx.stroke(); ctx.fillStyle = col; ctx.fill(); ctx.restore();
}
function kdBurst(x, y, s, k, word, col, rot = -0.1, size = 110) {
  if (k <= 0.01) return; const sc = E.outBack(clamp(k), 2.6) * s;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.font = `400 ${size}px Anton`; const w = ctx.measureText(word).width; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.beginPath();
  for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2, r = i % 2 ? 1.28 : 0.94 + 0.08 * (i % 3); ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r * (w * 0.62 + 34), Math.sin(a) * r * size * 0.98); }
  ctx.closePath(); ctx.fillStyle = '#FFF6DC'; ctx.fill(); ctx.lineWidth = 9; ctx.lineJoin = 'round'; ctx.strokeStyle = '#141432'; ctx.stroke(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = size * 0.13; ctx.strokeText(word, 0, 5); ctx.fillStyle = col; ctx.fillText(word, 0, 5); ctx.restore();
  gctx.save(); gctx.setTransform(0.5, 0, 0, 0.5, 0, 0); gctx.globalCompositeOperation = 'destination-out'; gctx.fillStyle = '#000'; gctx.beginPath(); gctx.ellipse(x, y, (w * 0.62 + 34) * 1.2 * sc, size * 1.15 * sc, rot, 0, 7); gctx.fill(); gctx.restore();
}
// a dashed level line (screen space): where a knuckle was
function kdLevel(x0, x1, y, k, col = '#FFFFFF') {
  if (k <= 0.01) return; screenSpace();
  paint(() => { const x = lerp(x0, x1, E.outCubic(clamp(k))); for (const [w, cc] of [[19, '#141432'], [11, col]]) { ctx.setLineDash([30, 20]); ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x, y); ctx.lineWidth = w; ctx.strokeStyle = cc; ctx.stroke(); } ctx.setLineDash([]); ctx.lineCap = 'round'; });
}
// a round sticker on the front of a knuckle, right under its penguin's feet. lit 0..1 = it pulses
const KD_DOT = { I: '#2FD3FF', M: '#2FD3FF', R: '#FF8A1F', L: '#FF8A1F' };
function kdDotPt(G, k) { const p = G.f[k].pts[0], a = G.phi[k], r = G.f[k].rad[0], th = -0.62 - a; return [p[0], p[1] + Math.cos(th) * r * 0.98, p[2] + Math.sin(th) * r * 0.98]; }
function kdDots(c, pr, G, o = {}) {
  for (const k of FK_ORD) {
    if (o.only && !o.only.includes(k)) continue;
    const q = pr(kdDotPt(G, k)), li = (o.lit && o.lit[k]) || 0, r = 0.5 * q[2] * (1 + 0.16 * li);
    paint(() => ellipse(c, q[0], q[1] + 0.07 * q[2], r * 1.3, r * 1.14, 'rgba(120,52,30,0.35)'));
    ellipse(c, q[0], q[1], r * 1.26, r * 1.1, '#FFFFFF'); ellipse(c, q[0], q[1], r, r * 0.87, KD_DOT[k]);   // real shapes: the light must not draw the penguin's feet through them
    paint(() => ellipse(c, q[0] - r * 0.3, q[1] - r * 0.34, r * 0.3, r * 0.17, 'rgba(255,255,255,0.9)'));
  }
}
// a heavy bag on a chain. (x, y) = its hook; W2 = half its width, H1 = the chain, H2 = the bag. o: {ang (swing, rad), dent 0..1 at dy (px
// below the bag's top, on side sd), marks: [[dx, dy], ...] prints left on it, mk 0..1}
function kdBag(c, x, y, W2, H1, H2, o = {}) {
  const sd = o.sd || 1, dn = 0.36 * W2 * (o.dent || 0), dy = o.dy || H2 * 0.5, body = (gr, col) => { c.beginPath(); const X = W2 * gr, r = W2 * 0.3; c.moveTo(-X + r, H1); c.lineTo(X - r, H1); c.quadraticCurveTo(X, H1, X, H1 + r); if (sd > 0 && dn > 1) { c.lineTo(X, H1 + dy - W2 * 0.75); c.quadraticCurveTo(X - dn * 1.6, H1 + dy, X, H1 + dy + W2 * 0.75); } c.lineTo(X, H1 + H2 - r); c.quadraticCurveTo(X, H1 + H2, X - r, H1 + H2); c.lineTo(-X + r, H1 + H2); c.quadraticCurveTo(-X, H1 + H2, -X, H1 + H2 - r); c.lineTo(-X, H1 + r); c.quadraticCurveTo(-X, H1, -X + r, H1); c.closePath(); c.fillStyle = col; c.fill(); };
  c.save(); c.translate(x, y); c.rotate(o.ang || 0);
  const w = Math.max(5, W2 * 0.07); actor(() => { for (const e of [-0.62, 0.62]) line(c, 0, H1 * 0.55, W2 * e, H1 + 6, w, '#5E6C92'); line(c, 0, 0, 0, H1 * 0.55, w, '#5E6C92'); circle(c, 0, H1 * 0.55, w * 1.5, '#C7D3E6'); });
  actor(() => body(1, '#E0243F'));
  paint(() => { c.fillStyle = '#A5142C'; c.fillRect(-W2 * 0.985, H1 + H2 * 0.13, W2 * 1.97, H2 * 0.055); c.fillRect(-W2 * 0.985, H1 + H2 * 0.82, W2 * 1.97, H2 * 0.055); rrect(c, -W2 * 0.72, H1 + H2 * 0.22, W2 * 0.2, H2 * 0.54, W2 * 0.1); c.fillStyle = 'rgba(255,160,170,0.55)'; c.fill();
    const mk = clamp(o.mk || 0); if (mk > 0.01) for (const [mx, my] of o.marks || []) { const r = W2 * 0.17 * kdBack(mk); circle(c, mx, H1 + my, r * 1.28, '#FFFFFF'); circle(c, mx, H1 + my, r, '#2FD3FF'); } });
  c.restore();
}
