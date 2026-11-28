// That Cloud Weighs as Much as 100 ELEPHANTS ☁️ Short: the shots. Each SC.<id>(lt, t, shot) draws one frame (lt =
// seconds inside the shot, t = seconds in the video) and returns post options for main.js. Every beat comes from a cue:
// cu().name (timeline.json), never a typed-in time.
// THE CURIOUS KIND (story.md §6): the hero goes there. On a sunny hilltop he looks up at one fluffy cloud; it pops into a
// herd of a hundred cloud-elephants (its water weighs about that much); its drops ARE falling, just slowly: a drop
// thinner than a hair would take about a day to reach him, and the warm air rising off the ground keeps pushing them
// back up, so the herd just hovers over him. A storm cloud: 200,000. A hurricane: 40 million. Sweet dreams.
// The running device (direction.md rule 5): the elephant count, on screen: x100 (set up), 200,000 (escalate), 40,000,000
// with MORE THAN EARTH HAS (reverse: the cloud-elephants outnumber the real ones); none on frame 0 and the loop.
// The second character: PUFF, the herd's front elephant (a drop on its trunk, oops, a ride on the warm air, a wave, a nap).
'use strict';

const cu = () => TLd.cues;
const r2 = (t, a, b, e = E.inOutCubic) => ramp(t, a, b, e);
const cl0 = (v) => Math.max(0, v);

// ---------------------------------------------------------------- the light of each place
const L_DAY = { ...LIGHTS.day, pool: 0.16, halo: 0.05 };
const L_MAC = { ...LIGHTS.diagram, pool: 0.1, rimAmt: 0.6 };
const L_STORM = { ...LIGHTS.day, pool: 0.24, poolTint: [0.5, 0.5, 0.95], rimAmt: 1.1 };
const L_SPACE = { ...LIGHTS.night, pool: 0.12, rimAmt: 0.7, halo: 0 };
setLights({
  hook: L_DAY, herd: L_DAY, answer: L_DAY, tiny: L_MAC, day: L_DAY, lift: L_DAY, push: L_DAY, payoff: L_DAY, over: L_DAY,
  storm: L_STORM, hurricane: L_SPACE, button: L_DAY, loop: L_DAY, cover: L_DAY,
});

// ---------------------------------------------------------------- him (any place)
// A: {x, y, s, pose, face, lean, armL/armR {e, w} (WORLD points), hand, handL, handR, headRot, stem (a grass stem in his
//     mouth: 0..1 there, droop), watch (a wristwatch on his right wrist: its hands' turn), redrawR, post}
function ceHero(cam, t, A) {
  const st = { x: A.x, y: A.y, s: A.s || 1, seed: 3, headDX: A.headDX || 0, headDY: A.headDY || 0, headRot: A.headRot || 0 };
  let pose = JSON.parse(JSON.stringify(A.pose || POSES.stand));
  if (A.lean != null) pose.lean = A.lean;
  if (A.armR) pose = armAt(pose, 'R', ikLocal(st, A.armR.e[0], A.armR.e[1]), ikLocal(st, A.armR.w[0], A.armR.w[1]));
  if (A.armL) pose = armAt(pose, 'L', ikLocal(st, A.armL.e[0], A.armL.e[1]), ikLocal(st, A.armL.w[0], A.armL.w[1]));
  if (A.hand) pose.hand = A.hand;
  if (A.handR) pose.handR = A.handR;
  if (A.handL) pose.handL = A.handL;
  st.pose = pose; st.face = A.face || FACES.calm;
  applyCam(cam);
  const r = charLayer(cam, st, t, { pal: PAL, post: (lc, rr, s2) => {
    if (A.stem) ceOnHead(lc, s2, rr, (x) => {
      // a grass stem in the corner of his mouth, bobbing as he chews; it can drop (stem.drop 0..1)
      const d = A.stem.drop || 0, ch = Math.sin(t * 9) * 3 * (1 - d);
      x.save(); x.translate(18, 42 + 160 * d * d); x.rotate(-0.55 + 1.4 * d + 0.04 * ch);
      line(x, 0, 0, 92, -6 + ch, 6, '#6FBF3A'); line(x, 60, -4 + ch * 0.7, 98, -26 + ch, 4, '#8FD94C');
      x.restore();
    });
    if (A.redrawR) {
      actor(() => {
        lc.save(); lc.translate(s2.x, s2.y); lc.scale(s2.s, s2.s);
        const el = rr.elR, wr = rr.wrR, d = rr.armDirR;
        capsuleShaded(lc, el, wr, 38, PAL.coat, PAL.coatSh, PAL.coatHi, PAL);
        line(lc, wr[0] - d[0] * 6, wr[1] - d[1] * 6, wr[0] + d[0] * 2, wr[1] + d[1] * 2, 42, PAL.coatSh);
        drawHand(lc, wr, d, pose.handR || pose.hand || 'open', PAL, 1, t);
        lc.restore();
      });
    }
    if (A.watch != null) {
      // a wristwatch on his right wrist, its hands spinning (time passing)
      const wr = rr.wrR, d = rr.armDirR;
      paint(() => {
        lc.save(); lc.translate(s2.x, s2.y); lc.scale(s2.s, s2.s);
        const p = [wr[0] - d[0] * 22, wr[1] - d[1] * 22];
        circle(lc, p[0], p[1], 27, '#2B2F55'); circle(lc, p[0], p[1], 21, '#FFFFFF');
        const a1 = A.watch * Math.PI * 2, a2 = A.watch * Math.PI * 2 / 12;
        line(lc, p[0], p[1], p[0] + Math.sin(a1) * 16, p[1] - Math.cos(a1) * 16, 3, '#E2264A');
        line(lc, p[0], p[1], p[0] + Math.sin(a2) * 10, p[1] - Math.cos(a2) * 10, 4, '#2B2F55');
        lc.restore();
      });
    }
    if (A.post) A.post(lc, rr, s2);
  } });
  applyCam(cam);
  return { st, r };
}
function ceOnHead(c, st, r, fn) {
  const hp = toWorld(st, r.head);
  c.save(); c.translate(hp[0] + (st.headDX || 0) * st.s, hp[1] + (st.headDY || 0) * st.s); c.rotate(r.lean + (st.headRot || 0)); c.scale(st.s, st.s);
  fn(c); c.restore();
}
const ceHeadS = (cam, A, sit) => toScreen(cam, A.x, A.y - (sit ? 282 : 470) * (A.s || 1));
const HF = {
  look: Object.assign({}, FACES.calm, { lookX: 0.5, lookY: -1, browY: 0.4, mouth: 'flat', mouthOpen: 0.25 }),
  awe: Object.assign({}, FACES.startled, { mouth: 'o', mouthOpen: 0.8, browY: 1.3, browTilt: 0.2, lookX: 0.45, lookY: -1 }),
  panic: Object.assign({}, FACES.shock, { lookX: -0.4, lookY: -1, mouthOpen: 0.9 }),
  nerv: Object.assign({}, FACES.nervous, { lookX: -0.1, lookY: -1, mouthOpen: 0.5 }),
  cross: Object.assign({}, FACES.nervous, { lookX: 0.05, lookY: -1, browY: 1.1, browTilt: 1.2, mouth: 'grimace', mouthOpen: 0.6 }),
  bored: Object.assign({}, FACES.annoyed, { lookX: 0.7, lookY: 0.4, blink: 0.35, browY: -0.3, browTilt: -0.4, mouth: 'flat', mouthOpen: 0.1 }),
  sleep: Object.assign({}, FACES.sleepy, { blink: 1, mouth: 'flat', mouthOpen: 0.15 }),
  hot: Object.assign({}, FACES.grin, { lookX: -0.5, lookY: -0.9, browY: 0.7, mouthOpen: 0.6 }),
  wow: Object.assign({}, FACES.startled, { mouth: 'o', mouthOpen: 0.95, browY: 1.5, lookX: 0.1, lookY: -1 }),
  grin: Object.assign({}, FACES.grin, { mouthOpen: 0.75, browY: 0.7, lookX: 0, lookY: 0 }),
  gulp: Object.assign({}, FACES.worried, { lookX: 0.3, lookY: -0.6, mouth: 'grimace', mouthOpen: 0.5 }),
  doze: Object.assign({}, FACES.sleepy, { blink: 0.7, mouth: 'grin', mouthOpen: 0.25, browY: 0.2 }),
};

// the herd's pop as a function of each elephant's distance from the middle: a ripple outward
const ceDelay = (e) => 0.55 * clamp(e.dist / 470);
const cePopOf = (t) => (e) => cl0(snapRamp(t, cu().pop0 + ceDelay(e), cu().pop0 + ceDelay(e) + 0.24, { pre: 0.03, ant: 0.06, over: 1.3 }));
// PUFF's place on screen for a sky camera, and its size there
const cePuffAt = (sk) => { const p = toScreen(sk, CE.puff[0], CE.puff[1]); return [p[0], p[1], 1.7 * sk.zoom]; };

// ================================================================ HOOK: frame 0. CU, LOW angle, him left looking up
const HK_CAM = { x: 470, y: 1330, zoom: 2.7 };          // his head (world 430, 1430) at about (432, 1230)
const HK_SK = { x: 446, y: 864, zoom: 1.6 };            // the cloud's middle at (722, 330), its belly at y ~760
const HK_A = { x: 430, y: 1900, s: 1 };
function ceHookDraw(tt) {
  const c = cu();
  const pz = 0.08 * E.inOutSine(clamp(tt / 2.2));
  const cam = Object.assign({}, HK_CAM, { zoom: HK_CAM.zoom + pz });
  const sk = Object.assign({}, HK_SK, { zoom: HK_SK.zoom + 0.03 * pz, y: HK_SK.y - 10 * pz });
  ceSky(sk, tt, { hz: 2300, sunS: 0.9 });
  // a high bird or two crossing
  screenSpace(); wkFlock(tt, { t0: -1.6, t1: 6, x0: 1150, y0: 380, x1: -150, y1: 300, n: 3, s: 0.8, seed: 2, loop: true });
  const sag = c.sag != null ? popK(tt, c.sag, c.sag + 0.55, 0.12, 0.4) : 0;
  const cp = ceHerdCloud(sk, tt, { pop: 0, cloudA: 1, sag });
  // PUFF's trunk hangs out of the cloud's belly with a drop on its tip, right over his nose
  const [px, py, ps] = cePuffAt(sk);
  const sw = Math.sin(tt * loopW(1.6)) * 4;
  const base = cp[1] + (CE.ch * 0.42 + 40) * sk.zoom - 40 + 30 * sag * sk.zoom;
  screenSpace();
  ctx.save(); ctx.beginPath(); ctx.rect(0, base - 6, W, H); ctx.clip();
  cePuff(ctx, px, py + 30 * sag, ps, tt, { hideBody: true, trunk: [-46 + sw, 142], drop: 1 });
  ctx.restore();
  cePuff(ctx, px, py + 30 * sag, ps, tt, { hideBody: true, peek: true, trunk: [-46 + sw, 142], drop: 0, noTrunk: true });
  // him, low angle, chewing a stem, eyes on the drop
  ceHero(cam, tt, Object.assign({}, HK_A, { face: HF.look, headRot: -0.12, stem: { drop: 0 } }));
  return cam;
}
SC.hook = (lt, t, shot) => { ceHookDraw(t); return { glow: 0.8 }; };
SC.loop = (lt, t, shot) => { ceHookDraw(lt - (shot.end - shot.start)); return { glow: 0.8 }; };

// ================================================================ HERD: WIDE, LOW angle: the whole cloud pops into 100 elephants
function ceHerdWide(t, u, o = {}) {
  const c = cu();
  const sk = { x: 560, y: o.skY || 560 + 10 * u, zoom: 0.92 + 0.03 * u };
  ceSky(sk, t, { hz: 1180 });
  const cam = { x: 540, y: 1290 - 10 * u, zoom: 0.9 + 0.02 * u };
  ceRanges(cam, t, { hz: 1250 });
  // the cloud's shadow far below, the herd
  const popAll = o.popAll;
  const pops = popAll ? (() => 1) : cePopOf(t);
  const ca = popAll ? 0.12 : 1 - 0.88 * r2(t, c.pop0 + 0.1, c.pop1, E.inOutSine);
  const cp = ceHerdCloud(sk, t, { pops, cloudA: ca, mist: 1 - ca });
  const [px, py, ps] = cePuffAt(sk);
  const pk = popAll ? 1 : cl0(snapRamp(t, c.pop0, c.pop0 + 0.26, { pre: 0.03, ant: 0.08, over: 1.35 }));
  screenSpace();
  if (pk > 0.01) cePuff(ctx, px, py, ps * pk, t, { face: 'smug', trunk: [-58, 70], drop: 1, look: [0.4, 1] });
  // puffs of cloud flying off as they pop
  if (!popAll && t > c.pop0 && t < c.pop1 + 0.4) {
    const R = mulberry32(9), k = inv(c.pop0, c.pop1 + 0.4, t);
    for (let i = 0; i < 26; i++) {
      const a = R() * Math.PI * 2, d = (120 + 380 * R()) * sk.zoom * E.outCubic(k);
      softDot(ctx, cp[0] + Math.cos(a) * d, cp[1] + 60 + Math.sin(a) * d * 0.6, (30 + 30 * R()) * (1 - k), '#FFFFFF', 0.8 * (1 - k));
    }
  }
  applyCam(cam);
  ceMeadow(ctx, t, { seed: 5, n: 120 });
  ceTree(ctx, 900, ceCrest(900) + 6, 0.8, t);
  ceBlanket(ctx, 470, 1560, 0.55);
  ceBackpack(ctx, 330, 1566, 0.5);
  ceThermos(ctx, 600, 1566, 0.5);
  const jump = popAll ? 0 : popK(t, c.eleph1 + 0.05, c.eleph1 + 0.7, 0.1, 0.4);
  ceHero(cam, t, { x: 470, y: 1585, s: 0.62, pose: POSES.sit, face: jump > 0.3 ? HF.wow : HF.awe, lean: -0.08 - 0.12 * jump,
    armL: { e: [400, 1440 - 60 * jump], w: [380, 1380 - 120 * jump] }, armR: { e: [540, 1440 - 60 * jump], w: [560, 1380 - 120 * jump] },
    hand: 'spread' });
  return { sk, cam };
}
SC.herd = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, u = E.inOutSine(clamp(lt / D));
  ceHerdWide(t, u);
  ceTag('500 TONNES OF WATER', 540, 470, '#FFD447', r2(t, c.tag100, c.tag100 + 0.3, E.outBack), 50);
  return { glow: 0.8, capY: 1530 };
};

// ================================================================ ANSWER: MEDIUM, eye level, him right; the drop goes
// the drop's fall from PUFF's trunk tip: it barely moves (really, really slowly)
const ceDropFall = (t) => { const c = cu(); return t < c.release ? 0 : Math.pow(t - c.release, 0.85) * 26; };
SC.answer = (lt, t, shot) => {
  const c = cu();
  if (t < c.cut_fall) {
    const u = E.inOutSine(clamp(lt / (c.cut_fall - shot.start)));
    const sk = { x: 670, y: 930 - 6 * u, zoom: 1.45 };
    ceSky(sk, t, { hz: 1250 });
    ceHerdCloud(sk, t, { pop: 1, cloudA: 0.12, mist: 0.9 });
    const [px, py, ps] = cePuffAt(sk);
    screenSpace();
    const rel = t >= c.release;
    const tip = [44, 120];
    cePuff(ctx, px, py, ps, t, { face: rel ? 'oops' : 'smug', trunk: tip, drop: rel ? 0 : 1, look: [0.3, 1] });
    if (rel) ceDrop(ctx, px + tip[0] * ps, py + (tip[1] + 18) * ps + ceDropFall(t), 7 * ps, 1);
    const cam = { x: 610 + 6 * u, y: 1430, zoom: 1.55 };
    applyCam(cam);
    ceMeadow(ctx, t, { seed: 8, n: 90 });
    ceBlanket(ctx, 700, 1720, 0.95);
    ceBackpack(ctx, 930, 1700, 0.85);
    // he scrambles back on his hands, eyes up on the drop
    const sc = snapRamp(t, c.scramble, c.scramble + 0.3, { pre: 0.06, ant: 0.05, over: 1.3 });
    const x = 640 + 50 * sc;
    ceHero(cam, t, { x, y: 1730, s: 1, pose: POSES.sit, face: t < c.relax + 0.4 ? HF.panic : HF.nerv, lean: -0.05 - 0.22 * clamp(sc),
      armL: { e: [x - 150, 1560], w: [x - 205, 1700] }, armR: { e: [x + 150, 1560], w: [x + 205, 1700] }, hand: 'open' });
    return { glow: 0.8 };
  }
  if (t < c.cut_slow) {
    // CLOSE, HIGH up on PUFF: the drop slides off the trunk's tip; PUFF goes "oops"
    const u = E.inOutSine(clamp((t - c.cut_fall) / (c.cut_slow - c.cut_fall)));
    const sk0 = { zoom: 3.4 };
    const sk = { x: CE.puff[0] + 10, y: CE.puff[1] + 70 + 8 * u, zoom: sk0.zoom + 0.06 * u };
    ceSky(sk, t, { hz: 2600, sun: false, far: false });
    ceHerdCloud(sk, t, { pop: 1, cloudA: 0.1, mist: 0.9 });
    const [px, py, ps] = cePuffAt(sk);
    screenSpace();
    const tip = [44, 120];
    cePuff(ctx, px, py, ps, t, { face: 'oops', trunk: tip, drop: 0, look: [0.4, 1], ear: 0.2 });
    ceDrop(ctx, px + tip[0] * ps, py + (tip[1] + 18) * ps + ceDropFall(t) * 1.6, 7 * ps, 1);
    return { glow: 0.75, focus: [px - 50 * ps, py - 20 * ps] };
  }
  // ECU: his eyes on the drop inching down to his brow; he leans back, gulps, sweats; then checks his watch
  const u = E.inOutSine(clamp((t - c.cut_slow) / (shot.end - c.cut_slow)));
  const sk = { x: 600, y: 300, zoom: 1.2 };
  ceSky(sk, t, { hz: 2400, far: false, sun: false });
  const cam = { x: 540, y: 1430 - 4 * u, zoom: 4.2 + 0.1 * u };
  const watch = clamp((t - c.really2 + 0.1) / 0.5);
  const armR = watch > 0.01 ? { e: [lerp(640, 600, watch), lerp(1700, 1560, watch)], w: [lerp(640, 560, watch), lerp(1760, 1520, watch)] } : null;
  const lean = r2(t, c.cut_slow, c.really2 - 0.15, E.inOutSine);                 // his head tips back as the drop nears
  const gulp = popK(t, c.cut_slow + 0.55, c.cut_slow + 0.9, 0.08, 0.12);         // a gulp
  const fy = Object.assign({}, HF.cross, { lookX: 0.05 * (1 - lean), lookY: -1, browY: 1.1 + 0.4 * lean,
    mouth: gulp > 0.3 ? 'o' : 'grimace', mouthOpen: gulp > 0.3 ? 0.35 : 0.6 + 0.2 * lean });
  const face = watch > 0.6 ? Object.assign({}, HF.bored, { lookX: 0.4, lookY: 0.6 }) : fy;
  const sweat = watch > 0.6 ? 0 : r2(t, c.cut_slow + 0.7, c.cut_slow + 1.0);
  ceHero(cam, t, { x: 540, y: 1900, s: 1, face, headRot: -0.04 - 0.1 * lean * (1 - watch), headDY: -6 * lean * (1 - watch), armR, handR: 'fist', redrawR: watch > 0.3,
    watch: watch > 0.01 ? (t - c.really2) * 2.5 : null,
    post: sweat > 0.01 ? (lc, rr, s2) => ceOnHead(lc, s2, rr, (x) => sweatDrop(x, 60, -36 + 34 * sweat, 1.2, sweat)) : null });
  // the drop, inching down in front of his brow
  screenSpace();
  const h = ceHeadS(cam, { x: 540, y: 1900, s: 1 });
  const dy = lerp(-380, -150, clamp((t - c.cut_slow) / (c.slowly_end - c.cut_slow + 0.25)));
  ceDrop(ctx, h[0] + 6, h[1] + dy, 30, 1);
  softDot(gctx, h[0] + 6, h[1] + dy, 70, '#E8FAFF', 0.35);
  return { glow: 0.7 };
};

// ================================================================ TINY: a lens over one hair on his head, the drop beside it
SC.tiny = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, u = E.inOutSine(clamp(lt / D));
  // under the lens: the top of his head, one stray hair sticking up, the drop drifting down beside its tip
  const sk = { x: 600, y: 300, zoom: 1.2 };
  ceSky(sk, t, { hz: 2400, far: false, sun: false });
  const cam = { x: 540, y: 1330, zoom: 3.2 + 0.05 * u };
  ceHero(cam, t, { x: 540, y: 1900, s: 1, face: Object.assign({}, HF.cross, { lookX: 0.15, lookY: -1, mouth: 'o', mouthOpen: 0.4 }), headRot: 0.02,
    post: (lc, rr, s2) => ceOnHead(lc, s2, rr, (x) => {
      x.save(); x.lineCap = 'round'; x.strokeStyle = '#2A1A10'; x.lineWidth = 2.4;
      x.beginPath(); x.moveTo(12, -82); x.bezierCurveTo(20, -120, 6, -150, 22, -190); x.stroke(); x.restore();
    }) });
  const h = ceHeadS(cam, { x: 540, y: 1900, s: 1 });
  const tip = [h[0] + 22 * cam.zoom, h[1] - 190 * cam.zoom];
  screenSpace();
  ceDrop(ctx, tip[0] + 40, tip[1] + 30 + 10 * u, 6, 1);
  // the lens pops in over the hair's tip
  const lk = r2(t, c.hairin, c.hairin + 0.35, E.outBack);
  const L0 = [tip[0] + 10, tip[1] + 10], LR = 300 * lk;
  if (lk > 0.01) {
    ctx.save(); ctx.beginPath(); ctx.arc(L0[0], L0[1], LR, 0, Math.PI * 2); ctx.clip();
    ceMacro(t, { hairK: 1, z: lk * (1 + 0.05 * u), cx: L0[0] + 40, cy: L0[1] + 120, dropK: 1, dx: L0[0] - 60, dy: L0[1] - 70, fall: 18 * u });
    ctx.restore();
    screenSpace();
    paint(() => {
      ctx.save();
      line(ctx, L0[0] + LR * 0.72, L0[1] + LR * 0.72, L0[0] + LR * 1.15, L0[1] + LR * 1.15, 46 * lk, '#5A3A22');      // the handle
      ctx.lineWidth = 26 * lk; ctx.strokeStyle = '#2B2F55'; ctx.beginPath(); ctx.arc(L0[0], L0[1], LR, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 7 * lk; ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.arc(L0[0], L0[1], LR - 16 * lk, Math.PI * 1.1, Math.PI * 1.45); ctx.stroke();
      ctx.restore();
    });
  }
  // the drop's dashed ring and its tag; the hair's tag
  const rk = r2(t, c.droptag, c.droptag + 0.3, E.outBack);
  const dp = [L0[0] - 60, L0[1] - 70 + 18 * u];
  if (rk > 0.01 && lk > 0.5) {
    screenSpace();
    paint(() => { ctx.save(); ctx.setLineDash([12, 10]); ctx.lineDashOffset = -t * 30; ctx.lineWidth = 5; ctx.strokeStyle = rgba('#FFFFFF', 0.9 * rk);
      ctx.beginPath(); ctx.arc(dp[0], dp[1], 70 * rk, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); });
  }
  ceTag('1 DROP', dp[0] - 30, dp[1] - 120, '#7FE9FF', rk, 44);
  ceTag('1 HAIR', L0[0] + 120, L0[1] + 170, '#FFC27A', r2(t, c.hairtag, c.hairtag + 0.3, E.outBack), 44, -0.42);
  return { glow: 0.7 };
};

// ================================================================ DAY: WIDE: a time-lapse day; the drop still on its way
SC.day = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, u = E.inOutSine(clamp(lt / D));
  const ph = r2(t, c.lapse0, c.lapse1, E.inOutSine);
  const sk = { x: 760, y: 800 + 8 * u, zoom: 1.05 };
  ceSky(sk, t, { hz: 1120, lapse: ph });
  const cam = { x: 560, y: 1250, zoom: 1.0 + 0.02 * u };
  ceRanges(cam, t, { hz: 1180 });
  ceHerdCloud(sk, t, { pop: 1, cloudA: 0.12, mist: 0.9 });
  const [px, py, ps] = cePuffAt(sk);
  screenSpace();
  const tip = [-36, 64];
  cePuff(ctx, px, py, ps, t, { face: ph > 0.35 && ph < 0.75 ? 'sleepy' : 'oops', trunk: tip, drop: 0, look: [0.3, 1] });
  applyCam(cam);
  ceMeadow(ctx, t, { seed: 13, n: 110 });
  ceBlanket(ctx, 600, 1600, 0.7);
  ceBackpack(ctx, 450, 1590, 0.6);
  const face = ph < 0.3 ? HF.bored : ph < 0.75 ? HF.sleep : HF.look;
  ceHero(cam, t, { x: 600, y: 1620, s: 0.72, pose: POSES.sit, face, lean: -0.05, headRot: ph > 0.35 && ph < 0.75 ? 0.2 : 0 });
  // the dotted path from the trunk to his nose, and the drop on it (barely a third of the way)
  const a = [px + tip[0] * ps, py + (tip[1] + 18) * ps], hd = ceHeadS(cam, { x: 600, y: 1620, s: 0.72 }, true);
  screenSpace();
  paint(() => { ctx.save(); ctx.setLineDash([10, 14]); line(ctx, a[0], a[1], hd[0], hd[1] - 40, 4, 'rgba(255,255,255,0.8)'); ctx.restore(); });
  const k = lerp(0.18, 0.34, ph);
  const dq = [lerp(a[0], hd[0], k), lerp(a[1], hd[1] - 40, k)];
  ceDrop(ctx, dq[0], dq[1], 16, 1); softDot(gctx, dq[0], dq[1], 50, '#E8FAFF', 0.6);
  ceTag('THE DROP', dq[0] - 130, dq[1] + 10, '#7FE9FF', r2(t, shot.start + 0.15, shot.start + 0.4, E.outBack), 30);
  if (ph > 0.35 && ph < 0.75) zzz(hd[0] + 50, hd[1] - 70, t, c.lapse0 + 0.6, 1, 0.8);
  // the clock
  const hrs = Math.round(24 * ph);
  ceTag(hrs === 1 ? '1 HOUR' : `${hrs} HOURS`, 760, 520, '#FFD447', r2(t, shot.start + 0.1, shot.start + 0.35, E.outBack), 44);
  return { glow: 0.8 };
};

// ================================================================ LIFT: MEDIUM-WIDE, LOW: warm air rising off the sunny meadow
SC.lift = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, u = E.inOutSine(clamp(lt / D));
  const sk = { x: 520, y: 900 - 12 * u, zoom: 1.25 };
  ceSky(sk, t, { hz: 1350, sunS: 1.3 });
  const sp = toScreen(sk, CE.sun[0], CE.sun[1]);
  sunRays(sp[0], sp[1], 0.8);
  ceHerdCloud(sk, t, { pop: 1, cloudA: 0.12, mist: 0.9 });
  const cam = { x: 560, y: 1460, zoom: 1.35 + 0.03 * u };
  ceRanges(cam, t, { hz: 1330 });
  applyCam(cam);
  ceMeadow(ctx, t, { seed: 17, n: 140 });
  ceThermos(ctx, 830, 1700, 0.9);
  // the meadow glows warm, then the ribbons rise
  const hk = r2(t, c.heat, c.heat + 0.6), rk = r2(t, c.rise - 0.1, shot.end, E.outCubic);
  screenSpace();
  ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = rgba('#FF9A2A', 0.35 * hk); ctx.fillRect(0, 1250, W, H - 1250); ctx.restore();
  ceThermals(t, { x0: 140, x1: 940, yb: 1500, yt: 420, n: 5, k: rk, a: 0.8 * hk });
  // drops carried up the ribbons
  for (let i = 0; i < 7; i++) {
    const v = ((t * 0.35 + i / 7) % 1), x = 140 + (800 / 6) * (i % 6) + 26 * Math.sin(t * 3 + i), y = lerp(1420, 520, v);
    if (rk > v) ceDrop(ctx, x, y, 9, 0.9 * Math.sin(Math.PI * v));
  }
  ceTag('HOT GROUND', 660, 1470, '#FFB13D', r2(t, c.warm + 0.1, c.warm + 0.4, E.outBack), 40);
  ceTag('WARM AIR RISES', 560, 760, '#FFE08A', r2(t, c.rise, c.rise + 0.3, E.outBack), 46);
  // him, fanning himself in the heat
  const fan = Math.sin(t * 16) * 0.5 + 0.5;
  ceHero(cam, t, { x: 330, y: 1760, s: 0.9, pose: POSES.sit, face: HF.hot, lean: 0.02,
    armR: { e: [430, 1600], w: [lerp(400, 450, fan), 1450] }, handR: 'open', redrawR: true });
  return { glow: 0.85 };
};

// ================================================================ PUSH: CLOSE on the herd's belly: drops bounce up; PUFF rides it
SC.push = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, u = E.inOutSine(clamp(lt / D));
  const sk = { x: CE.puff[0] + 40, y: CE.puff[1] + 120 - 10 * u, zoom: 2.3 + 0.05 * u };
  ceSky(sk, t, { hz: 2200, far: false });
  ceHerdCloud(sk, t, { pop: 1, cloudA: 0.12, mist: 0.9 });
  const [px, py, ps] = cePuffAt(sk);
  ceThermals(t, { x0: 160, x1: 920, yb: 1950, yt: 700, n: 4, k: 1, a: 1, w: 110 });
  // drops bouncing on the rising air like balls on a fountain
  screenSpace();
  for (let i = 0; i < 9; i++) {
    const ph = ((t - c.bounce) * 1.4 + i * 0.37) % 1, j = Math.abs(Math.sin(Math.PI * ph));
    const x = 150 + i * 95 + 10 * Math.sin(t * 2 + i), y = 1480 - 520 * j;
    if (t > c.bounce - 0.3) ceDrop(ctx, x, y, 20, 1);
  }
  // PUFF rides the warm air back up, ears flapping, "wheee"
  const ride = snapRamp(t, c.ride, c.ride + 0.5, { pre: 0.12, ant: 0.1, over: 1.4 });
  cePuff(ctx, px, py + 260 - 300 * ride, ps, t, { face: ride > 0.2 ? 'happy' : 'proud', trunk: [-70, -60 + 40 * Math.sin(t * 6)], ear: 0.5 + 0.5 * Math.sin(t * 20), look: [0, -1] });
  return { glow: 0.8, focus: [px, py + 260 - 300 * ride] };
};

// ================================================================ PAYOFF: WIDE crane: the herd hovering over the hill
SC.payoff = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, u = E.inOutSine(clamp(lt / D));
  const sk = { x: 560, y: 640 - 110 * u, zoom: 0.84 + 0.08 * u };
  ceSky(sk, t, { hz: 1150 - 70 * u, sunS: 0.7 });
  const cam = { x: 560, y: 1360 - 90 * u, zoom: 0.8 + 0.06 * u };
  ceRanges(cam, t, { hz: 1240 });
  const cp = ceHerdCloud(sk, t, { pop: 1, cloudA: 0.1, mist: 1, bobA: 9 });
  screenSpace(); wkFlock(t, { t0: shot.start - 0.3, t1: shot.end + 0.3, x0: -160, y0: 760, x1: 1240, y1: 600, n: 7, s: 1.5, seed: 7 });
  const [px, py, ps] = cePuffAt(sk);
  screenSpace();
  cePuff(ctx, px, py + 9 * Math.sin(t * loopW(2.4) + 1), ps, t, { face: 'proud', trunk: [-70 + 14 * Math.sin(t * 7), 40 - 30 * Math.abs(Math.sin(t * 3.5))], look: [0.4, 1] });
  applyCam(cam);
  ceMeadow(ctx, t, { seed: 5, n: 140, shadow: 0.35, shX: 600, shY: 1610, shRx: 520, shRy: 70 });
  ceTree(ctx, 960, ceCrest(960) + 6, 0.8, t);
  ceBlanket(ctx, 560, 1580, 0.55);
  ceBackpack(ctx, 420, 1586, 0.5);
  const lie = r2(t, c.lie, c.lie + 0.6, E.inOutSine);
  ceHero(cam, t, { x: 560, y: 1600, s: 0.6, pose: POSES.sit, face: HF.wow, lean: -0.1 - 0.25 * lie,
    armL: { e: [480, 1450], w: [470 + 20 * lie, 1360] }, armR: { e: [640, 1450], w: [650 - 20 * lie, 1360] }, hand: 'open' });
  return { glow: 0.85, capY: 1560 };
};

// ================================================================ OVER: MEDIUM, HIGH angle, looking down on him under the herd
SC.over = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, u = E.inOutSine(clamp(lt / D));
  // the meadow from above: grass all over, the blanket, the backpack, flowers
  screenSpace();
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, CE_COL.grassHi); g.addColorStop(1, CE_COL.grass);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const cam = { x: 540, y: 1150 - 10 * u, zoom: 1.4 + 0.04 * u };
  applyCam(cam);
  const R = mulberry32(57);
  for (let i = 0; i < 120; i++) {
    const gx = -100 + R() * 1300, gy = 400 + R() * 1600, k = R();
    if (k < 0.15) { const fc = ['#FFD447', '#FF6FA8', '#FFFFFF', '#B57BFF'][i % 4]; for (let j = 0; j < 5; j++) circle(ctx, gx + 7 * Math.cos(j * 1.26), gy + 7 * Math.sin(j * 1.26), 6, fc); circle(ctx, gx, gy, 5, '#FF8A2A'); continue; }
    for (let j = -2; j <= 2; j++) line(ctx, gx, gy, gx + j * 8 + 2 * Math.sin(t * loopW(1.1) + i), gy - 24 - 6 * Math.abs(j % 2), 5, j % 2 ? CE_COL.grassHi : CE_COL.grassDk);
  }
  // the blanket under him (seen from above)
  ctx.save(); ctx.translate(540, 1240); ctx.rotate(0.04);
  rrect(ctx, -300, -560, 600, 900, 18); ctx.fillStyle = CE_COL.blanket; ctx.fill();
  ctx.save(); ctx.clip(); ctx.globalAlpha = 0.45;
  for (let i = -7; i <= 7; i++) line(ctx, i * 50, -600, i * 50, 400, 20, '#FFFFFF');
  for (let j = -12; j <= 8; j++) line(ctx, -320, j * 50, 320, j * 50, 20, '#FFFFFF');
  ctx.restore(); ctx.restore();
  ceBackpack(ctx, 860, 860, 0.9);
  ceThermos(ctx, 230, 1500, 0.9);
  // him on his back, looking up at us; he waves on "Right"
  const wv = r2(t, c.wave, c.wave + 0.25, E.outBack), wag = Math.sin(t * 14) * 0.5 + 0.5;
  const armR = { e: [lerp(650, 690, wv), lerp(1280, 1060, wv)], w: [lerp(660, 700 + 30 * wag, wv), lerp(1380, 900, wv)] };
  ceHero(cam, t, { x: 540, y: 1560, s: 0.95, face: t > c.wave ? HF.grin : Object.assign({}, HF.wow, { lookY: 0, lookX: 0 }), armR, handR: 'open',
    armL: { e: [410, 1270], w: [380, 1120] }, handL: 'open' });
  // the herd's shadow sweeping over him as it settles
  const shd = r2(t, shot.start, c.settle + 0.3, E.inOutSine);
  screenSpace();
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rgba('#5C8CFF', 0.38 * shd); ctx.fillRect(0, 0, W, H); ctx.restore();
  // the herd's belly just above the camera (out of focus), and PUFF's trunk coming down from it to wave back
  const tk = r2(t, shot.start - 0.1, shot.start + 0.35, E.outBack);
  const R2 = mulberry32(3);
  for (let i = 0; i < 40; i++) {            // looking down through the cloud: soft puffs round the edges of the frame
    const a = i / 40 * Math.PI * 2, rr = 0.62 + 0.08 * R2();
    softDot(ctx, 540 + Math.cos(a) * 700 * rr * 1.25, 960 + Math.sin(a) * 1150 * rr * 1.2, 150 + 70 * R2(), '#FFFFFF', 0.75);
  }
  if (tk > 0.01) {
    const wav = t > c.trunkwave ? Math.sin(t * 11) * 0.5 : 0.1 * Math.sin(t * 3);
    cePuff(ctx, 820, -420 + 230 * tk, 5.2, t, { hideBody: true, trunk: [-36 + 26 * wav, 112] });
  }
  return { glow: 0.75 };
};

// ================================================================ STORM: WIDE horizon, then CLOSER on its herd: 200,000
SC.storm = (lt, t, shot) => {
  const c = cu();
  if (t < c.cut_k) {
    const u = E.inOutSine(clamp(lt / (c.cut_k - shot.start)));
    const sk = { x: 560, y: 900, zoom: 0.9 + 0.03 * u };
    ceSky(sk, t, { hz: 1180, sun: false });
    const rise = r2(t, c.tower, c.tower + 0.7, E.outCubic);
    const p = ceStorm(sk, t, { x: 600, y: 1075, s: 0.78, rise: 0.35 + 0.65 * rise, rain: rise });
    const bolt = popK(t, c.bolt1, c.bolt1 + 0.25, 0.03, 0.2);
    if (bolt > 0.01) {
      screenSpace();
      const b = makeBolt(11, p[0] - 30, p[1] - 560, p[0] - 110, p[1] + 10, { disp: 120, branches: 3 });
      drawBolt(b, 1, bolt, t);
      ctx.save(); ctx.fillStyle = rgba('#FFFFFF', 0.25 * bolt); ctx.fillRect(0, 0, W, H); ctx.restore();
    }
    const cam = { x: 540, y: 1300, zoom: 1.0 };
    ceRanges(cam, t, { hz: 1190 });
    applyCam(cam);
    ceMeadow(ctx, t, { seed: 29, n: 110 });
    ceHero(cam, t, { x: 260, y: 1640, s: 0.75, pose: POSES.sit, face: HF.gulp, lean: 0.05, headRot: 0.1 });
    return { glow: 0.85, capY: 1560 };
  }
  // closer: the tower fills the frame, its herd inside, lightning, the counter rolls to 200,000
  const u = E.inOutSine(clamp((t - c.cut_k) / (shot.end - c.cut_k)));
  const sk = { x: 600, y: 820 - 30 * u, zoom: 1.5 + 0.06 * u };
  ceSky(sk, t, { hz: 1500, sun: false, far: false });
  const sp = ceStorm(sk, t, { x: 620, y: 1180, s: 0.62, rise: 1, rain: 1 });
  // its herd, marching inside the column and the anvil
  {
    const R = mulberry32(71), z = sk.zoom * 0.62;
    for (let i = 0; i < 150; i++) {
      const top = R() < 0.3;
      const x = sp[0] + (top ? (R() - 0.5) * 1100 : (R() - 0.5) * 520) * z, y = sp[1] - (top ? 1150 + (R() - 0.5) * 120 : 80 + R() * 950) * z;
      ceSprite(ctx, x, y + 6 * Math.sin(t * 3 + i), 0.5 * z, R() < 0.8 ? 0 : 1, i + Math.floor(t * 5), 0.85);
    }
  }
  const bolt = popK(t, c.bolt2, c.bolt2 + 0.3, 0.03, 0.25);
  if (bolt > 0.01) {
    screenSpace();
    const b = makeBolt(23, 520, 420, 380, 1280, { disp: 160, branches: 5 });
    drawBolt(b, 1, bolt, t);
    ctx.save(); ctx.fillStyle = rgba('#FFFFFF', 0.3 * bolt); ctx.fillRect(0, 0, W, H); ctx.restore();
  }
  const run = r2(t, c.count2a, c.count2b, E.inOutSine);
  const n = Math.round(lerp(100, 200000, run * run));
  ceCounter(540, 760, r2(t, c.cut_k, c.cut_k + 0.3, E.outBack), n.toLocaleString('en-US'), 'ELEPHANTS OF WATER', '#FFD447', 150);
  return { glow: 0.85 };
};

// ================================================================ HURRICANE: Earth from space, then CLOSER on the spiral: 40 MILLION
SC.hurricane = (lt, t, shot) => {
  const c = cu();
  const spin = (t - c.spin) * 0.9;
  if (t < c.cut_m) {
    const u = E.inOutSine(clamp(lt / (c.cut_m - shot.start)));
    ceSpace(t, { z: 1 + 0.04 * u, ex: 540, ey: 1880, hx: 600, hy: 1080 - 10 * u, hs: 1.3, spin });
    ceTag('SEEN FROM SPACE', 540, 520, '#BFD0FF', r2(t, shot.start + 0.1, shot.start + 0.4, E.outBack), 52);
    return { glow: 0.9 };
  }
  const u = E.inOutSine(clamp((t - c.cut_m) / (shot.end - c.cut_m)));
  ceSpace(t, { z: 2.2 + 0.1 * u, ex: 520, ey: 3000, hx: 560, hy: 1120, hs: 2.6 + 0.15 * u, spin });
  const run = r2(t, c.count3a, c.count3b, E.inOutSine);
  const n = Math.round(lerp(200000, 40000000, run * run * run));
  ceCounter(540, 640, r2(t, c.cut_m, c.cut_m + 0.3, E.outBack), n.toLocaleString('en-US'), 'ELEPHANTS OF WATER', '#FFD447', 136);
  ceTag('MORE THAN ALL REAL ELEPHANTS', 490, 1420, '#7FFFB0', r2(t, c.earthtag, c.earthtag + 0.3, E.outBack), 36);
  ceTag('*one scientist\'s estimate', 490, 1515, '#DDE3FF', r2(t, c.earthtag + 0.1, c.earthtag + 0.4, E.outBack), 26, 0, 'rgba(14,16,40,0.7)');
  return { glow: 0.9 };
};

// ================================================================ BUTTON: MEDIUM, him dozing; PUFF settles over him as a sunshade
SC.button = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, u = E.inOutSine(clamp(lt / D));
  const sk = { x: 600, y: 1190, zoom: 1.5 };                 // the herd mostly above the frame: its lowest row at the top
  ceSky(sk, t, { hz: 1400 });
  ceHerdCloud(sk, t, { pop: 1, cloudA: 0.12, mist: 0.9 });
  const cam = { x: 560, y: 1440, zoom: 1.6 + 0.03 * u };
  ceRanges(cam, t, { hz: 1360 });
  applyCam(cam);
  ceMeadow(ctx, t, { seed: 41, n: 100 });
  ceBlanket(ctx, 600, 1730, 1.0);
  ceBackpack(ctx, 380, 1700, 0.95);
  const cl = r2(t, c.close - 0.2, c.close + 0.3, E.inOutSine);
  const dn = r2(t, c.shade - 0.35, c.shade + 0.35, E.outCubic);
  ceHero(cam, t, { x: 560, y: 1740, s: 1, pose: POSES.sit, face: lerpFace(HF.doze, HF.sleep, cl), lean: -0.18, headRot: -0.08,
    armL: { e: [430, 1560], w: [470, 1460] }, armR: { e: [690, 1560], w: [650, 1460] }, hand: 'open' });
  // PUFF floats down over him, ears spread like a parasol, and dozes too; its shade falls on his face
  screenSpace();
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rgba('#8FB0FF', 0.3 * dn);
  ctx.beginPath(); ctx.ellipse(560, 1010, 260, 200, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  cePuff(ctx, 640, lerp(300, 560, dn), 2.9, t, { face: cl > 0.5 ? 'sleepy' : 'happy', trunk: [-64, 40], ear: 1, look: [0.2, 1] });
  return { glow: 0.8 };
};

// ================================================================ the cover (cover.jpg: the YouTube thumbnail, the Instagram cover)
SC.cover = (lt, t, shot) => {
  ceHerdWide(cu().pop1 + 0.3, 0.5, { popAll: true, skY: 690 });
  bigWord('100 ELEPHANTS', 540, 300, 128, '#FFD447', 1, -0.03);
  return { noCaptions: true };
};

function initScenes2() {
  ceWorldInit();
}
