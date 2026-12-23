// Do Your Fingers All Point at ONE Spot? 🎯 — the shots. Each SC.<id>(lt, t, shot) draws one frame. Every beat comes from a
// cue (cu().name, timeline.json). The square, the hiker, the hand, the aim lines, the bone, the stall: fo_world.js (with
// kd_world.js's hand drawing and hp_cast.js's raccoon). The whole Short is ONE state over time (foS(tt), valid at negative
// time: the loop's last half second runs into frame 0).
'use strict';

const cu = () => TLd.cues;
const shOf = (id) => TLd.shots.find((s) => s.id === id) || { id, start: 1e9, end: 1e9 };

// ---------------------------------------------------------------- the light of each place
const FO_L = { ...LIGHTS.lanterns, rim: [1.0, 0.64, 0.42], rimAmt: 1.25, pool: 0.36, poolTint: [0.46, 0.42, 0.86], halo: 0.08 };
const FO_LH = { ...LIGHTS.lanterns, rim: [1.0, 0.7, 0.46], rimAmt: 1.1, pool: 0.22, poolTint: [0.5, 0.46, 0.9] };
const FO_LX = { ...LIGHTS.diagram, rim: [0.6, 0.86, 1.0], rimAmt: 0.9 };
const FO_LS = { ...LIGHTS.lanterns, key: [0.25, -0.72, 0.6], rim: [1.0, 0.58, 0.3], rimAmt: 1.3, pool: 0.32, haloColor: [1, 0.6, 0.35] };
setLights({ hook: FO_L, tight2: FO_LH, all: FO_L, bone: FO_LX, thumb: FO_LH, money: FO_LX, tracks: FO_LH, slant: FO_LH, steer: FO_L, strain: FO_L,
  nope: FO_LX, doctors: FO_LS, twisted: FO_LX, xray: FO_LS, cant: FO_LS, other: FO_L, disguise: FO_LX, loop: FO_L, cover: FO_L });

const foOne = (tt, a, d = 0.3) => (tt < a || tt > a + d ? 0 : Math.sin(Math.PI * (tt - a) / d));
const foAim = (w, z, sx, sy, dy = 0) => ({ x: w[0] - (sx - W / 2) / z, y: w[1] - (sy - H / 2) / z, zoom: z, rot: 0, dy });
const foCamL = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), zoom: lerp(a.zoom, b.zoom, k), rot: 0, dy: lerp(a.dy || 0, b.dy || 0, k) });
const FO_FACE = [560, 1030];
const FO_KA = [449, 1091], FO_KB = [671, 1091], FO_KP = [0.4, 5.0, 0.6];
const FOV = {
  front: { rotX: 0.12, yaw: -0.22, pitch: 0.25 }, frontB: { rotX: 0.12, yaw: 0.22, pitch: 0.25 },
  close: { rotX: 0.3, yaw: -0.46, pitch: 0.42 }, flat: { rotX: 0.06, yaw: -0.08, pitch: 0.16 }, spot: { rotX: 0.1, yaw: -0.12, pitch: 0.3 },
  thumb: { rotX: 0.06, yaw: 0.34, pitch: 0.12 }, slant: { rotX: 0.22, yaw: -0.3, pitch: 0.3 }, doc: { rotX: 0.12, yaw: -0.26, pitch: 0.22 },
};

// ---------------------------------------------------------------- the state at time tt
function foS(tt) {
  const c = cu(), st = (id) => shOf(id).start, S = {}, pos = tt >= 0;
  const cv = (a, d = 0.42) => E.inOutCubic(clamp((tt - a) / d));
  // ---- the first hand (his right): curled one by one in the hook, then held; the tracks shot rides them again
  // the ring, middle and index fingers SNAP in (a small wind-up back, the fold, a little overshoot that settles: acting.js);
  // the pinky is already moving at frame 0 (the loop runs into it), so it keeps its smooth curl
  const sn = (a, d = 0.42, o = { pre: 0.1, ant: 0.05, over: 1.35 }) => snapRamp(tt, a, a + d, o);
  const C = { L: cv(c.cL, 0.5), R: pos ? sn(c.cR) : 0, M: pos ? sn(c.cM) : 0, I: pos ? sn(c.cI) : 0 };
  if (pos) {
    FK_ORD.slice().reverse().forEach((k, i) => { C[k] -= 0.72 * foOne(tt, c.ride + 0.1 * i, 0.66); });
    C.L -= 0.8 * foOne(tt, st('slant') + 0.14, 1.0);
  }
  S.C = C;
  S.side = { I: pos ? 0.55 * popK(tt, c.try, st('nope') + 0.04, 0.22, 0.14) : 0 };
  S.trem = { I: pos ? popK(tt, c.try, st('nope'), 0.18, 0.08) : 0 };
  S.off = { R: pos && tt >= c.veer && tt < st('other') ? 0.3 * E.outBack(clamp((tt - c.veer) / 0.32), 1.7) : 0 };
  // ---- the other hand, from "Other hand?": it rises and curls fast
  S.handB = pos && tt >= st('other');
  S.rise = S.handB ? 1 - snapRamp(tt, c.swap, c.swap + 0.34, { pre: 0.0001, ant: 0, over: 1.25 }) : 1;
  S.CB = {}; FK_ORD.slice().reverse().forEach((k, i) => { S.CB[k] = S.handB ? sn(c.swap + 0.24 + 0.06 * i, 0.34, { pre: 0.08, ant: 0.05, over: 1.3 }) : 0; });
  // ---- aim lines: each grows once its finger is 60 % curled
  const CC = S.handB ? S.CB : C;
  S.beam = {}; for (const k of FK_ORD) S.beam[k] = clamp((CC[k] - 0.45) / 0.35);
  S.hot = pos ? foOne(tt, c.meet, 0.55) + foOne(tt, c.found, 0.5) : 0;
  S.spot = Math.max(...FK_ORD.map((k) => S.beam[k]));
  // ---- glass, the X-ray window, the bone
  S.glass = pos ? ramp(tt, c.glass, c.glass + 0.25) * (1 - ramp(tt, st('thumb') + 0.08, st('thumb') + 0.38)) : 0;
  S.port = pos && tt >= c.pop - 0.05 && !S.handB ? E.outBack(clamp((tt - c.pop + 0.05) / 0.28), 1.8) : 0;
  S.portB = S.handB && tt >= c.found - 0.12 ? E.outBack(clamp((tt - c.found + 0.12) / 0.26), 1.8) : 0;
  const B = { mood: 'calm', look: [0, -0.7], sq: 0, blink: ((((tt + 40) * loopW(0.37)) / 6.2832) % 1 + 1) % 1 < 0.03 ? 1 : 0 };
  if (pos) {
    if (tt < st('thumb')) { B.look = [0, -0.9]; B.sq = 0.16 * foOne(tt, c.pop, 0.25); }
    else if (tt < st('money')) { if (tt >= c.gulp) { B.mood = 'gulp'; B.sweat = ramp(tt, c.gulp, c.gulp + 0.2); B.sq = 0.12 * foOne(tt, c.gulp, 0.2); } B.look = [0.7 * Math.sin(tt * 9), -0.85]; }
    else if (tt < st('tracks')) {
      B.mood = 'gulp'; B.sweat = 1; B.look = [0.5 * Math.sin(tt * 7), -1];
      if (tt >= c.wallet) { B.wallet = ramp(tt, c.wallet, c.wallet + 0.16); B.mood = 'sneak'; B.look = [0, -0.4]; }
      if (tt >= c.moth) { B.moth = (tt - c.moth) * 1.1; B.look = [0.3, -1]; B.mood = 'smug'; B.sweat = 1; }
    } else if (tt < st('steer')) { B.look = [lerp(-0.8, 0.8, inv(c.ride, c.ride + 0.6, tt)), -0.7]; }
    else if (tt < st('nope')) { B.mood = 'smug'; B.look = [0.5, -0.8]; }
    else if (tt < st('doctors')) {
      const u = clamp((tt - c.sneak) / 0.82), lk = tt >= c.lock, uL = clamp((c.lock - c.sneak) / 0.82);
      B.mood = lk ? 'caught' : 'sneak'; B.dx = -1.3 * E.inOutSine(lk ? uL : u); B.dy = 0.15 * Math.sin(Math.PI * (lk ? uL : u));
      if (!lk) B.walk = (tt - c.sneak) * 2.6; B.look = lk ? [0, -1] : [-0.9, 0.1]; B.sq = lk ? 0.2 * foOne(tt, c.lock, 0.24) : 0; B.sweat = lk ? 1 : 0;
    } else if (tt < st('other')) { B.look = tt >= c.veer ? [0.8, -0.6] : [0, -0.8]; B.mood = tt >= c.cross ? 'gulp' : 'calm'; if (tt >= st('cant')) { B.mood = 'smug'; B.look = [0.8, -0.7]; } }
    else {
      B.disguise = 1; B.mood = 'sneak'; B.look = [-0.6, 0.2];
      if (tt >= c.found) { B.mood = 'caught'; B.look = [0, -1]; B.sq = 0.2 * foOne(tt, c.found, 0.24); }
      if (tt >= c.wallet2) { B.wallet = ramp(tt, c.wallet2, c.wallet2 + 0.16); B.mood = 'sneak'; B.look = [0, -0.4]; }
      if (tt >= c.wallet2 + 0.12) B.moth = (tt - c.wallet2 - 0.12) * 1.1;
    }
  }
  S.B = B;
  // ---- him
  let f = { ...FACES.calm, lookX: -0.75, lookY: 0.35, mouth: 'grin', mouthOpen: 0.18, browY: 0.3 };
  const base = f, F = (o, a, d = 0.14) => { if (tt >= a) f = lerpFace(f, o, ramp(tt, a, a + d)); };
  if (pos) {
    F({ ...FACES.calm, lookX: -0.7, lookY: 0.5, mouth: 'o', mouthOpen: 0.3, browY: 0.7 }, c.cR);
    F({ ...FACES.startled, lookX: -0.55, lookY: 0.45, mouth: 'o', mouthOpen: 0.9, eyeOpen: 1.35 }, c.meet - 0.04, 0.1);
    F({ ...FACES.grin, lookX: -0.6, lookY: 0.4, mouthOpen: 0.5, eyeOpen: 1.15, browY: 0.8 }, c.meet + 0.7);
    F({ ...FACES.annoyed, lookX: -0.7, lookY: 0.45, mouth: 'grimace', mouthOpen: 0.55, browY: -0.1, browTilt: -1.0 }, c.try - 0.1);
    F({ ...FACES.annoyed, lookX: -0.4, lookY: 0.6, mouth: 'grimace', mouthOpen: 1, blink: 0.55, browY: -0.35, browTilt: -1.25 }, c.shake, 0.1);
    F({ ...FACES.shock, lookX: -0.5, lookY: 0.5, mouth: 'o', mouthOpen: 0.7 }, st('nope'), 0.08);
    F({ ...FACES.grin, lookX: 0.7, lookY: 0.4, mouthOpen: 0.6, eyeOpen: 1.15, browY: 0.9 }, st('other'), 0.08);
    F({ ...FACES.startled, lookX: 0.6, lookY: 0.45, mouth: 'o', mouthOpen: 0.8 }, c.found, 0.08);
  }
  S.face = f; void base;
  const strain = pos ? popK(tt, c.shake, st('nope'), 0.12, 0.08) : 0;
  S.hrot = pos ? 0.05 * strain * Math.sin(tt * 41) - 0.04 * foOne(tt, c.meet, 0.5) : 0;
  S.hdx = pos ? 5 * strain * Math.sin(tt * 47) : 0;
  S.hdy = pos ? -10 * foOne(tt, c.meet - 0.05, 0.4) + 6 * strain : 0;
  S.pom = pos ? -20 * foOne(tt, c.meet, 0.4) + 6 * strain * Math.sin(tt * 47 + 1) + 14 * foOne(tt, c.swap, 0.35) : 0;
  S.lean = pos ? -0.03 * strain : 0;
  return S;
}

// ---------------------------------------------------------------- drawing the hand, its aim lines and its window
function foPort(c, q, k, t, B) {
  const r = q[2] * 1.05 * k;
  if (r < 1) return;
  paint(() => {
    c.save(); c.beginPath(); c.arc(q[0], q[1], r, 0, 7);
    const g = c.createRadialGradient(q[0] - r * 0.2, q[1] - r * 0.35, r * 0.1, q[0], q[1], r); g.addColorStop(0, '#4A86F0'); g.addColorStop(1, '#16246A');
    c.fillStyle = g; c.fill(); c.lineWidth = Math.max(3, r * 0.09); c.strokeStyle = '#C8EEFF'; c.stroke(); c.restore();
  });
  gctx.save(); gctx.setTransform(0.5, 0, 0, 0.5, 0, 0); softDot(gctx, q[0], q[1], r * 1.5, '#7FD0FF', 0.3 * clamp(k)); gctx.restore();
  foBone(c, q[0], q[1] + r * 0.06, q[2] * 0.0145 * Math.min(1.15, k), t, B);
}
// the camera that puts the hand point P (cm) at the screen point (sx, sy) at `px` pixels a centimetre (knuckle-dip's kdView)
function kdView(a, P, px, sx, sy, D = FO.D) {
  const ca = Math.cos(a.rotX), sa = Math.sin(a.rotX);
  return { yaw: a.yaw, pitch: a.pitch, rotX: a.rotX, roll: a.roll || 0, tx: P[0], ty: P[1] * ca - P[2] * sa, tz: P[1] * sa + P[2] * ca, D, f: px * D, cx: sx, cy: sy };
}
// the view that puts hand point P (cm) at the screen point (sx, sy), px pixels a centimetre; the other hand is mirrored
function foView(a, P, px, sx, sy, B = false, D = FO.D) {
  const V = kdView(a, B ? [-P[0], P[1], P[2]] : P, px, sx, sy, D); V.mirror = !!B; return V;
}
// o: {B (the other hand), noSleeve, beams: {..} | false, spotK, to, port, bone, extra: (P2, G) => drawn over it}
function foHand(P2, G, S, t, o = {}) {
  const B = o.bone || S.B, pk = o.port === undefined ? (o.B ? S.portB : S.port) : o.port, glass = o.noGlass ? 0 : S.glass;
  const at = [FO_S[0] + (B.dx || 0), FO_S[1] + (B.dy || 0), FO_S[2] + 0.05], items = [];
  gctx.save(); gctx.globalCompositeOperation = 'destination-out'; kdDraw(gctx, P2, G, { open: 1, noSleeve: o.noSleeve }); gctx.restore();
  actor(() => kdDraw(ctx, P2, G, { items, open: 1, col: FOPAL.coat, noSleeve: o.noSleeve, u0: 0.1 }));
  if (glass > 0.01) {
    kdGlass(ctx, P2, G, glass);
    kdBones(ctx, P2, G, { k: glass, lit: {}, tint: {} });
  }
  // the X-ray window sits over the hand like a lens (the bone lives in it): always on top of the palm and the thumb
  if (pk > 0.01) actor(() => foPort(ctx, P2.ph(at), pk, t, B));
  if (o.beams !== false) foBeams(P2, G, { k: o.beams || S.beam, hot: S.hot, t, to: pk > 0.01 ? at : null, w: o.w || 1, stopR: pk > 0.01 ? P2.ph(at)[2] * 1.12 * clamp(pk) : 0 });
  if (pk < 0.5) foSpot(P2, o.spotK === undefined ? S.spot : o.spotK, t, S.hot);
  if (o.extra) o.extra(P2, G);
  return { at };
}
function foGeoOf(S, t, B = false, o = {}) {
  return foGeo({ curl: B ? S.CB : S.C, side: B ? {} : S.side, tremble: B ? {} : S.trem, off: B ? {} : S.off, t, thumb: o.thumb === undefined ? 1 : o.thumb, tw: o.tw });
}
// the hand on its own, over the square's lights out of focus. o: {ang, at, px, sx, sy, L, B, bokeh, tw}
function foSolo(tt, t, o) {
  const S = foS(tt), B = o.B === undefined ? S.handB : o.B, G = foGeoOf(S, t, B, o);
  if (!o.noBg) foBokeh(t, o.bokeh || {});
  BWK.L = o.L || 30;
  const P2 = bwProj(foView(o.ang, o.at, o.px, o.sx, o.sy, B), 0);
  screenSpace();
  paint(() => { const q = P2.ph([0.3, 5.5, 0]); ctx.save(); ctx.globalAlpha = 0.22; ctx.filter = 'blur(30px)'; ctx.fillStyle = '#20206A'; ctx.beginPath(); ctx.ellipse(q[0] + 50, q[1] + 90, q[2] * 6.2, q[2] * 7.5, 0, 0, 7); ctx.fill(); ctx.restore(); });
  const R = foHand(P2, G, S, t, { ...o, B });
  return { S, G, P2, at: R.at };
}
// him and his raised hand in the square. o: {cam, B, kx, ky, kz, hero}
function foFront(tt, t, o) {
  const S = foS(tt), cam = o.cam, B = !!o.B, G = foGeoOf(S, t, B, o);
  foWorld(cam, t, { dy: cam.dy || 0 });
  applyCam(cam);
  const hero = foHero(cam, t, { face: S.face, hrot: S.hrot, hdx: S.hdx, hdy: S.hdy, pom: S.pom, lean: S.lean, hide: B ? 'R' : 'L', ...(o.hero || {}) });
  BWK.L = 13.5;
  const ka = B ? FO_KB : FO_KA, q = toScreen(cam, ka[0] + (o.kx || 0), ka[1] + (o.ky || 0) + (B ? 520 * S.rise : 0));
  const P2 = bwProj(foView(B ? FOV.frontB : FOV.front, FO_KP, FO.PX * (o.kz || 1) * cam.zoom / FO.Z0, q[0], q[1], B), 0);
  screenSpace();
  const shW = toWorld(hero.st, B ? hero.r.shR : hero.r.shL), sh = toScreen(cam, shW[0], shW[1]), el = P2.pa([0, -BWK.L * 0.94, 0]);
  actor(() => line(ctx, sh[0], sh[1], el[0], el[1], 45 * cam.zoom, FOPAL.coat));
  const R = foHand(P2, G, S, t, { ...o, B });
  return { S, G, P2, hero, cam, at: R.at };
}
// a word tag with a leader, kd style
const foTag = (txt, x, y, k, col, to, size = 60) => kdTag(txt, x, y, k, col, to, size);
// a fat green tick
function foTick(x, y, s, k) {
  if (k <= 0.01) return; const e = E.outBack(clamp(k), 2.2);
  paint(() => { ctx.save(); ctx.translate(x, y); ctx.scale(e * s, e * s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [w, col] of [[44, '#0B3A26'], [28, '#3BE08C']]) { ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(-14, 36); ctx.lineTo(58, -46); ctx.lineWidth = w; ctx.strokeStyle = col; ctx.stroke(); }
    ctx.restore(); });
  gctx.save(); gctx.setTransform(0.5, 0, 0, 0.5, 0, 0); softDot(gctx, x, y, 120 * s, '#3BE08C', 0.5 * clamp(k)); gctx.restore();
}

// ---------------------------------------------------------------- the shots
// the hook: his right hand up beside his face, palm to us; the pinky is already half curled, its aim line growing
function foHook(tt, t) {
  const k = clamp(tt / 1.9), cam = foCamL(foAim(FO_FACE, 3.6, 820, 640, -30), foAim(FO_FACE, 3.75, 822, 632, -30), E.inOutSine(clamp(k)));
  const R = foFront(tt, t, { cam, kz: 0.88, kx: -15, thumb: 0.55 });
  return { glow: 0.8, focus: [430, 880] };
}
SC.hook = (lt, t) => foHook(t, t);
SC.loop = (lt, t) => foHook(t - TLd.duration, t);
SC.tight2 = (lt, t, shot) => {
  const u = lt / (shot.end - shot.start);
  foSolo(t, t, { ang: { ...FOV.close, yaw: FOV.close.yaw + 0.06 * u }, at: [0.6, 6.4, 2.2], px: 112 + 8 * u, sx: 540, sy: 760, bokeh: { seed: 4 } });
  return { glow: 0.85, focus: [540, 700] };
};
SC.all = (lt, t, shot) => {
  const c = cu(), u = lt / (shot.end - shot.start), cam = foCamL(foAim(FO_FACE, 3.4, 760, 500, 40), foAim(FO_FACE, 3.55, 760, 494, 40), E.inOutSine(u));
  const R = foFront(t, t, { cam, kz: 0.85, kx: -22, ky: 8 });
  screenSpace();
  const q = R.P2.ph(FO_S);
  shockLines(q[0], q[1], 150, inv(c.meet, c.meet + 0.4, t), 12, '#FFE9A0', 5);
  return { glow: 0.85, focus: [q[0], q[1]] };
};
SC.bone = (lt, t, shot) => {
  const c = cu(), u = E.inOutSine(clamp(lt / (shot.end - shot.start)));
  foSolo(t, t, { ang: { ...FOV.spot, yaw: -0.2 + 0.1 * u }, at: [FO_S[0] - 0.2 * (1 - u), FO_S[1] + 1.2 * (1 - u), 1.3], px: lerp(80, 168, u), sx: 540, sy: 800, bokeh: { seed: 9, warm: 0.5 } });
  return { glow: 0.9, focus: [540, 900] };
};
SC.thumb = (lt, t, shot) => {
  const c = cu(), u = lt / (shot.end - shot.start), w = foOne(t, c.by - 0.05, 0.9);
  foSolo(t, t, { ang: { ...FOV.thumb, yaw: FOV.thumb.yaw - 0.06 * u }, at: [2.3, 2.0, 1.3], px: 100 + 6 * u, sx: 420, sy: 800, bokeh: { seed: 12 }, tw: [-0.9 * w, -0.5 * w, 0.3 * w] });
  return { glow: 0.85, focus: [520, 860] };
};
SC.money = (lt, t, shot) => {
  const c = cu(), u = lt / (shot.end - shot.start);
  const R = foSolo(t, t, { ang: { ...FOV.spot, yaw: -0.08 - 0.05 * u }, at: [FO_S[0], FO_S[1] + 0.2, 1.4], px: 255 + 12 * u, sx: 540, sy: 800, bokeh: { seed: 21, warm: 0.3 }, w: 1.6 });
  screenSpace();
  const q = R.P2.ph(R.at);
  shockLines(q[0], q[1] - 40, 320, inv(c.moth, c.moth + 0.4, t), 12, '#FFFFFF', 8);
  return { glow: 0.9, focus: [q[0], q[1]] };
};
SC.tracks = (lt, t, shot) => {
  const c = cu(), u = lt / (shot.end - shot.start);
  const R = foSolo(t, t, { ang: { ...FOV.flat, pitch: 0.16 + 0.05 * u }, at: [0.4, 5.0, 0.9], px: 62 + 5 * u, sx: 540, sy: 790, bokeh: { seed: 31 } });
  screenSpace();
  const k = {}; FK_ORD.slice().reverse().forEach((f, i) => { k[f] = clamp((t - c.trk - 0.12 * i) / 0.34); });
  foTracks(R.P2, k, t);
  return { glow: 0.85, focus: [540, 760] };
};
SC.slant = (lt, t, shot) => {
  const c = cu(), u = lt / (shot.end - shot.start);
  const R = foSolo(t, t, { ang: { ...FOV.slant, yaw: FOV.slant.yaw + 0.05 * u }, at: [-0.9, 4.6, 1.2], px: 118 + 8 * u, sx: 560, sy: 790, bokeh: { seed: 41 } });
  screenSpace();
  foTracks(R.P2, { L: 1 }, t);
  // the way straight down from the pinky's knuckle (where you'd think it folds), and the angle to its real track
  const F = FK_F.L, A = R.P2.ph([F.x, F.y - 0.6, 1.35]), Bs = R.P2.ph([F.x + 0.3, F.y - 7.4, 1.35]), Bt = R.P2.ph([lerp(F.x, FO_S[0], 0.93), lerp(F.y - 0.6, FO_S[1], 0.93), 1.35]);
  const k = clamp((t - shot.start - 0.1) / 0.3), k2 = clamp((t - c.slanted - 0.05) / 0.3);
  paint(() => {
    ctx.save(); ctx.setLineDash([22, 16]); ctx.lineCap = 'round';
    for (const [w, col] of [[13, '#141432'], [7, '#FFFFFF']]) line(ctx, A[0], A[1], lerp(A[0], Bs[0], k), lerp(A[1], Bs[1], k), w, col);
    ctx.restore();
    if (k2 > 0.01) {
      const a0 = Math.atan2(Bs[1] - A[1], Bs[0] - A[0]), a1 = Math.atan2(Bt[1] - A[1], Bt[0] - A[0]), r = 230;
      ctx.beginPath(); ctx.arc(A[0], A[1], r, a0, lerp(a0, a1, E.outCubic(k2)), a1 < a0); ctx.lineWidth = 12; ctx.strokeStyle = '#FFD447'; ctx.lineCap = 'round'; ctx.stroke();
    }
  });
  return { glow: 0.85, focus: [560, 800] };
};
SC.steer = (lt, t, shot) => {
  const u = lt / (shot.end - shot.start), cam = foCamL(foAim(FO_FACE, 4.2, 790, 600, -20), foAim(FO_FACE, 4.4, 792, 596, -20), E.inOutSine(u));
  const R = foFront(t, t, { cam, kx: 8, ky: 34 });
  screenSpace();
  // which way he is pushing it: a small arrow beside the index
  const c = cu(), q = R.P2.ph(fkLerp(R.G.f.I.pts[1], R.G.f.I.pts[2], 0.5)), k = popK(t, c.try + 0.05, shot.end, 0.14, 0.02);
  kdArrow(q[0] + 120 + 14 * Math.sin(t * 30), q[1], 120, k, '#FFD447', Math.PI / 2);
  return { glow: 0.8, focus: [700, 640] };
};
SC.strain = (lt, t, shot) => {
  const u = lt / (shot.end - shot.start), cam = foCamL(foAim(FO_FACE, 5.4, 600, 690, 0), foAim(FO_FACE, 5.7, 600, 690, 0), E.inOutSine(u));
  const R = foFront(t, t, { cam, kx: 49, ky: 45, kz: 0.5 });
  screenSpace();
  const h = toScreen(cam, R.hero.head[0], R.hero.head[1]), v = (t * 1.6) % 1, v2 = (t * 1.6 + 0.5) % 1;
  sweatDrop(ctx, h[0] + 380, h[1] - 140 + 240 * v, 3.2, 1 - v); sweatDrop(ctx, h[0] - 350, h[1] - 60 + 240 * v2, 2.6, 1 - v2);
  return { glow: 0.8, focus: [600, 690] };
};
SC.nope = (lt, t, shot) => {
  const c = cu(), u = lt / (shot.end - shot.start);
  const R = foSolo(t, t, { ang: { ...FOV.spot, yaw: -0.14 + 0.04 * u }, at: [FO_S[0] - 0.6, FO_S[1] + 0.4, 1.3], px: 168 + 10 * u, sx: 540, sy: 800, bokeh: { seed: 52, warm: 0.4 }, w: 1.3 });
  screenSpace();
  const q = R.P2.ph(R.at);
  foLock(q[0], q[1], q[2] * 1.25, clamp((t - c.lock) / 0.22), t, null);
  return { glow: 0.9, focus: [q[0], q[1]] };
};
// ---- the doctor's stall
function foDocHand(t, o) {
  BWK.L = 30;
  const S = foS(t), G = foGeoOf(S, t, false), P2 = bwProj(foView(o.ang, o.at, o.px, o.sx, o.sy, false), 0);
  screenSpace();
  foHand(P2, G, S, t, {});
  return { S, G, P2 };
}
SC.doctors = (lt, t, shot) => {
  const c = cu(), u = lt / (shot.end - shot.start), cam = foCamL({ x: 560, y: 1040, zoom: 1.32, rot: 0, dy: 30 }, { x: 556, y: 1040, zoom: 1.38, rot: 0, dy: 30 }, E.inOutSine(u));
  foWorld(cam, t, { dy: 30, stalls: false });
  screenSpace();
  const look = t >= c.veer ? [-0.9, 0.35] : [-0.8, 0.2], mood = t >= c.cross ? 'shock' : t >= c.checkok ? 'happy' : 'focus';
  foStall(ctx, 560, 1282, 0.92, t, { mid: (R) => {
    foFilmSheet(ctx, [R[0] + 6, R[1] + 6, R[2] - 12, R[3] - 12]);
    hpRacAt(712, 1452, 1.9, { t, mood, look, flip: true, blink: 0, armL: { to: [-30, -60], paw: 'flat' }, armR: { to: [92, -168], paw: t >= c.checkok && t < c.veer ? 'point' : 'ball' }, headRot: -0.08 + 0.06 * foOne(t, c.cross, 0.4) });
  } });
  const R = foDocHand(t, { ang: FOV.doc, at: [0.6, 5.0, 0.8], px: 42, sx: 330, sy: 860 });
  screenSpace();
  const q = R.P2.ph(FO_S);
  foTick(q[0] + 170, q[1] - 300, 0.9, popK(t, c.checkok, c.veer - 0.05, 0.1, 0.1));
  if (t >= c.cross) { const a = R.P2.ph(R.G.f.R.pts[3]), e = R.P2.ph(foAimPt(R.G, 'R')), L = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1, d = Math.min(240, L * 0.8);
    foX(a[0] + (e[0] - a[0]) / L * Math.min(110, d), a[1] + (e[1] - a[1]) / L * Math.min(110, d), 46, popK(t, c.cross, shot.end, 0.08, 0.05)); }
  return { glow: 0.85, focus: [480, 860] };
};
SC.twisted = (lt, t, shot) => {
  const c = cu(), u = lt / (shot.end - shot.start);
  screenSpace();
  const g = ctx.createRadialGradient(540, 860, 100, 540, 860, 1200); g.addColorStop(0, '#E8F7FF'); g.addColorStop(1, '#9CC8EE'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(540, 900); ctx.rotate(-0.04 + 0.03 * u); ctx.scale(1.02 + 0.04 * u, 1.02 + 0.04 * u); ctx.translate(-540, -900);
  foFilmSheet(ctx, [30, 300, 1020, 1320]);
  paint(() => { ctx.save(); ctx.globalAlpha = 0.16; for (let i = 0; i < 9; i++) line(ctx, 90 + i * 112, 340, 90 + i * 112, 1580, 3, '#9FC3FF'); ctx.restore(); });
  const brk = clamp((t - c.break) / 0.12), heal = ramp(t, c.healed - 0.05, c.healed + 0.35), tw = 0.95 * E.inOutCubic(clamp((t - c.wring) / (c.twisted_end - c.wring)));
  foTwist(ctx, 540, 860, 800, -0.42, t, { brk, heal, tw });
  ctx.restore();
  return { glow: 0.9, focus: [540, 860] };
};
SC.xray = (lt, t, shot) => {
  const c = cu(), u = lt / (shot.end - shot.start), cam = { x: 600, y: 1000, zoom: 1.6 + 0.05 * u, rot: 0, dy: 20 };
  foWorld(cam, t, { dy: 20, stalls: false });
  screenSpace();
  const shrug = t >= c.shrug ? E.outBack(clamp((t - c.shrug) / 0.2), 2) : 0;
  foStall(ctx, 620, 1380, 1.32, t, { mid: (R) => {
    const [bx, by, bw, bh] = R, fx = bx + 30, fy = by + 26, fw = bw - 60, fh = bh - 52;
    // the film on the lightbox: the finger bone looks straight
    foFilmSheet(ctx, [fx - 20, fy - 20, fw + 40, fh + 40]);
    foTwist(ctx, fx + fw * 0.28, fy + fh * 0.52, fh * 0.7, -0.25, t, { col: '#C6D8F0' });
    stamp('FINE', fx + fw * 0.64, fy + fh * 0.24, clamp((t - c.fine) / 0.18), '#3BE08C', -0.16, 96);
    const ox = 800, oy = 1650, s = 2.4;   // its head stays left of the Shorts button column (x < 880)
    hpRacAt(ox, oy, s, { t, flip: true, mood: shrug > 0.5 ? 'shrug' : 'squint', look: shrug > 0.5 ? [0.2, -0.2] : [-1, -0.3],
      armL: shrug > 0.01 ? { to: [lerp(-60, -112, shrug), lerp(-60, -150, shrug)], paw: 'flat' } : { to: [-60, -60], paw: 'ball' },
      armR: shrug > 0.01 ? { to: [lerp(70, 112, shrug), lerp(-60, -150, shrug)], paw: 'flat' } : { to: [(ox - (fx + fw * 0.56)) / s, (fy + fh * 0.62 - oy) / s], paw: 'point' }, headRot: 0.05 * shrug });
  } });
  return { glow: 0.85, focus: [540, 860] };
};
SC.cant = (lt, t, shot) => {
  const c = cu(), u = lt / (shot.end - shot.start);
  foSolo(t, t, { ang: { ...FOV.flat, yaw: -0.18 + 0.05 * u, pitch: 0.22 }, at: [1.4, 4.6, 1.0], px: 58 + 4 * u, sx: 440, sy: 840, bokeh: { seed: 63, warm: 1 } });
  screenSpace();
  stamp('BUSTED', 600, 560, clamp((t - c.bust) / 0.08), '#FF4D5E', -0.14, 112);
  return { glow: 0.85, focus: [540, 800] };
};
SC.other = (lt, t, shot) => {
  const u = lt / (shot.end - shot.start), cam = foCamL(foAim(FO_FACE, 2.8, 318, 540, 40), foAim(FO_FACE, 2.95, 322, 534, 40), E.inOutSine(u));
  foFront(t, t, { cam, B: true, kx: 45 });
  return { glow: 0.85, focus: [640, 820] };
};
SC.disguise = (lt, t, shot) => {
  const c = cu(), u = lt / (shot.end - shot.start);
  const R = foSolo(t, t, { B: true, ang: { ...FOV.spot, yaw: 0.12 - 0.04 * u }, at: [FO_S[0], FO_S[1] + 0.3, 1.4], px: 215 + 10 * u, sx: 540, sy: 800, bokeh: { seed: 74, warm: 0.6 }, w: 1.4 });
  screenSpace();
  const q = R.P2.ph(R.at);
  foLock(q[0], q[1], q[2] * 1.25, clamp((t - c.found) / 0.22), t, 'FOUND');
  return { glow: 0.9, focus: [q[0], q[1]] };
};
SC.cover = (lt, t) => {
  const c = cu(), tt = c.meet + 0.35, cam = foAim(FO_FACE, 3.3, 800, 800, -20);
  const R = foFront(tt, tt, { cam, ky: 0 });
  screenSpace();
  bigWord('ALL AIM', 540, 380, 190, '#FFFFFF', 1, -0.03); bigWord('HERE?', 540, 560, 210, '#FFD447', 1, -0.03);
  return { glow: 0.85, noCaptions: true };
};
// a solid red X with a white edge, drawn as paint (no glow: on the lightbox the glow washed bigX to pink)
function foX(x, y, r, k) {
  if (k <= 0) return; const sc = lerp(1.9, 1, E.outCubic(clamp(k)));
  paint(() => { ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.globalAlpha = clamp(k * 3); ctx.lineCap = 'round';
    for (const [w, col] of [[r * 0.62, '#FFFFFF'], [r * 0.4, '#F0283C']]) {
      ctx.lineWidth = w; ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(-r, -r); ctx.lineTo(r, r); ctx.moveTo(r, -r); ctx.lineTo(-r, r); ctx.stroke(); }
    ctx.restore(); });
}
function initScenes2() { foInit(); }
