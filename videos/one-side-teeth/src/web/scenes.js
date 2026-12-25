// Can You Show Your Bottom Teeth on ONE Side? (one-side-teeth, 26 Dec 2026): the shots. Each SC.<id>(lt, t, shot) draws one
// frame (lt = seconds inside the shot, t = seconds in the video). Every beat comes from a cue: cu().name (timeline.json).
// The place: Dr. Neigh's dentist's office on Boxing Day night (ot_world.js). His face (ot_face.js) drops its lower lip per
// side: dL = his LEFT side (screen right), the one the test asks for; dR = his RIGHT side (screen left), the one that follows.
// The running device: the fly (ot_world.js otFlyAt): the horse twitches it off (beat 1), it walks his neck cord (beat 2),
// the horse twitches it onto him and he can't twitch it off; only his lip drops (beat 3, the payoff).
'use strict';

const cu = () => TLd.cues;
const OT_L = { ...LIGHTS.room, key: [0.38, -0.74, 0.56], keyTint: [1.08, 1.02, 0.92], rimFrom: [-0.85, -0.35], rim: [0.55, 0.95, 1.0], rimAmt: 1.0,
  haloColor: [1.0, 0.86, 0.6], halo: 0.1, pool: 0.32 };
const OT_GL = { ...OT_L, rim: [0.7, 0.92, 1.0], rimAmt: 1.15, pool: 0.38 };
setLights({ hook: OT_L, hook_b: OT_L, both: OT_L, hands: OT_GL, again: OT_L, cords: OT_L, sheet: OT_GL, chest: OT_GL, whoa: OT_L, horse: OT_L,
  flick: OT_L, button: OT_L, loop: OT_L, cover: OT_L });

// ---------------------------------------------------------------- his face, by the story's clock
// frame 0 (and the loop's last frame): his left side pulled down over the bottom teeth, the right side creeping, the strain on
const OT0 = { dL: 0.92, dR: 0.03, strain: 0.55, cords: 0.22, lookX: 0.12, lookY: 0.62, browY: 0.22, open: 1, sqL: 0.22, sqR: 0, flush: 0.15 };
function otSnap(t, a, b, o) { return clamp(snapRamp(t, a, b, o || { pre: 0.06, ant: 0.05, over: 1.25 }), -0.12, 1.15); }
function otStory(t) {
  const c = cu();
  let { dL, dR, strain, cords, lookX, lookY, browY, open, sqL, sqR, flush } = OT0;
  let twang = 0, tug = 0, sweat = 0;
  // 1. the hook: the right side slides down after the left by "teeth..."; he notices; he glances at the dentist
  dR = lerp(dR, 0.88, E.inOutSine(inv(c.slide, c.teeth_end, t)));
  const nt = ramp(t, c.notice, c.notice + 0.12);
  open = lerp(open, 1.22, nt); lookY = lerp(lookY, 0.95, nt); lookX = lerp(lookX, 0.05, nt); browY = lerp(browY, 0.75, nt);
  const gl = ramp(t, c.glance, c.glance + 0.1); lookX = lerp(lookX, -0.85, gl); lookY = lerp(lookY, 0.2, gl);
  // 2. hook_b: he lets go and starts again; on LEFT he pulls and the right side jumps down with it; "side?": help?
  const rs = ramp(t, c.reset, c.reset + 0.2, E.inOutSine);
  dL = lerp(dL, 0.06, rs); dR = lerp(dR, 0.06, rs); strain = lerp(strain, 0.15, rs); open = lerp(open, 1, rs); browY = lerp(browY, 0.1, rs);
  lookX = lerp(lookX, 0.3, rs); lookY = lerp(lookY, 0.65, rs); sqL = lerp(sqL, 0, rs);
  const pl = otSnap(t, c.left, c.left + 0.2, { pre: 0.09, ant: 0.06, over: 1.3 });
  dL = lerp(dL, 1.0, pl); strain = lerp(strain, 0.9, clamp(pl)); sqL = lerp(sqL, 0.5, clamp(pl));
  dR = lerp(dR, 0.9, otSnap(t, c.drag, c.drag + 0.16, { pre: 0.03, ant: 0.08, over: 1.4 }));
  const wide = ramp(t, c.drag + 0.08, c.drag + 0.2);
  open = lerp(open, 1.28, wide); lookY = lerp(lookY, 0.95, wide); lookX = lerp(lookX, 0.05, wide); browY = lerp(browY, 0.8, wide);
  const hp = ramp(t, c.help, c.help + 0.12);
  lookX = lerp(lookX, -0.9, hp); lookY = lerp(lookY, 0.05, hp); browY = lerp(browY, 0.95, hp); open = lerp(open, 1.12, hp);
  // 3. both: he lets go and tries the left alone, twice; both sides drop both times
  const l1 = ramp(t, c.try1 - 0.2, c.try1 - 0.08); dL = lerp(dL, 0.08, l1); dR = lerp(dR, 0.08, l1);
  dL = lerp(dL, 1, otSnap(t, c.try1, c.try1 + 0.13)); dR = lerp(dR, 0.93, otSnap(t, c.try1 + 0.07, c.try1 + 0.2));
  const l2 = ramp(t, c.try2 - 0.16, c.try2 - 0.04); dL = lerp(dL, 0.45, l2); dR = lerp(dR, 0.5, l2);          // a half let-go...
  dL = lerp(dL, 1.08, otSnap(t, c.try2, c.try2 + 0.12)); dR = lerp(dR, 1.02, otSnap(t, c.try2 + 0.06, c.try2 + 0.18));   // ...and again, harder: both again
  const lk3 = ramp(t, c.try1 - 0.25, c.try1); lookX = lerp(lookX, 0, lk3); lookY = lerp(lookY, 1, lk3); browY = lerp(browY, 0.5, lk3); open = lerp(open, 1.15, lk3);
  // 4. the pullers: he relaxes so they stand apart; "in the middle" he pulls his left and drags the right one down
  const rl = ramp(t, c.glass + 0.05, c.glass + 0.32, E.inOutSine);
  dL = lerp(dL, 0.1, rl); dR = lerp(dR, 0.1, rl); strain = lerp(strain, 0.2, rl); sqL = lerp(sqL, 0.05, rl);
  dL = lerp(dL, 0.95, otSnap(t, c.mid, c.mid + 0.22)); dR = lerp(dR, 0.78, otSnap(t, c.drag2, c.drag2 + 0.25, { pre: 0.03, ant: 0.06, over: 1.35 }));
  strain = lerp(strain, 0.8, ramp(t, c.mid, c.mid + 0.2));
  // 5. again: harder: both all the way, the cords pop, the face flushes; his hand goes to his neck
  const hd = ramp(t, c.pull1, c.harder + 0.12, E.inOutSine);
  dL = lerp(dL, 1.15, hd); dR = lerp(dR, 1.13, hd); strain = lerp(strain, 1, hd); sqL = lerp(sqL, 0.62, hd); sqR = lerp(sqR, 0.55, hd); flush = lerp(flush, 1, hd);
  browY = lerp(browY, -0.35, hd); lookX = lerp(lookX, 0, hd); lookY = lerp(lookY, 0.2, hd); open = lerp(open, 1, hd);
  cords = lerp(cords, 1, otSnap(t, c.harder, c.harder + 0.16, { pre: 0.05, ant: 0.1, over: 1.5 }));
  sweat = ramp(t, c.harder, c.harder + 0.4) * (1 - ramp(t, c.whoa, c.whoa + 0.2));
  // 6. cords: he looks down toward his neck; the cords twang on "cords?"
  const fe = ramp(t, c.feel, c.feel + 0.15); lookX = lerp(lookX, -0.35, fe); lookY = lerp(lookY, 1, fe); sqL = lerp(sqL, 0.3, fe); sqR = lerp(sqR, 0.25, fe);
  twang = popK(t, c.twang, c.twang + 0.7, 0.02, 0.55);
  // 9. whoa: he lets go, looks down at his chest, tugs once: the sweater jumps
  const wh = ramp(t, c.whoa, c.whoa + 0.12);
  dL = lerp(dL, 0.14, wh); dR = lerp(dR, 0.14, wh); strain = lerp(strain, 0.2, wh); cords = lerp(cords, 0.08, wh); sqL = lerp(sqL, 0, wh); sqR = lerp(sqR, 0, wh); flush = lerp(flush, 0.3, wh);
  lookX = lerp(lookX, 0, wh); lookY = lerp(lookY, 1, wh); browY = lerp(browY, 0.9, wh); open = lerp(open, 1.2, wh);
  const tg = popK(t, c.tug, c.tug + 0.34, 0.06, 0.16); dL += 0.95 * tg; dR += 0.9 * tg; cords += 0.9 * tg; tug = tg;
  // (the horse shot: he rests, off screen)
  const r2 = ramp(t, c.its, c.its + 0.3);
  open = lerp(open, 1, r2); browY = lerp(browY, 0.1, r2); lookY = lerp(lookY, 0.3, r2); lookX = lerp(lookX, -0.5, r2); flush = lerp(flush, 0.1, r2);
  // 10. flick: the fly lands on his neck; he tries to twitch it off: eyes shut, everything tenses... only the lip drops
  const ld = ramp(t, c.land3, c.land3 + 0.1); lookX = lerp(lookX, -0.75, ld); lookY = lerp(lookY, 0.95, ld); open = lerp(open, 1.25, ld); browY = lerp(browY, 0.6, ld);
  const tn = ramp(t, c.tense, c.tense + 0.16);
  sqL = lerp(sqL, 1, tn); sqR = lerp(sqR, 1, tn); browY = lerp(browY, -0.6, tn); strain = lerp(strain, 0.6, tn); flush = lerp(flush, 0.7, tn);
  const dp = otSnap(t, c.flies - 0.02, c.flies + 0.1, { pre: 0.04, ant: 0.12, over: 1.4 });
  dL = lerp(dL, 1.15, dp); dR = lerp(dR, 1.13, dp); cords = lerp(cords, 1, dp); strain = lerp(strain, 1, clamp(dp)); flush = lerp(flush, 1, clamp(dp));
  const pk = ramp(t, c.peek, c.peek + 0.12); sqR = lerp(sqR, 0.12, pk); lookX = lerp(lookX, -0.85, pk); lookY = lerp(lookY, 1, pk);   // one eye opens: still there
  // 11. button: he lets go and holds his neck still with his hand; on "it..." he starts again, slowly
  const r3 = ramp(t, c.now2, c.now2 + 0.2);
  dL = lerp(dL, 0.06, r3); dR = lerp(dR, 0.06, r3); cords = lerp(cords, 0, r3); strain = lerp(strain, 0.25, r3); sqL = lerp(sqL, 0, r3); sqR = lerp(sqR, 0, r3); flush = lerp(flush, 0.2, r3);
  browY = lerp(browY, 0.3, r3); lookX = lerp(lookX, 0.1, r3); lookY = lerp(lookY, 0.45, r3); open = lerp(open, 1, r3);
  const t3 = E.inOutSine(inv(c.it, c.it_end + 0.3, t)); dL = lerp(dL, 0.38, t3); strain = lerp(strain, 0.45, t3);
  // ...and the slow try settles into frame 0's face (the loop)
  const sl = E.inOutSine(inv(c.settle, c.neck2_end + 0.05, t));
  dL = lerp(dL, OT0.dL, sl); dR = lerp(dR, OT0.dR, sl); strain = lerp(strain, OT0.strain, sl); cords = lerp(cords, OT0.cords, sl); lookX = lerp(lookX, OT0.lookX, sl);
  lookY = lerp(lookY, OT0.lookY, sl); browY = lerp(browY, OT0.browY, sl); open = lerp(open, OT0.open, sl); sqL = lerp(sqL, OT0.sqL, sl); sqR = lerp(sqR, OT0.sqR, sl); flush = lerp(flush, OT0.flush, sl);
  // the corner he holds still trembles a little (a living strain); the head breathes
  dR = Math.max(0, dR + 0.03 * strain * Math.sin(t * loopW(21)) * (dR < 0.5 ? 1 : 0.4));
  return { dL: Math.max(0, dL), dR, strain: clamp(strain), cords: Math.max(0, cords), lookX, lookY, browY, open, sqL: clamp(sqL), sqR: clamp(sqR), flush: clamp(flush),
    twang, tug, sweat, sweatT: t * 0.9, flare: 0.6 * clamp(strain - 0.5) * 2, headDY: 0.8 * Math.sin(t * loopW(1.6)) };
}
// his right hand at his neck (head units), or null: up on "touch your neck", gone at the sheet; up again on "Now try it"
function otHandPose(t) {
  const c = cu();
  if (t >= c.touch - 0.08 && t < c.they) { const k = otSnap(t, c.touch - 0.08, c.neck1, { pre: 0.06, ant: 0.05, over: 1.2 }); return { w: [lerp(-130, -41, k), lerp(360, 137, k)], ang: lerp(-0.7, -1.16, clamp(k)), curl: 0.12 }; }
  if (t >= c.hold2 - 0.06 && t < c.cut_still) { const k = otSnap(t, c.hold2 - 0.06, c.hold2 + 0.22, { pre: 0.05, ant: 0.04, over: 1.15 }); return { w: [lerp(-130, -40, k), lerp(360, 136, k)], ang: lerp(-0.7, -1.12, clamp(k)), curl: 0.04 }; }
  return null;
}
function otArm(c, hp) {
  const sh = [-128, 178], el = [-170, 330], w = hp.w;
  c.lineCap = 'round'; c.lineJoin = 'round';
  poly(c, [sh, el], 50, OTP.knitDk); poly(c, [sh, el], 42, OTP.knit);
  poly(c, [el, w], 46, OTP.knitDk); poly(c, [el, w], 38, OTP.knit);
  otHand(c, w[0], w[1], 1.05, hp.ang, 1, { curl: hp.curl });
}
function otFace(t, extra) {
  const f = otStory(t);
  const shut = Math.max(f.sqL, f.sqR) > 0.7;
  f.blink = shut ? 0 : actBlinkAt(t);
  const d = actDartAt(t), aim = Math.max(Math.abs(f.lookX), Math.abs(f.lookY)), amp = 0.22 * (1 - 0.65 * clamp(aim));
  f.lookX += d[0] * amp; f.lookY += d[1] * amp * 0.7;
  f.browY += 0.6 * actBrowAt(t);
  const hp = otHandPose(t);
  if (hp) f.hands = (c) => otArm(c, hp);
  return Object.assign(f, extra || {});
}
// ---------------------------------------------------------------- Dr. Neigh, by the story's clock
function otHorseState(t) {
  const c = cu();
  let lid = 0.42, lx = 0.85, ly = 0.45, smirk = 0.6, laugh = 0, brow = 0, ear = 0;
  const fl = ramp(t, c.drag + 0.05, c.drag + 0.2); brow = lerp(brow, 1, fl); lid = lerp(lid, 0.12, fl);                 // the fail: brows up
  const hp = ramp(t, c.help + 0.1, c.help + 0.25); lx = lerp(lx, 0.6, hp); ly = lerp(ly, -0.3, hp); lid = lerp(lid, 0.52, hp); brow = lerp(brow, 0.1, hp);   // deadpan back at him
  const wn = ramp(t, c.harder, c.harder + 0.15); lid = lerp(lid, 0.04, wn); brow = lerp(brow, 1, wn); smirk = lerp(smirk, 0, wn);   // a wince at "harder"
  const pr = ramp(t, c.its, c.its + 0.2); lid = lerp(lid, 0.38, pr); brow = lerp(brow, 0.2, pr); smirk = lerp(smirk, 1, pr); lx = lerp(lx, -0.2, pr); ly = lerp(ly, 0.5, pr);   // proud of his neck
  brow += 0.8 * popK(t, c.muscle, c.muscle + 0.6, 0.08, 0.2);
  ear = popK(t, c.horse_w, c.horse_w + 0.35, 0.03, 0.1);
  const lg = ramp(t, c.flies_end, c.flies_end + 0.12) * (1 - ramp(t, c.now2, c.now2 + 0.2)); laugh = lg; lid = lerp(lid, 0.6, lg);   // he laughs at him
  const tw1 = inv(c.fly1_twitch - 0.04, c.fly1_twitch + 0.32, t), tw3 = inv(c.twitch_w, c.twitch_w + 0.42, t);
  const twitch = tw1 > 0 && tw1 < 1 ? { k: tw1, at: [18, -96] } : tw3 > 0 && tw3 < 1 ? { k: tw3, at: [14, -110] } : null;
  const glass = ramp(t, c.hglass, c.hglass + 0.35) * (1 - ramp(t, c.to - 0.05, c.to));
  return { lid, look: [lx, ly], smirk, laugh, brow, ear, twitch, glass, ripple: inv(c.twitch_w, c.twitch_w + 0.55, t),
    hoof: t >= c.its - 0.1 && t < c.to ? [150, -30] : [215, -40], mirrorAt: t >= c.its - 0.1 && t < c.to ? [40, -50] : [40, -40] };
}

// ---------------------------------------------------------------- the stage: the wall, the chair, him, the horse, the tray, the fly
function otManAt(t, f) {
  const [x, y] = OTW.mh, S = OTW.ms;
  const lk = lookHeroBegin(ctx, { x, y: y + 250 * S * 0.5, s: S * 0.5 });
  try { ctx.save(); ctx.translate(x, y); ctx.scale(S, S); otMan(ctx, t, f); ctx.restore(); } finally { lookHeroEnd(lk); }
}
function otStage(cam, t, o = {}) {
  otBack(cam, t);
  applyCam(cam);
  otChair(ctx);
  otLamp(ctx, t);
  const f = otFace(t, o.face);
  otManAt(t, f);
  applyCam(cam);
  if (o.horse) otHorseAt(ctx, t, Object.assign(otHorseState(t), o.horseO || {}));
  if (o.tray !== false) otTray(ctx, t);
  const fl = o.fly === false ? null : otFlyAt(t);
  if (fl) actor(() => otFly(ctx, fl.x, fl.y, fl.s, t, fl));
  return f;
}

// ---------------------------------------------------------------- 1. the hook: ECU, frame 0, he is already trying
function otHook(tt) {
  otStage(otCamHead(0, 31, 2.55 + 0.12 * E.inOutSine(inv(-0.5, 2.4, tt))), tt, {});
  return { capY: 1430 };
}
SC.hook = (lt, t) => otHook(t);
SC.loop = (lt, t) => otHook(t - cu().end);

// ---------------------------------------------------------------- 2. medium, the dentist beside him: LEFT pulls both
SC.hook_b = (lt, t) => {
  otStage({ x: 430 + 6 * lt, y: 985, zoom: 1.05 + 0.025 * lt, rot: 0 }, t, { horse: true });
  return {};
};

// ---------------------------------------------------------------- 3. ECU on the mouth, low: two tries, both sides each time
SC.both = (lt, t, shot) => {
  const c = cu();
  otStage(otCamHead(5, 40 - 2 * lt, 2.8 + 0.14 * lt), t, { face: { chinGlass: ramp(t, c.glass, c.glass + 0.35) } });
  return { capY: 1500 };
};

// ---------------------------------------------------------------- 4. the chin as glass: two pullers; they hold hands
SC.hands = (lt, t) => {
  const c = cu(), close = t >= c.cut_mid, lt2 = t - c.cut_mid;
  const cam = close ? otCamHead(6, 70, 4.7 + 0.16 * lt2) : otCamHead(8, 64, 3.45 + 0.1 * lt);
  const hold = otSnap(t, c.hold, c.clasp, { pre: 0.05, ant: 0.1, over: 1.3 });
  otStage(cam, t, { face: { chinGlass: ramp(t, c.glass, c.glass + 0.35), hold, heart: popK(t, c.clasp + 0.02, c.clasp + 0.8, 0.05, 0.2) * (t < c.clasp + 0.8 ? clamp((t - c.clasp) / 0.6) : 1), bob: 2.2, bobT: c.two } });
  return { capY: 1500 };
};

// ---------------------------------------------------------------- 5. low medium: pull harder, the cords pop; hand to the neck
SC.again = (lt, t) => {
  otStage(otCamHead(-12, 92 + 3 * lt, 1.22 + 0.04 * lt), t, { horse: true, horseO: { noArm: true } });
  return {};
};

// ---------------------------------------------------------------- 6. ECU on the neck: the cords; the fly walks one
SC.cords = (lt, t) => {
  otStage(otCamHead(-4, 114, 3.35 + 0.12 * lt), t, {});
  return { capY: 1500 };
};

// ---------------------------------------------------------------- 7. the neck as glass: a thin sheet from the lip down
SC.sheet = (lt, t, shot) => {
  const c = cu();
  otStage(otCamHead(0, 96, 2.25 + 0.08 * lt), t, { fly: false, tray: false, face: { sheetGlass: ramp(t, shot.start + 0.02, shot.start + 0.42), sheetGlow: inv(c.pull2, c.chest_w, t) } });
  return { capY: 1500 };
};

// ---------------------------------------------------------------- 8. down the sheet to the chest
SC.chest = (lt, t, shot) => {
  const c = cu(), u = E.inOutSine(inv(shot.start, c.chest_w, t));
  otStage(otCamHead(lerp(-16, 0, u), lerp(138, 196, u), lerp(3.1, 1.72, u)), t, { fly: false, tray: false,
    face: { sheetGlass: 1, sheetGlow: inv(c.pull2, c.chest_w, t), chestGlow: popK(t, c.chest_w, c.whoa + 0.2, 0.1, 0.2) } });
  return { capY: 1500 };
};

// ---------------------------------------------------------------- 9. the silence after CHEST: he looks at his chest and tugs
SC.whoa = (lt, t) => {
  otStage(otCamHead(0, 128, 1.32 + 0.03 * lt), t, { fly: false });
  return {};
};

// ---------------------------------------------------------------- 10. WHIP to the horse: his neck in glass; it twitches
SC.horse = (lt, t) => {
  otStage({ x: 175 - 4 * lt, y: 905, zoom: 1.78 + 0.05 * lt, rot: 0 }, t, { horse: true });
  return { capY: 1520 };
};

// ---------------------------------------------------------------- 11. WHIP back: the fly lands on his neck; only the lip drops
SC.flick = (lt, t) => {
  const c = cu();
  otStage(otCamHead(-24, 72, 1.8 + 0.06 * lt), t, { horse: true, horseO: { noArm: true } });
  // his effort: little tremble lines round his neck while he tries to twitch
  const k = ramp(t, c.tense, c.tense + 0.1) * (1 - ramp(t, c.peek, c.peek + 0.2));
  if (k > 0.02) {
    const cam = otCamHead(-24, 72, 1.8 + 0.06 * lt), p = toScreen(cam, ...otHeadW(0, 112));
    screenSpace(); paint(() => { ctx.lineCap = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = '#FFE36A'; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const x = p[0] + s * (190 + 18 * i) + 4 * Math.sin(t * 70 + i), y = p[1] - 40 + 40 * i; ctx.beginPath(); ctx.moveTo(x, y - 18 * k); ctx.lineTo(x + s * 10, y + 18 * k); ctx.stroke(); } });
  }
  return {};
};

// ---------------------------------------------------------------- 12. the button: hand on his neck, try it again (cut_still: ECU)
SC.button = (lt, t) => {
  const c = cu(), close = t >= c.cut_still, lt2 = t - c.cut_still;
  otStage(close ? otCamHead(6, 46, 4.2 + 0.12 * lt2) : otCamHead(14, 96, 2.15 + 0.06 * lt), t, {});
  return { capY: close ? 1500 : 1330 };
};

// ---------------------------------------------------------------- the cover (cover.sh): frame 0's face, the dare in big words
SC.cover = () => {
  otStage(otCamHead(0, 12, 2.45), 0.5, {});
  screenSpace();
  bigWord('LEFT SIDE', 540, 520, 170, '#FFD447', 1, -0.04);
  bigWord('ONLY?', 540, 700, 180, '#FFFFFF', 1, -0.04);
  return { noCaptions: true };
};

function initScenes2() {
  initOtWorld();
}
