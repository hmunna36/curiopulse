// The Top of EVEREST Is the Bottom of a SEA: the shots. Each SC.<id>(lt, t, shot) draws one frame (lt = seconds inside the
// shot, t = seconds in the video) and returns post options for main.js. Every beat comes from a cue: cu().name.
// The world is in ev_world.js (summit, sea, shore, the sea bug, his outfits) and ev_rock.js (rock, Earth, race, elevator).
'use strict';

const cu = () => TLd.cues;

// ---------------------------------------------------------------- the light of each place
const EV_DAYL = { ...LIGHTS.day, pool: 0.16, halo: 0.05 }, EV_SEAL = { ...LIGHTS.water, pool: 0.26, halo: 0.05, shadowTint: [0.74, 0.86, 0.96] };
const EV_WIDE = { ...LIGHTS.day, pool: 0.08, halo: 0, rimAmt: 0.55 };
setLights({
  hook: EV_DAYL, loop: EV_DAYL, first: EV_DAYL, lift: EV_DAYL, bug: EV_DAYL, rock: EV_DAYL, ding: EV_DAYL, cover: EV_DAYL,
  flood: EV_WIDE, crash: EV_WIDE, nails: EV_WIDE, up: EV_WIDE, ride: EV_WIDE, trees: { ...LIGHTS.day, pool: 0.1, halo: 0 },
  floor: EV_SEAL, yep: EV_SEAL, sea: { ...EV_SEAL, pool: 0.14 }, bugs: { ...EV_SEAL, pool: 0.14 }, still: { ...LIGHTS.day, pool: 0.14, halo: 0.05 },
});

// ---------------------------------------------------------------- small shared pieces
const EV_DY = 150;                                   // the summit's camera height: the horizon sits near y 1130
const EV_BUGX = 775, EV_BUGS = 0.86;                  // the deck chair's place on the summit
const evChairY = (x, s) => evRidgeY(x) + 8 - 216 * s; // the bug's middle when its chair stands on the ridge
const evBump = (t, a, d) => (t < a || t > a + d ? 0 : Math.sin(Math.PI * (t - a) / d));
const evDamp = (t, t0, f = 9, dk = 7) => (t < t0 ? 0 : Math.exp(-(t - t0) * dk) * Math.cos((t - t0) * f * Math.PI * 2));
function evMitts(lc, r, st) {                        // red mittens on the rig's hands
  for (const k of ['L', 'R']) { const w = r['wr' + k], d = r['armDir' + k], x = st.x + (w[0] + d[0] * 14) * st.s, y = st.y + (w[1] + d[1] * 14) * st.s; actor(() => { circle(lc, x, y, 25 * st.s, '#E8283C'); circle(lc, x + (k === 'L' ? 18 : -18) * st.s, y - 9 * st.s, 10 * st.s, '#E8283C'); }); line(lc, x - d[0] * 24 * st.s - d[1] * 19 * st.s, y - d[1] * 24 * st.s + d[0] * 19 * st.s, x - d[0] * 24 * st.s + d[1] * 19 * st.s, y - d[1] * 24 * st.s - d[0] * 19 * st.s, 13 * st.s, '#FFFFFF'); }
}
// the rig turned: its point (px, py) lands at screen (sx, sy), rotated and scaled; what follows is drawn with `cam` again
function evHeroT(cam, t, o) {
  const c2 = evTurnCam(o.px || 0, o.py === undefined ? -260 : o.py, o.sx, o.sy, o.rot || 0, o.s || 1);
  const h = evHero(c2, t, Object.assign({}, o, { x: 0, y: 0, s: 1 }));
  applyCam(cam); h.c2 = c2; return h;
}
function evPuff(x, y, t, t0, n, r, col = '#FFFFFF', seed = 3) {   // a burst of dust or snow (screen or world: the current transform)
  const d = t - t0; if (d < 0 || d > 0.6) return;
  // (not paint(): a puff stands in FRONT of him, so it must hide the edge light of his legs; the same colour one after the other = one cloud)
  for (let i = 0; i < n; i++) { const q = EVG.specks[(seed * 13 + i * 5) % 250], a = Math.PI * (1 + q[0]), u = E.outCubic(d / 0.6), v = r * (0.6 + 0.9 * q[1]) * u; circle(ctx, x + Math.cos(a) * v * 1.5, y + Math.sin(a) * v * 0.7, r * 0.32 * (0.6 + q[2]) * (1 - d / 0.6), col); }
}
function evBreath(c, x, y, t, t0, s, dir = 1) {       // a puff of frosty breath
  const d = t - t0; if (d < 0 || d > 0.7) return;
  paint(() => { for (let i = 0; i < 4; i++) { const u = d / 0.7; softDot(c, x + dir * (18 + 70 * u + i * 16) * s, y + (6 - 26 * u - i * 5) * s, (20 + 34 * u - i * 3) * s, '#FFFFFF', 0.75 * (1 - u)); } });
}
// the summit behind everything: sky, peaks, clouds, sign and flags
function evSummitBack(cam, t, o = {}) {
  evSky(cam, t, { dy: o.dy === undefined ? EV_DY : o.dy, sun: o.sun || [905, 585], deep: o.deep || 0 });
  applyCam(cam);
  const sx = o.signX === undefined ? 628 : o.signX, sy = o.signY === undefined ? 590 : o.signY;
  if (o.sign === 'flags') evFlags(ctx, [-90, sy - 150], [1190, sy - 190], t, { sag: 120, n: 15, s: 1.25 });
  else if (o.sign !== false) { evFlags(ctx, [sx, sy - 40], [-90, sy - 170], t, { sag: 70, n: 9, s: 1.25 }); evFlags(ctx, [sx, sy - 40], [1190, sy - 150], t, { sag: 60, n: 8, s: 1.25 }); const sb = t < 2 ? evBump(t, cu().signpop, 0.3) : 0, sr = t < 2 ? evDamp(t, cu().signpop, 6, 7) : 0; evSign(ctx, sx, sy, 0.95 * (1 + 0.24 * sb), { rot: -0.03 - 0.09 * sr }); const sd = t < 2 ? t - cu().signpop : -1; if (sd > 0 && sd < 0.9) paint(() => { for (let i = 0; i < 12; i++) { const q = EVG.specks[i + 60]; circle(ctx, sx - 110 + 220 * q[0] + 60 * (q[1] - 0.5) * sd, sy - 84 - 120 * q[2] * sd + 900 * sd * sd, 5 + 6 * q[3], rgba('#FFFFFF', clamp((0.9 - sd) * 4))); } }); }
}
// him over the summit ledge, Kilroy fashion. up 0..1 = how far he has hauled himself up; face, headRot
function evLedgeHero(cam, t, o) {
  const up = o.up === undefined ? 1 : o.up, s = 2.6, y = 930 + 470 * s + (1 - up) * 520;
  evHero(cam, t, { x: o.x || 320, y, s, face: o.face, headRot: o.rot || 0, headDY: o.dy || 0, noArms: true, hat: (c) => evBeanie(c, t) });
}
const EV_PUFFED = { eyeOpen: 1.1, pupil: 0.8, lookX: 0.15, lookY: -0.7, browY: 1.15, browTilt: 1.7, mouth: 'o', mouthOpen: 0.95, blink: 0.12, cross: 0 };

// ---------------------------------------------------------------- 1. he hauls himself over the summit ledge (frame 0)
SC.hook = (lt, t, shot) => {
  const c = cu(), z = 1 + 0.05 * ramp(t, 0.2, shot.end, E.inOutSine), cam = { x: lerp(540, 552, ramp(t, 0.5, 1.2, E.inOutSine)), y: lerp(960, 950, ramp(t, 0.2, 1.3, E.inOutSine)), zoom: z, rot: 0 };
  evSummitBack(cam, t);
  const spot = ramp(t, c.spot, c.spot + 0.1, E.outCubic), heave = evBump(t, c.heave - 0.06, 0.42);
  let face = lerpFace(EV_PUFFED, { ...FACES.startled, lookX: 1.15, lookY: 0.15 }, spot);
  face = { ...face, mouthOpen: lerp(0.95 - 0.5 * heave, 0.4, spot), blink: lerp(0.12 + 0.7 * heave, 0, spot) };
  evLedgeHero(cam, t, { face, rot: 0.02 - 0.05 * heave + 0.10 * E.outBack(spot, 2.2), dy: 8 * heave });
  evRidge(cam, t);
  evMitten(ctx, 128, evRidgeY(128) + 6, 2.1); evMitten(ctx, 505, evRidgeY(505) + 4, 2.1, -1);
  evBreath(ctx, 330, 1040, t, 0.02, 2.2, 1);
  const sip = popK(t, c.sip0, shot.end + 1, 0.16, 0.1);
  evSunbather(ctx, EV_BUGX, evChairY(EV_BUGX, EV_BUGS), EV_BUGS, t, { stone: 1, sip });
  return { glow: 0.8 };
};
// ---------------------------------------------------------------- 18. the loop: his mittens slap the ledge, his face comes up
SC.loop = (lt, t, shot) => {
  const c = cu(), cam = { x: 540, y: 960, zoom: 1, rot: 0 }, T1 = TLd.duration;
  evSummitBack(cam, t);
  const up = snapRamp(t, c.slap + 0.08, T1 - 0.10, { pre: 0.06, ant: 0.02, over: 1.1 }), jolt = evDamp(t, c.slap, 7, 11);
  if (t > c.slap) evLedgeHero(cam, t, { up, face: EV_PUFFED, rot: 0.02 });
  evRidge(cam, t);
  const k = ramp(t, c.slap - 0.09, c.slap, E.inQuad), sq = 1 + 0.25 * jolt;
  if (k > 0.01) { evMitten(ctx, 128, evRidgeY(128) + 6 + 130 * (1 - k) - 170 * Math.sin(Math.PI * k) * (k < 1 ? 1 : 0), 2.1 * sq); evMitten(ctx, 505, evRidgeY(505) + 4 + 130 * (1 - k) - 170 * Math.sin(Math.PI * k) * (k < 1 ? 1 : 0), 2.1 * sq, -1); }
  evPuff(128, evRidgeY(128), t, c.slap, 9, 70); evPuff(505, evRidgeY(505), t, c.slap, 9, 70, '#FFFFFF', 7);
  evSunbather(ctx, EV_BUGX, evChairY(EV_BUGX, EV_BUGS) - 6 * Math.max(0, jolt), EV_BUGS, t, { stone: 1, sip: 0 });
  return { glow: 0.8 };
};

// ---------------------------------------------------------------- 2. the sea of clouds becomes a sea, and rises over him
SC.flood = (lt, t, shot) => {
  const c = cu(), u = inv(shot.start, shot.end, t), cam = { x: 540, y: lerp(985, 930, E.inOutSine(u)), zoom: lerp(0.98, 1.12, E.inOutSine(u)), rot: 0 };
  evSky(cam, t, { dy: 200, sun: [890, 560] });
  evMountain(cam, t);
  const k = ramp(t, c.rise, c.over, (x) => Math.pow(x, 1.35)), yw = lerp(1560, 560, k), scare = ramp(t, c.youre + 0.04, c.youre + 0.14), x = EVM.x, y = EVM.y;
  evSunbather(ctx, x + 74, y - 8 - 216 * 0.36, 0.36, t, { stone: 1 });
  const fl = Math.sin(t * 26) * scare;
  evHero(cam, t, {
    x: x - 48, y: y + 2, s: 0.5, face: scare < 0.5 ? { ...FACES.grin, mouthOpen: 1.1 } : { ...FACES.shock, lookY: 0.8 }, headRot: 0.06 * fl,
    armL: { e: [-132, lerp(-470, -410, scare) + 24 * fl], w: [lerp(-150, -196, scare), lerp(-570, -486, scare) - 40 * fl] }, armR: { e: [132, lerp(-470, -410, scare) - 24 * fl], w: [lerp(150, 196, scare), lerp(-570, -486, scare) + 40 * fl] },
    legR: { a: 0.12 + 0.4 * scare * Math.max(0, fl), b: -0.5 * scare * Math.max(0, fl) }, hat: (c2) => evBeanie(c2, t), post: evMitts,
  });
  evFloodWater(t, yw, k);
  return { glow: 0.75 };
};

// ---------------------------------------------------------------- 3. standing on the sea floor, cheeks puffed; the bug toasts him
function evBoulder(x0, x1, top, bot) {                 // a reef rock: facets, sponges and corals on its sides, sand on its top
  const w = x1 - x0, X = (u) => x0 + w * u;
  evFill(ctx, [[X(0.06), top + 14], [X(0.5), top - 8], [X(0.95), top + 12], [X(1.06), top + 120], [X(1.02), top + 230], [X(1.2), top + 330], [X(1.34), bot], [X(-0.3), bot], [X(-0.16), top + 300], [X(-0.02), top + 220], [X(-0.07), top + 100]], '#7A6BD0');
  paint(() => {
    evFill(ctx, [[X(0.06), top + 14], [X(0.36), top + 4], [X(0.24), top + 150], [X(0.34), top + 300], [X(0.1), bot], [X(-0.3), bot], [X(-0.16), top + 300], [X(-0.02), top + 220], [X(-0.07), top + 100]], '#9C90EA');
    evFill(ctx, [[X(0.95), top + 12], [X(1.06), top + 120], [X(1.02), top + 230], [X(1.2), top + 330], [X(1.34), bot], [X(0.84), bot], [X(0.76), top + 260], [X(0.86), top + 130]], '#5344A6');
    for (const [u, dy, r, col] of [[0.5, 210, 22, '#FF7AB8'], [0.6, 250, 15, '#FFB3D6'], [0.42, 262, 13, '#FF7AB8'], [0.12, 340, 20, '#FFC23D'], [0.02, 372, 14, '#FFDD85'], [0.95, 316, 18, '#3FE0C5'], [1.04, 360, 13, '#9CF5E3']]) { circle(ctx, X(u), top + dy, r, col); circle(ctx, X(u), top + dy, r * 0.45, rgba('#3A1E5E', 0.55)); }
  });
  for (const [u, dy, s, col] of [[-0.16, 330, 1.0, '#FF5A6E'], [1.16, 350, 0.9, '#FFB02E']]) for (let i = -2; i <= 2; i++) line(ctx, X(u), top + dy + 60, X(u) + i * 22 * s, top + dy - 30 * s + Math.abs(i) * 14, 15 * s, col);
  ctx.fillStyle = '#FBE3A8'; ctx.beginPath(); ctx.moveTo(x0 + w * 0.06, top + 34); ctx.quadraticCurveTo(x0 + w * 0.3, top - 24, x0 + w * 0.6, top - 12); ctx.quadraticCurveTo(x1 - w * 0.02, top - 10, x1, top + 40); ctx.quadraticCurveTo(x1 - w * 0.2, top + 22, x0 + w * 0.6, top + 42); ctx.quadraticCurveTo(x0 + w * 0.3, top + 18, x0 + w * 0.06, top + 34); ctx.closePath(); ctx.fill();
}
SC.floor = (lt, t, shot) => {
  const c = cu(), u = inv(shot.start, shot.end, t), jolt = evDamp(t, c.land, 6, 8), cam = { x: 540, y: lerp(985, 955, E.outCubic(u)) + 26 * jolt, zoom: lerp(1.02, 1.1, E.inOutSine(u)) + 0.02 * evBump(t, c.land, 0.2), rot: 0.006 * jolt };
  evSeaBack(cam, t, { dy: 90 }); evSeaFloor(cam, t, { clear: [130, 1010] });
  evBoulder(590, 990, 1196, 1640);
  ctx.fillStyle = '#F3D08A'; ctx.beginPath(); ctx.moveTo(380, 1680); ctx.quadraticCurveTo(470, 1600, 640, 1622); ctx.quadraticCurveTo(860, 1586, 1010, 1612); ctx.quadraticCurveTo(1120, 1600, 1260, 1640); ctx.lineTo(1260, 1760); ctx.lineTo(380, 1760); ctx.closePath(); ctx.fill();
  const toast = snapRamp(t, c.toast, c.toast + 0.14, { over: 2 });
  evSunbather(ctx, 785, 1206 - 216 * 0.86 - 34 * evBump(t, c.land + 0.02, 0.26), 0.86, t, { toast, shades: 0 });
  const k = ramp(t, shot.start - 0.05, c.land, E.inQuad), sq = evBump(t, c.land, 0.2), puff = ramp(t, c.land - 0.1, c.land + 0.12, E.outBack);
  const x = 345, s = 1.42, lk = ramp(t, c.land + 0.16, c.land + 0.26);
  const face = { ...FACES.startled, mouth: 'flat', mouthOpen: 0, lookX: 1.1 * lk, lookY: 0.1, eyeOpen: 1.35, blink: evBump(t, c.toast + 0.1, 0.2) };
  evHero(cam, t, {
    x, y: 1535 - 560 * (1 - k) + 26 * sq, s, face, headRot: 0.03 * Math.sin(t * 5) + 0.06 * lk, pose: { ...POSES.stand, hipY: -222 + 34 * sq },
    armL: { e: [-150, -330 - 40 * (1 - k)], w: [-214, -372 - 70 * (1 - k) + 12 * Math.sin(t * 9)] }, armR: { e: [146, -322 - 40 * (1 - k)], w: [206, -368 - 70 * (1 - k) - 12 * Math.sin(t * 9)] },
    hat: (c2) => { evCheeks(c2, puff); evBeanie(c2, t, { frost: 0 }); }, post: evMitts,
  });
  evPuff(x - 60, 1535, t, c.land, 14, 150, '#FBE3A8', 2); evPuff(x + 70, 1535, t, c.land, 14, 150, '#FFF0C8', 9);
  evBubbles(x - 150, 1535 - 470 * s + 60, t, c.land - 0.25, 12, 460, 20, 3); evBubbles(x + 190, 1535 - 470 * s + 110, t, c.land + 0.1, 9, 460, 16, 8);
  return { glow: 0.7 };
};

// ---------------------------------------------------------------- 4. "Yep!": the bug lowers its sunglasses and nods
SC.yep = (lt, t, shot) => {
  const c = cu(), cam = { x: 540, y: 960, zoom: 1 + 0.05 * ramp(t, shot.start, shot.end, E.outCubic), rot: 0 };
  evSeaBack(cam, t, { dy: 200 });
  const s = 3.15, y = 1120, nod = evBump(t, c.nod, 0.2) + 0.7 * evBump(t, c.nod + 0.22, 0.18);
  evParasol(ctx, 540, y, s, t); evChair(ctx, 540, y, s);
  evBug(ctx, 540, y, s * 0.94, t, { shades: ramp(t, c.peek, c.peek + 0.12, E.outBack), nod, noDrink: false, blink: 0, look: [0, 0] });
  evBubbles(420, 900, t, shot.start, 9, 500, 26, 5);
  return { glow: 0.65 };
};

// ---------------------------------------------------------------- 5. the warm, sunny sea: sea lilies, a giant nautiloid, him with a snorkel
SC.sea = (lt, t, shot) => {
  const c = cu(), u = inv(shot.start, c.ff, t), cam = { x: lerp(490, 600, E.inOutSine(u)), y: 905, zoom: 0.92, rot: 0 };
  evSeaBack(cam, t, { dy: 40 });
  applyCam(cam); ctx.save(); ctx.translate(-42, 0); ctx.fillStyle = '#F2CB82'; ctx.beginPath(); ctx.moveTo(390, 1560); ctx.quadraticCurveTo(590, 1330, 730, 1218); ctx.quadraticCurveTo(840, 1150, 980, 1216); ctx.quadraticCurveTo(1150, 1320, 1330, 1560); ctx.closePath(); ctx.fill();
  paint(() => { for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(590 - 40 * i, 1380 + 46 * i); ctx.quadraticCurveTo(790, 1296 + 50 * i, 1040 + 30 * i, 1350 + 50 * i); ctx.lineWidth = 7; ctx.strokeStyle = rgba('#FFF0C0', 0.7); ctx.stroke(); } });
  ctx.restore();
  evSunbather(ctx, 788, 1196 - 216 * 0.5, 0.5, t, { par: {} });
  evSeaFloor(cam, t, { clear: [638, 968] });
  const g = inv(c.glide, c.ff + 0.35, t), ox = lerp(1460, 520, E.outSine(g));
  screenSpace(); evSolid((g) => evOrtho(g, ox, 735 + 14 * Math.sin(t * 2.4), 0.92, t, { face: -1, rot: -0.05, look: [0.8, 0.9] })); evOrtho(ctx, ox, 735 + 14 * Math.sin(t * 2.4), 0.92, t, { face: -1, rot: -0.05, look: [0.8, 0.9] });
  applyCam(cam);
  const sx = lerp(230, 345, E.outSine(u)), sy = 1010 + 12 * Math.sin(t * 3.1), wv = ramp(t, c.sunny - 0.15, c.sunny, E.outBack);
  evHeroT(cam, t, {
    sx, sy, rot: 1.24, s: 0.92, pal: EV_BEACH, face: { ...FACES.grin, lookX: -0.6, lookY: -1 }, headRot: -0.5, handL: 'spread',
    armL: { e: [-150 + 6 * wv, -440], w: [-190 + 40 * Math.sin(t * 15) * wv, -530] }, armR: { e: [120, -300], w: [150, -215] },
    legL: { a: 0.08 + 0.26 * Math.sin(t * 13), b: 0.1 }, legR: { a: 0.08 - 0.26 * Math.sin(t * 13), b: 0.1 }, hat: evMask,
  });
  evBubbles(sx + 190, sy - 120, t, shot.start + 0.05, 14, 460, 18, 4);
  evTag('450 MILLION YEARS AGO', 540, 540, popK(t, c.label, shot.end + 1, 0.16), '#FFE36A', 70, -0.02);
  return { glow: 0.7 };
};

// ---------------------------------------------------------------- 6. before TREES existed: the palms blink out, the hammock hangs, then drops
function evHammock(t, dy, flat, front) {
  const y = 985 + dy, sag = lerp(170, 60, flat), a = [232, y + 40 * flat], b = [848, y + 40 * flat];
  const lip = (d) => { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(540, a[1] + sag * 2 + d, b[0], b[1]); };
  if (!front) { ctx.fillStyle = '#C2185B'; lip(34); ctx.quadraticCurveTo(540, a[1] + sag * 0.5, a[0], a[1]); ctx.closePath(); ctx.fill(); return; }
  ctx.fillStyle = '#FF5FA2'; lip(44); ctx.quadraticCurveTo(540, a[1] + sag * 1.18, a[0], a[1]); ctx.closePath(); ctx.fill();
  paint(() => { ctx.save(); lip(44); ctx.quadraticCurveTo(540, a[1] + sag * 1.18, a[0], a[1]); ctx.closePath(); ctx.clip(); for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 2 ? '#FFD447' : '#FF5FA2'; ctx.fillRect(250 + i * 68, y, 34, 420); } ctx.restore(); });
}
function evLoading(x, y, k, t) {
  if (k <= 0.01) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(x, y); const z = E.outBack(clamp(k), 1.7); ctx.scale(z, z);
  evRR(ctx, -330, -92, 660, 184, 34, '#141B3C');
  paint(() => {
    ctx.font = '400 74px Anton'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#FFFFFF'; ctx.fillText('TREES LOADING', -294, -34); ctx.textAlign = 'right'; ctx.fillStyle = '#7CFF6B'; ctx.fillText('0%', 294, -34);
    rrect(ctx, -296, 22, 592, 40, 20); ctx.fillStyle = '#39436E'; ctx.fill(); rrect(ctx, -290, 28, 34 + 8 * Math.sin(t * 9), 28, 14); ctx.fillStyle = '#7CFF6B'; ctx.fill();
  });
  ctx.restore();
}
SC.trees = (lt, t, shot) => {
  const c = cu(), dr = ramp(t, c.drop, c.thud + 0.08, E.inOutCubic), cam = { x: lerp(540, 486, dr), y: lerp(960, 1076, dr), zoom: 1 + 0.06 * ramp(t, shot.start, c.notice, E.inOutSine) + 0.16 * dr, rot: 0 };
  evShore(cam, t);
  const gone = t >= c.vanish, fl = gone && t < c.vanish + 0.2 && Math.floor((t - c.vanish) * 30) % 3 === 1, gh = gone && !fl ? 1 : 0;
  evPalm(ctx, 205, 1330, 640, -22, t, gh); evPalm(ctx, 875, 1330, 660, 22, t + 1, gh);
  const f = ramp(t, c.drop, c.thud, E.inQuad), dy = 196 * f, flat = ramp(t, c.thud, c.thud + 0.08), sq = evBump(t, c.thud, 0.22), sway = gone ? 0 : 0.025 * Math.sin(t * 3.4);
  if (f < 0.02) for (const [x0, x1] of [[222, 232], [858, 848]]) line(ctx, x0, 966, x1, 985, 9, '#F6E7C4');
  evHammock(t, dy, flat, false);
  const hang = ramp(t, c.notice, c.notice + 0.1), face = t < c.notice ? { ...FACES.calm, mouth: 'grin', mouthOpen: 0.55, blink: 1 } : t < c.thud ? { ...FACES.startled, lookX: 0.1, lookY: 0.2 } : { ...FACES.annoyed, lookX: 0, lookY: 0, blink: 0.35 };
  evHeroT(cam, t, {
    sx: 552, sy: 1046 + dy + 14 * sq, rot: -1.40 + sway - 0.04 * hang, s: 0.98, pal: EV_BEACH, face, headRot: 0.16 + 0.5 * hang * (1 - flat),
    armL: { e: [-150, -470 + 30 * hang], w: [-70, -540 + 40 * hang] }, armR: { e: [130, -290 - 60 * hang], w: [lerp(70, 190, hang), lerp(-230, -400, hang)] }, handR: hang > 0.5 ? 'spread' : 'open',
    legL: { a: 0.02, b: 0.1 }, legR: { a: 0.3 + 0.1 * hang, b: -0.5 },
  });
  evHammock(t, dy, flat, true);
  evPuff(330, 1330, t, c.thud, 16, 170, '#FFE3A6', 4); evPuff(740, 1330, t, c.thud, 16, 170, '#FFF1CE', 6);
  evLoading(540, 585, popK(t, c.vanish + 0.12, shot.end + 1, 0.16), t);
  const j = 12 * Math.max(0, evDamp(t, c.thud, 10, 9));
  return { glow: 0.7, push: { k: 1 + 0.012 * j / 12, cx: 540, cy: 1200 } };
};

// ---------------------------------------------------------------- 7. its sea bugs: mud thumps down, layer by layer; it sips on and turns to stone
SC.bugs = (lt, t, shot) => {
  const c = cu(), L = [c.lay1, c.lay2, c.lay3, c.lay4, c.lay5], S = 1.36, by = 1168 - 216 * S, tops = [1082, 960, 838, 700, 360];
  let hit = 0; for (const a of L) hit += Math.max(0, evDamp(t, a, 9, 12));
  const cam = { x: 540, y: 960 + 10 * hit, zoom: 1.0 + 0.07 * ramp(t, shot.start, shot.end, E.inOutSine), rot: 0 };
  evSeaBack(cam, t, { dy: 120, sunX: 150, sunA: 1 - ramp(t, c.lay2, c.lay4) }); applyCam(cam);
  for (let i = 4; i >= 0; i--) if (t > L[i] - 0.13) { const k = ramp(t, L[i] - 0.13, L[i], E.inQuad), th = (i ? tops[i - 1] : 1172) - tops[i]; evBand(tops[i] - (1 - k) * 1500, (i ? tops[i - 1] : 1172) - (1 - k) * 1500, i + 1); }
  evBand(1172, 2300, 0);
  const lid = t >= c.lay5, jig = -10 * Math.max(0, evDamp(t, c.lay1, 8, 9)) - 10 * Math.max(0, evDamp(t, c.lay2, 8, 9)) - 12 * Math.max(0, evDamp(t, c.lay3, 8, 9));
  const o = { sip: t < c.lay2 ? 1 : t < c.lay3 + 0.1 ? 0 : t < c.lay4 + 0.08 ? 0 : 1, shades: 0.9 * popK(t, c.lay3 + 0.02, c.lay4 - 0.02, 0.08, 0.08), look: [0, -1], sy: 1 - 0.05 * Math.max(0, hit) };
  evSolid((g) => { evParasol(g, 540, by + jig, S, t, {}); evChair(g, 540, by + jig, S); evBug(g, 540, by + jig - 5, S * 0.94, t, o); });
  evParasol(ctx, 540, by + jig, S, t, { shut: ramp(t, c.lay4 - 0.02, c.lay4 + 0.07) }); evChair(ctx, 540, by + jig, S); evBug(ctx, 540, by + jig - 5, S * 0.94, t, o);
  // below the mud line it is stone already
  let line0 = 1172; for (let i = 0; i < 5; i++) if (t >= L[i] - 0.02) line0 = tops[i];
  ctx.save(); ctx.beginPath(); ctx.rect(-200, line0, 1500, 2000); ctx.clip(); evBug(ctx, 540, by + jig - 5, S * 0.94, t, { ...o, stone: 1 }); ctx.restore();
  for (let i = 0; i < 5; i++) { evPuff(200, tops[i], t, L[i], 12, 150, EV_LAY[(i + 1) % 6][0], i + 2); evPuff(880, tops[i], t, L[i], 12, 150, EV_LAY[(i + 1) % 6][0], i + 12); }
  return { glow: lid ? 0.4 : 0.65 };
};

// ---------------------------------------------------------------- 8. still in the rock: a magnifying glass on the summit
SC.rock = (lt, t, shot) => {
  const c = cu(), cam = { x: 540, y: 960, zoom: 1, rot: 0 }, k = ramp(t, shot.start, c.in1 + 0.06, E.outCubic), g = ramp(t, c.gulp, c.gulp + 0.12, E.outBack);
  evSky(cam, t, { dy: 420, sun: [96, 300], noRays: true });
  const lx = lerp(760, 672, k), ly = lerp(690, 838, k), r = 262, a = 2.42;
  evRockWall(400);
  applyCam(cam);
  const s = 2.1, x = 218, y = 778 + 470 * s, gx = lx + Math.cos(a) * (r + 150), gy = ly + Math.sin(a) * (r + 150), w = [(gx - x) / s, (gy - y) / s];
  const face = lerpFace({ ...FACES.confused, mouth: 'o', mouthOpen: 0.3, lookX: 1.1, lookY: 0.25, browTilt: 0.2, eyeOpen: 1.2 }, { ...FACES.shock, lookX: 1.15, lookY: 0.2, mouthOpen: 0.6 }, clamp(g));
  evHero(cam, t, { x, y, s, face, headRot: 0.12 - 0.12 * g, headDX: -8 * g, lean: 0.04, armR: { e: [w[0] + 62, w[1] + 56], w }, armL: { e: [-130, -250], w: [-110, -160] }, hat: (c2) => evBeanie(c2, t) });
  evLens(lx, ly, r, a, () => {
    evRockMacro(lx, ly, r);
    evParasol(ctx, lx - 10, ly + 40, 0.98, t); evChair(ctx, lx - 10, ly + 40, 0.98);
    evBug(ctx, lx - 10, ly + 36, 0.94, t, { stone: 1, shades: g, look: [-0.9, -0.35], sip: t < c.rock - 0.12 ? 1 : 0 });
  });
  screenSpace(); actor(() => { circle(ctx, gx, gy, 50, '#E8283C'); circle(ctx, gx + 34, gy - 26, 19, '#E8283C'); });
  { const mk = popK(t, c.still1 - 0.02, shot.end + 1, 0.14); const tx = lx - 160, ty = ly + 126; evTag('1 mm', tx, ty, mk, '#FFFFFF', 46); if (mk > 0.5) paint(() => { line(ctx, tx - 50, ty - 48, tx + 50, ty - 48, 16, '#0E1638'); line(ctx, tx - 48, ty - 48, tx + 48, ty - 48, 8, '#FFFFFF'); }); }
  return { glow: 0.75 };
};

// ---------------------------------------------------------------- 9. INDIA sails north and crashes into ASIA; he flies off the bow and into the lens
function evPressed(c, k, lx) {                         // a face against the glass; lx: where his eyes look
  if (k <= 0.01) return;
  paint(() => {
    for (const s of [-1, 1]) { ellipse(c, s * 37, 26, 21 * k, 19 * k, '#FFDCC6'); ellipse(c, s * 39, 27, 13 * k, 11 * k, '#FFB9A6'); }   // cheeks
    for (const s of [-1, 1]) { ellipse(c, s * 25, -14, 25 * k, 20 * k, '#FFFFFF'); circle(c, s * 25 + (lx || 0) * 13, -11, 7.5, '#15132A'); circle(c, s * 25 + (lx || 0) * 13 - 2.5, -14, 2.4, '#FFFFFF'); }
    ellipse(c, 0, 12, 25 * k, 15 * k, '#FFD6BE'); ellipse(c, 0, 12, 18 * k, 10 * k, '#F2A98B'); for (const s of [-1, 1]) ellipse(c, s * 8, 13, 4, 5, '#9A4E3A');   // the nose, spread
    ellipse(c, 2, 44, 37 * k, 19 * k, '#F0808C'); ellipse(c, 2, 44, 26 * k, 11 * k, '#5A1522');                                     // lips
    c.save(); c.beginPath(); c.ellipse(2, 44, 26 * k, 11 * k, 0, 0, Math.PI * 2); c.clip(); c.fillStyle = '#FFFFFF'; c.fillRect(-30, 30, 64, 8); c.restore();
    c.fillStyle = '#FF7F94'; c.beginPath(); c.ellipse(16, 56, 14 * k, 11 * k, 0.25, 0, Math.PI * 2); c.fill(); line(c, 12, 50, 19, 62, 2.5, '#D8556E');
  });
}
SC.crash = (lt, t, shot) => {
  const c = cu();
  if (t < c.cut_face) {
    const u = inv(shot.start, c.impact, t), ny = 790 * (1 - Math.pow(u, 1.25)), after = t - c.impact, sq = evBump(t, c.impact, 0.28), sh = after > 0 ? shake(t, 20 * Math.exp(-after * 6), 24, 3) : [0, 0];
    const cam = { x: 540 + sh[0], y: ny - lerp(-70, -70, u) + sh[1] - 40 * ramp(t, c.impact, c.impact + 0.3), zoom: lerp(1.0, 1.06, u) - 0.1 * ramp(t, c.impact + 0.04, c.impact + 0.4, E.outCubic), rot: 0 };
    evOcean(cam, t); applyCam(cam); evAsia(t);
    const pk = (i) => { const d = Math.abs(i - 4), a = c.impact + 0.02 + 0.035 * d; return t < a ? 0 : E.outBack(clamp((t - a) / 0.22), 2.6); };
    evPeaks(540, -12, pk, { h: 1.12 });
    evIndia(540, ny + 10 - 16 * sq, t, { sx: 1 + 0.06 * sq, sy: 1 - 0.10 * sq, rot: 0.02 * Math.sin(t * 9) * (after < 0 ? 1 : 0), wake: after < 0 ? 1 : Math.max(0, 1 - after * 4) });
    if (after > 0) evPeaks(540, 26, (i) => 0.62 * pk(8 - i), { h: 0.8, step: 66 });
    // him at the bow
    const fly = ramp(t, c.impact + 0.02, c.cut_face + 0.05, E.outQuad), bob = after < 0 ? 5 * Math.sin(t * 15) : 0, hp = toScreen(cam, 540, ny + 46);
    const brace = ramp(t, c.india_end - 0.1, c.impact - 0.1);
    evHeroT(cam, t, {
      py: lerp(0, -260, clamp(fly * 4)), sx: 540 + 40 * fly, sy: hp[1] + bob - 300 * fly, rot: 0.5 * fly + 0.03 * Math.sin(t * 11), s: lerp(0.74, 1.5, fly), face: after > 0 ? { ...FACES.shock, mouthOpen: 1.1 } : lerpFace({ ...FACES.grin, lookY: -0.7 }, { ...FACES.nervous, lookY: -0.9 }, brace),
      armL: { e: [-120, lerp(-300, -400, after > 0 ? 1 : 0)], w: after > 0 ? [-200, -470 + 30 * Math.sin(t * 25)] : [lerp(-78, -190, brace), lerp(-232, -420, brace)] }, armR: { e: [120, lerp(-300, -400, after > 0 ? 1 : 0)], w: after > 0 ? [200, -470 - 30 * Math.sin(t * 25)] : [lerp(78, 190, brace), lerp(-232, -420, brace)] }, hand: brace > 0.5 ? 'spread' : 'open',
      hat: (c2) => evHelmet(c2, t),
    });
    evClouds(cam, t, 1.7, 0.5); screenSpace();
    shockLines(540, toScreen(cam, 540, 0)[1], 330, inv(c.impact, c.impact + 0.4, t), 18);
    // its name comes in with the land (never afloat on the sea): it rides the coast down to y 560 and waits there
    const ay = toScreen(cam, 250, -84)[1], asiaU = 0.6, at0 = shot.start + asiaU * (c.impact - shot.start);
    evTag('ASIA', 250, ay < 560 ? ay : Math.max(560, toScreen(cam, 540, -250)[1]), popK(t, at0, c.cut_face + 1, 0.12), '#B8FF8A', 84, 0.04);
    return { glow: 0.6, flash: 0.75 * Math.exp(-Math.max(0, after) * 22) * (after >= 0 ? 1 : 0) };
  }
  // he comes at us, past the new mountains, and hits the glass
  const u = ramp(t, c.cut_face, c.splat, (x) => x * x), d = t - c.splat, slide = d > 0 ? 130 * Math.pow(clamp(d / 0.95), 2) : 0, cam = { x: 540, y: 960, zoom: 1, rot: 0 }, jol = d > 0 ? 18 * evDamp(t, c.splat, 8, 9) : 0;
  evDaySky(t, 1300, { c1: '#2A6AE0', c2: '#8CC8FA', c3: '#FFE7C2' });
  applyCam({ x: 540, y: 960 + jol, zoom: 1.0 + 0.05 * u, rot: 0 });
  evPeaks(540, 1250, () => 1, { h: 2.1, step: 150 }); evPeaks(540, 1420, () => 1, { h: 1.6, step: 170 });
  ctx.fillStyle = '#FFB23E'; ctx.beginPath(); ctx.moveTo(-60, 1500); ctx.quadraticCurveTo(540, 1380, 1140, 1500); ctx.lineTo(1140, 2100); ctx.lineTo(-60, 2100); ctx.closePath(); ctx.fill();
  applyCam(cam);
  if (d > 0.05) paint(() => { const g = ctx.createLinearGradient(0, 640, 0, 640 + slide + 260); g.addColorStop(0, 'rgba(255,255,255,0.05)'); g.addColorStop(1, 'rgba(255,255,255,0.42)'); ctx.fillStyle = g; rrect(ctx, 350, 660, 380, slide + 240, 120); ctx.fill(); });
  const s = lerp(0.95, 4.1, u), sy0 = lerp(720, 830, u) + slide, flat = d >= 0 ? 1 : 0;
  evHeroT(cam, t, {
    py: -470, sx: lerp(600, 540, u), sy: sy0, rot: lerp(0.5, 0.06, u) + 0.02 * jol / 18, s: s * (1 + 0.05 * (d > 0 ? evDamp(t, c.splat, 8, 10) : 0)), face: flat ? { ...FACES.shock, cross: 0, pupil: 0.5, lookX: t > c.asia_end - 0.1 ? 0.8 * Math.sin((t - c.asia_end) * 9) : 0, lookY: 0.3, eyeOpen: 1.3, mouth: 'flat', mouthOpen: 0 } : { ...FACES.shock, mouthOpen: 1.2 },
    armL: { e: [-146, -372], w: [lerp(-168, -101, u), lerp(-486, -420, u)] }, armR: { e: [146, -372], w: [lerp(168, 101, u), lerp(-486, -420, u)] }, hand: 'spread', hat: (c2) => { evPressed(c2, flat ? Math.min(1, 0.75 + d * 5) : 0, t > c.asia_end - 0.16 ? Math.sin((t - c.asia_end + 0.16) * 11) : 0); evHelmet(c2, t); },
  });
  screenSpace(); shockLines(540, 830, 520, inv(c.splat, c.splat + 0.35, t), 18, '#FFFFFF', 7);
  return { glow: 0.6, zblur: 0.06 * Math.max(0, 1 - Math.max(0, t - c.cut_face) * 5), flash: d >= 0 ? 0.35 * Math.exp(-d * 24) : 0 };
};

// ---------------------------------------------------------------- 10. it's STILL crashing: asleep on his feet between the two, with a beard
SC.still = (lt, t, shot) => {
  const c = cu(), kr = evDamp(t, c.krrk, 10, 9), push = 16 * ramp(t, c.krrk, c.krrk + 0.07, E.outBack), cam = { x: 540 + 7 * kr, y: 960, zoom: 1 + 0.05 * ramp(t, shot.start, shot.end, E.inOutSine), rot: 0 };
  evDaySky(t, 1500, { c1: '#3B86E8', c2: '#A9DCF8', c3: '#FFF0CC' });
  applyCam(cam);
  for (let i = 0; i < 5; i++) evBand(1462 + i * 74 - 24 * Math.sin(i + 1), 1560 + i * 74, i + 1, { amp: 22 });
  evSlab(-1, 236 + push, 250, { ly: 790, size: 108, lx: 62 }); evSlab(1, 852, 250, { ly: 790, size: 108, lx: 60 });
  const s = 1.42, y = 1490, x = 544 + push * 0.5, lw = (252 + push - x) / s, rw = (836 - x) / s, wake = ramp(t, c.eye, c.eye + 0.08);
  const face = { ...FACES.calm, blink: 1, mouth: 'flat', mouthOpen: 0, browY: 0.2 - 0.3 * wake, browTilt: -0.4 * wake, shutL: 1, lookX: 0, lookY: 0 };
  face.blink = wake > 0.1 ? 0.25 * wake : 1; face.shutL = wake > 0.1 ? 1 : 0;
  evCobweb(ctx, 846, 560, 190, Math.PI * 0.62, Math.PI * 1.05); evCobweb(ctx, 244 + push, 640, 170, 0.0, Math.PI * 0.4);
  evHero(cam, t, {
    x, y, s, face, headRot: lerp(0.16 + 0.02 * Math.sin(t * 2.6), 0, wake) + 0.05 * kr, armL: { e: [-142, -352 + 10 * kr], w: [lw + 14, -392] }, armR: { e: [142, -352 - 10 * kr], w: [rw - 14, -392] }, hand: 'spread',
    legL: { a: 0.16, b: 0 }, legR: { a: 0.16, b: 0 }, pal: EV_PAL, hat: (c2) => { evBeard(c2, t, 200); evHelmet(c2, t); },
  });
  evCobweb(ctx, 560, 1010, 120, -0.15, 1.1); evSpider(ctx, 700, 920, 1066 + 16 * Math.sin(t * loopW(2.2)) - 60 * ramp(t, c.krrk, c.krrk + 0.1, E.outBack), t, 1.1);
  for (let i = 0; i < 18; i++) { const q = EVG.specks[i + 30], d = t - c.krrk - 0.1 * q[0]; if (d > 0 && d < 0.8) { const xx = (i % 2 ? 846 - 60 * q[1] : 250 + 60 * q[1]); paint(() => circle(ctx, xx, 330 + 500 * q[2] + 900 * d * d, 9 * q[3] + 4, i % 2 ? EV_ASI.dk : EV_IND.dk)); } }
  return { glow: 0.55 };
};

// ---------------------------------------------------------------- 11. as fast as your fingernails grow: a race on a ruler, a tie
SC.nails = (lt, t, shot) => {
  const c = cu(), k = clamp(ramp(t, c.race, c.tie, (x) => x)), L = k * 4 * EVR.cm, cam = { x: 540, y: 960, zoom: 1 + 0.03 * k, rot: 0 }, done = t >= c.tie;
  evDaySky(t, 1500, { c1: '#14A0B8', c2: '#63D4CB', c3: '#E9F7C4' });
  applyCam(cam);
  // him, watching his own nail
  const hx = 250, up = 1;
  evHero(cam, t, { x: hx, y: 640 + 470 * 1.35, s: 1.35, face: done ? { ...FACES.startled, lookX: 1.1, lookY: 0.9 } : lerpFace({ ...FACES.calm, lookX: 0.4, lookY: 1 }, { ...FACES.worried, lookX: 1.1, lookY: 1, mouthOpen: 0.4 }, k), headRot: 0.05 + 0.08 * k, armL: { e: [-120, -270], w: [-110, -170] }, armR: { e: [120, -270], w: [110, -170] }, hat: null });
  // INDIA below the ruler
  const face = EVR.x0 + 24 + L;
  ctx.fillStyle = '#1BB5C9'; ctx.fillRect(-100, 1010, 1300, 1100);
  paint(() => { for (let i = 0; i < 26; i++) { const q = EVG.specks[i], xx = 1180 * q[0], yy = 1040 + 620 * q[1]; line(ctx, xx - 30, yy, xx + 34, yy, 6, 'rgba(255,255,255,0.45)'); } });
  ctx.save(); evSlab(-1, face, 1066, { label: false }); ctx.restore();
  paint(() => { ctx.globalAlpha = clamp((face - 250) / 50); ctx.font = '400 92px Anton'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = '#7A3A0C'; ctx.strokeText('INDIA', face - 40, 1152); ctx.fillStyle = '#FFFFFF'; ctx.fillText('INDIA', face - 40, 1152); ctx.globalAlpha = 1; });
  evRuler(60, EVR.y, 960, 134);
  evFinger(EVR.y - 84, L, t);
  const sn = inv(c.your - 0.1, c.grow + 0.1, t); if (sn > 0 && sn < 1) evSnail(ctx, lerp(-120, 1220, sn), EVR.y + 6, 0.95, t, { back: sn > 0.55 });
  if (done) { const z = E.outBack(clamp((t - c.tie) / 0.16), 2); const fx = EVR.x0 + 4 * EVR.cm + 24; line(ctx, fx, EVR.y + 130, fx, EVR.y - 250 * z, 12, '#20263F'); paint(() => { for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { ctx.fillStyle = (i + j) % 2 ? '#20263F' : '#FFFFFF'; ctx.fillRect(fx + 6 + i * 30 * z, EVR.y - 250 * z + j * 30, 30 * z + 1, 31); } }); }
  const M = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  evCalendar(760, 585, 1.02 + (done ? 0.12 * evBump(t, c.tie, 0.25) : 0.03 * Math.abs(Math.sin(k * 12 * Math.PI))), popK(t, shot.start - 0.1, shot.end + 1, 0.1), done ? '1 YEAR' : M[Math.min(11, Math.floor(k * 12))], done);
  return { glow: 0.5 };
};

// ---------------------------------------------------------------- 12. the sea floor has nowhere to go ... but UP
SC.up = (lt, t, shot) => {
  const c = cu(), cam0 = { x: 540, y: 960, zoom: 1, rot: 0 };
  if (t < c.cut_btn) {
    const k = 0.30 * ramp(t, c.push, c.nowhere - 0.05, (x) => x) + 0.26 * ramp(t, c.nowhere - 0.05, c.nowhere + 0.06, E.outCubic) + 0.10 * ramp(t, c.nowhere + 0.06, c.jam - 0.07, (x) => x) + 0.34 * ramp(t, c.jam - 0.07, c.jam + 0.02, (x) => x * x), jam = evDamp(t, c.jam, 9, 9) + 0.8 * evDamp(t, c.nowhere + 0.02, 11, 9), gap = lerp(624, 372, k) + 6 * jam, o = { gap, A: 150 * k * k, w: 190, top: 690, wr: 1.5 * k, sea: 1 };
    const cam = { x: 540 + 8 * jam, y: 960, zoom: 1.0 + 0.12 * ramp(t, shot.start, c.cut_btn, E.inOutSine), rot: 0 };
    evDaySky(t, 900); evSqueeze(cam, t, o);
    const by = evFoldY(540, 2, o) + 62, s = 0.92, lk = t < c.nowhere ? -1 : t < c.go - 0.06 ? 1 : 0;
    evChair(ctx, 540, by, s); evBug(ctx, 540, by - 4, s * 0.94, t, { stone: 1, shades: ramp(t, c.floor3, c.floor3 + 0.1, E.outBack), look: [lk, 0.1], sx: 1 - 0.05 * Math.max(0, jam), blink: lk === 0 ? 0.45 : 0 });
    evSlab(-1, 540 - gap / 2, 560, { ly: 850, size: 112, lx: 66 }); evSlab(1, 540 + gap / 2, 560, { ly: 850, size: 112, lx: 66 });
    evHero(cam, t, { x: 540 - gap / 2 - 128, y: 548, s: 0.36, face: { ...FACES.nervous, lookX: 1, lookY: 0.4 }, hat: (c2) => evHelmet(c2, t), armL: { e: [-120, -300], w: [-80, -230] }, armR: { e: [120, -300], w: [80, -230] } });
    screenSpace(); splashDrops(540, toScreen(cam, 540, 600)[1], c.jam, t, 34, 4, 0.8);
    return { glow: 0.5 };
  }
  if (t < c.cut_up) {
    const d = t - c.cut_btn, cam = { x: 540, y: 960, zoom: 1.06 - 0.06 * ramp(t, c.cut_btn, c.press), rot: 0 }, pr = ramp(t, c.press - 0.06, c.press), lit = t >= c.press ? 1 : 0;
    applyCam(cam); for (let i = 0; i < 11; i++) evBand(-120 + i * 210, 190 + i * 210, i, { amp: 16 });
    evPanel(590, 800, 1.06, lit, pr);
    const tip = [lerp(250, 570, E.outCubic(clamp(d / 0.19))), lerp(1230, 744 + 16 * pr, E.outCubic(clamp(d / 0.19)))];
    actor(() => { poly(ctx, [[-60, 1240], [lerp(120, 330, clamp(d / 0.19)), 1120], tip], 62, EV_STONE.leg); circle(ctx, tip[0], tip[1], 40, EV_STONE.base); });
    paint(() => poly(ctx, [[60, 1196], [120, 1172], [104, 1150]], 6, rgba('#6E4518', 0.8)));
    shockLines(590, 668, 150, inv(c.press, c.press + 0.22, t), 12, '#FFE36A', 4);
    return { glow: 0.8 };
  }
  // the floor between them shoots up, and the bug with it
  const k = t < c.shoot - 0.1 ? 0 : snapRamp(t, c.shoot - 0.05, c.shoot + 0.26, { pre: 0.12, ant: 0.05, over: 1.2 }), o = { gap: 372, A: 150 + 1180 * k, w: lerp(190, 176, k), top: 1150, wr: 1.5 - k, sea: 1 - 0.6 * clamp(k) };
  const cy = lerp(1120, 560, clamp(k)), sh = shake(t, 12 * clamp(k), 24, 6), cam = { x: 540 + sh[0], y: cy + sh[1], zoom: 0.94, rot: 0 }, tipY = evFoldY(540, 0, o);
  evDaySky(t, 1500, { c1: '#1C6FE0', c2: '#6FC2F6' }); evSqueeze(cam, t, o);
  if (k > 0.3) paint(() => { const q = clamp((k - 0.3) / 0.5); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); const yy = (x) => evFoldY(x, 0, o); ctx.moveTo(540 - 96 * q, yy(540 - 96 * q)); for (let x = 540 - 96 * q; x <= 540 + 96 * q; x += 8) ctx.lineTo(x, yy(x) - 4); for (let i = 6; i >= 0; i--) ctx.lineTo(540 - 96 * q + i * 32 * q, yy(540 - 96 * q + i * 32 * q) + (i % 2 ? 130 : 60) * q); ctx.closePath(); ctx.fill(); });
  evSlab(-1, 540 - 186, 1020, { ly: 1560 }); evSlab(1, 540 + 186, 1020, { ly: 1560 });
  for (const sd of [-1, 1]) evPeaks(540 + sd * 400, 1010, (i) => 0.9 * clamp((k - 0.15) * 2) * (i % 2 ? 0.8 : 1), { n: 5, step: 84, h: 0.9 });
  evChair(ctx, 540, tipY - 196 * 0.74, 0.74); evBug(ctx, 540, tipY - 200 * 0.74, 0.7, t, { stone: 1, toast: clamp(k), sy: 1 - 0.12 * clamp(k) * (1 - clamp((t - c.shoot - 0.2) * 4)) });
  screenSpace(); splashDrops(540, toScreen(cam, 540, 1050)[1], c.shoot, t, 46, 9, 1.1);
  paint(() => { for (let i = 0; i < 12; i++) { const q = EVG.specks[i + 90], x = 120 + 840 * q[0], y = ((q[1] * 2200 + t * 5200) % 2200) - 200; if (k > 0.1) line(ctx, x, y, x, y + 190, 7, 'rgba(255,255,255,0.45)'); } });
  return { glow: 0.6, blur: t > c.shoot && t < c.shoot + 0.16 ? [0, 46] : undefined };
};

// ---------------------------------------------------------------- 13. the ride: muzak, metres, and him, climbing the hard way
function evRideU(t) {                                  // the car's height 0..1: it slows down to pass him
  const c = cu(), a = c.ride, b = c.ding, p0 = c.pass - 0.1, p1 = c.pass_end;
  if (t <= p0) return lerp(0, 0.47, E.inQuad(inv(a - 0.12, p0, t)) * 0.6 + 0.4 * inv(a - 0.12, p0, t));
  if (t <= p1) return lerp(0.47, 0.60, inv(p0, p1, t));
  return lerp(0.60, 1, E.outSine(inv(p1, b - 0.02, t)));
}
SC.ride = (lt, t, shot) => {
  const c = cu(), u = evRideU(t), cy = -EVH * u, cam = { x: 540, y: cy - 170, zoom: 1, rot: 0 }, S = 1.42, X = 742;
  evRideSky(t, u);
  for (const [p, n, seed] of [[0.35, 9, 0], [0.6, 8, 20]]) { screenSpace(); paint(() => { for (let i = 0; i < n; i++) { const q = EVG.specks[i + 170 + seed], y = (((q[0] * 2600 - cy * p) % 2600) + 2600) % 2600 - 300, x = 480 + 700 * q[1]; evCloud(ctx, x, y, (0.75 + p) * (0.8 + 0.5 * q[2]), 1, { shade: '#BFDCF8' }); } }); }
  evCliff(cam, t); evRails(cam, X, 250);
  if (cam.y + 960 > 0) { ctx.fillStyle = '#27B3D8'; ctx.fillRect(-100, 20, 1300, 1400); paint(() => { for (let i = 0; i < 5; i++) { ctx.beginPath(); for (let x = -50; x <= 1130; x += 30) (x === -50 ? ctx.moveTo(x, 20 + i * 70) : ctx.lineTo(x, 20 + i * 70 + 10 * Math.sin(x * 0.03 + t * 6 + i))); ctx.lineWidth = i ? 7 : 16; ctx.strokeStyle = i ? 'rgba(255,255,255,0.4)' : '#FFFFFF'; ctx.stroke(); } }); }
  // him on the cliff: two ice axes and a very long way to go
  const hy = -EVH * 0.535 + 90 - 60 * inv(c.pass - 0.8, c.pass_end, t), st = Math.sin(t * 9), near = ramp(t, c.pass - 0.12, c.pass + 0.08), hx = 285;
  if (Math.abs(hy - cam.y) < 1500) {
    const carY = cy - 230, dir = clamp((carY - (hy - 470)) / 420, -1, 1);
    evHero(cam, t, {
      x: hx, y: hy + 5 * st, s: 1.12, face: lerpFace({ ...FACES.nervous, lookX: 0.2, lookY: -0.8 }, { ...FACES.annoyed, blink: 0.15, lookX: 1.2, lookY: dir, browTilt: -0.4, mouth: 'flat' }, near), headRot: 0.10 * near + 0.1 * dir * near,
      armL: { e: [-120, -455 + 10 * st], w: [-104, -560 + 14 * st] }, armR: { e: [124, -455 - 10 * st], w: [96, -566 - 14 * st] }, legL: { a: 0.34, b: -0.55 }, legR: { a: 0.22, b: -0.2 },
      hat: (c2) => evBeanie(c2, t), post: (lc, r, s2) => { evMitts(lc, r, s2); for (const k of ['L', 'R']) { const w = r['wr' + k], x = s2.x + w[0] * s2.s, y = s2.y + w[1] * s2.s - 18; line(lc, x, y + 34, x - 6, y - 92, 13, '#8A5A2E'); poly(lc, [[x - 58, y - 72], [x - 6, y - 98], [x + 34, y - 88]], 12, '#C9D4E6'); } },
    });
    sweatDrop(ctx, hx + 88, hy - 590 + 30 * ((t * 1.6) % 1), 1.3, 1);
  }
  const toast = popK(t, c.pass + 0.12, c.pass_end - 0.1, 0.12, 0.14);
  evLift(ctx, X, cy + 10, S, t, { open: 1, m: 8849 * u, bug: { stone: 1, toast, sip: t < c.pass - 0.1 || t > c.pass_end + 0.1 ? 1 : 0, look: [-1, 0], shades: 0.0 } });
  const v = (evRideU(t + 1 / 60) - evRideU(t - 1 / 60)) * 30 * EVH;      // px a second
  return { glow: 0.55, blur: Math.abs(v) > 1500 ? [0, Math.min(26, Math.abs(v) / 110)] : undefined };
};

// ---------------------------------------------------------------- 14. DING: the top; its drink freezes
SC.ding = (lt, t, shot) => {
  const c = cu(), cam = { x: 540, y: 822, zoom: 1.0 + 0.05 * ramp(t, shot.start, shot.end), rot: 0 }, op = ramp(t, c.open, c.open + 0.12, E.outCubic), fr = ramp(t, c.freeze, c.freeze + 0.08);
  evSky(cam, t, { dy: 420, sun: [130, 520], noRays: true }); applyCam(cam);
  ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(-60, 2000); ctx.lineTo(-60, 900); ctx.quadraticCurveTo(80, 560, 330, 470); ctx.quadraticCurveTo(560, 380, 800, 470); ctx.quadraticCurveTo(1040, 600, 1160, 900); ctx.lineTo(1160, 2000); ctx.closePath(); ctx.fill();
  evLift(ctx, 540, 1250, 1.9, t, { open: op, m: 8849, up: 0, bug: { stone: 1, frozen: fr, sip: 0, sx: 1 + 0.012 * Math.sin(t * 90) * fr, shades: 0.5 * fr, look: [0.9, 0.2] } });
  softDot(gctx, 540, 420, 260, '#FFE36A', 0.6 * Math.exp(-Math.max(0, t - c.ding) * 6) * (t >= c.ding ? 1 : 0));
  screenSpace(); paint(() => { for (let i = 0; i < 46; i++) { const q = EVG.specks[i], x = ((q[0] * 1500 - t * 1500 * (0.6 + q[2])) % 1500 + 1500) % 1500 - 200, y = 300 + 1200 * q[1] + 60 * Math.sin(t * 8 + i); if (op > 0.2) line(ctx, x, y, x + 46, y - 8, 7 + 6 * q[3], 'rgba(255,255,255,0.95)'); } });
  return { glow: 0.7 };
};

// ---------------------------------------------------------------- 15. he plants his 1ST! flag
function evFlag1(x, y, h, k, t) {
  if (k <= 0.01) return;
  line(ctx, x, y, x, y - h, 15, '#8A5A2E');
  const f = (u) => 16 * Math.sin(u * 5 - t * 13) * u;
  ctx.fillStyle = '#FF2E4C'; ctx.beginPath(); ctx.moveTo(x, y - h); for (let i = 0; i <= 10; i++) ctx.lineTo(x + 25 * i * k, y - h + f(i / 10)); for (let i = 10; i >= 0; i--) ctx.lineTo(x + 25 * i * k, y - h + 158 + f(i / 10)); ctx.closePath(); ctx.fill();
  paint(() => { ctx.save(); ctx.translate(x + 122 * k, y - h + 82 + f(0.5)); ctx.rotate(0.05 * Math.sin(t * 13 - 2)); ctx.scale(k, 1); ctx.font = '400 124px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#FFFFFF'; ctx.fillText('1ST!', 0, 0); ctx.restore(); });
  circle(ctx, x, y - h - 6, 13, '#FFD447');
}
// his own party popper, one beat too early: two bursts from the bottom corners that hang in the air (screen space)
function evConfetti(t, t0, o = {}) {
  const d = t - t0; if (d <= 0 || d > 3) return;
  const k = o.k || 1, cols = ['#FF3B5C', '#FFD23F', '#2FA8FF', '#46D97B', '#FF7AC8', '#FFFFFF'], dr = (1 - Math.exp(-2.6 * d)) / 2.6;
  screenSpace(); paint(() => {
    for (let i = 0; i < (o.n || 64); i++) {
      const q = EVG.specks[(i * 7 + 11) % 250], L = i % 2 ? 1 : -1, x = 540 - L * 600 * k + L * (620 + 1500 * q[0]) * k * dr + 26 * Math.sin(d * (3 + 3 * q[2]) + i), y = 1180 - (1500 + 1900 * q[1]) * k * dr + (190 + 130 * q[3]) * k * d;
      ctx.save(); ctx.translate(x, y); ctx.rotate(q[2] * 6 + d * (2 + 5 * q[3]) * L); ctx.scale(1, 0.25 + 0.75 * Math.abs(Math.cos(d * (5 + 6 * q[0]) + i)));
      ctx.fillStyle = cols[i % 6]; ctx.globalAlpha = clamp((3 - d) * 2); const s = (15 + 12 * q[2]) * k; ctx.fillRect(-s, -s * 0.55, 2 * s, 1.1 * s); ctx.restore();
    }
  });
}
SC.first = (lt, t, shot) => {
  const c = cu(), cam = { x: lerp(610, 584, ramp(t, shot.start, shot.end, E.inOutSine)), y: lerp(930, 905, ramp(t, c.reached, shot.end, E.inOutSine)), zoom: lerp(0.94, 1.02, ramp(t, shot.start, shot.end, E.inOutSine)) + 0.09 * ramp(t, c.pose, c.pose + 0.2, E.outBack) + 0.04 * evBump(t, c.party, 0.24), rot: 0 };
  evSummitBack(cam, t, { sign: 'flags', signY: 690, sun: [112, 470], dy: 190 });
  const pl = ramp(t, c.plant - 0.16, c.plant, E.inQuad), pz = snapRamp(t, c.pose, c.pose + 0.2, { over: 2 }), hit = evDamp(t, c.plant, 8, 10);
  evSunbather(ctx, 830, evChairY(830, 0.74) - 4 * Math.max(0, hit), 0.74, t, { stone: 1, sip: popK(t, c.first - 0.1, shot.end + 1, 0.12) });
  const x = 330, s = 1.28, y = evRidgeY(330) + 16, fx = 478, fy = evRidgeY(478) + 24 - 190 * (1 - pl), gr = (wx, wy) => [(wx - x) / s, (wy - y) / s];
  const hold = gr(fx, fy - 330), face = pz > 0.3 ? { ...FACES.grin, blink: 1, browY: 0.9, mouthOpen: 1.15 } : { ...FACES.shock, mouth: 'grin', mouthOpen: 1, browY: 1.1, eyeOpen: 1.2, pupil: 0.9 };
  evFlag1(fx, fy, 640, ramp(t, shot.start, shot.start + 0.1), t);
  const hipL = armMix({ e: [-120, -270], w: gr(fx - 10, fy - 250) }, { e: [-156, -262], w: [-84, -206] }, pz);
  evHero(cam, t, { x, y: y + 6 * Math.max(0, hit), s, face, headRot: -0.10 * pz, headDY: -6 * pz, lean: -0.05 * pz, armL: hipL, armR: { e: [124, -300], w: hold }, legL: { a: 0.10 + 0.10 * pz, b: 0 }, legR: { a: 0.10 + 0.10 * pz, b: 0 }, hat: (c2) => evBeanie(c2, t), post: evMitts });
  evRidge(cam, t);
  evPuff(fx, evRidgeY(478), t, c.plant, 14, 110);
  if (pz > 0.4) { screenSpace(); const p = toScreen(cam, x + 70, y - 560 * s); const g = popK(t, c.pose + 0.16, c.pose + 0.62, 0.08, 0.16); if (g > 0) { for (const a of [0, Math.PI / 2]) line(ctx, p[0] - Math.cos(a) * 46 * g, p[1] - Math.sin(a) * 46 * g, p[0] + Math.cos(a) * 46 * g, p[1] + Math.sin(a) * 46 * g, 9, '#FFFFFF'); softDot(gctx, p[0], p[1], 110, '#FFFFFF', 0.7 * g); } }
  evConfetti(t, c.party);
  return { glow: 0.8 };
};

// ---------------------------------------------------------------- 16. a slurp; his eyes slide over; the winner
SC.bug = (lt, t, shot) => {
  const c = cu();
  if (t < c.cut_bug) {
    const cam = { x: 540, y: 960, zoom: 1 + 0.06 * ramp(t, c.slurp, c.cut_bug, E.inOutSine), rot: 0 };
    evSummitBack(cam, t, { sun: [96, 500], sign: false, dy: 120 });
    const sl = ramp(t, c.slurp + 0.02, c.slurp + 0.1), ey = ramp(t, c.slide, c.slide + 0.12, E.inOutCubic), tw = evBump(t, c.slurp + 0.04, 0.16);
    const face = { ...lerpFace({ ...FACES.grin, blink: 1, browY: 0.9, mouthOpen: 1.15 }, { ...FACES.grin, blink: 0, browY: 1.2, browTilt: 0.8, mouthOpen: 0.8, eyeOpen: 1.2, pupil: 0.75 }, sl), lookX: 1.35 * ey, lookY: 0.15 * ey };
    evConfetti(t, c.party, { k: 1.7, n: 34 });                     // behind him: nothing crosses his eyes
    evHero(cam, t, { x: 420, y: 830 + 470 * 2.75, s: 2.75, face, headRot: -0.05 + 0.05 * sl + 0.03 * tw, headDX: 2 * tw, hat: (c2) => evBeanie(c2, t), post: evMitts });
    const wk = popK(t, c.slurp, c.slide + 0.3, 0.1, 0.1); screenSpace(); if (wk > 0) bigWord('SLUUURP', 776, 560, 96, '#FFE36A', E.outBack(clamp(wk), 2), 0.12);
    return { glow: 0.75 };
  }
  const k = ramp(t, c.medal, c.medal + 0.12, E.outBack), cam = { x: 540, y: 960, zoom: 1 + 0.03 * inv(c.cut_bug, shot.end, t), rot: 0 };
  evSummitBack(cam, t, { sign: false, sun: [150, 520], dy: 60 });
  sunRays(540, 800, 0.0);
  const s = 2.15, x = 575, y = 985;
  evSolid((g) => { evParasol(g, x, y, s, t); evChair(g, x, y, s); evBug(g, x, y - 8, s * 0.94, t, {}); });
  evParasol(ctx, x, y, s, t); evChair(ctx, x, y, s); evBug(ctx, x, y - 8, s * 0.94, t, { stone: 1, medal: k, toast: snapRamp(t, c.medal + 0.06, c.medal + 0.2, { over: 2 }), sip: 0 });
  const pk = ramp(t, c.bug_end - 0.18, c.bug_end, E.outBack);
  if (pk > 0.01) evHeroT(cam, t, { py: -470, sx: lerp(-190, 66, pk), sy: 930, rot: 0.22, s: 2.0, face: { ...FACES.shock, lookX: 1.3, lookY: 0.2, mouthOpen: 1.2 }, noArms: true, hat: (c2) => evBeanie(c2, t) });
  screenSpace(); shockLines(540, 900, 470, inv(c.medal, c.medal + 0.34, t), 20, '#FFE36A', 8);
  return { glow: 0.8 };
};

// ---------------------------------------------------------------- 17. it took the elevator; he topples off the ledge
SC.lift = (lt, t, shot) => {
  const c = cu(), cam = { x: 540, y: lerp(905, 930, ramp(t, c.fall, shot.end)), zoom: 1.0, rot: 0 };
  evSummitBack(cam, t, { sign: 'flags', signY: 620, sun: [940, 470], dy: 170 });
  const X = 700, sh = ramp(t, c.shut, c.shut_end, E.inOutCubic), f = t - c.fall, fk = f > 0 ? clamp(f / 0.62) : 0, pt = ramp(t, shot.start - 0.1, shot.start + 0.12, E.outBack);
  // he stands behind the crest of the ridge: when he goes, he goes down behind it
  const x = 262, s = 1.3, y = evRidgeY(262) + 26;
  evHeroT(cam, t, {
    py: 0, sx: toScreen(cam, x, y)[0] - 120 * fk, sy: toScreen(cam, x, y)[1] + 760 * fk * fk, rot: -1.25 * Math.pow(fk, 1.3) - 0.05 * Math.sin(Math.min(1, Math.max(0, t - c.elev) * 7) * Math.PI), s, face: f > 0 ? { ...FACES.shock, lookX: 0.4, lookY: -0.2, mouthOpen: 1.2 } : { ...FACES.shock, mouthOpen: 0.75 + 0.3 * pt, lookX: 1.3, lookY: 0.1, eyeOpen: 1.3 },
    armL: f > 0 ? { e: [-140, -430], w: [-200, -520 + 40 * Math.sin(t * 26)] } : { e: [-118, -280], w: [-104, -190] }, armR: f > 0 ? { e: [140, -430], w: [190, -520 - 40 * Math.sin(t * 26)] } : { e: [140, lerp(-280, -352, pt)], w: [lerp(150, 222, pt), lerp(-200, -366, pt)] }, handR: 'open', hat: (c2) => evBeanie(c2, t), post: evMitts,
  });
  evLift(ctx, X, evRidgeY(X) + 22, 1.22, t, { open: 1 - sh, m: 8849, up: 0 });
  evRidge(cam, t);
  evSunbather(ctx, X, evChairY(X, 0.72) + 4, 0.72, t, { stone: 1, parasol: false, medal: 1, toast: 0, sip: popK(t, c.shut_end, shot.end + 1, 0.1) });
  evPuff(240, evRidgeY(240), t, c.fall + 0.34, 16, 120);
  return { glow: 0.7 };
};

// ---------------------------------------------------------------- the cover (cover.sh draws it; it is not in the film)
SC.cover = (lt, t, shot) => {
  const cam = { x: 540, y: 960, zoom: 1, rot: 0 };
  evSummitBack(cam, t, { sign: false });
  evLedgeHero(cam, t, { x: 310, face: { ...FACES.startled, lookX: 1.15, lookY: 0.15 }, rot: 0.1 });
  evRidge(cam, t);
  evMitten(ctx, 118, evRidgeY(118) + 6, 2.1); evMitten(ctx, 495, evRidgeY(495) + 4, 2.1, -1);
  evSunbather(ctx, 790, evChairY(790, 0.98), 0.98, t, { stone: 1, sip: 1 });
  screenSpace();
  bigWord('EVEREST', 540, 470, 250, '#FFFFFF', 1, -0.03); bigWord('= SEA FLOOR', 540, 1440, 190, '#5FF0FF', 1, -0.03);
  return { glow: 0.75, noCaptions: true };
};

function initScenes2() { initEV(); }
