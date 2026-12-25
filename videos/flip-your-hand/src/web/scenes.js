// Can You Flip Your Hand WITHOUT Moving Your Arm? — the shots. Each SC.<id>(lt, t, shot) draws one frame (lt = seconds inside the
// shot, t = seconds in the video). Every beat comes from a cue: cu().name (timeline.json), never a typed-in time.
// The one state that runs through the test shots is the turn of his right hand, phi: PI = palm down, 0 = palm up.
'use strict';

const cu = () => TLd.cues;
const cxx = (x, y, zoom) => ({ x, y, zoom, rot: 0 });
const unproj = (cam, sx, sy) => [cam.x + (sx - W / 2) / cam.zoom, cam.y + (sy - H / 2) / cam.zoom];
const PI = Math.PI;
const flF = (a, b) => Object.assign({}, FACES[a], b);
const flBl = (t, w = 0.5, ph = 0) => { const u = ((t * loopW(w) / (PI * 2) + ph) % 1 + 1) % 1; return u < 0.035 ? 1 : 0; };
const FL_IN = { ...LIGHTS.lanterns, key: [-0.42, -0.72, 0.55], rimFrom: [0.9, -0.3], rim: [1.0, 0.72, 0.42], rimAmt: 1.1, pool: 0.4, halo: 0.08 };
const FL_GLASS = { ...LIGHTS.room, rim: [0.8, 0.85, 1.0], rimAmt: 0.9, pool: 0.45 };
const FL_OUT = { ...LIGHTS.day, key: [-0.45, -0.68, 0.58], rimFrom: [0.85, -0.4], rim: [1.0, 0.95, 0.75], rimAmt: 0.9 };
setLights({ hook: FL_IN, slip: FL_IN, oops: FL_IN, bones: FL_GLASS, legs: FL_GLASS, grab: FL_IN, spin: FL_GLASS, knob: FL_IN, mom: FL_IN, slam: FL_IN,
  real: FL_OUT, stiff: FL_OUT, versus: FL_OUT, clap: FL_OUT, safe: FL_IN, dont: FL_IN, loop: FL_IN, cover: FL_IN });

// ---------------------------------------------------------------- the hook: the egg on his arm
// tt = video seconds; negative = the Short's last half second, running into frame 0
function flPhi0(tt) {
  const c = cu(); let f = PI * (1 - 0.05 * E.inOutSine(inv(-0.5, 0.25, tt)));
  f = lerp(f, 0.70 * PI, ramp(tt, c.flip + 0.10, c.over + 0.05, E.inOutSine)); f = lerp(f, 0.78 * PI, ramp(tt, c.over + 0.12, c.without - 0.05, E.inOutSine));
  f = lerp(f, 0.0, ramp(tt, c.without + 0.02, c.arm0 + 0.12, E.inOutCubic));
  return f + (tt > 0 ? 0.02 * Math.sin(tt * 31) * (1 - ramp(tt, c.arm0, c.crash)) : 0);
}
// where the egg stands: th = how far it has rolled off the top (rad), y0 = its fall (cm), in the arm frame
function flEggAt(tt, phi) {
  const c = cu(), th0 = Math.max(0, PI - phi) * 0.40, dt = Math.max(0, tt - c.leave), th = Math.min(th0, 1.05) + 0.25 * Math.min(dt * 3, 1);
  return { th, fall: dt > 0 ? 34 * dt + 210 * dt * dt : 0, wob: 0.05 * Math.sin(tt * 13) * clamp(tt * 2) };
}
const FL_E = 11;                                                     // the egg's height (cm)
function flEggDraw(P2, tt, side, k0) {
  const e = flEggAt(tt, P2.phi), y = -P2.L * 0.52, out = FL_E * 0.47, wx = 3.7, wz = 3.05;
  const p = [side * (wx * Math.sin(e.th) + out * Math.sin(e.th)), y, wz * Math.cos(e.th) + out * Math.cos(e.th)], q = P2.pa(p);
  flEgg(ctx, q[0], q[1] + e.fall * q[2], FL_E * q[2] * (k0 || 1), e.wob + side * 0 + 0.5 * e.th * (side < 0 ? 1 : 0) + (e.fall ? e.fall * 0.05 : 0), 0.4 + e.th * 1.6 + e.fall * 0.12);
  return q;
}
function flHook(tt) {
  const c = cu(), t = tt, cam = cxx(500, 964 - 4 * E.inOutSine(inv(0, 1.6, tt)), 2.05 + 0.10 * E.inOutSine(inv(0, 1.67, tt))), phi = flPhi0(tt);
  const pk = tt < 0 ? 0 : ramp(tt, 0.62, 0.9, E.outBack);
  flRoom(cam, t, { eye: flPeek(pk, [lerp(0, -0.9, ramp(tt, 1.0, 1.12)), lerp(-0.2, 0.7, ramp(tt, 1.0, 1.12))], popK(tt, 0.96, 1.04, 0.02, 0.02)), cal: false });
  let f = flF('calm', { lookX: -0.75, lookY: 0.95, mouth: 'flat', mouthOpen: 0.1, eyeOpen: 1.08, browY: 0.5, browTilt: 0.6 });
  if (tt > 0) f = lerpFace(f, flF('nervous', { lookX: -0.75, lookY: 0.95, eyeOpen: 1.2 }), ramp(tt, c.flip + 0.3, c.over));
  const wr = unproj(cam, 456, 1150), H = flHero(cam, t, { x: 430, y: 1560, s: 1.6, pose: { ...POSES.stand, armR: { a: 0.16, b: 0.02 } }, face: f, hrot: -0.05 + 0.015 * Math.sin(tt * loopW(2)), arm: { w: wr, u: 10.2, yaw: 0.92, roll: PI / 2 - 0.035, phi, hand: FL_HAND.flat } });
  screenSpace(); flEggDraw(H.P2, tt, 1);
  return {};
}
SC.hook = (lt, t) => flHook(t);
SC.loop = (lt, t) => flHook(t - cu().end);
// closer, the arm on the diagonal: the hand turns, the watch and the whole arm turn with it, the egg goes
function flArrowRound(P2, u, a0, a1, col = '#FFD447') {   // a curved arrow lying round the forearm at u, from angle a0 to a1 (0 = the top, + toward us)
  if (a1 - a0 < 0.15) return;
  const S = []; for (let i = 0; i <= 22; i++) { const a = lerp(a0, a1, i / 22); S.push(P2.pa([5.3 * Math.sin(a), -u * P2.L, 4.7 * Math.cos(a)])); }
  const n = S.length, w = S[11][2] * 0.95, e = S[n - 1], d = Math.atan2(e[1] - S[n - 3][1], e[0] - S[n - 3][0]);
  const head = (k) => { ctx.save(); ctx.translate(e[0], e[1]); ctx.rotate(d); ctx.beginPath(); ctx.moveTo(w * 2.3 + k, 0); ctx.lineTo(-w * 0.5 - k, -w * 1.75 - k); ctx.lineTo(-w * 0.5 - k, w * 1.75 + k); ctx.closePath(); ctx.fill(); ctx.restore(); };
  poly(ctx, S.map((q) => [q[0], q[1]]), w + 14, '#1C1440'); ctx.fillStyle = '#1C1440'; head(8); poly(ctx, S.map((q) => [q[0], q[1]]), w, col); ctx.fillStyle = col; head(0);
}
SC.slip = (lt, t) => {
  const c = cu(), cam = cxx(468, 1016 + 8 * lt, 2.35 + 0.05 * lt), phi = flPhi0(t), fall = ramp(t, c.leave, c.crash, E.inOutSine);
  flRoom(cam, t, { eye: flPeek(1, [-0.9, lerp(0.4, 1, fall)], 0), cal: false });
  let f = flF('nervous', { lookX: -0.7, lookY: 1, eyeOpen: 1.2 });
  f = lerpFace(f, flF('shock', { lookX: -0.6, lookY: 1, mouthOpen: 0.75 }), ramp(t, c.leave - 0.05, c.leave + 0.1));
  f = lerpFace(f, flF('nervous', { lookX: -0.4, lookY: 1, blink: 1, squeeze: 0.6, browY: -0.4, browTilt: -0.6 }), ramp(t, c.crash - 0.04, c.crash + 0.03));
  const HH = flHero(cam, t, { x: 430, y: 1560, s: 1.6, pose: { ...POSES.stand, armR: { a: 0.16, b: 0.02 } }, face: f, hrot: -0.07, arm: { w: unproj(cam, 540, 1010), u: 10.2, yaw: 0.72, roll: PI / 2 - 0.40, phi, hand: FL_HAND.flat } });
  screenSpace(); flEggDraw(HH.P2, t, 1);
  if (t > c.leave) paint(() => flArrowRound(HH.P2, 0.60, -1.0, lerp(-1.0, 1.35, ramp(t, c.leave, c.arm0 + 0.1, E.outCubic))));
  const k = popK(t, c.crash, c.crash + 0.31, 0.07, 0.05); bigWord('CRACK!', 390, 1572, 176, '#FFD447', k, -0.07); const dt = t - c.crash;
  if (dt > 0) for (let i = 0; i < 9; i++) { const a = -PI * (0.12 + i / 9 * 0.76), d = 520 * E.outCubic(clamp(dt / 0.4)), gx = 400 + Math.cos(a) * (90 + d * 0.8), gy = 1700 + Math.sin(a) * (60 + d * 0.9) + 900 * dt * dt; ctx.save(); ctx.translate(gx, gy); ctx.rotate(dt * (7 + i)); ctx.beginPath(); ctx.moveTo(-24, 15); ctx.lineTo(5, -25); ctx.lineTo(26, 17); ctx.closePath(); ctx.fillStyle = i % 2 ? FLEGG.shell : FLEGG.in; ctx.fill(); ctx.restore(); }
  return {};
};
// from the floor: the egg hatches; he looms behind, looking down
SC.oops = (lt, t) => {
  const c = cu(), cam = cxx(560, 1180 - 14 * lt, 1.30 + 0.08 * lt), h = ramp(t, c.hatch, c.hatch + 0.16, E.outBack), pop = t - c.hatch;
  flRoom(cam, t, { eye: flPeek(1, [0.3, 1], 0), cal: false });
  let f = flF('shock', { lookX: 0.55, lookY: 1, mouth: 'o', mouthOpen: 0.55, eyeOpen: 1.3 }); f = lerpFace(f, flF('nervous', { lookX: 0.55, lookY: 1 }), ramp(t, c.cant + 0.25, c.cant_end));
  const HH = flHero(cam, t, { x: 350, y: 1620, s: 1.75, pose: { ...POSES.stand, lean: 0.06, armR: { a: 0.7, b: 0.5 }, hand: 'spread' }, face: f, hrot: 0.16, hdx: 8, hdy: 10, hand2: { yaw: 0.2, hand: FL_HAND.flat }, arm: { w: [236, 1290], u: 9.4, yaw: 0.25, roll: PI - 0.05, phi: 0.1, hand: FL_HAND.relaxed } });
  screenSpace(); const x = 700, y = 1540, z = 1.72;
  if (h < 0.02) { ellipse(ctx, x, y + 38, 230, 40, 'rgba(60,28,10,0.45)'); flEgg(ctx, x, y - 160, 430, 0.05 * Math.sin(t * 60), 0.6, { crack: 1 }); return {}; }
  ellipse(ctx, x, y + 118, 290, 46, 'rgba(60,28,10,0.45)');
  flBaby(ctx, x, y - 50 - 170 * Math.sin(PI * clamp(pop / 0.42)) * 0.35, z, t, { hat: 1, noLegs: true, mood: t < c.cant + 0.3 ? 'awe' : 'happy', look: [-0.8, -0.9], squash: 0.8 * (1 - h) + 0.25 * Math.sin(clamp(pop * 4) * PI), tilt: 0.12 * Math.sin(pop * 9) * clamp(1.2 - pop), up: 0.6 });
  flShell(ctx, x, y - 90, 458, false, 0.02);
  for (let i = 0; i < 9; i++) { const a = -PI * (0.08 + i / 9 * 0.9), d = 250 * E.outCubic(clamp(pop / 0.5)), g = 500 * pop * pop; if (pop < 0.6) { ctx.save(); ctx.translate(x + Math.cos(a) * (120 + d), y - 160 + Math.sin(a) * (90 + d) + g); ctx.rotate(pop * (6 + i)); ctx.beginPath(); ctx.moveTo(-18, 12); ctx.lineTo(4, -19); ctx.lineTo(20, 13); ctx.closePath(); ctx.fillStyle = i % 2 ? FLEGG.shell : FLEGG.in; ctx.fill(); ctx.restore(); } }
  return {};
};
// ---------------------------------------------------------------- his hanging arm, seen through
function flHang(t, cam, o) {
  const c = cu();
  flRoom(cam, t, { cal: false, eye: o.eye });
  return flHero(cam, t, { x: 430, y: 1560, s: 1.6, pose: o.pose || { ...POSES.stand, armR: { a: 0.25, b: 0.2 } }, hand2: o.hand2, noHand2: o.noHand2, face: o.face || flF('startled', { lookX: -0.6, lookY: 1, eyeOpen: 1.2 }), hrot: -0.12, hdy: 6,
    arm: Object.assign({ w: [268, 1300], u: 10.2, yaw: 0, roll: PI - 0.04, phi: o.phi, hand: FL_HAND.relaxed, watch: !(o.glass > 0.5), glass: o.glass }, o.arm || {}) });
}
SC.bones = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, cam = cxx(310 + 5 * lt, 1388, 2.38 + 0.14 * E.inOutSine(lt / D)), g = ramp(t, c.glass, c.glass + 0.26);
  const two = popK(t, c.two - 0.03, c.two + 0.42, 0.06, 0.3), b2 = popK(t, c.bones_w, c.bones_w + 0.4, 0.06, 0.3);
  flHang(t, cam, { phi: 0.06 * Math.sin(t * 5), glass: g, arm: { bones: { glow: [0.12 * Math.max(two, b2), 0.12 * Math.max(two, b2)], shoes: ramp(t, c.shoes - 0.02, c.shoes + 0.26, (x) => x), shoeS: 0.05 } } });
  applyCam(cam); flBaby(ctx, 498, 1640, 0.86, t, { hat: 1, mood: 'awe', look: [-0.9, -0.5], up: 0.3 });
  return {};
};
SC.legs = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, cam = cxx(300, 1262 + 8 * lt, 2.95 + 0.10 * lt);
  const k = snapRamp(t, c.cross - 0.02, c.land, { pre: 0.10, ant: 0.05, over: 0.05 }), phi = PI * k, tap = t > c.ahem ? 0.05 * Math.sin((t - c.ahem) * 26) * clamp(1 - (t - c.ahem) * 2.2) : 0;
  flHang(t, cam, { phi: phi + tap, glass: 1, arm: { hand: FL_HAND.relaxed, bones: { shoes: 1, shoeS: 0.054, glow: [0, 0.28 * popK(t, c.land, c.land + 0.5, 0.03, 0.4)] } } });
  screenSpace(); const s = popK(t, c.land, c.land + 0.34, 0.05, 0.12); if (s > 0.01) shockLines(500, 940, 170, clamp((t - c.land) / 0.34), 10, '#FFE9A0', 4);
  return {};
};
SC.grab = (lt, t, shot) => {
  const c = cu(), cam = cxx(530, 1110, 1.16 + 0.05 * lt), g1 = ramp(t, c.grab, c.grip + 0.1, E.outBack), fl = ramp(t, c.flip2 - 0.02, c.flip2 + 0.3, E.inOutCubic) - ramp(t, c.flip2 + 0.38, c.again_end + 0.08, E.inOutCubic) + ramp(t, c.again_end + 0.14, c.again_end + 0.4, E.inOutCubic);
  flRoom(cam, t, { eye: flPeek(1, [0.6, 0.9], flBl(t, 0.6, 0.3)) });
  let f = flF('confused', { lookX: -0.75, lookY: 0.75, mouth: 'flat', eyeOpen: 1.1 }); f = lerpFace(f, flF('startled', { lookX: -0.75, lookY: 0.7, mouthOpen: 0.4, eyeOpen: 1.25 }), ramp(t, c.again_end, c.again_end + 0.15));
  const el = [-112, -262], pose = ikReach({ ...POSES.stand, lean: -0.02 }, 'R', [lerp(90, el[0] + 40, g1), lerp(-190, el[1] + 4, g1)], -1);
  const HH = flHero(cam, t, { x: 385, y: 1560, s: 1.6, pose, face: f, hrot: -0.12, hdy: 5, hand2: false, noHand2: true, arm: { w: [203, 1318], u: 10.4, yaw: 0.05, roll: PI + 0.04, phi: PI * fl, hand: FL_HAND.relaxed } });
  if (g1 > 0.6) flGrip(ctx, HH.e[0] + 4, HH.e[1] - 2, HH.z * 0.92, 0);
  const ak = ramp(t, c.flip2 - 0.02, c.flip2 + 0.3, E.outCubic) * (1 - ramp(t, c.again_end - 0.05, c.again_end + 0.05)); if (ak > 0.05) paint(() => flArrowRound(HH.P2, -0.62, -1.3, lerp(-1.3, 1.45, ak)));
  // the baby copies him: hands up, a strain, and all that comes out is a clap
  const try1 = popK(t, c.flip2, c.again_end, 0.12, 0.08), cl = Math.max(...c.bclap.map((x) => popK(t, x - 0.07, x + 0.07, 0.07, 0.07)));
  applyCam(cam); flCrate(836, 1372); flBaby(ctx, 834, 1372, 1.28, t, { hat: 1, up: lerp(0.35, 1, ramp(t, c.flip2 - 0.1, c.flip2 + 0.1)), clap: cl, mood: cl > 0.4 ? 'yay' : try1 > 0.3 ? 'awe' : 'happy', look: [-0.9, -0.5], lean: 0.05 * try1 * Math.sin(t * 40), tilt: -0.08 });
  return {};
};
// the hand turns there and back on every scratch: 0 .. PI .. 0
function flTwist(t) { const S = cu().scr; let f = 0; for (let i = 0; i < S.length; i++) { const u = ramp(t, S[i], S[i] + 0.23, E.inOutCubic); f = lerp(f, i % 2 ? 0 : PI, u); } return f; }
SC.spin = (lt, t, shot) => {
  const c = cu(), phi = flTwist(t), v = (flTwist(t + 0.017) - flTwist(t - 0.017)) / 0.034 / 18, close = t >= c.cut_wheel, lt2 = t - c.cut_wheel;
  const cam = close ? cxx(425, 1108, 1.95 + 0.10 * lt2) : cxx(520, 1090, 1.34 + 0.10 * lt);
  const HH = flHang(t, cam, { phi, glass: 1, hand2: false, noHand2: true, pose: ikReach({ ...POSES.stand, lean: -0.02 }, 'R', [-72, -300], -1), eye: flPeek(1, [-0.7, 0.9], 0),
    face: close ? flF('startled', { lookX: -0.55, lookY: 1, mouth: 'grin', mouthOpen: 0.9, eyeOpen: 1.3 }) : flF('startled', { lookX: -0.7, lookY: 0.9, mouthOpen: 0.45 }), arm: { w: [268, 1300], bones: { glow: [0, 0.12] } } });
  if (!close) flGrip(ctx, HH.e[0] + 4, HH.e[1] - 30 * HH.z, HH.z * 0.92, 0);
  const up = close ? 1 : ramp(t, shot.start + 0.05, c.cut_wheel - 0.06, E.outBack);
  // the baby leans in from its crate and holds the glass
  applyCam(cam); if (!close) flCrate(800, 1400); const bx = close ? 668 : lerp(800, 742, up), by = close ? 1420 : 1400;
  flBaby(ctx, bx, by, close ? 1.02 : 1.2, t, { hat: 1, mood: 'awe', look: [-1, -0.35], up: 0.5, lean: -0.10 * up, blink: flBl(t, 0.6, 0.8) }); screenSpace();
  const E0 = HH.P2.pa([1.0, -HH.P2.L + 0.9, 0]), L = close ? [E0[0] + 62, E0[1] + 6, 262] : [lerp(E0[0] + 420, E0[0] + 24, up), lerp(E0[1] + 170, E0[1], up), 118];
  const hx = L[0] + L[2] * 0.76, hy = L[1] + L[2] * 0.70, B2 = toScreen(cam, bx - 62, by - 128);
  actor(() => { poly(ctx, [[hx, hy], [lerp(hx, B2[0], 0.9), lerp(hy, B2[1], 0.9)]], close ? 44 : 24, '#7A3E1E'); poly(ctx, [[hx, hy], [lerp(hx, B2[0], 0.9), lerp(hy, B2[1], 0.9)]], close ? 30 : 15, '#C9793A'); });
  circle(ctx, L[0], L[1], L[2] + (close ? 30 : 15), FLWC.brassDk); circle(ctx, L[0], L[1], L[2] + (close ? 23 : 11), FLWC.brass); circle(ctx, L[0], L[1], L[2], '#8A3FA6');
  ctx.save(); ctx.beginPath(); ctx.arc(L[0], L[1], L[2], 0, PI * 2); ctx.clip();
  const g = ctx.createRadialGradient(L[0], L[1], 20, L[0], L[1], L[2]); g.addColorStop(0, '#C46BDA'); g.addColorStop(1, '#6A2C92'); ctx.fillStyle = g; ctx.fillRect(L[0] - L[2], L[1] - L[2], 2 * L[2], 2 * L[2]);
  flWheel(ctx, L[0] - 0.13 * L[2], L[1] + 0.10 * L[2], L[2] / 262 * 0.78, -phi, t, { speed: clamp(v, -1, 1), hum: 44 + 14 * Math.abs(v) });
  ctx.restore();
  paint(() => { ctx.beginPath(); ctx.arc(L[0], L[1], L[2] * 0.88, 3.5, 4.4); ctx.lineWidth = L[2] * 0.05; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.stroke(); });
  if (close) { const k = ramp(t, c.spin + 0.10, c.spin + 0.30, E.outBack);
    if (k > 0.02) { const px = L[0] + 262, py = L[1] - 232; poly(ctx, [[px - 60, py + 30], [L[0] + 92, L[1] + 6]], 20 * k, '#1C1440'); poly(ctx, [[px - 60, py + 30], [L[0] + 92, L[1] + 6]], 11 * k, '#FFD447'); ctx.save(); ctx.translate(px, py); ctx.scale(k, k); ctx.rotate(0.05); rrect(ctx, -178, -58, 356, 110, 26); ctx.fillStyle = '#1C1440'; ctx.fill(); rrect(ctx, -170, -50, 340, 94, 22); ctx.fillStyle = '#FFD447'; ctx.fill(); paint(() => { ctx.fillStyle = '#1C1440'; ctx.font = '400 70px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ARM BONE', 0, 0); }); ctx.restore(); } }
  return {};
};
// ---------------------------------------------------------------- the knob, from the side
// o: {phi, reach 0..1 (1 = on the knob), glass, turn, face, knobGlow}
const FL_KN = { x: 742, y: 905, r: 74 };
function flKnobSide(t, o) {
  const cam = o.cam || cxx(-640, 1000, 1.75);
  flRoom(cam, t, { cal: false });
  screenSpace();
  // the wall end, the frame and the door edge on
  ctx.fillStyle = FLWC.frame; ctx.fillRect(966, -20, 160, 1960); ctx.fillStyle = FLWC.doorDk; ctx.fillRect(884, -20, 96, 1960); ctx.fillStyle = FLWC.door; ctx.fillRect(866, -20, 82, 1960);
  paint(() => { for (let i = 0; i < 7; i++) line(ctx, 884 + (i % 3) * 20, 60 + i * 270, 884 + (i % 3) * 20, 200 + i * 270, 5, 'rgba(160,40,30,0.5)'); });
  rrect(ctx, 842, FL_KN.y - 118, 28, 236, 10); ctx.fillStyle = FLWC.brassDk; ctx.fill(); rrect(ctx, 846, FL_KN.y - 110, 16, 220, 8); ctx.fillStyle = FLWC.brass; ctx.fill();
  rrect(ctx, FL_KN.x + 20, FL_KN.y - 27, 842 - FL_KN.x - 14, 54, 8); ctx.fillStyle = '#D9A02A'; ctx.fill();
  const hx = o.hx === undefined ? 250 : o.hx, hc = cxx(430 - (hx - 540) / 2.0, 808 - ((o.hy || 560) - 960) / 2.0, 2.0);
  const back = (1 - (o.reach === undefined ? 1 : o.reach)) * 150, HK = [0.4, 13.7, 2.4], V = { tx: 0, ty: 0, tz: 0, yaw: 0.55, pitch: 0, roll: PI / 2 - 0.02, rotX: 0, D: 90, f: 26 * 90, cx: 0, cy: 0 };
  const P0 = flProj(V, o.phi), q = P0.ph(HK); V.cx = FL_KN.x - q[0] - back; V.cy = FL_KN.y - q[1] + back * 0.35;
  const knob = (P2) => ({ z: P2.ph(HK)[3] - 0.2, fn: () => flKnob(ctx, FL_KN.x, FL_KN.y, FL_KN.r, o.turn || 0, { plate: false, glow: o.knobGlow === undefined ? 0.6 : o.knobGlow }) });
  return flHero(hc, t, { x: 430, y: 1560, s: 1.6, pose: { ...POSES.stand, lean: 0.05 }, face: o.face, hrot: o.hrot || 0.06, arm: { V, phi: o.phi, hand: flMixHand(FL_HAND.flat, FL_HAND.knob, lerp(0.45, 1, o.reach === undefined ? 1 : o.reach)), glass: o.glass, armOnly: true, bones: o.glass ? { glow: [0, o.glow || 0] } : null, watch: !(o.glass > 0.5), items: (P2) => [knob(P2)] } });
}
SC.knob = (lt, t) => {
  const c = cu(), k = ramp(t, c.turn - 0.06, c.click - 0.02, E.inOutCubic), phi = lerp(0.12, 0.98, k) * PI;
  let f = flF('calm', { lookX: 1, lookY: 0.35, mouth: 'flat', eyeOpen: 1.1 }); f = lerpFace(f, flF('grin', { lookX: 1, lookY: 0.35 }), ramp(t, c.turn, c.turn + 0.2));
  flKnobSide(t, { phi, glass: ramp(lt, 0.06, 0.3), turn: -k * PI * 0.86, face: f, glow: 0.18 * k, knobGlow: 0.6 + popK(t, c.click, c.click + 0.2, 0.03, 0.15) });
  screenSpace(); const s = popK(t, c.click, c.click + 0.2, 0.04, 0.08); if (s > 0.01) shockLines(FL_KN.x, FL_KN.y, 120, clamp((t - c.click) / 0.2), 9, '#FFF3B0', 2);
  return {};
};
SC.mom = (lt, t) => {
  const c = cu(), cam = cxx(655, 860, 1.75 + 0.14 * lt), k = ramp(t, c.open, c.open + 0.30, E.outCubic), sc = popK(t, c.scream, c.scream + 0.4, 0.08, 0.1);
  flRoom(cam, t, { open: k, cal: false, behind: (x) => flMom(x, 660, 1095 + 160 * (1 - ramp(t, c.open + 0.05, c.seen, E.outBack)), 0.66, t, { noHands: true, mood: 'fierce', narrow: 0.35 * (1 - sc), jaw: 0.25 + 0.75 * sc, tilt: 0.05 * Math.sin(t * 9), look: [0, 0.3], crest: 0.4 + 0.6 * sc }) });
  return {};
};
SC.slam = (lt, t) => {
  const c = cu(), sh = 26 * Math.exp(-lt * 9) * Math.sin(lt * 70), cam = cxx(650 + sh, 960, 1.62);
  flRoom(cam, t, { cal: false });
  const pose = { ...POSES.stand, armL: { a: 1.35, b: 0.1 }, armR: { a: 1.35, b: 0.1 }, legL: { a: 0.22, b: -0.05 }, legR: { a: 0.22, b: -0.05 } };
  flHero(cam, t, { x: 655, y: 1560, s: 1.6, pose, face: flF('shock', { mouth: 'grimace', mouthOpen: 1, eyeOpen: 1.45, pupil: 0.45, lookX: 0.2 * Math.sin(t * 30) }), hrot: 0.02 * Math.sin(t * 60), hand1: { yaw: PI, hand: FL_HAND.flat }, hand2: { yaw: PI, hand: FL_HAND.flat } });
  applyCam(cam); flCrate(905, 1400); flBaby(ctx, 903, 1400, 1.0, t, { hat: 1, mood: 'awe', look: [-0.7, -0.8], up: 0.4 });
  for (let i = 0; i < 8; i++) { const u = clamp(lt / 0.5), a = -PI * (0.05 + i / 7 * 0.9); ellipse(ctx, 655 + Math.cos(a) * (250 + 190 * u), 1500 + Math.sin(a) * (60 + 120 * u), 54 * (1 - u) + 8, 40 * (1 - u) + 6, '#E9F2FF'); }
  screenSpace(); bigWord('SLAM!', 540, 1120, 230, '#FF5A6E', popK(t, c.slam, c.slam + 0.44, 0.05, 0.06), 0.05);
  return {};
};
// ---------------------------------------------------------------- outside
SC.real = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, cam = cxx(604 + 14 * E.inOutSine(lt / D), 1130, 1.04 + 0.08 * E.inOutSine(lt / D));
  dfWorld(cam, t, { era: 0, bloom: 0, sunX: 640, sunY: 235 }); applyCam(cam);
  flHutSide(ctx, 884, 1052, t, { r: 40 });
  const tl = ramp(t, c.couldnt - 0.35, c.couldnt - 0.05, E.inOutSine);
  flRaptor(ctx, 236 + 14 * ramp(t, c.real, c.real + 0.4, E.outCubic), 1320, 1.03, t, { neck: 0.06, head: lerp(0.06, 0.26, tl) + 0.03 * Math.sin(t * 7), look: [1, 0.35], wide: tl > 0.5, reach: 0.3 + 0.45 * tl, blink: flBl(t, 0.7, 0.2) });
  const q = popK(t, c.couldnt - 0.1, shot.end - 0.1, 0.1, 0.1), qs = [648, 640]; screenSpace(); bigWord('?', qs[0], qs[1], 250, '#FFD447', q, 0.1);
  flSign(ctx, 322, 500, ramp(lt, 0.08, 0.34, E.outBack), '110 MILLION BC', t);
  return {};
};
SC.stiff = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, cam = cxx(-260 + 20 * lt, 1010, 1.65), pz = 1 + 0.05 * E.inOutSine(lt / D);
  dfWorld(cam, t, { era: 0, bloom: 0, sunX: 930, sunY: 250 }); screenSpace();
  const g = ramp(t, c.its + 0.02, c.its + 0.26), tr = popK(t, c.never - 0.04, c.crossed_end - 0.05, 0.12, 0.12), mx = 318, my = 948 * pz, ms = 0.86 * pz, ex = 706, ey = 700;
  // she holds one arm out to the side and lets the forearm hang; her upper arm first, then she, then the glass forearm
  flMom(ctx, mx, my, ms, t, { noHands: true, mood: tr > 0.3 ? 'fierce' : 'puzzled', narrow: 0.5 * tr, look: [0.95, 0.75], tilt: 0.10 + 0.02 * Math.sin(t * 30) * tr, crest: 0.4 + 0.5 * tr, blink: popK(t, c.its + 0.42, c.its + 0.5, 0.02, 0.02) });
  actor(() => line(ctx, mx + 172 * ms, my - 20 * ms, ex - 6, ey - 4, 118, FLR.bodyDk));
  flStiff(ctx, ex, ey, 0.80 * pz, t, { k: g, try: tr, glow: 0.12 * popK(t, c.its + 0.35, c.never, 0.1, 0.2), rot: 0.02 * Math.sin(t * 3), noUpper: true });
  const x = ramp(t, c.crossed + 0.12, c.crossed + 0.26, E.outBack), X0 = ex, Y0 = ey + 235, R = 150;
  if (x > 0.02) paint(() => { ctx.lineCap = 'round'; for (const [w, col] of [[50, '#FFFFFF'], [32, '#F0304A']]) for (const s of [-1, 1]) line(ctx, X0 - R * x, Y0 - s * R * x, X0 + R * x, Y0 + s * R * x, w, col); });
  return {};
};
SC.versus = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, cam = cxx(742, 1000, 2.15 + 0.22 * E.inOutSine(lt / D));
  dfWorld(cam, t, { era: 0, bloom: 0, sunX: 330, sunY: 240 }); applyCam(cam);
  flHutSide(ctx, 884, 1052, t, { r: 42 });
  flRaptor(ctx, 238 + 12 * E.inOutSine(lt / D), 1326, 1.03, t, { neck: 0.12, head: 0.10, look: [1, 0.5], narrow: ramp(t, c.against + 0.1, c.knob2 + 0.2), reach: 0.2 });
  screenSpace(); const gl = popK(t, c.knob2 + 0.12, c.knob2 + 0.6, 0.08, 0.2); if (gl > 0.02) { const q = toScreen(cam, 884 - 63, 1052); for (const a of [0, PI / 2]) { ctx.save(); ctx.translate(q[0] - 34, q[1] - 44); ctx.rotate(a + 0.3); ctx.beginPath(); ctx.moveTo(-74 * gl, 0); ctx.lineTo(0, -10 * gl); ctx.lineTo(74 * gl, 0); ctx.lineTo(0, 10 * gl); ctx.closePath(); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.restore(); } softDot(gctx, q[0] - 34, q[1] - 44, 110, '#FFFFFF', 0.6 * gl); }
  return {};
};
SC.clap = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, S = c.claps, done = t > S[0], cam = cxx(771, 988 + 6 * Math.sin(t * 1.9), 2.04 + 0.10 * E.inOutSine(lt / D));
  // his face in the porthole: terror, then what?, then a slow smile
  let f = flF('shock', { mouth: 'grimace', mouthOpen: 1, eyeOpen: 1.4, pupil: 0.5, lookX: 0.4, lookY: 0.7 }); f = lerpFace(f, flF('confused', { lookX: 0.5, lookY: 0.7, eyeOpen: 1.2 }), ramp(t, S[0] + 0.08, S[0] + 0.2)); f = lerpFace(f, flF('grin', { lookX: 0.4, lookY: 0.5 }), ramp(t, S[1] + 0.02, S[1] + 0.14));
  flDoorOut(cam, t, { face: f, hrot: 0.10 + 0.05 * Math.sin(t * 2) + (done ? 0.12 : 0) }); screenSpace();
  const kn = toScreen(cam, FLW.KX, FLW.KY);
  // her arms rise on either side of the knob, creep in while everything holds its breath, and meet
  let ap = lerp(380, 250, ramp(t, c.it - 0.05, c.only, E.outCubic)); ap = lerp(ap, 196, ramp(t, c.only, c.clap_w - 0.1, E.inOutSine)); ap = lerp(ap, 268, ramp(t, c.clap_w - 0.08, S[0] - 0.16, E.inOutSine));
  S.forEach((s) => { ap = lerp(ap, 2, ramp(t, s - 0.13, s, E.inCubic)); ap = lerp(ap, 215, ramp(t, s + 0.05, s + 0.17, E.outCubic)); });
  const up = ramp(t, c.it - 0.06, c.only + 0.02, E.outBack), tremb = 5 * Math.sin(t * 37) * ramp(t, c.only, c.only + 0.3) * (1 - ramp(t, S[0] - 0.2, S[0] - 0.1));
  const gl = popK(t, S[0] + 0.16, S[0] + 0.5, 0.06, 0.2); if (gl > 0.02) softDot(gctx, kn[0], kn[1], 150, '#FFF3B0', 0.6 * gl);
  flPovHands(ctx, kn[0] - 6, kn[1] + 118, 1.95, t, { ap: ap + tremb, up });
  S.forEach((s, i) => { const k = popK(t, s - 0.07, s + 0.29, 0.05, 0.06); if (k > 0.02) { shockLines(kn[0], kn[1] - 40, 215, clamp((t - s + 0.03) / 0.26), 12, '#FFFFFF', 3 + i); bigWord('CLAP!', [742, 700, 742, 700][i], [600, 742, 600, 742][i], 150, ['#FFD447', '#FFFFFF', '#FFD447', '#FFFFFF'][i], k, [0.12, -0.08, 0.12, -0.08][i]); } });
  return {};
};
// ---------------------------------------------------------------- inside again
SC.safe = (lt, t, shot) => {
  const c = cu(), cam = cxx(590, 1080 - 10 * lt, 1.26 + 0.05 * lt), bell = ramp(t, c.bell, c.bell + 0.12);
  const pk = ramp(t, c.bell + 0.02, c.bell + 0.26, E.outBack);
  flRoom(cam, t, { eye: flPeek(pk, [0.5, 0.8], popK(t, c.bell + 0.36, c.bell + 0.44, 0.02, 0.02)) });
  let f = flF('grin', { lookX: 0.1, lookY: 0, eyeOpen: 0.95 }); if (bell > 0.3) f = flF('startled', { lookX: 0.95, lookY: -0.15, mouthOpen: 0.4, eyeOpen: 1.3 });
  const p1 = armAt({ ...POSES.stand }, 'R', [150, -330], [78, -470]), wipe = popK(t, shot.start - 0.1, c.in_there, 0.1, 0.25);
  const base = armAt({ ...POSES.stand }, 'R', [120, -262], [104, -182]), M = armMix({ e: [120, -262], w: [104, -182] }, { e: [158, -330], w: [62 + 16 * Math.sin(t * 9), -506] }, wipe);
  flHero(cam, t, { x: 360, y: 1560, s: 1.6, pose: armAt({ ...POSES.stand }, 'R', M.e, M.w), hand2: { yaw: lerp(0.75, PI, wipe), turn: -0.25 * wipe, hand: FL_HAND.relaxed }, face: f, hrot: 0.05 * Math.sin(t * 3) - 0.04 + 0.1 * bell, post: (lc, r, st) => { if (wipe > 0.2) { lc.save(); lc.translate(st.x, st.y); lc.scale(st.s, st.s); line(lc, r.elR[0], r.elR[1], r.wrR[0], r.wrR[1], 36, PAL.skin); lc.restore(); } } });
  const cl = Math.max(...[c.claps[2], c.claps[3], c.safe_w + 0.1, c.in_there + 0.1].map((x) => popK(t, x - 0.08, x + 0.08, 0.08, 0.08)));
  applyCam(cam); flCrate(880, 1372); flBaby(ctx, 878, 1372, 1.28, t, { hat: 1, up: 1, clap: cl, mood: bell > 0.5 ? 'awe' : 'yay', look: [-0.7, -0.9], tilt: 0.06 * Math.sin(t * 8) });
  screenSpace(); bigWord('DING', 560, 850, 150, '#FFD447', popK(t, c.bell + 0.02, shot.end - 0.02, 0.06, 0.05), -0.08); bigWord('DONG!', 590, 1000, 150, '#FFFFFF', popK(t, c.bell + 0.20, shot.end - 0.02, 0.06, 0.05), 0.05);
  return {};
};
SC.dont = (lt, t, shot) => {
  const c = cu();
  if (t < c.cut_melt) {      // the baby looks up at the eye in the porthole
    const cam = cxx(766, 985 - 8 * lt, 1.86 + 0.08 * lt); flRoom(cam, t, { eye: flPeek(1, [0.8, 1], flBl(t, 0.9, 0.55)), cal: false }); applyCam(cam); flCrate(880, 1258);
    flBaby(ctx, 878, 1258, 1.12, t, { hat: 1, mood: 'sad', look: [-0.75, -0.8], up: 0.7, tilt: -0.1 }); screenSpace();
    const k = ramp(t, c.whatever + 0.12, c.whatever + 0.34, E.outBack); if (k > 0.02) { ctx.save(); ctx.translate(792, 566); ctx.scale(k, k); ctx.rotate(0.05); rrect(ctx, -176, -76, 352, 150, 60); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.beginPath(); ctx.moveTo(-40, 60); ctx.lineTo(-22, 142); ctx.lineTo(34, 56); ctx.closePath(); ctx.fill(); paint(() => { ctx.fillStyle = '#23304F'; ctx.font = '400 104px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('MAMA?', 0, 4); }); ctx.restore(); }
    return {};
  }
  const lt2 = t - c.cut_melt, rc = ramp(t, c.cut_melt, c.not_w + 0.3, E.inOutSine);
  flKnobSide(t, { phi: PI * 0.97, reach: rc * 0.97, face: flF('worried', { lookX: 1, lookY: 0.5, eyeOpen: 1.25, browY: 1, browTilt: 1.3, mouth: 'wavy', mouthOpen: 0.3, tear: 0 }), hrot: 0.14, knobGlow: 0.7 + 0.3 * Math.sin(t * 12) });
  return {};
};
// the cover: the dare in words, the egg on its way, the eye at the door
SC.cover = (lt, t) => {
  const cam = cxx(478, 1018, 2.2), phi = 0.10 * PI;
  flRoom(cam, 1.0, { eye: flPeek(1, [-0.9, 0.8], 0), cal: false });
  const f = flF('shock', { lookX: -0.55, lookY: 0.95, mouthOpen: 0.7, eyeOpen: 1.4, pupil: 0.7 });
  const HH = flHero(cam, 1.0, { x: 430, y: 1560, s: 1.6, pose: { ...POSES.stand, armR: { a: 0.16, b: 0.02 } }, face: f, hrot: -0.06, arm: { w: unproj(cam, 500, 1000), u: 10.4, yaw: 0.72, roll: PI / 2 - 0.36, phi, hand: FL_HAND.flat } });
  screenSpace(); const q = HH.P2.pa([4.2, -HH.P2.L * 0.52, 5.2]); flEgg(ctx, q[0] - 6, q[1] - 34, 262, -0.42, 1.2);
  paint(() => { for (const [x0, y0, x1, y1] of [[176, 742, 158, 800], [320, 740, 344, 792], [116, 846, 76, 876]]) line(ctx, x0, y0, x1, y1, 11, '#FFFFFF'); });
  bigWord("DON'T MOVE", 540, 1246, 182, '#FFFFFF', 1, -0.03); bigWord('YOUR ARM!', 540, 1414, 206, '#FFD447', 1, -0.03);
  return { noCaptions: true, hand: 0 };
};
function initScenes2() {}
