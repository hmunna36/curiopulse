// Can You Sign Your Name BACKWARDS First Try? (22 Dec 2026): the shots. Each SC.<id>(lt, t, shot) draws one frame.
// The world is one window (ms_world.js): from the yard (`msCamF`, he is behind the glass) and through his eyes
// (`msCamB`). A frame is built from the back: what is behind the glass, msFlush (its light), the fog, the ink, then what
// stands in front. Colours: his LEFT hand writes orange, his RIGHT hand cyan, from the answer on; in the hook both are
// the same warm white (from the yard the left-hand side of the picture is his right hand).
// Every beat comes from a cue: cu().name (timeline.json).
'use strict';

const cu = () => TLd.cues;
const DUR = window.TL.duration;

// ---------------------------------------------------------------- the light
const MSL = {
  room: { key: [-0.30, -0.62, 0.66], keyTint: [1.08, 1.02, 0.94], shadowTint: [0.86, 0.62, 0.72], rimFrom: [0.9, -0.25], rim: [1.0, 0.62, 0.25], rimAmt: 1.0, pool: 0.22, poolTint: [0.66, 0.42, 0.62], halo: 0.10, haloColor: [1.0, 0.72, 0.40] },
  yard: { key: [0.35, -0.60, 0.62], keyTint: [1.02, 1.02, 1.02], shadowTint: [0.62, 0.68, 1.0], rimFrom: [0.95, -0.30], rim: [1.0, 0.70, 0.35], rimAmt: 1.2, pool: 0.25, poolTint: [0.40, 0.44, 0.85], halo: 0 },
  night: { key: [-0.35, -0.70, 0.60], keyTint: [0.98, 1.0, 1.06], shadowTint: [0.62, 0.66, 1.0], rimFrom: [0.85, -0.40], rim: [0.55, 0.75, 1.0], rimAmt: 1.0, pool: 0.25, poolTint: [0.42, 0.46, 0.86], halo: 0 },
  desk: { key: [-0.45, -0.66, 0.60], keyTint: [1.06, 1.02, 0.96], shadowTint: [0.76, 0.62, 0.86], rimFrom: [0.85, -0.35], rim: [0.55, 0.85, 1.0], rimAmt: 1.05, pool: 0.30, poolTint: [0.46, 0.36, 0.72], halo: 0 },
};
setLights({ cover: MSL.yard, hook: MSL.yard, hookb: MSL.yard, loop: MSL.yard, snow: MSL.yard, button: MSL.yard, buttonb: MSL.yard, brain: MSL.yard, brainb: MSL.yard,
  answer: MSL.desk, back: MSL.desk, cant: MSL.desk, huge: MSL.desk, hugeb: MSL.desk, same: MSL.desk, sameb: MSL.desk, hand: { ...LIGHTS.candle, pool: 0.75 },
  toe: { ...LIGHTS.screen, pool: 0.3 }, toeb: { ...LIGHTS.screen, pool: 0.3 }, lit: LIGHTS.screen, litb: LIGHTS.screen });

const msF = (n, o = {}) => Object.assign({}, FACES[n], o);
const msTitle = (k, a = 'SIGN YOUR NAME', b = 'BOTH HANDS') => paint(() => { bigWord(a, 548, 512, 100, '#FFFFFF', E.outBack(clamp(k), 2), -0.03); bigWord(b, 552, 606, 92, MSC.gold, E.outBack(clamp(k), 2), -0.03); });

// ---------------------------------------------------------------- him at the window, seen from the yard, both hands writing.
// tt: seconds in the hook's own time (negative in the loop shot: the same action, a moment earlier)
function msYardFrame(V, t, tt, o = {}) {
  const c = cu(), KR = msRight(), KL = msLeft(), uR = msU(tt, c.h0, c.h1), uL = msU(tt - 0.02, c.h0, c.h1);
  const done = o.done || 0, tR = msTip(KR, uR, 0.4), tL = msTip(KL, uL, 0.4);
  // the hands lift off the glass once both names are written
  const up = (T, s) => [T[0] + s * 7 * done, T[1] + 13 * done, T[2] + 10 * done], TR = up(tR, 1), TL = up(tL, -1);
  const sh = (s) => [(o.hx || 0) + s * 15.5, 25, MS.heroZ - 1], G = msGeo(t, 0.35, 0.12 + 0.1 * Math.sin(tt * 9));
  const X = { R: msArm(1, TR, fv.add(sh(1), [s1(tt), -2, 4]), { G }), L: msArm(-1, TL, fv.add(sh(-1), [-s1(tt), -2, 4]), { G }) };
  function s1(q) { return 7 + 0.5 * Math.sin(q * 7); }
  msRoom(V, t);
  const h = msHero(V, t, { face: o.face, hx: o.hx || 0, headY: (o.headY || 51.4) + 0.35 * Math.sin(tt * 11), z: MS.heroZ, hrot: o.hrot || 0.05 * Math.sin(tt * 5.2), tips: o.eyes === false ? null : { R: tR, L: tL }, tongue: o.tongue, X });
  msFlush(MSL.room);
  return { V, X, KR, KL, uR, uL, h, G, tR, tL, tt };
}
function msYardGlass(F, t, o = {}) {
  const c = cu(), { V, KR, KL, uR, uL, tt } = F, col = o.col || ['#F2FCFF', '#F2FCFF'], ink = { rim: '#16246E', glowCol: '#8FDBFF', glow: 0.5 };
  const hp = F.h.head, cpx = V.C[0] - (hp[0] - V.cx) / V.gk, cpy = V.C[1] - (hp[1] - V.cy) / V.gk;       // where his face shows through the glass
  msFog(V, t, { amt: o.fog === undefined ? 1 : o.fog, tint: '#FFF3E4', white: 0.44, cuts: [{ K: KR, u: uR, a: o.aR }, { K: KL, u: uL }], patches: [[cpx, cpy + 0.4, 16.6, 18.6, 1]].concat(o.patches || []) });
  msHands(V, [{ ...F.X.R, o: {} }, { ...F.X.L, o: {} }]);
  msDrips(V, KR, tt, c.h0, c.h1, { col: col[0], seed: 3, len: 6, a: o.aR }); msDrips(V, KL, tt, c.h0, c.h1, { col: col[1], seed: 5, len: 6 });
  const own = o.col ? { rim: '#2A1040', glow: 0.42 } : ink;
  msInk(V, KR, uR, { col: col[0], ...own, a: o.aR === undefined ? 1 : o.aR }); msInk(V, KL, uL, { col: col[1], ...own });
  if (o.sparks !== false && uR < 0.995) for (const p of [F.tR, F.tL]) { const q = msXY(V, p); softDot(gctx, q[0], q[1], 2.1 * V.gk, '#FFF2C4', 0.6); }
}

SC.hook = (lt, t, shot) => {
  const V = msCamF(0, 61.0, 100, lerp(14.4, 15.2, ramp(lt, 0, 1.3, E.inOutSine)));
  const F = msYardFrame(V, t, t, { face: msF('calm', { eyeOpen: 1.12, mouth: 'flat', browY: 0.5, browTilt: -0.35 }), tongue: 1 });
  msYardGlass(F, t);
  msFrameF(V, t);
  actor(() => msSnowman(ctx, 34, 1786, 1.3, t, { turn: 1, look: [0.6, -0.6], mood: 'o', brow: 0.6, lean: 0.03 + 0.02 * Math.sin(t * loopW(4)) }));
  msTitle(1);
  return { glow: 0.85 };
};
SC.loop = (lt, t, shot) => {
  const tt = t - DUR, V = msCamF(0, 61.0, 100, 14.4 - 0.25 * ramp(-tt, 0, 0.7));
  const F = msYardFrame(V, t, tt, { face: msF('calm', { eyeOpen: 1.12, mouth: 'flat', browY: 0.5, browTilt: -0.35 }), tongue: ramp(tt, -0.62, -0.42, E.outBack) });
  msYardGlass(F, t);
  msFrameF(V, t);
  actor(() => msSnowman(ctx, 34, 1786, 1.3, t, { turn: 1, look: [0.6, -0.6], mood: 'o', brow: 0.6, lean: 0.03 + 0.02 * Math.sin(t * loopW(4)) }));
  msTitle(ramp(tt, -0.6, -0.3));
  return { glow: 0.85 };
};
// the snow in front of the house, under the snowman (wide shots from the yard)
function msBank() { screenSpace(); ctx.beginPath(); ctx.moveTo(-40, H + 40); ctx.lineTo(-40, 1668); ctx.bezierCurveTo(140, 1640, 330, 1690, 520, 1772); ctx.bezierCurveTo(700, 1840, 900, 1800, W + 40, 1822); ctx.lineTo(W + 40, H + 40); ctx.closePath(); ctx.fillStyle = MSC.snow; ctx.fill(); }
SC.hookb = (lt, t, shot) => {
  const c = cu(), V = msKeys('F', t, [[shot.start, 0, 60, 128, 9.4], [c.h1, 0, 61, 122, 9.9], [shot.end, 0, 61, 120, 10.1]]);
  const dn = snapRamp(t, c.h1 + 0.02, c.h1 + 0.24, { over: 1.7 }), pr = ramp(t, c.h1, c.h1 + 0.14);
  const F = msYardFrame(V, t, t, { face: lerpFace(msF('calm', { eyeOpen: 1.12, browY: 0.5 }), msF('grin', { browY: 0.9, eyeOpen: 1.15 }), pr), tongue: 1 - pr, done: dn, eyes: pr < 0.5, headY: 51.2 + 2.5 * dn });
  msYardGlass(F, t, { sparks: t < c.h1 });
  for (const [K, s] of [[F.KR, 1], [F.KL, -1]]) { const p = msXY(V, [K.x0 + K.dir * 13, K.y0 + 6, 0]); shockLines(p[0], p[1], 150, inv(c.h1, c.h1 + 0.42, t), 12, '#FFF3C2', 3 + s); }
  msFrameF(V, t); msBank();
  const lean = 0.05 + 0.12 * ramp(t, c.once - 0.1, c.once + 0.25, E.outBack);
  actor(() => msSnowman(ctx, 150, 1720, 0.98, t, { turn: 1, look: [0.8, -0.8], mood: t > c.h1 ? 'o' : 'smile', brow: 0.4 + 0.8 * pr, lean, armR: 1.3 + 0.9 * dn }));
  return { glow: 0.85 };
};

// ---------------------------------------------------------------- through his eyes: the yard behind the glass, then the fog, the ink and the room in front
// the snowman outside: (x, z) in the world, standing in the snow; `up` lifts it (cm)
function msSnowOut(V, x, z, t, o = {}) { const p = fpP(V, [x, -78 + (o.up || 0), z]); actor(() => msSnowman(ctx, p[0], p[1], p[2] * 0.30 * (o.sz || 1), t, o)); }
function msInside(V, t, o = {}) {
  msYard(V, t);
  if (o.snow) msSnowOut(V, o.snow.x || 0, o.snow.z || -64, t, o.snow);
  msFlush(MSL.night);
  msFog(V, t, { amt: o.fog === undefined ? 1 : o.fog, tint: o.tint || '#8FB0FF', white: o.white === undefined ? 0.40 : o.white, cuts: o.cuts || [], patches: o.patches || [], marks: o.marks || [] });
}
const MS_HOLE = [0, 47.5, 15.5, 17.0, 1, 0];                 // the hole he rubbed in the fog
SC.answer = (lt, t, shot) => {
  const c = cu(), V = msKeys('B', t, [[shot.start, 0, 62, 60, 13.0], [shot.end, -2.0, 63.5, 58, 14.4]]);
  const KR = msRight(), KL = msLeft(), gl = ramp(t, c.glowL, c.glowL + 0.22), pul = gl * (0.75 + 0.25 * Math.sin((t - c.glowL) * 9)), dimR = 1 - 0.55 * ramp(t, c.glowL, c.glowL + 0.3);
  msInside(V, t, { cuts: [{ K: KR, u: 1 }, { K: KL, u: 1 }], patches: [MS_HOLE], snow: { x: 0, z: -66, up: 31, turn: 0, look: [-0.9 * gl, -0.9], mood: t > c.wrote ? 'o' : 'smile', brow: 0.4 + 0.8 * gl, sz: 0.62 } });
  msDrips(V, KR, t, c.h0, c.h1, { col: MSC.R, seed: 3, len: 7, a: dimR }); msDrips(V, KL, t, c.h0, c.h1, { col: MSC.L, seed: 5, len: 7 });
  msInk(V, KR, 1, { col: MSC.R, glow: 0.24 * dimR, a: lerp(1, 0.75, 1 - dimR) }); msInk(V, KL, 1, { col: MSC.L, glow: 0.24 + 0.22 * pul, w: 1.35 + 0.2 * pul });
  msFrameB(V, t);
  // both hands have just finished; the right one drops away, the left one takes a little bow
  const dR = ramp(t, shot.start + 0.05, shot.start + 0.42, E.inCubic), dL = ramp(t, c.back - 0.42, c.back - 0.06, E.inCubic), wag = ramp(t, c.lhand - 0.05, c.lhand + 0.1) * (1 - ramp(t, c.just + 0.1, c.just + 0.35));
  const tR = msTip(KR, 1, 0.5), tL = msTip(KL, 1, 0.5), G = msGeo(t, 0.2, 0.1), GL = msGeo(t, 0.2, 0.15 + 0.5 * wag * (0.5 + 0.5 * Math.sin((t - c.lhand) * 26)));
  const TR = [tR[0] + 1 + 6 * dR, tR[1] - 1 - 62 * dR, 1 + 8 * dR], TL = [tL[0] - 1.5 - 4 * dL, tL[1] - 2.5 - 62 * dL, 1 + 2 * wag + 8 * dL];
  msHands(V, [dR < 1 && msArm(1, TR, [20, 18, 46], { G }), dL < 1 && msArm(-1, TL, [-20, 18, 46], { G: GL })], { sleeves: true });
  msTagW('LEFT', msXY(V, [-16.2, 0, 0])[0], 560, ramp(t, c.left - 0.04, c.left + 0.14), MSC.L, 58, -0.04);
  return { glow: 0.9 };
};
SC.back = (lt, t, shot) => {
  const c = cu(), V = msKeys('B', t, [[shot.start, -15.6, 69.5, 40, 25.0], [shot.end, -16.2, 69.5, 38, 27.0]]);
  const KR = msRight(), KL = msLeft(), hit = ramp(t, c.sting1, c.sting1 + 0.06) * (1 - 0.55 * ramp(t, c.sting1 + 0.1, c.sting1 + 0.6));
  msInside(V, t, { cuts: [{ K: KR, u: 1 }, { K: KL, u: 1 }], patches: [MS_HOLE], snow: { x: 0, z: -66, up: 26, turn: -0.35, look: [-1, -0.9], mood: 'shock', brow: 1, sz: 0.50 } });
  msDrips(V, KL, t, c.h0, c.h1, { col: MSC.L, seed: 5, len: 8 });
  msInk(V, KR, 1, { col: MSC.R, glow: 0.14, a: 0.6 }); msInk(V, KL, 1, { col: MSC.L, glow: 0.26 + 0.34 * hit, w: 1.4 + 0.35 * hit });
  { const p = msXY(V, [-16.2, 70.5, 0]); shockLines(p[0], p[1], 330, inv(c.sting1, c.sting1 + 0.4, t), 16, '#FFE3A8', 5); }
  msBack(836, 236, 1096, ramp(t, c.sting1 + 0.06, c.sting1 + 0.42), '#FFFFFF', 24);
  return { glow: 0.95 };
};
// still through his eyes: the snowman is on the other side of the glass, so for it the backwards name is the right way round;
// then "that hand" comes up under its own work, its fingertip still wet
SC.snow = (lt, t, shot) => {
  const c = cu(), V = msKeys('B', t, [[shot.start, -8.0, 58.5, 48, 18.6], [shot.end, -7.6, 57.5, 46, 20.4]]), KL = msLeft();
  const nd = t > c.nod ? Math.sin(inv(c.nod, c.nod + 0.42, t) * Math.PI * 2) * 15 : 0, sx = 2, sz = 0.66, up = 27, zz = -58;
  msInside(V, t, { cuts: [{ K: KL, u: 1 }], patches: [[1.5, 46.5, 16.5, 17.5, 1, 0]], snow: { x: sx, z: zz, up, turn: -0.42, look: [-1, -0.95], mood: t > c.nod - 0.05 ? 'smug' : 'o', brow: 0.7, glasses: true, nod: nd, armL: 1.0, armR: 2.5 + 0.12 * Math.sin(t * 13), sz } });
  msDrips(V, KL, t, c.h0, c.h1, { col: MSC.L, seed: 5, len: 8 });
  msInk(V, KL, 1, { col: MSC.L, glow: 0.32, w: 1.45 });
  const rise = snapRamp(t, c.that - 0.10, c.that + 0.16, { pre: 0.02, over: 1.0 }), wag = ramp(t, c.thand - 0.02, c.thand + 0.08), T = [-24.5, 14 + 41 * rise, 3.0];
  const G = msGeo(t, 0.3, 0.12 + 0.55 * wag * (0.5 + 0.5 * Math.sin((t - c.thand) * 24)));
  if (rise > 0.01) { msHands(V, [msArm(-1, T, [-26, -14, 21], { G })], { sleeves: true }); const q = msXY(V, [T[0], T[1] - 0.8, T[2]]); paint(() => circle(ctx, q[0], q[1], 1.35 * V.gk, MSC.L)); softDot(gctx, q[0], q[1], 3.4 * V.gk, MSC.L, 0.7); }
  const sp = fpP(V, [sx, -78 + up, zz]), ss = sp[2] * 0.30 * sz;
  s7Bubble('HI, RAY!', 806, 706, ramp(t, c.nod - 0.06, c.nod + 0.12), sp[0] + 20 * ss, sp[1] - 588 * ss, '#1A1030', 80, 0.05);
  return { glow: 0.9 };
};

// his left hand alone, the normal way round: a shaking mess, and the snowman (it has rubbed its own peephole) can't read it
SC.cant = (lt, t, shot) => {
  const c = cu(), V = msKeys('B', t, [[shot.start, 0.5, 62.5, 46, 18.4], [c.write - 0.18, 1.0, 62.5, 44.4, 19.7], [c.write - 0.02, 1.0, 62.4, 41.4, 20.2], [shot.end, 1.5, 62, 40.6, 21.0]]);   // a jolt closer on WRITE
  const K = { S: MS_MESS, x0: -14.5, y0: 63.6, s: 27, dir: 1 }, u = msU(t, c.w0, c.w1), done = ramp(t, c.w1, c.w1 + 0.2, E.inCubic), sq = Math.sin(t * 6.3);
  msInside(V, t, { cuts: [{ K, u, w: 1.5 }], patches: [[17.5, 49.5, 10.2, 10.6, ramp(t, shot.start, shot.start + 0.05), 2]], snow: { x: 25, z: -52, up: 23 + 0.6 * sq, turn: -0.45, look: [-0.8, -0.9 + 0.3 * sq], mood: t > c.mess ? 'worry' : 'flat', brow: t > c.mess ? 1.1 : 0.2, glasses: true, sz: 0.62 } });
  msDrips(V, { ...K, S: MS_MESS }, t, c.w0, c.w1, { col: MSC.L, seed: 9, len: 17 });
  msInk(V, K, u, { col: MSC.L, glow: 0.26, w: 1.5 });
  const tip = msTip(K, u, 0.5), G = msGeo(t, 2.6, 0.32), T = [tip[0] + 0.3 * vnoise(t * 23, 4), tip[1] + 0.3 * vnoise(t * 21, 9) - 64 * done, tip[2] + 4 * done];
  msHands(V, [msArm(-1, T, [-22, 12, 25], { G })], { sleeves: true });
  if (u < 0.99) for (let i = 0; i < 3; i++) { const p = msXY(V, T), a = -2.2 + i * 0.62, r = 62 + 10 * Math.sin(t * 40 + i); screenSpace(); paint(() => line(ctx, p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r, p[0] + Math.cos(a) * (r + 30), p[1] + Math.sin(a) * (r + 30), 8, 'rgba(255,255,255,0.92)')); }
  msTagW('LEFT HAND ALONE', 540, 512, ramp(t, c.cant - 0.1, c.cant + 0.08), MSC.L, 52, -0.03);
  { const k = ramp(t, c.write - 0.17, c.write - 0.02); if (k > 0) bigWord('?!', 846, 742, 190, MSC.bad, E.outBack(k, 2.6), 0.14 + 0.03 * Math.sin(t * 20)); }
  return { glow: 0.9 };
};

// ---------------------------------------------------------------- HUGE: the whole arm
const msGiant = (o = {}) => Object.assign({ S: MS_SIG, x0: -47.5, y0: 48, s: 91, dir: 1 }, o);
const MS_CACT = [35, 7];                                     // the pot on the sill: x, z
SC.huge = (lt, t, shot) => {
  const c = cu(), V = msKeys('B', t, [[shot.start, 6, 58, 78, 10.8], [shot.end, 2, 58, 84, 9.4]]), wu = ramp(t, shot.start, c.huge - 0.06, E.inOutSine);
  const puff = ramp(t, c.now - 0.05, c.now + 0.3), a = -1.2 - 11.4 * wu * wu, r = 9 + 10 * wu, tip = [20 + r * Math.cos(a), 58 + r * Math.sin(a), 13 + 3 * wu];
  msInside(V, t, { white: 0.40 + 0.10 * puff, patches: [[MS_HOLE[0], MS_HOLE[1], MS_HOLE[2], MS_HOLE[3], 1, 0]], snow: { x: -2, z: -64, up: 31, turn: 0.35, look: [0.9, -0.2], mood: 'o', brow: 0.9, armR: 1.9 + 0.9 * Math.sin(a), armL: 1.1, sz: 0.62 } });
  msFrameB(V, t);
  { const p = fpP(V, [MS_CACT[0], 0, MS_CACT[1]]); msCactus(p[0], p[1], p[2] * 0.105, t, { mood: 'gulp', look: [-0.9, -0.8], sweat: (t * 1.4) % 1 }); }
  msHands(V, [msArm(1, tip, [26, 12, 58], { G: msGeo(t, 0.2, 0.1) })], { sleeves: true });
  return { glow: 0.9 };
};
SC.hugeb = (lt, t, shot) => {
  const c = cu(), K = msGiant(), u = msU(t, c.g0, c.g1), kick = Math.exp(-Math.max(0, t - c.crash) * 9) * (t > c.crash ? 1 : 0);
  const V = msKeys('B', t, [[shot.start, 0, 58, 90, 8.7], [shot.end, 0, 58, 92, 8.4]]); V.cx += 14 * kick * Math.sin(t * 90); V.cy += 10 * kick * Math.cos(t * 77);
  const off = ramp(t, c.crash + 0.06, c.crash + 0.36, E.inQuad), fly = inv(c.crash + 0.1, c.crash + 0.9, t);
  msInside(V, t, { white: 0.44, cuts: [{ K, u, w: 4.0 }], patches: [], snow: { x: 0, z: -70, up: 14, turn: 0.1, look: [0.6, -0.5], mood: fly > 0 ? 'shock' : 'o', brow: 1, sz: 0.78, armR: fly > 0 ? [120 + 420 * fly, -330 - 900 * fly + 900 * fly * fly, 9 * fly] : 2.2, armL: fly > 0 ? [-120 - 380 * fly, -330 - 820 * fly + 900 * fly * fly, -8 * fly] : 2.0 } });
  msDrips(V, K, t, c.g0, c.g1, { col: MSC.gold, seed: 11, len: 6 });
  msInk(V, K, u, { col: MSC.gold, glow: 0.22, w: 4.0 });
  msFrameB(V, t, { sway: Math.exp(-Math.max(0, t - c.crash) * 3) * (t > c.crash ? 1 : 0) });
  const p = fpP(V, [MS_CACT[0], 0, MS_CACT[1]]);
  if (t < c.smash) msCactus(p[0] + 260 * off, p[1] - 330 * Math.sin(Math.PI * Math.min(1, off * 0.9)) + 760 * off * off, p[2] * 0.105 * (1 + 0.3 * off), t, { mood: t > c.crash ? 'panic' : 'gulp', look: [-0.9, -0.6], rot: 2.6 * off });
  if (u < 0.999) { screenSpace(); const P = []; for (let i = 0; i < 8; i++) { const q = msTip(K, Math.max(0, u - i * 0.007), 6); P.push(msXY(V, q)); } paint(() => { for (let i = 0; i < 7; i++) line(ctx, P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], 40 - 4 * i, rgba('#FFFFFF', 0.4 * (1 - i / 7))); }); }
  const dn = ramp(t, c.g1 + 0.02, c.g1 + 0.34, E.inCubic), tip = msTip(K, u, 1), T = [tip[0] + 6 * dn, tip[1] - 90 * dn, tip[2] + 10 * dn];
  msHands(V, [dn < 1 && msArm(1, T, [27, 8, 62], { G: msGeo(t, 0.1, 0.08), sc: 1.7 })], { sleeves: true });
  msShards(800, 1700, c.smash, t, 1.42, 1.9);
  { const d = (t - c.smash - 0.02) / 0.62; if (d > 0 && d < 1.05) { const a = 6.283 * (d - 0.5) * 1.15; screenSpace(); ctx.save(); const bx = lerp(890, 760, d), by = 2060 - 650 * (1 - (2 * d - 1) * (2 * d - 1)); msCactus(bx - 170 * Math.sin(a), by - 170 + 170 * Math.cos(a), 1.12, t, { mood: 'dizzy', bare: true, rot: a }); ctx.restore(); } }
  return { glow: 0.9 };
};

// ---------------------------------------------------------------- the two signatures, side by side, then one on the other
const msSmall = (o = {}) => Object.assign({ S: MS_SIG, x0: -3, y0: 87, s: 30, dir: 1 }, o);
function msTwo(V, t, o = {}) {
  const KG = msGiant(), k = o.k || 0, on = k >= 0.86, uS = o.uS === undefined ? 1 : o.uS, KS0 = msSmall(), KS = { S: MS_SIG, dir: 1, x0: lerp(KS0.x0, KG.x0, k), y0: lerp(KS0.y0, KG.y0, k) + 9 * Math.sin(Math.PI * clamp(k)), s: lerp(KS0.s, KG.s, k) }, fl = o.flash || 0;
  msInside(V, t, { white: 0.44, cuts: [{ K: KG, u: 1, w: 4 }, { K: KS0, u: uS, w: 1.4, a: 1 - 0.9 * clamp(k * 1.4) }], snow: Object.assign({ x: 0, z: -70, up: 14, turn: 0, mood: 'o', brow: 0.8, sz: 0.78, armR: null, armL: null }, o.snow || {}) });
  msDrips(V, KG, t, cu().g0, cu().g1, { col: MSC.gold, seed: 11, len: 6 });
  msInk(V, KG, 1, { col: MSC.gold, glow: (on ? 0.06 : 0.15) + 0.30 * fl + 0.10 * (o.hotG || 0), w: 4.0 + 0.9 * fl + 0.5 * (o.hotG || 0) + (on ? 0.5 : 0) });
  if (k > 0.002 && k < 0.7) msInk(V, KS0, 1, { col: MSC.R, glow: 0.05, a: 0.30 * (1 - k / 0.7), w: 1.4 });
  // the little one keeps its thin blue line all the way: on the big one it runs down the middle of the yellow, stroke for stroke
  msInk(V, KS, uS, { col: on ? '#16B4F5' : MSC.R, core: on ? 0 : 1, glow: on ? 0.02 + 0.3 * fl : 0.26 + 0.22 * (o.hotS || 0) + 0.2 * Math.sin(Math.PI * clamp(k)), w: lerp(1.4, 2.0, clamp(k)) + 0.5 * fl, rimW: on ? 1.5 : 1.95, rim: on ? '#0B4C7A' : undefined });
  msFrameB(V, t, { sway: o.sway || 0 });
}
function lerpHexMs(a, b, k) { const p = (h, i) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16); return '#' + [0, 1, 2].map((i) => Math.round(lerp(p(a, i), p(b, i), clamp(k))).toString(16).padStart(2, '0')).join(''); }
function msTwoTags(V, kS, kB) {
  const a = msXY(V, [13, 111.0, 0]), b = msXY(V, [-24, 37.0, 0]);
  msTagW('FINGERS', a[0], a[1], kS, MSC.R, 50, 0.03); msTagW('WHOLE ARM', b[0], b[1], kB, MSC.gold, 54, -0.03);
}
SC.same = (lt, t, shot) => {
  const c = cu(), V = msKeys('B', t, [[shot.start, 0, 57.5, 84, 8.9], [shot.end, 0, 58, 84, 9.15]]), uS = msU(t, c.s0, c.s1), dn = ramp(t, c.s1 + 0.02, c.s1 + 0.26, E.inCubic);
  msTwo(V, t, { uS, hotS: 1 - ramp(t, c.tagB, c.tagB + 0.15), hotG: ramp(t, c.tagB, c.tagB + 0.12), snow: { look: [Math.sin((t - shot.start) * 5) * 0.8, -1] } });
  const tip = msTip(msSmall(), uS, 0.6), T = [tip[0] + 8 * dn, tip[1] - 74 * dn, tip[2] + 6 * dn];
  if (dn < 1) msHands(V, [msArm(1, T, [T[0] + 15, T[1] - 34, 30], { G: msGeo(t, 0.5, 0.10 + 0.22 * (0.5 + 0.5 * Math.sin(t * 31))), sc: 1.25 })], { sleeves: true });
  msTwoTags(V, ramp(t, c.tagS, c.tagS + 0.16), ramp(t, c.tagB, c.tagB + 0.16));
  return { glow: 0.9 };
};
SC.sameb = (lt, t, shot) => {                            // one move with "same": the picture does not jump while the little one flies
  const c = cu(), V = msKeys('B', t, [[shot.start, 0, 58, 84, 9.15], [c.match, 0, 58.5, 84, 9.35], [shot.end, 0, 59, 84, 9.9]]), k = snapRamp(t, c.fly, c.match, { pre: 0.03, over: 0.4 }), fl = t < c.match ? 0 : Math.exp(-(t - c.match) * 3.2);
  msTwo(V, t, { k: t >= c.match ? 1 : clamp(k, 0, 0.998), flash: fl, snow: { mood: t > c.match + 0.1 ? 'shock' : 'o', jaw: 0.6, look: [0, -1], brow: 1.2 } });
  msTwoTags(V, 1 - ramp(t, shot.start, shot.start + 0.12), 1 - ramp(t, shot.start + 0.06, shot.start + 0.18));
  { const p = msXY(V, [0, 66, 0]); shockLines(p[0], p[1], 430, inv(c.match, c.match + 0.45, t), 22, '#D9FFF0', 9); }
  s7Burst(300, 1122, 0.90, ramp(t, c.sig + 0.02, c.sig + 0.2), 'MATCH!', '#12B886', -0.1, 88);
  return { glow: 0.95 };
};

// ---------------------------------------------------------------- the fist: is it in there?
// the matched signature (yellow with the blue line in it), free on the screen: centre, px per unit, turn, alpha
function msSigFree(cx, cy, S, rot, a) {
  if (a <= 0.01) return; const cs = Math.cos(rot), sn = Math.sin(rot), R = []; let cur = null;
  for (const p of MS_SIG.P) { if (!p[2]) { cur = null; continue; } if (!cur) { cur = []; R.push(cur); } const x = (p[0] - 0.53) * S, y = -(p[1] - 0.19) * S; cur.push([cx + x * cs - y * sn, cy + x * sn + y * cs]); }
  screenSpace();
  msRaw(() => { for (const P of R) poly(ctx, P, S * 0.094, rgba('#0A1440', 0.62 * a)); for (const P of R) poly(ctx, P, S * 0.060, rgba(MSC.gold, a)); for (const P of R) poly(ctx, P, S * 0.027, rgba('#16B4F5', a)); });
  for (const P of R) poly(gctx, P, S * 0.08, rgba(MSC.gold, 0.10 * a));
}
SC.hand = (lt, t, shot) => {
  const c = cu(), V = msKeys('B', t, [[shot.start, 1, 60, 66, 12.5], [c.open, 0, 60, 62, 13.2], [shot.end, 0, 60, 58, 14.0]]);
  const op = snapRamp(t, c.open, c.open + 0.26, { pre: 0.16, ant: 0.10, over: 1.4 }), shut = ramp(t, c.grab - 0.15, c.grab + 0.03, E.inOutCubic), k = Math.max(clamp(op, -0.1, 1.06), 1 - shut), glow = ramp(t, c.grab - 0.04, c.grab + 0.05) * (1 - ramp(t, c.open - 0.02, c.open + 0.08)) * (0.75 + 0.25 * Math.sin(t * 11));
  msInside(V, t, { white: 0.44, patches: [], snow: { x: -30, z: -60, up: 22, turn: 0.4, look: [1, 0], mood: 'o', sz: 0.62, armL: null, armR: null } });
  msFrameB(V, t, { lamps: 0 });
  const bl = (o) => S7P.fist.map((v, i) => lerp(v * 0.98, S7P.straight[i], k) + o), th = TP_THUMB.wrap.map((p, i) => p.map((v, j) => lerp(v, TP_THUMB.out[i][j], clamp(k))));
  const wv = (d) => 0.36 * Math.sin(Math.PI * clamp((t - (c.hand - 0.27) - d) / 0.30));   // "hand": the empty fingers ripple, one after the other
  const G = s7Geo({ b: { I: bl(wv(0.18)), M: bl(0.02 + wv(0.11)), R: bl(0.03 + wv(0.05)), L: bl(0.05 + wv(0)) }, lean: { I: -0.15 * k, M: -0.02, R: 0.10 * k, L: 0.24 * k }, thumb: 0, t, chunk: 1.18 }); G.thumb.pts = th;
  const bob = 0.5 * Math.sin(t * 2.4), X = tpXf(1, { x: 1.5, y: 41 + bob, z: 24, head: Math.PI, pitch: 1.36, roll: 0.0, sc: 1.55 });
  if (glow > 0.02) { const p = fpP(V, X.toW([0.3, 7.6, 2.4])); softDot(gctx, p[0], p[1], 230, '#FFC23A', 0.75 * glow); }
  msHands(V, [{ X, G, side: 1 }], { sleeves: true });
  if (glow > 0.02) { screenSpace(); const p = fpP(V, X.toW([0.4, 7.4, 3.0])); for (let i = 0; i < 7; i++) { const a = -2.7 + i * 0.36 + 0.05 * Math.sin(t * 3 + i), r0 = 150, r1 = 250 + 40 * Math.sin(t * 7 + i * 2); line(gctx, p[0] + Math.cos(a) * r0, p[1] + Math.sin(a) * r0, p[0] + Math.cos(a) * r1, p[1] + Math.sin(a) * r1, 20, rgba('#FFD66A', 0.7 * glow)); } }
  // the name comes off the glass and into his palm
  { const p = fpP(V, X.toW([0.3, 6.4, 2.6])), q = ramp(t, shot.start - 0.02, c.grab, E.inOutCubic); if (t < c.grab + 0.03) msSigFree(lerp(546, p[0], q), lerp(930, p[1], q), lerp(880, 62, q), -0.5 * q, 1 - ramp(t, c.grab - 0.03, c.grab + 0.03)); shockLines(p[0], p[1], 170, inv(c.grab, c.grab + 0.3, t), 14, '#FFE9A8', 3); }
  // the moth: it was only a moth
  const m = t - (c.moth - 0.28); if (m > 0) { const p = fpP(V, X.toW([0.2, 6.6, 2.0])), e = E.outCubic(clamp(m / 0.3)), q = Math.max(0, m - 0.35); msMoth(p[0] - 30 * e - 230 * q + 40 * Math.sin(m * 9), p[1] - 40 * e - 330 * q - 34 * Math.sin(m * 13), lerp(0.4, 1.35, e), t, 0.25 * Math.sin(m * 7)); for (let i = 0; i < 9; i++) { const a = i * 0.7, r = 40 + 150 * clamp(m * 1.6), al = clamp(1 - m * 1.5); if (al > 0.02) paint(() => { screenSpace(); circle(ctx, p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r * 0.6 - 30 * m, 10 * al, rgba('#D9C7A0', 0.5 * al)); }); } }
  return { glow: 0.95 };
};

// ---------------------------------------------------------------- it is in there: his head, from the yard
SC.brain = (lt, t, shot) => {
  const c = cu(), V = msKeys('F', t, [[shot.start, 0, 62, 100, 19.0], [shot.end, 0, 63.5, 94, 22.5]]);
  const up = ramp(t, c.rollup, c.rollup + 0.24, E.inOutCubic), tap = Math.max(0, Math.sin(clamp((t - c.in3 + 0.1375) / 0.62) * Math.PI * 4)) * (t < c.brain - 0.06 ? 1 : 0), heat = ramp(t, c.rollup + 0.1, shot.end);
  msRoom(V, t, { glow: 0.5 });
  const tip = [19.8 + 1.8 * (1 - tap), 71.5, MS.heroZ - 8], X = { R: msArm(1, tip, [30, 26, MS.heroZ - 4], { t, sc: 1.35, G: msGeo(t, 0, 0.18) }), L: null };
  const h = msHero(V, t, { face: msF('worried', { lookX: lerp(0, 0.1, up), lookY: lerp(0.1, -1.45, up), browY: lerp(0.3, 1.5, up), mouth: 'o', mouthOpen: 0.24 + 0.2 * up, eyeOpen: 1.12 + 0.14 * up }), hx: 0, headY: 62.2, hrot: -0.03 * tap, X, hang: [-1] });
  { const p = h.toHead(0, -58); softDot(ctx, p[0], p[1], 320 * heat, '#FFC23A', 0.34 * heat); softDot(gctx, p[0], p[1], 250, '#FFB52E', (0.28 + 0.1 * Math.sin(t * 24)) * heat); }
  msFlush(MSL.room);
  { const hp = h.head, cpx = V.C[0] - (hp[0] - V.cx) / V.gk, cpy = V.C[1] - (hp[1] - V.cy) / V.gk; msFog(V, t, { tint: '#FFF3E4', white: 0.44, patches: [[cpx, cpy + 2, 46, 52, 1, 0, 0, 36]] }); }
  msHands(V, [X.R]);
  { const p = h.toHead(0, -66); for (let i = 0; i < 9; i++) { const a = -2.75 + i * 0.295 + 0.04 * Math.sin(t * 3 + i), r0 = 78 * h.z, r1 = r0 + (60 + 46 * Math.sin(t * 13 + i * 2.1)) * h.z * heat; line(gctx, p[0] + Math.cos(a) * r0, p[1] + Math.sin(a) * r0 * 0.8 + 60, p[0] + Math.cos(a) * r1, p[1] + Math.sin(a) * r1 * 0.8 + 60, 24, rgba('#FFC23A', 0.55 * heat)); } }
  return { glow: 0.9 };
};
SC.brainb = (lt, t, shot) => {
  const c = cu(), V = msKeys('F', t, [[shot.start, 0, 62, 100, 12.4], [shot.end, 0, 62.6, 96, 13.4]]);
  const op = ramp(t, c.brain - 0.03, c.brain + 0.15), u = ramp(t, c.brain + 0.02, c.brain + 0.34, E.inOutSine), run = ramp(t, c.run0, c.run1, E.inOutSine), end = ramp(t, c.run1 - 0.05, c.run1 + 0.1);
  msRoom(V, t, { glow: 0.7 });
  const G = msGeo(t, 0.2, 0.08 + 0.1 * Math.sin(t * 9)), tp = (s) => [s * 28.5, 66 + 0.6 * Math.sin(t * 8 + s), 6], X = { R: msArm(1, tp(1), [25, 20, MS.heroZ], { G }), L: msArm(-1, tp(-1), [-25, 20, MS.heroZ], { G }) };
  const h = msHero(V, t, { face: msF('grin', { lookY: -1, browY: 1.3, eyeOpen: 1.2, mouth: t < c.run0 ? 'o' : 'grin', mouthOpen: t < c.run0 ? 0.55 : 1 }), hx: 0, headY: 55, hrot: 0.03 * Math.sin(t * 6), X, head: (lc) => msDome(lc, op, t) });
  // the order runs down both arms to the fingertips
  const path = (sd) => { const A = sd > 0 ? X.R : X.L, sh = sd > 0 ? h.shR : h.shL, n = h.toHead(0, 62), hb = h.toHead(0, -40), el = msXY(V, A.X.elbow), w = msXY(V, A.X.wrist), tq = msXY(V, tp(sd)); return [hb, n, sh, el, w, tq]; };
  msFlush(MSL.room);
  { const hp = h.head, cpx = V.C[0] - (hp[0] - V.cx) / V.gk, cpy = V.C[1] - (hp[1] - V.cy) / V.gk; msFog(V, t, { tint: '#FFF3E4', white: 0.44, patches: [[cpx, cpy + 9, 46, 54, 1, 0, 0, 30]], marks: [[tp(1)[0], tp(1)[1], 1.4], [tp(-1)[0], tp(-1)[1], 1.4]] }); }
  msHands(V, [X.R, X.L]);
  screenSpace(); msDomeSig(h.toHead, op, u, h.z, t);
  { const p = h.toHead(0, -120); softDot(gctx, p[0], p[1], 300 * op, '#FFB52E', 0.30 * op); shockLines(p[0], p[1] + 20, 300, inv(c.brain, c.brain + 0.4, t), 18, '#FFE9A8', 4); }
  msRaw(() => { for (const sd of [1, -1]) { const P = path(sd), L = lhCumMs(P); for (let j = 0; j < 3; j++) { const q = run * 1.35 - j * 0.16; if (q <= 0.01 || q >= 1.0) continue; const Q = []; for (let i = 0; i < 12; i++) Q.push(lhAtMs(P, L, clamp(q - i * 0.012))); poly(ctx, Q, 15, '#FFD447'); poly(ctx, Q, 6, '#FFFFFF'); poly(gctx, Q, 40, rgba('#FFC22E', 0.8)); } const tq = P[P.length - 1]; if (end > 0) { softDot(gctx, tq[0], tq[1], 90 * end, '#FFD447', 0.9 * end); circle(ctx, tq[0], tq[1], 13 * end, '#FFF6CF'); } } });
  msFrameF(V, t);
  const j = ramp(t, c.brain, c.brain + 0.14, E.outBack);
  actor(() => msSnowman(ctx, 96, 1730, 1.12, t, { turn: 0.9, look: [0.7, -1], mood: 'shock', jaw: j, brow: 1.2, lean: -0.08 * j, armR: 2.4, hat: { dx: -8 * j, dy: -70 * j * (1 - 0.35 * ramp(t, c.brain + 0.2, c.brain + 0.6)), rot: -0.1 - 0.35 * j } }));
  return { glow: 0.95 };
};
function lhCumMs(P) { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return L; }
function lhAtMs(P, L, u) { const s = u * L[L.length - 1]; let i = 1; while (i < L.length - 1 && L[i] < s) i++; const f = clamp((s - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1])); return [lerp(P[i - 1][0], P[i][0], f), lerp(P[i - 1][1], P[i][1], f)]; }

// ---------------------------------------------------------------- the lab: his big toe signs, from the foot of the scanner's bed
// the toe's signature in the air (the lab camera's own frame): origin, px per unit
const MST = { x0: 372, y0: 1010, s: 560, w: 26 };
const MSTB = { x0: 236, y0: 838, s: 560, w: 30 };
function msToeInk(T, u, t) {
  const e = msAt(MS_TOE, u), R = []; let cur = null;
  for (let i = 0; i < e.n; i++) { const p = MS_TOE.P[i]; if (!p[2]) { cur = null; continue; } if (!cur) { cur = []; R.push(cur); } cur.push([T.x0 + p[0] * T.s, T.y0 - p[1] * T.s]); }
  const tip = [T.x0 + e.x * T.s, T.y0 - e.y * T.s]; if (cur && e.down) cur.push(tip);
  const m = ctx.getTransform();
  msRaw(() => { for (const P of R) if (P.length > 1) { poly(ctx, P, T.w * 1.9, 'rgba(16,10,60,0.55)'); } for (const P of R) if (P.length > 1) { poly(ctx, P, T.w * 1.15, MSC.gold); poly(ctx, P, T.w * 0.45, '#FFFFFF'); } });
  wkGl((g) => { for (const P of R) if (P.length > 1) poly(g, P, T.w * 2.2, rgba('#FFC22E', 0.5)); });
  return tip;
}
// him, on his back in the bore, head up: seen over the blanket from the foot of the bed
function msLabFace(cam, t, look) {
  const z = 0.92 * cam.zoom, p = toScreen(cam, 560, 776), c2 = fp2D(p[0], p[1] + 282 * z, z), pose = JSON.parse(JSON.stringify(POSES.sit));
  charLayer(c2, { x: 0, y: 0, s: 1, pose, face: msF('calm', { lookX: look[0], lookY: look[1], eyeOpen: 1.15, browY: 0.8, browTilt: -0.35, mouth: 'flat' }), noArms: true, noLegs: true, headRot: 0.05 * Math.sin(t * 5), headDX: 0, headDY: 0 }, t, { pal: PAL, ambient: 0, post: (lc, rr) => { lc.save(); lc.translate(rr.head[0], rr.head[1]); paint(() => msTongue(lc, 1, t)); lc.restore(); } });
}
function msBlanketFront() {                              // the blanket over his ankles (the lab camera is applied)
  actor(() => { ctx.beginPath(); ctx.moveTo(352, 1212); ctx.bezierCurveTo(430, 1168, 520, 1196, 560, 1186); ctx.bezierCurveTo(620, 1196, 690, 1170, 770, 1212); ctx.lineTo(806, 1392); ctx.lineTo(316, 1392); ctx.closePath(); ctx.fillStyle = '#3FD0A8'; ctx.fill(); });
  paint(() => { for (const x of [420, 520, 610, 700]) { ctx.beginPath(); ctx.moveTo(x, 1206); ctx.quadraticCurveTo(x + (x - 560) * 0.1, 1300, x + (x - 560) * 0.22, 1386); ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(8,90,80,0.32)'; ctx.stroke(); } });
}
// a foot in front of the glowing line: it blocks the light too (the glow layer is laid over everything)
function msFoot(x, y, s, side, o) { actor(() => msSole(ctx, x, y, s, side, o)); gctx.save(); gctx.globalCompositeOperation = 'destination-out'; msSole(gctx, x, y, s, side, o); gctx.restore(); }
SC.toe = (lt, t, shot) => {
  const c = cu(), k = ramp(t, shot.start, shot.end, E.inOutSine), cam = { x: 548 - 4 * k, y: 950 - 16 * k, zoom: 0.96 + 0.12 * k, rot: 0 };
  screenSpace(); msScanner(cam, t); msLabFace(cam, t, [-0.5 + 0.6 * k, -0.9]); msBed(cam, t); applyCam(cam);
  const u = msU(t, c.t0, c.t1), T = { x0: 404, y0: 702, s: 286, w: 16 }, e = msAt(MS_TOE, u), tg = [T.x0 + e.x * T.s, T.y0 - e.y * T.s], up = ramp(t, c.toe_up - 0.16, c.t0, E.outBack), s = 0.86;
  if (u > 0.002) msToeInk(T, u, t);
  // the other foot waits in the blanket, wiggling its toes; his right one comes up and signs
  actor(() => msSole(ctx, 676, 1216, s, -1, { curl: 0.35 + 0.35 * Math.sin(t * 7), rot: 0.10 }));
  const rot = -0.05 + (tg[0] - 470) * 0.0010, off = [s * 47, s * (-318 - 34)], cs = Math.cos(rot), sn = Math.sin(rot), hx = lerp(452, tg[0] - (off[0] * cs - off[1] * sn), up), hy = lerp(1216, tg[1] - (off[0] * sn + off[1] * cs), up);
  actor(() => { ctx.beginPath(); ctx.moveTo(hx - 46, hy + 2); ctx.lineTo(hx + 46, hy + 2); ctx.quadraticCurveTo(lerp(hx, 520, 0.5) + 62, lerp(hy, 1240, 0.5), 566, 1252); ctx.lineTo(396, 1252); ctx.quadraticCurveTo(lerp(hx, 430, 0.5) - 56, lerp(hy, 1240, 0.5), hx - 46, hy + 2); ctx.closePath(); ctx.fillStyle = '#7C6BE8'; ctx.fill(); rrect(ctx, hx - 52, hy - 12, 104, 34, 14); ctx.fillStyle = '#5B49C9'; ctx.fill(); });
  msFoot(hx, hy, s, 1, { curl: 0.75 * up, rot: lerp(-0.10, rot, up) });
  msBlanketFront();
  if (u < 0.998) wkGlowAt(tg[0], tg[1], 46, '#FFE9A0', 0.7 * up);
  screenSpace();
  actor(() => msSnowman(ctx, 196, 1566, 1.0, t, { turn: 0.75, look: [0.8, -0.8], mood: t > c.people ? 'o' : 'smile', brow: 0.7, glasses: true, clip: 1, clipW: ramp(t, shot.start, shot.end), armR: 1.35, armL: 0.7, drip: 1, lean: 0.03, hat: { rot: 0.05 } }));
  return { glow: 0.9 };
};
SC.toeb = (lt, t, shot) => {
  const c = cu(), u = msU(t, c.t0, c.t1), cam = { x: 540, y: 960, zoom: 1.0 + 0.05 * ramp(t, shot.start, shot.end), rot: 0 }, dn = ramp(t, c.t1 + 0.03, c.t1 + 0.34, E.inOutCubic);
  // the same room, closer: his face, the blanket and the other foot stay where they were
  const near = { x: 552, y: 806, zoom: 1.98, rot: 0 };
  screenSpace(); msScanner(near, t, { sign: false }); msLabFace(near, t, [0.4, -0.7]); msBed(near, t); applyCam(near);
  actor(() => msSole(ctx, 706, 1216, 0.86, -1, { curl: 0.35 + 0.35 * Math.sin(t * 7), rot: 0.10 }));
  applyCam(cam);
  const T = MSTB, e = msAt(MS_TOE, u), tg = [T.x0 + e.x * T.s, T.y0 - e.y * T.s], s = 1.9, rot = -0.10 + (tg[0] - 540) * 0.0006 + 0.02 * Math.sin(t * 13) + 0.08 * dn, off = [s * 47, s * (-318 - 34)], cs = Math.cos(rot), sn = Math.sin(rot);
  const hx = tg[0] - (off[0] * cs - off[1] * sn) - 30 * dn, hy = tg[1] - (off[0] * sn + off[1] * cs) + 250 * dn;
  msToeInk(T, u, t);
  actor(() => { line(ctx, hx - 6, hy + 40, hx - 60, hy + 760, 190, '#7C6BE8'); rrect(ctx, hx - 112, hy - 22, 224, 74, 30); ctx.fillStyle = '#5B49C9'; ctx.fill(); });
  msFoot(hx, hy, s, 1, { curl: 0.8 - 0.8 * dn + 0.35 * dn * Math.sin(t * 22), rot, toe: [0, -10 * dn * Math.max(0, Math.sin((t - c.t1) * 16))] });
  applyCam(near); msBlanketFront(); applyCam(cam);
  if (u < 0.995) wkGlowAt(tg[0], tg[1], 84, '#FFE9A0', 0.6);
  screenSpace();
  if (t > c.t1) { const p = toScreen(cam, T.x0 + 0.53 * T.s, T.y0 - 0.2 * T.s); shockLines(p[0], p[1], 350, inv(c.t1, c.t1 + 0.42, t), 16, '#FFF3C2', 6); }
  return { glow: 0.9 };
};
SC.lit = (lt, t, shot) => {
  const c = cu(), k = ramp(t, shot.start, shot.end, E.inOutSine), hot = ramp(t, c.scan, c.scan + 0.22), fl = ramp(t, c.flood - 0.10, c.flood + 0.05), cam = { x: 540 + 6 * fl, y: 900 - 14 * k - 44 * fl, zoom: 1.0 + 0.07 * k + 0.15 * fl, rot: 0 };
  screenSpace(); msScan(cam, t, { k: hot * (1 + 0.32 * fl), fl });
  msTagW('TOE IS SIGNING', 540, 474, ramp(t, shot.start - 0.02, shot.start + 0.1), MSC.R, 50, 0);
  { const p = toScreen(cam, 550, 740); shockLines(p[0], p[1], 220, inv(c.scan, c.scan + 0.42, t), 14, '#FFE3A8', 8); shockLines(p[0], p[1], 330, inv(c.flood - 0.05, c.flood + 0.4, t), 20, '#FFF2C0', 5); }
  actor(() => msSnowman(ctx, 214 + 34 * fl, 1992 - 96 * fl, 1.24, t, { turn: 0.72, look: [0.9, -0.9], mood: t > c.scan ? 'o' : 'smile', brow: t > c.scan ? 1.2 : 0.4, glasses: true, armR: 2.1 + 0.05 * Math.sin(t * 9), drip: 1, lean: 0.05 + 0.05 * hot - 0.05 * fl, hat: { rot: 0.05 - 0.16 * fl, dy: -26 * fl } }));
  msDesk(t);
  return { glow: 0.95 };
};
SC.litb = (lt, t, shot) => {
  const c = cu(), fl = ramp(t, c.flood, c.flood + 0.16), k = ramp(t, shot.start, shot.end, E.inOutSine), jaw = ramp(t, c.up - 0.07, c.up + 0.10, E.outBack), d = Math.max(0, t - c.drop);
  screenSpace(); const g = ctx.createRadialGradient(540, 900, 100, 540, 900, 1250); g.addColorStop(0, lerpHexMs('#3A3FB0', '#FF9A2E', 0.85 * fl)); g.addColorStop(0.55, lerpHexMs('#1A1F66', '#D9501E', 0.8 * fl)); g.addColorStop(1, lerpHexMs('#0B0E38', '#6A1A4E', 0.8 * fl)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  paint(() => { for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2 + t * loopW(0.35), r0 = 330, r1 = 1500; ctx.beginPath(); ctx.moveTo(540 + Math.cos(a) * r0, 900 + Math.sin(a) * r0); ctx.lineTo(540 + Math.cos(a - 0.07) * r1, 900 + Math.sin(a - 0.07) * r1); ctx.lineTo(540 + Math.cos(a + 0.07) * r1, 900 + Math.sin(a + 0.07) * r1); ctx.closePath(); ctx.fillStyle = rgba('#FFE08A', 0.20 * fl); ctx.fill(); } });
  const s = 2.35 + 0.14 * k, by = 900 + 468 * s, off = d > 0 ? [0 + 26 * d, 1500 * d * d - 60 * d, 0.4 + 9 * d] : null;
  actor(() => msSnowman(ctx, 540, by, s, t, { turn: 0, look: [0, 0.0], mood: 'shock', jaw, brow: 1.4 * jaw, glasses: true, armL: 2.6, armR: 2.6, drip: 1, hat: { dy: -34 * jaw, rot: -0.12 }, nose: off ? { off } : {} }));
  // the lit-up hand in both lenses
  if (fl > 0.02) paint(() => { screenSpace(); for (const e of [-1, 1]) msHotHand(ctx, 540 + e * 27 * s, 900 + 4 * s, 0.105 * s * E.outBack(fl, 2), '#FF9A2E', '#FFF2A8'); });
  softDot(gctx, 540, 900, 700, '#FF9A2E', 0.26 * fl);
  return { glow: 0.9 };
};

// ---------------------------------------------------------------- the button: with his nose
const msNoseK = () => ({ S: MS_NOSE, x0: -33.0, y0: 60.0, s: 29.5, dir: 1 });     // (we watch it being written from inside, over his shoulder)
function msNoseFrame(V, t, o = {}) {
  const c = cu(), K = msNoseK(), pr = ramp(t, c.press - 0.12, c.press + 0.05, E.inCubic), u = msU(t, c.n0, c.n1), q = msAt(K.S, u), go = ramp(t, c.press - 0.22, c.press + 0.04, E.inOutSine);
  const nose = [lerp(-1, K.x0 + K.dir * q.x * K.s, go), lerp(55, K.y0 + q.y * K.s, go)], z = lerp(MS.heroZ, 8, pr), dz = -V.C[2], kz = (dz + z) / dz;
  // the head sits so that its nose (16 units under its middle) is on the point, seen through the glass
  const hx = V.C[0] + (nose[0] - V.C[0]) * kz, hy = V.C[1] + (nose[1] - V.C[1]) * kz + 16 * MS.RU, bp = o.boop || 0;
  msRoom(V, t);
  const h = msHero(V, t, { hang: [1, -1], face: Object.assign(msF(pr > 0.5 ? 'calm' : 'grin', { mouth: pr > 0.5 ? 'flat' : 'grin', browY: 0.9, browTilt: pr > 0.5 ? -0.5 : 0, eyeOpen: 1.18, lookX: 0, lookY: 0.4 * pr }), o.face || {}), hx, headY: hy, z, hrot: o.hrot === undefined ? 0.09 * Math.sin(u * 34) * (u > 0 && u < 1 ? 1 : 0) : o.hrot, head: (lc) => paint(() => {
    if (o.pupils) for (const e of [-1, 1]) { ellipse(lc, e * 24, -2, 14.5, 18.5, '#FFFFFF'); circle(lc, e * 24 - e * 6.5 + o.pupils[0], 5 + o.pupils[1], 7.6, PAL.pupil); circle(lc, e * 24 - e * 6.5 - 2.4 + o.pupils[0], 2 + o.pupils[1], 2.7, '#FFFFFF'); }
    if (pr > 0.3) { const sq = clamp((pr - 0.3) / 0.7), wx = sq * (1 + 0.12 * bp), wy = sq * (1 - 0.10 * bp); ellipse(lc, 0, 17, 21 * wx, 16.5 * wy, '#C97752'); ellipse(lc, 0, 16, 19.6 * wx, 15 * wy, '#F7B697'); ellipse(lc, 0, 14, 14.5 * wx, 9.6 * wy, '#FFE1D2'); for (const e of [-1, 1]) ellipse(lc, e * 6.4 * wx, 22.6 * wy + 2 * (1 - wy), 3.0 * wx, 3.9 * wy, '#7E3B28', e * 0.25); ellipse(lc, -6, 10.5, 4.6 * sq, 2.4 * sq, 'rgba(255,255,255,0.95)', -0.3); }
  }) });
  return { V, K, u, h, pr, nose };
}
// from behind him, in the room: both hands are behind his back, thumbs going round, and his name appears on the glass in front of
// his face. With what? The snowman outside can see it: its jaw drops
SC.button = (lt, t, shot) => {
  const c = cu(), V = msKeys('B', t, [[shot.start, 0, 50.5, 100, 10.0], [shot.end, 1.5, 52, 96, 10.6]]), K = msNoseK(), u = msU(t, c.n0, c.n1), q = msTip(K, u);
  const pr = ramp(t, c.press - 0.16, c.press + 0.05, E.inCubic), go = ramp(t, c.press - 0.22, c.press + 0.04, E.inOutSine), wr = u > 0 && u < 1 ? 1 : 0;
  const dk = snapRamp(t, c.duck, c.duck + 0.17, { pre: 0.05, ant: 0.04, over: 1.1 });     // done: down he goes, and there is the whole name
  const hx = lerp(-14, q[0], go) - 9 * dk, hy = lerp(66, q[1] + 16 * MS.RU, go) - 34 * dk, rot = 0.10 * Math.sin(u * 34) * wr;
  const sx = 47, sz = -62, g = V.C[2] / (V.C[2] - sz), see = ramp(t, c.n0 + 0.16, c.n0 + 0.34);
  msInside(V, t, { cuts: [{ K, u, w: 1.8 }], patches: [[V.C[0] + (sx - V.C[0]) * g, 60, 17.5, 19.5, 1, 0]], snow: { x: sx, z: sz, up: 34, turn: -0.62, look: [-1, 0.1], mood: see > 0.3 ? 'shock' : 'o', jaw: 0.95 * see, brow: 0.6 + 1.3 * see, sz: 0.92, armL: 1.2 + 1.35 * see, armR: 1.2 + 1.35 * see, hat: { dy: -26 * see * (0.7 + 0.3 * Math.sin(t * 24)), rot: -0.10 - 0.12 * see } } });
  msInk(V, K, u, { col: MSC.R, glow: 0.34, w: 1.9 });
  msFrameB(V, t);
  if (t > c.press - 0.02 && t < c.press + 0.4) { const p = msXY(V, [q[0], q[1], 0]); shockLines(p[0], p[1], 250, inv(c.press, c.press + 0.34, t), 14, '#FFFFFF', 2); }
  { const p = msXY(V, [K.x0 + 0.5 * (msTip(K, 1)[0] - K.x0), K.y0 + 12, 0]); shockLines(p[0], p[1], 400, inv(c.duck + 0.08, c.duck + 0.46, t), 18, '#BFF4FF', 6); }
  msBackHero(V, t, { hx, hy, z: lerp(38, 15, pr), rot, ph: t * 11 });
  return { glow: 0.9 };
};
SC.buttonb = (lt, t, shot) => {
  const c = cu(), K = msNoseK(), q = msTip(K, 1), b = t < c.boop ? 0 : Math.exp(-(t - c.boop) * 5) * Math.cos((t - c.boop) * 24), V = msKeys('F', t, [[shot.start, q[0] - 1.8, q[1] - 1.6, 100, 25.0], [c.boop, q[0] - 0.8, q[1] - 1.8, 100, 26.5], [shot.end, q[0] - 0.6, q[1] - 1.8, 100, 28.5]]);
  const hap = ramp(t, c.boop + 0.26, c.boop + 0.44), F = msNoseFrame(V, t, { boop: b, hrot: 0.04 * b, pupils: [-3.5 * ramp(t, c.boop - 0.14, c.boop - 0.05), 2], face: { mouth: hap > 0.5 ? 'grin' : 'o', mouthOpen: hap > 0.5 ? 0.9 : 0.3, browY: 1.1 + 0.5 * hap } });
  msFlush(MSL.room);
  { const p = msXY(V, [F.nose[0], F.nose[1], 0]), cp = [V.C[0] - (p[0] - V.cx) / V.gk, V.C[1] - (p[1] - V.cy) / V.gk]; msFog(V, t, { tint: '#FFF3E4', white: 0.42, cuts: [{ K: F.K, u: F.u, w: 1.8 }], patches: [[cp[0], cp[1] + 2, 40, 50, 1, 0, 0, 36]] }); }
  // the carrot comes in from the yard and meets it: boop
  const inn = snapRamp(t, c.boop - 0.30, c.boop, { pre: 0.02, over: 0.9 }), n = msXY(V, [F.nose[0], F.nose[1], 0]), s = 2.6, tip = [n[0] - 40, n[1] + 6], sx = tip[0] - 177 * s - 560 * (1 - clamp(inn, 0, 1.05)) - 12 * b;
  actor(() => msSnowman(ctx, sx, tip[1] + 455 * s, s, t, { turn: 1, look: [1, 0], mood: hap > 0.5 ? 'happy' : 'o', brow: 0.9, armR: null, armL: null }));
  { const x = n[0], y = n[1]; screenSpace();             // the signature's last stroke, leaving the snout's rim across his cheek and out of the frame (a loop that hung below the nose read as a drip; one above it crossed his eye)
    const tail = (g, w, col) => { g.beginPath(); g.moveTo(x + 128, y + 24); g.bezierCurveTo(x + 190, y + 104, x + 270, y + 104, x + 320, y + 40); g.bezierCurveTo(x + 360, y - 12, x + 420, y - 8, x + 460, y + 42); g.bezierCurveTo(x + 500, y + 90, x + 580, y + 84, 1140, y + 20); g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col; g.stroke(); };
    paint(() => { tail(ctx, 44, rgba('#1E9BE0', 0.55)); tail(ctx, 28, '#4FE3FF'); tail(ctx, 11, '#F2FDFF'); }); tail(gctx, 36, rgba('#38D6FF', 0.5)); }
  shockLines(tip[0] + 20, tip[1], 130, inv(c.boop, c.boop + 0.36, t), 14, '#FFFFFF', 7);
  s7Burst(752, 600, 1.05, ramp(t, c.boop, c.boop + 0.16), 'BOOP!', '#FF5A9E', 0.10, 104);
  return { glow: 0.85 };
};

// the cover: both names finished, tongue out, one eye on each hand
SC.cover = (lt, t) => {
  const V = msCamF(0, 71.0, 100, 15.4), F = msYardFrame(V, 0.4, 2.36, { face: msF('calm', { eyeOpen: 1.2, mouth: 'flat', browY: 0.7, browTilt: -0.35 }), tongue: 1, headY: 50.0 });
  msYardGlass(F, 0.4, { col: [MSC.R, MSC.L] });
  msFrameF(V, 0.4);
  actor(() => msSnowman(ctx, 26, 1946, 1.32, 0.4, { turn: 1, look: [0.7, -0.8], mood: 'shock', jaw: 0.5, brow: 1.1, lean: 0.05 }));
  bigWord('SIGN IT', 540, 538, 178, '#FFFFFF', 1, -0.035); bigWord('BACKWARDS', 540, 726, 178, MSC.gold, 1, -0.035);   // inside Instagram's centre square (y 420-1500)
  return { glow: 0.85, noCaptions: true };
};

function initScenes2() {
  MS_ROOM = msPaintRoom(); MS_YARD = msPaintYard(); msInitGlass();
}
