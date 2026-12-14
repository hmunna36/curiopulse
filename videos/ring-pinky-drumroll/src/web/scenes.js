// Can Your RING and Pinky Do a Drumroll? 🥁 — the shots. Each SC.<id>(lt, t, shot) draws one frame (lt = seconds inside
// the shot, t = seconds in the video) and returns post options for main.js:
//   {glow, push: {k, cx, cy}, blur: [dx, dy], zblur, zcx, zcy, desat, tint, tintA, grain: 0, overlay: fn, noCaptions, capY, focus}
// Every beat comes from a cue: cu().name (timeline.json), never a typed-in time.
// Worlds: tb_world.js (two-beats' dusk camp: the plate, the table and cloth, the kettle on its stove, the lantern, the mug,
// the fire, the hero at the table), tp_world.js (tpXf, tpDrawHand, tpQuad), fp_world.js (the 3D camera), fist3d.js (cuffs
// round two fingers, the cords on the back of the hand), bwhand.js (the forearm, glass), s7_world.js (s7Geo, tags, rings,
// bursts), rp_world.js (the drumming hand, the strap and the thread, the roll-up piano, the bow tie, Zs, notes, marks).
// The whole Short is ONE state over time (`rpS(tt)`, valid at negative time for the loop), drawn through a different
// camera per shot, so the hands never jump between cuts.
'use strict';

const cu = () => TLd.cues;
const shOf = (id) => TLd.shots.find((s) => s.id === id) || { id, start: 1e9, end: 1e9 };

// the props across the table, nearer than in two-beats so the kettle shares shots with his hand
TB.kettle = [-21, 0, -13]; TB.mug = [-37, 0, 6]; TB.lantern = [34, 0, -20]; TB.kscale = 0.72;

// ---------------------------------------------------------------- the light (reference/visual.md "The light")
const RP_DUSK = { ...LIGHTS.lanterns, pool: 0.45, rimAmt: 1.2 };
const RP_GLASS = { ...LIGHTS.lanterns, keyFrom: [0.4, -0.9], rim: [0.6, 0.9, 1.0], rimFrom: [0.8, -0.4], rimAmt: 1.0, pool: 0.4 };
const RP_WARM = { ...LIGHTS.lanterns, keyTint: [1.14, 1.04, 0.9], rimAmt: 1.3, pool: 0.4 };
setLights({ hook: RP_DUSK, hookb: RP_DUSK, hookc: RP_DUSK, cuffs: RP_DUSK, dragged: RP_DUSK, draggedb: RP_DUSK,
  strap: RP_GLASS, strapc: RP_GLASS, strapb: RP_GLASS, thread: RP_GLASS, threadb: RP_GLASS, pianists: RP_WARM,
  pianistsb: RP_WARM, still: RP_WARM, stillb: RP_WARM, button: RP_DUSK, buttonb: RP_DUSK, loop: RP_DUSK, cover: RP_DUSK });

// which rolls are on at tt: 'IM' | 'RL' | 'IMk' | 'RLk' | 'lIM' (the windows from make_timeline.py)
function rpRollAt(tt) { for (const r of cu().rolls) if (tt >= r[1] - 0.15 && tt < r[2] + 0.2) return r[0]; return null; }

// ---------------------------------------------------------------- the state at time tt
function rpS(tt) {
  const c = cu(), S = {}, T = c.taps, neg = tt < 0;
  const r = (a, b, e = E.inOutCubic) => (neg ? 0 : ramp(tt, a, b, e));
  const pk = (a, b, i = 0.1, o = 0.15) => (neg ? 0 : popK(tt, a, b, i, o));
  const roll = rpRollAt(tt);
  const rl = roll === 'RL' || roll === 'RLk';
  // ---- the right hand's fingers: each lifts between its own taps; the pinky is dragged down by every ring tap
  let lI = rpLift(tt, T.I), lM = rpLift(tt, T.M), lR = rpLift(tt, T.R, 0.75), lL = rpLift(tt, T.L, 0.75);
  if (rl) { const dR = rpDrag(tt, T.R), dL = rpDrag(tt, T.L); lL *= 1 - 0.72 * dR; lR *= 1 - 0.3 * dL; }
  // the button: the right hand comes up off the keys (palm up a little: "your turn, other hand")
  const off = neg ? 0 : snapRamp(tt, c.lift, c.lift + 0.38, { over: 1.08 }) * (1 - ramp(tt, shOf('buttonb').start - 0.12, shOf('buttonb').start + 0.18, E.inOutSine));
  S.lift = { R: { I: lI, M: lM, R: lR, L: lL }, L: { I: rpLift(tt, T.lI), M: rpLift(tt, T.lM), R: 0, L: 0 } };
  S.trem = rl ? 0.8 : 0;
  S.drag = rl ? rpDrag(tt, T.R) : 0;
  S.hitR = { I: rpHit(tt, T.I), M: rpHit(tt, T.M), R: rpHit(tt, T.R), L: rpHit(tt, T.L) };
  // ---- the piano (unrolls under his hand; rolls itself back up on "Now try") and the hand's height on it
  S.piano = r(c.unroll, c.unroll + 0.5, E.outCubic) * (1 - r(c.lift + 0.15, c.lift + 0.6, E.inOutCubic));
  const onKeys = r(c.unroll + 0.25, c.unroll + 0.55);
  const wy = rpWrist();
  S.wR = { ...RP.wR, y: wy + RP.keysH * onKeys * (1 - off) + 14 * off, z: RP.wR.z + 5 * off, pitch: RP.wR.pitch + 0.5 * off, sc: RP.sc };
  const lUp = pk(c.left_up, c.end - 0.3, 0.2, 0.25);
  S.wL = { ...RP.wL, y: wy + 0.6 * lUp, sc: RP.sc };
  S.off = off;
  // the keys lit by the fingers that land on them
  S.keyLit = {};
  const KI = { I: 5, M: 6, R: 8, L: 9 };
  for (const f of FK_ORD) { const h = rpHit(tt, c.keys[f], 0.3); if (h > 0) S.keyLit[KI[f]] = Math.max(S.keyLit[KI[f]] || 0, h); }
  // ---- the cuffs: they swing in on "are...", CLICK shut on "handcuffed", and fade into the strap as the hand turns to glass
  S.cuff = r(c.cuff_in, c.click, E.outCubic) * (1 - r(c.glass - 0.05, c.glass + 0.3));
  S.lock = r(c.click - 0.05, c.click + 0.04);
  // ---- inside
  S.glass = r(c.glass, c.glass + 0.35) * (1 - r(c.glass_off - 0.12, c.glass_off + 0.02));
  S.cords = r(c.cords_on, c.cords_on + 0.14) * (S.glass > 0.01 ? 1 : 0);
  S.strap = r(c.strap_on, c.strap_on + 0.18, E.outCubic) * (S.glass > 0.01 ? 1 : 0);
  S.thread = r(c.index - 0.05, c.index + 0.45, (x) => x) * (S.glass > 0.01 ? 1 : 0);
  S.mid = S.cords;
  S.underTag = pk(c.under - 0.05, shOf('strapc').start - 0.04, 0.12, 0.1);
  S.skinFlash = pk(c.skin - 0.04, c.skin + 0.4, 0.05, 0.3);          // "skin": the glass flashes and the cords snap in
  S.cordFlash = pk(c.cords - 0.04, c.cords + 0.42, 0.05, 0.3);       // "cords": all four cords flare
  S.threadFlash = pk(c.thread - 0.04, c.thread + 0.45, 0.05, 0.3);   // "thread": the thread flares and flaps
  S.handRing = pk(c.hand - 0.04, c.hand + 0.55, 0.06, 0.25);         // "hand": a ring round his left hand
  // ---- the bow tie (pops on with "study"; flies off with "Now try")
  S.bow = r(c.bowtie, c.bowtie + 0.3, (x) => x) * (1 - r(c.lift, c.lift + 0.25));
  // ---- labels
  S.tagIM = neg ? 1 : clamp(1 - ramp(tt, c.now - 0.25, c.now - 0.05));                 // frame 0 (and the loop)
  S.tagRL = pk(c.ring - 0.2, shOf('hookc').start - 0.04, 0.08, 0.1);
  S.clickB = pk(c.click, shOf('dragged').start - 0.04, 0.05, 0.12);
  S.dragTag = pk(c.dragged - 0.24, shOf('strap').start - 0.04, 0.08, 0.1);
  S.strapTag = pk(c.strap - 0.02, shOf('thread').start - 0.04, 0.1, 0.1);
  S.threadTag = pk(c.thread - 0.06, shOf('pianists').start - 0.04, 0.1, 0.1);
  S.fastMark = pk(c.barely + 0.1, shOf('pianists').start - 0.04, 0.1, 0.1);
  S.stamp = pk(c.sting, shOf('button').start - 0.04, 0.04, 0.1);
  S.brr = pk(c.lidroll, c.loop - 0.04, 0.08, 0.08);
  S.speedIM = rpRollAt(tt) === 'IM' || rpRollAt(tt) === 'IMk' ? 1 : 0;
  // ---- the kettle (the running device): bobs its lid along with the fast roll; yawns at the slow one; asleep through the
  // drag and the glass; awake for the piano; at the button it boils and rattles a perfect drumroll with its lid
  const K = { mood: 'watch', look: [-0.6, 0.5], lid: 0, shake: 0, steam: 0.15, whistle: 0, pour: 0, blink: 0, dir: 1 };
  K.lid = 0.4 * Math.max(rpHit(tt, T.I, 0.12), rpHit(tt, T.M, 0.12)) * (roll === 'IM' || neg ? 1 : 0);
  if (!neg) {
    if (tt >= c.ring && tt < c.yawn) { K.mood = 'watch'; K.lid = 0.3 * Math.max(rpHit(tt, T.R, 0.15), rpHit(tt, T.L, 0.15)); }
    const yawn = pk(c.yawn, c.sleep, 0.2, 0.3);
    if (tt >= c.yawn && tt < c.sleep) { K.mood = 'wow'; K.blink = 0.55 + 0.4 * yawn; K.look = [-0.3, 0.2]; K.lid = 0.6 * yawn; }
    if (tt >= c.sleep && tt < c.bowtie) { K.mood = 'calm'; K.blink = 1; K.lid = 0.12 * (0.5 + 0.5 * Math.sin(tt * 4)); K.steam = 0.35; }
    if (tt >= c.bowtie && tt < c.wake) { K.mood = 'happy'; K.lid = 0.3 * Math.max(rpHit(tt, T.I, 0.15), rpHit(tt, T.M, 0.15)); }
    if (tt >= c.stop && tt < c.wake) { K.mood = 'watch'; K.lid = 0; K.look = [-0.7, 0.3]; }
    const wake = r(c.wake, c.wake + 0.2, E.outBack);
    if (tt >= c.wake && tt < c.loop) {
      K.mood = tt < c.lidroll ? 'wow' : 'boil';
      K.shake = 0.35 * r(c.lidroll - 0.05, c.lidroll + 0.1); K.steam = 0.6 * wake;
      K.lid = tt >= c.lidroll ? 0.55 + 0.45 * Math.abs(Math.sin(tt * 44)) : 0.3 * wake; K.look = [-0.5, 0.2];
    }
  }
  S.kettle = K;
  S.zzz = neg ? 0 : pk(c.sleep + 0.15, c.bowtie - 0.1, 0.3, 0.3);
  // ---- his face (front views)
  const lookHand = { lookX: 0.3, lookY: 0.85 };
  let f = { ...FACES.calm, ...lookHand, mouth: 'grin', mouthOpen: 0.2, browY: 0.45, browTilt: 0.3 };
  if (!neg) {
    f = lerpFace(f, { ...FACES.nervous, ...lookHand, mouth: 'grimace', eyeOpen: 1.1 }, r(c.ring, c.ring + 0.2));
    f = lerpFace(f, { ...FACES.annoyed, lookX: 0.5, lookY: 0.8, blink: 0.35, mouth: 'flat' }, r(c.slower - 0.1, c.slower + 0.15));
    f = lerpFace(f, { ...FACES.startled, lookX: 0.4, lookY: 0.85, mouth: 'o', mouthOpen: 0.6 }, r(c.click - 0.02, c.click + 0.1));
    f = lerpFace(f, { ...FACES.worried, ...lookHand, mouth: 'grimace', eyeOpen: 1.15 }, r(c.keep, c.keep + 0.2));
    f = lerpFace(f, { ...FACES.calm, ...lookHand, eyeOpen: 1.2, mouth: 'o', mouthOpen: 0.35 }, r(c.glass, c.glass + 0.3));
    f = lerpFace(f, { ...FACES.grin, ...lookHand, browY: 0.8 }, r(c.study, c.study + 0.25));
    f = lerpFace(f, { ...FACES.nervous, ...lookHand, mouth: 'grimace', eyeOpen: 1.2 }, r(c.ring2, c.ring2 + 0.25));
    f = lerpFace(f, { ...FACES.annoyed, lookX: 0, lookY: 0, blink: 0.45, mouth: 'flat', browTilt: -0.4 }, r(c.stop, c.stop + 0.15));
    f = lerpFace(f, { ...FACES.calm, lookX: 0.1, lookY: 0.1, mouth: 'grin', browY: 0.9 }, r(c.now2, c.now2 + 0.2));
    f = lerpFace(f, { ...FACES.shock, lookX: 0.9, lookY: 0.4 }, r(c.lidroll, c.lidroll + 0.12));
    f = lerpFace(f, { ...FACES.calm, ...lookHand, mouth: 'grin', mouthOpen: 0.2, browY: 0.45, browTilt: 0.3 }, r(c.end - 0.55, c.end - 0.1));
  }
  S.face = f;
  S.hrot = neg ? 0 : 0.06 * pk(c.click, c.keep, 0.06, 0.2) - 0.08 * pk(c.lidroll, c.end - 0.5, 0.1, 0.2);
  S.hdy = neg ? 0 : -8 * pk(c.click, c.click + 0.4, 0.05, 0.25);
  S.sweat = neg ? 0 : pk(c.ring + 0.3, c.cuffed, 0.2, 0.2) + pk(c.ring2 + 0.3, c.stop, 0.2, 0.2);
  return S;
}

// ---------------------------------------------------------------- the hands and him from a camera
function rpHands(V, S, t, showLeft = true) {
  const GR = rpHandGeo(S.lift.R, t, S.trem), XR = tpXf(1, S.wR), GL = rpHandGeo(S.lift.L, t, 0), XL = tpXf(-1, S.wL);
  return { R: { G: GR, X: XR, P2: tpProj(V, XR) }, L: { G: GL, X: XL, P2: tpProj(V, XL) }, showLeft };
}
function rpHandsDraw(V, S, t, H2, o = {}) {
  screenSpace();
  const order = (tbDepth(V, H2.L.X.wrist) > tbDepth(V, H2.R.X.wrist) ? ['L', 'R'] : ['R', 'L']).filter((sd) => sd === 'R' || H2.showLeft);
  for (const sd of order) {
    const h = H2[sd];
    const items = sd === 'R' && S.cuff > 0.01 ? fkCuffItems(ctx, h.P2.ph, h.G, 'R', 'L', { k: S.cuff, from: [260, -220], ua: 0.5, ub: 0.5, taut: S.lock > 0.5, shine: 1 }) : [];
    actor(() => tpDrawHand(ctx, h.P2, h.G, { items }));
  }
  gctx.save(); gctx.globalCompositeOperation = 'destination-out';
  for (const sd of order) tpDrawHand(gctx, H2[sd].P2, H2[sd].G, {});
  gctx.restore();
  // inside the right hand: glass, the cords, the bands
  const h = H2.R;
  if (S.glass > 0.01) {
    bwGlass(ctx, h.P2, h.G, S.glass);
    const ringPull = S.hitR.R, pinkyPull = S.drag;
    const fl = Math.max(S.cordFlash, S.skinFlash);
    fkInside(ctx, gctx, h.P2.ph, h.G, { k: S.cords, t, glow: { R: Math.max(fl, S.strap * (0.4 + 0.6 * ringPull)), L: Math.max(fl, S.strap * (0.4 + 0.6 * pinkyPull)), I: Math.max(fl, 0.3 * S.thread + 0.7 * S.threadFlash), M: Math.max(fl, 0.3 * S.thread + 0.7 * S.threadFlash) },
      slide: { R: Math.max(S.cordFlash, S.strap * (ringPull > 0.2 ? 1 : 0)), L: Math.max(S.cordFlash, S.strap * (pinkyPull > 0.2 ? 1 : 0)), I: S.cordFlash, M: S.cordFlash } });
    if (S.skinFlash > 0.01) { const q = h.P2.ph([0.2, 5.5, -1.2]); softDot(gctx, q[0], q[1], q[2] * 9, '#FFE6F4', 0.55 * S.skinFlash); }
    if (S.cords > 0.01) paint(() => {
      for (const f of FK_ORD) {
        const Q = fkDense(fkCordPath(h.G, f)).map(h.P2.ph), w = Math.max(4, Q[Math.floor(Q.length / 2)][2] * 0.2);
        poly(ctx, Q.map((q) => [q[0], q[1]]), w, rgba(f === 'R' || f === 'L' ? RP_COL.RL : RP_COL.IM, 0.75 * S.cords));
      }
    });
    if (window.RP_DBG) { const xs = FK_ORD.map((f) => f + ':' + h.P2.ph(fkCordAt(h.G, f, 6.2))[0].toFixed(0)); console.log('cords x at y6.2 ' + xs.join(' ') + ' t=' + t.toFixed(2)); }
    rpMidBand(ctx, gctx, h.P2.ph, h.G, S.mid);
    o.strap = rpStrap(ctx, gctx, h.P2.ph, h.G, S.strap, { glow: 0.4 + 0.6 * ringPull, sag: 0.0 });
    o.thread = rpThread(ctx, gctx, h.P2.ph, h.G, S.thread, t, { flap: Math.max(S.hitR.I, S.hitR.M, S.threadFlash), glow: 0.5 + 0.5 * S.threadFlash });
  }
  return o;
}
// the hiker at the table (two-beats' tbHero): sitting, no arms (his upper arms are drawn to the 3D elbows)
const TB_RU = 0.28;                          // cm per rig unit
function tbHero(V, t, S) {
  const pose = JSON.parse(JSON.stringify(POSES.sit)); pose.lean = 0.0;
  const oY = -24 - 34 * TB_RU;
  const q = fpP(V, [0, oY, TB.heroZ]), z = q[2] * TB_RU;
  const cam = fp2D(q[0], q[1], z);
  const st = { x: 0, y: 0, s: 1, pose, face: S.face, noArms: true, noLegs: true, headRot: S.hrot || 0, headDY: S.hdy || 0, headDX: 0 };
  const r = charLayer(cam, st, t, { pal: PAL, ambient: 0.03 });
  gctx.save(); gctx.setTransform(1, 0, 0, 1, 0, 0); gctx.globalCompositeOperation = 'destination-out'; gctx.drawImage(layerC, 0, 0, W / 2, H / 2); gctx.restore();
  screenSpace();
  const head = toScreen(cam, r.head[0] + (st.headDX || 0), r.head[1] + (st.headDY || 0));
  if (S.sweat > 0.02) sweatDrop(ctx, head[0] + 70 * z, head[1] - 40 * z, 1.4 * z, S.sweat);
  return { r, st, cam, z, head, shR: toScreen(cam, r.shL[0], r.shL[1]), shL: toScreen(cam, r.shR[0], r.shR[1]) };
}
function rpUpperArms(V, hero, H2) {
  screenSpace();
  const w = 46 * hero.z;
  actor(() => {
    for (const [sh, Xs] of [[hero.shR, H2.R.X], [hero.shL, H2.L.X]]) {
      const el = fpP(V, Xs.elbow);
      line(ctx, sh[0], sh[1], el[0], el[1], w, PAL.coat);
      circle(ctx, el[0], el[1], w * 0.52, PAL.coatSh);
    }
  });
}
function rpKettleDraw(V, S, t) {
  const ks = TB.kscale || 1, kq = fpP(V, [TB.kettle[0], 5.2 * ks, TB.kettle[2]]);
  if (kq[3] < 6) return null;
  screenSpace();
  const out = tbKettle(ctx, kq[0], kq[1], kq[2] * ks, t, { ...S.kettle });
  return { ...out, x: kq[0], y: kq[1], s: kq[2] * ks };
}
// the whole camp from a camera. view: 'front' (him at the table, from across it) or 'near' (no hero: the hand close)
function rpWorld(V, S, t, view) {
  tbBack(V, t, { soft: 1 });
  const R = { hero: null, kettle: null, mug: null, ins: {} };
  if (view === 'front') R.hero = tbHero(V, t, S);
  tbTable(V);
  rpPiano(V, S.piano, S.keyLit);
  const H2 = rpHands(V, S, t, view === 'front');
  R.H2 = H2;
  const items = [];
  items.push({ z: tbDepth(V, TB.lantern), fn: () => tbLantern(V, TB.lantern, t) });
  items.push({ z: tbDepth(V, TB.kettle), fn: () => { tbStove(V, TB.kettle, t); R.kettle = rpKettleDraw(V, S, t); } });
  items.push({ z: tbDepth(V, TB.mug) - 0.01, fn: () => { R.mug = tbMug(V, TB.mug, t, { fill: 0.8, steam: 0.4 }); } });
  const zH = Math.min(tbDepth(V, H2.L.X.wrist), tbDepth(V, H2.R.X.wrist)) - 0.5;
  items.push({ z: zH, fn: () => {
    if (R.hero) rpUpperArms(V, R.hero, H2);
    rpHandsDraw(V, S, t, H2, R.ins);
  } });
  items.sort((a, b) => b.z - a.z);
  for (const it of items) it.fn();
  if (R.hero && S.bow > 0.01) {
    const nk = [(R.hero.shL[0] + R.hero.shR[0]) / 2, (R.hero.shL[1] + R.hero.shR[1]) / 2 - 6 * R.hero.z];
    rpBowTie(nk[0], nk[1], 0.62 * R.hero.z, S.bow, 0.05 * Math.sin(t * 3));
  }
  if (R.kettle && S.zzz > 0.01) rpZzz(R.kettle.top[0] - 6 * R.kettle.s, R.kettle.top[1] - 4 * R.kettle.s, R.kettle.s / 7, S.zzz, t);
  return R;
}

// ---------------------------------------------------------------- cameras ([t, eye xyz, look-at xyz, focal px, roll])
const RP_HOOKCAM = [0, -5, 12.5, -12, 7.2, 2.6, 5.0, 1500, 0];     // frame 0: his right hand drumming, close, from across the table
function rpCamOf(id, lt, D) {
  const K = (keys) => fpKeys(lt, keys.map((k) => k.slice()));
  switch (id) {
    case 'hook': return K([[0, ...RP_HOOKCAM.slice(1)], [D, -4.6, 12.3, -11.4, 7.2, 2.6, 5.0, 1560, 0]]);
    case 'hookb': return K([[0, 30, 5, 3, 11.5, 4.2, 5.5, 1500, 0], [D, 29, 5.2, 2.6, 11.4, 4.2, 5.5, 1600, 0]]);
    case 'hookc': return K([[0, 0, 38, -84, 0, 22, 30, 1450, 0], [D, 0, 38, -82, 0, 22, 30, 1500, 0]]);
    case 'cuffs': return K([[0, 23, 15, -6, 10.3, 7, 10.5, 1450, 0], [D, 22.4, 14.8, -5.6, 10.3, 7, 10.5, 1510, 0]]);
    case 'dragged': return K([[0, 16, 46, -80, 0, 18, 20, 1350, 0], [D, 15, 45, -78, 0, 18, 20, 1390, 0]]);
    case 'draggedb': return K([[0, 24, 7, -13, 11.6, 3.2, 6.0, 1550, 0], [D, 23.4, 7.1, -12.6, 11.6, 3.2, 6.0, 1610, 0]]);
    case 'strap': return K([[0, 9, 46, 32, 9.6, 4.5, 11.5, 1650, 0], [D, 9.2, 44.5, 30.5, 9.8, 4.5, 11.5, 1740, 0]]);
    case 'strapc': return K([[0, 14, 28, 26, 11.5, 6.5, 13.5, 2000, 0], [D, 14, 27, 25, 11.5, 6.5, 13.5, 2120, 0]]);
    case 'strapb': return K([[0, 20, 26, 30, 10.5, 5.5, 12, 1700, 0], [D, 19, 25.5, 29, 10.5, 5.5, 12, 1760, 0]]);
    case 'thread': return K([[0, 4, 30, 30, 8, 6.2, 13, 1800, 0], [D, -2, 29, 28, 7, 6.2, 13, 1860, 0]]);
    case 'threadb': return K([[0, 2, 24, 22, 6.5, 6.5, 13.5, 2300, 0], [D, 2.4, 23.6, 21.4, 6.5, 6.5, 13.5, 2400, 0]]);
    case 'pianists': return K([[0, -6, 36, -78, 2, 20, 30, 1400, 0], [D, -6, 36, -76, 2, 20, 30, 1440, 0]]);
    case 'pianistsb': return K([[0, -6, 20, -8, 8, 2.5, 4.5, 1500, 0], [D, -5.6, 19.6, -7.4, 8, 2.5, 4.5, 1560, 0]]);
    case 'still': return K([[0, 26, 15, -5, 10.5, 2.6, 5, 1480, 0], [D, 23.5, 13.5, -3.6, 10.5, 2.6, 5, 1760, 0]]);
    case 'stillb': return K([[0, 4, 30, -40, 4, 13, 26, 1250, 0], [D, 4, 30, -39, 4, 13, 26, 1290, 0]]);
    case 'button': return K([[0, -4, 38, -80, 0, 22, 30, 1400, 0], [D, -4, 38, -78, 0, 22, 30, 1440, 0]]);
    case 'buttonb': return K([[0, -46, 26, -40, -6, 14, 16, 1100, 0], [D, -45, 26, -39, -6, 14, 16, 1140, 0]]);
    default: return K([[0, ...RP_HOOKCAM.slice(1)]]);
  }
}
const RP_VIEW = { hook: 'near', hookb: 'near', hookc: 'front', cuffs: 'near', dragged: 'front', draggedb: 'near', strap: 'near',
  strapc: 'near', strapb: 'near', thread: 'near', threadb: 'near', pianists: 'front', pianistsb: 'near', still: 'near',
  stillb: 'front', button: 'front', buttonb: 'front', loop: 'near' };

// ---------------------------------------------------------------- labels (screen space)
function rpTag(txt, k, at, col, dx, dy, size = 54) {
  if (k <= 0.01 || !at) return;
  ctx.save(); ctx.font = `900 ${size}px Montserrat`; const w = ctx.measureText(txt).width + size * 0.9 + 24; ctx.restore();
  const y = clamp(at[1] + dy, 480, 1560), xr = y + size * 0.75 > 1000 ? 860 : 970;
  const x = clamp(at[0] + dx, 110 + w / 2, xr - w / 2);
  s7Tag(txt, x, y, k, col, [at[0], at[1]], size);
}
function rpTipAt(h, f, out = 0.2) { return h.P2.ph(fkTip(h.G, f, out)); }
function rpLabels(R, S, t, id) {
  screenSpace();
  const h = R.H2.R, c = cu();
  const tI = rpTipAt(h, 'I'), tM = rpTipAt(h, 'M'), tR = rpTipAt(h, 'R'), tL = rpTipAt(h, 'L');
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  // frame 0 (and the loop): INDEX + MIDDLE over the two drumming fingers, speed arcs
  if (S.tagIM > 0.01 && ['hook', 'loop'].includes(id)) {
    const m = mid(tI, tM);
    for (const q of [tI, tM]) s7Ring(q[0], q[1] - 6, 46, S.tagIM, RP_COL.IM, t);
    rpTag('INDEX + MIDDLE', S.tagIM, [m[0], m[1] - 60], RP_COL.IM, 0, -250, 52);
    rpSpeed(m[0], m[1] + 10, 120, S.tagIM * S.speedIM, t);
    bigWord('DRUMROLL!', 540, 560, 150, '#FFD447', S.tagIM, -0.05);
  }
  if (S.tagRL > 0.01 && id === 'hookb') { const m = mid(tR, tL); for (const q of [tR, tL]) s7Ring(q[0], q[1] - 6, 46, S.tagRL, RP_COL.RL, t); rpTag('RING + PINKY', S.tagRL, [m[0], m[1] - 60], RP_COL.RL, -60, -300, 56); }
  if (S.clickB > 0.01 && id === 'cuffs') { const m = mid(rpTipAt(h, 'R', -4), rpTipAt(h, 'L', -4)); s7Burst(clamp(m[0] - 120, 320, 720), clamp(m[1] - 330, 560, 900), 0.85, S.clickB, 'CLICK!', '#FFFFFF', -0.12, 104); }
  if (S.dragTag > 0.01 && id === 'draggedb') {
    s7Ring(tL[0], tL[1] - 10, 70, clamp(S.dragTag), RP_COL.bad, t);
    rpTag('DRAGGED!', S.dragTag, [tL[0], tL[1] - 70], RP_COL.bad, -120, -340, 60);
    rpArrowDown(clamp(tL[0] + 110, 150, 900), tL[1] - 200, tL[1] - 60, clamp(S.drag * 1.4) * S.dragTag, RP_COL.bad);
  }
  if (S.underTag > 0.01 && id === 'strap') rpTag('UNDER THE SKIN', S.underTag, h.P2.ph([0.2, 5.0, -1.4]), RP_COL.IM, 0, -330, 56);
  if (S.strapTag > 0.01 && R.ins.strap && ['strapc', 'strapb'].includes(id)) rpTag('STRAP', S.strapTag, R.ins.strap.mid, RP_COL.strap, -150, -300, 64);
  if (S.threadTag > 0.01 && R.ins.thread && ['thread', 'threadb'].includes(id)) rpTag('THREAD', S.threadTag, R.ins.thread.mid, RP_COL.thread, 60, 230, 60);
  // the piano: notes fly from the keys the fingers land on
  if (S.piano > 0.5 && ['pianistsb', 'still', 'stillb'].includes(id)) {
    for (const f of FK_ORD) for (const x of c.keys[f]) { const age = t - x; if (age >= 0 && age < 0.9) { const q = rpTipAt(h, f, -0.5); rpNote(q[0], q[1] - 70, 1.5, age, f === 'I' || f === 'M' ? RP_COL.IM : RP_COL.RL, x * 7); } }
  }
  if (S.stamp > 0.01 && ['stillb'].includes(id)) {
    const k = S.stamp, s = E.outBack(clamp(k * 1.2), 2.4);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(540, 1060); ctx.rotate(-0.08); ctx.scale(s * 0.9, s * 0.9);
    paint(() => {
      rrect(ctx, -380, -135, 760, 270, 34); ctx.fillStyle = rgba('#141428', 0.82); ctx.fill(); ctx.lineWidth = 16; ctx.strokeStyle = RP_COL.bad; ctx.stroke();
      ctx.font = '900 112px Montserrat'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = RP_COL.bad;
      ctx.fillText('STILL', 0, -52); ctx.fillText('SLOWER', 0, 62);
    });
    ctx.restore();
  }
  if (S.handRing > 0.01 && ['buttonb', 'button'].includes(id)) { const L2 = R.H2.L, q = L2.P2.ph([0, 9.5, 0]); s7Ring(q[0], q[1], Math.max(80, q[2] * 7), clamp(S.handRing), '#FFD447', t); }
  if (S.brr > 0.01 && R.kettle && id === 'buttonb') {
    const kt = R.kettle.top, ks = R.kettle.s;
    rpSpeed(kt[0], kt[1] + 6 * ks, 9 * ks, S.brr, t);
    s7Burst(clamp(kt[0] - 20 * ks, 300, 760), clamp(kt[1] - 16 * ks, 560, 960), 0.8, S.brr, 'DRUMROLL!', '#FFD447', -0.12, 90);
  }
}

// ---------------------------------------------------------------- every shot
function rpShot(lt, t, shot) {
  const D = shot.end - shot.start, view = RP_VIEW[shot.id] || 'near';
  const V = rpCamOf(shot.id, lt, D), S = rpS(t);
  const R = rpWorld(V, S, t, view);
  rpLabels(R, S, t, shot.id);
  const q = R.H2.R.P2.ph([0, 8, 0]);
  let focus = [clamp(q[0], 240, 840), clamp(q[1], 480, 1100)];
  if (R.hero && ['hookc', 'stillb', 'button'].includes(shot.id)) focus = [clamp((R.hero.head[0] + q[0]) / 2, 260, 820), clamp((R.hero.head[1] + q[1]) / 2, 480, 1080)];
  return { glow: 0.8, focus };
}
for (const id of ['hook', 'hookb', 'hookc', 'cuffs', 'dragged', 'draggedb', 'strap', 'strapc', 'strapb', 'thread', 'threadb',
  'pianists', 'pianistsb', 'still', 'stillb', 'button', 'buttonb']) SC[id] = rpShot;
SC.loop = (lt, t, shot) => {
  // frame 1 again: the hook's state at negative time (t - end), through the hook's frame-0 camera
  const c = cu(), tt = t - c.end, V = fpKeys(0, [RP_HOOKCAM.slice()]), S = rpS(tt);
  const R = rpWorld(V, S, t, 'near');
  rpLabels(R, S, t, 'loop');
  const q = R.H2.R.P2.ph([0, 8, 0]);
  return { glow: 0.8, focus: [clamp(q[0], 240, 840), clamp(q[1], 480, 1100)] };
};

// ---------------------------------------------------------------- the cover: his hand, ring and pinky cuffed, the dare
SC.cover = (lt, t) => {
  const c = cu(), tt = c.click + 0.45, V = fpKeys(0, [[0, 23.5, 16, -7, 10.3, 9.6, 9.5, 1400, 0]]), S = rpS(tt);
  S.tagIM = 0; S.clickB = 0;
  const R = rpWorld(V, S, tt, 'near');
  screenSpace();
  const h = R.H2.R, a = h.P2.ph(fkSegPt(h.G, 'R', 0, 0.5, 'back', 1)), b = h.P2.ph(fkSegPt(h.G, 'L', 0, 0.5, 'back', 1));
  s7Ring((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.max(120, Math.hypot(a[0] - b[0], a[1] - b[1]) * 1.1), 1, RP_COL.RL, 0);
  bigWord('RING + PINKY', 540, 500, 128, '#FFFFFF', 1, -0.04);
  bigWord('DRUMROLL?', 540, 680, 156, '#FFD447', 1, -0.04);
  return { glow: 0.8, noCaptions: true };
};

function initScenes2() { initTb(); rpWrist(); }
