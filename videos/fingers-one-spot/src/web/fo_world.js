// fo_world.js — Do Your Fingers All Point at ONE Spot? 🎯 (24 Dec 2026). Loaded after kd_world.js and hp_cast.js.
// What is new here (borrow it):
// - `foWorld(cam, t, o)`: a Christmas market square at night in depth layers (a cobalt sky, a skyline with a lit clock
//   tower, gabled houses with warm windows round a big lit tree, strings of bulbs across the square, two wooden stalls
//   with striped awnings, a crowd, wet cobbles that mirror the lights, a lamp post with a wreath); `foBokeh(t, o)` the
//   same lights out of focus, for close shots (screen space);
// - the hiker in a mustard duffle coat, a red striped scarf and a green bobble hat (`FOPAL`, `foHero`);
// - `foGeo`: fist3d's hand whose fingers fold on SLANTED axes, so each one, curled on its own, aims at one spot by the
//   base of the thumb (`FO_S`, the scaphoid); `off` turns one finger's fold (a break that healed twisted), `side` pushes
//   a curled finger sideways (it hardly moves);
// - `foBeams` (a gold aim line from each curled fingertip to the spot, a red one for a finger that points off),
//   `foSpot` (the target), `foTracks` (four slanted tracks on the palm), `foLock` (a LOCKED ring);
// - `foBone`: the scaphoid as a character (a little boat of a bone with eyes): moods, an empty wallet with a moth, legs
//   that tiptoe, a fake nose-and-moustache disguise;
// - `foStall` (the raccoon doctor's HAND CHECK stall with a lightbox), `foFilm` (the hand drawn as an X-ray on it),
//   `foTwist` (one finger bone on the film: the break, the healed seam, the twist).
// Hand frame (fist3d.js): origin = the middle of the wrist, +y toward the fingers, +x toward the thumb, +z out of the palm.
'use strict';

const FO = { HX: 560, HY: 1500, HS: 1, HZ: 1010, PX: 46, Z0: 2.86, D: 46 };
const FOPAL = Object.assign({}, PAL, { coat: '#F2AE30', coatSh: '#BF7A10', coatHi: '#FFD983', coatDk: '#7E4A06', strap: '#E5374B', strapSh: '#A81D35', pants: '#2B3A8C', pantsSh: '#18245E' });
const FOC = {
  scarf: '#E8384C', scarfSh: '#A51E36', stripe: '#FFF4E8', hat: '#1BA86E', hatSh: '#0F7A4E', pom: '#FFF7EE',
  bone: '#FFF2DC', boneSh: '#E7C9AE', boneLn: '#6E4C7E', beam: '#FFD447', beamHot: '#FFF6C2', off: '#FF3B4E', track: '#5CF0FF',
  lock: '#FF4D5E', film: '#0D1B55', filmHi: '#284BB8', box: '#EAF6FF', wood: '#8C4A26', woodSh: '#5E2E14', woodHi: '#B8683A',
};
const FO_BULBS = ['#FF4D5E', '#FFD447', '#3BE08C', '#4FD8FF', '#FF7FD0', '#FFA23A'];
const foBack = (x) => E.outBack(clamp(x), 1.7);

// ---------------------------------------------------------------- the square
let FO_W = null;
function foInit() {
  if (FO_W) return FO_W;
  KDC.fur = '#C98418';                                    // kdSleeve's cuff: his duffle coat's knitted cuff, not the parka's fur
  const r = mulberry32(24);
  const houses = [], cols = ['#2F86D6', '#D9486B', '#E99A2E', '#3FAE7E', '#8657D9', '#E0605A', '#2FA3B8', '#C9458C'];
  let x = -520;
  for (let i = 0; x < 1640; i++) { const w = 150 + r() * 70, h = 250 + r() * 140; houses.push({ x, w, h, col: cols[i % cols.length], gab: r() > 0.35, rows: 2 + Math.floor(r() * 2), seed: r() }); x += w + 6; }
  const sky = []; x = -700;
  for (let i = 0; x < 1900; i++) { const w = 60 + r() * 90; sky.push({ x, w, h: 70 + r() * 120, ch: r() > 0.6, win: r() }); x += w; }
  const crowd = { seed: 11 };
  const flakes = [...Array(60)].map(() => [r(), r(), r()]);
  FO_W = { houses, sky, crowd, flakes };
  return FO_W;
}
// a gabled house front: its foot at (x, y)
function foHouse(c, q, y, t) {
  const { x, w, h, col, gab } = q, top = y - h;
  c.fillStyle = col; c.fillRect(x, top, w, h + 4);
  if (gab) { c.beginPath(); c.moveTo(x - 6, top + 2); c.lineTo(x + w / 2, top - w * 0.42); c.lineTo(x + w + 6, top + 2); c.closePath(); c.fill(); }
  else { c.fillRect(x - 6, top - 16, w + 12, 18); }
  // snow on the roof
  c.fillStyle = '#F4F7FF';
  if (gab) { c.beginPath(); c.moveTo(x - 10, top + 4); c.lineTo(x + w / 2, top - w * 0.42 - 6); c.lineTo(x + w + 10, top + 4); c.lineTo(x + w + 2, top + 12); c.lineTo(x + w / 2, top - w * 0.42 + 8); c.lineTo(x - 2, top + 12); c.closePath(); c.fill(); }
  else rrect(c, x - 10, top - 22, w + 20, 14, 7), c.fill();
  // windows: warm, a few dark, a few with a candle arch
  const rows = q.rows, cw = 30, ch = 44, n = Math.max(2, Math.floor(w / 52));
  const rr = mulberry32(Math.floor(q.seed * 1e6));
  for (let i = 0; i < rows; i++) for (let j = 0; j < n; j++) {
    const wx = x + (j + 0.5) * (w / n) - cw / 2, wy = top + 34 + i * (ch + 30), lit = rr() > 0.22;
    rrect(c, wx, wy, cw, ch, 10); c.fillStyle = lit ? (rr() > 0.5 ? '#FFD98A' : '#FFC46B') : '#243072'; c.fill();
    c.fillStyle = '#F4F7FF'; c.fillRect(wx - 3, wy + ch - 2, cw + 6, 6);
    if (lit) softDot(gctx, wx + cw / 2, wy + ch / 2, 46, '#FFB450', 0.35);
  }
}
// a fir tree hung with bulbs: its foot at (x, y), h tall
function foTree(c, x, y, h, t) {
  const tiers = 5;
  c.fillStyle = '#6B3A1E'; c.fillRect(x - 14, y - 30, 28, 34);
  for (let i = 0; i < tiers; i++) {
    const u0 = i / tiers, ty = y - 26 - u0 * h * 0.9, tw = (1 - u0 * 0.78) * h * 0.34, th = h * 0.3;
    c.beginPath(); c.moveTo(x - tw, ty); c.quadraticCurveTo(x, ty + 16, x + tw, ty); c.lineTo(x, ty - th); c.closePath();
    c.fillStyle = i % 2 ? '#1E8A55' : '#1A7A4C'; c.fill();
    paint(() => { c.beginPath(); c.moveTo(x + tw * 0.15, ty - th * 0.85); c.lineTo(x + tw * 0.9, ty - 2); c.lineTo(x + tw * 0.4, ty + 4); c.closePath(); c.fillStyle = 'rgba(255,255,255,0.10)'; c.fill(); });
    // a garland of bulbs across this tier
    for (let j = 0; j <= 6; j++) {
      const u = j / 6, bx = x - tw * 0.9 + u * tw * 1.8, by = ty - th * 0.28 + Math.sin(u * Math.PI) * 14, col = FO_BULBS[(i * 3 + j) % FO_BULBS.length];
      const tw2 = 0.65 + 0.35 * Math.sin(t * loopW(1.5 + 0.2 * (j % 3)) + i * 1.7 + j);
      circle(c, bx, by, 6, col); softDot(gctx, bx, by, 34, col, 0.55 * tw2);
    }
  }
  // the star
  star5(c, x, y - 26 - h * 0.92, 26, '#FFE27A'); softDot(gctx, x, y - 26 - h * 0.92, 120, '#FFD447', 0.75);
}
// a string of bulbs hanging between (x0, y0) and (x1, y1), sagging by sag
function foString(c, x0, y0, x1, y1, sag, t, ph = 0, n = 26) {
  c.beginPath(); for (let i = 0; i <= 30; i++) { const u = i / 30, x = lerp(x0, x1, u), y = lerp(y0, y1, u) + sag * 4 * u * (1 - u); c[i ? 'lineTo' : 'moveTo'](x, y); }
  c.lineWidth = 3; c.strokeStyle = '#1A2050'; c.stroke();
  for (let i = 1; i < n; i++) {
    const u = i / n, x = lerp(x0, x1, u), y = lerp(y0, y1, u) + sag * 4 * u * (1 - u) + 7, col = FO_BULBS[(i + ph) % FO_BULBS.length];
    const tw = 0.6 + 0.4 * Math.sin(t * loopW(1.2 + 0.3 * ((i + ph) % 4)) + i * 2.3 + ph);
    ellipse(c, x, y, 6, 8, col); softDot(gctx, x, y, 30, col, 0.6 * tw);
  }
}
// a wooden market stall seen from the front: its foot at (x, y), w wide. o: {sign, goods}
function foHut(c, x, y, w, t, o = {}) {
  const h = w * 0.78, top = y - h;
  c.fillStyle = FOC.woodSh; c.fillRect(x, top, w, h);
  c.fillStyle = FOC.wood; for (let i = 0; i < 7; i++) c.fillRect(x + 4, top + 10 + i * (h / 7), w - 8, h / 7 - 5);
  // its window, lit, with goods
  const wx = x + w * 0.12, wy = top + h * 0.3, ww = w * 0.76, wh = h * 0.38;
  rrect(c, wx, wy, ww, wh, 8); c.fillStyle = '#FFC66B'; c.fill(); softDot(gctx, wx + ww / 2, wy + wh / 2, ww * 0.7, '#FFB040', 0.45);
  const rr = mulberry32(o.seed || 5);
  for (let i = 0; i < 6; i++) { const gx = wx + 18 + i * (ww - 36) / 5, gy = wy + wh * 0.55 + rr() * 14; if (i % 2) { circle(c, gx, gy, 13, FO_BULBS[i % 6]); circle(c, gx - 4, gy - 4, 4, 'rgba(255,255,255,0.7)'); } else { c.save(); c.translate(gx, gy); c.fillStyle = '#B5672C'; c.beginPath(); c.moveTo(0, 12); c.bezierCurveTo(-22, -4, -10, -20, 0, -8); c.bezierCurveTo(10, -20, 22, -4, 0, 12); c.fill(); c.restore(); } }
  // the counter
  c.fillStyle = FOC.woodHi; c.fillRect(x - 10, wy + wh, w + 20, 18);
  // the roof with snow, and a striped awning
  c.beginPath(); c.moveTo(x - 24, top + 4); c.lineTo(x + w / 2, top - w * 0.32); c.lineTo(x + w + 24, top + 4); c.closePath(); c.fillStyle = '#6E2A18'; c.fill();
  c.beginPath(); c.moveTo(x - 28, top + 6); c.lineTo(x + w / 2, top - w * 0.32 - 8); c.lineTo(x + w + 28, top + 6); c.lineTo(x + w + 16, top + 16); c.lineTo(x + w / 2, top - w * 0.32 + 6); c.lineTo(x - 16, top + 16); c.closePath(); c.fillStyle = '#F4F7FF'; c.fill();
  const n = 7, aw = (w + 30) / n;
  for (let i = 0; i < n; i++) { const ax = x - 15 + i * aw; c.beginPath(); c.moveTo(ax, top + 18); c.lineTo(ax + aw, top + 18); c.lineTo(ax + aw, top + 50); c.quadraticCurveTo(ax + aw / 2, top + 72, ax, top + 50); c.closePath(); c.fillStyle = i % 2 ? '#F4F7FF' : '#E8384C'; c.fill(); }
  foString(c, x - 15, top + 20, x + w + 15, top + 20, 10, t, o.seed || 0, 9);
}
// o: {dy: the camera's height (+ low, - high), tree: false, stalls: false}
function foWorld(cam, t, o = {}) {
  const Wd = foInit(), lo = { hz: FO.HZ, dy: o.dy || 0 };
  screenSpace();
  const hy = clamp(wkHorizon(cam, 0.3, lo), 60, H - 40);
  let g = ctx.createLinearGradient(0, Math.min(0, hy - 1100), 0, hy);
  g.addColorStop(0, '#121A63'); g.addColorStop(0.45, '#25309E'); g.addColorStop(0.8, '#4F3CBC'); g.addColorStop(1, '#9A52C4');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, hy + 3);
  g = ctx.createLinearGradient(0, hy, 0, H);
  g.addColorStop(0, '#5E46BE'); g.addColorStop(0.25, '#3A3FAE'); g.addColorStop(1, '#22308E');
  ctx.fillStyle = g; ctx.fillRect(0, hy, W, H - hy);
  wkLayers(cam, lo, [
    [0.1, () => {                                          // a glow over the town, and the snow clouds
      softDot(gctx, 560, FO.HZ - 120, 700, '#C05AD0', 0.32); softDot(gctx, 900, FO.HZ - 520, 260, '#7F8CFF', 0.25);
      paint(() => { ctx.globalAlpha = 0.5; wkCloud(ctx, 220, FO.HZ - 560, 1.3, 0.55, {}); wkCloud(ctx, 820, FO.HZ - 640, 1.1, 0.5, {}); ctx.globalAlpha = 1; });
    }],
    [0.18, () => {                                         // the skyline: roofs, chimneys and a clock tower
      ctx.fillStyle = '#2A2878';
      for (const s of Wd.sky) { ctx.fillRect(s.x, FO.HZ - 120 - s.h, s.w + 1, s.h + 140); if (s.ch) ctx.fillRect(s.x + s.w * 0.6, FO.HZ - 150 - s.h, 14, 34); }
      for (const s of Wd.sky) if (s.win > 0.45) { rrect(ctx, s.x + s.w * 0.3, FO.HZ - 90 - s.h * 0.6, 14, 18, 3); ctx.fillStyle = '#FFCF7A'; ctx.fill(); ctx.fillStyle = '#2A2878'; }
      const tx = 930, ty = FO.HZ - 120;
      ctx.fillStyle = '#2F2C88'; ctx.fillRect(tx - 46, ty - 380, 92, 400); ctx.beginPath(); ctx.moveTo(tx - 58, ty - 380); ctx.lineTo(tx, ty - 520); ctx.lineTo(tx + 58, ty - 380); ctx.closePath(); ctx.fill();
      circle(ctx, tx, ty - 300, 36, '#FFF0C4'); softDot(gctx, tx, ty - 300, 150, '#FFD77A', 0.7);
      paint(() => { line(ctx, tx, ty - 300, tx, ty - 324, 5, '#3A2A60'); line(ctx, tx, ty - 300, tx + 16, ty - 292, 5, '#3A2A60'); });
    }],
    [0.3, () => {                                          // the square: house fronts round the big tree
      for (const q of Wd.houses) foHouse(ctx, q, FO.HZ + 30, t);
      if (o.tree !== false) foTree(ctx, 600, FO.HZ + 70, 430, t);
    }],
    [0.42, () => {                                         // strings of bulbs across the square
      foString(ctx, -500, FO.HZ - 300, 700, FO.HZ - 330, 90, t, 0, 34); foString(ctx, 500, FO.HZ - 330, 1700, FO.HZ - 280, 80, t, 3, 34);
      foString(ctx, -500, FO.HZ - 190, 1700, FO.HZ - 210, 150, t, 1, 60);
    }],
    [0.58, () => {                                         // the crowd and two stalls
      actor(() => wkCrowd(ctx, t, { x0: 150, x1: 1050, y: FO.HZ + 150, n: 14, s: 1.35, seed: Wd.crowd.seed, coats: ['#E8384C', '#2FA3B8', '#F2AE30', '#8657D9', '#3FAE7E', '#F4F7FF'], cheer: 0.12 }));
      if (o.stalls !== false) { foHut(ctx, -270, FO.HZ + 250, 330, t, { seed: 3 }); foHut(ctx, 1020, FO.HZ + 250, 330, t, { seed: 6 }); }
    }],
    [0.85, () => {                                         // wet cobbles, snow at the edges
      const y = FO.HZ + 270;
      ctx.fillStyle = '#3B3FAE'; ctx.fillRect(-900, y, 3200, 2400);
      paint(() => {
        const rr = mulberry32(8);
        for (let i = 0; i < 9; i++) for (let j = 0; j < 22; j++) { const cy = y + 20 + i * (26 + i * 6), cx = -700 + j * 130 + (i % 2) * 65 + rr() * 20, cw = 100 + i * 10; rrect(ctx, cx, cy, cw, 14 + i * 4, 8 + i * 2); ctx.fillStyle = i % 2 ? 'rgba(98,96,214,0.55)' : 'rgba(70,82,200,0.5)'; ctx.fill(); }
        ctx.beginPath(); ctx.moveTo(-900, y - 6); ctx.quadraticCurveTo(-300, y + 40, 60, y + 10); ctx.lineTo(60, y + 120); ctx.lineTo(-900, y + 300); ctx.closePath(); ctx.fillStyle = '#EEF2FF'; ctx.fill();
        ctx.beginPath(); ctx.moveTo(2300, y - 6); ctx.quadraticCurveTo(1500, y + 40, 1100, y + 10); ctx.lineTo(1100, y + 110); ctx.lineTo(2300, y + 300); ctx.closePath(); ctx.fill();
      });
    }],
    [0.95, () => {                                         // a lamp post with a wreath, at the left
      const x = -120, y = FO.HZ + 520;
      ctx.fillStyle = '#1C2350'; ctx.fillRect(x - 12, y - 760, 24, 760); ctx.fillRect(x - 26, y - 40, 52, 40);
      rrect(ctx, x - 34, y - 830, 68, 84, 12); ctx.fillStyle = '#1C2350'; ctx.fill(); rrect(ctx, x - 24, y - 820, 48, 64, 8); ctx.fillStyle = '#FFE6A0'; ctx.fill();
      softDot(gctx, x, y - 788, 260, '#FFC25A', 0.8); softDot(gctx, x, y - 788, 70, '#FFF2C8', 0.95);
      ctx.beginPath(); ctx.arc(x, y - 560, 52, 0, Math.PI * 2); ctx.lineWidth = 30; ctx.strokeStyle = '#1E8A55'; ctx.stroke();
      for (let i = 0; i < 10; i++) { const a = i * 0.63; circle(ctx, x + Math.cos(a) * 52, y - 560 + Math.sin(a) * 52, 6, FO_BULBS[i % 6]); }
      ctx.fillStyle = '#E8384C'; ctx.beginPath(); ctx.moveTo(x, y - 506); ctx.lineTo(x - 30, y - 480); ctx.lineTo(x - 26, y - 520); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(x, y - 506); ctx.lineTo(x + 30, y - 480); ctx.lineTo(x + 26, y - 520); ctx.closePath(); ctx.fill();
    }],
  ]);
  // the lights' reflections in the wet cobbles
  screenSpace();
  const gy = clamp(wkHorizon(cam, 0.85, { ...lo }) + (FO.HZ + 270 - FO.HZ) * wkLayerCam(cam, 0.85, lo).zoom, 0, H);
  if (gy < H - 20 && !o.noGlint) {
    const tc = wkLayerCam(cam, 0.3, lo), tx = toScreen(tc, 600, 0)[0];
    paint(() => wkGlitter(t, { x: tx, y0: gy + 4, y1: H, n: 26, spread: 180, col: '#FFE6B0', glow: '#FFB04A', a: 0.8, seed: 5 }));
    paint(() => wkGlitter(t, { x: toScreen(tc, 100, 0)[0], y0: gy + 4, y1: H, n: 14, spread: 120, col: '#FF9AB8', glow: '#FF5A8A', a: 0.6, seed: 9 }));
    paint(() => wkGlitter(t, { x: toScreen(tc, 1080, 0)[0], y0: gy + 4, y1: H, n: 14, spread: 120, col: '#9AE8FF', glow: '#4FD8FF', a: 0.6, seed: 13 }));
  }
}
// the square's lights out of focus (close shots): screen space. o: {seed, warm 0..1, dark 0..1, x, y (where the tree glows)}
function foBokeh(t, o = {}) {
  screenSpace();
  const g = ctx.createLinearGradient(0, 0, W * 0.3, H);
  g.addColorStop(0, '#1B2272'); g.addColorStop(0.4, '#3A35A8'); g.addColorStop(0.75, '#6A3FB8'); g.addColorStop(1, '#2A2F96');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  softDot(gctx, (o.x || 760) / 1, (o.y || 760), 900, '#FF9A5A', 0.35 * (o.warm === undefined ? 1 : o.warm));
  const r = mulberry32(o.seed || 4);
  paint(() => {
    for (let i = 0; i < 34; i++) {
      const x = r() * W, y = r() * H, rad = 26 + r() * 70, col = i % 3 ? FO_BULBS[Math.floor(r() * 6)] : '#FFD98A';
      const tw = 0.7 + 0.3 * Math.sin(t * loopW(0.7 + r()) + i * 1.3), dx = 6 * Math.sin(t * loopW(0.2) + i);
      ctx.globalAlpha = (0.16 + 0.16 * r()) * tw; circle(ctx, x + dx, y, rad, col); ctx.globalAlpha = 1;
      ctx.lineWidth = 3; ctx.strokeStyle = rgba(col, 0.25 * tw); ctx.beginPath(); ctx.arc(x + dx, y, rad, 0, 7); ctx.stroke();
      softDot(gctx, x + dx, y, rad * 1.6, col, 0.22 * tw);
    }
  });
}

// ---------------------------------------------------------------- the hiker, dressed for the market
// S: {face, hrot, hdx, hdy, lean, armR, pom, hide: 'L' | 'R' | null (the arm the 3D hand replaces), dx}
function foHero(cam, t, S = {}) {
  const p = JSON.parse(JSON.stringify(POSES.stand)); p.lean = S.lean || 0;
  if (S.armR) p.armR = S.armR; if (S.armL) p.armL = S.armL;
  const st = { x: FO.HX + (S.dx || 0), y: FO.HY + 2.2 * Math.sin(t * loopW(1.7)), s: FO.HS, pose: p, face: S.face || FACES.calm, headRot: S.hrot || 0, headDX: S.hdx || 0, headDY: S.hdy || 0, hideArm: S.hide === undefined ? 'L' : S.hide };
  const r = charLayer(cam, st, t, { pal: FOPAL, post: (c, r2) => {
    c.save(); c.translate(st.x, st.y); c.scale(st.s, st.s);
    // the scarf round his neck, one tail hanging down his chest
    const cy = -374;
    c.beginPath(); c.moveTo(-70, cy - 4); c.quadraticCurveTo(0, cy + 34, 70, cy - 4); c.lineTo(66, cy + 22); c.quadraticCurveTo(0, cy + 58, -66, cy + 22); c.closePath(); c.fillStyle = FOC.scarf; c.fill();
    paint(() => { for (const x of [-44, -14, 16, 46]) { c.beginPath(); c.moveTo(x, cy + 8 + Math.abs(x) * -0.2); c.lineTo(x + 8, cy + 36 - Math.abs(x) * 0.25); c.lineWidth = 8; c.strokeStyle = FOC.stripe; c.stroke(); } });
    c.beginPath(); c.moveTo(18, cy + 26); c.lineTo(50, cy + 26); c.lineTo(56 + 4 * Math.sin(t * loopW(2.1)), cy + 150); c.lineTo(26 + 4 * Math.sin(t * loopW(2.1)), cy + 154); c.closePath(); c.fillStyle = FOC.scarfSh; c.fill();
    paint(() => { for (const y of [70, 110]) line(c, 26, cy + y, 54, cy + y - 2, 9, FOC.stripe); });
    // the bobble hat
    c.save(); c.translate(r2.head[0] + (st.headDX || 0), r2.head[1] + (st.headDY || 0)); c.rotate(r2.lean + (st.headRot || 0));
    c.beginPath(); c.moveTo(-68, -34); c.bezierCurveTo(-72, -100, -34, -118, 2, -118); c.bezierCurveTo(42, -118, 74, -94, 68, -34); c.closePath(); c.fillStyle = FOC.hat; c.fill();
    paint(() => { for (const x of [-34, 0, 34]) { c.beginPath(); c.moveTo(x * 1.28, -52); c.quadraticCurveTo(x * 1.1, -92, x * 0.45, -112); c.lineWidth = 7; c.strokeStyle = FOC.hatSh; c.lineCap = 'round'; c.stroke(); } });
    rrect(c, -73, -62, 146, 31, 15); c.fillStyle = FOC.scarf; c.fill();
    paint(() => { for (let i = 0; i < 7; i++) line(c, -60 + i * 20, -58, -54 + i * 20, -36, 6, FOC.stripe); });
    const wob = 4 * Math.sin(t * loopW(3)) + (S.pom || 0);
    c.beginPath(); for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2, x = wob + Math.cos(a) * 14, y = -126 + Math.sin(a) * 13; c.moveTo(x + 13, y); c.arc(x, y, 13, 0, Math.PI * 2); } c.fillStyle = FOC.pom; c.fill();
    c.restore(); c.restore();
  } });
  gctx.save(); gctx.setTransform(1, 0, 0, 1, 0, 0); gctx.globalCompositeOperation = 'destination-out'; gctx.drawImage(layerC, 0, 0, W / 2, H / 2); gctx.restore();
  return { r, st, head: toWorld(st, r.head) };
}

// ---------------------------------------------------------------- the hand: fingers that fold on slanted axes
const FO_S = [1.9, 0.55, 1.35];                         // the spot (the scaphoid's knob, at the base of the thumb), on the palm
const FO_OL = { I: [4.25, 2.5, 2.05], M: [4.7, 2.95, 2.2], R: [4.35, 2.8, 2.1], L: [3.45, 2.15, 1.85] };
const FO_LEAN = { I: -0.07, M: 0.0, R: 0.05, L: 0.13 };
const FO_CURL = [1.42, 1.66, 0.98];                     // a finger curled to point (knuckle, middle, end), rad
// how far the fold axis is tilted so the curled finger aims at the spot
function foAlpha(k) {
  const F = FK_F[k], lam = FO_LEAN[k], e0 = [-Math.sin(lam), Math.cos(lam)], p = [Math.cos(lam), Math.sin(lam)];
  let d = [FO_S[0] - F.x, FO_S[1] - F.y]; const n = Math.hypot(d[0], d[1]); d = [d[0] / n, d[1] / n];
  return 0.5 * Math.atan2(d[0] * p[0] + d[1] * p[1], -(d[0] * e0[0] + d[1] * e0[1]));
}
function foRot(v, a, th) {                               // v turned about the unit axis a by th (right hand)
  const c = Math.cos(th), s = Math.sin(th), dt = v[0] * a[0] + v[1] * a[1] + v[2] * a[2];
  const cr = [a[1] * v[2] - a[2] * v[1], a[2] * v[0] - a[0] * v[2], a[0] * v[1] - a[1] * v[0]];
  return [0, 1, 2].map((i) => v[i] * c + cr[i] * s + a[i] * dt * (1 - c));
}
// A: {curl: {I, M, R, L} 0 straight .. 1 curled and pointing, aim 0..1 (1: the slanted folds; 0: straight down), off: {k: rad}
// (that finger's fold turned: it points off), side: {k: rad} (pushed sideways), tremble: {k: 0..1}, thumb 0..1 (out), tw: [x, y, z]
// (cm the thumb's tip is moved: a wiggle), spread, t}
function foGeo(A = {}) {
  const C = A.curl || {}, OF = A.off || {}, SD = A.side || {}, TR = A.tremble || {}, t = A.t || 0, aim = A.aim === undefined ? 1 : A.aim;
  const G = { f: {} };
  for (const k of FK_ORD) {
    const F = FK_F[k]; F.len = FO_OL[k].slice(); F.lean = FO_LEAN[k];
    const c = clamp(C[k] || 0), shk = (TR[k] || 0) * (0.06 * vnoise(t * 29 + F.x * 3, 3) + 0.035 * vnoise(t * 53, 7));
    const lam = FO_LEAN[k] * (1 + 0.8 * (A.spread || 0)) - (SD[k] || 0) * (1 - 0.88 * c) + shk * 0.4;
    const al = aim * foAlpha(k) + (OF[k] || 0);
    const e0 = [-Math.sin(lam), Math.cos(lam), 0], p = [Math.cos(lam), Math.sin(lam), 0];
    const ax = [Math.cos(al) * p[0] + Math.sin(al) * e0[0], Math.cos(al) * p[1] + Math.sin(al) * e0[1], 0];
    const b0 = FO_CURL[0] * E.inOutSine(clamp(c * 1.3)) + shk, b1 = FO_CURL[1] * E.inOutSine(clamp(c * 1.3 - 0.15)) + shk * 0.6, b2 = FO_CURL[2] * E.inOutSine(clamp(c * 1.35 - 0.35)) + shk * 0.4;
    const r = F.r * 1.1, rad = [r, r * 0.93, r * 0.85, r * 0.74];
    const pts = [[F.x, F.y, 0]], dirs = [];
    let th = 0, q = pts[0];
    for (let i = 0; i < 3; i++) {
      th += [b0, b1, b2][i];
      const d = foRot(e0, ax, th);
      dirs.push({ d, th });
      q = [q[0] + d[0] * F.len[i], q[1] + d[1] * F.len[i], q[2] + d[2] * F.len[i]];
      pts.push(q);
    }
    G.f[k] = { pts, rad, dirs, lift: 1 - c, curl: c, off: OF[k] || 0 };
  }
  const th = clamp(A.thumb === undefined ? 1 : A.thumb);
  const relax = [[2.85, 2.2, 0.7], [4.3, 4.4, 1.5], [5.0, 6.3, 2.1], [5.2, 7.8, 2.4]], out = [[2.85, 2.2, 0.7], [4.7, 4.6, 1.6], [5.9, 6.6, 2.0], [6.6, 8.3, 2.2]];
  G.thumb = { pts: relax.map((pp, i) => pp.map((v, j) => lerp(v, out[i][j], th) + (i ? (A.tw || [0, 0, 0])[j] * i / 3 : 0))), rad: [1.3, 1.08, 0.97, 0.8] };
  G.phi = { I: 0, M: 0, R: 0, L: 0 };
  return G;
}
// where a curled finger aims: the spot, or (a finger whose fold is turned) the point its last bones run to
function foAimPt(G, k) {
  const F = G.f[k], tip = F.pts[3];
  if (Math.abs(F.off) < 0.01) return FO_S.slice();
  const d = F.dirs[1].d, h = [d[0], d[1]], n = Math.hypot(h[0], h[1]) || 1, L = (tip[1] - FO_S[1]) / Math.max(0.2, -h[1] / n);
  return [tip[0] + (h[0] / n) * L, tip[1] + (h[1] / n) * L, FO_S[2]];
}
// draw the hand (kd_world's drawing): palm to us, thumb out. o: {items, sleeve: colour | false, cuff}
function foDraw(c, P2, G, o = {}) {
  kdDraw(c, P2, G, { items: o.items || [], noSleeve: o.sleeve === false, open: 1, col: o.sleeve || FOPAL.coat, u0: o.u0 });
}

// ---------------------------------------------------------------- aim lines, the spot, tracks, LOCKED
// the gold line from each curled fingertip to where it aims. o: {k: {I, M, R, L} 0..1 (how much of each is drawn), hot 0..1,
// t, w (width scale), to (a palm point every true beam aims at instead of the spot), stopR (px: true beams stop that far short)}
function foBeams(P2, G, o = {}) {
  const pr = P2.ph, t = o.t || 0;
  for (const k of FK_ORD) {
    const a = clamp((o.k && o.k[k]) || 0); if (a <= 0.01) continue;
    const F = G.f[k], tip = F.pts[3], aimP = o.to && Math.abs(F.off) < 0.01 ? o.to : foAimPt(G, k), A = pr(fkLerp(F.pts[2], tip, 0.9)), B0 = pr(aimP);
    let B = [lerp(A[0], B0[0], E.outCubic(a)), lerp(A[1], B0[1], E.outCubic(a))]; const bad = Math.abs(F.off) > 0.01;
    if (o.stopR && !bad) { const dx = B0[0] - A[0], dy = B0[1] - A[1], L = Math.hypot(dx, dy) || 1, end = Math.max(0, L - o.stopR); if (Math.hypot(B[0] - A[0], B[1] - A[1]) > end) B = [A[0] + dx / L * end, A[1] + dy / L * end]; }
    const col = bad ? FOC.off : FOC.beam, w = (o.w || 1) * clamp(A[2] * 0.11, 4, 11), hot = o.hot || 0;
    gctx.save(); gctx.setTransform(0.5, 0, 0, 0.5, 0, 0); line(gctx, A[0], A[1], B[0], B[1], w * 2.4, rgba(col, 0.3 + 0.25 * hot)); gctx.restore();
    paint(() => {
      ctx.save(); ctx.lineCap = 'round';
      if (bad) line(ctx, A[0], A[1], B[0], B[1], w * 2.3, rgba('#3A0010', 0.75));
      line(ctx, A[0], A[1], B[0], B[1], w * (bad ? 1.7 : 1.5), rgba(col, bad ? 0.95 : 0.45));
      ctx.setLineDash([w * 2.2, w * 1.6]); ctx.lineDashOffset = -t * 160;
      line(ctx, A[0], A[1], B[0], B[1], w * 0.8, bad ? '#FFD0D6' : FOC.beamHot);
      ctx.restore();
      circle(ctx, A[0], A[1], w * 0.95, bad ? '#FFE0E4' : '#FFFDF0');
    });
  }
}
// the spot by the thumb: a ring, its glow, a flare on `flare` (0..1 just after it)
function foSpot(P2, k, t, flare = 0, col = FOC.beam) {
  if (k <= 0.01) return; const q = P2.ph(FO_S), r = q[2] * (0.55 + 0.25 * Math.sin(t * 9)) * foBack(k) + q[2] * 0.9 * flare;
  gctx.save(); gctx.setTransform(0.5, 0, 0, 0.5, 0, 0); softDot(gctx, q[0], q[1], Math.min(r * 2.1 + 26 * flare, 230), col, (0.42 + 0.2 * flare) * k); gctx.restore();
  paint(() => { ctx.lineWidth = Math.max(4, q[2] * 0.14); ctx.strokeStyle = rgba(col, 0.95 * k); ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, 7); ctx.stroke(); circle(ctx, q[0], q[1], Math.max(5, q[2] * 0.18) * k, '#FFFDF0'); });
}
// a slanted track on the palm for each finger, from under its knuckle to the spot. k: {I..L} 0..1 drawn
function foTracks(P2, k, t, col = FOC.track) {
  const pr = P2.ph, z = 1.35;
  for (const f of FK_ORD) {
    const a = clamp((k && k[f]) || 0); if (a <= 0.01) continue;
    const F = FK_F[f], A = [F.x, F.y - 0.6, z], B = [lerp(F.x, FO_S[0], 0.93), lerp(F.y - 0.6, FO_S[1], 0.93), z];
    const d = [B[0] - A[0], B[1] - A[1]], n = Math.hypot(d[0], d[1]), u = [d[0] / n, d[1] / n], nn = [-u[1], u[0]], w = 0.36;
    const E2 = [lerp(A[0], B[0], a), lerp(A[1], B[1], a), z];
    paint(() => {
      ctx.lineCap = 'round';
      // a dark edge under each stroke, so the cyan rails read on the light skin (the 10.5 s mechanism)
      const m = Math.floor(n * a / 0.62);
      for (const [dk, wk, ak] of [[1, 1.9, 0.42], [0, 1, 0.97]]) {
        const cc = dk ? '#0B2340' : col;
        for (const s of [-1, 1]) { const p0 = pr([A[0] + nn[0] * w * s, A[1] + nn[1] * w * s, z]), p1 = pr([E2[0] + nn[0] * w * s, E2[1] + nn[1] * w * s, z]); line(ctx, p0[0], p0[1], p1[0], p1[1], Math.max(4, p0[2] * 0.12) * wk, rgba(cc, ak)); }
        for (let i = 1; i <= m; i++) { const v = (i * 0.62) / n, c0 = [lerp(A[0], B[0], v), lerp(A[1], B[1], v)], p0 = pr([c0[0] + nn[0] * w * 1.45, c0[1] + nn[1] * w * 1.45, z]), p1 = pr([c0[0] - nn[0] * w * 1.45, c0[1] - nn[1] * w * 1.45, z]); line(ctx, p0[0], p0[1], p1[0], p1[1], Math.max(3.5, p0[2] * 0.095) * wk, rgba(cc, dk ? ak : 0.85)); }
      }
    });
    const p1 = pr(E2); gctx.save(); gctx.setTransform(0.5, 0, 0, 0.5, 0, 0); softDot(gctx, p1[0], p1[1], p1[2] * 1.2, col, 0.5); gctx.restore();
  }
}
// four corner brackets closing round (x, y), and the word LOCKED over them
function foLock(x, y, r, k, t, word = 'LOCKED') {
  if (k <= 0.01) return; const rr = r * lerp(1.8, 1, E.outBack(clamp(k * 1.4), 2)), L = r * 0.42, col = FOC.lock;
  paint(() => {
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 12; ctx.strokeStyle = col; ctx.globalAlpha = clamp(k * 3);
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { ctx.beginPath(); ctx.moveTo(x + sx * rr, y + sy * (rr - L)); ctx.lineTo(x + sx * rr, y + sy * rr); ctx.lineTo(x + sx * (rr - L), y + sy * rr); ctx.stroke(); }
    ctx.restore();
  });
  if (k > 0.35 && word) bigWord(word, x, y - rr - 52, 74, col, E.outBack(clamp((k - 0.35) * 2.5), 2.2), 0, '#2A0610');
  gctx.save(); gctx.setTransform(0.5, 0, 0, 0.5, 0, 0); softDot(gctx, x, y, rr * 1.5, col, 0.3 * k); gctx.restore();
}

// ---------------------------------------------------------------- the bone: a little boat with eyes
// (x, y) = its middle, s = px per unit (it is about 120 units long). o: {mood: calm | look | gulp | sneak | caught | smug,
// look [x, y], rot, sq (squash), blink, sweat 0..1, wallet 0..1, moth (seconds since it flew; < 0: none), walk (phase,
// tiptoe legs; undefined: none), disguise 0..1, lit 0..1 (it glows gold)}
function foBone(c, x, y, s, t, o = {}) {
  const mood = o.mood || 'calm', lk = o.look || [0, -0.3], sq = o.sq || 0;
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(s * (1 + sq * 0.5), s * (1 - sq));
  // legs (tiptoe)
  if (o.walk !== undefined) {
    for (const sd of [-1, 1]) { const ph = o.walk * Math.PI * 2 + (sd > 0 ? Math.PI : 0), up = Math.max(0, Math.sin(ph)) * 12, fx = sd * 20 + Math.cos(ph) * 10;
      line(c, sd * 18, 22, fx, 58 - up, 7, FOC.boneLn); ellipse(c, fx + 5, 60 - up, 9, 5, FOC.boneLn); }
  }
  // the body: a fat bean, a groove along it
  const body = (col, gr) => { c.beginPath(); c.moveTo(-62 * gr, 4); c.bezierCurveTo(-66 * gr, -34 * gr, -20 * gr, -46 * gr, 4, -30 * gr); c.bezierCurveTo(26 * gr, -50 * gr, 70 * gr, -36 * gr, 64 * gr, 2); c.bezierCurveTo(60 * gr, 38 * gr, -56 * gr, 44 * gr, -62 * gr, 4); c.closePath(); c.fillStyle = col; c.fill(); };
  body(FOC.boneLn, 1.1); body(mixH(FOC.bone, '#FFE38A', o.lit || 0), 1);
  paint(() => { c.beginPath(); c.moveTo(-40, 22); c.quadraticCurveTo(0, 36, 44, 20); c.lineWidth = 7; c.strokeStyle = rgba(FOC.boneSh, 0.9); c.lineCap = 'round'; c.stroke(); ellipse(c, -22, -26, 16, 7, 'rgba(255,255,255,0.75)', -0.3); });
  // eyes
  const bl = o.blink || 0, lid = mood === 'sneak' ? 0.45 : mood === 'smug' ? 0.4 : 0, wide = mood === 'gulp' || mood === 'caught' ? 1.25 : 1;
  for (const sd of [-1, 1]) {
    const ex = sd * 20, ey = -6, rx = 14 * wide, ry = 17 * wide * (1 - bl);
    ellipse(c, ex, ey, rx + 3, ry + 3, FOC.boneLn); ellipse(c, ex, ey, rx, Math.max(1, ry), '#FFFFFF');
    if (bl < 0.8) circle(c, ex + lk[0] * 6, ey + lk[1] * 7, 6.5 * (mood === 'caught' ? 0.8 : 1), '#17142A');
    if (lid > 0) { c.save(); c.beginPath(); c.ellipse(ex, ey, rx + 3, ry + 3, 0, 0, 7); c.clip(); c.fillStyle = FOC.boneSh; c.fillRect(ex - rx - 4, ey - ry - 4, 2 * rx + 8, (2 * ry + 8) * lid); c.restore(); }
  }
  // brows
  const by = mood === 'gulp' || mood === 'caught' ? -34 : -30, bt = mood === 'sneak' ? 0.25 : mood === 'gulp' ? -0.35 : mood === 'smug' ? 0.2 : 0;
  for (const sd of [-1, 1]) { c.save(); c.translate(sd * 20, by); c.rotate(-sd * bt); line(c, -10, 0, 10, 0, 6, FOC.boneLn); c.restore(); }
  // mouth
  c.lineCap = 'round'; c.strokeStyle = FOC.boneLn; c.lineWidth = 5; c.beginPath();
  if (mood === 'gulp') { c.moveTo(-12, 18); for (let i = 1; i <= 6; i++) c.lineTo(-12 + i * 4, 18 + (i % 2 ? -3 : 3)); }
  else if (mood === 'caught') { c.ellipse(0, 19, 7, 9, 0, 0, 7); }
  else if (mood === 'smug' || mood === 'sneak') { c.moveTo(-10, 18); c.quadraticCurveTo(2, 24, 12, 14); }
  else { c.moveTo(-8, 17); c.quadraticCurveTo(0, 21, 8, 17); }
  c.stroke(); if (mood === 'caught') { c.fillStyle = '#5A1630'; c.fill(); }
  // the disguise: round glasses, a big nose, a moustache
  const dg = clamp(o.disguise || 0);
  if (dg > 0.01) {
    c.save(); c.translate(0, -60 * (1 - E.outBack(dg, 1.6))); c.globalAlpha = clamp(dg * 3);
    for (const sd of [-1, 1]) { c.beginPath(); c.arc(sd * 20, -6, 17, 0, 7); c.lineWidth = 6; c.strokeStyle = '#17142A'; c.stroke(); }
    line(c, -4, -8, 4, -8, 5, '#17142A');
    ellipse(c, 0, 8, 10, 12, '#FF9AA8'); ellipse(c, -3, 4, 3, 4, 'rgba(255,255,255,0.7)');
    c.fillStyle = '#2A1A20'; c.beginPath(); c.moveTo(0, 17); c.bezierCurveTo(-10, 12, -30, 14, -34, 26); c.bezierCurveTo(-22, 22, -10, 26, 0, 22); c.bezierCurveTo(10, 26, 22, 22, 34, 26); c.bezierCurveTo(30, 14, 10, 12, 0, 17); c.fill();
    c.restore();
  }
  // sweat
  const sw = clamp(o.sweat || 0);
  if (sw > 0.01) { const u = (t * 1.6) % 1, v = (t * 1.6 + 0.5) % 1; sweatDrop(c, 58, -40 + 50 * u, 1.3, sw * (1 - u)); sweatDrop(c, -60, -30 + 50 * v, 1.0, sw * (1 - v)); }
  // the wallet: two tiny arms hold it open in front of its belly; a moth flies out
  const wl = clamp(o.wallet || 0);
  if (wl > 0.01) {
    const e = foBack(wl), wy = 46 - 10 * e;
    for (const sd of [-1, 1]) line(c, sd * 40, 10, sd * 24, wy + 4, 6, FOC.boneLn);
    c.save(); c.translate(0, wy); c.scale(e, e);
    rrect(c, -34, -22, 68, 40, 6); c.fillStyle = '#8A4A22'; c.fill(); rrect(c, -30, -18, 60, 12, 4); c.fillStyle = '#5E2E14'; c.fill();
    paint(() => { line(c, -26, 6, 26, 6, 3, '#C07A42'); });
    c.restore();
    const m = o.moth === undefined ? -1 : o.moth;
    if (m >= 0) {
      const mx = 18 * Math.sin(m * 7) + 40 * m, my = wy - 30 - 150 * m, f = Math.abs(Math.sin(t * 40));
      c.save(); c.translate(mx, my); c.rotate(0.2 * Math.sin(m * 9));
      for (const sd of [-1, 1]) ellipse(c, sd * 12, -2, 14 * (0.4 + 0.6 * f), 9, '#D8D2C4', sd * 0.4);
      ellipse(c, 0, 0, 4, 9, '#6E6458'); line(c, -2, -9, -7, -17, 2, '#6E6458'); line(c, 2, -9, 7, -17, 2, '#6E6458');
      c.restore();
      if (m < 0.5) for (let i = 0; i < 4; i++) { const a = i * 1.6 + 0.3, d = 20 + 90 * m; circle(c, mx * 0.4 + Math.cos(a) * d, wy - 20 + Math.sin(a) * d * 0.6, 3.5 * (1 - m * 2), '#CFC6B4'); }
    }
  }
  c.restore();
}

// ---------------------------------------------------------------- the raccoon's HAND CHECK stall, the film, the twist
// the stall's front at screen (x, y) = the middle of its counter's top, s = scale (1: 900 px wide). Returns the lightbox's
// rectangle [x, y, w, h]. o: {sign 0..1 (lit), mid: (box) => what stands behind the counter (the doctor, a film)}
function foStall(c, x, y, s, t, o = {}) {
  const w = 900 * s, h = 980 * s, L = x - w / 2, top = y - h * 0.72;
  // back wall, lit warm, the lightbox on it
  rrect(c, L + 30 * s, top, w - 60 * s, h * 0.72 + 4, 20 * s); c.fillStyle = '#7A3A1C'; c.fill();
  for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#8C4A26' : '#84431F'; c.fillRect(L + 40 * s, top + 20 * s + i * h * 0.115, w - 80 * s, h * 0.1); }
  softDot(gctx, x, top + h * 0.3, 380 * s, '#FFB040', 0.14);
  const bx = L + 160 * s, by = top + 120 * s, bw = w - 320 * s, bh = 420 * s;
  rrect(c, bx - 16 * s, by - 16 * s, bw + 32 * s, bh + 32 * s, 18 * s); c.fillStyle = '#2B2F44'; c.fill();
  rrect(c, bx, by, bw, bh, 10 * s); c.fillStyle = '#B9DDF7'; c.fill();
  gctx.save(); gctx.setTransform(0.5, 0, 0, 0.5, 0, 0); softDot(gctx, bx + bw / 2, by + bh / 2, bw * 0.6, '#9FE0FF', 0.16); gctx.restore();
  if (o.mid) o.mid([bx, by, bw, bh]);
  // the awning and its bulbs
  const n = 9, aw = (w + 60 * s) / n, at = top - 70 * s;
  c.fillStyle = '#6E2A18'; c.fillRect(L - 30 * s, at - 40 * s, w + 60 * s, 44 * s);
  for (let i = 0; i < n; i++) { const ax = L - 30 * s + i * aw; c.beginPath(); c.moveTo(ax, at); c.lineTo(ax + aw, at); c.lineTo(ax + aw, at + 70 * s); c.quadraticCurveTo(ax + aw / 2, at + 108 * s, ax, at + 70 * s); c.closePath(); c.fillStyle = i % 2 ? '#F4F7FF' : '#E8384C'; c.fill(); }
  foString(c, L - 30 * s, at + 6 * s, x + w / 2 + 30 * s, at + 6 * s, 16 * s, t, 2, 14);
  // the sign on the roof
  const sk = o.sign === undefined ? 1 : o.sign;
  rrect(c, x - 300 * s, at - 190 * s, 600 * s, 130 * s, 22 * s); c.fillStyle = '#1F2550'; c.fill();
  c.lineWidth = 8 * s; c.strokeStyle = '#FFD447'; c.stroke();
  neonWord('HAND CHECK', x, at - 125 * s, 86 * s, '#FFE27A', sk, t);
  // the posts and the counter with a garland
  c.fillStyle = FOC.woodSh; c.fillRect(L, at, 46 * s, h); c.fillRect(L + w - 46 * s, at, 46 * s, h);
  rrect(c, L - 20 * s, y, w + 40 * s, 300 * s, 10 * s); c.fillStyle = FOC.wood; c.fill();
  c.fillStyle = FOC.woodHi; c.fillRect(L - 30 * s, y - 6 * s, w + 60 * s, 34 * s);
  for (let i = 0; i < 4; i++) { c.fillStyle = '#6E3618'; c.fillRect(L, y + 70 * s + i * 60 * s, w, 8 * s); }
  c.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40, gx = L + u * w, gy = y + 40 * s + 30 * s * Math.sin(u * Math.PI * 3) ** 2; c[i ? 'lineTo' : 'moveTo'](gx, gy); } c.lineWidth = 34 * s; c.strokeStyle = '#1E8A55'; c.lineCap = 'round'; c.stroke();
  for (let i = 0; i < 12; i++) { const u = (i + 0.5) / 12, gx = L + u * w, gy = y + 40 * s + 30 * s * Math.sin(u * Math.PI * 3) ** 2; circle(c, gx, gy, 9 * s, FO_BULBS[i % 6]); softDot(gctx, gx, gy, 40 * s, FO_BULBS[i % 6], 0.5); }
  return [bx, by, bw, bh];
}
// the film on a lightbox: a dark blue sheet with the hand on it as bones and a pale outline. o: {glass 0..1, bones 0..1}
function foFilmSheet(c, R, k = 1) {
  const [x, y, w, h] = R;
  rrect(c, x + 20, y + 20, w - 40, h - 40, 8); const g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, '#16307E'); g.addColorStop(1, '#0B174A'); c.fillStyle = g; c.fill();
  paint(() => { c.font = `700 ${Math.round(h * 0.06)}px Montserrat`; c.fillStyle = 'rgba(200,230,255,0.5)'; c.textAlign = 'left'; c.fillText('R', x + 40, y + 40 + h * 0.06); });
}
function foFilm(P2, G, k = 1, o = {}) {
  kdGlass(ctx, P2, G, 0.85 * k);
  kdBones(ctx, P2, G, { k, lit: o.lit || {}, tint: o.tint || {} });
  // the scaphoid, plain, on the film
  const q = P2.ph([1.95, -0.25, 0.2]); paint(() => { ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(-0.5); ellipse(ctx, 0, 0, q[2] * 1.05, q[2] * 0.6, '#FFF6E6'); ctx.restore(); });
}
// one finger bone, big, on the film: a break across it (brk 0..1), its healed seam (heal 0..1), and the top half turned
// (tw: rad; the stripes slide round it, an arrow shows the turn). (x, y) its middle, L its length (px), ang its direction
function foTwist(c, x, y, L, ang, t, o = {}) {
  const brk = clamp(o.brk || 0), heal = clamp(o.heal || 0), tw = o.tw || 0, r = L * 0.16, BC = o.col || '#F4EEDF';
  c.save(); c.translate(x, y); c.rotate(ang);
  const half = (y0, y1, sh) => {
    rrect(c, -r, y0, 2 * r, y1 - y0, r * 0.6); c.fillStyle = BC; c.fill();
    c.save(); rrect(c, -r, y0, 2 * r, y1 - y0, r * 0.6); c.clip();
    for (let i = -4; i < 14; i++) { const yy = y0 + i * r * 0.7 + sh * r * 1.4; c.beginPath(); c.moveTo(-r, yy); c.lineTo(r, yy + r * 0.5); c.lineWidth = r * 0.16; c.strokeStyle = 'rgba(126,150,210,0.45)'; c.stroke(); }
    c.restore();
  };
  // the knobbed ends
  ellipse(c, 0, -L / 2, r * 1.45, r * 0.95, BC); ellipse(c, 0, L / 2, r * 1.45, r * 0.95, BC);
  half(0, L / 2 - r * 0.2, 0);
  c.save(); c.translate(0, 0); c.scale(Math.cos(tw * 0.5) * 0.15 + 0.85, 1); half(-L / 2 + r * 0.2, 0, tw / Math.PI); c.restore();
  if (brk > 0.01) {
    c.beginPath(); const n = 7; for (let i = 0; i <= n; i++) { const xx = -r * 1.1 + (2.2 * r * i) / n, yy = (i % 2 ? -1 : 1) * r * 0.22; c[i ? 'lineTo' : 'moveTo'](xx, yy); }
    c.lineWidth = r * 0.22 * (1 - heal * 0.6); c.strokeStyle = heal > 0.5 ? mixH('#1A2460', '#FFE27A', heal) : '#1A2460'; c.lineJoin = 'round'; c.stroke();
    if (heal > 0.01) { gctx.save(); gctx.setTransform(0.5, 0, 0, 0.5, 0, 0); const q = ctx.getTransform(); softDot(gctx, x, y, r * 2.2, '#FFE27A', 0.5 * heal * (1 - clamp((tw - 0.2) * 2))); gctx.restore(); }
  }
  c.restore();
  // the turn: a curved arrow round the top half
  if (Math.abs(tw) > 0.05) {
    const k = clamp(Math.abs(tw) / 1.0), cx = x - Math.sin(ang) * (-L * 0.25), cy = y + Math.cos(ang) * (-L * 0.25);
    paint(() => {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang); ctx.beginPath(); ctx.ellipse(0, 0, r * 2.4, r * 0.9, 0, Math.PI * 0.15, Math.PI * 0.15 + Math.PI * 1.5 * k); ctx.lineWidth = r * 0.32; ctx.strokeStyle = FOC.off; ctx.lineCap = 'round'; ctx.stroke();
      const a = Math.PI * 0.15 + Math.PI * 1.5 * k, ex = Math.cos(a) * r * 2.4, ey = Math.sin(a) * r * 0.9;
      ctx.translate(ex, ey); ctx.rotate(a + Math.PI / 2); ctx.beginPath(); ctx.moveTo(r * 0.55, 0); ctx.lineTo(-r * 0.35, -r * 0.42); ctx.lineTo(-r * 0.35, r * 0.42); ctx.closePath(); ctx.fillStyle = FOC.off; ctx.fill();
      ctx.restore();
    });
  }
}
