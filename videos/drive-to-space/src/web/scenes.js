// You Could DRIVE to Space in an Hour: the shots. Each SC.<id>(lt, t, shot) draws one frame (lt = seconds inside the shot,
// t = seconds in the video) and returns post options for main.js. Every beat comes from a cue: cu().name.
// The worlds and props are in ds_world.js.
'use strict';

const cu = () => TLd.cues;

// ---------------------------------------------------------------- the light of each place
const DS_DAYL = { ...LIGHTS.day, pool: 0.12, halo: 0.05 };
const DS_SPACEL = { ...LIGHTS.night, pool: 0.22, halo: 0.04, rim: [0.55, 0.75, 1.0], rimAmt: 1.1 };
const DS_GRAPHL = { ...LIGHTS.diagram, pool: 0.1 };
const DS_SCREENL = { ...LIGHTS.screen, pool: 0.28 };
setLights({
  hook: DS_DAYL, loop: DS_DAYL, snacks: DS_DAYL, rise: DS_DAYL, answer: DS_DAYL, its: DS_DAYL, steep: DS_DAYL, three: DS_DAYL,
  half: DS_DAYL, jet: DS_DAYL, black: { ...LIGHTS.day, pool: 0.16 }, nav: DS_SCREENL, drive: DS_SCREENL, line100: DS_GRAPHL,
  limp: DS_SPACEL, months: DS_SPACEL, skin: DS_GRAPHL, apple: { ...LIGHTS.sunset, pool: 0.18 }, peel: DS_GRAPHL, moon: DS_GRAPHL,
  cover: DS_DAYL,
});

// ---------------------------------------------------------------- his faces
const DS_FIERCE = { eyeOpen: 0.82, pupil: 0.95, lookX: 0, lookY: -0.1, browY: -0.45, browTilt: -1.0, mouth: 'grin', mouthOpen: 0.8, blink: 0, cross: 0 };
const DS_THRILL = { eyeOpen: 1.2, pupil: 0.8, lookX: 0, lookY: -0.2, browY: 1.1, browTilt: 0.2, mouth: 'grin', mouthOpen: 1, blink: 0, cross: 0 };
const DS_DEADPAN = { eyeOpen: 0.86, pupil: 1, lookX: 0, lookY: 0, browY: 0.15, browTilt: -0.25, mouth: 'flat', mouthOpen: 0.1, blink: 0.38, cross: 0 };
const DS_WOW = { eyeOpen: 1.32, pupil: 0.6, lookX: 0.35, lookY: -0.55, browY: 1.3, browTilt: 0.4, mouth: 'o', mouthOpen: 0.75, blink: 0, cross: 0 };
const DS_GLUM = { eyeOpen: 0.95, pupil: 0.95, lookX: 0, lookY: 0.1, browY: 0.9, browTilt: 1.35, mouth: 'wavy', mouthOpen: 0.4, blink: 0.3, cross: 0 };
const DS_PROUD = { eyeOpen: 1, pupil: 1, lookX: 0.6, lookY: 0, browY: 0.6, browTilt: -0.1, mouth: 'grin', mouthOpen: 0.9, blink: 0, cross: 0 };

// ---------------------------------------------------------------- him at the wheel, through the windscreen
// A: {face, grip 0..1 (the wheel yanked up toward him), wheelRot, lean, headRot, headDY, frizz, beard, hands: 'wheel' | 'shrug' |
// 'thumbR' (left hand on the wheel, right thumb up)}
const DS_HX = 400, DS_HY = 1452, DS_HS = 1.8;
function dsDriverWV(cam, t, A = {}) {
  const g = A.grip || 0, wy = 1270 - 64 * g, wr = A.wheelRot || 0;
  const L = (sx, sy) => [(sx - DS_HX) / DS_HS, (sy - DS_HY) / DS_HS];
  const rim = (a) => L(400 + 160 * Math.sin(a), wy - 110 * Math.cos(a));
  const onRim = (sd) => { const p = rim(sd * 0.95 + wr); return { e: [p[0] + sd * 58, p[1] + 28 - 22 * g], w: [p[0] - sd * 4, p[1] + 8] }; };
  let armL = onRim(-1), armR = onRim(1), hand;
  const sh = clamp(A.shrug || 0);
  if (sh > 0) {
    const up = (sd) => ({ e: [sd * 130, -100], w: [sd * 80, -160] });
    armL = armMix(armL, up(-1), sh); armR = armMix(armR, up(1), sh);
  }
  if (A.hands === 'thumbR') { armR = { e: [150, -140], w: [128, -236] }; hand = 'thumbR'; }
  return dsHero(cam, t, {
    x: DS_HX, y: DS_HY, s: DS_HS, face: A.face, lean: A.lean || 0, armL, armR, hand: hand || 'open', headRot: A.headRot || 0,
    headDY: A.headDY || 0, frizz: A.frizz || 0, beard: A.beard || 0, hair: A.hair || 0,
    post: (lc, r, st) => {
      if (sh < 0.5) dsWheel(lc, 400, wy, 160, 110, wr);
      if (sh < 0.5) actor(() => { lc.save(); lc.translate(st.x, st.y); lc.scale(st.s, st.s); drawHand(lc, r.wrL, r.armDirL, 'open', PAL, -1, t); if (A.hands !== 'thumbR') drawHand(lc, r.wrR, r.armDirR, 'open', PAL, 1, t); lc.restore(); });
    },
  });
}
// the little sat-nav on the dash (windscreen shots): a glowing screen with an arrow straight up
function dsNavMini(c, t, o = {}) {
  c.save(); c.translate(655, 1128);
  rrect(c, -64, -44, 128, 86, 14); c.fillStyle = '#16151F'; c.fill();
  rrect(c, -56, -36, 112, 70, 10); c.fillStyle = o.dest === 'MOON' ? '#1F2A66' : '#2F6FD8'; c.fill();
  paint(() => { dsFill(c, [[0, -28], [20, -4], [8, -4], [8, 24], [-8, 24], [-8, -4], [-20, -4]], '#FFFFFF'); });
  c.restore();
  wkGlowAt(655, 1128, 90, '#7FC4FF', 0.3);
}
// the sky rushing past behind the car (windscreen shots up in the air): clouds falling away, streaks, stars
function dsRush(km, t, o = {}) {
  dsSky(km, { sy: -t * 500 });
  screenSpace();
  const ca = clamp(1 - km / 13) * (o.clouds === undefined ? 1 : o.clouds);
  if (ca > 0.02) for (let i = 0; i < 8; i++) {
    const u = dsMod(t * (o.speed || 0.8) + i / 8, 1), ang = i * 2.39 + 0.5, rr = lerp(1150, 40, Math.pow(u, 0.55));
    wkCloud(ctx, 540 + Math.cos(ang) * rr * 0.8, 820 + Math.sin(ang) * rr, lerp(2.4, 0.15, u), ca * clamp(u * 8) * clamp((1 - u) * 4));
  }
  const sa = o.streak === undefined ? 1 : o.streak;
  if (sa > 0.01) paint(() => {
    for (let i = 0; i < 30; i++) {
      const ang = i * 2.399 + 0.2, u = dsMod(t * 2.6 + i * 0.137, 1), r0 = lerp(1250, 220, u), r1 = r0 - lerp(240, 60, u);
      line(ctx, 540 + Math.cos(ang) * r0, 820 + Math.sin(ang) * r0, 540 + Math.cos(ang) * r1, 820 + Math.sin(ang) * r1, lerp(5, 1.5, u), `rgba(255,255,255,${0.32 * sa * (1 - u)})`);
    }
  });
}

// ---------------------------------------------------------------- the hook: side on, the car tips up the bend (frame 0)
// tau: hook time (negative: the loop's run-up). The car (its middle at path length dssS) rolls into the bend, is
// pointing straight up by 0.9 s and climbs faster and faster; the camera rides along, tilting a little with it.
function dsHookEll(tau) {      // the windscreen view's road (snacks): metres along the highway before the bend
  const bend = Math.PI * DS_RB / 2, t0 = -0.40, t1 = 0.95;
  if (tau < t0) return 26 * (tau - t0);
  if (tau < t1) return bend * E.inOutCubic((tau - t0) / (t1 - t0));
  const d = tau - t1; return bend + 30 * d + 360 * d * d;
}
function dssS(tau) { if (tau < 0.9) return 110 + 1000 * tau; const d = tau - 0.9; return 1010 + 1000 * d + 2600 * d * d; }
function dssCam(tau) {
  const P = dssCarPose(dssS(tau - 0.04)), f = clamp(-P.ang / (Math.PI / 2));
  const C = dssLocal(P, 0, -200), zoom = lerp(1.0, 0.9, E.inOutSine(f)), rot = 0.13 * E.inOutSine(f);
  const sx = lerp(470, 600, E.inOutSine(f)), sy = lerp(890, 800, E.inOutSine(f));
  const dx = (sx - W / 2) / zoom, dy = (sy - H / 2) / zoom, c = Math.cos(-rot), sn = Math.sin(-rot);
  return { x: C[0] - (dx * c - dy * sn), y: C[1] - (dx * sn + dy * c), zoom, rot };
}
function dsHookSide(tau, t) {
  const c = cu(), s = dssS(tau), P = dssCarPose(s), cam = dssCam(tau), f = clamp(-P.ang / (Math.PI / 2));
  dssWorld(cam, t, { s0: s - 1600, s1: s + 2400 });
  // speed lines on the climb
  const climb = clamp((tau - 0.85) / 0.3);
  if (climb > 0.01) paint(() => {
    for (let i = 0; i < 14; i++) { const x = DSS.X0 + DSS.R - 60 - (i * 53) % 520, y0 = P.y - 900 + dsMod(i * 211 + t * 2600, 1800), L = 120 + 90 * (i % 3); line(ctx, x, y0, x, y0 + L, 5, `rgba(255,255,255,${0.45 * climb})`); }
  });
  const yank = snapRamp(tau, -0.22, 0.3, { pre: 0.14, ant: 0.1, over: 1.35 });
  const thrill = ramp(tau, 0.7, 1.0), burst = dsBump(tau, c.up - 0.06, 0.4);
  ctx.save(); ctx.translate(P.x, P.y); ctx.rotate(P.ang); ctx.scale(DSS.K, DSS.K);
  dsCarSide(ctx, t, {
    spin: s / 64, lights: 0.7, puff: 0.6 + 0.4 * climb + 0.6 * burst,
    dog: { wind: 1, look: [-0.3 + 0.6 * f, -0.3 * f], tongue: 1, mouth: 'pant', ph: 0.4, brow: 0.4 * thrill },
    hero: (win) => {
      const hc = dssCarCam(cam, P), wy = -258 + 14 * yank, wx = 100 - 16 * yank;
      dsHero(hc, t, {
        x: 42, y: -73.6, s: 0.8, face: lerpFace(DS_FIERCE, DS_THRILL, thrill), lean: -0.06 * yank,
        armL: { e: [118, -150], w: [(wx + 4 - 42) / 0.8, (wy + 22 + 73.6) / 0.8] }, armR: { e: [104, -176], w: [(wx - 6 - 42) / 0.8, (wy - 24 + 73.6) / 0.8] },
        headRot: 0.05 * yank - 0.04 * thrill, headDY: -8 * yank,
        pre: (lc) => { lc.save(); win(lc); lc.clip(); },
        post: (lc, r, st) => {
          lc.save(); lc.translate(wx, wy); lc.rotate(0.38); lc.beginPath(); lc.ellipse(0, 0, 11, 46, 0, 0, Math.PI * 2); lc.lineWidth = 12; lc.strokeStyle = '#2A2840'; lc.stroke(); lc.restore();
          dsHands(lc, r, st, t, 'open');
          lc.restore();
        },
      });
    },
  });
  ctx.restore();
  dssFore(cam, t);
  return { glow: 0.75 };
}
SC.hook = (lt, t) => dsHookSide(t, t);
SC.loop = (lt, t) => dsHookSide(t - TLd.duration, t);

// ---------------------------------------------------------------- 2. wide and low: the road stands on end; the cow looks up
SC.rise = (lt, t, shot) => {
  const c = cu(), u = inv(shot.start, shot.end, t), cam = { x: 540, y: lerp(980, 700, E.inOutSine(u)), zoom: lerp(1.0, 0.96, u), rot: 0 };
  dsSky(0.5, { y0: -200, y1: 1300 });
  wkLayers(cam, { hz: 1240, dy: 60 }, [
    [0.15, () => { for (const [x, y, s] of [[150, 600, 1.1], [520, 420, 0.8], [900, 700, 1.3], [700, 260, 0.6]]) wkCloud(ctx, x - 20 * t, y, s); }],
    [0.35, () => { ctx.fillStyle = '#7AA9E8'; ctx.beginPath(); ctx.moveTo(-300, 1250); for (let x = -300; x <= 1400; x += 60) ctx.lineTo(x, 1190 - 70 * Math.abs(Math.sin(x * 0.006)) - 30 * Math.sin(x * 0.017)); ctx.lineTo(1400, 1250); ctx.closePath(); ctx.fill(); }],
    [1, (c2) => {
      // fields in perspective, the highway to the bend, the road straight up
      const hz = 1240;
      for (let i = 0; i < 9; i++) { const y0 = hz + Math.pow(i / 9, 1.8) * 760, y1 = hz + Math.pow((i + 1) / 9, 1.8) * 760; ctx.fillStyle = ['#8FD84E', '#F0CB45', '#5FC34C', '#D6A85A', '#ACE061', '#72C046', '#F6DC6E', '#7CD05C', '#92DA4E'][i]; ctx.fillRect(-300, y0, 1700, y1 - y0 + 1); }
      dsFill(ctx, [[478, hz], [602, hz], [1040, 2000], [40, 2000]], '#A7D98A');
      dsFill(ctx, [[490, hz], [590, hz], [960, 2000], [120, 2000]], DS.road);
      wkPaint(() => {
        for (const sd of [-1, 1]) dsFill(ctx, [[540 + sd * 42, hz], [540 + sd * 46, hz], [540 + sd * 386, 2000], [540 + sd * 360, 2000]], DS.edge);
        for (let i = 0; i < 10; i++) { const a = Math.pow((i + dsMod(t * 2.2, 1)) / 10, 2.2), b = Math.pow((i + 0.45 + dsMod(t * 2.2, 1)) / 10, 2.2); dsFill(ctx, [[536 - 2 * a, hz + a * 760], [544 + 2 * a, hz + a * 760], [544 + 14 * b, hz + b * 760], [536 - 14 * b, hz + b * 760]], '#FFFFFF'); }
        for (let i = 0; i < 12; i++) { const a = Math.pow((i + 0.5) / 12, 2); for (const sd of [-1, 1]) line(ctx, 540 + sd * (70 + 560 * a), hz + a * 760, 540 + sd * (70 + 560 * a), hz + a * 760 - (10 + 90 * a), 3 + 9 * a, '#8A5A36'); }
      });
      // the bend: a darker band where the road turns up, then the ribbon to the sky (narrowing a little: we look up at it)
      dsFill(ctx, [[478, hz - 70], [602, hz - 70], [602, hz], [478, hz]], '#363A55');
      dsRoadV(ctx, 540, -3000, hz - 60, 124, -t * 900, { slab: 14 });
      // the car climbing it (from behind, so we see its roof), its smoke
      const cy = lerp(940, -420, Math.pow(u, 1.25)), s = lerp(0.62, 0.42, u);
      paint(() => { for (let i = 0; i < 9; i++) softDot(ctx, 540 + 8 * Math.sin(i * 1.7 + t * 3), cy + 90 + i * 70 * s * 1.8, 26 + 10 * i, '#F2F2F8', 0.5 * (1 - i / 9)); });
      dsCarTop(ctx, 540, cy, s, t, { wind: 1, puff: 0 });
      // the green sign by the road
      dsSignGreen(ctx, 230, 1560, 0.62, 1117);
      // the cow, close, in front of the right-hand fence
      const look = ramp(t, shot.start + 0.05, shot.start + 0.4, E.outBack), jaw = ramp(t, c.hour - 0.1, c.hour + 0.05);
      dsCow(ctx, 1000, 1560, 1.8, t, { look: 0.2 + 0.8 * look, jaw });
    }],
  ]);
  return { glow: 0.7 };
};

// ---------------------------------------------------------------- 3. the sat-nav: a road straight up to SPACE, 60 MIN
function dsDashBack(km, t, o = {}) {
  dsRush(km, t, { streak: 0.6, clouds: o.clouds });
  screenSpace();
  // the windscreen's bottom edge, the dash, the wheel's edge in the corner
  const g = ctx.createLinearGradient(0, 540, 0, H); g.addColorStop(0, '#3A3852'); g.addColorStop(0.08, '#2B2940'); g.addColorStop(1, '#17151F');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 600); ctx.quadraticCurveTo(540, 520, W, 600); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  paint(() => { ctx.beginPath(); ctx.moveTo(0, 600); ctx.quadraticCurveTo(540, 520, W, 600); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.stroke(); });
}
function dsBobble(c, x, y, s, t, nod, o = {}) {      // a bobble-head Biscuit on the dash: it nods on its spring
  line(c, x, y, x, y - 40 * s, 6 * s, '#C9CED8');
  rrect(c, x - 40 * s, y - 6 * s, 80 * s, 26 * s, 8 * s); c.fillStyle = '#2A2840'; c.fill();
  dsDog(c, x, y - 70 * s - 18 * s * nod, 0.42 * s, t, { wind: 0, look: o.look || [0, 0.3], mouth: o.mouth || 'pant', tongue: 0.4, tilt: 0.12 * Math.sin(t * 9) * (o.wob || 1) + 0.15 * nod, brow: o.brow || 0 });
}
SC.nav = (lt, t, shot) => {
  const c = cu(), u = inv(shot.start, shot.end, t), cam = { x: 540, y: 960, zoom: lerp(1.0, 1.06, E.inOutSine(u)), rot: 0 };
  dsDashBack(1.2, t);
  applyCam(cam);
  const k = ramp(t, c.youre + 0.05, c.space1 - 0.02, E.inOutSine), pin = ramp(t, c.space1 - 0.04, c.space1 + 0.2, (x) => x);
  dsNavScreen(ctx, 150, 640, 780, 600, t, { dest: 'SPACE', k, pin, car: 0.06 + 0.04 * Math.sin(t * 3), eta: '60 MIN', dist: '100 KM' });
  if (t > c.space1 && t < c.space1 + 0.5) { const q = inv(c.space1, c.space1 + 0.5, t); shockLines(540, 700, 170 + 160 * q, 1 - q, 12, '#FFD447', 4); }
  dsBobble(ctx, 900, 1500, 1.6, t, dsDamp(t, c.space1, 3.5, 3) * 0.8 + 0.2 * dsDamp(t, c.youre, 4, 4), { look: [-0.6, -0.2] });
  // his finger taps GO
  const ti = ramp(t, shot.start - 0.1, c.youre - 0.02, E.outCubic), out = ramp(t, c.youre + 0.25, c.youre + 0.6, E.inOutSine), press = dsBump(t, c.youre - 0.04, 0.16);
  if (ti > 0.01 && out < 0.99) dsHand(ctx, lerp(820, 600, ti) + 300 * out, lerp(1900, 1210, ti) + 600 * out + 22 * press, 1.15, -0.32, 'point');
  return { glow: 0.85 };
};

// ---------------------------------------------------------------- 4. the car bursts up through the clouds (the flash-forward in the pause)
SC.answer = (lt, t, shot) => {
  const c = cu(), u = inv(shot.start, shot.end, t), cam = { x: 540, y: 960, zoom: lerp(1.0, 1.08, E.inOutSine(inv(c.only - 0.2, shot.end, t))), rot: 0 };
  dsSky(2.5, { y0: -100, y1: 2000 });
  applyCam(cam);
  for (let i = 0; i < 6; i++) { const y = dsMod(200 + i * 330 + t * 260, 2100) - 200; wkCloud(ctx, i % 2 ? 160 : 900, y, 0.7 + 0.1 * (i % 3), 0.85); }
  dsRoadV(ctx, 540, -400, 2400, 190, -t * 2600, { slab: 20 });
  // the cloud deck it just burst out of: a puff flung up around the car, the deck falling away below
  const burst = ramp(t, shot.start - 0.1, shot.start + 0.5, E.outCubic), deckY = lerp(1380, 2300, ramp(t, shot.start, shot.end, E.inQuad));
  for (let i = 0; i < 9; i++) wkCloud(ctx, -60 + i * 150, deckY + 30 * Math.sin(i * 2.1), 1.5, 1);
  const cy = 1010 + 8 * Math.sin(t * 30);
  dsCarTop(ctx, 540, cy, 1.25, t, { wind: dsWind(2.5), puff: 1 });
  if (burst < 1) paint(() => { for (let i = 0; i < 10; i++) { const a = i * 0.63 + 0.2, r = 120 + 520 * burst; softDot(ctx, 540 + Math.cos(a) * r, cy + 200 + Math.sin(a) * r * 0.5 - 300 * burst, 80 * (1 - burst) + 20, '#FFFFFF', 0.8 * (1 - burst)); } });
  // a kilometre post rushes by on the road's edge
  const py = dsMod(-200 + t * 2600, 2600) - 300;
  dsKmPost(ctx, 540 + 132, py, 1.0, '2');
  return { glow: 0.75 };
};
function dsKmPost(c, x, y, s, txt) {
  c.save(); c.translate(x, y); c.scale(s, s);
  line(c, 0, 0, 40, 0, 8, '#C9CED8');
  actor(() => { rrect(c, 40, -40, 92, 80, 12); c.fillStyle = DS.green; c.fill(); });
  paint(() => { c.font = '900 44px Montserrat'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#FFFFFF'; c.fillText(txt, 86, -2); rrect(c, 46, -34, 80, 68, 8); c.lineWidth = 4; c.strokeStyle = '#FFFFFF'; c.stroke(); });
  c.restore();
}

// ---------------------------------------------------------------- 5. the camera climbs the road to the dashed line: SPACE STARTS HERE
const DS_LY0 = 1100, DS_LKM = 34;     // line100: world y of 3 km, and px per km
const dsLY = (km) => DS_LY0 - (km - 3) * DS_LKM;
SC.line100 = (lt, t, shot) => {
  const c = cu(), climb = E.inOutCubic(inv(shot.start + 0.05, c.away + 0.1, t));
  const cam = { x: 540, y: lerp(1050, dsLY(100) + 330, climb), zoom: lerp(1.0, 0.92, climb), rot: 0 };
  // the sky of each height, laid out up the road
  screenSpace();
  const toS = (wy) => H / 2 + (wy - cam.y) * cam.zoom;
  for (let i = 0; i < 24; i++) {
    const y0 = (i / 24) * H, y1 = ((i + 1) / 24) * H, wy0 = cam.y + (y0 - H / 2) / cam.zoom, wy1 = cam.y + (y1 - H / 2) / cam.zoom;
    const km0 = 3 + (DS_LY0 - wy0) / DS_LKM, km1 = 3 + (DS_LY0 - wy1) / DS_LKM;
    const g = ctx.createLinearGradient(0, y0, 0, y1 + 1); g.addColorStop(0, dsSkyAt(km0)[1]); g.addColorStop(1, dsSkyAt(km1)[1]);
    ctx.fillStyle = g; ctx.fillRect(0, y0, W, y1 - y0 + 1);
  }
  const kmTop = 3 + (DS_LY0 - (cam.y - H / 2 / cam.zoom)) / DS_LKM;
  if (kmTop > 40) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, clamp(toS(dsLY(42)), 0, H)); ctx.clip(); dsStars(clamp((kmTop - 40) / 30), 0, cam.y); ctx.restore(); }
  applyCam(cam);
  for (const [x, km, s] of [[150, 4.5, 1.2], [900, 3.6, 1.4], [760, 6.5, 0.9], [240, 8.5, 0.8], [980, 11, 0.6]]) wkCloud(ctx, x, dsLY(km), s, 0.9);
  dsRoadV(ctx, 540, dsLY(118), dsLY(0), 150, 0, { slab: 16 });
  for (let km = 10; km < 100; km += 10) dsKmPost(ctx, 540 + 102, dsLY(km), 0.9, String(km));
  // the dashed line across the sky, and its banner
  const ly = dsLY(100), lk = ramp(t, c.km - 0.2, c.away, E.outCubic);
  wkPaint(() => { ctx.setLineDash([34, 22]); ctx.lineDashOffset = -t * 60; ctx.lineWidth = 8; ctx.strokeStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(-200, ly); ctx.lineTo(-200 + 1500 * lk, ly); ctx.stroke(); ctx.setLineDash([]); });
  wkGl((g2) => { g2.lineWidth = 14; g2.strokeStyle = 'rgba(160,200,255,0.5)'; g2.beginPath(); g2.moveTo(-200, ly); g2.lineTo(-200 + 1500 * lk, ly); g2.stroke(); });
  // the car, far below, climbing
  dsCarTop(ctx, 540, dsLY(3.2 + 1.4 * inv(shot.start, shot.end, t)), 0.62, t, { wind: dsWind(3), puff: 1 });
  const bk = ramp(t, c.away - 0.35, c.away + 0.05);
  const bs = toS(ly);
  dsTag('SPACE STARTS HERE', 540, bs - 70, '#FFD447', bk, 46);
  return { glow: 0.8 };
};

// ---------------------------------------------------------------- 6. he shrugs at us: "It's just..."; the dog looks at him
SC.its = (lt, t, shot) => {
  const c = cu(), cam = { x: 540, y: 980, zoom: 1.08 + 0.03 * inv(shot.start, shot.end, t), rot: 0 };
  dsRush(3.2, t, { speed: 0.7 });
  applyCam(cam);
  const sh = snapRamp(t, c.just - 0.06, c.just + 0.22, { pre: 0.1, ant: 0.08, over: 1.3 });
  dsCarFront(t, {
    sky: '#7FC0FF', swing: 0.1 * Math.sin(t * 6),
    dog: { wind: dsWind(3.2), look: [-1, 0.1], mouth: lt < 0.5 ? 'pant' : 'flat', tongue: 0.6, ph: 0.6, brow: 0.2, tilt: -0.08 * ramp(t, c.just, c.just + 0.3) },
    hero: () => dsDriverWV(cam, t, { face: lerpFace({ ...DS_THRILL, lookX: 0.4 }, DS_DEADPAN, ramp(t, c.its - 0.05, c.just + 0.1)), shrug: sh, headRot: 0.1 * sh, headDY: -6 * sh }),
    nav: (cc) => dsNavMini(cc, t),
  });
  return { glow: 0.75 };
};

// ---------------------------------------------------------------- 7. STEEP: the sign springs up; the car whooshes past; the crow goes
SC.steep = (lt, t, shot) => {
  const c = cu(), cam = { x: 540, y: 960, zoom: 1.0, rot: 0 };
  dsSky(4, { y0: -200, y1: 2100 });
  applyCam(cam);
  for (const [x, y, s] of [[160, 1500, 1.4], [520, 1700, 1.8], [900, 1560, 1.2], [300, 1850, 2]]) wkCloud(ctx, x, y - 120 * lt, s);
  dsRoadV(ctx, 800, -400, 2400, 200, -t * 400, { slab: 22 });
  // the sign on its bracket from the road's edge: it springs up on the word
  const pop = snapRamp(t, c.steep - 0.06, c.steep + 0.04, { pre: 0.04, ant: 0.15, over: 2.2 });
  const pass = c.steep + 0.42, wob = dsDamp(t, pass + 0.05, 2.6, 2.4) * 0.16;
  const sx = 420, sy = 760;
  line(ctx, 700, sy + 30, sx + 40, sy + 30, 16, '#A5ADBE');
  ctx.save(); ctx.translate(700, sy + 30); ctx.rotate((1 - clamp(pop)) * 1.45 + wob - (pop > 1 ? (pop - 1) * 0.5 : 0)); ctx.translate(-700, -(sy + 30));
  dsSignSteep(ctx, sx, sy, 1.12);
  dsCrow(ctx, sx + 30, sy - 250, 1.1, t, { blown: ramp(t, pass + 0.02, pass + 0.55, E.outCubic) });
  ctx.restore();
  // the car whooshes up the road past it
  const cp = inv(pass - 0.14, pass + 0.14, t);
  if (cp > 0 && cp < 1) { const cy = lerp(2100, -300, cp); paint(() => { for (let i = 1; i < 6; i++) softDot(ctx, 800, cy + i * 90, 60, '#FFFFFF', 0.35 * (1 - i / 6)); }); dsCarTop(ctx, 800, cy, 1.25, t, { wind: dsWind(4), puff: 1 }); }
  return { glow: 0.75, focus: [sx, sy] };
};

// ---------------------------------------------------------------- 8. close on the dog: three minutes up, its ears flap weaker
SC.three = (lt, t, shot) => {
  const c = cu(), u = inv(shot.start, shot.end, t), cam = { x: 540, y: 960, zoom: 1.0 + 0.04 * u, rot: 0 };
  dsRush(5, t, { speed: 0.6 });
  applyCam(cam);
  // the door and the window frame it leans out of
  actor(() => {
    ctx.beginPath(); ctx.moveTo(-40, 1300); ctx.quadraticCurveTo(300, 1180, 600, 1240); ctx.lineTo(1200, 1380); ctx.lineTo(1200, 2000); ctx.lineTo(-40, 2000); ctx.closePath();
    const g = ctx.createLinearGradient(0, 1200, 0, 2000); g.addColorStop(0, DS.redHi); g.addColorStop(0.15, DS.red); g.addColorStop(1, DS.redSh); ctx.fillStyle = g; ctx.fill();
  });
  line(ctx, 330, 1240, 760, 1300, 160, DS.dog);
  const wind = lerp(0.8, 0.5, E.inOutSine(u));
  dsDog(ctx, 560, 930, 2.6, t, { wind, look: lt > 0.75 ? [0.95, -0.55] : [0.1, -0.1], mouth: 'pant', tongue: 0.9, ph: 1.1, brow: lt > 0.75 ? 0.6 : 0.1 });
  paint(() => { ctx.beginPath(); ctx.moveTo(-40, 1300); ctx.quadraticCurveTo(300, 1180, 600, 1240); ctx.lineTo(1200, 1380); ctx.lineWidth = 12; ctx.strokeStyle = rgba('#FFFFFF', 0.25); ctx.stroke(); });
  return { glow: 0.7 };
};

// ---------------------------------------------------------------- 9. half the air: the summit and the climber, then the honest column
SC.half = (lt, t, shot) => {
  const c = cu();
  if (t < c.cut_halfwide) {
    const cam = { x: 540, y: 960, zoom: 1.0 + 0.03 * lt, rot: 0 };
    dsSky(5.5, { y0: -200, y1: 2000 });
    applyCam(cam);
    for (const [x, y, s] of [[120, 1540, 1.6], [520, 1660, 2.2], [930, 1500, 1.5], [700, 1880, 2.4], [250, 1840, 2]]) wkCloud(ctx, x, y, s);
    dsMountain(ctx, 330, 1010, 900, 1100);
    const pass = c.halfair + 0.24;
    dsClimber(ctx, 330, 1012, 1.05, t, { look: ramp(t, pass + 0.08, pass + 0.3, E.outBack), droop: ramp(t, c.cut_halfwide - 0.5, c.cut_halfwide - 0.2), plant: ramp(t, shot.start - 0.2, shot.start + 0.12, E.outBack) });
    dsRoadV(ctx, 790, -400, 2400, 170, -t * 300, { slab: 18 });
    const cp = inv(pass - 0.2, pass + 0.2, t);
    if (cp > 0 && cp < 1) { const cy = lerp(1900, -200, cp); paint(() => { for (let i = 1; i < 6; i++) softDot(ctx, 790, cy + i * 80, 50, '#FFFFFF', 0.35 * (1 - i / 6)); }); dsCarTop(ctx, 790, cy, 1.0, t, { wind: dsWind(5.5), puff: 1 }); }
    // the 50 % line, and more air below it than above
    const lk = ramp(t, c.halfair - 0.05, c.halfair + 0.3, E.outCubic);
    screenSpace();
    const gy = ctx.createLinearGradient(0, 1012, 0, 1700); gy.addColorStop(0, `rgba(80,170,255,${0.18 * lk})`); gy.addColorStop(1, `rgba(80,170,255,${0.42 * lk})`);
    ctx.fillStyle = gy; ctx.fillRect(0, 1012, W, 700);
    paint(() => { ctx.setLineDash([30, 18]); ctx.lineWidth = 7; ctx.strokeStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(0, 1012); ctx.lineTo(W * lk, 1012); ctx.stroke(); ctx.setLineDash([]); });
    dsTag('50%', 590, 1012, '#7FE9FF', ramp(t, c.halfair + 0.05, c.halfair + 0.3), 44);
    return { glow: 0.7 };
  }
  // the column, honestly: ground at y 1150, space (100 km) at y 520; half the air sits in the bottom 5.5 km
  const k2 = inv(c.cut_halfwide, shot.end, t), cam = { x: 540, y: 960, zoom: 1.0 + 0.04 * k2, rot: 0 };
  const G = 1150, S = 520, py = (km) => G - (km / 100) * (G - S);
  screenSpace();
  for (let i = 0; i < 20; i++) {
    const y0 = S - 400 + (i / 20) * (G - S + 400), y1 = S - 400 + ((i + 1) / 20) * (G - S + 400);
    const g = ctx.createLinearGradient(0, y0, 0, y1 + 1); g.addColorStop(0, dsSkyAt((G - y0) / (G - S) * 100)[1]); g.addColorStop(1, dsSkyAt((G - y1) / (G - S) * 100)[1]);
    ctx.fillStyle = g; ctx.fillRect(0, y0, W, y1 - y0 + 1);
  }
  ctx.fillStyle = dsSkyAt(100)[0]; ctx.fillRect(0, 0, W, S - 399);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, py(40)); ctx.clip(); dsStars(0.8); ctx.restore();
  applyCam(cam);
  // the air itself: a glow hugging the ground (density halves every ~5.5 km)
  const ga = ctx.createLinearGradient(0, G, 0, py(30));
  for (let i = 0; i <= 10; i++) { const km = i * 3; ga.addColorStop(i / 10, `rgba(110,200,255,${0.85 * Math.exp(-km / 8)})`); }
  ctx.fillStyle = ga; ctx.fillRect(-100, py(30), W + 200, G - py(30));
  // the ground: a gently curved surface, a tiny mountain, the road a thread to space
  ctx.fillStyle = '#4FA845'; ctx.beginPath(); ctx.moveTo(-100, G + 6); ctx.quadraticCurveTo(540, G - 18, 1180, G + 6); ctx.lineTo(1180, 2000); ctx.lineTo(-100, 2000); ctx.closePath(); ctx.fill();
  wkPaint(() => { ctx.fillStyle = '#3B8E3A'; ctx.fillRect(-100, G + 40, W + 200, 900); dsFill(ctx, [[250, py(5.9) + 4], [290, G - 8], [210, G - 8]], '#6F7BB8'); dsFill(ctx, [[250, py(5.9) + 4], [262, G - 28], [240, G - 26]], '#FFFFFF'); });
  wkPaint(() => { for (let i = 0; i < 9; i++) { const fx = -60 + i * 140; dsFill(ctx, [[fx, G + 46], [fx + 120, G + 46], [fx + 150, G + 120], [fx - 10, G + 120]], i % 2 ? '#56B14A' : '#7CC85A'); } for (let i = 0; i < 7; i++) circle(ctx, 60 + i * 160, G - 2, 9, '#2F8A3A'); });
  for (let i = 0; i < 8; i++) wkCloud(ctx, 40 + i * 140 + 20 * Math.sin(i * 2.3), G - 12 - (i % 3) * 7, 0.16, 0.9);
  ctx.fillStyle = DS.road; ctx.fillRect(636, S - 300, 9, G - S + 300);
  // the 50 % line and its bracket; the space line
  const pulse = dsBump(t, c.below - 0.05, 0.5);
  wkPaint(() => {
    ctx.setLineDash([22, 14]); ctx.lineWidth = 5; ctx.strokeStyle = '#FFFFFF';
    ctx.beginPath(); ctx.moveTo(-50, py(5.5)); ctx.lineTo(W + 50, py(5.5)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-50, S); ctx.lineTo(W + 50, S); ctx.stroke(); ctx.setLineDash([]);
    ctx.lineWidth = 7 + 5 * pulse; ctx.strokeStyle = '#7FE9FF'; ctx.beginPath(); ctx.moveTo(150, py(5.5)); ctx.lineTo(128, py(5.5)); ctx.lineTo(128, G); ctx.lineTo(150, G); ctx.stroke();
  });
  circle(ctx, 640, py(5.5), 13, DS.red); wkGlowAt(640, py(5.5), 40 + 30 * Math.sin(t * 8), '#FF6A5E', 0.5);
  const tk = ramp(t, c.cut_halfwide + 0.05, c.cut_halfwide + 0.3);
  dsTag('HALF THE AIR', 300, py(5.5) - 74 - 10 * pulse, '#7FE9FF', tk, 40);
  dsTag('SPACE', 300, S - 60, '#FFFFFF', tk, 38);
  return { glow: 0.75 };
};

// ---------------------------------------------------------------- 10. the jumbo jet: a passenger's double-take
function dsTripMin(t) { return 5 + 25 * Math.pow(inv(15.23, 18.13, t), 1.6); }
SC.jet = (lt, t, shot) => {
  const c = cu(), cam = { x: 540, y: 960, zoom: 1.0 + 0.04 * lt, rot: 0 }, mn = dsTripMin(t);
  dsSky(mn * 100 / 60, { y0: -200, y1: 2000 });
  applyCam(cam);
  for (const [x, y, s] of [[200, 1700, 2.2], [760, 1800, 2.6]]) wkCloud(ctx, x, y + 40 * Math.sin(t), s, 0.8);
  // the fuselage: a white wall with a row of windows and a cheat line
  actor(() => { rrect(ctx, -100, 520, W + 200, 960, 60); const g = ctx.createLinearGradient(0, 520, 0, 1480); g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.7, '#EEF2F8'); g.addColorStop(1, '#C9D2E2'); ctx.fillStyle = g; ctx.fill(); });
  paint(() => { ctx.fillStyle = '#2F6FD8'; ctx.fillRect(-100, 1290, W + 200, 40); ctx.fillStyle = '#FF3B4E'; ctx.fillRect(-100, 1340, W + 200, 14); });
  for (const wx of [80, 1000]) { rrect(ctx, wx - 110, 790, 220, 320, 100); ctx.fillStyle = '#3A3F5E'; ctx.fill(); }
  const pass = c.hour2 + 0.32;
  dsJetWindow(ctx, 540, 950, 1.1, t, { look: ramp(t, pass - 0.02, pass + 0.22, E.outBack), spill: ramp(t, pass + 0.08, pass + 0.6, E.outCubic) });
  // the road in front of the jet (close, soft), and the car whooshing up it
  ctx.save(); ctx.filter = 'blur(6px)'; dsRoadV(ctx, 120, -300, 2300, 260, -t * 500, { slab: 0, posts: false }); ctx.restore();
  const cp = inv(pass - 0.12, pass + 0.12, t);
  if (cp > 0 && cp < 1) { const cy = lerp(2200, -400, cp); ctx.save(); ctx.filter = 'blur(5px)'; dsCarTop(ctx, 120, cy, 1.8, t, { wind: dsWind(10), puff: 1 }); ctx.restore(); }
  dsTrip(mn, mn * 100 / 60, ramp(t, shot.start + 0.05, shot.start + 0.25));
  return { glow: 0.7, blur: cp > 0.05 && cp < 0.95 ? [0, 6] : undefined };
};

// ---------------------------------------------------------------- 11. the sky goes black: stars come out, the Earth curves below
SC.black = (lt, t, shot) => {
  const c = cu(), u = inv(shot.start, shot.end, t), mn = dsTripMin(t), km = mn * 100 / 60;
  const cam = { x: 540, y: 960, zoom: lerp(1.0, 0.94, u), rot: 0 };
  dsSky(km, { y0: -100, y1: 1700, sy: -t * 80 });
  applyCam(cam);
  // the Earth's limb below, curving more as we climb
  const R = lerp(6000, 2300, u), top = lerp(1560, 1420, u), ex = 540, ey = top + R;
  const ag = ctx.createRadialGradient(ex, ey, R, ex, ey, R + 70);
  ag.addColorStop(0, 'rgba(130,210,255,0.95)'); ag.addColorStop(0.4, 'rgba(80,160,255,0.5)'); ag.addColorStop(1, 'rgba(60,130,255,0)');
  ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(ex, ey, R + 70, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(ex, ey, R, 0, Math.PI * 2); ctx.clip();
  const g = ctx.createLinearGradient(0, top, 0, top + 500); g.addColorStop(0, '#BFE8FF'); g.addColorStop(0.08, '#3F9BE8'); g.addColorStop(1, '#1D5FB0'); ctx.fillStyle = g; ctx.fillRect(-400, top, 2000, 900);
  for (let i = 0; i < 14; i++) ellipse(ctx, dsMod(i * 173 - t * 20, 1400) - 150, top + 60 + (i % 4) * 70, 120, 18, 'rgba(255,255,255,0.75)');
  ctx.restore();
  wkGl((g2) => { g2.lineWidth = 16; g2.strokeStyle = 'rgba(110,190,255,0.6)'; g2.beginPath(); g2.arc(ex, ey, R + 10, 0, Math.PI * 2); g2.stroke(); });
  dsRoadV(ctx, 540, -600, top + 30, 170, -t * 1800, { slab: 18 });
  const lights = ramp(t, c.goes - 0.05, c.goes + 0.15);
  dsCarTop(ctx, 540, 880 + 6 * Math.sin(t * 24), 1.25, t, { wind: dsWind(km), puff: clamp(1 - (km - 20) / 30), lights });
  dsTrip(mn, km, 1);
  return { glow: 0.85 };
};

// ---------------------------------------------------------------- 12. BLACK: through the windscreen, the dog's ears drop limp
SC.limp = (lt, t, shot) => {
  const c = cu(), cam = { x: 560, y: 990, zoom: 1.1, rot: 0 };
  dsRush(75, t, { streak: 0.25 });
  applyCam(cam);
  const lk = ramp(t, c.black + 0.02, c.black + 0.16, E.inQuad), bounce = dsDamp(t, c.black + 0.16, 3, 6);
  const puzzled = ramp(t, c.black + 0.35, c.black + 0.55);
  dsCarFront(t, {
    sky: '#0A0F3A', lights: 0.9, swing: 0.04 * Math.sin(t * 4),
    dog: { wind: 1, limp: clamp(lk + 0.06 * bounce), look: puzzled > 0.5 ? [0.9, -0.4] : [0, 0], mouth: puzzled > 0.3 ? 'o' : 'pant', tongue: 0.4, brow: 0.9 * puzzled, ph: 0.9, tilt: 0.12 * puzzled },
    hero: () => dsDriverWV(cam, t, { face: lerpFace(DS_THRILL, DS_WOW, ramp(t, c.black - 0.05, c.black + 0.15)), grip: 0.2 }),
    nav: (cc) => dsNavMini(cc, t),
  });
  return { glow: 0.8 };
};

// ---------------------------------------------------------------- 13. the pull-back: the whole Earth and its thin blue skin
function dsSkinState(t) {
  const c = cu(), s0 = c.because - 0.07, s1 = c.thin1 + 0.25, k = E.inOutCubic(inv(s0, s1, t));
  const R = Math.exp(lerp(Math.log(26000), Math.log(390), k)), top = lerp(1240, 560, E.inOutSine(k));
  return { R, x: 540, y: top + R, top, k };
}
SC.skin = (lt, t, shot) => {
  const c = cu(), S = dsSkinState(t);
  dsSky(90, { sy: S.k * 300 });
  applyCam({ x: 540, y: 960, zoom: 1, rot: 0 });
  dsEarth(ctx, S.x, S.y, S.R, t, { rot: 0.18 + 0.02 * t, sunA: -2.2, night: 0.55, skin: 1 });
  // the road: an honest 100 km thread up from the top of the Earth, the car at its tip
  const L = S.R * 100 / 6371, rw = clamp(L * 0.06, 1.5, 34);
  ctx.fillStyle = DS.road; ctx.fillRect(S.x - rw / 2, S.top - L, rw, L);
  const cs = clamp(L / 420, 0, 1) * 0.55;
  if (cs > 0.05) dsCarTop(ctx, S.x, S.top - L - 60 * cs, cs, t, { wind: 0, puff: 0, lights: 1 });
  else { circle(ctx, S.x, S.top - L - 2, 4, '#FF5A5E'); wkGlowAt(S.x, S.top - L - 2, 26, '#FF6A5E', 0.7); }
  const tk = ramp(t, c.thin1 - 0.1, c.thin1 + 0.15);
  if (tk > 0.01) {
    const a = -2.1, px = S.x + Math.cos(a) * (S.R + 4), pyy = S.y + Math.sin(a) * (S.R + 4);
    screenSpace(); paint(() => { line(ctx, 270, 578, lerp(270, px, tk), lerp(578, pyy, tk), 5, '#FFFFFF'); circle(ctx, px, pyy, 7 * tk, '#FFFFFF'); });
    dsTag('ALL OUR AIR', 270, 560, '#7FE9FF', tk, 44);
  }
  return { glow: 0.85 };
};

// ---------------------------------------------------------------- 14. the Earth shrinks into an apple in his hand
SC.apple = (lt, t, shot) => {
  const c = cu(), warm = ramp(t, shot.start, c.earth2 + 0.3, E.inOutSine);
  // the warm room of the metaphor, coming up out of space
  screenSpace();
  ctx.fillStyle = '#03041A'; ctx.fillRect(0, 0, W, H);
  if (warm > 0.01) {
    ctx.globalAlpha = warm;
    const g = ctx.createRadialGradient(620, 900, 80, 540, 960, 1300); g.addColorStop(0, '#FFE2A0'); g.addColorStop(0.45, '#FFAE5A'); g.addColorStop(1, '#C8503A');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 16; i++) softDot(ctx, (i * 211 + 80) % W, 300 + ((i * 337) % 1300), 60 + (i % 4) * 30, i % 2 ? '#FFF2C8' : '#FFC27E', 0.22);
    ctx.globalAlpha = 1;
  }
  const push = E.inOutCubic(inv(c.andits - 0.1, shot.end, t));
  const cam = { x: lerp(560, 650, push), y: lerp(960, 900, push), zoom: lerp(1, 2.4, push), rot: 0 };
  applyCam(cam);
  // him, close at the left, watching it
  const S0 = dsSkinState(shot.start), k = E.inOutCubic(inv(shot.start, c.apple - 0.05, t));
  const R = lerp(S0.R, 150, k), ex = lerp(S0.x, 650, k), ey = lerp(S0.y, 1000, k);
  const hin = ramp(t, c.earth2 - 0.25, c.earth2 + 0.25, E.outBack);
  dsHero(cam, t, { x: 200 - 180 * (1 - hin), y: 1260, s: 2.1, face: lerpFace(DS_WOW, { ...DS_WOW, lookX: 0.9, lookY: 0.4 }, ramp(t, c.apple - 0.2, c.apple)), noLegs: true, armL: { e: [-110, -130], w: [-120, -60] }, armR: { e: [90, -110], w: [110, -40] } });
  // his hand, palm up, rising to take it
  const hk = ramp(t, c.earth2, c.apple - 0.05, E.outCubic);
  if (hk > 0.01) dsHand(ctx, 650, lerp(2050, 1175, hk), 1.25, 0.18, 'cup');
  // Earth -> apple: a squash, a ring, the apple pops
  const mk = ramp(t, c.apple - 0.04, c.apple + 0.16, (x) => x);
  if (mk < 0.5) dsEarth(ctx, ex, ey, R * (1 - 0.4 * dsBump(mk, 0, 1)), t, { rot: 0.18 + 0.02 * t, sunA: -2.2, night: 0.45, skin: 1, skinK: lerp(1, 2.2, k) });
  else dsApple(ctx, ex, ey - 6, R * E.outBack(clamp((mk - 0.5) * 2), 2.4), t, { leaf: 1 });
  if (mk > 0.3 && mk < 1) { const q = (mk - 0.3) / 0.7; paint(() => { ctx.beginPath(); ctx.arc(ex, ey, R * (1 + 0.8 * q), 0, Math.PI * 2); ctx.lineWidth = 12 * (1 - q); ctx.strokeStyle = '#FFFFFF'; ctx.stroke(); }); }
  return { glow: 0.7 };
};

// ---------------------------------------------------------------- 15. the peel and the air, the same thickness
SC.peel = (lt, t, shot) => {
  const c = cu(), cam = { x: 540, y: 960, zoom: 1 + 0.05 * inv(shot.start, shot.end, t), rot: 0 };
  screenSpace();
  // left: the apple's edge in the warm light; right: the Earth's edge in space
  const g = ctx.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#FFB25E'); g.addColorStop(0.47, '#FFB25E'); g.addColorStop(0.53, '#05061C'); g.addColorStop(1, '#05061C');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.beginPath(); ctx.rect(W / 2, 0, W / 2, H); ctx.clip(); dsStars(0.9); ctx.restore();
  applyCam(cam);
  const RR = 4200, cy = 960 + RR, band = 40;           // a huge arc: the rim of a ball, seen very close
  const arc = (r) => { ctx.beginPath(); ctx.arc(540, cy, r, Math.PI * 1.25, Math.PI * 1.75); };
  ctx.save(); ctx.beginPath(); ctx.rect(-200, 0, 740, 2400); ctx.clip();
  arc(RR + band); ctx.lineTo(1400, 2400); ctx.lineTo(-400, 2400); ctx.closePath(); ctx.fillStyle = '#D8202E'; ctx.fill();
  arc(RR); ctx.lineTo(1400, 2400); ctx.lineTo(-400, 2400); ctx.closePath(); const gf = ctx.createLinearGradient(0, 960, 0, 1700); gf.addColorStop(0, '#FFF4D6'); gf.addColorStop(1, '#F2DCA8'); ctx.fillStyle = gf; ctx.fill();
  wkPaint(() => { for (let i = 0; i < 6; i++) ellipse(ctx, 120 + i * 70, 1150 + 40 * Math.sin(i), 6, 14, 'rgba(190,150,80,0.35)'); });
  ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(540, 0, 900, 2400); ctx.clip();
  const gb = ctx.createLinearGradient(0, 960 - band - 30, 0, 960); gb.addColorStop(0, 'rgba(70,150,255,0)'); gb.addColorStop(1, 'rgba(140,215,255,0.98)');
  arc(RR + band); ctx.lineTo(1400, 2400); ctx.lineTo(-400, 2400); ctx.closePath(); ctx.fillStyle = gb; ctx.fill();
  arc(RR); ctx.lineTo(1400, 2400); ctx.lineTo(-400, 2400); ctx.closePath(); const ge = ctx.createLinearGradient(0, 960, 0, 1700); ge.addColorStop(0, '#2F8FE0'); ge.addColorStop(0.3, '#3FA34A'); ge.addColorStop(1, '#2A7A3A'); ctx.fillStyle = ge; ctx.fill();
  wkPaint(() => { for (let i = 0; i < 5; i++) ellipse(ctx, 640 + i * 90, 1010 + (i % 2) * 12, 50, 9, 'rgba(255,255,255,0.7)'); });
  ctx.restore();
  wkGl((g2) => { g2.lineWidth = 18; g2.strokeStyle = 'rgba(110,190,255,0.55)'; g2.beginPath(); g2.arc(540, cy, RR + band * 0.5, Math.PI * 1.5, Math.PI * 1.75); g2.stroke(); });
  // the car: a crumb on top of the air (100 km up)
  const ytop = cy - Math.sqrt((RR + band) ** 2 - (860 - 540) ** 2);
  circle(ctx, 860, ytop - 3, 5, '#FF5A5E'); wkGlowAt(860, ytop - 3, 22, '#FF6A5E', 0.7);
  // the labels snap in on "peel"
  const k = ramp(t, c.peel - 0.02, c.peel + 0.12), fl = dsBump(t, c.peel, 0.25);
  if (fl > 0) { ctx.save(); ctx.beginPath(); arc(RR + band); arc(RR); ctx.lineWidth = band; ctx.restore(); }
  screenSpace();
  paint(() => { if (k > 0.01) { line(ctx, 300, 780, 300, 925, 5, '#FFFFFF'); line(ctx, 790, 780, 790, 925, 5, '#FFFFFF'); } });
  dsTag('PEEL', 300, 740, '#FF5A6E', k, 52);
  dsTag('AIR', 790, 740, '#7FE9FF', k, 52);
  if (k > 0.01) bigWord('=', 545, 744, 170, '#FFFFFF', k);
  return { glow: 0.75, flash: 0.35 * fl };
};

// ---------------------------------------------------------------- 16. the Moon, honestly far: 30 Earths away
SC.moon = (lt, t, shot) => {
  const c = cu(), z = E.inOutCubic(inv(shot.start, c.though + 0.1, t));
  const EX = 210, EY = 1440, MX = 860, MY = 520;
  const cam = { x: lerp(EX + 60, 540, z), y: lerp(EY - 120, 980, z), zoom: lerp(3.4, 1, z), rot: 0 };
  dsSky(90, { sx: z * 200 });
  applyCam(cam);
  const lk = ramp(t, c.moon - 0.05, c.though, E.inOutSine);
  wkPaint(() => { ctx.setLineDash([14, 14]); ctx.lineDashOffset = -t * 40; ctx.lineWidth = 5 / cam.zoom; ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.moveTo(EX, EY); ctx.lineTo(lerp(EX, MX, lk), lerp(EY, MY, lk)); ctx.stroke(); ctx.setLineDash([]); });
  dsEarth(ctx, EX, EY, 19, t, { rot: 0.3 + 0.02 * t, sunA: -0.7, night: 0.4, skinK: 1.6 });
  const mp = dsDamp(t, c.moon, 2, 4);
  dsMoon(ctx, MX, MY, 5.2 * (1 + 0.6 * Math.max(0, mp)));
  if (t > c.moon - 0.05) { const q = inv(c.moon - 0.05, c.moon + 0.5, t); paint(() => { ctx.beginPath(); ctx.arc(MX, MY, 10 + 60 * q, 0, Math.PI * 2); ctx.lineWidth = 4 * (1 - q); ctx.strokeStyle = '#FFFFFF'; ctx.stroke(); }); }
  // the car, not to scale, sitting on top of the Earth wondering
  dsCarTop(ctx, EX, EY - 19 - 9, 0.08, t, { wind: 0, puff: 0 });
  screenSpace();
  dsTag('384,400 KM', 600, 1030, '#FFFFFF', ramp(t, c.moon + 0.15, c.moon + 0.4), 42, -0.9);
  const mk = ramp(t, c.moon, c.moon + 0.2), sm = toScreen(cam, MX, MY), se = toScreen(cam, EX, EY);
  dsTag('MOON', sm[0] - 110, sm[1] + 70, '#E8E6FF', mk, 40);
  dsTag('EARTH', se[0] + 40, se[1] + 90, '#7FE9FF', ramp(t, c.though, c.though + 0.2), 40);
  return { glow: 0.85 };
};

// ---------------------------------------------------------------- 17. the sat-nav recalculates: Moon, the ETA counting up
SC.drive = (lt, t, shot) => {
  const c = cu(), u = inv(shot.start, shot.end, t), cam = { x: 540, y: 960, zoom: lerp(1.04, 1.1, E.inOutSine(u)), rot: 0 };
  dsDashBack(80, t, { clouds: 0 });
  applyCam(cam);
  const rc = Math.min(ramp(t, shot.start, shot.start + 0.12), 1 - ramp(t, c.nonstop - 0.15, c.nonstop));
  const hrs = Math.round(lerp(1, 3844, E.inCubic(inv(c.nonstop, c.nonstop_end - 0.2, t))));
  const eta = t < c.nonstop ? '...' : `${fmt(hrs)} HRS`;
  dsNavScreen(ctx, 150, 640, 780, 600, t, { dest: 'MOON', k: 1, pin: 1, car: 0.05, eta, dist: '384,400 KM', recalc: rc });
  const sag = ramp(t, c.nonstop + 0.3, c.nonstop_end, E.inOutSine);
  dsBobble(ctx, 900, 1500, 1.6, t, 0.2 * dsDamp(t, c.drive, 4, 4) + 0.9 * sag, { look: [0, 0.8 * sag], mouth: sag > 0.4 ? 'flat' : 'pant', brow: -0.8 * sag, wob: 1 - sag });
  const tap = (t0) => dsBump(t, t0, 0.14);
  const press = tap(c.drive + 0.05) + tap(c.drive + 0.3) + tap(c.nonstop + 0.05);
  const ti = ramp(t, shot.start, shot.start + 0.15), out = ramp(t, c.nonstop + 0.35, c.nonstop + 0.7, E.inOutSine);
  if (out < 0.99) dsHand(ctx, 640 + 300 * out, lerp(1900, 1230, ti) + 600 * out + 24 * press, 1.15, -0.28, 'point');
  return { glow: 0.85 };
};

// ---------------------------------------------------------------- 18. five MONTHS: his beard grows in a blink
SC.months = (lt, t, shot) => {
  const c = cu(), cam = { x: 470, y: 1010, zoom: 1.32, rot: 0 };
  dsRush(90, t, { streak: 0.2 });
  applyCam(cam);
  const bk = ramp(t, c.months - 0.02, c.months + 0.1, E.outBack), turn = ramp(t, c.five - 0.1, c.five + 0.15);
  const glum = ramp(t, c.months, c.months + 0.25);
  dsCarFront(t, {
    sky: '#060A2A', lights: 0.9,
    dog: { wind: 1, limp: 1, look: [-0.7, 0.2], mouth: 'flat', brow: -0.6 * glum, beard: 0.7 * bk, ph: 1.4 },
    hero: () => dsDriverWV(cam, t, { face: lerpFace({ ...DS_DEADPAN, lookX: lerp(0.6, 0, turn), blink: 0.2 }, DS_GLUM, glum), grip: 0.1, beard: bk, hair: bk, headDY: 6 * glum }),
    nav: (cc) => dsNavMini(cc, t, { dest: 'MOON' }),
  });
  return { glow: 0.8 };
};

// ---------------------------------------------------------------- 19. back on the road before the bend: the dog has packed snacks
SC.snacks = (lt, t, shot) => {
  const c = cu(), tau = t - TLd.duration, ell = dsHookEll(tau), K = dsCarCam(ell, { cy: 820 });
  const jump = t >= c.cut_snack ? 1 : 0;
  const cam = jump ? { x: 760, y: 1000, zoom: 1.42, rot: 0 } : { x: 540, y: 960, zoom: 1.02, rot: 0 };
  dsGround3(K, t, { cow: { x: 10.5, z: 26, look: 0, jaw: 0 } });
  applyCam(cam);
  const bag = ramp(t, c.pack - 0.08, c.pack + 0.1, (x) => x), thumb = ramp(t, c.snacks - 0.15, c.snacks + 0.05);
  dsCarFront(t, {
    sky: '#9AD6FF', lights: 0.6, swing: 0.1 * Math.sin(t * 6),
    dog: { wind: 1, look: [-0.5, 0], mouth: 'pant', bag, brow: 0.5 * bag, ph: 0.2 },
    hero: () => dsDriverWV(cam, t, { face: lerpFace({ ...DS_THRILL, lookX: 0.5, mouthOpen: 0.6 }, DS_PROUD, bag), hands: thumb > 0.5 ? 'thumbR' : 'wheel' }),
    nav: (cc) => dsNavMini(cc, t),
  });
  return { glow: 0.75 };
};

// ---------------------------------------------------------------- the cover (cover.jpg): the car straight up to space
SC.cover = (lt, t) => {
  const cam = { x: 540, y: 960, zoom: 1, rot: 0 };
  screenSpace();
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#03041A'); g.addColorStop(0.42, '#0A1150'); g.addColorStop(0.7, '#1F4FC4'); g.addColorStop(0.86, '#78C2FF'); g.addColorStop(1, '#D2F0FF');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H * 0.6); ctx.clip(); dsStars(1, 300, 200); ctx.restore();
  applyCam(cam);
  // the Earth's curve, its thin blue skin
  dsEarth(ctx, 540, 1720 + 2600, 2600, 2.0, { rot: 0.3, sunA: -1.6, night: 0.2, skinK: 1, lat: -0.75 });
  // the road from the ground straight up, the car on it
  const Xw = 790;
  ctx.fillStyle = DS.road; ctx.fillRect(Xw, -100, DSS.T, 1830);
  wkPaint(() => { ctx.fillStyle = DS.roadSh; ctx.fillRect(Xw + DSS.T - 16, -100, 16, 1830); ctx.fillStyle = DS.edge; ctx.fillRect(Xw + 9, -100, 7, 1830); });
  for (let y = -60; y < 1740; y += 150) { line(ctx, Xw, y, Xw - 58, y, 9, '#E9EDF5'); wkPaint(() => line(ctx, Xw - 40, y, Xw - 52, y, 10, '#FF8A2A')); }
  line(ctx, Xw - 46, -100, Xw - 46, 1730, 7, '#C9D0DE');
  paint(() => { for (let i = 0; i < 12; i++) { const x = 180 + (i * 47) % 520, y0 = 700 + (i * 131) % 900; line(ctx, x, y0, x, y0 + 140, 5, 'rgba(255,255,255,0.4)'); } });
  const K0 = DSS.K; DSS.K = 1.28;
  const P = { x: Xw, y: 1180, ang: -Math.PI / 2 };
  ctx.save(); ctx.translate(P.x, P.y); ctx.rotate(P.ang); ctx.scale(DSS.K, DSS.K);
  dsCarSide(ctx, 2.0, {
    spin: 1.2, lights: 1, puff: 1,
    dog: { wind: 1, look: [0.6, -0.4], tongue: 1, mouth: 'pant', ph: 0.4, brow: 0.5 },
    hero: (win) => {
      const hc = dssCarCam(cam, P);
      dsHero(hc, 2.0, {
        x: 42, y: -73.6, s: 0.8, face: DS_THRILL, armL: { e: [118, -150], w: [(104 - 42) / 0.8, (-236 + 73.6) / 0.8] }, armR: { e: [104, -176], w: [(94 - 42) / 0.8, (-282 + 73.6) / 0.8] },
        pre: (lc) => { lc.save(); win(lc); lc.clip(); },
        post: (lc, r, st) => { lc.save(); lc.translate(100, -258); lc.rotate(0.38); lc.beginPath(); lc.ellipse(0, 0, 11, 46, 0, 0, Math.PI * 2); lc.lineWidth = 12; lc.strokeStyle = '#2A2840'; lc.stroke(); lc.restore(); dsHands(lc, r, st, 2.0, 'open'); lc.restore(); },
      });
    },
  });
  ctx.restore();
  DSS.K = K0;
  screenSpace();
  bigWord('DRIVE TO', 540, 470, 104, '#FFFFFF', 1, -0.03);
  bigWord('SPACE', 540, 610, 178, '#FFD447', 1, -0.03);
  dsTag('IN 1 HOUR?', 300, 1500, '#FFFFFF', 1, 50, -0.04);
  return { glow: 0.85 };
};

function initScenes2() {
  dsWorldInit();
}
