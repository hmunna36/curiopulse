// sv_world.js: Stare at the X and He'll VANISH 👻 (21 Dec 2026): the places. Loaded after sv_cast.js and before scenes.js.
// - `svPlace`: a mountain pass at sunrise in depth layers: violet to peach sky, a low sun, two ranges, pines, snow fields;
// - `svSign`: the white board the X is drawn on;
// - THE TEST: `svBuildTest` draws one still picture (SV_TEST: the pastel fog with him as a pale, soft ghost in it, and a
//   fixed grain so the encoder cannot band it); every frame of the stare shows that same canvas, so nothing on him moves;
//   `svFog(k)` lays it over the place, `svFogOpen(k)` opens it round him; `svTestInk` is the ink on it (X, count, circle);
// - `svWash`: the mountain hut's washroom (door, boots, paper, the sensor on the ceiling), lit or dark;
// - `svDome`: the motion sensor, close; `svEyeBig`: an eye that fills the frame;
// - `svTree`: the shadows of the eye's own blood vessels, locked to the screen (a seeded tree; the centre stays clear);
// - `svPhone`: a phone in a hand, playing this Short.
'use strict';

const SV = {
  X: [656, 590], r: 92, ring: 152,                    // the X: it stays on these pixels from frame 0 to the arrow
  him: { x: 330, y: 1528, s: 0.72 },                  // him in the wide view (world = screen)
  ring2: [332, 1322, 204, 278],                       // the red circle round him
  cap: [656, 856],                                    // the captions of the test sit right under the X
};
const svScreen = (fn) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); fn(ctx); ctx.restore(); };

// ---------------------------------------------------------------- the pass at sunrise
function svPeak(c, x, base, w, h, o = {}) {           // one mountain: a shaded left face, a sunlit right face, a ragged snow line
  const tx = x + (o.lean || 0) * w, ty = base - h, L = x - w / 2, R = x + w / 2, r = mulberry32(o.seed || 3);
  const j = (n) => [...Array(n)].map(() => r() - 0.5), a = j(5), b = j(5);
  const left = [[tx, ty]], right = [[tx, ty]];
  for (let i = 1; i <= 5; i++) { const u = i / 5; left.push([lerp(tx, L, u) + a[i - 1] * w * 0.05, lerp(ty, base, u)]); right.push([lerp(tx, R, u) + b[i - 1] * w * 0.05, lerp(ty, base, u)]); }
  svPoly(c, [...left, ...right.slice().reverse()], o.dark || '#6A48C8');
  paint(() => {
    const mid = [[tx, ty], [tx + w * 0.03, ty + h * 0.22], [tx - w * 0.04, ty + h * 0.42], [tx + w * 0.05, ty + h * 0.66], [tx, base]];
    svPoly(c, [...mid, ...right.slice().reverse()], o.lit || '#FF9CC2');
    // streaks of rock and snow
    for (let i = 0; i < 7; i++) { const u = 0.28 + r() * 0.6, q = 0.15 + r() * 0.7, px = lerp(tx, R, u * q), py = lerp(ty, base, u); svPoly(c, [[px, py], [px + w * 0.035, py + h * 0.10], [px + w * 0.012, py + h * 0.12]], o.streakR || 'rgba(200,90,170,0.55)'); }
    for (let i = 0; i < 6; i++) { const u = 0.25 + r() * 0.6, q = 0.15 + r() * 0.7, px = lerp(tx, L, u * q), py = lerp(ty, base, u); svPoly(c, [[px, py], [px - w * 0.03, py + h * 0.11], [px + w * 0.006, py + h * 0.10]], o.streakL || 'rgba(70,36,160,0.5)'); }
    if (o.cap !== false) { svPoly(c, [[tx, ty], [lerp(tx, R, 0.26), lerp(ty, base, 0.26)], [lerp(tx, R, 0.16), lerp(ty, base, 0.22)], [lerp(tx, R, 0.10), lerp(ty, base, 0.33)], [tx + w * 0.01, lerp(ty, base, 0.22)], [lerp(tx, L, 0.10), lerp(ty, base, 0.32)], [lerp(tx, L, 0.15), lerp(ty, base, 0.21)], [lerp(tx, L, 0.24), lerp(ty, base, 0.25)]], o.snow || '#FFF3EE'); }
  });
}
function svPine(c, x, y, s, o = {}) {                 // a pine loaded with snow; (x, y) = the foot of its trunk, 300 px tall at s 1
  c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s); c.rotate(o.sway || 0);
  const g = o.col || '#1F7F86', d = o.dk || '#145A6C', sn = o.snow || '#FFFFFF';
  svRR(c, -9, -34, 18, 40, 4, '#7A4424');
  for (const [yy, w, h] of [[-26, 96, 96], [-92, 78, 88], [-152, 60, 80], [-206, 40, 70]]) {
    c.beginPath(); c.moveTo(0, yy - h); c.quadraticCurveTo(w * 0.36, yy - h * 0.36, w, yy); c.quadraticCurveTo(w * 0.5, yy + 13, 0, yy + 8); c.quadraticCurveTo(-w * 0.5, yy + 13, -w, yy); c.quadraticCurveTo(-w * 0.36, yy - h * 0.36, 0, yy - h); c.closePath(); c.fillStyle = g; c.fill();
    paint(() => {
      c.beginPath(); c.moveTo(0, yy - h); c.quadraticCurveTo(-w * 0.36, yy - h * 0.36, -w, yy); c.quadraticCurveTo(-w * 0.5, yy + 13, -w * 0.1, yy + 8); c.quadraticCurveTo(-w * 0.16, yy - h * 0.4, 0, yy - h); c.closePath(); c.fillStyle = d; c.fill();
      c.beginPath(); c.moveTo(0, yy - h - 3); c.quadraticCurveTo(w * 0.40, yy - h * 0.40, w * 0.86, yy - h * 0.10); c.quadraticCurveTo(w * 0.52, yy - h * 0.16, w * 0.40, yy - h * 0.02); c.quadraticCurveTo(w * 0.18, yy - h * 0.34, -w * 0.10, yy - h * 0.16); c.quadraticCurveTo(-w * 0.30, yy - h * 0.34, -w * 0.52, yy - h * 0.16); c.quadraticCurveTo(-w * 0.28, yy - h * 0.60, 0, yy - h - 3); c.closePath(); c.fillStyle = sn; c.fill();
    });
  }
  c.restore();
}
const SV_PINES_FAR = [[40, 1196, 0.42], [98, 1206, 0.55], [165, 1200, 0.40], [222, 1210, 0.34], [470, 1204, 0.34], [520, 1212, 0.44], [760, 1206, 0.40], [832, 1214, 0.56], [900, 1202, 0.44], [968, 1212, 0.60], [1040, 1204, 0.46], [-30, 1206, 0.5], [1110, 1208, 0.5]];
// the place in layers; world = screen at CAM0. o: {dy: camera height, sun: 0..1, near: draw the near pines, hz}
function svPlace(cam, t, o = {}) {
  screenSpace();
  const g = ctx.createLinearGradient(0, 0, 0, 1260); g.addColorStop(0, '#4327C4'); g.addColorStop(0.30, '#7D43E6'); g.addColorStop(0.58, '#FF6FB4'); g.addColorStop(0.80, '#FFA26E'); g.addColorStop(1, '#FFD98A');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  paint(() => { const r = mulberry32(5); for (let i = 0; i < 34; i++) { const x = r() * W, y = r() * 520, a = (1 - y / 560) * (0.45 + 0.45 * Math.sin(t * loopW(1.6 + r()) + i)); circle(ctx, x, y, 1.6 + r() * 2.2, `rgba(255,255,255,${clamp(a)})`); } });
  wkLayers(cam, { hz: 1180, dy: o.dy || 0 }, [
    [0.06, () => {
      paint(() => { softDot(ctx, 905, 1072, 330, '#FFE08A', 0.50); circle(ctx, 905, 1082, 66, '#FFF3B8'); });
      softDot(gctx, 905, 1082, 190, '#FFB45A', 0.22 * (o.sun === undefined ? 1 : o.sun)); sunRays(905, 1082, 0.26, { color: [1, 0.74, 0.5] });
    }],
    [0.10, () => { for (const [x, y, s, f] of [[150, 700, 1.5, 0.62], [930, 330, 1.9, 0.6], [420, 930, 1.1, 0.55], [1010, 820, 1.3, 0.55], [60, 330, 1.2, 0.6]]) wkCloud(ctx, x + 16 * Math.sin(t * loopW(0.22) + x), y, s, 1, { flat: f, shade: '#FFB4D0' }); }],
    [0.22, () => { for (const [x, w, h, l, sd] of [[60, 470, 400, 0.05, 2], [330, 420, 300, -0.08, 5], [610, 560, 480, 0.06, 8], [905, 420, 330, -0.04, 11], [1110, 480, 440, 0.02, 14], [-160, 420, 330, 0, 19]]) svPeak(ctx, x, 1196, w, h, { lean: l, seed: sd, dark: '#A45FE0', lit: '#FFA9C8', snow: '#FFF1EA', streakL: 'rgba(120,60,200,0.45)', streakR: 'rgba(255,120,170,0.5)' }); }],
    [0.40, () => { for (const [x, w, h, l, sd] of [[-40, 520, 300, 0.1, 23], [240, 460, 230, 0.02, 27], [760, 540, 270, -0.05, 31], [1080, 520, 330, 0.02, 37]]) svPeak(ctx, x, 1214, w, h, { lean: l, seed: sd, dark: '#5A3CC4', lit: '#F27FC0', snow: '#FFFFFF', streakL: 'rgba(52,26,140,0.5)', streakR: 'rgba(190,60,160,0.5)' }); }],
    [0.62, () => {
      ctx.beginPath(); ctx.moveTo(-400, 1215); ctx.bezierCurveTo(100, 1165, 380, 1225, 640, 1192); ctx.bezierCurveTo(900, 1165, 1200, 1225, 1500, 1190); ctx.lineTo(1500, 2300); ctx.lineTo(-400, 2300); ctx.closePath(); ctx.fillStyle = '#F3D3FF'; ctx.fill();
      for (const [x, y, s] of SV_PINES_FAR) svPine(ctx, x, y + 8, s, { col: '#2A6FA8', dk: '#2B4C9C', snow: '#FFE9F6' });
    }],
    [1, () => {
      const gg = ctx.createLinearGradient(0, 1240, 0, 1800); gg.addColorStop(0, '#FFE3F1'); gg.addColorStop(0.4, '#F4DCFF'); gg.addColorStop(1, '#C9B4FF');
      ctx.beginPath(); ctx.moveTo(-600, 1330); ctx.bezierCurveTo(-200, 1262, 160, 1300, 420, 1282); ctx.bezierCurveTo(720, 1258, 900, 1330, 1250, 1270); ctx.lineTo(1800, 1290); ctx.lineTo(1800, 2700); ctx.lineTo(-600, 2700); ctx.closePath(); ctx.fillStyle = gg; ctx.fill();
      paint(() => {
        for (const [x, y, w, a] of [[120, 1400, 300, 0.5], [640, 1380, 380, 0.45], [880, 1500, 330, 0.4], [420, 1660, 520, 0.4], [160, 1780, 420, 0.35], [860, 1740, 420, 0.4], [-160, 1560, 300, 0.4], [1200, 1620, 300, 0.4]]) { ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.quadraticCurveTo(x, y - 34, x + w / 2, y); ctx.quadraticCurveTo(x, y + 18, x - w / 2, y); ctx.closePath(); ctx.fillStyle = `rgba(150,120,235,${a * 0.55})`; ctx.fill(); ctx.beginPath(); ctx.moveTo(x - w * 0.42, y - 8); ctx.quadraticCurveTo(x, y - 38, x + w * 0.42, y - 8); ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.stroke(); }
      });
      if (o.near !== false) for (const [x, y, s, f] of o.pines || [[60, 1420, 1.12], [930, 1410, 1.28, 1], [1075, 1470, 1.6]]) svPine(ctx, x, y, s, { flip: f, sway: 0.008 * Math.sin(t * loopW(1.1) + x) });
    }],
  ]);
}
// falling snow over the picture (screen space): n soft flakes, loop-safe
function svSnow(t, n = 46, o = {}) {
  const D = TLd.duration, r = mulberry32(o.seed || 61);
  paint(() => svScreen((c) => {
    for (let i = 0; i < n; i++) {
      const x0 = r() * (W + 120) - 60, y0 = r() * 2100, s = 3 + r() * 8, k = 1 + Math.floor(r() * 3), ph = r() * 7;
      const y = (y0 + (t / D) * 2100 * k * (o.v || 1)) % 2100 - 90, x = x0 + 26 * Math.sin(t * loopW(0.9) + ph);
      let a = 0.9; if (o.mask) a *= o.mask(x, y); if (a > 0.02) circle(c, x, y, s, `rgba(255,255,255,${a})`);
    }
  }));
}

// ---------------------------------------------------------------- the board for the X
function svSign(c, t, o = {}) {
  const [x, y] = SV.X, w = 452, h = 372;
  c.save(); c.translate(x, y);
  svRR(c, -24, 150, 48, 1500, 6, SVC.woodSh); paint(() => { svRR(c, -24, 150, 16, 1500, 4, SVC.woodDk); line(c, 12, 200, 12, 1600, 4, rgba(SVC.woodHi, 0.6)); });
  svRR(c, -w / 2, -h / 2, w, h, 26, SVC.wood);
  paint(() => { line(c, -w / 2 + 18, -h / 2 + 12, w / 2 - 18, -h / 2 + 12, 6, SVC.woodHi); line(c, -w / 2 + 18, h / 2 - 10, w / 2 - 18, h / 2 - 10, 7, SVC.woodDk); for (const sx of [-1, 1]) for (const sy of [-1, 1]) { circle(c, sx * (w / 2 - 17), sy * (h / 2 - 17), 8, '#FFD9A8'); circle(c, sx * (w / 2 - 17), sy * (h / 2 - 17), 3.4, SVC.woodDk); } });
  svRR(c, -w / 2 + 32, -h / 2 + 32, w - 64, h - 64, 12, '#FFFDF6');
  paint(() => { c.globalAlpha = 0.5; svPoly(c, [[-60, -h / 2 + 32], [10, -h / 2 + 32], [-110, h / 2 - 32], [-180, h / 2 - 32]], '#FFFFFF'); c.globalAlpha = 1; });
  // snow on its top edge, two icicles
  c.beginPath(); c.moveTo(-w / 2 - 8, -h / 2 + 12); c.quadraticCurveTo(-w / 2 - 12, -h / 2 - 34, -w / 2 + 60, -h / 2 - 30); c.quadraticCurveTo(-60, -h / 2 - 54, 20, -h / 2 - 34); c.quadraticCurveTo(120, -h / 2 - 50, w / 2 - 30, -h / 2 - 28); c.quadraticCurveTo(w / 2 + 14, -h / 2 - 26, w / 2 + 8, -h / 2 + 14); c.quadraticCurveTo(w / 2 - 50, -h / 2 + 4, w / 2 - 92, -h / 2 + 16); c.quadraticCurveTo(40, -h / 2 + 2, -40, -h / 2 + 18); c.quadraticCurveTo(-140, -h / 2 + 2, -w / 2 - 8, -h / 2 + 12); c.closePath(); c.fillStyle = '#FFFFFF'; c.fill();
  paint(() => { c.beginPath(); c.moveTo(-150, -h / 2 - 18); c.quadraticCurveTo(-60, -h / 2 - 32, 10, -h / 2 - 16); c.lineWidth = 6; c.lineCap = 'round'; c.strokeStyle = SVC.snowSh; c.stroke(); });
  c.restore();
}

// ---------------------------------------------------------------- THE TEST: one still picture
let SV_FOG = null, SV_TEST = null, SV_FIG = null, SV_HOLE = null;
// he is "leaving": the case in one hand, the other waving goodbye, snow on everything
const SV_WAVE = { armL: { e: [-84, -286], w: [-98, -198] }, armR: { e: [126, -396], w: [150, -494] }, hand: 'open', handR: 'spread' };
const svWaver = (o = {}) => Object.assign({ x: SV.him.x, y: SV.him.y, s: SV.him.s, face: Object.assign({}, FACES.calm, { lookX: 0, lookY: 0, mouth: 'flat' }), headRot: 0.03 }, SV_WAVE, o);
function svWaverExtras(k, o = {}) {                    // the case, and the snow that has piled up on him (k 0..1)
  return {
    pre: (lc, st) => { lc.save(); lc.translate(st.x, st.y); lc.scale(st.s, st.s); svSuitcase(lc, (o.w || SV_WAVE.armL.w)[0] - 4, (o.w || SV_WAVE.armL.w)[1] + 12, 1, o.caseRot || 0, { snow: k }); lc.restore(); },
    head: (c) => { if (k > 0.03) { c.save(); c.globalAlpha = 1; svSnowOn(c, k, o.snow || {}); c.restore(); } },
    post: (lc, r, st) => {
      if (k < 0.03) return;
      lc.save(); lc.translate(st.x, st.y); lc.scale(st.s, st.s);
      for (const s of [-1, 1]) ellipse(lc, s * 50, -376, 34 * k, 13 * k, '#FFFFFF', s * 0.34);                   // snow on the shoulders
      lc.beginPath(); lc.moveTo(-122, 10); lc.quadraticCurveTo(-96, -44 * k, -40, -36 * k); lc.quadraticCurveTo(4, -62 * k, 52, -38 * k); lc.quadraticCurveTo(104, -40 * k, 122, 10); lc.closePath(); lc.fillStyle = '#FFF2FB'; lc.fill();   // and round the boots
      lc.restore();
    },
  };
}
function svBuildTest() {
  const C2 = { willReadFrequently: true };
  SV_FIG = mkCanvas(W, H); SV_TEST = mkCanvas(W, H); SV_HOLE = mkCanvas(W, H); SV_FOG = mkCanvas(W, H);
  // him in the pose and the place of the reveal, in the tones fog leaves him: no part may stand out more than about 20 % from
  // the fog (his navy trousers measured 39 % and would have outlived the rest of him)
  const f = SV_FIG.getContext('2d', C2), A = svWaver(), X = svWaverExtras(1), st = { x: A.x, y: A.y, s: A.s, face: A.face, headRot: A.headRot, pose: svPoseOf(A) };
  const FOG = { ...PAL, pants: '#A99BEE', pantsSh: '#9C8DE4', hair: '#75606C', hairHi: '#8E7A86', shoe: '#FF9C90', shoeSh: '#EE8A7C', strap: '#8ADFD3', strapSh: '#78CDC1', coatDk: '#E0A04C' }, keep = { ...SVC };
  Object.assign(SVC, { case: '#86E2D6', caseSh: '#74CFC3', caseHi: '#A8F0E6', tan: '#F2C88E', tanSh: '#DDB07A' });
  X.pre(f, st); const r = drawCharacterRig(f, st, 0, FOG); svHeadSpace(f, r, st, X.head); X.post(f, r, st); Object.assign(SVC, keep);
  // the fog: violet to pink to peach, never grey
  const g = SV_FOG.getContext('2d', C2), q = g.createLinearGradient(0, 0, 0, H);
  q.addColorStop(0, '#B79CFF'); q.addColorStop(0.28, '#DDB4FF'); q.addColorStop(0.55, '#FFBFE0'); q.addColorStop(0.80, '#FFC6CF'); q.addColorStop(1, '#FFCFB8');
  g.fillStyle = q; g.fillRect(0, 0, W, H);
  // the ghost: him through the fog, soft, about 15 % darker than what is round him
  const c = SV_TEST.getContext('2d', C2);
  c.drawImage(SV_FOG, 0, 0); c.filter = 'blur(15px)'; c.globalAlpha = SV_GHOST_A; c.drawImage(SV_FIG, 0, 0); c.filter = 'none'; c.globalAlpha = 1;
  // a fixed grain (+-2 levels), the same on every frame: no banding, no shimmer
  const n = mulberry32(2112);
  for (const x of [c, g]) { const im = x.getImageData(0, 0, W, H), d = im.data; for (let i = 0; i < d.length; i += 4) { const v = Math.round((n() - 0.5) * 5); d[i] += v; d[i + 1] += v; d[i + 2] += v; } x.putImageData(im, 0, 0); }
}
const SV_GHOST_A = 0.32;
function svFog(k) { if (k > 0.002) svScreen((c) => { c.globalAlpha = clamp(k); c.drawImage(SV_TEST, 0, 0); }); }
// the fog opens round him: k 0..1
function svFogOpen(k) {
  if (k >= 0.999) return;
  const h = SV_HOLE.getContext('2d'); h.globalCompositeOperation = 'copy'; h.drawImage(SV_TEST, 0, 0); h.globalCompositeOperation = 'destination-out';
  if (k > 0.001) { const R = lerp(60, 1750, k), x = SV.ring2[0], y = SV.ring2[1], g = h.createRadialGradient(x, y, R * 0.55, x, y, R); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); h.fillStyle = g; h.fillRect(0, 0, W, H); }
  svScreen((c) => c.drawImage(SV_HOLE, 0, 0));
}
// the raccoon's arm reaching in from the right edge of the glass; tip = where the marker touches it
function svGlassArm(tip, k) {
  if (k <= 0.01) return;
  svScreen((c) => {
    const out = 1 - E.outCubic(clamp(k)), tx = tip[0] + out * 900, ty = tip[1] + out * 380, a = -2.72, s = 1.9;    // the marker's direction: up and to the left
    const gx = tx - Math.cos(a) * SV_TIP * s, gy = ty - Math.sin(a) * SV_TIP * s, ex = 1240 + out * 900, ey = Math.max(gy + 250, 1500);
    c.lineCap = 'round';
    for (const [w, col, d] of [[124, SVC.furSh, 5], [112, SVC.fur, 0]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(ex, ey + d); c.quadraticCurveTo(gx + 260, gy + 190 + d, gx + 84, gy + 34 + d); c.stroke(); }
    c.strokeStyle = 'rgba(255,255,255,0.20)'; c.lineWidth = 14; c.beginPath(); c.moveTo(ex, ey - 36); c.quadraticCurveTo(gx + 270, gy + 152, gx + 110, gy + 6); c.stroke();
    c.save(); c.translate(gx, gy); c.rotate(a); svMarker(c, s); c.restore();
    line(c, gx + 88, gy + 36, gx + 40, gy + 14, 104, SVC.paw);
    for (const [q, p] of [[-34, -44], [-44, -12], [-38, 20], [-20, 46]]) line(c, gx + 30, gy + p * 0.6 + 8, gx + q, gy + p + 2, 30, SVC.paw);
    for (const [q, p] of [[-34, -44], [-44, -12], [-38, 20], [-20, 46]]) circle(c, gx + q + 4, gy + p, 7, SVC.pawHi);
  });
}
// the ink of the test. o: {circle: 0..1, count: 0..1 | null, x: [k1, k2], pulse, arrow: 0..1}
function svTestInk(o = {}) {
  svScreen((c) => {
    const [x, y] = SV.X;
    if (o.circle > 0) svLoop(c, ...SV.ring2, o.circle, 27, { seed: 2.1 });
    if (o.count !== undefined && o.count !== null) {            // five seconds, a slice a second
      const R = SV.ring * (1 + 0.10 * (o.pulse || 0));
      c.lineCap = 'butt';
      for (let i = 0; i < 5; i++) {
        const a0 = -Math.PI / 2 + (i / 5) * Math.PI * 2 + 0.07, a1 = a0 + Math.PI * 2 / 5 - 0.14, k = clamp(o.count * 5 - i);
        c.lineWidth = 15; c.strokeStyle = 'rgba(255,255,255,0.62)'; c.beginPath(); c.arc(x, y, R, a0, a1); c.stroke();
        if (k > 0) { c.lineWidth = 15 + 7 * Math.sin(Math.PI * k) * (k < 1 ? 1 : 0); c.strokeStyle = '#5B2FE0'; c.beginPath(); c.arc(x, y, R, a0, lerp(a0, a1, k)); c.stroke(); }
      }
    }
    const k = o.x || [1, 1]; if (k[0] > 0.01 || k[1] > 0.01) svX(c, x, y, SV.r * (1 + 0.07 * (o.xPulse || 0)), k[0], k[1]);
    if (o.arrow > 0) svArrow(c, [x - 150, y + 60], [SV.him.x + 62, SV.him.y - 452], o.arrow, 34, 0.20);
  });
}

// ---------------------------------------------------------------- the motion sensor, close up
// the dome hangs from the hut's timber ceiling: centre (x, y), radius r; o: {on: 0..1 (it sees you), led, circle: 0..1}
function svDome(x, y, r, t, o = {}) {
  const c = ctx;
  ellipse(c, x, y, r * 1.42, r * 1.42, '#F6E7D2'); paint(() => { c.beginPath(); c.arc(x, y, r * 1.34, 0, 7); c.lineWidth = r * 0.05; c.strokeStyle = '#E3CDB4'; c.stroke(); for (const a of [0.6, 2.2, 3.9, 5.5]) { circle(c, x + Math.cos(a) * r * 1.2, y + Math.sin(a) * r * 1.2, r * 0.05, '#C9B197'); line(c, x + Math.cos(a) * r * 1.2 - r * 0.028, y + Math.sin(a) * r * 1.2, x + Math.cos(a) * r * 1.2 + r * 0.028, y + Math.sin(a) * r * 1.2, r * 0.014, '#8F7B66'); } });
  const g = c.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r); g.addColorStop(0, '#EAF0FF'); g.addColorStop(0.5, '#B9C6FA'); g.addColorStop(1, '#6F80DC');
  c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = g; c.fill();
  paint(() => {
    c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip(); c.strokeStyle = 'rgba(62,72,168,0.62)'; c.lineWidth = r * 0.026;
    for (const q of [0.34, 0.66]) { c.beginPath(); c.arc(x, y, r * q, 0, 7); c.stroke(); }
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + 0.1; c.beginPath(); c.moveTo(x + Math.cos(a) * r * 0.34, y + Math.sin(a) * r * 0.34); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.stroke(); }
    c.restore();
    const on = clamp(o.led === undefined ? 1 : o.led); circle(c, x, y, r * 0.17, mixH('#5A1020', '#FF2440', on)); if (on > 0.3) circle(c, x - r * 0.05, y - r * 0.06, r * 0.05, '#FFD9DE');
    ellipse(c, x - r * 0.42, y - r * 0.50, r * 0.24, r * 0.13, 'rgba(255,255,255,0.85)', -0.7);
  });
  if ((o.led === undefined ? 1 : o.led) > 0.2) wkGlowAt(x, y, r * 0.42, '#FF2440', 0.34 * (o.led === undefined ? 1 : o.led));
}

// ---------------------------------------------------------------- an eye that fills the frame. look -1..1, lid 0 open..1 shut
function svEyeBig(x, y, r, look, o = {}) {
  const c = ctx, lid = o.lid || 0, rx = r * 1.75, ry = r * 1.12 * (1 - lid);
  const almond = (kx, ky) => { c.beginPath(); c.moveTo(x - rx * kx, y + r * 0.10); c.quadraticCurveTo(x - rx * 0.42 * kx, y - ry * 1.42 * ky, x + rx * 0.10, y - ry * 1.02 * ky); c.quadraticCurveTo(x + rx * 0.72 * kx, y - ry * 0.80 * ky, x + rx * kx, y + r * 0.02); c.quadraticCurveTo(x + rx * 0.45 * kx, y + ry * 1.24 * ky, x - rx * 0.05, y + ry * 1.06 * ky); c.quadraticCurveTo(x - rx * 0.62 * kx, y + ry * 0.92 * ky, x - rx * kx, y + r * 0.10); c.closePath(); };
  almond(1.07, 1.16); c.fillStyle = PAL.skinSh; c.fill();
  almond(1, 1); c.fillStyle = '#FFFFFF'; c.fill();
  paint(() => {
    c.save(); almond(1, 1); c.clip();
    const gr = c.createLinearGradient(0, y - ry, 0, y + ry); gr.addColorStop(0, 'rgba(120,130,210,0.50)'); gr.addColorStop(0.4, 'rgba(160,170,230,0.05)'); gr.addColorStop(1, 'rgba(255,170,180,0.35)'); c.fillStyle = gr; c.fillRect(x - rx, y - ry * 1.5, rx * 2, ry * 3);
    // fine red vessels from both corners: the first sight of what the Short is about
    c.strokeStyle = 'rgba(236,52,74,0.75)'; c.lineCap = 'round';
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const y0 = y + (i - 2) * r * 0.24, x0 = x + s * rx * 0.98, L = rx * (0.30 + 0.08 * hash(i + s)); c.lineWidth = r * 0.020; c.beginPath(); c.moveTo(x0, y0 * 0.4 + y * 0.6); c.quadraticCurveTo(x0 - s * L * 0.5, y0 + r * 0.10 * Math.sin(i * 2 + s), x0 - s * L, y0 + r * 0.06); c.moveTo(x0 - s * L * 0.55, y0 + r * 0.04 * Math.sin(i * 2 + s)); c.quadraticCurveTo(x0 - s * L * 0.8, y0 - r * 0.12, x0 - s * L * 1.04, y0 - r * 0.10); c.stroke(); }
    const ix = x + look[0] * rx * 0.46, iy = y + look[1] * ry * 0.36, R = r * 0.70;
    circle(c, ix, iy, R * 1.05, '#0B4A66');
    const g = c.createRadialGradient(ix, iy + R * 0.3, R * 0.2, ix, iy, R); g.addColorStop(0, '#7CF6E4'); g.addColorStop(0.55, '#22BFC4'); g.addColorStop(1, '#0E7FA8'); circle(c, ix, iy, R, '#1CA7B8'); c.fillStyle = g; c.beginPath(); c.arc(ix, iy, R, 0, 7); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.30)'; c.lineWidth = r * 0.020; for (let i = 0; i < 26; i++) { const a = i * Math.PI / 13; c.beginPath(); c.moveTo(ix + Math.cos(a) * R * 0.50, iy + Math.sin(a) * R * 0.50); c.lineTo(ix + Math.cos(a + 0.05) * R * 0.90, iy + Math.sin(a + 0.05) * R * 0.90); c.stroke(); }
    circle(c, ix, iy, R * (o.pupil || 0.46), '#0A0818'); circle(c, ix - R * 0.28, iy - R * 0.34, R * 0.20, '#FFFFFF'); circle(c, ix + R * 0.26, iy + R * 0.30, R * 0.08, 'rgba(255,255,255,0.8)');
    c.restore();
    // lashes
    c.strokeStyle = '#2A1B14'; c.lineCap = 'round';
    c.lineWidth = r * 0.085; c.beginPath(); c.moveTo(x - rx, y + r * 0.10); c.quadraticCurveTo(x - rx * 0.42, y - ry * 1.42, x + rx * 0.10, y - ry * 1.02); c.quadraticCurveTo(x + rx * 0.72, y - ry * 0.80, x + rx, y + r * 0.02); c.stroke();
    c.lineWidth = r * 0.05; for (let i = 0; i < 9; i++) { const u = 0.08 + i * 0.105, a = -2.5 + u * 1.9, px = x + lerp(-rx, rx, u), py = y - ry * 1.02 * Math.sin(Math.PI * clamp(u * 0.94 + 0.04)) ** 0.7 + r * 0.04; c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + Math.cos(a) * r * 0.13, py + Math.sin(a) * r * 0.16, px + Math.cos(a - 0.2) * r * 0.30, py + Math.sin(a - 0.2) * r * 0.32); c.stroke(); }
  });
}

// ---------------------------------------------------------------- the hut's washroom
const SW = { floor: 1490, door: [470, 470, 430, 900] };   // the door: x, y, w, h (a gap under it)
function svWash(cam, t, o = {}) {
  applyCam(cam); const c = ctx, [dx, dy, dw, dh] = SW.door;
  const g = c.createLinearGradient(0, 200, 0, 1500); g.addColorStop(0, '#F2A24E'); g.addColorStop(1, '#D9772F'); c.fillStyle = g; c.fillRect(-400, -200, 1900, 1700);
  paint(() => { for (let i = 0; i < 17; i++) { line(c, -360 + i * 112, 180, -360 + i * 112, SW.floor, 7, 'rgba(140,62,20,0.55)'); line(c, -352 + i * 112, 180, -352 + i * 112, SW.floor, 4, 'rgba(255,214,150,0.45)'); } for (const [x, y] of [[90, 620], [320, 1010], [980, 560], [1010, 1180], [200, 1330]]) { ellipse(c, x, y, 9, 15, 'rgba(140,62,20,0.5)'); ellipse(c, x, y, 4, 8, 'rgba(100,40,10,0.6)'); } });
  // tiles below
  c.fillStyle = '#2FB7B0'; c.fillRect(-400, 1180, 1900, SW.floor - 1180); paint(() => { c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 5; for (let i = 0; i < 22; i++) { c.beginPath(); c.moveTo(-390 + i * 90, 1186); c.lineTo(-390 + i * 90, SW.floor); c.stroke(); } for (const y of [1186, 1284, 1386]) { c.beginPath(); c.moveTo(-400, y); c.lineTo(1500, y); c.stroke(); } });
  // the ceiling and its beam
  c.fillStyle = '#A9531F'; c.fillRect(-400, -200, 1900, 480); paint(() => { c.fillStyle = '#7E3A14'; c.fillRect(-400, 262, 1900, 20); for (const y of [-40, 60, 160]) line(c, -400, y, 1500, y, 6, 'rgba(96,40,10,0.5)'); });
  // the floor
  c.fillStyle = '#FFE7C6'; c.fillRect(-400, SW.floor, 1900, 900); paint(() => { for (let i = -5; i < 14; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) { const y0 = SW.floor + j * 90, k0 = 1 + j * 0.24, k1 = 1.24 + j * 0.24; svPoly(c, [[540 + (i * 118 - 540) * k0, y0], [540 + (i * 118 + 118 - 540) * k0, y0], [540 + (i * 118 + 118 - 540) * k1, y0 + 90], [540 + (i * 118 - 540) * k1, y0 + 90]], '#FF9F6B'); } });
  // inside the stall: dark wood, his boots, his trousers round them, the paper
  c.fillStyle = '#6B3010'; c.fillRect(dx - 18, dy - 18, dw + 36, SW.floor - dy + 18);
  const by = SW.floor - 4, tp = o.tap ? -10 * Math.abs(Math.sin(t * 9)) : 0;
  for (const [q, s] of [[-72, -1], [64, 1]]) {
    const bx = dx + dw / 2 + q;
    svRR(c, bx - 34, by - 118, 68, 80, 12, PAL.pants); paint(() => { for (const y of [-104, -84, -64]) line(c, bx - 28, by + y, bx + 28, by + y + 4, 5, PAL.pantsSh); });
    c.save(); c.translate(bx + s * 8, by + (s > 0 ? tp : 0)); c.beginPath(); c.moveTo(-40, 0); c.lineTo(-40, -32); c.quadraticCurveTo(-38, -58, -8, -56); c.quadraticCurveTo(40, -52, 46, -18); c.lineTo(46, 0); c.closePath(); c.fillStyle = PAL.shoe; c.fill(); svRR(c, -44, -12, 94, 18, 7, PAL.sole); paint(() => { for (const u of [-14, 2, 18]) line(c, u - 6, -46, u + 8, -34, 5, '#FFFFFF'); }); c.restore();
  }
  // the door
  svRR(c, dx, dy, dw, dh, 14, '#7A3FF0'); paint(() => {
    svRR(c, dx + 12, dy + 12, dw - 24, 16, 8, 'rgba(255,255,255,0.28)'); for (const [x, y, w, h] of [[38, 60, dw - 76, 330], [38, 440, dw - 76, 380]]) { svRR(c, dx + x, dy + y, w, h, 12, '#6A31DC'); c.lineWidth = 6; c.strokeStyle = '#9A66FF'; rrect(c, dx + x, dy + y, w, h, 12); c.stroke(); }
    svRR(c, dx + dw - 66, dy + 396, 42, 34, 8, '#FFD447'); circle(c, dx + dw - 45, dy + 413, 8, '#B07A10');
    // the moon cut-out of every hut toilet
    const mx = dx + dw / 2, my = dy + 190; c.save(); c.beginPath(); c.rect(0, 0, 2000, 2000); c.restore(); circle(c, mx, my, 64, '#FFE9A8'); circle(c, mx + 28, my - 12, 54, '#6A31DC'); for (const [a, b, s] of [[78, -40, 10], [60, 44, 7], [-86, 34, 8]]) { c.save(); c.translate(mx + a, my + b); c.rotate(0.4); svPoly(c, [[0, -s * 1.9], [s * 0.5, -s * 0.5], [s * 1.9, 0], [s * 0.5, s * 0.5], [0, s * 1.9], [-s * 0.5, s * 0.5], [-s * 1.9, 0], [-s * 0.5, -s * 0.5]], '#FFE9A8'); c.restore(); }
  });
  for (const y of [dy + 120, dy + dh - 120]) svRR(c, dx - 12, y, 34, 70, 8, '#FFD447');
  // a lamp over the door, a hand dryer, a wet-floor cone: things that belong here
  const L = o.light === undefined ? 1 : o.light;
  line(c, 262, 270, 262, 372, 8, '#5A2A0C'); c.beginPath(); c.moveTo(202, 430); c.quadraticCurveTo(206, 366, 262, 364); c.quadraticCurveTo(318, 366, 322, 430); c.closePath(); c.fillStyle = '#FF5A6E'; c.fill(); circle(c, 262, 436, 25, L > 0.5 ? '#FFF6C0' : '#6E5A7A');
  if (L > 0.05) { softDot(gctx, 262, 440, 190, '#FFB65E', 0.42 * L); paint(() => softDot(ctx, 262, 470, 360, '#FFE2A0', 0.34 * L)); }
  c.save(); c.translate(300, SW.floor + 34); svPoly(c, [[-52, 0], [-16, -150], [16, -150], [52, 0]], '#FFD21F'); paint(() => { svPoly(c, [[-30, -66], [-21, -104], [21, -104], [30, -66]], '#FFFFFF'); c.font = '900 34px Montserrat'; c.textAlign = 'center'; c.fillStyle = '#E0303A'; c.fillText('!', 0, -72); }); c.restore();
  // the sensor on the ceiling, above the door
  c.save(); const sx = dx + dw / 2, sy = 306; c.beginPath(); c.moveTo(sx - 74, sy - 34); c.lineTo(sx + 74, sy - 34); c.lineTo(sx + 62, sy - 4); c.lineTo(sx - 62, sy - 4); c.closePath(); c.fillStyle = '#FFF6E6'; c.fill(); c.beginPath(); c.arc(sx, sy - 6, 52, 0, Math.PI); c.closePath(); c.fillStyle = '#C9D4FF'; c.fill(); const led = o.led === undefined ? 1 : o.led; paint(() => { for (const a of [0.6, 1.2, 1.94, 2.54]) line(c, sx, sy - 6, sx + Math.cos(a) * 50, sy - 6 + Math.sin(a) * 50, 2.5, 'rgba(96,110,190,0.55)'); circle(c, sx, sy + 16, 11, mixH('#5A1020', '#FF2440', led)); }); if (led > 0.3) softDot(gctx, sx, sy + 16, 70, '#FF2440', 0.8 * led); c.restore();
  if (o.behind) o.behind(c);
}

// ---------------------------------------------------------------- the shadows of the eye's own blood vessels
// Seen from inside: everything grows out of one point (where the optic nerve leaves, right of centre for a right eye), arches above and
// below the middle of the view, and leaves the middle itself clear. One seeded tree, the same on every frame and over every view.
let SV_TREE = null, SV_TREE2 = null;
const SV_ROOT = [920, 890], SV_FOVEA = [480, 900];
function svGrowTree() {
  const R = mulberry32(31), out = [];
  const far = (x, y) => Math.hypot((x - SV_FOVEA[0]) / 1.0, (y - SV_FOVEA[1]) / 1.12);
  const bez = (P, n) => [...Array(n + 1)].map((_, i) => { const u = i / n, v = 1 - u; return [0, 1].map((k) => v * v * v * P[0][k] + 3 * v * v * u * P[1][k] + 3 * v * u * u * P[2][k] + u * u * u * P[3][k]); });
  // a branch: leaves at an angle, then bends back along its parent, thinning out; it steers round the clear middle
  const branch = (x, y, a, w, len, bend, depth) => {
    const n = Math.max(6, Math.round(len / 20)), pts = [[x, y, w]], w0 = w;
    for (let i = 1; i <= n; i++) {
      a += bend / n + (R() - 0.5) * 0.13;
      if (far(x, y) < 300) { const away = Math.atan2(y - SV_FOVEA[1], x - SV_FOVEA[0]); a += Math.atan2(Math.sin(away - a), Math.cos(away - a)) * 0.30; }
      x += Math.cos(a) * 20; y += Math.sin(a) * 20; w = lerp(w0, Math.max(2.6, w0 * 0.34), i / n); pts.push([x, y, w]);
      if (depth < 2 && (i === Math.round(n * 0.34) || i === Math.round(n * 0.64))) { const s = (i < n / 2 ? 1 : -1) * (bend > 0 ? -1 : 1); branch(x, y, a + s * (0.62 + 0.25 * R()), w * 0.66, len * (0.46 + 0.16 * R()), -s * (0.5 + 0.4 * R()), depth + 1); }
    }
    out.push(pts);
  };
  const arc = (P, w0, w1, kids) => { const pts = bez(P, 54).map((p, i) => [p[0], p[1], lerp(w0, w1, Math.pow(i / 54, 0.8))]); out.push(pts); for (const [u, side, ang, len, k] of kids) { const i = Math.round(u * 54), p = pts[i], q = pts[Math.min(54, i + 1)], a = Math.atan2(q[1] - p[1], q[0] - p[0]); branch(p[0], p[1], a + side * ang, p[2] * k, len, -side * 0.75, len > 300 ? 0 : 1); } };
  arc([SV_ROOT, [900, 520], [560, 330], [-90, 520]], 40, 15, [[0.16, 1, 0.90, 620, 0.62], [0.34, 1, 0.95, 700, 0.64], [0.42, -1, 0.70, 180, 0.46], [0.55, 1, 1.05, 680, 0.66], [0.66, -1, 0.75, 160, 0.46], [0.76, 1, 1.10, 600, 0.66]]);
  arc([SV_ROOT, [900, 1280], [560, 1500], [-90, 1300]], 40, 15, [[0.16, -1, 0.90, 620, 0.62], [0.34, -1, 0.95, 660, 0.64], [0.42, 1, 0.70, 180, 0.46], [0.55, -1, 1.05, 640, 0.66], [0.66, 1, 0.75, 160, 0.46], [0.76, -1, 1.10, 560, 0.66]]);
  const [rx, ry] = SV_ROOT;
  branch(rx, ry, -1.12, 22, 420, 0.5, 0); branch(rx, ry, 1.12, 22, 420, -0.5, 0); branch(rx, ry, -0.25, 15, 220, 0.4, 1);
  return out;
}
function svDrawTree(c, tree, k, col, hi) {
  c.lineCap = 'round'; c.lineJoin = 'round';
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const run = (pts, f, dx, dy, cl) => { c.strokeStyle = cl; for (let i = 1; i < pts.length; i++) { const a = i > 1 ? mid(pts[i - 2], pts[i - 1]) : pts[0], b = i < pts.length - 1 ? mid(pts[i - 1], pts[i]) : pts[i], w = pts[i][2]; c.lineWidth = Math.max(2.6, w * f); c.beginPath(); c.moveTo(a[0] + dx * w, a[1] + dy * w); c.quadraticCurveTo(pts[i - 1][0] + dx * w, pts[i - 1][1] + dy * w, b[0] + dx * w, b[1] + dy * w); c.stroke(); } };
  for (const pts of tree) run(pts, k * 1.22, 0.05, 0.07, '#6E0422');                // the dark edge, then the vessel, then its shine
  for (const pts of tree) run(pts, k, 0, 0, col);
  for (const pts of tree) if (pts[0][2] > 11) run(pts.filter((p) => p[2] > 8), 0.22 * k, -0.17, -0.20, hi);
  circle(c, SV_ROOT[0], SV_ROOT[1], 34 * k, col); circle(c, SV_ROOT[0] - 5, SV_ROOT[1] - 6, 18 * k, hi);
}
function svInitTree() {
  const tree = svGrowTree(); SV_TREE = mkCanvas(W, H); SV_TREE2 = mkCanvas(W, H);
  svDrawTree(SV_TREE.getContext('2d'), tree, 1, '#C40E38', '#FF7A90'); svDrawTree(SV_TREE2.getContext('2d'), tree, 1.30, '#E01244', '#FFA0AE');
}
// k: 0..1 how far they have spread from the root; beat 0..1: a heartbeat swells them
function svTree(k, beat = 0, a = 0.94) {
  if (k <= 0.002) return;
  svScreen((c) => {
    if (k < 0.999) { const R = lerp(0, 1500, k); c.beginPath(); c.arc(SV_ROOT[0], SV_ROOT[1], R, 0, 7); c.clip(); }
    c.globalAlpha = a; c.drawImage(SV_TREE, 0, 0);
    if (beat > 0.01) { c.globalAlpha = a * clamp(beat); c.drawImage(SV_TREE2, 0, 0); }
  });
}

// ---------------------------------------------------------------- a phone in a hand, playing this Short
// local units: the phone is 470 x 940 about (0, 0); draw(c) paints the screen (clipped, 440 x 910)
function svPhone(x, y, s, rot, draw) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); const c = ctx;
  actor(() => {
    c.lineCap = 'round'; c.strokeStyle = PAL.coatSh; c.lineWidth = 210; c.beginPath(); c.moveTo(330, 1180); c.quadraticCurveTo(330, 900, 214, 640); c.stroke(); c.strokeStyle = PAL.coat; c.lineWidth = 196; c.beginPath(); c.moveTo(330, 1180); c.quadraticCurveTo(330, 900, 214, 640); c.stroke();
    line(c, 206, 590, 150, 470, 190, PAL.skin);
    for (const [q, w] of [[60, 52], [128, 52], [196, 50], [262, 46]]) line(c, -190, q + 60, -262, q + 46, w, PAL.skinSh);
  });
  svRR(c, -238, -474, 476, 948, 66, '#181433'); paint(() => { c.lineWidth = 7; c.strokeStyle = '#8D7BFF'; rrect(c, -236, -472, 472, 944, 64); c.stroke(); });
  c.save(); rrect(c, -218, -454, 436, 908, 48); c.fillStyle = '#FFC0E0'; c.fill(); c.clip(); paint(() => draw(c)); c.restore();
  paint(() => svRR(c, -62, -440, 124, 30, 15, '#0B0818'));
  actor(() => { for (const [q, w] of [[60, 50], [128, 50], [196, 48], [262, 44]]) { line(c, -262, q + 46, -206, q + 30, w, PAL.skin); paint(() => ellipse(c, -196, q + 28, 12, 15, '#FFE3D3')); } line(c, 232, 420, 196, 150, 78, PAL.skin); paint(() => ellipse(c, 192, 126, 22, 29, '#FFE3D3')); });
  ctx.restore();
}
function svInitWorld() { svBuildTest(); svInitTree(); }
