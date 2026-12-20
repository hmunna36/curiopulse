// Stare at the X and He'll VANISH 👻 Short: the shots. Each SC.<id>(lt, t, shot) draws one frame (lt = seconds inside the
// shot, t = seconds in the video) and returns post options for main.js. Every beat comes from a cue (make_timeline.py).
// The running device is the raccoon's giant red marker: it draws the X (frame 0), a circle round him (the test), a circle
// round the motion sensor (the reason), and the X again (the loop). The sound that goes with it is one light-switch CLICK:
// the red circle goes, the washroom goes dark, the blood vessels go.
// Local engine change (main.js): post.capX / capSize / capMaxW / capLine (captions right under the X, so the eyes never leave
// it) and the watermark's side swaps moved to 3 / 11 / 19 / 27 s (none falls inside the stare).
'use strict';

const cu = () => TLd.cues;
const DAWN = { ...LIGHTS.sunset, key: [0.52, -0.50, 0.62], shadowTint: [0.80, 0.68, 0.98], rim: [1.0, 0.66, 0.42], rimAmt: 1.2, pool: 0.22, poolTint: [0.60, 0.52, 0.92], halo: 0.08 };
const HUT = { ...LIGHTS.candle, pool: 0.30, halo: 0.06, rim: [1.0, 0.80, 0.50] };
const PLAIN = { ...LIGHTS.diagram, pool: 0, halo: 0, rimAmt: 0 };
setLights({
  hook: DAWN, fog: DAWN, stare: PLAIN, gone: PLAIN, clear: DAWN, never: DAWN, tree: DAWN, again: DAWN, cover: DAWN,
  eye: { ...LIGHTS.day, pool: 0.2, halo: 0 }, sensor: { ...HUT, pool: 0.35 }, stall: HUT, dark: { ...LIGHTS.night, pool: 0.12, halo: 0, shadowDeep: 1.2 },
  torch: { ...LIGHTS.night, pool: 0.45, halo: 0, key: [0.0, 0.75, 0.62], rim: [1.0, 0.85, 0.5] },
  over: { ...LIGHTS.day, pool: 0.15, halo: 0 }, now: { ...LIGHTS.room, pool: 0.25, halo: 0 }, blinked: { ...DAWN, rimAmt: 1.5, pool: 0.35 },
});

// ---------------------------------------------------------------- helpers
const svBetween = (t, a, b) => t >= a && t < b;
function svTalk(t, t0, t1) {                          // the raccoon's mouth on the words between t0 and t1
  let k = 0;
  for (const w of TLd.words) { if (w.start < t0 - 0.02 || w.start > t1 || t < w.start || t > w.end + 0.04) continue; const L = Math.max(0.09, w.end - w.start), u = clamp((t - w.start) / L), n = Math.max(1, Math.round(L / 0.24)); k = Math.max(k, 0.30 + 0.70 * Math.abs(Math.sin(Math.PI * u * n))); }
  return k;
}
const svBreath = (t) => 1.2 * Math.sin(t * loopW(1.9));
const CAPX = { capX: SV.cap[0], capY: SV.cap[1], capSize: 74, capMaxW: 430, capLine: 82 };            // the captions of the test
// a heartbeat: lub-dub after each time in `list`
const svBeat = (t, list) => Math.max(0, ...list.map((b) => Math.max(svBump(t, b, 0.17), 0.65 * svBump(t, b + 0.20, 0.17))));

// ---------------------------------------------------------------- the picture of frame 0 (and of the last frame)
// him, close, holding his own eyes open at the X; the raccoon stands on his head and has just drawn it.
// S: {x: [k1, k2], tip: [x, y] the marker's tip on the screen | null, rac: {...}, pry, look, dy, mouth}
const SH = { x: 408, y: 2352, s: 2.76, rx: 330, ry: 886, rs: 1.20 };
function svHookFrame(t, S) {
  svPlace(CAM0, t, { pines: [[40, 1300, 0.95], [985, 1330, 1.35, 1], [1085, 1400, 1.2]] });
  applyCam(CAM0);
  ctx.save(); ctx.translate(SV.X[0], SV.X[1] + 190); ctx.rotate(S.knock || 0); ctx.translate(-SV.X[0], -SV.X[1] - 190);      // a tap on the board rattles it and makes the X jump
  svSign(ctx, t);
  ctx.translate(SV.X[0], SV.X[1]); ctx.scale(S.xs || 1, S.xs || 1); ctx.translate(-SV.X[0], -SV.X[1]);
  paint(() => svX(ctx, SV.X[0], SV.X[1], SV.r, S.x ? S.x[0] : 1, S.x ? S.x[1] : 1));
  ctx.restore();
  const strain = S.strain || 0, jx = strain * 1.3 * Math.sin(t * 47), dy = (S.dy || 0) + svBreath(t);
  svHero(CAM0, t, {
    x: SH.x + jx, y: SH.y + dy, s: SH.s, headRot: 0.02 + (S.headRot || 0),
    face: Object.assign({}, FACES.nervous, { eyeOpen: 1.5, browY: 1.5 + 0.5 * strain, browTilt: 0.5, mouth: 'grimace', mouthOpen: 0.9 + 0.1 * Math.sin(t * loopW(9)), blink: 0 }),
    armL: { e: [-150, -330], w: [-104, -448] }, armR: { e: [150, -330], w: [104, -448] }, hand: 'open',
    head: (c) => { svPry(c, S.pry === undefined ? 0.84 : S.pry, S.look || [0.62, -0.86], t); if (S.sweat) sweatDrop(c, -50, -44 + 22 * S.sweat, 0.62, 1); },
  });
  const tip = S.tip, R = Object.assign({ t, mood: 'smirk', look: [0.7, 0.1], tailSide: -1 }, S.rac || {});
  if (tip) {                                          // the paw that makes the marker's tip land on `tip`
    const a = S.tipA === undefined ? -0.52 : S.tipA, ms = 0.92, lx = (tip[0] - SH.rx) / SH.rs, ly = (tip[1] - (SH.ry + dy + (S.racDY || 0))) / SH.rs;
    R.armR = { to: [lx - Math.cos(a) * SV_TIP * ms, ly - Math.sin(a) * SV_TIP * ms], ang: a, el: 8, holdUnder: (c) => { c.save(); c.rotate(a); svMarker(c, ms); c.restore(); } };
    R.armsTop = true;
  }
  svRacAt(SH.rx + jx * 0.6, SH.ry + dy + (S.racDY || 0), SH.rs, R);
}
const X_END = [SV.X[0] - SV.r - 4, SV.X[1] + SV.r * 0.96];           // where the second stroke ends: the marker's tip in frame 0

SC.hook = (lt, t, shot) => {
  const c = cu(), up = snapRamp(t, 0.14, 0.42), tap = snapRamp(t, c.x_w - 0.24, c.x_w - 0.02);
  const hits = [[c.x_w, 1], [c.x_w + 0.22, 0.7], [c.x_w + 0.50, 0.9]], ring = (tau, w) => hits.reduce((q, [at, k]) => q + (t < at ? 0 : k * Math.exp(-(t - at) / tau) * (w ? Math.cos((t - at) * w) : 1)), 0);   // tap... tap... TAP
  const poke = hits.reduce((q, [at, k]) => q + k * svBump(t, at, 0.16), 0);
  const A = X_END, B = [470, 430], C = [SV.X[0] - SV.r - 46, SV.X[1] + 20];     // off the board with a flourish, then the taps on the X
  const tip = [lerp(lerp(A[0], B[0], up), C[0], tap) + 40 * poke, lerp(lerp(A[1], B[1], up), C[1], tap)];
  const squeeze = ramp(t, c.eyes - 0.18, c.eyes - 0.05, E.inOutSine), pop = snapRamp(t, c.eyes - 0.03, c.eyes + 0.10);            // he squeezes, then his eyes pop open on the word
  svHookFrame(t, {
    knock: 0.030 * ring(0.10, 34), xs: 1 + 0.20 * ring(0.10), dy: -16 * svBump(t, c.eyes + 0.08, 0.22),
    tip, tipA: lerp(lerp(-0.52, -1.05, up), -0.36, tap), strain: ramp(t, c.eyes - 0.1, c.eyes + 0.2), pry: lerp(lerp(0.84, 0.36, squeeze), 1.15, pop), look: [0.62, -0.86],
    rac: { mood: t < 0.2 ? 'focus' : 'grin', look: t < 0.2 ? [0.8, 0.3] : t < c.x_w - 0.15 ? [0.15, 0.3] : [0.9, 0.3], talk: svTalk(t, 0, 1.55), headRot: -0.05 * up + 0.07 * tap, headDY: -5 * svBump(t, c.keep, 0.22) },
    sweat: ramp(t, 0.5, 1.5, E.inCubic),
  });
  return { glow: 0.7 };
};

// ---------------------------------------------------------------- the test. From `fog` to the arrow the X never moves
function svWaverLive(t) {                             // his goodbye wave, which settles into the pose of the test picture
  const c = cu(), k = 1 - ramp(t, c.seconds + 0.2, c.draw - 0.12, E.inOutSine), sw = Math.sin((t - 1.6) * 13) * k;
  return svWaver({ armR: { e: [126 + 4 * sw, -396], w: [150 + 34 * sw, -494 + 6 * Math.abs(sw)] }, face: Object.assign({}, FACES.grin, { lookX: 0.1, lookY: 0.1 }), headRot: 0.03 + 0.04 * sw });
}
SC.fog = (lt, t, shot) => {
  const c = cu(), kF = ramp(t, c.whiteout - 0.30, c.frozen - 0.06, E.inOutSine), kS = ramp(t, c.whiteout, c.frozen - 0.1, (x) => x);
  if (kF < 0.999) {
    svPlace(CAM0, t, { pines: [[985, 1400, 1.30, 1], [1085, 1470, 1.5]] });
    applyCam(CAM0);
    svHero(CAM0, t, Object.assign(svWaverLive(t), svWaverExtras(kS, { caseRot: 0.05 * Math.sin(t * 6) * (1 - kS) })));
    svSign(ctx, t); 
  }
  const kC = ramp(t, c.draw, c.circle_on, E.inOutSine), pts = svLoopPts(...SV.ring2, { seed: 2.1 }), p = polyAt(pts, polyLen(pts), polyLen(pts).slice(-1)[0] * kC);
  const inn = snapRamp(t, c.draw - 0.34, c.draw - 0.02, { ant: 0 }), out = ramp(t, c.circle_on + 0.10, c.circle_on + 0.42, E.inCubic);
  return Object.assign({ glow: 0.7 * (1 - kF), grain: kF > 0.5 ? 0 : undefined, noLens: true, overlay: () => {
    svFog(kF);
    if (kF > 0.02 && kF < 1) svSnow(t * 1, 90, { v: 2, mask: () => 0.9 * kF * (1 - ramp(t, c.draw - 0.2, c.frozen)) });
    svTestInk({ circle: kC, x: [1, 1], xPulse: 0 });
    svGlassArm(p, clamp(inn) * (1 - out));
  } }, CAPX);
};
// the snow of the test: faint, and none of it near him
const svMask = (x, y) => { const d = Math.hypot((x - SV.ring2[0]) / SV.ring2[2], (y - SV.ring2[1]) / SV.ring2[3]), q = Math.hypot(x - SV.X[0], y - SV.X[1]); return 0.5 * clamp((d - 1.35) / 0.7) * clamp((q - 190) / 120); };
SC.stare = (lt, t, shot) => {
  const c = cu(), n = (t - c.count0) / (c.click - c.count0), u = (n * 5) % 1;
  return Object.assign({ glow: 0, grain: 0, noLens: true, overlay: () => {
    svFog(1); svSnow(t, 34, { mask: svMask });
    svTestInk({ circle: 1, count: n, pulse: u < 0.2 ? Math.sin(Math.PI * u / 0.2) * 0.5 : 0, xPulse: svBump(t, c.count0, 0.22) });
  } }, CAPX);
};
SC.gone = (lt, t, shot) => Object.assign({ glow: 0, grain: 0, noLens: true, overlay: () => { svFog(1); svSnow(t, 34, { mask: svMask }); svTestInk({ count: 1 }); } }, CAPX);      // CLICK: the red circle is gone in one frame
SC.clear = (lt, t, shot) => {
  const c = cu(), k = ramp(t, c.clear - 0.10, c.clear + 0.62, E.inOutCubic), off = ramp(t, c.arrow, c.arrow + 0.16, E.inCubic), ar = ramp(t, c.arrow + 0.06, c.arrow + 0.40, E.outCubic);
  if (k > 0.001) {
    svPlace(CAM0, t, { pines: [[985, 1400, 1.30, 1], [1085, 1470, 1.5]] });
    svHero(CAM0, 0, Object.assign(svWaver(), svWaverExtras(1)));                                             // the very same drawing as the ghost
  }
  return Object.assign({ glow: 0.6 * k, grain: k > 0.5 ? undefined : 0, noLens: true, overlay: () => {
    svFogOpen(k); if (k < 0.5) svSnow(t, 34, { mask: svMask });
    svTestInk({ count: t < c.arrow ? 1 : null, x: [1 - off, 1 - off], arrow: ar });
  } }, CAPX);
};

// "He never left.": the same pose, close. Then the sneeze.
SC.never = (lt, t, shot) => {
  const c = cu(), a = c.achoo, inh = ramp(t, a - 0.30, a - 0.03, E.inOutSine), go = t >= a ? 1 : 0, fw = go ? Math.exp(-(t - a) * 5) : 0;
  const cam = { x: 404, y: 1240, zoom: 2.36, rot: 0 };
  svPlace(cam, t, { dy: -30, pines: [[150, 1440, 0.8], [770, 1430, 0.95, 1]] });
  applyCam(cam);
  const face = go ? Object.assign({}, FACES.shock, { blink: t < a + 0.12 ? 1 : 0, mouth: t < a + 0.16 ? 'scream' : 'wavy', eyeOpen: 1.2 })
    : inh > 0.05 ? lerpFace(Object.assign({}, FACES.calm, { lookX: 0, lookY: 0 }), Object.assign({}, FACES.yawn, { tear: 0 }), inh)
      : Object.assign({}, FACES.calm, { lookX: t > c.never ? 0 : 0, lookY: 0, blink: svBetween(t, c.left + 0.34, c.left + 0.46) ? 1 : 0.28, mouth: 'flat' });
  const ex = svWaverExtras(go ? 0 : 1, { snow: {} });
  svHero(cam, t, Object.assign(svWaver({ face, headRot: 0.03 - 0.16 * inh * (1 - go) + 0.30 * fw, headDY: -10 * inh * (1 - go) + 16 * fw, lean: -0.05 * inh * (1 - go) + 0.12 * fw, y: SV.him.y - 12 * svBump(t, a, 0.22) }), ex));
  // the raccoon was waiting too: a heap of snow with two eyes
  const hx = 480, hy = 1540;
  if (!go) svHeap(ctx, hx, hy, 0.78, t, { look: t < c.never ? 0 : -0.9, blink: svBetween(t, c.left + 0.30, c.left + 0.42) ? 1 : 0, sy: 1 + 0.02 * Math.sin(t * 3) });
  else svRacAt(hx, hy - 30 * svBump(t, a, 0.30), 0.80, { t, mood: 'shock', look: [-0.9, -0.5], tailSide: 1, sy: 1 + 0.12 * svRing(t, a, 5, 6), armL: { to: [-104, -232], paw: 'flat', ang: -2.2 }, armR: { to: [104, -232], paw: 'flat', ang: -0.9 } });
  if (go) { svSnowBurst(330, 1128, a, t, 26, { r: 12, v: 640, seed: 5, arc: 3.4 }); svSnowBurst(hx, 1392, a, t, 26, { r: 13, v: 620, seed: 9, arc: 3.2 }); }
  return { glow: 0.7, noCaptions: t > a - 0.02, overlay: () => { const k = popK(t, a, shot.end + 0.5, 0.07); if (k > 0) bigWord('ACHOO!', 640, 560, 170, '#7FE3FF', E.outBack(k, 2.4), -0.10); } };
};

// "Your eyes work like": an eye that follows whatever moves: the raccoon tiptoes along its lower lid
SC.eye = (lt, t, shot) => {
  screenSpace(); const u = clamp(lt / (shot.end - shot.start)), x = lerp(196, 900, E.inOutSine(clamp(u * 1.02)));
  const g = ctx.createLinearGradient(0, 300, 0, 1700); g.addColorStop(0, '#FFCBA6'); g.addColorStop(0.6, '#F7B78E'); g.addColorStop(1, '#E99A74'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  paint(() => { softDot(ctx, 150, 1420, 420, '#FF8F86', 0.45); softDot(ctx, 980, 1420, 380, '#FF8F86', 0.4); ctx.lineCap = 'round'; ctx.strokeStyle = '#3A2419'; ctx.lineWidth = 92; ctx.beginPath(); ctx.moveTo(70, 400); ctx.quadraticCurveTo(480, 190, 1010, 372); ctx.stroke(); ctx.strokeStyle = 'rgba(207,134,99,0.8)'; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(60, 640); ctx.quadraticCurveTo(470, 380, 1020, 620); ctx.stroke(); });
  svEyeBig(540, 850, 316, [clamp((x - 540) / 400, -1, 1), 0.42], { pupil: 0.44 });
  const st = Math.abs(Math.sin(lt * 15));
  svRacAt(x, 1252 - 16 * st, 0.92, { t, mood: 'focus', look: [0.7, 0], tailSide: -1, headRot: 0.06 * Math.sin(lt * 15), armL: { to: [-84, -150], ang: -2.4 }, armR: { to: [94, -128], ang: -0.5, el: 8, holdUnder: (c) => { c.save(); c.rotate(-0.9); svMarker(c, 0.62); c.restore(); } } });
  return { glow: 0.4, capY: 1436 };
};

// "motion-sensor lights.": the same round shape on the hut's ceiling; the marker circles it
SC.sensor = (lt, t, shot) => {
  const c = cu(); screenSpace(); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#B55A22'); g.addColorStop(1, '#F0A050'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  paint(() => { for (let i = -9; i < 10; i++) { const x0 = 540 + i * 96, x1 = 540 + i * 190; line(ctx, x0, -20, x1, 1960, 9, 'rgba(120,52,14,0.55)'); line(ctx, x0 + 8, -20, x1 + 12, 1960, 4, 'rgba(255,220,160,0.4)'); } softDot(ctx, 540, 740, 700, '#FFE08A', 0.42); });
  const wave = Math.sin(lt * 17), led = 1;
    svDome(540, 734, 202, t, { led });
  svRacAt(540, 1965, 1.80, { t, mood: 'grin', look: [0, -1], headRot: 0.07 * wave, tail: false, armL: { to: [-168 + 26 * wave, -330 - 8 * Math.abs(wave)], paw: 'flat', ang: -1.9 + 0.3 * wave, el: 34 }, armR: { to: [168 + 26 * wave, -330 - 8 * Math.abs(wave)], paw: 'flat', ang: -1.24 + 0.3 * wave, el: 34 } });
  const kC = ramp(t, c.motion + 0.05, c.lights - 0.02, E.inOutSine), pts = svLoopPts(540, 734, 345, 337, { seed: 0.7, a0: -0.5 }), L = polyLen(pts), p = polyAt(pts, L, L[L.length - 1] * kC);
  return { glow: 0.7, capY: 1192, overlay: () => { svScreen((c2) => svInk(c2, pts, kC, 34)); svGlassArm(p, clamp(snapRamp(t, shot.start + 0.02, c.motion + 0.05, { ant: 0 })) * (1 - ramp(t, c.lights + 0.02, c.lights + 0.3, E.inCubic))); } };
};

// "Hold still too long...": everybody in the hut's washroom holds still
const SW_CAM = { x: 600, y: 952, zoom: 1.02, rot: 0 };
SC.stall = (lt, t, shot) => {
  const c = cu(), tap = t < c.hold + 0.12, look = t < c.long - 0.1 ? [0.75, 0.15] : [0.7, -1];
  svWash(SW_CAM, t, { tap, led: t > c.long + 0.2 ? (Math.floor(t * 12) % 2 ? 1 : 0.15) : 1 });
  svRacAt(262, 1560, 1.36, { t: tap ? t : 0, mood: t < c.long - 0.1 ? 'deadpan' : 'curious', look, crossed: true, tailSide: -1, headRot: t < c.long - 0.1 ? 0 : -0.08, blink: svBetween(t, c.still + 0.10, c.still + 0.20) ? 1 : 0, armL: { to: [-30, -96], el: -16 }, armR: { to: [34, -100], el: -16 } });
  return { glow: 0.55, capY: 1010, push: { k: 1 + 0.035 * clamp(lt / 1.6), cx: 560, cy: 860 } };
};
// CLICK: dark. Two pairs of eyes, a cricket, and two arms over the door
SC.dark = (lt, t, shot) => {
  const c = cu(); svWash(SW_CAM, t, { light: 0, led: 0 });
  svScreen((x) => { paint(() => { x.globalCompositeOperation = 'multiply'; x.fillStyle = '#8E97FF'; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over'; x.fillStyle = 'rgba(38,30,170,0.58)'; x.fillRect(0, 0, W, H); }); });
  applyCam(SW_CAM);
  // the moon on the door glows in the dark
  paint(() => { const mx = SW.door[0] + SW.door[2] / 2, my = SW.door[1] + 190; ctx.save(); ctx.beginPath(); ctx.arc(mx, my, 64, 0, 7); ctx.arc(mx + 28, my - 12, 54, 0, 7, true); ctx.clip('evenodd'); circle(ctx, mx, my, 64, '#D9F7A8'); ctx.restore(); softDot(gctx, mx - 20, my, 110, '#B6F57A', 0.35); });
  const up = snapRamp(t, c.wave, c.wave + 0.22), w = Math.sin((t - c.wave) * 22) * clamp(up);
  // his arms come up over the door and wave at the ceiling
  ctx.save(); ctx.beginPath(); ctx.rect(300, -200, 800, 200 + SW.door[1] + 4); ctx.clip();
  actor(() => { for (const s of [-1, 1]) { const x = 684 + s * 92, y = 620 - 190 * up, hx = x + s * 18 + 34 * w; line(ctx, x, y + 160, hx, y + 14, 66, '#C98A3E'); line(ctx, hx, y + 20, hx + 4 * w, y - 12, 44, '#C08BA0'); for (const q of [-24, -8, 8, 24]) line(ctx, hx + q * 0.6, y - 22, hx + q * 1.25 + 6 * w, y - 62, 15, '#C08BA0'); line(ctx, hx - s * 20, y - 8, hx - s * 44 + 4 * w, y - 34, 15, '#C08BA0'); } });
  ctx.restore();
  // the raccoon's eyes
  paint(() => { const bl = svBetween(t, c.dark + 0.26, c.dark + 0.36) || svBetween(t, c.dark + 0.44, c.dark + 0.52), ex = 262, ey = 1264; for (const s of [-1, 1]) { if (bl) line(ctx, ex + s * 49 - 20, ey, ex + s * 49 + 20, ey, 7, '#FFFFFF'); else { circle(ctx, ex + s * 49, ey, 25, '#FFFFFF'); const l = t < c.wave ? [0, 0] : [10, -9]; circle(ctx, ex + s * 49 + l[0], ey + l[1], 12, '#0A0722'); } } });
  return { glow: 0.5, overlay: () => { const k = popK(t, c.wave + 0.10, shot.end + 1, 0.08); if (k > 0) speechSv('HELLO?', 684, 890, k); } };
};
function speechSv(txt, x, y, k) {                     // a small shout out of the stall
  svScreen((c) => { c.translate(x, y); c.scale(E.outBack(clamp(k), 2), E.outBack(clamp(k), 2)); c.rotate(-0.05); c.font = '400 78px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; const w = c.measureText(txt).width + 62; svPoly(c, [[-18, -48], [30, -48], [14, -112]], '#FFFFFF'); svRR(c, -w / 2, -62, w, 120, 34, '#FFFFFF'); c.fillStyle = '#15132A'; c.fillText(txt, 0, 2); });
}

// "That's why you never see": the raccoon finds a torch, and turns it on us
SC.torch = (lt, t, shot) => {
  const D = shot.end - shot.start, on = t >= shot.start + 0.10, sw = snapRamp(lt, D * 0.46, D * 0.74), fl = ramp(lt, D * 0.70, D, E.inCubic), up = on && sw < 0.5;
  screenSpace(); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2A1C8E'); g.addColorStop(1, '#4A2BC0'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  paint(() => { for (let i = 0; i < 11; i++) line(ctx, -20 + i * 112, 0, -20 + i * 112, H, 7, 'rgba(130,104,240,0.35)'); if (on) softDot(ctx, 540, 640, 640, '#FFB84A', up ? 0.75 : 0.4); });
  // his shadow, huge on the wall behind him
  if (up) paint(() => { ctx.save(); ctx.globalAlpha = 0.42; ctx.fillStyle = '#1B1060'; ctx.beginPath(); ctx.ellipse(540, 560, 330, 330, 0, 0, 7); ctx.fill(); for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(540 + s * 150, 330); ctx.quadraticCurveTo(540 + s * 250, 60, 540 + s * 340, 210); ctx.quadraticCurveTo(540 + s * 340, 380, 540 + s * 290, 440); ctx.closePath(); ctx.fill(); } ctx.restore(); });
  const tx = lerp(0, 18, sw), ty = lerp(-62, -150, sw);
  svRacAt(540, 1600, 3.05, { t, mood: on ? (sw > 0.3 ? 'grin' : 'smirk') : 'calm', look: [0, 0.2], tailSide: 1, headRot: 0.05 * Math.sin(t * 9), armsTop: true, armL: { to: [-24, -44], el: 22 }, armR: { to: [tx + 24, ty + 22], el: 24, holdUnder: (c) => {
    c.save(); c.translate(-22, -28); if (sw < 0.5) { svRR(c, -17, -8, 34, 88, 8, '#17B5A6'); svRR(c, -27, -34, 54, 32, 8, '#0E8C80'); paint(() => { ellipse(c, 0, -34, 26, 8, on ? '#FFF8CF' : '#7A7FA0'); svRR(c, -5, 18, 10, 20, 4, '#FFE36A'); }); } else { const q = lerp(0.6, 1.7, clamp((sw - 0.5) * 2)); circle(c, 0, 0, 34 * q, '#0E8C80'); paint(() => { circle(c, 0, 0, 27 * q, '#FFFBE0'); }); } c.restore(); } } });
  // the beam going up past his face: a ghost-story light
  if (up) { paint(() => svScreen((c) => { const y0 = 1230; for (const [op, a1, a2] of [['soft-light', 1, 0.5], ['screen', 0.62, 0.20]]) { c.globalCompositeOperation = op; const q = c.createLinearGradient(0, y0, 0, 330); q.addColorStop(0, `rgba(255,226,120,${a1})`); q.addColorStop(0.45, `rgba(255,190,70,${a2})`); q.addColorStop(1, 'rgba(255,170,60,0)'); c.fillStyle = q; c.beginPath(); c.moveTo(462, y0); c.lineTo(620, y0); c.lineTo(1010, 330); c.lineTo(70, 330); c.closePath(); c.fill(); } })); softDot(gctx, 542, 1222, 170, '#FFD27A', 0.55); }
  return { glow: 0.6, capY: 1560, overlay: () => { if (sw > 0.5) svScreen((c) => { const k = clamp((sw - 0.5) * 2), R = lerp(110, 1700, fl), y = 1090, x = 590; c.globalCompositeOperation = 'lighter'; const q = c.createRadialGradient(x, y, 0, x, y, R * 1.15); q.addColorStop(0, `rgba(255,252,225,${k})`); q.addColorStop(0.42, `rgba(255,236,150,${0.72 * k})`); q.addColorStop(1, 'rgba(255,210,110,0)'); c.fillStyle = q; c.fillRect(0, 0, W, H); c.strokeStyle = `rgba(255,244,190,${0.5 * k})`; c.lineCap = 'round'; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + t * 0.6; c.lineWidth = 16; c.beginPath(); c.moveTo(x + Math.cos(a) * 130, y + Math.sin(a) * 130); c.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); c.stroke(); } }); } };
};

// "the blood vessels in your eyes...": their shadows over our own view of the pass
const svBeats = () => { const c = cu(); return [c.blood, c.vessels + 0.30, c.eyes3, c.spread - 0.02, c.over + 0.06, c.view_b, c.right + 0.02]; };
SC.tree = (lt, t, shot) => {
  const c = cu(), cam = { x: 470, y: 1120, zoom: 1.22, rot: 0 }; svPlace(cam, t, { pines: [[150, 1440, 1.0], [905, 1440, 1.15, 1]] });
  const wv = Math.sin(t * 12), hop = Math.abs(Math.sin(t * 6));
  svHero(cam, t, svWaver({ x: 480, y: 1500 - 14 * hop, s: 0.86, armR: { e: [126, -396], w: [150 + 30 * wv, -494] }, armL: { e: [-110, -300], w: [-140, -210] }, face: FACES.grin }));
  // a paw with a cloth: it will not come off
  const inn = ramp(t, c.ineyes - 0.10, c.ineyes + 0.12), rub = Math.sin((t - c.ineyes) * 21);
  return { glow: 0.6, flash: 0.95 * (1 - ramp(lt, 0, 0.22)), noLens: true, overlay: () => {
    svTree(ramp(t, c.blood - 0.02, c.vessels + 0.22, E.outCubic), svBeat(t, svBeats()));
    if (inn > 0.01) svScreen((x) => { const px = lerp(-260, 262 + 84 * rub, inn), py = 492 - 0.20 * 84 * rub + 12 * Math.cos((t - c.ineyes) * 21); x.lineCap = 'round'; for (const [w, col] of [[122, SVC.furSh], [110, SVC.fur]]) { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(-150, 1250); x.quadraticCurveTo(px - 210, py + 330, px - 22, py + 46); x.stroke(); } x.save(); x.translate(px, py); x.rotate(0.2 * rub); svPoly(x, [[-112, -50], [-30, -84], [72, -70], [120, 0], [78, 74], [-34, 84], [-110, 44]], '#1E7BFF'); svPoly(x, [[-84, -34], [-22, -58], [54, -48], [88, 2], [56, 50], [-28, 56], [-82, 28]], '#63B4FF'); for (const q of [-46, -6, 34]) line(x, q - 26, 34, q + 26, -36, 9, 'rgba(255,255,255,0.75)'); x.restore(); circle(x, px - 18, py + 20, 50, SVC.paw); for (const q of [-38, -13, 12, 37]) { line(x, px - 4, py + q * 0.8 + 14, px + 44, py + q + 8, 27, SVC.paw); circle(x, px + 46, py + q + 6, 6.5, SVC.pawHi); } x.strokeStyle = 'rgba(255,255,255,0.9)'; x.lineWidth = 9; for (const q of [-1, 1]) { x.beginPath(); x.arc(px, py, 168 + 10 * Math.abs(rub), q > 0 ? -0.5 : Math.PI - 0.5, q > 0 ? 0.15 : Math.PI + 0.15); x.stroke(); } });
  } };
};

// "spread over everything,": the view changes three times, the shadows do not
SC.over = (lt, t, shot) => {
  const c = cu(); screenSpace();
  if (t < c.view_a) {                                  // a pizza
    ctx.fillStyle = '#17B5B0'; ctx.fillRect(0, 0, W, H); paint(() => { for (let i = 0; i < 7; i++) for (let j = 0; j < 12; j++) if ((i + j) % 2) { ctx.fillStyle = '#0F9C9C'; ctx.fillRect(i * 170 - 60, j * 170 - 30, 170, 170); } });
    const x = 520, y = 900, R = 430; circle(ctx, x, y, R + 34, '#E9A24A'); circle(ctx, x, y, R, '#FFD45A');
    paint(() => { circle(ctx, x, y, R + 6, '#E4572E'); circle(ctx, x, y, R - 20, '#FFCF4F'); const r = mulberry32(4); for (let i = 0; i < 26; i++) { const a = r() * 7, d = Math.sqrt(r()) * (R - 70); circle(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, 22 + r() * 30, 'rgba(255,240,180,0.8)'); } });
    for (const [a, d] of [[0.3, 250], [1.2, 300], [2.1, 220], [3.0, 310], [3.9, 240], [4.8, 300], [5.6, 260], [0.9, 110], [3.4, 90]]) { const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d; circle(ctx, px, py, 56, '#E23A3A'); paint(() => { for (const [q, w] of [[-18, -10], [14, 16], [10, -20]]) circle(ctx, px + q, py + w, 8, '#FF8A7A'); }); }
    paint(() => { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4 + 0.2; line(ctx, x + Math.cos(a) * R, y + Math.sin(a) * R, x - Math.cos(a) * R, y - Math.sin(a) * R, 9, 'rgba(190,90,20,0.65)'); } for (const [a, d] of [[0.7, 330], [2.6, 120], [4.3, 180], [5.2, 120]]) ellipse(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, 34, 17, '#2FA84F', a); });
  } else if (t < c.view_b) {                           // the raccoon, far too close
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#FF8A3C'); g.addColorStop(1, '#FF4F7B'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    svRacAt(520, 1990, 4.7, { t, mood: 'curious', look: [0.6 * Math.sin(t * 9), 0.15 * Math.cos(t * 9)], tail: false, headRot: 0.05 * Math.sin(t * 8) });
  } else {                                            // the moon over the hut
    const g = ctx.createLinearGradient(0, 0, 0, 1500); g.addColorStop(0, '#1A1378'); g.addColorStop(1, '#5B3BE0'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    paint(() => { const r = mulberry32(9); for (let i = 0; i < 70; i++) circle(ctx, r() * W, r() * 1300, 2 + r() * 4, 'rgba(255,255,255,0.85)'); softDot(ctx, 500, 820, 640, '#FFE9A8', 0.35); });
    softDot(gctx, 500, 820, 420, '#FFE08A', 0.5); circle(ctx, 500, 820, 290, '#FFF3C4'); paint(() => { for (const [x, y, r] of [[410, 740, 52], [590, 900, 66], [560, 690, 30], [420, 930, 34], [500, 830, 22]]) circle(ctx, x, y, r, '#F2D58A'); });
    applyCam(CAM0); ctx.beginPath(); ctx.moveTo(-50, 1500); ctx.quadraticCurveTo(480, 1330, 1130, 1490); ctx.lineTo(1130, 1960); ctx.lineTo(-50, 1960); ctx.closePath(); ctx.fillStyle = '#C9C2FF'; ctx.fill();
    for (const [x, y, s] of [[120, 1520, 1.1], [960, 1500, 1.2], [840, 1480, 0.8]]) svPine(ctx, x, y, s, { col: '#25308F', dk: '#1A2070', snow: '#DDE2FF' });
  }
  const k = t < c.view_a ? t - shot.start : t < c.view_b ? t - c.view_a : t - c.view_b;
  return { glow: 0.5, push: { k: 1.10 - 0.07 * E.outCubic(clamp(k / 0.45)), cx: 520, cy: 880 }, noLens: true, overlay: () => svTree(1, svBeat(t, svBeats())) };
};

// "right now.": over this very Short, on a phone... CLICK, and you can't see them any more
function svMini(c, t) {                               // frame 0 again, small: the phone's picture (436 x 908 about 0, 0)
  const g = c.createLinearGradient(0, -454, 0, 200); g.addColorStop(0, '#4327C4'); g.addColorStop(0.5, '#B451D8'); g.addColorStop(0.85, '#FF8E90'); g.addColorStop(1, '#FFD98A'); c.fillStyle = g; c.fillRect(-230, -460, 460, 920);
  c.fillStyle = '#F4DCFF'; c.fillRect(-230, 130, 460, 400);
  svRR(c, 38, -90, 20, 400, 4, SVC.woodSh); svRR(c, -48, -256, 190, 156, 12, SVC.wood); svRR(c, -35, -243, 164, 130, 6, '#FFFDF6'); svX(c, 47, -178, 40, 1, 1);
  const st = { x: -52, y: 560, s: 1.10, face: Object.assign({}, FACES.nervous, { eyeOpen: 1.5, browY: 1.5, mouth: 'grimace' }), headRot: 0.02, pose: svPoseOf({ armL: { e: [-150, -330], w: [-104, -448] }, armR: { e: [150, -330], w: [104, -448] } }) };
  const r = drawCharacterRig(c, st, 0, PAL); svHeadSpace(c, r, st, (q) => svPry(q, 1, [0.62, -0.86], 0));
  c.save(); c.translate(-80, -20); c.scale(0.46, 0.46); svRac(c, { t: 0, mood: 'grin', look: [0.6, 0], tailSide: -1, armR: { to: [116, -180], ang: 0 } }); c.restore();
}
SC.now = (lt, t, shot) => {
  const c = cu(); screenSpace(); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1FC7B8'); g.addColorStop(1, '#0E7FB8'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  paint(() => { for (const [x, y, r, q] of [[160, 420, 210, '#8FF5D8'], [930, 700, 260, '#FFE36A'], [140, 1500, 280, '#5AD2FF'], [900, 1560, 240, '#FF9FD0']]) softDot(ctx, x, y, r, q, 0.42); });
  const off = t >= c.click3, jolt = svRing(t, c.click3, 8, 9);
  svPhone(520, 880, 1.0 + 0.05 * E.outCubic(clamp(lt / 0.5)), -0.045 + 0.012 * jolt, (q) => svMini(q, t));
  return { glow: 0.4, noLens: true, overlay: () => { if (!off) svTree(1, svBeat(t, svBeats())); } };
};

// "You blinked.": both of them, far too close
SC.blinked = (lt, t, shot) => {
  const c = cu(), cam = CAM0, k = snapRamp(t, shot.start + 0.04, c.blinked + 0.02, { ant: 0 }), pt = snapRamp(t, c.blinked - 0.06, c.blinked + 0.12);
  svPlace(cam, t, { dy: 60, pines: [[40, 1330, 1.2], [1060, 1350, 1.5, 1]] });
  const lean = 60 * (1 - k);
  svHero(cam, t, { x: 270, y: 2640 + lean, s: 3.62, headRot: 0.07, face: Object.assign({}, FACES.annoyed, { lookX: 0, lookY: 0.1, browY: -0.5, browTilt: -1, blink: 0.22, mouth: 'flat' }), armL: { e: [-120, -300], w: [-130, -200] }, armR: { e: [120, -300], w: [130, -200] } });
  svRacAt(640, 1722 + lean, 2.58, { t, mood: 'squint', look: [0, 0.1], headRot: -0.09, tailSide: 1, talk: svTalk(t, c.you - 0.05, c.blinked + 0.1), armL: { to: [-66, -110], el: 6 }, armR: { to: [50, -40], el: 10 } });
  // the raccoon's marker taps the glass, tip first: short, fat and coming at us
  const jab = 1 + 0.15 * svBump(t, c.blinked + 0.04, 0.16) + 0.15 * svBump(t, c.blinked + 0.56, 0.14);
  actor(() => {
    const q = Math.max(0.02, pt), P = [154, 66], F = [-34 * jab, -14 * jab], d = svN(P, F), n = [-d[1], d[0]], r0 = 40, r1 = 84 * jab, at = (u, w) => [lerp(P[0], F[0], u) + n[0] * w, lerp(P[1], F[1], u) + n[1] * w], rr = (u) => lerp(r0, r1, u);
    ctx.save(); ctx.translate(622, 1552 + 300 * (1 - pt)); ctx.scale(q, q);
    const band = (u0, u1, col) => svPoly(ctx, [at(u0, -rr(u0)), at(u1, -rr(u1)), at(u1, rr(u1)), at(u0, rr(u0))], col);
    circle(ctx, P[0], P[1], r0, SVC.redDk); band(0, 1, '#FFFFFF');
    paint(() => { band(0.16, 0.74, SVC.red); svPoly(ctx, [at(0.02, -rr(0.02) * 0.62), at(1, -r1 * 0.62), at(1, -r1 * 0.36), at(0.02, -rr(0.02) * 0.36)], 'rgba(255,255,255,0.65)'); });
    ellipse(ctx, F[0], F[1], r1 * 0.80, r1, '#FFFFFF', Math.atan2(d[1], d[0]));
    const tip = (k) => [F[0] + d[0] * k, F[1] + d[1] * k];
    paint(() => { let a = tip(10); ellipse(ctx, a[0], a[1], r1 * 0.60, r1 * 0.76, '#C9CEDF', Math.atan2(d[1], d[0])); a = tip(26); ellipse(ctx, a[0], a[1], r1 * 0.42, r1 * 0.52, SVC.red, Math.atan2(d[1], d[0])); ellipse(ctx, a[0] - r1 * 0.12, a[1] - r1 * 0.18, r1 * 0.12, r1 * 0.10, SVC.redHi, 0.4); });
    for (const w of [-46, -16, 14, 42]) { const a = at(0.13, w); circle(ctx, a[0], a[1], 25, SVC.paw); paint(() => circle(ctx, a[0] - 5, a[1] - 6, 7, SVC.pawHi)); }
    ctx.restore();
  });
  return { glow: 0.7, capY: 1420 };
};

// "Start over.": the marker draws the X again, and the last frame is the first one
SC.again = (lt, t, shot) => {
  const c = cu(), k1 = ramp(t, c.stroke1, c.stroke1 + 0.26, E.inOutSine), k2 = ramp(t, c.stroke2 + 0.10, c.stroke2 + 0.60, E.inOutCubic), [x, y] = SV.X, r = SV.r;
  const A0 = [x - r, y - r], A1 = [x + r, y + r], B0 = [x + r, y - r], mv = ramp(t, c.stroke1 + 0.27, c.stroke2 + 0.09, E.inOutSine);
  let tip = k2 > 0 ? [lerp(B0[0], X_END[0], k2), lerp(B0[1], X_END[1], k2)] : mv > 0 ? [lerp(A1[0], B0[0], mv) + 26 * Math.sin(Math.PI * mv), lerp(A1[1], B0[1], mv)] : [lerp(A0[0], A1[0], k1), lerp(A0[1], A1[1], k1)];
  if (t < c.stroke1) { const u = ramp(t, shot.start - 0.1, c.stroke1, E.outCubic); tip = [lerp(380, A0[0], u), lerp(400, A0[1], u)]; }
  const end = k2 >= 1;
  svHookFrame(t, {
    x: [k1, k2], tip, tipA: -0.52, strain: 0, pry: lerp(0.35, 0.84, snapRamp(t, c.start, c.start + 0.25)), look: [lerp(0.2, 0.62, clamp(k1 * 2)), lerp(0.1, -0.86, clamp(k1 * 2))],
    rac: { mood: 'focus', look: [0.8, 0.3], talk: end && t > c.over2_end + 0.05 ? 0 : svTalk(t, c.start - 0.05, c.over2 + 0.1), headRot: 0 },
  });
  return { glow: 0.7, flash: 0 };
};

// the cover: frame 0 with the test in two big lines
SC.cover = (lt, t) => {
  svHookFrame(0, { x: [1, 1], tip: X_END, tipA: -0.52, strain: 0.6, pry: 1.06, look: [0.62, -0.86], rac: { mood: 'grin', look: [0.15, 0.3] } });
  return { glow: 0.7, noCaptions: true, overlay: () => { bigWord('STARE AT THE X', 540, 1392, 158, '#FFD447', 1, -0.03); bigWord("HE'LL VANISH", 540, 1566, 158, '#FFFFFF', 1, -0.03); } };
};

function initScenes2() { svInitWorld(); }
