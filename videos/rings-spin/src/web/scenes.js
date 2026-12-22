// Bring Your Phone CLOSER. Does It SPIN? (rings-spin): the shots. Every beat is a cue (timeline.json), never a typed time.
// The rings are one still picture (RS_WR, rs_world.js) that only ever gets larger or smaller: nothing on them turns.
'use strict';

const cu = () => TLd.cues;
const RSL = { ...LIGHTS.lanterns, pool: 0.35, halo: 0.06, rimAmt: 0.9 };
setLights({ hook: RSL, spins: RSL, glued: { ...RSL, rimAmt: 1.3 }, brain: RSL, straight: RSL, closer2: RSL, nothing: RSL, cells: RSL, peep: RSL, lean: LIGHTS.diagram, side: RSL, monkey: RSL, late: RSL, away: RSL, back: RSL });
const CAPY = 1424;

// the camera that comes closer to (or backs away from) his nose: k = how large the wreath is
const ringCam = (k) => ({ x: RS.C[0], y: RS.C[1] + (H / 2 - RS.C[1]) / k, zoom: k, rot: 0 });
const K0 = 1.0, K1 = 1.50;
// an even approach (a phone in a hand), soft at both ends: 0..1
function glide(t, a, b) { const u = inv(a, b, t); return lerp(u, E.inOutSine(u), 0.55); }
const zoomTo = (k0, k1, u) => k0 * Math.pow(k1 / k0, u);
const corners = (k) => (x, y) => 0.9 * clamp((Math.hypot(x - RS.C[0], y - RS.C[1]) - 480 * k) / 70);     // snow keeps off the rings while the test runs

// his face at the pane: the one of frame 0 (and of the last frame)
const F_HI = { ...FACES.grin, eyeOpen: 1.16, pupil: 1.08, browY: 0.9, browTilt: 0.1, mouthOpen: 0.72, lookX: 0, lookY: 0.15 };
const F_SAD = { ...FACES.worried, eyeOpen: 1.26, pupil: 1.42, lookX: 0, lookY: 0.1, browY: 0.7, browTilt: 1.5, mouth: 'wavy', mouthOpen: 0.3 };
const fogAt = (t) => 0.62 + 0.38 * Math.sin(t * loopW(2.6));

function redTest(t, k, o = {}) {
  const cam = ringCam(k);
  rsPlace(cam, t, { col: 'red', kind: 'lean', glass: { fog: fogAt(t) }, wide: o.wide, room: () => rsWinHero(cam, t, { press: 1 + 0.12 * Math.sin(t * loopW(5.2)), rot: 0.045 * Math.sin(t * loopW(5.2) + 0.6), face: F_HI, ...o.hero }) });
  return cam;
}

// ---------------------------------------------------------------- 1 the test
SC.hook = (lt, t) => {
  const c = cu(), u = glide(t, c.in0, c.in1 + 0.25), k = zoomTo(K0, K1, u);
  const x = ramp(t, c.closer - 0.1, c.closer + 0.1, E.outBack);
  redTest(t, k, { hero: { face: { ...F_HI, cross: x > 0.5 ? 1 : 0, mouth: x > 0.5 ? 'o' : 'grin', mouthOpen: x > 0.5 ? 0.5 : 0.72, browY: 0.9 + 0.5 * x } } });
  const nk = popK(t, c.nose - 0.20, c.nose + 0.62, 0.10, 0.12);
  if (nk > 0.02) paint(() => { screenSpace(); const r = lerp(250, 74, ramp(t, c.nose - 0.20, c.nose + 0.02, E.outCubic)) * (0.9 + 0.1 * nk) + 3 * Math.sin(t * 16); for (const [w, col] of [[17, '#1A0E22'], [9, '#FFE14D']]) { ctx.beginPath(); ctx.arc(RS.C[0], RS.C[1] + 2, r, 0, 7); ctx.lineWidth = w * nk; ctx.strokeStyle = col; ctx.stroke(); } });
  rsSnow(t, 46, { mask: corners(k) });
  rsPhoneSign(486, 1588, u, 1, ramp(t, c.bring - 0.16, c.bring + 0.10, (q) => q), t);
  return { capY: CAPY, hand: 0, glow: 0.8 };
};
// 2 his face: still coming closer, his eyes go round with the rings
SC.spins = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, k = zoomTo(1.92, 2.46, glide(lt, -0.2, D + 0.1)), w = ramp(t, c.spins - 0.05, c.spins + 0.25), a = (t - c.spins) * 9.5;
  redTest(t, k, { hero: { rot: 0.10 * w * Math.sin(a * 0.5), face: { ...F_HI, eyeOpen: 1.34, pupil: 0.86, lookX: 1.15 * w * Math.cos(a), lookY: 1.05 * w * Math.sin(a), browY: 1.3, browTilt: 0.5, mouth: 'wavy', mouthOpen: 0.4 } } });
  return { capY: CAPY, hand: 0, glow: 0.8 };
};

// ---------------------------------------------------------------- 3 the tug: GLUED
SC.glued = (lt, t, shot) => {
  const c = cu(), cam = { x: 748 + 6 * lt, y: 902, zoom: 0.79, rot: 0 };
  const gk = snapRamp(t, c.glued - 0.06, c.glued + 0.22), off = Math.max(0, t - c.sproing), fly = E.outQuad(clamp(off / 0.42));
  rsPlace(cam, t, { col: 'red', kind: 'lean', wide: true, glass: {}, room: () => rsWinHero(cam, t, {
    s: 2.16, dx: -84, dy: 30, face: { ...FACES.grin, lookX: 0.95, lookY: 0.35, browY: 0.5, browTilt: -0.9, mouthOpen: 0.62, blink: 0.16 },
    over: (lc) => { const x = 634, y = 1130 - 292 * gk; rsGlue(lc, x, y, 1.12, 0.08 + 0.10 * Math.sin(t * 9) * (gk > 0.9 ? 1 : 0) * clamp(1 - (t - c.glued) * 1.4)); rsHand(lc, x + 24, y + 62, 0.05, 0.98); } }) });
  applyCam(cam);
  // the cookie it wants: the ninth of the outer ring; both hands on it, both feet against the door
  const q = rsSlot(1, 9, RS.tilt), P = [RS.C[0] + q[0] + 14, RS.C[1] + q[1] + 8];
  const heave = off > 0 ? 0 : 0.5 + 0.5 * Math.sin((t - c.tug) * 13.5), pull = off > 0 ? 0 : ramp(t, c.tug, c.sproing, E.inQuad);
  const mx = 1078 + 20 * heave + 22 * pull + 900 * fly, my = 1262 + 8 * heave - 250 * Math.sin(Math.PI * clamp(off / 0.62)) * (off > 0 ? 1 : 0), rot = 0.24 + 0.10 * pull + 0.03 * heave + 3.6 * fly, s = 1.32;
  const at = (p) => rsInv(mx, my, s, rot, p), free = off > 0;
  if (off < 0.5) rsMkAt(mx, my, s, rot, { t, mood: free ? 'shock' : 'strain', headRot: free ? 0.2 : -0.14 - 0.10 * heave, armsTop: true, look: [-0.9, -0.1], hatRot: free ? 0.3 : 0.05,
    armL: free ? { to: [-120, -190], hand: 'flat', el: -10 } : { to: at([P[0] - 6, P[1] - 30]), el: 6, ey: 6 }, armR: free ? { to: [120, -200], hand: 'flat', el: 10 } : { to: at([P[0] + 16, P[1] + 22]), el: 4, ey: 18 },
    footL: free ? [-60, 20, -10, 0.5] : [...at([886, 1186]), -14, 1.0], footR: free ? [64, 16, 10, -0.5] : [...at([948, 1262]), -6, 0.9] });
  if (!free) for (const [i, [dx, dy]] of [[-120, -150], [-20, -236], [104, -150]].entries()) { const u = (t * 2.2 + i * 0.37) % 1; paint(() => sweatDrop(ctx, 1190 + dx + 60 * u, 930 + dy - 60 * u + 90 * u * u, 1.5 * (1 - u))); }
  screenSpace();
  if (off > 0) { const p = toScreen(cam, P[0], P[1]); shockLines(p[0], p[1], 90, clamp(off / 0.4), 12, '#FFE36A', 4); }
  return { capY: 1520, focus: [540, 960], glow: 0.85 };
};

// ---------------------------------------------------------------- 4 the lid: his own brain cells
SC.brain = (lt, t) => {
  const c = cu(), cam = { x: 540, y: 868, zoom: 1.72, rot: 0 }, L = snapRamp(t, c.lid, c.lid + 0.26, { over: 1.3 });
  const cells = (g) => {
    const list = [[-38, 0.06, 0.40, 'calm'], [36, 0.12, 0.38, 'calm'], [0, 0.00, 0.46, 'shout']];
    for (const [i, [x, d, s, mood]] of list.entries()) {
      const k = snapRamp(t, c.lid + 0.10 + d, c.lid + 0.40 + d), y = -26 - [42, 42, 61][i] * k + 1.6 * Math.sin(t * 9 + i), wv = Math.sin(t * 15 + i * 1.7);
      if (k > 0.03) rsCell(g, x, y, s, t, { ph: i, feet: false, mood, look: [0.15 * Math.sin(t * 3 + i), 0.3], armL: { to: [-48, -20 - 12 * wv] }, armR: { to: [48, -20 + 12 * wv] }, tube: i === 0 ? { a: -2.5 + 0.35 * wv, L: 58 } : null });
    }
  };
  const f = lerpFace({ ...FACES.confused, lookX: 0, lookY: 0.1 }, { ...FACES.startled, lookX: 0, lookY: -1.1, eyeOpen: 1.3, pupil: 0.8 }, clamp(L * 1.2));
  rsPlace(cam, t, { col: 'red', kind: 'lean', glass: {}, room: () => rsWinHero(cam, t, { s: 2.02, dy: 92, face: f, lid: Math.max(0.001, L), cells }) });
  screenSpace(); { const nk = popK(t, c.wave - 0.30, 99, 0.12); rsTag(300, 470, 'BRAIN CELLS', nk, 44); if (nk > 0.5) thinLeader([392, 508], [470, 560], clamp((nk - 0.5) * 2), '#FFFFFF'); }
  screenSpace(); if (t > c.lid) shockLines(540, 700, 190, inv(c.lid, c.lid + 0.4, t), 11, '#FF9CC6', 8);
  return { capY: CAPY, glow: 0.8, focus: [540, 760] };
};

// ---------------------------------------------------------------- 5-7 next door: straight cookies
function blueTest(t, k, o = {}) {
  const cam = ringCam(k), s = 1.80 * (o.s || 1);
  rsPlace(cam, t, { col: 'blue', kind: 'straight', stand: o.stand, glass: { fog: 0.8 * fogAt(t) }, room: () => {
    applyCam(cam);
    const mk = (fn) => actor(() => { ctx.save(); ctx.translate(RS.C[0] + (o.dx || 0), RS.C[1] - 17 * s + (o.dy || 0)); ctx.rotate(o.rot || 0); ctx.scale(s * (o.sx || 1), s * (o.sy || 1)); fn(ctx); ctx.restore(); });
    mk((c) => { rsFur(c, 0, 128, 118, 84, 20, 0.08, MKC.furSh); paint(() => rsFur(c, 0, 134, 110, 80, 20, 0.07, MKC.fur)); rsMkHead(c, { t, press: 1, ...o.head }); rsMkHat(c, t, {}); });
    if (o.hands) for (const sd of [-1, 1]) actor(() => { ctx.save(); ctx.translate(RS.C[0] + sd * 142, RS.C[1] + 118 + (o.dy || 0)); ctx.rotate(-Math.PI / 2 + sd * 0.25); ctx.scale(1.75, 1.75); for (const q of [-0.75, -0.28, 0.2, 0.66]) line(ctx, 6, q * 12, 14 + Math.cos(q) * 30, Math.sin(q) * 36, 12, MKC.skin); circle(ctx, 4, 0, 20, MKC.skin); paint(() => circle(ctx, 6, 0, 11, MKC.skinHi)); ctx.restore(); });
  } });
  return cam;
}
SC.straight = (lt, t) => {
  const c = cu(), u = t - c.splat, hit = clamp(u / 0.10), set = E.outBack(clamp((u - 0.10) / 0.34), 1.6);
  const o = u < 0 ? { s: 0.4 + 0.45 * clamp(1 + u / 0.1), dy: -30, head: { mood: 'shock' } }
    : { sx: lerp(1.30, 1, set), sy: lerp(0.80, 1, set), dy: lerp(-34, 0, E.inOutSine(clamp((u - 0.25) / 0.7))), hands: true, head: { mood: u < 0.95 ? 'squash' : 'calm', look: [u < 0.95 ? 0 : -0.9 * Math.sin((u - 0.95) * 5), 0], blink: u < 0.42 ? 1 : 0 } };
  o.stand = (q) => snapRamp(t, c.straight - 0.06 + 0.30 * q, c.straight + 0.12 + 0.30 * q, { over: 1.4 });
  if (t > c.straight - 0.1 && t < c.straight + 0.5) o.head = { mood: 'shock', look: [Math.cos((t - c.straight) * 14 - 1.6), Math.sin((t - c.straight) * 14 - 1.6)] };
  blueTest(t, K0, o);
  screenSpace(); if (u > 0) shockLines(RS.C[0], RS.C[1], 210, clamp(u / 0.4), 14, '#FFFFFF', 3);
  return { capY: CAPY, glow: 0.8, hand: u > 0 && u < 0.3 ? 0.8 : 0.1 };
};
SC.closer2 = (lt, t) => {
  const c = cu(), k = zoomTo(K0, K1, glide(t, c.in2, c.in2_end + 0.2)), x = ramp(t, c.in2 + 0.35, c.in2 + 0.55);
  blueTest(t, k, { hands: true, head: { mood: 'awe', look: [0, 0.1], cross: x } });
  rsSnow(t, 46, { mask: corners(k), seed: 23 });
  rsPhoneSign(486, 1588, glide(t, c.in2, c.in2_end + 0.2), 1, 1, t);
  return { capY: CAPY, hand: 0, glow: 0.8 };
};
SC.nothing = (lt, t) => {
  const c = cu(), b = Math.sin(Math.PI * clamp((t - c.nothing_end + 0.10) / 0.26));
  blueTest(t, 2.42, { hands: false, head: { mood: 'deadpan', look: [0, 0.05], blink: b > 0.35 ? 1 : 0 } });
  return { capY: CAPY, glow: 0.8, focus: [540, 760] };
};

// ---------------------------------------------------------------- 8-11 the cells and their peepholes
const RCN = 10, RCR = 530, RCS = 1.55;
function ringOfCells(cam, t, fn) {                     // ten cells standing on the wreath's rim, each looking down its tube at the wreath
  applyCam(cam);
  actor(() => { for (let i = 0; i < RCN; i++) { const a = -Math.PI / 2 + (i * 2 * Math.PI) / RCN, o = fn(i); if (!o || o.k <= 0.02) continue; ctx.save(); ctx.translate(RS.C[0] + Math.cos(a) * (RCR + (o.hop || 0)), RS.C[1] + Math.sin(a) * (RCR + (o.hop || 0))); ctx.rotate(a + Math.PI / 2); rsCell(ctx, 0, 0, RCS * o.k, t, { ph: i, ...o }); ctx.restore(); } });
  wkGlowCut((g) => { for (let i = 0; i < RCN; i++) { const a = -Math.PI / 2 + (i * 2 * Math.PI) / RCN, o = fn(i); if (o && o.k > 0.3) { g.beginPath(); g.arc(RS.C[0] + Math.cos(a) * RCR, RS.C[1] + Math.sin(a) * RCR, 84, 0, 7); g.fill(); } } });
}
const heroLook = (t, cam, face, o = {}) => rsWinHero(cam, t, { press: 1, face, ...o });
SC.cells = (lt, t) => {
  const c = cu(), cam = ringCam(0.77), n = c.pops.filter((q) => t >= q).length, a = -Math.PI / 2 + (Math.max(0, n - 1) * 2 * Math.PI) / RCN;
  rsPlace(cam, t, { col: 'red', kind: 'lean', wide: true, glass: { fog: 0.5 }, room: () => heroLook(t, cam, { ...FACES.startled, eyeOpen: 1.2, pupil: 0.95, lookX: 1.1 * Math.cos(a), lookY: 1.1 * Math.sin(a), mouthOpen: 0.4 }) });
  ringOfCells(cam, t, (i) => { const k = snapRamp(t, c.pops[i], c.pops[i] + 0.24), tb = ramp(t, c.pops[i] + 0.16, c.pops[i] + 0.36, E.outBack); return { k, mood: 'calm', look: [0, 1], tube: tb > 0.05 ? { a: Math.PI / 2, L: 52 * tb } : null, armL: { to: [-24, 34], front: true }, armR: { to: [26, 34], front: true } }; });
  return { capY: 1352, glow: 0.8 };
};
const PEEP = { x: 540, y: 936, R: 296 };
SC.peep = (lt, t, shot) => {
  const c = cu(), cam = { x: 540, y: 408 + 5 * lt, zoom: 3.0, rot: 0 }, ck = ramp(t, c.one - 0.04, c.one + 0.18, E.outBack), op = snapRamp(t, c.through - 0.02, c.through + 0.30);
  const peek = snapRamp(t, shot.start + 0.05, shot.start + 0.40);
  rsPlace(cam, t, { col: 'red', kind: 'lean', glass: {}, bow: false, lights: false, yard: false, room: () => rsWinHero(cam, t, { dy: 130 - 196 * peek, face: { ...FACES.startled, eyeOpen: 1.2, pupil: 0.95, lookX: 0.4 * Math.sin(t * 2.2), lookY: -1.2, browY: 1.0 } }) });
  const base = [540, 760 - 516], bob = 2.2 * Math.sin(t * 6);
  applyCam(cam);
  if (ck > 0.02 && op < 0.5) paint(() => { ctx.beginPath(); ctx.arc(540, RS.C[1] - RS.ro, 62 * ck, 0, 7); ctx.lineWidth = 9; ctx.strokeStyle = '#1A0E22'; ctx.stroke(); ctx.lineWidth = 5.5; ctx.strokeStyle = '#FFE14D'; ctx.stroke(); });
  if (op > 0.02) { rsPeep(PEEP.x, lerp(690, PEEP.y, clamp(op)), PEEP.R * op, 0); applyCam(cam); }
  actor(() => rsCell(ctx, base[0], base[1] + bob, 1.18, t, { mood: op > 0.5 ? 'yawn' : 'calm', look: [0, 1], tube: { a: Math.PI / 2, L: 54 + 6 * clamp(op) }, armL: { to: [-27, 38], front: true }, armR: op > 0.6 ? { to: [58, -14 - 8 * Math.sin(t * 12)] } : { to: [28, 38], front: true } }));
  for (const sd of [-1, 1]) actor(() => rsCell(ctx, base[0] + sd * 214, base[1] + 74, 1.0, t, { rot: sd * 0.6, ph: 3 + sd, mood: 'calm', tube: { a: Math.PI / 2, L: 52 }, armL: { to: [-25, 36], front: true }, armR: { to: [27, 36], front: true } }));
  return { capY: 1372, glow: 0.8, focus: [540, 620] };
};
SC.lean = (lt, t, shot) => {
  const c = cu(), cam = { x: 540, y: 388 + 3 * lt, zoom: 2.3, rot: 0 }, u = glide(t, c.closer3 - 0.12, shot.end + 0.05);
  const lk = popK(t, c.leans - 0.22, c.closer3 + 0.06, 0.20, 0.14), pt = E.inOutSine(inv(c.looks - 0.1, c.like_end + 0.12, t)), tip = snapRamp(t, c.leans - 0.24, c.leans + 0.06) * (1 - ramp(t, c.closer3 - 0.06, c.closer3 + 0.18, E.inOutSine));
  rsPlace(cam, t, { col: 'red', kind: 'lean', glass: {}, bow: false, lights: false, yard: false, room: () => rsWinHero(cam, t, { dy: -28, face: { ...FACES.startled, eyeOpen: 1.24, pupil: 1.0, lookX: lerp(0.75 * tip, -1.25, pt), lookY: -1.1, browY: 1.1 + 0.3 * pt, browTilt: 0.3 } }) });
  const X = 540, Y = 842, R = 404; screenSpace();
  rsPeep(X, Y, R, u);
  if (lk > 0.02) paint(() => {                         // the lean: a dashed upright, and how far the cookie is from it
    ctx.save(); ctx.translate(X, Y); ctx.lineCap = 'round';
    for (const [w, col] of [[20, '#1A0E22'], [11, '#FFFFFF']]) { ctx.setLineDash([34, 30]); ctx.lineWidth = w; ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(0, 220); ctx.lineTo(0, lerp(220, -250, lk)); ctx.stroke(); }
    ctx.setLineDash([]); rsArrow(ctx, 0, 220, 380, -Math.PI / 2, 0.55 * lk, 22, '#FFE14D'); ctx.restore();
  });
  const ar = E.outCubic(inv(c.looks + 0.05, c.like_end + 0.20, t));
  if (ar > 0.03) paint(() => { const x0 = X + 150, x1 = lerp(x0 - 60, X - 215, ar), y = Y + 96; for (const [w, col] of [[46, '#1A0E22'], [30, '#FFE14D']]) { const h = w === 46 ? 62 : 48, tipX = x1 - (w === 46 ? 56 : 46); line(ctx, x0, y, x1, y, w, col); rsPoly(ctx, [[x1 + 6, y - h], [x1 + 6, y + h], [tipX, y]], col); } });
  const hop = 4 * Math.sin(t * 7);
  actor(() => { ctx.save(); ctx.translate(540, 344 + hop); ctx.rotate(0.50 * tip); rsCell(ctx, 0, 0, 2.9, t, { feet: false, mood: pt > 0.9 ? 'shock' : 'calm', tube: { a: Math.PI / 2 - 0.50 * tip, L: 52 }, armR: { to: [30, 34], front: true }, armL: { to: [lerp(-30, -62, pt), lerp(34, 2, pt)], front: pt < 0.3, point: pt > 0.35 ? Math.PI : undefined } }); ctx.restore(); });
  return { capY: 1390, glow: 0.8, focus: [540, 850] };
};
SC.side = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, cam = ringCam(zoomTo(0.72, 0.84, glide(lt, 0, D))), k = ramp(t, c.side - 0.06, c.side + 0.10, E.outBack);
  const a = (t - c.side) * 7;
  rsPlace(cam, t, { col: 'red', kind: 'lean', wide: true, glass: {}, room: () => heroLook(t, cam, { ...FACES.dazed, blink: 0, cross: 0, eyeOpen: 1.25, lookX: Math.cos(-a), lookY: Math.sin(-a), browY: 1, mouth: 'o', mouthOpen: 0.7 }) });
  ringOfCells(cam, t, (i) => { const h = Math.max(0, Math.sin((t - c.side) * 13 - i * 0.7)); return { k: 1, hop: 16 * h, mood: 'shout', look: [-1, 0], armL: { to: [-54, 0], point: Math.PI }, armR: { to: [-30, -46 - 6 * h], point: Math.PI } }; });
  applyCam(cam);
  const sw = E.inOutCubic(inv(c.side - 0.02, c.side + 0.95, t)), off = -(t - c.side) * 1.3;
  paint(() => { for (const b of [0, Math.PI]) rsArrow(ctx, RS.C[0], RS.C[1], 598, -Math.PI / 2 + 0.5 + b + off, -2.1 * clamp(sw * 1.6), 27, '#FFE14D'); for (const b of [0, Math.PI]) rsArrow(ctx, RS.C[0], RS.C[1], RS.ri, -0.6 + b - off, 2.0 * clamp(sw * 1.6), 21, '#5BE7FF'); });
  return { capY: 1372, glow: 0.8 };
};

// ---------------------------------------------------------------- 12-13 the monkey's brain does it too, a little late
SC.monkey = (lt, t, shot) => {
  const c = cu(), cut = c.cut_fall;
  if (t < cut) {                                       // over its shoulder: the wreath comes closer
    const u = glide(t, shot.start - 0.1, cut + 0.1), cam = { x: 600, y: 900, zoom: zoomTo(0.92, 1.20, u), rot: 0 };
    rsPlace(cam, t, { col: 'red', kind: 'lean', wide: true, yard: false, glass: {}, room: () => heroLook(t, cam, { ...F_HI, lookX: 0.7, lookY: 0.9 }) });
    screenSpace();
    const y = 1500 - 60 * u + 8 * Math.sin(t * 8), x = 770 - 50 * u, s = 2.5 + 0.35 * u;
    actor(() => { ctx.save(); ctx.translate(x, y); ctx.rotate(-0.12 + 0.05 * Math.sin(t * 6)); ctx.scale(s, s); rsFur(ctx, 0, 190, 150, 130, 24, 0.09, MKC.furSh); for (const sd of [-1, 1]) { ellipse(ctx, sd * 108, 6, 23, 27, MKC.skinDk); ellipse(ctx, sd * 111, 6, 15, 19, MKC.skin); } rsFur(ctx, 0, -2, 108, 96, 22, 0.13, MKC.furSh); paint(() => rsFur(ctx, 0, -5, 103, 91, 22, 0.12, MKC.fur)); rsMkHat(ctx, t, {}); ctx.restore(); });
    return { capY: CAPY, glow: 0.8, focus: [540, 760] };
  }
  const k = snapRamp(t, c.fall - 0.02, c.fall + 0.28), cam = { x: 540, y: 960, zoom: 1 };
  mkFront(t, 2.8, 1130, k, 'hypno', 0);
  return { capY: CAPY, glow: 0.8, focus: [540, 1000] };
};
// the monkey from the front, its hat up and its own cells under it. k: how far the hat is up; late: the straggler 0..1
function mkFront(t, s, y, k, mood, drop, o = {}) {
  const c = cu(), cam = { x: 180, y: 1040, zoom: 1.9, rot: 0 };
  rsNight({ x: 540, y: 960, zoom: 1.15, rot: 0 }, t, { moon: [250, 560] });
  screenSpace(); for (const [px, py, ps, pf] of [[60, 1330, 2.3, 0], [980, 1350, 2.6, 1], [250, 1300, 1.5, 0], [820, 1290, 1.4, 1]]) rsPine(ctx, px, py, ps, { flip: pf, col: '#1F62A8', dk: '#174A8C', snow: '#D5E3FF' });
  paint(() => softDot(ctx, 1080, 900, 760, '#FFB04A', 0.28)); { const g = ctx.createLinearGradient(0, 1300, 0, 1920); g.addColorStop(0, '#CFE0FF'); g.addColorStop(1, '#6C93EE'); ctx.beginPath(); ctx.moveTo(-10, 1330); ctx.quadraticCurveTo(540, 1270, 1090, 1340); ctx.lineTo(1090, 1930); ctx.lineTo(-10, 1930); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); }
  const list = [[-60, 0.44, 0.05], [-20, 0.48, 0], [21, 0.46, 0.09]], pt = o.point || 0;
  const under = (g) => {
    for (const [i, [x, cs, d]] of list.entries()) { const q = clamp(k * 1.15 - d); if (q > 0.03) rsCell(g, x, -84 - 68 * q + 2 * Math.sin(t * 9 + i), cs, t, { ph: i, feet: false, mood: pt > 0.5 ? 'shout' : 'calm', look: [pt > 0.5 ? -1 : 0, 0.4], armL: pt > 0.3 ? { to: [-46, 18], point: Math.PI } : { to: [-38, 10] }, armR: { to: [38, 10] }, tube: pt > 0.3 ? null : { a: Math.PI / 2 + (i - 1) * 0.3 + 0.6 * (i - 1), L: 50 } }); }
    g.save(); g.scale(1.30, 1.22); rsBrain(g, clamp(k * 1.1), -66); g.restore();
    rsFur(g, 0, -76, 80, 17, 18, 0.16, MKC.fur);
    if (o.late > 0.02) o.lateCell(g);
  };
  actor(() => { ctx.save(); ctx.translate(540, y + drop); ctx.rotate(0.05 * Math.sin(t * 5) + (o.rot || 0)); ctx.scale(s, s); rsFur(ctx, 0, 190, 150, 130, 24, 0.09, MKC.furSh); paint(() => { rsFur(ctx, 0, 196, 142, 126, 24, 0.08, MKC.fur); rsFur(ctx, 0, 214, 84, 96, 16, 0.07, MKC.belly); }); rsMkHead(ctx, { t, mood, look: [0, 0] }); under(ctx); rsMkHat(ctx, t, { hat: 142 * k, hatRot: 0.12 * k }); ctx.restore(); });
}
SC.late = (lt, t) => {
  const c = cu(), lk = snapRamp(t, c.late - 0.12, c.late + 0.14), pt = ramp(t, c.fifteen - 0.02, c.fifteen + 0.12), out = clamp((t - c.late_end - 0.02) / 0.30), run = ramp(t, c.ms - 0.1, c.late + 0.05, E.outCubic);
  const lateCell = (g) => { const x = lerp(158, 66, run), y = lerp(-50, -150, run) - 14 * Math.abs(Math.sin(t * 16)) * (1 - run); rsCell(g, x, y, 0.48, t, { ph: 6, feet: true, mood: lk > 0.5 ? 'pant' : 'shock', look: [-1, 0], armL: lk > 0.4 ? { to: [-46, 22], point: Math.PI } : { to: [-40, -20 + 10 * Math.sin(t * 20)] }, armR: { to: [40, -16 - 10 * Math.sin(t * 20)] } }); };
  mkFront(t, 3.4, 1190, 1, out > 0 ? 'dizzy' : 'hypno', 1500 * E.inCubic(out), { point: pt, late: 1, lateCell, rot: 0.5 * out });
  screenSpace();
  const wk = snapRamp(t, c.fifteen, c.fifteen + 0.24) * (1 - ramp(t, c.late_end + 0.02, c.late_end + 0.12, E.inCubic));
  if (wk > 0.02) {
    actor(() => rsWatch(ctx, 196, 492, 1.12 * wk, 0.05 + 0.9 * run));
    bigWord('+0.015 s', 512, 478, 134, '#FFE14D', wk);
    paint(() => { ctx.save(); ctx.translate(512, 580); ctx.scale(wk, wk); rsRR(ctx, -196, -34, 392, 68, 34, 'rgba(16,10,34,0.90)'); ctx.font = '900 42px Montserrat'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#FFFFFF'; ctx.fillText('vs a REAL spin', 0, 2); ctx.restore(); });
  }
  if (out > 0.42) rsPoof(clamp((out - 0.42) / 0.5));
  return { capY: 1556, glow: 0.8, focus: [540, 760] };
};
function rsPoof(u) {                                    // it lands in deep snow: one bank that swells up over it
  const r = mulberry32(7), q = E.outCubic(u); screenSpace(); ctx.fillStyle = '#F4F8FF'; ctx.beginPath();
  for (let i = 0; i < 34; i++) { const x0 = 20 + 1040 * (i + r()) / 34, h = 150 + 620 * Math.sin(Math.PI * (x0 / 1080)) * (0.55 + 0.45 * r()), R = (110 + r() * 90) * (0.5 + 0.5 * q), x = x0 + (x0 - 540) * 0.25 * q, y = 2040 - h * q; ctx.moveTo(x + R, y); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.rect(x - R, y, 2 * R, 2500 - y); }
  ctx.fill('nonzero');
}

// ---------------------------------------------------------------- 14-15 away: it turns back
const outU = (t) => glide(t, cu().away - 0.24, TLd.duration - 0.10), outK = (t) => zoomTo(2.46, K0, outU(t));
SC.away = (lt, t) => {
  redTest(t, outK(t), { hero: { face: F_SAD } });
  rsPhoneSign(486, 1588, 1 - outU(t), -1, ramp(t, cu().pull - 0.12, cu().pull + 0.12, (q) => q), t);
  return { capY: CAPY, hand: 0, glow: 0.8 };
};
SC.back = (lt, t) => {
  const c = cu(), T1 = TLd.duration, k = outK(t), h = ramp(t, c.backw - 0.24, c.backw + 0.04, E.inOutSine);
  redTest(t, k, { hero: { face: lerpFace(F_SAD, F_HI, h) } });
  rsSnow(t, 46, { mask: corners(k) });
  rsPhoneSign(486, 1588, 1 - outU(t), -1, 1 - ramp(t, T1 - 0.42, T1 - 0.24, (q) => q), t);
  return { capY: CAPY, hand: 0, glow: 0.8 };
};

SC.cover = (lt, t) => {
  const k = 1.06; redTest(0.5, k, {});
  return { noCaptions: true, hand: 0, glow: 0.8, overlay: () => { bigWord('BRING ME', 540, 1308, 186, '#FFFFFF', 1); bigWord('CLOSER', 540, 1540, 250, '#FFE14D', 1); } };
};

function initScenes2() { rsBuildWreaths(); }
