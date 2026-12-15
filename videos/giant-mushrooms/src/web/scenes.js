// Before Trees, Earth Grew 8-Metre MUSHROOMS 🍄: the shots. Each SC.<id>(lt, t, shot) draws one frame (lt = seconds inside
// the shot, t = seconds in the video) and returns post options for main.js. Every beat comes from a cue: cu().name.
// THE CURIOUS KIND (story.md §6): the hero goes there. He hammers his TREE sign in at the foot of a pale 8 m column on a
// Devonian river plain; the camera cranes up it (no branches, no leaves) while a clock gives you two seconds; the top is
// a mushroom-like dome; his sign flips to MUSHROOM; a giraffe tops out two thirds up; the plants of the time reach his
// knees; the plain is dotted with columns to the horizon; trees are COMING SOON; plants sunbathe while this thing drinks
// the rot in the mud; on the tree of life the mushroom shoves it off the FUNGI branch, a branch of its own catches it,
// then snaps: GONE. His sign ends ??? and he tosses it; the millipede shrugs; the loop.
// The running device: his sign. TREE (the hook) -> MUSHROOM (the answer) -> ??? (the payoff) -> tossed; TREE for the loop.
'use strict';

const cu = () => TLd.cues;
const r2 = (t, a, b, e = E.inOutCubic) => ramp(t, a, b, e);

// ---------------------------------------------------------------- the light of each place
const L_PLAIN = { ...LIGHTS.day, pool: 0.22, halo: 0.06 };
const L_WIDE = { ...LIGHTS.day, pool: 0.1, halo: 0, rimAmt: 0.55 };
const L_MUD = { ...LIGHTS.day, pool: 0.18, halo: 0.04 };
const L_POST = { ...LIGHTS.day, pool: 0.2, halo: 0.05 };
setLights({
  hook: L_PLAIN, guess: L_WIDE, top: L_WIDE, tall: L_WIDE, giraffe: L_PLAIN, knees: L_PLAIN, everywhere: L_WIDE,
  trees: L_PLAIN, sun: L_PLAIN, mud: L_MUD, twist: L_POST, gone: L_POST, button: L_PLAIN, loop: L_PLAIN, cover: L_PLAIN,
});

// ---------------------------------------------------------------- his faces
const GF = {
  up: Object.assign({}, FACES.calm, { lookX: 0.55, lookY: -1, browY: 0.6, mouth: 'flat', mouthOpen: 0.1 }),
  upSure: Object.assign({}, FACES.grin, { lookX: 0.55, lookY: -1, browY: 0.5, browTilt: -0.2, mouthOpen: 0.25 }),
  hit: Object.assign({}, FACES.grin, { lookX: -0.4, lookY: 0.5, squeeze: 0.5, mouthOpen: 0.35, browY: 0.3 }),
  wow: Object.assign({}, FACES.startled, { lookX: 0.3, lookY: -1, mouth: 'o', mouthOpen: 0.85, browY: 1.3 }),
  oops: Object.assign({}, FACES.nervous, { lookX: -0.8, lookY: 0.3, browY: 1.0, mouthOpen: 0.3 }),
  down: Object.assign({}, FACES.calm, { lookX: -0.1, lookY: 1, browY: 0.5, mouth: 'o', mouthOpen: 0.3 }),
  knee: Object.assign({}, FACES.startled, { lookX: -0.2, lookY: 1, mouth: 'o', mouthOpen: 0.6, browY: 1.1 }),
  annoyed: Object.assign({}, FACES.annoyed, { lookX: -0.6, lookY: 0.6 }),
  look: Object.assign({}, FACES.calm, { lookX: -1, lookY: -0.2, browY: 0.6, mouth: 'flat', mouthOpen: 0 }),
  gross: Object.assign({}, FACES.annoyed, { lookX: 0.2, lookY: 1, mouth: 'flat', mouthOpen: 0.25, browY: 0.9, squeeze: 0.5 }),
  upR: Object.assign({}, FACES.calm, { lookX: 1, lookY: -0.8, browY: 0.7, mouth: 'flat', mouthOpen: 0.15 }),
  upL: Object.assign({}, FACES.calm, { lookX: -0.8, lookY: -0.8, browY: 0.7, mouth: 'flat', mouthOpen: 0.15 }),
  shockL: Object.assign({}, FACES.startled, { lookX: -0.9, lookY: -0.2, mouth: 'o', mouthOpen: 0.9, browY: 1.3 }),
  shock: Object.assign({}, FACES.startled, { lookX: 0.8, lookY: -0.4, mouth: 'o', mouthOpen: 0.9, browY: 1.3 }),
  dusty: Object.assign({}, FACES.dazed, { lookX: 0, lookY: 0, browY: 0.8 }),
  cam: Object.assign({}, FACES.calm, { lookX: 0, lookY: 0, browY: 0.9, browTilt: 0.5, mouth: 'flat', mouthOpen: 0 }),
  toss: Object.assign({}, FACES.grin, { lookX: -0.7, lookY: -0.3, browY: 0.7, mouthOpen: 0.3 }),
};

// ---------------------------------------------------------------- the hammer swing (the hook and the loop)
// He nails his TREE sign onto the column itself: the board on its face at chest height, his right hand swinging the mallet.
const GM_SIGN_S = 0.85;
const GM_BOARD = [705, 1120];                       // the board's middle, on the column's face (head height: inside the safe area)
const GM_NAIL = [GM_BOARD[0] + 78, GM_BOARD[1]];    // where the mallet lands
// k: 0 = mallet raised, 1 = on the nail
function gmSwingAt(k) {
  const kk = E.inOutSine(clamp(k));
  const th = lerp(0.35, Math.PI / 2, kk);
  const head = [163 * Math.sin(th), -163 * Math.cos(th)];
  const wHit = [GM_NAIL[0] - 163, GM_NAIL[1]], wUp = [GM.heroX + 105, GM.gy - 550];
  const w = [lerp(wUp[0], wHit[0], kk), lerp(wUp[1], wHit[1], kk)];
  return { th, w, head: [w[0] + head[0], w[1] + head[1]] };
}
function gmHookSwing(t) {
  const c = cu();
  if (t >= c.loop) return 0.45 * E.inQuad(inv(c.loop, c.end, t));      // the loop: coming down toward frame 0's swing
  if (t < c.bang1) return 0.45 + 0.55 * E.inQuad(inv(0, c.bang1, t));
  if (t < c.bang1 + 0.12) return 1;
  if (t < c.bang2 - 0.2) return 1 - E.outCubic(inv(c.bang1 + 0.12, c.bang1 + 0.5, t));
  if (t < c.bang2) return E.inQuad(inv(c.bang2 - 0.2, c.bang2, t));
  if (t < c.bang2 + 0.12) return 1;
  return 1 - E.outCubic(inv(c.bang2 + 0.12, c.bang2 + 0.55, t));
}
function gmHammerHero(cam, t, o = {}) {
  const k = o.k === undefined ? gmHookSwing(t) : o.k;
  const sw = gmSwingAt(k);
  const st0 = { x: GM.heroX, y: GM.gy, s: 1 };
  let pose = JSON.parse(JSON.stringify(POSES.stand));
  pose = ikReach(pose, 'R', ikLocal(st0, sw.w[0], sw.w[1]), 1);
  pose = armAt(pose, 'L', [-128, -290], [-74, -236]);   // the other hand on his hip
  pose.lean = 0.03 * k;
  return gmHero(cam, t, {
    x: GM.heroX, face: o.face || (k > 0.85 ? GF.hit : GF.up), headRot: o.headRot || 0.06, pose,
    post: (lc, r, st) => {
      const wr = gmWrist(st, r, 'R');
      actor(() => gmMallet(lc, wr[0], wr[1], sw.th, 1));
    },
  });
}
function gmHookPlace(cam, t, o = {}) {
  const c = cu();
  const thump = Math.max(popK(t, c.bang1, c.bang1 + 0.14, 0.01, 0.12), popK(t, c.bang2, c.bang2 + 0.14, 0.01, 0.12));
  const peek = o.peek || 0;
  gmWorld(cam, t, {
    sign: { nailed: true, x: GM_BOARD[0], by: GM_BOARD[1], txt: 'TREE', s: GM_SIGN_S, tilt: 0.015 * thump },
    millipede: { x: 690 - 22 * peek, y: 985, ang: -Math.PI / 2 - 0.25 * peek, s: 1.0, t, walk: 0.2, look: [-0.9, 0.4], blink: o.blink || 0 },
    hero: (c2) => gmHammerHero(c2, t, o),
    after: () => {
      if (thump > 0.05) {   // the impact: a star on the nail, wood chips
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2, r0 = 46, r1 = 46 + 50 * thump;
          line(ctx, GM_NAIL[0] + 70 + Math.cos(a) * r0, GM_NAIL[1] + Math.sin(a) * r0, GM_NAIL[0] + 70 + Math.cos(a) * r1, GM_NAIL[1] + Math.sin(a) * r1, 7, '#FFF6D0');
        }
      }
    },
  });
}
const TIGHT = [600, 1150, 2.05];
SC.hook = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start;
  const cam = camKeys(lt, [[0, ...TIGHT], [D, TIGHT[0] + 12, TIGHT[1] - 20, TIGHT[2] + 0.12]], E.inOutSine);
  const peek = popK(t, c.peek, shot.end + 1, 0.18, 0.1);
  gmHookPlace(cam, t, { peek, face: t > c.mush0 && gmHookSwing(t) < 0.85 ? GF.upSure : undefined });
  return {};
};
SC.loop = (lt, t, shot) => {
  const D = shot.end - shot.start;
  const cam = camKeys(lt, [[0, TIGHT[0] - 10, TIGHT[1] + 16, TIGHT[2] - 0.1], [D - 0.04, ...TIGHT]], E.outCubic);
  gmHookPlace(cam, t, {});
  return {};
};

// ---------------------------------------------------------------- the guess: up the column, the clock
function gmClockState(t) {
  const c = cu();
  const n = t < c.tick1 ? 2 : t < c.tick0 ? 1 : 0;
  const last = n === 2 ? c.tick2 : n === 1 ? c.tick1 : c.tick0;
  return { n, k: popK(t, c.tick2, c.mush1 + 0.25, 0.12, 0.12), pulse: Math.max(0, 1 - (t - last) / 0.18) };
}
SC.guess = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start;
  const cam = camKeys(lt, [[0, 600, 1240, 1.05], [D, 690, 300, 1.12]], E.inOutSine);
  gmWorld(cam, t, {
    dy: 320,
    sign: { nailed: true, x: GM_BOARD[0], by: GM_BOARD[1], txt: 'TREE', s: GM_SIGN_S },
    hero: (c2) => gmHero(c2, t, { x: GM.heroX, face: GF.up, headRot: 0.1 }),
  });
  const ck = gmClockState(t);
  gmClock(790, 580, ck.n, ck.k, ck.pulse);
  return {};
};
SC.top = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start;
  const cam = camKeys(lt, [[0, 735, -330, 1.75], [D, 725, -380, 1.95]], E.inOutSine);
  gmWorld(cam, t, { dy: 420 });
  // the reveal: a burst round the dome on "Mushroom."
  const k = popK(t, c.ding, c.ding + 0.6, 0.06, 0.3);
  if (k > 0) {
    applyCam(cam);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2, r0 = 190, r1 = 190 + 110 * k;
      const x = GM.colX, y = -470;
      line(ctx, x + Math.cos(a) * r0, y + Math.sin(a) * r0 * 0.8, x + Math.cos(a) * r1, y + Math.sin(a) * r1 * 0.8, 9, '#FFF3B0');
      line(gctx, x + Math.cos(a) * r0, y + Math.sin(a) * r0 * 0.8, x + Math.cos(a) * r1, y + Math.sin(a) * r1 * 0.8, 20, rgba('#FFD447', 0.7));
    }
  }
  const ck = gmClockState(t);
  gmClock(790, 580, ck.n, ck.k, ck.pulse, ck.n === 0 ? '#FFE2E2' : '#FFFFFF');
  return {};
};

// ---------------------------------------------------------------- tall: the 8 M bracket, his sign flips
function gmBracket(cam, t, k, x) {
  if (k <= 0.001) return;
  const yb = GM.gy, yt = GM.gy - GM.colH, yk = lerp(yb, yt, E.inOutSine(k));
  const a = toScreen(cam, x, yb), b = toScreen(cam, x, yk);
  screenSpace();
  line(ctx, a[0], a[1], b[0], b[1], 9, '#FFE36A'); line(gctx, a[0], a[1], b[0], b[1], 22, rgba('#FFD447', 0.6));
  for (let m = 0; m <= 8; m++) {
    const y = lerp(yb, yt, m / 8);
    if (y < yk - 1) continue;
    const p = toScreen(cam, x, y);
    line(ctx, p[0] - (m % 4 === 0 ? 30 : 18), p[1], p[0] + 4, p[1], 7, '#FFE36A');
  }
  line(ctx, a[0] - 26, a[1], a[0] + 26, a[1], 9, '#FFE36A');
  if (k > 0.98) line(ctx, b[0] - 26, b[1], b[0] + 26, b[1], 9, '#FFE36A');
  const mid = toScreen(cam, x, lerp(yb, yk, 0.72));
  gmTag('8 M', mid[0] + 100, mid[1], clamp((k - 0.35) / 0.3), '#FFE36A', 96, -0.04);
}
SC.tall = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start;
  const cam = camKeys(lt, [[0, 640, 420, 0.585], [D, 645, 410, 0.6]], E.inOutSine);
  const fl = snapRamp(t, c.flip, c.flip + 0.3, { pre: 0.03, ant: 0.06 });
  gmWorld(cam, t, {
    sign: { nailed: true, x: GM_BOARD[0], by: GM_BOARD[1], txt: 'TREE', txt2: 'MUSHROOM', flip: clamp(fl), s: GM_SIGN_S * 1.35 },
    hero: (c2) => gmHero(c2, t, { x: GM.heroX, face: fl > 0.5 ? GF.oops : GF.up, headRot: fl > 0.5 ? -0.1 : 0.1,
      armR: fl > 0.05 && fl < 0.95 ? { e: [110, -320], w: [200, -370] } : undefined, handR: 'open' }),
  });
  gmBracket(cam, t, r2(t, c.bracket, c.bracket_end), GM.colX + 210);
  return {};
};
SC.giraffe = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start;
  const cam = camKeys(lt, [[0, 800, 560, 0.74], [D, 790, 520, 0.8]], E.inOutSine);
  const neck = snapRamp(t, c.neck, c.short, { pre: 0.04, ant: 0.1, over: 1.06 });
  const turn = snapRamp(t, c.double, c.double + 0.14, { pre: 0.03, ant: 0.05 });
  const walkIn = 1 - E.outCubic(r2(t, shot.start, c.neck, (x) => x));
  gmWorld(cam, t, {
    dy: 180,
    sign: { nailed: true, x: GM_BOARD[0], by: GM_BOARD[1], txt: 'MUSHROOM', s: GM_SIGN_S * 1.15 },
    hero: (c2) => gmHero(c2, t, { x: GM.heroX, face: GF.upR, headRot: 0.12 }),
    after: () => {
      const g = gmGiraffe(ctx, 1085 + 420 * walkIn, GM.gy + 20, { t, neck, turn, eyesWide: turn, walk: walkIn > 0.02 ? 1 : 0,
        look: turn > 0.5 ? [0, 0.1] : [-0.6, -1], headRot: -0.05 * neck * (1 - turn) });
      // the scale mark: how far up it got
      if (t > c.short + 0.1) {
        const p = toScreen(cam, GM.colX, g.head[1] - 60);
        const k = popK(t, c.short + 0.1, shot.end + 1, 0.1, 0.1);
        screenSpace();
        line(ctx, p[0] - 140 * k, p[1], p[0] + 140 * k, p[1], 8, '#FF6A3D');
        applyCam(cam);
      }
    },
  });
  return {};
};

// ---------------------------------------------------------------- knees: the plants of the time, 400 million years ago
SC.knees = (lt, t, shot) => {
  const c = cu();
  if (t >= c.cut_knee) {
    // ECU at knee height: the tallest plant's tip taps his knee; the millipede rides it
    const lt2 = t - c.cut_knee, D2 = shot.end - c.cut_knee;
    const cam = camKeys(lt2, [[0, 470, 1430, 3.6], [D2, 476, 1436, 3.9]], E.inOutSine);
    const tap = popK(t, c.touch, c.touch + 0.35, 0.06, 0.25);
    gmWorld(cam, t, {
      front: false,
      hero: (c2) => gmHero(c2, t, { x: GM.heroX, face: GF.knee, headRot: 0.05 }),
      after: () => {
        // the star plant: a sprig right in front of his knee, its tip bending onto it
        gmSprig(ctx, 455, GM.gy + 30, 165, 4321, t, { lean: 0.06 + 0.08 * tap, sway: 0.3 });
        gmMillipede(ctx, { x: 448, y: 1498 - 10 * Math.sin(t * 3), ang: -Math.PI / 2 + 0.25, s: 0.55, t, walk: 0.8, look: [0.4, -0.6] });
        gmSprig(ctx, 560, GM.gy + 60, 150, 4322, t, { sway: 0.5 });
        gmSprig(ctx, 360, GM.gy + 70, 150, 4323, t, { sway: 0.5 });
        if (tap > 0.05) {
          screenSpace();
          const p = toScreen(cam, 470 - 36, GM.gy - 118);
          gmTag('KNEE HIGH', 540, 520, popK(t, c.touch, shot.end + 1, 0.1, 0.1), '#7FE9FF', 82, -0.05);
          for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.35; line(ctx, p[0] + Math.cos(a) * 60, p[1] + Math.sin(a) * 60, p[0] + Math.cos(a) * (60 + 50 * tap), p[1] + Math.sin(a) * (60 + 50 * tap), 6, '#FFFFFF'); }
          applyCam(cam);
        }
      },
    });
    return {};
  }
  const D = c.cut_knee - shot.start;
  const cam = camKeys(lt, [[0, 520, 1330, 1.45], [D, 500, 1370, 1.55]], E.inOutSine);
  gmWorld(cam, t, {
    dy: -180,
    hero: (c2) => gmHero(c2, t, { x: GM.heroX, face: GF.down, headRot: -0.05, headDY: 8, armL: { e: [-110, -310], w: [-150, -240] }, armR: { e: [110, -310], w: [150, -240] } }),
  });
  gmTag('400 MILLION YEARS AGO', 540, 560, popK(t, c.label, shot.end + 1, 0.12, 0.1), '#FFE36A', 70, -0.03);
  return {};
};

// ---------------------------------------------------------------- everywhere: the plain from above
SC.everywhere = (lt, t, shot) => {
  const c = cu();
  let cam, dy;
  if (t < c.cut_every) {
    const k = E.inOutCubic(r2(t, shot.start, c.cut_every, (x) => x));
    cam = { x: 560, y: lerp(1180, 1060, k), zoom: Math.exp(lerp(Math.log(0.95), Math.log(0.5), k)), rot: 0 };
    dy = lerp(0, -260, k);
  } else {
    const k = E.outCubic(r2(t, c.cut_every, shot.end, (x) => x));
    cam = { x: 560, y: lerp(1010, 990, k), zoom: lerp(0.4, 0.36, k), rot: 0 };
    dy = lerp(-420, -470, k);
  }
  gmWorld(cam, t, { dy, popT: c.pop, front: false,
    after: () => { gmColumn(ctx, -260, GM.gy + 420, 330, 2700, { seed: 31 }); gmColumn(ctx, 1380, GM.gy + 460, 350, 2800, { seed: 32 }); },
    hero: (c2) => gmHero(c2, t, { x: GM.heroX, face: GF.wow, headRot: 0.05, armL: { e: [-120, -330], w: [-170, -420] }, armR: { e: [120, -330], w: [175, -430] }, hand: 'spread' }) });
  return {};
};

// ---------------------------------------------------------------- trees: COMING SOON
SC.trees = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start;
  const cam = camKeys(lt, [[0, 1090, 1270, 1.2], [D, 1094, 1278, 1.26]], E.inOutSine);
  const tap = t > c.watch ? 0.5 + 0.5 * Math.sin((t - c.watch) * 22) : 0;
  const n = 30000000 * E.outCubic(r2(t, c.count, c.away + 0.1, (x) => x));
  gmWorld(cam, t, {
    hero: (c2) => gmHero(c2, t, {
      x: 1230, face: t > c.watch - 0.1 ? GF.annoyed : GF.look, headRot: -0.06,
      armL: t > c.watch - 0.25 ? { e: [-60, -280], w: [10, -330] } : undefined,
      armR: t > c.watch - 0.25 ? { e: [90, -300], w: [30, -345 - 10 * tap] } : undefined,
      handR: t > c.watch - 0.25 ? 'point' : 'open',
      post: (lc, r, st) => {   // the watch on his left wrist
        const w = gmWrist(st, r, 'L');
        paint(() => { circle(lc, w[0], w[1] - 6, 16, '#2A2A3A'); circle(lc, w[0], w[1] - 6, 11, '#F4F4F4'); line(lc, w[0], w[1] - 6, w[0] + 6, w[1] - 12, 3, '#2A2A3A'); });
      },
    }),
    after: () => gmSoon(ctx, 975, GM.gy + 30, t, { k: r2(t, c.soon, c.soon + 0.3, (x) => x), n }),
  });
  return {};
};

// ---------------------------------------------------------------- sun: plants eat sunlight (a sunbathing sprig)
function gmSunPlant(c, x, y, t, k) {
  const sway = 0.04 * Math.sin(t * 2.2);
  actor(() => {
    line(c, x, y, x + 2, y - 62, 11, GM_PAL.stemDk);
    // two arms raised to the sun, each forking at the tip into knobs
    for (const sd of [-1, 1]) {
      const a = sd * (0.55 + 0.12 * k) + sway, L = 52;
      const ex = x + 2 + Math.sin(a) * L, ey = y - 62 - Math.cos(a) * L;
      line(c, x + 2, y - 62, ex, ey, 9, GM_PAL.stem);
      for (const s2 of [-1, 1]) {
        const a2 = a + s2 * 0.35, fx = ex + Math.sin(a2) * 26, fy = ey - Math.cos(a2) * 26;
        line(c, ex, ey, fx, fy, 7, GM_PAL.stem); ellipse(c, fx, fy - 5, 7, 11, GM_PAL.knob, a2);
      }
    }
  });
  paint(() => {
    // sunglasses and a smile on the stem
    const fy = y - 40;
    ellipse(c, x - 9, fy, 10, 8, '#14141E'); ellipse(c, x + 13, fy, 10, 8, '#14141E'); line(c, x - 1, fy - 2, x + 5, fy - 2, 2.5, '#14141E');
    line(c, x - 19, fy - 2, x - 25, fy - 6, 2.5, '#14141E'); line(c, x + 23, fy - 2, x + 29, fy - 6, 2.5, '#14141E');
    ellipse(c, x - 12, fy - 3, 3.5, 2.2, rgba('#FFFFFF', 0.85)); ellipse(c, x + 10, fy - 3, 3.5, 2.2, rgba('#FFFFFF', 0.85));
    c.beginPath(); c.arc(x + 2, fy + 12, 7, 0.2, Math.PI - 0.2); c.lineWidth = 2.5; c.strokeStyle = '#1D3A12'; c.stroke();
  });
}
SC.sun = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start;
  const cam = camKeys(lt, [[0, 304, 1520, 4.5], [D, 306, 1516, 4.75]], E.inOutSine);
  gmWorld(cam, t, { dy: 160, front: false, noCol: true, grow: 0.0001, sunX: 1040, sunH: 640,
    after: () => {
      const k = r2(t, c.shades - 0.4, c.shades + 0.2);
      ctx.save(); ctx.translate(300, GM.gy); ctx.scale(1.5, 1.5); ctx.translate(-300, -GM.gy);
      gmSunPlant(ctx, 300, GM.gy, t, k);
      ctx.restore();
      // sun rays falling on it, sparkling
      for (let i = 0; i < 5; i++) {
        const x0 = 300 + 220 + i * 40, y0 = GM.gy - 300 - i * 30;
        line(gctx, x0, y0, 300 + (i - 2) * 14, GM.gy - 100, 8, rgba('#FFE9A0', 0.16 + 0.08 * Math.sin(t * 6 + i)));
      }
      for (let i = 0; i < 8; i++) {
        const a = hash(i * 2.3) * Math.PI * 2, d = 50 + 30 * hash(i * 1.1), tw = 0.5 + 0.5 * Math.sin(t * 9 + i * 1.7);
        const sx = 300 + Math.cos(a) * d, sy = GM.gy - 110 + Math.sin(a) * d * 0.7;
        line(ctx, sx - 6 * tw, sy, sx + 6 * tw, sy, 2.5, '#FFFFFF'); line(ctx, sx, sy - 6 * tw, sx, sy + 6 * tw, 2.5, '#FFFFFF');
        softDot(gctx, sx, sy, 14, '#FFF3B0', tw);
      }
    } });
  return {};
};

// ---------------------------------------------------------------- mud: the threads eat the rot
SC.mud = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start;
  const cam = camKeys(lt, [[0, 600, 1300, 1.25], [c.open - shot.start, 610, 1320, 1.2], [c.open - shot.start + 0.5, 640, 1800, 0.84], [D, 650, 1820, 0.82]], E.inOutCubic);
  const lift = snapRamp(t, c.foot, c.foot + 0.2) ;
  gmWorld(cam, t, {
    front: false,
    cut: { cut: r2(t, c.open, c.open + 0.35, E.outCubic), reach: r2(t, c.threads, c.threads + 0.7, E.inOutSine), slurp: t - c.slurp },
    hero: (c2) => gmHero(c2, t, { x: GM.heroX - 40, face: t > c.foot - 0.05 ? GF.gross : GF.down, headRot: 0.05, headDY: 8,
      legL: { a: 0.07 + 0.5 * lift, b: -0.9 * lift }, armL: { e: [-110, -320], w: [-150, -250 - 40 * lift] }, armR: { e: [110, -320], w: [150, -250 - 40 * lift] } }),
  });
  { const rb = GMG.rot.reduce((m, q) => (Math.abs(q.x - 380) + Math.abs(q.y - 1900) < Math.abs(m.x - 380) + Math.abs(m.y - 1900) ? q : m), GMG.rot[0]);
    const p = toScreen(cam, rb.x, rb.y);
    gmTag('ROT', clamp(p[0], 240, 840), clamp(p[1] - 120, 640, 1010), popK(t, c.rot - 0.05, shot.end + 1, 0.1, 0.1), '#C9E26A', 70, 0.04); }
  return {};
};

// ---------------------------------------------------------------- the tree of life signpost
// A big wooden signpost of life on the plain: PLANTS, ANIMALS, FUNGI. The column's little icon stands on the FUNGI arm
// beside a mushroom (a character); the mushroom shoves it off; a new branch shoots out of the trunk and catches it (???);
// the branch creaks, snaps and falls: GONE.
const LIFE = { x: 700, by: GM.gy, top: 330, plants: [330, 560], animals: [700, 220], fungi: [960, 740], armP: 800, armF: 970, lost: 1060 };
const GM_ICON_AT = [830, 924];          // the column icon's foot on the FUNGI arm
const GM_SHROOM_AT = [935, 906];        // the mushroom's foot on the FUNGI arm (it shoves the icon LEFT)
const GM_CATCH = [500, 1044];           // where the new branch (out to the left) catches it
const GM_BR_L = 360;                    // the new branch's length
// the icon's lob, from the shove to the catch (it carries across the cut from the CU into the wide)
function gmIconLob(t) {
  const c = cu(), t0 = c.shove + 0.1, t1 = c.branch + 0.15;
  if (t < t0) return { x: GM_ICON_AT[0], y: GM_ICON_AT[1], rot: 0, flying: false };
  const u = clamp((t - t0) / (t1 - t0));
  return { x: lerp(GM_ICON_AT[0], GM_CATCH[0], u), y: lerp(GM_ICON_AT[1], GM_CATCH[1] - 24, u) - 420 * Math.sin(Math.PI * u), rot: -2 * Math.PI * u, flying: u < 1 };
}
function gmPlacard(c, x, y, r, rim, label, icon, k = 1) {
  if (k <= 0.01) return;
  c.save(); c.translate(x, y); c.scale(k, k);
  circle(c, 0, 0, r + 12, '#5A3A20'); circle(c, 0, 0, r, '#FFF8EA');
  paint(() => {
    c.lineWidth = 12; c.strokeStyle = rim; c.beginPath(); c.arc(0, 0, r - 10, 0, Math.PI * 2); c.stroke();
    icon(c, r);
    if (label) {
      c.font = `400 ${Math.round(r * 0.5)}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle';
      const w = c.measureText(label).width + 36;
      c.fillStyle = '#5A3A20'; rrect(c, -w / 2, r + 18, w, r * 0.62, 12); c.fill();
      c.fillStyle = '#FFF8EA'; c.fillText(label, 0, r + 18 + r * 0.32);
    }
  });
  c.restore();
}
const gmIconLeaf = (c, r) => { ellipse(c, 0, -4, r * 0.32, r * 0.55, '#3E9C3A', 0.6); line(c, -r * 0.25, r * 0.35, r * 0.2, -r * 0.4, 6, '#2A6E28'); };
const gmIconPaw = (c, r) => { ellipse(c, 0, r * 0.12, r * 0.28, r * 0.22, '#C9762E'); for (const [dx, dy] of [[-0.3, -0.22], [-0.1, -0.38], [0.12, -0.38], [0.32, -0.22]]) ellipse(c, dx * r, dy * r, r * 0.1, r * 0.13, '#C9762E'); };
const gmIconShroom = (c, r) => { c.fillStyle = '#F2E6CF'; c.fillRect(-r * 0.12, -r * 0.05, r * 0.24, r * 0.42); c.fillStyle = '#E0322A'; c.beginPath(); c.ellipse(0, -r * 0.05, r * 0.42, r * 0.32, 0, Math.PI, 0); c.closePath(); c.fill(); circle(c, -r * 0.16, -r * 0.2, r * 0.06, '#FFFFFF'); circle(c, r * 0.14, -r * 0.24, r * 0.05, '#FFFFFF'); };
const gmIconQ = (c, r) => { c.font = `400 ${Math.round(r * 0.85)}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#7A3AC8'; c.fillText('???', 0, 6); };
function gmMiniCol(c, x, y, s, rot = 0) {   // the column as a little icon, its foot at (x, y)
  c.save(); c.translate(x, y); c.rotate(rot);
  gmColumn(c, 0, 0, 52 * s, 170 * s, { seed: 7 });
  c.restore();
}
// the mushroom on the FUNGI arm, a character: (x, y) its foot; bump 0..1 a hip-bump to the left; look -1 left .. 1 right
function gmShroomChar(c, x, y, t, bump = 0, look = -1, s = 1.6) {
  c.save(); c.translate(x - 40 * Math.sin(Math.PI * clamp(bump)), y); c.scale(s, s); c.rotate(-0.4 * Math.sin(Math.PI * clamp(bump)));
  actor(() => {
    c.fillStyle = '#F4E8D2'; rrect(c, -20, -70, 40, 72, 14); c.fill();
    c.fillStyle = '#E0322A'; c.beginPath(); c.ellipse(0, -66, 62, 46, 0, Math.PI, 0); c.closePath(); c.fill();
  });
  paint(() => {
    circle(c, -26, -88, 9, '#FFFFFF'); circle(c, 18, -96, 7, '#FFFFFF'); circle(c, 36, -76, 6, '#FFFFFF');
    for (const sd of [-1, 1]) { ellipse(c, sd * 9, -44, 6, 8, '#FFFFFF'); circle(c, sd * 9 + 3 * look, -43, 3.5, '#1A1010'); }
    line(c, -8, -26, 8, -28, 3, '#5A2A18');
    line(c, -16, -58, -3, -53, 3, '#5A2A18'); line(c, 3, -53, 16, -58, 3, '#5A2A18');   // a frown
  });
  c.restore();
}
// o: {newK 0..1 (the new branch), crack 0..1, fall 0..1, held (the icon on the new branch), qK (the ??? placard)}
function gmLife(c, t, o = {}) {
  const x = LIFE.x, by = LIFE.by;
  actor(() => {
    c.fillStyle = GM_PAL.woodDk; c.fillRect(x - 48, LIFE.top, 96, by - LIFE.top + 10);
    c.fillStyle = GM_PAL.wood; c.fillRect(x - 38, LIFE.top, 76, by - LIFE.top + 10);
    line(c, x, LIFE.armP, LIFE.plants[0] + 30, LIFE.plants[1] + 150, 52, GM_PAL.woodDk);
    line(c, x, LIFE.armF, LIFE.fungi[0] + 20, LIFE.armF - 60, 52, GM_PAL.woodDk);
    line(c, x, LIFE.armF - 6, LIFE.fungi[0] + 10, LIFE.armF - 66, 34, GM_PAL.wood);
  });
  gmPlacard(c, LIFE.plants[0], LIFE.plants[1], 125, '#3E9C3A', 'PLANTS', gmIconLeaf);
  gmPlacard(c, LIFE.animals[0], LIFE.animals[1], 125, '#E08A2E', 'ANIMALS', gmIconPaw);
  gmPlacard(c, LIFE.fungi[0], LIFE.fungi[1], 125, '#7A3AC8', 'FUNGI', gmIconShroom);
  const nk = clamp(o.newK || 0);
  if (nk > 0.001) {
    const fall = clamp(o.fall || 0), ang = 0.1 - fall * 1.35, L = GM_BR_L * E.outBack(nk, 1.4);
    const rx = x - 40 - 120 * fall, ry = LIFE.lost + 300 * fall * fall;
    const ex = rx - Math.cos(ang) * L, ey = ry - Math.sin(ang) * L;
    actor(() => { line(c, rx, ry, ex, ey, 46, GM_PAL.woodDk); line(c, rx, ry - 6, ex, ey - 6, 30, GM_PAL.wood); });
    if (o.crack > 0 && fall <= 0) paint(() => { const ck = clamp(o.crack); poly(c, [[x - 46, ry - 24], [x - 62, ry - 8], [x - 50, ry + 4], [x - 66, ry + 22 * ck]], 5, '#2A1A10'); });
    if (o.qK > 0) gmPlacard(c, ex + 10, ey - 150, 100, '#7A3AC8', '', gmIconQ, E.outBack(clamp(o.qK), 1.6));
    if (o.held) { const u = 160 / Math.max(1, L); gmMiniCol(c, lerp(rx, ex, Math.min(1, u)), lerp(ry, ey, Math.min(1, u)) - 22, 1.5, -ang * 0.8); }
  }
}
SC.twist = (lt, t, shot) => {
  const c = cu();
  const shove = snapRamp(t, c.shove, c.shove + 0.18, { pre: 0.03, ant: 0.06 });
  const drawPost = () => {
    gmLife(ctx, t, {});
    gmShroomChar(ctx, GM_SHROOM_AT[0], GM_SHROOM_AT[1], t, Math.sin(Math.PI * clamp(shove)), -1);
    const ic = gmIconLob(t);
    gmMiniCol(ctx, ic.x, ic.y, 1.5, ic.rot);
  };
  if (t >= c.cut_wasnt) {
    const lt2 = t - c.cut_wasnt, D2 = shot.end - c.cut_wasnt;
    const cam = camKeys(lt2, [[0, 860, 880, 1.8], [D2, 850, 890, 1.9]], E.inOutSine);
    gmWorld(cam, t, { dy: 120, noCol: true, front: false, after: drawPost });
    return {};
  }
  const D = c.cut_wasnt - shot.start;
  const cam = camKeys(lt, [[0, 710, 770, 0.85], [D, 716, 760, 0.88]], E.inOutSine);
  gmWorld(cam, t, { dy: 60, noCol: true, before: drawPost, hero: (c2) => gmLifeHero(c2, t, GF.upL, 0) });
  return {};
};
function gmLifeHero(cam, t, face, flip) {
  return gmHero(cam, t, { x: 1010, face, headRot: -0.1,
    armL: { e: [-110, -330], w: [-150, -420] }, handL: 'open',
    post: (lc, r, st) => { const w = gmWrist(st, r, 'L'); gmSign(lc, { x: w[0], by: w[1] + 120, txt: 'MUSHROOM', txt2: '???', flip: clamp(flip), s: 0.7, held: true }); } });
}
SC.gone = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start;
  const cam = camKeys(lt, [[0, 700, 800, 0.85], [D, 706, 815, 0.89]], E.inOutSine);
  const caught = c.branch + 0.15;
  const nk = r2(t, shot.start, caught, E.outCubic);
  const fall = E.inQuad(r2(t, c.snap, c.thud, (x) => x));
  const crack = r2(t, c.creak, c.snap);
  const wob = t > c.creak && t < c.snap ? 0.014 * Math.sin((t - c.creak) * 40) : 0;
  const dust = popK(t, c.thud, c.thud + 1.4, 0.05, 0.4);
  const fl = snapRamp(t, c.qq, c.qq + 0.26, { pre: 0.02, ant: 0.05 });
  gmWorld(cam, t, { dy: 60, noCol: true,
    before: () => {
      ctx.save(); ctx.translate(LIFE.x, LIFE.lost); ctx.rotate(wob); ctx.translate(-LIFE.x, -LIFE.lost);
      gmLife(ctx, t, { newK: nk, crack, fall, held: t >= caught, qK: r2(t, c.tip, c.tip + 0.25, (x) => x) });
      ctx.restore();
      gmShroomChar(ctx, GM_SHROOM_AT[0], GM_SHROOM_AT[1], t, 0, t > c.snap ? -1 : -1);
      const ic = gmIconLob(t);
      if (ic.flying) gmMiniCol(ctx, ic.x, ic.y, 1.5, ic.rot);
    },
    hero: (c2) => gmLifeHero(c2, t, t > c.thud ? GF.dusty : t > c.snap ? GF.shockL : GF.upL, fl),
    after: () => {
      if (dust > 0) for (let i = 0; i < 26; i++) {
        const a = Math.PI * (1 + hash(i * 1.7)), d = 80 + 480 * dust * hash(i * 2.9);
        ellipse(ctx, 560 + Math.cos(a) * (d * 1.15), GM.gy - 30 + Math.sin(a) * d * 0.45, 46 * dust + 12, 32 * dust + 10, i % 2 ? '#E6C49A' : '#D3A97A');
      }
    } });
  return {};
};

// ---------------------------------------------------------------- the button: ??? -> tossed; the millipede shrugs
SC.button = (lt, t, shot) => {
  const c = cu();
  const shrug = snapRamp(t, c.shrug, c.shrug + 0.18, { pre: 0.03, ant: 0.06 });
  const mil = { x: 690, y: 985, ang: -Math.PI / 2, s: 1.0, t, walk: 0, shrug, look: shrug > 0.3 ? [0, 0] : [-0.9, 0.4] };
  if (t >= c.cut_neither) {
    const lt2 = t - c.cut_neither, D2 = shot.end - c.cut_neither;
    const cam = camKeys(lt2, [[0, 580, 1150, 2.05], [D2, 586, 1156, 2.12]], E.inOutSine);
    const yank = snapRamp(t, c.neither - 0.05, c.toss, { pre: 0.02, ant: 0.05 });
    const toss = r2(t, c.toss, c.toss + 0.55, (x) => x);
    gmWorld(cam, t, {
      millipede: mil,
      hero: (c2) => gmHero(c2, t, { x: GM.heroX, face: GF.toss, headRot: -0.08,
        armR: toss > 0 ? { e: [150, -400], w: [120 - 60 * toss, -500 - 60 * toss] } : { e: [120, -320], w: [lerp(150, 230, 1 - yank), -360 - 40 * yank] }, handR: 'open' }),
      after: () => {
        if (toss <= 0) gmSign(ctx, { nailed: true, x: GM_BOARD[0] - 90 * yank, by: GM_BOARD[1] - 40 * yank, txt: '???', s: GM_SIGN_S, tilt: -0.15 * yank });
        else gmSign(ctx, { nailed: true, x: GM_BOARD[0] - 90 - 520 * toss, by: GM_BOARD[1] - 40 - 700 * toss + 900 * toss * toss, txt: '???', s: GM_SIGN_S, tilt: -0.15 - 6 * toss });
      },
    });
    return {};
  }
  const D = c.cut_neither - shot.start;
  const cam = camKeys(lt, [[0, 600, 1240, 1.45], [D, 596, 1230, 1.55]], E.inOutSine);
  gmWorld(cam, t, {
    sign: { nailed: true, x: GM_BOARD[0], by: GM_BOARD[1], txt: '???', s: GM_SIGN_S },
    millipede: mil,
    hero: (c2) => gmHero(c2, t, { x: GM.heroX, face: t > c.tree2 - 0.1 ? GF.cam : GF.look, headRot: 0 }),
  });
  return {};
};

// ---------------------------------------------------------------- the cover: him tiny at the foot of the column
SC.cover = (lt, t, shot) => {
  const cam = { x: 640, y: 640, zoom: 0.8, rot: 0 };
  gmWorld(cam, 0.3, {
    sign: { nailed: true, x: GM_BOARD[0], by: GM_BOARD[1], txt: 'MUSHROOM', s: GM_SIGN_S * 1.15 },
    millipede: { x: 690, y: 985, ang: -Math.PI / 2, s: 1.0, t: 0.3, walk: 0, look: [-0.9, 0.3] },
    hero: (c2) => gmHero(c2, 0.3, { x: GM.heroX - 70, face: GF.wow, headRot: 0.1, armL: { e: [-120, -330], w: [-170, -420] }, armR: { e: [120, -330], w: [150, -440] }, hand: 'spread' }),
  });
  gmBracket(cam, 0.3, 1, GM.colX + 210);
  gmTag('8-METRE MUSHROOM', 540, 300, 1, '#FFE36A', 110, -0.04);
  return { noCaptions: true };
};

function initScenes2() {
  initGM();
}
