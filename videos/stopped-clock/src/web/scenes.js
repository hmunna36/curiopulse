// Look at This Clock. Did It FREEZE? 🕐 Short: the shots. Each SC.<id>(lt, t, shot) draws one frame (lt = seconds inside the
// shot, t = seconds in the video) and returns post options for main.js:
//   {glow, push: {k, cx, cy}, blur: [dx, dy], zblur, zcx, zcy, desat, tint, tintA, vhs, glitch, flash,
//    flashTop, grain: 0, overlay: fn, noCaptions, capY, focus}
// Every beat comes from a cue: cu().name (timeline.json), never a typed-in time.
// The world: one-eye's hot mountain meadow (oneeye.js, trail.js, eyes.js) with smooth-eyes' jumping eyes (se_world.js),
// turned into a little railway halt by sc_world.js: the station clock on its post, the red signal lamp (the dot), the
// halt's sign, a bench, a lamp post, and the station pigeon that freezes whenever it is looked at.
'use strict';

const cu = () => TLd.cues;

// ---------------------------------------------------------------- the light (reference/visual.md "The light")
// a bright day on the meadow: the sun high on the right is the key, the blue sky the rim from the left
const SC_DAY = { ...LIGHTS.day, rimAmt: 0.95, pool: 0.3, dof: 0.6, halo: 0.08 };
const SC_BOARD = { ...LIGHTS.day, rimAmt: 0.6, pool: 0.2, dof: 0.75, halo: 0.05 };
setLights({ hook: SC_DAY, answer: SC_DAY, edited: SC_DAY, again: SC_DAY, nope: SC_DAY, cut: SC_BOARD, fill: SC_BOARD,
  payoff: SC_DAY, weird: SC_DAY, before: SC_BOARD, looked: SC_DAY, button: SC_DAY, cover: SC_DAY });
// the sun: where it should sit on screen in each shot (off the dare, the clock and the labels); converted to the far view
function scBack(cam, t, sun = [960, 330]) {
  const bc = oeBgCam(cam);
  const at = [bc.x + (sun[0] - W / 2 - (bc.sx || 0)) / bc.zoom, bc.y + (sun[1] - H / 2 - (bc.sy || 0)) / bc.zoom];
  oeBack(cam, t, { sunAt: at });
}

// ---------------------------------------------------------------- his faces (smooth-eyes')
const SF = {
  focus: { eyeOpen: 1, pupil: 1, lookX: 0, lookY: 0, browY: 0.32, browTilt: 0.75, mouth: 'flat', mouthOpen: 0.1, blink: 0, cross: 0 },
  annoyed: { eyeOpen: 1, pupil: 1, lookX: 0, lookY: 0, browY: -0.3, browTilt: -0.75, mouth: 'flat', mouthOpen: 0, blink: 0, cross: 0 },
  wow: { eyeOpen: 1.15, pupil: 0.85, lookX: 0, lookY: 0, browY: 1.3, browTilt: 0.3, mouth: 'o', mouthOpen: 0.7, blink: 0, cross: 0 },
  grin: { eyeOpen: 1, pupil: 1, lookX: 0, lookY: 0, browY: 0.6, browTilt: -0.2, mouth: 'grin', mouthOpen: 1, blink: 0, cross: 0 },
  puzzled: { eyeOpen: 1.05, pupil: 1, lookX: 0, lookY: 0, browY: 0.9, browTilt: 0.9, mouth: 'o', mouthOpen: 0.3, blink: 0, cross: 0 },
  sus: { eyeOpen: 0.9, pupil: 1, lookX: 0, lookY: 0, browY: -0.1, browTilt: -0.9, mouth: 'flat', mouthOpen: 0.05, blink: 0, cross: 0 },
};
const scCam = (z, eyeY = 650, x = 540) => ({ x, y: 1028 + (960 - eyeY) / z, zoom: z, rot: 0 });
const SC_LOOK = { clock: [1.0, -0.9], dot: [-1.0, -1.0], watch: [0.55, 1.0], up: [0, -1.0], cam: [0, 0] };
// his eyes, looking at a target (lx, ly), wide so the iris can reach the corners
const scEyes = (lk, o = {}) => Object.assign({ lx: lk[0], ly: lk[1], iris: ES_IRIS.hero, wide: 1.6, squint: 0 }, o);
// the hero with his rig moved (dx, dy world units); everything else as oeHero
function scHero(cam, t, A) {
  const ox = OE.hx, oy = OE.hy;
  OE.hx = 540 + (A.dx || 0); OE.hy = 1500 + (A.dy || 0);
  const r = oeHero(cam, t, A);
  OE.hx = ox; OE.hy = oy;
  return r;
}
// an eye hop between two looks, from seHop (stops given as look keys)
function scHopLook(tt, hops, looks) {
  const H = seHop(tt, hops, looks.map((l) => l[0]));
  const i = H.i === undefined ? 0 : H.i;
  const ly = H.smear ? lerp(looks[Math.max(0, i - 1)][1], looks[Math.min(looks.length - 1, i)][1], H.u) : looks[Math.min(looks.length - 1, i)][1];
  return { H, lx: H.lx, ly };
}

// ---------------------------------------------------------------- the signal lamp: a far layer (it moves less than he does)
// the hook's camera puts the clock at screen (640, 1290), radius 220, and the dot at (260, 620)
const H0 = { x: 618.18, y: 755.0, zoom: 3.1429, rot: 0 };
const SIG_W = [529.1, 646.8], SIG_S = 0.557, SIG_P = 0.45;
function sigDraw(cam, t) {
  const fc = scFarCam(cam, H0, SIG_P);
  applyCam(fc);
  scSignal(ctx, SIG_W[0], SIG_W[1], SIG_S, t, { mast: 900, mastDx: -60 });
  return toScreen(fc, SIG_W[0], SIG_W[1]);
}
const scClockScreen = (cam) => { const p = toScreen(cam, SC_CLOCK[0], SC_CLOCK[1]); return [p[0], p[1], SC_CLOCK[2] * cam.zoom]; };

// ---------------------------------------------------------------- frame 0 and round it: the test (tt = seconds since frame 0;
// negative = the button, so the last frame IS frame 0's picture)
function hookFrame(tt, t) {
  const c = cu(), D = TLd.duration;
  const cam = H0;
  OE_BGDY = 0;
  scBack(cam, t, [1230, 110]);
  const dot = sigDraw(cam, t);
  scStation(cam, t);
  // him: he rises into the bottom left after the second tick; in the button he is there and sinks out before the end
  let rise = 0;
  if (tt >= 0) rise = snapRamp(tt, c.rise, c.rise + 0.34, { pre: 0.08 });
  else rise = 1 - ramp(tt, c.sink - D, c.sink - D + 0.42, E.inCubic);
  if (rise > 0.01) {
    const pz = tt >= 0 ? ramp(tt, c.rise + 0.1, c.right) : 1;
    const face = lerpFace(SF.focus, SF.puzzled, pz);
    const lk = tt >= 0 ? SC_LOOK.clock : (tt < c.go - D + 0.2 ? SC_LOOK.clock : SC_LOOK.cam);
    scHero(cam, t, { dx: 2, dy: lerp(200, -110, rise), face, eyes: scEyes(lk, { squint: 0.1 }), headRot: 0.1 });
  }
  const clk = scClockWorld(cam, t, { clockT: tt, pg: { frozen: 1, leg: 1 } });
  // the ring: on the dot from frame 0; at "jump" it hops to the clock and sits still there (nothing moves by the clock
  // while the hand is "stuck"); it pops off after the second tick. In the button it comes back to the dot.
  const [kx, ky, kr] = scClockScreen(cam);
  if (tt >= 0) {
    const hop = ramp(tt, c.ring_hop, c.ring_hop + 0.22, E.inOutCubic);
    if (hop < 0.001) scRing(dot[0], dot[1], 96, tt, 1);
    else {
      const p = [lerp(dot[0], kx, hop), lerp(dot[1], ky, hop) - 260 * 4 * hop * (1 - hop)];
      const r = lerp(96, kr + 26, hop);
      const out = 1 - ramp(tt, c.rise + 0.05, c.rise + 0.25);
      scRing(p[0], p[1], r, tt, out, { still: hop > 0.99 });
      scHopArrow([dot[0] + 60, dot[1] + 50], [kx - kr * 0.55, ky - kr * 0.8], clamp(hop * 1.2), { a: out, lift: 120 });
    }
  } else {
    const back = ramp(tt, c.sink - D + 0.2, c.sink - D + 0.45);
    scRing(dot[0], dot[1], 96, tt, back);
  }
  // the dare: STARE AT / THE DOT (frame 0) -> NOW... -> JUMP TO / THE CLOCK! (then off); the button brings the first back
  screenSpace();
  if (tt >= 0) {
    if (tt < c.now) { bigWord('STARE AT', 650, 560, 112, '#FFFFFF', 1); bigWord('THE DOT', 650, 676, 112, '#FF5A6E', 1); }
    else if (tt < c.ring_hop) bigWord('NOW...', 650, 618, 140, '#FFD447', E.outBack(ramp(tt, c.now, c.now + 0.14), 2));
    else {
      const k = E.outBack(ramp(tt, c.ring_hop, c.ring_hop + 0.14), 2) * (1 - ramp(tt, c.froze - 0.12, c.froze));
      bigWord('JUMP TO', 650, 560, 104, '#FFFFFF', k); bigWord('THE CLOCK!', 650, 672, 104, '#FFD447', k);
    }
  } else {
    const k = E.outBack(ramp(tt, c.dare_back - D, c.dare_back - D + 0.14), 2);
    bigWord('STARE AT', 650, 560, 112, '#FFFFFF', k); bigWord('THE DOT', 650, 676, 112, '#FF5A6E', k);
  }
  return { cam, dot, clk };
}
SC.hook = (lt, t, shot) => {
  const c = cu();
  hookFrame(t, t);
  // the dare is the caption until "It froze" (it says the same words); then the captions sit between the dot and the clock.
  // A slow push while the viewer stares at the dot (frame 0 to just before "jump"); still from the jump on (the test).
  const pk = 1 + 0.025 * ramp(t, 0, c.jump - 0.08, E.inOutSine);
  return { glow: 0.8, noCaptions: t < c.froze - 0.06, capY: 790, push: { k: pk, cx: 540, cy: 960 } };
};
SC.button = (lt, t, shot) => { hookFrame(t - TLd.duration, t); return { glow: 0.8, capY: 790 }; };

// ---------------------------------------------------------------- Relax: he checks his watch, the pigeon walks; he looks up: it freezes
function pigeonWalk(t, t0, t1) {
  // walking along the top of the clock while nobody looks (a step every 0.32 s), stiff the moment he looks
  const fz = ramp(t, t1, t1 + 0.05);
  const w = clamp((Math.min(t, t1) - t0) / 0.32);
  return { walk: (Math.min(t, t1) - t0) / 0.32, frozen: fz, leg: fz, dx: 26 * Math.sin(Math.min(t, t1) * 2.6) };
}
SC.answer = (lt, t, shot) => {
  const c = cu();
  OE_BGDY = -260;                                                   // low: the horizon drops, the clock against the sky
  const cam = camKeys(t, [[shot.start, 600, 940, 3.0], [shot.end, 602, 944, 3.12]]);
  scBack(cam, t, [1000, 290]);
  scStation(cam, t);
  // he glances down at his wristwatch on "Relax.", then back up at the clock on "brain"
  const L = scHopLook(t, [c.walk0, c.freeze1 - 0.08], [SC_LOOK.clock, SC_LOOK.watch, SC_LOOK.clock]);
  const caught = ramp(t, c.freeze1, c.freeze1 + 0.2);
  const face = lerpFace(lerpFace(SF.puzzled, SF.focus, ramp(t, c.walk0, c.walk0 + 0.3)), SF.sus, caught);
  const F = scEyes([L.lx, L.ly], { smear: L.H.smear, squint: 0.25 * caught });
  scHero(cam, t, { face, eyes: F, headRot: lerp(0.06, -0.04, ramp(t, c.walk0, c.walk0 + 0.2)) + 0.1 * ramp(t, c.freeze1 - 0.1, c.freeze1 + 0.1),
    head: (hc) => seHopMarks(hc, F, L.H, t, { tt: t, dot: 1.6 }) });
  const P = pigeonWalk(t, c.walk0, c.freeze1);
  scClockWorld(cam, t, { pg: { walk: P.walk, frozen: P.frozen, leg: P.leg }, pgDx: P.dx });
  return { glow: 0.8, capY: 1520 };
};

// ---------------------------------------------------------------- edited time: his eyes, huge; EDITED stamps on
SC.edited = (lt, t, shot) => {
  const c = cu();
  OE_BGDY = -120;
  const cam = camKeys(t, [[shot.start, 560, 1028 + (960 - 1010) / 5.0, 5.0], [shot.end, 562, 1028 + (960 - 1004) / 5.2, 5.2]]);
  scBack(cam, t, [1010, 330]);
  scStation(cam, t);
  const wow = ramp(t, c.edited - 0.05, c.edited + 0.15);
  const face = lerpFace(SF.sus, SF.wow, 0.6 * wow);
  const F = scEyes(SC_LOOK.clock, { open: 1 + 0.12 * wow });
  scHero(cam, t, { face, eyes: F, headRot: 0.05 });
  // the scissors snip across the top right on "edited", then the stamp lands on "time."
  const sk = popK(t, c.edited - 0.04, c.time + 0.05, 0.06, 0.08);
  if (sk > 0.01) scScissors(lerp(980, 760, sk), 560, 1.2 * sk, 0.5 + 0.5 * Math.sin(Math.min(1, (t - c.edited) / 0.25) * Math.PI), -0.35);
  const st = ramp(t, c.stamp, c.stamp + 0.12);
  if (st > 0.01) stamp('EDITED', 660, 620, st, '#FF5A6E', -0.12, 112);
  return { glow: 0.8 };
};

// ---------------------------------------------------------------- jump again: the dot, the clock and him; then his eyes, huge
const AG_CAM = { x: 560, y: 905, zoom: 1.6, rot: 0 };
SC.again = (lt, t, shot) => {
  const c = cu();
  const looks = [SC_LOOK.dot, SC_LOOK.clock, SC_LOOK.dot, SC_LOOK.clock];
  const L = scHopLook(t, [c.hop_a, c.hop_b, c.hop_c], looks);
  if (t < c.cut_see) {
    OE_BGDY = 200;                                                  // high: more meadow behind him, he is small in it
    const cam = Object.assign({}, AG_CAM, { zoom: AG_CAM.zoom * (1 + 0.04 * ramp(t, shot.start, c.cut_see)) });
    scBack(cam, t, [930, 330]);
    const dot = sigDraw(cam, t);
    scStation(cam, t);
    const F = scEyes([L.lx, L.ly], { smear: L.H.smear });
    scHero(cam, t, { face: SF.focus, eyes: F, head: (hc) => seHopMarks(hc, F, L.H, t, { tt: t, dot: 2.2 }) });
    scClockWorld(cam, t, { pg: { frozen: 1, leg: 1 } });
    const [kx, ky, kr] = scClockScreen(cam);
    // the viewer's ring: back on the dot, then it hops to the clock with his eyes
    const hop = ramp(t, c.hop_a - 0.02, c.hop_a + 0.2, E.inOutCubic);
    const p = [lerp(dot[0], kx, hop), lerp(dot[1], ky, hop) - 160 * 4 * hop * (1 - hop)];
    scRing(p[0], p[1], lerp(70, kr + 18, hop), t, ramp(t, shot.start, shot.start + 0.12), { still: hop > 0.99 });
    if (hop > 0.01) scHopArrow([dot[0] + 40, dot[1] + 36], [kx - kr * 0.7, ky - kr * 0.7], clamp(hop * 1.2), { lift: 90, dot: 7 });
    return { glow: 0.8 };
  }
  // his eyes, huge, hopping dot -> clock: between them the blur you'd expect... with a question mark on it
  OE_BGDY = 0;
  const cam = camKeys(t, [[c.cut_see, 540, 1028 + (960 - 980) / 5.4, 5.4], [shot.end, 540, 1028 + (960 - 976) / 5.6, 5.6]]);
  scBack(cam, t, [1000, 330]);
  const F = scEyes([L.lx, L.ly], { smear: L.H.smear });
  scHero(cam, t, { face: lerpFace(SF.focus, SF.puzzled, ramp(t, c.blur1, c.way)), eyes: F, head: (hc) => seHopMarks(hc, F, L.H, t, { tt: t, dot: 1.3 }) });
  const qk = popK(t, c.blur1 - 0.05, shot.end + 1, 0.12, 0.1);
  if (qk > 0.01) {
    screenSpace();
    const e = E.outBack(qk, 2);
    ctx.save(); ctx.translate(540, 560); ctx.scale(e, e); ctx.rotate(-0.05);
    rrect(ctx, -230, -90, 460, 180, 26); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#0B0B1A'; ctx.stroke();
    scFramePic('blur', -210, -72, 420, 144, t, { seed: 5 });
    ctx.restore();
    bigWord('?', 540 + 250 * e, 470, 150, '#FFD447', e, 0.12);
  }
  return { glow: 0.8 };
};

// ---------------------------------------------------------------- Nope: the pigeon shakes its head
SC.nope = (lt, t, shot) => {
  const c = cu();
  OE_BGDY = -200;
  const cam = camKeys(t, [[shot.start, 652, 772, 5.8], [shot.end, 652, 772, 6.1]]);
  scBack(cam, t, [1240, 120]);
  scStation(cam, t);
  const sh = ramp(t, c.shake, c.shake + 0.05) * (1 - ramp(t, c.nope_end + 0.05, c.nope_end + 0.2));
  scClockWorld(cam, t, { pg: { frozen: 0.4, leg: 0, shake: sh, look: -0.5 } });
  return { glow: 0.8, focus: toScreen(cam, SC_CLOCK[0], SC_CLOCK[1] - 100) };
};

// ---------------------------------------------------------------- the film strip: what your eyes sent, and the cut
const STRIP7 = ['dot', 'dot', 'blur', 'blur', 'blur', 'clock', 'clock'];
SC.cut = (lt, t, shot) => {
  const c = cu();
  OE_BGDY = 140;
  const cam = camKeys(t, [[shot.start, 610, 960, 2.2], [shot.end, 612, 958, 2.3]]);
  scBack(cam, t, [940, 330]);
  scStation(cam, t);
  // him, low in the frame, looking up at the strip
  const F = scEyes(SC_LOOK.up, {});
  scHero(cam, t, { dx: -60, dy: 150, face: lerpFace(SF.focus, SF.wow, ramp(t, c.snip2, c.drop + 0.2)), eyes: F, headRot: -0.04 });
  // the strip slides in over the meadow; the scissors cut each side of the blur; the blur drops out
  const kIn = ramp(t, shot.start, shot.start + 0.22);
  const fall = (i) => {
    const u = Math.max(0, t - c.drop);
    return { dy: 900 * u * u + 40 * u, rot: (i - 3) * 0.5 * u, a: 1 - ramp(t, c.drop + 0.35, c.drop + 0.55) };
  };
  const frames = STRIP7.map((k, i) => {
    const f = { kind: k };
    if (k === 'blur' && t >= c.drop) Object.assign(f, fall(i));
    if (k === 'blur') { f.ring = '#C8A8FF'; }
    return f;
  });
  const fw = 110, x0 = 102, y0 = 720;
  // the hole the blur leaves (drawn first, under the falling frames)
  if (t >= c.drop) scStrip(x0, y0, fw, 138, STRIP7.map((k) => ({ kind: k === 'blur' ? 'gap' : 'none' })), t);
  const S = scStrip(x0, y0, fw, 138, frames, t, { k: kIn });
  scTag('YOUR EYES SENT', 540, 560, '#FFFFFF', ramp(t, shot.start + 0.1, shot.start + 0.3), 38);
  scTag('BLUR', S.at(3)[0], 880, '#C8A8FF', popK(t, shot.start + 0.2, c.drop, 0.1, 0.08), 34);
  // scissors: closed hard on each cut
  const cutX = (i) => (S.at(i - 1)[0] + S.at(i)[0]) / 2;
  const sp = (a, b) => ramp(t, a, b, E.inOutCubic);
  let sx = cutX(2), sy = y0, open = 1;
  if (t < c.snip1) { const u = sp(shot.start + 0.15, c.snip1); sx = lerp(1100, cutX(2), u); sy = lerp(520, y0, u); open = 1; }
  else if (t < c.snip1 + 0.1) open = 1 - (t - c.snip1) / 0.1;
  else if (t < c.snip2) { const u = sp(c.snip1 + 0.12, c.snip2 - 0.08); sx = lerp(cutX(2), cutX(5), u); open = u < 0.9 ? 1 : 1 - (u - 0.9) * 10; }
  else { sx = cutX(5); open = clamp(1 - (t - c.snip2) / 0.08); if (t > c.drop) { sx += 900 * (t - c.drop); } }
  if (sx < 1150) scScissors(sx, sy, 0.9, open, Math.PI / 2 * 0 - 1.57);
  return { glow: 0.8, focus: [540, 760] };
};
// ---------------------------------------------------------------- the paste: the hole fills with copies of the clock
SC.fill = (lt, t, shot) => {
  const c = cu();
  OE_BGDY = 120;
  const cam = camKeys(t, [[shot.start, 620, 960, 2.3], [shot.end, 624, 962, 2.42]]);
  scBack(cam, t, [940, 330]);
  scStation(cam, t);
  const wow = ramp(t, c.paste3, c.paste3 + 0.2);
  scHero(cam, t, { dx: 40, dy: 170, face: lerpFace(SF.puzzled, SF.wow, wow), eyes: scEyes(SC_LOOK.up, {}), headRot: 0.05 });
  const push = ramp(t, shot.start, shot.end, E.inOutSine);
  const fw = 150, x0 = 111 - 30 * push, y0 = 760;
  const pastes = [c.paste3, c.paste2, c.paste1];          // slot by slot: the copy lands next to the clock first, then walks left
  const frames = [{ kind: 'dot' }];
  for (let i = 0; i < 3; i++) {
    const tp = pastes[i];
    const k = ramp(t, tp, tp + 0.1);
    if (k > 0.01) frames.push({ kind: 'clock', dy: -60 * (1 - E.outBack(k, 2)), tint: '#FFD447', ring: '#FFD447', tag: 'COPY', tagK: k, tagCol: '#FFD447' });
    else frames.push({ kind: 'gap' });
  }
  frames.push({ kind: 'clock' });
  scStrip(x0, y0, fw, 190, frames, t);
  scTag('PASTE', 540, 520, '#FFD447', ramp(t, c.paste1 - 0.05, c.paste1 + 0.1), 46);
  return { glow: 0.8, focus: [540, 760] };
};

// ---------------------------------------------------------------- the payoff: extra clock, so it looks STUCK
// two bars at the top: the REAL second, and the second you SEE (the copied bit of clock in front of it)
function feltBars(t, k) {
  if (k <= 0.01) return;
  const c = cu();
  screenSpace();
  const x0 = 300, w1 = 380, y1 = 512, y2 = 614, h = 58;
  const g = ramp(t, c.grow, c.clock3_end, E.outBack);
  const ex = 160 * g;
  ctx.save(); ctx.globalAlpha = clamp(k * 1.4);
  ctx.font = '900 38px Montserrat'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 8; ctx.strokeStyle = '#0B0B1A'; ctx.fillStyle = '#FFFFFF';
  ctx.strokeText('REAL', x0 - 16, y1); ctx.fillText('REAL', x0 - 16, y1);
  ctx.strokeText('SEEN', x0 - 16, y2); ctx.fillText('SEEN', x0 - 16, y2);
  ctx.lineWidth = 6;
  rrect(ctx, x0, y1 - h / 2, w1, h, 16); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.stroke();
  if (ex > 2) { rrect(ctx, x0, y2 - h / 2, ex, h, 16); ctx.fillStyle = '#FFD447'; ctx.fill(); ctx.stroke(); }
  rrect(ctx, x0 + ex, y2 - h / 2, w1, h, 16); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.stroke();
  ctx.font = '900 34px Montserrat'; ctx.textAlign = 'center'; ctx.fillStyle = '#0B0B1A';
  ctx.fillText('1 SECOND', x0 + w1 / 2, y1 + 2); ctx.fillText('1 SECOND', x0 + ex + w1 / 2, y2 + 2);
  if (ex > 90) { ctx.font = '900 30px Montserrat'; ctx.fillText('COPY', x0 + ex / 2, y2 + 2); }
  ctx.restore();
}
SC.payoff = (lt, t, shot) => {
  const c = cu();
  OE_BGDY = 0;
  const cam = camKeys(t, [[shot.start, 560, 880, 2.2], [c.stuck - 0.1, 562, 885, 2.3], [shot.end, 562, 885, 2.32]]);
  scBack(cam, t, [1000, 300]);
  scStation(cam, t);
  const glare = ramp(t, c.so, c.stuck);
  const face = lerpFace(lerpFace(SF.puzzled, SF.focus, ramp(t, c.extra, c.clock3_end)), SF.annoyed, glare);
  scHero(cam, t, { dx: -120, dy: -80, face, eyes: scEyes(SC_LOOK.clock, { squint: 0.3 * glare }), headRot: 0.05 - 0.05 * glare });
  // the clock: from "STUCK." the brain's picture of it: the hand shivers, glued in place
  const hold = ramp(t, c.stuck, c.stuck + 0.06);
  scClockWorld(cam, t, { hold, step: hold > 0 ? scSecAt(c.stuck) : undefined, pg: { frozen: 1, leg: 1, smug: 1 } });
  feltBars(t, ramp(t, shot.start + 0.05, shot.start + 0.25));
  const [kx, ky, kr] = scClockScreen(cam);
  const bk = popK(t, c.stuck_hit - 0.1, shot.end + 1, 0.1, 0.1);
  if (bk > 0.01) comicBurst(kx - kr * 0.15, ky + kr * 1.0, 0.42, bk, 'STUCK!', '#FF5A6E', -0.1, 104);
  return { glow: 0.8 };
};

// ---------------------------------------------------------------- the weirdest fact: his brain swears an oath
SC.weird = (lt, t, shot) => {
  const c = cu();
  OE_BGDY = 160;
  const cam = camKeys(t, [[shot.start, 560, 1028 + (960 - 1180) / 2.6, 2.6], [shot.end, 560, 1028 + (960 - 1170) / 2.7, 2.7]]);
  scBack(cam, t);
  scStation(cam, t);
  const up = snapRamp(t, c.brain_up, c.brain_up + 0.3, { pre: 0.06 });
  const oath = snapRamp(t, c.oath, c.oath + 0.22, { pre: 0.05 });
  const r = scHero(cam, t, { face: lerpFace(SF.focus, SF.puzzled, up), eyes: scEyes(SC_LOOK.up, {}), headRot: -0.03,
    head: (hc) => {
      if (up > 0.01) {
        const s = 0.3 * clamp(up);
        oeBrain(hc, 0, -96 - 70 * clamp(up), s, t, { mood: oath > 0.5 ? 'grin' : 'think', look: [0.2, 0.2],
          armR: [lerp(176, 150, oath), lerp(118, -150, oath)], armL: [-150, 110] });
      }
    } });
  scTag('SCIENTISTS THINK', 540, 520, '#8FB8FF', ramp(t, c.sci - 0.05, c.sci + 0.1), 40);
  const sk = popK(t, c.oath + 0.1, shot.end + 1, 0.1, 0.1);
  if (sk > 0.01) speech('I SAW IT!', 790, 760, sk, '#0B0B1A', 78, 0.06);
  return { glow: 0.8 };
};

// ---------------------------------------------------------------- the timeline: SAW CLOCK dragged back before EYES MOVE
// a board over the meadow: time runs left to right; EYES MOVE is a fixed mark; the SAW CLOCK flag starts after it and
// a little brain drags it back to before it
function scEyeIcon(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-46, 0); ctx.quadraticCurveTo(0, -38, 46, 0); ctx.quadraticCurveTo(0, 38, -46, 0); ctx.closePath();
  ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#0B0B1A'; ctx.stroke();
  circle(ctx, 10, 0, 17, '#7A5230'); circle(ctx, 10, 0, 8, '#1A1010'); circle(ctx, 5, -6, 4, '#FFFFFF');
  for (const dy of [-12, 0, 12]) line(ctx, -78, dy, -58, dy, 5, '#0B0B1A');
  ctx.restore();
}
SC.before = (lt, t, shot) => {
  const c = cu();
  OE_BGDY = 100;
  const cam = camKeys(t, [[shot.start, 600, 960, 2.1], [shot.end, 604, 960, 2.18]]);
  scBack(cam, t, [960, 330]);
  scStation(cam, t);
  scHero(cam, t, { dx: -40, dy: 160, face: lerpFace(SF.focus, SF.wow, ramp(t, c.drag_end - 0.1, c.drag_end + 0.1)), eyes: scEyes(SC_LOOK.up, {}), headRot: -0.03 });
  const k = E.outBack(ramp(t, shot.start, shot.start + 0.18), 1.6);
  screenSpace();
  ctx.save(); ctx.translate(540, 770); ctx.scale(k, k); ctx.translate(-540, -770);
  // the board
  rrect(ctx, 118, 540, 844, 470, 30); ctx.fillStyle = 'rgba(11,11,26,0.35)'; ctx.fill();
  rrect(ctx, 110, 528, 844, 470, 30); ctx.fillStyle = '#FBF8EE'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#0B0B1A'; ctx.stroke();
  // time runs left to right
  const y = 760, x0 = 170, x1 = 900;
  line(ctx, x0, y, x1, y, 12, '#0B0B1A');
  ctx.beginPath(); ctx.moveTo(x1 + 34, y); ctx.lineTo(x1 - 6, y - 24); ctx.lineTo(x1 - 6, y + 24); ctx.closePath(); ctx.fillStyle = '#0B0B1A'; ctx.fill();
  ctx.font = '900 30px Montserrat'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#5A6070'; ctx.fillText('TIME', x1 + 30, y + 46);
  // EYES MOVE: the fixed mark
  const ex = 540;
  line(ctx, ex, y - 78, ex, y, 8, '#1C8FB8');
  scEyeIcon(ex, y - 112, 0.82, t);
  ctx.font = '900 42px Montserrat'; ctx.textAlign = 'center'; ctx.fillStyle = '#1C8FB8'; ctx.fillText('EYES MOVE', ex, y - 178);
  // SAW CLOCK: a flag that starts after the jump and is dragged back before it
  const d = ramp(t, c.drag, c.drag_end, E.inOutCubic);
  const fx = lerp(760, 300, d) + 5 * Math.sin(t * 34) * (d > 0.02 && d < 0.98 ? 1 : 0);
  line(ctx, fx, y, fx, y + 62, 8, '#C98A12');
  scClock(ctx, fx, y + 104, 42, t, { step: 9 });
  ctx.font = '900 42px Montserrat'; ctx.textAlign = 'center'; ctx.fillStyle = '#C98A12'; ctx.fillText('SAW CLOCK', fx, y + 186);
  if (d > 0.02) {
    // the brain hauls it by a rope; a red arrow says EARLIER
    const bx = fx - 150, by = y + 104;
    line(ctx, fx - 40, y + 104, bx + 40, by, 5, '#7A4A2A');
    oeBrain(ctx, bx, by, 0.26, t, { mood: d < 0.98 ? 'squint' : 'grin', armL: [176, 40], armR: [176, 10] });
    const ak = clamp(d * 1.5);
    ctx.globalAlpha = ak;
    line(ctx, 740, y - 50, 760 - 420 * d, y - 50, 10, '#FF5A6E');
    const ax = 760 - 420 * d;
    ctx.beginPath(); ctx.moveTo(ax - 30, y - 50); ctx.lineTo(ax + 6, y - 74); ctx.lineTo(ax + 6, y - 26); ctx.closePath(); ctx.fillStyle = '#FF5A6E'; ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  return { glow: 0.8, focus: [540, 770] };
};

// ---------------------------------------------------------------- the sting: the pigeon freezes BEFORE he looks
SC.looked = (lt, t, shot) => {
  const c = cu();
  OE_BGDY = -60;
  const cam = camKeys(t, [[shot.start, 610, 950, 2.6], [shot.end, 612, 952, 2.68]]);
  scBack(cam, t);
  sigDraw(cam, t);
  scStation(cam, t);
  const L = scHopLook(t, [c.hop_d], [SC_LOOK.dot, SC_LOOK.clock]);
  const sus = ramp(t, c.hop_d + 0.08, c.hop_d + 0.3);
  const F = scEyes([L.lx, L.ly], { smear: L.H.smear, squint: 0.35 * sus });
  scHero(cam, t, { face: lerpFace(SF.focus, SF.sus, sus), eyes: F, headRot: -0.02 + 0.08 * sus,
    head: (hc) => seHopMarks(hc, F, L.H, t, { tt: t, dot: 1.6 }) });
  const P = pigeonWalk(t, shot.start, c.freeze3);
  scClockWorld(cam, t, { pg: { walk: P.walk, frozen: P.frozen, leg: P.leg }, pgDx: P.dx });
  return { glow: 0.8 };
};

// ---------------------------------------------------------------- the cover: the clock, the dot, him, DID IT FREEZE?
SC.cover = (lt, t, shot) => {
  const cam = H0;
  scBack(cam, 1.0);
  const dot = sigDraw(cam, 1.0);
  scStation(cam, 1.0);
  scHero(cam, 1.0, { dx: 2, dy: -110, face: SF.puzzled, eyes: scEyes(SC_LOOK.clock, { squint: 0.1 }), headRot: 0.1 });
  scClockWorld(cam, 1.0, { clockT: 1.0, pg: { frozen: 1, leg: 1 } });
  const [kx, ky, kr] = scClockScreen(cam);
  scRing(kx, ky, kr + 26, 0, 1, { still: true });
  scHopArrow([dot[0] + 60, dot[1] + 50], [kx - kr * 0.55, ky - kr * 0.8], 1, { lift: 120 });
  screenSpace();
  bigWord('DID IT', 650, 560, 132, '#FFFFFF', 1, -0.03);
  bigWord('FREEZE?', 650, 700, 150, '#7FE9FF', 1, 0.02);
  return { glow: 0.8, noCaptions: true };
};

function initScenes2() {
  initOneEye();
}
