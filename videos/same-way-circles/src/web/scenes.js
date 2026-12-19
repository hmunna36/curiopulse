// Can You Circle Both Fingers the SAME Way? 🔄 Short: the shots. Each SC.<id>(lt, t, shot) draws one frame (lt = seconds inside the shot,
// t = seconds in the video) and returns post options for main.js:
//   {glow, push: {k, cx, cy}, blur: [dx, dy], zblur, zcx, zcy, desat, tint, tintA, grain: 0, overlay: fn, noCaptions, capY, focus}
// Every beat comes from a cue: cu().name (timeline.json), never a typed-in time.
// Worlds: sw_world.js (the kitchen, his 3D hands, the rings, the whisks, the bowl, the cream, him with his head open),
// sw_cast.js (the hamster, the eggbeater, the gear, the brain halves, the surgeons, the racing hands, the cake),
// fp_world.js (the 3D camera), fist3d.js + bwhand.js + s7_world.js + tp_world.js (the hand), tb_world.js (small 3D helpers).
// The Short is ONE state over time (`swS(tt)`, valid at negative time for the loop) drawn through a new camera per shot.
'use strict';

const cu = () => TLd.cues;
const shOf = (id) => TLd.shots.find((s) => s.id === id) || { id, start: 1e9, end: 1e9 };

// ---------------------------------------------------------------- the light (reference/visual.md "The light")
const SW_ROOM = { ...LIGHTS.lanterns, keyTint: [1.08, 1.03, 0.95], rim: [1.0, 0.72, 0.4], rimAmt: 1.15, pool: 0.34, halo: 0.08 };
const SW_HEAD = { ...LIGHTS.inside, pool: 0.25 };
const SW_OR = { ...LIGHTS.night, rim: [0.7, 0.9, 1.0], pool: 0.35 };
const SW_CAKE = { ...LIGHTS.lanterns, pool: 0.22, rimAmt: 1.1 };
setLights({ hook: SW_ROOM, faster: SW_ROOM, flip: SW_ROOM, egg: SW_ROOM, crank: SW_HEAD, whisks: SW_ROOM, opp: SW_ROOM, touch: SW_ROOM, circle: SW_ROOM, easy: SW_ROOM,
  one: SW_ROOM, onewhisk: SW_ROOM, doc: SW_OR, cut: SW_HEAD, race: SW_CAKE, lap: SW_CAKE, button: SW_ROOM, letgo: SW_ROOM, cover: SW_ROOM });

// ---------------------------------------------------------------- the state at time tt
const SW_J = [0, 30.5, 31], SW_JR = 4.2;                                        // where the joined fingertips circle (the middle of their ring)
function swS(tt) {
  const c = cu(), neg = tt < 0, S = { tt };
  const r = (a, b, e = E.inOutCubic) => (neg ? 0 : ramp(tt, a, b, e));
  const pk = (a, b, i = 0.1, o = 0.15) => (neg ? 0 : popK(tt, a, b, i, o));
  const ph = swPhase(tt); S.ph = ph;
  S.spd = r(c.now1, c.fast_end) * (1 - r(c.one1 - 0.1, c.one1 + 0.25));
  S.flip = r(c.slip, c.flipped_on, E.inOutSine);
  S.dirL = S.flip > 0.5 ? -1 : 1;
  S.trem = pk(c.slip - 0.25, c.flipped_on + 0.35, 0.15, 0.2);
  S.flipFlash = pk(c.slip, c.slip + 0.5, 0.03, 0.4);
  S.dare = neg ? 1 : 1 - ramp(tt, 1.55, 1.75);
  // ---- his head: the lid, the crank
  S.open = r(c.lid, c.lid + 0.16, (x) => x) * (1 - r(c.crankoff + 0.5, c.crankoff + 0.62, (x) => x));
  S.openE = neg ? 0 : tt < c.crankoff ? snapRamp(tt, c.lid, c.lid + 0.2, { over: 2.6 }) : 1 - E.outBounce(clamp((tt - c.crankoff - 0.3) / 0.34));
  const cr0 = 2 * Math.PI * 1.9;                                  // turns of the crank: slow first pull, then fast from EGGBEATER
  S.crank = neg ? 0 : -0.9 + 0.9 * r(c.grab, c.egg, E.inOutSine) + Math.max(0, Math.min(tt, c.crankoff) - c.egg) * cr0 * lerp(1, 0.8, r(c.onecrank, c.two));
  S.knob = neg || tt < c.crankoff || tt >= c.screw ? 1 : 0;
  S.whisk = neg ? 0 : tt >= c.whiskpop && tt < c.now2 ? clamp((tt - c.whiskpop) / 0.18) : 0;
  S.spin = S.crank * 2.4;
  S.splats = [];
  if (!neg && tt >= c.splat && tt < c.twof + 0.2) {
    const k = (d) => clamp((tt - c.splat - d) / 0.12), dr = (d) => clamp((tt - c.splat - d - 0.15) / 1.3);
    const fl = (d) => clamp((tt - c.crankoff - 0.52 - d) / 0.26), dy = (d) => 92 * fl(d) * fl(d), kk = (d) => 1 - Math.pow(fl(d), 3);      // the hamster lands on his head: it drops off
    S.splats = [[30, 30 + dy(0.02), 19, 5, k(0) * kk(0.02), dr(0)], [-45, -6 + dy(0), 13, 9, k(0.09) * kk(0), dr(0.09) * 0.8], [-12, 56 + dy(0.05), 11, 14, k(0.2) * kk(0.05), dr(0.2) * 0.5]];
  }
  // ---- the joined fingertips
  S.apart = 1 - r(c.tips - 0.12, c.contact, E.inCubic);
  S.spark = pk(c.contact, c.contact + 0.42, 0.02, 0.36);
  S.ring1 = r(c.ring1, c.ring1 + 0.3, (x) => x);
  S.jr = SW_JR * r(c.ring1 - 0.1, c.ring1 + 0.35, E.inOutSine);
  S.easyPop = pk(c.easy, c.easy + 1.1, 0.06, 0.2);
  S.merge = r(c.merge - 0.75, c.merge, E.inCubic);
  S.mergeFlash = pk(c.merge, c.merge + 0.4, 0.02, 0.36);
  S.tower = r(c.tower, c.cherry - 0.1, (x) => x);
  // ---- his face
  const lf = { lookX: -0.8 * Math.cos(ph.R), lookY: -0.75 * Math.sin(ph.R) };
  let f = { ...FACES.grin, ...lf, mouthOpen: 0.55, browY: 0.7, browTilt: 0.1 };
  if (!neg) {
    const to = (g, a, b) => { f = lerpFace(f, g, r(a, b)); };
    to({ ...FACES.startled, lookX: 1, lookY: 0.25 }, c.one1 - 0.25, c.one1 - 0.12);
    to({ ...FACES.confused, lookX: 1, lookY: 0.25, mouth: 'wavy', eyeOpen: 1.15, browY: 0.9 }, c.flip_w + 0.05, c.flip_w + 0.2);
    to({ ...FACES.worried, lookX: 0, lookY: -1, eyeOpen: 1.25 }, c.lid, c.lid + 0.1);
    to({ ...FACES.shock, cross: 1, lookY: 0, eyeOpen: 1.3, mouth: 'scream', mouthOpen: 0.75 }, c.egg - 0.06, c.egg + 0.04);
    to({ ...FACES.nervous, cross: 0, lookX: 0, lookY: 0.9, mouth: 'flat', eyeOpen: 1.1 }, c.touch, c.touch + 0.1);
    to({ ...FACES.calm, cross: 1, lookX: 0, lookY: 0.8, mouth: 'o', mouthOpen: 0.25, browY: 0.9, eyeOpen: 1.15 }, c.contact, c.contact + 0.2);
    to({ ...FACES.grin, cross: 0, lookX: 0, lookY: 0, mouthOpen: 1, browY: 1.1 }, c.easy - 0.08, c.easy + 0.05);
    to({ ...FACES.grin, cross: 0, lookX: 0, lookY: 0.9, mouthOpen: 0.5, browY: 0.8 }, c.twof - 0.1, c.twof + 0.1);
    to({ ...FACES.calm, cross: 0, lookX: 0, lookY: -1, mouth: 'o', mouthOpen: 0.3, browY: 0.9, eyeOpen: 1.15 }, c.lamp + 0.05, c.lamp + 0.12);
    to({ ...FACES.calm, cross: 0, lookX: 0, lookY: 0.1, mouth: 'grin', mouthOpen: 0.35, browY: 0.4, browTilt: -0.3 }, c.still - 0.4, c.still - 0.2);
  }
  S.face = f;
  return S;
}

// ---------------------------------------------------------------- his hands. mode: ring (a circle each), up (whisk fingers), bowl (pointing
// down into the cream), join (fingertips together); o.k blends from the first mode to the second
function swSpec(side, S, mode, o = {}) {
  const ph = S.ph, s = side;
  if (mode === 'ring') {
    const p = s > 0 ? ph.R : ph.L, C = [s * (o.cx || 18.5), o.cy || 36, SW.plane];
    return { tip: swOn(C, SW.r, p), head: -s * 0.22 + 0.1 * Math.cos(p), pitch: 1.2 + 0.08 * Math.sin(p), roll: 0, C, p };
  }
  if (mode === 'up') {
    const p = s * S.spin * 0.5, C = [s * 19, 33, SW.plane];
    return { tip: [C[0] + 1.1 * Math.cos(p), C[1] + 1.1 * Math.sin(p), C[2]], head: -s * 0.05, pitch: 1.32, roll: 0, C, p };
  }
  if (mode === 'bowl') {
    const p = s * S.spin * 0.5, C = [s * 6.2, 23.5, 12];
    return { tip: [C[0] + 0.9 * Math.cos(p), C[1], C[2] + 0.9 * Math.sin(p)], head: -s * 0.75, pitch: 0.04, roll: 0, C, p };
  }
  // joined: each fingertip a little to its own side of the moving contact point
  const gap = 0.35 + 8.5 * (S.apart || 0), C = swOn(o.J || SW_J, S.jr || 0, ph.J);
  return { tip: [C[0] + s * gap, C[1] - 0.2 + 1.5 * (S.apart || 0), C[2]], head: -s * 1.0, pitch: 0.7, roll: -1.45, C, p: ph.J };
}
function swHandsAt(V, S, t, modeA, modeB, k, o = {}) {
  const H2 = {};
  for (const [sd, side] of [['R', 1], ['L', -1]]) {
    let a = swSpec(side, S, modeA, o);
    if (modeB && k > 0) { const b = swSpec(side, S, modeB, o); a = { tip: fv.lerp(a.tip, b.tip, k), head: lerp(a.head, b.head, k), pitch: lerp(a.pitch, b.pitch, k), roll: lerp(a.roll, b.roll, k), C: b.C, p: b.p }; }
    const G = swGeo(t, sd === 'L' ? S.trem * 0.9 : 0), X = swXf(side, a.tip, { ...a, G, sc: o.sc });
    H2[sd] = { G, X, P2: tpProj(V, X), tip: a.tip, C: a.C, p: a.p };
  }
  return H2;
}

// ---------------------------------------------------------------- the world from a camera. view: 'front' | 'pov'
function swBack(V, t, view, o = {}) { swWall(V, view === 'front' ? 'A' : 'B', t); }
// props on the table, far from the action: a jar of sugar, an egg box, a rolling pin, a star cookie (view decides what is near)
function swProps(V, t, view) {
  const at = (P) => fpP(V, P);
  if (view === 'pov') {
    actor(() => tpQuad(V, [[-17, 0.4, 29], [17, 0.4, 29], [18, 0.4, 43], [-18, 0.4, 43]], '#AEBFE6')); paint(() => tpQuad(V, [[-15.6, 0.5, 30], [15.6, 0.5, 30], [16.4, 0.5, 42], [-16.4, 0.5, 42]], '#8FA3D2'));
    for (let i = 0; i < 3; i++) { const q = at([-10 + i * 10, 0.6, 40.5]); ctx.save(); ctx.translate(q[0], q[1]); ctx.scale(1, 0.72); swGinger(ctx, 0, 0, q[2] * 0.072, 0, i, { hop: 0 }); ctx.restore(); }
  }
  const list = view === 'pov' ? [[-34, 0, -26, 'flour'], [33, 0, -28, 'eggs'], [-22, 0, 20, 'star'], [27, 0, 14, 'star']] : [[-21, 0, 12, 'eggs'], [22, 0, 10, 'flour'], [-13, 0, -14, 'star'], [14, 0, -18, 'star']];
  for (const [x, y, z, k] of list) {
    const q = at([x, y, z]); if (q[3] < 8) continue; const s = q[2] / 10;
    ctx.save(); ctx.translate(q[0], q[1]); ctx.scale(s, s);
    if (k === 'flour') { actor(() => { ctx.beginPath(); ctx.moveTo(-60, 0); ctx.lineTo(-66, -130); ctx.quadraticCurveTo(0, -150, 66, -130); ctx.lineTo(60, 0); ctx.closePath(); ctx.fillStyle = '#FFF4E2'; ctx.fill(); }); paint(() => { rrect(ctx, -44, -96, 88, 50, 10); ctx.fillStyle = '#E8304A'; ctx.fill(); ctx.font = '900 27px Montserrat'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#FFF4E2'; ctx.fillText('FLOUR', 0, -70); }); }
    else if (k === 'eggs') { actor(() => { rrect(ctx, -80, -34, 160, 36, 10); ctx.fillStyle = '#8C9BC8'; ctx.fill(); }); for (let i = 0; i < 4; i++) actor(() => ellipse(ctx, -57 + i * 38, -40, 17, 23, i % 2 ? '#FFF6EA' : '#F3C79C')); actor(() => { rrect(ctx, -80, -26, 160, 28, 8); ctx.fillStyle = '#7482B2'; ctx.fill(); }); }
    else { actor(() => { ctx.save(); ctx.scale(1, 0.5); ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i / 10) * Math.PI * 2, rr = i % 2 ? 20 : 42; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fillStyle = '#E9A85A'; ctx.fill(); ctx.restore(); }); paint(() => { for (let i = 0; i < 5; i++) circle(ctx, -14 + i * 7, -4 + (i % 2) * 7, 3.4, ['#FFFFFF', '#E8304A', '#FFD447'][i % 3]); }); }
    ctx.restore();
  }
}
// the hamster on his head: in head units. kind: 'sit' (with its eggbeater), 'crank' (behind the open skull), 'screw' (bolting the crank back on)
function swHamOnHead(hero, S, t, kind, o = {}) {
  swOnHead(hero, (c) => {
    if (kind === 'sit') {
      const a = S.tt * 2 * Math.PI * 1.05;
      c.save(); c.translate(0, -76); c.scale(0.72, 0.72);
      swHam(c, 0, 0, 1, t, { face: o.face || 'calm', look: o.look, tilt: 0.1 * Math.sin(a) + (o.tilt || 0), pr: [64, -62], pl: [-46, -40], pom: 0.5 * Math.sin(a), seed: 1, blink: o.blink });
      swBeater(c, 74, 4, 0.82, 0.12 + 0.03 * Math.sin(a), o.beat || 0.5);
      c.restore();
    }
  });
}
function swFrontWorld(V, S, t, o = {}) {
  swBack(V, t, 'front');
  const hero = swHero(V, t, S);
  return hero;
}

// ---------------------------------------------------------------- the cameras: [t, eye xyz, look-at xyz, focal px, roll]
const SW_HOOKCAM = [0, 0, 39, -47, 0, 43.9, 45, 1370, 0], SW_CX = 16.6;
const swK = (lt, keys) => fpKeys(lt, keys.map((k) => k.slice()));
function swRings(V, S, HH, o = {}) {
  const m = o.mir ? -1 : 1;
  swRing(V, HH.R.C, SW.r, S.ph.R, { dir: m, col: SWC.ring, spd: S.spd, a: o.a });
  const col = mixH(SWC.ring, SWC.bad, S.flip);
  const q = swRing(V, HH.L.C, SW.r, S.ph.L, { dir: m * S.dirL, col, spd: S.spd, a: o.a, arrows: 1 - pkMid(S.flip), w: 1 + 0.35 * S.flipFlash });
  if (S.flipFlash > 0.01 && q) softDot(gctx, q.x, q.y, q.R * 2.1, SWC.bad, 0.5 * S.flipFlash);
  return q;
}
function swFore(V, t) { swBowl(V, t, { swirl: { two: 0.6, aR: 0.4, aL: -0.4 } }); swProps(V, t, 'front'); }
const pkMid = (x) => 4 * x * (1 - x);                              // 1 in the middle of a change: the arrows fold while it turns round

// ---------------------------------------------------------------- 1 hook / 18 letgo (the same picture)
function swTest(V, S, t, o = {}) {
  swBack(V, t, 'front');
  const hero = swHero(V, t, S);
  const HH = o.join === undefined ? swHandsAt(V, S, t, 'ring', null, 0, { cx: SW_CX }) : swHandsAt(V, S, t, 'join', 'ring', o.join, { cx: SW_CX });
  swUpperArms(V, hero, HH);
  const ringA = o.join === undefined ? 1 : clamp(o.join);
  swRings(V, S, { R: { C: swSpec(1, S, 'ring', { cx: SW_CX }).C }, L: { C: swSpec(-1, S, 'ring', { cx: SW_CX }).C } }, { a: ringA });
  swHandsDraw(V, HH);
  swTable(V); swFore(V, t);
  return { hero, HH };
}
function swDareText(k) {
  if (k <= 0.01) return; screenSpace();
  bigWord('CIRCLE BOTH FINGERS', 540, 506, 76, '#FFFFFF', E.outBack(clamp(k), 1.6), -0.025);
  bigWord('SAME WAY', 540, 604, 128, SWC.ring, E.outBack(clamp(k), 1.6), -0.025);
}
SC.hook = (lt, t, shot) => {
  const D = shot.end - shot.start, V = swK(lt, [[0, ...SW_HOOKCAM.slice(1)], [D, 0, 39, -45, 0, 43.7, 45, 1400, 0]]), S = swS(t);
  swTest(V, S, t); swDareText(S.dare);
  return { glow: 0.85, focus: [540, 900] };
};
SC.letgo = (lt, t) => {
  const c = cu(), tt = t - c.end, V = swK(0, [SW_HOOKCAM]), S = swS(tt), Sn = swS(t);
  S.jr = Sn.jr; S.apart = 0; S.ph = { ...S.ph, J: Sn.ph.J };
  const k = snapRamp(t, c.go - 0.02, c.go + 0.34, { pre: 0.1, ant: 0.05, over: 1.5 });
  if (k < 0.5) S.face = Sn.face;
  swTest(V, S, t, k < 0.999 ? { join: k } : {});
  const bk = popK(t, c.go, c.go + 0.36, 0.02, 0.32); if (bk > 0.01) { const q = fpP(V, SW_J); shockLines(q[0], q[1], 150 + 280 * (1 - bk), bk, 14, '#FFFFFF', 4); }
  swDareText(clamp((t - c.go - 0.12) / 0.2));
  return { glow: 0.85, focus: [540, 900] };
};

// ---------------------------------------------------------------- 2 faster: his own view, the fingertips close
SC.faster = (lt, t, shot) => {
  const D = shot.end - shot.start, V = swK(lt, [[0, 0, 47, 70, 0, 33.5, 28, 900, 0], [D, 0, 46, 67, -1.5, 33.5, 28, 960, 0.03]]), S = swS(t);
  S.ph = { ...S.ph, R: Math.PI - S.ph.R, L: Math.PI - S.ph.L };     // seen from behind, mirrored: the viewer is copying the direction on the screen
  swBack(V, t, 'pov'); swTable(V, { near: 66 }); swProps(V, t, 'pov'); swBowl(V, t, {});
  const HH = swHandsAt(V, S, t, 'ring', null, 0, { cx: 10.5, cy: 35 });
  tpPovUpper(V, { L: HH.L.X, R: HH.R.X });
  const q = swRings(V, S, HH, { mir: 1 }); swHandsDraw(V, HH);
  screenSpace();
  if (S.flip > 0.4) s7Burst(clamp(q.x + 30, 290, 790), clamp(q.y - 330, 500, 900), 0.8, popK(t, cu().flipped_on - 0.03, shot.end + 1, 0.1, 0.1), 'OOPS!', SWC.bad, -0.1, 104);
  return { glow: 0.85, focus: [540, 860] };
};

// ---------------------------------------------------------------- 3 flip: he stares at the traitor
SC.flip = (lt, t, shot) => {
  const D = shot.end - shot.start, V = swK(lt, [[0, -13, 38, -34, -8, 36, 45, 1180, 0], [D, -13, 38, -31, -8.6, 36, 45, 1230, 0]]), S = swS(t), c = cu();
  const hero = swFrontWorld(V, S, t);
  const HH = swHandsAt(V, S, t, 'ring', null, 0, { cx: 17.5, cy: 35 });
  const fk = clamp((t - c.flip_w + 0.05) / 0.36), fp = fk > 0 && fk < 1 ? Math.sin(Math.PI * Math.sqrt(fk)) : 0;   // on "flipped" its ring flashes
  S.flipFlash = Math.max(S.flipFlash, 0.65 * fp);
  swUpperArms(V, hero, HH); const rq = swRings(V, S, HH); swHandsDraw(V, HH); if (fp > 0.01 && rq) shockLines(rq.x, rq.y, rq.R * 1.2, fk, 12, SWC.bad, 3); swTable(V); swFore(V, t);
  return { glow: 0.85, focus: [clamp(hero.head[0], 260, 820), clamp(hero.head[1], 480, 1000)] };
};

// ---------------------------------------------------------------- 4 egg: the hamster flips his head open and cranks him
SC.egg = (lt, t, shot) => {
  const D = shot.end - shot.start, c = cu(), S = swS(t);
  const V = swK(lt, [[0, 0, 45, -62, 0, 48.6, 45, 1120, 0], [D, 0, 45, -59, 0, 49.2, 45, 1150, 0]]);
  const going = t > c.egg - 0.05;
  const rat = t < c.lid ? clamp((t - c.your1) / 0.1) : 0;             // the rattle before it pops
  S.hrot = going ? 0.07 * Math.sin(S.crank) : 0.05 * rat * Math.sin(t * 90); S.hdy = going ? 3 * Math.abs(Math.sin(S.crank)) : -2 * rat * Math.abs(Math.sin(t * 70)); S.jig = going ? 1.6 : 0;
  swBack(V, t, 'front');
  const hero = swHero(V, t, S);
  swEggHam(hero, S, t);
  const HH = swHandsAt(V, S, t, 'ring', 'up', E.inOutCubic(clamp((t - c.grab) / (c.whiskpop - c.grab))), { cx: 17.5, cy: 35 });
  swUpperArms(V, hero, HH);
  swRings(V, S, HH, { a: 1 - ramp(t, c.grab, c.whiskpop) });
  const wk = {}; for (const sd of ['R', 'L']) { const ax = swTipDir(HH[sd].X, HH[sd].G), tp = HH[sd].X.toW(fkTip(HH[sd].G, 'I', -0.6)); wk[sd] = swWhisk(V, tp, ax, (sd === 'R' ? 1 : -1) * S.spin, { k: S.whisk, len: 15.5, rad: 4.6, blur: going ? 1 : 0, cream: 1, seed: sd === 'R' ? 3 : 8 }); }
  swHandsDraw(V, HH);
  for (const sd of ['R', 'L']) if (wk[sd]) swSpinMark(wk[sd], sd === 'R' ? 1 : -1, t, S.whisk);
  swTable(V); swFore(V, t);
  swFling(t, wk);
  return { glow: 0.85, focus: [540, clamp(hero.head[1], 500, 1000)], overlay: null };
};
// the hamster behind his open skull: winds the crank; then the crank, in front
function swEggHam(hero, S, t, o = {}) {
  const c0 = cu();
  swOnHead(hero, (c) => {
    if (S.open > 0.005) swHeadOpen(c, S, t, 'lid');
    if (S.open < 0.3) return;
    const a = S.crank, kb = swKnob(0, -96, 25, a), up = E.outBack(clamp((t - c0.lid - 0.03) / 0.17), 2.2);
    const f = t > c0.egg ? (t > c0.splat + 0.25 ? 'happy' : 'effort') : 'evil', lean = 0.14 * Math.cos(a), hx = 8 * Math.cos(a), k = 0.72, hy = -96 + 44 * (1 - up);
    const loc = (p) => [(p[0] - hx) / k, (p[1] - hy) / k], on = t > c0.grab - 0.1;
    swHamBehind(c, S, hx, hy, k, t, { face: f, look: [Math.cos(a) * 0.5, 0.9], tilt: lean, pom: Math.sin(a), duck: 0.75 * (1 - clamp(up)), pr: on ? loc([kb[0] + 4, kb[1]]) : [58, -130], pl: on ? loc([kb[0] - 8, kb[1] + 3]) : [-58, -130], cream: clamp((t - c0.splat - 0.1) / 0.1) });
  });
}
// the same hamster with its lower half hidden behind the brain: the brain and the gear are drawn again in front of it
function swHamBehind(c, S, x, y, s, t, o) {
  swHam(c, x, y, s, t, o);
  c.save(); c.translate(0, -30); c.scale(1, swPress(S)); c.translate(0, 30); swBrainDome(c, t, { jig: S.jig || 0 }); line(c, 0, -60, 0, -96, 9, SWC.steelSh); swGear(c, 0, -96, 25, 10, S.crank || 0, { knob: S.knob === undefined ? 1 : S.knob }); c.restore();
  paint(() => { c.beginPath(); c.moveTo(-64, -38); c.quadraticCurveTo(0, -8, 64, -38); c.lineTo(62, -22); c.quadraticCurveTo(20, -16, 2, -22); c.quadraticCurveTo(-40, -16, -62, -22); c.closePath(); c.fillStyle = PAL.hair; c.fill(); c.beginPath(); c.moveTo(-63, -38); c.quadraticCurveTo(0, -9, 63, -38); c.lineWidth = 5.5; c.strokeStyle = PAL.skin; c.lineCap = 'round'; c.stroke(); });
  for (const p of [o.pr, o.pl]) actor(() => circle(c, x + p[0] * s, y + p[1] * s, 9.5, HAM.paw));
}
// a curved arrow over a spinning whisk: which way it turns (dir 1 | -1 as seen from above the whisk's tip)
function swSpinMark(w, dir, t, k, o = {}) { if (w) swSpinAt(w.tip[0], w.tip[1] + (o.dy === undefined ? -34 : o.dy), o.rx || 74, o.ry || 24, dir, t, k); }
function swSpinAt(x, y, rx, ry, dir, t, k) {
  if (k < 0.5) return;
  const a0 = t * 7, P = []; for (let i = 0; i <= 24; i++) { const a = a0 + (i / 24) * 4.4; P.push([x + dir * Math.cos(a) * rx, y + Math.sin(a) * ry]); }   // dir -1 is the mirror image: one arrow goes left while the other goes right
  const e = P[24], f = P[22], an = Math.atan2(e[1] - f[1], e[0] - f[0]), col = dir > 0 ? SWC.ring : SWC.bad;
  paint(() => { poly(ctx, P, 19, SWC.ink); poly(ctx, P, 11, col); ctx.save(); ctx.translate(e[0], e[1]); ctx.rotate(an); ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(-12, -20); ctx.lineTo(-12, 20); ctx.closePath(); ctx.lineWidth = 8; ctx.strokeStyle = SWC.ink; ctx.stroke(); ctx.fillStyle = col; ctx.fill(); ctx.restore(); });
}
// cream flung off the whisks (screen space), and a splat on the lens
function swFling(t, wk) {
  const c = cu(), t0 = c.egg + 0.05, r = mulberry32(61);
  screenSpace();
  for (let i = 0; i < 30; i++) {
    const w = i % 2 ? wk.R : wk.L, t1 = t0 + 0.9 * r(), an = r() * 6.28, sp = 500 + 900 * r(), sz = 9 + 17 * r(), u = t - t1;
    if (!w || u < 0 || u > 0.7) continue;
    const x = w.mid[0] + Math.cos(an) * sp * u, y = w.mid[1] + Math.sin(an) * sp * u + 1500 * u * u;
    paint(() => { circle(ctx, x, y, sz, SWC.cream); circle(ctx, x - Math.cos(an) * sz * 1.1, y - Math.sin(an) * sz * 1.1, sz * 0.6, SWC.cream); });
  }
  const L = [[170, 620, 88, 21, 0.42], [905, 1010, 64, 33, 0.6], [820, 480, 46, 45, 0.75]];
  for (const [x, y, rr, sd, d] of L) { const k = clamp((t - c.egg - d) / 0.1); if (k > 0) paint(() => swSplat(ctx, x, y + 70 * clamp((t - c.egg - d) / 1.4), rr, sd, k, clamp((t - c.egg - d - 0.1) / 1.1))); }
}

// ---------------------------------------------------------------- 5 crank: inside his open head, close
function swHeadSet(t, o = {}) {                                    // the open skull from just above its rim (screen space)
  screenSpace();
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, o.top || '#2C50C8'); g.addColorStop(0.5, o.mid || '#3A66E0'); g.addColorStop(1, '#1B2E7C'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const r = mulberry32(12), cols = ['#FFD447', '#FF5A6E', '#4DFFB4', '#7FE9FF', '#FF9A3C'], dim = o.dim === undefined ? 1 : o.dim;
  for (let i = 0; i < 16; i++) { const x = 30 + i * 68, y = 330 + 70 * Math.sin(i * 0.8) + 26 * r(), tw = 0.6 + 0.4 * Math.sin(t * loopW(2 + (i % 3)) + i * 2); softDot(ctx, x, y, 46, cols[i % 5], 0.8 * dim * tw); softDot(gctx, x, y, 74, cols[i % 5], 0.6 * dim * tw); }
}
function swSkullRim(front, dy = 0) {                                       // the rim of the skull: hair at the sides, skin along the cut
  const c = ctx; c.save(); c.translate(0, dy);
  if (!front) { actor(() => { ellipse(c, 540, 1180, 640, 330, '#4A1226'); }); c.restore(); return; }
  actor(() => { c.beginPath(); c.moveTo(-140, 1120); c.quadraticCurveTo(540, 1760, 1220, 1120); c.lineTo(1220, 1990); c.lineTo(-140, 1990); c.closePath(); c.fillStyle = PAL.hair; c.fill(); });
  paint(() => { c.beginPath(); c.moveTo(-140, 1120); c.quadraticCurveTo(540, 1760, 1220, 1120); c.lineWidth = 52; c.strokeStyle = PAL.skin; c.stroke(); c.lineWidth = 12; c.strokeStyle = PAL.skinSh; c.beginPath(); c.moveTo(-140, 1146); c.quadraticCurveTo(540, 1786, 1220, 1146); c.stroke(); for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9, x = lerp(-60, 1140, u), y = 1120 + 4 * 320 * u * (1 - u) + 90; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 20, y + 60, x - 14, y + 130); c.lineWidth = 9; c.strokeStyle = rgba(PAL.hairHi, 0.7); c.stroke(); } });
  c.restore();
}
SC.crank = (lt, t, shot) => {
  const S = swS(t), a = S.crank, c = cu(), D = shot.end - shot.start;
  swHeadSet(t);
  const gx = 540, gy = 1010, R = 138, kb = swKnob(gx, gy, R, a), lean = 0.1 * Math.cos(a);
  swSkullRim(false, 130);
  const loc = (p, x, y, s) => [(p[0] - x) / s, (p[1] - y) / s], hx = gx + 26 * Math.cos(a), hy = 960, hs = 2.2;
  swHam(ctx, hx, hy, hs, t, { face: 'effort', tilt: lean, rot: lean * 0.4, look: [Math.cos(a), Math.sin(a)], pom: Math.sin(a), pr: loc([kb[0] + 14, kb[1] - 6], hx, hy, hs), pl: loc([kb[0] - 22, kb[1] + 10], hx, hy, hs), cream: 1 });
  swBridge(ctx, 400, 680, 1265, 130, 0, 0, t);
  swHalf(ctx, -1, 236, 1220, 1.12, t, { face: 'dizzy', jig: 0.5 }); swHalf(ctx, 1, 844, 1220, 1.12, t, { face: 'dizzy', jig: 0.5 });
  // the frame, the two small wheels that turn against each other, their shafts down into the halves
  actor(() => { line(ctx, gx, gy, gx, 1270, 36, SWC.steelSh); });
  for (const d of [-1, 1]) swPinion(ctx, gx + d * 92, gy + 116, 84, 66, a * 1.8 * d, d);
  swGear(ctx, gx, gy, R, 14, a, { knob: 1 });
  for (const p of [[kb[0] + 14, kb[1] - 6], [kb[0] - 22, kb[1] + 10]]) actor(() => circle(ctx, p[0], p[1], 31, HAM.paw));
  for (const d of [-1, 1]) swSpinAt(gx + d * 226, 1072, 96, 30, d > 0 ? -1 : 1, t, 1);
  swSkullRim(true, 130);
  return { glow: 0.8, focus: [540, 860], capY: 1510, push: { k: 1 + 0.05 * lt / D, cx: 540, cy: 860 } };
};
// a small bevel wheel on an upright shaft, seen from the side: its teeth slide across it the way it turns
function swPinion(c, x, y, w, h, ang, d) {
  actor(() => line(c, x, y, x + d * 46, y + 330, 26, SWC.steelSh));
  actor(() => { c.beginPath(); c.moveTo(x - w * 0.32, y - h / 2); c.lineTo(x + w * 0.32, y - h / 2); c.lineTo(x + w * 0.56, y + h / 2); c.lineTo(x - w * 0.56, y + h / 2); c.closePath(); c.fillStyle = SWC.gold; c.fill(); });
  paint(() => { const n = 9; for (let i = 0; i < n; i++) { const q = ((i / n + ang / 6.283) % 1 + 1) % 1, z = Math.cos(q * Math.PI); line(c, x + z * w * 0.3, y - h / 2 + 4, x + z * w * 0.53, y + h / 2 - 4, 8 * Math.sin(q * Math.PI) + 2, SWC.goldDk); } });
}

// ---------------------------------------------------------------- 6 whisks: down from the crank to both pointer fingers, whisks now, in the cream
SC.whisks = (lt, t, shot) => {
  const D = shot.end - shot.start, V = swK(lt, [[0, 0, 42, -54, 0, 44, 50, 1000, 0], [0.3, 0, 48, -50, 0, 19, 9, 1060, 0], [D, 0, 47.5, -47, 0, 18.5, 9, 1080, 0]]), S = swS(t), c = cu();
  S.hrot = 0.05 * Math.sin(S.crank); S.jig = 1.4; S.face = { ...FACES.dazed, lookX: 0, lookY: 0.9, eyeOpen: 1.2 };
  swBack(V, t, 'front'); const hero = swHero(V, t, S); swEggHam(hero, S, t);
  const HH = swHandsAt(V, S, t, 'bowl');
  swUpperArms(V, hero, HH); swTable(V);
  swBowl(V, t, { swirl: { two: 1, aR: -S.spin * 0.5, aL: S.spin * 0.5 } });
  for (const [sd, s] of [['R', 1], ['L', -1]]) { const tp = HH[sd].X.toW(fkTip(HH[sd].G, 'I', -0.6)), ax = fv.norm(fv.sub([s * 5.8, 8.5, 2.5], tp)); swWhisk(V, tp, ax, s * S.spin, { k: S.whisk, len: 16.5, rad: 4.4, blur: 1, cream: 0.7, seed: 4 + s }); }
  swHandsDraw(V, HH);
  for (const s of [1, -1]) { const q = fpP(V, [s * 6.1, SW.bowlH + 0.4, 0]); swSpinAt(q[0], q[1], 112, 36, q[0] > 540 ? -1 : 1, t, S.whisk); }
  swSpatter(V, t);
  return { glow: 0.8, focus: [540, 900] };
};
// little drops hopping off the cream where the whisks beat it
function swSpatter(V, t) {
  const q = fpP(V, [0, SW.bowlH, 2]), k = q[2], r = mulberry32(19);
  paint(() => { for (let i = 0; i < 18; i++) { const u = ((t * (1.6 + r()) + r()) % 1 + 1) % 1, s = i % 2 ? 1 : -1, x = q[0] + s * (2 + 9 * r()) * k + s * u * 5 * k, y = q[1] - (9 * r() + 5) * k * 4 * u * (1 - u); circle(ctx, x, y, (0.35 + 0.35 * r()) * k * (1 - 0.5 * u), SWC.cream); } });
}

// ---------------------------------------------------------------- 7 opp: straight down into the bowl: two whirlpools, turning against each other
SC.opp = (lt, t, shot) => {
  const D = shot.end - shot.start, c = cu(), V = swK(lt, [[0, 0, 62, 3.2, 0, 8, 2, 1540, 0], [D, 0, 59, 3.2, 0, 8, 2, 1580, 0.05]]), S = swS(t);
  screenSpace(); ctx.fillStyle = SWC.cloth; ctx.fillRect(0, 0, W, H); swTable(V, { near: 80 });
  const B = swBowl(V, t, { swirl: { two: 1, aR: -S.spin * 0.6, aL: S.spin * 0.6 } });
  swBowlFace(V, t);
  const kA = clamp((t - c.opp + 0.05) / 0.16);
  for (const s of [1, -1]) {
    swRing(V, [s * 5.9, SW.bowlH + 0.3, 2], 5.1, s * S.spin * 0.6, { flat: true, ink: 1, dir: s, col: s > 0 ? SWC.bad : SWC.ring, w: 1.2, spd: 0.6, a: kA, arrows: 0.74 });
    swWhisk(V, [s * 5.9, 26, 2], [0, -1, 0], s * S.spin, { len: 16, rad: 3.1, blur: 0.6 });
  }
  return { glow: 0.7, focus: [540, 900] };
};

// the two whirlpools are dizzy eyes: a cherry nose and a wobbly jam mouth
function swBowlFace(V, t) {
  const y = SW.bowlH + 0.35, P = []; for (let i = 0; i <= 24; i++) { const u = i / 24; P.push(fpP(V, [-4.6 + 9.2 * u, y, 10 + 0.75 * Math.sin(u * 13 + t * 9)])); }
  actor(() => poly(ctx, P, 24, '#E8304A')); paint(() => poly(ctx, P.map((q) => [q[0] - 3, q[1] - 5]), 6, 'rgba(255,190,200,0.75)'));
  const n = fpP(V, [0, y, 4.6]); swCherry(n[0], n[1], 30, 0.2);
}

// ---------------------------------------------------------------- 8 touch: his own view: the fingertips meet
SC.touch = (lt, t, shot) => {
  const D = shot.end - shot.start, c = cu(), V = swK(lt, [[0, 0, 47, 72, 0, 30, 30, 980, 0], [c.tips - shot.start, 0, 46, 68, 0, 30.4, 30, 1060, 0], [c.contact - shot.start + 0.06, 0, 43, 62, 0, 30.2, 31, 1260, 0], [D, 0, 42.5, 61, 0, 30.2, 31, 1320, 0]]), S = swS(t);
  swBack(V, t, 'pov'); swTable(V, { near: 66 }); swProps(V, t, 'pov'); swBowl(V, t, { swirl: { two: 1, aR: 1, aL: -1 } });
  const HH = swHandsAt(V, S, t, 'join');
  tpPovUpper(V, { L: HH.L.X, R: HH.R.X });
  swHandsDraw(V, HH);
  if (S.spark > 0.01) { const q = fpP(V, SW_J); softDot(gctx, q[0], q[1], 120, '#FFFFFF', 0.5 * S.spark); softDot(gctx, q[0], q[1], 300, SWC.one, 0.3 * S.spark); shockLines(q[0], q[1], 130 + 170 * (1 - S.spark), S.spark, 14, '#FFFFFF', 3); }
  return { glow: 0.85, focus: [540, 900] };
};

// ---------------------------------------------------------------- 9 circle: close on his crossed eyes behind the joined fingertips
SC.circle = (lt, t, shot) => {
  const D = shot.end - shot.start, V = swK(lt, [[0, 0, 36, -20, 0, 34.2, 45, 1200, 0], [D, 0, 36, -18, 0, 34.2, 45, 1250, 0]]), S = swS(t);
  S.open = 0;
  const hero = swFrontWorld(V, S, t), HH = swHandsAt(V, S, t, 'join');
  swUpperArms(V, hero, HH); swRing(V, SW_J, SW_JR, S.ph.J, { dir: 1, ink: 1, col: SWC.one, spd: 0.5, a: clamp(S.ring1 * 1.5), w: 1.3 }); swHandsDraw(V, HH); swTable(V);
  return { glow: 0.85, focus: [540, 900] };
};

// ---------------------------------------------------------------- 10 easy: he beams; the crank comes off in the hamster's paws
SC.easy = (lt, t, shot) => {
  const D = shot.end - shot.start, c = cu(), V = swK(lt, [[0, 0, 44, -62, 0, 42, 45, 1130, 0], [D, 0, 44, -60, 0, 42, 45, 1160, 0]]), S = swS(t);
  swBack(V, t, 'front');
  const hero = swHero(V, t, S), off = t - c.crankoff;
  if (off < 0) swEggHam(hero, S, t, {});
  else {
    swOnHead(hero, (k) => { if (S.open > 0.005) swHeadOpen(k, S, t, 'lid'); });
    // it flies off backwards, still holding the crank, and lands on his head, dazed
    const u = clamp(off / 0.52), p0 = hero.toHead(10, -100), p1 = hero.toHead(0, -72), x = lerp(p0[0], p1[0], u) + 150 * Math.sin(u * Math.PI), y = lerp(p0[1], p1[1], u) - 250 * Math.sin(u * Math.PI), dn = u >= 1;
    const sq = dn ? 0.28 * Math.exp(-(off - 0.52) * 9) * Math.cos((off - 0.52) * 26) : 0, sc = 0.72 * hero.z;
    screenSpace();
    swHam(ctx, x, y, sc, t, { face: dn ? 'shock' : 'shock', look: dn ? [0.9, -0.5] : [0, 0], rot: dn ? 0 : u * Math.PI * 2, sq, pr: [58, -96], pl: [-50, -70], cream: 1 });
    ctx.save(); ctx.translate(x, y); ctx.rotate(dn ? 0 : u * Math.PI * 2); ctx.scale(sc, sc * (1 - sq)); swCrankArm(ctx, 58, -96, 1, -0.5); ctx.restore();
    const bk = popK(t, c.crankoff, c.crankoff + 0.3, 0.02, 0.26); if (bk > 0.01) { const q = hero.toHead(0, -96); shockLines(q[0], q[1], 90, bk, 10, '#FFFFFF', 7); }
  }
  const HH = swHandsAt(V, S, t, 'join');
  swUpperArms(V, hero, HH); swRing(V, SW_J, SW_JR, S.ph.J, { dir: 1, ink: 1, col: SWC.one, spd: 0.6, w: 1.6 }); swHandsDraw(V, HH); swTable(V); swFore(V, t);
  return { glow: 0.85, focus: [540, 900] };
};
function swCrankArm(c, x, y, s, rot) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); actor(() => line(c, 0, 0, 0, -58, 11, SWC.steelSh)); actor(() => circle(c, 0, -62, 14, SWC.grip)); c.restore(); }

// ---------------------------------------------------------------- 11 one: the two whisks fly together under the joined fingertips
SC.one = (lt, t, shot) => {
  const D = shot.end - shot.start, c = cu(), V = swK(lt, [[0, 5, 33, -58, 0, 36.6, 40, 1180, 0], [D, 3, 32.5, -55.5, 0, 36.4, 40, 1190, 0]]), S = swS(t);
  const hero = swFrontWorld(V, S, t);
  { const q = hero.toHead(0, -72), sc = 0.72 * hero.z, on = t >= c.merge; screenSpace();
    swHam(ctx, q[0], q[1], sc, t, { face: on ? 'awe' : 'happy', look: [0.05, 1], pr: [58, -96], pl: [-50, -70], duck: on ? 0.1 : 0 });
    ctx.save(); ctx.translate(q[0], q[1]); ctx.scale(sc, sc); swCrankArm(ctx, 58, -96, 1, -0.5); ctx.restore(); }
  swTable(V); swBowl(V, t, { swirl: { one: 1, aJ: -S.ph.J } });
  const HH = swHandsAt(V, S, t, 'join');
  swUpperArms(V, hero, HH);
  const J = swOn(SW_J, S.jr, S.ph.J), m = S.merge, dn = [0, -1, 0.02];
  const late = () => { if (m < 1) for (const s of [1, -1]) { const x = s * lerp(15.5, 0.6, m), y = J[1] - lerp(6.5, 1.5, m) + 5 * Math.sin(m * Math.PI); swWhisk(V, [x + J[0] * m, y, 24], fv.norm([s * 0.28 * Math.sin(t * 9) * (1 - m) - s * 0.7 * Math.sin(m * Math.PI), -1, 0]), s * t * 14, { len: 19, rad: 6.2, k: clamp((t - shot.start) / 0.14 + 0.3), tint: s * (V.C[2] < 0 ? -1 : 1) < 0 ? SWC.ring : SWC.bad }); }
  else swWhisk(V, [J[0], J[1] - 1.2, 28], dn, S.ph.J * 2.2, { len: lerp(17, 22, E.outBack(clamp((t - c.merge) / 0.22), 2.5)), rad: lerp(5, 7.4, E.outBack(clamp((t - c.merge) / 0.22), 2.5)), tint: SWC.one }); };
  swRing(V, SW_J, SW_JR, S.ph.J, { dir: 1, ink: 1, col: SWC.one, spd: 0.6, w: 1.4, a: 1 - ramp(t, c.merge - 0.3, c.merge - 0.04) });   // the ring hands over to the whisk
  swHandsDraw(V, HH); late();
  if (S.mergeFlash > 0.01) { const q = fpP(V, [J[0], J[1] - 9, 30]); softDot(gctx, q[0], q[1], 130, '#FFFFFF', 0.42 * S.mergeFlash); shockLines(q[0], q[1], 190 + 190 * (1 - S.mergeFlash), S.mergeFlash, 16, '#FFFFFF', 5); }
  return { glow: 0.85, focus: [540, 1000], capY: 1500 };
};

// ---------------------------------------------------------------- 12 onewhisk: the cream climbs into a perfect tower; the hamster brings the cherry
SC.onewhisk = (lt, t, shot) => {
  const D = shot.end - shot.start, c = cu(), V = swK(lt, [[0, 0, 31, -47, 0, 20.5, 4, 1120, 0], [D, 0, 30, -44, 0, 21, 4, 1140, 0]]), S = swS(t);
  S.hx = 0;
  const hero = swFrontWorld(V, S, t);
  swTable(V);
  const wob = Math.exp(-Math.max(0, t - c.cherry) * 5) * (t > c.cherry ? 1 : 0), B = swBowl(V, t, { swirl: { one: 1 - S.tower * 0.6, aJ: -S.ph.J } });
  const top = swTower(V, S.tower * 0.86, t, { wob: 0.35 * (1 - clamp((t - c.tower) / 1.2)) + 1.2 * wob });
  // the whisk rides on top of the growing cream, then lifts away
  const up = ramp(t, c.cherry - 0.62, c.cherry - 0.32, E.inCubic), yT = SW.bowlH - 2 + S.tower * 16 + up * 44;
  if (up < 1) swWhisk(V, [0.8 * Math.cos(S.ph.J * 2) + (V.C[2] < 0 ? 1 : -1) * 24 * Math.pow(up, 0.7), yT + 15, 2 + 0.8 * Math.sin(S.ph.J * 2)], [0, -1, 0], S.ph.J * 3, { len: 17, rad: 5, cream: 0.6, tint: SWC.one });
  // the hamster beside the bowl: throws the cherry up; it lands
  const hp = fpP(V, [11.6, 0, -10]), hs = hp[2] / 15.5, jy = hp[1]; swJamJar(ctx, hp[0], jy, hs); hp[1] -= 148 * hs;
  const th = c.cherry - 0.42, u = clamp((t - th) / 0.42), landed = t >= c.cherry;
  const lit = t >= c.lamp + 0.06;
  swHam(ctx, hp[0], hp[1], hs, t, { face: lit ? 'shock' : landed ? 'awe' : 'happy', look: lit ? [0.35, -1] : [0.9, -0.8], tilt: lit ? -0.06 : 0.1, duck: lit ? 0.13 : 0, pr: t < th ? [54, -128] : [50, -54], pl: t < th ? [-62, -120] : [-66, -60], hop: landed ? 18 * Math.abs(Math.sin((t - c.cherry) * 10)) * Math.exp(-(t - c.cherry) * 2) : 0, sq: t < th ? 0.1 * clamp((t - th + 0.2) / 0.2) : 0 });
  if (top && t >= c.tower + 0.1) {
    const r0 = 1.9 * (top[2] || 20), p0 = [hp[0] + 6 * hs, hp[1] - 190 * hs], p1 = [top[0], top[1] - r0 * 0.95 - 1.2 * top[2] * 0], x = lerp(p0[0], p1[0], u), y = lerp(p0[1], p1[1], u) - 330 * 4 * u * (1 - u) * 0.6;
    swCherry(x, landed ? p1[1] + 12 * wob * Math.sin((t - c.cherry) * 40) : y, r0 * 0.62, u < 1 ? u * 7 : 0);
    const bk = popK(t, c.cherry, c.cherry + 0.4, 0.02, 0.36); if (bk > 0.01) { shockLines(p1[0], p1[1], 110 + 110 * (1 - bk), bk, 12, '#FFFFFF', 9); }
  }
  swLamp(t - c.lamp);
  return { glow: 0.85, focus: [540, 820], capY: 1592 };
};

// the operating lamp snaps on over the kitchen (the next scene is on its way): a cold beam from above, the room goes blue
function swLamp(u) {
  if (u < 0) return; const k = u < 0.035 ? 1 : u < 0.08 ? 0.3 : 1, c = ctx, yb = 1530, beam = () => { c.moveTo(380, -60); c.lineTo(-20, yb); c.quadraticCurveTo(540, yb + 230, 1100, yb); c.lineTo(700, -60); c.closePath(); };
  screenSpace();
  paint(() => {
    c.save(); c.fillStyle = `rgba(8,26,104,${0.66 * k})`; c.beginPath(); c.rect(-60, -60, W + 120, H + 120); beam(); c.fill('evenodd');
    const g = c.createLinearGradient(0, 0, 0, yb + 120); g.addColorStop(0, `rgba(170,236,255,${0.46 * k})`); g.addColorStop(0.2, `rgba(120,220,255,${0.16 * k})`); g.addColorStop(0.45, `rgba(110,214,255,${0.07 * k})`); g.addColorStop(1, `rgba(110,214,255,${0.03 * k})`); c.fillStyle = g; c.beginPath(); beam(); c.fill(); c.restore();
  });
  softDot(gctx, 540, 10, 150, '#E6F7FF', 0.5 * k);
}

// a jar of blueberry jam to stand on: foot at (x, y), s = the hamster's scale
function swJamJar(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); ellipse(c, 6, 4, 92, 16, 'rgba(6,30,44,0.35)');
  actor(() => { rrect(c, -74, -126, 148, 126, 26); c.fillStyle = '#5A49E6'; c.fill(); });
  paint(() => { rrect(c, -46, -92, 92, 54, 10); c.fillStyle = '#FFF4E2'; c.fill(); c.font = '900 30px Montserrat'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#3A2BB0'; c.fillText('JAM', 0, -63); line(c, -60, -108, -60, -34, 8, 'rgba(255,255,255,0.45)'); });
  actor(() => { rrect(c, -80, -148, 160, 30, 11); c.fillStyle = '#E8304A'; c.fill(); }); paint(() => line(c, -66, -138, 30, -138, 6, 'rgba(255,255,255,0.5)'));
  c.restore();
}

// ---------------------------------------------------------------- 13 doc: an operation: asleep under a blue sheet, the same gear, a hamster that won't let go
const SW_PAT = { skin: '#FBCBA6', skinSh: '#DB976F', skinHi: '#FFE4CF', hair: '#B8431C', hairHi: '#EE8552', coat: '#8FF0C6', coatSh: '#3FC795', coatHi: '#D6FFEC', coatDk: '#23906A' }, SW_PHAM = { hat: '#8E5BFF', hatSh: '#6234CC' };
function swAs(fn, more = {}) {                                                 // from the operation to the race: another man's skin, hair and gown, and his own hamster's hat
  const a = {}, b = {}; const P = { ...SW_PAT, ...more }; for (const k in P) { a[k] = PAL[k]; PAL[k] = P[k]; } for (const k in SW_PHAM) { b[k] = HAM[k]; HAM[k] = SW_PHAM[k]; }
  try { return fn(); } finally { Object.assign(PAL, a); Object.assign(HAM, b); }
}
function swStache(c) {                                             // a handlebar moustache, in head units
  actor(() => { c.beginPath(); c.moveTo(0, 25); c.bezierCurveTo(10, 17, 26, 20, 35, 31); c.bezierCurveTo(42, 39, 50, 35, 50, 25); c.bezierCurveTo(60, 37, 50, 52, 35, 49); c.bezierCurveTo(20, 47, 12, 43, 0, 36); c.bezierCurveTo(-12, 43, -20, 47, -35, 49); c.bezierCurveTo(-50, 52, -60, 37, -50, 25); c.bezierCurveTo(-50, 35, -42, 39, -35, 31); c.bezierCurveTo(-26, 20, -10, 17, 0, 25); c.closePath(); c.fillStyle = PAL.hair; c.fill(); });
  paint(() => { for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 8, 30); c.quadraticCurveTo(d * 24, 30, d * 36, 42); c.lineWidth = 3; c.strokeStyle = PAL.hairHi; c.lineCap = 'round'; c.stroke(); } });
}
SC.doc = (lt, t, shot) => {
  const D = shot.end - shot.start, c = ctx, k = E.outBack(clamp(lt / 0.3), 1.3), V = swK(lt, [[0, 0, 47, -52, 0, 51, 45, 1180, 0], [D, 0, 47, -49, 0, 51, 45, 1230, 0]]), S = swS(t); screenSpace();
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0F5C8C'); g.addColorStop(0.45, '#2FA7C9'); g.addColorStop(1, '#0E4E80'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  paint(() => { for (let i = 0; i < 9; i++) for (let j = 0; j < 12; j++) { c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,0.10)'; rrect(c, i * 130 - 40, j * 130 + 20, 122, 122, 10); c.stroke(); } });
  const lx = 540, ly = 330; actor(() => circle(c, lx, ly, 190, '#E9F2FF'));
  paint(() => { for (let i = 0; i < 7; i++) { const a = (i / 6) * Math.PI * 2 + 0.3, x = i === 6 ? lx : lx + Math.cos(a) * 112, y = i === 6 ? ly : ly + Math.sin(a) * 112; circle(c, x, y, 45, '#FFE9A6'); circle(c, x, y, 34, '#FFFFFF'); } });
  softDot(gctx, lx, ly, 330, '#FFF6D8', 0.22);
  swDoctor(c, lerp(-120, 196, k), 850, 1.3, 0.2, t, { look: [0.75, 0.55], blink: Math.abs(lt - 0.46) < 0.05 ? 1 : 0, brow: 0.4 });
  swDoctor(c, lerp(1200, 884, k), 835, 1.3, -0.2, t, { col: '#6C7BF0', sh: '#4C58C4', skin: '#A9694A', hair: '#1E1410', look: [-0.75, 0.6], brow: -0.2 });
  S.face = { ...FACES.calm, blink: 1, mouth: 'flat', browY: 0.3 }; S.splats = []; S.open = 1; S.openE = 1; S.knob = 1; S.crank = -0.5; S.gear = 1; S.jig = 0; S.gown = 1;
  const hero = swHero(V, t, S), sh = Math.sin(t * 60) * 1.6;
  swOnHead(hero, swStache);
  swOnHead(hero, (q) => { swHamBehind(q, S, sh, -96, 0.72, t, { face: 'shock', look: [0.9, 0.5], pr: [26, -18], pl: [-26, -18], tilt: -0.08 }); });
  // the sheet up to his chin
  const ch = hero.toHead(0, 78), fw = 1; screenSpace();
  actor(() => { c.beginPath(); c.moveTo(-40, ch[1] + 150); c.quadraticCurveTo(200, ch[1] + 20, ch[0], ch[1] + 6 * fw); c.quadraticCurveTo(880, ch[1] + 20, W + 40, ch[1] + 150); c.lineTo(W + 40, H + 40); c.lineTo(-40, H + 40); c.closePath(); c.fillStyle = '#5CC4EE'; c.fill(); });
  paint(() => { c.lineCap = 'round'; c.lineWidth = 12; c.strokeStyle = 'rgba(20,90,150,0.35)'; for (const d of [-1, 1]) for (const [a0, b0] of [[130, 360], [300, 620]]) { c.beginPath(); c.moveTo(540 + d * a0, ch[1] + 110); c.quadraticCurveTo(540 + d * (a0 + 30), ch[1] + 260, 540 + d * b0, ch[1] + 460); c.stroke(); } c.beginPath(); c.moveTo(-40, ch[1] + 176); c.quadraticCurveTo(200, ch[1] + 46, ch[0], ch[1] + 34); c.quadraticCurveTo(880, ch[1] + 46, W + 40, ch[1] + 176); c.lineWidth = 9; c.strokeStyle = 'rgba(255,255,255,0.7)'; c.stroke(); });
  // the scissors come for the gear: snip, snip
  const gp = hero.toHead(0, -80), gk = E.outCubic(clamp((lt - 0.06) / 0.3)), gx = lerp(1250, gp[0] + 250, gk), gy = lerp(1330, gp[1] + 66, gk);
  swScissors(c, gx, gy, 1.12, Math.PI + 0.16, 0.45 + 0.45 * Math.cos(lt * 26));
  swGlove(c, gx + 176, gy + 34, 1.05, 0.3);
  return { glow: 0.8, focus: [540, 860] };
};

// ---------------------------------------------------------------- 14 cut: the bridge between the halves: the storm, the snip, the gear out, the calm, the look
SC.cut = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, storm = 1 - ramp(t, c.snip, c.calm + 0.1, E.inOutSine), cutK = E.outBack(clamp((t - c.snip) / 0.22), 1.6) * (t >= c.snip ? 1 : 0), calm = ramp(t, c.calm - 0.05, c.calm + 0.4);
  swHeadSet(t, { top: mixH('#25115E', '#1E3FB0', calm), mid: mixH('#4B2A9E', '#3565DA', calm), dim: 0.2 + 0.8 * calm });
  swSkullRim(false);
  const gx = 540, gy = 800, lift = t < c.lift ? 0 : E.inQuad(clamp((t - c.lift) / 0.36)), look = t >= c.look;
  swBridge(ctx, 384, 696, 1070, 170, clamp(cutK), storm, t);
  const hump = (a, b) => Math.sin(Math.PI * clamp((t - a) / (b - a))), inh = hump(c.calm - 0.16, c.calm + 0.14), exh = hump(c.calm + 0.12, c.calm + 0.8), br = [1 - 0.03 * inh + 0.04 * exh, 1 + 0.06 * inh - 0.07 * exh];
  const face = (d) => t < c.calm - 0.1 ? 'pain' : look ? (t > c.look + 0.26 ? 'dare' : 'side') : t > c.seiz + (d < 0 ? 0.2 : 0.42) ? 'peek' : 'relief', j = 1.1 * storm, ln = E.outBack(clamp((t - c.look - 0.26) / 0.16), 2);
  for (const d of [-1, 1]) swHalf(ctx, d, 540 + d * (288 - 14 * ln), 1090, 1.12, t, { face: face(d), jig: j, look: [-d, look ? 0 : 0.35], rot: -d * (look ? 0.03 + 0.05 * ln : 0), br });
  for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const u = (t - c.calm - 0.16 - 0.08 * i) / 0.6; if (u > 0 && u < 1) { const e = E.outCubic(u), px = 540 + d * (288 + 70 + (70 + 26 * i) * e), py = 1162 - (30 + 34 * i) * e; paint(() => { circle(ctx, px, py, 16 + (26 - 4 * i) * e, rgba('#FFFFFF', 0.85 * (1 - u))); circle(ctx, px - d * 22, py + 8, 10 + 14 * e, rgba('#FFFFFF', 0.75 * (1 - u))); }); } }
  // the storm: bolts over both halves, jumping the bridge
  if (storm > 0.02) for (const [x0, y0, x1, y1, s] of [[120, 900, 360, 1010, 1], [960, 910, 720, 1030, 2], [330, 960, 760, 940, 3], [180, 760, 420, 900, 4], [900, 770, 650, 890, 5]]) swBolt(x0, y0, x1, y1, s, t, storm, 10);
  swSplitTag(popK(t, shot.start + 0.02, c.seiz + 0.45, 0.1, 0.12), clamp(cutK), t < c.snip ? 1 : 0);   // behind the gear and the hamster as they leave
  // the gear on its post, lifted out by a gloved hand
  const gy2 = gy + 60 - lift * 1100, a = -0.4 - 0.3 * lift + (t < c.snip ? 0.5 * Math.sin(t * 30) * 0.12 : 0);
  actor(() => line(ctx, gx, gy2, gx, gy2 + 190, 40, SWC.steelSh)); swGear(ctx, gx, gy2, 150, 14, a, {});
  if (lift > 0 && lift < 1) swHam(ctx, gx + 26 * Math.sin(t * 22), gy2 + 520, 1.75, t, { face: 'shock', look: [0, -0.9], rot: 0.14 * Math.sin(t * 22), pr: [24, -232], pl: [-24, -232] });
  const gk = E.outCubic(clamp((t - c.snip + 0.12) / 0.22)); if (gk > 0.01 && lift < 1) swGlove(ctx, gx + 100 + 500 * (1 - gk), gy2 - 96 - 360 * (1 - gk), 1.25, -0.75);
  // the scissors: they close on the bridge and leave
  const inK = E.outCubic(clamp((lt + 0.05) / 0.22)), out = E.inCubic(clamp((t - c.snip - 0.16) / 0.3)), op = t < c.snip ? 1 - 0.1 * lt : Math.max(0, 1 - (t - c.snip) / 0.04);
  if (out < 1) swScissors(ctx, 540 - 520 * (1 - inK) - 700 * out - 60, 1250 + 240 * (1 - inK) + 420 * out, 1.7, -1.0, op);
  swSkullRim(true);
  const sk = popK(t, c.snip, c.snip + 0.34, 0.02, 0.3); if (sk > 0.01) { softDot(gctx, 540, 1070, 150, '#FFFFFF', 0.4 * sk); shockLines(540, 1070, 150 + 150 * (1 - sk), sk, 14, '#FFFFFF', 2); }
  return { glow: 0.85, focus: [540, 980], capY: 1490, push: { k: 1 + 0.07 * clamp((t - c.seiz) / (shot.end - c.seiz)), cx: 540, cy: 1000 } };
};

// the label over the bridge: one plate, cut in two with it (BRAIN | BRIDGE)
function swSplitTag(k, cut, whole) {
  if (k <= 0.01) return; screenSpace(); const c = ctx;
  c.font = '900 60px Montserrat'; const w1 = c.measureText('BRAIN').width, w2 = c.measureText('BRIDGE').width, gp = 22, w = w1 + w2 + gp, y = 560, x0 = 540 - w / 2, xm = x0 + w1 + gp / 2, kk = E.outBack(clamp(k), 1.8);
  if (whole) { thinLeader([540, y + 56], [540, 1000], clamp(k), '#FFE3C9'); }
  const part = (d) => {
    c.save(); c.translate(540, y); c.scale(kk, kk); c.translate(d * 46 * cut, 26 * cut); c.rotate(d * 0.13 * cut); c.translate(-540, -y);
    const a = d < 0 ? x0 - 34 : xm, b = d < 0 ? xm : x0 + w + 34, z = 13 * cut;
    c.beginPath();
    if (d < 0) { c.moveTo(a + 44, y - 46); c.lineTo(b, y - 46); c.lineTo(b - z, y - 22); c.lineTo(b + z, y + 2); c.lineTo(b - z, y + 24); c.lineTo(b, y + 46); c.lineTo(a + 44, y + 46); c.arc(a + 46, y, 46, Math.PI / 2, -Math.PI / 2); }
    else { c.moveTo(b - 44, y - 46); c.lineTo(a, y - 46); c.lineTo(a - z, y - 22); c.lineTo(a + z, y + 2); c.lineTo(a - z, y + 24); c.lineTo(a, y + 46); c.lineTo(b - 44, y + 46); c.arc(b - 46, y, 46, Math.PI / 2, -Math.PI / 2, true); }
    c.closePath(); c.fillStyle = 'rgba(24,12,48,0.94)'; c.fill(); if (cut > 0.02) { c.lineWidth = 5; c.strokeStyle = '#FFE3C9'; c.stroke(); }
    c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#FFE3C9'; c.fillText(d < 0 ? 'BRAIN' : 'BRIDGE', d < 0 ? x0 : xm + gp / 2, y + 3); c.restore();
  };
  part(-1); part(1);
  if (cut <= 0.02) { c.save(); c.translate(540, y); c.scale(kk, kk); c.translate(-540, -y); rrect(c, x0 - 34, y - 46, w + 68, 92, 46); c.lineWidth = 5; c.strokeStyle = '#FFE3C9'; c.stroke(); c.restore(); }
}

// ---------------------------------------------------------------- 15 race: one hand sprints over the icing, low and close
SC.race = (lt, t, shot) => {
  const D = shot.end - shot.start, c = ctx; screenSpace();
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3A1E8C'); g.addColorStop(0.55, '#8A3FC8'); g.addColorStop(1, '#FF8A5A'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const sx = -t * 2300;
  // the stand: gingerbread fans streaming past, lamps behind them
  for (let i = 0; i < 9; i++) { const x = ((i * 190 + sx * 0.25) % 1710 + 1710) % 1710 - 300; if (Math.abs(x - lerp(250, 640, E.inOutSine(clamp(lt / D))) + 190) > 215) softDot(gctx, x, 430 + 40 * (i % 2), 90, i % 2 ? '#FFD447' : '#7FE9FF', 0.6); softDot(ctx, x, 430 + 40 * (i % 2), 34, '#FFFFFF', 0.7); }
  for (let row = 0; row < 2; row++) for (let i = 0; i < 9; i++) { const x = ((i * 190 + row * 95 + sx * (0.35 + row * 0.15)) % 1710 + 1710) % 1710 - 300; swGinger(c, x, 800 + row * 120, 1.5 + row * 0.35, t, i + row * 4); }
  actor(() => { c.fillStyle = '#FFFFFF'; c.fillRect(-20, 930, W + 40, 46); }); actor(() => { c.fillStyle = '#FF86A6'; c.fillRect(-20, 970, W + 40, H); });
  paint(() => { for (let i = 0; i < 6; i++) { const x = ((i * 330 + sx) % 1980 + 1980) % 1980 - 400; c.save(); c.transform(1, 0, -0.5, 1, 0, 0); c.fillStyle = 'rgba(255,255,255,0.9)'; rrect(c, x + 700, 1330, 190, 34, 14); c.fill(); c.restore(); } const r = mulberry32(6); for (let i = 0; i < 40; i++) { const x = ((r() * 1700 + sx * (0.8 + 0.4 * r())) % 1700 + 1700) % 1700 - 300, y = 1010 + 800 * r(), s = 0.6 + (y - 1000) / 700; line(c, x, y, x + 34 * s, y - 6 * s, 13 * s, ['#FFD447', '#7FE9FF', '#FFFFFF', '#4DFFB4'][i % 4]); } });
  const x = lerp(250, 640, E.inOutSine(clamp(lt / D))), ph = t * 25;
  paint(() => { for (let i = 0; i < 7; i++) line(c, x - 260 - 60 * i, 800 + i * 62, x - 560 - 60 * i, 800 + i * 62, 9, 'rgba(255,255,255,0.65)'); });
  swRunner(c, x, 1312, 3.15, 1, ph, t, { num: 1, col: SWC.cyan, face: 'fast', look: [0.8, 0], lean: 0.12 });
  return { glow: 0.85, focus: [540, 900], blur: [10, 0] };
};

// ---------------------------------------------------------------- 16 lap: the cake is the track; one hand laps the other, twice
SC.lap = (lt, t, shot) => {
  const D = shot.end - shot.start, c = cu(); screenSpace();
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2A1670'); g.addColorStop(0.5, '#7A37BE'); g.addColorStop(1, '#4A1E7E'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 10; i++) { const x = 60 + i * 107, y = 400 + 30 * Math.sin(i * 2.1), tw = 0.7 + 0.3 * Math.sin(t * loopW(6) + i * 1.7); softDot(gctx, x, y, 110, i % 2 ? '#FFD447' : '#7FE9FF', 0.6 * tw); circle(ctx, x, y, 13, '#FFFFFF'); }
  for (let i = 0; i < 9; i++) swGinger(ctx, 34 + i * 127, 764, 0.94, t, i);
  swCake(t, 'base');
  // angles: PI/2 is the front. The slow hand strolls from the right of the front; the fast one comes round from the left
  const tp = c.lapped + 0.01, w = 2 * Math.PI / 1.06, aS = Math.PI * 0.5 - 0.52 - 0.1 * (t - tp), aF = Math.PI * 0.5 - 0.5 - (t - tp) * w;   // it passes at the front on LAPPED, and again a lap later
  const list = [{ a: aS, k: 0.72, slow: 1 }, { a: aF, k: 1.0 }].map((q) => ({ ...q, p: swTrack(q.a, q.k) }));
  const laps = t >= tp ? 1 + Math.floor((t - tp) / 1.06) : 0, since = (t - tp) - (laps - 1) * 1.06;
  const drawR = (q) => {
    const dx = -Math.sin(q.a) * -1, dir = dx >= 0 ? 1 : -1;       // moving along decreasing angle: to the right at the front
    if (q.slow) swRunner(ctx, q.p[0], q.p[1] + 14, 1.28 * q.p[2], 1, t * 6.5, t, { num: 2, col: SWC.orange, face: laps && since < 0.5 ? 'shock' : laps > 0 ? 'dizzy' : 'stroll', look: [Math.sign(list[1].p[0] - q.p[0]) * 1, 0.1], amp: 0.5 });
    else { paint(() => { for (let i = 0; i < 4; i++) { const b = swTrack(q.a + 0.16 + i * 0.11, q.k); line(ctx, b[0], b[1] - 60 * b[2] - i * 26, b[0] - dir * 60, b[1] - 60 * b[2] - i * 26, 7, 'rgba(255,255,255,0.55)'); } }); swRunner(ctx, q.p[0], q.p[1] + 14, 1.28 * q.p[2], dir, t * 27, t, { num: 1, col: SWC.cyan, face: 'fast', look: [0.8, 0], lean: 0.14 }); }
  };
  const back = list.filter((q) => Math.sin(q.a) < 0), front = list.filter((q) => Math.sin(q.a) >= 0).sort((a, b) => a.p[1] - b.p[1]);
  back.forEach(drawR); swCake(t, 'mid');
  // the hamster on the cream mound, waving the chequered towel
  const wv = Math.sin(t * 13), fl = t >= c.flag; swHam(ctx, 540, SW_TRK.y - 70, 1.0, t, { face: 'awe', look: [0.9, 0.4], pl: fl ? [-84, -82 + 14 * wv] : [-74, -150 + 16 * wv], pr: [60, -120 - 10 * wv], hop: 12 * Math.abs(Math.sin(t * 9)), tilt: 0.08 * wv });
  if (fl) swTowel(ctx, 540 - 86, SW_TRK.y - 70 - 100 + 14 * wv, 200, 124, t, -1);
  front.forEach(drawR);
  if (laps > 0) { const k = clamp(since / 0.12); swLapCount(laps, E.outBack(k, 2.6)); if (since < 0.3) { const q = list[0].p; shockLines(q[0], q[1] - 130, 150 + 260 * since, 1 - since / 0.3, 14, '#FFFFFF', 11); } }
  const tk = popK(t, shot.start + 0.1, shot.end + 1, 0.14, 0.1); s7Tag('SEEN IN 3 PATIENTS', 540, 484, tk, '#FFFFFF', null, 36);
  return { glow: 0.85, focus: [540, 900] };
};

// whose lap it is: runner 1's bib, then the count in its colour
function swLapCount(n, k) {
  if (k <= 0) return; const s = n > 1 ? '+2 LAPS' : '+1 LAP', c = ctx; screenSpace(); c.font = '400 138px Anton'; const tw = c.measureText(s).width, w = tw + 150, x0 = 540 - w / 2;
  c.save(); c.translate(540, 615); c.rotate(-0.05); c.scale(k, k); c.translate(-540, -615);
  rrect(c, x0 - 9, 549, 138, 132, 26); c.fillStyle = '#0B0B1A'; c.fill(); rrect(c, x0, 558, 120, 114, 18); c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = 10; c.strokeStyle = SWC.cyan; c.stroke();
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = SWC.ink; c.font = '900 33px Montserrat'; c.fillText('HAND', x0 + 60, 583); c.font = '900 76px Montserrat'; c.fillText('1', x0 + 59, 634); c.restore();
  const tx = x0 + 150 + tw / 2 - 540; bigWord(s, 540 + tx * Math.cos(0.05) * k, 615 - tx * Math.sin(0.05) * k, 138, SWC.cyan, k, -0.05);
}

// ---------------------------------------------------------------- 17 button: smug, still circling; the hamster puts the crank back on and shuts the hatch
SC.button = (lt, t, shot) => {
  const D = shot.end - shot.start, c = cu(), V = swK(lt, [[0, 4, 45, -52, 0, 44.7, 45, 1130, 0], [D, 1, 45, -50, 0, 44.7, 45, 1170, 0]]), S = swS(t);
  const t1 = c.now3 + 0.04, shut = clamp((t - t1) / 0.32), dk = clamp((t - t1 + 0.1) / 0.13);
  S.splats = []; S.open = shut >= 1 ? 0 : 1; S.openE = 1 - E.outBounce(shut); S.crank = -0.7 + Math.max(0, t - c.screw) * 8.5 * (t < c.now3 ? 1 : 0) + (t >= c.now3 ? (c.now3 - c.screw) * 8.5 : 0);
  S.hdy = shut > 0.3 && shut < 1 ? -3 * Math.sin((shut - 0.3) * 18) * (1 - shut) : 0;
  swBack(V, t, 'front');
  const hero = swHero(V, t, S), a = S.crank, kb = swKnob(0, -96, 25, a), on = t >= c.screw, g = t > c.circling_end + 0.04, k = 0.72;
  swOnHead(hero, (q) => {
    if (S.open && dk < 1) {
      const hy = -96 + 44 * dk, loc = (p) => [p[0] / k, (p[1] - hy) / k];
      swHamBehind(q, S, 0, hy, k, t, { face: g ? 'evil' : 'smug', look: g ? [0, 0.35] : [Math.cos(a) * 0.5, 0.9], tilt: g ? 0 : 0.07 * Math.sin(a), duck: 0.8 * dk, pr: on ? loc([kb[0] + 4, kb[1]]) : [70, -104 - 10 * Math.sin(t * 20)], pl: g ? [-44, -40] : on ? loc([kb[0] - 8, kb[1] + 4]) : [-44, -40], pom: 0.4 * Math.sin(a) });
      if (!on) swCrankArm(q, 70 * k, hy - 104 * k, 0.9, 0.5);
    }
    if (S.open > 0.005) swHeadOpen(q, S, t, 'lid');
  });
  const ck = popK(t, c.screw, c.screw + 0.26, 0.02, 0.22); if (ck > 0.01) { const q = hero.toHead(0, -96); shockLines(q[0], q[1], 80 + 60 * (1 - ck), ck, 10, '#FFFFFF', 8); }
  const HH = swHandsAt(V, S, t, 'join');
  swUpperArms(V, hero, HH); swRing(V, SW_J, SW_JR, S.ph.J, { dir: 1, ink: 1, col: SWC.one, spd: 0.5, w: 1.45 }); swHandsDraw(V, HH); swTable(V); swFore(V, t);
  return { glow: 0.85, focus: [540, 880] };
};

// ---------------------------------------------------------------- the cover: the test, one ring already the wrong way
SC.cover = (lt, t) => {
  const c = cu(), S = swS(c.egg + 0.62), V = swK(0, [[0, 0, 45, -50, 0, 47, 45, 1180, 0]]), tt = c.egg + 0.62;
  S.ph = { ...S.ph, R: 0.9, L: 2.3 }; S.trem = 0; S.hrot = 0; S.jig = 0; S.splats = []; S.face = { ...FACES.shock, cross: 0, lookX: 0.75, lookY: 0.3, eyeOpen: 1.3, mouth: 'scream', mouthOpen: 0.7 };
  swBack(V, 0.4, 'front'); const hero = swHero(V, tt, S); swEggHam(hero, S, tt);
  const HH = swHandsAt(V, S, 0.4, 'ring', null, 0, { cx: 17.5, cy: 35 }); swUpperArms(V, hero, HH);
  swRing(V, HH.R.C, SW.r, 0.9, { dir: 1, col: SWC.ring, spd: 0.6, w: 1.3 }); swRing(V, HH.L.C, SW.r, 2.3, { dir: -1, col: SWC.bad, spd: 0.6, w: 1.3 }); swHandsDraw(V, HH); swTable(V);
  screenSpace(); bigWord('SAME WAY?', 500, 1490, 190, SWC.ring, 1, -0.03);
  return { glow: 0.85, noCaptions: true };
};

for (const id of ['doc', 'cut', 'race', 'lap']) { const f = SC[id]; SC[id] = (lt, t, shot) => swAs(() => f(lt, t, shot), id === 'cut' ? { hair: '#7C5222', hairHi: '#D69B55' } : {}); }   // from inside, his hair fills the bottom of the picture: brown, so it never looks like flesh

function initScenes2() { initTb(); swInitKitchen(); }
