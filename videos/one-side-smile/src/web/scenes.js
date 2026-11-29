// Can You Smile With Just ONE Side? 🤠 (one-side-smile, 30 Nov 2026): the shots. Each SC.<id>(lt, t, shot) draws one frame
// (lt = seconds inside the shot, t = seconds in the video). Every beat comes from a cue: cu().name (timeline.json).
// The place: a Wild West photographer's studio (os_world.js). His face (os_face.js) smiles per side: smL = his LEFT corner
// (screen-right), the side he is told to smile with; smR = his RIGHT corner (screen-left), the one that keeps joining in.
// The running device: the WANTED posters the bulldog photographer takes, each stamped TOO NICE.
'use strict';

const cu = () => TLd.cues;
const OS_L = { ...LIGHTS.room, rimFrom: [0.85, -0.4], rim: [1.0, 0.62, 0.32], rimAmt: 1.1, haloColor: [1.0, 0.7, 0.4], halo: 0.12 };
const OS_WIDE_L = { ...LIGHTS.day, key: [0.5, -0.62, 0.6], keyTint: [1.08, 1.0, 0.9], rimFrom: [-0.85, -0.4], rim: [1.0, 0.8, 0.55], rimAmt: 0.9 };
const OS_GLASS_L = { ...LIGHTS.inside, rim: [0.6, 0.85, 1.0] };
setLights({ hook: OS_L, keep: OS_L, joined: OS_L, alone: OS_WIDE_L, poster: OS_WIDE_L, strings: OS_GLASS_L, bar: OS_GLASS_L, real: OS_GLASS_L,
  strokes: OS_GLASS_L, asked: OS_L, grin: OS_L, button: OS_WIDE_L, loop: OS_L, cover: OS_L });

// ---------------------------------------------------------------- his face, by the story's clock
const OS_F0 = { eyeOpen: 1.04, pupil: 1, lookX: 0, lookY: 0, browY: 0.15, browTilt: 0, mouth: 'flat', mouthOpen: 0, blink: 0, cross: 0, hat: true };
// frame 0 (and the loop's last frame): the left corner up, the right corner held flat, the strain showing
const OS_SMR0 = 0.04, OS_STR0 = 0.55;
function osSnap(t, t0, t1, o) { return clamp(snapRamp(t, t0, t1, o || { pre: 0.07, ant: 0.05, over: 1.18 })); }
function osStory(t) {
  const c = cu();
  let smL = 1, smR = OS_SMR0, strainR = OS_STR0, grin = 0, lookX = 0, lookY = 0, browY = 0.15;
  // the hook: the right corner creeps up by itself, he forces it down on "Keep", it twitches back up on "still."
  smR = lerp(smR, 0.82, E.inOutSine(clamp((t - c.creep) / 0.85)));
  smR = lerp(smR, 0.1, osSnap(t, c.fight, c.fight + 0.16));
  smR = lerp(smR, 0.62, osSnap(t, c.twitch, c.twitch + 0.12, { pre: 0.04, ant: 0.03, over: 1.3 }));
  strainR = lerp(strainR, 0.95, clamp((t - c.fight) / 0.2));
  // "Other side joined in?": it slides up the rest of the way; "ALONE.": he gives up, a full cheesy smile
  smR = lerp(smR, 0.85, E.inOutSine(clamp((t - c.joined) / 0.45)));
  strainR = lerp(strainR, 0.3, clamp((t - c.joined) / 0.5));
  smR = lerp(smR, 1, osSnap(t, c.give_up, c.give_up + 0.14));
  strainR = lerp(strainR, 0, clamp((t - c.give_up) / 0.2));
  // "Again, slowly.": he lets go, then tries again slowly; the right side follows a moment later
  const rel = clamp((t - c.again) / 0.22), redo = E.inOutSine(clamp((t - c.redo) / 0.9));
  smL = lerp(smL, 0.05, rel); smR = lerp(smR, 0.04, rel);
  smL = lerp(smL, 0.85, redo); smR = lerp(smR, 0.25, E.inOutSine(clamp((t - c.redo - 0.55) / 0.9)));
  strainR = lerp(strainR, 0.6, clamp((t - c.redo) / 0.4));
  // the string tugs: the left corner all the way; then the bar lifts and on BOTH the right corner pops too
  smL = lerp(smL, 1, clamp((t - c.tug) / 0.3));
  smR = lerp(smR, 0.42, clamp((t - c.lift) / 0.4));
  smR = lerp(smR, 1, osSnap(t, c.pop, c.pop + 0.12));
  strainR = lerp(strainR, 0.05, clamp((t - c.pop) / 0.2));
  // the second bar: he looks up at the bars; a soft smile both sides
  const up = clamp((t - c.real_a) / 0.3) * (1 - clamp((t - c.after) / 0.3));
  lookY = lerp(lookY, -0.85, up); lookX = lerp(lookX, 0.25, up);
  smL = lerp(smL, 0.35, clamp((t - c.real_a) / 0.4)); smR = lerp(smR, 0.35, clamp((t - c.real_a) / 0.4));
  // the string comes loose: his right corner drops; asked to smile, only the left one lifts
  smR = lerp(smR, 0, clamp((t - c.loose) / 0.3));
  smL = lerp(smL, 0.1, clamp((t - c.loose) / 0.3));
  smL = lerp(smL, 1, osSnap(t, c.try_lift, c.try_lift + 0.22));
  browY = lerp(browY, 0.55, clamp((t - c.try_lift - 0.2) / 0.3));
  // the joke glasses: he starts to crack... the gold bar yanks: the full laughing grin
  smR = lerp(smR, 0.25, clamp((t - c.waggle) / 0.25));
  grin = lerp(0, 1, osSnap(t, c.yank, c.yank + 0.16, { pre: 0.05, ant: 0.04, over: 1.2 }));
  browY = lerp(browY, 0.35, clamp((t - c.yank) / 0.2));
  // the button: still giggling; on "without" he bites it back, on "laughing." he settles into frame 0's smirk
  grin = lerp(grin, 0.75, clamp((t - c.flash3) / 0.3));
  const bite = osSnap(t, c.bite, c.bite + 0.14);
  grin = lerp(grin, 0, bite); smL = lerp(smL, 1, bite); smR = lerp(smR, 0.45, bite); strainR = lerp(strainR, 0.95, bite);
  const settle = E.inOutSine(clamp((t - c.settle) / 0.4));
  smR = lerp(smR, OS_SMR0, settle); strainR = lerp(strainR, OS_STR0, settle); browY = lerp(browY, 0.15, clamp((t - c.bite) / 0.3));
  // a small tremor on the corner he is holding still
  smR = clamp(smR + 0.035 * strainR * Math.sin(t * loopW(23)) * (grin < 0.05 ? 1 : 0));
  return { smL: clamp(smL), smR, strainR: clamp(strainR), grin: clamp(grin), lookX, lookY, browY };
}
function osF(t, extra = {}) { return Object.assign({}, OS_F0, osStory(t), { _t: t }, extra); }
// the glass cheeks and strings, by the story's clock
function osXr(t) {
  const c = cu();
  const k = clamp((t - c.glass) / 0.3) * (1 - clamp((t - c.flash3) / 0.3));
  if (k <= 0.001) return null;
  const pullL = clamp((t - c.tug) / 0.3) * (1 - clamp((t - c.real_a) / 0.4)) + clamp((t - c.try_lift) / 0.2) * (1 - clamp((t - c.yank) / 0.3));
  const pullR = osSnap(t, c.pop, c.pop + 0.12) * (1 - clamp((t - c.real_a) / 0.4));
  const goldK = clamp((t - c.goldk) / 0.45);
  const slackR = clamp((t - c.loose) / 0.3);
  return { k, pullL: clamp(pullL), pullR, slackR, goldK, stagger: 1 - clamp((t - c.strR) / 0.3) };
}
// the bars over his hat, by the story's clock
function osBarState(t) {
  const c = cu();
  const k = clamp((t - c.but1 + 0.1) / 0.25) * (1 - clamp((t - c.flash3) / 0.3));
  const tilt = 0.32 * clamp((t - c.lift) / 0.35) * (1 - osSnap(t, c.pop, c.pop + 0.14)) + 0.12 * osSnap(t, c.pop, c.pop + 0.14) * (1 - clamp((t - c.real_a) / 0.4))
             + 0.32 * osSnap(t, c.try_lift, c.try_lift + 0.22);
  const lift = 22 * clamp((t - c.lift) / 0.35) + 26 * osSnap(t, c.pop, c.pop + 0.14) - 40 * clamp((t - c.real_a) / 0.4) + 30 * osSnap(t, c.try_lift, c.try_lift + 0.22);
  const gold = clamp((t - c.gold_in) / 0.45) * (1 - clamp((t - c.flash3) / 0.3));
  const goldLift = 72 * osSnap(t, c.yank, c.yank + 0.16, { pre: 0.05, ant: 0.05, over: 1.35 });
  const brain = { strain: clamp((t - c.lift) / 0.3) * (1 - clamp((t - c.real_a) / 0.3)) + clamp((t - c.try_lift) / 0.3) * 0.8,
                  look: (t > c.gold_in && t < c.after) || t > c.yank ? [0.3, -1] : [0, 0], panic: clamp((t - c.loose) / 0.2) * (1 - clamp((t - c.groucho) / 0.3)),
                  sweat: clamp((t - c.try_lift - 0.3) / 0.4) * (1 - clamp((t - c.yank) / 0.2)) };
  return { k, tilt, lift, gold, goldLift, slackR: clamp((t - c.loose) / 0.3), slackT: c.loose, labelP: clamp((t - c.labels) / 0.3) * (1 - clamp((t - c.after) / 0.3)),
           labelJ: clamp((t - c.labels) / 0.3) * (1 - clamp((t - c.after) / 0.3)) + clamp((t - c.yank + 0.05) / 0.25) * (1 - clamp((t - c.flash3) / 0.3)),
           yankK: popK(t, c.yank, c.yank + 0.5, 0.03, 0.3), brain };
}

// he sits in the studio chair, his head at (400, 1000)
function osSeat(o = {}) {
  const pose = o.pose || POSES.sit, s = o.s || 1.0, r = rig(pose);
  return Object.assign({ x: OS.headX - s * r.head[0], y: OS.headY - s * r.head[1], s, pose }, o);
}
// the camera on his face: z = zoom, (hx, hy) = the point of his head (head units) at the frame's centre
function osFaceCam(st, z, hx = 0, hy = 18) {
  const p = osHeadPt(st, hx, hy);
  return { x: p[0], y: p[1], zoom: z, rot: 0 };
}
function osHero(st, t) { return drawCharacter(ctx, st, t, OS_PAL); }
function osClose(cam, st, t, o = {}) {
  osCloseBack(cam, t, o);
  applyCam(cam);
  const r = osHero(st, t);
  applyCam(cam);
  if (o.bars) osBars(cam, st, t, o.bars);
  return r;
}
// the wide set: the room, then him, then the camera and the dog in front
function osWide(cam, st, t, o = {}) {
  osStudio(cam, t, o);
  applyCam(cam);
  osHero(st, t);
  applyCam(cam);
  if (!o.noCamera) osCamera(t, { hood: o.hood === undefined ? 1 : o.hood });
  if (o.dog !== false) osDogPhoto(t, o.dog || {});
}
// the posters on the wall at time t: poster 1 from pin1, 2 from flash2, 3 from pin3; their stamps
function osPosters(t) {
  const c = cu(), P = [];
  P.push({ n: 1, k: clamp((t - c.pin1) / 0.22), stamps: [clamp((t - c.stamp1) / 0.16)] });
  P.push({ n: 2, k: clamp((t - c.flash2 - 0.1) / 0.22), stamps: [clamp((t - c.flash2 - 0.3) / 0.16)] });
  P.push({ n: 3, k: clamp((t - c.pin3) / 0.22), stamps: [clamp((t - c.stamp3a) / 0.14), clamp((t - c.stamp3b) / 0.14), clamp((t - c.stamp3c) / 0.14)] });
  return P;
}
// the flash pan's white light on a close shot (the FOOMP from off screen)
function osFlashK(t, t0) { return popK(t, t0, t0 + 0.06, 0.006, 0.05); }

// ---------------------------------------------------------------- 1. the hook: his face, the smirk already on, the other side creeping
function osHookCam(st, lt) { return osFaceCam(st, 4.9 + 0.12 * E.inOutSine(clamp(lt / 1.6)), 0, 14); }
SC.hook = (lt, t, shot) => {
  const st = osSeat({ face: osF(t) });
  osClose(osHookCam(st, lt), st, t);
  return { capY: 1430 };
};

// ---------------------------------------------------------------- 2. ECU, low, the mouth: the right corner twitching up
SC.keep = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start;
  const st = osSeat({ face: osF(t) });
  const cam = osFaceCam(st, 8.8 + 0.5 * E.inOutSine(clamp(lt / D)), -10, 40 - 3 * E.inOutSine(clamp(lt / D)));
  osClose(cam, st, t);
  // the twitch: little motion ticks off the screen-left corner when it jumps back up on "still."
  const p = toScreen(cam, ...osHeadPt(st, -24, 30));
  screenSpace(); shockLines(p[0] - 30, p[1], 160, popK(t, c.twitch, c.twitch + 0.45, 0.04, 0.15) * 0.9, 7, '#FFD447', 3);
  return { capY: 1440 };
};

// ---------------------------------------------------------------- 3. MCU, high, 3/4: "Other side joined in?" (the flash window)
SC.joined = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start;
  const st = osSeat({ face: osF(t, { lookX: 0.5 * clamp((t - c.joined) / 0.3) * (1 - clamp((t - c.hates) / 0.3)) }), headRot: 0.06 });
  const cam = osFaceCam(st, 3.25 + 0.15 * E.inOutSine(clamp(lt / D)), 8, 12);
  osClose(cam, st, t);
  return { capY: 1400 };
};

// ---------------------------------------------------------------- 3b. CU, low, 3/4: "Your face hates": the corner hops, he squints at it
SC.face = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start;
  const hop = Math.sin(Math.PI * clamp((t - c.hop) / 0.32)) * (t > c.hop ? 1 : 0);
  const look = clamp((t - c.hop - 0.05) / 0.2);
  const st = osSeat({ face: osF(t, { lookX: -0.55 * look, lookY: 0.75 * look, browY: 0.15 + 0.35 * look }), headRot: -0.05 });
  const f = st.face; f.smR = clamp(f.smR + 0.25 * hop);
  const cam = osFaceCam(st, 4.0 + 0.2 * E.inOutSine(clamp(lt / D)), -16, 30);
  osClose(cam, st, t);
  // the hop: little motion ticks off the joined corner (screen-left)
  const p = toScreen(cam, ...osHeadPt(st, -24, 34));
  screenSpace(); shockLines(p[0] - 20, p[1] - 10, 150, popK(t, c.hop, c.hop + 0.4, 0.04, 0.15) * 0.9, 7, '#FFD447', 21);
  return { capY: 1460 };
};

// ---------------------------------------------------------------- 4. MS, low, front: "smiling... ALONE." and the FOOMP
SC.alone = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start;
  const st = osSeat({ face: osF(t, { lookX: 0.35 }) });
  const cam = osFaceCam(st, 2.35 + 0.08 * E.inOutSine(clamp(lt / D)), 34, -10);
  osClose(cam, st, t);
  applyCam(cam);
  const up = E.outBack(clamp((t - c.smiling) / 0.45), 1.4);
  osPan(558 + 30 * (1 - up), 1055 - 140 * up, 0.9, t, c.flash1, [770, 1260]);
  const p = toScreen(cam, ...osHeadPt(st, 0, 10));
  return { capY: 1440, flash: 0.85 * osFlashK(t, c.flash1), focus: p };
};

// ---------------------------------------------------------------- 5. MS, the backdrop's corner: poster 1, TOO NICE; him trying again
SC.poster = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start;
  const st = osSeat({ face: osF(t, { lookX: -0.3 }) });
  const cam = { x: 514 - 12 * E.inOutSine(clamp(lt / D)), y: 880, zoom: 2.1 + 0.06 * E.inOutSine(clamp(lt / D)), rot: 0 };
  osWide(cam, st, t, { posters: osPosters(t), noCamera: true, dog: false });
  // the stamp's thump: little dust puffs round the poster
  const p = toScreen(cam, 628, 770);
  screenSpace(); shockLines(p[0], p[1], 220, popK(t, c.stamp1, c.stamp1 + 0.35, 0.03, 0.15) * 0.8, 9, '#FFF1C8', 9);
  return { capY: 1440 };
};

// ---------------------------------------------------------------- 6. CU, front: the glass cheeks, one string per corner
SC.strings = (lt, t, shot) => {
  const D = shot.end - shot.start;
  const st = osSeat({ face: osF(t, { xr: osXr(t) }) });
  const cam = osFaceCam(st, 4.4 - 0.15 * E.inOutSine(clamp(lt / D)), 0, 22);
  osClose(cam, st, t);
  return { capY: 1440 };
};

// ---------------------------------------------------------------- 7. MCU, low: the strings run up to ONE bar a tiny brain holds
SC.bar = (lt, t, shot) => {
  const c = cu();
  const st = osSeat({ face: osF(t, { xr: osXr(t), lookY: -0.4 }) });
  const close = t >= c.cut_both;
  const cam = close ? osFaceCam(st, 3.6, 0, -30) : osFaceCam(st, 2.45 + 0.12 * E.inOutSine(clamp((t - shot.start) / 1.5)), 0, -118);
  osClose(cam, st, t, { bars: osBarState(t) });
  // poster 2: the flash goes off (off screen) and the print slides into the lower corner, stamped
  const ov = () => {
    const k = clamp((t - c.flash2 - 0.1) / 0.22), out = clamp((t - (shot.end - 0.3)) / 0.12);
    if (k <= 0.01 || out >= 1) return;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1 - out;
    osPosterPinned(ctx, 770, 1500 + 260 * out * out, 0.84, { n: 2, k, stamps: [clamp((t - c.flash2 - 0.3) / 0.16)] }, 0.08);
    ctx.restore();
  };
  return { capY: 1500, flash: 0.75 * osFlashK(t, c.flash2), overlay: ov };
};

// ---------------------------------------------------------------- 8. MS, low: the gold JOKE bar drops in; cut_wiring: the labels
SC.real = (lt, t, shot) => {
  const c = cu();
  const st = osSeat({ face: osF(t, { xr: osXr(t) }) });
  const close = t >= c.cut_wiring;
  const cam = close ? osFaceCam(st, 2.9, 58, -265) : osFaceCam(st, 1.9, 0, -105);
  osClose(cam, st, t, { bars: osBarState(t) });
  return { capY: 1460 };
};

// ---------------------------------------------------------------- 9. ECU, his right cheek (screen-left): the string comes loose
SC.strokes = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start;
  const st = osSeat({ face: osF(t, { xr: osXr(t), lookX: -0.5 }) });
  const cam = osFaceCam(st, 6.2 + 0.3 * E.inOutSine(clamp(lt / D)), -34, 6);
  osClose(cam, st, t);
  return { capY: 1460 };
};

// ---------------------------------------------------------------- 10. MCU two-shot (the held shot): SMILE! / the joke glasses
SC.asked = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start;
  const st = osSeat({ face: osF(t, { xr: osXr(t), lookX: 0.55 * clamp((t - c.sign_in) / 0.2) }) });
  const cam = osFaceCam(st, 2.55 + 0.08 * E.inOutSine(clamp(lt / D)), 92, -30);
  osClose(cam, st, t, { bars: osBarState(t) });
  // the bulldog leans into the frame from the right (it stands just out of the close set): the SMILE! sign, then the glasses
  applyCam(cam);
  const dx = OS.headX + 196, dy = OS.headY + 250;
  const lean = E.outBack(clamp((t - c.sign_in + 0.1) / 0.3), 1.6);
  osDogPhoto(t, { x: dx + 120 * (1 - lean), y: dy, s: 0.55, look: [-1, -0.1], sign: clamp((t - c.sign_in) / 0.25) * (1 - clamp((t - c.groucho) / 0.15)),
    groucho: clamp((t - c.groucho) / 0.2), wiggle: Math.max(0, Math.sin((t - c.waggle) * 22)) * clamp((t - c.waggle) / 0.1), tilt: -0.08 + 0.1 * clamp((t - c.groucho) / 0.3) });
  return { capY: 1500 };
};

// ---------------------------------------------------------------- 11. CU, front: the gold bar yanks: the biggest real grin; FOOMP
SC.grin = (lt, t, shot) => {
  const c = cu();
  const st = osSeat({ face: osF(t, { xr: osXr(t) }), headDY: -6 * osSnap(t, c.yank, c.yank + 0.16), headRot: 0.03 * Math.sin((t - c.yank) * 14) * clamp((t - c.yank) / 0.2) });
  const cam = osFaceCam(st, 2.45, 0, -98);
  osClose(cam, st, t, { bars: osBarState(t) });
  // laughter: little shake lines off both cheeks
  const p = toScreen(cam, ...osHeadPt(st, 0, 20));
  screenSpace(); shockLines(p[0], p[1], 300, popK(t, c.yank + 0.05, c.yank + 0.7, 0.05, 0.25) * 0.9, 12, '#FFE27A', 12);
  // on "grin.": a sparkle pings off his teeth (a four-point star that pops and spins away)
  const tk = clamp((t - c.ting) / 0.4);
  if (tk > 0 && tk < 1) {
    const q = toScreen(cam, ...osHeadPt(st, 30, 26)), r = 95 * Math.sin(Math.PI * tk), qx = q[0] + 70, qy = q[1] - 40;
    softDot(gctx, qx, qy, 34 * Math.sin(Math.PI * tk), '#FFFFFF', 0.45);
    ctx.save(); ctx.translate(qx, qy); ctx.rotate(0.6 * tk);
    for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(7, 0); ctx.lineTo(0, r); ctx.lineTo(-7, 0); ctx.closePath(); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,200,80,0.9)'; ctx.stroke(); }
    ctx.restore();
  }
  return { capY: 1480, flash: 0.85 * osFlashK(t, c.flash3) };
};

// ---------------------------------------------------------------- 12. WIDE: poster 3, TOO NICE x3; still giggling
SC.button = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start;
  const st = osSeat({ face: osF(t, { lookX: -0.4 }), headRot: 0.04 * Math.sin(t * 13) * (1 - clamp((t - c.bite) / 0.2)) });
  const cam = { x: 380, y: 950, zoom: 1.5 + 0.05 * E.inOutSine(clamp(lt / D)), rot: 0 };
  osWide(cam, st, t, { posters: osPosters(t), hood: 0, noCamera: true, dog: { x: 612, y: 1450, s: 0.6, groucho: 1, wiggle: 0.5 + 0.5 * Math.sin(t * 9), look: [-1, -0.2], pan: 0 } });
  return { capY: 1290 };
};

// ---------------------------------------------------------------- 13. the loop: frame 0's framing; he bites the laugh back into the smirk
SC.loop = (lt, t, shot) => {
  const D = shot.end - shot.start;
  const st = osSeat({ face: osF(t) });
  // the camera settles onto frame 0's exact framing by the end (osHookCam at lt = 0)
  const cam0 = osHookCam(st, 0), u = E.inOutSine(clamp(lt / (D - 0.25)));
  const cam = { x: cam0.x, y: cam0.y + 30 * (1 - u), zoom: lerp(4.4, cam0.zoom, u), rot: 0 };
  osClose(cam, st, t);
  return { capY: 1430 };
};

// ---------------------------------------------------------------- the cover: frame 0's smirk, ONE SIDE ONLY
SC.cover = (lt, t, shot) => {
  const st = osSeat({ face: Object.assign({}, OS_F0, { smL: 1, smR: 0.05, strainR: 0.75, _t: 0.4 }) });
  osClose(osFaceCam(st, 4.3, 0, 26), st, 0.4);
  screenSpace();
  bigWord('ONE SIDE', 540, 520, 170, '#FFD447', 1, -0.04);
  bigWord('ONLY?', 540, 690, 170, '#FFFFFF', 1, -0.04);
  return { noCaptions: true };
};

function initScenes2() {
  initOsWorld();
}
