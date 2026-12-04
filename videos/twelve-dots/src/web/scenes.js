// Can You See All 12 DOTS at Once? 👀 Short: the shots. Each SC.<id>(lt, t, shot) draws one frame (lt = seconds inside the shot,
// t = seconds in the video) and returns post options for main.js. Every beat comes from a cue: cu().name (timeline.json).
// The test card (td_world.js) sits above the seam in every split shot, exactly where it was on frame 0: the viewer's eyes
// never lose the dots. The world below the seam carries the story and the camera moves.
'use strict';

const cu = () => TLd.cues;

setLights({
  hook: LIGHTS.lanterns, goat: LIGHTS.lanterns, brain: LIGHTS.inside, look: LIGHTS.lanterns, sharp: LIGHTS.inside,
  blur: LIGHTS.inside, paint: LIGHTS.inside, payoff: LIGHTS.lanterns, thumb: LIGHTS.lanterns, thumbpov: LIGHTS.lanterns,
  button: LIGHTS.lanterns, cover: LIGHTS.lanterns,
});

// ---------------------------------------------------------------- cameras for the world below the seam
const CAMB = { x: 660, y: 860, zoom: 1.5, sy: 560 };          // his face, close (frame 0)
const CAMB_EYES = { x: 600, y: 800, zoom: 2.1, sy: 428 };      // his eyes and his counting finger
const CAMG = { x: 560, y: 930, zoom: 1.25, sy: 560 };          // the goat behind the counter
const CAMG_EYES = { x: 445, y: 850, zoom: 1.9, sy: 580 };      // the goat's shifty eyes
const camMix = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), zoom: lerp(a.zoom, b.zoom, k), sy: lerp(a.sy || 0, b.sy || 0, k), sx: lerp(a.sx || 0, b.sx || 0, k), rot: 0 });
const camPush = (c, k, dy = 0) => Object.assign({}, c, { zoom: c.zoom * (1 + k), sy: (c.sy || 0) + dy });

// the glow layer must stay off the card: whatever glows in the world behind it is wiped above the seam
function tdGlowOffCard() { gctx.setTransform(1, 0, 0, 1, 0, 0); gctx.clearRect(0, 0, W / 2, TD.seam / 2 + 2); }

// a face of his: looking up at the card, eyes on one dot or darting between them
function tdFaceUp(lx, o = {}) {
  return Object.assign({}, FACES.calm, { eyeOpen: 0.95, pupil: 0.95, lookX: lx, lookY: -1, browY: 0.55, browTilt: 0.5, mouth: 'flat', mouthOpen: 0.25 }, o);
}
// the guess in his thought bubble
function tdBubble(txt, k, x = 730, y = 1460, w = 230, h = 180) {
  if (k <= 0.01) return;
  thoughtBubble(x, y, w, h, k, x - w * 0.62, y - 10);
  screenSpace();
  const s = E.outBack(clamp(k), 1.6) * w / 230;
  paint(() => { ctx.save(); ctx.translate(x, y + 6); ctx.scale(s, s); ctx.font = '400 104px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#1A1430'; ctx.fillText(txt, 0, 0); ctx.restore(); });
}
// the hero below the seam, close, counting: frame 0 is lt = 0 of this
function tdCountScene(t, cam, o = {}) {
  tdLaneBack(cam, t);
  const hop = o.hop === undefined ? 0 : o.hop;
  const fx = [-14, 18, -6, 26][((hop % 4) + 4) % 4];
  const h = tdHero(cam, t, {
    face: o.face || tdFaceUp(o.lx === undefined ? -0.45 : o.lx), right: [92 + fx + 6 * Math.sin(t * tdW(39)), -238 - (o.raise || 0) * 30 + 12 * Math.sin(t * tdW(78))], handR: 'point',
    headRot: o.headRot || -0.04, headDY: -4,
  });
  applyCam(cam);
  tdCounter(ctx);
  return h;
}

// ---------------------------------------------------------------- the hook: the test, and him trying it (frame 0)
function tdHookFrame(t, lt, guess, gk, cam, o = {}) {
  tdCountScene(t, cam, o);
  if (o.small) tdBubble(guess, gk, 785, 1490, 170, 140); else tdBubble(guess, gk);
  tdGlowOffCard();
  tdPutCard(tdCard());
  tdRail(t);
}
const TD_GUESS = ['7', '4?', '9?!', '3??'];
function tdGuessAt(t) { const c = cu(); return t < c.g1 ? 0 : t < c.g2 ? 1 : t < c.g3 ? 2 : 3; }
SC.hook = (lt, t, shot) => {
  const c = cu(), gi = tdGuessAt(t), close = t >= c.cut_hook;
  const cam = close ? camPush(CAMB_EYES, 0.03 * inv(c.cut_hook, shot.end, t)) : camPush(CAMB, 0.025 * inv(0, c.cut_hook, t));
  const lx = [-0.45, 0.35, -0.1, 0.55][gi];
  tdHookFrame(t, lt, TD_GUESS[gi], 1 - 0.5 * popK(t, [c.g1, c.g2, c.g3][Math.max(0, gi - 1)] - 0.0, [c.g1, c.g2, c.g3][Math.max(0, gi - 1)] + 0.12) * (gi > 0 ? 1 : 0), cam,
    { lx, hop: gi, small: close, face: gi === 3 ? tdFaceUp(lx, { browTilt: 1.1, mouth: 'wavy', mouthOpen: 0.35 }) : undefined });
  return { grain: 0, capY: 1262 };
};

// ---------------------------------------------------------------- the goat: "Relax. The game's rigged..."
// the stall's sign, held up in the goat's hoof (world coords): k 0..1 pops it up
function tdGoatSign(t, k, gx = 520, gy = 1132, gs = 0.62) {
  if (k <= 0.01) return;
  const e = E.outBack(clamp(k), 1.8), cx = gx - 262 * gs, cy = gy - 360 * gs - (1 - e) * 220, w = 380 * gs, h = 230 * gs;
  const hoof = [gx - 112 * gs, gy - 70 * gs];
  actor(() => { line(ctx, hoof[0], hoof[1], cx + 20, cy + h / 2 - 6, 12, '#7A4A22'); });
  actor(() => { ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.05 + 0.03 * Math.sin(t * tdW(9)));
    rrect(ctx, -w / 2 - 8, -h / 2 - 8, w + 16, h + 16, 18); ctx.fillStyle = '#F2C14E'; ctx.fill();
    rrect(ctx, -w / 2, -h / 2, w, h, 14); ctx.fillStyle = '#C21F33'; ctx.fill(); ctx.restore(); });
  paint(() => { ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.05 + 0.03 * Math.sin(t * tdW(9)));
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '400 54px Anton'; ctx.fillStyle = '#FFFFFF'; ctx.fillText('SEE ALL 12?', 0, -h * 0.2);
    ctx.font = '400 46px Anton'; ctx.fillStyle = '#FFD447'; ctx.fillText('WIN!', -26, h * 0.26);
    tdBear(ctx, 52, h * 0.26 + 6, 0.13, t, {});
    ctx.restore(); });
  actor(() => { rrect(ctx, hoof[0] - 20, hoof[1] - 18, 40, 32, 10); ctx.fillStyle = GOAT.hoof; ctx.fill(); });
}
function tdGoatScene(t, cam, o = {}) {
  tdBoothBack(cam, t, o);
  applyCam(cam);
  // the bear on its hook (the prize), and the coin tin
  if (!o.noBear) tdBear(ctx, 800, 990 + (o.bearDY || 0), 0.42, t, { hang: 1, rot: 0.05 * Math.sin(t * tdW(3)) });
  actor(() => { rrect(ctx, 250, 1040, 120, 96, 14); ctx.fillStyle = '#3E6E8E'; ctx.fill(); ellipse(ctx, 310, 1040, 60, 14, '#22465E'); });
  paint(() => { ctx.font = '900 30px Montserrat'; ctx.textAlign = 'center'; ctx.fillStyle = '#FFE9A8'; ctx.fillText('$1', 310, 1100); });
  fpGoat(ctx, 520, 1132, 0.62, Object.assign({ t, mood: 'smug' }, o.goat || {}));
  applyCam(cam);
  if (o.sign) tdGoatSign(t, o.sign);
  tdCounter(ctx, 1130, 1262);
  if (o.coin) { const [cx, cy, k] = o.coin; paint(() => tdCoin(ctx, cx, cy, 26, 0, Math.cos(k * 9))); }
}
SC.goat = (lt, t, shot) => {
  const c = cu(), close = t >= c.cut_rigged;
  let cam = close ? camPush(CAMG_EYES, 0.04 * inv(c.cut_rigged, shot.end, t)) : camPush(CAMG, 0.05 * inv(shot.start, c.cut_rigged, t));
  // the coin: his coin slides across the counter into the tin on "Relax"
  const ck = ramp(t, c.relax - 0.84, c.relax - 0.24, E.inOutSine);
  const coin = ck < 1 ? [lerp(760, 330, ck), lerp(1180, 1070, ck) - 60 * Math.sin(Math.PI * ck), ck] : null;
  const shifty = close ? Math.sin((t - c.cut_rigged) * 7.5) : 0;
  const goat = { mood: 'smug', look: close ? [shifty, -0.2] : [lerp(0.6, -0.4, ck), -0.3], tilt: -0.05 + 0.04 * Math.sin(t * tdW(4)), hoofY: -8,
    tap: { shape: 'P', lift: ck > 0 && ck < 1 ? 0.6 * Math.sin(Math.PI * ck) : 0 } };
  const sign = ramp(t, c.relax + 0.25, c.relax + 0.6);
  if (sign > 0) goat.tap = { shape: 'P', lift: 1 };
  tdGoatScene(t, cam, { goat, coin, sign });
  if (close) { screenSpace(); sweatDrop(ctx, 760, 1330 + 30 * ramp(t, c.rigged + 0.2, c.rigged + 0.6), 1.1, popK(t, c.rigged + 0.15, shot.end + 1)); }
  tdGlowOffCard();
  tdPutCard(tdCard());
  tdRail(t);
  return { grain: 0, capY: 1262 };
};

// ---------------------------------------------------------------- the brain: "...by your own brain."
// the painter brain below the seam. o: {mood, look, roller: {x, y, h} (the roller up on the card), lamp: [x, y, r] (its headlamp
// beam on the card), push (a punch-in on its face), armR/armL targets (local), beret}
function tdBrainPanel(t, o = {}) {
  tdBrainRoom(t);
  screenSpace();
  const bx = o.x || 540, by = o.y || 1600, s = (o.s || 0.95) * (1 + (o.push || 0));
  const py = by - (o.push || 0) * 120;
  // the headlamp's beam, from its forehead up to the sharp spot on the card (drawn on the card later: see tdBrainOnCard)
  actor(() => erBrain(ctx, bx, py, s, t, { mood: o.mood || 'calm', look: o.look || [0, 0], armL: o.armL, armR: o.armR, still: o.still }));
  tdBeret(ctx, bx - 10 * s, py - 150 * s, s, -0.18);
  if (o.lamp) { paint(() => { circle(ctx, bx + 6 * s, py - 116 * s, 20 * s, '#FFE27A'); circle(ctx, bx + 6 * s, py - 116 * s, 12 * s, '#FFFFFF'); }); softDot(gctx, bx + 6 * s, py - 116 * s, 60 * s, '#FFE27A', 0.8); }
  if (o.pole) {   // the roller's pole from its hands up past the seam
    const [x0, y0, x1, y1] = o.pole;
    actor(() => { line(ctx, x0, y0, x1, y1, 16, '#8A5A2A'); line(ctx, x0, y0, x1, y1, 6, '#C08850'); });
  }
  return { bx, by: py, s };
}
// the parts of the brain's work that lie on the card: the lamp's beam and the roller
function tdBrainOnCard(t, o = {}) {
  screenSpace();
  if (o.beam) {
    const [x0, y0, x1, y1, r, k] = o.beam;
    if (k > 0.01) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, rgba('#FFE27A', 0.30 * k)); g.addColorStop(1, rgba('#FFE27A', 0.10 * k));
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0 - 14, y0); ctx.lineTo(x1 - r, y1); ctx.lineTo(x1 + r, y1); ctx.lineTo(x0 + 14, y0); ctx.closePath(); ctx.fill();
      ctx.restore();
      paint(() => { ctx.beginPath(); ctx.arc(x1, y1, r, 0, Math.PI * 2); ctx.lineWidth = 6; ctx.strokeStyle = rgba('#FFE27A', 0.95 * k); ctx.stroke(); });
    }
  }
  if (o.roller) { const [x, y, h] = o.roller; actor(() => tdRoller(ctx, x, y, h)); }
  if (o.pole) { const [x0, y0, x1, y1] = o.pole; actor(() => { line(ctx, x0, y0, x1, y1, 16, '#8A5A2A'); line(ctx, x0, y0, x1, y1, 6, '#C08850'); }); }
}
SC.brain = (lt, t, shot) => {
  const c = cu();
  const caught = ramp(t, c.brain - 0.04, c.brain + 0.1, E.outBack);
  const whistle = t < c.brain;
  tdBrainPanel(t, { mood: whistle ? 'calm' : 'wow', look: whistle ? [Math.sin(t * 6) * 0.9, -0.6] : [0, 0.2], push: 0.22 * caught,
    armR: [150, 30], armL: [-170, 60] });
  screenSpace();
  if (whistle) { paint(() => { for (let i = 0; i < 2; i++) { const u = ((t * 1.3 + i * 0.5) % 1); ctx.font = '900 54px Montserrat'; ctx.fillStyle = rgba('#FFD447', 1 - u); ctx.fillText('♪', 700 + 40 * u, 1420 - 120 * u); } }); }
  // the roller leans on its shoulder: the sleeve up by the seam, the handle down to its hand
  actor(() => { const e = tdRoller(ctx, 815, 1345, 225); line(ctx, 690, 1610, e[0], e[1], 20, '#8A5A2A'); line(ctx, 690, 1610, e[0], e[1], 8, '#C08850'); });
  paint(() => { circle(ctx, 702, 1586, 22, '#FFA9C0'); });
  tdTag('YOUR BRAIN', 250, 1480, '#FF86A6', ramp(t, c.brain - 0.02, c.brain + 0.2), 46, -0.06);
  shockLines(540, 1560, 230, inv(c.brain, c.brain + 0.35, t), 12, '#FFD447', 3);
  tdGlowOffCard();
  tdPutCard(tdCard());
  tdRail(t);
  return { grain: 0, capY: 1262 };
};

// ---------------------------------------------------------------- "Stare at one dot."
const TD_STARE = 5;   // row 1, column 1: x 426, y 748
SC.look = (lt, t, shot) => {
  const c = cu();
  const cam = camPush({ x: 560, y: 812, zoom: 2.7, sy: 500 }, 0.04 * lt / (shot.end - shot.start));
  tdLaneBack(cam, t);
  const settle = ramp(t, c.one, c.one + 0.3);
  tdHero(cam, t, { face: tdFaceUp(lerp(0.2, -0.35, settle), { eyeOpen: lerp(0.95, 0.78, settle), browY: 0.7, browTilt: 0.2, cross: 0 }), right: [92, -238], handR: 'point', headDY: -4 });
  applyCam(cam); tdCounter(ctx);
  tdGlowOffCard();
  tdPutCard(tdCard());
  tdRing(t, TD_STARE, ramp(t, c.one - 0.05, c.one + 0.25));
  tdRail(t);
  return { grain: 0, capY: 1262 };
};

// ---------------------------------------------------------------- "Only that spot is sharp." / "The rest is blur..."
const TD_SR = 96;   // the sharp spot's radius on the card: about 2 degrees at 30 cm on a phone (the fovea), 190 px across
function tdLampBeam(bp, k) { const [sx, sy] = TD_DOTS[TD_STARE]; return [bp.bx + 6 * bp.s, bp.by - 116 * bp.s, sx, sy, TD_SR, k]; }
SC.sharp = (lt, t, shot) => {
  const c = cu();
  const on = ramp(t, c.only - 0.1, c.only + 0.25, E.outBack);
  const bp = tdBrainPanel(t, { mood: 'squint', look: [-0.3, -1], lamp: true, armR: [170, -20], armL: [-150, 60], s: 0.9, push: 0.03 * lt });
  const bl = 0.8 * ramp(t, c.only, c.only + 0.9, E.inOutSine);
  tdGlowOffCard();
  tdPutCard(tdCard({ blur: bl, sharp: [...TD_DOTS[TD_STARE], TD_SR] }));
  tdBrainOnCard(t, { beam: tdLampBeam(bp, on) });
  tdRing(t, TD_STARE, 1, { r: 40 * (1 + 0.35 * Math.sin(Math.PI * inv(c.sharp - 0.04, c.sharp + 0.3, t))) });
  tdTag('SHARP', TD_DOTS[TD_STARE][0], TD_DOTS[TD_STARE][1] - 165, '#7FE9FF', ramp(t, c.sharp - 0.05, c.sharp + 0.2), 56);
  tdRail(t);
  return { grain: 0, capY: 1262 };
};
SC.blur = (lt, t, shot) => {
  const c = cu();
  const bp = tdBrainPanel(t, { mood: 'worried', look: [0.7, -1], lamp: true, armR: [190, -60], armL: [-200, -40], s: 1.42, y: 1470, push: 0.03 * lt });
  const bl = lerp(0.8, 1, ramp(t, c.rest, c.blurw + 0.3));
  tdGlowOffCard();
  tdPutCard(tdCard({ blur: bl, sharp: [...TD_DOTS[TD_STARE], TD_SR] }));
  tdBrainOnCard(t, { beam: tdLampBeam(bp, 1) });
  tdRing(t, TD_STARE, 1);
  tdTag('BLUR', 830, 600, '#C8A8FF', ramp(t, c.blurw - 0.05, c.blurw + 0.2), 48, 0.05);
  tdTag('BLUR', 250, 1020, '#C8A8FF', ramp(t, c.blurw + 0.12, c.blurw + 0.32), 48, -0.07);
  screenSpace(); paint(() => { ctx.font = '400 130px Anton'; ctx.textAlign = 'center'; ctx.fillStyle = '#FFD447'; ctx.globalAlpha = popK(t, c.blurw + 0.2, shot.end + 1); ctx.fillText('?', 820, 1400 - 20 * Math.sin(t * 5)); ctx.globalAlpha = 1; });
  tdRail(t);
  return { grain: 0, capY: 1262 };
};

// ---------------------------------------------------------------- "...so your brain fills it in with more grid."
// the roller's sweeps: row 0 left to right, row 1 right to left, row 2 left to right (fresh grid, no dots, behind it)
function tdSweeps(t) {
  const c = cu(), t0 = c.fills - 0.05, t3 = c.grid1_end - 0.05, rows = [];
  const seg = (t3 - t0) / 3;
  let head = null;
  for (let r = 0; r < 3; r++) {
    const k = ramp(t, t0 + r * seg, t0 + (r + 1) * seg, E.inOutSine);
    if (k <= 0) break;
    const y = TD.oy + r * TD.step * TD.d, ltr = r % 2 === 0;
    const xa = -60, xb = W + 60, xh = ltr ? lerp(xa, xb, k) : lerp(xb, xa, k);
    const ya = r === 0 ? -20 : y - 114, yb = r === 2 ? TD.seam + 20 : y + 114;
    rows.push(ltr ? [-80, ya, xh, yb] : [xh, ya, W + 80, yb]);
    if (k < 1) head = [xh, y];
  }
  return { rows, head };
}
SC.paint = (lt, t, shot) => {
  const c = cu(), close = t >= c.cut_paint;
  const sw = tdSweeps(t);
  const hx = sw.head ? sw.head[0] : 980, hy = sw.head ? sw.head[1] : 980;
  const bp = tdBrainPanel(t, { mood: 'grin', look: [clamp((hx - 540) / 400, -1, 1), -1], lamp: true, s: close ? 1.55 : 0.62, y: close ? 1480 : 1590,
    armR: [clamp((hx - 540) * 0.25, -150, 170), -90], armL: [clamp((hx - 540) * 0.25, -150, 170) - 60, -40], push: close ? 0.02 * (t - c.cut_paint) : 0 });
  tdGlowOffCard();
  tdPutCard(tdCard({ blur: 1, sharp: [...TD_DOTS[TD_STARE], TD_SR], paint: sw.rows }));
  tdBrainOnCard(t, { beam: tdLampBeam(bp, 1) });
  tdRing(t, TD_STARE, 1);
  if (sw.head) {
    const hand = [bp.bx + clamp((hx - 540) * 0.25, -150, 170) * bp.s, bp.by - 90 * bp.s];
    screenSpace();
    let e = null;
    actor(() => { e = tdRoller(ctx, hx, hy, 210); });
    actor(() => { line(ctx, hand[0], hand[1] + 30, e[0], e[1], 16, '#8A5A2A'); line(ctx, hand[0], hand[1] + 30, e[0], e[1], 6, '#C08850'); });
    paint(() => { const ux = e[0] - hand[0], uy = e[1] - hand[1] - 30, L = Math.hypot(ux, uy); for (const f of [0.05, 0.16]) circle(ctx, hand[0] + ux * f, hand[1] + 30 + uy * f, 22 * bp.s / 0.9, '#FFA9C0'); });
  }
  tdTag('MORE GRID', 690, 1080, '#FF9A3C', ramp(t, c.more - 0.05, c.more + 0.2), 46, 0.04);
  tdRail(t);
  return { grain: 0, capY: 1262 };
};

// ---------------------------------------------------------------- the payoff: "Lose the grid... and BAM. All twelve!"
// on "All twelve!" a ring pops round each dot in turn, like a count, and they stay to the end of the shot: all twelve, countable
function tdCountRings(t) {
  const c = cu(), t0 = c.bam + 0.42, t1 = c.all + 0.3;
  screenSpace();
  TD_DOTS.forEach(([x, y], i) => {
    const k = ramp(t, t0 + i * (t1 - t0) / 12, t0 + i * (t1 - t0) / 12 + 0.16, E.outBack);
    if (k <= 0.01) return;
    paint(() => { ctx.beginPath(); ctx.arc(x, y, 34 * k, 0, Math.PI * 2); ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(20,16,40,0.5)'; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, 34 * k, 0, Math.PI * 2); ctx.lineWidth = 6; ctx.strokeStyle = '#FFD447'; ctx.stroke(); });
  });
}
function tdBamPops(t) {
  const c = cu(), k = inv(c.bam, c.bam + 0.5, t);
  if (k <= 0 || k >= 1) return;
  screenSpace();
  paint(() => { for (const [x, y] of TD_DOTS) tdDot(ctx, x, y, lerp(2.4, 1, E.outCubic(k))); });
  for (const [x, y] of TD_DOTS) {
    paint(() => { ctx.beginPath(); ctx.arc(x, y, 14 + 70 * E.outCubic(k), 0, Math.PI * 2); ctx.lineWidth = 6 * (1 - k); ctx.strokeStyle = rgba('#FFD447', 1 - k); ctx.stroke(); });
  }
}
SC.payoff = (lt, t, shot) => {
  const c = cu(), after = t >= c.cut_bam;
  if (!after) {
    // he winds up with the bucket on "Lose", throws on "grid": the paint flies up out of the bottom panel onto the card
    const wind = ramp(t, c.lose - 0.1, c.lose + 0.35, E.inOutSine) - 0.9 * Math.sin(Math.PI * inv(c.lose - 0.06, c.lose + 0.22, t)), fling = snapRamp(t, c.throw - 0.08, c.throw + 0.12);
    const cam = camPush(CAMB, -0.08 + 0.05 * inv(shot.start, c.cut_bam, t), 40);
    tdLaneBack(cam, t);
    const wy = lerp(-262, -236, wind) - 230 * fling, bx = lerp(150, 40, fling);
    const h = tdHero(cam, t, {
      face: Object.assign({}, FACES.grin, { lookY: -1, lookX: 0, eyeOpen: lerp(0.9, 1.15, fling), browY: 0.9 }),
      right: [bx + 52, wy + 10], left: [bx - 52, wy + 24], handR: 'open', handL: 'open', lean: -0.03 * wind + 0.05 * fling,
      post: (lc) => tdBucket(lc, bx, wy + 40 - 100 * fling, 0.8, -0.12 * (1 - fling) + Math.PI * fling * 0.85, t < c.throw ? '#8A8A8A' : '#9AA6B8'),
    });
    applyCam(cam); tdCounter(ctx);
    const k = inv(c.hit, c.hit + 0.38, t);
    tdGlowOffCard();
    tdPutCard(tdCard({ grey: k > 0 ? (x) => tdSplashPath(x, k) : null }));
    screenSpace();
    tdGlob(ctx, [560, 1240], [560, 860], inv(c.throw, c.hit, t));
    if (k > 0 && k < 1) for (let i = 0; i < 10; i++) { const a = i * 0.63 + 0.4, d = 120 + 520 * E.outCubic(k); circle(ctx, 560 + d * Math.cos(a), 860 + d * Math.sin(a) * 0.9, 16 * (1 - k), '#8A8A8A'); }
    tdRail(t);
    return { grain: 0, capY: 1262 };
  }
  // after BAM: the card grey with all twelve; below it he hugs the bear, the goat gapes in front
  const cam = camPush(CAMB, -0.06 + 0.12 * ramp(t, c.twelve2 - 0.05, c.twelve2 + 0.25, E.outBack), 30);
  tdLaneBack(cam, t);
  const drop = ramp(t, c.bam, c.bam + 0.35, E.outBounce);
  tdHero(cam, t, {
    face: Object.assign({}, FACES.grin, { blink: 0.95, browY: 1.0 }), right: [62, -96], left: [-62, -96], handR: 'open', handL: 'open',
    post: (lc) => tdBear(lc, 0, lerp(-760, -70, drop), 0.6, t, { squash: drop < 1 ? 0 : 0.6 * popK(t, c.bam + 0.35, c.bam + 0.6), wave: 0 }),
  });
  applyCam(cam); tdCounter(ctx);
  // the goat, in front, gaping
  applyCam(cam);
  fpGoat(ctx, 765, 1150, 0.55, { t, mood: 'shock', look: [-0.8, -0.4], tilt: -0.1 });
  // confetti
  screenSpace();
  for (let i = 0; i < 26; i++) {
    const u = t - c.bam, x0 = 60 + hash(i * 3.3) * 960, y = TD.seam + 20 + ((u * (180 + 160 * hash(i))) % 720), rot = u * 6 + i;
    if (u > 0) paint(() => { ctx.save(); ctx.translate(x0 + 20 * Math.sin(u * 3 + i), y); ctx.rotate(rot); ctx.fillStyle = ['#FFD447', '#FF5A6E', '#7FE9FF', '#4DFFB4'][i % 4]; ctx.fillRect(-9, -5, 18, 10); ctx.restore(); });
  }
  tdGlowOffCard();
  tdPutCard(tdCard({ grey: (x) => tdSplashPath(x, 1) }));
  tdBamPops(t);
  tdCountRings(t);
  tdRail(t, { flash: 0.6 * popK(t, c.bam, c.bam + 0.8) });
  return { grain: 0, capY: 1262 };
};

// ---------------------------------------------------------------- "That sharp spot? About as wide as your thumb at arm's length."
const CAMT = { x: 540, y: 830, zoom: 1.42, rot: 0 };
SC.thumb = (lt, t, shot) => {
  const c = cu();
  const out = snapRamp(t, shot.start + 0.05, shot.start + 0.4);
  const cam = camPush(CAMT, 0.03 * lt / (shot.end - shot.start));
  tdLaneBack(cam, t);
  tdHero(cam, t, {
    dx: -105, face: Object.assign({}, FACES.calm, { lookX: 0.9, lookY: -0.1, eyeOpen: 0.6, squeeze: 0.35, browY: 0.4, browTilt: -0.4, mouth: 'flat', mouthOpen: 0.2 }),
    right: [lerp(140, 250, out), lerp(-150, -335, out)], handR: 'thumb', left: [-70, -150], handL: 'open', headRot: 0.06,
    post: (lc) => tdBear(lc, -80, -170, 0.5, t, { rot: -0.15 }),
  });
  applyCam(cam); tdCounter(ctx);
  actor(() => tdBucket(ctx, 760, 1112, 0.5, 1.45, '#8A8A8A', { empty: true }));
  paint(() => { for (const [x, y, r] of [[590, 1150, 0.3], [632, 1162, -0.4], [480, 1140, 0.1]]) { ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.45); tdCoin(ctx, 0, 0, 22, r); ctx.restore(); } });
  tdTag('ARM\'S LENGTH', 560, 600, '#FFD447', ramp(t, c.about - 0.05, c.about + 0.2), 46, -0.03);
  return { capY: 1330 };
};
// over his thumb: the world blurred, a thumb-wide circle sharp, the painter brain guessing the rest
SC.thumbpov = (lt, t, shot) => {
  const c = cu(), close = t >= c.cut_arm;
  const cam = { x: 640, y: 860, zoom: close ? 1.12 : 1.0, rot: 0 };
  const tx = 600, ty = close ? 1120 : 1170, ts = close ? 1.22 : 1.05;
  const nail = [tx + 50 * ts, ty - 200 * ts], r = 52 * ts;
  tdLaneBack(cam, t, { blurred: true });
  // the thumb-wide circle shows the lane crisp
  ctx.save(); screenSpace(); ctx.beginPath(); ctx.arc(nail[0], nail[1], r, 0, Math.PI * 2); ctx.clip();
  tdLaneBack(cam, t);
  ctx.restore();
  screenSpace();
  ctx.beginPath(); ctx.arc(nail[0], nail[1], r, 0, Math.PI * 2); ctx.lineWidth = 6; ctx.setLineDash([16, 12]); ctx.strokeStyle = '#7FE9FF'; ctx.stroke(); ctx.setLineDash([]);
  tdThumb(ctx, tx, ty, ts, -0.06);
  tdTag('SHARP', nail[0] + r + 120, nail[1] - 20, '#7FE9FF', ramp(t, c.thumb - 0.05, c.thumb + 0.2), 46, 0.04);
  // the painter brain, small, dabbing the blurred world
  const bx = 275, by = 1430, dab = Math.sin(t * 9);
  actor(() => erBrain(ctx, bx, by, 0.5, t, { mood: 'grin', look: [0.6, -0.6], armR: [180 + 30 * dab, -120 - 40 * dab], armL: [-160, 40] }));
  tdBeret(ctx, bx - 5, by - 76, 0.5, -0.18);
  actor(() => { line(ctx, bx + 90 + 15 * dab, by - 60 - 20 * dab, bx + 190 + 15 * dab, by - 180 - 20 * dab, 10, '#8A5A2A'); circle(ctx, bx + 196 + 15 * dab, by - 188 - 20 * dab, 14, '#FF86A6'); });
  tdTag('GUESSED', 345, 1570, '#FF86A6', ramp(t, c.arms - 0.05, c.arms + 0.2), 52, -0.05);
  return { capY: 1330, focus: nail };
};

// ---------------------------------------------------------------- "Now count them again." (back to frame 0)
SC.button = (lt, t, shot) => {
  const c = cu(), back = t >= c.cut_wipe;
  if (!back) {
    const wipe = lerp(-60, W + 80, ramp(t, c.now - 0.05, c.count + 0.3, E.inOutSine));
    tdGoatScene(t, camPush(CAMG, 0.04 * lt), { goat: { mood: 'smug', look: [0.9, -1], tilt: 0.06, tap: { shape: 'P', lift: 0.8 } } });
    tdGlowOffCard();
    tdPutCard(tdCard({ grey: (x) => tdSplashPath(x, 1), wipe }));
    // the squeegee: a rubber blade on a pole from the goat's hoof
    screenSpace();
    actor(() => { rrect(ctx, wipe - 16, 360, 32, 760, 10); ctx.fillStyle = '#2B2F3A'; ctx.fill(); rrect(ctx, wipe - 6, 380, 12, 720, 4); ctx.fillStyle = '#5ACB7A'; ctx.fill(); line(ctx, wipe, 1100, wipe * 0.5 + 300, 1420, 14, '#8A5A2A'); });
    tdRail(t);
    return { grain: 0, capY: 1262 };
  }
  // the last moments are frame 0: the same camera, his pose and the guess "7" coming back
  const k = ramp(t, c.cut_wipe, shot.end - 0.25, E.inOutSine);
  const cam = camPush(CAMB, 0.0);
  tdHookFrame(t, 0, '7', ramp(t, shot.end - 0.42, shot.end - 0.08, E.outCubic), cam, { lx: -0.45, hop: 0 });
  return { grain: 0, capY: 1262 };
};

// ---------------------------------------------------------------- the cover: the test with his face, and the dare
SC.cover = (lt, t, shot) => {
  tdHookFrame(0, 0, '3??', 1, CAMB, { lx: 0.55, hop: 3, face: tdFaceUp(0.55, { browTilt: 1.1, mouth: 'wavy', mouthOpen: 0.35 }) });
  bigWord('SEE ALL 12?', 540, 1080, 150, '#FFD447', 1, -0.03);
  return { grain: 0, noCaptions: true };
};

function initScenes2() { initTD(); }
