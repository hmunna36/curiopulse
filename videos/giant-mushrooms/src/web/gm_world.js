// Before Trees, Earth Grew 8-Metre MUSHROOMS: the world. A river plain about 400 million years ago (the Devonian): red
// sandstone hills, red-brown soil with green carpets and knee-high forked plants (the tallest plants of the time), a braided
// river, a warm sky with a low sun on the right, and Prototaxites everywhere: pale branchless columns 8 m tall with a
// rounded top, from the hero's own column to tiny ones on the horizon. Props: his hand-painted sign (the running device),
// a mallet, a millipede (the only animals on land then were small invertebrates), a giraffe brought in for scale, the
// cutaway of the mud with the column's white threads eating the rot, a COMING SOON sign, and the tree of life signpost.
// World units: his feet on GM.gy, 1 m ~ 260 units (he is 470 tall), the hero column 2080 tall (8 m). Depth by wkLayers.
// Prefix gm / GM (this video's own).
'use strict';

const GM = { gy: 1560, hz: 1150, colX: 720, colW: 236, colH: 2080, heroX: 470, signX: 300 };
const GM_PAL = {
  sky1: '#2F86D6', sky2: '#86CCEF', sky3: '#FFE3AC', sun: '#FFF5CF', haze: '#F3CFA6', cloud: '#FFF7EC', cloudSh: '#F1C9B6',
  hill1: '#C7867A', hill2: '#A8655A', hill3: '#8E5348',
  soilFar: '#D6A07A', soil: '#B9683F', soilDk: '#934C2C', soilLt: '#D2875A', mud: '#7A3E25',
  mat: '#6DB043', matDk: '#4E9132', matLt: '#9BD25E',
  stem: '#58A63A', stemDk: '#3E8429', stemLt: '#8ED35B', knob: '#E7B544', knobDk: '#B9842A',
  water1: '#4FB7E3', water2: '#2E86C4', waterHi: '#E9FBFF', sand: '#EAC79A',
  colL: '#D9CAA9', col: '#EEE4CB', colR: '#FBF5E4', colBand: '#CDBB97', colFib: '#C9B795', colBase: '#7A5638', lichen: '#9DB36A',
  wood: '#C98F55', woodDk: '#9A6436', woodLt: '#E2B07A', stake: '#8C5A33',
  milli: '#6B3B24', milliDk: '#4A2716', milliLt: '#A8623C', leg: '#3A1E10',
  gir: '#F0B862', girSpot: '#A8582B', girDk: '#C98A3E', girHoof: '#4A3326',
  hypha: '#FFFDF4', rot: '#4A3720', rotDk: '#2E2214', rotGreen: '#55642A',
};
const gmHaze = (hex, k) => (k > 0 ? mixH(hex, GM_PAL.haze, clamp(k)) : hex);

// ---------------------------------------------------------------- seeded layout (initGM)
const GMG = { cols: {}, mats: {}, sprigs: [], front: [], pebbles: [], river: [], clouds: [], hills: [], rot: [], hyphae: [] };
const GM_LAYERS = [0.25, 0.45, 0.72, 0.88];
const gmBandTop = (p) => GM.hz + 6 + 330 * Math.pow(p, 1.5);   // where a layer's ground starts (world y in its own camera)
function initGM() {
  const R = mulberry32(8421);
  for (const p of GM_LAYERS) {
    const arr = [], y0 = gmBandTop(p);
    const n = p < 0.3 ? 52 : p < 0.5 ? 34 : p < 0.8 ? 22 : 12;
    const hMin = p < 0.3 ? 150 : p < 0.5 ? 380 : p < 0.8 ? 820 : 1350, hMax = p < 0.3 ? 300 : p < 0.5 ? 660 : p < 0.8 ? 1350 : 1800;
    for (let i = 0; i < n; i++) {
      const x = -2600 + (i + 0.5 + (R() - 0.5) * 0.8) * (6800 / n), h = lerp(hMin, hMax, R());
      arr.push({ x, by: y0 + 6 + R() * (p < 0.5 ? 26 : 60), h, w: h * (0.1 + 0.03 * R()), seed: Math.floor(R() * 1e6) });
    }
    arr.sort((a, b) => a.by - b.by);
    GMG.cols[p] = arr;
    const mats = [];
    for (let i = 0; i < (p < 0.5 ? 70 : 50); i++) mats.push({ x: -2600 + R() * 6800, y: y0 + Math.pow(R(), 1.3) * 400, rx: lerp(60, 220, R()), ry: lerp(8, 26, R()), k: R() });
    mats.sort((a, b) => a.y - b.y);
    GMG.mats[p] = mats;
  }
  // the river (in the 0.45 layer): braided ribbons that wind across the plain
  for (let j = 0; j < 3; j++) {
    const pts = [], y0 = gmBandTop(0.45) + 24 + j * 30;
    for (let x = -2800; x <= 4200; x += 80) pts.push([x, y0 + 22 * Math.sin(x * 0.0021 + j * 1.7) + 10 * Math.sin(x * 0.007 + j)]);
    GMG.river.push({ pts, w: [38, 24, 16][j] });
  }
  // the hero plane: forked plants behind him (around his feet's depth) and in front (nearer, bigger)
  for (let i = 0; i < 120; i++) {
    const y = GM.gy - 70 + Math.pow(R(), 1.2) * 90;
    GMG.sprigs.push({ x: -1600 + R() * 4400, y, h: lerp(60, 112, R()) * (1 + (y - GM.gy) / 380), seed: Math.floor(R() * 1e6), ph: R() * 6 });
  }
  GMG.sprigs.sort((a, b) => a.y - b.y);
  for (let i = 0; i < 70; i++) {
    const y = GM.gy + 40 + Math.pow(R(), 1.3) * 700;
    GMG.front.push({ x: -1600 + R() * 4400, y, h: lerp(70, 115, R()) * (1 + (y - GM.gy) / 380), seed: Math.floor(R() * 1e6), ph: R() * 6 });
  }
  GMG.front.sort((a, b) => a.y - b.y);
  for (let i = 0; i < 90; i++) GMG.pebbles.push({ x: -1600 + R() * 4400, y: GM.gy - 60 + Math.pow(R(), 1.1) * 800, r: 5 + 12 * R(), col: R() < 0.5 ? '#C98A64' : '#A9674A' });
  GMG.pebbles.sort((a, b) => a.y - b.y);
  for (let i = 0; i < 8; i++) GMG.clouds.push({ x: R() * 2600 - 700, y: 140 + R() * 520, w: 180 + R() * 280, seed: Math.floor(R() * 1e6) });
  for (let i = 0; i <= 80; i++) GMG.hills.push([i / 80, R(), R()]);
  // under the ground: rot (dead plant mats and bits) and the column's threads
  for (let i = 0; i < 16; i++) {
    const a = R();
    GMG.rot.push({ x: GM.colX + (a - 0.5) * 1300, y: GM.gy + 90 + R() * 520, r: 34 + 34 * R(), seed: Math.floor(R() * 1e6), green: R() < 0.45 });
  }
  for (const rt of GMG.rot) {
    // a thread from the column's base out to each rot blob, wavy
    const sx = GM.colX + (rt.x < GM.colX ? -40 : 40), sy = GM.gy + 120, pts = [];
    for (let k = 0; k <= 14; k++) {
      const u = k / 14, x = lerp(sx, rt.x, u), y = lerp(sy, rt.y, u) + 18 * Math.sin(u * 9 + rt.seed) * (1 - Math.abs(2 * u - 1));
      pts.push([x, y]);
    }
    { const acc = polyLen(pts); GMG.hyphae.push({ pts, acc, len: acc[acc.length - 1], blob: rt }); }
  }
  // fine threads (a felt round the base)
  for (let i = 0; i < 40; i++) {
    const a = R() * Math.PI, r0 = 60 + 30 * R(), pts = [];
    let x = GM.colX + Math.cos(a) * r0 * 0.6, y = GM.gy + 100 + Math.sin(a) * 60, ang = Math.atan2(y - GM.gy - 60, x - GM.colX);
    for (let k = 0; k < 8; k++) { pts.push([x, y]); x += Math.cos(ang) * 34; y += Math.sin(ang) * 34; ang += (R() - 0.5) * 0.8; }
    { const acc = polyLen(pts); GMG.hyphae.push({ pts, acc, len: acc[acc.length - 1], fine: true }); }
  }
}

// ---------------------------------------------------------------- the sky, the sun, the clouds, the far hills
function gmSkyHz(cam, o = {}) { return wkHorizon(cam, 0.1, { hz: GM.hz, dy: o.dy || 0 }); }
function gmSky(cam, t, o = {}) {
  screenSpace();
  const hy = gmSkyHz(cam, o), dusk = o.dusk || 0;
  const g = ctx.createLinearGradient(0, Math.min(hy - 1700, -100), 0, hy + 2);
  g.addColorStop(0, mixH(GM_PAL.sky1, '#3D5FB8', dusk * 0.5)); g.addColorStop(0.6, mixH(GM_PAL.sky2, '#E9A08E', dusk * 0.6));
  g.addColorStop(1, mixH(GM_PAL.sky3, '#FFC38A', dusk * 0.6));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // the sun, low on the right (a far layer)
  const sc = wkLayerCam(cam, 0.05, { hz: GM.hz, dy: o.dy || 0 });
  const [sx, sy] = toScreen(sc, o.sunX || 900, GM.hz - (o.sunH || 760));
  softDot(gctx, sx, sy, 230, '#FFD89A', 0.28); softDot(gctx, sx, sy, 100, '#FFF3C8', 0.55);
  circle(ctx, sx, sy, 56, GM_PAL.sun);
  // soft clouds that drift on a loop-safe clock
  const w = loopW(0.03), cc = wkLayerCam(cam, 0.1, { hz: GM.hz, dy: o.dy || 0 });
  for (const cl of GMG.clouds) {
    const p = toScreen(cc, cl.x + 50 * Math.sin(t * w + cl.seed), cl.y + (GM.hz - 900));
    if (p[1] > hy - 30) continue;
    for (let j = 0; j < 5; j++) {
      const dx = (j - 2) * cl.w * 0.24 * cc.zoom, r = (cl.w * 0.26 - Math.abs(j - 2) * cl.w * 0.05) * cc.zoom;
      ellipse(ctx, p[0] + dx, p[1] + r * 0.25, r * 1.1, r * 0.5, GM_PAL.cloudSh);
      ellipse(ctx, p[0] + dx, p[1] - (j % 2) * r * 0.3, r, r * 0.62, GM_PAL.cloud);
    }
  }
  return hy;
}
// red sandstone hills on the horizon (two ranges), in a far layer: world y GM.hz is the horizon
function gmHills(c2, p, o = {}) {
  const base = GM.hz + 4;
  for (const [col, amp, off, f, hz] of [[GM_PAL.hill1, 230, 0, 1, 0.55], [GM_PAL.hill2, 150, 700, 1.7, 0.35]]) {
    ctx.fillStyle = gmHaze(col, hz);
    ctx.beginPath(); ctx.moveTo(-3200, base + 300);
    for (const [u, a, b] of GMG.hills) {
      const x = -3200 + u * 7600;
      const flat = Math.abs(Math.sin(x * 0.0016 * f + off)) > 0.55 ? 1 : 0.6 + 0.4 * Math.abs(Math.sin(x * 0.0016 * f + off));   // mesas: flat tops
      ctx.lineTo(x, base - amp * flat * (0.35 + 0.25 * a) * (0.8 + 0.4 * Math.sin(x * 0.0009 * f + off)));
    }
    ctx.lineTo(4400, base + 300); ctx.closePath(); ctx.fill();
  }
}

// ---------------------------------------------------------------- a Prototaxites column
// x, by: the middle of its base; w, h: width and height; o: {haze, seed, detail (texture), glow (0..1 threads lit),
// shadeR}. The key light is upper right (LIGHTS.day): its right side is the lit one.
function gmColumn(c, x, by, w, h, o = {}) {
  const hz = o.haze || 0, R = mulberry32(o.seed || 11);
  const top = by - h, half = w / 2, domeH = w * 0.46;
  const xs = (y) => { const u = (by - y) / h; return half * (1.08 - 0.1 * u + 0.08 * Math.max(0, 1 - u * 10)); };   // a little flare at the foot
  const wob = (y, s) => 0.025 * w * Math.sin(y * 0.013 + (o.seed || 0) + s);
  const g = c.createLinearGradient(x - half, 0, x + half, 0);
  g.addColorStop(0, gmHaze(GM_PAL.colL, hz)); g.addColorStop(0.45, gmHaze(GM_PAL.col, hz)); g.addColorStop(1, gmHaze(GM_PAL.colR, hz));
  c.fillStyle = g;
  c.beginPath();
  const n = 16, y1 = top + domeH * 0.55;
  for (let k = 0; k <= n; k++) { const y = lerp(by, y1, k / n); c.lineTo(x - xs(y) + wob(y, 0), y); }
  const lip = 1.05;
  c.bezierCurveTo(x - half * lip * 1.02, top - domeH * 0.18, x + half * lip * 1.02, top - domeH * 0.18, x + xs(y1) + wob(y1, 2), y1);
  for (let k = n; k >= 0; k--) { const y = lerp(by, y1, k / n); c.lineTo(x + xs(y) + wob(y, 2), y); }
  c.closePath(); c.fill();
  // a rounded cap, a little wider than the trunk (the reconstructions' rounded top)
  if (w >= 14) {
    const cw = half * 1.1, cy = y1 + domeH * 0.12;
    c.fillStyle = g;
    c.beginPath(); c.moveTo(x - cw, cy);
    c.bezierCurveTo(x - cw * 1.02, top - domeH * 0.3, x + cw * 1.02, top - domeH * 0.3, x + cw, cy);
    c.quadraticCurveTo(x, cy + domeH * 0.22, x - cw, cy); c.closePath(); c.fill();
  }
  if (o.detail === false || w < 14) return { top };
  paint(() => {
    // vertical fibres
    c.lineCap = 'round';
    const nf = w > 60 ? 9 : 4;
    for (let i = 0; i < nf; i++) {
      const u = (i + 0.5) / nf - 0.5, xx = x + u * w * 0.86, yA = by - h * (0.05 + 0.1 * R()), yB = y1 + h * 0.06 * R();
      line(c, xx, yA, xx + (R() - 0.5) * w * 0.04, yB, Math.max(1, w * 0.012), rgba(gmHaze(GM_PAL.colFib, hz), 0.55));
    }
    // growth bands
    for (let y = by - 160 * (w / 236); y > y1 + 40 * (w / 236); y -= 150 * (w / 236) * (0.8 + 0.4 * R())) {
      c.beginPath(); c.moveTo(x - xs(y) + 2, y); c.quadraticCurveTo(x, y + w * 0.06, x + xs(y) - 2, y);
      c.lineWidth = Math.max(1, w * 0.016); c.strokeStyle = rgba(gmHaze(GM_PAL.colBand, hz), 0.6); c.stroke();
    }
    // a soft highlight down the lit side and on the dome
    c.fillStyle = rgba('#FFFFFF', 0.22 * (1 - hz));
    c.beginPath(); c.ellipse(x + half * 0.42, lerp(by, y1, 0.5), half * 0.12, h * 0.42, 0, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(x + half * 0.2, top + domeH * 0.18, half * 0.5, domeH * 0.22, -0.2, 0, Math.PI * 2); c.fill();
    if (w > 60) {
      // lichen blotches low on the trunk and the dark collar where it goes into the mud
      for (let i = 0; i < 7; i++) ellipse(c, x + (R() - 0.5) * w * 0.8, by - R() * h * 0.18, w * (0.04 + 0.05 * R()), w * (0.03 + 0.03 * R()), rgba(gmHaze(GM_PAL.lichen, hz), 0.75));
    }
  });
  c.fillStyle = gmHaze(GM_PAL.colBase, hz);
  c.beginPath(); c.moveTo(x - xs(by) - w * 0.04, by + w * 0.03);
  for (let k = 0; k <= 10; k++) { const u = k / 10; c.lineTo(x - xs(by) * 1.04 + xs(by) * 2.08 * u, by - w * (0.06 + 0.08 * Math.abs(Math.sin(u * 7 + (o.seed || 1))))); }
  c.lineTo(x + xs(by) + w * 0.04, by + w * 0.03); c.closePath(); c.fill();
  return { top };
}

// ---------------------------------------------------------------- the knee-high forked plants (like Rhynia, Cooksonia)
// x, y: base; h: height; o: {grow 0..1, haze, sway, lean, sun (0..1: the tips turn to the sun)}
function gmSprig(c, x, y, h, seed, t, o = {}) {
  const R = mulberry32(seed), hz = o.haze || 0, g = o.grow === undefined ? 1 : o.grow;
  if (g <= 0.01) return;
  const H0 = h * g, sway = (o.sway === undefined ? 1 : o.sway) * 0.06 * Math.sin(t * 1.7 + seed % 7);
  const stems = 2 + Math.floor(R() * 3);
  const lw = Math.max(1.2, h * 0.045);
  const stemC = gmHaze(GM_PAL.stem, hz), dk = gmHaze(GM_PAL.stemDk, hz), knob = gmHaze(GM_PAL.knob, hz);
  const branch = (x0, y0, ang, len, depth, w) => {
    const a = ang + sway * (3 - depth) + (o.sun || 0) * 0.35 * (depth === 0 ? 0 : 1);
    const x1 = x0 + Math.sin(a) * len, y1 = y0 - Math.cos(a) * len;
    line(c, x0, y0, x1, y1, w, depth === 0 ? dk : stemC);
    if (depth >= 2 || len < 6) { ellipse(c, x1, y1 - w * 0.6, w * 1.25, w * 1.9, knob, a); return; }
    const spread = 0.28 + 0.18 * R();
    branch(x1, y1, a - spread, len * 0.72, depth + 1, w * 0.8);
    branch(x1, y1, a + spread, len * 0.72, depth + 1, w * 0.8);
  };
  for (let i = 0; i < stems; i++) branch(x + (i - (stems - 1) / 2) * lw * 2.2, y, (R() - 0.5) * 0.5 + (o.lean || 0), H0 * (0.42 + 0.1 * R()), 0, lw);
}

// ---------------------------------------------------------------- the plain in a layer (columns, mats, the river)
function gmPlain(c2, p, t, o = {}) {
  const y0 = gmBandTop(p), hz = clamp((0.72 - p) * 1.35) * (o.hazeK === undefined ? 1 : o.hazeK);
  ctx.fillStyle = gmHaze(p < 0.3 ? GM_PAL.soilFar : GM_PAL.soil, hz * 0.9);
  ctx.fillRect(-4000, y0, 9000, 4000);
  // green carpets
  for (const m of GMG.mats[p]) {
    ellipse(ctx, m.x, m.y, m.rx, m.ry, gmHaze(m.k < 0.3 ? GM_PAL.matDk : GM_PAL.mat, hz * 0.8));
    if (m.k > 0.6) ellipse(ctx, m.x - m.rx * 0.2, m.y - m.ry * 0.3, m.rx * 0.5, m.ry * 0.5, gmHaze(GM_PAL.matLt, hz * 0.8));
  }
  if (Math.abs(p - 0.45) < 0.01) {
    // the braided river: sand banks, water, glints
    for (const rv of GMG.river) poly(ctx, rv.pts, rv.w + 16, gmHaze(GM_PAL.sand, hz * 0.6));
    for (const rv of GMG.river) poly(ctx, rv.pts, rv.w, gmHaze(GM_PAL.water1, hz * 0.4));
    for (const rv of GMG.river) {
      for (let i = 2; i < rv.pts.length - 1; i += 3) {
        const [x, y] = rv.pts[i], k = 0.5 + 0.5 * Math.sin(t * loopW(1.6) * 3 + i * 1.7);
        if (k > 0.55) { line(ctx, x - 14, y, x + 14, y, 3, rgba(GM_PAL.waterHi, k)); line(gctx, x - 18, y, x + 18, y, 8, rgba('#FFFFFF', 0.5 * k)); }
      }
    }
  }
  // the columns (far to near)
  for (const col of GMG.cols[p]) {
    if (o.popT !== undefined && col.x > -1200 && col.x < 2400) {
      // on "EVERYWHERE" the columns of the band rise into view, one by one from the middle out
      const d = Math.abs(col.x - 540) / 1800, k = E.outBack(clamp((t - o.popT - d * 0.5) / 0.22), 1.6);
      if (k <= 0.001) continue;
      gmColumn(ctx, col.x, col.by, col.w, col.h * k, { haze: hz, seed: col.seed, detail: p > 0.4 });
    } else gmColumn(ctx, col.x, col.by, col.w, col.h, { haze: hz, seed: col.seed, detail: p > 0.4 });
  }
  if (p > 0.6 && p < 0.8) for (let i = 0; i < 40; i++) {
    const x = -2600 + (i * 173.3) % 6800, y = y0 + 20 + (i * 37) % 300;
    gmSprig(ctx, x, y, 34 + (i % 5) * 6, 900 + i, t, { haze: hz * 0.8 });
  }
}

// ---------------------------------------------------------------- the hero plane's ground
function gmGround(cam, t, o = {}) {
  const y0 = gmBandTop(1);
  const g = ctx.createLinearGradient(0, y0, 0, GM.gy + 900);
  g.addColorStop(0, GM_PAL.soilLt); g.addColorStop(0.25, GM_PAL.soil); g.addColorStop(1, GM_PAL.soilDk);
  ctx.fillStyle = g; ctx.fillRect(-4000, y0, 9000, 4000);
  // carpets of green around the plants, pebbles
  const R = mulberry32(77);
  for (let i = 0; i < 40; i++) {
    const x = -1600 + R() * 4400, y = y0 + 20 + Math.pow(R(), 1.2) * 900, s = 1 + (y - GM.gy) / 380;
    ellipse(ctx, x, y, (80 + 140 * R()) * s, (12 + 14 * R()) * s, R() < 0.5 ? GM_PAL.mat : GM_PAL.matDk);
  }
  for (const pb of GMG.pebbles) { const s = 1 + (pb.y - GM.gy) / 380; ellipse(ctx, pb.x, pb.y, pb.r * s, pb.r * 0.6 * s, pb.col); }
}
function gmSprigsBack(t, o = {}) { for (const s of GMG.sprigs) gmSprig(ctx, s.x, s.y, s.h, s.seed, t, { grow: o.grow, sun: o.sun }); }
function gmSprigsFront(t, o = {}) {
  for (const s of GMG.front) {
    if (o.skip && o.skip(s)) continue;
    gmSprig(ctx, s.x, s.y, s.h, s.seed, t, { grow: o.grow, sun: o.sun });
  }
}

// ---------------------------------------------------------------- the whole place
// o: {dy (camera height: + low, - high), hero (fn(cam)), sign {x, txt, flip, k}, col (options for the hero column: {glow}),
//     cols2 (extra hero-plane columns), popT, grow (plants 0..1), millipede {x, y, ...}, before (fn: after the ground,
//     before the column), after (fn: after everything in the hero plane), front (false: no near plants), dusk, cut}
const GM_HERO_COLS = [{ x: -760, h: 2240, w: 250, seed: 91 }, { x: 1880, h: 1980, w: 228, seed: 92 }, { x: 2600, h: 2350, w: 262, seed: 93 }];
function gmWorld(cam, t, o = {}) {
  const lo = { hz: GM.hz, dy: o.dy || 0 };
  gmSky(cam, t, o);
  wkLayers(cam, lo, [
    [0.12, (c2, p) => gmHills(c2, p, o)],
    [0.25, (c2, p) => gmPlain(c2, p, t, o)],
    [0.45, (c2, p) => gmPlain(c2, p, t, o)],
    [0.72, (c2, p) => gmPlain(c2, p, t, o)],
    [0.88, (c2, p) => gmPlain(c2, p, t, o)],
  ]);
  applyCam(cam);
  gmGround(cam, t, o);
  if (o.before) o.before();
  gmSprigsBack(t, o);
  for (const hc of GM_HERO_COLS) gmColumn(ctx, hc.x, GM.gy - 30, hc.w, hc.h, { seed: hc.seed });
  if (o.cut) gmCutaway(cam, t, o.cut);
  const colTop = o.noCol ? null : gmColumn(ctx, GM.colX, GM.gy, GM.colW, GM.colH, Object.assign({ seed: 7 }, o.col || {}));
  if (o.millipede) gmMillipede(ctx, o.millipede);
  if (o.sign) gmSign(ctx, o.sign);
  let r = null;
  if (o.hero) r = o.hero(cam);
  applyCam(cam);
  if (o.front !== false) gmSprigsFront(t, o);
  if (o.after) { applyCam(cam); o.after(); }
  applyCam(cam);
  return { r, colTop };
}

// ---------------------------------------------------------------- him (a pose with arms where we say, props in his hands)
// A = {x, y, s, face, headRot, headDX, headDY, pose, armL / armR {e, w} (rig-local), handL / handR, legL / legR,
//      post(lc, r, st)}
function gmHero(cam, t, A) {
  const st = { x: A.x, y: A.y || GM.gy, s: A.s || 1, face: A.face, headRot: A.headRot || 0, headDX: A.headDX || 0, headDY: A.headDY || 0, blink: 0 };
  let pose = JSON.parse(JSON.stringify(A.pose || POSES.stand));
  if (A.armL) pose = armAt(pose, 'L', A.armL.e, A.armL.w);
  if (A.armR) pose = armAt(pose, 'R', A.armR.e, A.armR.w);
  for (const k of ['legL', 'legR', 'hand', 'handL', 'handR']) if (A[k]) pose[k] = A[k];
  if (A.lean) pose.lean = A.lean;
  st.pose = pose;
  const r = charLayer(cam, st, t, { pal: PAL, post: (lc, r2, st2) => { if (A.post) A.post(lc, r2, st2); } });
  gctx.save(); gctx.setTransform(1, 0, 0, 1, 0, 0); gctx.globalCompositeOperation = 'destination-out';
  gctx.drawImage(layerC, 0, 0, W / 2, H / 2); gctx.restore();
  return r;
}
const gmWrist = (st, r, k) => [st.x + r['wr' + k][0] * st.s, st.y + r['wr' + k][1] * st.s];

// ---------------------------------------------------------------- his sign (the running device) and his mallet
// s = {x, by, txt, txt2 (the other face), flip (0..1: turns about the stake, txt -> txt2), tilt, s (scale), held (true: no
//      stake in the ground; by is the bottom of the stake)}
const GM_SIGN_COL = { TREE: '#1F7A2E', MUSHROOM: '#B23A1C', '???': '#2A2A3A' };
function gmSign(c, s) {
  const sc = s.s || 1, x = s.x, by = s.by === undefined ? GM.gy : s.by;
  const fl = s.flip || 0, sx = Math.cos(Math.PI * fl), txt = fl < 0.5 ? s.txt : (s.txt2 || s.txt);
  c.save(); c.translate(x, by); c.rotate(s.tilt || 0); c.scale(sc, sc);
  if (!s.nailed) {
    // the stake
    c.fillStyle = GM_PAL.stake; c.fillRect(-10, -230, 20, s.held ? 230 : 236);
    if (!s.held) { c.fillStyle = GM_PAL.mud; c.beginPath(); c.ellipse(0, 4, 34, 9, 0, 0, Math.PI * 2); c.fill(); }
  }
  // the board (turns about its middle)
  c.save(); c.translate(0, s.nailed ? 0 : -262); c.scale(Math.max(0.04, Math.abs(sx)), 1);
  const bw = 300, bh = 124;
  c.fillStyle = GM_PAL.wood; rrect(c, -bw / 2, -bh / 2, bw, bh, 14); c.fill();
  paint(() => {
    c.fillStyle = GM_PAL.woodDk;
    for (const yy of [-34, 6, 40]) { c.fillRect(-bw / 2 + 12, yy, bw - 24, 3); }
    for (const [nx, ny] of [[-bw / 2 + 18, -bh / 2 + 16], [bw / 2 - 18, -bh / 2 + 16], [-bw / 2 + 18, bh / 2 - 16], [bw / 2 - 18, bh / 2 - 16]]) circle(c, nx, ny, 5, '#5A3A20');
    const size = txt.length > 6 ? 58 : 92;
    c.font = `400 ${size}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = GM_SIGN_COL[txt] || '#2A2A3A';
    c.save(); if (sx < 0) c.scale(1, 1); c.fillText(txt, 0, 6); c.restore();
    if (s.cross > 0) {   // a red X painted over it
      const k = clamp(s.cross);
      line(c, -bw * 0.38, -bh * 0.34, lerp(-bw * 0.38, bw * 0.38, k), lerp(-bh * 0.34, bh * 0.34, k), 12, '#E0322A');
      if (k > 0.5) line(c, bw * 0.38, -bh * 0.34, lerp(bw * 0.38, -bw * 0.38, (k - 0.5) * 2), lerp(-bh * 0.34, bh * 0.34, (k - 0.5) * 2), 12, '#E0322A');
    }
  });
  c.restore();
  c.restore();
}
function gmMallet(c, x, y, ang, s = 1) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  c.fillStyle = '#9A6436'; rrect(c, -9, -150, 18, 190, 8); c.fill();
  c.fillStyle = '#7A4A2A'; rrect(c, -62, -196, 124, 66, 14); c.fill();
  paint(() => { c.fillStyle = '#A8703E'; rrect(c, -62, -196, 18, 66, 8); c.fill(); rrect(c, 44, -196, 18, 66, 8); c.fill(); });
  c.restore();
}

// ---------------------------------------------------------------- the millipede (the second character)
// m = {x, y (head), ang (direction it faces; -PI/2 = up), s, t, walk (0..1), shrug (0..1), look [lx, ly], blink}
function gmMillipede(c, m) {
  const s = m.s || 1, n = 11, seg = 15 * s, t = m.t || 0, shrug = clamp(m.shrug || 0);
  const ang = m.ang === undefined ? -Math.PI / 2 : m.ang, dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx;
  const wig = (m.walk || 0) * 0.5;
  const pts = [];
  for (let i = 0; i < n; i++) {
    const back = i * seg, wv = 5 * s * Math.sin(t * 6 - i * 0.8) * wig;
    pts.push([m.x - dx * back + nx * wv, m.y - dy * back + ny * wv]);
  }
  actor(() => {
    // legs (two pairs a segment, drawn first), lifted in the shrug
    for (let i = n - 1; i >= 1; i--) {
      const [px, py] = pts[i];
      for (const sd of [-1, 1]) {
        const ph = t * 14 + i * 0.9 + (sd > 0 ? Math.PI : 0), step = (m.walk || 0) * 0.35 * Math.sin(ph);
        const la = Math.atan2(ny * sd, nx * sd) + step - sd * shrug * 0.9;
        const L = 15 * s * (1 + 0.35 * shrug);
        line(c, px + nx * sd * 7 * s, py + ny * sd * 7 * s, px + nx * sd * 7 * s + Math.cos(la) * L, py + ny * sd * 7 * s + Math.sin(la) * L - shrug * 6 * s, 3.2 * s, GM_PAL.leg);
      }
    }
    for (let i = n - 1; i >= 1; i--) {
      const [px, py] = pts[i];
      ellipse(c, px, py, 11 * s, 10 * s, i % 2 ? GM_PAL.milli : GM_PAL.milliDk, ang);
    }
    // the head
    const [hx, hy] = pts[0];
    ellipse(c, hx, hy, 15 * s, 13 * s, GM_PAL.milliLt, ang);
  });
  paint(() => {
    for (let i = 1; i < n; i++) { const [px, py] = pts[i]; ellipse(c, px - nx * 3 * s, py - ny * 3 * s, 5 * s, 3 * s, rgba('#FFFFFF', 0.25), ang); }
    const [hx, hy] = pts[0];
    // antennae (droop in the shrug)
    for (const sd of [-1, 1]) {
      const a = ang + sd * (0.5 + 0.2 * Math.sin(t * 3 + sd)) + sd * shrug * 0.7;
      const ex = hx + Math.cos(a) * 30 * s, ey = hy + Math.sin(a) * 30 * s;
      line(c, hx + dx * 8 * s, hy + dy * 8 * s, ex, ey, 2.6 * s, GM_PAL.leg); circle(c, ex, ey, 3.2 * s, GM_PAL.leg);
    }
    // two big eyes on the head, facing us
    const lk = m.look || [0, 0], bl = clamp(m.blink || 0);
    for (const sd of [-1, 1]) {
      const ex = hx + nx * sd * 7 * s + dx * 2 * s, ey = hy + ny * sd * 7 * s + dy * 2 * s;
      ellipse(c, ex, ey, 7 * s, 8 * s * (1 - 0.9 * bl), '#FFFFFF');
      if (bl < 0.6) circle(c, ex + lk[0] * 2.6 * s, ey + lk[1] * 2.6 * s, 3.4 * s, '#1A1010');
    }
    if (shrug > 0.05) {   // a shrug: the front pair of legs up like little arms, palms up, and raised brows
      for (const sd of [-1, 1]) {
        const bx = hx + nx * sd * 12 * s, by2 = hy + ny * sd * 12 * s, ex = bx + nx * sd * 26 * s * shrug, ey = by2 + ny * sd * 26 * s * shrug - 24 * s * shrug;
        line(c, bx, by2, ex, ey, 4 * s, GM_PAL.leg); line(c, ex, ey, ex + nx * sd * 8 * s * shrug, ey - 12 * s * shrug, 4 * s, GM_PAL.leg);
        circle(c, ex + nx * sd * 8 * s * shrug, ey - 14 * s * shrug, 4.5 * s, GM_PAL.milliLt);
        line(c, hx + nx * sd * 3 * s - dx * 9 * s, hy + ny * sd * 3 * s - dy * 9 * s - 6 * s * shrug, hx + nx * sd * 12 * s - dx * 9 * s, hy + ny * sd * 12 * s - dy * 9 * s - 9 * s * shrug, 2.4 * s, '#2A1A10');
      }
    }
    if (shrug > 0.3) {   // the flat little mouth of a shrug
      const mx = hx + dx * 9 * s, my = hy + dy * 9 * s;
      line(c, mx - nx * 5 * s, my - ny * 5 * s, mx + nx * 5 * s, my + ny * 5 * s, 2.4 * s, '#2A1A10');
    }
  });
}

// ---------------------------------------------------------------- the giraffe (for scale), side on, facing left
// x, by: between its front feet; o: {neck 0..1 (stretch), look [lx, ly], eyesWide 0..1, t, walk}
function gmGiraffe(c, x, by, o = {}) {
  const t = o.t || 0, st = clamp(o.neck || 0), sc = o.s || 1;
  c.save(); c.translate(x, by); c.scale(sc, sc);
  const legH = 560, bodyY = -legH - 70;
  actor(() => {
    // legs (back pair darker)
    for (const [lx, col] of [[150, GM_PAL.girDk], [-70, GM_PAL.girDk], [190, GM_PAL.gir], [-30, GM_PAL.gir]]) {
      const sw = (o.walk || 0) * 22 * Math.sin(t * 7 + lx);
      line(c, lx, bodyY + 40, lx + sw, -30, 30, col);
      line(c, lx + sw, -30, lx + sw, 0, 34, GM_PAL.girHoof);
    }
    // the body: a sloping back (high at the shoulders, on the left)
    c.fillStyle = GM_PAL.gir;
    c.beginPath(); c.moveTo(-140, bodyY - 70); c.bezierCurveTo(-40, bodyY - 120, 170, bodyY - 70, 250, bodyY - 20);
    c.bezierCurveTo(290, bodyY + 30, 250, bodyY + 95, 190, bodyY + 95); c.lineTo(-90, bodyY + 100);
    c.bezierCurveTo(-170, bodyY + 95, -190, bodyY - 20, -140, bodyY - 70); c.closePath(); c.fill();
    // the tail
    line(c, 250, bodyY - 10, 285, bodyY + 170, 8, GM_PAL.girDk); ellipse(c, 287, bodyY + 182, 10, 22, GM_PAL.leg);
  });
  // the neck: from the shoulders up and left toward the column, longer as it stretches
  const nb = [-120, bodyY - 60], neckL = lerp(640, 800, st), na = lerp(-0.28, -0.12, st);
  const nt = [nb[0] + Math.sin(na) * neckL, nb[1] - Math.cos(na) * neckL];
  actor(() => {
    c.fillStyle = GM_PAL.gir;
    c.beginPath();
    const px = Math.cos(na), py = Math.sin(na);
    c.moveTo(nb[0] - px * 70, nb[1] - py * 70 + 40); c.lineTo(nt[0] - px * 34, nt[1] - py * 34);
    c.lineTo(nt[0] + px * 34, nt[1] + py * 34); c.lineTo(nb[0] + px * 95, nb[1] + py * 95 + 30); c.closePath(); c.fill();
    // the mane along the back of the neck
    line(c, nb[0] + px * 80, nb[1] + py * 80 - 10, nt[0] + px * 30, nt[1] + py * 30 + 20, 14, GM_PAL.girSpot);
  });
  paint(() => {   // spots on the body and the neck
    const R = mulberry32(55);
    for (let i = 0; i < 18; i++) {
      const u = R(), v = R(), x0 = lerp(-130, 230, u), y0 = lerp(bodyY - 60, bodyY + 80, v);
      ellipse(c, x0, y0, 22 + 12 * R(), 16 + 10 * R(), GM_PAL.girSpot, R() * 3);
    }
    for (let i = 0; i < 9; i++) {
      const u = (i + 0.5) / 9, xx = lerp(nb[0], nt[0], u) + (R() - 0.5) * 30, yy = lerp(nb[1], nt[1], u);
      ellipse(c, xx, yy, 18, 14, GM_PAL.girSpot, R() * 3);
    }
  });
  // the head at the top of the neck, facing left; it turns to camera in the double take (o.turn 0..1)
  const tu = clamp(o.turn || 0), hx = nt[0], hy = nt[1];
  actor(() => {
    c.save(); c.translate(hx, hy); c.rotate(lerp(-0.25, 0, tu) + (o.headRot || 0));
    // ossicones
    for (const sx of [-18, 18]) { line(c, sx * (0.4 + 0.6 * tu), -30, sx * (0.6 + 0.4 * tu) - 4, -78, 10, GM_PAL.girDk); circle(c, sx * (0.6 + 0.4 * tu) - 4, -80, 10, GM_PAL.leg); }
    // the ears
    ellipse(c, 30, -24, 26, 11, GM_PAL.gir, -0.4); ellipse(c, -30 * tu, -24, 26 * tu + 1, 11, GM_PAL.gir, 0.4);
    // the head: a long muzzle to the left (side on), shortening as it turns to us
    c.fillStyle = GM_PAL.gir;
    c.beginPath(); c.ellipse(-30 * (1 - tu), 4, lerp(78, 46, tu), 42, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#E8A85A'; c.beginPath(); c.ellipse(lerp(-88, 0, tu), lerp(14, 34, tu), lerp(30, 30, tu), 24, 0, 0, Math.PI * 2); c.fill();
    c.restore();
  });
  paint(() => {
    c.save(); c.translate(hx, hy); c.rotate(lerp(-0.25, 0, tu) + (o.headRot || 0));
    const wide = clamp(o.eyesWide || 0), lk = o.look || [-1, -0.4];
    const eyes = tu < 0.5 ? [[-14, -8]] : [[-16, -6], [16, -6]];
    for (const [ex, ey] of eyes) {
      ellipse(c, ex, ey, 11 + 5 * wide, 12 + 6 * wide, '#FFFFFF');
      circle(c, ex + lk[0] * 4, ey + lk[1] * 4, 6, '#1A1010');
      line(c, ex - 12, ey - 16 - 8 * wide, ex + 12, ey - 18 - 10 * wide, 4, '#6A3A18');   // a brow
    }
    // nostrils and mouth
    if (tu < 0.5) { circle(c, -104, 6, 4, '#7A4A28'); line(c, -100, 26, -76, 30, 3, '#7A4A28'); }
    else { circle(c, -8, 32, 4, '#7A4A28'); circle(c, 8, 32, 4, '#7A4A28'); ellipse(c, 0, 50, 7 + 6 * wide, 4 + 6 * wide, '#5A2A18'); }
    c.restore();
  });
  c.restore();
  return { head: [x + hx * sc, by + hy * sc] };
}

// ---------------------------------------------------------------- the cutaway: the mud under the column
// o: {cut 0..1 (how far it has opened), reach 0..1 (threads out), slurp (seconds since the rot started going), t}
function gmCutaway(cam, t, o = {}) {
  const k = clamp(o.cut || 0);
  if (k <= 0.001) return;
  const top = GM.gy + 8, depth = 860, bot = top + depth * k;
  ctx.save();
  ctx.beginPath(); ctx.rect(-2000, top, 5200, depth * k); ctx.clip();
  // soil layers
  const layers = [['#C0703F', 0], ['#A85C33', 120], ['#93502C', 300], ['#7C4225', 520], ['#663620', 720]];
  for (const [col, y] of layers) { ctx.fillStyle = col; ctx.fillRect(-2000, top + y, 5200, depth); }
  paint(() => {
    const R = mulberry32(303);
    for (let i = 0; i < 70; i++) ellipse(ctx, -900 + R() * 3300, top + 30 + R() * 800, 6 + 14 * R(), 4 + 8 * R(), R() < 0.5 ? '#D08A5E' : '#5E331C');
    // dark streaks of old rot through the mud
    for (let i = 0; i < 12; i++) { const y = top + 80 + R() * 700, x = -900 + R() * 3300; line(ctx, x, y, x + 120 + 200 * R(), y + (R() - 0.5) * 30, 6, rgba('#3F2416', 0.45)); }
  });
  // the rot: dead plant mats and bits, which shrink as the threads drink them
  const sl = o.slurp === undefined ? -1 : o.slurp;
  for (const rt of GMG.rot) {
    const d = Math.abs(rt.x - GM.colX) / 700, eaten = sl < 0 ? 0 : clamp((sl - d * 0.5) / 0.9);
    const r = rt.r * (1 - 0.75 * eaten);
    if (r < 2) continue;
    const R = mulberry32(rt.seed);
    ctx.fillStyle = rt.green ? GM_PAL.rotGreen : GM_PAL.rot;
    ctx.beginPath();
    for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI * 2, rr = r * (0.75 + 0.35 * R()); ctx.lineTo(rt.x + Math.cos(a) * rr * 1.4, rt.y + Math.sin(a) * rr * 0.8); }
    ctx.closePath(); ctx.fill();
    paint(() => {
      ellipse(ctx, rt.x - r * 0.3, rt.y - r * 0.2, r * 0.5, r * 0.25, GM_PAL.rotDk);
      for (let i = 0; i < 5; i++) circle(ctx, rt.x + (R() - 0.5) * r * 2, rt.y + (R() - 0.5) * r, 3 + 3 * R(), '#E8E2C8');
      if (eaten < 0.6) for (let i = 0; i < 2; i++) {   // stink lines
        const sx = rt.x + (i - 0.5) * r * 0.9, sy = rt.y - r * 0.9, w = Math.sin(t * 6 + i + rt.seed);
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.bezierCurveTo(sx + 10 * w, sy - 16, sx - 10 * w, sy - 30, sx + 4 * w, sy - 46);
        ctx.lineWidth = 4; ctx.strokeStyle = rgba('#8FA040', 0.85); ctx.stroke();
      }
    });
  }
  // the column's foot under the ground: a knotted base
  ctx.fillStyle = '#E2D4B4';
  ctx.beginPath(); ctx.moveTo(GM.colX - 128, top - 10);
  ctx.bezierCurveTo(GM.colX - 150, top + 120, GM.colX - 70, top + 190, GM.colX, top + 200);
  ctx.bezierCurveTo(GM.colX + 70, top + 190, GM.colX + 150, top + 120, GM.colX + 128, top - 10); ctx.closePath(); ctx.fill();
  // the threads, reaching out; light runs along them toward the column as the rot goes in
  const reach = clamp(o.reach || 0);
  for (const hy of GMG.hyphae) {
    const L = hy.len * (hy.fine ? clamp(reach * 1.6) : reach);
    if (L < 4) continue;
    const pts = [];
    let acc = 0;
    pts.push(hy.pts[0]);
    for (let i = 1; i < hy.pts.length; i++) {
      const seg = Math.hypot(hy.pts[i][0] - hy.pts[i - 1][0], hy.pts[i][1] - hy.pts[i - 1][1]);
      if (acc + seg >= L) { const u = (L - acc) / seg; pts.push([lerp(hy.pts[i - 1][0], hy.pts[i][0], u), lerp(hy.pts[i - 1][1], hy.pts[i][1], u)]); break; }
      acc += seg; pts.push(hy.pts[i]);
    }
    poly(ctx, pts, hy.fine ? 3 : 6, GM_PAL.hypha);
    if (!hy.fine && sl >= 0 && reach > 0.95) {
      // pulses of food running back up the thread to the column
      for (let j = 0; j < 3; j++) {
        const u = 1 - (((sl * 0.9 + j / 3 + hy.blob.seed % 7 * 0.1) % 1 + 1) % 1);
        const p = polyAt(hy.pts, hy.acc, u * hy.len);
        if (p) { circle(ctx, p[0], p[1], 8, '#FFE9A8'); softDot(gctx, p[0], p[1], 14, '#FFD36A', 0.45); }
      }
    }
  }
  ctx.restore();
  // the bright cut edge
  line(ctx, -2000, bot, 3200, bot, 6, rgba('#FFE7C8', 0.9 * (1 - k * 0.6)));
}

// ---------------------------------------------------------------- the COMING SOON sign
function gmSoon(c, x, by, t, o = {}) {
  const k = clamp(o.k === undefined ? 1 : o.k);
  if (k <= 0.001) return;
  const s = E.outBack(k, 1.6);
  c.save(); c.translate(x, by); c.scale(s, s);
  c.fillStyle = GM_PAL.stake; c.fillRect(-150, -300, 22, 300); c.fillRect(128, -300, 22, 300);
  c.fillStyle = GM_PAL.wood; rrect(c, -210, -600, 420, 330, 20); c.fill();
  paint(() => {
    c.fillStyle = GM_PAL.woodDk; for (const yy of [-460, -400, -340]) c.fillRect(-196, yy, 392, 3);
    c.font = '400 110px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#1F7A2E'; c.fillText('TREES', 0, -520);
    c.fillStyle = '#E0322A'; rrect(c, -190, -450, 380, 80, 14); c.fill();
    c.font = '900 52px Montserrat'; c.fillStyle = '#FFFFFF'; c.fillText('COMING SOON', 0, -408);
    c.fillStyle = '#2A1A10'; rrect(c, -180, -355, 360, 64, 10); c.fill();
    c.font = '900 38px Montserrat'; c.fillStyle = '#FFE36A'; c.fillText((o.n || 0) > 0 ? 'ETA: ' + fmt(o.n) + ' YRS' : 'ETA: ...', 0, -322);
    // a little sapling drawn in the corner
    line(c, 170, -530, 170, -585, 6, '#3E8429'); ellipse(c, 158, -590, 16, 9, '#58A63A', -0.5); ellipse(c, 182, -594, 16, 9, '#58A63A', 0.5);
  });
  c.restore();
}

// ---------------------------------------------------------------- the stopwatch for the guess (screen space)
function gmClock(x, y, n, k, pulse = 0, col = '#FFFFFF') {
  if (k <= 0.001) return;
  screenSpace();
  const s = E.outBack(clamp(k), 1.7) * (1 + 0.12 * pulse);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#1B2238'; rrect(ctx, -26, -168, 52, 40, 10); ctx.fill();
  circle(ctx, 0, 0, 142, '#1B2238'); circle(ctx, 0, 0, 124, col === '#FFFFFF' ? '#FFFFFF' : col);
  ctx.lineWidth = 10; ctx.strokeStyle = '#FF4D5E';
  ctx.beginPath(); ctx.arc(0, 0, 112, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (n / 2)); ctx.stroke();
  ctx.font = '400 170px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = n <= 0 ? '#E0322A' : '#1B2238'; ctx.fillText(String(Math.max(0, Math.round(n))), 0, 10);
  ctx.restore();
}

// ---------------------------------------------------------------- a label in the house style (Pando's pdTag)
function gmTag(txt, x, y, k, col = '#FFD447', size = 84, rot = -0.04, sub = null) {
  if (k <= 0.001) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.translate(x, y); ctx.rotate(rot); const s = E.outBack(clamp(k), 1.8); ctx.scale(s, s);
  ctx.font = `400 ${size}px Anton`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(txt).width + size * 0.8, h = size * 1.32 + (sub ? size * 0.5 : 0);
  rrect(ctx, -w / 2, -h / 2, w, h, size * 0.3); ctx.fillStyle = 'rgba(10,14,36,0.9)'; ctx.fill();
  ctx.lineWidth = 7; ctx.strokeStyle = col; ctx.stroke();
  ctx.fillStyle = col; ctx.fillText(txt, 0, sub ? -size * 0.2 : size * 0.04);
  if (sub) { ctx.font = `900 ${Math.round(size * 0.36)}px Montserrat`; ctx.fillStyle = '#FFFFFF'; ctx.fillText(sub, 0, size * 0.5); }
  ctx.restore();
}
