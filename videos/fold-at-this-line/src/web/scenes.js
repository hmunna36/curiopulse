// Can You Fold Your Fingers at THIS Line? — the shots. Each SC.<id>(lt, t, shot) draws one frame (lt = seconds inside the shot, t = seconds in
// the video). Every beat comes from a cue: cu().name (timeline.json), never a typed-in time.
'use strict';
const cu = () => TLd.cues;
const cxx = (x, y, zoom) => ({ x, y, zoom, rot: 0 });
const unproj = (cam, sx, sy) => [cam.x + (sx - W / 2) / cam.zoom, cam.y + (sy - H / 2) / cam.zoom];
const onScr = (cam, x, y) => [540 + (x - cam.x) * cam.zoom, 960 + (y - cam.y) * cam.zoom];
const prF = (a, b) => Object.assign({}, FACES[a], b);
const prMixF = (list, t) => { let f = list[0][1]; for (let i = 1; i < list.length; i++) f = lerpFace(f, list[i][1], ramp(t, list[i][0], list[i][0] + (list[i][2] || 0.10))); return f; };
const prBl = (t, w = 0.5, ph = 0) => { const u = ((t * loopW(w) / (PI * 2) + ph) % 1 + 1) % 1; return u < 0.035 ? 1 : 0; };
const PR_L = { ...LIGHTS.lanterns, key: [-0.42, -0.72, 0.55], rimFrom: [0.94, -0.30], rim: [1.0, 0.62, 0.86], rimAmt: 1.25, pool: 0.26 };
const PR_ROSE = { ...PR_L, rim: [1.0, 0.70, 0.90], rimAmt: 1.35, pool: 0.12 };
const PR_BL = { ...PR_L, key: [-0.30, -0.66, 0.66], rim: [0.62, 0.86, 1.0], rimAmt: 1.3, pool: 0.22 };
setLights({ hook: PR_L, clap: PR_L, nope: PR_L, ball: PR_BL, inside: PR_BL, flip: PR_L, knuck: PR_L, start: PR_L, long: PR_L, longer: PR_L, fold: PR_ROSE, heart: PR_ROSE, hinge: PR_ROSE, gear: PR_L, draw: PR_L, button: PR_L, loop: PR_L, cover: PR_L });
// his raised arm: the wrist at (sx, sy) on the screen, k screen px per cm
const prArmAt = (cam, sx, sy, k, yaw, roll, pitch, more) => Object.assign({ V: prView(cam, unproj(cam, sx, sy), k / cam.zoom, yaw, roll, pitch, !!(more && more.left)) }, more || {});
const HK = { x: 832, y: 1892, s: 2.75 };                       // him, behind the table
const MP = { x: 196, y: 1168, s: 3.5 };                       // the mole, on its books
const TAG = { gold: '#FFC81F', red: '#FF2F48', pink: '#FF2F6E' };
function prBooks(x, y, s = 1) { const c = ctx; for (const [dx, w, h, y0, col, dk] of [[6, 236, 34, 0, '#D9266B', '#8E1240'], [-8, 214, 30, -34, '#1FA78F', '#0E6A5C']]) { const yy = y + y0 * s; rrect(c, x + (dx - w / 2) * s, yy - h * s, w * s, h * s, 7 * s); c.fillStyle = dk; c.fill(); rrect(c, x + (dx - w / 2 + 10) * s, yy - (h - 6) * s, (w - 12) * s, (h - 12) * s, 4 * s); c.fillStyle = '#FFF1D2'; c.fill(); rrect(c, x + (dx - w / 2) * s, yy - h * s, w * s, 9 * s, 5 * s); c.fillStyle = col; c.fill(); rrect(c, x + (dx - w / 2) * s, yy - 9 * s, w * s, 9 * s, 5 * s); c.fillStyle = col; c.fill(); } }
const prProps = (t, o = {}) => () => { if (o.candles !== false) prCandles(o.cx || 1008, 1206, 0.92, t); if (o.cards !== false) prCards(o.kx || 832, 1212, 0.92); if (o.books !== false) prBooks((o.bx || MP.x) + 4, 1232); };
// the wand: from the far paw to a point (in the mole's own units)
const prWand = (to, hot) => (g, near, far) => { const d = Math.hypot(to[0] - far[0], to[1] - far[1]) || 1, u = [(to[0] - far[0]) / d, (to[1] - far[1]) / d]; line(g, far[0] - u[0] * 6, far[1] - u[1] * 6, to[0] - u[0] * 4, to[1] - u[1] * 4, 3.4, '#5A2A12'); line(g, far[0] + u[0] * (d - 9), far[1] + u[1] * (d - 9), to[0] - u[0] * 4, to[1] - u[1] * 4, 3.6, '#FFF6E0'); moStar(g, to[0], to[1], 6.4 + 2.4 * hot, MO.gold, 0.3); };

// ---------------------------------------------------------------- THE TEST: his palm up in front of the mole, the line at the foot of his fingers lit: FOLD HERE
// tt = video seconds; negative = the Short's last half second, running into frame 0
function prHook(tt) {
  const c = cu(), t = tt, cam = cxx(536, 930 - 4 * E.inOutSine(inv(0, 1.8, tt)), 1.055 + 0.05 * E.inOutSine(inv(-0.2, 1.9, tt)));
  const up = ramp(tt, -0.50, -0.10, (x) => E.outBack(x, 1.3)), tap = ramp(tt, c.this_w - 0.10, c.this_w - 0.01, E.outCubic), fl = popK(tt, c.this_w - 0.03, c.this_w + 0.5, 0.05, 0.3);
  const try1 = Math.sin(PI * inv(c.fold_w - 0.02, c.fold_w + 0.44, tt)), try2 = Math.sin(PI * inv(c.at_w - 0.06, c.at_w + 0.40, tt)), wob = 0.02 * Math.sin(tt * loopW(7));
  const geo = prGeo({ fold: 0.05 + 0.24 * try1 + 0.18 * try2 + wob, spread: 1, tremble: 0.8 * Math.max(try1, try2), t });
  prTent(cam, t, {});
  const f = prMixF([[0, prF('calm', { lookX: -0.75, lookY: 0.15, browY: 0.25, eyeOpen: 1.1, mouth: 'grin', mouthOpen: 0.30 })], [c.fold_w + 0.05, prF('annoyed', { lookX: -0.8, lookY: 0.2, blink: 0.12, browY: -0.1, mouth: 'grimace', mouthOpen: 0.55 })], [c.this_w - 0.02, prF('annoyed', { lookX: -0.85, lookY: 0.1, eyeOpen: 1.15, browY: 0.05, mouth: 'grimace', mouthOpen: 0.3 })]], tt);
  const w = onScr(cam, 556, 1132 + 330 * (1 - up)), A = prArmAt(cam, w[0], w[1], 36.5 * cam.zoom, lerp(0.34, 0.46, E.inOutSine(inv(0, 1.7, tt))), -0.05, -0.08, { geo, after: (P2, G) => { prBase(ctx, P2, G, { w: 0.36 + 0.14 * fl, glow: 0.9 + 1.0 * fl }); } });
  const r = prHero(cam, t, Object.assign({}, HK, { face: f, hrot: -0.05 + 0.012 * Math.sin(tt * loopW(2)), hdx: -4, hdy: 2, arm: A, table: { props: prProps(t) } }));
  applyCam(cam);
  const lean = ramp(tt, -0.36, -0.03, E.inOutSine), q = r.S.P2.ph(prBaseMid(r.S.G)), wq = moQ(MP.x, MP.y, MP.s, unproj(cam, q[0] - 30 * cam.zoom, q[1] + 20 * cam.zoom)), away = [wq[0] - 15, wq[1] - 7];
  const nz = [lerp(52, lerp(70, 76, ramp(tt, 0, c.this_w, E.inOutSine)), lean), lerp(-74, -78, lean) + 0.6 * Math.sin(tt * loopW(11))], to = [lerp(away[0], wq[0], tap), lerp(away[1], wq[1], tap)];
  prMole(ctx, MP.x, MP.y, MP.s, t, { mood: tt < c.this_w ? 'calm' : 'awe', nose: nz, look: [0.85, -0.12], lean: 0.05 * lean, blink: prBl(t, 0.9, 0.4), armN: [30 + 2 * Math.sin(tt * loopW(4)), -40], armF: [46, -92], pawF: -0.4, item: prWand(to, fl) });
  if (fl > 0.02) { screenSpace(); for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2 + 0.3, u = inv(c.this_w - 0.02, c.this_w + 0.42, tt), R = 30 + 105 * E.outCubic(u); moStar(ctx, q[0] + Math.cos(a) * R * 1.25, q[1] + Math.sin(a) * R * 0.8, 15 * (1 - u) + 2, i % 2 ? '#FFFFFF' : '#FFE14A', a); } }
  moTag('FOLD HERE', 292, 512, clamp((tt + 0.20) / 0.14), TAG.gold, [q[0] - 64, q[1] - 22], 46 + 5 * fl, MO.ink);
  return { focus: [q[0], q[1]] };
}
SC.hook = (lt, t) => prHook(t);
SC.loop = (lt, t) => prHook(t - cu().end);
// the fold, from the side: four fingers come down like a lid on the mole's nose
SC.clap = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, cam = cxx(530, 850, 1.30 + 0.06 * lt / D), z = cam.zoom, dn = ramp(t, c.clap - 0.15, c.clap, E.inQuad), hold = ramp(t, c.nope_w - 0.02, c.nope_w + 0.10), tug = hold * (0.6 + 0.4 * Math.sin(t * 31)), fd = lerp(0.07, 1.06, dn) - 0.05 * Math.sin((t - c.clap) * 40) * Math.exp(-Math.max(0, t - c.clap) * 9) * (dn >= 1 ? 1 : 0);
  prTent(cam, t, {});
  const geo = prGeo({ fold: fd, spread: lerp(0.9, 0.5, dn), t }), f = prMixF([[0, prF('annoyed', { lookX: -0.8, lookY: 0.2, blink: 0.1, mouth: 'grimace', mouthOpen: 0.5 })], [c.clap - 0.02, prF('startled', { lookX: -0.9, lookY: 0.25, browY: 0.7 }), 0.06], [c.nope_w, prF('nervous', { lookX: -0.9, lookY: 0.25, browY: 0.6 })]], t);
  const w = onScr(cam, 606, 1160), A = prArmAt(cam, w[0], w[1], 40 * z, 1.16, -0.02, -0.12, { geo, after: (P2, G) => { prBase(ctx, P2, G, { w: 0.40, ub: lerp(PR_UB, 0.54, dn) }); } }), P0 = flProj(A.V, 0), np = P0.ph([-0.4, 6.55, 1.95]), pull = -24 * tug, mx = MP.x - 34, my = MP.y + 44, N = moQ(mx + pull, my, MP.s, unproj(cam, np[0], np[1]));
  // the mole goes in between the palm and the fingers: they close over its snout
  A.draw = { items: [{ z: P0.ph([0.2, 5.0, 0])[3] + 0.40, fn: () => { applyCam(cam); prMole(ctx, mx + pull, my, MP.s, t, { mood: t < c.clap ? 'awe' : 'cross', nose: [N[0] - (t < c.clap ? 4 : 0), N[1]], look: [0.95, -0.2], pinch: dn > 0.98 ? 1 : 0, hot: ramp(t, c.clap, c.clap + 0.12), lean: -0.10 * hold, sag: -2 * tug, hatUp: 16 * popK(t, c.clap, c.clap + 0.36, 0.06, 0.2), hatRot: 0.10 * hold, armN: t < c.clap ? [30, -40] : [lerp(-26, 34, hold), lerp(-78, -46, hold)], armF: t < c.clap ? [44, -52] : [lerp(30, 50, hold), lerp(-30, -40, hold)], squash: 0.10 * popK(t, c.clap, c.clap + 0.2, 0.03, 0.14) }); screenSpace(); } }] };
  prHero(cam, t, Object.assign({}, HK, { x: 858, face: f, hrot: -0.06, hdx: -6, hdy: 4, arm: A, table: { props: prProps(t) } }));
  const h = inv(c.clap, c.clap + 0.40, t); moHonk(np[0] + 6, np[1] + 16, 62, h, PI * 0.42); moWord('HONK!', 330, 566, 170, popK(t, c.clap, c.nope_w + 0.34, 0.06, 0.10), -0.12);
  return { focus: [np[0], np[1]] };
};
// closer: the line rode up on his fingers; the palm folded, lower down
SC.nope = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, cam = cxx(560, 900, 1.24 + 0.05 * lt / D), pop = ramp(t, shot.start, shot.start + 0.20, E.outBack), red = ramp(t, c.palm_w - 0.10, c.palm_w + 0.04), k = 56 + 3 * lt / D, u = inv(c.palm_w + 0.05, c.folded_end + 0.1, t);
  const fd = 0.94 - 0.42 * Math.sin(PI * inv(c.folded_w - 0.16, c.folded_w + 0.22, t)) + 0.05 * Math.sin((t - c.palm_w) * 26) * Math.exp(-Math.max(0, t - c.palm_w) * 7) * (t > c.palm_w ? 1 : 0);
  prTent(cam, t, { dy: 110 });
  const geo = prGeo({ fold: fd, spread: 0.6, t }), A = prArmAt(cam, 690, 1330, k, 1.10, -0.02, -0.17, { geo, after: (P2, G) => { if (red > 0.02) prDash(ctx, P2.ph, PR_S.fold, { a: red, w: 0.40, run: u * 2 }); prBase(ctx, P2, G, { w: 0.40, ub: 0.56 }); } });
  const f = prMixF([[0, prF('confused', { lookX: -0.7, lookY: 0.7, browY: 0.5 })], [c.palm_w, prF('startled', { lookX: -0.7, lookY: 0.8, browY: 0.7, mouthOpen: 0.6 })]], t);
  const r = prHero(cam, t, { x: 926, y: 1610, s: 2.05, face: f, hrot: -0.08, hdx: 0, hdy: 0, arm: A, table: { y: 1290, props: () => {} } });
  applyCam(cam); const mx = 206, my = 1318; prMole(ctx, mx, my, 2.55, t, { mood: t < c.palm_w ? 'squint' : 'flat', nose: [lerp(104, 56, pop), lerp(-104, -72, pop)], hot: 1, pinch: 1 - pop, look: [0.8, -0.8], lean: -0.14 * (1 - pop), hatRot: -0.2 * (1 - pop), armN: [44, -58], armF: [56, -54], blink: prBl(t, 1, 0.2) });
  const P2 = r.S.P2, G = r.S.G, a = P2.ph(prBaseMid(G)), b = P2.ph([1.6, 8.1, 1.2]);
  moTag('NOT HERE', 338, 548, popK(t, shot.start + 0.05, shot.end + 1, 0.10), TAG.gold, [a[0] - 6, a[1] - 34], 54, MO.ink); moTag('FOLDS HERE', 540, 1128, popK(t, c.palm_w - 0.02, shot.end + 1, 0.10), TAG.red, [b[0] - 6, b[1] + 22], 54);
  return { focus: [560, 830] };
};
// ---------------------------------------------------------------- the crystal ball in front of his hand: the bones go on, down past the line
function prBallShot(t, cam, B, k, o) {
  const wr = onScr(cam, 556, 1132), geo = prGeo({ fold: o.fold === undefined ? 0.03 : o.fold, spread: 1, t });
  prTent(cam, t, {});
  const A = prArmAt(cam, wr[0], wr[1], 36.5 * cam.zoom, 0.18, -0.05, 0, { geo, after: (P2, G) => prBase(ctx, P2, G, { w: 0.34 }) });
  prHero(cam, t, Object.assign({}, HK, { x: HK.x + (o.hx || 0), y: HK.y - (o.up || 0), face: o.face, hrot: -0.08, hdx: -8, hdy: 8, arm: A, table: { props: prProps(t) } }));
  const mole = () => { applyCam(cam); prMole(ctx, MP.x + (o.mx || 0), MP.y, MP.s, t, o.mole); }; if (!o.moleTop) mole();
  screenSpace(); const Pi = flProj(prView(cam, unproj(cam, B.x + o.ix * k, B.y + o.iy * k), k / cam.zoom, o.yaw === undefined ? 0.10 : o.yaw, -0.03, o.pitch || 0), 0);
  prBall(B.x, B.y, B.r, t, () => { prGlass(ctx, Pi, geo, 1); prBones(ctx, Pi, geo, { lit: o.lit, hot: o.hot, joints: o.joints }); prBase(ctx, Pi, geo, { w: 0.34 }); });
  if (o.moleTop) { mole(); screenSpace(); }
  return { Pi, geo };
}
SC.ball = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, cam = cxx(530, 930, 1.08 + 0.04 * lt / D), inn = ramp(t, shot.start - 0.02, shot.start + 0.24, E.outBack), B = { x: lerp(-260, 588, inn), y: 858 + 40 * (1 - inn), r: 292 };
  const run = ramp(t, c.your_w - 0.10, c.start_w - 0.04, E.inOutSine), lit = {}; FK_ORD.forEach((k, i) => { lit[k] = 0.70 * clamp(run * 1.35 - 0.10 * i); });
  prBallShot(t, cam, B, 44, { face: prMixF([[0, prF('confused', { lookX: -0.7, lookY: 0.5 })], [c.ball_in + 0.18, prF('worried', { lookX: -0.75, lookY: 0.7, browY: 1.0, mouthOpen: 0.6 })]], t), up: 44, ix: -0.2, iy: 9.6, lit, hot: 0, joints: {},
    mx: -26, moleTop: true, mole: { mood: 'awe', nose: [54, -80], hot: 0.6, look: [0.9, 0.05], armN: moQ(MP.x - 26, MP.y, MP.s, unproj(cam, B.x - 262, B.y + 128)), armF: moQ(MP.x - 26, MP.y, MP.s, unproj(cam, B.x - 232, B.y - 176)), pawN: 0.1, pawF: 0.2, lean: 0.04 * inn } });
  return { focus: [B.x, B.y] };
};
SC.inside = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, cam = cxx(540, 860, 1.42 + 0.05 * lt / D), B = { x: 500, y: 800, r: 452 }, k = 78, lit = {}, joints = {}, down = ramp(t, c.start_w - 0.02, c.inside_w + 0.02, E.inOutSine), seq = ['L', 'R', 'M', 'I'];
  FK_ORD.forEach((kk, i) => { lit[kk] = lerp(0.70, 1.03, clamp(down * 1.2 - 0.05 * i)); }); seq.forEach((kk, i) => { joints[kk] = ramp(t, c.joints[i], c.joints[i] + 0.14); });
  const bend = E.inOutSine(inv(c.inside_end + 0.16, c.inside_end + 0.58, t)), nod = 0.16 * Math.sin(PI * 2 * inv(c.inside_end + 0.66, shot.end + 0.1, t));
  const r = prBallShot(t, cam, B, k, { fold: 0.03 + (0.66 + nod) * bend, yaw: 0.10 + 0.62 * bend, pitch: -0.10 * bend, face: prF('worried', { lookX: -0.8, lookY: 0.4, browY: 1.1, mouthOpen: 0.8, eyeOpen: 1.25 }), ix: -0.2, iy: 9.2, lit, hot: 1, joints, mx: -46, mole: { mood: 'awe', nose: [56, -80], look: [0.9, 0], hot: 0.5, armN: [40, -60], armF: [46, -100] } });
  const p = r.Pi.ph(prBaseMid(r.geo)), j = r.Pi.ph([1.02, 8.7, 0]);
  moTag('THE LINE', 262, 540, popK(t, shot.start + 0.02, shot.end + 1, 0.10), TAG.gold, [p[0] - 20, p[1] - 8], 48, MO.ink); moTag('FINGERS START HERE', 540, 1142, popK(t, c.joints[3] - 0.02, shot.end + 1, 0.10), TAG.pink, [j[0] + 4, j[1] + 40], 44);
  return { focus: [B.x, B.y] };
};
// ---------------------------------------------------------------- the other side: his hand turns over, the mole ducks behind it
const prKn = { I: '#FF5C8A', M: '#FFC81F', R: '#3FE0C0', L: '#4FB8FF' };
function prKnMarks(P2, G, K, big = 1) { FK_ORD.forEach((k) => { const a = K[k] || 0; if (a < 0.02) return; const F = FK_F[k], q = P2.ph([F.x, F.y - 0.05, -1.10]), z = E.outBack(clamp(a), 2.2); screenSpace(); circle(ctx, q[0], q[1], 0.50 * q[2] * z * big + 4, MO.ink); circle(ctx, q[0], q[1], 0.50 * q[2] * z * big, prKn[k]); paint(() => circle(ctx, q[0] - 0.15 * q[2], q[1] - 0.16 * q[2], 0.12 * q[2] * z, '#FFFFFF')); softDot(gctx, q[0], q[1], 1.3 * q[2], prKn[k], 0.36 * clamp(a)); }); }
SC.flip = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, cam = cxx(524, 880, 1.16 + 0.05 * lt / D), fl = snapRamp(t, c.flip_w + 0.04, c.flip_w + 0.40, { pre: 0.10, ant: 0.05, over: 0.05 }), geo = prGeo({ fold: 0.04, spread: 1, t, thumb: 'side', thumb2: 'out', thumbK: ramp(t, c.flip_w + 0.10, c.flip_w + 0.36) }), duck = ramp(t, c.flip_w + 0.04, c.flip_w + 0.20, E.outCubic) * (1 - 0.55 * ramp(t, c.over_end - 0.10, c.over_end + 0.20, E.outBack));
  prTent(cam, t, { dy: -60 });
  const mole = () => { applyCam(cam); prMole(ctx, MP.x - 26, MP.y + 40 + 150 * duck, MP.s, t, { mood: duck > 0.7 ? 'squint' : 'awe', nose: [lerp(60, 48, duck), lerp(-76, -68, duck)], plaster: true, look: [0.8, -0.5], lean: -0.10 * duck, squash: 0.08 * duck, hatRot: -0.22 * duck, armN: [lerp(30, 34, duck), lerp(-46, -88, duck)], armF: [44, lerp(-52, -92, duck)] }); screenSpace(); };
  const A = prArmAt(cam, 586, 1186, 43, 0.12, -0.04, 0, { geo, phi: -PI * fl, under: mole, after: (P2, G) => { if (fl < 0.5) prBase(ctx, P2, G, { w: 0.36 }); } });
  const f = prMixF([[0, prF('calm', { lookX: -0.7, lookY: 0.2, browY: 0.2 })], [c.flip_w + 0.30, prF('calm', { lookX: -0.75, lookY: 0.1, eyeOpen: 1.15, browY: 0.55, mouth: 'grin', mouthOpen: 0.35 })]], t);
  prHero(cam, t, Object.assign({}, HK, { x: 866, face: f, hrot: 0.04, arm: A, table: { props: prProps(t) } }));
  return { focus: [540, 760] };
};
// closer: the mole hops over his four knuckles, a light and a note each
SC.knuck = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, cam = cxx(560, 930, 1.30 + 0.06 * lt / D), K = {}, H = c.kn, seq = ['I', 'M', 'R', 'L'], f = {};
  seq.forEach((k, i) => { K[k] = ramp(t, H[i], H[i] + 0.08); f[k] = 0.04 + 0.12 * popK(t, H[i], H[i] + 0.20, 0.03, 0.16); });
  prTent(cam, t, { dy: -120 });
  const A = prArmAt(cam, 612, 1330, 58, 0.10, -0.03, 0.14, { phi: PI, geo: prGeo({ f, spread: 1.1, t, thumb: 'out' }), draw: { knuck: { I: 0.4 + 0.6 * K.I, M: 0.4 + 0.6 * K.M, R: 0.4 + 0.6 * K.R, L: 0.4 + 0.6 * K.L } }, after: (P2, G) => prKnMarks(P2, G, K, 0.95) });
  const ff = prMixF([[0, prF('calm', { lookX: -0.7, lookY: 0.6, browY: 0.3, mouth: 'grin', mouthOpen: 0.3 })], [H[0], prF('grin', { lookX: -0.6, lookY: 0.65, browY: 0.7, mouthOpen: 0.7 })]], t);
  const r = prHero(cam, t, { x: 930, y: 1690, s: 2.2, face: ff, hrot: 0.05, hdx: -4, hdy: 6, arm: A, table: { y: 1300, props: () => {} } }), P2 = r.S.P2, Tt = P2.ph(fkLerp(r.S.G.thumb.pts[2], r.S.G.thumb.pts[3], 0.72));
  H.forEach((h, i) => { const u = inv(h, h + 0.30, t), F = FK_F[seq[i]], q = P2.ph([F.x, F.y, -1.2]); if (u > 0 && u < 1) shockLines(q[0], q[1], 48, u, 8, prKn[seq[i]], i + 1); });
  const pts = [[Tt[0] - 6, Tt[1] - 34]].concat(seq.map((k) => { const F = FK_F[k], q = P2.ph([F.x, F.y - 0.05, -1.10]); return [q[0], q[1] - 26]; })), tm = [H[0] - 0.24, ...H]; let i = 0; while (i < 4 && t >= tm[i + 1]) i++;
  const u = i < 4 ? inv(tm[i] + 0.035, tm[i + 1], t) : 0, air = Math.sin(PI * u), a = pts[i], b = pts[Math.min(4, i + 1)], land = i > 0 ? popK(t, tm[i], tm[i] + 0.12, 0.02, 0.10) : 0, x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u) - (i ? 74 : 120) * air - (i === 0 && u <= 0 ? 7 * Math.abs(Math.sin(t * 13)) : 0);
  screenSpace(); prMole(ctx, x, y, 2.05, t, { still: true, mood: i === 4 ? 'proud' : 'awe', nose: [54, -74 - 8 * air], plaster: true, look: [0.8, 0.5], armN: [lerp(-22, -34, air), lerp(-36, -70, air)], armF: [lerp(40, 46, air), lerp(-36, -78, air)], squash: 0.26 * land - 0.10 * air, lean: 0.10 * (u > 0 && u < 1 ? 1 - 2 * u : 0), hatUp: 10 * air });
  return { focus: [600, 860] };
};
// the hand shuts and opens on the four lights; the colour runs up the fingers from there
SC.start = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, cam = cxx(500, 850, 1.10 + 0.05 * lt / D), sh = ramp(t, c.thats_w - 0.02, c.thats_w + 0.20, E.inOutSine), op = ramp(t, c.they_w - 0.02, c.they_w + 0.30, E.outBack), run = ramp(t, c.they_w + 0.02, c.start_end - 0.06, E.inOutSine), seq = ['I', 'M', 'R', 'L'], f = {};
  seq.forEach((k, i) => { f[k] = 0.03 + 0.86 * sh * (1 - op) + 0.17 * Math.sin(PI * inv(c.start_end - 0.10 + 0.075 * i, c.start_end + 0.20 + 0.075 * i, t)); });
  prTent(cam, t, { dy: 150, chart: false });
  const geo = prGeo({ f, spread: 1, t, thumb: 'out' }), K = { I: 1, M: 1, R: 1, L: 1 }, bump = 0.55 + 0.45 * popK(t, c.thats_w + 0.10, c.they_w + 0.1, 0.10, 0.2), A = prArmAt(cam, 430, 1226, 50, 0.10, 0.02, -0.05, { phi: PI, geo, draw: { knuck: { I: bump, M: bump, R: bump, L: bump } }, after: (P2, G) => { paint(() => { for (const k of FK_ORD) { const S = []; for (let s = 0; s < 3; s++) for (let j = 0; j <= 5; j++) S.push(P2.ph(fkSegPt(G, k, s, j / 5, 'back', 1.0))); const n = Math.max(2, Math.ceil(S.length * run)); if (run > 0.02) { poly(ctx, S.slice(0, n), 0.62 * S[0][2], rgba(MO.ink, 0.6)); poly(ctx, S.slice(0, n), 0.40 * S[0][2], prKn[k]); gctx.save(); gctx.setTransform(0.5, 0, 0, 0.5, 0, 0); poly(gctx, S.slice(0, n), 0.8 * S[0][2], rgba(prKn[k], 0.34)); gctx.restore(); } } }); prKnMarks(P2, G, K, 0.9 + 0.35 * popK(t, c.thats_w + 0.02, c.they_w, 0.08, 0.2)); } });
  prHero(cam, t, { x: 842, y: 1840, s: 2.62, face: prMixF([[0, prF('grin', { lookX: -0.85, lookY: 0.15, browY: 0.7, mouthOpen: 0.8 })], [c.start_end - 0.05, prF('calm', { lookX: -0.8, lookY: 0.1, browY: 0.5, mouth: 'grin', mouthOpen: 0.5 })]], t), hrot: -0.05, hdx: -4, arm: A, table: { y: 1220, props: () => {} } });
  return { focus: [420, 760] };
};
// ---------------------------------------------------------------- how long is a finger? one stripe down the pointer: it stops at the line, then it runs on down to the knuckle
function prStripeShot(t, cam, o) {
  const c = cu(), w = o.w || onScr(cam, 462, 1236), geo = prGeo({ f: o.f || {}, fold: 0.03, spread: 1, t, thumb: 'out' });
  prTent(cam, t, { dy: o.dy || 0, chart: false });
  const more = o.more || 0, oth = o.oth || [0, 0, 0], vl = (k) => { const L = FK_F[k].len; return (L[1] + L[2] + L[0] * (1 - PR_UB)) / (L[0] + L[1] + L[2]); };
  const A = prArmAt(cam, w[0], w[1], o.k || 46 * cam.zoom, 0.06, -0.01, 0, { geo, phi: PI, draw: { knuck: { I: 0.7, M: 0.7, R: 0.7, L: 0.7 } }, after: (P2, G) => { const BL = prSpline(FK_ORD.map((k) => { const F = G.f[k], p = fkLerp(F.pts[0], F.pts[1], PR_UB); return [p[0], p[1], p[2] - F.rad[0] * 1.02]; }), 6), ex = (p, q, d) => [p[0] + (p[0] - q[0]) * d, p[1] + (p[1] - q[1]) * d, p[2]]; BL.unshift(ex(BL[0], BL[3], 0.9)); BL.push(ex(BL[BL.length - 1], BL[BL.length - 4], 0.9)); prDash(ctx, P2.ph, BL, { col: '#FFB400', w: 0.28 }); } });
  const r = prHero(cam, t, { x: o.hx || 872, y: o.hy || 1846, s: o.hs || 2.5, face: o.face, hrot: o.hrot || 0, hdx: -4, hdy: o.hdy || 0, arm: A, table: { y: 1216, props: o.props || (() => {}) } });
  const P2 = r.S.P2, G = r.S.G, at = (v, k = 'I') => { const L = FK_F[k].len, T3 = L[0] + L[1] + L[2]; let s = v * T3; for (let i = 2; i >= 0; i--) { if (s <= L[i] || i === 0) return P2.ph(fkSegPt(G, k, i, clamp(1 - s / L[i]), 'back', 1.02)); s -= L[i]; } }, vL = vl('I');
  const v1 = Math.max(0.03, vL * (o.run === undefined ? 1 : o.run)), v2 = vL + (1 - vL) * more, seg = (a, b, col, fin = 'I') => { const Q = []; for (let i = 0; i <= 14; i++) Q.push(at(lerp(a, b, i / 14), fin)); const k = Q[0][2]; paint(() => { poly(ctx, Q, 0.86 * k, MO.ink); poly(ctx, Q, 0.62 * k, '#FFFFFF'); poly(ctx, Q, 0.42 * k, col); }); return Q[14]; };
  screenSpace(); ['M', 'R', 'L'].forEach((k, i) => { if (oth[i] > 0.02) { const a = vl(k), e = seg(a, a + (1 - a) * clamp(oth[i]), TAG.pink, k); softDot(gctx, e[0] / 1, e[1] / 1, 40, TAG.pink, 0.4 * clamp(oth[i])); } });
  let e; if (more > 0.01) e = seg(vL, Math.max(vL + 0.01, v2), TAG.pink); const e1 = seg(0.0, more > 0.01 ? vL : v1, '#FFC21F'); e = e || e1;
  // the mole on the end of it, like a fireman on a pole
  const p = unproj(cam, e[0], e[1]), ms = o.ms || 1.62; applyCam(cam); ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(o.sw || 0); prMole(ctx, 3, 12 + 180 * ms, ms, t, { still: true, mood: o.mood || 'calm', nose: [52, -72], plaster: true, look: [0.8, -0.5], armN: [-9, -184], armF: [7, -176], pawN: -PI / 2, pawF: -PI / 2, grip: true, hatUp: o.hat || 0 }); ctx.restore(); screenSpace();
  return { r, P2, G, at, vL };
}
SC.long = (lt, t, shot) => {
  const c = cu(), t1 = c.back_w + 0.06, run = ramp(t, shot.start + 0.08, t1, (x) => x * x * (1.6 - 0.6 * x)), d = t - t1, cam = cxx(398, lerp(610, 806, E.inOutSine(inv(shot.start, t1 + 0.05, t))) + (d > 0 ? 9 * Math.exp(-d * 9) * Math.sin(d * 40) : 0), 1.62 - 0.03 * E.inOutSine(inv(shot.start, shot.end, t)));
  const S = prStripeShot(t, cam, { run, ms: 1.36, dy: -60, hx: 1030, hy: 1846, hs: 2.4, mood: d < 0 ? 'awe' : d < 0.22 ? 'squint' : 'calm', hat: d < 0 ? 26 * run : 26 * Math.exp(-d * 10), sw: d < 0 ? 0.05 * Math.sin(t * 22) : 0.20 * Math.exp(-d * 5) * Math.sin(d * 18), face: prF('calm', { lookX: -0.8, lookY: 0.2, browY: 0.5, eyeOpen: 1.15, mouth: 'o', mouthOpen: 0.2 }) });
  // speed lines beside the pole
  if (d < 0 && run > 0.02) { const e = S.at(Math.max(0.03, S.vL * run)); paint(() => { for (let i = 0; i < 6; i++) { const x = e[0] + [-92, -70, 74, 96, 118, -114][i], y = e[1] - 70 - 60 * ((i * 0.37 + t * 9) % 1); ctx.lineCap = 'round'; ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 60 - 26 * (i % 3)); ctx.stroke(); } }); }
  if (d > 0 && d < 0.3) { const e = S.at(S.vL); shockLines(e[0], e[1], 70, d / 0.3, 9, '#FFF1B8', 3); }
  const q = S.P2.ph([-0.2, 11.15, -1.0]); moTag('THE LINE', 700, 1052, popK(t, t1, shot.end + 1, 0.10), TAG.gold, [q[0] + 18, q[1] + 16], 54, MO.ink);
  return { focus: [440, 760] };
};
SC.longer = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, cam = cxx(500, 836, 1.24 + 0.06 * lt / D), k = popK(t, c.kl_w + 0.02, shot.end + 1, 0.08), d = t - c.kl_w, more = d < 0 ? 0 : clamp(1 - Math.exp(-d * 30)) + 0.42 * Math.exp(-d * 6) * Math.sin(d * 24) * (d > 0.04 ? 1 : 0), oth = [0, 1, 2].map((i) => { const a = t - (c.longer_w + 0.02 + 0.13 * i); return a < 0 ? 0 : 1 - Math.exp(-a * 24); }), f = {};
  ['M', 'R', 'L'].forEach((q, i) => { f[q] = 0.03 + 0.10 * popK(t, c.longer_w + 0.02 + 0.13 * i, c.longer_w + 0.26 + 0.13 * i, 0.04, 0.18); }); f.I = 0.03;
  const Q = prStripeShot(t, cam, { w: [532, 1452], k: 64 + 2 * lt / D, hx: 798, hy: 1600, hs: 2.2, ms: 1.20, dy: 60, more, oth, f, sw: 0.10 * Math.sin((t - c.so_w) * 8) * (d < 0 ? 1 : 0.4 + 2.4 * Math.exp(-d * 2)), mood: d < 0.04 ? 'calm' : d < 0.55 ? 'shock' : 'awe', face: prMixF([[0, prF('calm', { lookX: -0.8, lookY: 0.3, browY: 0.3 })], [c.kl_w + 0.04, prF('startled', { lookX: -0.8, lookY: 0.3, browY: 0.9, mouthOpen: 0.35 }), 0.06]], t), hdy: -4 * popK(t, c.kl_w, c.kl_w + 0.3) });
  // the part he never counted: a bracket beside it, and its name
  const a = Q.at(Q.vL), b = Q.at(1), kx = 46, bk = E.outBack(k, 2.0), y1 = lerp(a[1], b[1], clamp(k)); screenSpace();
  if (k > 0.02) paint(() => { for (const [wd, col] of [[19, MO.ink], [10, '#FFFFFF']]) { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = wd; ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(a[0] + kx - 16, a[1] + 6); ctx.lineTo(a[0] + kx + 6, a[1] + 6); ctx.lineTo(b[0] + kx + 6, y1); ctx.lineTo(b[0] + kx - 16, y1); ctx.stroke(); } });
  moTag('+1 KNUCKLE', 566, 1104, k, TAG.pink, [b[0] + kx + 16, b[1] - 4], 62 + 4 * bk);
  return { focus: [420, 760] };
};
// ---------------------------------------------------------------- the palm reader's big moment: the fold is the HEART line. The mole on the little finger's side, him on the other
function prHearts(t, t0, P, n, o = {}) { screenSpace(); for (let i = 0; i < n; i++) { const b = t0 + i * (o.gap || 0.11), d = t - b; if (d < 0) continue; const q = P[Math.floor(hash(i * 3.3) * (P.length - 1))], life = 1.5, u = d / life; if (u > 1) continue; const x = Math.min(o.max || 1e4, q[0] + 60 * Math.sin(d * 3 + i) + 40 * (hash(i * 7.1) - 0.5) * u * 3), y = q[1] - 420 * u, s = (26 + 26 * hash(i * 1.7)) * Math.min(1, d * 7) * (1 - 0.3 * u); moHeart(ctx, x, y, s, ['#FF2F6E', '#FF6FA0', '#FF4B4B'][i % 3], 0.3 * Math.sin(d * 4 + i)); softDot(gctx, x, y, s * 1.8, '#FF4F8A', 0.20); } }
function prPalmClose(t, cam, o) {
  prTent(cam, t, { rose: o.rose, rx: 480, ry: 800, dy: o.dy || 0, chart: false });
  const A = prArmAt(cam, o.w[0], o.w[1], o.k, o.yaw === undefined ? 0.08 : o.yaw, -0.03, o.pitch || -0.08, { geo: prGeo({ fold: o.fold, spread: 1, t }), draw: { creases: 1 }, after: o.after });
  return prHero(cam, t, { x: o.hx, y: o.hy, s: o.hs, face: o.face, hrot: o.hrot || 0, hdx: o.hdx || 0, hdy: o.hdy || 0, arm: A, table: { y: o.ty || 1250, props: () => {} } });
}
const PM = { x: 176, y: 1290, s: 3.3 };
SC.fold = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, cam = cxx(540, 880, 1.12 + 0.07 * lt / D), t1 = shot.start + 0.16, t2 = c.fold2 + 0.10, cl = (a) => ramp(t, a, a + 0.13, E.inQuad) * (1 - ramp(t, a + 0.17, a + 0.34, E.inOutSine)), shut = Math.max(cl(t1), cl(t2)), fo = 0.22 + 0.76 * shut, hit = Math.max(popK(t, t1 + 0.11, t1 + 0.30, 0.03, 0.15), popK(t, t2 + 0.11, t2 + 0.30, 0.03, 0.15));
  prTent(cam, t, { dy: 40, chart: false });
  const mole = () => { applyCam(cam); prMole(ctx, 196, 1396, 3.7, t, { mood: hit > 0.2 ? 'squint' : 'awe', nose: [lerp(58, 48, hit), lerp(-86, -74, hit)], plaster: true, look: [0.8, -0.8], squash: 0.13 * hit, hatRot: -0.10 * hit, armN: [26, lerp(-46, -66, hit)], armF: [40, lerp(-50, -72, hit)] }); screenSpace(); };
  const w = [694, 1500], r = prHero(cam, t, { x: 930, y: 1560, s: 2.1, face: prMixF([[0, prF('calm', { lookX: -0.8, lookY: 0.5, browY: 0.5, eyeOpen: 1.1 })], [t2 + 0.10, prF('calm', { lookX: -0.8, lookY: 0.5, browY: 0.75, eyeOpen: 1.2, mouth: 'o', mouthOpen: 0.2 })]], t), hrot: -0.05, hdy: 6, table: { y: 1262, props: () => {} },
    arm: prArmAt(cam, w[0], w[1], 80 * (1 + 0.04 * lt / D), 1.02, -0.02, -0.16, { geo: prGeo({ fold: fo, spread: 0.6, t }), under: mole, after: (P2) => { prDash(ctx, P2.ph, PR_S.fold, { a: 1, w: 0.36, run: (t - shot.start) * 3 }); } }) });
  const q = r.S.P2.ph([-0.6, 8.0, 1.2]); moTag('THE FOLD', 640, 1130, popK(t, shot.start + 0.03, shot.end + 1, 0.10), TAG.red, [q[0] + 8, q[1] + 20], 56);
  return { focus: [480, 800] };
};
SC.heart = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, cam = cxx(540, 900, 1.06 + 0.09 * lt / D), gl = 0.8 + 0.2 * Math.sin(t * 9), w = onScr(cam, 646, 1322); let P = [];
  prPalmClose(t, cam, { w, k: 54 * cam.zoom, fold: 0.03, rose: 0.62, hx: 936, hy: 1500, hs: 2.0, hrot: -0.04, hdx: -4, hdy: 2, ty: 1290, face: prMixF([[0, prF('calm', { lookX: -0.7, lookY: 0.5, browY: 0.3 })], [c.read_w + 0.1, prF('annoyed', { lookX: 0.3, lookY: -1.0, blink: 0.22, browY: 0.25, mouth: 'flat' })]], t),
    after: (P2) => { const tr = ramp(t, shot.start + 0.04, shot.start + 0.24); prDash(ctx, P2.ph, PR_S.fold, { a: 1 - tr, w: 0.36, run: (t - shot.start) * 3 }); P = prCrease(ctx, P2, 1, { heart: true, noDark: true, col: PRC.pink, a: Math.max(0.03, tr), w: 0.44, glow: 1.6 * gl }) || []; } });
  const hm = { x: 122, y: 1450, s: 4.5 }, st0 = P.length ? moQ(hm.x, hm.y, hm.s, unproj(cam, P[0][0], P[0][1])) : [42, -110]; applyCam(cam); prMole(ctx, hm.x, hm.y, hm.s, t, { mood: 'love', nose: [st0[0] - 7, st0[1] + 6 + 1.2 * Math.sin(t * 6)], look: [0.8, -0.4], plaster: true, armN: [22, -44 + 1.5 * Math.sin(t * 7)], armF: [30, -46 + 1.5 * Math.sin(t * 7)], pawN: -1.1, pawF: -1.9, lean: 0.03 * Math.sin(t * 5), open: 0.8 });
  if (P.length) prHearts(t, c.palmr_w - 0.05, P, 22, { gap: 0.085, max: 700 });
  if (P.length) moTag('HEART LINE', 650, 1106, popK(t, c.heart_w - 0.06, shot.end + 1, 0.08), TAG.pink, [P[16][0], P[16][1] + 18], 60);
  return { focus: [520, 800] };
};
// silence... then a door hinge lands on it
SC.hinge = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, cam = cxx(530, 890, 1.17 + 0.03 * lt / D), KH = 67, d = t - c.clang, on = d >= -0.001, cr = 0.78 * E.inOutSine(inv(c.creak - 0.06, c.creak + 0.34, t)) - 0.36 * E.inOutSine(inv(c.creak + 0.36, c.creak + 0.62, t)) + 0.10 * Math.sin(PI * inv(c.clang, c.clang + 0.2, t)), yw = 0.12 + 0.52 * E.inOutSine(inv(c.hinge_w - 0.02, c.creak + 0.06, t)), w = onScr(cam, 506, 1384), drop = on ? 0 : lerp(26, 0, ramp(t, c.clang - 0.10, c.clang, E.inCubic));
  const r = prPalmClose(t, cam, { w, k: KH * cam.zoom, fold: 0.03 + cr, pitch: -0.16, yaw: yw, rose: 0.62 * (1 - ramp(t, c.clang, c.clang + 0.12)), hx: 896, hy: 1560, hs: 2.1, hrot: -0.08, hdx: -4, hdy: on ? 4 : 0, ty: 1300, face: on ? prMixF([[0, prF('startled', { lookX: -0.7, lookY: 0.7 })], [c.clang + 0.34, prF('calm', { lookX: -0.7, lookY: 0.55, browY: 0.45, mouth: 'grin', mouthOpen: 0.35 })]], t) : prF('annoyed', { lookX: 0.3, lookY: -1.0, blink: 0.22, browY: 0.25, mouth: 'flat' }),
    after: (P2, G) => { prCrease(ctx, P2, 1, { heart: true, noDark: true, col: PRC.pink, a: on ? 0 : 1, w: 0.44, glow: 1.4 }); if (t > c.clang - 0.10) { screenSpace(); ctx.save(); const m = P2.ph([0, 7.9, 1.3]), z = 1 + 0.030 * drop; ctx.translate(m[0], m[1] - drop * 14); ctx.scale(z, z); ctx.translate(-m[0], -m[1]); prHinge(ctx, P2, G, 1, { s: 0.80 }); ctx.restore(); } } });
  // the hearts hang still, then fall like stones
  screenSpace(); const base = r.S.P2.ph([0, 8, 1.2]); for (let i = 0; i < 12; i++) { const x0 = 170 + 530 * hash(i * 3.3 + 1), y0 = 470 + 300 * hash(i * 5.7 + 2), s = 28 + 26 * hash(i * 1.9), dd = Math.max(0, d - 0.018 * i), y = y0 + (on ? 2600 * dd * dd : 5 * Math.sin(t * 3 + i)); if (y < 1500) moHeart(ctx, x0, y, s, on ? '#9A8FB8' : ['#FF2F6E', '#FF6FA0', '#FF4B4B'][i % 3], (on ? dd * 5 * (i % 2 ? 1 : -1) : 0.2 * Math.sin(i)), on ? '#4C4470' : '#8E0F3E'); }
  applyCam(cam); prMole(ctx, PM.x - 26, PM.y + 96, PM.s, t, { mood: on ? (d < 0.40 ? 'shock' : 'flat') : 'love', nose: [50, on ? -80 : -88], look: on ? [0.8, 0.1] : [0.8, 0], plaster: true, armN: [on ? 14 : 20, on ? -28 : -47], armF: [on ? 34 : 28, on ? -26 : -48], pawN: on ? null : -1.1, pawF: on ? null : -1.9, open: on ? (d < 0.4 ? 1 : 0) : 0.8, hatUp: on ? 26 * popK(t, c.clang, c.clang + 0.34, 0.05, 0.2) : 0, hatRot: on ? -0.34 * ramp(t, c.clang + 0.3, c.clang + 0.5) : 0, squash: on ? 0.08 * popK(t, c.clang, c.clang + 0.2, 0.03, 0.14) : 0 });
  screenSpace(); if (on && d < 0.30) shockLines(base[0], base[1], 330, d / 0.30, 16, '#FFF1B8', 4);
  return { focus: [base[0], base[1]] };
};
// ---------------------------------------------------------------- new lines: the mole as a surgeon with a gold marker (nose out of its mask)
function prPen(c, x, y, a, s) { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.beginPath(); c.moveTo(0, 0); c.lineTo(17, -8); c.lineTo(17, 8); c.closePath(); c.fillStyle = '#FFC81F'; c.fill(); rrect(c, 15, -11, 22, 22, 4); c.fillStyle = '#F4F7FF'; c.fill(); rrect(c, 34, -15, 104, 30, 8); c.fillStyle = '#FFC81F'; c.fill(); rrect(c, 112, -15, 30, 30, 8); c.fillStyle = '#4A1238'; c.fill(); paint(() => { rrect(c, 40, -10, 66, 7, 3); c.fillStyle = 'rgba(255,255,255,0.75)'; c.fill(); }); c.restore(); }
SC.gear = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, cam = cxx(480, 880, 1.10 + 0.07 * lt / D), g = ramp(t, c.surg_w - 0.16, c.surg_w + 0.02, E.outCubic), sg = popK(t, c.paid_w - 0.06, shot.end + 1, 0.10);
  prTent(cam, t, { dy: 130 });
  prHero(cam, t, { x: 850, y: 1886, s: 2.45, armL: true, leftUp: true, face: prMixF([[0, prF('annoyed', { lookX: -0.7, lookY: 0.3, blink: 0.25 })], [c.surg_w, prF('nervous', { lookX: -0.85, lookY: 0.2 })]], t), hrot: -0.04, table: { y: 1200, props: () => { prCandles(1010, 1238, 0.9, t); } } });
  applyCam(cam); prMole(ctx, 316, 1262, 5.2, t, { mood: 'awe', nose: [58, -84], plaster: true, gear: g, look: [0.9, -0.1], lean: 0.02 * Math.sin(t * 5), armN: [40, -36 - 6 * g], pawN: -0.5, armF: [40, -18], open: 0, squash: 0.07 * popK(t, c.surg_w - 0.04, c.surg_w + 0.16, 0.04, 0.12), item: (cx, n) => { if (g > 0.3) { const w3 = 0.06 * Math.sin(t * 9); prPen(cx, n[0] + 25, n[1] - 27, 2.32 + w3, 0.36); moPaw(cx, n[0] + 2, n[1] - 1, 0.6, 1.0, 0.05); } } });
  prSign2(706, 478 + 8 * Math.sin(t * 6), 1.0, sg, 'LUCKY', 'LINES', 0.04 + 0.05 * Math.sin(t * 7) * Math.exp(-(t - c.paid_w) * 2));
  if (g > 0.2) { const l = toScreen(cam, 316 + 2 * 5.2, 1262 - 104 * 5.2); screenSpace(); softDot(gctx, l[0], l[1], 170, '#FFF3C0', 0.45 * g); }
  return { focus: [400, 800] };
};
// four gold lines, zip, zip, zip, zip; then its other paw finds HIS nose
const PR_G = (() => { const H2 = []; for (let i = 0; i <= 30; i++) { const a = -PI / 2 + i / 30 * PI * 2; H2.push([-1.0 + 1.25 * Math.pow(Math.cos(a), 3) * 1.0 * (Math.cos(a) > 0 ? 1 : 1), 3.4 + 0.92 * (Math.sin(a) + 0.38 * Math.pow(Math.abs(Math.cos(a)), 1.1)), 1.72]); }
  return [prSpline([[0.6, 0.8, 1.35], [0.2, 3.0, 1.6], [0.9, 5.2, 1.5], [0.5, 7.0, 1.4], [1.0, 9.6, 1.25]]), prSpline([[-3.7, 5.6, 0.6], [-2.2, 6.1, 1.4], [-0.6, 5.5, 1.5], [1.2, 6.0, 1.5], [2.9, 7.6, 1.2]]), prSpline([[3.4, 5.6, 1.2], [2.3, 4.4, 1.7], [2.0, 2.8, 1.7], [2.9, 1.6, 1.5]]), prSpline([[-3.4, 7.6, 0.8], [-2.4, 8.4, 1.15], [-1.0, 8.9, 1.2], [0.6, 9.0, 1.2], [2.4, 8.6, 1.1], [3.6, 8.0, 0.8]])]; })();
SC.draw = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, cam = cxx(520, 860, 1.14 + 0.05 * lt / D), honk = popK(t, c.boop, c.boop + 0.34, 0.03, 0.24), hk = { x: 846, y: 1850, s: 2.5 }, t0 = shot.start - 0.04, step = (c.boop - 0.22 - t0) / 4, U = PR_G.map((_, i) => ramp(t, t0 + i * step, t0 + (i + 0.86) * step, E.inOutSine));
  prTent(cam, t, { chart: false });
  const f = prMixF([[0, prF('worried', { lookX: -0.8, lookY: 0.5 })], [c.boop - 0.03, prF('startled', { cross: 1, lookX: 0, lookY: 0.6, browY: 0.9 }), 0.05]], t), w = onScr(cam, 300, 1160);
  const r = prHero(cam, t, Object.assign({}, hk, { face: f, hrot: 0.02 - 0.05 * honk, arm: prArmAt(cam, w[0], w[1], 40 * cam.zoom, 0.06, 0.02, 0, { geo: prGeo({ fold: 0.03, spread: 1, t }), after: (P2) => { PR_G.forEach((L, i) => prStroke(ctx, P2.ph, L, { u: U[i], w: 0.40, col: '#FFD21F', glow: 1.3 })); } }), table: { y: 1214, props: () => {} } }));
  const P2 = r.S.P2, cur = Math.max(0, U.findIndex((u) => u < 1)), done = U[3] >= 1, i0 = done ? 3 : cur, L = PR_G[i0], hd = P2.ph(L[Math.min(L.length - 1, Math.max(0, Math.ceil(L.length * U[i0]) - 1))]);
  screenSpace(); for (let i = 0; i < 4; i++) if (U[i] >= 1) { const e = P2.ph(PR_G[i][PR_G[i].length - 1]), a = popK(t, t0 + (i + 0.84) * step, 99, 0.10); moStar(ctx, e[0], e[1], 25 * E.outBack(clamp(a), 2), '#FFFFFF', 0.2 + i); moStar(ctx, e[0], e[1], 18 * E.outBack(clamp(a), 2), '#FFC21F', 0.2 + i); softDot(gctx, e[0], e[1], 50, '#FFC21F', 0.4 * a); }
  const ns = toScreen(cam, hk.x, hk.y - (470 - 14) * hk.s), mx = 590, my = 1236, ms = 2.7, uq = (q) => { const p = moQ(mx, my, ms, unproj(cam, q[0], q[1])); return [-p[0], p[1]]; }, pen = uq(hd), nq = uq([ns[0] - 34, ns[1] + 2]), re = ramp(t, c.boop - 0.15, c.boop, E.inCubic) * (1 - ramp(t, c.boop + 0.30, c.boop + 0.44, E.inOutSine)), stuck = t >= c.boop + 0.02;
  applyCam(cam); prMole(ctx, mx, my, ms, t, { flip: true, gear: 1, plaster: !stuck, mood: t < c.boop ? 'calm' : t < c.boop + 0.40 ? 'awe' : 'proud', nose: [56, -78], look: [0.9, -0.2], armF: [40, -50], pawF: -1.0, armN: done ? [lerp(20, nq[0], re), lerp(-34, nq[1], re)] : [pen[0] - 40, pen[1] + 26], pawN: null, lean: -0.05 * re, item: (g, n) => { if (!done) { prPen(g, pen[0], pen[1], Math.atan2(n[1] - pen[1], n[0] - pen[0]), 0.36); moPaw(g, n[0], n[1], Math.atan2(pen[1] - n[1], pen[0] - n[0]), 0.95, 0.05); } } });
  screenSpace(); if (t >= c.boop - 0.01) { circle(ctx, ns[0], ns[1], 32 * (1 + 0.35 * honk), '#8E0F2A'); circle(ctx, ns[0], ns[1], 26 * (1 + 0.35 * honk), '#FF2A3F'); paint(() => circle(ctx, ns[0] - 8, ns[1] - 9, 6, '#FFFFFF')); if (re > 0.6 && t >= c.boop - 0.01) moPaw(ctx, ns[0] - 30, ns[1] + 26, -0.72, 3.0 * cam.zoom, 0.35 + 0.4 * (1 - honk)); if (t > c.boop + 0.36) moPlaster(ctx, ns[0], ns[1] + 2, 2.5); const u = inv(c.boop, c.boop + 0.38, t); if (u > 0 && u < 1) paint(() => { for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const q = 58 + 26 * i + 22 * E.outCubic(u); ctx.beginPath(); ctx.arc(ns[0], ns[1], q, sd > 0 ? -0.34 : PI - 0.34, sd > 0 ? 0.34 : PI + 0.34); ctx.lineCap = 'round'; ctx.lineWidth = 11 * (1 - u) + 3; ctx.strokeStyle = '#FFE14A'; ctx.stroke(); } }); moWord('HONK!', 612, 546, 154, popK(t, c.boop, shot.end + 1, 0.06), 0.08); }
  return { focus: [ns[0], ns[1]] };
};
// a plan: he offers the palm again
SC.button = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, cam = cxx(600, 806, 1.36 + 0.06 * lt / D), off = ramp(t, c.reads_w - 0.04, c.reads_w + 0.24, E.outBack), wig = 0.12 * Math.sin((t - c.your3_w) * 13) * ramp(t, c.your3_w - 0.05, c.your3_w + 0.1), lit = ramp(t, c.your3_w - 0.08, c.your3_w + 0.06);
  prTent(cam, t, { dy: 60 });
  const A = prArmAt(cam, 500, 1330 + 250 * (1 - off), 50, 0.40, lerp(-0.16, -0.05, off), -0.04, { geo: prGeo({ fold: 0.05 + Math.max(0, wig), spread: 1, t }), after: (P2, G) => prBase(ctx, P2, G, { w: 0.36, a: lit }) });
  const f = prMixF([[0, prF('annoyed', { lookX: -0.8, lookY: 0.3, blink: 0.35, browY: 0.0 })], [c.reads_w - 0.05, prF('grin', { lookX: -0.85, lookY: 0.25, blink: 0.30, browY: 0.15, browTilt: -0.7, mouthOpen: 0.55 })]], t);
  prHero(cam, t, Object.assign({}, HK, { x: 846, face: f, hrot: -0.07, hdx: -4, arm: A, table: { y: 1200, props: prProps(t, { cards: false, books: false }) } }));
  const n0 = toScreen(cam, HK.x + 14 - 4 * HK.s - 0.07 * 66 * HK.s, HK.y - 455 * HK.s), pu = Math.max(0, t - (c.reads_w - 0.02)), pr0 = popK(t, c.reads_w - 0.02, c.reads_w + 0.16, 0.03, 0.14); if (pu < 0.9) { screenSpace(); if (pr0 > 0.02) shockLines(n0[0], n0[1], 40, clamp(pu / 0.16), 7, '#FFF1B8', 2); moPlaster(ctx, n0[0] + 560 * pu, n0[1] - 900 * pu + 1300 * pu * pu, 2.7, 0.5 + 9 * pu); }
  applyCam(cam); const lean = ramp(t, c.your3_w + 0.05, shot.end, E.inOutSine); prMole(ctx, 266, 1196, 3.2, t, { mood: t < c.your3_w ? 'calm' : 'awe', nose: [lerp(52, 64, lean), lerp(-72, -84, lean)], hot: 0.25, look: [0.9, -0.1], blink: prBl(t, 1.2, 0.7), armN: [28, -44], armF: [42, -60], lean: 0.08 * lean });
  return { focus: [700, 640] };
};
// ---------------------------------------------------------------- the cover
SC.cover = (lt, t) => {
  const cam = cxx(540, 816, 1.06), Y0 = 960 - 816 * 1.06; prTent(cam, 1.2, {});
  const geo = prGeo({ fold: 0.03, spread: 1.1, t: 0 }), A = prArmAt(cam, 548, 1190 * 1.06 + Y0, 45.5, 0.30, -0.05, -0.06, { geo, after: (P2, G) => prBase(ctx, P2, G, { w: 0.52, glow: 2 }) });
  const r = prHero(cam, 1.2, { x: 860, y: 1960, s: 2.8, face: prF('worried', { lookX: -0.8, lookY: 0.1, browY: 0.9, mouthOpen: 0.5 }), hrot: -0.06, hdx: -4, arm: A, table: { y: 1230, props: prProps(1.2, { cards: false }) } });
  applyCam(cam); prMole(ctx, 176, 1222, 3.7, 1.2, { mood: 'awe', nose: [66, -84], look: [0.9, -0.1], armN: [30, -44], armF: [44, -70], lean: 0.06 });
  const q = r.S.P2.ph(prBaseMid(r.S.G)); prShut((g) => { g.translate(508, 560); g.rotate(-0.04); g.fillRect(-440, -112, 880, 224); }, 1); bigWord('FOLD HERE?', 508, 560, 200, '#FFE14A', 1, -0.04, '#4A1238'); screenSpace(); for (const [w, col] of [[34, '#4A1238'], [18, '#FFE14A']]) { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = w; ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(292, 684); ctx.quadraticCurveTo(286, 790, q[0] - 118, q[1] - 26); ctx.moveTo(q[0] - 172, q[1] - 44); ctx.lineTo(q[0] - 114, q[1] - 24); ctx.lineTo(q[0] - 134, q[1] - 82); ctx.stroke(); }
  return { noCaptions: true };
};
function initScenes2() { prInit(); }
