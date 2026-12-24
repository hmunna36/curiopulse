// Can You See the THIRD Hiker? 👀 Short: the shots. Each SC.<id>(lt, t, shot) draws one frame (lt = seconds inside the shot,
// t = seconds in the video) and returns post options for main.js:
//   {glow, push: {k, cx, cy}, blur: [dx, dy], zblur, zcx, zcy, desat, tint, tintA, vhs, glitch, flash,
//    flashTop, grain: 0, overlay: fn, noCaptions, capY}
// Every beat comes from a cue: cu().name (timeline.json), never a typed-in time.
// THE TEST is the stereo card (th_world.js): it is drawn by post.overlay, on the finished frame, from frame 0 to the end of
// mech_c, on the same pixels; the world under it (him, the pass at sunrise) moves, cuts and drifts as usual.
'use strict';

const cu = () => TLd.cues;

setLights({
  hook: LIGHTS.sunset, hook_b: LIGHTS.sunset, answer: LIGHTS.sunset, answer_b: LIGHTS.sunset, finger: LIGHTS.sunset,
  finger_b: LIGHTS.sunset, finger_c: LIGHTS.sunset, mech: LIGHTS.sunset, mech_b: LIGHTS.sunset, mech_c: LIGHTS.sunset, loop: LIGHTS.sunset,
  payoff: LIGHTS.screen, payoff_b: Object.assign({}, LIGHTS.screen, { key: [0.0, -0.45, 0.85] }),
  mantis: Object.assign({}, LIGHTS.room, { key: [0.55, -0.62, 0.58], keyTint: [1.10, 1.02, 0.90] }), mantis_b: Object.assign({}, LIGHTS.room, { key: [0.55, -0.62, 0.58] }),
  mantis_c: Object.assign({}, LIGHTS.room, { key: [0.55, -0.62, 0.58] }), button: Object.assign({}, LIGHTS.room, { key: [0.55, -0.62, 0.58] }),
});

// ---------------------------------------------------------------- him, in his place
const TH_ME = { x: 540, y: 1900, s: 1.25 };                    // world: he stands in the snow field of the pass
const thHeadW = () => [TH_ME.x, TH_ME.y - 470 * TH_ME.s];
// a camera that puts his head's middle at (hx, hy) on the screen, the head `sc` times its rig size
function thCamOn(hx, hy, sc) { const z = sc / TH_ME.s, [wx, wy] = thHeadW(); return { x: wx - (hx - W / 2) / z, y: wy - (hy - H / 2) / z, zoom: z, rot: 0 }; }
const TH_PINES_CLOSE = [[-60, 1520, 1.6], [1150, 1540, 1.8, 1]];
const thBreath = (t) => 3 * Math.sin(t * loopW(1.6));
// his eyes, drawn over the rig's own (head space): o = {cr: 0..1 crossed, look: [x, y], open, pupil, blink, three: 0..1 (three
// little cards shine in each pupil)}
function thEyes(c, o = {}) {
  const cr = clamp(o.cr || 0), lk = o.look || [0, 0], op = o.open === undefined ? 1.15 : o.open, bl = clamp(o.blink || 0);
  for (const sd of [-1, 1]) {
    const ex = sd * 24, ey = -2, rx = 15.5, ry = 18 * op;
    paint(() => {
      ellipse(c, ex, ey, rx + 1.6, ry + 1.6, '#D88E6A');
      ellipse(c, ex, ey, rx, ry, '#FFFFFF');
      c.save(); c.beginPath(); c.ellipse(ex, ey, rx, ry, 0, 0, 7); c.clip();
      const px = ex + lk[0] * 5 * (1 - cr) - sd * 10.8 * cr, py = ey + lk[1] * 6 * (1 - 0.65 * cr) + 1.5 * cr;
      const pr = 8.0 * (o.pupil || 1);
      circle(c, px, py, pr, '#15132A'); circle(c, px - 2.4, py - 2.9, 2.7, '#FFFFFF');
      if (o.three > 0.01) { c.globalAlpha = clamp(o.three); for (const q of [-1, 0, 1]) { c.fillStyle = '#FFFFFF'; c.fillRect(px + q * 3.6 - 1.4, py + 1.2, 2.8, 2.8); } c.globalAlpha = 1; }
      if (bl > 0.01) { c.fillStyle = '#E8A27E'; c.fillRect(ex - rx - 2, ey - ry - 2, 2 * rx + 4, (2 * ry + 4) * bl); line(c, ex - rx, ey - ry + 2 * ry * bl, ex + rx, ey - ry + 2 * ry * bl, 2.4, '#6A3526'); }
      c.restore();
    });
  }
}
// his hand with the index finger up, in front of his face (head space: a head is 128 wide, its middle at 0, 0).
// w = the wrist, tip = the fingertip; the sleeve comes up from below the frame
function thFingerUp(c, w, tip, o = {}) {
  const d = svN(w, tip), el = o.el || [w[0] + 60, w[1] + 200], k = o.w || 1;
  line(c, el[0], el[1], w[0], w[1], 46 * k, PAL.coatSh); line(c, el[0] - 3, el[1], w[0] - 3, w[1], 38 * k, PAL.coat); line(c, el[0] - 10, el[1], w[0] - 9, w[1] + 4, 9 * k, rgba(PAL.coatHi, 0.8));
  line(c, w[0] - d[0] * 4, w[1] - d[1] * 4, w[0] + d[0] * 4, w[1] + d[1] * 4, 48 * k, PAL.coatDk);
  const hx = w[0] + d[0] * 18 * k, hy = w[1] + d[1] * 18 * k;
  circle(c, hx, hy, 23 * k, PAL.skinSh); circle(c, hx - 2, hy - 2, 20 * k, PAL.skin);
  for (const q of [-1, 0, 1]) line(c, hx + 12 * k, hy + (q * 8 + 4) * k, hx + 20 * k, hy + (q * 8 + 4) * k, 8 * k, PAL.skin);
  const f0 = [hx + d[0] * 10 * k, hy + d[1] * 10 * k], f1 = [tip[0], tip[1]];
  line(c, f0[0], f0[1], f1[0], f1[1], 17 * k, PAL.skinSh); line(c, f0[0] - 1, f0[1], f1[0] - 1, f1[1] + 1, 12.5 * k, PAL.skin);
  paint(() => { ellipse(c, f1[0] - d[0] * 4 * k, f1[1] - d[1] * 4 * k + 1, 4.2 * k, 3.4 * k, '#FFE3D3'); line(c, hx - 14, hy + 6, hx - 4, hy - 10, 3, PAL.skinSh); });
  if (o.glint > 0.01) wkGl((g) => softDot(g, f1[0], f1[1], 26, '#FFF6C8', 0.5 * o.glint));
}
// he, close in his place: A = svHero's {face, armL, armR, hand, headRot, head, ...}; returns {r, st, cam}
function thMe(cam, t, A) {
  return Object.assign(svHero(cam, t, Object.assign({ x: TH_ME.x, y: TH_ME.y + thBreath(t), s: TH_ME.s }, A)), { cam });
}
// his eyes on the screen (for the cones): screen-left eye first
function thEyesOnScreen(cam, r, st) {
  const hx = st.x + (r.head[0] + (st.headDX || 0)) * st.s, hy = st.y + (r.head[1] + (st.headDY || 0)) * st.s, a = r.lean + (st.headRot || 0);
  return [-1, 1].map((sd) => { const lx = sd * 24 * st.s, ly = -2 * st.s; return toScreen(cam, hx + lx * Math.cos(a) - ly * Math.sin(a), hy + lx * Math.sin(a) + ly * Math.cos(a)); });
}
const thFace = (o) => Object.assign({ eyeOpen: 1.15, pupil: 1, lookX: 0, lookY: 0, browY: 0.4, browTilt: 0, mouth: 'flat', mouthOpen: 0.3, blink: 0, cross: 0 }, o);
// the mantis on the card, by mood
function thPerchAt(t, o) { thPerch(t, o); }
const TH_CAP = 1552;                                             // the captions of the test sit low, on his chest

// ---------------------------------------------------------------- frame 0 (and the last frame)
// tv = the hook's own clock: 0 at frame 0; the loop shot runs it from about -1.4 up to 0, so the last frame IS frame 0
function thHookFrame(t, tv, S = {}) {
  const c = cu(), z = 3.0 * (1 + 0.05 * ramp(tv, 0, 2.1, E.inOutSine)) * (S.z || 1);
  const cam = thCamOn(540, 1196, z);
  svPlace(cam, t, { pines: TH_PINES_CLOSE });
  const squint = svBump(tv, c.hikers - 0.12, 0.6), wob = 0.08 * Math.sin(t * loopW(7.3));
  const back = S.back || 0;                                       // the loop: he was looking at us, he turns back to the card
  const face = thFace({ mouth: back > 0.5 ? 'grin' : 'grimace', mouthOpen: 0.85, browY: lerp(1.25, 0.6, back), browTilt: lerp(0.85, 0, back), lookX: 0, lookY: -0.7 });
  thMe(cam, t, {
    face, headRot: 0.025 * Math.sin(t * loopW(1.1)) + lerp(0.04, 0.0, back), headDY: -6 * squint,
    head: (hc) => thEyes(hc, { cr: lerp(0.94 + wob, 0, back), look: lerp(0, 1, back) > 0.5 ? [0, 0.1] : [0, -0.8], open: lerp(1.12, 1.0, back) - 0.28 * squint, pupil: 0.92 }),
  });
  return cam;
}
function thHookPerch(t, tv) { return { look: [0.75, 0.55], headRot: 0.12 + 0.05 * Math.sin(t * loopW(0.9)), mouth: 'flat', brow: 0.2, blink: svBump(tv, 1.0, 0.16) > 0.5 ? 1 : 0 }; }

SC.hook = (lt, t, shot) => {
  thHookFrame(t, t);
  return { glow: 0.6, capY: TH_CAP, overlay: () => { thCard(t); thPerchAt(t, thHookPerch(t, t)); } };
};

// "till there are THREE.": his eyes, extreme close-up, crossing harder; three little cards shine in each pupil
SC.hook_b = (lt, t, shot) => {
  const c = cu(), cam = thCamOn(540, 1222, 10.0);
  svPlace(cam, t, { pines: TH_PINES_CLOSE });
  const pop = snapRamp(t, c.three - 0.02, c.three + 0.16), push = ramp(t, c.three, c.three + 0.5, E.outQuad);
  const cr = Math.min(1, 0.80 + 0.2 * ramp(lt, 0, 0.9, E.inOutSine)) + 0.07 * Math.sin(t * loopW(9.1)) * (1 - pop);
  thMe(cam, t, {
    face: thFace({ mouth: 'grimace', browY: 1.3 + 0.6 * pop, browTilt: 0.8 * (1 - pop) }),
    head: (hc) => thEyes(hc, { cr, look: [0, -0.5], open: 1.12 + 0.18 * pop, pupil: 0.9 + 0.25 * pop, three: pop }),
  });
  return { glow: 0.6, capY: 1612, push: { k: 1 + 0.06 * push, cx: 540, cy: 1205 }, overlay: () => { thCard(t); thPerchAt(t, { look: [0.75, 0.5], headRot: 0.1, mouth: pop > 0.5 ? 'o' : 'flat', brow: 0.3 + 0.6 * pop }); } };
};

// "The middle one's three-D...": he gapes up at the card (the flash-forward opens on the right)
SC.answer = (lt, t, shot) => {
  const c = cu(), cam = thCamOn(420, 1262, 2.0 + 0.10 * ramp(lt, 0, 2, E.inOutSine));
  svPlace(cam, t, { pines: [[1000, 1560, 1.4, 1], [-80, 1520, 1.3]] });
  const jolt = snapRamp(t, c.middle - 0.04, c.middle + 0.18), wow = snapRamp(t, c.threed - 0.02, c.threed + 0.2);
  thMe(cam, t, {
    face: thFace({ eyeOpen: 1.35, pupil: 0.62, lookX: 0.35, lookY: -1, browY: 1.2 + 0.4 * wow, browTilt: 0.2, mouth: 'o', mouthOpen: 0.55 + 0.35 * wow }),
    headRot: -0.06 * jolt, headDY: -10 * jolt,
    armL: { e: [-140, -300], w: [lerp(-110, -150, wow), lerp(-260, -400, wow)] }, armR: { e: [140, -300], w: [lerp(110, 150, wow), lerp(-260, -400, wow)] }, hand: 'spread',
  });
  return { glow: 0.6, capY: TH_CAP, overlay: () => { thCard(t); thPerchAt(t, { look: [0.3, -1], headRot: -0.05, mouth: wow > 0.5 ? 'o' : 'flat', brow: 0.4 + 0.5 * wow }); } };
};

// "and he's not on your screen.": he turns to us and taps his temple; ONLY IN YOUR HEAD under the card
SC.answer_b = (lt, t, shot) => {
  const c = cu(), cam = thCamOn(560, 1270, 2.6);
  svPlace(cam, t, { pines: TH_PINES_CLOSE });
  const turn = snapRamp(t, shot.start + 0.02, shot.start + 0.24), tap = snapRamp(t, c.screen - 0.30, c.screen - 0.05);
  const knock = svBump(t, c.screen_end + 0.03, 0.16) + 0.7 * svBump(t, c.screen_end + 0.23, 0.16);   // knock, knock, after the word
  thMe(cam, t, {
    face: thFace({ eyeOpen: 1.05, lookX: lerp(0.3, 0, turn), lookY: lerp(-1, 0.05, turn), browY: 0.9, browTilt: -0.3, mouth: 'grin', mouthOpen: 0.45 }),
    headRot: lerp(-0.05, 0.06, turn) - 0.03 * knock,
    armR: { e: [lerp(130, 168, tap), lerp(-260, -380, tap)], w: [lerp(120, 76 + 6 * knock, tap), lerp(-200, -462, tap)] }, handR: tap > 0.5 ? 'point' : 'open',
  });
  const kL = popK(t, c.screen + 0.02, shot.end + 1, 0.08);
  return { glow: 0.6, capY: TH_CAP, overlay: () => { thCard(t); thPerchAt(t, { look: [0.9, 0.6], headRot: 0.14, mouth: 'smile', brow: 0.1 }); if (kL > 0) svTag('ONLY IN YOUR HEAD', 540, 962, kL, '#FFE36A', 58, -0.03); } };
};

// "Stuck?": he strains, his eyes swim in and out; the mantis smirks
SC.finger = (lt, t, shot) => {
  const c = cu(), cam = thCamOn(540, 1222, 2.9);
  svPlace(cam, t, { pines: TH_PINES_CLOSE });
  const cr = 0.5 + 0.5 * Math.sin(t * 13), shk = 2.2 * Math.sin(t * 51);
  thMe(cam, t, {
    face: thFace({ mouth: 'wavy', browY: 0.9, browTilt: 1.2 }), headDX: shk,
    head: (hc) => { thEyes(hc, { cr, look: [0, -0.6], open: 1.05 }); sweatDrop(hc, 52, -40 + 30 * clamp(lt / 0.8), 0.7, 1); },
  });
  return { glow: 0.55, capY: TH_CAP, overlay: () => { thCard(t); thPerchAt(t, { look: [0.8, 0.5], headRot: 0.16, mouth: 'smug', brow: -0.2, browTilt: -0.6 }); } };
};

// "Look at your fingertip...": his finger rises in front of his nose and his eyes cross on its tip (extreme close-up)
SC.finger_b = (lt, t, shot) => {
  const c = cu(), cam = thCamOn(540, 1236, 5.4);
  svPlace(cam, t, { pines: TH_PINES_CLOSE });
  const up = snapRamp(t, c.look - 0.02, c.tip + 0.05, { over: 1.25 }), cr = ramp(t, c.tip + 0.05, c.tip + 0.55, E.inOutSine);
  thMe(cam, t, {
    face: thFace({ mouth: 'o', mouthOpen: 0.3, browY: 0.7 + 0.5 * cr, browTilt: 0.4 }),
    head: (hc) => {
      thEyes(hc, { cr: 0.94 * cr, look: [0, lerp(1, -0.2, up)], open: 1.1, pupil: 0.95 });
      // the tongue pokes out of the corner of his mouth while he concentrates
      const tg = ramp(t, c.tip + 0.2, c.tip + 0.45); if (tg > 0.01) { ellipse(hc, -15, 47 + 4 * tg, 7.5 * tg, 6 * tg, '#E35B6E'); ellipse(hc, -16, 46 + 4 * tg, 4.5 * tg, 3 * tg, '#FF8C9B'); }
      // the finger comes up on a diagonal from below, its tip between his eyes (held out in front, so it is big)
      const tip = [lerp(64, 3, up), lerp(250, 7, up)];
      thFingerUp(hc, [tip[0] + 38, tip[1] + 76], tip, { el: [tip[0] + 130, tip[1] + 330], glint: cr, w: 1.2 });
    },
  });
  return { glow: 0.6, capY: 1606, overlay: () => { thCard(t); thPerchAt(t, { look: [0.8, 0.4], headRot: 0.16, mouth: 'flat', brow: 0.4 }); } };
};

// "he slides right in.": he beams; the mantis copies him: a claw in front of its face, its eyes crossed
SC.finger_c = (lt, t, shot) => {
  const c = cu(), cam = thCamOn(600, 1232, 2.4);
  svPlace(cam, t, { pines: [[1040, 1560, 1.5, 1], [-60, 1530, 1.3]] });
  const joy = snapRamp(t, c.slides - 0.05, c.slides + 0.2), copy = snapRamp(t, c.slides + 0.15, c.slides + 0.45), crM = ramp(t, c.in - 0.1, c.in + 0.25, E.inOutSine);
  thMe(cam, t, {
    face: thFace({ mouth: joy > 0.5 ? 'grin' : 'flat', mouthOpen: 0.9, browY: 0.8 + 0.6 * joy, browTilt: -0.2 }), headDY: -8 * joy,
    head: (hc) => { thEyes(hc, { cr: 0.95, look: [0, -0.2], open: 1.05 + 0.1 * joy }); thFingerUp(hc, [30, 80], [4, 4], { el: [110, 300], glint: joy }); },
  });
  return { glow: 0.6, capY: TH_CAP, overlay: () => { thCard(t); thPerchAt(t, { look: crM > 0.5 ? [0, 0] : [0.8, 0.4], cross: crM, claw: copy, headRot: lerp(0.16, 0, copy), mouth: crM > 0.5 ? 'grin' : 'o', brow: 0.5 }); } };
};

// "Each eye sees its own picture.": a cone from each eye to the OTHER picture; each picture lights in its eye's colour
SC.mech = (lt, t, shot) => {
  const c = cu(), cam = thCamOn(540, 1430, 1.45);                 // wider than the shots either side: the beams run long
  svPlace(cam, t, { pines: [[-40, 1560, 1.4], [1120, 1580, 1.5, 1]] });
  const hero = thMe(cam, t, {
    face: thFace({ mouth: 'flat', browY: 0.9, browTilt: 0.3 }),
    head: (hc) => thEyes(hc, { cr: 0.92, look: [0, -0.8], open: 1.1 }),
  });
  const kL = ramp(t, c.each - 0.02, c.each + 0.35), kR = ramp(t, c.sees - 0.06, c.sees + 0.3), pulse = svBump(t, c.own - 0.02, 0.5);
  thCones(thEyesOnScreen(cam, hero.r, hero.st), kL, kR);
  return { glow: 0.6, capY: TH_CAP, overlay: () => { thCard(t, { glowR: kL * (0.7 + 0.3 * pulse), glowL: kR * (0.7 + 0.3 * pulse) }); thPerchAt(t, { look: [0.2, -1], headRot: -0.04, mouth: 'o', brow: 0.4 }); } };
};

// "Your brain glues them...": a thought bubble; the two pictures slide together and the glue goes on
SC.mech_b = (lt, t, shot) => {
  const c = cu(), cam = thCamOn(300, 1330, 2.2);
  svPlace(cam, t, { pines: [[1000, 1560, 1.4, 1]] });
  thMe(cam, t, { face: thFace({ mouth: 'flat', browY: 1.0, browTilt: 0.5, lookX: 0.8, lookY: -0.8, eyeOpen: 1.1 }), headRot: 0.05 });
  const ph = ramp(t, c.brain + 0.05, c.them + 0.05, E.inOutSine), glue = ramp(t, c.glues - 0.1, c.glues + 0.45, E.linear || ((x) => x)), drop = ramp(t, c.glues + 0.1, c.glues + 0.4);
  thBubble(t, 660, 1120, [420, 1180], { k: ramp(lt, 0, 0.18), ph, glue: glue < 1 ? glue : 0, drop: drop < 1 ? drop : 0 });
  return { glow: 0.6, capY: TH_CAP, overlay: () => { thCard(t); thPerchAt(t, { look: [0.9, 0.3], headRot: 0.1, mouth: 'flat', brow: 0.2 }); } };
};

// "into DEPTH.": the glued picture opens up in layers, like a pop-up book
SC.mech_c = (lt, t, shot) => {
  const c = cu(), cam = thCamOn(300, 1330, 2.2);
  svPlace(cam, t, { pines: [[1000, 1560, 1.4, 1]] });
  const pop = ramp(t, c.depth - 0.04, c.depth + 0.4, E.outCubic), wow = snapRamp(t, c.depth - 0.02, c.depth + 0.18);
  thMe(cam, t, { face: thFace({ mouth: wow > 0.5 ? 'grin' : 'flat', mouthOpen: 1, browY: 1.0 + 0.6 * wow, lookX: 0.8, lookY: -0.8, eyeOpen: 1.1 + 0.2 * wow }), headRot: 0.05, headDY: -10 * wow });
  thBubble(t, 660, 1120, [420, 1180], { k: 1, ph: 1, pop });
  return { glow: 0.65, capY: TH_CAP, overlay: () => { thCard(t); thPerchAt(t, { look: [0.9, 0.3], headRot: 0.1, mouth: wow > 0.5 ? 'o' : 'flat', brow: 0.2 + 0.6 * wow }); } };
};

// ---------------------------------------------------------------- "Same trick as three-D glasses."
// from behind the seats: the screen doubled in red and cyan; his head in 3D glasses, the popcorn up
SC.payoff = (lt, t, shot) => {
  const c = cu(), cam = { x: 540, y: 960, zoom: 1.0 + 0.04 * ramp(lt, 0, 1.2, E.inOutSine), rot: 0 };
  thCinema(cam, t, { ball: 0 });
  applyCam(cam);
  // the audience: heads from behind, in glasses
  for (const [x, y, s, hc] of [[160, 1250, 0.9, '#3A2A1E'], [910, 1240, 0.95, '#E0B04A'], [300, 1500, 1.2, '#5A2E7A'], [800, 1510, 1.2, '#2A1B14']]) actor(() => { ellipse(ctx, x, y + 70 * s, 70 * s, 40 * s, '#3A2D6A'); ellipse(ctx, x, y, 60 * s, 68 * s, hc); ellipse(ctx, x - 6 * s, y - 26 * s, 34 * s, 22 * s, rgba('#FFFFFF', 0.16)); for (const sd of [-1, 1]) { ellipse(ctx, x + sd * 58 * s, y + 8 * s, 10 * s, 15 * s, '#C98A6A'); line(ctx, x + sd * 64 * s, y - 2 * s, x + sd * 52 * s, y - 22 * s, 5 * s, '#FFFFFF'); } });
  thSeats(cam, 1330, 6, t, { x0: -40, w: 200 });
  // him in the middle, from behind: hair, ears, the glasses' arms, popcorn held up
  const bob = 4 * Math.sin(t * loopW(2.3));
  actor(() => {
    ellipse(ctx, 540, 1560 + bob, 120, 132, PAL.hair); ellipse(ctx, 520, 1500 + bob, 60, 36, rgba(PAL.hairHi, 0.7)); ellipse(ctx, 424, 1590 + bob, 22, 30, PAL.skinSh); ellipse(ctx, 656, 1590 + bob, 22, 30, PAL.skinSh);
    for (const sd of [-1, 1]) line(ctx, 540 + sd * 128, 1580 + bob, 540 + sd * 104, 1538 + bob, 9, '#FFFFFF');
    svRR(ctx, 380, 1700, 320, 300, 60, PAL.coat);
  });
  actor(() => thPopcorn(ctx, 790, 1600 + bob, 1.0, t, { rot: 0.15 }));
  thSeats(cam, 1760, 6, t, { x0: -140, w: 240 });
  return { glow: 0.7, capY: 1400 };
};
// "glasses": the snowball comes out of the screen at him; he flinches, the popcorn flies
SC.payoff_b = (lt, t, shot) => {
  const c = cu(), cam = thCamOn(540, 1150, 2.4);
  screenSpace(); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#24145C'); g.addColorStop(1, '#100828'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  thSeats(cam, 1100, 3, t, { x0: 120, w: 300 });
  const fl = snapRamp(t, c.glasses - 0.02, c.glasses + 0.12), back = fl * (1 - ramp(t, c.glasses + 0.5, shot.end, E.inOutSine) * 0.5);
  svHero(cam, t, {
    x: TH_ME.x, y: TH_ME.y, s: TH_ME.s, headRot: -0.12 * back, headDY: -14 * back,
    face: thFace({ eyeOpen: 1.3 + 0.2 * back, pupil: 0.6, lookY: 0.1, browY: 1.2 + 0.4 * back, mouth: back > 0.4 ? 'scream' : 'o', mouthOpen: 0.4 + 0.6 * back }),
    armL: { e: [-150, -300], w: [lerp(-120, -170, back), lerp(-250, -430, back)] }, armR: { e: [150, -300], w: [lerp(120, 170, back), lerp(-250, -430, back)] }, hand: 'spread',
    head: (hc) => thAnaglyph(hc, 1),
  });
  applyCam(cam);
  // popcorn: the bucket in his lap, the kernels thrown up by the flinch
  const [hx, hy] = thHeadW();
  actor(() => thPopcorn(ctx, hx + 90, hy + 330, 0.9, t, { rot: -0.1 - 0.2 * back }));
  const u = t - (c.glasses + 0.04);
  if (u > 0) { const r = mulberry32(5); for (let i = 0; i < 18; i++) { const vx = (r() - 0.5) * 900, vy = -700 - r() * 600, px = hx + 90 + vx * u * 0.5, py = hy + 260 + vy * u * 0.5 + 900 * u * u; circle(ctx, px, py, 10 + 6 * r(), i % 3 ? '#FFF4C2' : '#FFE07A'); } }
  // the snowball: small on the screen side, huge as it passes the lens
  // the snowball comes OUT of the screen behind the camera: big as it passes the lens, it stops a hand's width from his glasses, then pops
  const sb = ramp(t, shot.start - 0.02, c.glasses + 0.04, E.outCubic), popB = ramp(t, c.glasses + 0.30, c.glasses + 0.42);
  if (sb > 0 && popB < 1) svScreen((cc) => { const R = lerp(430, 92, sb) * (1 + 0.5 * popB), x = lerp(1010, 640, sb), y = lerp(1500, 1060, sb); cc.globalAlpha = 1 - popB; circle(cc, x - 0.07 * R, y, R, 'rgba(255,60,90,0.6)'); circle(cc, x + 0.07 * R, y, R, 'rgba(40,230,255,0.6)'); circle(cc, x, y, R * 0.96, '#FFFFFF'); circle(cc, x - R * 0.3, y - R * 0.3, R * 0.25, 'rgba(225,232,255,0.95)'); cc.globalAlpha = 1; });
  if (popB > 0 && popB < 1) shockLines(640, 1060, 150, popB, 10, '#FFFFFF', 3);
  return { glow: 0.7, capY: 1400, flash: 0.32 * svBump(t, c.glasses + 0.04, 0.07) };
};

// ---------------------------------------------------------------- "Scientists put tiny ones on a praying mantis... it grabbed thin air!"
const TH_COATPAL = Object.assign({}, PAL, { coat: '#F4F7FF', coatSh: '#C8D0E8', coatHi: '#FFFFFF', coatDk: '#A9B3D2', strap: '#E6EBFA', strapSh: '#C8D0E8' });
const TH_COATPAL2 = Object.assign({}, TH_COATPAL, { hair: '#D7D9E6', hairHi: '#FFFFFF', skin: '#C98A5E', skinSh: '#A3693F', skinHi: '#E2AA80' });
function thScientists(cam, t, o = {}) {
  // two people in white coats behind the table, either side of the mantis, both watching the monitor: a colleague with
  // white hair and him
  svHero(cam, t, { x: 600, y: 1600, s: 1.0, pal: TH_COATPAL2, headRot: -0.10, face: thFace({ lookX: -0.9, lookY: 0.4, mouth: 'flat', browY: 0.7, browTilt: 0.3 }), armL: { e: [-110, -300], w: [-150, -200] }, armR: { e: [110, -300], w: [150, -200] }, noLegs: true });
  svHero(cam, t, { x: 1000, y: 1610, s: 1.02, pal: TH_COATPAL, headRot: -0.16, face: thFace({ lookX: -0.9, lookY: 0.4, mouth: o.mouth || 'o', mouthOpen: 0.4, browY: 1.0, eyeOpen: 1.2 }), armL: { e: [-110, -300], w: [-150, -200] }, armR: { e: [110, -300], w: [150, -200] }, noLegs: true });
}
// the mantis on its perch in the lab (world): x, y = its waist
function thLabMantis(x, y, s, o) {
  actor(() => {
    line(ctx, x + 6, y + 64 * s, x + 6, y + 380, 14, '#7A4424'); svRR(ctx, x - 70, y + 360, 150, 60, 18, '#B07A50');
    thMantis(ctx, x, y, s, Object.assign({ feet: 'twig' }, o));
  });
}
SC.mantis = (lt, t, shot) => {
  const c = cu(), cam = { x: 540, y: 980, zoom: 1.0 + 0.05 * ramp(lt, 0, 0.9, E.inOutSine), rot: 0 };
  thLab(cam, t, { behind: () => thScientists(cam, t, {}) });
  thMonitor(cam, t, { fly: [0.62, 0.48] });
  applyCam(cam);
  thLabMantis(800, 1040, 1.15, { t, look: [-1, 0.1], headRot: -0.15, mouth: 'flat', brow: 0.2 });
  return { glow: 0.7, capY: 1500 };
};
// "tiny ones on a praying mantis...": the tweezers bring the tiny glasses; it puts up with it; the fly buzzes on the screen
SC.mantis_b = (lt, t, shot) => {
  const c = cu(), cam = { x: 640, y: 1060, zoom: 1.75 + 0.06 * ramp(lt, 0, shot.end - shot.start, E.inOutSine), rot: 0 };
  thLab(cam, t);
  const fx = 0.80 + 0.06 * Math.sin(t * 2.1), fy = 0.48 + 0.08 * Math.sin(t * 3.3);
  thMonitor(cam, t, { fly: [fx, fy] });
  applyCam(cam);
  const g = ramp(t, c.tiny - 0.1, c.tiny + 0.45, E.inOutSine), blink = svBump(t, c.tiny + 0.5, 0.18) > 0.5 ? 1 : 0;
  const mx = 800, my = 1040, s = 1.15;
  thLabMantis(mx, my, s, { t, look: [-1, 0.15], headRot: -0.18, glasses: g, blink, mouth: 'flat', brow: g > 0.9 ? 0.5 : 0.1 });
  // the tweezers (a hand comes in from the top right)
  // the tweezers hold the glasses by the bridge till they sit on its face, then let go and go back up
  const hr = -0.18, rel = -18 - 160 * (1 - g), bx = mx + s * (-rel * Math.sin(hr)), by = my + s * (-84 + rel * Math.cos(hr));
  const tw = ramp(t, c.tiny + 0.5, c.tiny + 1.0, E.inOutSine), ty = by - 6 - 520 * tw, open = ramp(t, c.tiny + 0.42, c.tiny + 0.55);
  if (tw < 0.99) actor(() => {
    ctx.save(); ctx.translate(bx, ty); ctx.rotate(0.32);
    for (const sd of [-1, 1]) { const sp = (3 + 9 * open) * sd; line(ctx, sp, 0, sd * 16, -300, 9, '#9AA4BE'); line(ctx, sp + sd * 1.5, -2, sd * 17.5, -300, 3.5, '#EEF2FC'); }
    circle(ctx, 0, -330, 60, PAL.skinSh); circle(ctx, -4, -336, 54, PAL.skin);
    ctx.restore();
  });
  return { glow: 0.7, capY: 1500 };
};
// "it grabbed thin air!": the fly seems to float out of the screen; the strike; the claws close on nothing
const TH_GHOST = [606, 932];
SC.mantis_c = (lt, t, shot) => {
  const c = cu(), cam = { x: 600, y: 1000, zoom: 2.0, rot: 0 };
  thLab(cam, t);
  thMonitor(cam, t, { fly: [0.80, 0.45] });
  applyCam(cam);
  const out = ramp(t, shot.start - 0.3, c.snap, E.inOutSine), strike = snapRamp(t, c.snap - 0.06, c.snap + 0.02, { pre: 0.08, ant: 0.15, over: 1.3 });
  const gone = t >= c.snap + 0.02, open = ramp(t, c.thin - 0.02, c.thin + 0.2), shock = snapRamp(t, c.thin, c.thin + 0.15);
  // the ghost fly (blue and green, as the mantis sees it through its glasses) floats out toward it
  const gx = lerp(472, TH_GHOST[0], out), gy = lerp(862, TH_GHOST[1], out), gs = lerp(1.0, 1.6, out);
  if (!gone) paint(() => { thFly(ctx, gx - 6, gy, gs, t, { a: 0.55, col: '#2B7BFF', wing: 'rgba(80,160,255,0.5)', eye: '#2B7BFF' }); thFly(ctx, gx + 6, gy, gs, t, { a: 0.55, col: '#1FD37A', wing: 'rgba(60,230,140,0.5)', eye: '#1FD37A' }); });
  const mx = 770, my = 1100, s = 1.15;
  const at = [(TH_GHOST[0] - mx) / s, (TH_GHOST[1] - my) / s];
  thLabMantis(mx, my, s, { t, look: [-1, 0.1], headRot: -0.18 + 0.1 * shock, glasses: 1, strike: clamp(strike) * (1 - 0.6 * open), grab: gone ? 1 - open : 0, at, mouth: shock > 0.5 ? 'o' : 'flat', brow: lerp(-0.6, 1.0, shock), browTilt: lerp(-0.8, 0, shock) });
  if (shock > 0.01) { applyCam(cam); paint(() => { ctx.save(); ctx.translate(mx - 60, my - 250); ctx.scale(shock, shock); ctx.font = '400 90px Anton'; ctx.textAlign = 'center'; ctx.fillStyle = '#FFE36A'; ctx.lineWidth = 10; ctx.strokeStyle = '#0B0B1A'; ctx.strokeText('?', 0, 0); ctx.fillText('?', 0, 0); ctx.restore(); }); }
  return { glow: 0.7, capY: 1520, blur: strike > 0 && strike < 1 ? [-30, 0] : undefined };
};

// "Beaten by a bug?": it turns to us and lifts its tiny glasses, smug
SC.button = (lt, t, shot) => {
  const c = cu(), cam = { x: 800, y: 900, zoom: 2.6 + 0.08 * ramp(lt, 0, 1.4, E.inOutSine), rot: 0 };
  thLab(cam, t);
  applyCam(cam);
  const turn = snapRamp(t, shot.start + 0.02, shot.start + 0.3), lift = snapRamp(t, c.bug - 0.2, c.bug + 0.1);
  thLabMantis(800, 1040, 1.15, { t, look: [lerp(-1, 0, turn), lerp(0.1, 0, turn)], headRot: lerp(-0.18, 0.05, turn), glasses: 1, gup: lift, mouth: 'smug', brow: 0.2 + 0.5 * lift, browTilt: -0.5 * lift, lean: 0.04 * turn });
  return { glow: 0.7, capY: 1500 };
};

// "Again.": back to frame 0; he turns from us to the card and crosses his eyes again; the last frame is frame 0
SC.loop = (lt, t, shot) => {
  const D = TLd.duration, tv = t - D, back = 1 - ramp(tv, -1.15, -0.25, E.inOutSine);
  thHookFrame(t, tv, { back });
  return { glow: 0.6, capY: TH_CAP, overlay: () => { thCard(t); thPerchAt(t, thHookPerch(t, tv)); } };
};

// the cover: frame 0 with the test in big words
SC.cover = (lt, t) => {
  thHookFrame(0, 0);
  return { glow: 0.6, noCaptions: true, overlay: () => { thCard(0); thPerchAt(0, thHookPerch(0, 0)); bigWord('CROSS YOUR EYES', 540, 1470, 112, '#FFD447', 1, -0.03); bigWord('SEE 3 HIKERS?', 540, 1620, 112, '#FFFFFF', 1, -0.03); } };
};

function initScenes2() { thInitWorld(); }
