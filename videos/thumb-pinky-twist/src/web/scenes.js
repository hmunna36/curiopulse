// Can Your Thumb Touch Your Pinky Without TWISTING? 👍 — the shots. Each SC.<id>(lt, t, shot) draws one frame (lt =
// seconds inside the shot, t = seconds in the video) and returns post options for main.js:
//   {glow, push: {k, cx, cy}, blur, zblur, focus, noCaptions, ...}
// Every beat comes from a cue: cu().name (timeline.json), never a typed-in time.
// Worlds: camp.js (the campsite at night), fist3d.js + bwhand.js + s7_world.js (the 3D hand, its glass), pb_world.js (the
// picnic table, the hero beside it, the raccoon: here the hand doctor in a white coat and head mirror), tw_world.js (the
// thumb that turns, its nail with a doodle face, the key, the dial, the saddle, the marshmallow, the score's badges).
// The whole Short is ONE state over time (`twS(tt)`, valid at negative time for the loop): every shot draws from it.
'use strict';

const cu = () => TLd.cues;
const shOf = (id) => TLd.shots.find((s) => s.id === id) || { id, start: 1e9, end: 1e9 };   // the cover has no shots

// ---------------------------------------------------------------- the light of each place (reference/visual.md "The light")
const TW_LIGHT = { ...LIGHTS.lanterns, rim: [1.0, 0.68, 0.38], rimFrom: [0.85, -0.35], rimAmt: 1.15, pool: 0.45 };
const TW_INSIDE = { ...LIGHTS.lanterns, rim: [0.6, 0.9, 1.0], rimFrom: [0.8, -0.4], rimAmt: 1.0, pool: 0.4 };
setLights({ hook: TW_LIGHT, hookb: TW_LIGHT, answer: TW_LIGHT, twist: TW_LIGHT, key: TW_LIGHT, again: TW_LIGHT,
  againb: TW_LIGHT, saddle: TW_INSIDE, swing: TW_INSIDE, turn: TW_INSIDE, payoff: TW_LIGHT, side: TW_LIGHT,
  score: TW_LIGHT, tip: TW_LIGHT, six: TW_LIGHT, ten: TW_LIGHT, button: TW_LIGHT, cover: TW_LIGHT });

function twBlink(tt, w = 0.45) { const u = ((tt * loopW(w) / (Math.PI * 2) + 0.3) % 1 + 1) % 1; return u < 0.03 ? Math.sin(u / 0.03 * Math.PI) : 0; }
// piecewise keys [[t, v, ease?], ...], eased in and out between keys
function twKeys(tt, keys, e = E.inOutSine) {
  if (tt <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (tt < keys[i][0]) { const a = keys[i - 1], b = keys[i]; return lerp(a[1], b[1], (b[2] || e)(inv(a[0], b[0], tt))); }
  return keys[keys.length - 1][1];
}
const twBack = (x) => E.outBack(clamp(x), 1.6);

// ---------------------------------------------------------------- the hand's poses
const TW0 = { s: 0.34, curl: 0.34 };   // frame 0 (and the loop's last frame): the thumb on its way across, the pinky meeting it
const TW_LEAN0 = { I: -0.07, M: 0.0, R: 0.05, L: 0.13 };

// ---------------------------------------------------------------- the state at time tt
// tt = video seconds; negative = the Short's last frames (the loop), which run into frame 1
function twS(tt) {
  const c = cu(), S = {}, st = (id) => shOf(id).start;
  const r = (a, b, e = E.inOutSine) => (tt < 0 ? 0 : ramp(tt, a, b, e));
  const pk = (a, b, i = 0.08, o = 0.12) => (tt < 0 ? 0 : popK(tt, a, b, i, o));
  const end = c.end, back = tt < 0 ? 0 : r(end - 0.8, end - 0.1, E.inOutSine);
  // ---- the thumb's travel s: across in the hook; out on "bend"; across rolling on TWISTS; out and CLICK on the key;
  // slowly across ("Try it slower"); out in the glass and across on "Swing across"; out and across again as the saddle
  // turns it; out, LOCKED, across sideways into the marshmallow; on the pinky's tip; back a little for the score; the 10
  const sKeys = [
    [0, TW0.s], [c.touch0, 1],
    [c.bend - 0.08, 1], [c.bend_end + 0.16, 0.16],
    [c.twistk, 0.16], [c.twistk + 0.44, 1, twBack],
    [st('key') + 0.04, 1], [c.key - 0.04, 0.3], [c.click, 1, twBack],
    [c.slow0, 1], [c.slow0 + 0.36, 0.06], [c.roll - 0.02, 1, (x) => E.inOutSine(x)],
    [c.glass + 0.12, 1], [c.glass + 0.6, 0.12],
    [c.swingk, 0.12], [c.across_end, 1],
    [st('turn') + 0.02, 1], [c.turnk - 0.12, 0.18], [c.turnk + 0.4, 1, twBack],
    [st('payoff') + 0.02, 1], [c.lock - 0.1, 0.1],
    [c.twist_end - 0.05, 0.1], [c.pinch, 0.86, (x) => E.inOutCubic(x)], [c.pinch_end, 0.93, (x) => x], [c.squish, 0.93], [c.squish + 0.12, 1],
    [st('tip') + 0.02, 1], [st('tip') + 0.04, 0.3], [c.tip, 1, twBack],
    [st('ten') + 0.02, 1], [st('ten') + 0.4, 0.84],
    [c.eager, 0.84], [c.here, 0.96], [c.go + 0.05, 0.96], [end - 0.08, TW0.s, (x) => E.inOutSine(x)],
  ];
  let s = tt < 0 ? TW0.s : twKeys(tt, sKeys);
  // the dive toward the 10 on "here" (eager), back up on "Go"
  const dive = 0.3 * pk(c.here - 0.12, c.go + 0.05, 0.3, 0.3);
  // the roll: natural (follows s), except while it is LOCKED (the payoff), when it strains against the strap
  const locked = tt >= 0 && tt >= c.lock && tt < st('score');
  let phi;
  if (locked) phi = 0.03 * Math.sin(tt * 31) * r(c.pinch, c.pinch + 0.2);
  // ---- the pinky: straight-ish at rest, meeting the thumb as it comes (curl), straighter for the score's badges
  let curl = tt < 0 ? TW0.curl : clamp(0.18 + 0.82 * E.inOutSine(clamp((s - 0.1) / 0.85)));
  if (tt >= 0 && tt >= st('ten') - 0.02 && tt < c.go + 0.1) curl = Math.min(curl, lerp(1, 0.45, r(st('ten'), st('ten') + 0.4)));
  if (tt >= 0 && tt >= c.go + 0.1) curl = Math.min(curl, lerp(0.45, TW0.curl, r(c.go + 0.1, end - 0.1)));
  if (locked) curl = Math.min(curl, 0.55);                       // the pinky waits, the marshmallow on its tip
  // the fingers
  const trem = tt < 0 ? 0.05 : 0.06 + 0.5 * r(c.slow0 + 0.4, c.slow0 + 0.6) * (1 - r(c.roll, c.roll + 0.2)) + 0.55 * pk(c.pinch, c.squish, 0.15, 0.05);
  const b = { I: TW_STRAIGHT, M: TW_STRAIGHT, R: s7Mix(TW_STRAIGHT, [0.2, 0.22, 0.1], curl), L: s7Mix(TW_STRAIGHT, TW_MEET, curl) };
  const lean = { ...TW_LEAN0, L: lerp(TW_LEAN0.L, -0.3, curl), R: lerp(TW_LEAN0.R, -0.04, curl) };
  S.s = s; S.dive = dive; S.phi = phi; S.b = b; S.flean = lean; S.trem = trem; S.curl = curl; S.locked = locked;
  // ---- the nail's face (the running device): calm on its way (frame 0) -> caught staring at us on "DON'T" -> a grin on
  // "Too late" ... strains on the slow try, spins dizzy on "turns" ... offended at "Six" -> eager for the 10, nods "Go"
  const F = TW_FACES;
  let m = { ...F.calm }, look = 'pinky', lookW = 1, spin = 0, nod = 0;
  if (tt >= 0) {
    const ph = (k) => r(k, k + 0.16);
    m = twMix(m, F.proud, ph(c.touch0 - 0.1));
    m = twMix(m, F.stare, ph(c.stare - 0.04)); if (tt >= c.stare) look = null;
    m = twMix(m, F.caught, ph(c.turn0)); if (tt >= c.turn0 && tt < c.too) { look = 'side'; }
    m = twMix(m, F.grin, ph(c.grin - 0.05)); if (tt >= c.grin) look = null;
    m = twMix(m, F.determined, ph(c.bend - 0.05)); if (tt >= c.bend - 0.05) look = 'pinky';
    m = twMix(m, F.stare, ph(c.twistk + 0.05)); if (tt >= c.twistk + 0.05) look = null;
    m = twMix(m, F.proud, ph(c.twists_end));
    m = twMix(m, F.determined, ph(st('key')));
    m = twMix(m, F.wink, ph(c.click)); if (tt >= c.click) look = null;
    m = twMix(m, F.strain, ph(c.slow0 + 0.3));
    m = twMix(m, F.caught, ph(c.roll)); if (tt >= c.roll) look = null;
    if (tt >= c.turns2 && tt < st('saddle')) { m = twMix(m, F.dizzy, ph(c.turns2)); spin = -Math.PI * 2 * E.inOutCubic(inv(c.turns2, c.turns2_end, tt)); }
    m = twMix(m, F.calm, ph(st('saddle') + 0.3)); if (tt >= st('saddle')) look = 'pinky';
    m = twMix(m, F.stare, ph(c.turnk)); if (tt >= c.turnk) look = null;
    m = twMix(m, F.determined, ph(c.lock + 0.1)); if (tt >= c.lock) look = 'pinky';
    m = twMix(m, F.strain, ph(c.pinch));
    m = twMix(m, F.caught, ph(c.squish - 0.05)); if (tt >= c.squish) look = 'rac';
    m = twMix(m, F.proud, ph(c.tip)); if (tt >= st('tip')) look = 'pinky'; if (tt >= c.tip + 0.2) look = null;
    m = twMix(m, F.offended, ph(st('ten') - 0.05)); if (tt >= st('ten')) look = null;
    m = twMix(m, F.stare, ph(c.dots + 0.1)); if (tt >= c.dots + 0.1) look = 'ten';
    m = twMix(m, F.eager, ph(c.eager)); if (tt >= c.eager) look = 'ten';
    nod = Math.sin(Math.PI * clamp(inv(c.nod, c.nod + 0.3, tt))) * (tt >= c.nod ? 1 : 0);
    m = twMix(m, F.calm, back); if (back > 0.5) look = 'pinky';
  }
  m.blink = Math.max(m.blink || 0, twBlink(tt + 1.3, 0.55));
  S.mood = m; S.look = look; S.lookW = lookW; S.spin = spin; S.nod = nod;
  // ---- the glass (inside: the bones, the saddle, the stripe)
  S.glass = r(c.glass, c.glass + 0.3) * (1 - r(st('payoff') - 0.1, st('payoff') + 0.05));
  S.bones = r(c.glass + 0.15, c.glass + 0.45) * (S.glass > 0.01 ? 1 : 0);
  S.saddle = tt >= 0 ? (tt >= c.sad - 0.02 ? 1 : 0) * clamp((tt - c.sad + 0.02) / 0.28) * (S.glass > 0.01 ? 1 : 0) : 0;
  S.stripe = r(c.swingk - 0.3, c.swingk) * (S.glass > 0.01 ? 1 : 0);
  S.rock = 0.12 * Math.sin(Math.PI * clamp(inv(c.turnk - 0.1, c.turnk + 0.5, tt))) * (tt >= 0 ? 1 : 0);
  S.sadArrows = pk(c.turnk - 0.05, st('payoff') - 0.05, 0.4, 0.1);
  S.sadTag = pk(c.sad + 0.1, st('swing') - 0.05, 0.12, 0.1);
  // ---- labels, rings, the curl arrow, the key, the dial
  S.pinkyTag = (tt < 0 ? 1 : popK(tt, -1, st('hookb') - 0.03, 0.01, 0.1)) + pk(c.end - 0.55, c.end + 1, 0.2, 0.1);
  S.nailRing = (tt < 0 ? 1 : popK(tt, -1, st('hookb') - 0.03, 0.01, 0.1)) + pk(c.end - 0.55, c.end + 1, 0.2, 0.1);
  S.nailTag = pk(c.nail - 0.05, c.too - 0.05, 0.12, 0.1);
  S.curl = curl;
  S.curlArrow = tt >= 0 && tt >= c.twistk - 0.02 && tt < st('key') - 0.04 ? ramp(tt, c.twistk - 0.02, c.twistk + 0.46, (x) => x) : 0;
  S.curlFade = pk(c.twistk - 0.02, st('key') - 0.04, 0.05, 0.12);
  S.keyK = pk(st('key') + 0.02, st('again') - 0.04, 0.16, 0.08);
  S.keyTurn = tt < 0 ? 0 : twKeys(tt, [[st('key'), 1], [c.key - 0.04, 0.0], [c.click, 1, twBack]]);
  S.clickK = pk(c.click, c.click + 0.55, 0.05, 0.2);
  S.gaugeK = pk(c.slow0 + 0.25, st('saddle') - 0.06, 0.15, 0.1);
  S.hot = tt >= 0 && tt >= c.roll - 0.05 ? 1 : 0;
  S.lockK = tt >= 0 && tt >= c.lock && tt < st('score') ? clamp((tt - c.lock) / 0.22) : 0;
  S.noTwistTag = pk(c.lock + 0.08, c.pinch - 0.1, 0.12, 0.12);
  // the marshmallow on the pinky's tip (in from the payoff's start), squished on "pinch...", gone SIDEWAYS
  S.marsh = tt >= 0 && tt >= st('payoff') && tt < c.squish ? twBack((tt - st('payoff') - 0.12) / 0.3) : 0;
  S.squish = tt >= 0 ? clamp(r(c.pinch - 0.05, c.pinch_end + 0.05, (x) => x) * 0.85 + 0.15 * r(c.pinch_end, c.squish)) : 0;
  S.fly = tt >= 0 && tt >= c.squish && tt < c.bonk + 0.06 ? inv(c.squish, c.bonk, tt) : -1;
  S.bonkK = pk(c.bonk, c.bonk + 0.6, 0.05, 0.2);
  S.tipRing = pk(st('tip') - 0.001, st('six') - 0.05, 0.05, 0.1);   // the target, from the shot's first frames (a cold reader would swipe on a bare hand)
  S.tipHit = tt >= 0 ? pk(c.tip - 0.03, c.tip + 0.4, 0.04, 0.3) : 0;   // the thumb lands in it: a flash
  S.dizzyK = tt >= 0 ? pk(c.turns2 + 0.05, st('saddle') - 0.02, 0.12, 0.12) : 0;   // stars round the dizzy nail
  S.tipTag = pk(st('tip') + 0.1, st('six') - 0.05, 0.12, 0.1);
  S.badge = (i) => pk(c.dots + 0.11 * i, st('button') - 0.005, 0.1, 0.01);   // gone at the cut to the button (they sat under the app's buttons there)
  S.tenK = tt < 0 ? 0 : pk(c.tenk, end - 0.5, 0.12, 0.35);
  // ---- the raccoon (the hand doctor): bonked by the marshmallow, then scores the test, deadpan
  let rac = { arms: 'rest', mood: 'calm', look: [0.85, -0.45], coat: 1, mirror: 1, marsh: 0, bump: 0, dazed: 0 };
  if (tt >= 0) {
    if (tt >= c.bonk) rac = { ...rac, mood: tt < c.bonk + 0.55 ? 'shock' : 'deadpan', marsh: clamp((tt - c.bonk) / 0.25), bump: r(c.bonk, c.bonk + 0.2), dazed: pk(c.bonk + 0.05, st('score') + 0.25, 0.1, 0.3), look: [0.6, -0.8], jump: pk(c.bonk, c.bonk + 0.42, 0.05, 0.3) };
    if (tt >= st('score') - 0.05) {
      const up = twBack(inv(c.card - 0.05, c.card + 0.25, tt));
      rac = { ...rac, arms: 'card', card: tt >= c.card - 0.04 ? '6' : '', cardY: lerp(-58, -380, up), cardRot: -0.06 * up, mood: 'deadpan',
        look: tt >= c.score && tt < c.card ? [0.9, -0.2] : [0, 0], headRot: -0.08 * pk(c.this, c.pinky1 + 0.3, 0.12, 0.2) };
    }
  }
  rac.blink = twBlink(tt + 0.7, 0.5); rac.t = tt;
  S.rac = rac;
  // ---- his face
  const lookHand = { lookX: 0.85, lookY: -0.4 };
  const focus = { ...FACES.calm, ...lookHand, mouth: 'flat', mouthOpen: 0.25, eyeOpen: 0.95, browY: 0.2, browTilt: -0.3 };
  const effort = { ...FACES.annoyed, ...lookHand, mouth: 'grimace', mouthOpen: 0.55, eyeOpen: 0.8, blink: 0.45, browY: 0.0, browTilt: -0.85 };
  let f = { ...focus };
  if (tt >= 0) {
    f = lerpFace(f, { ...FACES.grin, ...lookHand, eyeOpen: 1.0, mouthOpen: 0.6 }, r(c.touch0, c.touch0 + 0.2));
    f = lerpFace(f, { ...FACES.confused, ...lookHand }, r(st('answer') - 0.1, st('answer') + 0.15));
    f = lerpFace(f, { ...effort, mouthOpen: 0.4 }, r(c.bend - 0.1, c.bend + 0.1));
    f = lerpFace(f, { ...FACES.startled, ...lookHand }, r(c.twistk - 0.05, c.twistk + 0.12));
    f = lerpFace(f, { ...effort, mouthOpen: 0.8, blink: 0.6 }, r(c.slow0, c.slow0 + 0.2));
    f = lerpFace(f, { ...FACES.startled, ...lookHand, eyeOpen: 1.35 }, r(c.roll - 0.05, c.roll + 0.12));
    f = lerpFace(f, { ...FACES.calm, ...lookHand, eyeOpen: 1.2, mouth: 'o', mouthOpen: 0.35 }, r(c.glass, c.glass + 0.3));
    f = lerpFace(f, { ...FACES.startled, ...lookHand, eyeOpen: 1.3, mouth: 'o', mouthOpen: 0.55 }, r(c.swingk, c.swingk + 0.2));
    f = lerpFace(f, { ...effort, mouthOpen: 0.5 }, r(c.lock, c.lock + 0.2));
    f = lerpFace(f, { ...effort, mouthOpen: 1, blink: 0.75, browTilt: -1.0 }, r(c.pinch, c.pinch + 0.2));
    f = lerpFace(f, { ...FACES.shock, lookX: -0.9, lookY: 0.2 }, r(c.squish - 0.03, c.squish + 0.08));
    f = lerpFace(f, { ...FACES.nervous, lookX: -0.9, lookY: 0.3, mouthOpen: 0.6 }, r(c.bonk + 0.15, c.bonk + 0.35));
    f = lerpFace(f, { ...FACES.annoyed, lookX: -0.8, lookY: 0.3, mouth: 'flat' }, r(st('six'), st('six') + 0.2));
    f = lerpFace(f, { ...FACES.grin, ...lookHand, eyeOpen: 1.1, mouthOpen: 0.8 }, r(c.eager, c.eager + 0.2));
    f = lerpFace(f, focus, back);
  }
  S.face = f;
  S.hrot = tt < 0 ? 0.02 : 0.02 + 0.05 * pk(c.twistk, c.twists_end, 0.1, 0.2) - 0.06 * pk(c.squish, st('score'), 0.05, 0.3) + 0.04 * pk(c.eager, c.go, 0.12, 0.2);
  S.hdy = tt < 0 ? 0 : -10 * pk(c.squish, c.squish + 0.45, 0.05, 0.3) - 6 * pk(c.roll, c.roll + 0.4, 0.05, 0.3);
  S.hdx = trem * 0.8 * Math.sin(tt * 47);
  return S;
}

// ---------------------------------------------------------------- the cameras
// the hand is tied to the 2D camera (pinky-thumb's rig): the wrist lands where the camera puts the world wrist PB.WR, the
// size follows the zoom, the roll follows the forearm on screen
PB.WR = [652, 1296]; PB.EL = [668, 1474];
const TW_HOOKANG = { yaw: -0.3, pitch: 0.06 };
function twView(cam, ang) {
  const sc = toScreen(cam, PB.WR[0], PB.WR[1]), el = toScreen(cam, PB.EL[0], PB.EL[1]), D = 55;
  const dx = el[0] - sc[0], dy = el[1] - sc[1], l = Math.hypot(dx, dy) || 1;
  const roll = Math.atan2(-dx / l, dy / l);
  return { yaw: ang.yaw, pitch: ang.pitch, roll, tx: 0, ty: 0, tz: 0, D, cx: sc[0], cy: sc[1], f: PB.PX * D * cam.zoom / 2.9, mirror: true };
}
// a hand point (hand frame, cm) in WORLD coordinates (for cameras aimed at a part of the hand)
const TW_REFCAM = { x: 604, y: 1100, zoom: 2.85, rot: 0 };
function twWorld(p, ang) {
  const cam = TW_REFCAM, P2 = bwProj(twView(cam, ang || TW_HOOKANG), 0), q = P2.ph(p);
  return [cam.x + (q[0] - W / 2) / cam.zoom, cam.y + (q[1] - H / 2) / cam.zoom];
}
// aim: the hand point p lands at screen (sx, sy) at zoom z
function twAim(p, ang, z, sx, sy, bgdy = -40) {
  const q = twWorld(p, ang);
  return { x: q[0] - (sx - W / 2) / z, y: q[1] - (sy - H / 2) / z, zoom: z, rot: 0, bgdy };
}
function twCamL(a, b, k) { return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), zoom: lerp(a.zoom, b.zoom, k), rot: 0, bgdy: lerp(a.bgdy || 0, b.bgdy || 0, k) }; }
// the geometry at a given travel (for aiming at the nail where it will be)
const twGeoAt = (s, curl = 1) => twGeo({ b: { I: TW_STRAIGHT, M: TW_STRAIGHT, R: s7Mix(TW_STRAIGHT, [0.2, 0.22, 0.1], curl), L: s7Mix(TW_STRAIGHT, TW_MEET, curl) },
  lean: { ...TW_LEAN0, L: lerp(TW_LEAN0.L, -0.3, curl), R: lerp(TW_LEAN0.R, -0.04, curl) }, s, t: 0 });
let TW_AIMS = null;
function twAims() {
  if (TW_AIMS) return TW_AIMS;
  const G1 = twGeoAt(1), G0 = twGeoAt(0.12, 0.2);
  TW_AIMS = { nail1: twNailCen(G1), tip1: G1.T6, mid: fkLerp(G1.thumb.pts[3], G0.thumb.pts[3], 0.5), root: TW_OUT[0],
    meta: fkLerp(TW_OUT[0], TW_OUT[1], 0.5), pinky: fkLerp(G1.f.L.pts[1], G1.f.L.pts[2], 0.5) };
  return TW_AIMS;
}
// frame 0's camera (and the loop's last frame)
function twHookCam() { return twAim([2.6, 10.6, 3.6], TW_HOOKANG, 3.7, 650, 905, 0); }
function twCam(tt) {
  const c = cu(), A = twAims(), u = (id) => ramp(tt, shOf(id).start, shOf(id).end, E.inOutSine), L = twCamL;
  const H0 = twHookCam();
  if (tt < 0) return { ...H0 };
  const sh = (id) => tt < shOf(id).end;
  if (sh('hook')) return L(H0, { ...H0, zoom: H0.zoom * 1.05 }, u('hook'));
  if (sh('hookb')) return L(twAim(A.nail1, twAng(tt), 10.2, 560, 860), twAim(A.nail1, twAng(tt), 10.9, 560, 860), u('hookb'));
  if (sh('answer')) return L({ x: 566, y: 1124, zoom: 1.86, bgdy: 60 }, { x: 572, y: 1118, zoom: 1.95, bgdy: 60 }, u('answer'));
  if (sh('twist')) return L(twAim(A.mid, twAng(tt), 5.5, 540, 880), twAim(A.mid, twAng(tt), 5.8, 540, 880), u('twist'));
  if (sh('key')) return L(twAim(A.nail1, twAng(tt), 5.6, 400, 990), twAim(A.nail1, twAng(tt), 5.9, 400, 990), u('key'));
  if (sh('again')) return L({ x: 600, y: 1122, zoom: 2.6, bgdy: 20 }, { x: 604, y: 1116, zoom: 2.72, bgdy: 20 }, u('again'));
  if (sh('againb')) return L(twAim(A.nail1, twAng(tt), 8.2, 600, 880), twAim(A.nail1, twAng(tt), 8.7, 600, 880), u('againb'));
  if (sh('saddle')) return L(twAim(fkLerp(TW_OUT[0], TW_OUT[1], 0.35), twAng(tt), 6.0, 560, 930), twAim(fkLerp(TW_OUT[0], TW_OUT[1], 0.35), twAng(tt), 6.4, 560, 920), u('saddle'));
  if (sh('swing')) return L({ x: 586, y: 1150, zoom: 1.9, bgdy: 40 }, { x: 590, y: 1144, zoom: 2.0, bgdy: 40 }, u('swing'));
  if (sh('turn')) return L(twAim(TW_OUT[1], twAng(tt), 4.7, 560, 860), twAim(TW_OUT[1], twAng(tt), 5.0, 560, 850), u('turn'));
  if (sh('payoff')) return L(twAim([1.4, 10.6, 3.6], twAng(tt), 4.3, 560, 880), twAim([1.4, 10.6, 3.6], twAng(tt), 4.55, 560, 880), u('payoff'));
  if (sh('side')) return L({ x: 476, y: 1196, zoom: 1.5, bgdy: 30 }, { x: 470, y: 1196, zoom: 1.56, bgdy: 30 }, u('side'));
  if (sh('score')) return L({ x: 352, y: 1196, zoom: 2.25, bgdy: 70 }, { x: 350, y: 1190, zoom: 2.38, bgdy: 70 }, u('score'));
  if (sh('tip')) return L(twAim(A.tip1, twAng(tt), 4.6, 560, 880), twAim(A.tip1, twAng(tt), 4.85, 560, 880), u('tip'));
  if (sh('six')) return L({ x: 330, y: 1120, zoom: 2.05, bgdy: 90 }, { x: 330, y: 1116, zoom: 2.12, bgdy: 90 }, u('six'));
  if (sh('ten')) return L(twAim(A.pinky, twAng(tt), 4.6, 520, 900), twAim(A.pinky, twAng(tt), 4.9, 520, 900), u('ten'));
  // the button: from a little closer back to frame 0's framing by the loop
  const k = ramp(tt, c.end - 0.75, c.end - 0.1, E.inOutSine);
  return L(L({ ...H0, zoom: H0.zoom * 1.12, y: H0.y + 14 }, { ...H0, zoom: H0.zoom * 1.08, y: H0.y + 10 }, ramp(tt, shOf('button').start, c.end - 0.75, E.inOutSine)), H0, k);
}
function twAng(tt) {
  const c = cu(), inS = (id) => tt >= 0 && tt >= shOf(id).start && tt < shOf(id).end;
  if (tt < 0) return { ...TW_HOOKANG };
  if (inS('hookb')) return { yaw: -0.18, pitch: 0.16 };
  if (inS('answer')) return { yaw: -0.38, pitch: 0.05 };
  if (inS('twist')) return { yaw: -0.1, pitch: 0.2 };
  if (inS('key')) return { yaw: -0.42, pitch: 0.12 };
  if (inS('again')) return { yaw: -0.24, pitch: 0.05 };
  if (inS('againb')) return { yaw: -0.12, pitch: 0.12 };
  if (inS('saddle')) return { yaw: -0.62, pitch: 0.02 };
  if (inS('swing')) return { yaw: -0.32, pitch: 0.05 };
  if (inS('turn')) return { yaw: -0.48, pitch: 0.1 };
  if (inS('payoff')) return { yaw: -0.26, pitch: 0.1 };
  if (inS('side')) return { yaw: -0.3, pitch: 0.06 };
  if (inS('tip')) return { yaw: -0.14, pitch: 0.14 };
  if (inS('ten')) return { yaw: -0.02, pitch: 0.1 };
  if (inS('button')) { const k = ramp(tt, c.end - 0.75, c.end - 0.1, E.inOutSine); return { yaw: lerp(-0.22, TW_HOOKANG.yaw, k), pitch: lerp(0.08, TW_HOOKANG.pitch, k) }; }
  return { ...TW_HOOKANG };
}

// ---------------------------------------------------------------- the whole picture at time tt
const TW_HANDONLY = ['hookb', 'twist', 'key', 'againb', 'saddle', 'turn', 'payoff', 'tip', 'ten'];
function twFrame(tt, t, o = {}) {
  const S = twS(tt), ang = o.ang || twAng(tt), c = cu();
  const G = twGeo({ b: S.b, lean: S.flean, s: S.s, dive: S.dive, phi: S.phi, t, tremble: { I: S.trem * 0.3, M: S.trem * 0.3, R: S.trem * 0.5, L: S.trem } });
  const cam = o.cam || twCam(tt);
  const inS = (id) => tt >= 0 && tt >= shOf(id).start && tt < shOf(id).end;
  PB_BGDY = cam.bgdy || 0;
  pbBack(cam, t, { soft: cam.zoom > 3 ? 0.95 : 0.72 });
  pbTable(cam);
  applyCam(cam);
  twLantern(PB.LAMP[0], PB.LAMP[1], 1.05, t);
  twMug(ctx, PB.MUG[0] + 560, PB.MUG[1] + 4, 0.9, t);
  twBag(ctx, PB.MUG[0] + 170, PB.MUG[1] + 6, 0.95);
  const handOnly = o.handOnly !== undefined ? o.handOnly : tt >= 0 && TW_HANDONLY.some(inS);
  const racSolo = tt >= 0 && (inS('score') || inS('six'));
  const hero0 = handOnly || o.noHero ? null : pbHero(cam, t, S);
  const hero = hero0 || { head: [PB.HEAD[0], PB.HEAD[1]] };
  pbTable(cam, { dy: 70, depth: (PB.tableFront - PB.tableY - 70) / (PB.tableFront - PB.tableY) });
  applyCam(cam);
  twPennants(cam, t);
  twSticks(ctx, PB.RAC[0] + 150, PB.RAC[1] + 70, 1);
  applyCam(cam);
  let rac = {};
  const racShown = !o.noRac && tt >= 0 && (inS('side') || inS('score') || inS('six'));
  if (racShown) rac = pbRaccoonAt(PB.RAC[0], PB.RAC[1] - 46 * (S.rac.jump || 0), PB.RACS, S.rac);
  BWK.L = handOnly ? 30 : 13.5;
  const V = twView(cam, ang), P2 = bwProj(V, 0);
  screenSpace();
  const R = { S, cam, V, P2, G, hero, rac, handOnly };
  if (racSolo && !o.forceHand) {   // the raccoon's shots: his hand at the frame's right edge at most
    if (inS('six') || inS('score')) { if (hero0 && cam.zoom < 3.2) pbUpperArm(cam, hero0, P2); twDrawHand(R, tt, t); }
    return R;
  }
  if (hero0 && cam.zoom < 3.2) pbUpperArm(cam, hero0, P2);
  twDrawHand(R, tt, t);
  return R;
}
// the hand with its turning nail (and the strap, the marshmallow), then the glass and what is inside it
function twDrawHand(R, tt, t) {
  const { S, P2, G } = R;
  const look = twLookPt(R);
  const nailO = { mood: S.mood, look, lookW: S.lookW, spin: S.spin, nod: S.nod, t };
  const items = [twNailItem(ctx, P2.ph, G, nailO), twThumbEdgeItem(ctx, P2.ph, G)].concat(twLockItems(ctx, P2.ph, G, S.lockK, t));
  if (S.marsh > 0.01) {
    const pad = G.pad, q = P2.ph(twAdd(pad.p, twScale(pad.n, 0.55)));
    items.push({ z: q[3] - 0.25, fn: () => { const sz = q[2] * 2.1 * S.marsh; R.marshAt = [q[0], q[1], sz]; twMarsh(q[0], q[1] - sz * 0.05, sz, -0.25 + 0.5 * S.squish, S.squish, { tan: 0.6 }); } });
  }
  actor(() => bwDraw(ctx, P2, G, { items, noThumbNail: true }));
  if (S.glass > 0.01) {
    bwGlass(ctx, P2, G, S.glass);
    twBones(ctx, P2.ph, G, S.bones);
    twStripe(ctx, P2.ph, G, S.stripe);
    R.sad = twSaddle(ctx, P2.ph, G, S.saddle, t, { rock: S.rock });
    twSaddleArrows(ctx, R.sad, S.sadArrows, t);
    twNailDraw(ctx, P2.ph, G, nailO);   // the nail is on the surface: over the glass
  }
}
// where the nail's face looks: the pinky's tip, the side (guilty), the flying marshmallow / raccoon, the 10, or at us (null)
function twLookPt(R) {
  const { S, P2, G } = R;
  if (!S.look) return null;
  if (S.look === 'pinky') return P2.ph(G.pad.p);
  if (S.look === 'ten') return P2.ph(TW_T10);
  if (S.look === 'side') { const q = P2.ph(twNailCen(G)); return [q[0] - 400, q[1] + 60]; }
  if (S.look === 'rac') { const q = toScreen(R.cam, PB.RAC[0], PB.RAC[1] - 180); return q; }
  return null;
}

// ---------------------------------------------------------------- the camp's things
// the lantern (a practical light, in the glow layer), an enamel mug, a bag of marshmallows, roasting sticks, pennants
function twLantern(x, y, s, t) {
  const c = ctx, fl = 0.9 + 0.07 * Math.sin(t * 9.3) + 0.04 * Math.sin(t * 21.1);
  c.save(); c.translate(x, y); c.scale(s, s);
  ellipse(c, 0, 4, 46, 10, 'rgba(40,16,8,0.45)');
  rrect(c, -34, -12, 68, 16, 6); c.fillStyle = '#2C3A4A'; c.fill();
  rrect(c, -26, -96, 52, 86, 14); c.fillStyle = 'rgba(255,214,140,0.95)'; c.fill();
  for (const sx of [-26, 26]) line(c, sx, -96, sx, -12, 6, '#2C3A4A');
  rrect(c, -32, -108, 64, 16, 7); c.fillStyle = '#2C3A4A'; c.fill();
  c.beginPath(); c.arc(0, -120, 18, Math.PI, 0); c.lineWidth = 4; c.strokeStyle = '#2C3A4A'; c.stroke();
  ellipse(c, 0, -52, 9, 20, '#FFF6D8');
  c.restore();
  softDot(gctx, x, y - 52 * s, 150 * s * fl, '#FFB45A', 0.75);
  softDot(gctx, x, y - 52 * s, 50 * s, '#FFF0C0', 0.9);
}
function twMug(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  ellipse(c, 0, 4, 40, 9, 'rgba(40,16,8,0.4)');
  rrect(c, -30, -64, 60, 66, 10); c.fillStyle = '#2F7FD8'; c.fill();
  ellipse(c, 0, -64, 30, 8, '#F4EDE6'); ellipse(c, 0, -63, 24, 5, '#5A3418');
  c.beginPath(); c.arc(32, -34, 15, -1.2, 1.2); c.lineWidth = 7; c.strokeStyle = '#2F7FD8'; c.stroke();
  for (let i = 0; i < 3; i++) { const u = ((t * loopW(0.5) / (Math.PI * 2) + i / 3) % 1 + 1) % 1; c.strokeStyle = rgba('#FFFFFF', 0.25 * (1 - u)); c.lineWidth = 4; c.beginPath(); c.moveTo(-8 + i * 8, -72 - u * 60); c.quadraticCurveTo(4 + i * 8, -90 - u * 60, -6 + i * 8, -110 - u * 60); c.stroke(); }
  c.restore();
}
function twBag(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  ellipse(c, 0, 4, 62, 11, 'rgba(40,16,8,0.4)');
  c.beginPath(); c.moveTo(-56, 2); c.quadraticCurveTo(-66, -60, -30, -96); c.lineTo(30, -96); c.quadraticCurveTo(66, -60, 56, 2); c.closePath();
  c.fillStyle = 'rgba(220,236,255,0.35)'; c.fill(); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,0.55)'; c.stroke();
  const r = mulberry32(7);
  for (let i = 0; i < 9; i++) { const mx = -40 + (i % 4) * 26 + r() * 8, my = -14 - Math.floor(i / 4) * 26 - r() * 6; rrect(c, mx - 12, my - 11, 24, 22, 7); c.fillStyle = '#FFFDF7'; c.fill(); ellipse(c, mx, my - 7, 10, 3.5, '#FFFFFF'); }
  rrect(c, -48, -58, 96, 26, 6); c.fillStyle = '#E8343C'; c.fill();
  c.font = '900 17px Montserrat'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#FFFFFF'; c.fillText('PUFFS', 0, -45);
  c.beginPath(); c.moveTo(-30, -96); c.quadraticCurveTo(0, -112, 30, -96); c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,0.6)'; c.stroke();
  line(c, -12, -102, 12, -102, 6, '#FFD447');
  c.restore();
}
function twSticks(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (const [dx, a] of [[0, -0.18], [24, -0.1]]) {
    c.save(); c.translate(dx, 0); c.rotate(a);
    line(c, 0, 0, 0, -230, 7, '#8A5A32'); line(c, 0, -230, 0, -300, 3, '#B8BCC8');
    rrect(c, -13, -300, 26, 30, 8); c.fillStyle = '#FFFDF7'; c.fill(); ellipse(c, 0, -276, 12, 5, '#E9B67A');
    c.restore();
  }
  c.restore();
}
function twPennants(cam, t) {
  const c = ctx, y0 = 820, cols = ['#E8343C', '#FFD447', '#2F7FD8', '#4DCB72', '#FF9A3C'];
  const P = [];
  for (let i = 0; i <= 12; i++) { const x = -60 + i * 110; P.push([x, y0 + 46 * Math.sin((i / 12) * Math.PI) + 4 * Math.sin(t * 1.3 + i)]); }
  c.save(); c.globalAlpha = 0.9;
  poly(c, P, 3, '#2A2232');
  for (let i = 0; i < 12; i++) {
    const a = P[i], b = P[i + 1], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 2], sw = 3 * Math.sin(t * 2.1 + i * 1.3);
    c.beginPath(); c.moveTo(a[0] + 8, a[1] + 1); c.lineTo(b[0] - 8, b[1] + 1); c.lineTo(m[0] + sw, m[1] + 58); c.closePath();
    c.fillStyle = cols[i % cols.length]; c.fill();
  }
  c.restore();
}

// ---------------------------------------------------------------- the overlays (labels, rings, the key, the dial, ...)
function twTag(txt, k, at, col, dx, dy, size = 54) {
  if (k <= 0.01 || !at) return;
  ctx.save(); ctx.font = `900 ${size}px Montserrat`; const w = ctx.measureText(txt).width + size * 0.9 + 24; ctx.restore();
  const y = clamp(at[1] + dy, 470, 1180), xr = y + size * 0.75 > 1000 ? 860 : 970;
  const x = clamp(at[0] + dx, 110 + w / 2, xr - w / 2);
  s7Tag(txt, x, y, k, col, [at[0], at[1]], size);
}
function twOverlays(R, tt, t) {
  const { S, P2, G } = R, c = cu();
  screenSpace();
  const nq = P2.ph(twNailCen(G));
  // frame 0 (and the loop): the instruction, and a ring on the nail (watch this)
  if (S.pinkyTag > 0.01 && S.glass < 0.3) s7Tag('THUMB TO PINKY', 640, 560, clamp(S.pinkyTag), '#7FE9FF', [nq[0], nq[1] - 30], 52);
  if (S.nailRing > 0.01) s7Ring(nq[0], nq[1], nq[2] * 1.25, clamp(S.nailRing) * 0.8, '#7FE9FF', t);
  // "the nail": a ring and its label in the extreme close-up
  if (S.nailTag > 0.01) { s7Ring(nq[0], nq[1], nq[2] * 1.3, clamp(S.nailTag) * 0.9, '#FF5A6E', t); twTag('THE NAIL', S.nailTag, [nq[0], nq[1]], '#FF5A6E', -40, -nq[2] * 1.3 - 150, 60); }
  // the twist: a curly arrow sweeping round the thumb
  if (S.curlArrow > 0.01) twCurl(ctx, P2.ph, G, S.curlArrow, { alpha: S.curlFade, r: 1.9, u: 0.02, sweep: 4.0 });
  // the key beside the thumb, turning with it: CLICK
  if (S.keyK > 0.01) {
    const kx = 748, ky = 760;
    twKey(kx, ky, 1.35, -0.62, S.keyTurn, S.keyK);
    if (S.clickK > 0.01) s7Burst(650, 548, 0.85, S.clickK, 'CLICK!', '#FFD447', -0.12, 100);
  }
  // the dial: how far the nail turned (the slow try)
  if (S.gaugeK > 0.01) {
    const deg = 90 * clamp(twAutoPhi(S.s)), wide = tt >= 0 && tt >= shOf('again').start && tt < shOf('again').end;   // in the medium shot it sat on his mouth: right of the hand there
    const x = wide ? 960 : clamp(nq[0] - nq[2] * 1.5, 330, 760), y = wide ? 900 : clamp(nq[1] - nq[2] * 1.2, 640, 1000);
    twGauge(x, y, 150, deg, S.gaugeK, S.hot, t);
  }
  // dizzy: three stars going round the nail's face
  if (S.dizzyK > 0.01) {
    const sc = Math.max(1, nq[2] / 42);
    for (let i = 0; i < 3; i++) {
      const a = t * 6.5 + (i * Math.PI * 2) / 3, x = nq[0] + Math.cos(a) * nq[2] * 1.25, y = nq[1] + Math.sin(a) * nq[2] * 0.42;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.globalAlpha = clamp(S.dizzyK);
      ctx.beginPath(); for (let j = 0; j < 10; j++) { const rr = (j % 2 ? 6 : 14) * sc, aa = (j * Math.PI) / 5; ctx.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); } ctx.closePath();
      ctx.fillStyle = '#FFE27A'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#5A3608'; ctx.stroke(); ctx.restore();
    }
  }
  // inside: the saddle's label
  if (R.sad && S.sadTag > 0.01) twTag('SADDLE JOINT', S.sadTag, [R.sad.x, R.sad.y], '#FFB45A', 200, -230, 60);
  // NO TWIST: the strap's label
  if (S.noTwistTag > 0.01) { const q = P2.ph(fkLerp(G.thumb.pts[1], G.thumb.pts[2], 0.42)); twTag('NO TWIST', S.noTwistTag, [q[0], q[1]], '#FF5A6E', 80, -330, 62); }
  // the marshmallow shoots out SIDEWAYS and bonks the doctor's head mirror
  if (S.fly >= 0 && R.marshAt0) {
    const a = R.marshAt0, hd = toScreen(R.cam, PB.RAC[0] - 18 * PB.RACS, PB.RAC[1] - 46 * (S.rac.jump || 0) - (214 + 84) * PB.RACS);
    const u = clamp(S.fly), x = lerp(a[0], hd[0], u), y = lerp(a[1], hd[1], u) - 160 * Math.sin(Math.PI * u), sz = lerp(a[2], 40 * PB.RACS * R.cam.zoom, u);
    for (let i = 1; i <= 4; i++) { const uu = clamp(u - i * 0.05); line(ctx, lerp(a[0], hd[0], uu), lerp(a[1], hd[1], uu) - 160 * Math.sin(Math.PI * uu), x, y, 6 - i, rgba('#FFFFFF', 0.4 - i * 0.08)); }
    if (u < 0.98) twMarsh(x, y, sz, -6 * u, 0.4 * (1 - u), { tan: 0.6 });
  }
  if (S.bonkK > 0.01) { const hd = toScreen(R.cam, PB.RAC[0], PB.RAC[1] - 46 * (S.rac.jump || 0) - 300 * PB.RACS); s7Burst(clamp(hd[0] + 150, 320, 760), clamp(hd[1] - 140, 540, 900), 0.85, S.bonkK, 'BONK!', '#FFD447', 0.1, 96); }
  // the pinky's tip: a ring where they meet, and its label
  if (S.tipRing > 0.01) { const q = P2.ph(G.pad.p); if (S.tipHit > 0.01) softDot(gctx, q[0], q[1], q[2] * 2.6, '#FFD447', 0.4 * S.tipHit); s7Ring(q[0], q[1], q[2] * 2.1, clamp(S.tipRing), '#FFD447', t); twTag('PINKY TIP', S.tipTag, [q[0], q[1]], '#FFD447', -120, -q[2] * 2.1 - 170, 58); }
  // the score down the pinky: 7, 8, 9 at its palm-side creases, the 10 on the palm's crease
  if (S.badge(0) > 0.01 && !R.racSolo) {
    const F = G.f.L, front = (i, u) => P2.ph(fkSegPt(G, 'L', i, u, 'front', 1.15));
    const marks = [[7, front(1, 0.98)], [8, front(0, 0.98)], [9, front(0, 0.12)]];
    marks.forEach(([n, q], i) => { const bx = q[0] + q[2] * 2.3; if (S.badge(i) > 0.01) { line(ctx, q[0] + q[2] * 0.5, q[1], bx - Math.max(34, q[2] * 1.05), q[1], 4, rgba('#FFD447', 0.8 * clamp(S.badge(i)))); circle(ctx, q[0] + q[2] * 0.35, q[1], 7, rgba('#FFD447', clamp(S.badge(i)))); } twBadge(bx, q[1], Math.max(34, q[2] * 1.05), n, S.badge(i), '#FFD447', 0.4 * S.badge(i)); });
  }
  if (S.tenK > 0.01 && !R.racSolo) {
    const mid = twCrease(ctx, P2.ph, S.tenK, t);
    if (mid) twBadge(mid[0] - mid[2] * 1.3, mid[1] + mid[2] * 1.9, Math.max(40, mid[2] * 1.2), 10, S.tenK, '#4DFFB4', S.tenK);
  }
}

// ---------------------------------------------------------------- every shot
function twShot(lt, t, shot) {
  const R = twFrame(t, t);
  R.racSolo = ['score', 'six'].includes(shot.id);
  if (shot.id === 'payoff' || shot.id === 'side') R.marshAt0 = twMarshStart(R);
  twOverlays(R, t, t);
  const nq = R.P2.ph(twNailCen(R.G)), hd = toScreen(R.cam, R.hero.head[0], R.hero.head[1]);
  if (R.racSolo) { const q = toScreen(R.cam, PB.RAC[0], PB.RAC[1] - 200 * PB.RACS); return { glow: 0.8, focus: [clamp(q[0], 260, 820), clamp(q[1], 480, 1080)] }; }
  if (R.handOnly) return { glow: 0.8, focus: [clamp(nq[0], 260, 820), clamp(nq[1], 480, 1080)] };
  return { glow: 0.8, focus: [clamp((nq[0] + hd[0]) / 2, 260, 820), clamp((nq[1] + hd[1]) / 2, 480, 1080)] };
}
// where the marshmallow sits when it shoots off (the pinky's pad, in this frame's camera)
function twMarshStart(R) {
  const pad = R.G.pad, q = R.P2.ph(twAdd(pad.p, twScale(pad.n, 0.55)));
  return [q[0], q[1], q[2] * 2.1];
}
for (const id of ['hook', 'hookb', 'answer', 'twist', 'key', 'again', 'againb', 'saddle', 'swing', 'turn', 'payoff', 'side',
  'score', 'tip', 'six', 'ten', 'button']) SC[id] = twShot;

// ---------------------------------------------------------------- the cover: the thumb on the pinky, its nail staring at us
SC.cover = (lt, t, shot) => {
  const c = cu(), tt = c.stare + 0.4;
  const R = twFrame(tt, t, { cam: twAim(twAims().nail1, { yaw: -0.2, pitch: 0.14 }, 5.4, 580, 1080, 0), ang: { yaw: -0.2, pitch: 0.14 }, noRac: true, handOnly: true });
  screenSpace();
  const nq = R.P2.ph(twNailCen(R.G));
  s7Ring(nq[0], nq[1], nq[2] * 1.3, 1, '#FF5A6E', 0);
  bigWord('THUMB TO PINKY', 540, 470, 118, '#FFFFFF', 1, -0.04);
  bigWord('NO TWISTING?', 540, 610, 132, '#FFD447', 1, -0.04);
  return { glow: 0.8, noCaptions: true };
};

function initScenes2() { initCamp(); }
