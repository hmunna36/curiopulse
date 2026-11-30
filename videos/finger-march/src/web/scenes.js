// Can Your Fingers MARCH in Step? 🥁 — the shots. Each SC.<id>(lt, t, shot) draws one frame (lt = seconds inside the shot, t = seconds
// in the video) and returns post options for main.js. Every beat comes from a cue: cu().name (timeline.json), never a typed-in time.
// Worlds: mt_world.js (the cabin, the table, the drum, the finger walkers, him), mt_cast.js (the nutcracker sergeant, the music box and its
// ballerina, the brain, the paper dancers, five hundred toy soldiers), on tp_world.js / fp_world.js / fist3d.js / bwhand.js / s7_world.js.
// The whole Short is ONE state over time (`mtS(tt)`, valid at negative time for the loop), drawn through a camera per shot, so the
// hands never jump between cuts.
'use strict';

const cu = () => TLd.cues;

// ---------------------------------------------------------------- the light (reference/visual.md "The light")
const MT_LT = { ...LIGHTS.candle, pool: 0.42, rimAmt: 1.2, rim: [0.62, 0.78, 1.0], halo: 0.1, shadowTint: [0.78, 0.66, 0.9] };
const MT_SPOT = { ...LIGHTS.lanterns, pool: 0.6, rimAmt: 1.35, rim: [1.0, 0.62, 0.85] };
setLights({ hook: MT_LT, hookb: MT_LT, fast: MT_LT, out: MT_LT, quit: MT_LT, dance: MT_SPOT, jaw: MT_LT, yours: MT_LT, mirror: MT_LT, odd: MT_LT,
  oddb: MT_LT, oddc: MT_LT, palm: MT_LT, idea: MT_LT, cut: LIGHTS.diagram, two: LIGHTS.diagram, study: MT_LT, flips: MT_LT, back: MT_LT, zero: MT_LT, serg: MT_LT, again: MT_LT,
  loop: MT_LT, cover: MT_LT });

// ---------------------------------------------------------------- the whole state at time tt
const MT_BASE = { x: 8.5, y: 19.75, z: 14, head: 0.1, pitch: -0.18 };
function mtS(tt) {
  const c = cu(), S = { hand: {}, peg: {} }, neg = tt < 0, t0 = neg ? tt + c.end : tt;
  const r = (a, b, e = E.inOutCubic) => (neg ? 0 : ramp(tt, a, b, e));
  const pk = (a, b, i = 0.1, o = 0.15) => (neg ? 0 : popK(tt, a, b, i, o));
  // marching or dancing
  const w1 = r(c.flip - 0.1, c.flip + 0.2) * (1 - r(c.usually - 0.25, c.usually - 0.05)), w2 = r(c.flip2 - 0.05, c.flip2 + 0.15) * (1 - r(c.again - 0.02, c.snap));
  const dn = Math.max(w1, w2), bd = pk(c.dance - 0.2, c.look - 0.1, 0.2, 0.25), tg = pk(c.tangle, c.flip - 0.02, 0.07, 0.1);
  const od = (neg || tt > c.two) ? 0 : r(c.hop, c.hop_end, (x) => x);
  const lift = pk(c.swap + 0.1, c.hop_end + 0.1, 0.22, 0.18) * 3.0;
  const fz = pk(c.now + 0.2, c.tangle, 0.2, 0.05), salute = pk(c.snap, c.snap + 0.34, 0.06, 0.12);
  S.dn = dn; S.bd = bd; S.tg = tg; S.od = od; S.lit = neg ? 0 : Math.max(pk(c.ring - 0.1, c.usually - 0.02, 0.12, 0.1), pk(c.usually - 0.05, c.mirror2_end, 0.1, 0.1));
  for (const sd of ['R', 'L']) {
    const sg = sd === 'R' ? 1 : -1, lg = mtLegs(sd === 'R' ? c.RH : c.LH, tt), dir = lg.leg === 'l' ? -1 : 1;
    const e = E.outCubic(clamp(lg.since / 0.24)), sway = lerp(-dir, dir, e), amp = lerp(0.34, 0.8, dn) + 0.35 * bd, bo = Math.pow(clamp(1 - lg.since / 0.15), 2);
    const H = { x: sg * (MT_BASE.x - 0.3 * dn) + sway * amp, y: MT_BASE.y - 0.5 * bo, z: MT_BASE.z, head: -sg * MT_BASE.head + 0.025 * sway * (1 + dn), pitch: MT_BASE.pitch,
      roll: -sg * sway * lerp(0.05, 0.13, dn), sc: 1, legs: lg, od: sd === 'R' ? od : 0, t: t0, wide: 0.25 * dn + 2.0 * bd, up: 0 };
    if (bd > 0) { H.y += 0.9 * bd * Math.abs(Math.sin((tt - c.kick) * Math.PI / (c.beat * 0.5))); H.head += 0.05 * bd * sway; }
    if (fz > 0) { H.x += 0.22 * fz * Math.sin(t0 * 63 + sg); H.roll += 0.04 * fz * Math.sin(t0 * 51 + sg * 2); }
    if (tg > 0) {
      H.x += tg * 1.1 * Math.sin(t0 * 37 + sg * 1.7); H.roll += tg * 0.22 * Math.sin(t0 * 29 + sg); H.head += tg * 0.16 * Math.sin(t0 * 31 + sg * 2);
      lg.l.h = lerp(lg.l.h, 1.5 + 1.5 * Math.sin(t0 * 43 + sg * 2), tg); lg.r.h = lerp(lg.r.h, 1.5 + 1.5 * Math.sin(t0 * 39 + sg * 3 + 2), tg);
    }
    if (!neg && tt >= c.serg0 && tt < c.loop) H.x += sg * 5.4;
    const hop = pk(c.hats - 0.02, c.hats + 0.24, 0.07, 0.15); H.y += 1.1 * hop; H.up += 1.1 * hop;
    if (sd === 'R' && lift > 0) { H.y += lift; H.up += lift; H.z -= 1.2 * lift / 3.0; }
    if (H.od > 0) H.x += mtSwapShift(1, H) * E.inOutSine(H.od);          // the swapped pair stands where the old pair stood: a true mirror across x = 0
    if (salute > 0) { H.y += 0.7 * salute; }
    S.hand[sd] = H;
    // the peg head
    const inx = sg * 0.9;                      // toward the other soldier, on screen (his right hand is on the left of the screen)
    let mood = 'stern', look = [0, 0.25], hat = 1;
    if (!neg) {
      if (tt >= c.now + 0.25 && tt < c.tangle) mood = 'strain';
      if (tt >= c.tangle && tt < c.quit - 0.1) { mood = 'shock'; look = [inx, 0.6]; }
      if (tt >= c.quit - 0.1 && tt < c.dance) { mood = 'proud'; look = [inx, 0]; }
      if (tt >= c.dance && tt < c.usually) { mood = tt < c.look ? 'love' : 'happy'; look = [inx, 0]; }
      if (sd === 'R' && tt >= c.swap + 0.15 && tt < c.usually) { mood = 'shock'; look = [0, 1]; }
      if (tt >= c.usually && tt < c.flip2) { mood = 'strain'; look = [0, 0.3]; }
      if (tt >= c.flip2 && tt < c.snap) { mood = 'love'; look = [inx, 0]; }
      if (tt >= c.hats && tt < c.snap) hat = 0;
    }
    S.peg[sd] = { mood, look, hat, tilt: 0.06 * sway * (1 + 1.2 * dn) };
  }
  // the thrown hats (cm, from each peg), and the hats that pop back on
  S.hatT = neg ? -1 : tt - c.hats; S.hatOn = neg ? 1 : r(c.snap, c.snap + 0.18, (x) => E.outBack(x, 2.4));
  // the sergeant at his post
  const lastStep = c.steps.filter((s) => s[0] <= tt).pop() || [-9, 'R'], since = tt - lastStep[0];
  const N = { mood: 'stern', jaw: 0, look: [0.8, 0.2], arms: 'baton', baton: Math.pow(clamp(1 - since / 0.28), 1.5), tutu: 0, hatHop: 0, hatTilt: 0, lean: 0, sweat: 0 };
  const clack = clamp(1 - since / 0.14);
  if (neg || tt < c.now) { N.jaw = 0.55 * Math.sin(Math.PI * clack); N.hatHop = 0.35 * Math.sin(Math.PI * clack); }
  if (!neg) {
    if (tt >= c.now && tt < c.tangle) { N.mood = 'shout'; N.jaw = 0.25 + 0.55 * Math.abs(Math.sin(t0 * 19)); N.baton = 0.5 + 0.5 * Math.sin(t0 * 24); N.sweat = r(c.now, c.now + 0.4); }
    if (tt >= c.tangle && tt < c.quit) { N.mood = 'shock'; N.jaw = 0.35; N.baton = 0.15; N.look = [0.9, 0.4]; N.sweat = 1; }
    if (tt >= c.quit && tt < c.jawdrop) { N.mood = 'shock'; N.jaw = 0.75; N.baton = 0; N.look = [0.9, tt < c.quit + 0.5 ? -0.8 : 0.2]; N.sweat = 1 - r(c.quit, c.dance); }
    if (tt >= c.jawdrop && tt < c.look + 0.25) { const u = clamp((tt - c.jawdrop) / 0.16); N.mood = 'shock'; N.jaw = lerp(0.75, 1.62, E.outBounce(u)); N.arms = 'down'; N.look = [0.9, 0]; N.hatHop = 1.6 * Math.sin(Math.PI * clamp((tt - c.jawdrop) / 0.3)); N.hatTilt = 0.14 * r(c.jawdrop, c.jawdrop + 0.2); }
    if (tt >= c.look + 0.25 && tt < c.usually - 0.1) { N.mood = 'blush'; N.jaw = 0; N.arms = 'down'; N.look = [0.9, 0.5]; N.hatTilt = 0.1; }
    if (tt >= c.usually - 0.1 && tt < c.facepalm) { N.mood = tt < c.flip2 ? 'shout' : 'shock'; N.jaw = tt < c.flip2 ? 0.2 + 0.5 * Math.abs(Math.sin(t0 * 17)) : 0.5; N.baton = 0.5 + 0.5 * Math.sin(t0 * 20); }
    if (tt >= c.facepalm && tt < c.win + 4) { N.mood = 'shock'; N.arms = 'palm'; N.jaw = 0.1; N.lean = 0.05; }
    if (tt >= c.again - 0.1) {
      const sn = tt >= c.snap;
      if (!sn) { N.arms = 'hold'; N.mood = 'shock'; N.tutu = 1; N.jaw = 0.5; N.look = [0, 0]; N.leg = 1; }
      else { N.arms = 'salute'; N.mood = 'stern'; N.tutu = 0; N.jaw = 0.8 * clamp(1 - (tt - c.snap) / 0.16); N.look = [0, 0]; N.hatHop = 1.2 * Math.sin(Math.PI * clamp((tt - c.snap) / 0.22)); N.sweat = pk(c.snap + 0.1, c.end - 0.6, 0.1, 0.1); }
    }
  }
  S.nut = N;
  // the music box
  const opn = neg ? 0 : r(c.open, c.open + 0.2, (x) => x) * (1 - r(c.again - 0.05, c.snap, E.inCubic));
  S.box = { open: opn, up: neg ? 0 : r(c.open + 0.05, c.open + 0.3, E.outBack) * (1 - r(c.again - 0.1, c.again + 0.08)), spin: t0 * 6.0, key: t0 * 4, shake: pk(c.to - 0.04, c.open + 0.02, 0.05, 0.03), gone: !neg && tt >= c.serg0 && tt < c.loop };
  // him
  const dw = { lookX: 0, lookY: 0.75 };
  let f = { ...FACES.calm, ...dw, mouth: 'flat', mouthOpen: 0.1, browY: 0.2, browTilt: -0.35 };
  if (!neg) {
    f = lerpFace(f, { ...FACES.nervous, ...dw, eyeOpen: 1.05, browTilt: -0.5 }, r(c.now, c.now + 0.2));
    f = lerpFace(f, { ...FACES.shock, lookX: 0, lookY: 0.8 }, r(c.tangle, c.tangle + 0.1));
    f = lerpFace(f, { ...FACES.confused, lookX: 0, lookY: 0.8 }, r(c.out, c.out + 0.15));
    f = lerpFace(f, { ...FACES.startled, lookX: 0, lookY: -0.6 }, r(c.hats, c.hats + 0.1));
    f = lerpFace(f, { ...FACES.grin, ...dw, browY: 1.0 }, r(c.dance, c.dance + 0.15));
    f = lerpFace(f, { ...FACES.calm, ...dw, mouth: 'o', mouthOpen: 0.3, browY: 0.6 }, r(c.look, c.look + 0.15));
    f = lerpFace(f, { ...FACES.startled, lookX: 0, lookY: 0.7 }, r(c.mirror1, c.mirror1 + 0.12));
    f = lerpFace(f, { ...FACES.calm, lookX: -0.5, lookY: 0.7, mouth: 'flat', browTilt: -0.3 }, r(c.swap, c.swap + 0.15));
    f = lerpFace(f, { ...FACES.nervous, ...dw, browTilt: -0.6, eyeOpen: 1 }, r(c.usually - 0.1, c.usually + 0.1));
    f = lerpFace(f, { ...FACES.annoyed, lookX: 0, lookY: 0.2, blink: 0.35 }, r(c.mirror2 - 0.05, c.mirror2 + 0.15));
    f = lerpFace(f, { ...FACES.calm, lookX: 0.1, lookY: -0.95, browY: 0.8, mouth: 'flat' }, r(c.maybe - 0.1, c.maybe + 0.15));
    f = lerpFace(f, { ...FACES.annoyed, lookX: 0, lookY: 0.85, blink: 0.3, browY: 0.1 }, r(c.come - 0.25, c.come - 0.1));
    f = lerpFace(f, { ...FACES.grin, lookX: -0.7, lookY: 0.5 }, r(c.sergeant_end - 0.1, c.sergeant_end + 0.1));
    f = lerpFace(f, { ...FACES.calm, ...dw, mouth: 'flat', mouthOpen: 0.1, browY: 0.2, browTilt: -0.35 }, r(c.snap + 0.2, c.snap + 0.45));
  }
  S.face = f;
  S.hrot = neg ? 0 : 0.04 * fz * Math.sin(t0 * 23) + 0.05 * bd * Math.sin(t0 * 6);
  S.hdy = neg ? 0 : 4 * Math.sin(t0 * 2 * Math.PI / (c.beat * 2)) * 0.4;
  S.sweat = neg ? 0 : pk(c.now + 0.35, c.quit, 0.2, 0.2);
  S.heroY = -33;
  return S;
}

function mtNoGlow(x, y, w, h, r) { gctx.save(); gctx.globalCompositeOperation = 'destination-out'; gctx.fillStyle = '#000'; rrect(gctx, x, y, w, h, r); gctx.fill(); gctx.restore(); }

// ---------------------------------------------------------------- the cabin from a camera
// o: {noHero, above (from overhead: the sleeves run off the top), nutAt, boxOff}
function mtWorld(V, S, t, o = {}) {
  mtBack(V, t, { soft: 1 });
  const R = { hero: null };
  if (!o.noHero) R.hero = mtHero(V, t, S);
  mtTable(V, t);
  const M2 = { R: mtHand(1, S.hand.R), L: mtHand(-1, S.hand.L) };
  R.M2 = M2;
  const hits = [];
  for (const sd of ['R', 'L']) for (const leg of ['l', 'r']) {
    const M = M2[sd], k = Object.keys(M.legOf).find((q) => M.legOf[q] === leg); if (!k) continue;
    const lg = S.hand[sd].legs[leg]; if (lg.since < 0.3) { const p = mtFoot(M, k).tip; hits.push([p[0], p[2], 1 - lg.since / 0.3]); }
  }
  const items = [];
  items.push({ z: mtDepth(V, MT.candle), fn: () => mtCandle(V, t) });
  items.push({ z: mtDepth(V, MT.mug), fn: () => mtMug(V, t) });
  items.push({ z: mtDepth(V, [-14, 0, 34]), fn: () => mtSprig(V, [-14, 0.2, 34], 1) });
  items.push({ z: mtDepth(V, [22, 0, 33]), fn: () => mtSprig(V, [22, 0.2, 33], 2) });
  items.push({ z: mtDepth(V, [-19, 0, -9]), fn: () => mtSprig(V, [-19, 0.2, -9], 3) });
    items.push({ z: mtDepth(V, [33, 0, -14]), fn: () => mtSprig(V, [33, 0.2, -14], 4) });
  items.push({ z: mtDepth(V, [11, 0, -20]), fn: () => mtCane(V, [11, 0.3, -20], 0.35) });
  if (!o.boxOff) items.push({ z: mtDepth(V, MT.box), fn: () => { const q = fpP(V, MT.box); if (q[3] > 8) { screenSpace(); mtBox(ctx, q[0], q[1], q[2] * MT.boxS, t, S.box); R.box = [q[0], q[1], q[2] * MT.boxS]; } } });
  if (!o.nutOff) items.push({ z: mtDepth(V, MT.nut), fn: () => { const q = fpP(V, MT.nut); if (q[3] > 8) { screenSpace(); const ns = q[2] * MT.nutS; mtNoGlow(q[0] - 6.4 * ns, q[1] - 40 * ns, 12.8 * ns, 40 * ns, 4 * ns); paint(() => ellipse(ctx, q[0], q[1] + 0.2 * ns, 8 * ns, 1.8 * ns, 'rgba(4,30,16,0.45)')); mtNut(ctx, q[0], q[1], ns, t, S.nut); R.nut = [q[0], q[1], ns]; } } });
  const zD = mtDepth(V, [MT.drum.x, MT.drum.h, MT.drum.z]);
  items.push({ z: zD + 6, fn: () => mtDrum(V, t, { hit: hits }) });
  if (o.onDrum) items.push({ z: zD - 5, fn: o.onDrum });
  if (o.behindHands) items.push({ z: zD + 2, fn: () => o.behindHands(V, t) });
  const zH = Math.min(mtDepth(V, M2.R.X.wrist), mtDepth(V, M2.L.X.wrist)) - 2;
  items.push({ z: Math.min(zH, zD - 1), fn: () => {
    // the hands: cut them out of the glow layer too, so no lamp blooms through them
    screenSpace();
    if (R.hero) mtUpperArms(V, R.hero, M2);
    if (o.above) actor(() => { for (const sd of ['R', 'L']) { const el = fpP(V, M2[sd].X.elbow), far = fpP(V, fv.add(M2[sd].X.elbow, [M2[sd].side * 5, 2, 40])); line(ctx, el[0], el[1], far[0], far[1], 8.4 * el[2], MTPAL.coat); } });
    const order = mtDepth(V, M2.L.X.wrist) > mtDepth(V, M2.R.X.wrist) ? ['L', 'R'] : ['R', 'L'];
    for (const sd of order) actor(() => { R['out' + sd] = mtHandDraw(ctx, V, M2[sd], t, { peg: S.peg[sd], lit: sd === 'R' ? S.lit : 0 }); });
    gctx.save(); gctx.globalCompositeOperation = 'destination-out'; for (const sd of order) mtHandDraw(gctx, V, M2[sd], t, {}); gctx.restore();
  } });
  items.sort((a, b) => b.z - a.z);
  for (const it of items) it.fn();
  // the hats in the air, or popping back on
  if (S.hatT >= 0 && S.hatT < 1.3) for (const sd of ['R', 'L']) {
    const sg = sd === 'R' ? 1 : -1, pw = M2[sd].X.toW([1.4, 7.3, -1.55]), u = S.hatT;
    const P = fv.add(pw, [sg * (2.2 + 9 * u), 4.4 + 34 * u - 46 * u * u, -2 - 5 * u]), q = fpP(V, P);
    screenSpace(); mtShako(ctx, q[0], q[1], q[2], sg * -5.4 * u);
  }
  return R;
}

// ---------------------------------------------------------------- cameras ([t, eye xyz, look-at xyz, focal px, roll])
const MT_HOOKCAM = [0, 0, 27, -62, 0, 15.2, 10, 1560, 0];
function mtCamOf(id, lt, D) {
  const K = (a, b) => fpKeys(lt, [[0, ...a], [D, ...(b || a)]]);
  switch (id) {
    case 'hook': return K(MT_HOOKCAM.slice(1), [0, 26.6, -59, 0, 15.4, 10, 1560, 0]);
    case 'hookb': return K([0, 14.2, -44, 0, 11.0, 6, 1560, 0], [0, 14.0, -42, 0, 11.0, 6, 1580, 0]);
    case 'fast': return K([-15, 34, -53, 1.8, 13.8, 10, 1480, 0], [-13, 33, -49, 1.6, 13.6, 10, 1520, 0]);
    case 'out': return K([6, 17.4, -41, 0.6, 10.4, 5, 1500, 0.05], [5, 17.2, -39, 0.6, 10.4, 5, 1520, 0.05]);
    case 'quit': return K([6, 33, -62, 0.5, 16.4, 8, 1540, 0], [4, 33, -58, 0.5, 16.4, 8, 1580, 0]);
    case 'dance': return K([2.4, 27, -51, 0.4, 15.0, 9, 1480, 0], [1.2, 26, -45, 0.2, 14.8, 9, 1520, 0]);
    case 'jaw': return K([10, 23, -44, 15.8, 17.0, -5, 1500, 0], [10.5, 23, -42, 16.0, 17.0, -5, 1520, 0]);
    case 'yours': return K([-3, 17.5, -42, 0, 10.6, 5, 1500, 0], [-2.4, 17.2, -40, 0, 10.6, 5, 1520, 0]);
    case 'mirror': return K([0, 60, -50, 0, 7.6, 22.5, 1420, 0], [0, 58.6, -48, 0, 7.6, 22.5, 1460, 0]);
    case 'odd': return K([6, 21, -38, 7.6, 13.2, 4, 1440, 0], [6, 20.6, -35.4, 7.6, 13.2, 4, 1470, 0]);
    case 'oddc': return K([0, 17.4, -41, 0, 10.8, 5, 1540, 0], [0, 17.2, -39, 0, 10.8, 5, 1560, 0]);
    case 'palm': return K([9, 24, -38, 16.4, 16.2, -5, 1480, 0], [9.4, 24, -36, 16.5, 16.2, -5, 1500, 0]);
    case 'fastb': return K([12, 36, -51, -1.6, 12.4, 6, 1480, -0.02], [10, 35, -47, -1.6, 12.4, 6, 1530, -0.02]);
    case 'oddb': return K([13, 32, -48, 0.6, 13.4, 9, 1480, 0], [11.5, 31, -44, 0.6, 13.2, 9, 1520, 0]);
    case 'idea': return K([3, 42, -37, 0, 31.5, 58, 930, 0], [2, 42, -34, 0, 31.5, 58, 950, 0]);
    case 'serg': return K([0, 31, -58, 0, 16.2, 9, 1500, 0], [0, 30.4, -55, 0, 16.2, 9, 1530, 0]);
    case 'again': return K([2, 27, -56, 0, 18.4, 6, 1540, 0], [1, 26.5, -53, 0, 18.4, 6, 1570, 0]);
    default: return K(MT_HOOKCAM.slice(1));
  }
}
const mtFocus = (R, V) => {
  if (R.hero) return [clamp(R.hero.head[0], 260, 820), clamp(R.hero.head[1], 480, 1080)];
  const a = fpP(V, [0, 14, 6]); return [clamp(a[0], 260, 820), clamp(a[1], 480, 1080)];
};
// the screen point of a boot: hand 'R' | 'L', leg 'l' | 'r'
function mtBootPt(V, R, sd, leg) { const b = R['out' + sd].boots.find((q) => q.leg === leg); const p = fpP(V, fv.add(b.ft.tip, [0, 0.6, -1])); return p; }
function mtShot(o = {}) {
  return (lt, t, shot) => {
    const D = shot.end - shot.start, V = mtCamOf(shot.id, lt, D), S = mtS(t);
    if (o.heroY !== undefined) S.heroY = o.heroY;
    if (['hookb', 'out', 'quit', 'dance', 'yours', 'mirror', 'oddc', 'idea'].includes(shot.id)) S.nut.plate = false;      // his name only where the whole plate shows, clear of the captions
    const R = mtWorld(V, S, t, o);
    if (o.labels) o.labels(V, S, R, lt, t, shot);
    return { glow: 0.8, focus: o.focus ? o.focus(V, S, R) : mtFocus(R, V), capY: o.capY };
  };
}
// a tag over a pair of boots, with a leader to each
function mtPairTag(V, R, txt, pair, k, col, x, y) {
  if (k <= 0.01) return;
  for (const [sd, leg] of pair) { const p = mtBootPt(V, R, sd, leg); screenSpace(); thinLeader([x, y + 34], [p[0], p[1]], clamp(k * 1.5 - 0.3), col); }
  s7Tag(txt, x, y, k, col, null, 64);
}
// a short arrow with a dark edge (screen space): readable over skin, cloth and wood
function mtArrow(x0, y0, x1, y1, k, col) {
  if (k <= 0.01) return; screenSpace();
  const u = clamp(k), x = x1, y = y1, a = Math.atan2(y1 - y0, x1 - x0), hx = x - 26 * Math.cos(a), hy = y - 26 * Math.sin(a); x0 = lerp(hx, x0, u); y0 = lerp(hy, y0, u);     // the head is on the finger from the first frame, the tail grows back
  paint(() => {
    line(ctx, x0, y0, hx, hy, 20, '#141428'); line(ctx, x0, y0, hx, hy, 10, col);
    for (const [g, c2] of [[8, '#141428'], [0, col]]) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(6 + g, 0); ctx.lineTo(-34 - g * 0.7, -22 - g); ctx.lineTo(-34 - g * 0.7, 22 + g); ctx.closePath(); ctx.fillStyle = c2; ctx.fill(); ctx.restore(); }
  });
}
function mtRingBoot(V, R, sd, leg, k, col, t) { const p = mtBootPt(V, R, sd, leg); s7Ring(p[0], p[1], 2.2 * p[2], k, col, t); }

SC.hook = mtShot();
SC.hookb = mtShot({ heroY: 2, labels: (V, S, R, lt, t) => {
  const c = cu();
  mtPairTag(V, R, 'LEFT', [['R', 'r'], ['L', 'r']], popK(t, c.tagL - 0.03, c.tagR - 0.04, 0.07, 0.08), MT_COL.rTag, 540, 470);
  mtPairTag(V, R, 'RIGHT', [['R', 'l'], ['L', 'l']], popK(t, c.tagR - 0.03, c.now + 0.6, 0.07, 0.08), MT_COL.lTag, 540, 470);
} });
SC.fast = (lt, t, shot) => {
  const c = cu(), jump = t >= c.cut_fast, D = jump ? shot.end - c.cut_fast : c.cut_fast - shot.start, l2 = jump ? t - c.cut_fast : lt;
  const V = mtCamOf(jump ? 'fastb' : 'fast', l2, D), S = mtS(t);
  if (jump) V.roll += -0.062 * ramp(t, c.tangle - 0.02, c.tangle + 0.2, E.outCubic);          // it goes wrong: the whole room lurches (a real roll, so no corner is uncovered)
  if (!jump) S.nut.plate = false;                                  // the caption sits beside it in this framing
  const R = mtWorld(V, S, t, {});
  if (jump) { const k = popK(t, c.tangle, c.tangle + 0.36, 0.05, 0.1), p = fpP(V, [-13, 13, 4]); if (k > 0.01) s7Burst(clamp(p[0], 300, 790), clamp(p[1] - 60, 560, 960), 0.66, k, 'OOPS!', '#FF5A6E', 0.1, 92); }
  return { glow: 0.8, focus: mtFocus(R, V) };
};
SC.out = mtShot({ heroY: 2, labels: (V, S, R, lt, t) => {
  const c = cu(), k = popK(t, c.out + 0.02, c.quit - 0.05, 0.08, 0.1);
  for (const sd of ['R', 'L']) { const lg = S.hand[sd].legs, leg = lg.leg; mtRingBoot(V, R, sd, leg, k * clamp(1.4 - lg.since / 0.3), leg === 'l' ? MT_COL.lTag : MT_COL.rTag, t); }
} });
SC.quit = mtShot();
SC.dance = mtShot({ heroY: -27, labels: (V, S, R, lt, t) => {
  const c = cu();
  // the spotlight and the notes
  const k = popK(t, c.to - 0.02, c.look, 0.1, 0.1); screenSpace();
  const ct = fpP(V, [0, 9, 8]);
  paint(() => { const g = ctx.createLinearGradient(0, 0, 0, ct[1]); g.addColorStop(0, rgba('#FFF2C8', 0.13 * k)); g.addColorStop(1, rgba('#FFE08A', 0.09 * k)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(ct[0] - 70, -40); ctx.lineTo(ct[0] + 70, -40); ctx.lineTo(ct[0] + 21 * ct[2], ct[1]); ctx.lineTo(ct[0] - 21 * ct[2], ct[1]); ctx.closePath(); ctx.fill(); });
  softDot(gctx, ct[0], ct[1] - 420, 260, '#FFE6A0', 0.1 * k);
  // confetti down both sides of the stage, from the word on
  const kc = ramp(t, c.dance - 0.04, c.dance + 0.12, (x) => x) * (1 - ramp(t, c.look - 0.1, c.look, (x) => x));
  if (kc > 0.01) paint(() => { const r2 = mulberry32(77); for (let i = 0; i < 34; i++) { const left = i % 2 === 0, px = (left ? 40 : 800) + 240 * r2() + 18 * Math.sin(t * 5 + i), py = ((r2() * 1300 + (t - c.dance) * (520 + 260 * r2())) % 1300) + 60, a = r2() * 6.28 + t * (3 + 5 * r2()), w = 15 + 10 * r2(); ctx.save(); ctx.translate(px, py); ctx.rotate(a); ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(t * 9 + i))); ctx.fillStyle = rgba(['#FFD447', '#FF9ACB', '#4DFFB4', '#5AB8FF', '#FF5A6E'][i % 5], kc); ctx.fillRect(-w / 2, -w * 0.4, w, w * 0.8); ctx.restore(); } });
  if (R.box) for (let i = 0; i < 4; i++) { const u = clamp((t - c.open - 0.06 - i * 0.1) / 0.7); if (u > 0 && u < 1) mtNote([250, 830, 300, 780][i], 900 - 300 * u, 1.6, Math.min(1, u * 5) * Math.min(1, 2 * (1 - u)), 0.3 * Math.sin(u * 8 + i), ['#FFE08A', '#FF9ACB', '#9FF1FF', '#FFE08A'][i]); }
} });
SC.jaw = mtShot({ focus: (V) => { const q = fpP(V, [MT.nut[0], 18, MT.nut[2]]); return [clamp(q[0], 260, 820), clamp(q[1], 480, 1000)]; }, labels: (V, S, R, lt, t) => {
  const c = cu(), k = popK(t, c.jawdrop + 0.1, c.look + 0.1, 0.05, 0.08);
  if (k > 0.01 && R.nut) s7Burst(clamp(R.nut[0] + 11 * R.nut[2], 300, 712), clamp(R.nut[1] - 9 * R.nut[2], 660, 930), 0.74, k, 'CLACK!', '#FFD447', 0.12, 88);
} });
SC.yours = mtShot({ heroY: 2, labels: (V, S, R, lt, t) => {
  const c = cu();
  const kI = popK(t, c.inside - 0.02, c.outside - 0.1, 0.07, 0.1), kO = popK(t, c.outside - 0.02, c.its + 0.1, 0.07, 0.1);
  if (kI > 0.01) { mtRingBoot(V, R, 'R', 'l', kI, MT_COL.gold, t); mtRingBoot(V, R, 'L', 'r', kI, MT_COL.gold, t); s7Tag('INSIDES', 540, 456, kI, MT_COL.gold, null, 64); }
  if (kO > 0.01) { mtRingBoot(V, R, 'R', 'r', kO, MT_COL.mir, t); mtRingBoot(V, R, 'L', 'l', kO, MT_COL.mir, t); s7Tag('OUTSIDES', 540, 456, kO, MT_COL.mir, null, 64); }
} });
SC.mirror = mtShot({ heroY: -38, labels: (V, S, R, lt, t) => {
  const c = cu(), k = ramp(t, c.line - 0.04, c.line + 0.16, (x) => x), a = fpP(V, [0, 9, 26]), b = fpP(V, [0, 9, -9]);
  mtMirrorLine((a[0] + b[0]) / 2, Math.max(430, a[1] - 40), Math.min(1250, b[1] + 60), k, t);
} });
SC.odd = mtShot({ heroY: 0, nutOff: true, labels: (V, S, R, lt, t) => {
  const c = cu(), k = popK(t, c.ring - 0.08, c.usually - 0.06, 0.1, 0.08), M = R.M2.R;
  if (k > 0.01) {
    const tg = [0, 1, 2].map((i) => fpP(V, M.X.toW(M.G.f.R.pts[i]))), tx = 0.3 * tg[0][0] + 0.4 * tg[1][0] + 0.3 * tg[2][0], ty = 0.3 * tg[0][1] + 0.4 * tg[1][1] + 0.3 * tg[2][1];
    mtArrow(420, 636, tx - 6, ty - 4, clamp(k * 1.5 - 0.3), MT_COL.gold);
    s7Tag('RING FINGER', 300, 606, k, MT_COL.gold, null, 50);
    const tp = fpP(V, M.X.toW(fkTip(M.G, 'R', 0.2))); if (S.od > 0.6) s7Ring(tp[0], tp[1], 2.5 * tp[2], clamp((S.od - 0.6) * 5), MT_COL.gold, t);
  }
  // the boots' hops: a dotted arc behind each
  for (const [key, from, to, u0, u1] of [['r', 'M', 'R', 0.03, 0.62], ['l', 'I', 'M', 0.4, 0.99]]) if (S.od > u0 && S.od < u1) { const e = MT_HOP[key](S.od); paint(() => { for (let i = 0; i < 8; i++) { const u = (i / 8) * e, q = fpP(V, mtBootFlight(M, u, from, to).tip); circle(ctx, q[0], q[1], 0.26 * q[2], rgba('#FFF2B8', 0.2 + 0.6 * i / 8)); } }); }
} });
SC.oddb = mtShot();
SC.oddc = mtShot({ heroY: 2, behindHands: (V, t) => {
  const c = cu(), k = ramp(t, c.mirror2 - 0.32, c.mirror2 - 0.1, (x) => x); if (k > 0.01) { const a = fpP(V, [0, 9, 2]), b2 = fpP(V, [0, 27, 2]); mtMirrorLine(a[0], b2[1], a[1] + 10, k, t, 0); }
}, labels: (V, S, R, lt, t) => {
  const c = cu();
  for (const sd of ['R', 'L']) { const lg = S.hand[sd].legs, leg = lg.leg, inner = (sd === 'R') === (leg === 'l'); mtRingBoot(V, R, sd, leg, t < c.flip2 - 0.02 ? 0 : clamp(1.3 - lg.since / 0.34), inner ? MT_COL.gold : MT_COL.mir, t); }
} });
SC.palm = mtShot({ focus: (V) => { const q = fpP(V, [MT.nut[0], 18, MT.nut[2]]); return [clamp(q[0], 260, 820), clamp(q[1], 480, 1000)]; } });
SC.idea = mtShot({ capY: 1165, labels: (V, S, R, lt, t) => {
  const c = cu(), k = ramp(t, c.win, c.win + 0.3, (x) => E.outBack(x, 1.8)); if (k <= 0.01 || !R.hero) return;
  const wc = [R.hero.head[0], R.hero.head[1] - 116 * R.hero.z], Rw = 62 * R.hero.z * k;
  mtWin(wc, Rw, t, () => mtDesk(wc[0], wc[1], Rw, t));
} });
// the brain's desk inside the window at (x, y), radius R: the sheet, the scissors, the cut
function mtDesk(x, y, R, t) {
  const c = cu(), fold = ramp(t, c.fold, c.fold + 0.28, E.inOutCubic), cut = ramp(t, c.snip0, c.snip1, (q) => q), off = ramp(t, c.off, c.off + 0.5, (q) => q), open = ramp(t, c.unfold, c.unfold + 0.22, (q) => E.outBack(q, 1.4));
  const sp = R / 330, px = x + 40 * sp * (1 - open), py = y + 40 * sp;
  const mood = open > 0.3 ? 'happy' : (cut > 0.02 && off < 0.3 ? 'focus' : 'think');
  mtBrain(ctx, x, y - 176 * sp, 1.15 * sp, t, { mood, look: [0, 0.8], armL: open > 0.2 ? [-150, -60 - 12 * Math.sin(t * 14)] : [-112, 172], armR: open > 0.2 ? [150, -60 + 12 * Math.sin(t * 14)] : null });
  const beat = c.beat, kick = 0.5 + 0.5 * Math.sin((t - c.unfold) * Math.PI / (beat * 0.5) - Math.PI / 2);
  mtPaper(ctx, px, py, 0.92 * sp, t, { fold, cut, off, open, kick: open > 0.5 ? kick : 0, bob: open > 0.5 ? 10 * kick : 0 });
  if (open < 0.05 && t > c.snip0 - 0.2) {
    const u = clamp(cut), yy = lerp(-168, 168, u), xx = -86 + 64 * Math.sin(u * 9.5) - 10, sn = Math.abs(Math.sin(t * 26)), out = ramp(t, c.snip1 + 0.02, c.snip1 + 0.3, E.inCubic), inn = ramp(t, c.snip0 - 0.2, c.snip0, E.outCubic);
    const hx = px + (xx + 60 + 260 * out + 200 * (1 - inn) + 44) * 0.92 * sp, hy = py + (yy - 10 - 120 * (1 - inn) + 2) * 0.92 * sp;
    actor(() => { ctx.lineCap = 'round'; ctx.lineWidth = 16 * 1.15 * sp; ctx.strokeStyle = '#FF8FB4'; ctx.beginPath(); ctx.moveTo(x + 74 * 1.15 * sp, y - 176 * sp + 34 * 1.15 * sp); ctx.quadraticCurveTo(x + 178 * sp, lerp(y - 60 * sp, hy, 0.4), hx, hy); ctx.stroke(); circle(ctx, hx, hy, 17 * sp, '#FF8FB4'); });
    mtScissors(ctx, px + (xx + 60 + 260 * out + 200 * (1 - inn)) * 0.92 * sp, py + (yy - 10 - 120 * (1 - inn)) * 0.92 * sp, 0.95 * sp, cut > 0 && cut < 1 ? sn : 0.6, Math.PI * 0.82);
  }
}
// the craft room filling the frame: shelves of paper, pencils, a lamp, a glue pot (screen space)
function mtCraft(t, z) {
  screenSpace(); mtRoom(540, 820, 760, t);
  // a shelf with rolls of paper, a garland of paper dolls, the pencil pot and the glue pot on the desk
  actor(() => { ctx.fillStyle = '#5A34C4'; ctx.fillRect(0, 470, 1080, 22); });
  const cols = ['#FF5A6E', '#FFD447', '#4DFFB4', '#5AB8FF', '#FF9ACB'];
  actor(() => { for (let i = 0; i < 5; i++) { rrect(ctx, 40 + i * 62, 360, 50, 112, 22); ctx.fillStyle = cols[i]; ctx.fill(); } for (let i = 0; i < 4; i++) { rrect(ctx, 800 + i * 62, 380, 50, 92, 22); ctx.fillStyle = cols[(i + 2) % 5]; ctx.fill(); } });
  paint(() => { for (let i = 0; i < 5; i++) ellipse(ctx, 65 + i * 62, 384, 16, 12, rgba('#FFFFFF', 0.45)); for (let i = 0; i < 4; i++) ellipse(ctx, 825 + i * 62, 402, 16, 12, rgba('#FFFFFF', 0.45)); });
  actor(() => { ctx.save(); ctx.translate(760, 1500); ctx.rotate(-0.16); rrect(ctx, -300, -34, 600, 68, 8); ctx.fillStyle = '#FFD447'; ctx.fill(); ctx.restore(); });
  paint(() => { ctx.save(); ctx.translate(760, 1500); ctx.rotate(-0.16); for (let i = 0; i < 24; i++) line(ctx, -288 + i * 25, -30, -288 + i * 25, i % 4 ? -14 : -2, 4, '#8A5A10'); ctx.restore(); });
  { const r2 = mulberry32(44); actor(() => { for (let i = 0; i < 16; i++) { const px = 60 + r2() * 960, py = 1240 + r2() * 420, a = r2() * 6.28, w = 26 + 34 * r2(); ctx.save(); ctx.translate(px, py); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-w, -w * 0.5); ctx.lineTo(w, -w * 0.2); ctx.lineTo(w * 0.2, w * 0.7); ctx.closePath(); ctx.fillStyle = cols[i % 5]; ctx.fill(); ctx.restore(); } }); }
  actor(() => { rrect(ctx, 96, 1010, 120, 150, 18); ctx.fillStyle = '#2F86E8'; ctx.fill(); });
  actor(() => { for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(122 + i * 24, 1014); ctx.rotate(-0.18 + i * 0.12); ctx.fillStyle = cols[i]; ctx.fillRect(-9, -96, 18, 96); ctx.fillStyle = '#F3D9A8'; ctx.beginPath(); ctx.moveTo(-9, -96); ctx.lineTo(0, -124); ctx.lineTo(9, -96); ctx.fill(); ctx.restore(); } });
  actor(() => { rrect(ctx, 856, 1030, 116, 140, 26); ctx.fillStyle = '#FFF6E4'; ctx.fill(); rrect(ctx, 878, 992, 72, 44, 12); ctx.fillStyle = '#FF9A3C'; ctx.fill(); });
  paint(() => { rrect(ctx, 868, 1074, 92, 54, 10); ctx.fillStyle = '#1FB86A'; ctx.fill(); ctx.font = '900 30px Montserrat'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#FFFFFF'; ctx.fillText('GLUE', 914, 1102); });
}
SC.cut = (lt, t, shot) => {
  const D = shot.end - shot.start, z = 1 + 0.08 * lt / D;
  mtCraft(t, z);
  mtDesk(540, 860, 520 * z, t);
  return { glow: 0.85, focus: [540, 760] };
};
SC.two = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, z = 1.04 + 0.05 * lt / D;
  mtCraft(t, z);
  const k = ramp(t, c.unfold, c.unfold + 0.22, (q) => q);
  // the burst of light behind the two
  paint(() => { ctx.save(); ctx.translate(540, 850); ctx.rotate(t * 0.5); for (let i = 0; i < 14; i++) { ctx.rotate(Math.PI / 7); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-70, -1200 * k); ctx.lineTo(70, -1200 * k); ctx.closePath(); ctx.fillStyle = rgba('#FFE9A8', 0.2 * k); ctx.fill(); } ctx.restore(); });
  softDot(gctx, 540, 820, 520, '#FFE0A0', 0.08 * k);
  const open = ramp(t, c.unfold, c.unfold + 0.22, (q) => E.outBack(q, 1.4)), kick = 0.5 + 0.5 * Math.sin((t - c.unfold) * Math.PI / (c.beat * 0.5) - Math.PI / 2);
  mtBrain(ctx, 540, 590, 1.15, t, { mood: 'happy', armL: [-140, -78 - 14 * Math.sin(t * 13)], armR: [140, -78 + 14 * Math.sin(t * 13)] });
  mtPaper(ctx, 540, 850, 2.3 * z, t, { fold: 1, cut: 1, off: 1, open, kick: open > 0.5 ? kick : 0, bob: open > 0.5 ? 10 * kick : 0 });
  return { glow: 0.85, focus: [540, 820] };
};

// ---------------------------------------------------------------- five hundred soldiers
function mtParCam(id, lt, D) {
  const K = (a, b) => fpKeys(lt, [[0, ...a], [D, ...b]]);
  if (id === 'study') return K([-30, 24, -62, 4, 4, 40, 1180, 0], [-20, 25, -66, 2, 4, 40, 1180, 0]);
  if (id === 'flips') return K([24, 28, -62, 0, -1, 44, 1180, 0], [4, 46, -82, 0, -6, 50, 1180, 0]);
  if (id === 'back') return K([-9, 24, -126, -3.4, 19.5, -70, 1480, 0], [-7, 24, -122, -3.4, 19.5, -70, 1500, 0]);
  return K([27, 30, -127, 0, 22.2, -70, 1440, 0], [25, 30, -126, 0, 22.2, -70, 1460, 0]);          // the lit tree behind him
}
SC.study = (lt, t, shot) => { const V = mtParCam('study', lt, shot.end - shot.start); mtParade(V, t, { k: 0 }); return { glow: 0.8, focus: [540, 800] }; };
SC.flips = (lt, t, shot) => {
  const c = cu(), V = mtParCam('flips', lt, shot.end - shot.start), k = 1.1 * ramp(t, c.wave0, c.wave1, (x) => x);
  mtParade(V, t, { k });
  mtCounter(540, 620, ramp(t, c.five - 0.02, c.five + 0.2, (x) => x), 'FLIPPED', mtFlipped(k), '#FF9ACB');
  return { glow: 0.8, focus: [540, 900] };
};
function mtSergFront(t, V, o) { const q = fpP(V, [0, 0, -70]); q[2] *= o.scale || 1; screenSpace(); paint(() => ellipse(ctx, q[0], q[1], 8.5 * q[2], 1.8 * q[2], 'rgba(4,30,16,0.5)')); mtNut(ctx, q[0], q[1], q[2], t, { stand: false, ...o }); return q; }
SC.back = (lt, t, shot) => {
  const c = cu(), V = mtParCam('back', lt, shot.end - shot.start); mtParade(V, t, { k: 2, near: -116 });
  const b = t >= c.bark, q = mtSergFront(t, V, { mood: 'shout', arms: 'horn', jaw: b ? 0.3 + 0.4 * Math.abs(Math.sin(t * 21)) : 0.15, look: [0, 0], hatHop: b ? 0.4 * Math.abs(Math.sin(t * 21)) : 0, lean: b ? -0.03 : 0.02 });
  const k = popK(t, c.bark, shot.end, 0.06, 0.05); screenSpace();
  if (k > 0.01) { const mx = q[0] + 11 * q[2], my = q[1] - 23 * q[2]; paint(() => { for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(mx, my, (3 + 3.2 * i + 1.2 * ((t * 5) % 1)) * q[2], -0.5, 0.5); ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.strokeStyle = rgba('#FFE0A0', 0.85 * k); ctx.stroke(); } }); }
  if (k > 0.01) s7Bubble('MARCH!', 690, 560, k, q[0] + 11 * q[2], q[1] - 25 * q[2], '#D81F3A', 92, -0.06);
  return { glow: 0.8, focus: [clamp(q[0], 300, 780), clamp(q[1] - 27 * q[2], 480, 980)] };
};
SC.zero = (lt, t, shot) => {
  const c = cu(), V = mtParCam('zero', lt, shot.end - shot.start); mtParade(V, t, { k: 2, near: -116 });
  const p = t >= c.poof, u = clamp((t - c.poof) / 0.5);
  // a follow spot drops on him with the poof: a cone of light and a bright pool on the green
  const sk = popK(t, c.poof - 0.02, shot.end + 1, 0.08, 0.1), q0 = fpP(V, [0, 0, -70]);
  if (sk > 0.01) paint(() => {
    const g = ctx.createLinearGradient(0, 0, 0, q0[1]); g.addColorStop(0, rgba('#FFF6D8', 0.34 * sk)); g.addColorStop(1, rgba('#FFE9A8', 0.2 * sk)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(q0[0] - 110, -20); ctx.lineTo(q0[0] + 110, -20); ctx.lineTo(q0[0] + 380, q0[1]); ctx.lineTo(q0[0] - 380, q0[1]); ctx.closePath(); ctx.fill();
    ellipse(ctx, q0[0], q0[1], 380, 92, rgba('#7BE08A', 0.6 * sk)); ellipse(ctx, q0[0], q0[1], 300, 70, rgba('#D8FFC8', 0.45 * sk));
  });
  mtCounter(540, 580, ramp(t, c.zero - 0.03, c.zero + 0.12, (x) => x), 'FLIPPED BACK', 0, '#FF5A6E', 200);
  const q = mtSergFront(t, V, p ? { mood: t < c.zero_end ? 'shock' : 'blush', arms: 'ballet', jaw: t < c.zero_end ? 0.7 : 0.1, scale: 0.76, tutu: clamp(u * 3), leg: 1, look: [0, t < c.zero_end ? 1 : 0.4], hop: 2.2 * Math.sin(Math.PI * clamp(u * 1.6)) } : { mood: 'shout', arms: 'horn', jaw: 0.3, scale: 0.76 });
  mtPoof(q[0], q[1] - 12 * q[2], 1.6, u);
  return { glow: 0.8, focus: [clamp(q[0], 300, 780), clamp(q[1] - 27 * q[2], 520, 980)], capY: 1560 };
};
// the sergeant and the ballerina on the drum (no music box behind them: she is out of it), and the snap to attention in the same place
function mtCouple(lt, t, shot, id) {
  const c = cu(), D = shot.end - shot.start, V = mtCamOf(id, lt, D), S = mtS(t), cg = t >= c.caught, sn = t >= c.snap;
  S.heroY = id === 'serg' ? -25 : -22;
  const q = fpP(V, [0, MT.drum.h, 2]), sp = cg ? 0 : (t - c.come) * 5.4;
  const R = mtWorld(V, S, t, { nutOff: true, boxOff: true, onDrum: () => {
    screenSpace(); const s = q[2] * (sn ? 0.5 : 0.5), dx = 5.6 * q[2], nx = q[0] - (sn ? 0 : 3.6 * q[2]), bs = 0.4 * Math.sin((t - c.come) * 5.4);
    paint(() => ellipse(ctx, q[0], q[1], (sn ? 6 : 10) * q[2], 1.5 * q[2], 'rgba(120,70,20,0.28)'));
    if (!sn) mtBallerina(ctx, q[0] + dx, q[1], q[2] * 1.16, t, { spin: cg ? 0 : bs, arms: 'hold', hop: cg ? 0 : 0.7 * Math.abs(Math.sin(t * 8)), lean: cg ? 0 : -0.06 });
    if (sn) mtNut(ctx, nx, q[1], s, t, { stand: false, arms: 'salute', mood: 'stern', jaw: 0.8 * clamp(1 - (t - c.snap) / 0.16), look: [0, 0], hatHop: 1.2 * Math.sin(Math.PI * clamp((t - c.snap) / 0.22)), sweat: popK(t, c.snap + 0.1, c.end - 0.55, 0.1, 0.1) });
    else mtNut(ctx, nx, q[1], s, t, { stand: false, tutu: 1, leg: cg ? 0.2 : 1, arms: 'hold', mood: cg ? 'shock' : 'love', jaw: cg ? 0.55 : 0.05, look: [0, 0], spin: cg ? 0 : 0.5 * Math.sin(sp), hop: cg ? 0 : 1.0 * Math.abs(Math.sin(t * 8)), lean: cg ? 0 : 0.07 * Math.sin(t * 8), sweat: cg ? 1 : 0 });
  } });
  if (sn) { mtPoof(q[0] - 2.2 * q[2], q[1] - 8 * q[2], 1.1, clamp((t - c.snap) / 0.4)); mtPoof(q[0] + 4 * q[2], q[1] - 8 * q[2], 0.9, clamp((t - c.snap) / 0.4)); }
  else if (!cg) for (let i = 0; i < 2; i++) { const u = ((t * 1.1 + i / 2) % 1); mtNote([210, 850][i], 820 - 200 * u, 1.3, Math.min(1, u * 5) * Math.min(1, 2 * (1 - u)), 0.3 * Math.sin(u * 8 + i), ['#FFE08A', '#FF9ACB'][i]); }
  return { glow: 0.8, focus: id === 'serg' ? mtFocus(R, V) : [clamp(q[0], 260, 820), clamp(q[1] - 16 * q[2], 480, 1000)] };
}
SC.serg = (lt, t, shot) => mtCouple(lt, t, shot, 'serg');
SC.again = (lt, t, shot) => mtCouple(lt, t, shot, 'again');
SC.loop = (lt, t, shot) => {
  // frame 1 again: the hook's state at negative time, through the hook's frame-0 camera
  const c = cu(), tt = t - c.end, V = fpKeys(0, [MT_HOOKCAM.slice()]), S = mtS(tt), R = mtWorld(V, S, t, {});
  return { glow: 0.8, focus: mtFocus(R, V) };
};

// ---------------------------------------------------------------- the cover
SC.cover = (lt, t) => {
  const c = cu(), V = fpKeys(0, [MT_HOOKCAM.slice()]), S = mtS(c.flip + 0.24);
  S.face = { ...FACES.shock, lookX: 0, lookY: 0.7 }; S.sweat = 0.9; S.nut = { ...S.nut, jaw: 0.9, mood: 'shock', arms: 'down' };
  mtWorld(V, S, c.flip + 0.24, {});
  screenSpace();
  bigWord('MARCH', 540, 1300, 185, '#FFD447', 1, -0.03);
  bigWord('IN STEP?', 540, 1458, 150, '#FFFFFF', 1, -0.03);
  return { glow: 0.8, noCaptions: true };
};

function initScenes2() { initMt(); mtTokens(); }
