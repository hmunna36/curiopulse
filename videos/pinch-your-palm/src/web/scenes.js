// Can You Pinch the Skin on Your PALM? — the shots. Each SC.<id>(lt, t, shot) draws one frame (lt = seconds inside the shot, t = seconds in
// the video). Every beat comes from a cue: cu().name (timeline.json), never a typed-in time.
'use strict';
const cu = () => TLd.cues;
const cxx = (x, y, zoom) => ({ x, y, zoom, rot: 0 });
const unproj = (cam, sx, sy) => [cam.x + (sx - W / 2) / cam.zoom, cam.y + (sy - H / 2) / cam.zoom];
const ppF = (a, b) => Object.assign({}, FACES[a], b);
const ppBl = (t, w = 0.5, ph = 0) => { const u = ((t * loopW(w) / (PI * 2) + ph) % 1 + 1) % 1; return u < 0.035 ? 1 : 0; };
const PP_DAY = { ...LIGHTS.day, key: [0.46, -0.70, 0.56], rimFrom: [0.92, -0.34], rim: [1.0, 0.86, 0.55], rimAmt: 1.05, pool: 0.30 };
const PP_IN = { ...LIGHTS.inside, rim: [1.0, 0.86, 0.5], rimAmt: 1.1, pool: 0.0 };
setLights({ hook: PP_DAY, palm: PP_DAY, cant: PP_DAY, ropes: PP_IN, fist: PP_DAY, again: PP_DAY, gone: PP_DAY, spare: PP_DAY, fists: PP_DAY, loose: PP_DAY, cliff: PP_DAY, mitts: PP_DAY,
  drop: PP_DAY, hurt: PP_DAY, guess: PP_DAY, back: PP_DAY, camper: PP_DAY, needs: PP_DAY, loop: PP_DAY, cover: PP_DAY });
// his arm as a stage: the wrist at (sx, sy) on the screen, k screen px per cm
const ppSt = (cam, sx, sy, k, yaw, tilt, more) => Object.assign({ w: unproj(cam, sx, sy), u: k / cam.zoom, yaw, tilt }, more || {});
const ppP2 = (cam, S, phi) => flProj(flView(cam, S.w, S.u, S.yaw, PI / 2 + S.tilt), phi);
// a red cross that pops where the fingers slipped
function ppNo(x, y, r, k) { if (k <= 0.02) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(0.05); ctx.lineCap = 'round'; for (const [w, col] of [[0.62, '#3A0A24'], [0.40, '#FF3B4E']]) { ctx.lineWidth = r * w; ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(-r, -r); ctx.lineTo(r, r); ctx.moveTo(r, -r); ctx.lineTo(-r, r); ctx.stroke(); } ctx.restore(); }
// the fingers try for a fold and slip off, once per time in `slips`; spot = the place on the skin (screen), k px per cm
function ppTries(t, slips, spot, k, o = {}) {
  const up = o.up || 3.4, pre = 0.30; let T = [spot[0] + (o.ax || 0.6) * k, spot[1] - up * k], open = 0.9, bulge = 0, last = -9, on = 0;
  for (const s of slips) {
    if (t < s - pre) break;
    const a = ramp(t, s - pre, s - 0.17, E.inOutSine), g = ramp(t, s - 0.17, s - 0.06), z = ramp(t, s, s + 0.08, E.outCubic), y = lerp(lerp(-up, -0.16, a), -up * 0.9, z) - 0.42 * g * (1 - z);
    T = [spot[0] + lerp(o.ax || 0.6, 0, a) * k * (1 - z) + 0.5 * k * z, spot[1] + y * k]; open = lerp(lerp(0.95, 0.10, g), 0, z); bulge = 0.42 * g * (1 - ramp(t, s, s + 0.05)); on = a; last = s;
    if (t > s + 0.1) open = lerp(0, 0.9, ramp(t, s + 0.12, s + 0.24));
  }
  return { T, open, bulge, last, dt: t - last, on };
}
function ppSlipMarks(spot, k, t, slips) {
  for (const s of slips) { const u = inv(s, s + 0.24, t); if (u > 0 && u < 1) shockLines(spot[0], spot[1] - 0.2 * k, 1.5 * k, u, 9, '#FFFFFF', 4); }
}

// ---------------------------------------------------------------- the test: the skin on the back of his hand, pulled up like a tent
// tt = video seconds; negative = the Short's last half second, running into frame 0
function ppHook(tt) {
  const c = cu(), t = tt, cam = cxx(505, 946 - 6 * E.inOutSine(inv(0, 1.8, tt)), 2.16 + 0.10 * E.inOutSine(inv(0, 2.2, tt)));
  const h = Math.max(0, lerp(1.1, 4.6, ramp(tt, -0.50, 0.0, E.inOutSine)) + lerp(0, 1.5, ramp(tt, 0.02, c.back_w + 0.18, E.outBack)) + 0.10 * Math.sin(tt * loopW(9)) * clamp(tt * 3));
  ppWorld(cam, t, { sun: null });
  let f = ppF('grin', { lookX: 0.45, lookY: 0.95, mouthOpen: 0.7, browY: 0.35 }); f = lerpFace(f, ppF('grin', { lookX: 0.3, lookY: 0.85, eyeOpen: 1.12, browY: 0.45 }), ramp(tt, c.easy - 0.05, c.easy + 0.1));
  const S = ppSt(cam, 96, 1160, 60.5, 1.0, -0.02), y0 = 5.9, P0 = ppP2(cam, S, PI), top = ppOn(P0, 'back', 0.2, y0, h), op = 0, e = ramp(tt, c.easy - 0.02, c.easy + 0.14, E.outBack), gk = ramp(tt, -0.14, -0.02);
  ppHero(cam, t, { x: 352, y: 1496, s: 1.62, face: f, hrot: 0.06 + 0.012 * Math.sin(tt * loopW(2)), hdx: 6, hdy: 4, table: true,
    arm: Object.assign(S, { phi: PI, hand: PP_H.back, over: (P2, G) => {
      const R = ppTent(ctx, P2, h, t, { y0, rx: 2.0, ry: 3.1 }); ppGuys(ctx, P2, G, R, gk, t);
      const m = ppOn(P2, 'back', -2.3, 2.3, 0); ppMouse(ctx, m[0], m[1] + 6 - 26 * Math.abs(Math.sin(PI * clamp((tt - c.easy) / 0.34))) * (tt > c.easy && tt < c.easy + 0.34 ? 1 : 0), 1.3, t, { mood: e > 0.5 ? 'yay' : 'happy', look: [0.9, -0.7], armL: [lerp(-14, -30, e), lerp(22, -28, e)], armR: [lerp(30, 32, e), lerp(-10, -28, e)] });
      const l = ppOn(P2, 'back', -2.7, 8.3, 0); ppLantern(ctx, l[0], l[1] + 6, 1.5, t);
    } }), pinch: { T: [top[0], top[1] + 14], k: 41, rot: 0.62, open: op, arm: [420, -60] } });
  return {};
}
SC.hook = (lt, t) => ppHook(t);
SC.loop = (lt, t) => ppHook(t - cu().end);
// the hand turns over; the fingers slip off the palm again and again
SC.palm = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, cam = cxx(440, 918, 2.50 + 0.14 * E.inOutSine(lt / D)), k = 72, flip = snapRamp(t, c.flip, c.flip + 0.34, { pre: 0.0, ant: 0, over: 0.06 }), phi = PI * (1 - flip);
  ppWorld(cam, t, { sun: null });
  const S = ppSt(cam, 84, 1130, k, lerp(1.0, 0.84, flip), -0.02), P0 = ppP2(cam, S, 0), spot = ppOn(P0, 'palm', 0.5, 5.9, 0), tr = ppTries(t, c.slips, spot, k * 0.70);
  const s1 = ramp(t, c.slips[0], c.slips[0] + 0.12), jump = inv(c.flip, c.flip + 0.42, t), my = -330 * Math.sin(PI * jump);
  let f = ppF('grin', { lookX: 0.5, lookY: 1, mouthOpen: 0.5, browY: 0.3 }); f = lerpFace(f, ppF('confused', { lookX: 0.5, lookY: 1, browY: 0.35, eyeOpen: 1.2 }), s1); f = lerpFace(f, ppF('annoyed', { lookX: 0.5, lookY: 1, blink: 0.12, mouth: 'grimace', mouthOpen: 0.7, browY: -0.1 }), ramp(t, c.slips[1], c.slips[1] + 0.1));
  const T = t < c.slips[0] - 0.30 ? [lerp(ppOn(P0, 'palm', 0.5, 5.9, 5)[0], tr.T[0], ramp(lt, 0, 0.4)), lerp(720, tr.T[1], ramp(lt, 0, 0.4))] : tr.T;
  ppHero(cam, t, { x: 352, y: 1496, s: 1.62, face: f, hrot: 0.05, hdx: 6, hdy: 6, table: true,
    arm: Object.assign(S, { phi, hand: flMixHand(PP_H.back, PP_H.easy, clamp(flip)), over: (P2) => {
      if (flip > 0.7) { ppRing(ctx, P2, 'palm', 0.5, 5.9, 1.55, '#FFFFFF', ramp(t, c.flip + 0.30, c.flip + 0.46, E.outBack), 0.95 * (1 - ramp(t, c.slips[0], c.slips[0] + 0.1))); ppTent(ctx, P2, tr.bulge, t, { side: 'palm', x0: 0.5, y0: 5.9, rx: 0.9, ry: 1.2 });
        for (let i = 0; i < c.slips.length; i++) if (t > c.slips[i]) for (const sd of [-1, 1]) { const q = ppOn(P2, 'palm', 0.5 + 0.2 * i, 5.9 + sd * (0.55 + 0.22 * i), 0.01); paint(() => ellipse(ctx, q[0], q[1], 0.30 * k, 0.13 * k, 'rgba(238,74,74,0.40)', sd * 0.5)); } }
      const m = ppOn(P2, 'palm', 0.7, 2.0, 0), q = flip < 0.6 ? ppOn(P0, 'palm', 0.7, 2.0, 0) : m; ppMouse(ctx, q[0], q[1] + my, 1.42, t, { rot: jump < 1 ? -PI * 2 * E.inOutSine(jump) : 0, mood: t < c.slips[0] ? 'happy' : t < c.slips[1] ? 'awe' : 'flat', look: [1, lerp(-0.4, -0.2, s1)], squash: 0.9 * popK(t, c.flip + 0.40, c.flip + 0.56, 0.03, 0.1), armL: [-16, 24], armR: [20, 14], blink: ppBl(t, 0.9, 0.3) });
    } }), pinch: { T, k: k * 0.66, rot: 0.60, open: tr.open, arm: [430, -40] } });
  screenSpace(); ppSlipMarks(spot, k, t, c.slips);
  for (const s of c.slips) ppNo(spot[0], spot[1] - 26, 84, popK(t, s + 0.03, s + 0.27, 0.05, 0.05));
  return {};
};
// close on the palm: the fingers and the mouse both pull
SC.cant = (lt, t, shot) => {
  const c = cu(), cam = cxx(430, 1010, 3.1 + 0.25 * lt), k = 112, S = ppSt(cam, -40, 1020, k, 1.14, -0.02), P0 = ppP2(cam, S, 0), spot = ppOn(P0, 'palm', 0.6, 5.6, 0), pull = ramp(t, c.pull - 0.1, c.pull + 0.12), sh = 7 * pull * Math.sin(t * 95), b = 0.55 * pull + 0.05 * Math.sin(t * 60) * pull;
  ppWorld(cam, t, { sun: null });
  const T = [spot[0] + 10 + sh, spot[1] - lerp(1.2, 0.62, pull) * k + sh * 0.4];
  ppHero(cam, t, { x: 352, y: 1496, s: 1.62, face: ppF('nervous', { lookX: 0.4, lookY: 1 }), hrot: 0.04, table: true,
    arm: Object.assign(S, { phi: 0.02 * Math.sin(t * 40) * pull, hand: PP_H.easy, noThumb: true, over: (P2) => {
      ppTent(ctx, P2, b, t, { side: 'palm', x0: 0.6, y0: 5.6, rx: 1.3, ry: 1.7, p: 1.5 });
      const m = ppOn(P2, 'palm', 1.3, 3.1, 0); ppMouse(ctx, m[0] - 12 * pull + sh, m[1] + 26, 2.35, t, { mood: 'strain', lean: -0.34 * pull, armL: [64, 8], armR: [40, 20], squash: 0.1 * Math.sin(t * 50), look: [1, 0], ears: 0.2 * pull });
    } }), pinch: { T, k: k * 0.62, rot: 0.52, open: 0.10, arm: [430, -40] } });
  screenSpace(); for (let i = 0; i < 6; i++) { const a = -0.3 - i * 0.48, r0 = 190 + 26 * Math.sin(t * 40 + i), x = spot[0], y = spot[1] - 40; line(ctx, x + Math.cos(a) * r0, y + Math.sin(a) * r0 * 0.8, x + Math.cos(a) * (r0 + 66), y + Math.sin(a) * (r0 + 66) * 0.8, 10, `rgba(255,255,255,${0.85 * pull})`); }
  return {};
};
// one picture for the whole answer: the palm from its side with a striped flap in it; behind the flap, short ropes hold the skin down
const ppCompose = (a, b) => ({ x: a.x + (b.x - 540) / a.zoom, y: a.y + (b.y - 960) / a.zoom, zoom: a.zoom * b.zoom, rot: 0 });
SC.ropes = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, close = t >= c.cut_ropes, lt2 = t - c.cut_ropes, V = close ? cxx(545, 985, 1.42 + 0.07 * lt2) : cxx(540, 960, 1.0 + 0.05 * lt), cam = ppCompose(cxx(400, 1040, 2.55), V);
  const tug = ramp(t, c.tug - 0.25, c.down - 0.02, E.outCubic) * (1 - ramp(t, c.land - 0.05, c.land)), slam = popK(t, c.land - 0.04, c.land + 0.40, 0.04, 0.32), sh = tug * 6 * Math.sin(t * 92), free = ramp(t, c.land - 0.02, c.land + 0.09, E.outCubic), roll = ramp(t, shot.start - 0.02, shot.start + 0.25, E.inOutSine);
  ppWorld(cam, t, { sun: null });
  let f = ppF('nervous', { lookX: 0.5, lookY: 1, browY: 0.1 }); f = lerpFace(f, ppF('startled', { lookX: 0.5, lookY: 1, browY: 0.5 }), free);
  ppHero(cam, t, { x: 330, y: 1496, s: 1.62, face: f, hrot: 0.05 + 0.01 * Math.sin(t * 50) * tug, noHands: true, noArmsAll: true, table: true });
  applyCam(V);
  const o = { lift: tug * (1 + 0.05 * Math.sin(t * 70)), slam, glow: Math.max(0.15, tug, slam), roll, skip: (x, k) => k > 0.9 && x > 170 && x < 420 };
  const md = t < c.tug ? 'awe' : t < c.land ? 'strain' : t < c.land + 0.42 ? 'dizzy' : 'yay', mx = 318;
  o.front = () => { if (roll > 0.25) { ppuRope(mx + 78 + sh * 0.5, 1200, ppxSkin(mx + 78, o) + PPX.th - 2, 0.95, sh * 1.4, Math.max(0.2, tug)); ppMouse(ctx, mx, 1212, 1.62, t, { lamp: 0.5, mood: md, look: [0.9, -0.8], lean: -0.10 * tug, squash: 1.2 * popK(t, c.land, c.land + 0.3, 0.03, 0.2), armL: t < c.tug ? [-16, 24] : t < c.land + 0.42 ? [54, -6] : [-28, -30], armR: t < c.land + 0.42 ? [30, 4] : [28, -30], ears: -0.4 * slam }); } };
  actor(() => ppCutaway(ctx, t, o));
  const y = ppxSkin(PPX.cx, o), T = [PPX.cx + sh, y + 16 - 190 * free]; ppGloveHand(ctx, T, 62, 0.58, lerp(0.05, 0.0, free), { arm: [520, -60] });
  if (slam > 0.02) { for (let i = 0; i < 16; i++) { const r = hash(i * 3.1), u = inv(c.land, c.land + 0.5, t); circle(ctx, 130 + 830 * r, 868 + 150 * hash(i * 5.3) + 230 * u * (0.4 + hash(i * 7.7)), (5 + 5 * hash(i * 2.9)) * (1 - u) + 1.5, 'rgba(255,246,220,0.95)'); } shockLines(PPX.cx, PPX.top - 30, 150, clamp((t - c.land) / 0.26), 9, '#FFFFFF', 4); }
  screenSpace(); return {};
};
// ---------------------------------------------------------------- the back again: loose skin in soft folds; a fist pulls it flat
function ppFling(t, t0, v = 2500, g = 1500) { const d = Math.max(0, t - t0); return -(v * d - g * d * d); }
SC.fist = (lt, t, shot) => {
  const c = cu(), cam = cxx(505, 950, 1.98 + 0.06 * lt), k = 62, S = Object.assign(ppSt(cam, 116, 1120, k, 1.02, -0.02), { pitch: 0.20 }), fi = ramp(t, c.fist_w - 0.10, c.twang, E.inCubic), am = 1 - ramp(t, c.twang - 0.09, c.twang + 0.01), d = t - c.twang;
  ppWorld(cam, t, { sun: null });
  let f = ppF('calm', { lookX: 0.5, lookY: 1, mouth: 'grin', mouthOpen: 0.35 }); f = lerpFace(f, ppF('startled', { lookX: 0.45, lookY: 1, browY: 0.5 }), ramp(t, c.twang, c.twang + 0.08));
  ppHero(cam, t, { x: 362, y: 1500, s: 1.62, face: f, hrot: 0.04, hdy: 4, noArmR: true, table: true,
    arm: Object.assign(S, { phi: PI, hand: flMixHand(PP_H.back, PP_H.fist, fi), over: (P2, G) => {
      ppRumple(ctx, P2, am, t); ppKnuckles(ctx, P2, G, ramp(fi, 0.8, 1));
      const q = ppOn(P2, 'back', -0.3, 4.0, 0.4 * am), hop = d > 0 ? 88 * Math.sin(PI * clamp(d / 0.22)) : 0, l = ppOn(P2, 'back', -0.7, 7.2, 0.3 * am);
      if (d < 0.02) ppMouse(ctx, q[0], q[1] - 2, 1.42, t, { rot: -0.30, mood: 'happy', look: [0.3, -0.4], blink: 1, armL: [-24, -26], armR: [24, -26], still: true });
      else ppMouse(ctx, q[0], q[1] - hop, 1.42, t, { mood: 'uhoh', look: [0.3, 0.6], armL: [-30, -8], armR: [30, -8], squash: 0.8 * popK(d, 0.2, 0.32, 0.03, 0.08) });
      ctx.save(); ctx.translate(l[0], l[1] - hop * 1.2); ctx.rotate(0.12 * Math.sin(d * 30) * clamp(d * 9) * Math.exp(-Math.max(0, d) * 6)); ppLantern(ctx, 0, 0, 1.6, t); ctx.restore();
    } }) });
  screenSpace(); if (d > 0) { const q = ppOn(ppP2(cam, S, PI), 'back', 0, 5, 0); shockLines(q[0], q[1] + 10, 200, clamp(d / 0.24), 12, '#FFFFFF', 6); }
  return { mirror: true };
};
SC.again = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, cam = cxx(446, 916, 2.46 + 0.12 * lt / D), k = 76, S = Object.assign(ppSt(cam, 96, 1110, k, 0.98, -0.02), { pitch: 0.20 }), P0 = ppP2(cam, S, PI), spot = ppOn(P0, 'back', 0.2, 5.8, 0), tr = ppTries(t, c.slips2, spot, k * 0.7, { up: 2.5, ax: 2.4 });
  ppWorld(cam, t, { sun: null, dy: -110 });
  let f = ppF('calm', { lookX: 0.5, lookY: 1, mouth: 'flat', eyeOpen: 1.1 }); f = lerpFace(f, ppF('confused', { lookX: 0.5, lookY: 1, eyeOpen: 1.25, browY: 0.35 }), ramp(t, c.slips2[0], c.slips2[0] + 0.12)); f = lerpFace(f, ppF('startled', { lookX: 0.45, lookY: 1, browY: 0.5 }), ramp(t, c.slips2[1], c.slips2[1] + 0.1));
  ppHero(cam, t, { x: 352, y: 1496, s: 1.62, face: f, hrot: 0.05, hdx: 6, hdy: 6, table: true,
    arm: Object.assign(S, { phi: PI, hand: PP_H.fist, over: (P2, G) => { ppRumple(ctx, P2, 0, t); ppKnuckles(ctx, P2, G); ppTent(ctx, P2, tr.bulge * 0.8, t, { x0: 0.2, y0: 5.8, rx: 0.9, ry: 1.2 });
      const m = ppOn(P2, 'back', -0.9, 1.9, 0); ppMouse(ctx, m[0], m[1], 1.5, t, { mood: t < c.slips2[0] ? 'awe' : 'flat', look: [1, -0.1], blink: ppBl(t, 0.9, 0.6) }); } }), pinch: { T: tr.T, k: k * 0.64, rot: 0.60, open: tr.open, arm: [430, -40] } });
  screenSpace(); ppSlipMarks(spot, k, t, c.slips2); for (const s of c.slips2) ppNo(spot[0], spot[1] - 26, 84, popK(t, s + 0.03, s + 0.27, 0.05, 0.05));
  return { mirror: true };
};
// tight as a drum: the camper plays it with two tent pegs
SC.gone = (lt, t, shot) => {
  const c = cu(), cam = cxx(462, 912, 2.02), k = 66, S = Object.assign(ppSt(cam, 170, 1120, k, 1.02, -0.02), { pitch: 0.20 }), B = c.drums; let hl = 0, hr = 0, last = -9; B.forEach((b, i) => { const p = popK(t, b - 0.07, b + 0.05, 0.05, 0.05); if (i % 2) hr = Math.max(hr, 1 - Math.abs(t - b) / 0.12); else hl = Math.max(hl, 1 - Math.abs(t - b) / 0.12); if (t >= b) last = b; });
  ppWorld(cam, t, { sun: null, dy: 170 });
  ppHero(cam, t, { x: 352, y: 1500, s: 1.62, face: ppF('shock', { lookX: 0.5, lookY: 0.75, mouthOpen: 0.85, browY: 0.5 }), hrot: -0.03, hdy: -2 - 5 * Math.exp(-(t - last) * 20), noArmR: true, table: true,
    arm: Object.assign(S, { phi: PI, hand: PP_H.fist, over: (P2, G) => { ppRumple(ctx, P2, 0, t); ppKnuckles(ctx, P2, G); const q = ppOn(P2, 'back', -0.2, 5.4, 0), aL = [-26, lerp(-34, 34, clamp(hl))], aR = [26, lerp(-34, 34, clamp(hr))];
      const stick = (g, p, sd, a) => { line(g, p[0], p[1], p[0] + sd * 6, p[1] + lerp(-30, 26, a), 8, '#C24E12'); line(g, p[0], p[1], p[0] + sd * 6, p[1] + lerp(-30, 26, a), 4.5, '#FF7A2E'); };
      ppMouse(ctx, q[0], q[1] + 4, 1.72, t, { mood: 'yay', armL: aL, armR: aR, still: true, squash: 0.35 * Math.max(0, hl, hr), tilt: 0.12 * (clamp(hr) - clamp(hl)), item: (g, r, l) => { stick(g, r, 1, clamp(hr)); stick(g, l, -1, clamp(hl)); } }); } }) });
  screenSpace(); const q = ppOn(ppP2(cam, S, PI), 'back', 0, 5.4, 0); for (const b of B) { const u = (t - b) / 0.22; if (u > 0 && u < 1) shockLines(q[0], q[1] + 14, 150, u, 9, '#FFFFFF', 5); }
  return { mirror: true };
};
// the spare skin at work: the camper has laid a picnic on it; the hand starts to close, the skin slides to the knuckles and takes the picnic along
function ppPicnic(P2, t, u, z, o = {}) {       // u 0 = lunch, 1 = everything at the knuckles; z = the camper's scale
  const y0 = lerp(2.7, 5.2, u), y1 = lerp(7.4, 8.9, u), jig = u > 0.02 && u < 0.999 ? Math.sin(t * 47) : 0, at = ppPicnicCloth(ctx, P2, y0, y1, { ruck: u });
  const b = at(0.76, 0.40), c2 = at(0.44, 0.24), g = at(0.42, 0.74); ppBowl(ctx, b[0], b[1] + 3, z * 0.74, 0.10 * jig + 0.16 * u); ppCheese(ctx, c2[0], c2[1] - 6, z * 0.70, 0.08 * jig + 0.20 * u); ppCup(ctx, g[0], g[1] + 4, z * 0.72, -0.10 * jig + 0.22 * u);
  const e = at(0.0, 0.5), m = ppOn(P2, 'back', -0.9, lerp(1.1, 3.6, u), 0), pull = clamp(u * 6);      // it grabs the cloth and leans back
  ppMouse(ctx, m[0], m[1] + 6, z, t, { mood: u < 0.02 ? 'happy' : u < 0.25 ? 'awe' : 'strain', look: [0.9, 0.1], lean: -0.36 * pull, armL: pull > 0.3 ? [clamp((e[0] - m[0]) / z + 14, 20, 58), 26] : [-14, 22], armR: pull > 0.3 ? [clamp((e[0] - m[0]) / z - 26, 14, 44), 30] : [26, -6], blink: 0, ears: 0.2 * pull, squash: 0.08 * jig });
  if (pull > 0.5) paint(() => { for (let i = 0; i < 3; i++) line(ctx, m[0] - (26 + 22 * i) * z, m[1] + 4 - 5 * i, m[0] - (44 + 26 * i) * z, m[1] + 4 - 5 * i, 4 * z, 'rgba(255,255,255,0.8)'); });
}
SC.spare = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, cam = cxx(452, 962, 2.70 + 0.14 * lt / D), k = 92, S = Object.assign(ppSt(cam, 48, 1080, k, 0.94, -0.03), { pitch: 0.12 }), u = ramp(t, c.spare - 0.10, c.skin_end + 0.20, E.inOutSine), fi = 0.62 * u;
  ppWorld(cam, t, { sun: null, dy: -60 });
  ppHero(cam, t, { x: 356, y: 1568, s: 1.62, noArmR: true, face: lerpFace(ppF('grin', { lookX: 0.45, lookY: 1, mouthOpen: 0.4, browY: 0.3 }), ppF('startled', { lookX: 0.45, lookY: 1, browY: 0.4 }), ramp(u, 0.3, 0.6)), table: true, arm: Object.assign(S, { phi: PI, hand: flMixHand(PP_H.back, PP_H.fist, fi), over: (P2, G) => ppPicnic(P2, t, 0.86 * u, 1.95) }) });
  return { mirror: true };
};
SC.fists = (lt, t, shot) => {
  const c = cu(), cam = cxx(560, lerp(960, 690, ramp(t, c.launch + 0.06, c.launch + 0.54, E.inOutSine)), 1.46), k = 52, S = Object.assign(ppSt(cxx(560, 960, 1.46), 170, 1180, k, 1.05, -0.02), { pitch: 0.12 }), sn = ramp(t, c.launch - 0.14, c.launch, E.inCubic), fi = lerp(0.62, 1, sn), d = t - c.launch, pc = ramp(t, c.chute, c.chute + 0.15, E.outBack);
  ppWorld(cam, t, { sun: [1010, 520], dy: 70 });
  let f = ppF('startled', { lookX: 0.5, lookY: 0.9, browY: 0.3 }); f = lerpFace(f, ppF('startled', { lookX: 0.6, lookY: -1, mouthOpen: 0.7, browY: 0.5 }), ramp(d, 0.02, 0.16));
  const H0 = ppHero(cam, t, { x: 392, y: 1520, s: 1.5, face: f, noArmR: true, table: 1190, hrot: lerp(0.05, -0.14, ramp(d, 0.05, 0.35)), arm: Object.assign(S, { phi: PI, hand: flMixHand(PP_H.back, PP_H.fist, fi), over: (P2, G) => { if (d < 0) ppPicnic(P2, t, 0.86 + 0.14 * ramp(lt, 0, 0.4) , 1.12); else ppRumple(ctx, P2, 0, t); ppKnuckles(ctx, P2, G, ramp(fi, 0.85, 1)); } }) });
  screenSpace(); const P2 = H0.S.P2, q = ppOn(P2, 'back', -0.2, 5.4, 0), top = toScreen(cam, 700, 470);
  if (d >= 0) {
    const u = clamp(d / 0.44), x = lerp(q[0] - 60, top[0], E.outCubic(u)), y = lerp(q[1], top[1], E.outCubic(u)) + 60 * Math.pow(Math.max(0, d - 0.40), 2) * 9 * (1 - pc), z = lerp(1.12, 0.96, u), fly = (vx, vy, w) => [q[0] + vx * d, q[1] - vy * d + 1900 * d * d, w * d];
    { const a = fly(420, 1500, 11); ppCheese(ctx, a[0], a[1], 0.95, a[2]); const b = fly(-180, 1250, -13); ppCup(ctx, b[0], b[1], 1.0, b[2]); const g = fly(150, 1750, 6); ctx.save(); ctx.translate(g[0], g[1]); ctx.rotate(g[2]); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { ctx.fillStyle = (i + j) % 2 ? '#FFFFFF' : '#2F7BFF'; ctx.fillRect(-64 + i * 32, -44 + j * 22 + 8 * Math.sin(i * 1.4 + t * 20), 33, 23); } ctx.restore(); }
    if (pc > 0.02) ppChute(ctx, x, y - 150 * z, z * 1.15 * pc, t); if (d < 0.16) { const b = fly(-40, 2100, 9); ppBowl(ctx, b[0], b[1], 0.95, b[2]); }
    ppMouse(ctx, x, y, z, t, { helmet: ramp(d, 0.14, 0.2), rot: pc < 0.3 ? d * 13 : 0.10 * Math.sin(t * 5), mood: pc > 0.5 ? 'yay' : 'uhoh', armL: [-24, -44], armR: [24, -44] }); shockLines(q[0], q[1], 170, clamp(d / 0.24), 12, '#FFF3B0', 6);
  }
  return { mirror: true };
};
// its striped door cloth as a parachute; (x, y) = the knot above its hands
function ppChute(c, x, y, s, t) {
  for (const a of [-88, -30, 30, 88]) line(c, x, y + 62 * s, x + a * s, y - 30 * s, 3.4 * s, '#FFF3D8');
  actor(() => { c.beginPath(); c.moveTo(x - 100 * s, y - 26 * s); c.bezierCurveTo(x - 96 * s, y - 118 * s, x + 96 * s, y - 118 * s, x + 100 * s, y - 26 * s); for (let i = 0; i < 5; i++) c.quadraticCurveTo(x + (80 - i * 40) * s, y - 48 * s, x + (60 - i * 40) * s, y - 26 * s); c.closePath(); c.fillStyle = '#FFFFFF'; c.fill(); });
  paint(() => { for (const [a, b, w] of [[-62, -40, 22], [0, 0, 26], [62, 40, 22]]) { c.beginPath(); c.moveTo(x + (a - w * 0.6) * s, y - 38 * s); c.quadraticCurveTo(x + (b - w * 0.5) * s, y - 80 * s, x + b * 0.42 * s - 2, y - 93 * s); c.quadraticCurveTo(x + (b + w * 0.5) * s, y - 80 * s, x + (a + w * 0.6) * s, y - 38 * s); c.closePath(); c.fillStyle = '#F0453C'; c.fill(); } });
}
// ---------------------------------------------------------------- a loose palm: the mitten's palm pulls up a mile
SC.loose = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, cam = cxx(470, 930, 2.02 + 0.08 * lt / D), k = 42, S = ppSt(cam, 112, 1150, k, 0.86, -0.03), st = ramp(t, c.stretch, c.palm2 + 0.12, E.outBack), h = 0.3 + 11.4 * st + 0.25 * Math.sin(t * 22) * clamp((t - c.palm2) * 4) * Math.exp(-Math.max(0, t - c.palm2) * 2), P0 = ppP2(cam, S, 0), top = ppOn(P0, 'palm', 0.3, 8.6, h);
  ppWorld(cam, t, { dy: 110, sun: null });
  let f = ppF('calm', { lookX: 0.5, lookY: 0.9, mouth: 'flat' }); f = lerpFace(f, ppF('startled', { lookX: 0.6, lookY: 0.1, mouth: 'grin', mouthOpen: 1, browY: 0.5 }), ramp(t, c.loose + 0.05, c.loose + 0.25));
  ppHero(cam, t, { x: 340, y: 1500, s: 1.62, face: f, hrot: -0.04, hdy: 2, table: true,
    arm: Object.assign(S, { phi: 0, hand: PP_H.easy, over: (P2) => { ppMitt3(ctx, P2, t); actor(() => ppTent(ctx, P2, h, t, { side: 'palm', x0: 0.3, y0: 8.6, rx: 3.4, ry: 5.4, p: 2.2, col: PPC.wool })); } }), pinch: { T: [top[0], top[1] + 12], k: 40, rot: 0.66, open: 0.04, arm: [420, -60] } });
  return {};
};
// ---------------------------------------------------------------- the gorge
const PP_HG = { x: 600, y: 1232, s: 1.0, k: 6.4, dx: 112 };
function ppHang(cam, t, o) {     // d = how far he has slid down (world px); mitt0/1 = how each mitten looks
  const d = o.d || 0, sw = o.sw || 0, lk = o.pose || {}, H0 = PP_HG, up = o.arms === undefined ? 1 : o.arms;
  const st0 = { x: H0.x, y: H0.y, s: H0.s }, wL = [-H0.dx, -520], wR = [H0.dx, -520]; let pose = Object.assign({}, POSES.stand, { legL: { a: 0.10 + sw, b: -0.25 }, legR: { a: 0.10 - sw, b: -0.25 }, feetFront: 1, hand: 'open' }, lk);
  pose = armAt(pose, 'L', [-132, -430], wL); pose = armAt(pose, 'R', [132, -430], wR);
  if (up < 1) { const P1 = Object.assign({}, pose), fr = { L: { e: [lerp(-132, -128, 1 - up), lerp(-430, -296, 1 - up)], w: [lerp(-H0.dx, -74, 1 - up), lerp(-520, -392, 1 - up)] }, R: { e: [lerp(132, 128, 1 - up), lerp(-430, -296, 1 - up)], w: [lerp(H0.dx, 74, 1 - up), lerp(-520, -392, 1 - up)] } }; pose = armAt(P1, 'L', fr.L.e, fr.L.w); pose = armAt(pose, 'R', fr.R.e, fr.R.w); }
  pose.hand = 'spread';
  const st = { x: H0.x + (o.x || 0), y: H0.y + d, s: H0.s, pose, face: o.face, headRot: o.hrot || 0, headDX: o.hdx || 0, headDY: o.hdy || 0 };
  charLayer(cam, st, t, { pal: PAL }); applyCam(cam);
  for (const [i, sd] of [[0, -1], [1, 1]]) { const m = (o.m || [{}, {}])[i]; ppMitt(ctx, H0.x + sd * H0.dx + (m.x || 0), H0.y - 520 + 16 + (m.y || 0), H0.k, sd * -0.10 + (m.rot || 0), t, Object.assign({ thumb: -sd }, m)); }
  return st;
}
SC.cliff = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, z = lerp(1.18, 0.74, E.inOutCubic(clamp(lt / D * 1.15))), cam = cxx(lerp(600, 640, lt / D), lerp(960, 1130, E.inOutSine(lt / D)), z);
  ppGorge(cam, t); ppLedge(t, { x1: 830 });
  ppHang(cam, t, { sw: 0.16 * Math.sin(t * 6) + 0.5 * popK(t, c.cliff_w - 0.05, c.cliff_w + 0.4, 0.06, 0.3) * Math.sin(t * 26), d: 14 * popK(t, c.cliff_w - 0.05, c.cliff_w + 0.3, 0.05, 0.25), face: ppF('nervous', { lookX: 0.2, lookY: ramp(t, c.cliff_w - 0.1, c.cliff_w + 0.1) * 1.9 - 0.9, browY: 0.5 }) });
  applyCam(cam); { const q = t - (c.cliff_w - 0.05); if (q > 0) { for (const [vx, r, y0] of [[-150, 26, 700], [-40, 34, 720], [90, 22, 690], [190, 17, 676]]) { ctx.save(); ctx.translate(700 + vx * q, y0 + 1500 * q * q); ctx.rotate(q * 6 + vx); ctx.beginPath(); ctx.moveTo(-r, r * 0.5); ctx.lineTo(-r * 0.3, -r * 0.8); ctx.lineTo(r, -r * 0.2); ctx.lineTo(r * 0.6, r * 0.8); ctx.closePath(); ctx.fillStyle = '#93422F'; ctx.fill(); ctx.restore(); } for (let i = 0; i < 5; i++) circle(ctx, 640 + i * 34, 730 + 40 * q, 26 * popK(q, 0, 0.34, 0.06, 0.24), '#E8B08C'); } }
  const u = lt / D, mx = lerp(960, 900, u), my = lerp(720, 900, u); ppChute(ctx, mx + 14 * Math.sin(t * 4), my - 150, 1.2, t); ppMouse(ctx, mx + 14 * Math.sin(t * 4), my, 1.05, t, { helmet: 1, mood: 'happy', look: [-1, 0.1], armL: [-24, -44], armR: [24, -44], rot: 0.08 * Math.sin(t * 4) });
  return {};
};
SC.mitts = (lt, t, shot) => {
  const c = cu(), cam = cxx(600, 846 + 10 * lt, 2.12 + 0.05 * lt), a = ramp(t, c.out1 - 0.02, c.out1 + 0.20, E.inOutCubic), b = ramp(t, c.out2, c.free + 0.02, E.inCubic), d = 34 * ramp(t, c.baggy, c.mit) + 30 * a + 74 * b, sq = popK(t, c.out1, c.out1 + 0.22, 0.05, 0.1);
  ppGorge(cam, t); ppLedge(t, { x1: 830 });
  let f = ppF('calm', { lookX: 0, lookY: -1, mouth: 'grin', mouthOpen: 0.4 }); f = lerpFace(f, ppF('nervous', { lookX: -0.8, lookY: -1, browY: 0.5 }), ramp(t, c.baggy, c.baggy + 0.15)); f = lerpFace(f, ppF('shock', { lookX: 0.6, lookY: -1, mouthOpen: 0.8, browY: 0.5 }), ramp(t, c.out1 + 0.02, c.out1 + 0.14));
  ppHang(cam, t, { d, sw: 0.22 * Math.sin(t * 14) * clamp(lt * 2), face: f, spread: b > 0.9, m: [{ stretch: 1 + 0.38 * clamp(d / 70) * (1 - 0.6 * b) }, { stretch: 1 + 0.30 * clamp(d / 90) * (1 - 0.6 * b) }] });
  return {};
};
SC.drop = (lt, t, shot) => {
  const c = cu(), cam = cxx(600, 930, 1.46), fall = Math.max(0, t - c.fall), d = 150 + 10 * Math.sin(lt * 9) + 5200 * fall * fall + 200 * fall, up = 1 - ramp(t, c.look - 0.10, c.look + 0.08);
  ppGorge(cam, t); ppLedge(t, { x1: 830 });
  let f = ppF('startled', { lookX: 0, lookY: 0.9, browY: 0.5 }); f = lerpFace(f, ppF('nervous', { lookX: 0, lookY: 0, eyeOpen: 1.3, browY: 0.6 }), ramp(t, c.look + 0.12, c.look + 0.2));
  ppHang(cam, t, { d, arms: up, spread: true, face: f, m: [{ flop: ramp(lt, 0.02, 0.3, E.outBack), fs: -1, sway: 0.4 * Math.sin(t * 9) }, { flop: ramp(lt, 0.08, 0.36, E.outBack), fs: 1, sway: 0.4 * Math.sin(t * 9 + 1) }] });
  if (fall > 0.05) { applyCam(cam); const y1 = PP_HG.y + d - 590, L = Math.min(420, 5200 * fall * fall + 60); for (let i = 0; i < 7; i++) { const x = PP_HG.x + (i - 3) * 44; line(ctx, x, y1 - L * (0.7 + 0.3 * (i % 2)), x, y1 - 30 * (i % 3), 8, 'rgba(255,255,255,0.85)'); } }
  return {};
};
// ---------------------------------------------------------------- a hurt palm, and which side swells
function ppHurt(P2, t, a = 1, k = 1) {       // the sore spot on the palm: a red glow that throbs, a plaster
  const q = P2.ph([0.5, 5.4, 1.5]), r = q[2] * (2.5 + 0.35 * Math.max(0, Math.sin(t * 9))) * k;
  paint(() => { const g = ctx.createRadialGradient(q[0], q[1], 2, q[0], q[1], r); g.addColorStop(0, `rgba(255,44,60,${0.95 * a})`); g.addColorStop(0.45, `rgba(255,60,66,${0.62 * a})`); g.addColorStop(1, 'rgba(255,80,80,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, 7); ctx.fill(); });
  return q;
}
SC.hurt = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, cam = cxx(480, 1010, 2.05 + 0.10 * lt / D), k = 45, S = ppSt(cam, 300, 1150, k, 0.12, -PI / 2 + 0.05 + 0.03 * Math.sin(t * 20) * popK(t, c.palm3, c.hurt_end, 0.1, 0.2));
  ppWorld(cam, t, { sun: null });
  const wn = popK(t, c.hurt - 0.12, c.hurt_end + 0.15, 0.06, 0.12);
  let f = ppF('dazed', { lookX: -0.8, lookY: 0.1, cross: 1 - ramp(lt, 0.2, 0.4) }); f = lerpFace(f, ppF('worried', { lookX: -1, lookY: 0.1, eyeOpen: 1.25, browY: 0.4 }), ramp(lt, 0.25, 0.45)); f = lerpFace(f, ppF('nervous', { lookX: -1, lookY: 0.1, blink: 1, squeeze: 0.7, browY: -0.2 }), wn);
  const HH = ppHero(cam, t, { x: 590, y: 1560, s: 1.62, face: f, hrot: -0.10, hdx: -4, noLegs: true, arm: Object.assign(S, { phi: 0, L: 7.6, noArm: true, sleeve: 1, hand: PP_H.cup, over: (P2) => { const q = ppHurt(P2, t, ramp(lt, 0.1, 0.3)); const e = ramp(lt, 0.12, 0.3, E.outBack); actor(() => { ctx.save(); ctx.translate(q[0], q[1]); for (const a of [0.72, -0.78]) { ctx.save(); ctx.rotate(a); ctx.scale(e, e); rrect(ctx, -1.55 * k, -0.46 * k, 3.1 * k, 0.92 * k, 0.46 * k); ctx.fillStyle = '#FFE3A6'; ctx.fill(); ctx.restore(); } ctx.restore(); }); paint(() => { ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(-0.78); rrect(ctx, -0.42 * k * e, -0.34 * k * e, 0.84 * k * e, 0.68 * k * e, 6); ctx.fillStyle = '#FFF8E6'; ctx.fill(); ctx.restore(); }); } }) });
  screenSpace(); for (let i = 0; i < 5; i++) { const u = ((t * 1.7 + i / 5) % 1), a = -2.5 + i * 0.52, q = HH.S.P2.ph([0.5, 5.4, 1.5]), r = (3.0 + 2.2 * u) * k; ctx.save(); ctx.globalAlpha = 1; star(q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r, 24 * Math.sin(PI * u), i % 2 ? '#FFD447' : '#FF5A6E'); ctx.restore(); }
  // the bush he fell into, and what it left in his hair
  const hp = toScreen(cam, 590 - 4 * 1.62, 1560 - 492 * 1.62), z = 1.62 * cam.zoom; for (const [a, b, r, s] of [[-46, -34, -0.7, 1.1], [18, -52, 0.5, 1.3], [54, -20, 1.3, 1.0]]) { ctx.save(); ctx.translate(hp[0] + a * z, hp[1] + b * z); ctx.rotate(r); ellipse(ctx, 0, 0, 30 * s, 13 * s, '#35A951'); paint(() => line(ctx, -26 * s, 0, 24 * s, 0, 3, '#1E7A3E')); ctx.restore(); }
  for (let i = 0; i < 12; i++) { const x = -40 + i * 108, y = 1640 + 46 * Math.sin(i * 2.3) - 120 * popK(lt, 0, 0.3, 0.05, 0.25) * hash(i); circle(ctx, x, y + 70, 118, i % 2 ? '#2FA04E' : '#3DB95A'); } for (let i = 0; i < 22; i++) { const x = -30 + i * 55, y = 1590 + 60 * hash(i * 3.3); ctx.save(); ctx.translate(x, y); ctx.rotate(-1.2 + 2.4 * hash(i * 1.7)); ellipse(ctx, 0, 0, 52, 21, i % 3 ? '#56CB5F' : '#8BE06A'); ctx.restore(); }
  return {};
};
function star(x, y, r, col) { if (r < 1) return; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, q = i % 2 ? r * 0.45 : r; const px = x + Math.cos(a) * q, py = y + Math.sin(a) * q; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
function ppQ(x, y, size, col, k, rot, txt = '?') { if (k > 0.02) bigWord(txt, x, y, size, col, k, rot); }
const PP_ED = (cam) => ppSt(cam, 96, 900, 58, 1.36, -0.02);
SC.guess = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, cam = cxx(505, 960, 1.86 + 0.10 * E.inOutSine(lt / D)), S = PP_ED(cam), up = Math.sin(clamp((t - c.which) / 0.9) * PI * 2) , k2 = ramp(t, c.which - 0.04, c.which + 0.14, E.outBack), k3 = ramp(t, c.side - 0.02, c.side + 0.16, E.outBack);
  ppWorld(cam, t, { sun: null });
  const look = t < c.which ? 0.4 : t < c.side ? -0.3 : t < c.swells ? 1.0 : 0.2;
  const HH = ppHero(cam, t, { x: 336, y: 1450, s: 1.55, face: ppF('confused', { lookX: 0.6, lookY: look, eyeOpen: 1.2, browY: 0.35, mouth: 'flat' }), hrot: 0.03, noLegs: true, noArmR: true, table: true, arm: Object.assign(S, { phi: PI, hand: PP_H.back, under: (P2) => { const q = P2.ph([0.4, 5.2, 2.3]), a = 0.75 + 0.25 * Math.sin(t * 9); softDot(gctx, q[0], q[1] + 10, 170, '#FF3048', 0.30 * a); softDot(ctx, q[0], q[1] + 16, 210, '#FF3048', 0.85 * a); } }) });
  screenSpace(); const P2 = HH.S.P2, a = P2.ph([0.2, 6.6, -4.0]), b = P2.ph([0.2, 6.6, 4.0]);
  ppQ(a[0] + 20, a[1] + 3 * Math.sin(t * 7), 132, '#7FE9FF', k2, -0.05, 'BACK?'); ppQ(b[0] + 20, b[1] + 3 * Math.sin(t * 7 + 1), 132, '#FF7A86', k3, 0.04, 'PALM?');
  const u = inv(c.guess, shot.end, t), mx = lerp(930, 800, u) + 10 * Math.sin(t * 4), my = lerp(-60, 520, E.outSine ? E.outSine(u) : Math.sin(u * PI / 2)); ppChute(ctx, mx, my - 185, 1.45, t); ppMouse(ctx, mx, my, 1.32, t, { helmet: 1, mood: 'awe', look: [-0.7, 0.9], armL: [-24, -44], armR: [24, -44], rot: 0.07 * Math.sin(t * 4) });
  return {};
};
SC.back = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, close = t >= c.cut_lounge, cam = close ? cxx(470, 940, 2.40 + 0.10 * (t - c.cut_lounge)) : cxx(505, 960, 1.80 + 0.05 * lt / D), S = close ? ppSt(cam, 40, 1170, 74, 1.12, -0.02) : ppSt(cam, 110, 1130, 58, 1.20, -0.02), mz = close ? 1.95 : 1.42, d = t - c.poof, el = d > 0 ? 1 - 0.75 * Math.exp(-d * 9) * Math.cos(d * 24) - 0.25 * Math.exp(-d * 40) : 0, h = 2.7 * el * (1 - 0.22 * ramp(t, c.deflate, shot.end, E.inOutSine)), B = c.bounce;
  ppWorld(cam, t, { dy: 130, sun: null });
  let dent = 0, jy = 0, mood = 'uhoh', sq = 0; const mY = 6.4;
  const seg = [[c.poof - 0.001, B[0], 560], [B[0], B[1], 330], [B[1], B[2], 120]];
  for (const [a, b, amp] of seg) if (t >= a && t < b) { const u = (t - a) / (b - a); jy = amp === 560 ? 400 * (1 - u) + 1100 * u * (1 - u) : amp * 4 * u * (1 - u); }
  for (const b of B) dent += 1.5 * popK(t, b - 0.05, b + 0.22, 0.05, 0.18); if (t > B[2]) { dent += 0.6; mood = 'yay'; } else if (t > B[0]) mood = 'yay'; for (const b of B) sq += 0.9 * popK(t, b, b + 0.16, 0.03, 0.12);
  let f = ppF('shock', { lookX: 0.6, lookY: 0.7, mouthOpen: 0.9, browY: 0.5 }); f = lerpFace(f, ppF('confused', { lookX: 0.6, lookY: 0.7, eyeOpen: 1.2, browY: 0.35 }), ramp(t, c.usually, c.usually + 0.2));
  ppHero(cam, t, { x: 352, y: 1420, s: 1.6, face: d > 0 ? f : ppF('confused', { lookX: 0.6, lookY: 0.5, eyeOpen: 1.2, browY: 0.35 }), hrot: d > 0 ? -0.05 : 0.03, noLegs: true, noArmR: true, table: close ? 1166 : 1190, arm: Object.assign(S, { phi: PI, puff: clamp(h / 2.7), extraPts: ppSwellPts(h), hand: flMixHand(PP_H.back, PP_H.cup, 0.35 * el), over: (P2) => {
    ppSwellPaint(ctx, P2, h, t, { dent: dent > 0.01 ? [mY, clamp(dent)] : null }); const q0 = ppSwellTop(P2, h, mY), q = [q0[0], q0[1] + 14 * dent], lie = ramp(t, B[2] + 0.08, B[2] + 0.28);
    if (t > c.poof) { if (lie < 0.5) ppMouse(ctx, q[0], q[1] - jy + 8, mz, t, { helmet: close ? 0 : 1, mood, squash: sq, armL: [-30, -26], armR: [30, -26], look: [0, 0.8], rot: t > B[0] && t < B[1] ? -PI * 2 * E.inOutSine((t - B[0]) / (B[1] - B[0])) : 0 }); else ppMouse(ctx, q[0] - 6, q[1] + 16, mz, t, { rot: -0.34, mood: 'yay', armL: [-24, -26], armR: [24, -26], still: true }); }
  } }) });
  screenSpace(); if (d > 0 && !close) { shockLines(480, 960, 330, clamp(d / 0.30), 14, '#FFF3B0', 8); const a = popK(t, c.back3_end + 0.02, shot.end - 0.1, 0.1, 0.12); if (a > 0.02 && !close) { const z = E.outBack(a, 2); ppQ(790, 706, 132, '#7FE9FF', z, -0.05, 'BACK'); ppTick(800, 566, 66, z); } }
  if (d > 0 && d < 0.7) ppChute(ctx, 800 + 900 * d, 360 - 1100 * d, 1.45, t);
  if (d <= 0) { const P2b = ppP2(cam, S, PI), a = P2b.ph([0.2, 6.6, -4.2]), b = P2b.ph([0.2, 6.6, 4.0]); ppQ(a[0] + 20, a[1], 132, '#7FE9FF', 1, -0.05, 'BACK?'); ppQ(b[0] + 20, b[1], 132, '#FF7A86', 1, 0.04, 'PALM?'); }
  if (d <= 0) { const mx = 800, my = lerp(520, 560, inv(shot.start, c.poof, t)); ppChute(ctx, mx, my - 185, 1.45, t); ppMouse(ctx, mx, my, 1.32, t, { helmet: 1, mood: 'awe', look: [-0.7, 0.9], armL: [-24, -44], armR: [24, -44] }); }
  return {};
};
function ppTick(x, y, r, k) { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); circle(ctx, 0, 0, r + 12, '#0D3B2A'); circle(ctx, 0, 0, r, '#27C77E'); paint(() => { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = r * 0.30; ctx.strokeStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(-r * 0.46, r * 0.02); ctx.lineTo(-r * 0.10, r * 0.38); ctx.lineTo(r * 0.48, -r * 0.36); ctx.stroke(); }); ctx.restore(); }
// ---------------------------------------------------------------- the camper with no tent
SC.camper = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, cam = cxx(470, 940, 2.30 + 0.08 * lt / D), S = ppSt(cam, 60, 1130, 82, 1.02, -0.02), h = 2.1 * (1 - ramp(lt, 0.0, 0.42, E.inOutSine)), gu = ramp(t, c.gust, c.gust + 0.25);
  ppWorld(cam, t, { dy: -70, sun: null, wind: 1 + 1.4 * gu });
  ppHero(cam, t, { x: 352, y: 1500, s: 1.62, face: ppF('calm', { lookX: 0.6, lookY: 0.9, browTilt: 0.8, browY: 0.35, mouth: 'flat' }), hrot: 0.05, noArmR: true, table: true, arm: Object.assign(S, { phi: PI, puff: clamp(h / 2.7), extraPts: ppSwellPts(h), hand: PP_H.back, over: (P2) => {
    ppSwellPaint(ctx, P2, h, t); const q = ppSwellTop(P2, h, 4.6); const fl = Math.max(0, t - c.lose), hold = fl <= 0, tq = ppSwellTop(P2, h, 8.0), at = [tq[0] + 40 + 1500 * fl * fl + 330 * fl, tq[1] + 6 - 560 * fl - 14 * gu * Math.abs(Math.sin(t * 20)) * (hold ? 1 : 0)]; ppPupTent(ctx, at[0], at[1], 1.65, hold ? 0.10 * gu * Math.sin(t * 26) + 0.10 * gu : 0.2 + 6.5 * fl, t, gu); ppMouse(ctx, q[0], q[1] + 6, 2.0, t, { mood: hold ? (gu > 0.3 ? 'uhoh' : 'happy') : 'sad', look: [1, hold ? 0 : -0.7], wind: gu * (1 + 0.2 * Math.sin(t * 23)), lean: (hold ? 0.06 : 0.14) * gu + 0.03 * Math.sin(t * 40) * gu, armL: hold ? [-12, 24] : [20, -14], armR: hold ? [30, -4] : [50, -34] });
  } }) });
  ppGust(t, gu * 0.9);
  return {};
};
function ppCloth(c, p, t, w) {   // its striped door cloth, streaming from its hand in the wind
  const L = 118, pt = (u) => [p[0] + L * u * (0.55 + 0.45 * w), p[1] + lerp(58, -8, w) * u + 12 * Math.sin(u * 6 - t * 16) * u];
  c.beginPath(); for (let i = 0; i <= 10; i++) { const q = pt(i / 10); i ? c.lineTo(q[0], q[1] - 20) : c.moveTo(q[0], q[1] - 6); } for (let i = 10; i >= 0; i--) { const q = pt(i / 10); c.lineTo(q[0], q[1] + 24); } c.closePath(); c.fillStyle = '#FFFFFF'; c.fill();
  c.lineWidth = 13; c.lineCap = 'butt'; c.strokeStyle = '#F0453C'; for (const u of [0.26, 0.52, 0.78]) { const q = pt(u); c.beginPath(); c.moveTo(q[0], q[1] - 17); c.lineTo(q[0] + 3, q[1] + 22); c.stroke(); }
}
SC.needs = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, cam = cxx(446, 962, 2.62 + 0.16 * E.inOutSine(lt / D)), k = 92, S = ppSt(cam, 16, 1130, k, 1.0, -0.02), P0 = ppP2(cam, S, PI), y0 = 6.9, dn = ramp(t, c.needs + 0.02, c.tent - 0.06, E.inOutCubic), up = 1.5 * ramp(t, c.tent + 0.30, shot.end, E.inOutSine), spot = ppOn(P0, 'back', 0.2, y0, up), gu = 1 - ramp(t, c.tent - 0.2, c.tent + 0.2), wish = ramp(t, c.tent - 0.16, c.tent - 0.02, E.outBack);
  ppWorld(cam, t, { sun: null, wind: 1.8 });
  ppHero(cam, t, { x: 322, y: 1476, s: 1.62, face: ppF('calm', { lookX: 0.5, lookY: 1, mouth: 'flat' }), table: true, arm: Object.assign(S, { phi: PI, hand: PP_H.back, over: (P2) => {
    ppTent(ctx, P2, up, t, { x0: 0.2, y0, rx: 1.5, ry: 2.2 });
    const q = ppOn(P2, 'back', -1.7, 3.9, 0), hp = ramp(t, c.tent, c.tent + 0.2); ppMouse(ctx, q[0], q[1] + 10, 2.35, t, { mood: hp > 0.5 ? 'happy' : 'plead', look: [lerp(0, 0.9, hp), lerp(-0.1, -0.9, hp)], wind: gu, lean: 0.03 * Math.sin(t * 40) * gu, armL: hp > 0.5 ? [-16, 20] : [14, 20], armR: hp > 0.5 ? [28, -28] : [-14, 20], ears: 0.35 * (1 - hp), blink: ppBl(t, 0.7, 0.55) });
  } }), pinch: { T: [spot[0], lerp(330, spot[1] + (up > 0 ? 12 : -10), dn)], k: 62, rot: 0.60, open: 0.9 * (1 - ramp(t, c.tent + 0.10, c.tent + 0.28)), arm: [430, -80] } });
  ppGust(t, gu * 0.5, 5); { const q = ppOn(P0, 'back', -1.7, 3.9, 0); ppWish(ctx, q[0] - 232, q[1] - 306, 0.88, wish, t, -1); }
  return {};
};
SC.cover = (lt, t) => { ppHook(1.9, 1); screenSpace(); bigWord('NOW TRY', 500, 1345, 224, '#FFFFFF', 1, -0.03); bigWord('YOUR PALM!', 520, 1530, 224, '#FFD447', 1, -0.03); return { noCaptions: true, grain: 0 }; };
function initScenes2() { ppInit(); }
