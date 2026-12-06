// Can Your PINKY Touch Your Thumb ALONE? 🤙 — the shots. Each SC.<id>(lt, t, shot) draws one frame (lt = seconds inside
// the shot, t = seconds in the video) and returns post options for main.js:
//   {glow, push: {k, cx, cy}, blur, zblur, focus, noCaptions, ...}
// Every beat comes from a cue: cu().name (timeline.json), never a typed-in time.
// Worlds: camp.js (the campsite at night), fist3d.js + bwhand.js + s7_world.js (sign-seven's 3D hand, its glass),
// pb_world.js (the picnic table, the hero beside it, the raccoon), pt_world.js (the bandana, the one muscle and its two
// cords, the crinkle and the skin muscle, the raccoon's pinky test). The whole Short is ONE state over time (`ptS(tt)`,
// valid at negative time for the loop): every shot draws from it, so nothing jumps.
'use strict';

const cu = () => TLd.cues;
const shOf = (id) => TLd.shots.find((s) => s.id === id) || { id, start: 1e9, end: 1e9 };   // the cover's one-shot timeline has none

// ---------------------------------------------------------------- the light of each place (reference/visual.md "The light")
const PT_LIGHT = { ...LIGHTS.lanterns, keyFrom: [0.55, -0.83], rim: [1.0, 0.68, 0.38], rimFrom: [0.85, -0.35], rimAmt: 1.15, pool: 0.45 };
const PT_INSIDE = { ...LIGHTS.lanterns, keyFrom: [0.4, -0.9], rim: [0.6, 0.9, 1.0], rimFrom: [0.8, -0.4], rimAmt: 1.0, pool: 0.4 };
setLights({ hook: PT_LIGHT, hookb: PT_LIGHT, hookc: PT_LIGHT, answer: PT_LIGHT, race: PT_LIGHT, racec: PT_LIGHT,
  one: PT_INSIDE, cords: PT_INSIDE, squeeze: PT_LIGHT, hard: PT_LIGHT, see: PT_LIGHT, crinkle: PT_LIGHT, skin: PT_INSIDE,
  skinb: PT_LIGHT, button: PT_LIGHT, buttonb: PT_LIGHT, cover: PT_LIGHT });

function ptBlink(tt, w = 0.45) { const u = ((tt * loopW(w) / (Math.PI * 2) + 0.3) % 1 + 1) % 1; return u < 0.03 ? Math.sin(u / 0.03 * Math.PI) : 0; }

// ---------------------------------------------------------------- the hand's poses (rad: [knuckle, middle joint, end joint])
const PTP = {
  straight: [0.04, 0.06, 0.03],
  reach: [1.02, 1.3, 0.62],          // the pinky folded across to the thumb
  bow: [0.62, 0.86, 0.42],           // the ring finger bowing along with it
};
const PT_LEAN = { I: -0.07, M: 0.0, R: 0.05, L: 0.16 };
const ptMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const PT0 = { reach: 0.8, thumb: 0.78, bow: 0.1 };   // frame 0 (and the loop's last frame)

// ---------------------------------------------------------------- the state at time tt
// tt = video seconds; negative = the Short's last frames (the loop), which run into frame 1
function ptS(tt) {
  const c = cu(), S = {};
  const r = (a, b, e = E.inOutCubic) => (tt < 0 ? 0 : ramp(tt, a, b, e));
  const sn = (a, b, o) => (tt < 0 ? 0 : snapRamp(tt, a, b, o));
  const pk = (a, b, i = 0.08, o = 0.12) => (tt < 0 ? 0 : popK(tt, a, b, i, o));
  const end = c.end, back = tt < 0 ? 0 : r(end - 0.62, end - 0.12, E.inOutSine);
  // ---- the pinky reaches the thumb by "thumb"; in the glass it lets go ("Slowly now") and folds again ("pulls BOTH")
  let reach = lerp(PT0.reach, 1, r(0, c.touchK, E.inOutSine));
  let thumb = lerp(PT0.thumb, 1, r(0, c.touchK, E.inOutSine));
  const lift = r(c.slowk, c.now1 + 0.45, E.inOutSine) * (1 - r(c.yank - 0.08, c.both + 0.3, E.inOutSine));
  reach -= 0.62 * lift; thumb -= 0.42 * lift;
  // ---- the ring finger: bows on "ALONE?", he fights it straight on "Keep three...", it droops back on "STRAIGHT"
  let bow = PT0.bow + (1 - PT0.bow) * sn(c.bow - 0.1, c.bow + 0.14, { over: 1.12 });
  const fight = r(c.keep - 0.05, c.three + 0.25) * (1 - r(c.straight + 0.12, c.straight + 0.36, E.outBack));
  bow -= 0.5 * fight;
  bow -= 0.85 * lift;                                                             // in the glass it follows the pinky
  // the race: the bandana ties ring finger and pinky side by side (both straight), then on "race" the pinky goes back to
  // the thumb and drags the ring finger down with it; a little hop after
  const sep = r(c.tie - 0.14, c.tie + 0.2) * (1 - sn(c.hop - 0.08, c.hop + 0.1, { over: 1.08 }));
  reach = lerp(reach, 0.04, sep); thumb = lerp(thumb, 0.3, sep); bow = lerp(bow, 0.0, sep);
  const hop = 0.8 * pk(c.hop + 0.3, c.hop + 0.58, 0.07, 0.16);
  // the squeeze: harder on HARD (the thumb presses in, the ring finger bows deeper), held through the skin muscle
  const press = r(c.press - 0.05, c.press + 0.25) * (1 - r(shOf('button').start - 0.05, shOf('button').start + 0.4));
  const hard = r(c.presshard - 0.05, c.presshard + 0.15, E.outBack) * (1 - r(shOf('skinb').start, shOf('button').start));
  bow += 0.15 * hard;
  // the button lets go: back to frame 0 by the loop
  const rel = r(shOf('button').start - 0.05, shOf('button').start + 0.5);
  reach = lerp(reach, 0.85, rel * (1 - back)); thumb = lerp(thumb, 0.9, rel * (1 - back));
  reach = lerp(reach, PT0.reach, back); thumb = lerp(thumb, PT0.thumb, back); bow = lerp(bow, PT0.bow, back);
  if (tt < 0) { reach = PT0.reach; thumb = PT0.thumb; bow = PT0.bow; }
  let trem = 0.12 + 0.5 * fight + 0.45 * press * (1 - 0.3 * hard) + 0.55 * hard;
  if (tt >= c.see - 0.4 && tt < shOf('crinkle').start) trem *= 0.35;               // the held shot: still, staring
  const wob = (k, ph) => 0.04 * k * Math.sin(tt * 37 + ph) + 0.025 * k * Math.sin(tt * 61 + ph);
  const Lp = ptMix(PTP.straight, PTP.reach, clamp(reach, 0, 1.1));
  const Rp = ptMix(PTP.straight, PTP.bow, clamp(bow, -0.05, 1.2));
  S.b = {
    I: [PTP.straight[0] + wob(trem, 1), PTP.straight[1], PTP.straight[2]],
    M: [PTP.straight[0] + wob(trem, 2), PTP.straight[1], PTP.straight[2]],
    R: [Rp[0] + wob(trem, 3) - 0.22 * hop, Rp[1] - 0.18 * hop, Rp[2]],
    L: [Lp[0] + wob(trem, 4) * 0.5 - 0.22 * hop, Lp[1] - 0.12 * hop, Lp[2]],
  };
  S.thumb = clamp(thumb, 0, 1.08);
  S.trem = trem; S.press = press; S.hard = hard; S.bow = bow;
  // ---- the bandana (whips in on "It's in a three-legged race"; gone as the hand turns to glass)
  S.band = r(c.tie, c.tie + 0.32, (x) => x) * (1 - r(c.glass - 0.15, c.glass + 0.1));
  S.cinch = pk(c.cinch, c.cinch + 0.5, 0.08, 0.3);
  // ---- inside: glass, the one muscle, the two cords
  S.glass = r(c.glass, c.glass + 0.3) * (1 - r(shOf('squeeze').start - 0.12, shOf('squeeze').start + 0.02));
  S.mus = r(c.one - 0.12, c.one + 0.2, E.outCubic) * (S.glass > 0.01 ? 1 : 0);
  S.cordK = r(c.one + 0.05, c.muscle_end + 0.25, E.inOutSine) * (S.glass > 0.01 ? 1 : 0);
  S.pull = clamp(1 - lift) * clamp(S.glass * 2);
  // ---- the palm's edge: the dimple in the held shot, the crinkle on "CRINKLE"; the skin muscle under it
  S.dim = r(c.dimple, c.crinkle, E.inOutSine) * (1 - r(shOf('button').start, shOf('button').start + 0.4));
  S.crinkle = Math.max(0.72 * r(c.see + 0.25, c.pop - 0.08, (x) => x), sn(c.pop - 0.1, c.pop + 0.1, { over: 1.1 })) * (1 - r(shOf('button').start, shOf('button').start + 0.4));
  S.skinGlass = r(c.skinglass, c.skinglass + 0.25) * (1 - r(shOf('skinb').start - 0.1, shOf('skinb').start + 0.02));
  S.skinMus = r(c.skinglass + 0.1, c.tiny + 0.25, E.outCubic) * (S.skinGlass > 0.01 ? 1 : 0);
  S.tug = r(c.tug, c.tug + 0.3) * (0.78 + 0.22 * Math.sin(tt * 11));
  // ---- labels and rings
  S.bowRing = pk(c.bow + 0.05, shOf('race').start - 0.05, 0.12, 0.12);
  S.pinkyTag = (tt < 0 ? 1 : popK(tt, -1, shOf('hookb').start - 0.03, 0.01, 0.1)) + pk(c.end - 0.5, c.end + 1, 0.2, 0.1);
  S.tap = pk(c.touchK - 0.02, c.touchK + 0.3, 0.04, 0.2);                                    // the pinky meets the thumb   // the instruction (frame 0 and the loop)
  S.ticks = pk(c.ring - 0.03, c.ff - 0.04, 0.1, 0.08);                         // ✓ ✓ over two fingers, ✗ over the ring finger
  S.edgeTag = pk(c.see + 0.25, c.pop - 0.05, 0.15, 0.08);
  S.raceTag = pk(c.race - 0.08, shOf('racec').start - 0.05, 0.1, 0.1);
  S.oneTag = pk(c.one - 0.02, c.pulls - 0.1, 0.1, 0.12);
  S.bothTag = pk(c.both - 0.02, shOf('squeeze').start - 0.08, 0.1, 0.1);
  S.skinTag = pk(c.tiny - 0.02, shOf('skinb').start - 0.08, 0.1, 0.1);
  S.burst = pk(c.pop + 0.02, shOf('skin').start - 0.05, 0.08, 0.15);
  S.edgeRing = pk(c.see + 0.15, c.pop - 0.05, 0.15, 0.08);
  // ---- the raccoon (the running device)
  let rac = { arms: 'rest', mood: 'calm', look: [0.75, -0.55], testK: 0, touch: 0, ringBow: 0, crinkle: 0, band: 0, puff: 0, shrug: 0 };
  if (tt >= 0) {
    if (tt >= shOf('hookc').start - 0.2 && tt < shOf('race').start) {
      rac = { ...rac, arms: 'six', up: 1, testK: r(c.keep - 0.15, c.keep + 0.2, E.outCubic), touch: r(c.racstraight, c.racstraight + 0.3, E.inOutSine), mood: tt > c.racstraight + 0.2 ? 'smirk' : 'focus', look: [-0.7, -0.75] };
    }
    if (tt >= shOf('race').start - 0.05 && tt < shOf('one').start) {
      rac = { ...rac, arms: 'shrug', shrug: r(c.tie, c.tie + 0.2, E.outBack), mood: 'laugh', look: [0.9, -0.5] };
    }
    if (tt >= shOf('squeeze').start - 0.05 && tt < shOf('hard').start) {
      rac = { ...rac, arms: 'six', up: 1, testK: 1, touch: 1, mood: 'focus', look: [-0.7, -0.75] };
    }
    if (tt >= shOf('skinb').start - 0.05 && tt < shOf('button').start) {
      rac = { ...rac, arms: 'six', up: 1, testK: 1, touch: 1, crinkle: r(c.racsq, c.racsq + 0.4), mood: tt >= c.racsq + 0.3 ? 'shock' : 'focus', look: [-0.7, -0.6],
        jump: pk(c.puff - 0.04, c.puff + 0.5, 0.06, 0.3) };
    }
    if (tt >= shOf('button').start - 0.05) {
      const rb = sn(c.racbow - 0.05, c.racbow + 0.15, { over: 1.12 });
      rac = { ...rac, arms: 'six', up: 1, testK: 1, touch: 1, ringBow: rb,
        mood: tt >= c.ractie + 0.2 ? 'deadpan' : tt >= c.racbow + 0.05 ? 'shock' : 'smirk', look: tt >= c.ractie ? [-0.6, -0.6] : [-0.7, -0.75],
        band: r(c.ractie, c.ractie + 0.3, E.outCubic) };
      if (back > 0.5) rac = { ...rac, arms: 'rest', mood: 'calm', look: [0.75, -0.55], band: 0, ringBow: 0, puff: 0 };
    }
  }
  rac.blink = ptBlink(tt + 0.7, 0.5); rac.t = tt;
  S.rac = rac;
  S.racRing = pk(c.racbow + 0.05, c.ractie, 0.1, 0.12);
  S.racBandTag = pk(c.ractie + 0.25, shOf('buttonb').start - 0.04, 0.1, 0.08);
  // ---- his face
  const lookHand = { lookX: 0.85, lookY: -0.45 };
  const effort = { ...FACES.annoyed, ...lookHand, mouth: 'grimace', mouthOpen: 0.5, eyeOpen: 0.75, blink: 0.5, browY: 0.0, browTilt: -0.85 };
  let f = { ...effort };
  if (tt >= 0) {
    f = lerpFace(f, { ...FACES.startled, ...lookHand, eyeOpen: 1.3, mouth: 'o', mouthOpen: 0.5 }, r(c.bow - 0.05, c.bow + 0.15));
    f = lerpFace(f, { ...effort, mouthOpen: 0.9, blink: 0.62, browTilt: -1.0 }, r(c.keep, c.keep + 0.2));
    f = lerpFace(f, { ...FACES.annoyed, lookX: 0.9, lookY: -0.4, mouth: 'flat' }, r(c.straight + 0.15, c.straight + 0.35));
    f = lerpFace(f, { ...FACES.startled, lookX: 0.9, lookY: -0.3, eyeOpen: 1.35, mouth: 'o', mouthOpen: 0.7 }, r(c.tie + 0.1, c.tie + 0.3));
    f = lerpFace(f, { ...FACES.grin, lookX: -0.8, lookY: 0.2, eyeOpen: 0.9 }, r(c.hop, c.hop + 0.2));
    f = lerpFace(f, { ...FACES.calm, ...lookHand, eyeOpen: 1.15, mouth: 'o', mouthOpen: 0.3 }, r(c.glass, c.glass + 0.3));
    f = lerpFace(f, { ...FACES.worried, ...lookHand, mouth: 'o', mouthOpen: 0.55, eyeOpen: 1.2 }, r(c.yank, c.yank + 0.2));
    f = lerpFace(f, { ...effort, mouthOpen: 0.8, blink: 0.6 }, r(c.press, c.press + 0.2));
    f = lerpFace(f, { ...effort, mouthOpen: 1, blink: 0.82, browTilt: -1.0 }, r(c.presshard, c.presshard + 0.12));
    f = lerpFace(f, { ...FACES.startled, lookX: 0.95, lookY: -0.1, eyeOpen: 1.2, mouth: 'flat', mouthOpen: 0.1 }, r(c.see - 0.3, c.see));
    f = lerpFace(f, { ...FACES.shock, lookX: 0.95, lookY: -0.1 }, r(c.pop - 0.04, c.pop + 0.08));
    f = lerpFace(f, { ...FACES.startled, lookX: 0.9, lookY: -0.2, eyeOpen: 1.25, mouth: 'o', mouthOpen: 0.5 }, r(c.thats, c.thats + 0.25));
    f = lerpFace(f, { ...FACES.grin, lookX: -0.9, lookY: 0.3, eyeOpen: 0.95 }, r(c.puff, c.puff + 0.2));
    f = lerpFace(f, { ...FACES.grin, lookX: -0.85, lookY: 0.25, eyeOpen: 1.1, mouthOpen: 0.7 }, r(c.racbow, c.racbow + 0.2));
    f = lerpFace(f, effort, back);
  }
  S.face = f;
  S.hrot = tt < 0 ? 0.02 : 0.02 + 0.06 * pk(c.bow, c.straight, 0.12, 0.2) - 0.05 * pk(c.hop, c.one, 0.1, 0.2) + 0.07 * pk(c.pop, c.skinb_s || 1e9, 0.06, 0.2);
  S.hdy = tt < 0 ? 0 : -12 * pk(c.pop, c.pop + 0.45, 0.05, 0.3) + 6 * pk(c.presshard, c.presshard + 0.6, 0.06, 0.3);
  S.hdx = trem * 1.0 * Math.sin(tt * 47);
  return S;
}

// ---------------------------------------------------------------- the cameras
// 2D camera per shot (x, y, zoom, rot; bgdy: the camera's height for the far camp) and the hand's view angles
PB.WR = [652, 1296]; PB.EL = [668, 1474];   // the hand nearer his face than wrist-bend's, so the pinky-thumb loop stays in the key zone
const PT_HOOKCAM = { x: 604, y: 1100, zoom: 2.85, rot: 0, bgdy: 0 };
const PT_HOOKANG = { yaw: -0.3, pitch: 0.06 };
function ptCamL(a, b, k) { return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), zoom: lerp(a.zoom, b.zoom, k), rot: 0, bgdy: lerp(a.bgdy || 0, b.bgdy || 0, k) }; }
function ptCam(tt) {
  const c = cu(), u = (id) => ramp(tt, shOf(id).start, shOf(id).end, E.inOutSine), L = ptCamL;
  if (tt < 0) return { ...PT_HOOKCAM };
  if (tt < shOf('hookb').start) return L(PT_HOOKCAM, { x: 610, y: 1094, zoom: 2.95 }, u('hook'));
  if (tt < shOf('hookc').start) return null;                                             // the ring finger's side (ptRingCam)
  if (tt < shOf('answer').start) return L({ x: 480, y: 1176, zoom: 1.74, bgdy: 110 }, { x: 486, y: 1168, zoom: 1.82, bgdy: 110 }, u('hookc'));
  if (tt < shOf('race').start) return L({ x: 586, y: 1122, zoom: 2.3, bgdy: -20 }, { x: 590, y: 1114, zoom: 2.42, bgdy: -20 }, u('answer'));
  if (tt < shOf('racec').start) return L({ x: 488, y: 1186, zoom: 1.6, bgdy: 60 }, { x: 494, y: 1180, zoom: 1.68, bgdy: 60 }, u('race'));
  if (tt < shOf('one').start) return null;                                               // the bandana's extreme close-up
  if (tt < shOf('cords').start) {
    if (tt < c.cut_one) return L({ x: 640, y: 1256, zoom: 2.2, bgdy: -120 }, { x: 644, y: 1248, zoom: 2.3, bgdy: -120 }, ramp(tt, shOf('one').start, c.cut_one, E.inOutSine));
    return L({ x: 652, y: 1372, zoom: 3.0, bgdy: -60 }, { x: 654, y: 1364, zoom: 3.12, bgdy: -60 }, ramp(tt, c.cut_one, shOf('cords').start, E.inOutSine));
  }
  if (tt < shOf('squeeze').start) return L({ x: 640, y: 1210, zoom: 3.1, bgdy: 30 }, { x: 644, y: 1202, zoom: 3.25, bgdy: 30 }, u('cords'));
  if (tt < shOf('hard').start) return L({ x: 480, y: 1176, zoom: 1.74, bgdy: 90 }, { x: 486, y: 1170, zoom: 1.82, bgdy: 90 }, u('squeeze'));
  if (tt < shOf('see').start) return L({ x: 592, y: 1112, zoom: 2.6, bgdy: 0 }, { x: 596, y: 1106, zoom: 2.72, bgdy: 0 }, u('hard'));
  if (tt < shOf('skinb').start) return null;                                             // the palm's edge (ptEdgeCam, ptPalmCam)
  if (tt < shOf('button').start) {
    if (tt < c.cut_skin) return L({ x: 440, y: 1196, zoom: 1.7, bgdy: 80 }, { x: 446, y: 1190, zoom: 1.78, bgdy: 80 }, ramp(tt, shOf('skinb').start, c.cut_skin, E.inOutSine));
    return L({ x: 306, y: 1224, zoom: 2.5, bgdy: 40 }, { x: 310, y: 1218, zoom: 2.6, bgdy: 40 }, ramp(tt, c.cut_skin, shOf('button').start, E.inOutSine));
  }
  if (tt < shOf('buttonb').start) {
    if (tt < c.cut_any) return L({ x: 372, y: 1196, zoom: 2.05, bgdy: 100 }, { x: 378, y: 1190, zoom: 2.15, bgdy: 100 }, ramp(tt, shOf('button').start, c.cut_any, E.inOutSine));
    return L({ x: 300, y: 1186, zoom: 2.7, bgdy: 60 }, { x: 304, y: 1180, zoom: 2.82, bgdy: 60 }, ramp(tt, c.cut_any, shOf('buttonb').start, E.inOutSine));
  }
  const k = ramp(tt, c.end - 0.62, c.end - 0.12, E.inOutSine);
  return L(L({ x: 600, y: 1096, zoom: 2.92, bgdy: 0 }, { x: 602, y: 1098, zoom: 2.88, bgdy: 0 }, ramp(tt, shOf('buttonb').start, c.end - 0.62, E.inOutSine)), PT_HOOKCAM, k);
}
function ptAng(tt) {
  const inS = (id) => tt >= 0 && tt >= shOf(id).start && tt < shOf(id).end, c = cu();
  let yaw = PT_HOOKANG.yaw, pitch = PT_HOOKANG.pitch;
  if (tt < 0) return { ...PT_HOOKANG };
  if (inS('hookb')) { yaw = -0.95; pitch = 0.1; }
  if (inS('hookc')) { yaw = 0.24; pitch = -0.06; }
  if (inS('answer')) { yaw = -0.45; pitch = 0.1; }
  if (inS('race')) { yaw = 0.18; pitch = 0.0; }
  if (inS('racec')) { yaw = -0.9; pitch = 0.12; }
  if (inS('one')) { yaw = 0.1; pitch = 0.04; }
  if (inS('cords')) { yaw = -0.25; pitch = 0.2; }
  if (inS('squeeze')) { yaw = 0.22; pitch = -0.04; }
  if (inS('hard')) { yaw = 0.06; pitch = 0.08; }
  if (inS('see')) { yaw = -0.42; pitch = 0.06; }
  if (inS('crinkle')) { yaw = -0.5; pitch = 0.1; }
  if (inS('skin')) { yaw = -0.3; pitch = 0.1; }
  if (inS('skinb')) { yaw = 0.2; pitch = 0.0; }
  if (inS('button')) { yaw = 0.2; pitch = 0.02; }
  if (inS('buttonb')) { const k = ramp(tt, c.end - 0.62, c.end - 0.12, E.inOutSine); yaw = lerp(-0.2, PT_HOOKANG.yaw, k); pitch = lerp(0.02, PT_HOOKANG.pitch, k); }
  return { yaw, pitch };
}
// the 3D camera tied to the 2D one (bent-wrist-fist / sign-seven): the wrist lands where the 2D camera puts the world
// wrist, the size follows the zoom, the roll follows the forearm on screen
function ptView(cam, ang) {
  const sc = toScreen(cam, PB.WR[0], PB.WR[1]), el = toScreen(cam, PB.EL[0], PB.EL[1]), D = 55;
  const dx = el[0] - sc[0], dy = el[1] - sc[1], l = Math.hypot(dx, dy) || 1;
  const roll = Math.atan2(-dx / l, dy / l);
  return { yaw: ang.yaw, pitch: ang.pitch, roll, tx: 0, ty: 0, tz: 0, D, cx: sc[0], cy: sc[1], f: PB.PX * D * cam.zoom / 2.9, mirror: true };
}
// a hand point (hand frame, cm) in WORLD coordinates under the hook's framing (for cameras aimed at a part of the hand)
function ptWorld(p, ang, G) {
  const cam = PT_HOOKCAM, P2 = bwProj(ptView(cam, ang || PT_HOOKANG), 0), q = P2.ph(p);
  return [cam.x + (q[0] - W / 2) / cam.zoom, cam.y + (q[1] - H / 2) / cam.zoom];
}
const ptG0 = () => s7Geo({ b: { I: PTP.straight, M: PTP.straight, R: ptMix(PTP.straight, PTP.bow, 0.6), L: PTP.reach }, lean: PT_LEAN, thumb: 1, tgt: 'L', t: 0 });
function ptAimCam(tt, id, p, z0, z1, dx = 0, dy = 0, t1) {
  const sh = shOf(id), q = ptWorld(p, ptAng(tt)), u = ramp(tt, sh.start, t1 === undefined ? sh.end : t1, E.inOutSine);
  return { x: q[0] + dx, y: q[1] + dy - 8 * u, zoom: lerp(z0, z1, u), rot: 0, bgdy: -40 };
}
function ptRingCam(tt) { return ptAimCam(tt, 'hookb', fkSegPt(ptG0(), 'R', 1, 0.1, 'front', 0.3), 3.8, 4.05, 12, 40); }
function ptBandCam(tt) { const G = ptG0(); const a = fkSegPt(G, 'R', 1, 0.45, 'front', 0.9), b = fkSegPt(G, 'L', 1, 0.45, 'front', 0.9); return ptAimCam(tt, 'racec', fkLerp(a, b, 0.5), 4.4, 4.7, 20, 30); }
// the held shot pushes from the whole palm (C) to its pinky edge (X); the crinkle is the edge, closer; the skin muscle the palm
function ptEdgeCam(tt, id) {
  if (id === 'see') {
    const sh = shOf('see'), u = E.inOutSine(ramp(tt, sh.start, sh.end));
    const a = ptWorld([-1.2, 4.6, 1.4], ptAng(tt)), b = ptWorld([-3.0, 3.4, 1.5], ptAng(tt));
    return { x: lerp(a[0], b[0], u) + 40 * (1 - u), y: lerp(a[1], b[1], u) - 20, zoom: lerp(3.45, 4.9, u), rot: 0, bgdy: -40 };
  }
  return ptAimCam(tt, id, [-3.0, 3.4, 1.5], 5.3, 5.55, 0, -20);
}
function ptPalmCam(tt) { return ptAimCam(tt, 'skin', [-1.9, 4.0, 1.4], 3.9, 4.1, 10, 40); }

// ---------------------------------------------------------------- the whole picture at time tt
function ptFrame(tt, t, o = {}) {
  const S = ptS(tt), ang = o.ang || ptAng(tt);
  const G = s7Geo({ b: S.b, lean: PT_LEAN, thumb: S.thumb, tgt: 'L', t });
  let cam = o.cam || ptCam(tt);
  const inS = (id) => tt >= 0 && tt >= shOf(id).start && tt < shOf(id).end;
  if (!cam) {
    if (inS('hookb')) cam = ptRingCam(tt);
    else if (inS('racec')) cam = ptBandCam(tt);
    else if (inS('see')) cam = ptEdgeCam(tt, 'see');
    else if (inS('crinkle')) cam = ptEdgeCam(tt, 'crinkle');
    else cam = ptPalmCam(tt);
  }
  PB_BGDY = cam.bgdy || 0;
  pbBack(cam, t, { soft: cam.zoom > 3 ? 0.95 : 0.72 });
  pbTable(cam);
  applyCam(cam);
  wfLanternPt(PB.LAMP[0], PB.LAMP[1], 1.05, t);
  cfMugPt(ctx, PB.MUG[0] + 560, PB.MUG[1] + 4, 0.9, t);
  const solo = tt >= 0 && ((tt >= cu().cut_skin && tt < shOf('button').start) || (tt >= cu().cut_any && tt < shOf('buttonb').start));   // the raccoon's close-ups
  // the hand's close-ups: his hand alone, so no face is cut by the frame's edge
  const handOnly = tt >= 0 && (['hookb', 'racec', 'cords', 'see', 'crinkle', 'skin'].some(inS) || (inS('one') && tt >= cu().cut_one));
  const hero0 = (solo || handOnly) ? null : pbHero(cam, t, S);
  const hero = hero0 || { head: [PB.HEAD[0], PB.HEAD[1]] };
  // the front of the table over his lower body
  pbTable(cam, { dy: 70, depth: (PB.tableFront - PB.tableY - 70) / (PB.tableFront - PB.tableY) });
  applyCam(cam);
  ptPennants(cam, t);
  applyCam(cam);
  let rac = {};
  const racHidden = S.glass > 0.3 || S.skinGlass > 0.3 || cam.zoom > 3.3 || tt < 0 || handOnly ||
    ['hook', 'answer', 'one', 'hard', 'buttonb'].some(inS);                                   // in or out, never a paw poking in at the edge
  if (!o.noRac && !racHidden) rac = pbRaccoonAt(PB.RAC[0], PB.RAC[1] - 46 * (S.rac.jump || 0), PB.RACS, S.rac);
  BWK.L = handOnly ? 30 : 13.5;                          // his hand alone: the forearm runs on out of the frame, never a stump
  const V = ptView(cam, ang), P2 = bwProj(V, 0);
  screenSpace();
  if (solo) return { S, cam, V, P2, G, hero: { head: [PB.HEAD[0], PB.HEAD[1]] }, rac, band: null, mus: null, cr: null, skm: null };
  if (tt >= shOf('button').start && tt < cu().cut_any) return { S, cam, V, P2, G, hero, rac, band: null, mus: null, cr: null, skm: null };   // his hand is off to the right
  if (hero0 && cam.zoom < 3.2) pbUpperArm(cam, hero0, P2);

  actor(() => bwDraw(ctx, P2, G, { bulge: 0.2 * S.pull }));
  let band = null, mus = null, cr = null, skm = null;
  if (S.glass > 0.01 || S.skinGlass > 0.01) bwGlass(ctx, P2, G, Math.max(S.glass, S.skinGlass), { bulge: 0.2 * S.pull });
  if (S.glass > 0.01) mus = ptMuscle(ctx, gctx, P2, G, { k: S.mus, cordK: S.cordK, pull: S.pull, t });
  if (S.crinkle > 0.01 || S.dim > 0.01) cr = ptCrinkle(ctx, P2, S.crinkle, { dim: Math.max(S.dim, S.crinkle), t });
  if (S.skinGlass > 0.01) skm = ptSkinMuscle(ctx, gctx, P2, S.skinMus, { tug: S.tug, t });
  if (S.band > 0.01) band = ptBandana(ctx, gctx, P2, G, { k: S.band, cinch: S.cinch, t });
  return { S, cam, V, P2, G, hero, rac, band, mus, cr, skm };
}
// the lantern (a practical light, in the glow layer) and an enamel mug on the table
function wfLanternPt(x, y, s, t) {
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
function cfMugPt(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  ellipse(c, 0, 4, 40, 9, 'rgba(40,16,8,0.4)');
  rrect(c, -30, -64, 60, 66, 10); c.fillStyle = '#2F7FD8'; c.fill();
  ellipse(c, 0, -64, 30, 8, '#F4EDE6'); ellipse(c, 0, -63, 24, 5, '#5A3418');
  c.beginPath(); c.arc(32, -34, 15, -1.2, 1.2); c.lineWidth = 7; c.strokeStyle = '#2F7FD8'; c.stroke();
  for (let i = 0; i < 3; i++) { const u = ((t * loopW(0.5) / (Math.PI * 2) + i / 3) % 1 + 1) % 1; c.strokeStyle = rgba('#FFFFFF', 0.25 * (1 - u)); c.lineWidth = 4; c.beginPath(); c.moveTo(-8 + i * 8, -72 - u * 60); c.quadraticCurveTo(4 + i * 8, -90 - u * 60, -6 + i * 8, -110 - u * 60); c.stroke(); }
  c.restore();
}
// a string of camp-games pennants across the back (world coords, behind the table; out of focus with the far camp)
function ptPennants(cam, t) {
  const c = ctx, y0 = 820, cols = ['#E8343C', '#FFD447', '#2F7FD8', '#4DCB72', '#FF9A3C'];
  const P = [];
  for (let i = 0; i <= 12; i++) { const x = -60 + i * 110; P.push([x, y0 + 46 * Math.sin((i / 12) * Math.PI) + 4 * Math.sin(t * 1.3 + i)]); }
  c.save();
  c.globalAlpha = 0.9;
  poly(c, P, 3, '#2A2232');
  for (let i = 0; i < 12; i++) {
    const a = P[i], b = P[i + 1], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 2], sw = 3 * Math.sin(t * 2.1 + i * 1.3);
    c.beginPath(); c.moveTo(a[0] + 8, a[1] + 1); c.lineTo(b[0] - 8, b[1] + 1); c.lineTo(m[0] + sw, m[1] + 58); c.closePath();
    c.fillStyle = cols[i % cols.length]; c.fill();
  }
  c.restore();
}

// ---------------------------------------------------------------- the overlays (labels, rings, bursts)
function ptTag(txt, k, at, col, dx, dy, size = 54, avoid) {
  if (k <= 0.01 || !at) return;
  ctx.save(); ctx.font = `900 ${size}px Montserrat`; const w = ctx.measureText(txt).width + size * 0.9 + 24; ctx.restore();
  let y = clamp(at[1] + dy, 470, 1580);
  const xr = y + size * 0.75 > 1000 ? 860 : 970;
  let x = clamp(at[0] + dx, 110 + w / 2, xr - w / 2);
  if (avoid) {   // keep the pill off a circle (his head on screen)
    const [ax, ay, ar] = avoid, h = size * 1.45;
    if (Math.abs(x - ax) < w / 2 + ar && Math.abs(y - ay) < h / 2 + ar) y = ay + (y > ay ? 1 : -1) * (h / 2 + ar + 10);
    y = clamp(y, 470, 1580);
  }
  s7Tag(txt, x, y, k, col, [at[0], at[1]], size);
}
function ptHeadAt(R) { const hd = toScreen(R.cam, R.hero.head[0], R.hero.head[1]); return [hd[0], hd[1], 130 * R.cam.zoom / 1.6]; }
function ptOverlays(R, tt, t) {
  const S = R.S, P2 = R.P2, G = R.G;
  screenSpace();
  const head = ptHeadAt(R);
  // the tap where the pinky meets the thumb: a white flash and four ticks
  if (S.tap > 0.01 && G.thumbTip) {
    const q = P2.ph(G.thumbTip), k = clamp(S.tap), rr = q[2] * (0.8 + 1.6 * (1 - k));
    softDot(gctx, q[0], q[1], q[2] * 2.2, '#FFFFFF', 0.6 * k);
    paint(() => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.lineCap = 'round'; for (let i = 0; i < 4; i++) { const a = -0.4 + i * (Math.PI / 2); line(ctx, q[0] + Math.cos(a) * rr, q[1] + Math.sin(a) * rr, q[0] + Math.cos(a) * (rr + q[2] * 0.9), q[1] + Math.sin(a) * (rr + q[2] * 0.9), 6, rgba('#FFFFFF', 0.95 * k)); } ctx.restore(); });
  }
  // the bowing ring finger: a red ring round its middle joint
  if (S.bowRing > 0.01 && S.glass < 0.3) { const q = P2.ph(fkSegPt(G, 'R', 1, 0.05, 'front', 0.4)); s7Ring(Math.min(q[0], 960 - q[2] * 2.3), q[1], q[2] * 2.2, clamp(S.bowRing), '#FF5A6E', t); }
  // shake marks at the touching tips while he squeezes
  if (S.press > 0.2 && S.glass < 0.3 && S.skinGlass < 0.3 && tt < shOf('see').start) { const q = P2.ph(fkTip(G, 'L', 0.2)); s7Shake(q[0], q[1], q[2] * 2.0, clamp(S.press) * 0.85, t); }
  if (R.band) ptTag('3-LEGGED RACE', S.raceTag, R.band.mid, '#FF9A3C', -60, 210, 52, head);
  if (R.mus) {
    ptTag('ONE MUSCLE', S.oneTag, R.mus.belly, '#FFD447', -230, 120, 56, head);
    ptTag('RING + PINKY', S.bothTag, R.mus.ringMid || R.mus.split, '#FFD447', -230, -190, 56, head);
    if (S.bothTag > 0.01) for (const k of ['R', 'L']) { const q = P2.ph(fkTip(R.G, k, -0.3)); softDot(gctx, q[0], q[1], q[2] * 2.6, '#FFE27A', 0.55 * S.bothTag); s7Ring(q[0], q[1], q[2] * 1.5, clamp(S.bothTag) * 0.9, '#FFD447', t); }
  }
  if (R.skm) ptTag('SKIN MUSCLE', S.skinTag, R.skm.at, '#7FE9FF', -170, -330, 56, head);
  // the held shot: a soft ring on the palm's edge (where to look) and its label
  if (S.edgeRing > 0.01) { const q = P2.ph([-2.95, 3.4, 1.5]), pl = tt >= 0 ? popK(tt, cu().edge - 0.03, cu().edge + 0.4, 0.06, 0.3) : 0; s7Ring(q[0], q[1], q[2] * 2.4 * (1 + 0.3 * pl), clamp(S.edgeRing) * 0.9, pl > 0.3 ? '#FFFFFF' : '#7FE9FF', t); }
  if (S.edgeTag > 0.01) { const q = P2.ph([-3.1, 3.4, 1.5]); ptTag('PALM EDGE', S.edgeTag, [q[0], q[1]], '#7FE9FF', -120, -380, 60, head); }
  // the instruction at frame 0 (and the loop): PINKY TO THUMB, pointing at where they meet
  if (S.pinkyTag > 0.01 && S.glass < 0.3) { const q = P2.ph(G.thumbTip || fkTip(G, 'L', 0.2)); s7Tag('PINKY TO THUMB', 694, 548, clamp(S.pinkyTag), '#7FE9FF', [q[0], q[1]], 50); }
  // the score of the first try: ✓ ✓ over index and middle, ✗ over the bowing ring finger, ✓ where pinky meets thumb
  if (S.ticks > 0.01) {
    const k = clamp(S.ticks);
    for (const f of ['I', 'M']) { const q = P2.ph(fkTip(G, f, 1.6)); ptMark(q[0], q[1] - 20, q[2] * 1.6, k, true); }
    const qr = P2.ph(fkTip(G, 'R', 1.4)); ptMark(qr[0] + 10, qr[1] - 30, qr[2] * 1.9, k, false);
  }
  if (S.burst > 0.01) { const q = P2.ph([-2.95, 3.4, 1.5]); s7Burst(clamp(q[0] - 230, 330, 700), clamp(q[1] - 420, 540, 820), 0.85, S.burst, 'CRINKLE!', '#4DFFB4', -0.1, 104); }
  // the raccoon's perfect test (a ✓ by its paw) and its squeeze (shake marks round its paw)
  if (R.rac && R.rac.pinkyW) {
    const q = toScreen(R.cam, R.rac.pinkyW[0], R.rac.pinkyW[1]), c = cu();
    const ok = tt >= 0 ? popK(tt, c.racstraight + 0.25, shOf('race').start - 0.05, 0.1, 0.1) : 0;
    if (ok > 0.01) ptMark(q[0] + 78 * R.cam.zoom / 1.8, q[1] - 70 * R.cam.zoom / 1.8, 46 * R.cam.zoom / 1.8, ok, true);
    const sq = tt >= 0 ? popK(tt, c.press, shOf('hard').start, 0.1, 0.08) + popK(tt, c.racsq, c.puff, 0.1, 0.08) : 0;
    if (sq > 0.01) s7Shake(q[0], q[1] - 10, 58 * R.cam.zoom / 1.8, clamp(sq), t);
  }
  // the raccoon's ring finger bowing (the button)
  if (R.rac && R.rac.pinkyW && S.racBandTag > 0.01) { const q = toScreen(R.cam, R.rac.pinkyW[0], R.rac.pinkyW[1] - 30); ptTag('3-LEGGED RACE', S.racBandTag, [q[0], q[1]], '#FF9A3C', -120, -260, 54); }
  if (R.rac && R.rac.ring && S.racRing > 0.01) { const q = toScreen(R.cam, PB.RAC[0] + R.rac.ring[0] * PB.RACS, PB.RAC[1] + R.rac.ring[1] * PB.RACS); s7Ring(q[0], q[1], 34 * R.cam.zoom / 1.8, clamp(S.racRing), '#FF5A6E', t); }
}
// in the hand's close-ups (no hero drawn): his arm from the 3D forearm's elbow on down and out of the frame (skin, then the
// coat's sleeve), along the direction the forearm already runs, so the forearm never ends in a stump
function ptSleeveOff(cam, P2) {
  const wr = P2.pa([0, 0, 0]), el = P2.pa([0, -BWK.L * 0.97, 0]);
  const dx = el[0] - wr[0], dy = el[1] - wr[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
  const w = 42 * cam.zoom, far = [el[0] + ux * 2400 - 0.35 * 2400, el[1] + uy * 2400];
  const mid = [el[0] + ux * w * 1.2, el[1] + uy * w * 1.2];
  actor(() => {
    line(ctx, el[0] - ux * w * 0.3, el[1] - uy * w * 0.3, mid[0], mid[1], w * 0.86, CAMPPAL.skin);
    line(ctx, mid[0], mid[1], far[0], far[1], w * 1.04, CAMPPAL.coat);
  });
}
// a big tick (ok) or cross (not ok) in a dark disc (screen space)
function ptMark(x, y, r, k, ok) {
  if (k <= 0.01) return;
  const s = E.outBack(clamp(k), 2.4) * Math.max(26, r);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(x, y); ctx.scale(s / 40, s / 40);
  circle(ctx, 0, 0, 40, '#141428'); ctx.lineWidth = 6; ctx.strokeStyle = ok ? '#4DFFB4' : '#FF5A6E'; ctx.beginPath(); ctx.arc(0, 0, 40, 0, 7); ctx.stroke();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 11; ctx.strokeStyle = ok ? '#4DFFB4' : '#FF5A6E';
  ctx.beginPath();
  if (ok) { ctx.moveTo(-17, 2); ctx.lineTo(-5, 15); ctx.lineTo(19, -14); }
  else { ctx.moveTo(-15, -15); ctx.lineTo(15, 15); ctx.moveTo(15, -15); ctx.lineTo(-15, 15); }
  ctx.stroke();
  ctx.restore();
  gctx.save(); gctx.setTransform(0.5, 0, 0, 0.5, 0, 0); gctx.globalCompositeOperation = 'destination-out'; gctx.fillStyle = 'rgba(0,0,0,0.85)';
  gctx.beginPath(); gctx.arc(x, y, s * 1.15, 0, 7); gctx.fill(); gctx.restore();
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

// ---------------------------------------------------------------- every shot
function ptShot(lt, t, shot) {
  const R = ptFrame(t, t);
  ptOverlays(R, t, t);
  const hp = R.P2.ph([0.2, 8, 1]), hd = toScreen(R.cam, R.hero.head[0], R.hero.head[1]);
  if (['see', 'skin', 'racec', 'hookb'].includes(shot.id)) return { glow: 0.8, focus: [clamp(hp[0], 260, 820), clamp(hp[1], 480, 1080)] };
  if (['skinb', 'button'].includes(shot.id) && R.rac && R.rac.paw) { const q = toScreen(R.cam, R.rac.paw[0], R.rac.paw[1]); return { glow: 0.8, focus: [clamp(q[0], 260, 820), clamp(q[1], 480, 1080)] }; }
  return { glow: 0.8, focus: [clamp((hp[0] + hd[0]) / 2, 260, 820), clamp((hp[1] + hd[1]) / 2, 480, 1080)] };
}
for (const id of ['hook', 'hookb', 'hookc', 'answer', 'race', 'racec', 'one', 'cords', 'squeeze', 'hard', 'see', 'crinkle', 'skin',
  'skinb', 'button', 'buttonb']) SC[id] = ptShot;

// ---------------------------------------------------------------- the cover: his hand, pinky on the thumb, the ring finger bowing (ringed)
SC.cover = (lt, t, shot) => {
  const c = cu(), tt = c.bow + 0.5;
  const R = ptFrame(tt, t, { cam: { x: 566, y: 1046, zoom: 2.2, rot: 0, bgdy: 0 }, ang: { yaw: -0.3, pitch: 0.06 }, noRac: true });
  screenSpace();
  const q = R.P2.ph(fkSegPt(R.G, 'R', 1, 0.05, 'front', 0.4));
  s7Ring(q[0], q[1], q[2] * 2.6, 1, '#FF5A6E', 0);
  bigWord('PINKY', 330, 520, 160, '#FFFFFF', 1, -0.06);
  bigWord('TO THUMB?', 450, 690, 150, '#FFD447', 1, -0.06);
  return { glow: 0.8, noCaptions: true };
};

function initScenes2() { initCamp(); }
