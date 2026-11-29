// Can Your PINKY Bend on Its Own? 🤙 — the shots. Each SC.<id>(lt, t, shot) draws one frame (lt = seconds inside the
// shot, t = seconds in the video) and returns post options for main.js:
//   {glow, push: {k, cx, cy}, blur, zblur, focus, noCaptions, ...}
// Every beat comes from a cue: cu().name (timeline.json), never a typed-in time.
// Worlds: camp.js (the campsite at night), fist3d.js + bwhand.js + s7_world.js (sign-seven's 3D hand, its glass and the
// charioteer), pb_world.js (the table, the grip, the ropes, the raccoon, the violins). The table part of the Short is ONE
// state over time (`pbS(tt)`, valid at negative time for the loop): every table shot draws from it, so nothing jumps.
'use strict';

const cu = () => TLd.cues;
const shOf = (id) => TLd.shots.find((s) => s.id === id) || { id, start: 1e9, end: 1e9 };   // the cover's one-shot timeline has none of them

// ---------------------------------------------------------------- the light of each place (reference/visual.md "The light")
const PB_LIGHT = { ...LIGHTS.lanterns, keyFrom: [0.55, -0.83], rim: [1.0, 0.68, 0.38], rimFrom: [0.85, -0.35], rimAmt: 1.15, pool: 0.45 };
const PB_INSIDE = { ...LIGHTS.lanterns, keyFrom: [0.4, -0.9], rim: [0.6, 0.9, 1.0], rimFrom: [0.8, -0.4], rimAmt: 1.0, pool: 0.4 };
const PB_SPOT = { ...LIGHTS.lanterns, key: [-0.1, -0.88, 0.46], rim: [1.0, 0.78, 0.5], rimAmt: 1.25, pool: 0.78, halo: 0.12 };
setLights({ hook: PB_LIGHT, hookb: PB_LIGHT, hookc: PB_LIGHT, answer: PB_LIGHT, one: PB_INSIDE, pin: PB_INSIDE,
  spare: PB_INSIDE, tied: PB_INSIDE, missing: PB_INSIDE, letgo: PB_LIGHT, now: PB_LIGHT, violin: PB_SPOT, n88: PB_LIGHT,
  why: PB_LIGHT, button: PB_LIGHT, cover: PB_LIGHT });

const pbClone = (p) => JSON.parse(JSON.stringify(p));
function pbBlink(tt, w = 0.45) { const u = ((tt * loopW(w) / (Math.PI * 2) + 0.3) % 1 + 1) % 1; return u < 0.03 ? Math.sin(u / 0.03 * Math.PI) : 0; }

// ---------------------------------------------------------------- the hand's poses (rad: [knuckle, middle joint, end joint])
const PBP = {
  held: [0.04, 0.06, 0.03],          // a finger held flat
  strain: [0.3, 0.05, 0.03],         // the pinky trying: only its knuckle tilts, the middle joint stays straight
  push: [0.56, 0.09, 0.05],          // the hardest try: still straight past the knuckle
  curl: [0.78, 1.5, 0.82],           // the pinky curls (its middle joint bends)
  ringCurl: [0.62, 1.28, 0.64],      // the ring finger comes along
};
const PB_LEAN = { I: -0.06, M: 0.0, R: 0.045, L: 0.13 };
const pbMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];

// ---------------------------------------------------------------- the state of the table at time tt
// tt = video seconds; negative = the Short's last frames (the loop), which run into frame 1
function pbS(tt) {
  const c = cu(), S = {};
  const r = (a, b, e = E.inOutCubic) => (tt < 0 ? 0 : ramp(tt, a, b, e));
  const sn = (a, b, o) => (tt < 0 ? 0 : snapRamp(tt, a, b, o));
  const end = c.end, back = tt < 0 ? 0 : r(end - 0.62, end - 0.12, E.inOutSine);       // the button's return to frame 0
  // ---- the pinky: frame 0 strains; it pushes harder on "curl it" and gives up; at the payoff it curls with the ring
  const wob = (k) => 0.05 * k * Math.sin(tt * 37) + 0.03 * k * Math.sin(tt * 61);
  let L = pbMix(PBP.strain, PBP.push, r(c.curl1 - 0.1, c.strain + 0.25, E.outCubic) * (1 - r(c.stiff, c.stiff + 0.35)));
  let trem = 0.55 + 0.45 * r(c.curl1 - 0.1, c.strain + 0.2) * (1 - r(c.stiff + 0.1, c.your2));
  if (tt >= c.your2 - 0.1) trem = 0.15;                                     // inside the glass it just stays stiff
  const curlK = sn(c.pop - 0.14, c.pop + 0.06, { over: 1.12 });
  L = pbMix(L, PBP.curl, curlK);
  let R = pbMix(PBP.held, PBP.ringCurl, curlK);
  const spring = tt < 0 ? 0 : popK(tt, c.slide + 0.35, c.slide + 0.75, 0.08, 0.3) * (1 - curlK);
  R = [R[0] + 0.22 * spring, R[1] + 0.3 * spring, R[2] + 0.1 * spring];
  // the button: the curl lets go and frame 0's strain comes back
  const unK = r(c.violinists, c.n88);
  L = pbMix(L, PBP.strain, unK); R = pbMix(R, PBP.held, unK);
  if (tt >= c.now3 - 0.1) trem = 0.4 + 0.15 * back;
  if (tt >= c.pop - 0.2 && tt < c.now3 - 0.1) trem = 0;
  if (tt < 0) { L = PBP.strain.slice(); R = PBP.held.slice(); trem = 0.55; }
  L = [L[0] + wob(trem), L[1] + wob(trem) * 0.3, L[2]];
  S.b = { I: PBP.held, M: PBP.held, R, L };
  S.trem = trem;
  // ---- the grip: three fingers; it slides off the ring finger on "go", and is back on three for the loop
  S.span = 3 - E.inOutCubic(r(c.slide, c.slide + 0.45)) + E.inOutCubic(r(c.why, c.now3 - 0.2));
  S.press = popK(tt, c.pinning - 0.05, c.it2_end + 0.2, 0.08, 0.15) + 0.3 * popK(tt, c.hold, c.flat_end + 0.2, 0.15, 0.2);
  // ---- inside: glass, the deep rope, the charioteer, the spare ropes
  const inside = tt >= c.your2 - 0.12 && tt < c.let + 0.5 ? 1 : 0;
  S.glass = inside * r(c.your2 - 0.12, c.your2 + 0.2) * (1 - r(c.let - 0.05, c.let + 0.45));
  S.deep = inside * r(c.your2, c.one_end + 0.15, E.inOutSine);
  S.pull = inside * Math.max(r(c.yank, c.yank + 0.12, E.outBack) * (1 - r(c.it2_end + 0.2, c.spare)), 0.35 * r(c.one, c.one + 0.3));
  S.char = inside * r(c.your2, c.share, E.outCubic);
  S.charMood = tt >= c.yank - 0.05 && tt < c.it2_end + 0.3 ? 'strain' : tt >= c.it2_end + 0.3 && tt < c.spare ? 'worry' : 'proud';
  S.yank = inside * r(c.yank - 0.05, c.yank + 0.15, E.outBack) * (1 - r(c.it2_end + 0.2, c.it2_end + 0.6));
  S.spare = inside * r(c.spare - 0.12, c.rope2_end + 0.1, E.inOutSine);
  S.pinHi = inside * r(c.pinkys - 0.05, c.spare + 0.2) * (1 - 0.5 * r(c.in_, c.lots));
  S.tie = inside * r(c.knot - 0.05, c.knot + 0.15, E.outCubic) * (1 - r(c.or_ - 0.05, c.or_ + 0.2));
  S.knotGlow = popK(tt, c.knot, c.fingers3_end, 0.1, 0.2);
  S.miss = inside * r(c.missing - 0.08, c.poof + 0.55, E.inOutSine);
  // ---- labels
  S.oneTag = popK(tt, c.cut_one + 0.02, c.and1 - 0.1, 0.12, 0.12);
  S.pinTag = popK(tt, c.pinning - 0.02, c.your3 - 0.15, 0.1, 0.12);
  S.spareTag = popK(tt, c.spare - 0.02, c.in_ - 0.05, 0.1, 0.12);
  S.tiedTag = popK(tt, c.tied - 0.03, c.or_ - 0.05, 0.1, 0.1);
  S.missTag = popK(tt, c.missing + 0.05, c.let - 0.12, 0.1, 0.12);
  S.stuckRing = popK(tt, c.curl1 + 0.1, c.stiff_end + 0.05, 0.12, 0.12) + popK(tt, -1, c.alone_end + 0.1, 0.01, 0.2) + popK(tt, c.end - 0.45, c.end + 1, 0.2, 0.1);
  S.curlBurst = popK(tt, c.pop + 0.08, c.curls_end + 0.15, 0.08, 0.2);
  S.racRing = popK(tt, c.rcurl + 0.12, shOf('one').start - 0.1, 0.1, 0.15);
  S.foldRing = popK(tt, shOf('now').start + 0.02, c.cut_grin - 0.02, 0.1, 0.06);
  S.ringFree = popK(tt, c.slide + 0.35, c.slide + 0.9, 0.08, 0.2);
  S.racStuckRing = popK(tt, c.rstuck - 0.05, c.end - 0.5, 0.1, 0.12);
  // ---- the raccoon (the running device)
  let mood = 'calm', arms = 'rest', up = 1, testK = 0, curl = 0, stuck = 0, look = [0.75, -0.55], shrug = 0;
  if (tt >= 0) {
    testK = r(c.hold - 0.05, c.three + 0.2, E.outCubic) * (1 - r(c.or_, c.let));
    if (testK > 0.01) { arms = 'test'; mood = 'focus'; }
    curl = sn(c.rcurl - 0.05, c.rcurl + 0.18, { over: 1.15 });
    if (tt >= c.rcurl + 0.1) { mood = 'smirk'; look = [0.95, -0.2]; }
    if (tt >= c.let - 0.1) { arms = 'rest'; mood = 'curious'; look = [0.95, -0.55]; }
    if (tt >= c.pop + 0.05) { mood = 'deadpan'; }
    if (tt >= c.nobody - 0.05) { arms = 'shrug'; shrug = r(c.shrug - 0.15, c.shrug + 0.15, E.outBack); mood = 'deadpan'; look = [0.3, -0.2]; }
    if (tt >= c.now3 - 0.05) {
      arms = 'test'; up = -1; testK = r(c.now3 - 0.05, c.swap + 0.15, E.outCubic); shrug = 0;
      curl = 0; stuck = r(c.rstuck - 0.1, c.rstuck + 0.1); mood = tt >= c.rstuck + 0.08 ? 'shock' : 'smirk'; look = [-0.6, -0.8];
      if (back > 0.5) { arms = 'rest'; mood = 'calm'; look = [0.75, -0.55]; }
    }
  }
  S.rac = { mood, arms, up, testK, curl, stuck, look, shrug, blink: pbBlink(tt + 0.7, 0.5) };
  // ---- his face
  const lookHand = { lookX: 0.85, lookY: -0.45 };
  let f = { ...FACES.nervous, ...lookHand, mouth: 'grimace', mouthOpen: 0.25, eyeOpen: 0.9 };
  if (tt >= 0) {
    f = lerpFace(f, { ...FACES.worried, ...lookHand, mouth: 'grimace', mouthOpen: 0.45, eyeOpen: 1.1 }, r(c.curl1, c.strain + 0.15));
    f = lerpFace(f, { ...FACES.annoyed, lookX: -0.8, lookY: 0.35, mouth: 'flat' }, r(c.rcurl, c.rcurl + 0.2));
    f = lerpFace(f, { ...FACES.startled, ...lookHand, eyeOpen: 1.25, mouth: 'o', mouthOpen: 0.5 }, r(c.your2 - 0.1, c.your2 + 0.2));
    f = lerpFace(f, { ...FACES.worried, ...lookHand, mouth: 'grimace', mouthOpen: 0.5 }, r(c.yank, c.yank + 0.15));
    f = lerpFace(f, { ...FACES.calm, ...lookHand, eyeOpen: 1.1, mouth: 'o', mouthOpen: 0.3 }, r(c.spare - 0.1, c.spare + 0.2));
    f = lerpFace(f, { ...FACES.startled, ...lookHand, eyeOpen: 1.3, mouth: 'o', mouthOpen: 0.6 }, r(c.tied - 0.05, c.tied + 0.15));
    f = lerpFace(f, { ...FACES.shock, ...lookHand, mouthOpen: 0.8 }, r(c.missing, c.missing + 0.15));
    f = lerpFace(f, { ...FACES.calm, ...lookHand, eyeOpen: 1.05, mouth: 'flat', mouthOpen: 0.15 }, r(c.let - 0.1, c.let + 0.3));
    f = lerpFace(f, { ...FACES.grin, ...lookHand, eyeOpen: 1.25 }, r(c.pop - 0.05, c.pop + 0.12));
    f = lerpFace(f, { ...FACES.confused, lookX: 0.9, lookY: -0.3, eyeOpen: 0.7, mouth: 'wavy', mouthOpen: 0.2 }, r(c.nobody - 0.1, c.nobody + 0.2));
    f = lerpFace(f, { ...FACES.grin, lookX: -0.85, lookY: 0.4, eyeOpen: 0.85 }, r(c.now3 - 0.1, c.now3 + 0.2));
    f = lerpFace(f, { ...FACES.nervous, ...lookHand, mouth: 'grimace', mouthOpen: 0.25, eyeOpen: 0.9 }, back);
  }
  S.face = f;
  S.hrot = tt < 0 ? 0.02 : 0.02 - 0.06 * popK(tt, c.curl1, c.stiff + 0.1, 0.15, 0.2) + 0.08 * popK(tt, c.pop, c.violinists, 0.06, 0.2)
    - 0.07 * popK(tt, c.nobody, c.now3, 0.1, 0.2);
  S.hdy = tt < 0 ? 0 : -10 * popK(tt, c.pop, c.pop + 0.45, 0.05, 0.3);
  S.hdx = trem * 1.2 * Math.sin(tt * 47);
  return S;
}

// ---------------------------------------------------------------- the cameras of the table
// 2D camera per shot (x, y, zoom, rot; bgdy: the camera's height for the far camp) and the hand's view angles
const PB_HOOKCAM = { x: 640, y: 1104, zoom: 2.85, rot: 0, bgdy: 0 };
function pbCamL(a, b, k) { return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), zoom: lerp(a.zoom, b.zoom, k), rot: 0, bgdy: lerp(a.bgdy || 0, b.bgdy || 0, k) }; }
function pbCam(tt) {
  const c = cu(), u = (id) => ramp(tt, shOf(id).start, shOf(id).end, E.inOutSine);
  const L = pbCamL;
  if (tt < 0) return { ...PB_HOOKCAM };
  if (tt < shOf('hookb').start) return L(PB_HOOKCAM, { x: 646, y: 1098, zoom: 2.95 }, u('hook'));
  if (tt < shOf('hookc').start) return L({ x: 470, y: 1180, zoom: 1.5, bgdy: 110 }, { x: 476, y: 1172, zoom: 1.57, bgdy: 110 }, u('hookb'));
  if (tt < shOf('answer').start) return null;                                   // the pinky's side (pbPinkyCam)
  if (tt < shOf('one').start) return L({ x: 500, y: 1196, zoom: 1.6, bgdy: -80 }, { x: 506, y: 1188, zoom: 1.68, bgdy: -80 }, u('answer'));
  if (tt < shOf('pin').start) {
    const k = ramp(tt, c.cut_one, c.cut_one + 0.01);
    if (k < 1) return L({ x: 676, y: 1176, zoom: 2.3 }, { x: 682, y: 1168, zoom: 2.42 }, ramp(tt, shOf('one').start, c.cut_one, E.inOutSine));
    return L({ x: 688, y: 1236, zoom: 3.1, bgdy: -40 }, { x: 690, y: 1226, zoom: 3.25, bgdy: -40 }, ramp(tt, c.cut_one, shOf('pin').start, E.inOutSine));
  }
  if (tt < shOf('spare').start) return L({ x: 640, y: 1214, zoom: 2.05, bgdy: -160 }, { x: 646, y: 1206, zoom: 2.15, bgdy: -160 }, u('pin'));
  if (tt < shOf('tied').start) {
    if (tt < c.cut_lots) return L({ x: 684, y: 1150, zoom: 2.55 }, { x: 690, y: 1140, zoom: 2.68 }, ramp(tt, shOf('spare').start, c.cut_lots, E.inOutSine));
    return L({ x: 712, y: 1120, zoom: 2.9, bgdy: 40 }, { x: 716, y: 1112, zoom: 3.0, bgdy: 40 }, ramp(tt, c.cut_lots, shOf('tied').start, E.inOutSine));
  }
  if (tt < shOf('missing').start) return null;                                  // the knot's extreme close-up (pbKnotCam)
  if (tt < shOf('letgo').start) return L({ x: 714, y: 1128, zoom: 2.7, bgdy: 60 }, { x: 718, y: 1120, zoom: 2.82, bgdy: 60 }, u('missing'));
  if (tt < shOf('now').start) return L({ x: 628, y: 1126, zoom: 2.45, bgdy: 30 }, { x: 640, y: 1114, zoom: 2.62, bgdy: 30 }, u('letgo'));
  if (tt < c.cut_grin) return null;                                              // the pinky folding, in profile (pbPinkyCam)
  if (tt < shOf('violin').start) return L({ x: 600, y: 1128, zoom: 2.1, bgdy: 140 }, { x: 604, y: 1122, zoom: 2.18, bgdy: 140 }, ramp(tt, c.cut_grin, shOf('violin').start, E.inOutSine));
  if (tt < shOf('why').start) return L({ x: 352, y: 1170, zoom: 2.2, bgdy: 60 }, { x: 358, y: 1164, zoom: 2.3, bgdy: 60 }, u('violin'));
  if (tt < shOf('button').start) return null;                                   // his face (pbFaceCam)
  const b = shOf('button'), k = ramp(tt, c.end - 0.62, c.end - 0.12, E.inOutSine);
  if (tt < c.cut_swap) return L({ x: 486, y: 1190, zoom: 1.72, bgdy: 100 }, { x: 492, y: 1184, zoom: 1.8, bgdy: 100 }, ramp(tt, b.start, c.cut_swap));
  return L(L({ x: 300, y: 1150, zoom: 2.5, bgdy: 60 }, { x: 304, y: 1144, zoom: 2.6, bgdy: 60 }, ramp(tt, c.cut_swap, c.end - 0.62)), PB_HOOKCAM, k);
}
function pbAng(tt) {
  const inS = (id) => tt >= 0 && tt >= shOf(id).start && tt < shOf(id).end, c = cu();
  let yaw = 0.12, pitch = 0.06;
  if (inS('hookb')) { yaw = 0.26; pitch = -0.08; }
  if (inS('hookc')) { yaw = -0.95; pitch = 0.08; }
  if (inS('answer')) { yaw = 0.2; pitch = 0.12; }
  if (inS('one')) { yaw = 0.06; pitch = 0.05; }
  if (inS('pin')) { yaw = 0.1; pitch = 0.24; }
  if (inS('spare')) { yaw = tt < c.cut_lots ? 0.04 : -0.42; pitch = 0.08; }
  if (inS('tied')) { yaw = 0.02; pitch = 0.1; }
  if (inS('missing')) { yaw = -0.4; pitch = 0.06; }
  if (inS('letgo')) { yaw = 0.16; pitch = 0.02; }
  if (inS('now')) { yaw = tt < c.cut_grin ? -0.95 : -0.6; pitch = tt < c.cut_grin ? 0.08 : 0.04; }
  if (inS('why')) { yaw = 0.14; pitch = 0.04; }
  if (inS('button')) { const k = ramp(tt, c.end - 0.62, c.end - 0.12, E.inOutSine); yaw = lerp(0.22, 0.12, k); pitch = lerp(0.0, 0.06, k); }
  return { yaw, pitch };
}
// the 3D camera tied to the 2D one (bent-wrist-fist / sign-seven): the wrist lands where the 2D camera puts the world wrist,
// the size follows the zoom, the roll follows the forearm on screen
function pbView(cam, ang) {
  const sc = toScreen(cam, PB.WR[0], PB.WR[1]), el = toScreen(cam, PB.EL[0], PB.EL[1]), D = 55;
  const dx = el[0] - sc[0], dy = el[1] - sc[1], l = Math.hypot(dx, dy) || 1;
  const roll = Math.atan2(-dx / l, dy / l);
  return { yaw: ang.yaw, pitch: ang.pitch, roll, tx: 0, ty: 0, tz: 0, D, cx: sc[0], cy: sc[1], f: PB.PX * D * cam.zoom / 2.9, mirror: true };
}
// a hand point (hand frame, cm) in WORLD coordinates under the hook's framing (for cameras aimed at a finger or the knot)
function pbWorld(p, ang) {
  const cam = PB_HOOKCAM, P2 = bwProj(pbView(cam, ang || { yaw: 0.12, pitch: 0.06 }), 0), q = P2.ph(p);
  return [cam.x + (q[0] - W / 2) / cam.zoom, cam.y + (q[1] - H / 2) / cam.zoom];
}
function pbPinkyCam(tt, G, id = 'hookc', t1) {
  const sh = shOf(id), ang = pbAng(tt);
  // aim at the straight pinky's middle joint (frame 0's pose), so a curl moves inside a still frame
  const G0 = s7Geo({ b: { I: PBP.held, M: PBP.held, R: PBP.held, L: PBP.strain }, lean: PB_LEAN, thumb: 0, t: 0 });
  const pk = pbWorld(fkSegPt(G0, 'L', 0, 0.9, 'front', 0.2), ang);
  const u = ramp(tt, sh.start, t1 === undefined ? sh.end : t1, E.inOutSine);
  return { x: pk[0] - 10, y: pk[1] + 30 - 8 * u, zoom: lerp(4.2, 4.5, u), rot: 0, bgdy: -40 };
}
function pbKnotCam(tt) {
  const sh = shOf('tied'), u = ramp(tt, sh.start, sh.end, E.inOutSine);
  const kq = pbWorld([FK_F.R.x * 0.36 - 0.12, 1.9, 1.85], pbAng(tt));
  return { x: kq[0] + 6, y: kq[1] - 10, zoom: lerp(5.0, 5.35, u), rot: 0, bgdy: -20 };
}
function pbFaceCam(tt) {
  const sh = shOf('why'), u = ramp(tt, sh.start, sh.end, E.inOutSine);
  return { x: PB.HEAD[0] + 40 + 8 * u, y: PB.HEAD[1] + 60, zoom: lerp(3.45, 3.7, u), rot: 0, bgdy: 40 };
}

// ---------------------------------------------------------------- the whole table picture at time tt
function pbFrame(tt, t, o = {}) {
  const c = cu(), S = pbS(tt), ang = o.ang || pbAng(tt);
  const G = s7Geo({ b: S.b, lean: PB_LEAN, thumb: 0, tremble: { L: 0 }, t });
  let cam = o.cam || pbCam(tt);
  // shots framed on a part (the pinky's side, the knot, his face) need the hero first for the face
  const inS = (id) => tt >= 0 && tt >= shOf(id).start && tt < shOf(id).end;
  if (!cam) {
    if (inS('hookc')) cam = pbPinkyCam(tt, G);
    else if (inS('now')) cam = pbPinkyCam(tt, G, 'now', cu().cut_grin);
    else if (inS('tied')) cam = pbKnotCam(tt);
    else cam = pbFaceCam(tt);
  }
  PB_BGDY = cam.bgdy || 0;
  pbBack(cam, t, { soft: cam.zoom > 3 ? 0.95 : 0.72 });
  pbTable(cam);
  applyCam(cam);
  wfLanternPb(PB.LAMP[0], PB.LAMP[1], 1.05, t);
  const hero = pbHero(cam, t, S);
  // the front of the table over his lower body, then the things on it
  pbTable(cam, { dy: 70, depth: (PB.tableFront - PB.tableY - 70) / (PB.tableFront - PB.tableY) });
  applyCam(cam);
  pbCase(ctx, PB.CASE[0] + 520, PB.CASE[1] + 6, 0.82, t);
  let rac = {};
  const racHidden = S.glass > 0.3 && !inS('answer');      // inside the glass hand the raccoon is out of the shot
  if (!o.noRac && !racHidden) rac = pbRaccoonAt(PB.RAC[0], PB.RAC[1], PB.RACS, { ...S.rac, t });
  const V = pbView(cam, ang), P2 = bwProj(V, 0);
  screenSpace();
  // his right arm to the grip, his left upper arm to the 3D forearm, then the hand with the grip in its depth sort
  const grip = pbGripItem(ctx, P2, G, { span: S.span, press: S.press, pressK: S.press });
  pbGripArm(cam, hero, grip.geo.wrist);
  pbUpperArm(cam, hero, P2);
  actor(() => bwDraw(ctx, P2, G, { bulge: 0.25 * S.pull, items: [grip.item] }));
  let ch = null, ropes = null;
  if (S.glass > 0.01) {
    bwGlass(ctx, P2, G, S.glass, { bulge: 0.25 * S.pull });
    if (S.char > 0.01) ch = s7Charioteer(ctx, gctx, P2, { k: S.char, barS: BWK.barRest + 2.4 * S.yank, pull: S.yank, mood: S.charMood, look: [0.2, -0.7], t, lift: 0 });
    const start = ch ? [(ch.barL[0] + ch.barR[0]) / 2, (ch.barL[1] + ch.barR[1]) / 2] : null;
    ropes = pbRopes(ctx, gctx, P2, G, { deep: S.deep * clamp(S.glass * 1.5), spare: S.spare * clamp(S.glass * 1.5), start, pull: S.pull,
      tie: S.tie, knotGlow: S.knotGlow, miss: S.miss, pinHi: S.pinHi, t });
    // the grip again, over the glass and the ropes it pins (it is his other hand: opaque)
    actor(() => pbGripDraw(ctx, grip.geo, { pressK: S.press }));
  }
  return { S, cam, V, P2, G, hero, rac, grip, ropes, ch };
}
// the lantern (a practical light, in the glow layer) and the enamel mug on the table
function wfLanternPb(x, y, s, t) {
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
function cfMugPb(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  ellipse(c, 0, 4, 40, 9, 'rgba(40,16,8,0.4)');
  rrect(c, -30, -64, 60, 66, 10); c.fillStyle = '#E8343C'; c.fill();
  ellipse(c, 0, -64, 30, 8, '#F4EDE6'); ellipse(c, 0, -63, 24, 5, '#5A3418');
  c.beginPath(); c.arc(32, -34, 15, -1.2, 1.2); c.lineWidth = 7; c.strokeStyle = '#E8343C'; c.stroke();
  for (let i = 0; i < 3; i++) { const u = ((t * loopW(0.5) / (Math.PI * 2) + i / 3) % 1 + 1) % 1; c.strokeStyle = rgba('#FFFFFF', 0.25 * (1 - u)); c.lineWidth = 4; c.beginPath(); c.moveTo(-8 + i * 8, -72 - u * 60); c.quadraticCurveTo(4 + i * 8, -90 - u * 60, -6 + i * 8, -110 - u * 60); c.stroke(); }
  c.restore();
}

// ---------------------------------------------------------------- the overlays (labels, rings, bursts)
function pbOverlays(R, tt, t) {
  const c = cu(), S = R.S, P2 = R.P2, G = R.G;
  screenSpace();
  // the stiff pinky: shake marks and a red ring round its middle joint
  if (S.trem > 0.2 && S.glass < 0.5) { const q = P2.ph(fkSegPt(G, 'L', 1, 0.2, 'front', 0.6)); s7Shake(q[0], q[1], q[2] * 2.2, clamp(S.trem) * 0.8, t); }
  if (S.stuckRing > 0.01) { const q = P2.ph(fkSegPt(G, 'L', 0, 0.98, 'front', 0.4)); s7Ring(Math.min(q[0], 960 - q[2] * 2.3), q[1], q[2] * 2.3, clamp(S.stuckRing), '#FF5A6E', t); }
  // ONE ROPE at the split, PINNED at the grip, SPARE ROPES, TIED at the knot, MISSING at the frayed end
  const tag = (txt, k, at, col, dx, dy, size = 54) => {
    if (k <= 0.01 || !at) return;
    // keep the whole pill inside the key zone (x 100-980 above y 1000, x 100-870 below; the safe-area mask)
    ctx.save(); ctx.font = `900 ${size}px Montserrat`; const w = ctx.measureText(txt).width + size * 0.9 + 24; ctx.restore();
    const y = clamp(at[1] + dy, 470, 1120), xr = y + size * 0.75 > 1000 ? 860 : 970;
    s7Tag(txt, clamp(at[0] + dx, 110 + w / 2, xr - w / 2), y, k, col, [at[0], at[1]], size);
  };
  if (R.ropes) {
    tag('ONE ROPE', S.oneTag, R.ropes.split, '#FFD36A', -250, 150);
    tag('SPARE ROPES', S.spareTag, R.ropes.pinkyMid, '#7FE9FF', 120, 250);
    tag('TIED', S.tiedTag, R.ropes.knot, '#FFD45C', -230, -120, 64);
    tag('MISSING', S.missTag, R.ropes.fray || R.ropes.pinkyMid, '#FF5A6E', 180, 140, 60);
  }
  if (S.pinTag > 0.01) { const g = R.grip.geo; const at = [(g.LB[0] + g.RT[0]) / 2, (g.LB[1] + g.RT[1]) / 2]; tag('PINNED', S.pinTag, at, '#FF9A3C', 260, 210, 58); }
  // the curl: a burst beside the pinky
  if (R.rac && R.rac.pinkyW && S.racStuckRing > 0.01) { const q = toScreen(R.cam, R.rac.pinkyW[0], R.rac.pinkyW[1]); s7Ring(q[0], q[1], 30 * R.cam.zoom / 1.8, clamp(S.racStuckRing), '#FF5A6E', t); }
  if (R.rac && R.rac.pinkyW && S.racRing > 0.01) { const q = toScreen(R.cam, R.rac.pinkyW[0], R.rac.pinkyW[1]); s7Ring(q[0], q[1], 34 * R.cam.zoom / 1.8, clamp(S.racRing), '#4DFFB4', t); }
  if (S.foldRing > 0.01) { const q = P2.ph(fkSegPt(G, 'L', 0, 0.98, 'front', 0.4)); s7Ring(Math.min(q[0], 960 - q[2] * 2.3), q[1], q[2] * 2.3, clamp(S.foldRing), tt >= cu().pop ? '#4DFFB4' : '#FF5A6E', t); }
  if (S.ringFree > 0.01) { const q = P2.ph(fkTip(G, 'R', 0.3)); s7Shake(q[0], q[1], q[2] * 1.6, clamp(S.ringFree) * 0.9, t); }
  if (S.curlBurst > 0.01) { const q = P2.ph(fkTip(G, 'L', 0.5)); s7Burst(clamp(q[0] + 150, 300, 800), clamp(q[1] - 200, 520, 1000), 0.55, S.curlBurst, 'POP!', '#4DFFB4', -0.1, 110); }
}
// shake marks round a point (screen space)
function s7Shake(x, y, r, k, t) {
  if (k <= 0.01) return;
  paint(() => {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) {
      const rr = r * (1 + 0.22 * i) + 6 * Math.sin(t * 40 + i);
      ctx.beginPath(); ctx.arc(x, y, rr, s > 0 ? -0.5 : Math.PI - 0.5, s > 0 ? 0.5 : Math.PI + 0.5);
      ctx.lineWidth = 6 - 2 * i; ctx.strokeStyle = rgba('#FFFFFF', 0.8 * k); ctx.lineCap = 'round'; ctx.stroke();
    }
    ctx.restore();
  });
}

// ---------------------------------------------------------------- table shots
function pbShot(lt, t, shot) {
  const R = pbFrame(t, t);
  pbOverlays(R, t, t);
  const hp = R.P2.ph([0.2, 8, 1]), hd = toScreen(R.cam, R.hero.head[0], R.hero.head[1]);
  if (shot.id === 'why') {
    // the big question mark over his head
    const k = popK(t, cu().sure - 0.05, shot.end + 1, 0.12, 0.1);
    if (k > 0.01) bigWord('?', clamp(hd[0] + 10, 260, 820), clamp(hd[1] - 330, 520, 900), 280, '#FFD447', E.outBack(clamp(k), 2.4), -0.12);
    return { glow: 0.8, focus: [hd[0], hd[1]] };
  }
  if (shot.id === 'answer' || shot.id === 'button' || shot.id === 'hookb' || shot.id === 'letgo') {
    return { glow: 0.8, focus: [clamp((hp[0] + hd[0]) / 2, 260, 820), clamp((hp[1] + hd[1]) / 2, 480, 1080)] };
  }
  return { glow: 0.8, focus: [clamp((hp[0] + hd[0]) / 2, 260, 820), clamp((hp[1] + hd[1]) / 2, 480, 1080)] };
}
SC.hook = pbShot; SC.hookb = pbShot; SC.hookc = pbShot; SC.answer = pbShot; SC.one = pbShot; SC.pin = pbShot;
SC.spare = pbShot; SC.tied = pbShot; SC.missing = pbShot; SC.letgo = pbShot; SC.now = pbShot; SC.why = pbShot;
SC.button = pbShot;

// ---------------------------------------------------------------- the violinist (the raccoon under a spotlight)
SC.violin = (lt, t, shot) => {
  const c = cu(), cam = pbCam(t);
  PB_BGDY = cam.bgdy || 0;
  pbBack(cam, t, { soft: 0.85 });
  pbTable(cam);
  applyCam(cam);
  // the spotlight: a cone from above onto the raccoon
  const sp = toScreen(cam, PB.RAC[0], PB.RAC[1] - 120);
  screenSpace();
  const k = ramp(t, shot.start, shot.start + 0.25);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createLinearGradient(sp[0], 0, sp[0], sp[1] + 200);
  g.addColorStop(0, rgba('#FFF3C8', 0.0)); g.addColorStop(1, rgba('#FFF3C8', 0.13 * k));
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(sp[0] - 60, 0); ctx.lineTo(sp[0] + 60, 0); ctx.lineTo(sp[0] + 330, sp[1] + 260); ctx.lineTo(sp[0] - 330, sp[1] + 260); ctx.closePath(); ctx.fill();
  ctx.restore();
  softDot(gctx, sp[0], sp[1] + 330, 300, '#FFE7A0', 0.1 * k);
  applyCam(cam);
  const trill = r01(t, c.trill, c.trill + 0.2) * (1 - r01(t, c.violinists_end + 0.3, c.violinists_end + 0.5));
  const bow = Math.sin((t - shot.start) * 9);
  pbRaccoonAt(PB.RAC[0], PB.RAC[1], PB.RACS, { t, arms: 'violin', mood: t > c.violinists_end ? 'proud' : 'focus', trill, bow, look: [0.4, -0.3] });
  // notes fly off the strings
  screenSpace();
  for (let i = 0; i < 7; i++) {
    const t0 = c.trill + i * 0.19, u = (t - t0) / 0.9;
    const q = toScreen(cam, PB.RAC[0] - 40 + (i % 3) * 40, PB.RAC[1] - 190);
    pbNote(q[0] + (i % 2 ? 60 : -40), q[1], 1.1, u, ['#FFE27A', '#7FE9FF', '#FF9AD5'][i % 3]);
  }
  // the hero watches from the right edge, jaw dropped
  const hq = toScreen(cam, PB.hx, PB.hy);
  void hq;
  const rq = toScreen(cam, PB.RAC[0], PB.RAC[1] - 200);
  return { glow: 0.85, focus: [clamp(rq[0], 260, 820), clamp(rq[1], 480, 1080)] };
};
function r01(t, a, b) { return ramp(t, a, b, E.inOutCubic); }

// ---------------------------------------------------------------- 88 out of 90: the violins light up
SC.n88 = (lt, t, shot) => {
  const c = cu();
  const cam = { x: 540, y: 1000, zoom: 1.0, rot: 0 };
  PB_BGDY = 0;
  pbBack(cam, t, { soft: 1 });
  screenSpace();
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(16,24,92,0.6)'; ctx.fillRect(0, 0, W, H); ctx.restore();
  const k = ramp(t, shot.start, shot.start + 0.35);
  const lit = 90 * ramp(t, c.n88 + 0.05, c.passed - 0.05, E.inOutSine) * (88 / 90);
  pbGrid(t, lit, k, { x0: 160, y0: 664, cw: 76, ch: 49, s: 0.33, cols: 9 });
  // the count over the grid: 88 / 90 (the biggest thing in the frame)
  const nk = popK(t, c.ninety - 0.05, shot.end + 1, 0.12, 0.1);
  if (nk > 0.01) { bigWord('88', 420, 566, 190, '#FFD447', E.outBack(clamp(nk), 2.2), -0.05); bigWord('/ 90', 676, 580, 118, '#FFFFFF', E.outBack(clamp(nk), 2.2), -0.05); }
  // the raccoon takes a bow in the corner (its scale in screen px)
  applyCam(cam);
  const bowK = popK(t, c.passed, shot.end + 1, 0.2, 0.2);
  pbRaccoonAt(870, 1600, 0.6, { t, arms: 'rest', mood: bowK > 0.3 ? 'proud' : 'smirk', bowK, look: [-0.6, -0.4] });
  const ck = t >= c.cut_count ? 1 : 0;                         // the cut in on the count
  return { glow: 0.9, focus: [520, 800], push: { k: 1 + 0.07 * ck + 0.01 * ramp(t, c.cut_count, shot.end), cx: 520, cy: 620 } };
};

// ---------------------------------------------------------------- the cover: his hand, three fingers held, the pinky ringed
SC.cover = (lt, t, shot) => {
  const c = cu(), tt = c.strain + 0.15;
  const R = pbFrame(tt, t, { cam: { x: 604, y: 1038, zoom: 2.2, rot: 0, bgdy: 0 }, ang: { yaw: 0.12, pitch: 0.06 } });
  screenSpace();
  const q = R.P2.ph(fkSegPt(R.G, 'L', 0, 0.98, 'front', 0.4));
  s7Ring(q[0], q[1], q[2] * 2.8, 1, '#FF5A6E', 0);
  bigWord('BEND', 300, 530, 150, '#FFFFFF', 1, -0.06);
  bigWord('THIS?', 318, 676, 166, '#FFD447', 1, -0.06);
  return { glow: 0.8, noCaptions: true };
};

function initScenes2() { initCamp(); }
