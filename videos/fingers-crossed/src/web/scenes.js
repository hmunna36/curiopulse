// Can You Cross Your RING Finger Over the Middle? 🤞 — the shots. Each SC.<id>(lt, t, shot) draws one frame (lt = seconds
// inside the shot, t = seconds in the video) and returns post options for main.js. Every beat comes from a cue
// (cu().name, timeline.json). The hand, its painted nails, the elevator, the see-through arm: fc_hand.js. The claw machine,
// the toys, the claw, him, the doctor's things, labels: fc_world.js. The raccoon: fc_cast.js.
// hookFrame(tt) is valid at negative time: the loop shot plays its last half second into frame 0.
'use strict';

const cu = () => TLd.cues;
const shOf = (id) => TLd.shots.find((s) => s.id === id) || { id, start: 1e9, end: 1e9 };
const fcK = (tt, keys, e = E.inOutSine) => {                 // piecewise keys [[t, v, ease?], ...]
  if (tt <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (tt < keys[i][0]) { const a = keys[i - 1], b = keys[i]; return lerp(a[1], b[1], (b[2] || e)(inv(a[0], b[0], tt))); }
  return keys[keys.length - 1][1];
};
const fcSnap = (x) => E.outBack(clamp(x), 2.0), fcLin = (x) => x;
const fcBump = (tt, a, d) => (tt < a || tt > a + d ? 0 : Math.sin(Math.PI * (tt - a) / d));

// ---------------------------------------------------------------- the light of each place
const FL_M = { ...LIGHTS.lanterns, key: [-0.18, -0.82, 0.54], keyTint: [1.08, 1.03, 0.97], shadowTint: [0.74, 0.62, 0.96], rim: [1.0, 0.45, 0.85], rimFrom: [-0.85, -0.3], rimAmt: 1.15, pool: 0.32, poolTint: [0.52, 0.42, 0.9], halo: 0.08, haloColor: [1.0, 0.5, 0.85] };
const FL_P = { ...FL_M, rim: [0.5, 0.9, 1.0], rimFrom: [0.85, -0.35], rimAmt: 1.0, pool: 0.18 };
const FL_G = { ...FL_P, pool: 0.12 };
setLights({ hook: FL_M, ring: FL_P, stuck: FL_M, share: FL_P, again: FL_M, up: FL_P, down: FL_P, together: FL_P, pointer: FL_P, private: FL_P, lucky: FL_P,
  easy: FL_M, doctor: FL_M, nerve: FL_G, bone: FL_G, zap: FL_G, says: FL_M, phrase: FL_M, doit: FL_M, loop: FL_M, cover: FL_M });

// ---------------------------------------------------------------- hand views
// a view tied to the 2D camera: his wrist at FC.WR (moved by dx, dy), the forearm toward FC.EL
function fcTied(cam, o = {}) {
  const dx = o.dx || 0, dy = o.dy || 0, sc = toScreen(cam, FC.WR[0] + dx, FC.WR[1] + dy), el = toScreen(cam, FC.EL[0] + dx + (o.ex || 0), FC.EL[1] + dy), D = 60;
  const ax = el[0] - sc[0], ay = el[1] - sc[1], l = Math.hypot(ax, ay) || 1;
  return { yaw: Math.PI + (o.yaw || 0), pitch: o.pitch || 0, roll: Math.atan2(-ax / l, ay / l), tx: 0, ty: 0, tz: 0, D, cx: sc[0], cy: sc[1], f: FC.PX * cam.zoom * D };
}
// a view of the hand alone: the hand point `aim` lands at `at`, `px` per cm
function fcSolo(o) { const D = o.D || 46; return { tx: o.aim[0], ty: o.aim[1], tz: o.aim[2], yaw: Math.PI + (o.yaw || 0), pitch: o.pitch || 0, roll: o.roll || 0, D, f: o.px * D, cx: o.at[0], cy: o.at[1] }; }
const fcSoloMix = (a, b, u) => ({ aim: a.aim.map((v, i) => lerp(v, b.aim[i], u)), at: a.at.map((v, i) => lerp(v, b.at[i], u)), yaw: lerp(a.yaw || 0, b.yaw || 0, u), pitch: lerp(a.pitch || 0, b.pitch || 0, u), roll: lerp(a.roll || 0, b.roll || 0, u), px: lerp(a.px, b.px, u) });
const fcBlink = (t, w, p) => { const u = ((t * loopW(w) / (Math.PI * 2) + p) % 1 + 1) % 1; return u < 0.045 ? Math.sin(u / 0.045 * Math.PI) : 0; };
// the lucky sign: ring and little finger folded under the thumb, the middle over the pointer (u 0..1)
// his whole hand going from open (k 0) to the lucky sign (k 1): the two cross while the other two are still up, then those fold
function fcMakeLucky(k) { return fcLuckyPose(clamp(k * 1.7), E.inOutSine(clamp((k - 0.45) / 0.55))); }
function fcLuckyPose(u, fold = 1) { const P = fcPose({ R: fcMix3(FC_P.straight, FC_P.fold, fold), L: fcMix3(FC_P.straight, FC_P.fold, fold) }); fcCross(P, 'M', 'I', u); P.thumb = fold; return P; }

// ---------------------------------------------------------------- him in the machine. o: {cam, S (his state), P (the hand's pose), faces, V (hand view),
// claw: {x, y, open, sway}, clawFront (draw its front prongs over him), jig, before(cam), between(cam), after(cam), pileDy, soft}
function fcPlace(t, o) {
  const cam = o.cam;
  fcMachine(cam, t, { noSign: o.noSign, jig: o.jig, soft: cam.zoom > 2 ? 0.8 : 0.3, dy: o.dy || 0, hide: o.hideBack });
  applyCam(cam);
  if (o.before) o.before(cam);
  if (o.claw) actor(() => fcClaw(ctx, o.claw.x, o.claw.y, o.claw.s || 1, o.claw.open, { sway: o.claw.sway, back: o.claw.split, top: 1400 }));
  const hero = fcHero(cam, t, o.S || {});
  applyCam(cam);
  if (o.between) o.between(cam, hero);
  let P2 = null, G = null;
  if (o.P) {
    BWK.L = 13.8 + Math.max(0, -((o.S && o.S.dy) || 0)) / FC.PX * 1.15; const V = o.V || fcTied(cam, {}); P2 = bwProj(V, 0);
    G = fcGeo({ ...o.P, t, tremble: o.tremble });
    screenSpace(); fcUpperArm(cam, hero, P2);
    if (o.behindHand) o.behindHand(P2, G);
    actor(() => fcDraw(ctx, P2, G, { faces: o.faces, look: o.look, t }));
    applyCam(cam);
  }
  if (o.claw && o.claw.split) actor(() => fcClaw(ctx, o.claw.x, o.claw.y, o.claw.s || 1, o.claw.open, { sway: o.claw.sway, front: true }));
  if (o.mid) o.mid(cam, hero, P2, G);
  applyCam(cam);
  fcFrontPile(cam, t, { jig: o.jig, dy: o.pileDy, part: o.part, hide: o.hideFront });
  applyCam(cam);
  if (o.after) o.after(cam, hero, P2, G);
  screenSpace();
  const hd = toScreen(cam, hero.head[0], hero.head[1]);
  return { hero, P2, G, cam, hd };
}
const FC_LUCKY_FACES = { I: { ...FC_FACES.calm, lid: 0.45 }, M: FC_FACES.proud, R: FC_FACES.asleep, L: FC_FACES.asleep };
const fcHope = { ...FACES.grin, lookX: 0.25, lookY: -1, eyeOpen: 1.25, browY: 1.2, mouthOpen: 0.75 };

// ---------------------------------------------------------------- 1 · hook (and the loop: tt < 0 = he has just been dropped back in)
function hookFrame(tt, t) {
  const c = cu();
  const fall = tt < 0 ? 1 - E.inQuad(inv(-0.5, -0.24, tt)) : 0, dy = -150 * fall, land = tt < 0 ? inv(-0.24, 0, tt) : 1;
  const bounce = tt < 0.25 ? 9 * Math.exp(-7 * (tt + 0.24)) * Math.sin((tt + 0.24) * 26) * (tt > -0.24 ? 1 : 0) : 0;
  const u = tt < 0 ? 1 : fcK(tt, [[0, 1], [c.snap1 - 0.12, 0.88], [c.snap1 + 0.05, 1, fcSnap]]), pump = tt < 0 ? 0 : 1 + 13 * Math.sin(tt * 11) * inv(0, 0.1, tt) * (1 - inv(1.1, 1.5, tt));
  const z = 2.42 + 0.1 * E.inOutSine(inv(0, 1.5, tt)), cam = { x: 486, y: 1092 - 6 * inv(0, 1.5, tt), zoom: z, rot: 0 };
  const cy = tt < 0 ? 816 - 34 * E.outCubic(inv(-0.5, 0, tt)) : 782 + 14 * Math.sin(tt * 2.6), cx = 604 + (tt < 0 ? 0 : -34 * Math.sin(tt * 1.7));
  const squeeze = tt < 0 ? 0 : ramp(tt, c.luck - 0.05, c.luck + 0.12);
  const face = lerpFace(tt < -0.12 ? { ...FACES.startled, lookY: -1 } : fcHope, { ...fcHope, eyeOpen: 1.35, mouthOpen: 1, browY: 1.5 }, squeeze);
  const R = fcPlace(t, { cam, noSign: true, S: { face, legs: tt < -0.2, dy: dy + bounce, hrot: -0.05 + 0.03 * Math.sin(tt * 3), hdy: -8 * squeeze }, P: fcLuckyPose(u), V: fcTied(cam, { dy: dy + bounce - 22 * squeeze * (tt < 0 ? 0 : 1) - pump, yaw: -0.1 }),
    faces: { ...FC_LUCKY_FACES, M: u > 0.95 ? FC_FACES.proud : FC_FACES.determined }, tremble: { M: 0.12, I: 0.1 },
    claw: { x: cx, y: cy, open: tt < 0 ? 0.35 + 0.65 * E.outCubic(inv(-0.5, -0.36, tt)) : 0.92 + 0.08 * Math.sin(tt * 5), sway: 0.05 * Math.sin(tt * 3.1) }, jig: tt < 0.3 ? Math.exp(-5 * Math.max(0, tt + 0.24)) * (tt > -0.26 ? 1 : 0) * Math.abs(Math.cos((tt + 0.24) * 15)) : 0 });
  const M = R.P2.ph(fcPt(R.G, 'M', 0, 1, 1));
  if (tt >= 0) { fcSpark(M[0], M[1] - 60, 230, inv(c.snap1 + 0.02, c.snap1 + 0.6, tt), '#FFF3B0', 0.4); fcSpark(M[0], M[1] - 60, 300, inv(c.luck, c.luck + 0.6, tt), '#B8FFDA', 1.1); }
  return { glow: 0.8, focus: [clamp((M[0] + R.hd[0]) / 2, 300, 780), 880] };
}
SC.hook = (lt, t) => hookFrame(t, t);
SC.loop = (lt, t) => hookFrame(t - cu().end, t);

// ---------------------------------------------------------------- 2 · the ring finger tries to climb over the middle one
function fcTryAmt(tt) {
  const c = cu();
  return fcK(tt, [[c.climb1, 0], [c.climb1 + 0.24, 0.85, fcSnap], [c.slip1, 0.95, fcLin], [c.slip1 + 0.1, -0.12, E.outCubic], [c.slip1 + 0.18, 0], [c.climb2 - 0.02, 0], [c.climb2 + 0.2, 1, fcSnap], [c.middle_end + 0.5, 1.02]]);
}
SC.ring = (lt, t, shot) => {
  const c = cu(), op = ramp(t, c.open1, c.open1 + 0.36, E.inOutSine), k = Math.max(0, fcTryAmt(t));
  fcPov(t, { hue: 'pink', x: 26 - 30 * lt, y: -40, pile: -0.2 });
  const P = fcMakeLucky(1 - clamp(op)); fcTry(P, 'R', 'M', k);
  const V = fcSolo(fcSoloMix({ aim: [0.35, 13.4, 0], at: [520, 830], yaw: -0.14, pitch: 0.02, px: 66 }, { aim: [0.3, 13.8, 0], at: [530, 830], yaw: 0.02, pitch: 0.02, px: 71 }, E.inOutSine(lt / 2.5))), P2 = bwProj(V, 0);
  BWK.L = 26; const G = fcGeo({ ...P, t, thumb: 1 - clamp(op), tremble: { R: 0.15 + 0.85 * inv(c.climb2 + 0.1, c.climb2 + 0.3, t), M: 0.5 * inv(c.climb2 + 0.1, c.climb2 + 0.3, t), L: 0.4 * k } });
  const tip = P2.ph(fcNailCen(G, 'R')), mid = P2.ph(fcNailCen(G, 'M')), F = FC_FACES, hot = t > c.climb1;
  screenSpace();
  actor(() => fcDraw(ctx, P2, G, { t, faces: { I: { ...F.calm, blink: fcBlink(t, 1.4, 0.2) }, M: t > c.climb2 ? F.offended : hot ? F.annoyed : F.calm, R: t > c.climb2 + 0.05 ? F.strain : t > c.slip1 && t < c.slip1 + 0.24 ? F.dizzy : t > c.ring + 0.04 ? F.determined : F.asleep, L: k > 0.4 ? F.caught : F.asleep },
    look: { M: hot ? tip : null, R: mid, I: hot ? tip : null, L: tip } }));
  const kR = popK(t, c.ring - 0.02, c.climb1 + 0.1, 0.14, 0.1), kM = popK(t, c.middle - 0.06, shot.end + 1, 0.14, 0.1);
  if (kR > 0.01) { fcRing(tip[0], tip[1], tip[2] * 1.35, kR, FCC.nail.R, t); fcTag('RING', 830, 560, kR, FCC.nail.R, [tip[0] + tip[2] * 1.2, tip[1] - 10], 66); }
  const ka = t > c.over - 0.14 && t < c.climb2 + 0.1 ? 1 : 0;
  if (ka > 0.01) fcArc([[tip[0] + 6, tip[1] - tip[2] * 1.5], [(tip[0] + mid[0]) / 2 + 20, tip[1] - tip[2] * 4.2], [mid[0] - tip[2] * 1.05, mid[1] - tip[2] * 1.0]], clamp((t - c.over + 0.14) / 0.24), FCC.nail.R, 18);
  if (kM > 0.01) fcTag('MIDDLE', 220, 500, kM, FCC.nail.M, [mid[0] - mid[2] * 1.0, mid[1] - 10], 50);
  if (t > c.slip1 && t < c.slip1 + 0.3) for (let i = 0; i < 4; i++) { const a = -0.5 + i * 0.33, r0 = tip[2] * 1.3, r1 = r0 + 60; line(ctx, tip[0] + Math.cos(a) * r0, tip[1] + Math.sin(a) * r0, tip[0] + Math.cos(a) * r1, tip[1] + Math.sin(a) * r1, 9, '#FFFFFF'); }
  return { glow: 0.8, focus: [540, 800] };
};
function fcRing(x, y, r, k, col, t) {
  const s = E.outBack(clamp(k), 2.4) * (1 + 0.05 * Math.sin(t * 9));
  paint(() => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.lineWidth = 17; ctx.strokeStyle = '#141028'; ctx.beginPath(); ctx.arc(x, y, r * s, 0, 7); ctx.stroke(); ctx.lineWidth = 10; ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(x, y, r * s, 0, 7); ctx.stroke(); ctx.restore(); });
}

// ---------------------------------------------------------------- 3 · stuck: the claw takes the teddy next to him
SC.stuck = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, cam = { x: 566 + 10 * lt, y: 1086, zoom: 1.34 + 0.06 * lt / D, rot: 0 };
  const cy = fcK(t, [[c.claw0, 700], [c.grab - 0.03, 1016, E.inOutCubic], [c.lift, 1016], [c.lift + 0.42, 690, E.inCubic]]), open = fcK(t, [[c.claw0, 1], [c.grab - 0.03, 1], [c.grab + 0.07, 0.28, E.outCubic]]);
  const up = t > c.lift ? cy - 1016 : 0, k = 1 - 0.9 * E.outCubic(inv(c.stuck - 0.12, c.stuck, t)), grabbed = t > c.grab;
  const f0 = { ...FACES.annoyed, lookX: -0.9, lookY: -0.1, mouth: 'grimace', mouthOpen: 1, blink: 0.35, browTilt: -0.9, browY: -0.1 };
  let f = lerpFace(f0, { ...FACES.startled, lookX: 0.95, lookY: 0.1, eyeOpen: 1.35, mouthOpen: 0.7 }, ramp(t, c.grab - 0.1, c.grab + 0.04));
  f = lerpFace(f, { ...FACES.worried, lookX: 0.8, lookY: -1, browTilt: 1.2, mouth: 'wavy', mouthOpen: 0.6 }, ramp(t, c.lift + 0.05, c.lift + 0.22));
  const P = fcPose(); fcTry(P, 'R', 'M', k);
  const R = fcPlace(t, { cam, dy: 60, S: { face: f, hrot: lerp(-0.1, 0.12, ramp(t, c.grab - 0.1, c.grab + 0.08)), hdx: 2 * Math.sin(t * 47) * k, sweat: k, lean: -0.02 }, P, V: fcTied(cam, { yaw: -0.1, dy: 14 * ramp(t, c.lift, c.lift + 0.3) }),
    tremble: { R: k, M: 0.5 * k, L: 0.5 * k }, faces: { I: FC_FACES.caught, M: FC_FACES.offended, R: k > 0.4 ? FC_FACES.strain : FC_FACES.dizzy, L: FC_FACES.caught }, jig: 0.8 * fcBump(t, c.lift - 0.02, 0.3),
    claw: { x: 806, y: cy, open, split: true, s: 0.95 },
    between: () => { fcDoc(286, 1392, 0.62, { t, mood: 'calm', blink: 1, hL: [-46, -44], hR: [46, -44], headRot: 0.1 }); },
    mid: () => { applyCam(cam); actor(() => fcPlush(ctx, 'bear', 806, 1148 + up, 0.92, 0.05 + 0.08 * Math.sin(t * 8) * (grabbed ? 1 : 0), { col: '#FF6FB0', mouth: 'smile', wide: grabbed })); actor(() => fcClaw(ctx, 806, cy, 0.95, open, { front: true })); } });
  return { glow: 0.8, focus: [540, 860] };
};

// ---------------------------------------------------------------- his own view of the hand: the elevator round the ring and middle fingertips
// o: {t, view (fcSolo), lift (cm-ish: + up), carK 0..1 (it has arrived), carY (px it still has to fall), faces, look, up, dn, btnUp, btnDn, sx, sy, tilt, lamp, hue, pan}
function fcElev(o) {
  const t = o.t;
  fcPov(t, { hue: o.hue || 'warm', x: o.pan || 0, y: 30 });
  const V = fcSolo(o.view), P2 = bwProj(V, 0); BWK.L = 22;
  const l = o.lift || 0, up = Math.max(0, l), dn = Math.max(0, -l), P = o.P || fcPose();
  if (!o.P) for (const k of ['M', 'R']) P.b[k] = fcMix3(fcMix3(FC_P.straight, FC_P.high, up), FC_P.low, dn);
  P.lean.M = lerp(P.lean.M, 0.05, o.squash || 0); P.lean.R = lerp(P.lean.R, 0.0, o.squash || 0);
  const G = fcGeo({ ...P, t, thumb: 0, tremble: o.tremble });
  const a = P2.ph(fcNailCen(G, 'M')), b = P2.ph(fcNailCen(G, 'R')), px = o.view.px, w = px * 4.7, h = px * 3.15, x = (a[0] + b[0]) / 2 + px * 0.28, y = (a[1] + b[1]) / 2 + px * 1.45;
  screenSpace();
  if (o.car !== false) {
    fcShaft(x, w + px * 1.7, -60, 1500, o.shaft === undefined ? 1 : o.shaft);
    fcCar(x, y + (o.carY || 0), w, h, { sign: o.sign || 'SHARED', signCol: o.signCol, up: o.up, dn: o.dn, btnUp: o.btnUp, btnDn: o.btnDn, sx: o.sx, sy: o.sy, tilt: o.tilt, lamp: o.lamp, t });
  }
  if (o.behind) o.behind(P2, G);
  actor(() => fcDraw(ctx, P2, G, { t, faces: o.faces, look: typeof o.look === 'function' ? o.look(P2, G) : o.look }));
  return { P2, G, a, b, x, y, w, h };
}
const FC_V0 = { aim: [0.05, 16.6, 0], at: [520, 846], yaw: 0, pitch: -0.66, px: 82 };
SC.share = (lt, t) => {
  const c = cu(), arr = inv(c.car, c.ding, t), carY = -1050 * (1 - E.outCubic(arr)) + (t > c.ding ? 26 * Math.exp(-9 * (t - c.ding)) * Math.cos((t - c.ding) * 32) : 0), in_ = t > c.ding - 0.02, F = FC_FACES, side = t > c.elev + 0.42;
  const R = fcElev({ t, view: fcSoloMix({ ...FC_V0, px: 74, yaw: 0.14 }, { ...FC_V0, px: 80 }, E.outCubic(lt / 1.2)), carY, lamp: in_ ? (t < c.ding + 0.08 ? 0.5 : 1) : 0.2, up: in_ && t < c.elev_end ? 1 : 0, dn: in_ && t < c.elev_end ? 1 : 0, lift: 0.06 * Math.sin(t * 5) - 0.12 * fcBump(t, c.ding, 0.22), hue: 'warm', pan: 40 - 26 * lt, squash: in_ ? 1 : 0,
    tremble: { R: in_ ? 0 : 0.35, M: in_ ? 0 : 0.2 },
    faces: { I: in_ ? F.stare : F.calm, L: in_ ? F.stare : F.asleep, M: side ? F.annoyed : in_ ? F.stare : F.caught, R: side ? F.caught : in_ ? F.stare : F.strain },
    look: (P2, G) => { const m = P2.ph(fcNailCen(G, 'M')), r = P2.ph(fcNailCen(G, 'R')); return side ? { M: r, R: m, I: r, L: m } : { M: [m[0], m[1] - 600], R: [r[0], r[1] - 600], I: m, L: r }; } });
  fcBurst(218, 640, 0.62, popK(t, c.ding, c.ding + 0.62, 0.07, 0.12), 'DING!', '#FFD238', -0.14, 118);
  return { glow: 0.85, focus: [R.x, R.y - R.h / 2] };
};
SC.again = (lt, t, shot) => {
  const c = cu(), u = lt / (shot.end - shot.start), cam = { x: 488, y: 1096, zoom: 2.04 + 0.1 * u, rot: 0 };
  const k = fcK(t, [[c.try, 0.1], [c.again + 0.06, 0.9, fcSnap], [c.again + 0.34, 0.95], [c.again + 0.42, 0.1, E.outCubic], [shot.end, 0.6]]);
  const f = { ...FACES.annoyed, lookX: -0.95, lookY: -0.05, eyeOpen: 1.1, browTilt: -1, browY: 0.1, mouth: 'grimace', mouthOpen: 1, blink: 0.18 }, P = fcPose(); fcTry(P, 'R', 'M', k);
  fcPlace(t, { cam, S: { face: f, hrot: -0.12 + 0.03 * Math.sin(t * 9), hdx: 1.6 * Math.sin(t * 43), sweat: 1 }, P, V: fcTied(cam, { yaw: 0.05 }), tremble: { R: 0.9, M: 0.4, L: 0.4 }, faces: { I: FC_FACES.annoyed, M: FC_FACES.offended, R: FC_FACES.strain, L: FC_FACES.caught },
    claw: { x: 700, y: 690, open: 0.6, sway: 0.08 * Math.sin(t * 2) },
    behindHand: (P2, G) => { const a = P2.ph(fcNailCen(G, 'M')), b = P2.ph(fcNailCen(G, 'R')), px = FC.PX * cam.zoom; fcCar((a[0] + b[0]) / 2 + 4, Math.max(a[1], b[1]) + px * 1.9, px * 5.0, px * 4.3, { sign: 'SHARED', up: 1, t, lamp: 0.9 }); } });
  return { glow: 0.8, focus: [540, 880] };
};
// a fat arrow (screen space), up (dir -1) or down (1), k 0..1
function fcBig(x, y, s, dir, k, col, t) {
  if (k <= 0.01) return; const e = E.outBack(clamp(k), 2.2) * s; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(x, y + dir * 12 * Math.sin(t * 12)); ctx.scale(e, -dir * -1 * e);
  const p = (g) => { ctx.beginPath(); ctx.moveTo(0, 92 + g * 1.5); ctx.lineTo(-74 - g * 1.7, 4 - g * 0.4); ctx.lineTo(-32 - g, 4 - g * 0.4); ctx.lineTo(-32 - g, -78 - g); ctx.lineTo(32 + g, -78 - g); ctx.lineTo(32 + g, 4 - g * 0.4); ctx.lineTo(74 + g * 1.7, 4 - g * 0.4); ctx.closePath(); };
  ctx.lineJoin = 'round'; p(10); ctx.fillStyle = '#141028'; ctx.fill(); p(0); ctx.fillStyle = col; ctx.fill(); paint(() => { ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(-22, -66, 12, 62); }); ctx.restore();
}
SC.up = (lt, t, shot) => {
  const c = cu(), F = FC_FACES, on = t > c.press_up ? 1 : 0, reach = ramp(t, c.ring2, c.press_up, E.inOutCubic), push = on ? Math.exp(-5 * (t - c.press_up)) : 0, z = 1 + 0.05 * clamp(lt / 1.2), up = on ? 26 * E.outCubic(inv(c.press_up + 0.06, c.press_up + 0.4, t)) : 0;
  darkBg('#5A1030', '#2A0820'); screenSpace();
  fcCar(540, 2080, 1130 * z, 1770 * z, { sign: '', panel: false, lamp: 0.4, t, sy: on ? 6 * Math.sin(t * 60) * push : 0 });
  if (on) paint(() => { for (let i = 0; i < 2; i++) { const u = ((t - c.press_up) * 1.5 + i / 2) % 1, y = lerp(150, 1700, u), g = ctx.createLinearGradient(0, y - 130, 0, y + 130); g.addColorStop(0, 'rgba(255,235,170,0)'); g.addColorStop(0.5, 'rgba(255,235,170,0.28)'); g.addColorStop(1, 'rgba(255,235,170,0)'); ctx.fillStyle = g; ctx.fillRect(0, y - 130, W, 260); } });
  const px = 846, py = 636; fcPanel(px, py + 74, 1.0, on, 0, push);
  const P = fcPose(); P.lean.M = 0.05; P.lean.R = lerp(0.02, 0.135, reach); P.b.M = [0.02, 0.05, 0.02]; P.b.R = [0.02 - 0.05 * reach, 0.05, 0.02 + 0.06 * push];
  const V = fcSolo({ aim: [-0.15, 16.6, 0], at: [500, 1050 - up], yaw: 0, pitch: -0.06, px: 160 * z }), P2 = bwProj(V, 0); BWK.L = 22; const G = fcGeo({ ...P, t, thumb: 0, tremble: { R: 0.1 } });
  actor(() => fcDraw(ctx, P2, G, { t, faces: { M: on ? F.offended : F.annoyed, R: on ? F.eager : F.determined, I: F.stare, L: F.stare }, look: { M: [900, 800], R: [px, py - 200] } }));
  fcFloor(400, 530, 0.94, on && t > c.press_up + 0.3 ? '2' : '1', on, t);
  if (on) fcSpark(px, py, 130, inv(c.press_up, c.press_up + 0.45, t), '#FFF3B0', 0.4);
  return { glow: 0.85, focus: [600, 780] };
};
SC.down = (lt, t, shot) => {
  const c = cu(), F = FC_FACES, on = t > c.press_dn, war = t > c.press_dn && t < c.dead, dead = t >= c.dead, w0 = inv(c.press_dn, c.dead, t), fr = 11 + 26 * w0;
  const l = war ? Math.sin((t - c.press_dn) * fr + 3.3) * lerp(0.42, 0.3, w0) : dead ? -0.1 * Math.exp(-8 * (t - c.dead)) * Math.cos((t - c.dead) * 40) : 0.16;
  const R = fcElev({ t, view: fcSoloMix({ ...FC_V0, px: 86, yaw: -0.36, pitch: -0.62 }, { ...FC_V0, px: 90, yaw: -0.26, pitch: -0.62 }, lt / 2.2), lift: l, sign: dead ? 'STUCK' : 'SHARED', signCol: dead ? '#FF5A6E' : null, up: dead ? 0 : war ? (l > 0 ? 1 : 0.15) : 1, dn: dead ? 0 : war ? (l < 0 ? 1 : 0.15) : on ? 1 : 0, btnUp: dead ? 0 : 1, btnDn: on && !dead ? 1 : 0, sx: war ? 7 * Math.sin(t * 91) * w0 : 0, tilt: war ? 0.035 * Math.sin(t * 57) * (0.4 + w0) : dead ? 0.03 : 0, lamp: dead ? (t < c.dead + 0.3 ? (Math.floor(t * 30) % 3 ? 0.15 : 0.9) : 0.35) : 1, hue: 'warm', pan: 20, squash: 1,
    faces: { I: war || dead ? F.stare : F.calm, L: war || dead ? F.stare : F.calm, M: dead ? F.dizzy : on ? (war ? F.strain : F.eager) : F.determined, R: dead ? F.dizzy : war ? F.strain : F.eager }, look: (P2, G) => { const m = P2.ph(fcNailCen(G, 'M')), r = P2.ph(fcNailCen(G, 'R')); return { M: on ? null : [r[0] + 200, r[1]], R: null, I: m, L: r }; } });
  fcBig(Math.min(900, R.x + R.w * 0.5 + 106), 690, 0.9, -1, popK(t, shot.start - 1, c.dead, 0.05, 0.1), '#FFD238', t);
  fcBig(Math.max(176, R.x - R.w * 0.5 - 106), 650, 0.9, 1, popK(t, c.press_dn - 0.03, c.dead, 0.09, 0.1), '#59DCFF', t);
  if (dead) { fcPuff(R.x - R.w * 0.5, R.y - R.h * 0.98, 96, inv(c.dead, c.dead + 0.72, t)); fcPuff(R.x + R.w * 0.5, R.y - R.h * 0.94, 84, inv(c.dead + 0.07, c.dead + 0.8, t)); }
  return { glow: 0.85, focus: [R.x, R.y - R.h / 2] };
};
// inside the elevator with the two of them: nobody looks at anybody
function fcRide(t, shot) {
  const c = cu(), F = FC_FACES, lt = t - c.cut_two, dir = t < c.arrive ? -1 : 0, fl = t < c.cut_two + 0.36 ? '3' : t < c.cut_two + 0.8 ? '2' : '1';
  darkBg('#5A1030', '#2A0820'); screenSpace();
  const jolt = 16 * Math.exp(-6 * lt) * Math.cos(lt * 26) + (t > c.arrive ? 15 * Math.exp(-9 * (t - c.arrive)) * Math.sin((t - c.arrive) * 34) : 0), zoom = 1 + 0.05 * E.inOutSine(clamp(lt / 1.3));
  fcCar(540, 2080, 1130 * zoom, 1770 * zoom, { sign: '', btnDn: dir ? 1 : 0, btnUp: 0, lamp: 0.4, t });
  paint(() => { for (let i = 0; i < 3; i++) { const u = ((lt * 0.95 + i / 3) % 1 + 1) % 1, y = lerp(1700, 150, u); if (!dir) break; const g = ctx.createLinearGradient(0, y - 130, 0, y + 130); g.addColorStop(0, 'rgba(255,235,170,0)'); g.addColorStop(0.5, 'rgba(255,235,170,0.30)'); g.addColorStop(1, 'rgba(255,235,170,0)'); ctx.fillStyle = g; ctx.fillRect(0, y - 130, W, 260); } });   // the floors go by
  const P = fcPose(); P.lean.M = 0.035; P.lean.R = 0.02; P.b.M = [0.02, 0.05, 0.02]; P.b.R = [0.02, 0.05, 0.02];
  const V = fcSolo({ aim: [-0.15, 16.6, 0], at: [540, 1062 + jolt], yaw: 0, pitch: -0.06, px: 182 * zoom }), P2 = bwProj(V, 0); BWK.L = 22; const G = fcGeo({ ...P, t, thumb: 0 });
  const peek = t > c.cut_two + 0.62 && t < c.cut_two + 0.98, back = t > c.cut_two + 0.76 && t < c.cut_two + 0.98;
  const M = { ...F.annoyed, blink: fcBlink(t, 2.4, 0.35), brow: 0.1, skew: peek ? 0.8 : 0 }, R = { ...F.calm, lid: 0.25, mouth: 'o', mo: 0.2 + 0.25 * Math.abs(Math.sin(t * 7)), brow: 0.7, blink: fcBlink(t, 2.0, 0.8) };
  actor(() => fcDraw(ctx, P2, G, { t, faces: { M, R, I: F.stare, L: F.stare }, look: { M: peek ? [1400, 760] : [100, 300], R: back ? [-400, 760] : [1000, 300] } }));
  fcFloor(540, 530, 1.08, fl, dir, t);
  const m = P2.ph(fcNailCen(G, 'R')); for (let i = 0; i < 2; i++) { const u = (lt * 0.8 + 0.25 + i * 0.5) % 1, a = Math.sin(Math.PI * u); if (a > 0.08 && lt > 0.1) fcNote(m[0] + 120 + 30 * Math.sin(u * 6 + i), m[1] - 40 - 230 * u, 1.9 * a, i % 2 ? '#FFE27A' : '#8DF3FF'); }
  return { glow: 0.85, focus: [540, 780] };
}
SC.together = (lt, t, shot) => {
  if (t >= cu().cut_two) return fcRide(t, shot);
  const c = cu(), F = FC_FACES, D = shot.end - shot.start, l = fcK(t, [[c.go_up, -0.35], [c.go_up + 0.52, 0.62, E.inOutCubic], [c.go_dn, 0.62], [c.go_dn + 0.5, -0.45, E.inOutCubic], [c.go_up2, -0.45], [c.go_up2 + 0.5, 0.6, E.inOutCubic]]);
  const mv = (a) => t > a && t < a + 0.5, U = mv(c.go_up) || mv(c.go_up2), N = mv(c.go_dn), wh = t > c.go_dn;
  const R = fcElev({ t, view: fcSoloMix({ ...FC_V0, at: [520, 890], px: 72, yaw: 0.16 }, { ...FC_V0, at: [520, 880], px: 78, yaw: 0.1 }, E.inOutSine(lt / 0.85)), lift: l, up: U ? 1 : 0.1, dn: N ? 1 : 0.1, hue: 'warm', pan: 30 - 22 * lt, squash: 1,
    faces: { I: F.stare, L: F.stare, M: { ...F.annoyed, blink: fcBlink(t, 2.2, 0.1) }, R: { ...(wh ? { ...F.calm, mouth: 'o', mo: 0.25, brow: 0.6 } : F.annoyed), blink: fcBlink(t, 2.2, 0.55) } },
    look: (P2, G) => { const m = P2.ph(fcNailCen(G, 'M')), r = P2.ph(fcNailCen(G, 'R')); return { M: [m[0] - 400, m[1] - 60], R: [r[0] + 400, r[1] - 60], I: m, L: r }; } });
  for (let i = 0; i < 3; i++) { const u = ((t - c.go_up) * 0.62 + i / 3) % 1; if (t > c.go_up && u > 0) { const x = R.x + R.w * 0.62 + 34 * Math.sin(u * 6 + i), y = R.y - R.h * 0.5 - 300 * u, a = Math.sin(Math.PI * u); if (a > 0.05) fcNote(clamp(x, 120, 930), y, 1.7 * a, i % 2 ? '#FFE27A' : '#8DF3FF'); } }
  return { glow: 0.85, focus: [R.x, R.y - R.h / 2] };
};
function fcNote(x, y, s, col) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(x, y); ctx.scale(s, s); for (const [cc, g] of [['#141028', 7], [col, 0]]) { ellipse(ctx, -14, 26, 15 + g, 11 + g, cc, -0.4); line(ctx, -2, 24, -2, -34, 7 + g * 1.4, cc); poly(ctx, [[-2, -34], [24, -22], [22, -6]], 8 + g * 1.4, cc); } ctx.restore(); }

// ---------------------------------------------------------------- the pointer's private elevator, and the lucky pair
SC.pointer = (lt, t) => {
  const c = cu(), F = FC_FACES, s = clamp(fcSnap((t - c.shades) / 0.2), 0, 1.1), wk = t > c.pointer_end - 0.02 ? 1 : 0;
  fcPov(t, { hue: 'pink', x: 60 - 50 * lt, y: 30 }); const V = fcSolo({ aim: [2.35, 16.7, 0], at: [500, 830], yaw: -0.12, pitch: -0.42, px: 130 + 10 * lt }), P2 = bwProj(V, 0); BWK.L = 22;
  const P = fcPose(); P.b.I = [-0.02 - 0.08 * fcBump(t, c.shades, 0.3), 0.06, 0.02]; const G = fcGeo({ ...P, t, thumb: 0 }); screenSpace();
  actor(() => fcDraw(ctx, P2, G, { t, faces: { I: { ...F.cool, shades: 1, flip: s, lid: 0.12, wink: wk, mo: 0.9 }, M: F.annoyed, R: F.annoyed, L: F.asleep }, look: { M: [300, 800], R: [300, 800] } }));
  const n = P2.ph(fcNailCen(G, 'I')); fcSpark(n[0] + 60, n[1] - 110, 150, inv(c.shades + 0.02, c.shades + 0.5, t), '#FFFFFF', 0.2);
  return { glow: 0.85, focus: [n[0], n[1]] };
};
function fcVip(t, o) {
  fcPov(t, { hue: 'pink', x: o.pan || 0, y: 30 }); const V = fcSolo(o.view), P2 = bwProj(V, 0); BWK.L = 22; const G = fcGeo({ ...o.P, t, thumb: 0 }), px = o.view.px;
  const rest = fcGeo({ ...fcPose(), t }), i0 = P2.ph(fcNailCen(G, 'I')), i1 = P2.ph(fcNailCen(rest, 'I')), a = P2.ph(fcNailCen(rest, 'M')), b = P2.ph(fcNailCen(rest, 'R')); screenSpace();
  const sx = (a[0] + b[0]) / 2 + px * 0.28 + px * 0.35, sy = (a[1] + b[1]) / 2 + px * 1.45, w = px * 4.7;
  if (o.shared !== false) { fcShaft(sx, w + px * 1.7, -60, 1500, 1); fcCar(sx, sy, w, px * 3.15, { sign: 'SHARED', lamp: 0.35, t }); }
  const vx = i1[0] - px * 0.5, vy = i0[1] + px * 1.5; fcShaft(vx, px * 4.4, -60, 1500, 1, '#FF9AD6'); fcCar(vx, vy, px * 3.2, px * 3.4, { sign: 'PRIVATE', vip: true, dn: o.dn || 0, up: o.up || 0, lamp: 1, t });
  if (o.mid) o.mid(P2, G, vx, vy, px);
  actor(() => fcDraw(ctx, P2, G, { t, faces: o.faces, look: o.look ? o.look(P2, G) : null }));
  if (o.front) o.front(P2, G, vx, vy, px);
  return { P2, G, vx, vy, px };
}
SC.private = (lt, t, shot) => {
  const c = cu(), F = FC_FACES, dn = E.inOutCubic(inv(c.vip_dn, c.vip_dn + 0.62, t)), P = fcPose(); P.b.I = fcMix3(FC_P.straight, FC_P.low, dn * 0.9);
  const R = fcVip(t, { P, dn: t > c.vip_dn ? 1 : 0, pan: -10 - 20 * lt, view: fcSoloMix({ aim: [2.2, 16.0, 0], at: [520, 846], yaw: -0.1, pitch: -0.6, px: 92 }, { aim: [2.2, 15.7, 0], at: [520, 846], yaw: -0.04, pitch: -0.6, px: 97 }, lt / 1.36),
    faces: { I: { ...F.cool, shades: 1 }, M: F.offended, R: F.stare, L: F.calm }, look: (P2, G) => { const i = P2.ph(fcNailCen(G, 'I')); return { M: i, R: i, L: i }; },
    front: (P2, G, x, y, px) => { fcRope(x - px * 2.0, x + px * 1.9, 1190, px * 2.6, E.inOutCubic(inv(c.vip, c.vip + 0.4, t)), t); } });
  return { glow: 0.85, focus: [R.vx, R.vy - 150] };
};
SC.lucky = (lt, t, shot) => {
  const c = cu(), F = FC_FACES, dk = E.inOutCubic(inv(c.duck, c.duck + 0.3, t)), st = fcK(t, [[c.step - 0.06, 0], [c.step + 0.34, 1, fcSnap]]), P = fcPose();
  P.b.I = fcMix3(FC_P.straight, FC_P.low, dk * 0.85); fcCross(P, 'M', 'I', st); if (st < 0.6) P.b.I = fcMix3(P.b.I, FC_P.low, dk * 0.5 * (1 - st));
  const R = fcVip(t, { P, shared: false, dn: t > c.duck && t < c.step ? 1 : 0, pan: 30 - 24 * lt, view: fcSoloMix({ aim: [1.5, 15.2, 0], at: [540, 880], yaw: 0.12, pitch: -0.5, px: 108 }, { aim: [1.8, 14.9, 0], at: [540, 870], yaw: -0.02, pitch: -0.3, px: 118 }, E.inOutSine(lt / 1.7)),
    faces: { I: { ...F.cool, shades: 1 }, M: st > 0.9 ? F.proud : st > 0.05 ? F.eager : F.determined, R: F.stare, L: F.calm }, look: (P2, G) => { const i = P2.ph(fcNailCen(G, 'I')), m = P2.ph(fcNailCen(G, 'M')); return { M: i, R: m, L: m }; } });
  return { glow: 0.85, focus: [540, 800] };
};
SC.easy = (lt, t) => {
  const c = cu(), pop = ramp(t, c.snap2 - 0.05, c.snap2 + 0.12, fcSnap), look = ramp(t, c.easy_end - 0.06, c.easy_end + 0.08), cam = { x: 468, y: 1094 + 10 * pop, zoom: 2.4, rot: 0 };
  const f = lerpFace({ ...FACES.grin, lookX: -0.3, lookY: -0.2, eyeOpen: 1.15, browY: 1.0, mouthOpen: 1 }, { ...FACES.confused, lookX: 0.7, lookY: 1, eyeOpen: 1.2 }, look);
  const R = fcPlace(t, { cam, S: { face: f, hrot: lerp(0.07 * Math.sin(t * 7), 0.1, look), hdy: -7 * pop * (1 - look) }, P: fcLuckyPose(1), V: fcTied(cam, { yaw: -0.08, dy: -16 * pop }), faces: { ...FC_LUCKY_FACES, I: { ...FC_FACES.cool, shades: 1 }, M: FC_FACES.grin }, jig: 0.7 * look * Math.abs(Math.sin(t * 24)),
    before: (cm) => { fcRays(540, 900, ramp(t, c.snap2 - 0.1, c.snap2 + 0.16), t); applyCam(cm); } });
  const M = R.P2.ph(fcPt(R.G, 'M', 1, 0.3, 1)); fcSpark(M[0], M[1], 250, inv(c.snap2, c.snap2 + 0.7, t), '#FFF3B0', 0.5); fcSpark(M[0], M[1], 180, inv(c.snap2 + 0.12, c.snap2 + 0.8, t), '#9FF6FF', 1.6);
  return { glow: 0.8, focus: [540, 860] };
};

// ---------------------------------------------------------------- the doctor
const FC_DOC = [652, 1404];
const fcGap = (p) => p[2] < 1400 && Math.abs(p[1] - FC_DOC[0] - 10) < 104;        // the toys he pushed aside
SC.doctor = (lt, t, shot) => {
  const c = cu(), u = E.inOutSine(lt / (shot.end - shot.start)), cam = { x: lerp(516, 508, u), y: lerp(1156, 1148, u), zoom: lerp(1.78, 1.92, u), rot: 0 }, e = fcK(t, [[c.pop, 0], [c.pop + 0.26, 1, (x) => E.outBack(clamp(x), 2.6)]]), ln = ramp(t, c.really - 0.12, c.really + 0.14, fcSnap), ck = ramp(t, c.cross2 + 0.05, c.cross2 + 0.25, fcSnap);
  let f = lerpFace({ ...FACES.startled, lookX: 0.6, lookY: 0.9 }, { ...FACES.confused, lookX: 0.2, lookY: 0.9, browY: 0.9 }, ramp(t, c.really, c.really + 0.2)); f = lerpFace(f, { ...FACES.nervous, lookX: -0.8, lookY: 0.1, mouthOpen: 0.7 }, ramp(t, c.lucky2, c.lucky2 + 0.2));
  const lens = [420, 1078], loc = (x, y) => [(x - FC_DOC[0]) / 0.78, (y - FC_DOC[1]) / 0.78], L1 = loc(lens[0], lens[1]), lx = lerp(-70, L1[0], ln), ly = lerp(-130, L1[1], ln);
  fcPlace(t, { cam, S: { face: f, hrot: 0.06, hdy: -10 * fcBump(t, c.pop, 0.3) }, P: fcLuckyPose(1), V: fcTied(cam, { yaw: -0.05 }), tremble: { M: 0.1, I: 0.1 }, faces: { ...FC_LUCKY_FACES, I: { ...FC_FACES.cool, shades: 1 }, M: t > c.tick ? FC_FACES.proud : FC_FACES.stare }, look: { M: [900, 900] }, jig: fcBump(t, c.pop, 0.35), hideFront: fcGap,
    mid: (cm, hero, P2, G) => {
      fcDoc(FC_DOC[0], FC_DOC[1] + 260 * (1 - e), 0.78, { t, mood: t > c.tick ? 'proud' : ln > 0.5 ? 'focus' : 'smirk', look: [-0.9, -0.9], headRot: -0.12 * ln, hL: [lx + 46, ly + 134], hR: [lerp(46, 84, ck), lerp(-44, -140, ck)],
        held: (cc) => { if (ck > 0.02) fcClipboard(cc, 96, -188, 0.92 * ck, 0.12, inv(c.tick, c.tick + 0.16, t)); } });
      if (ln > 0.02) actor(() => { const r = 80 * ln, w0 = [FC_DOC[0] + (lx) * 0.78, FC_DOC[1] + ly * 0.78]; fcLens(ctx, w0[0], w0[1], r, -0.3, (c3) => {
        c3.fillStyle = '#4A24B4'; c3.fillRect(w0[0] - r * 1.2, w0[1] - r * 1.2, r * 2.4, r * 2.4);
        const qa = P2.ph(fcNailCen(G, 'M')), qb = P2.ph(fcNailCen(G, 'I')), q = [(qa[0] + qb[0]) / 2 + 4, (qa[1] + qb[1]) / 2 + 34], z = 1.34, V2 = fcTied(cm, { yaw: -0.05 }), sc = toScreen(cm, w0[0], w0[1]); V2.f *= z; V2.cx = sc[0] + (V2.cx - q[0]) * z; V2.cy = sc[1] + (V2.cy - q[1]) * z;
        c3.save(); c3.setTransform(1, 0, 0, 1, 0, 0); fcDraw(c3, bwProj(V2, 0), G, { t, cut: true, edge: 6, noArm: true, faces: { ...FC_LUCKY_FACES, I: { ...FC_FACES.cool, shades: 1 }, M: t > c.tick ? FC_FACES.proud : FC_FACES.stare } }); c3.restore(); }); circle(ctx, FC_DOC[0] + (lx + 46) * 0.78, FC_DOC[1] + (ly + 134) * 0.78, 14, PBR.paw); });
    },
    after: (cm) => { for (let i = 0; i < 4; i++) { const q = t - c.pop - 0.02 * i; if (q > 0 && q < 0.95) fcPlush(ctx, ['duck', 'heart', 'ball', 'star'][i], FC_DOC[0] + [-60, 70, -130, 130][i] * q * 1.7, FC_DOC[1] - 150 - (560 + 70 * i) * q + 1250 * q * q, 0.62, q * [6, -7, 8, -5][i], { col: ['#FFD02E', '#FF6B6B', '#35C9F5', '#A876FF'][i], wide: true }); } } });
  return { glow: 0.8, focus: [540, 900] };
};
// his arm as glass: from the hand down to the elbow
function fcArmShot(t, o) {
  fcPov(t, { hue: 'blue', x: o.pan || 0, y: o.povY || -60, pile: -0.4 }); BWK.L = o.L || 25; const V = fcSolo(o.view), P2 = bwProj(V, 0), G = fcGeo({ ...o.P, t }); screenSpace();
  const el = P2.pa([0, -BWK.L * 0.985, -0.2]), px = o.view.px, sh = [el[0] + px * 9.5, el[1] - px * 14.5];          // the upper arm, off toward his shoulder
  const up = (u) => [lerp(el[0], sh[0], u), lerp(el[1], sh[1], u)], hem = up(0.6);
  actor(() => { line(ctx, el[0], el[1], up(0.75)[0], up(0.75)[1], px * 6.4, FKC.arm); circle(ctx, el[0], el[1], px * 3.6, FKC.arm); });
  actor(() => fcDraw(ctx, P2, G, { t, faces: o.faces, look: o.look }));
  let res = {};
  if (o.glass > 0.01) res = fcInside(ctx, P2, G, { k: o.glass, pulse: o.pulse, dir: o.dir, fire: o.fire, lit: o.lit, t,
    extra: (x, col) => { line(x, el[0], el[1], up(0.75)[0], up(0.75)[1], px * 6.4, col); circle(x, el[0], el[1], px * 3.6, col); },
    under: (k) => paint(() => { const q = up(0.78), n = [0.84, 0.55]; for (const [cc, g] of [[rgba('#5A2F58', 0.55 * k), 0.3], [rgba(FCC.bone, k), 0]]) { line(ctx, el[0] + px * 0.7, el[1] - px * 0.3, q[0], q[1], px * (1.6 + g), cc); circle(ctx, el[0] + n[0] * px * 1.1, el[1] + n[1] * px * 1.0, px * (1.15 + g / 2), cc); circle(ctx, el[0] - px * 1.0, el[1] + px * 0.1, px * (1.15 + g / 2), cc); } }) }) || {};
  // the spot: where the nerve runs behind the bump of the elbow
  const S = [el[0] + px * 1.55, el[1] + px * 2.15];
  if (o.glass > 0.01) { const N = P2.pa(fcNervePts(BWK.L)[0]), Q = []; for (let i = 0; i <= 12; i++) { const u = i / 12, a = 1 - u, p3 = [lerp(el[0], sh[0], 0.55), lerp(el[1], sh[1], 0.55) + px * 2.4]; Q.push([a * a * N[0] + 2 * a * u * (S[0] + px * 0.4) + u * u * p3[0], a * a * N[1] + 2 * a * u * (S[1] + px * 1.6) + u * u * p3[1]]); } paint(() => { poly(ctx, Q, px * 0.4, rgba('#5A3A08', 0.75 * o.glass)); poly(ctx, Q, px * 0.23, rgba(mixH('#D9A520', FCC.nerve, 0.4 + 0.6 * (o.lit || 0)), o.glass)); }); if (o.lit > 0.02) { gctx.save(); gctx.setTransform(0.5, 0, 0, 0.5, 0, 0); poly(gctx, Q, px * 0.6, rgba(FCC.nerve, 0.4 * o.lit)); gctx.restore(); } }
  fcSleeve(hem, up(4), px * 7.4, px * 14);
  return { ...res, el, sh, S, P2, G, px };
}
const FC_ARM = { aim: [0, -16.7, -0.2], at: [662, 1064], yaw: 0, pitch: 0, px: 27.5, roll: -0.6 };       // the whole bent arm: the crossed hand top left, the elbow low
const fcNerveTag = (R, k) => { const d = (v) => Math.hypot(v[0] - 700, v[1] - 800), q = (R.arm || [R.el]).reduce((m, v) => (d(v) < d(m) ? v : m)); fcTag('ULNAR NERVE', 730, 560, k, '#FFE14A', [q[0] + 4, q[1]], 60); };
SC.nerve = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, u = E.inOutCubic(inv(0.08, D - 0.04, lt)), R = fcArmShot(t, { L: 17, view: fcSoloMix({ aim: [0.6, 9, 0], at: [500, 860], yaw: 0, pitch: 0, px: 54, roll: -0.06 }, FC_ARM, u), P: fcLuckyPose(1), faces: FC_LUCKY_FACES, glass: ramp(t, c.glass, c.glass + 0.14), pulse: 1 - 0.98 * inv(0.06, D - 0.02, lt), dir: -1, lit: 0.55, pan: 20, povY: -60 });
  fcNerveTag(R, popK(t, c.check - 0.12, shot.end + 9, 0.12, 0.1));
  return { glow: 0.85, focus: [500, 800] };
};
SC.bone = (lt, t, shot) => {
  const c = cu(), u = E.inOutSine(clamp(lt / 1.2)), R = fcArmShot(t, { L: 17, view: fcSoloMix(FC_ARM, { ...FC_ARM, at: [654, 1058], px: 29.5 }, u), P: fcLuckyPose(1), faces: FC_LUCKY_FACES, glass: 1, lit: 0.35 + 0.65 * fcBump(t, c.bonk, 0.5) + 0.2 * Math.sin(t * 9), pulse: t > c.bonk + 0.03 ? inv(c.bonk + 0.03, c.bonk + 0.42, t) * 0.98 : -1, pan: -20 + 40, povY: -60 });
  const wind = fcK(t, [[c.funny - 0.1, 0.1], [c.bone + 0.12, 0.8, E.inOutSine], [c.bonk - 0.12, 0.9], [c.bonk, 0, E.inCubic], [c.bonk + 0.16, 0.3, E.outCubic]]), S = R.S;
  fcNerveTag(R, popK(t, -1, c.bone - 0.02, 0.01, 0.1));
  fcRing(S[0], S[1], 58, popK(t, c.funny - 0.04, c.bonk, 0.12, 0.05), '#FF5A6E', t);
  const ds = 1.5, dp = [898, 1262], paw = [S[0] + 158 + 50 * wind, S[1] + 70 + 30 * wind], lp = [(paw[0] - dp[0]) / ds, (paw[1] - dp[1]) / ds], ha = lerp(-1.02, 0.1, wind);
  fcDoc(dp[0], dp[1], ds, { t, mood: t > c.bonk ? 'curious' : 'focus', look: t > c.bonk + 0.12 ? [-0.9, -0.9] : [-1, 0.2], headRot: -0.12 + 0.08 * wind, hL: lp, hR: [58, -52], held: (cc) => fcHammer(cc, lp[0], lp[1], 0.86, ha) });
  if (t > c.bonk) { fcBurst(360, 1010, 0.86, popK(t, c.bonk, shot.end + 1, 0.06, 0.1), 'BZZT!', '#FFC400', -0.08, 124); fcSpark(S[0], S[1], 150, inv(c.bonk, c.bonk + 0.45, t), '#FFF3B0', 0.8); }
  return { glow: 0.85, focus: [500, 820] };
};
SC.zap = (lt, t, shot) => {
  const c = cu(), s3 = fcK(t, [[c.snap3 - 0.02, 0], [c.snap3 + 0.14, 1, fcSnap]]), pu = inv(c.pulse, c.snap3 - 0.04, t), fire = Math.max(fcBump(t, c.snap3 - 0.1, 0.44), 0), P = fcPose(); const L = fcLuckyPose(1, 0); const Pm = fcPoseMix(P, L, s3);
  const R = fcArmShot(t, { view: { aim: [0.2, 9.6, 0], at: [540, 850], yaw: -0.05, pitch: 0.02, px: 57 + 7 * E.outCubic(inv(c.snap3 - 0.05, c.snap3 + 0.2, t)) }, P: Pm, faces: { I: s3 > 0.4 ? FC_FACES.caught : FC_FACES.calm, M: s3 > 0.4 ? FC_FACES.caught : FC_FACES.calm, R: FC_FACES.stare, L: FC_FACES.stare }, glass: 1 - 0.75 * ramp(t, c.snap3 + 0.16, c.snap3 + 0.36), pulse: pu < 1 ? 0.62 + 0.38 * pu : -1, lit: 0.9, fire, pan: 0, povY: -40 });
  const x = R.P2.ph(fcPt(R.G, 'M', 0, 0.98, 1)); fcSpark(x[0], x[1] - 40, 300, inv(c.snap3 + 0.02, c.snap3 + 0.5, t), '#FFF3B0', 0.3);
  return { glow: 0.85, flash: 0.22 * Math.exp(-14 * Math.max(0, t - c.snap3)) * (t > c.snap3 ? 1 : 0), focus: [540, 800] };
};
// ---------------------------------------------------------------- the button: the claw comes for HIM
function fcEndPlace(t, cam, o) {
  const c = cu(); return fcPlace(t, { cam, S: o.S, P: o.P, V: fcTied(cam, { yaw: -0.05, dy: (o.S.dy || 0) + (o.hy || 0) }), faces: o.faces, claw: o.claw, jig: o.jig, hideFront: fcGap, mid: () => { fcDoc(FC_DOC[0] + 20, FC_DOC[1] + (o.docY || 0), 0.78, { t, ...o.doc }); } });
}
SC.says = (lt, t, shot) => {
  const c = cu(), u = E.inOutSine(lt / (shot.end - shot.start)), cam = { x: 540, y: lerp(1128, 1118, u), zoom: lerp(1.6, 1.72, u), rot: 0 }, cy = fcK(t, [[c.claw2, 520], [shot.end, 700, E.inOutSine]]);
  fcEndPlace(t, cam, { S: { face: { ...FACES.calm, lookX: 0.55, lookY: 0.8, browY: 0.5, mouth: 'flat' }, hrot: 0.07 }, P: { ...fcPose({ I: FC_P.relax, M: FC_P.relax, R: FC_P.relax, L: FC_P.relax }), thumb: 0.1 }, faces: { I: FC_FACES.dizzy, M: FC_FACES.dizzy, R: FC_FACES.stare, L: FC_FACES.calm }, claw: { x: 566, y: cy, open: 1, sway: 0.03 * Math.sin(t * 4) },
    doc: { mood: t > c.says - 0.02 ? 'smirk' : 'focus', look: t > c.says - 0.1 ? [-0.8, -0.8] : [0.2, 0.9], headRot: 0.05 * Math.sin(t * 6), hL: [-34, -112 + 5 * Math.sin(t * 22)], hR: [64, -96], held: (cc) => { fcClipboard(cc, 22, -96, 1.0, -0.06, 0); }, front: (cc, hs) => { line(cc, hs[0][0] + 6, hs[0][1] - 4, hs[0][0] + 40, hs[0][1] + 40, 9, '#FFC928'); } } });
  return { glow: 0.8, focus: [560, 900] };
};
SC.phrase = (lt, t, shot) => {
  const c = cu(), u = E.inOutSine(lt / (shot.end - shot.start)), cam = { x: 548, y: lerp(1122, 1114, u), zoom: lerp(1.9, 2.0, u), rot: 0 }, n = ramp(t, c.notice, c.notice + 0.12), cy = fcK(t, [[shot.start, 716], [shot.end, 794, E.inOutSine]]);
  const f = lerpFace({ ...FACES.confused, lookX: 0.6, lookY: 0.8 }, { ...fcHope, lookX: 0, eyeOpen: 1.35 }, n);
  fcEndPlace(t, cam, { S: { face: f, hrot: 0.05 * (1 - n) }, P: fcPose({ I: FC_P.relax, M: FC_P.relax, R: FC_P.relax, L: FC_P.relax }), faces: { I: FC_FACES.calm, M: FC_FACES.eager, R: FC_FACES.asleep, L: FC_FACES.asleep }, claw: { x: 566, y: cy, open: 1, sway: 0.03 * Math.sin(t * 4) },
    doc: { mood: 'proud', look: [-0.7, -0.6], blink: 0, hL: [-60, -210 - 8 * Math.sin(t * 16)], hR: [64, -96], held: (cc) => { fcClipboard(cc, 66, -120, 0.85, 0.1, 0); } } });
  screenSpace(); const d = toScreen(cam, FC_DOC[0] + 60, FC_DOC[1] - 200), kb = popK(t, c.bubble, shot.end + 1, 0.12, 0.1);
  if (kb > 0.01) { fcBubble([], 846, 830, kb, d[0] + 4, d[1] + 2, 80, 0.05, [240, 290]); const e = E.outBack(clamp(kb), 2.2); if (e > 0.3) { BWK.L = 10; const g = fcGeo({ ...fcLuckyPose(1 - 0.12 * fcBump(t, c.crossed - 0.1, 0.24)), t: 0 }), Vb = fcSolo({ aim: [0.8, 9.2, 0], at: [846, 836], yaw: 0, pitch: 0, px: 13 * e, roll: 0.05 });
    paint(() => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(846, 830); ctx.rotate(0.05); ctx.scale(e, e); rrect(ctx, -115, -140, 230, 280, 33); ctx.clip(); ctx.setTransform(1, 0, 0, 1, 0, 0); fcDraw(ctx, bwProj(Vb, 0), g, { t, cut: true, edge: 3, faces: {} }); ctx.restore(); }); } }
  return { glow: 0.8, focus: [560, 860] };
};
SC.doit = (lt, t, shot) => {
  const c = cu(), cam = { x: 548, y: 1096 - 40 * inv(c.got + 0.05, shot.end, t), zoom: 1.62, rot: 0 }, up = E.inCubic(inv(c.got + 0.1, shot.end + 0.06, t)), dy = -190 * up, x = fcK(t, [[c.snap4 - 0.1, 0], [c.snap4 + 0.12, 1, E.inOutSine]]), closed = fcK(t, [[c.got - 0.08, 1], [c.got + 0.02, 0.42, E.outCubic]]);
  const P = fcMakeLucky(clamp(x)), f = lerpFace({ ...fcHope, eyeOpen: 1.3 }, { ...FACES.shock, mouth: 'grin', mouthOpen: 1, lookY: 0.3, lookX: 0, browY: 1.6, eyeOpen: 1.4 }, ramp(t, c.got - 0.02, c.got + 0.08)), cy = 832 + dy + 6 * fcBump(t, c.got, 0.12);
  const R = fcPlace(t, { cam, noSign: true, S: { face: f, dy, legs: true, pose: up > 0.05 ? { legL: { a: 0.16 + 0.2 * Math.sin(t * 21), b: -0.3 }, legR: { a: 0.16 - 0.2 * Math.sin(t * 21), b: 0.3 } } : null }, P, V: fcTied(cam, { yaw: -0.05, dy: dy - 14 * clamp(x) }), faces: { ...FC_LUCKY_FACES, M: FC_FACES.grin }, claw: { x: 566, y: cy, open: closed, split: true, s: 1.12 }, jig: fcBump(t, c.got + 0.08, 0.4), hideFront: fcGap,
    mid: () => { fcDoc(FC_DOC[0] + 30, FC_DOC[1], 0.78, { t, mood: t > c.got ? 'shock' : 'proud', look: [-0.5, -1], headRot: -0.12 * up, hL: [-50, -100], hR: [70, -110 - 40 * up], held: (cc) => fcClipboard(cc, 60, -120 - 20 * up, 0.85, 0.1 + 0.4 * up, 0) }); } });
  const M = R.P2.ph(fcPt(R.G, 'M', 0, 1, 1)); fcSpark(M[0], M[1], 200, inv(c.snap4 + 0.03, c.snap4 + 0.5, t), '#FFF3B0', 0.4);
  return { glow: 0.8, focus: [540, 860] };
};

// ---------------------------------------------------------------- the cover
SC.cover = (lt, t) => {
  const cam = { x: 484, y: 1046, zoom: 2.36, rot: 0 }, P = fcPose(); fcTry(P, 'R', 'M', 0.9);
  const f = { ...FACES.annoyed, lookX: -0.95, lookY: -0.1, eyeOpen: 1.15, browTilt: -1, browY: 0.1, mouth: 'grimace', mouthOpen: 1, blink: 0.1 }, V = fcTied(cam, { yaw: -0.05, dy: 74, dx: 22 }); V.f *= 1.36;
  const R = fcPlace(t, { cam, noSign: true, S: { face: f, hrot: -0.12, sweat: 1, dx: 34 }, P, V, faces: { I: FC_FACES.annoyed, M: FC_FACES.offended, R: FC_FACES.strain, L: FC_FACES.caught } });
  screenSpace(); const r = R.P2.ph(fcNailCen(R.G, 'R')), m = R.P2.ph(fcNailCen(R.G, 'M'));
  fcArc([[r[0] + 10, r[1] - r[2] * 1.7], [(r[0] + m[0]) / 2 + 26, r[1] - r[2] * 5.0], [m[0] - r[2] * 1.4, m[1] - r[2] * 1.15]], 1, FCC.nail.R, 24);
  bigWord('CROSS THESE', 560, 470, 156, '#FFFFFF', 1, -0.03); bigWord('TWO!', 806, 640, 206, '#FFD238', 1, -0.03);
  return { glow: 0.8, noCaptions: true };
};
function initScenes2() { fcInit(); }
