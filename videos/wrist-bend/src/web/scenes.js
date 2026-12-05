// Which Way Does Your Hand Bend FURTHER? ✋ — the shots. Each SC.<id>(lt, t, shot) draws one frame (lt = seconds inside
// the shot, t = seconds in the video) and returns post options for main.js: {glow, push, blur, zblur, focus, ...}.
// Every beat comes from a cue: cu().name (timeline.json), never a typed-in time.
// Worlds: camp.js (the campsite at night), fist3d.js + bwhand.js + s7_world.js (sign-seven's 3D hand), pb_world.js
// (pinky-bend's picnic table and raccoon, with score cards), wb_world.js (the sideways wrist, the bones, the arcs, the
// poking finger, darts, the dartboard, the cave). The table part of the Short is ONE state over time (`wbS(tt)`, valid at
// negative time for the loop): every table shot draws from it, so nothing jumps between framings.
'use strict';

const cu = () => TLd.cues;
const shOf = (id) => TLd.shots.find((s) => s.id === id) || { id, start: 1e9, end: 1e9 };   // the cover's one-shot timeline has none

// ---------------------------------------------------------------- the light of each place (reference/visual.md "The light")
const WB_LIGHT = { ...LIGHTS.lanterns, keyFrom: [0.55, -0.83], rim: [1.0, 0.68, 0.38], rimFrom: [0.85, -0.35], rimAmt: 1.15, pool: 0.45 };
const WB_INSIDE = { ...LIGHTS.lanterns, keyFrom: [0.4, -0.9], rim: [0.6, 0.9, 1.0], rimFrom: [0.8, -0.4], rimAmt: 1.0, pool: 0.4 };
const WB_BOARD = { ...LIGHTS.lanterns, key: [-0.2, -0.85, 0.48], rim: [1.0, 0.78, 0.5], rimAmt: 1.1, pool: 0.5 };
const WB_TORCH = { ...LIGHTS.lanterns, keyFrom: [-0.9, -0.4], rim: [1.0, 0.62, 0.3], rimFrom: [-0.9, -0.3], rimAmt: 0.9, pool: 0.3 };
setLights({ hook: WB_LIGHT, hookb: WB_LIGHT, answer: WB_LIGHT, door: WB_INSIDE, bump: WB_INSIDE, slam: WB_INSIDE,
  pinky: WB_INSIDE, room: WB_LIGHT, dart: WB_LIGHT, aim: WB_LIGHT, smooth: WB_BOARD, fav: WB_LIGHT, tools: WB_TORCH,
  button: WB_LIGHT, cover: WB_LIGHT });

function wbBlink(tt, w = 0.45) { const u = ((tt * loopW(w) / (Math.PI * 2) + 0.3) % 1 + 1) % 1; return u < 0.03 ? Math.sin(u / 0.03 * Math.PI) : 0; }

// ---------------------------------------------------------------- the hand's two poses
const WB_FLAT = { I: S7P.straight, M: S7P.straight, R: S7P.straight, L: S7P.straight };
const WB_FLAT_LEAN = { I: -0.035, M: 0.0, R: 0.025, L: 0.07 };
const WB_PINCH = { I: [0.62, 0.92, 0.42], M: [0.78, 1.12, 0.55], R: [0.98, 1.32, 0.66], L: [1.08, 1.42, 0.72] };
const WB_DART_DIR = [0.12, 0.32, 1.0];          // the dart in the pinch points out of the palm (at the board), a little up

// ---------------------------------------------------------------- the state of the table at time tt
// tt = video seconds; negative = the Short's last frames (the loop), which run into frame 1
function wbS(tt) {
  const c = cu(), S = {}, TS = WB.thumbStop, PS = WB.pinkyStop, REST = WB.rest;
  const r = (a, b, e = E.inOutCubic) => (tt < 0 ? 0 : ramp(tt, a, b, e));
  const end = c.end;
  // ---- the sideways tip (d: + thumb side, - pinky side) and the bend (th: + toward the palm)
  let d = REST, th = 0, dart = 0;
  if (tt >= 0) {
    d = lerp(REST, PS, r(c.tip, c.pinky0_end, E.inOutSine));                                        // the hook: out to the pinky stop
    d = lerp(d, TS, r(c.now1 - 0.05, c.jam1, E.inCubic));                                           // swing over: STOP
    d -= 0.045 * popK(tt, c.jam1, c.jam1 + 0.3, 0.04, 0.22);                                        // the bump back off the stop
    d = lerp(d, 0.1, r(c.glass, c.glass + 0.42)); d = lerp(d, TS, r(c.bonk1 - 0.3, c.bonk1, E.inCubic));   // the doorstop again
    d -= 0.04 * popK(tt, c.bonk1, c.bonk1 + 0.3, 0.04, 0.22);
    d = lerp(d, 0.04, r(shOf('bump').start - 0.05, shOf('bump').start + 0.3));                     // relaxed for the bump
    d = lerp(d, 0.2, r(c.a2, c.slams - 0.05, E.inOutSine)); d = lerp(d, TS, r(c.slams - 0.05, c.bonk2, E.inCubic));
    d -= 0.04 * popK(tt, c.bonk2, c.bonk2 + 0.3, 0.04, 0.22);
    d = lerp(d, -0.38, r(c.pinky2 - 0.05, c.side2_end, E.inOutCubic)); d = lerp(d, PS, r(c.stops, c.squish, E.inOutCubic));
    d = lerp(d, -0.08, r(c.tons - 0.3, c.tons + 0.05, E.inOutSine)); d = lerp(d, PS, r(c.tons + 0.05, c.room, E.outCubic));
    // the dart: cocked back and toward the thumb, practice swings along the diagonal, the throw
    if (tt >= shOf('dart').start - 0.02 && tt < shOf('tools').start) {
      dart = 1;
      const cockD = 0.26, cockT = -0.6, flD = -0.5, flT = 0.72;
      let u = r(c.now3, c.diag, E.inOutSine) * 0;                                                 // u: 0 cocked .. 1 flicked
      const sw = (a, b) => r(a, b, E.inOutSine);
      u = sw(c.diag, c.diag + 0.42) - sw(c.diag + 0.5, c.diag_end + 0.2) + sw(c.throwing - 0.1, c.throwing + 0.3) - sw(c.dart_w - 0.05, c.dart_end + 0.35);
      u = clamp(u);
      if (tt >= c.release - 0.02) u = r(c.release - 0.02, c.release + 0.13, E.inCubic);           // the throw
      if (tt >= shOf('fav').start) u = 1 - r(shOf('fav').start, c.flick - 0.05, E.inOutSine) + r(c.flick, c.flick + 0.3, E.inOutSine);
      d = lerp(cockD, flD, u); th = lerp(cockT, flT, u);
      S.dartU = u;
    }
    // the button: the thumb side again, twice (BONK, BONK), then back to frame 0's pinky-side tip
    if (tt >= shOf('button').start - 0.05) {
      d = lerp(-0.1, TS, r(c.thumb3, c.side3_end, E.inCubic));
      d -= 0.06 * popK(tt, c.side3_end, c.side3_end + 0.5, 0.04, 0.3);
      d = lerp(d, TS, r(c.bonk3 - 0.22, c.bonk3, E.inCubic)); d -= 0.035 * popK(tt, c.bonk3, c.bonk3 + 0.3, 0.04, 0.2);
      d = lerp(d, REST, r(c.back, end - 0.1, E.inOutSine));
    }
  }
  const atStop = tt < 0 ? 0 : clamp((d - (TS - 0.03)) / 0.03);
  S.trem = 0.5 * atStop * (r(c.jam1, c.jam1 + 0.2) * (1 - r(shOf('door').start, shOf('door').start + 0.2)));
  d += S.trem * 0.012 * Math.sin(tt * 41);
  S.d = d; S.th = th; S.dart = dart;
  S.pose = dart ? WB_PINCH : WB_FLAT;
  S.released = tt >= c.release + 0.08 && tt < shOf('fav').start;   // the dart has gone
  // ---- the glass and the bones
  const inG = tt >= shOf('door').start - 0.01 && tt < shOf('room').start;
  S.glass = inG ? r(c.glass, c.glass + 0.28) : 0;
  S.knob = inG ? Math.max(popK(tt, c.door1 - 0.05, shOf('pinky').start, 0.12, 0.3), 0.35) : 0;
  S.hit = popK(tt, c.bonk1, c.bonk1 + 0.5, 0.03, 0.4) + popK(tt, c.bonk2, c.bonk2 + 0.5, 0.03, 0.4);
  S.short = popK(tt, c.stops - 0.05, shOf('room').start, 0.15, 0.1);
  S.squish = clamp((-d - 0.36) / 0.26);
  // ---- the poking finger (the bump)
  S.poke = tt >= shOf('bump').start - 0.05 && tt < shOf('slam').start ? r(shOf('bump').start - 0.05, c.press) : 0;
  S.press = popK(tt, c.press, c.bump_end + 0.1, 0.08, 0.2);
  // ---- the arcs: green (the pinky side, how far it went), red (the thumb side) and the stop bar
  S.arcG = tt < 0 ? 1 : (inG || dart ? 0 : 1);
  S.arcR = tt < 0 ? 0 : (r(c.now1, c.now1 + 0.1) * (inG || dart ? 0 : 1)) * (1 - r(shOf('room').start - 0.01, shOf('room').start)) +
    (tt >= shOf('button').start ? 1 - r(c.back - 0.1, c.back + 0.25) : 0);
  S.stopBar = (popK(tt, c.jam1, shOf('door').start, 0.06, 0.05) + popK(tt, c.side3_end, c.back, 0.06, 0.2)) * (inG ? 0 : 1);
  S.maxP = tt < 0 ? -d : Math.max(0.42, Math.min(0.62, -Math.min(d, -0.42)));
  S.labG = tt < 0 ? 1 : (inG || dart ? 0 : 1) * (tt >= shOf('button').start ? 1 - r(c.back - 0.1, c.back + 0.2) * 0 : 1);
  S.labR = tt < 0 ? 0 : S.arcR * r(c.jam1 - 0.05, c.jam1 + 0.15);
  S.pinkyPop = tt < 0 ? 0 : popK(tt, c.pinky0 - 0.02, c.pinky0 + 0.45, 0.06, 0.3);
  const ffHide = tt < 0 ? 0 : popK(tt, c.ff - 0.06, c.ff + 0.66, 0.06, 0.08);   // the labels make way for the flash-forward's window
  S.labR *= 1 - ffHide; S.labG *= 1 - ffHide;
  // ---- labels
  S.doorTag = popK(tt, c.door1 + 0.05, shOf('bump').start - 0.08, 0.1, 0.12);
  S.boneTag = popK(tt, c.bone2 - 0.02, c.slams + 0.6, 0.1, 0.12);
  S.cushTag = popK(tt, c.stops - 0.05, shOf('room').start - 0.05, 0.1, 0.1);
  S.bumpRing = popK(tt, c.press, shOf('slam').start - 0.06, 0.1, 0.1);
  S.doorStamp = popK(tt, c.bonk3, c.back + 0.1, 0.03, 0.25);
  S.doorStampIn = popK(tt, c.bonk3, 1e9, 0.03, 0.25);       // the stamp's way in only: its exit is a fade (S.doorStamp)
  // ---- the raccoon (the running device: its score cards 3, 7, 10)
  let arms = 'rest', mood = 'calm', card = '', cardK = 0, look = [0.75, -0.5], peek = 0, hop = 0;
  if (tt >= 0) {
    if (tt >= c.now1) { mood = 'curious'; look = [0.85, -0.7]; }
    if (tt >= c.card3 - 0.05) { arms = 'card'; card = '3'; cardK = r(c.card3 - 0.05, c.card3 + 0.25, E.outCubic); mood = 'deadpan'; look = [0.6, -0.3]; }
    if (tt >= shOf('room').start) { card = '7'; cardK = r(c.card7 - 0.05, c.card7 + 0.25, E.outCubic); mood = 'smirk'; }
    if (tt >= shOf('aim').start) { arms = 'card'; card = '?'; cardK = r(shOf('aim').start, shOf('aim').start + 0.3, E.outCubic); mood = 'shock'; look = [0.8, -0.6]; S.cardLow = 1; }
    if (tt >= c.cut_ten - 0.02) { arms = 'card'; card = '10'; cardK = r(c.card10 - 0.08, c.card10 + 0.2, E.outCubic); mood = 'laugh'; peek = 0; hop = popK(tt, c.card10, c.card10 + 0.55, 0.1, 0.35); }
    if (tt >= shOf('button').start) { arms = 'rest'; card = ''; cardK = 0; mood = 'deadpan'; look = [0.7, -0.4]; }
    if (cardK < 0.02 && arms === 'card') arms = 'rest';
  }
  if (tt >= c.dart_w - 0.03 && arms === 'card' && card === '?') cardK = cardK * (1 - 0.75 * popK(tt, c.dart_w - 0.03, c.release + 0.1, 0.08, 0.15));
  S.dartGlint = tt < 0 ? 0 : popK(tt, c.dart_w - 0.02, c.dart_w + 0.4, 0.05, 0.25);
  S.rac = { arms, mood, card, cardK, look, peek, hop, cardLow: tt >= shOf('aim').start && tt < c.cut_ten - 0.02 ? 1 : 0, blink: wbBlink(tt + 0.7, 0.5), cardCol: card === '10' ? '#E0283C' : '#1C1C26' };
  // ---- his face
  const lookHand = { lookX: 0.85, lookY: -0.45 };
  let f = { ...FACES.calm, ...lookHand, mouth: 'flat', mouthOpen: 0.1, eyeOpen: 1.0 };
  if (tt >= 0) {
    f = lerpFace(f, { ...FACES.nervous, ...lookHand, mouth: 'grimace', mouthOpen: 0.35, eyeOpen: 1.05 }, r(c.now1, c.thumb1));
    f = lerpFace(f, { ...FACES.startled, ...lookHand, eyeOpen: 1.3, mouth: 'o', mouthOpen: 0.45 }, r(c.jam1 - 0.03, c.jam1 + 0.12));
    f = lerpFace(f, { ...FACES.annoyed, lookX: -0.1, lookY: 0.1, mouth: 'flat', mouthOpen: 0.1 }, r(c.stuck, c.stuck + 0.2));
    f = lerpFace(f, { ...FACES.startled, ...lookHand, eyeOpen: 1.25, mouth: 'o', mouthOpen: 0.5 }, r(c.glass, c.glass + 0.2));
    f = lerpFace(f, { ...FACES.shock, ...lookHand, mouthOpen: 0.7 }, r(c.bonk1 - 0.02, c.bonk1 + 0.1));
    f = lerpFace(f, { ...FACES.calm, lookX: 0.6, lookY: 0.2, mouth: 'o', mouthOpen: 0.3, eyeOpen: 1.1 }, r(c.feel, c.feel + 0.2));
    f = lerpFace(f, { ...FACES.worried, ...lookHand, mouth: 'grimace', mouthOpen: 0.45 }, r(c.a2, c.a2 + 0.2));
    f = lerpFace(f, { ...FACES.shock, ...lookHand, mouthOpen: 0.8 }, r(c.bonk2 - 0.02, c.bonk2 + 0.1));
    f = lerpFace(f, { ...FACES.grin, ...lookHand, eyeOpen: 1.1 }, r(c.pinky2, c.pinky2 + 0.2));
    f = lerpFace(f, { ...FACES.grin, lookX: -0.8, lookY: 0.3, eyeOpen: 1.0 }, r(c.tons - 0.1, c.tons + 0.15));
    f = lerpFace(f, { ...FACES.calm, lookX: 0.0, lookY: 0.05, mouth: 'flat', mouthOpen: 0.05, eyeOpen: 0.9, shutR: 1 }, r(c.now3 - 0.1, c.now3 + 0.15));
    f = lerpFace(f, { ...FACES.grin, lookX: 0.1, lookY: 0.0, eyeOpen: 1.2, shutR: 0 }, r(c.release + 0.05, c.release + 0.2));
    f = lerpFace(f, { ...FACES.grin, lookX: 0.3, lookY: -0.2, eyeOpen: 0.95, browR: -0.6 }, r(shOf('fav').start, shOf('fav').start + 0.2));
    f = lerpFace(f, { ...FACES.annoyed, ...lookHand, mouth: 'flat', mouthOpen: 0.05, eyeOpen: 0.75 }, r(c.thumb3, c.thumb3 + 0.2));
    f = lerpFace(f, { ...FACES.annoyed, lookX: 0.0, lookY: 0.05, mouth: 'flat', mouthOpen: 0.05, eyeOpen: 0.7 }, r(c.still, c.still + 0.2));
    f = lerpFace(f, { ...FACES.calm, ...lookHand, mouth: 'flat', mouthOpen: 0.1, eyeOpen: 1.0 }, r(c.back, end - 0.1));
  }
  S.face = f;
  S.hrot = tt < 0 ? 0.02 : 0.02 - 0.06 * popK(tt, c.jam1, c.stuck + 0.2, 0.06, 0.2) - 0.05 * popK(tt, c.bonk2, c.pinky2, 0.06, 0.2)
    + 0.06 * popK(tt, c.release, shOf('tools').start, 0.1, 0.2) - 0.04 * popK(tt, c.bonk3, c.back, 0.06, 0.2);
  S.hdy = tt < 0 ? 0 : -12 * popK(tt, c.jam1, c.jam1 + 0.4, 0.04, 0.3) - 10 * popK(tt, c.bonk1, c.bonk1 + 0.4, 0.04, 0.3);
  S.hdx = tt < 0 ? 0 : -34 * clamp((d - 0.1) / 0.22);           // he leans away from his own fingers at the thumb stop
  return S;
}

// ---------------------------------------------------------------- the cameras of the table
// 2D camera per shot (x, y, zoom, rot; bgdy: the camera's height for the far camp) and the hand's view angles
const WB_HOOKCAM = { x: 662, y: 1158, zoom: 2.1, rot: 0, bgdy: 0 };
function wbCamL(a, b, k) { return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), zoom: lerp(a.zoom, b.zoom, k), rot: 0, bgdy: lerp(a.bgdy || 0, b.bgdy || 0, k) }; }
function wbCam(tt) {
  const c = cu(), L = wbCamL, u = (id) => ramp(tt, shOf(id).start, shOf(id).end, E.inOutSine);
  const seg = (a, b, t0, t1) => L(a, b, ramp(tt, t0, t1, E.inOutSine));
  if (tt < 0) return { ...WB_HOOKCAM };
  if (tt < shOf('hookb').start) return L(WB_HOOKCAM, { x: 665, y: 1155, zoom: 2.18 }, u('hook'));
  if (tt < shOf('answer').start) return L({ x: 560, y: 1185, zoom: 1.5, bgdy: 110 }, { x: 566, y: 1179, zoom: 1.57, bgdy: 110 }, u('hookb'));
  if (tt < shOf('door').start) return L({ x: 528, y: 1240, zoom: 1.55, bgdy: -60 }, { x: 534, y: 1232, zoom: 1.62, bgdy: -60 }, u('answer'));
  if (tt < shOf('bump').start) return L({ x: 636, y: 1150, zoom: 2.45, bgdy: -20 }, { x: 634, y: 1154, zoom: 2.58, bgdy: -20 }, u('door'));
  if (tt < shOf('slam').start) return L({ x: 676, y: 1262, zoom: 4.3, bgdy: 30 }, { x: 674, y: 1258, zoom: 4.55, bgdy: 30 }, u('bump'));
  if (tt < shOf('pinky').start) {
    if (tt < c.cut_slam) return seg({ x: 616, y: 1176, zoom: 2.8, bgdy: -30 }, { x: 614, y: 1180, zoom: 2.92, bgdy: -30 }, shOf('slam').start, c.cut_slam);
    return seg({ x: 680, y: 1278, zoom: 5.2, bgdy: 0 }, { x: 678, y: 1280, zoom: 5.45, bgdy: 0 }, c.cut_slam, shOf('pinky').start);
  }
  if (tt < shOf('room').start) {
    if (tt < c.cut_short) return seg({ x: 650, y: 1170, zoom: 2.2, bgdy: 40 }, { x: 654, y: 1166, zoom: 2.3, bgdy: 40 }, shOf('pinky').start, c.cut_short);
    return seg({ x: 728, y: 1286, zoom: 4.4, bgdy: 20 }, { x: 730, y: 1284, zoom: 4.6, bgdy: 20 }, c.cut_short, shOf('room').start);
  }
  if (tt < shOf('dart').start) return L({ x: 548, y: 1192, zoom: 1.3, bgdy: 60 }, { x: 552, y: 1186, zoom: 1.37, bgdy: 60 }, u('room'));
  if (tt < shOf('aim').start) return L({ x: 640, y: 1150, zoom: 2.4, bgdy: -30 }, { x: 642, y: 1146, zoom: 2.5, bgdy: -30 }, u('dart'));
  if (tt < shOf('smooth').start) return L({ x: 520, y: 1140, zoom: 1.78, bgdy: 0 }, { x: 526, y: 1128, zoom: 1.92, bgdy: 0 }, u('aim'));
  if (tt < shOf('fav').start) return seg({ x: 510, y: 1190, zoom: 1.45, bgdy: 70 }, { x: 514, y: 1184, zoom: 1.5, bgdy: 70 }, c.cut_ten, shOf('fav').start);
  if (tt < shOf('tools').start) {
    if (tt < c.cut_grin) return seg({ x: 620, y: 1136, zoom: 2.05, bgdy: 0 }, { x: 624, y: 1130, zoom: 2.15, bgdy: 0 }, shOf('fav').start, c.cut_grin);
    return null;                                                                   // his eyes and grin (wbFaceCam)
  }
  const b = shOf('button'), k = ramp(tt, c.back, c.end - 0.12, E.inOutSine);
  if (tt < c.cut_still) return seg({ x: 596, y: 1156, zoom: 2.05, bgdy: -40 }, { x: 602, y: 1150, zoom: 2.12, bgdy: -40 }, b.start, c.cut_still);
  return L(seg({ x: 604, y: 1146, zoom: 2.42, bgdy: 0 }, { x: 603, y: 1144, zoom: 2.48, bgdy: 0 }, c.cut_still, c.back), WB_HOOKCAM, k);
}
function wbAng(tt) {
  const inS = (id) => tt >= 0 && tt >= shOf(id).start && tt < shOf(id).end, c = cu();
  let yaw = 0.12, pitch = 0.06;
  if (inS('hookb')) { yaw = 0.24; pitch = -0.08; }
  if (inS('answer')) { yaw = 0.16; pitch = 0.14; }
  if (inS('door')) { yaw = 0.06; pitch = 0.04; }
  if (inS('bump')) { yaw = 0.42; pitch = 0.08; }
  if (inS('slam')) { yaw = tt < c.cut_slam ? 0.1 : 0.04; pitch = 0.05; }
  if (inS('pinky')) { yaw = tt < c.cut_short ? 0.0 : -0.06; pitch = 0.05; }
  if (inS('room')) { yaw = 0.18; pitch = -0.02; }
  if (inS('dart')) { yaw = -0.78; pitch = 0.06; }
  if (inS('aim')) { yaw = 0.06; pitch = 0.02; }
  if (inS('smooth')) { yaw = 0.2; pitch = 0.0; }
  if (inS('fav')) { yaw = -0.42; pitch = 0.04; }
  if (inS('button')) { const k = ramp(tt, c.back, c.end - 0.12, E.inOutSine); yaw = lerp(0.2, 0.12, k); pitch = lerp(0.02, 0.06, k); }
  return { yaw, pitch };
}
function wbFaceCam(tt) {
  const c = cu(), u = ramp(tt, c.cut_grin, shOf('tools').start, E.inOutSine);
  return { x: PB.HEAD[0] + 30, y: PB.HEAD[1] + 50, zoom: lerp(3.4, 3.62, u), rot: 0, bgdy: 30 };
}

// ---------------------------------------------------------------- the whole table picture at time tt
function wbFrame(tt, t, o = {}) {
  const c = cu(), S = wbS(tt), ang = o.ang || wbAng(tt);
  const G = s7Geo({ b: S.pose, lean: S.dart ? undefined : WB_FLAT_LEAN, thumb: S.dart ? 1 : 0, tgt: 'I', t });
  let cam = o.cam || wbCam(tt);
  if (!cam) cam = wbFaceCam(tt);
  PB_BGDY = cam.bgdy || 0;
  pbBack(cam, t, { soft: cam.zoom > 3 ? 0.95 : 0.72 });
  pbTable(cam);
  applyCam(cam);
  wfLanternPb(PB.LAMP[0], PB.LAMP[1], 1.05, t);
  const hero = pbHero(cam, t, S);
  pbTable(cam, { dy: 70, depth: (PB.tableFront - PB.tableY - 70) / (PB.tableFront - PB.tableY) });
  applyCam(cam);
  cfMugPb(ctx, PB.MUG[0] + 640, PB.MUG[1] + 40, 0.9, t);
  // two spare darts and a chalk tally on the table
  wbDart2D(ctx, 470, 1440, -0.12, 7.5); wbDart2D(ctx, 500, 1462, -0.05, 7.5, { flight: ['#3BC8FF', '#FFD447'] });
  let rac = {};
  if (!o.noRac && S.glass < 0.3 && cam.zoom < 1.95) {          // in the close shots it would be a stray tail at the edge
    const hop = S.rac.hop || 0;
    rac = pbRaccoonAt(PB.RAC[0], PB.RAC[1] - 70 * hop, PB.RACS, { ...S.rac, t });
  }
  const V = pbView(cam, ang), P2 = wbProj(V, S.d, S.th);
  screenSpace();
  // his left upper arm to the 3D forearm, his right arm to the poking finger, then the hand (with a dart) in its depth sort
  if (cam.zoom < 3.5) pbUpperArm(cam, hero, P2);              // in the extreme close-ups the sleeve would be a band at the edge
  let poke = null;
  if (S.poke > 0.01) { poke = wbPokeGeo(P2, S.poke, S.press); pbGripArm(cam, hero, poke.wr); }
  const items = [];
  if (S.dart && !S.released && G.thumbTip) items.push(wbDartItem(ctx, P2.ph, [G.thumbTip[0] - 0.2, G.thumbTip[1] - 0.6, G.thumbTip[2] + 0.2], WB_DART_DIR));
  // the range gauge behind the hand: green how far the pinky side went, red how far the thumb side went
  const G0 = s7Geo({ b: WB_FLAT, lean: WB_FLAT_LEAN, thumb: 0, t: 0 });
  if (S.arcG > 0.01) wbWedge(V, G0, S.d < -0.02 ? S.d : -S.maxP, WBC.green, (S.d < -0.02 ? 0.3 : 0.16) + 0.22 * (S.pinkyPop || 0));
  if (S.arcR > 0.01 && S.d > 0.02) wbWedge(V, G0, S.d, WBC.red, 0.32, false);
  actor(() => wbDraw(ctx, P2, G, { items }));
  let bones = {};
  if (S.glass > 0.01) {
    wbGlass(ctx, P2, G, S.glass);
    bones = wbBones(ctx, gctx, P2, { k: clamp(S.glass * 1.4), knob: S.knob, hit: S.hit, squish: S.squish, short: S.short });
  }
  if (poke) actor(() => wbPokeDraw(ctx, poke));
  return { S, cam, V, P2, G, hero, rac, bones, poke };
}
// a little wooden sign on a post behind the table: CAMP DARTS (world)
function wbSign(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rrect(c, -10, -20, 20, 200, 6); c.fillStyle = '#4A2C18'; c.fill();
  c.save(); c.rotate(-0.05);
  rrect(c, -150, -120, 300, 110, 12); c.fillStyle = '#5A3620'; c.fill();
  rrect(c, -140, -111, 280, 92, 9); c.fillStyle = '#8A5A34'; c.fill();
  for (let i = 0; i < 3; i++) line(c, -136, -90 + i * 26, 136, -90 + i * 26, 2, 'rgba(60,30,12,0.4)');
  c.font = '900 50px Montserrat'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#FFE7B8';
  c.fillText('CAMP DARTS', 0, -64);
  c.restore();
  c.restore();
  // a string of warm bulbs over it (in the glow layer)
  for (let i = 0; i < 6; i++) {
    const bx = x - 170 + i * 68, by = y - 160 + 18 * Math.sin(i * 0.9), on = 0.75 + 0.25 * Math.sin(t * 3 + i * 1.7);
    circle(c, bx, by, 9, '#FFE2A0'); softDot(gctx, bx, by, 46, '#FFB050', 0.55 * on);
  }
}

// ---------------------------------------------------------------- the overlays (arcs, labels, rings, stamps)
function wbOverlays(R, tt, t) {
  const c = cu(), S = R.S, P2 = R.P2, G = R.G, V = R.V;
  screenSpace();
  // the arcs: how far the hand tipped each way (drawn with the flat hand's fingertip, at no bend)
  const G0 = s7Geo({ b: WB_FLAT, lean: WB_FLAT_LEAN, thumb: 0, t: 0 });
  if (S.arcG > 0.01 && S.d < -0.02) wbArc(V, G0, 0, 0, Math.min(S.d, -0.02), WBC.green, 1, 13);
  else if (S.arcG > 0.01) wbArc(V, G0, 0, 0, -S.maxP, rgba(WBC.green, 0.55), 1, 10);
  // the green arc's end: PINKY (where it went furthest); drawn first so THUMB can keep clear of it
  let pinkyBox = null;
  if (S.arcG > 0.01) { const P = wbArcPts(V, G0, 0, 0, S.d < -0.02 ? S.d : -S.maxP, 2); pinkyBox = wbEndLabel('PINKY', P[2], WBC.green, S.labG, 70, -30, 44 * (1 + 0.35 * (S.pinkyPop || 0))); }
  if (S.arcR > 0.01 && S.d > 0.02) {
    const e = wbArc(V, G0, 0, 0, S.d, WBC.red, 1, 13);
    if (S.stopBar > 0.01 && e) { const P = wbArcPts(V, G0, 0, S.d - 0.05, S.d, 2); wbStopBar(e, [P[1][0] - P[0][0], P[1][1] - P[0][1]], S.stopBar, 58); }
    // THUMB: above the red arc's end, but never on his cheek or hair (it moves right of his head, above PINKY)
    if (e) wbEndLabel('THUMB', e, WBC.red, S.labR, 0, -105, 44, { near: 78, avoid: wbHeadAt(R), clear: pinkyBox });
  }
  // the labels: beside what they point at, away from his face, inside the key zone
  const tag = (txt, k, at, col, dx, dy, size = 54, icon) => {
    if (k <= 0.01 || !at) return;
    ctx.save(); ctx.font = `900 ${size}px Montserrat`; const w = ctx.measureText(txt).width + size * 0.9 + 24 + (icon ? size * 1.1 : 0); ctx.restore();
    const y = clamp(at[1] + dy, 470, 1120), xr = y + size * 0.75 > 1000 ? 860 : 970;
    s7Tag(txt, clamp(at[0] + dx, 110 + w / 2, xr - w / 2), y, k, col, [at[0], at[1]], size, icon);
  };
  if (R.bones.knob) tag('ARM BONE', S.doorTag, R.bones.knob, WBC.knob, -250, 30, 56, wbDoorstopIcon);
  if (R.bones.scaph) tag('WRIST BONE', S.boneTag, R.bones.scaph, '#FFE9C2', 250, -260, 52);
  if (R.bones.cushion) tag('CUSHION', S.cushTag, R.bones.cushion, WBC.cushion, 240, 90, 58);
  if (S.bumpRing > 0.01 && R.poke) s7Ring(R.poke.tip[0], R.poke.tip[1], R.poke.px * 2.2, clamp(S.bumpRing), '#FFD447', t);
  // shake marks at the stop
  if (S.trem > 0.1) { const q = P2.ph(fkTip(G, 'I', 0.4)); s7Shake(q[0], q[1], q[2] * 2.0, clamp(S.trem * 1.6), t); }
  // the button's stamp: DOORSTOP (it is gone before the loop)
  if (S.doorStamp > 0.01) wbStamp('DOORSTOP', 690, 548, S.doorStampIn, '#FF6A3C', 78, -0.12, S.doorStamp);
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
// the diagonal path of the dart throw (gold, dashed), from cocked to flicked (screen space)
function wbDiagPath(V, G, k, a = 1) {
  if (k <= 0.01) return;
  const pa = fkCam(V), tip = fkTip(G, 'M', 0.4), P = [];
  for (let i = 0; i <= 24; i++) { const u = (i / 24) * clamp(k); const q = pa(wbHand(tip, lerp(0.26, -0.5, u), lerp(-0.6, 0.72, u))); P.push([q[0], q[1]]); }
  paint(() => {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.lineCap = 'round'; ctx.globalAlpha = a;
    ctx.setLineDash([26, 18]); ctx.strokeStyle = rgba('#3A2400', 0.6); ctx.lineWidth = 18;
    ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
    ctx.strokeStyle = WBC.gold; ctx.lineWidth = 11;
    ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
    ctx.setLineDash([]);
    // the arrow head
    const e = P[P.length - 1], f = P[Math.max(0, P.length - 3)], an = Math.atan2(e[1] - f[1], e[0] - f[0]);
    ctx.translate(e[0], e[1]); ctx.rotate(an); ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(-14, -20); ctx.lineTo(-14, 20); ctx.closePath();
    ctx.fillStyle = WBC.gold; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#3A2400'; ctx.stroke();
    ctx.restore();
  });
  const m = P[Math.floor(P.length / 2)]; softDot(gctx, m[0], m[1], 140, WBC.gold, 0.3 * a);
}

// ---------------------------------------------------------------- table shots
function wbShot(lt, t, shot) {
  const R = wbFrame(t, t), c = cu();
  // the dart throw's gold diagonal in the side view, the dartboard's view and the grin
  if (shot.id === 'dart') wbDiagPath(R.V, R.G, ramp(t, shot.start + 0.1, shot.end, E.inOutSine), 0.9);
  if (shot.id === 'aim') {
    wbDiagPath(R.V, R.G, ramp(t, c.diag - 0.05, c.diag + 0.45, E.inOutSine), 0.85 * (1 - ramp(t, c.dart_end + 0.1, c.dart_end + 0.4)));
    // the dart leaves his hand and flies at the lens (the board)
    if (t >= c.release + 0.08) {
      const u = ramp(t, c.release + 0.08, shOf('smooth').start, E.inQuad), q = R.P2.ph(fkTip(R.G, 'I', 0.2));
      screenSpace();
      paint(() => { const s = lerp(12, 60, u); wbDart2D(ctx, lerp(q[0], 560, u), lerp(q[1], 900, u), lerp(-2.6, -2.2, u), s); });
    }
    wbBoardRim(0.9);
    if (R.S.dartGlint > 0.01 && R.G.thumbTip && !R.S.released) { const q = R.P2.ph([R.G.thumbTip[0], R.G.thumbTip[1] - 0.6, R.G.thumbTip[2] + 4.4]); screenSpace(); pbSparkle(q[0], q[1], 46 * R.S.dartGlint, R.S.dartGlint); softDot(gctx, q[0], q[1], 70, '#FFF6C8', 0.7 * R.S.dartGlint); }
  }
  if (shot.id === 'fav' && t < c.cut_grin) {
    wbDiagPath(R.V, R.G, ramp(t, c.flick - 0.3, c.flick + 0.35, E.inOutSine), 0.9);
    const P = R.P2.ph(fkTip(R.G, 'M', 0.4));
    wbEndLabel('DART THROW', [P[0], P[1]], WBC.gold, popK(t, c.flick + 0.1, c.cut_grin + 1, 0.1, 0.1), -60, -150, 50);
  }
  wbOverlays(R, t, t);
  const hp = R.P2.ph([0.2, 8, 1]), hd = toScreen(R.cam, R.hero.head[0], R.hero.head[1]);
  if (shot.id === 'smooth') {
    // the raccoon jumps up with its 10: confetti
    screenSpace();
    const k = popK(t, c.card10, shot.end + 1, 0.05, 0.2);
    if (k > 0.01) wbConfetti(t, c.card10, 0.9);
    const rq = toScreen(R.cam, PB.RAC[0], PB.RAC[1] - 250);
    return { glow: 0.85, focus: [clamp(rq[0], 260, 820), clamp(rq[1], 480, 1080)] };
  }
  if (shot.id === 'bump' || shot.id === 'slam' || shot.id === 'pinky') return { glow: 0.85, focus: [clamp(hp[0], 260, 820), clamp(hp[1], 480, 1080)] };
  return { glow: 0.8, focus: [clamp((hp[0] + hd[0]) / 2, 260, 820), clamp((hp[1] + hd[1]) / 2, 480, 1080)] };
}
SC.hook = wbShot; SC.hookb = wbShot; SC.answer = wbShot; SC.door = wbShot; SC.bump = wbShot; SC.slam = wbShot;
SC.pinky = wbShot; SC.room = wbShot; SC.dart = wbShot; SC.aim = wbShot; SC.fav = wbShot; SC.button = wbShot;

// confetti from the top (screen space), t0 its start
function wbConfetti(t, t0, a = 1) {
  const r = mulberry32(5), cols = ['#FFD447', '#4DFFB4', '#FF5A6E', '#7FE9FF', '#FF9AD5'];
  for (let i = 0; i < 70; i++) {
    const x0 = 80 + r() * 920, v = 700 + r() * 700, ph = r() * 6, col = cols[i % 5], u = t - t0 - r() * 0.25;
    if (u < 0) continue;
    const x = x0 + 60 * Math.sin(u * 4 + ph), y = 380 + v * u - 200 * Math.exp(-u * 5);
    if (y > 1500) continue;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(x, y); ctx.rotate(u * 9 + ph); ctx.globalAlpha = a;
    ctx.fillStyle = col; ctx.fillRect(-9, -5, 18, 10); ctx.restore();
  }
}

// ---------------------------------------------------------------- the bullseye (the board on a pine, in close-up)
SC.smooth = (lt, t, shot) => {
  const c = cu();
  if (t >= c.cut_ten) return wbShot(lt, t, shot);                      // cut_ten: the raccoon jumps up with its 10
  // the camp behind, far and soft; the pine's trunk; the board on it
  const cam = { x: 540, y: 980, zoom: 1.0, rot: 0 };
  PB_BGDY = 40;
  pbBack(cam, t, { soft: 1 });
  screenSpace();
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const tg = ctx.createLinearGradient(330, 0, 750, 0);
  tg.addColorStop(0, '#3A2414'); tg.addColorStop(0.5, '#6A4428'); tg.addColorStop(1, '#2E1C10');
  ctx.fillStyle = tg; ctx.fillRect(330, 0, 420, H);
  for (let i = 0; i < 14; i++) line(ctx, 350 + i * 29, 0, 344 + i * 29 + 10 * Math.sin(i), H, 4, 'rgba(30,16,8,0.45)');
  ctx.restore();
  // a lamp clipped on the tree over the board (a warm pool on it)
  const push = 1 + 0.04 * ramp(t, shot.start, c.cut_ten);
  ctx.save(); ctx.setTransform(push, 0, 0, push, 540 * (1 - push), 960 * (1 - push));
  softDot(ctx, 540, 940, 500, '#FFD9A0', 0.22);
  wbBoard(ctx, 540, 960, 285, { sq: 0.96 });
  // the dart: flies in from the front, then sticks in the bull and quivers
  const fly = ramp(t, shot.start, c.thunk, E.inQuad);
  if (t < c.thunk) {
    const s = lerp(64, 15, fly);
    wbDart2D(ctx, lerp(160, 540, fly), lerp(1500, 960, fly), lerp(2.3, 2.45, fly), s);
  } else {
    const q = 0.16 * Math.exp(-(t - c.thunk) * 7) * Math.sin((t - c.thunk) * 55);
    wbDart2D(ctx, 540, 960, 2.45 + q, 15);
    // impact rings and splinters
    const u = ramp(t, c.thunk, c.thunk + 0.45);
    if (u < 1) { ctx.lineWidth = 8 * (1 - u); ctx.strokeStyle = rgba('#FFFFFF', 0.9 * (1 - u)); ctx.beginPath(); ctx.arc(540, 960, 40 + 220 * u, 0, Math.PI * 2); ctx.stroke(); }
  }
  ctx.restore();
  if (t >= c.thunk) { softDot(gctx, 540, 960, 260 * (1 - ramp(t, c.thunk, c.thunk + 0.6)), '#FFF3C0', 0.9); }
  const bk = popK(t, c.thunk + 0.02, shot.end + 1, 0.08, 0.1);
  if (bk > 0.01) s7Burst(540, 500, 0.6, bk, 'BULLSEYE!', '#FFD447', -0.08, 104);
  return { glow: 0.9, focus: [540, 960] };
};

// ---------------------------------------------------------------- the cave: stone tools (the hedge)
SC.tools = (lt, t, shot) => {
  const c = cu();
  const arm = ramp(t, c.toss - 0.25, c.toss + 0.05, E.inCubic);
  const toss = ramp(t, c.toss, c.bonk_m, E.inOutSine);
  const bonk = ramp(t, c.bonk_m, c.bonk_m + 0.4, E.outCubic);
  const pan = lerp(-60, 70, ramp(t, shot.start, shot.end, E.inOutSine));
  screenSpace();
  wbCave(t, { arm, toss, bonk, pan, zoom: lerp(1.02, 1.08, ramp(t, shot.start, shot.end)) });
  // the stone's bonk on the mammoth: a star; MAYBE? stamped on the wall
  if (t >= c.bonk_m) { const k = popK(t, c.bonk_m, shot.end + 1, 0.04, 0.2); s7Burst(640, 860, 0.62, k, 'BONK!', '#FFE9C2', 0.1, 100); }
  wbStamp('MAYBE?', 540, 560, popK(t, c.maybe, shot.end + 1, 0.04, 0.2), '#FFE9C2', 118, -0.1);
  return { glow: 0.85, focus: [520, 1000] };
};

// ---------------------------------------------------------------- the cover: the hand stopped at the thumb side
SC.cover = (lt, t, shot) => {
  const c = cu(), tt = c.jam1 + 0.5;
  const R = wbFrame(tt, t, { cam: { x: 620, y: 1110, zoom: 2.15, rot: 0, bgdy: 0 }, ang: { yaw: 0.14, pitch: 0.06 } });
  screenSpace();
  const G0 = s7Geo({ b: WB_FLAT, lean: WB_FLAT_LEAN, thumb: 0, t: 0 });
  wbArc(R.V, G0, 0, 0, WB.pinkyStop, WBC.green, 1, 15);
  const e = wbArc(R.V, G0, 0, 0, WB.thumbStop, WBC.red, 1, 15);
  const P = wbArcPts(R.V, G0, 0, WB.thumbStop - 0.05, WB.thumbStop, 2);
  wbStopBar(e, [P[1][0] - P[0][0], P[1][1] - P[0][1]], 1, 64);
  const Pg = wbArcPts(R.V, G0, 0, 0, WB.pinkyStop, 2); const pb = wbEndLabel('PINKY', Pg[2], WBC.green, 1, 70, -30, 46);
  wbEndLabel('THUMB', e, WBC.red, 1, 0, -105, 46, { near: 78, avoid: wbHeadAt(R), clear: pb });
  bigWord('THUMB SIDE', 540, 520, 128, '#FFFFFF', 1, -0.05);
  bigWord('STUCK?', 540, 676, 170, '#FF5A6E', 1, -0.05);
  return { glow: 0.8, noCaptions: true };
};

function initScenes2() { initCamp(); wbInitCave(); }
