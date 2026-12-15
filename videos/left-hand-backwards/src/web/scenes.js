// Does Your Left Hand Write BACKWARDS? ✍️ — the shots. Each SC.<id>(lt, t, shot) draws one frame (lt = seconds inside
// the shot, t = seconds in the video) and returns post options for main.js:
//   {glow, push: {k, cx, cy}, blur: [dx, dy], zblur, zcx, zcy, desat, tint, tintA, grain: 0, overlay: fn, noCaptions, capY, focus}
// Every beat comes from a cue: cu().name (timeline.json), never a typed-in time.
// Worlds: tb_world.js (two-beats' dusk camp: the plate, the table and cloth, the lantern, the mug, the stove, the fire),
// tp_world.js (tpXf, tpDrawHand, tpPovUpper), fp_world.js (the 3D camera), fist3d.js + bwhand.js (the hand, the forearm),
// s7_world.js (s7Geo, tags, rings, bursts), firefly.js (fireflies-glow's bug), lh_world.js (the letters, the trails, the
// mirror line, the move-card, the notebook page, the stamp, the beret and the beard).
// The whole Short is ONE state over time (`lhS(tt)`, valid at negative time for the loop), drawn through a different
// camera per shot, so the hands never jump between cuts.
'use strict';

const cu = () => TLd.cues;
const shOf = (id) => TLd.shots.find((s) => s.id === id) || { id, start: 1e9, end: 1e9 };

// the props on the table (nothing between his hands and the camera in his own view)
TB.lantern = [-40, 0, -22]; TB.mug = [47, 0, -8]; TB.kettle = [40, 0, -34]; TB.kscale = 0.7;

// ---------------------------------------------------------------- the light (reference/visual.md "The light")
const LH_DUSK = { ...LIGHTS.lanterns, pool: 0.45, rimAmt: 1.2 };
const LH_WARM = { ...LIGHTS.lanterns, keyTint: [1.14, 1.04, 0.9], rimAmt: 1.3, pool: 0.4 };
setLights({ hook: LH_DUSK, hookb: LH_DUSK, answer: LH_DUSK, broken: LH_DUSK, mirror: LH_DUSK, onemove: LH_DUSK, onemoveb: LH_DUSK,
  flipped: LH_DUSK, retest: LH_DUSK, jammed: LH_DUSK, hates: LH_DUSK, hatesb: LH_DUSK, leo: LH_WARM, leob: LH_WARM, back: LH_WARM,
  button: LH_DUSK, buttonb: LH_DUSK, loop: LH_DUSK, cover: LH_DUSK });

// ---------------------------------------------------------------- the state at time tt
function lhS(tt) {
  const c = cu(), S = {}, neg = tt < 0;
  const r = (a, b, e = E.inOutCubic) => (neg ? 0 : ramp(tt, a, b, e));
  const pk = (a, b, i = 0.1, o = 0.15) => (neg ? 0 : popK(tt, a, b, i, o));
  // ---- the fingertips and the trails
  S.tipR = lhTip('R', tt); S.tipL = lhTip('L', tt);
  S.trails = c.strokes.map((s) => {
    let a = 1 - ramp(tt, s.t1 + s.fade - 0.45, s.t1 + s.fade, E.inOutSine);
    if (s.id === 's3R' || s.id === 's3L') a *= 1 - ramp(tt, c.crack, c.crack + 0.35);   // the crack blows them away
    return { s, a: tt >= s.t0 ? a : 0 };
  });
  S.flare = pk(c.result, c.result + 0.6, 0.06, 0.4);                  // the finished letters flare
  // the left fingertip shakes while it is stuck (the try)
  const tryS = c.strokes.find((s) => s.id === 's3L');
  S.trem = !neg && tt > tryS.t0 && tt < tryS.t1 + 0.3 ? 0.8 : 0;
  // the hands' little life: a lean with the stroke
  S.leanR = 0.04 * Math.sin(tt * 2.1); S.leanL = -0.04 * Math.sin(tt * 2.1 + 0.6);
  // ---- the mirror line
  S.line = r(c.line_in, c.line_land, E.inCubic) * (1 - r(c.crack + 0.8, c.crack + 1.0));
  S.lineFlare = pk(c.line_land, c.line_land + 0.5, 0.03, 0.4);
  S.lineRed = r(c.push, c.push + 0.5) * (tt < c.crack ? 1 : 0);
  S.crackT = !neg && tt >= c.crack ? tt - c.crack : -1;
  S.arrows = r(c.line_land, c.line_land + 0.3) * (tt < c.crack ? 1 : 0) * (1 - r(shOf('onemove').start - 0.1, shOf('onemove').start));
  S.stencil = neg ? 0 : popK(tt, shOf('retest').start - 0.02, c.crack + 0.05, 0.2, 0.1);
  S.stencilFlash = pk(c.real - 0.04, c.real + 0.45, 0.05, 0.35);
  S.arc = 0;
  S.arcK = r(c.ghost_in, c.ghost_in + 0.45, E.outCubic);
  // ---- the move-card: drops from his head, splits at the line, the left copy flips, both land on the fingertips
  S.card = neg ? 0 : popK(tt, c.card_in, c.card_land + 0.12, 0.15, 0.12);
  S.cardDrop = r(c.card_in, c.card_split - 0.05, E.outCubic);
  S.cardSplit = r(c.card_split, c.card_split + 0.35, E.inOutCubic);
  S.cardFlip = r(c.card_flip, c.card_flip + 0.3, E.inOutSine);
  S.cardLand = r(c.card_land - 0.45, c.card_land, E.inCubic);
  S.landFlash = pk(c.card_land, c.card_land + 0.35, 0.02, 0.3);
  // ---- the ghost of his right hand: lifts off, slides over the line, flips onto the left
  S.ghost = 0;   // (the glass ghost of 16 Dec round 2 is gone: a fresh reader could not read it)
  S.stickR = neg ? 0 : popK(tt, c.ghost_in, c.ghost_off, 0.12, 0.2);
  S.stickU = r(c.hand2 - 0.05, c.ghost_flip, E.inOutCubic);           // the copy travels over the line ...
  S.stickFlip = r(c.is - 0.12, c.ghost_flip - 0.04, E.inOutSine);       // ... turning over as it crosses it
  S.stickLand = pk(c.ghost_flip, c.ghost_off, 0.03, 0.2);
  S.ghostU = r(c.ghost_in + 0.1, c.ghost_flip + 0.05, E.inOutCubic);
  S.ghostFlash = pk(c.ghost_flip, c.ghost_flip + 0.45, 0.03, 0.35);
  // ---- labels
  S.dare = neg ? 1 : clamp(1 - ramp(tt, c.with - 0.2, c.with + 0.05));          // DRAW A b (frame 0 and the loop)
  S.tagB = pk(c.result - 0.05, shOf('broken').start - 0.04, 0.1, 0.1);
  S.tagD = pk(c.result + 0.05, shOf('broken').start - 0.04, 0.1, 0.1);
  S.ringD = pk(c.ring_d, shOf('broken').start - 0.04, 0.06, 0.1);
  S.mirrorTag = pk(c.line_land - 0.14, shOf('onemove').start - 0.04, 0.06, 0.1);
  S.flipTag = pk(c.ghost_flip, shOf('retest').start - 0.04, 0.06, 0.1);
  S.realTag = pk(shOf('retest').start + 0.05, shOf('jammed').start - 0.04, 0.12, 0.1);
  S.stuck = pk(c.stall, shOf('jammed').start - 0.04, 0.08, 0.1);
  S.crackB = pk(c.crack, shOf('leo').start - 0.04, 0.04, 0.12);
  S.leoTag = pk(c.leo + 0.1, shOf('leob').start - 0.04, 0.1, 0.1);
  S.leftyTag = pk(c.lefty_tag, c.script_on + 0.6, 0.1, 0.15);
  // ---- the notebook page
  S.page = r(c.page_in, c.page_in + 0.45, E.outCubic) * (1 - r(shOf('button').start - 0.1, shOf('button').start + 0.05));
  S.write = r(c.script_on, c.hush - 0.05, (x) => x);
  S.stamp = neg ? 0 : (tt >= c.sting ? 1 : 0) * (1 - r(shOf('button').start - 0.08, shOf('button').start));
  S.stampK = r(c.sting, c.sting + 0.22, (x) => x);
  S.unflip = r(c.unflip, c.unflip + 0.3, E.inOutCubic);
  // ---- the button: the beret and the beard on his left pointer finger
  S.liftL = neg ? 0 : snapRamp(tt, c.lift_left, c.lift_left + 0.4, { over: 1.06 });     // held to the cut: the loop shot is frame 0's own state
  if (S.liftL > 0.001) S.tipL = fv.add(fv.mul(S.tipL, 1 - S.liftL), fv.mul([-5.5, 34.5, 38], S.liftL));
  S.beret = neg ? 0 : r(c.beret, c.beret + 0.25, (x) => x) * (1 - ramp(tt, c.loop - 0.06, c.loop, (x) => x));
  // ---- the firefly (the running device): watches; double take at the d; knots itself trying two trails; bows in a beret
  const F = { pos: [-2.4, LH.base + LH.Hh + 2.2, LH.plane - 6], face: 'calm', look: [0.2, 0.3], tilt: 0, lit: 1, knot: 0, dazed: 0, beret: 0, bow: 0, fall: 0, huh: 0, mona: 0 };
  if (!neg) {
    const dt = pk(c.double_take, c.double_take + 0.7, 0.05, 0.2);
    if (dt > 0) { F.face = 'shock'; F.look = [-0.8, 0.4]; F.tilt = -0.25 * dt; }
    F.huh = pk(c.double_take, c.double_take + 1.0, 0.08, 0.2);
    if (tt > c.line_land && tt < c.card_in) { F.face = 'happy'; F.look = [0, 0.6]; }
    if (tt > c.card_in && tt < c.ghost_in) { F.face = 'calm'; F.look = [0, -0.6]; }
    if (tt > c.ghost_in && tt < c.make) { F.face = 'smug'; F.look = [-0.5, 0.3]; }
    F.knot = r(c.knot - 0.35, c.knot + 0.45, E.inOutSine);
    if (tt > c.knot - 0.35) { F.face = 'worried'; }
    if (tt > c.knot + 0.25) { F.face = 'dazed'; F.dazed = 1; }
    F.fall = r(c.knot + 0.3, c.knot + 0.9, E.inQuad) * (1 - r(c.page_in - 0.3, c.page_in + 0.2));
    if (tt > c.page_in - 0.3) { F.face = 'happy'; F.dazed = 0; F.knot = 0; F.look = [0.2, 0.5]; }
    if (tt > c.lift_left) { F.face = 'smug'; F.look = [-0.4, 0.5]; }
    F.beret = r(c.ffbow - 0.15, c.ffbow + 0.1, (x) => x) * (1 - ramp(tt, c.loop - 0.06, c.loop, (x) => x));
    F.bow = pk(c.ffbow, c.loop - 0.08, 0.15, 0.1);
    F.mona = r(c.lift_left + 0.3, c.ffbow - 0.1, E.outCubic) * (1 - ramp(tt, c.loop - 0.06, c.loop, (x) => x));
    if (F.bow > 0.01) { F.face = 'happy'; F.look = [0, 0.8]; }
  }
  // for its bow it flies over beside his raised left pointer finger (the finger-Leonardo)
  if (!neg) { const k = r(c.lift_left + 0.2, c.ffbow - 0.05, E.inOutCubic); if (k > 0) F.pos = fv.add(fv.mul(F.pos, 1 - k), fv.mul(fv.add(S.tipL, [2.7, -0.2, -1.0]), k)); }
  S.ff = F;
  // ---- his face (front views)
  const lookL = { lookX: -0.6, lookY: 0.45 };
  let f = { ...FACES.calm, lookX: 0, lookY: 0.4, mouth: 'grin', mouthOpen: 0.15 };
  if (!neg) {
    f = lerpFace(f, { ...FACES.confused, ...lookL, mouth: 'flat' }, r(c.its - 0.1, c.its + 0.15));
    f = lerpFace(f, { ...FACES.annoyed, ...lookL, blink: 0.35, mouth: 'flat' }, r(c.broken, c.broken + 0.2));
    f = lerpFace(f, { ...FACES.nervous, lookX: -0.2, lookY: 0.4, mouth: 'grimace', eyeOpen: 1.05, browTilt: 0.8, squeeze: 0.25 }, r(c.strain, c.strain + 0.15));
    f = lerpFace(f, { ...FACES.calm, lookX: 0.1, lookY: 0.3, eyeOpen: 1.2, mouth: 'o', mouthOpen: 0.4, browY: 0.9 }, r(c.page_in, c.page_in + 0.25));
    f = lerpFace(f, { ...FACES.grin, ...lookL, browY: 0.9, browTilt: -0.2 }, r(c.lift_left, c.lift_left + 0.25));
  }
  S.face = f;
  S.sweat = neg ? 0 : pk(c.strain, c.push + 0.6, 0.15, 0.25);
  S.shake = neg ? 0 : pk(c.shake, c.shake + 0.5, 0.05, 0.15);
  return S;
}

// ---------------------------------------------------------------- the hands from a camera
function lhHands(V, S, t, tt) {
  const GR = lhGeo(t, 0), GL = lhGeo(t, S.trem);
  const shk = S.shake * 1.6 * Math.sin(t * 38);
  const tipL = fv.add(S.tipL, [shk, 0, 0]);
  const XR = lhXf(1, S.tipR, { head: S.leanR, G: GR }), XL = lhXf(-1, tipL, { head: S.leanL, G: GL, pitch: 0.25 * S.liftL });
  return { R: { G: GR, X: XR, P2: tpProj(V, XR) }, L: { G: GL, X: XL, P2: tpProj(V, XL) } };
}
function lhHandsDraw(V, H2, o = {}) {
  screenSpace();
  const order = tbDepth(V, H2.L.X.wrist) > tbDepth(V, H2.R.X.wrist) ? ['L', 'R'] : ['R', 'L'];
  for (const sd of order) actor(() => tpDrawHand(ctx, H2[sd].P2, H2[sd].G, {}));
  gctx.save(); gctx.globalCompositeOperation = 'destination-out';
  for (const sd of order) tpDrawHand(gctx, H2[sd].P2, H2[sd].G, {});
  gctx.restore();
}
// the ghost of his right hand on its way over the line (u 0 .. 1: side +1 -> -1, wrist from the right's to the left's)
function lhGhost(V, S, H2, t) {
  if (S.ghost <= 0.01) return;
  const u = S.ghostU, side = Math.cos(u * Math.PI);
  const tip = fv.add(fv.mul(S.tipR, 1 - u), fv.mul(S.tipL, u));
  const lift = [0, 3.5 * Math.sin(u * Math.PI), -2.5 * Math.sin(u * Math.PI)];
  const X = lhXf(side >= 0 ? 1 : -1, fv.add(tip, lift), { G: H2.R.G });
  // squash it about the line as it turns over (side: 1 .. 0 .. -1)
  const Xs = { ...X, toW: (p) => X.toW([p[0] * Math.max(0.06, Math.abs(side)), p[1], p[2]]) };
  const P2 = tpProj(V, Xs);
  screenSpace();
  ctx.save(); ctx.globalAlpha = 0.55 * S.ghost;
  paint(() => fkDraw(ctx, P2.ph, H2.R.G, { noArm: true }));
  ctx.restore();
  const hullF = fkHull(fkPalmPts().map((p) => P2.ph(p)).concat([P2.ph(fkTip(H2.R.G, 'I', 0)), P2.ph([0, 0, 0])]).map((q) => [q[0], q[1]]));
  paint(() => { ctx.beginPath(); hullF.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); ctx.fillStyle = rgba('#BFEFFF', 0.28 * S.ghost); ctx.fill(); });
  // a glowing rim round it, so it reads as a ghost copy
  const hull = fkHull(fkPalmPts().map((p) => P2.ph(p)).concat([P2.ph(fkTip(H2.R.G, 'I', 0)), P2.ph([0, 0, 0])]).map((q) => [q[0], q[1]]));
  paint(() => { poly(ctx, hull, 7, rgba('#DFF8FF', 0.85 * S.ghost), true); });
  gctx.save(); poly(gctx, hull, 18, rgba('#9FEFFF', 0.4 * S.ghost), true); gctx.restore();
  const q = P2.ph(fkTip(H2.R.G, 'I', 0.3));
  softDot(gctx, q[0], q[1], 70, '#BFEFFF', 0.45 * S.ghost);
  return q;
}
// the hiker at the table (two-beats' tbHero): sitting, no arms (his upper arms are drawn to the 3D elbows)
const LH_RU = 0.28;                          // cm per rig unit
function lhHero(V, t, S) {
  const pose = JSON.parse(JSON.stringify(POSES.sit)); pose.lean = 0.0;
  const oY = -24 - 34 * LH_RU;
  const q = fpP(V, [0, oY, TB.heroZ]), z = q[2] * LH_RU;
  const cam = fp2D(q[0], q[1], z);
  const st = { x: 0, y: 0, s: 1, pose, face: S.face, noArms: true, noLegs: true, headRot: S.hrot || 0, headDY: 0, headDX: 0 };
  const rr = charLayer(cam, st, t, { pal: PAL, ambient: 0.03 });
  gctx.save(); gctx.setTransform(1, 0, 0, 1, 0, 0); gctx.globalCompositeOperation = 'destination-out'; gctx.drawImage(layerC, 0, 0, W / 2, H / 2); gctx.restore();
  screenSpace();
  const head = toScreen(cam, rr.head[0], rr.head[1]);
  if (S.sweat > 0.02) sweatDrop(ctx, head[0] + 70 * z, head[1] - 40 * z, 1.4 * z, S.sweat);
  return { r: rr, st, cam, z, head, shR: toScreen(cam, rr.shL[0], rr.shL[1]), shL: toScreen(cam, rr.shR[0], rr.shR[1]) };
}
function lhUpperArms(V, hero, H2) {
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
// the firefly at its world point (screen space); returns its screen point and scale
function lhFirefly(V, S, t, o = {}) {
  const F = S.ff, P = fv.add(o.front ? [-17, 52, 36] : F.pos, [0, -26 * F.fall, 6 * F.fall]);
  const q = fpP(V, P);
  if (q[3] < 4) return null;
  const s = Math.min(0.85, q[2] * 0.03 * (o.s || 1));
  screenSpace();
  // its own knotted trail when it tries two at once
  if (F.knot > 0.01) {
    const Kp = [];
    for (let i = 0; i <= 40; i++) { const u = i / 40 * F.knot, a = u * Math.PI * 5; Kp.push([q[0] + Math.sin(a) * 120 * s * (1 - 0.3 * u) + Math.sin(a * 0.5) * 60 * s, q[1] + 90 * s - Math.cos(a * 1.5) * 70 * s - u * 30 * s]); }
    paint(() => { poly(ctx, Kp, 9 * s * 4, rgba(FF.GLOW, 0.85)); poly(ctx, Kp, 3 * s * 4, rgba('#FFFFFF', 0.9)); });
    gctx.save(); poly(gctx, Kp, 26 * s * 4, rgba(FF.GLOW, 0.5)); gctx.restore();
  }
  const face = typeof F.face === 'string' ? ffFace(F.face) : F.face;
  const spin = F.knot > 0.01 && F.knot < 0.99 ? Math.sin(F.knot * Math.PI * 4) * 0.9 : 0;
  const bowA = F.bow * 0.55;
  ffBug(q[0], q[1], s, t, { face, look: F.look, tilt: F.tilt + spin + bowA, lit: F.lit, seed: 3 });
  if (F.dazed > 0.01) {
    for (let i = 0; i < 3; i++) { const a = t * 5 + (i / 3) * Math.PI * 2; paint(() => starShape(ctx, q[0] + Math.cos(a) * 90 * s, q[1] - 120 * s + Math.sin(a) * 26 * s, 16 * s * 3, '#FFE14A')); }
  }
  if (F.beret > 0.01) lhBeret(q[0] + 10 * s, q[1] - 95 * s, 20 * s, F.beret, -0.3 + bowA, '#2A2440');
  if (F.mona > 0.01) lhMona(q[0] - 40 * s, q[1] + 210 * s, 230 * s, 0.08 - bowA * 0.3, F.mona);
  if (F.huh > 0.01) bigWord('?!', q[0] + 120 * s, q[1] - 150 * s, Math.max(60, 150 * s), '#FFD447', F.huh, 0.15);
  return { x: q[0], y: q[1], s };
}
function starShape(c, x, y, r, col) {
  c.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i / 10) * Math.PI * 2, rr = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  c.closePath(); c.fillStyle = col; c.fill();
}

// the whole camp from a camera. view: 'pov' (through his eyes: no hero, his sleeves from the bottom), 'front' (him at the
// table, from across it), 'near' (the hands only, from any angle)
function lhWorld(V, S, t, tt, view, o = {}) {
  tbBack(V, t, { soft: 1 });
  tbFire(V, t);
  const R = { hero: null };
  if (view === 'front') R.hero = lhHero(V, t, S);
  tbTable(V);
  const H2 = lhHands(V, S, t, tt);
  R.H2 = H2;
  R.noHands = !!o.noHands;
  const items = [];
  items.push({ z: tbDepth(V, TB.lantern), fn: () => tbLantern(V, TB.lantern, t) });
  items.push({ z: tbDepth(V, TB.kettle), fn: () => { tbStove(V, TB.kettle, t); } });
  items.push({ z: tbDepth(V, TB.mug) - 0.01, fn: () => { tbMug(V, TB.mug, t, { fill: 0.8, steam: 0.4 }); } });
  items.sort((a, b) => b.z - a.z);
  for (const it of items) it.fn();
  // the firefly is beyond the letters in his view, between him and the camera in the front view
  if (view !== 'front' && !o.noFF) R.ff = lhFirefly(V, S, t);
  // the trails (his view only: from the front they would read mirrored), then the mirror line, then the hands
  R.trails = {};
  if (view !== 'front') for (const tr of S.trails) { const q = lhTrail(V, tr.s, tt, tr.a * (o.trailA === undefined ? 1 : o.trailA), { w: 1 + 0.35 * S.flare }); if (q) R.trails[tr.s.id] = q; }
  if (view !== 'front' && S.stencil > 0.01) { R.stR = lhStencil(V, 'R', 'b', S.stencil, LH_COL.R, t, S.stencilFlash); R.stL = lhStencil(V, 'L', 'b', S.stencil, LH_COL.L, t, S.stencilFlash); }
  R.line = o.noHands ? null : lhMirrorLine(V, t, { k: S.line, glow: S.lineFlare, red: S.lineRed, crack: S.crackT });
  if (view !== 'front' && S.arrows > 0.01) lhMirrorArrows(V, S.arrows, t);
  if (view === 'pov') { screenSpace(); tpPovUpper(V, { L: H2.L.X, R: H2.R.X }); }
  if (R.hero && !o.noHands) lhUpperArms(V, R.hero, H2);
  if (!o.noHands) lhHandsDraw(V, H2);
  R.ghostTip = lhGhost(V, S, H2, t);
  if (view !== 'front' && S.stickR > 0.01) {
    // the back of each hand (between the knuckles and the wrist), and a sticker on it: b on the right; a copy jumps
    // over the mirror line, turning over as it crosses, and lands on the left hand as a d
    const in_ = (q) => [q[0] + (540 - q[0]) * 0.25, q[1] - 0.35 * q[2] * 2.9];      // on the knuckles, a touch inward
    const bR = in_(H2.R.P2.ph([2.0, 7.4, -1.9])), bL = in_(H2.L.P2.ph([2.0, 7.4, -1.9])), rr = clamp(H2.R.P2.ph([2.0, 7.4, -1.9])[2] * 2.9, 54, 60);
    lhSticker(bR[0], bR[1], rr, LH_COL.R, 'b', 1, S.stickR, -0.05);
    const u = S.stickU;
    if (u > 0.001 && S.stickLand < 0.99) {
      const x = lerp(bR[0], bL[0], u), y = lerp(bR[1], bL[1], u) - 420 * Math.sin(Math.PI * u);
      lhSticker(x, y, rr * (1 + 0.25 * Math.sin(Math.PI * u)), mixH(LH_COL.R, LH_COL.L, S.stickFlip), 'b', Math.cos(Math.PI * S.stickFlip), 1, 0.05);
    }
    if (S.stickLand > 0.01) lhSticker(bL[0], bL[1], rr, LH_COL.L, 'b', -1, S.stickLand, 0.05);
    R.stickL = bL;
  }
  if (view !== 'front' && S.arc > 0.01) {
    const a0 = H2.R.P2.ph(fkTip(H2.R.G, 'I', 0)), b0 = H2.L.P2.ph(fkTip(H2.L.G, 'I', 0));
    ctx.save(); ctx.globalAlpha = clamp(S.arc); lhArc([a0[0], a0[1] - 40], [b0[0], b0[1] - 40], 170, S.arcK, '#DFF8FF'); ctx.restore();
  }
  // the light caps on the fingertips
  for (const sd of ['R', 'L']) {
    const q = H2[sd].P2.ph(fkTip(H2[sd].G, 'I', 0.2));
    R['cap' + sd] = q;
    if (!o.noHands) lhCap(q[0], q[1], q[2], LH_COL[sd], 1);
  }
  if (view === 'front' && !o.noFF) R.ff = lhFirefly(V, S, t, { front: true, s: 1.6 });
  return R;
}

// ---------------------------------------------------------------- cameras ([t, eye xyz, look-at xyz, focal px, roll])
const LH_HOOKCAM = [0, 0, 46, 70, 0, 27.5, 20, 1080, 0];          // frame 0: his two hands up, through his eyes, close
function lhCamOf(id, lt, D) {
  const K = (keys) => fpKeys(lt, keys.map((k) => k.slice()));
  switch (id) {
    case 'hook': return K([[0, ...LH_HOOKCAM.slice(1)], [D, 0, 46, 69, 0, 27.5, 20, 1120, 0]]);
    case 'hookb': return K([[0, 3, 55, 78, 0, 27, 22, 900, 0], [D, 2, 54, 77, 0, 27, 22, 940, 0]]);
    case 'answer': return K([[0, -6, 44, 62, -9, 27, 26, 1350, 0], [D, -6.4, 44, 61, -9.4, 27, 26, 1420, 0]]);
    case 'broken': return K([[0, 0, 40, -62, 0, 33, 40, 1250, 0], [D, 0, 40, -60, 0, 33, 40, 1300, 0]]);
    case 'mirror': return K([[0, 0, 47, 74, 0, 28, 20, 980, 0], [D, 0, 47, 73, 0, 28, 20, 1010, 0]]);
    case 'onemove': return K([[0, 0, 70, 76, 0, 26, 20, 820, 0], [D, 0, 68, 75, 0, 26, 20, 860, 0]]);
    case 'onemoveb': return K([[0, 3, 44, 66, 0, 28, 24, 1180, 0], [D, 2.6, 44, 65, 0, 28, 24, 1230, 0]]);
    case 'flipped': return K([[0, -1.0, 37, 79, 0, 13.0, 22, 790, 0], [D, 0.6, 37, 78, 0, 13.0, 22, 805, 0]]);
    case 'retest': return K([[0, -1.2, 36.5, 66, -1.2, 29, 26, 1060, 0], [D, -1.4, 36.5, 65, -1.2, 29, 26, 1110, 0]]);
    case 'jammed': return K([[0, 4, 46, -22, 0, 45, 58, 1260, 0], [D, 4, 46, -21, 0, 45, 58, 1310, 0]]);
    case 'hates': return K([[0, 0, 47, 74, 0, 28, 20, 1000, 0], [D, 0, 47, 72, 0, 28, 20, 1060, 0]]);
    case 'hatesb': return K([[0, 1, 42, 64, 0, 30, 24, 1150, 0], [D, 1, 42, 63, 0, 30, 24, 1190, 0]]);
    case 'leo': return K([[0, -4, 40, -58, 0, 34, 40, 1200, 0], [D, -4, 40, -56, 0, 34, 40, 1240, 0]]);
    case 'leob': return K([[0, -2, 40, -50, 0, 34, 40, 1300, 0], [D, -2, 40, -48, 0, 34, 40, 1400, 0]]);
    case 'back': return K([[0, -2, 40, -50, 0, 34, 40, 1400, 0], [D, -2, 40, -49, 0, 34, 40, 1430, 0]]);
    case 'button': return K([[0, 6, 42, -60, 0, 36, 40, 1250, 0], [D, 6, 42, -58, 0, 36, 40, 1290, 0]]);
    case 'buttonb': return K([[0, -2.5, 38.5, 58, -5.5, 32.2, 38, 2300, 0], [D, -2.7, 38.5, 57.5, -5.5, 32.3, 38, 2420, 0]]);
    default: return K([[0, ...LH_HOOKCAM.slice(1)]]);
  }
}
const LH_VIEW = { hook: 'pov', hookb: 'pov', answer: 'pov', broken: 'front', mirror: 'pov', onemove: 'pov', onemoveb: 'pov',
  flipped: 'pov', retest: 'pov', jammed: 'front', hates: 'pov', hatesb: 'pov', leo: 'front', leob: 'front', back: 'front',
  button: 'front', buttonb: 'pov', loop: 'pov' };

// ---------------------------------------------------------------- labels (screen space)
function lhTag(txt, k, at, col, dx, dy, size = 54) {
  if (k <= 0.01 || !at) return;
  ctx.save(); ctx.font = `900 ${size}px Montserrat`; const w = ctx.measureText(txt).width + size * 0.9 + 24; ctx.restore();
  const y = clamp(at[1] + dy, 470, 1560), xr = y + size * 0.75 > 1000 ? 860 : 970;
  const x = clamp(at[0] + dx, 110 + w / 2, xr - w / 2);
  s7Tag(txt, x, y, k, col, [at[0], at[1]], size);
}
function lhLetterWord(txt, x, y, size, col, k) {
  // a big letter label in the trail's own colour (Montserrat, lowercase: b and d must look like b and d)
  if (k <= 0.01) return;
  const s = E.outBack(clamp(k), 2.4);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(x, y); ctx.scale(s, s);
  ctx.font = `900 ${size}px Montserrat`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.lineWidth = size * 0.16; ctx.strokeStyle = '#141428'; ctx.strokeText(txt, 0, 0);
  ctx.fillStyle = col; ctx.fillText(txt, 0, 0);
  ctx.restore();
}
function lhLabels(R, S, t, tt, id) {
  screenSpace();
  const c = cu();
  // frame 0 (and the loop): the dare
  if (S.dare > 0.01 && ['hook', 'loop'].includes(id)) {
    bigWord('DRAW A b', 540, 500, 132, '#FFFFFF', S.dare, -0.04);
    bigWord('BOTH FINGERS', 540, 615, 84, '#FFD447', S.dare, -0.04);
  }
  const s1R = R.trails.s1R, s1L = R.trails.s1L;
  if (S.tagB > 0.01 && s1R && ['hookb', 'answer'].includes(id)) lhLetterWord('b', clamp(s1R.mid[0] + 150, 150, 930), clamp(s1R.mid[1] - 230, 480, 1000), 150, LH_COL.R, S.tagB);
  if (S.tagD > 0.01 && s1L && ['hookb', 'answer'].includes(id)) lhLetterWord('d', clamp(s1L.mid[0] - 150, 150, 930), clamp(s1L.mid[1] - 230, 480, 1000), 150, LH_COL.L, S.tagD);
  if (S.ringD > 0.01 && s1L && id === 'answer') {
    const P = s1L.pts, cx = P.reduce((a, p) => a + p[0], 0) / P.length, cy = P.reduce((a, p) => a + p[1], 0) / P.length;
    s7Ring(cx, cy, 220, S.ringD, LH_COL.bad, t);
    s7Burst(clamp(cx + 80, 300, 780), clamp(cy - 330, 520, 900), 0.7, S.ringD, 'd?!', LH_COL.L, -0.1, 120);
  }
  if (S.mirrorTag > 0.01 && R.line && id === 'mirror') lhTag('MIRROR', S.mirrorTag, R.line.top, '#E9F6FF', 0, -120, 64);
  if (S.flipTag > 0.01 && id === 'flipped') {
    const q = R.capL;
    const q2 = R.stickL || q;
    lhTag('FLIPPED', S.flipTag, [Math.max(q2[0], 330), q2[1]], LH_COL.L, 20, -260, 64);
  }
  if (S.realTag > 0.01 && id === 'retest') {
    lhLetterWord('b', clamp(R.capR[0] + 40, 150, 930), 560, 140, LH_COL.R, S.realTag);
    lhLetterWord('b?', clamp(R.capL[0] - 40, 150, 930), 560, 140, LH_COL.L, S.realTag);
  }
  if (S.stuck > 0.01 && id === 'retest') { s7Ring(R.capL[0], R.capL[1], 80, S.stuck, LH_COL.bad, t); lhTag('STUCK!', S.stuck, R.capL, LH_COL.bad, -120, -190, 58); }
  if (S.crackB > 0.01 && R.line && id === 'hatesb') s7Burst(clamp(R.line.mid[0] + 60, 300, 780), clamp(R.line.mid[1] - 300, 520, 900), 0.9, S.crackB, 'CRACK!', '#FFFFFF', -0.1, 110);
}

// ---------------------------------------------------------------- the notebook page in the front views
function lhPageDraw(S, t, id, R) {
  const c = cu();
  if (S.page <= 0.01) return null;
  const big = id === 'leob' || id === 'back';
  const x = big ? 540 : 735, y = big ? 860 : 1010, s = big ? 0.98 : 0.5, rot = big ? 0.03 : 0.07 + 0.02 * Math.sin(t * 1.3);
  const lift = (1 - E.outCubic(clamp(S.page))) * 600;
  const P = lhPage(x, y + lift, s, rot, t, { k: clamp(S.page * 1.4), write: S.write, sketch: 1 });
  if (P && P.pen && S.write > 0.001 && S.write < 0.999) lhQuill(P.pen[0], P.pen[1], 0.8 * s, -0.2, t);
  return P;
}

// ---------------------------------------------------------------- every shot
function lhShot(lt, t, shot) {
  const D = shot.end - shot.start, view = LH_VIEW[shot.id] || 'pov', id = shot.id, c = cu();
  const V = lhCamOf(id, lt, D), S = lhS(t);
  const R = lhWorld(V, S, t, t, view, { noHands: id === 'jammed' });
  // the move-card (his view, from his head at the top of the frame)
  if (S.card > 0.01 && ['onemove', 'onemoveb'].includes(id)) {
    const L = R.capL, Rr = R.capR, y0 = lerp(-200, 560, S.cardDrop), sp = S.cardSplit;
    const xA = lerp(540, Rr[0], sp * (1 - S.cardLand) + S.cardLand), xB = lerp(540, L[0], sp * (1 - S.cardLand) + S.cardLand);
    const y = lerp(y0, Math.min(Rr[1], L[1]) - 40, S.cardLand), sc = lerp(0.95, 0.25, S.cardLand);
    if (sp > 0.01) lhCard(xB, y, sc, lerp(1, -1, S.cardFlip), LH_COL.L, S.card, S.cardLand < 0.3 ? (S.cardFlip > 0.5 ? 'FLIPPED' : 'ONE MOVE') : '');
    lhCard(xA, y, sc, 1, sp > 0.01 ? LH_COL.R : '#FFD447', S.card, S.cardLand < 0.3 ? 'ONE MOVE' : '');
  }
  if (S.landFlash > 0.01 && ['onemoveb'].includes(id)) { for (const q of [R.capL, R.capR]) softDot(gctx, q[0], q[1], 110, '#FFFFFF', 0.45 * S.landFlash); }
  if (['leo', 'leob', 'back'].includes(id)) {
    const P = lhPageDraw(S, t, id, R);
    if (P && S.leoTag > 0.01 && id === 'leo') lhTag('LEONARDO DA VINCI', S.leoTag, [735, 1010 - P.h * 0.45], '#FFD447', -120, -120, 50);
    if (P && S.leftyTag > 0.01 && id === 'leob') lhTag('LEONARDO = LEFTY', S.leftyTag, [540 + 167, 860 - 216], LH_COL.L, -80, -150, 54);
    if (S.stamp > 0.01 && id === 'back') lhStamp('BACKWARDS', 540, 900, 118, LH_COL.bad, S.stampK, S.unflip, -0.07);
  }
  // the button: his left pointer finger becomes Leonardo
  if (S.beret > 0.01) {
    const q = R.capL, k = q[2];
    lhHair(q[0], q[1] + 0.2 * k, 2.0 * k, S.beret);
    lhBeard(q[0], q[1] + 2.0 * k, 2.3 * k, S.beret, t);
    lhFingerFace(q[0], q[1] + 1.15 * k, k, S.beret, t, [0.3, 0.2]);
    lhBeret(q[0] + 0.1 * k, q[1] - 0.15 * k, k * 0.62, S.beret, -0.28, '#2A2440');
  }
  lhLabels(R, S, t, t, id);
  let focus = R.capL ? [clamp((R.capL[0] + R.capR[0]) / 2, 240, 840), clamp((R.capL[1] + R.capR[1]) / 2, 480, 1100)] : [540, 800];
  if (R.hero && ['broken', 'jammed', 'button'].includes(id)) focus = [clamp(R.hero.head[0], 260, 820), clamp(R.hero.head[1], 480, 1080)];
  if (id === 'mirror' && R.line) focus = R.line.mid;
  if (id === 'back') focus = [540, 900];
  if (id === 'buttonb' || id === 'flipped') focus = [clamp(R.capL[0], 240, 840), clamp(R.capL[1], 480, 1100)];
  return { glow: 0.85, focus };
}
for (const id of ['hook', 'hookb', 'answer', 'broken', 'mirror', 'onemove', 'onemoveb', 'flipped', 'retest', 'jammed', 'hates',
  'hatesb', 'leo', 'leob', 'back', 'button', 'buttonb']) SC[id] = lhShot;
SC.loop = (lt, t, shot) => {
  // frame 1 again: the hook's state at negative time (t - end), through the hook's frame-0 camera
  const c = cu(), tt = t - c.end, V = fpKeys(0, [LH_HOOKCAM.slice()]), S = lhS(tt);
  const R = lhWorld(V, S, t, tt, 'pov');
  lhLabels(R, S, t, tt, 'loop');
  return { glow: 0.85, focus: [clamp((R.capL[0] + R.capR[0]) / 2, 240, 840), clamp((R.capL[1] + R.capR[1]) / 2, 480, 1100)] };
};

// ---------------------------------------------------------------- the cover: the two letters, d and b, the dare
SC.cover = (lt, t) => {
  const c = cu(), tt = c.result + 0.3, V = fpKeys(0, [[0, 0, 50, 76, 0, 27.5, 22, 1000, 0]]), S = lhS(tt);
  const R = lhWorld(V, S, tt, tt, 'pov');
  screenSpace();
  bigWord('DRAW A b', 540, 470, 150, '#FFFFFF', 1, -0.04);
  bigWord('WITH BOTH HANDS', 540, 640, 92, '#FFD447', 1, -0.04);
  const s1L = R.trails.s1L;
  if (s1L) { const P = s1L.pts, cx = P.reduce((a, p) => a + p[0], 0) / P.length, cy = P.reduce((a, p) => a + p[1], 0) / P.length; s7Ring(cx, cy, 200, 1, LH_COL.bad, 0); }
  return { glow: 0.85, noCaptions: true };
};

function initScenes2() { initTb(); }
