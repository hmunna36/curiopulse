// Can Your INDEX Knuckle Dip Like Your Pinky's? ✊ — the shots. Each SC.<id>(lt, t, shot) draws one frame. Every beat comes
// from a cue (cu().name, timeline.json). World, hiker, hand, penguins, bolts and hinges: kd_world.js. The whole Short is ONE
// state over time (kdS(tt), valid at negative time: the loop's last half second runs into frame 0).
'use strict';

const cu = () => TLd.cues;
const shOf = (id) => TLd.shots.find((s) => s.id === id) || { id, start: 1e9, end: 1e9 };
const KD_L = { ...LIGHTS.sunset, rim: [1.0, 0.62, 0.34], rimAmt: 1.2, pool: 0.3, poolTint: [0.5, 0.44, 0.84] };
const KD_LIN = { ...LIGHTS.sunset, rim: [0.55, 0.9, 1.0], rimAmt: 1.0, pool: 0.22, poolTint: [0.42, 0.44, 0.9] };
setLights({ hook: KD_L, dips: KD_L, index: KD_L, strain: KD_L, bolted: KD_L, again: KD_L, bones: KD_LIN, hinge: KD_LIN, cup: KD_L, fold: KD_L,
  glove: KD_L, box: KD_L, those: KD_L, lazy: KD_L, load: KD_L, loop: KD_L, cover: KD_L });

function kdKeys(tt, keys, e = E.inOutSine) {
  if (tt <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (tt < keys[i][0]) { const a = keys[i - 1], b = keys[i]; return lerp(a[1], b[1], (b[2] || e)(inv(a[0], b[0], tt))); }
  return keys[keys.length - 1][1];
}
const kdSnap = (x) => E.outBack(clamp(x), 2.0);
const kdOne = (tt, a, d = 0.3) => (tt < a || tt > a + d ? 0 : Math.sin(Math.PI * (tt - a) / d));       // a single bump
// a penguin's jump that LANDS at `land` (hop units) and its squash after it
const kdHop = (tt, land, d, h) => (tt < land - d || tt > land ? 0 : h * Math.sin(Math.PI * (tt - land + d) / d));
const kdSq = (tt, land, a = 0.28, d = 0.22) => (tt < land || tt > land + d ? 0 : a * Math.sin(Math.PI * Math.min(1, (tt - land) / d)) * (1 - (tt - land) / d * 0.4));

// ---------------------------------------------------------------- the state at time tt
function kdS(tt) {
  const c = cu(), st = (id) => shOf(id).start, S = {}, on = (id) => tt >= 0 && tt >= st(id) && tt < shOf(id).end;
  const breath = 0.03 * Math.sin((tt + 40) * loopW(2.1));
  // ---- the fist: 0 loose .. 1 tight; the two hinges follow it
  let grip = breath + 0.03;
  if (tt >= 0) {
    if (tt < st('dips')) grip = Math.max(grip, kdKeys(tt, [[c.sink - 0.1, 0.03], [c.sink + 0.12, 1, kdSnap]]));
    else if (tt < st('index')) grip = kdKeys(tt, [[c.up1, 1], [c.up1 + 0.26, 0.05], [c.sink2 - 0.06, 0.05], [c.sink2 + 0.14, 1, kdSnap]]);
    else if (tt < st('again')) grip = 1;
    else if (tt < st('bones')) grip = kdKeys(tt, [[c.sink3 - 0.06, 0.05], [c.sink3 + 0.16, 1, kdSnap]]);
    else if (tt < st('hinge')) grip = 0.12;
    else if (tt < st('cup')) grip = kdKeys(tt, [[c.sw1, 0.05], [c.sw1 + 0.2, 1, kdSnap], [c.sw1 + 0.5, 1], [c.sw1 + 0.78, 0.05], [c.sw2, 0.05], [c.sw2 + 0.18, 1, kdSnap], [c.sw2 + 0.34, 1], [c.sw3 - 0.06, 0.05], [c.sw3 + 0.16, 1, kdSnap]]);
    else if (tt < st('loop')) grip = 1;
  }
  S.grip = grip; S.dip = grip;
  const strain = tt >= 0 ? popK(tt, st('index') + 0.3, st('bolted') + 0.2, 0.3, 0.2) : 0;
  S.trem = 0.75 * strain;
  // ---- the open hand that becomes a bowl
  S.open = on('cup') || on('fold') ? 1 : 0;
  S.cup = S.open ? kdKeys(tt, [[c.bowl, 0], [c.bowl + 0.4, 0.34, kdSnap], [c.fold1, 0.34], [c.folding + 0.12, 1, E.inOutCubic]]) : 0;
  if (S.open) S.dip = 1.75 * S.cup;
  S.pool = tt >= 0 ? clamp((tt - c.pool + 0.02) / 0.3) * S.open : 0;
  // ---- glass
  S.glass = tt >= 0 && tt >= c.glass && tt < st('cup') ? ramp(tt, c.glass, c.glass + 0.22) : 0;
  S.hingeK = tt >= 0 ? clamp((tt - c.two2 + 0.08) / 0.2) : 0;
  S.lit = { I: ramp(tt, c.bol_i, c.bol_i + 0.12) * (tt < st('hinge') ? 1 : 0.35), M: ramp(tt, c.bol_i + 0.12, c.bol_i + 0.24) * (tt < st('hinge') ? 1 : 0.35), R: ramp(tt, c.sw1, c.sw1 + 0.12), L: ramp(tt, c.sw1, c.sw1 + 0.12) };
  if (tt < 0) S.lit = { I: 0, M: 0, R: 0, L: 0 };
  // ---- the four penguins
  const P = { I: { mood: 'calm', look: [-0.3, 0.6], fl: [0.3, 0.3] }, M: { mood: 'calm', fl: [0.25, 0.25] }, R: { mood: 'calm', look: [0.3, 0.6], fl: [0.3, 0.3] }, L: { mood: 'calm', look: [0.5, 0.2], fl: [0.35, 0.35] } };
  const wv = (w, p) => Math.sin((tt + 40) * loopW(w) + p);
  for (const [i, k] of FK_ORD.entries()) P[k].blink = ((((tt + 40) * loopW(0.42) / 6.2832 + 0.23 * i) % 1) + 1) % 1 < 0.035 ? 1 : 0;
  const whee = (k, a, b) => { if (tt >= a && tt < b) { P[k].mood = 'whee'; const u = clamp((tt - a) / 0.12); P[k].fl = [lerp(0.3, 2.5 + 0.3 * wv(21, 1), u), lerp(0.3, 2.5 - 0.3 * wv(21, 1), u)]; } };
  if (tt >= 0) {
    if (tt < st('dips')) {
      whee('R', c.sink - 0.02, 9); whee('L', c.sink - 0.05, 9);
      if (tt > c.sink) { P.I.look = [-1, 0.5]; P.I.mood = 'shock'; P.I.rot = -0.05; }
    } else if (tt < st('index')) {
      if (tt > c.up1 && tt < c.sink2) { P.R.mood = P.L.mood = 'happy'; P.L.fl = P.R.fl = [0.7, 0.7]; }
      whee('R', c.sink2 - 0.03, 9); whee('L', c.sink2 - 0.05, 9); if (tt < c.up1) { whee('R', 0, 9); whee('L', 0, 9); }
      P.I.look = [-1, 0.6]; P.M.fl = [0.2, 0.2];
    } else if (tt < st('strain')) {
      const H = [c.hop1, c.hop2, c.hop3], d = [0.22, 0.26, 0.3], h = [26, 40, 58];
      let hop = 0, sq = 0; H.forEach((l, i) => { hop += kdHop(tt, l, d[i], h[i]); sq += kdSq(tt, l, 0.2 + 0.06 * i); });
      P.I = { ...P.I, mood: hop > 4 ? 'strain' : tt > c.hop3 ? 'flat' : 'strain', hop, sq, fl: hop > 2 ? [1.9, 1.9] : [0.8, 0.8], look: [0, 1] };
      P.M.fl = [0.25, 0.25]; P.R.look = [1, 0]; whee('L', -1, -1);
    } else if (tt < st('bolted')) { P.I.mood = 'flat'; P.I.look = [0, 1]; P.I.fl = [0.9, 0.9]; P.L.mood = P.R.mood = 'happy'; for (const k of FK_ORD) P[k].rot = 0.03 * Math.sin(tt * 60 + k.charCodeAt(0)); }
    else if (tt < st('again')) {
      for (const k of FK_ORD) { P[k].look = [0, -1]; for (const [s, a] of [[c.slam, 34], [c.slam2, 20]]) P[k].hop = (P[k].hop || 0) + kdHop(tt, s + 0.32, 0.3, a); P[k].sq = kdSq(tt, c.slam + 0.32, 0.2) + kdSq(tt, c.slam2 + 0.32, 0.16); if (tt > c.slam) { P[k].mood = tt < c.slam2 + 0.5 ? 'shock' : 'calm'; P[k].fl = [1.5, 1.5]; } }
    } else if (tt < st('bones')) { whee('R', c.sink3 - 0.03, 99); whee('L', c.sink3 - 0.05, 99); P.I.mood = 'flat'; P.I.look = [-1, 0.5]; P.I.fl = [-0.75, -0.75]; }
    else if (tt < st('hinge')) { for (const k of FK_ORD) { P[k].look = [0, -1]; P[k].fl = [0.4, 0.4]; } P.I.mood = 'sad'; }
    else if (tt < st('cup')) { for (const s of [c.sw1, c.sw2, c.sw3]) { whee('R', s - 0.02, s + 0.42); whee('L', s - 0.04, s + 0.42); } if (tt > c.sw3) { whee('R', c.sw3, 99); whee('L', c.sw3, 99); } P.I.mood = 'flat'; P.I.look = [-1, 0.6]; P.I.fl = [-0.7, -0.7]; }
    else if (tt < st('glove')) {
      const sl = tt >= c.fold1 && tt < c.pool + 0.05;
      for (const [i, k] of FK_ORD.entries()) { P[k].look = [0, 0.8]; if (tt > c.bowl) { P[k].mood = 'shock'; P[k].fl = [1.4, 1.4]; } if (sl) { P[k].mood = k === 'L' || k === 'R' ? 'whee' : 'shock'; P[k].fl = [2.3 + 0.3 * wv(20, i), 2.3 - 0.3 * wv(20, i)]; }
        if (tt >= c.pool) { P[k].mood = 'happy'; P[k].fl = i % 2 ? [2.2 + 0.4 * wv(9, i), 0.9] : [0.9, 2.2 + 0.4 * wv(9, i)]; P[k].hop = 3 * wv(6, i * 1.7); P[k].rot = 0.06 * wv(4, i); } }
      P.L.ring = tt >= c.pool ? clamp((tt - c.pool - 0.1) / 0.2) : 0;
    } else if (tt < st('lazy')) {
      const g = { I: clamp((tt - c.gl_i) / 0.18), M: clamp((tt - c.gl_m) / 0.18) }, jab = (p) => 0.55 * Math.max(0, wv(15, p));
      for (const k of ['I', 'M']) { P[k].glove = g[k]; P[k].mood = 'strain'; P[k].fl = g[k] <= 0 ? [0.5, 0.5] : k === 'I' ? [-0.2, 1.45 + jab(0)] : [1.45 + jab(2), -0.2]; P[k].hop = g[k] > 0.9 ? 5 * Math.abs(wv(10, k === 'I' ? 0 : 1.5)) : kdHop(tt, (k === 'I' ? c.gl_i : c.gl_m) + 0.28, 0.28, 16); }
      P.I.look = P.M.look = [0, 0]; P.R.mood = P.L.mood = 'happy'; P.R.look = P.L.look = [1, -0.3];
      if (tt > c.hitp + 0.24) for (const k of ['I', 'M']) { P[k].mood = 'happy'; P[k].fl = k === 'I' ? [0.2, 2.5] : [2.5, 0.2]; P[k].hop = 10 * Math.abs(wv(8, k === 'I' ? 0 : 1)); }
    } else if (tt < st('loop')) {
      P.I = { ...P.I, mood: tt < c.isnt ? 'flat' : 'strain', look: [0, 0], fl: tt < c.clim1 - 0.1 ? [-0.8, -0.8] : [2.75, 2.75], sq: 0.0 };
      P.I.sq = kdSq(tt, c.clim1, 0.22) + kdSq(tt, c.clim2, 0.18) + kdSq(tt, c.clim3, 0.14) + 0.02 * wv(26, 0) * (tt > c.clim1 && tt < c.hat ? 1 : 0);
      P.I.hat = clamp((tt - c.hat) / 0.2); if (tt > c.hat + 0.12) { P.I.mood = 'smug'; P.I.sq += kdSq(tt, c.hat + 0.16, 0.1); }
      P.M.fl = [0.5, 0.5]; P.R.fl = [1.2, 1.2]; P.R.mood = 'happy'; P.L.mood = 'happy'; P.L.fl = [2.4 + 0.4 * wv(12, 0), 2.4 - 0.4 * wv(12, 0)];
    }
  }
  S.P = P;
  // ---- his face
  const down = { lookX: 0.05, lookY: 1 };
  let f = { ...FACES.calm, ...down, mouth: 'flat', mouthOpen: 0.3, eyeOpen: 1.05, browY: 0.25, browTilt: 0.1 };
  const base = f, r = (a, b) => ramp(tt, a, b), F = (o, a, d = 0.14) => { if (tt >= a) f = lerpFace(f, o, r(a, a + d)); };
  if (tt >= 0) {
    F({ ...FACES.grin, lookX: -0.5, lookY: 1, eyeOpen: 1.2, mouthOpen: 0.7, browY: 0.8 }, c.sink);
    F({ ...FACES.confused, lookX: 0.7, lookY: 1 }, c.now1);
    F({ ...FACES.annoyed, lookX: 0.35, lookY: 0.9, mouth: 'grimace', mouthOpen: 0.95, blink: 0.35, browY: -0.1, browTilt: -1.1 }, st('strain') - 0.2);
    F({ ...FACES.grin, lookX: -0.4, lookY: 1, mouthOpen: 0.5, eyeOpen: 1.1 }, st('again'), 0.05);
    F({ ...FACES.startled, lookX: 0, lookY: 1, eyeOpen: 1.4 }, c.glass);
    F({ ...FACES.annoyed, lookX: 0.95, lookY: -0.2, mouth: 'flat', blink: 0.2, browTilt: -1.1 }, st('glove'), 0.05);
    F({ ...FACES.annoyed, lookX: 0.95, lookY: -0.1, mouth: 'grimace', mouthOpen: 1, browTilt: -1.2, blink: 0.1 }, c.wind);
    F({ ...FACES.shock, lookX: 0, lookY: 0.5 }, c.hitp + 0.05);
    F({ ...FACES.grin, lookX: 0, lookY: 0.6, mouthOpen: 1, eyeOpen: 1.2 }, c.fall + 0.1);
    F({ ...FACES.confused, lookX: 0.8, lookY: 0.5 }, st('lazy'), 0.05);
    F({ ...FACES.startled, lookX: 0.8, lookY: -0.2, eyeOpen: 1.35 }, c.clim2);
    F({ ...FACES.grin, lookX: 0.75, lookY: -0.1, eyeOpen: 1.2, mouthOpen: 1, browY: 1 }, c.hat);
    if (tt >= st('loop')) f = base;
  }
  S.face = f;
  S.hrot = 0.02 + (tt >= 0 ? 0.07 * strain * 0.4 : 0); S.hdx = tt >= 0 ? 1.6 * strain * Math.sin(tt * 47) : 0; S.hdy = tt >= 0 ? 6 * kdOne(tt, c.sink, 0.25) + 5 * strain - 8 * kdOne(tt, c.hitp + 0.1, 0.3) : 0;
  S.pom = tt >= 0 ? 16 * kdOne(tt, c.sink, 0.3) - 18 * kdOne(tt, c.hitp + 0.15, 0.35) + 3 * strain * Math.sin(tt * 47 + 1) : 0;
  return S;
}

// ---------------------------------------------------------------- the hand's views
const KD_DEEP = { a: '#FF86B4', b: '#B56BE8', c: '#6650E4', d: '#3F3BD0' };
const KDV = {
  front: { rotX: 1.22, yaw: -0.3, pitch: 0.4 }, above: { rotX: Math.PI / 2, yaw: -0.2, pitch: 0.98 },
  side: { rotX: Math.PI / 2, yaw: -1.16, pitch: 0.3 }, pov: { rotX: -Math.PI / 2, yaw: 0.26, pitch: 0.66 },
};
// the camera that puts the hand point P (cm) at the screen point (sx, sy) at `px` pixels a centimetre
function kdView(a, P, px, sx, sy, D = KD.D) {
  const ca = Math.cos(a.rotX), sa = Math.sin(a.rotX);
  return { yaw: a.yaw, pitch: a.pitch, rotX: a.rotX, roll: a.roll || 0, tx: P[0], ty: P[1] * ca - P[2] * sa, tz: P[1] * sa + P[2] * ca, D, f: px * D, cx: sx, cy: sy };
}
const KD_KP = [0, 8.3, -0.5];
function kdFrontView(cam, o = {}) { const q = toScreen(cam, KD.KA[0] + (o.kx || 0), KD.KA[1] + (o.ky || 0)); return kdView({ ...KDV.front, ...(o.ang || {}) }, KD_KP, KD.PX * (o.kz || 1) * cam.zoom / KD.Z0, q[0], q[1]); }
// where a hand point sits in the 2D world (front view)
function kdWorldPt(p) { const pr = fkCam(kdView(KDV.front, KD_KP, KD.PX, 0, 0)), q = pr(p); return [KD.KA[0] + q[0] / KD.Z0, KD.KA[1] + q[1] / KD.Z0]; }
const kdAim = (w, z, sx, sy, dy = 0) => ({ x: w[0] - (sx - W / 2) / z, y: w[1] - (sy - H / 2) / z, zoom: z, rot: 0, dy });
const kdCamL = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), zoom: lerp(a.zoom, b.zoom, k), rot: 0, dy: lerp(a.dy || 0, b.dy || 0, k) });
const KD_FACE = [540, 1030];
const kdHookCam = () => kdAim(KD_FACE, 3.3, 560, 560, -40);

// ---------------------------------------------------------------- drawing the hand with its penguins
const kdPS = (id) => ({ I: 3.0, M: 3.0, R: 3.0, L: 3.0 }[id]) / 100;
function kdItems(P2, G, S, t, o = {}) {
  const items = [];
  for (const k of FK_ORD) {
    if (o.only && !o.only.includes(k)) continue;
    const q = P2.ph(kdTop(G, k)), p = { ...S.P[k] };
    items.push({ z: q[3] - 2.4 - (k === 'L' ? 0.2 : 0), fn: () => kdPeng(ctx, q[0], q[1] + 0.12 * q[2], q[2] * kdPS(k) * (o.ps || 1), k, t, p) });
  }
  return items;
}
// the whole front picture: world, hiker, arm, fist, penguins. o: {cam, kx, ky, kz (the fist nearer / farther), only, noPeng}
function kdFront(tt, t, o = {}) {
  const S = kdS(tt), cam = o.cam, G = kdGeo({ grip: S.grip, dip: S.dip, tremble: S.trem, t });
  kdWorld(cam, t, { dy: cam.dy || 0, sunX: o.solo ? 1110 : undefined });
  applyCam(cam);
  const hero = o.solo ? null : kdHero(cam, t, { ...S, ...(o.hero || {}) });
  BWK.L = o.solo ? 40 : 13.5;
  const P2 = bwProj(kdFrontView(cam, o), o.wrist || 0);
  screenSpace();
  // his upper arm, from the shoulder to the elbow of the 3D arm
  if (hero) { const shW = toWorld(hero.st, hero.r.shL), sh = toScreen(cam, shW[0], shW[1]), el = P2.pa([0, -BWK.L * 0.94, 0]), w = 45 * cam.zoom; actor(() => line(ctx, sh[0], sh[1], el[0], el[1], w, KDPAL.coat)); }
  const items = o.noPeng ? [] : kdItems(P2, G, S, t, o);
  // the glow layer does not know the fist is in front of the sun: cut its shape out
  gctx.save(); gctx.globalCompositeOperation = 'destination-out'; kdDraw(gctx, P2, G, {}); gctx.restore();
  const dots = { z: P2.ph([0, 9, 0])[3] - 6, fn: () => kdDots(ctx, P2.ph, G, { lit: o.lit }) };
  actor(() => kdDraw(ctx, P2, G, { items: items.concat([dots]) }));
  if (S.glass > 0.01 && !o.noGlass) kdInside(P2, G, S, t, { items });
  return { S, cam, G, P2, hero };
}
// a hand on its own, over the snow. o: {ang, at (hand point), px, sx, sy, L, only}
function kdSolo(tt, t, o) {
  const S = kdS(tt), G = kdGeo({ grip: S.grip, dip: S.dip, open: S.open, cup: S.cup, tremble: S.trem, thumb: S.open ? 1 : 0, t });
  kdSnow(t, o.snow || {});
  BWK.L = o.L || 34;
  const P2 = bwProj(kdView(o.ang, o.at, o.px, o.sx, o.sy, o.D || KD.D), 0);
  screenSpace();
  // its soft shadow on the snow
  paint(() => { const q = P2.ph([0, 6, 0]); ctx.save(); ctx.globalAlpha = 0.28; ctx.filter = 'blur(26px)'; ctx.fillStyle = '#2A2F9A'; ctx.beginPath(); ctx.ellipse(q[0] + 60, q[1] + 120, q[2] * 6.4, q[2] * 4.6, 0, 0, 7); ctx.fill(); ctx.restore(); });
  const items = o.noPeng ? [] : (o.items ? o.items(P2, G, S) : kdItems(P2, G, S, t, o));
  actor(() => kdDraw(ctx, P2, G, { items: S.glass > 0.6 ? [] : items, open: S.open }));
  if (S.glass > 0.01) kdInside(P2, G, S, t, { items, noBolts: o.noBolts });
  return { S, G, P2, items };
}
function kdInside(P2, G, S, t, o = {}) {
  const c = cu(), late = t >= shOf('again').start;
  kdGlass(ctx, P2, G, S.glass);
  kdBones(ctx, P2, G, { k: S.glass, lit: S.lit, tint: { I: '#8FE9FF', M: '#8FE9FF', R: '#FFB65A', L: '#FFB65A' } });
  for (const kk of ['R', 'L']) kdHinge(ctx, P2, G, kk, S.hingeK, S.lit[kk] * (0.35 + 0.65 * Math.max(kdOne(t, c.sw1, 0.5), kdOne(t, c.sw2, 0.5), kdOne(t, c.sw3, 0.5))));
  if (!o.noBolts && late) kdPlate(ctx, P2, S.glass);
  if (!o.noBolts && late) for (const kk of ['I', 'M']) kdBolt(ctx, P2.ph(KD_BOLTS[kk]), 0.92 * S.glass, 0.3 + (kk === 'I' ? 0.4 : 0), 0, o.sy || kdSy(P2), S.lit[kk] * (t < shOf('hinge').start ? 1 : 0));
  // the penguins stand on top of the glass
  if (o.items) for (const it of o.items.slice().sort((a, b) => b.z - a.z)) it.fn();
}
// how foreshortened a flat disc on the back of the hand looks
function kdSy(P2) { const a = P2.ph([0.9, 2.0, -1.6]), b = P2.ph([0.9, 3.0, -1.6]), e = P2.ph([1.9, 2.5, -1.6]), d = P2.ph([-0.1, 2.5, -1.6]); return clamp(Math.hypot(b[0] - a[0], b[1] - a[1]) / Math.max(1, Math.hypot(e[0] - d[0], e[1] - d[1])), 0.3, 1); }

// ---------------------------------------------------------------- the shots
SC.hook = (lt, t) => kdHook(t, t);
SC.loop = (lt, t) => kdHook(t - TLd.duration, t);
function kdHook(tt, t) {
  const c = cu(), H0 = kdHookCam(), k = tt < 0 ? 0 : ramp(tt, 0.2, c.sink, E.inOutSine), z = tt < 0 ? 0 : ramp(tt, c.sink - 0.02, c.sink + 0.25);
  const cam = kdCamL(H0, kdAim(KD_FACE, 3.5, 560, 536, -40), clamp(0.5 * k + 0.5 * z));
  const R = kdFront(tt, t, { cam });
  screenSpace();
  // the squeeze: strain lines round the fist, and an arrow over each knuckle that sinks
  const m = R.P2.ph([0.2, 8.6, 1.4]);
  if (tt >= 0) { const k = popK(tt, c.now0, shOf('dips').start - 0.06, 0.12, 0.08), p = 26 * (1 - ramp(tt, c.sink - 0.1, c.sink + 0.1)) + 9 * Math.sin(tt * 16); kdArrow(m[0] - 330 - p, m[1] + 96, 118, k, '#FFD447', -Math.PI / 2); kdArrow(m[0] + 366 + p, m[1] + 96, 118, k, '#FFD447', Math.PI / 2); }
  if (tt >= 0) shockLines(m[0], m[1] + 30, 330, inv(c.sink - 0.05, c.sink + 0.4, tt), 14, '#FFFFFF', 4);
  return { glow: 0.8 };
}
const kdOver = (P2, G, k, S) => { const q = P2.ph(kdTop(G, k)); return [q[0], q[1] - (KP[k].h * 100 + (S.P[k].hop || 0) + 16) * q[2] * kdPS(k), q[2]]; };

SC.dips = (lt, t, shot) => {
  const c = cu(), G0 = kdGeo({ grip: 0.05 }), w = kdWorldPt(kdTop(kdGeo({ grip: 0.5 }), 'L')), u = lt / (shot.end - shot.start);
  const cam = kdCamL(kdAim([w[0] + 12, w[1]], 5.5, 520, 930, 60), kdAim([w[0] + 12, w[1]], 5.9, 520, 930, 60), E.inOutSine(u));
  const R = kdFront(t, t, { cam, solo: true });
  screenSpace();
  const q0 = R.P2.ph(kdDotPt(G0, 'L')), q = R.P2.ph(kdDotPt(R.G, 'L')), y0 = q0[1], y1 = q[1], x = q0[0] - 176;
  kdLevel(q0[0] - 262, q0[0] + 40, y0, clamp((t - c.up1 - 0.18) / 0.2));
  if (t > c.sink2 - 0.08 && y1 - y0 > 70) { ctx.save(); kdArrow(x, y1, Math.max(66, y1 - y0 - 10), 1, '#FF9A3C'); ctx.restore(); }
  kdDots(ctx, R.P2.ph, R.G, { only: ['L'], lit: { L: 0.5 + 0.5 * Math.sin(t * 20) } });
  return { glow: 0.8, focus: [q[0], q[1] - 60] };
};
SC.index = (lt, t, shot) => {
  const c = cu(), w = kdWorldPt(kdTop(kdGeo({ grip: 1 }), 'I')), u = lt / (shot.end - shot.start);
  const cam = kdCamL(kdAim(w, 6.0, 580, 1040, 40), kdAim(w, 6.6, 580, 1040, 40), E.inOutSine(u)), sh = kdSq(t, c.hop3, 1, 0.2) + 0.6 * kdSq(t, c.hop2, 1, 0.18);
  cam.y += 3 * sh * Math.sin(t * 90);
  const R = kdFront(t, t, { cam, solo: true });
  screenSpace();
  const q = R.P2.ph(kdTop(R.G, 'I')), d = R.P2.ph(kdDotPt(R.G, 'I'));
  for (const l of [c.hop1, c.hop2, c.hop3]) { shockLines(q[0], q[1] + 10, 120, inv(l, l + 0.28, t), 9, '#FFF3C0', 7); }
  // this one? an arrow at its dot
  const k = popK(t, c.now1 + 0.02, shot.end - 0.02, 0.12, 0.02), b = 16 * Math.abs(Math.sin(t * 9));
  kdDots(ctx, R.P2.ph, R.G, { only: ['I'], lit: { I: 0.5 + 0.5 * Math.sin(t * 20) } });
  kdArrow(d[0] + 96 + b, d[1], 150, k, '#FFD447', Math.PI / 2); bigWord('?', d[0] + 318 + b, d[1] - 8, 190, '#FFD447', E.outBack(k, 2.4), 0.1);
  return { glow: 0.8, focus: [q[0], q[1] - 160] };
};
SC.strain = (lt, t, shot) => {
  const u = lt / (shot.end - shot.start), cam = kdCamL(kdAim(KD_FACE, 3.5, 470, 640, 210), kdAim(KD_FACE, 3.75, 470, 640, 210), u);
  const sx = 2.2 * Math.sin(t * 63), R = kdFront(t, t, { cam, kx: 14 + sx, ky: -6 + 1.6 * Math.sin(t * 71) });
  screenSpace();
  const h = toScreen(cam, R.hero.head[0], R.hero.head[1]);
  sweatDrop(ctx, h[0] + 232, h[1] - 40 + 150 * ((t * 1.7) % 1), 2.1, 1 - ((t * 1.7) % 1)); sweatDrop(ctx, h[0] - 236, h[1] + 150 * ((t * 1.7 + 0.5) % 1), 1.7, 1 - ((t * 1.7 + 0.5) % 1));
  return { glow: 0.8 };
};
SC.bolted = (lt, t, shot) => {
  const c = cu(), u = lt / (shot.end - shot.start), jolt = kdSq(t, c.slam, 1, 0.24) + 0.6 * kdSq(t, c.slam2, 1, 0.2);
  const R = kdSolo(t, t, { ang: { ...KDV.above, yaw: -0.24 + 0.08 * u }, at: [0.4, 4.4, -1], px: 80 + 5 * u, sx: 540, sy: 810 + 26 * jolt, snow: KD_DEEP, noBolts: true });
  screenSpace();
  const sy = kdSy(R.P2), pk = clamp((t - shot.start - 0.02) / 0.2);
  kdPlate(ctx, R.P2, pk);
  const drop = (s) => (t >= s ? 0 : 620 * Math.pow(clamp((s - t) / 0.34), 1.5)), spin = (s) => (t >= s ? 0.3 : 0.3 - 9 * clamp((s - t) / 0.34));
  for (const [k, s] of [['I', c.slam], ['M', c.slam2]]) if (t > s - 0.34) { const q = R.P2.ph(KD_BOLTS[k]); kdBolt(ctx, q, 0.95, spin(s), drop(s), sy, kdOne(t, s, 0.3)); shockLines(q[0], q[1], 120, inv(s, s + 0.36, t), 13, '#FFE9A0', 3 + s); if (t >= s && t < s + 0.3) { for (let i = 0; i < 9; i++) { const a = i * 0.7 + s, d = 90 + 520 * (t - s), y = q[1] + Math.sin(a) * d * 0.7 + 900 * (t - s) * (t - s); circle(ctx, q[0] + Math.cos(a) * d, y, 8 * (1 - (t - s) / 0.3) + 1, '#FFD447'); softDot(gctx, q[0] + Math.cos(a) * d, y, 26, '#FFB43A', 0.8); } } }
  if (t > c.slam) kdItems(R.P2, R.G, R.S, t).sort((a, b) => b.z - a.z).forEach((i) => i.fn());
  { const q = R.P2.ph(KD_BOLTS.I); kdBurst(672, 548, 0.74, popK(t, c.slam + 0.02, c.slam + 0.72, 0.07, 0.1), 'CLANK!', '#7FE9FF', 0.1, 120); }
  { const q = R.P2.ph([0.9, 0.4, -1.2]); kdTag('WRIST', 262, 545, popK(t, c.slam2 + 0.05, shot.end - 0.02, 0.12, 0.02), '#7FE9FF', [q[0] - 40, q[1]], 62); }
  return { glow: 0.85, focus: [540, 720] };
};
SC.again = (lt, t, shot) => {
  const c = cu(), u = lt / (shot.end - shot.start), cam = kdCamL(kdAim([536, 1130], 4.3, 510, 880, 90), kdAim([536, 1130], 4.6, 510, 880, 90), E.inOutSine(u)), pu = 0.5 + 0.5 * Math.sin(t * 20);
  const R = kdFront(t, t, { cam, noGlass: true, solo: true, lit: { R: pu, L: pu } });
  screenSpace();
  const G0 = kdGeo({ grip: 0.05 }), a = R.P2.ph(kdDotPt(G0, 'L')), b = R.P2.ph(kdDotPt(G0, 'I')), sl = (b[1] - a[1]) / (b[0] - a[0]), k = clamp((lt - 0.02) / 0.14), x0 = a[0] - 90, x1 = b[0] + 110;
  ctx.save(); ctx.translate(a[0], a[1]); ctx.rotate(Math.atan(sl)); const L0 = (x0 - a[0]) * Math.hypot(1, sl), L1 = lerp(L0, (x1 - a[0]) * Math.hypot(1, sl), k);
  paint(() => { for (const [w, cc] of [[17, '#141432'], [9, '#FFFFFF']]) { ctx.setLineDash([26, 18]); ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(L0, 0); ctx.lineTo(L1, 0); ctx.lineWidth = w; ctx.strokeStyle = cc; ctx.stroke(); } ctx.setLineDash([]); ctx.lineCap = 'round'; }); ctx.restore();
  kdDots(ctx, R.P2.ph, R.G, { lit: { R: pu, L: pu } });
  return { glow: 0.8, focus: [520, 860] };
};
SC.bones = (lt, t, shot) => {
  const c = cu(), u = lt / (shot.end - shot.start);
  const R = kdSolo(t, t, { ang: { ...KDV.above, yaw: 0.2 - 0.12 * u, pitch: 1.06 }, at: [0.3, 4.5, -1], px: 98 + 6 * u, sx: 545, sy: 830, ps: 0.62, snow: KD_DEEP });
  screenSpace();
  const q = R.P2.ph(KD_BOLTS.I);
  kdTag('BOLTED', 540, 458, popK(t, c.bolted2 - 0.02, shot.end - 0.02, 0.12, 0.02), '#7FE9FF', [q[0] - 20, q[1] - 74], 78);
  return { glow: 0.9, focus: [545, 760] };
};
SC.hinge = (lt, t, shot) => {
  const c = cu(), x = t >= c.cut_hinge, snow = KD_DEEP;
  if (x) {
    const u = clamp((t - c.cut_hinge) / (shot.end - c.cut_hinge));
    kdSolo(t, t, { ang: { ...KDV.side, yaw: -1.02, pitch: 0.52 }, at: [KDB.L[0] + 0.3, KDB.L[1] + 1.5, 0], px: 158 + 10 * u, sx: 520, sy: 800, snow, noPeng: true, noBolts: true });
    screenSpace();
    kdBurst(700, 545, 0.85, popK(t, c.sw3 + 0.02, shot.end - 0.02, 0.07, 0.02), 'SQUEAK', '#FFB04A', 0.08, 104);
    return { glow: 0.9, focus: [500, 800] };
  }
  const u = lt / (c.cut_hinge - shot.start);
  const R = kdSolo(t, t, { ang: { ...KDV.side, yaw: -0.82 - 0.08 * u, pitch: 0.5 }, at: [-0.4, 5.2, 0], px: 88 + 5 * u, sx: 520, sy: 850, snow, ps: 0.86 });
  screenSpace();
  const q = R.P2.ph(KDB.L);
  kdTag('HINGE', 330, 560, popK(t, c.sw1 + 0.05, c.cut_hinge - 0.02, 0.12, 0.02), '#FFB04A', [q[0], q[1] - 40], 78);
  return { glow: 0.9, focus: [520, 820] };
};
// ---- the bowl. Each penguin's place on the palm: flat -> slid together
const KD_PALM = { I: [2.7, 7.5, 1.5], M: [0.95, 8.0, 1.45], R: [-0.95, 7.7, 1.45], L: [-2.75, 7.0, 1.4] }, KD_PILE = { I: [1.9, 6.7, 0.9], M: [0.6, 7.5, 0.95], R: [-1.0, 7.2, 1.0], L: [-0.25, 5.75, 0.9] };
function kdPalmItems(P2, G, S, t) {
  const c = cu(), u = E.inCubic(clamp((t - c.fold1 - 0.1) / (c.pool - c.fold1 - 0.1))), out = [];
  for (const k of ['M', 'R', 'I', 'L']) {
    let a = KD_PALM[k]; if (k === 'L' || k === 'R') a = kdRot(a, KDB[k], G.phi[k]);
    const p = fkLerp(a, KD_PILE[k], u), q = P2.ph(p), o = { ...S.P[k] }; if (t < c.pool) o.rot = (o.rot || 0) + (k === 'L' ? 0.5 : k === 'R' ? 0.3 : k === 'I' ? -0.3 : 0) * Math.sin(Math.PI * u);
    out.push({ z: -50 - p[1] * -1, y: p[1], fn: () => { kdPeng(ctx, q[0], q[1] + (S.pool > 0 ? 0.5 * q[2] : 0), q[2] * 0.027, k, t, o); } });
  }
  return out.sort((a, b) => b.y - a.y);
}
function kdBowl(t, u, px, sy, sx = 530) {
  const c = cu(), R = kdSolo(t, t, { ang: { ...KDV.pov, yaw: 0.3 - 0.08 * u }, at: [0, 6.0, 0.8], px, sx, sy, noPeng: true, L: 30 });
  screenSpace();
  const S = R.S, m = R.P2.ph([0.15, 6.3, 1.0]), its = kdPalmItems(R.P2, R.G, S, t);
  const k = clamp(S.cup * 1.15), front = () => { kdRim(ctx, R.P2, R.G, k); for (const kk of ['R', 'L']) kdHinge(ctx, R.P2, R.G, kk, clamp((t - c.fold1 + 0.06) / 0.18), kdOne(t, c.fold1 + 0.1, 0.9), { z: 2.0, dx: kk === 'L' ? -0.8 : -0.25, dy: 0.05 }); };
  // the hollow of the palm
  if (k > 0.02) paint(() => { const g = ctx.createRadialGradient(m[0], m[1], 10, m[0], m[1], 4.2 * m[2]); g.addColorStop(0, `rgba(150,62,56,${0.5 * k})`); g.addColorStop(1, 'rgba(150,62,56,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(m[0], m[1], 4.1 * m[2], 3.1 * m[2], 0, 0, 7); ctx.fill(); });
  if (S.pool <= 0) { for (const i of its) i.fn(); front(); return R; }
  const s = kdBack(S.pool), rx = 3.6 * m[2] * s, ry = 2.2 * m[2] * s;
  actor(() => { ellipse(ctx, m[0], m[1], rx, ry, '#1E9BE8'); });
  paint(() => { ellipse(ctx, m[0], m[1] - 6, rx * 0.94, ry * 0.92, '#48D2F8'); for (let i = 0; i < 3; i++) { const v = ((t * 0.7 + i / 3) % 1); ctx.beginPath(); ctx.ellipse(m[0], m[1], rx * (0.25 + 0.7 * v), ry * (0.25 + 0.7 * v), 0, 0, 7); ctx.lineWidth = 5 * (1 - v) + 1; ctx.strokeStyle = `rgba(255,255,255,${0.75 * (1 - v)})`; ctx.stroke(); } });
  for (const i of its) i.fn();
  // the water in front of each of them
  paint(() => { for (const k of ['M', 'R', 'I', 'L']) { const q = R.P2.ph(KD_PILE[k]); ellipse(ctx, q[0], q[1] + 0.62 * q[2], 1.12 * q[2], 0.36 * q[2], '#48D2F8'); ctx.beginPath(); ctx.ellipse(q[0], q[1] + 0.36 * q[2], 1.05 * q[2], 0.26 * q[2], 0, Math.PI * 0.03, Math.PI * 0.97); ctx.lineWidth = 6; ctx.strokeStyle = '#FFFFFF'; ctx.stroke(); } });
  front();
  const d = t - c.pool; if (d >= 0 && d < 0.95) { const r = mulberry32(5); for (let i = 0; i < 26; i++) { const a = -Math.PI / 2 + (r() - 0.5) * 2.3, v = 560 + 760 * r(), x = m[0] + (r() - 0.5) * rx + Math.cos(a) * v * d, y = m[1] - 30 + Math.sin(a) * v * d + 1350 * d * d, q = (8 + 13 * r()) * clamp((0.95 - d) / 0.3); circle(ctx, x, y, q, '#7FE3FF'); circle(ctx, x - q * 0.3, y - q * 0.3, q * 0.36, '#FFFFFF'); } }
  return R;
}
SC.cup = (lt, t, shot) => { const u = lt / (shot.end - shot.start); kdBowl(t, u, 80 + 4 * u, 930); return { glow: 0.8, focus: [530, 840] }; };
SC.fold = (lt, t, shot) => { const u = E.inOutSine(lt / (shot.end - shot.start)); kdBowl(t, u, 92 + 9 * u, 930, 590); return { glow: 0.85, focus: [530, 840] }; };

SC.glove = (lt, t, shot) => {
  const c = cu(), G = kdGeo({ grip: 1 }), a = kdWorldPt(kdTop(G, 'I')), b = kdWorldPt(kdTop(G, 'M')), w = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], u = lt / (shot.end - shot.start);
  const cam = kdCamL(kdAim(w, 6.6, 540, 1050, 40), kdAim(w, 7.2, 540, 1060, 40), E.inOutSine(u));
  const R = kdFront(t, t, { cam, solo: true });
  screenSpace();
  for (const [k, s] of [['I', c.gl_i], ['M', c.gl_m]]) { const q = kdOver(R.P2, R.G, k, R.S); shockLines(q[0], q[1] + 200, 210, inv(s, s + 0.34, t), 12, '#FFE08A', 5); }
  return { glow: 0.8, focus: [540, 860] };
};
SC.box = (lt, t, shot) => {
  const c = cu(), u = lt / (shot.end - shot.start), back = E.inOutCubic(clamp((t - c.wind) / 0.45)), bob = 5 * Math.sin(t * 15);
  const cam = kdCamL(kdAim(KD_FACE, 2.9, 470, 600, 190), kdAim(KD_FACE, 3.15, 470, 612, 190), E.inOutSine(u)); cam.y += bob * 0.4;
  kdFront(t, t, { cam, kx: -10 - 44 * back, ky: -6 + bob * 0.8 + 22 * back, kz: 1 - 0.26 * back, hero: { lean: -0.05 * back, armR: { a: 0.75, b: -2.05 } } });
  screenSpace();
  kdBag(ctx, 868, -120, 122, 330, 660, { ang: 0.05 * Math.sin(t * 2.4) });
  return { glow: 0.8 };
};
SC.those = (lt, t, shot) => {
  const c = cu(), go = E.inCubic(clamp((t - shot.start - 0.02) / (c.hitp - shot.start - 0.02))), d = t - c.hitp, rec = ramp(t, c.hitp + 0.12, c.hitp + 0.5, E.outCubic);
  const S = kdS(t), G = kdGeo({ grip: 1, dip: 1, t }), cam = { x: 610, y: 1210, zoom: 2.3, rot: 0, dy: 30 };
  kdWorld(cam, t, { dy: 30, camp: false, sunX: 1040 });
  BWK.L = 44;
  const kx = lerp(1060, 520, go) + 175 * rec + 6 * Math.sin(t * 14) * rec, P2 = bwProj(kdView({ rotX: Math.PI / 2 - 0.05, yaw: 1.02, pitch: 0.34 }, [1.9, 9.3, 0.4], 96, kx, 830), 0);
  screenSpace();
  // the bag, hit from the right: it dents, swings away and comes back with two prints on it
  const sw = d < 0 ? 0 : 0.17 * Math.sin(Math.min(d, 1.4) * 4.3) * Math.exp(-d * 0.9), dent = d < 0 ? 0 : clamp(d / 0.03) * (1 - ramp(t, c.hitp + 0.1, c.hitp + 0.3));
  kdBag(ctx, 268, -330, 214, 360, 1180, { ang: sw, dent, dy: 800, marks: [[52, 730], [52, 868]], mk: d < 0.1 ? 0 : clamp((d - 0.1) / 0.14) });
  if (d < 0) for (let i = 0; i < 7; i++) { const y = 560 + i * 96, L = 260 * go; line(ctx, kx + 260 + 40 * (i % 2), y, kx + 260 + 40 * (i % 2) + L, y, 9, 'rgba(255,255,255,0.7)'); }
  gctx.save(); gctx.globalCompositeOperation = 'destination-out'; kdDraw(gctx, P2, G, {}); gctx.restore();
  const items = kdItems(P2, G, S, t, { only: ['I', 'M'] });
  items.push({ z: P2.ph([2, 9, 0])[3] - 6, fn: () => kdDots(ctx, P2.ph, G, { only: ['I', 'M'] }) });
  actor(() => kdDraw(ctx, P2, G, { items }));
  shockLines(500, 830, 230, inv(c.hitp, c.hitp + 0.4, t), 16, '#FFE9A0', 6);
  kdBurst(300, 500, 0.95, popK(t, c.hitp + 0.02, c.hitp + 0.78, 0.06, 0.1), 'BAM!', '#FFD447', -0.08, 150);
  return { glow: 0.85, focus: [470, 830] };
};

// ---- the tower on the index knuckle
function kdTower(R, t, o = {}) {
  const c = cu(), q = R.P2.ph(kdTop(R.G, 'I')), s = q[2] * kdPS('I'), P = R.S.P, sw = 0.035 * Math.sin(t * 5.2) * clamp((t - c.clim1) / 0.6);
  const lands = { M: c.clim1, R: c.clim2, L: c.clim3 }, H = { I: 100, M: 112, R: 108, L: 80 };
  let y = H.I * (1 - (P.I.sq || 0)) - 5 + (P.I.hat > 0.5 ? 9 : 0);
  ctx.save(); ctx.translate(q[0], q[1] + 0.12 * q[2]); ctx.scale(s, s);
  const place = [];
  for (const k of ['M', 'R', 'L']) {
    const d = lands[k] - t, fall = d > 0 ? 900 * Math.pow(clamp(d / 0.36), 1.4) : 0;
    if (d < 0.36) place.push([k, y + fall, sw * (y / 100) * 26, kdSq(t, lands[k], 0.2)]);
    y += H[k] - 6;
  }
  for (const [k, yy, dx, sq] of place) kdPeng(ctx, dx, -yy, 1, k, t, { ...P[k], sq, rot: sw * 1.6 * (k === 'L' ? 1.4 : 1) });
  kdPeng(ctx, 0, 0, 1, 'I', t, P.I);
  ctx.restore();
  return q;
}
SC.lazy = (lt, t, shot) => {
  const c = cu(), w = kdWorldPt(kdTop(kdGeo({ grip: 1 }), 'I'));
  const z = kdKeys(t, [[shot.start, 5.7], [c.clim1 - 0.05, 5.5], [c.clim1 + 0.35, 3.9], [c.clim2 + 0.3, 3.1], [c.clim3 + 0.15, 2.6]]), y = kdKeys(t, [[shot.start, 1040], [c.clim1 - 0.05, 1040], [c.clim3 + 0.15, 1130]]);
  const cam = kdAim(w, z, lerp(560, 600, inv(5.6, 2.7, z)), y, 40), lean = inv(5, 2.8, z);
  const R = kdFront(t, t, { cam, noPeng: true, hero: { hrot: -0.12 * lean, hdx: -34 * lean, lean: -0.03 * lean } });
  screenSpace(); kdTower(R, t);
  return { glow: 0.8, focus: [600, 800] };
};
SC.load = (lt, t, shot) => {
  const c = cu(), w = kdWorldPt(kdTop(kdGeo({ grip: 1 }), 'I')), u = lt / (shot.end - shot.start);
  const cam = kdCamL(kdAim(w, 2.62, 640, 1110, 260), kdAim(w, 2.76, 640, 1120, 260), E.inOutSine(u));
  const R = kdFront(t, t, { cam, noPeng: true, hero: { hrot: -0.13, hdx: -38, lean: -0.03, armR: { a: 0.7, b: 1.9 } } });
  screenSpace(); const q = kdTower(R, t);
  shockLines(q[0], q[1] - 130, 150, inv(c.hat + 0.14, c.hat + 0.5, t), 11, '#FFE08A', 8);
  return { glow: 0.8, focus: [q[0], q[1] - 120] };
};
SC.cover = (lt, t) => {
  const c = cu(), tt = c.sink2 + 0.3, cam = kdAim(KD_FACE, 3.05, 556, 838, -40);
  const S0 = kdS; const R = kdFront(tt, tt, { cam });
  screenSpace();
  bigWord('MOVE THIS', 540, 462, 200, '#FFFFFF', 1, -0.03); bigWord('KNUCKLE', 540, 664, 232, '#FFD447', 1, -0.03);
  const q = kdOver(R.P2, R.G, 'I', R.S); kdArrow(q[0], q[1] - 10, 190, 1, '#FFD447');
  return { glow: 0.8, noCaptions: true };
};
function initScenes2() { kdInit(); }
