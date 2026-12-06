// "Can You Make Him Spin the OTHER Way?" Short: the shots. Each SC.<id>(lt, t, shot) draws one frame (lt = seconds inside
// the shot, t = seconds in the video) and returns post options for main.js. Every beat comes from a cue: cu().name.
// The place and its props: summit.js. The hiker: spin3d.js (a 3D model drawn as a true silhouette; reading A = orange,
// clockwise from above; reading B = cyan, the mirror reading from below).
'use strict';

const cu = () => TLd.cues;
const SP_A = '#FF9A3C', SP_B = '#5FE0FF';
const D2R = Math.PI / 180;

setLights({
  hook: LIGHTS.sunset, eyes: LIGHTS.sunset, stuck: LIGHTS.sunset, twist: LIGHTS.sunset, both: LIGHTS.sunset, picked: LIGHTS.sunset,
  nofront: LIGHTS.sunset, face: LIGHTS.sunset, this: LIGHTS.sunset, back: flipLight(LIGHTS.sunset), that: flipLight(LIGHTS.sunset),
  same: LIGHTS.sunset, bet: LIGHTS.sunset, down: LIGHTS.day, quiz: LIGHTS.sunset, myth: LIGHTS.sunset, under: LIGHTS.sunset,
  under2: flipLight(LIGHTS.sunset), loop: LIGHTS.sunset,
});

// ---------------------------------------------------------------- frame 0's view (the loop comes back to it exactly)
const SP_V0 = { x: 505, y: 1480, s: 335, el: SP_EL0 };   // the swinging foot stays inside x 150-860 (the key zone)
function spHookV(k) { return { ...SP_V0, s: SP_V0.s + 12 * k }; }

// black occluders in the glow layer, so the sun's bloom does not shine through him or his spire
function spOcclude(V, t, mir) {
  const f = { x: V.x, y: V.y, s: V.s, th: spTheta(t), el: V.el, mir: !!mir, col: 0, silCol: '#000000' };
  gctx.save(); spDraw(gctx, f);
  gctx.fillStyle = '#000'; gctx.beginPath(); gctx.moveTo(V.x - 0.34 * V.s, V.y); gctx.lineTo(V.x + 0.34 * V.s, V.y);
  gctx.lineTo(V.x + 1.2 * V.s, V.y + 6 * V.s); gctx.lineTo(V.x - 1.3 * V.s, V.y + 6 * V.s); gctx.closePath(); gctx.fill();
  gctx.restore();
}
// the ring round the swinging foot (DEMO: the part to watch), screen space
function spFootRing(V, t, k, bad = 0) {
  if (k <= 0.01) return;
  const f = { x: V.x, y: V.y, s: V.s, th: spTheta(t), el: V.el, mir: false };
  const p = spScr(f, [-1.02, 1.0, -0.14]), R = Math.max(52, V.s * 0.17) * k, col = bad > 0.5 ? '#FF3B5C' : '#37E6FF';
  screenSpace();
  const seg = (Math.PI * 2 * R) / 10, off = -t * seg * 2.2;
  paint(() => { ctx.beginPath(); ctx.arc(p[0], p[1], R, 0, Math.PI * 2); ctx.setLineDash([seg * 0.66, seg * 0.34]); ctx.lineDashOffset = off; ctx.lineCap = 'butt'; ctx.lineWidth = 20; ctx.strokeStyle = 'rgba(8,12,40,0.8)'; ctx.stroke(); ctx.setLineDash([]); });
  for (const [c, w, a] of [[ctx, 12, 1], [gctx, 20, 0.5]]) { c.save(); c.beginPath(); c.arc(p[0], p[1], R, 0, Math.PI * 2); c.setLineDash([seg * 0.66, seg * 0.34]); c.lineDashOffset = off; c.lineCap = 'butt'; c.lineWidth = w; c.strokeStyle = rgba(col, a); c.stroke(); c.restore(); }
}
function spDare(k) {
  if (k <= 0.01) return;
  screenSpace();
  bigWord('FLIP', 540, 512, 176, '#FFD447', k, -0.03);
  bigWord('HIS SPIN', 540, 652, 132, '#FFFFFF', k, -0.03);
}
function spHeadFocus(r) { return [r.head[0], r.head[1]]; }
// a phase offset for one shot: at time tt his face (reading A) or his backpack (reading B) is square to the camera.
// The silhouette shots keep the Short's own phase (frame 0 and the loop); a coloured shot is a new view, so its phase
// can be chosen for the line it shows ("See his face?", "See his back?").
function spFacePh(tt) { return -spTheta(tt); }

// ---------------------------------------------------------------- 1. DEMO: the illusion alone, the foot ringed, the dare
SC.hook = (lt, t, shot) => {
  const V = spHookV(E.inOutSine(clamp(lt / 1.75)));
  const r = smScene(V, t, { flags: true });
  spFootRing(V, t, 1);
  spDare(1);
  return { capY: 1575, focus: spHeadFocus(r) };
};

// ---------------------------------------------------------------- 2. MS, low: the spire opens up; the goat watches
function spGoatLook(t, V, gx, gy) {
  // the goat's pupil follows his swinging foot
  const f = { x: V.x, y: V.y, s: V.s, th: spTheta(t), el: V.el, mir: false };
  const p = spScr(f, [-1.02, 1.0, -0.14]);
  const dx = p[0] - gx, dy = p[1] - gy, d = Math.hypot(dx, dy) || 1;
  return [clamp(dx / d * 1.2, -1, 1), clamp(dy / d * 1.2, -1, 1)];
}
function smGoatEye(gx, gy, gs, h) {
  const r = (a, p) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
  const a = r(0.5 * h, [36, -72]), b = r(1.5 * h, [24, -10]);
  return [gx + (96 + a[0] + b[0]) * gs, gy + (-158 + a[1] + b[1]) * gs];
}
function spGoatRock(x, y, s) {
  ctx.fillStyle = SM.rock; ctx.beginPath();
  ctx.moveTo(x - 190 * s, y + 6); ctx.lineTo(x + 170 * s, y + 6); ctx.lineTo(x + 260 * s, H + 40); ctx.lineTo(x - 300 * s, H + 40); ctx.closePath(); ctx.fill();
}
SC.eyes = (lt, t, shot) => {
  const c = cu(), close = t >= c.cut_goat;
  const V = close ? { x: 735, y: 1080, s: 250, el: SP_EL0 } : { x: 690, y: 1150, s: 212, el: SP_EL0 };
  const gx = close ? 300 : 245, gy = close ? 1860 : 1700, gs = close ? 1.5 : 1.0;
  const r = smScene(V, t, { flagO: { x0: -40, y0: V.y - 2.6 * V.s } });
  screenSpace();
  spGoatRock(gx, gy, gs);
  const strain = close ? clamp((t - c.strain) / 0.2) : 0;
  smGoat(ctx, gx, gy, gs, t, { look: spGoatLook(t, V, gx + 130 * gs, gy - 238 * gs), head: -0.18 + 0.12 * Math.sin(spTheta(t)) - 0.1 * strain, squint: 0.35 * strain });
  if (close) { const e = smGoatEye(gx, gy, gs, -0.28); shockLines(e[0], e[1], 150, clamp((t - c.strain) / 0.45), 8, '#FFD447', 3); }
  return { capY: 1250, focus: spHeadFocus(r) };
};

// ---------------------------------------------------------------- 3. ECU: the goat's face, strained; he spins on, unflipped
SC.stuck = (lt, t, shot) => {
  const c = cu();
  const V = { x: 790, y: 770, s: 160, el: SP_EL0 };
  smScene(V, t, { flags: false, cairn: false, sun: { sunR: 95 } });
  screenSpace();
  const k = clamp((t - c.pop_stuck) / 0.12);
  const gs = 3.4, gx = 520 - 138 * gs + 6 * Math.sin(t * 61) * k, gy = 1250 + 254 * gs;
  smGoat(ctx, gx, gy, gs, t, { look: [0.75 - 0.9 * k, -0.7 + 0.5 * k], head: -0.3, squint: 0.15 + 0.55 * k });
  // its effort: little shake lines round its eye
  shockLines(520, 1250, 230, clamp((t - c.pop_stuck) / 0.5), 9, '#FFD447', 4);
  return { capY: 1575, focus: [520, 1250] };
};

// ---------------------------------------------------------------- 4. CU, 3/4: the silhouette big (the flash window, upper left)
SC.twist = (lt, t, shot) => {
  const D = shot.end - shot.start;
  const V = { x: 625, y: 1585, s: 430 + 20 * E.inOutSine(clamp(lt / D)), el: SP_EL0 };
  const r = smScene(V, t, { flagO: { x0: 1120, y0: V.y - 2.4 * V.s } });
  return { capY: 1575, focus: spHeadFocus(r) };
};

// ---------------------------------------------------------------- 5. MS: BOTH: two round arrows, either way at once
SC.both = (lt, t, shot) => {
  const c = cu(), close = t >= c.cut_both;
  const V = close ? { x: 540, y: 1585, s: 405, el: SP_EL0 } : { x: 540, y: 1440, s: 300, el: SP_EL0 };
  const r = smScene(V, t, {});
  screenSpace();
  const k = E.outBack(clamp((t - c.rings) / 0.18), 2.2);
  const iy = close ? 790 : 900;
  spSpinIcon(close ? 205 : 200, iy, close ? 118 : 108, 1, SP_A, k, t);
  spSpinIcon(close ? 875 : 880, iy, close ? 118 : 108, -1, SP_B, k, t);
  const bk = E.outBack(clamp((t - c.both_tag) / 0.16), 2.4);
  if (close) bigWord('BOTH!', 540, 560, 150, '#FFD447', bk, -0.04);
  return { capY: close ? 1575 : 1500, focus: spHeadFocus(r) };
};

// ---------------------------------------------------------------- 6. MCU: the goat picks, and flips him at will
SC.picked = (lt, t, shot) => {
  const c = cu();
  const V = { x: 790, y: 920, s: 175, el: SP_EL0 };
  smScene(V, t, { flags: false, sun: { sunR: 100 } });
  screenSpace();
  const gs = 2.2, gx = 560 - 138 * gs, gy = 1180 + 254 * gs;
  spGoatRock(gx, gy, gs);
  const p1 = clamp((t - c.goat_pick) / 0.1), p2 = clamp((t - c.goat_flip) / 0.1);
  const lookX = lerp(-0.8, 0.8, p1) * (1 - p2) + (-0.8) * p2;
  smGoat(ctx, gx, gy, gs, t, { look: [lookX, -0.75], head: -0.42 + 0.06 * p1 - 0.06 * p2, squint: 0.25 });
  // over its head: its pick, flipped at will (it can do what you can't)
  const hx = 300, hy = 820;
  const k1 = E.outBack(clamp((t - c.goat_pick) / 0.14), 2.4);
  if (k1 > 0.01) { ctx.save(); ctx.translate(hx, hy); ctx.scale(k1, k1); ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#140A24'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(0, 0, 112, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    for (const [bx, by, br] of [[92, 150, 22], [132, 214, 13]]) { ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    ctx.restore(); }
  if (t < c.goat_flip) spSpinIcon(hx, hy, 74, 1, SP_A, k1, t);
  else spSpinIcon(hx, hy, 74, -1, SP_B, E.outBack(clamp((t - c.goat_flip) / 0.14), 2.4), t);
  return { capY: 1500, focus: [560, 1180] };
};

// ---------------------------------------------------------------- 7. CU, high: a shadow has no front: FRONT? either side
SC.nofront = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start;
  const V = { x: 540, y: 1600, s: 395, el: SP_EL0 };
  const r = smScene({ ...V, el: SP_EL0 }, t, {});
  screenSpace();
  for (const sd of [-1, 1]) {
    const k = E.outBack(clamp((t - c.tags - (sd > 0 ? 0.08 : 0)) / 0.16), 2.4);
    if (k <= 0.01) continue;
    const x = 540 + sd * 300, y = 820 + (sd > 0 ? 40 : 0);
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(sd * 0.06);
    ctx.fillStyle = '#FFFFFF'; rrect(ctx, -128, -52, 256, 104, 26); ctx.fill();
    ctx.strokeStyle = '#140A24'; ctx.lineWidth = 7; rrect(ctx, -128, -52, 256, 104, 26); ctx.stroke();
    paint(() => { ctx.font = '400 74px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#FF4D5E'; ctx.fillText('FRONT?', 0, 4); });
    ctx.restore();
  }
  return { capY: 1575, push: { k: 1 + 0.04 * lt / D + 0.045 * E.outBack(clamp((t - c.tags) / 0.14), 2), cx: 540, cy: 1000 }, focus: spHeadFocus(r) };   // a nudge in as FRONT? pops
};

// ---------------------------------------------------------------- 8. MCU, low: CLICK: reading A, face to us, orange ring
function spRingsFor(mir, col, k, t, R = 1.12) {
  return (f, back) => spRing(ctx, f, 1.0, R, col, back, k, t, 1);
}
SC.face = (lt, t, shot) => {
  const c = cu(), on = t >= c.click_a;
  const V = { x: 540, y: 1760, s: 560, el: on ? 16 * D2R : SP_EL0 };
  const rk = E.outBack(clamp((t - c.click_a - 0.1) / 0.2), 2);
  const r = smScene(V, t, { col: on, spireSil: !on, rings: on ? spRingsFor(false, SP_A, rk, t, 0.82) : null, ph: on ? spFacePh(c.face + 0.12) : 0 });
  screenSpace();
  if (on) spSpinIcon(880, 540, 78, 1, SP_A, E.outBack(clamp((t - c.click_a - 0.15) / 0.18), 2.2), t);
  return { capY: 1575, flash: clamp(1 - (t - c.click_a) / 0.12) * (t >= c.click_a ? 0.35 : 0), focus: spHeadFocus(r) };
};

// ---------------------------------------------------------------- 9. ECU: his face sweeping past; THIS WAY
SC.this = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start;
  const V = { x: 575, y: 2930, s: 1130 + 40 * E.inOutSine(clamp(lt / D)), el: 16 * D2R };
  const r = smScene(V, t, { col: 1, flags: false, cairn: false, ph: spFacePh(c.this + 0.28), blink: smBlinkK(t, [c.blink_this]) });
  screenSpace();
  const k = E.outBack(clamp((t - c.arrow_a) / 0.16), 2.4);
  bigWord('THIS WAY', 600, 650, 128, SP_A, k, -0.03);
  spSpinIcon(250, 650, 64, 1, SP_A, k, t);
  return { capY: 1575, focus: spHeadFocus(r) };
};

// ---------------------------------------------------------------- 10. MS: reading B, backpack to us, cyan ring
SC.back = (lt, t, shot) => {
  const c = cu();
  const V = { x: 540, y: 1540, s: 400, el: 16 * D2R };
  const rk = E.outBack(clamp((t - c.click_b) / 0.2), 2);
  const r = smScene(V, t, { col: 1, mir: true, rings: spRingsFor(true, SP_B, rk, t), ph: spFacePh(c.back + 0.1) });
  screenSpace();
  spSpinIcon(200, 560, 78, -1, SP_B, E.outBack(clamp((t - c.click_b - 0.1) / 0.18), 2.2), t);
  return { capY: 1575, focus: spHeadFocus(r) };
};

// ---------------------------------------------------------------- 11. CU: THAT WAY
SC.that = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start;
  const V = { x: 520, y: 1960, s: 640 + 25 * E.inOutSine(clamp(lt / D)), el: 16 * D2R };
  const r = smScene(V, t, { col: 1, mir: true, flags: false, ph: spFacePh(c.that + 0.45) });
  screenSpace();
  const k = E.outBack(clamp((t - c.arrow_b) / 0.16), 2.4);
  bigWord('THAT WAY', 560, 588, 128, SP_B, k, 0.03);
  spSpinIcon(870, 690, 64, -1, SP_B, k, t);
  return { capY: 1575, focus: spHeadFocus(r) };
};

// ---------------------------------------------------------------- 12. MS: A and B side by side, then the same black shadow
SC.same = (lt, t, shot) => {
  const c = cu(), blk = t >= c.go_black;
  const VW = { x: 540, y: 1720, s: 260, el: SP_EL0 };
  smSky(VW, t, { sunX: 540, sunY: 1235, sunR: 105, rays: 0.25 });
  smFar(VW, t); smSea(VW, t);
  screenSpace();
  const VA = { x: 285, y: 1470, s: 215, el: SP_EL0 }, VB = { x: 795, y: 1470, s: 215, el: SP_EL0 };
  const ph = spFacePh(c.same + 0.12);
  for (const [V, mir, col] of [[VA, false, SP_A], [VB, true, SP_B]]) {
    smSpire(V, { sil: blk, col: blk ? SM.rock : SM.rockLit, top: !blk });
    const f = { x: V.x, y: V.y, s: V.s, th: spTheta(t) + ph, el: V.el, mir, col: blk ? 0 : 1 };
    if (!blk) spRing(ctx, f, 1.0, 1.05, col, true, 1, t, 1);
    spDraw(ctx, f);
    if (!blk) spRing(ctx, f, 1.0, 1.05, col, false, 1, t, 1);
    spOccludeFig(f, V);
    screenSpace();
    spSpinIcon(V.x, 560, 70, mir ? -1 : 1, col, E.outBack(clamp((t - c.pair_in) / 0.16), 2.2), t);
  }
  const ek = E.outBack(clamp((t - c.go_black) / 0.14), 2.6);
  bigWord('=', 540, 1060, 330, '#FFD447', ek);
  return { capY: 1575, flash: blk ? clamp(1 - (t - c.go_black) / 0.1) * 0.4 : 0 };
};

// ---------------------------------------------------------------- 13. the held shot: the camera cranes up over him; reading A
SC.bet = (lt, t, shot) => {
  const c = cu();
  const u = E.inOutCubic(clamp((t - c.crane0) / (c.crane1 - c.crane0)));
  const V = { x: 540, y: lerp(1470, 1330, u), s: lerp(330, 360, u), el: lerp(SP_EL0, 50 * D2R, u) };
  const on = t >= c.crane0;
  const rk = E.outBack(clamp((t - c.crane0 - 0.15) / 0.25), 1.8);
  const r = smScene(V, t, { col: on, spireSil: !on, rings: on ? spRingsFor(false, SP_A, rk, t) : null, ph: on ? spFacePh(c.crane1) : 0, sun: { rays: 0.3 } });
  return { capY: 1575, flash: on ? clamp(1 - (t - c.crane0) / 0.12) * 0.4 : 0, focus: spHeadFocus(r) };
};

// ---------------------------------------------------------------- 14. top view: like a ceiling fan; a giant eye looks down
SC.down = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start;
  const V = { x: 515, y: 1260, s: 430 + 30 * E.inOutSine(clamp(lt / D)), el: 78 * D2R };
  const r = smScene(V, t, { col: 1, flags: false, rings: spRingsFor(false, SP_A, 1, t, 0.78) });
  screenSpace();
  const k = E.outBack(clamp((t - c.eye_in) / 0.16), 1.9);
  const ey = lerp(220, 560, E.outCubic(clamp((t - c.eye_in) / 0.16)));
  smEye(540, ey, 175, [0, 1], k, 0);
  return { capY: 1575, focus: [540, 700] };
};

// ---------------------------------------------------------------- 15. CU: the internet's BRAIN TEST card
SC.quiz = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start;
  const V = { x: 170, y: 1480, s: 120, el: SP_EL0 };
  smScene(V, t, { flags: false, cairn: false, sun: { sunX: 300, sunY: 1250, sunR: 95, rays: 0.25 } });
  screenSpace();
  const gx = 700, gy = 1960, gs = 1.55;
  spGoatRock(gx, gy, gs);
  smGoat(ctx, gx, gy, gs, t, { face: -1, look: [0.6, -0.9], head: 0.25, chew: 1 });
  const k = E.outBack(clamp((t - c.card_in) / 0.2), 1.9);
  smQuizCard(540, 880, k * (1 + 0.03 * lt / D), -0.04, t);
  return { capY: 1440 };
};

// ---------------------------------------------------------------- 16. MCU: MYTH; the goat eats the card
SC.myth = (lt, t, shot) => {
  const c = cu();
  const V = { x: 160, y: 1500, s: 120, el: SP_EL0 };
  smScene(V, t, { flags: false, cairn: false, sun: { sunX: 300, sunY: 1260, sunR: 95, rays: 0.25 } });
  screenSpace();
  const pull = E.inOutCubic(clamp((t - c.chomp) / 0.35));
  const gx = 760, gy = 1950, gs = 1.7;
  spGoatRock(gx, gy, gs);
  // MYTH is stamped on the card itself, so it stays on it while the goat drags it off
  smQuizCard(lerp(520, 640, pull), lerp(900, 1110, pull), 1.06 - 0.2 * pull, lerp(-0.04, 0.38, pull), t, {
    over: () => { spCardX(clamp((t - c.stamp) / 0.12)); stampSolidHere('MYTH', 0, 10, clamp((t - c.stamp - 0.03) / 0.14)); },
  });
  smGoat(ctx, gx, gy, gs, t, { face: -1, look: [0.6, -0.9], head: 0.25 + 0.15 * pull, chew: t > c.chomp ? 1 : 0 });
  return { capY: 1500, focus: [520, 880] };
};

// ---------------------------------------------------------------- 17. MS, low: the goat flops on its back to look up at him
SC.under = (lt, t, shot) => {
  const c = cu();
  const V = { x: 720, y: 1000, s: 225, el: SP_EL0 };
  smScene({ ...V }, t, { flagO: { x0: 1120, y0: 800 } });
  screenSpace();
  const gx = 330, gy = 1720, gs = 1.25, fl = clamp((t - c.flop) / 0.3);
  spGoatRock(gx, gy, gs);
  smGoat(ctx, gx, gy, gs, t, { back: fl, look: fl > 0.5 ? [0.7, 0.9] : [0.7, -0.8], head: fl > 0.5 ? 0.35 : -0.3 });
  return { capY: 1330 };
};

// ---------------------------------------------------------------- 18. CU, from below: reading B, his soles over us
SC.under2 = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start;
  const el = lerp(38, 46, E.inOutSine(clamp(lt / D))) * D2R;
  const V = { x: 540, y: 1180, s: 400, el };
  // the world seen from below: the camera is under him, so the horizon drops out of the frame (all sky)
  smSky({ ...V, el: -el }, t, { sunX: 820, sunY: 1350, sunR: 150, rays: 0.6 });
  screenSpace();
  wkFlock(t, { t0: -2.2, t1: 6.8, x0: 1250, y0: 520, x1: -260, y1: 420, n: 5, s: 0.36, loop: true });
  const f = { x: V.x, y: V.y, s: V.s, th: spTheta(t), el, mir: true, col: 1 };
  spRing(ctx, f, 1.0, 0.9, SP_B, true, 1, t, 1);
  const r = spDraw(ctx, f);
  spRing(ctx, f, 1.0, 0.9, SP_B, false, 1, t, 1);
  spOccludeFig(f, { x: V.x, y: V.y, s: V.s, el: -el });
  screenSpace();
  // the goat, upside down in the corner, looking up with us
  smGoat(ctx, 140, 1770, 1.45, t, { face: -1, back: 1, look: [-0.6, 0.9], head: 0.35 });
  return { capY: 1500, focus: spHeadFocus(r) };
};

// ---------------------------------------------------------------- 19. the loop: frame 0's framing, black again, the dare back
SC.loop = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start;
  // the push of the hook, run backwards into frame 0's size by the last frame
  const V = spHookV(1 - E.inOutSine(clamp(lt / D)));
  const r = smScene(V, t, { flags: true });
  const k = E.outBack(clamp((t - c.dare_back) / 0.16), 2);
  spFootRing(V, t, k);
  spDare(k);
  return { capY: 1575, focus: spHeadFocus(r) };
};

// a red X across the card (under the card's transform)
function spCardX(k) {
  if (k <= 0) return;
  const sc = lerp(2.2, 1, E.outCubic(clamp(k)));
  ctx.save(); ctx.scale(sc, sc); ctx.lineCap = 'round';
  for (const [w, col] of [[64, '#140A24'], [46, '#FF2E44']]) { ctx.lineWidth = w; ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(-230, -170); ctx.lineTo(230, 170); ctx.moveTo(230, -170); ctx.lineTo(-230, 170); ctx.stroke(); }
  ctx.restore();
}
// a stamp with a solid white plate behind its letters, so MYTH reads over the crossed-out card (under the current transform)
function stampSolidHere(txt, x, y, k) {
  if (k <= 0) return;
  const sc = lerp(2.0, 1, E.outCubic(clamp(k)));
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.14); ctx.scale(sc, sc);
  ctx.font = '400 170px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(txt).width + 80, h = 210;
  ctx.fillStyle = '#FFFFFF'; rrect(ctx, -w / 2, -h / 2, w, h, 22); ctx.fill();
  ctx.lineWidth = 14; ctx.strokeStyle = '#FF2E44'; rrect(ctx, -w / 2, -h / 2, w, h, 22); ctx.stroke();
  ctx.lineWidth = 5; rrect(ctx, -w / 2 + 16, -h / 2 + 16, w - 32, h - 32, 12); ctx.stroke();
  paint(() => { ctx.fillStyle = '#FF2E44'; ctx.fillText(txt, 0, 8); });
  ctx.restore();
}

// ---------------------------------------------------------------- the cover: frame 0's dare, bigger, with both arrows
// (rule 19: the test in three big words, him doing it; all of it inside the centre square Instagram shows)
SC.cover = (lt, t, shot) => {
  const V = { x: 540, y: 1440, s: 330, el: SP_EL0 };
  smScene(V, 0.0, { flags: true });
  spFootRing(V, 0.0, 1);
  screenSpace();
  bigWord('FLIP', 540, 560, 210, '#FFD447', 1, -0.03);
  bigWord('HIS SPIN', 540, 730, 160, '#FFFFFF', 1, -0.03);
  spSpinIcon(170, 1010, 96, 1, SP_A, 1, 0.42);
  spSpinIcon(910, 1010, 96, -1, SP_B, 1, 0.42);
  return { noCaptions: true };
};
setLights({ cover: LIGHTS.sunset });

function initScenes2() {}
