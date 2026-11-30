// mt_world.js — Can Your Fingers MARCH in Step? (1 Dec 2026). A log cabin on a December night: a red toy drum on a green
// runner, his two hands as two finger soldiers marching on it (index and middle finger = the legs, a red boot on the left
// one, a blue boot on the right one, a wooden peg head in a shako on the knuckles), a nutcracker for a drill sergeant, a music box
// with a ballerina. Built on thumb-pinky-swap's tp_world.js (tpXf: a hand placed in the world; tpQuad), fist-edge-palm's
// fp_world.js (the 3D camera fpCam / fpP / fpKeys, fp2D), one-finger's fist3d.js + sign-seven's s7_world.js (the 3D hand, every
// joint) + bent-wrist-fist's bwhand.js (the forearm), and two-beats' way of working (one state over time, a camera per shot).
// New here (borrow it):
// - `initMt` / `mtBack`: a 360-degree CABIN plate (log wall, a window on a moonlit snowfall with plaid curtains, a Christmas tree,
//   a stone fireplace, a garland of bulbs), with live glows (bulbs that twinkle, the fire, the moon) and live snow outside;
// - `mtTable` (planks, a green felt runner with gold trim), `mtDrum` (a toy drum in true perspective: gold zigzag ropes, a
//   cream skin that rings when it is hit), `mtMug` (cocoa with marshmallows and a candy cane), `mtCandle`, `mtGift`, `mtBauble`;
// - `mtLegs` (a list of landings [t, 'l' | 'r'] -> how high each leg is now), `mtHandGeo` (a finger walker: the legs' knuckles are
//   SOLVED so every boot lands exactly on the drum), `mtHandDraw` (hand, sleeve with gold cuffs, boots that can hop from finger
//   to finger, the peg head), `mtHero` / `mtUpperArms` (him behind the table).
// World frame (cm): X to his right, Y up (the table top is Y = 0), Z toward him (he sits at +Z, the cameras are at -Z: so
// +X is on the LEFT of the screen).
'use strict';

const MT = { tx: [-66, 66], tz: [-40, 46], planks: 6, heroZ: 58, drum: { x: 0, z: 8, r: 16, h: 9 },
  nut: [16.4, 0, -5], nutS: 0.64, box: [0, 9, 20.5], boxS: 0.66, mug: [33, 0, 31], candle: [-44, 0, 34] };
const MT_COL = { l: '#FF3B52', r: '#14C8DC', lTag: '#FF5A6E', rTag: '#7FE9FF', gold: '#FFC83A', ok: '#4DFFB4', mir: '#9FF1FF' };
const MT_WOOD = ['#A4643A', '#AE6E42', '#9A5C34', '#A8683C', '#9E6036', '#AC6C40'];
let MT_BG = null, MT_BGS = null;
const MT_BULBS = [];                       // [heading, elevation, colour, size]
const MT_WIN = { head: Math.PI - 0.52, el: 0.22, w: 0.36, h: 0.44 };       // the window (radians)
const MT_FIRE = { head: Math.PI - 1.22, el: -0.06 };
const MTPAL = Object.assign({}, PAL, { coat: '#2F5FD6', coatSh: '#2145A6', coatHi: '#7FA4FF', coatDk: '#16307C', strap: '#FFF1DC', strapSh: '#B9AFCB' });      // white crossbelts: nothing yellow near the lit ring finger
const MT_CUFF = { gold: '#FFC83A', goldDk: '#D9931C', white: '#FFF6E4' };

// ---------------------------------------------------------------- the cabin (a 360-degree plate, painted once)
function initMt() {
  const PXR = FPB.PXR, w = Math.round(Math.PI * 2 * PXR), h = Math.round(FPB.EL * 2 * PXR), hy = h / 2;
  const cv = mkCanvas(w, h), c = cv.getContext('2d');
  const rng = mulberry32(1201);
  const X = (hd) => w / 2 + hd * PXR, Y = (el) => hy - el * PXR;
  const each = (hd, fn) => { for (const off of [-w, 0, w]) fn(X(hd) + off); };
  // the log wall
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#6A371C'); g.addColorStop(0.45, '#A35F33'); g.addColorStop(1, '#B46C3B');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  const logH = 62;
  for (let y = -10, i = 0; y < h; y += logH, i++) {
    const lg = c.createLinearGradient(0, y, 0, y + logH);
    lg.addColorStop(0, rgba('#FFD39A', 0.16)); lg.addColorStop(0.5, rgba('#B0683A', 0.05)); lg.addColorStop(0.9, rgba('#4A2410', 0.42)); lg.addColorStop(1, rgba('#2E1408', 0.65));
    c.fillStyle = lg; c.fillRect(0, y, w, logH);
    c.strokeStyle = rgba('#5A2C14', 0.35); c.lineWidth = 2.5;
    for (let j = 0; j < 16; j++) { const x = rng() * w, yy = y + 10 + rng() * 36, len = 60 + rng() * 240; c.beginPath(); c.moveTo(x, yy); c.quadraticCurveTo(x + len / 2, yy + 5 * (rng() - 0.5), x + len, yy + 3); c.stroke(); }
    for (let j = 0; j < 4; j++) { const x = rng() * w; ellipse(c, x, y + 30, 9, 6, rgba('#5A2C14', 0.5)); ellipse(c, x, y + 30, 5, 3, rgba('#3A1A0A', 0.5)); }
  }
  // the floor below (wide boards), a skirting board
  const fl = Y(-0.36);
  const fg = c.createLinearGradient(0, fl, 0, h); fg.addColorStop(0, '#7A4526'); fg.addColorStop(1, '#92552E');
  c.fillStyle = fg; c.fillRect(0, fl, w, h - fl);
  c.fillStyle = '#5E3118'; c.fillRect(0, fl - 12, w, 14);
  for (let i = 0; i < 46; i++) { const x = (i / 46) * w; c.strokeStyle = rgba('#4A2410', 0.5); c.lineWidth = 3; c.beginPath(); c.moveTo(x, fl); c.lineTo(x + (x - w / 2) * 0.04, h); c.stroke(); }
  // a beam along the top with a garland of pine and bulbs
  const bm = Y(0.60); c.fillStyle = '#54290F'; c.fillRect(0, bm - 34, w, 40); c.fillStyle = rgba('#FFD39A', 0.12); c.fillRect(0, bm - 34, w, 8);
  MT_BULBS.length = 0;
  const bc = ['#FF4D5E', '#FFD447', '#4DFFB4', '#5AB8FF', '#FF8AD8'];
  const gar = (x) => bm + 18 + 26 * Math.abs(Math.sin((x / w) * Math.PI * 15));
  for (let x = 0; x < w; x += 7) { const y = gar(x); c.strokeStyle = ['#1E7A3C', '#2A9A4C', '#165A2C'][Math.floor(rng() * 3)]; c.lineWidth = 5; const a = rng() * 6.28, l = 12 + rng() * 12; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
  for (let i = 0; i < 60; i++) { const x = ((i + 0.5) / 60) * w, y = gar(x) + 8; circle(c, x, y, 8, bc[i % 5]); circle(c, x - 2, y - 2, 3, '#FFFFFF'); MT_BULBS.push([(x - w / 2) / PXR, (hy - y) / PXR, bc[i % 5], 1]); }
  // the window: a moonlit snowy night, cream frame, plaid curtains, snow on the sill
  each(MT_WIN.head, (x) => {
    const ww = MT_WIN.w * PXR, wh = MT_WIN.h * PXR, y0 = Y(MT_WIN.el) - wh / 2, x0 = x - ww / 2;
    const ng = c.createLinearGradient(0, y0, 0, y0 + wh); ng.addColorStop(0, '#0E1F66'); ng.addColorStop(0.6, '#2C4FB8'); ng.addColorStop(1, '#7FA6F0');
    c.fillStyle = ng; c.fillRect(x0, y0, ww, wh);
    c.save(); c.beginPath(); c.rect(x0, y0, ww, wh); c.clip();
    const mg = c.createRadialGradient(x + 46, y0 + 70, 4, x + 46, y0 + 70, 130); mg.addColorStop(0, '#FFF7D8'); mg.addColorStop(0.2, rgba('#FFF2C4', 0.8)); mg.addColorStop(1, rgba('#FFF2C4', 0)); c.fillStyle = mg; c.fillRect(x0, y0, ww, wh);
    circle(c, x + 46, y0 + 70, 24, '#FFF9E4');
    c.fillStyle = '#DCE9FF'; c.beginPath(); c.moveTo(x0, y0 + wh); c.lineTo(x0, y0 + wh * 0.72); c.quadraticCurveTo(x, y0 + wh * 0.6, x0 + ww, y0 + wh * 0.76); c.lineTo(x0 + ww, y0 + wh); c.fill();
    for (const [px, s] of [[-78, 1.1], [-40, 0.8], [8, 1.25], [74, 0.95]]) for (let k = 0; k < 3; k++) { const yy = y0 + wh * 0.78 - k * 30 * s; c.fillStyle = k % 2 ? '#1B4A7A' : '#163E6A'; c.beginPath(); c.moveTo(x + px, yy - 52 * s); c.lineTo(x + px + 32 * s, yy); c.lineTo(x + px - 32 * s, yy); c.fill(); c.fillStyle = rgba('#FFFFFF', 0.85); c.beginPath(); c.moveTo(x + px, yy - 52 * s); c.lineTo(x + px + 13 * s, yy - 30 * s); c.lineTo(x + px - 13 * s, yy - 30 * s); c.fill(); }
    c.restore();
    c.lineWidth = 16; c.strokeStyle = '#F4E4C4'; c.strokeRect(x0, y0, ww, wh); c.lineWidth = 9; c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y0 + wh); c.moveTo(x0, y0 + wh * 0.5); c.lineTo(x0 + ww, y0 + wh * 0.5); c.stroke();
    c.fillStyle = '#F4E4C4'; c.fillRect(x0 - 26, y0 + wh + 4, ww + 52, 18); c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(x - 40, y0 + wh - 2, 60, 9, 0, 0, 7); c.ellipse(x + 60, y0 + wh - 1, 40, 7, 0, 0, 7); c.fill();
    for (const sd of [-1, 1]) {
      c.fillStyle = '#C8243A'; c.beginPath(); c.moveTo(x + sd * (ww / 2 + 34), y0 - 26); c.lineTo(x + sd * (ww / 2 - 34), y0 - 26); c.quadraticCurveTo(x + sd * (ww / 2 - 18), y0 + wh * 0.6, x + sd * (ww / 2 + 6), y0 + wh + 24); c.lineTo(x + sd * (ww / 2 + 46), y0 + wh + 24); c.closePath(); c.fill();
      c.strokeStyle = rgba('#7A0E20', 0.6); c.lineWidth = 5; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(x + sd * (ww / 2 - 26 + k * 18), y0 - 24); c.lineTo(x + sd * (ww / 2 + 4 + k * 12), y0 + wh + 20); c.stroke(); }
      c.strokeStyle = rgba('#FFD447', 0.55); c.lineWidth = 3; for (let k = 1; k < 7; k++) { c.beginPath(); c.moveTo(x + sd * (ww / 2 - 34), y0 - 26 + k * wh / 6); c.lineTo(x + sd * (ww / 2 + 44), y0 - 26 + k * wh / 6); c.stroke(); }
    }
    c.fillStyle = '#8A4A22'; c.fillRect(x - ww / 2 - 62, y0 - 36, ww + 124, 12); circle(c, x - ww / 2 - 64, y0 - 30, 11, '#FFC83A'); circle(c, x + ww / 2 + 64, y0 - 30, 11, '#FFC83A');
  });
  // the Christmas tree (right of him on screen)
  each(Math.PI + 0.62, (x) => {
    const y = Y(-0.36) + 30;
    c.fillStyle = '#5A2F16'; c.fillRect(x - 16, y - 60, 32, 64);
    for (let k = 0; k < 6; k++) {
      const yy = y - 48 - k * 74, ww = 176 - k * 25;
      c.fillStyle = k % 2 ? '#13783E' : '#189048';
      c.beginPath(); c.moveTo(x, yy - 122); c.quadraticCurveTo(x + ww * 0.45, yy - 38, x + ww, yy); c.quadraticCurveTo(x, yy + 26, x - ww, yy); c.quadraticCurveTo(x - ww * 0.45, yy - 38, x, yy - 122); c.fill();
      c.strokeStyle = rgba('#7BE08A', 0.35); c.lineWidth = 3; for (let j = 0; j < 9; j++) { const u = (j + 0.5) / 9, xx = x - ww + 2 * ww * u; c.beginPath(); c.moveTo(xx, yy + 4); c.lineTo(xx * 0.8 + x * 0.2, yy - 24); c.stroke(); }
      // tinsel
      c.strokeStyle = '#FFE08A'; c.lineWidth = 5; c.beginPath(); c.moveTo(x - ww * 0.8, yy - 18); c.quadraticCurveTo(x, yy + 26, x + ww * 0.72, yy - 34); c.stroke();
    }
    const r2 = mulberry32(77);
    for (let i = 0; i < 34; i++) { const k = Math.floor(r2() * 6), yy = y - 60 - k * 74 - r2() * 46, ww = (150 - k * 24) * (0.3 + 0.6 * r2()), xx = x + (r2() < 0.5 ? -1 : 1) * ww; const col = bc[i % 5]; circle(c, xx, yy, 13, col); circle(c, xx - 4, yy - 4, 4, rgba('#FFFFFF', 0.9)); }
    c.save(); c.translate(x, y - 48 - 5 * 74 - 130); c.fillStyle = '#FFD447'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 15 : 36; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); c.fill(); c.restore();
    // gifts under it
    for (const [dx, ww, hh, col, rib] of [[-150, 96, 74, '#E8384F', '#FFD447'], [-58, 74, 56, '#2F86E8', '#FFFFFF'], [60, 104, 84, '#8A3FD0', '#FFD447'], [160, 70, 60, '#1FB86A', '#FF5A6E']]) { c.fillStyle = col; c.fillRect(x + dx - ww / 2, y + 22 - hh, ww, hh); c.fillStyle = rib; c.fillRect(x + dx - 8, y + 22 - hh, 16, hh); c.fillRect(x + dx - ww / 2, y + 22 - hh * 0.6, ww, 12); c.beginPath(); c.ellipse(x + dx - 14, y + 18 - hh, 15, 8, -0.4, 0, 7); c.ellipse(x + dx + 14, y + 18 - hh, 15, 8, 0.4, 0, 7); c.fill(); }
  });
  {
    const r2 = mulberry32(78);
    for (let i = 0; i < 30; i++) { const u = r2(), el = -0.34 + u * 0.66, ww = 0.25 * (1 - u * 0.95); MT_BULBS.push([Math.PI + 0.62 + (r2() * 2 - 1) * ww, el, bc[i % 5], 1.15]); }
    MT_BULBS.push([Math.PI + 0.62, (hy - (Y(-0.36) + 30 - 48 - 5 * 74 - 130)) / PXR, '#FFE08A', 2.4]);
    for (const b of MT_BULBS.slice(60, 90)) each(b[0], (x) => { circle(c, x, Y(b[1]), 6, b[2]); });
  }
  // the fireplace (far left of him on screen)
  each(MT_FIRE.head, (x) => {
    const y = Y(-0.36) + 10;
    c.fillStyle = '#6E6A76'; c.fillRect(x - 170, y - 350, 340, 352);
    for (let i = 0; i < 70; i++) { const xx = x - 165 + rng() * 320, yy = y - 345 + rng() * 340; c.fillStyle = ['#7E7A88', '#5E5A68', '#8C8898'][Math.floor(rng() * 3)]; rrect(c, xx, yy, 34 + rng() * 34, 22 + rng() * 14, 8); c.fill(); }
    c.fillStyle = '#1A0E0A'; c.beginPath(); c.moveTo(x - 104, y); c.lineTo(x - 104, y - 150); c.quadraticCurveTo(x, y - 226, x + 104, y - 150); c.lineTo(x + 104, y); c.fill();
    const rg = c.createRadialGradient(x, y - 40, 6, x, y - 40, 120); rg.addColorStop(0, '#FFE08A'); rg.addColorStop(0.4, '#FF9A3C'); rg.addColorStop(1, rgba('#C83A10', 0)); c.fillStyle = rg; c.fillRect(x - 104, y - 170, 208, 170);
    c.fillStyle = '#54290F'; c.fillRect(x - 200, y - 376, 400, 30);
    for (const [dx, col] of [[-120, '#E8384F'], [-30, '#1FB86A'], [60, '#E8384F'], [140, '#2F86E8']]) { c.fillStyle = col; c.beginPath(); c.moveTo(x + dx - 18, y - 344); c.lineTo(x + dx + 18, y - 344); c.lineTo(x + dx + 18, y - 290); c.quadraticCurveTo(x + dx + 40, y - 268, x + dx + 20, y - 262); c.lineTo(x + dx - 18, y - 270); c.fill(); c.fillStyle = '#FFFFFF'; c.fillRect(x + dx - 22, y - 350, 44, 16); }
  });
  // behind his head: a shelf with a clock and toys, kept low in contrast
  each(Math.PI + 0.06, (x) => {
    const y = Y(0.40);
    c.fillStyle = '#6A3A1C'; c.fillRect(x - 120, y, 250, 14);
    c.fillStyle = '#B8863A'; circle(c, x - 64, y - 34, 34, '#B8863A'); circle(c, x - 64, y - 34, 26, '#F0DDB0'); line(c, x - 64, y - 34, x - 64, y - 52, 4, '#4A2A14'); line(c, x - 64, y - 34, x - 52, y - 30, 4, '#4A2A14');
    for (const [dx, col] of [[8, '#C8503A'], [34, '#3A7AC8'], [60, '#3AA86A']]) { c.fillStyle = col; c.fillRect(x + dx, y - 52, 20, 52); }
    circle(c, x + 108, y - 18, 18, '#E8B83A');
  });
  // elsewhere (never in a main shot): a door and a window, so the plate is whole
  each(0, (x) => { c.fillStyle = '#6A3A1C'; c.fillRect(x - 90, Y(0.45), 180, Y(-0.36) - Y(0.45)); c.fillStyle = '#8A4F28'; c.fillRect(x - 78, Y(0.43), 156, Y(-0.36) - Y(0.43)); circle(c, x + 60, Y(0), 9, '#FFC83A'); });
  MT_BG = cv;
  const pad = 40, wide = mkCanvas(w + pad * 2, h + pad * 2), wc = wide.getContext('2d');
  wc.fillStyle = '#6A371C'; wc.fillRect(0, 0, w + pad * 2, pad + 2); wc.fillStyle = '#92552E'; wc.fillRect(0, h + pad - 2, w + pad * 2, pad + 2);
  for (const off of [-w, 0, w]) wc.drawImage(cv, pad + off, pad);
  const sv = mkCanvas(w, h), s = sv.getContext('2d');
  s.filter = 'blur(4px)'; s.drawImage(wide, -pad, -pad); s.filter = 'none';
  MT_BGS = sv;
}
function mtDir(V, hd, el, dist = 4000) { const d = [Math.sin(hd) * Math.cos(el), Math.sin(el), -Math.cos(hd) * Math.cos(el)]; return fpP(V, fv.add(V.C, fv.mul(d, dist))); }
function mtInView(V, hd, el) { const d = [Math.sin(hd) * Math.cos(el), Math.sin(el), -Math.cos(hd) * Math.cos(el)]; return fv.dot(d, V.F) > 0.3; }
// the plate at the camera's heading and pitch (screen space), the live glows and the snow outside
function mtBack(V, t, o = {}) {
  const PXR = FPB.PXR, img = (o.soft === undefined ? 1 : o.soft) > 0.5 ? MT_BGS : MT_BG;
  const w = img.width, h = img.height, sc = V.f / PXR;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#92552E'; ctx.fillRect(0, 0, W, H);
  ctx.translate(V.cx, V.cy); if (V.roll) ctx.rotate(V.roll);
  { const yT = -(h / 2 - V.pitch * PXR) * sc; ctx.fillStyle = '#6A371C'; ctx.fillRect(-3 * W, yT - 4 * H, 6 * W, 4 * H + 2); }
  let x0 = -(w / 2 + V.head * PXR) * sc;
  const y0 = -(h / 2 - V.pitch * PXR) * sc;
  x0 = ((x0 % (w * sc)) + w * sc) % (w * sc) - w * sc;
  for (let i = -1; i < 3; i++) ctx.drawImage(img, Math.floor(x0 + i * w * sc), y0, Math.ceil(w * sc) + 2, h * sc);
  ctx.restore();
  screenSpace();
  const zs = V.f / 1500;
  MT_BULBS.forEach(([hd, el, col, sz], i) => {
    if (!mtInView(V, hd, el)) return;
    const q = mtDir(V, hd, el), tw = 0.6 + 0.4 * Math.sin(t * loopW(1.6 + (i % 4) * 0.45) + i * 2.1);
    softDot(gctx, q[0], q[1], 34 * sz * zs, col, 0.5 * tw);
  });
  if (mtInView(V, MT_FIRE.head, 0)) { const q = mtDir(V, MT_FIRE.head, -0.24), fl = 0.85 + 0.15 * Math.sin(t * loopW(5.1)) * Math.sin(t * loopW(3.3)); softDot(gctx, q[0], q[1], 260 * zs, '#FF8A3A', 0.5 * fl); }
  if (mtInView(V, MT_WIN.head, MT_WIN.el)) {
    const q = mtDir(V, MT_WIN.head + 0.07, MT_WIN.el + 0.12); softDot(gctx, q[0], q[1], 90 * zs, '#DCE6FF', 0.4);
    // snow falling outside, inside the window's panes
    const r2 = mulberry32(501);
    paint(() => {
      for (let i = 0; i < 46; i++) {
        const sp = 0.035 + 0.03 * r2(), u = r2(), ph = r2(), hd = MT_WIN.head - MT_WIN.w / 2 + 0.015 + (MT_WIN.w - 0.03) * u, n = Math.max(1, Math.round(sp * cu().end / MT_WIN.h));
        const fall = (ph + (t / cu().end) * n) % 1, el = MT_WIN.el + MT_WIN.h / 2 - 0.01 - fall * (MT_WIN.h - 0.02);
        const p = mtDir(V, hd + 0.006 * Math.sin(t * loopW(1.1) + i), el);
        circle(ctx, p[0], p[1], (2.2 + 2.6 * r2()) * zs, rgba('#FFFFFF', 0.85));
      }
    });
  }
}

// ---------------------------------------------------------------- small helpers
function mtDepth(V, P) { return fv.dot(fv.sub(P, V.C), V.F); }
function mtRing(x, y, z, r, n = 36) { const P = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; P.push([x + r * Math.cos(a), y, z + r * Math.sin(a)]); } return P; }

// ---------------------------------------------------------------- the table, the runner
function mtTable(V, t) {
  screenSpace();
  const [x0, x1] = MT.tx, [z0, z1] = MT.tz, n = MT.planks, dz = (z1 - z0) / n, gap = 0.5;
  actor(() => tpQuad(V, [[x0, 0, z0], [x1, 0, z0], [x1, -5, z0], [x0, -5, z0]], '#6E3E20'));
  tpQuad(V, [[x0, -0.2, z0], [x1, -0.2, z0], [x1, -0.2, z1], [x0, -0.2, z1]], '#3A1E0E');
  for (let i = 0; i < n; i++) {
    const za = z0 + i * dz + gap / 2, zb = z0 + (i + 1) * dz - gap / 2;
    actor(() => tpQuad(V, [[x0, 0, za], [x1, 0, za], [x1, 0, zb], [x0, 0, zb]], MT_WOOD[i % MT_WOOD.length]));
    paint(() => {
      const r2 = mulberry32(290 + i);
      for (let j = 0; j < 3; j++) {
        const z = lerp(za, zb, 0.15 + 0.7 * r2()), Q = [];
        for (let x = x0; x <= x1; x += 7) if (mtDepth(V, [x, 0, z]) > 4) Q.push(fpP(V, [x, 0, z + 0.5 * Math.sin(x * 0.08 + j * 2 + i)]));
        if (Q.length > 1) poly(ctx, Q.map((q) => [q[0], q[1]]), Math.max(1, Q[Math.floor(Q.length / 2)][2] * 0.1), rgba('#5A2C14', 0.35));
      }
    });
  }
  // the green felt runner across the table, gold trim, little gold stars
  const rx = 62, a = -22, b = 38;
  actor(() => tpQuad(V, [[-rx, 0.15, a], [rx, 0.15, a], [rx, 0.15, b], [-rx, 0.15, b]], '#12703E'));
  paint(() => {
    for (const z of [a + 1.2, b - 1.2]) tpQuad(V, [[-rx, 0.2, z - 0.7], [rx, 0.2, z - 0.7], [rx, 0.2, z + 0.7], [-rx, 0.2, z + 0.7]], '#FFC83A');
    const r2 = mulberry32(31);
    for (let i = 0; i < 44; i++) { const x = -rx + 3 + r2() * (2 * rx - 6), z = a + 4 + r2() * (b - a - 8), q = fpP(V, [x, 0.2, z]); if (q[3] < 5) continue; const s = 0.55 * q[2]; ctx.fillStyle = rgba('#FFE08A', 0.5); ctx.beginPath(); for (let k = 0; k < 8; k++) { const an = k * Math.PI / 4, rr = k % 2 ? s * 0.4 : s; ctx[k ? 'lineTo' : 'moveTo'](q[0] + Math.cos(an) * rr, q[1] + Math.sin(an) * rr * 0.6); } ctx.fill(); }
  });
  const c0 = fpP(V, MT.candle); if (c0[3] > 4) softDot(ctx, c0[0], c0[1], 22 * c0[2], '#FFD08A', 0.12);
}

// ---------------------------------------------------------------- the toy drum
// o: {hit: [[x, z, k], ...] (rings where a boot has landed), flash 0..1}
function mtDrum(V, t, o = {}) {
  const D = MT.drum, B = mtRing(D.x, 0.6, D.z, D.r).map((q) => fpP(V, q)), Tt = mtRing(D.x, D.h, D.z, D.r).map((q) => fpP(V, q));
  screenSpace();
  // the shadow on the runner
  paint(() => { const S = mtRing(D.x + 1.5, 0.22, D.z + 1, D.r * 1.06).map((q) => fpP(V, q)); ctx.fillStyle = rgba('#06301A', 0.5); fkSmooth(ctx, S.map((q) => [q[0], q[1]])); ctx.fill(); });
  // the bottom band first, then the body from its top edge up (a band's hull covers its whole ellipse), the ropes, the top band
  const bandOf = (y0, y1, g, col) => { const a = mtRing(D.x, y0, D.z, D.r * g).map((q) => fpP(V, q)), b = mtRing(D.x, y1, D.z, D.r * g).map((q) => fpP(V, q)); actor(() => { ctx.fillStyle = col; fkSmooth(ctx, fkHull(a.concat(b).map((q) => [q[0], q[1]]))); ctx.fill(); }); };
  bandOf(0.2, 1.5, 1.03, '#F0B22C');
  const B15 = mtRing(D.x, 1.4, D.z, D.r).map((q) => fpP(V, q));
  actor(() => { ctx.fillStyle = '#E0243C'; fkSmooth(ctx, fkHull(B15.concat(Tt).map((q) => [q[0], q[1]]))); ctx.fill(); });
  const facing = (a) => fv.dot([Math.cos(a), 0, Math.sin(a)], fv.norm([V.C[0] - D.x, 0, V.C[2] - D.z]));
  paint(() => {
    const N = 14;
    for (let i = 0; i < N * 2; i++) {
      const a0 = (i / (N * 2)) * Math.PI * 2, a1 = ((i + 1) / (N * 2)) * Math.PI * 2;
      if (facing((a0 + a1) / 2) < 0.02) continue;
      const p0 = fpP(V, [D.x + D.r * 1.005 * Math.cos(a0), i % 2 ? 1.6 : D.h - 1.6, D.z + D.r * 1.005 * Math.sin(a0)]), p1 = fpP(V, [D.x + D.r * 1.005 * Math.cos(a1), i % 2 ? D.h - 1.6 : 1.6, D.z + D.r * 1.005 * Math.sin(a1)]);
      line(ctx, p0[0], p0[1], p1[0], p1[1], Math.max(3, p0[2] * 0.55), '#FFC83A');
    }
  });
  bandOf(D.h - 1.4, D.h, 1.03, '#F0B22C');
  // the skin
  if (V.C[1] > D.h) {
    const In = mtRing(D.x, D.h + 0.05, D.z, D.r * 0.965).map((q) => fpP(V, q));
    actor(() => { ctx.fillStyle = '#FFF1D6'; fkSmooth(ctx, In.map((q) => [q[0], q[1]])); ctx.fill(); });
    paint(() => {
      const c0 = fpP(V, [D.x, D.h, D.z]);
      const R2 = mtRing(D.x, D.h + 0.06, D.z, D.r * 0.62).map((q) => fpP(V, q)); ctx.lineWidth = Math.max(2, c0[2] * 0.22); ctx.strokeStyle = rgba('#E8CFA0', 0.9); fkSmooth(ctx, R2.map((q) => [q[0], q[1]])); ctx.stroke();
      for (const [x, z, k] of o.hit || []) {
        if (k <= 0.02) continue;
        const R3 = mtRing(x, D.h + 0.08, z, 1.0 + 4.2 * (1 - k), 24).map((q) => fpP(V, q));
        ctx.lineWidth = Math.max(2, c0[2] * 0.42 * k); ctx.strokeStyle = rgba('#FF9A3C', 0.85 * k); fkSmooth(ctx, R3.map((q) => [q[0], q[1]])); ctx.stroke();
      }
    });
  }
}

// ---------------------------------------------------------------- things on the table (2D sprites at a world point)
function mtMug(V, t) {
  const q = fpP(V, MT.mug); if (q[3] < 6) return; const s = q[2]; screenSpace();
  actor(() => { rrect(ctx, q[0] - 4.8 * s, q[1] - 10 * s, 9.6 * s, 10 * s, 1.8 * s); ctx.fillStyle = '#E8384F'; ctx.fill(); ctx.beginPath(); ctx.arc(q[0] + 5.4 * s, q[1] - 5 * s, 2.8 * s, -1.4, 1.4); ctx.lineWidth = 1.5 * s; ctx.strokeStyle = '#E8384F'; ctx.stroke(); });
  paint(() => { ellipse(ctx, q[0], q[1] - 10 * s, 4.8 * s, 1.5 * s, '#FFFFFF'); ellipse(ctx, q[0], q[1] - 9.9 * s, 4.1 * s, 1.15 * s, '#6A3418'); for (const [dx, dy] of [[-1.8, -10.6], [0.6, -10.9], [2.2, -10.3]]) { rrect(ctx, q[0] + (dx - 0.9) * s, q[1] + (dy - 0.5) * s, 1.8 * s, 1.4 * s, 0.5 * s); ctx.fillStyle = '#FFF6EE'; ctx.fill(); }
    for (let i = 0; i < 3; i++) ellipse(ctx, q[0] - 2.6 * s + i * 2.6 * s, q[1] - 5 * s, 0.9 * s, 0.9 * s, '#FFFFFF');
    ctx.lineWidth = 1.1 * s; ctx.strokeStyle = '#FFFFFF'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(q[0] + 2.2 * s, q[1] - 10 * s); ctx.lineTo(q[0] + 4.4 * s, q[1] - 17 * s); ctx.quadraticCurveTo(q[0] + 5.4 * s, q[1] - 20 * s, q[0] + 7.4 * s, q[1] - 18.4 * s); ctx.stroke();
    ctx.setLineDash([1.0 * s, 1.2 * s]); ctx.strokeStyle = '#E8384F'; ctx.stroke(); ctx.setLineDash([]); });
  for (let i = 0; i < 3; i++) { const u = ((t * loopW(0.5) / (Math.PI * 2) * 6 + i / 3) % 1 + 1) % 1; softDot(ctx, q[0] - 1.5 * s + i * 1.5 * s + Math.sin(u * 6 + i) * s, q[1] - 12 * s - u * 12 * s, (1.6 + u * 3) * s, '#FFFFFF', 0.22 * (1 - u)); }
}
function mtCandle(V, t) {
  const q = fpP(V, MT.candle); if (q[3] < 6) return; const s = q[2]; screenSpace();
  actor(() => { ellipse(ctx, q[0], q[1], 6 * s, 1.8 * s, '#F0B22C'); rrect(ctx, q[0] - 2.6 * s, q[1] - 12 * s, 5.2 * s, 12 * s, 1.4 * s); ctx.fillStyle = '#FFF1DC'; ctx.fill(); });
  const fl = 0.92 + 0.08 * Math.sin(t * loopW(6.3)) * Math.sin(t * loopW(4.1)), sw = 0.5 * Math.sin(t * loopW(2.7));
  paint(() => { line(ctx, q[0], q[1] - 12 * s, q[0], q[1] - 13.2 * s, 0.5 * s, '#3A2414'); ctx.beginPath(); ctx.moveTo(q[0] - 1.3 * s, q[1] - 13.8 * s); ctx.quadraticCurveTo(q[0] - 1.1 * s, q[1] - 16.4 * s, q[0] + sw * s, q[1] - 19 * fl * s); ctx.quadraticCurveTo(q[0] + 1.3 * s, q[1] - 16.2 * s, q[0] + 1.3 * s, q[1] - 13.8 * s); ctx.quadraticCurveTo(q[0], q[1] - 12.4 * s, q[0] - 1.3 * s, q[1] - 13.8 * s); ctx.fillStyle = '#FFD447'; ctx.fill(); ellipse(ctx, q[0], q[1] - 14.6 * s, 0.6 * s, 1.1 * s, '#FFFBE8'); });
  softDot(gctx, q[0], q[1] - 15.5 * s, 9 * s, '#FFC860', 0.6 * fl); softDot(gctx, q[0], q[1] - 15 * s, 3 * s, '#FFF6D0', 0.8);
}
function mtSprig(V, P, seed) {   // a pine sprig with a bauble
  const q = fpP(V, P); if (q[3] < 6) return; const s = q[2], r2 = mulberry32(seed); screenSpace();
  actor(() => { for (let k = 0; k < 3; k++) { const a = -0.5 + k * 0.5; for (let i = 0; i < 9; i++) { const u = i / 8, x = q[0] + Math.cos(a) * u * 8 * s * (k === 1 ? 1 : 0.8), y = q[1] - 0.6 * s - Math.sin(a + 0.6) * u * 3 * s; line(ctx, x, y, x + (r2() - 0.3) * 2.6 * s, y - (0.6 + r2()) * 1.8 * s, Math.max(2, 0.42 * s), r2() < 0.5 ? '#1E8A46' : '#15693A'); } } circle(ctx, q[0] + 1.4 * s, q[1] - 1.8 * s, 2.2 * s, seed % 2 ? '#E8384F' : '#FFC83A'); });
  paint(() => circle(ctx, q[0] + 0.7 * s, q[1] - 2.5 * s, 0.6 * s, rgba('#FFFFFF', 0.85)));
}

function mtCane(V, P, rot) {
  const q = fpP(V, P); if (q[3] < 6) return; const s = q[2]; screenSpace(); ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(rot); ctx.scale(s, s * 0.72);
  actor(() => { ctx.lineCap = 'round'; ctx.lineWidth = 1.5; ctx.strokeStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(4, 0); ctx.quadraticCurveTo(7.4, 0, 7.2, -3.2); ctx.quadraticCurveTo(6.8, -5.4, 4.2, -4.6); ctx.stroke(); });
  paint(() => { ctx.lineWidth = 1.5; ctx.strokeStyle = '#E8384F'; ctx.lineCap = 'butt'; ctx.setLineDash([1.1, 1.3]); ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(4, 0); ctx.quadraticCurveTo(7.4, 0, 7.2, -3.2); ctx.quadraticCurveTo(6.8, -5.4, 4.2, -4.6); ctx.stroke(); ctx.setLineDash([]); });
  ctx.restore();
}
// ---------------------------------------------------------------- the steps
// seq: [[t, 'l' | 'r'], ...] sorted: the landings of one hand's two legs. A leg leaves the drum when the other one has landed.
function mtLegs(seq, tt) {
  const out = {};
  let lastT = -99, lastLeg = 'r';
  for (const [a, k] of seq) if (a <= tt) { lastT = a; lastLeg = k; }
  for (const k of ['l', 'r']) {
    let a = -99, b = null;
    for (const [s, q] of seq) if (q === k) { if (s <= tt) a = s; else { b = s; break; } }
    let h = 0, u = 0;
    if (b !== null) {
      let m = null;
      for (const [s, q] of seq) if (q !== k && s > a && s < b) { m = s; break; }
      if (m === null) m = Math.max(a + 0.04, b - 0.26);
      m = Math.max(m, b - 0.75);
      if (tt >= m) { u = clamp((tt - m) / (b - m)); const Hm = Math.min(3.6, 0.8 + 7.5 * (b - m)); h = Hm * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.85)), 0.75); }
    }
    out[k] = { h, u, since: tt - a, next: b };
  }
  out.since = tt - lastT; out.leg = lastLeg;
  return out;
}

// ---------------------------------------------------------------- a finger walker: one hand whose two legs stand on the drum
// joints [knuckle, middle, end]; the knuckle of a leg is solved so its tip is at the wanted height
const MTJ = { down: [0.8, 0.46, 0.24], up: [0.1, 1.3, 0.62], fist: [1.78, 1.85, 1.0] };
const MT_LEAN = { I: -0.13, M: 0.05, R: 0.16, L: 0.2 };
const MT_THUMB = [[2.85, 2.2, 0.7], [4.35, 4.4, 1.7], [4.1, 6.1, 2.8], [2.9, 7.3, 3.6]];
const MT_SOLE = 1.12;                         // how far the fingertip's centre is above the drum (the boot's sole)
// H: {x, y, z, head, pitch, roll, sc, legs: mtLegs(), od 0..1 (the ring finger swapped in), t, wide (the legs spread), kick}
function mtHand(side, H) {
  const od = clamp(H.od || 0), X = tpXf(side, H), b = {}, lean = {}, lh = { l: H.legs.l.h, r: H.legs.r.h };
  // which finger is which leg: his RIGHT hand: index = left leg (toward his middle), middle = right leg. His LEFT hand: middle =
  // left leg, index = right leg. Swapped (od, right hand only): middle = left leg, ring = right leg.
  const normal = side > 0 ? { I: 'l', M: 'r' } : { M: 'l', I: 'r' };
  const swapped = side > 0 ? { M: 'l', R: 'r' } : { M: 'r', R: 'l' };
  const legOf = od < 0.5 ? normal : swapped;
  const yTop = MT.drum.h + MT_SOLE * (H.sc || 1);
  for (const k of FK_ORD) { b[k] = MTJ.fist.slice(); lean[k] = { I: -0.03, M: 0, R: 0.03, L: 0.06 }[k]; }
  const wd = H.wide || 0, spread = { I: 0, M: 0, R: 0, L: 0 };
  for (const k of ['I', 'M', 'R']) {
    const on = k === 'I' ? 1 - E.inOutSine(clamp(od * 1.7 - 0.2)) : (k === 'R' ? E.inOutSine(clamp(od * 1.7 - 0.3)) : 1);
    if (on <= 0.01) continue;
    const leg = legOf[k] || (k === 'I' ? normal.I : 'r'), h = lh[leg] || 0, v = clamp(h / 3.4);
    const j = s7Mix(MTJ.down, MTJ.up, v);
    const ln = MT_LEAN[k];
    // the pair that walks stands a little apart; a raised leg kicks out when the dance is wide
    spread[k] = on * (k === 'I' ? 1.0 + 0.9 * wd * v : (k === 'R' ? -1.0 - 0.9 * wd * v : lerp(-0.55 - 0.9 * wd * v, 0.55 + 0.6 * wd * v, od)));
    // solve the knuckle
    let lo = -0.5, hi = 1.5;
    const F = FK_F[k];
    const tipY = (b0) => {
      let th = 0, p = [F.x, F.y, 0];
      const bb = [b0, j[1], j[2]];
      for (let i = 0; i < 3; i++) { th += bb[i]; p = [p[0] - Math.sin(ln) * Math.cos(th) * F.len[i], p[1] + Math.cos(ln) * Math.cos(th) * F.len[i], p[2] + Math.sin(th) * F.len[i]]; }
      return X.toW(p)[1];
    };
    const want = yTop + h + (H.up || 0);
    for (let it = 0; it < 18; it++) { const m = (lo + hi) / 2; if (tipY(m) > want) lo = m; else hi = m; }
    let b0 = (lo + hi) / 2;
    if (tipY(b0) > want + 0.06) { let best = 1e9; for (let i = 0; i <= 40; i++) { const m = -0.5 + i * 0.05, y = tipY(m); if (y < best) { best = y; b0 = m; } } }      // out of reach: straight down, as low as it goes
    const full = [b0, j[1], j[2]];
    b[k] = s7Mix(MTJ.fist, full, on); lean[k] = ln * on + lean[k] * (1 - on);
  }
  const G = s7Geo({ b, lean, thumb: 0, t: H.t || 0, chunk: 1.1 });
  for (const k of ['I', 'M', 'R']) for (let i = 1; i <= 3; i++) G.f[k].pts[i] = [G.f[k].pts[i][0] + spread[k] * (i / 3), G.f[k].pts[i][1], G.f[k].pts[i][2]];
  G.thumb.pts = MT_THUMB.map((p) => p.slice());
  return { G, X, side, legOf, normal, swapped, od, sc: H.sc || 1, H };
}
// where a boot sits on finger k of a hand: {a (the ankle), tip, d (down the finger), f (the toe's direction)}
function mtFoot(M, k) {
  const F = M.G.f[k], W3 = (p) => M.X.toW(p), p2 = W3(F.pts[2]), p3 = W3(F.pts[3]);
  const th = F.dirs[2].th, n0 = [0, Math.sin(th), -Math.cos(th)];
  const n = fv.norm(fv.sub(W3([F.pts[3][0] + n0[0], F.pts[3][1] + n0[1], F.pts[3][2] + n0[2]]), p3));
  return { a: p2, tip: p3, d: fv.norm(fv.sub(p3, p2)), f: n };
}
function mtFootMix(A, B, u, arc, fwd) { const L = (p, q) => fv.lerp(p, q, u), sn = Math.sin(Math.PI * u), off = [0, arc * sn, -(fwd || 0) * sn]; return { a: fv.add(L(A.a, B.a), off), tip: fv.add(L(A.tip, B.tip), off), d: fv.norm(L(A.d, B.d)), f: fv.norm(L(A.f, B.f)) }; }
// a boot on its way from one finger (as it stood) to the next one over (as it will stand), in front of the hand
function mtBootFlight(M, e, from = 'M', to = 'R') { const A = mtFoot(mtHand(M.side, { ...M.H, od: 0 }), from), B = mtFoot(mtHand(M.side, { ...M.H, od: 1 }), to); return mtFootMix(A, B, e, 1.6, 4.6); }
// the swap: each boot moves over by ONE finger, so its colour keeps meaning left or right: first the turquoise one (middle -> ring), then the red one
const MT_HOP = { r: (od) => E.inOutSine(clamp(od / 0.6)), l: (od) => E.inOutSine(clamp((od - 0.38) / 0.62)) };
// how far the swapped hand must shift so its two feet stand where the old two stood (cm)
function mtSwapShift(side, H) { const a = mtHand(side, { ...H, od: 0 }), b = mtHand(side, { ...H, od: 1 }); return (mtFoot(a, 'I').tip[0] + mtFoot(a, 'M').tip[0] - mtFoot(b, 'M').tip[0] - mtFoot(b, 'R').tip[0]) / 2; }
// a toy boot as a depth-sorted item
function mtBootItem(V, ft, key, o = {}) {      // key: 'l' the red boot, 'r' the turquoise one
  const leg = key, col = leg === 'l' ? MT_COL.l : MT_COL.r, dk = leg === 'l' ? '#B0182E' : '#0A8CA0', hi = leg === 'l' ? '#FF9AA6' : '#B8F6FF';
  const P = (p) => fpP(V, p), add = fv.add, mul = fv.mul;
  // the toe points ahead, kept near level while the boot stands
  const f = fv.norm([ft.f[0], Math.max(ft.f[1], -0.45) * 0.8, ft.f[2]]);
  const ank = add(ft.tip, mul(ft.d, -2.1)), top = add(ft.tip, mul(ft.d, -2.9));
  const heel = add(add(ft.tip, mul(ft.d, 0.08)), mul(f, -0.28)), toe = add(add(ft.tip, mul(ft.d, 0.2)), mul(f, 1.75));
  const z = Math.min(P(ft.tip)[3], P(toe)[3]) - 0.4;
  return { z, fn: () => {
    const c = o.c || ctx;
    const A = P(top), B = P(ank), C = P(ft.tip), Hh = P(heel), To = P(toe);
    const dn = [0, -0.42, 0], S0 = P(add(heel, dn)), S1 = P(add(toe, dn));
    fkCap(c, S0, S1, 0.86 * S0[2], 0.74 * S1[2], '#4A2A16');                         // the sole
    // the shaft: open at the top (a flat ellipse across the finger), round at the ankle
    const an = Math.atan2(C[1] - A[1], C[0] - A[0]) - Math.PI / 2, pts = [], ca = Math.cos(an), sa = Math.sin(an);
    for (let i = 0; i < 20; i++) { const q = (i / 20) * Math.PI * 2, ex = 1.16 * A[2] * Math.cos(q), ey = 0.4 * A[2] * Math.sin(q); pts.push([A[0] + ex * ca - ey * sa, A[1] + ex * sa + ey * ca]); pts.push([C[0] + 1.06 * C[2] * Math.cos(q), C[1] + 1.06 * C[2] * Math.sin(q)]); }
    c.fillStyle = col; fkSmooth(c, fkHull(pts)); c.fill();
    fkCap(c, Hh, To, 0.98 * Hh[2], 0.82 * To[2], col);                               // the foot
    c.save(); c.translate(A[0], A[1]); c.rotate(an);
    ellipse(c, 0, 0.1 * A[2], 1.3 * A[2], 0.55 * A[2], MT_CUFF.goldDk); ellipse(c, 0, -0.06 * A[2], 1.3 * A[2], 0.5 * A[2], MT_CUFF.gold); ellipse(c, 0, -0.12 * A[2], 0.98 * A[2], 0.3 * A[2], '#F0B48F');
    c.restore();
    if (c === ctx) paint(() => {
      const g = P(add(toe, [0, 0.42, 0])); ellipse(c, g[0] - 0.1 * g[2], g[1], 0.34 * g[2], 0.2 * g[2], rgba(hi, 0.95));
      const s1 = P(add(ft.tip, mul(ft.d, -2.0))), s2 = P(add(ft.tip, mul(ft.d, -0.5)));
      line(c, s1[0] - 0.5 * s1[2], s1[1], s2[0] - 0.5 * s2[2], s2[1], Math.max(2, 0.2 * s1[2]), rgba(hi, 0.7));
      line(c, B[0] - 0.9 * B[2], B[1] + 0.3 * B[2], B[0] + 0.9 * B[2], B[1] + 0.3 * B[2], Math.max(1.5, 0.16 * B[2]), rgba(dk, 0.55));
    });
  } };
}
// the sleeve: royal blue knit, a gold cuff band and a white one, gold buttons
function mtSleeveItems(c, P2) {
  const items = [], hull = (a, b, grow) => { const P = []; for (let i = 0; i <= 8; i++) for (const q of bwArmRing(lerp(a, b, i / 8), 0)) P.push(P2.pa([q[0] * grow, q[1], q[2] * grow])); return fkHull(P.map((q) => [q[0], q[1]])); };
  const zw = P2.pa([0, -BWK.L * 0.42, 0])[3];
  items.push({ z: zw + 3.4, fn: () => { c.fillStyle = MTPAL.coat; fkSmooth(c, hull(0.2, 1.02, 1.22)); c.fill(); } });
  items.push({ z: zw + 3.3, fn: () => { c.fillStyle = MT_CUFF.white; fkSmooth(c, hull(0.12, 0.2, 1.2)); c.fill(); } });
  items.push({ z: zw + 3.2, fn: () => { c.fillStyle = MT_CUFF.gold; fkSmooth(c, hull(0.2, 0.27, 1.28)); c.fill(); } });
  return items;
}
// draw one hand: M = mtHand(), P2 = tpProj(V, M.X). o: {peg: {..mtPeg's o}, glow (a ring on a leg)}
function mtHandDraw(c, V, M, t, o = {}) {
  const P2 = tpProj(V, M.X), items = bwArmItems(c, P2, {}).concat(mtSleeveItems(c, P2));
  const od = M.od, boots = [], side = M.side;
  // the two boots: leg = which leg it is ('l' red / 'r' turquoise). Swapping in the ring finger (his right hand): each boot moves over by one finger
  if (od <= 0.001) for (const leg of ['l', 'r']) boots.push({ leg, key: leg, ft: mtFoot(M, Object.keys(M.normal).find((k) => M.normal[k] === leg)) });
  else {
    for (const [key, from, to] of [['r', 'M', 'R'], ['l', 'I', 'M']]) boots.push({ leg: key, key, ft: od >= 0.999 ? mtFoot(M, to) : mtBootFlight(M, MT_HOP[key](od), from, to) });
  }
  for (const q of boots) items.push(mtBootItem(V, q.ft, q.key, { c }));
  // the peg head on the knuckles
  if (o.peg) {
    const pw = M.X.toW([1.4, 7.3, -1.55]), q = fpP(V, pw);
    items.push({ z: Math.min(q[3], P2.pa([1.4, 8.6, -1.4])[3]) - 0.6, fn: () => { if (c === ctx) mtPeg(c, q[0], q[1], q[2], t, o.peg); } });
  }
  const keepCol = FK_F.R.col, lit = clamp(o.lit || 0);
  if (lit > 0.01) FK_F.R.col = mixH('#F2B892', '#FFDF5A', lit);
  fkDraw(c, P2.ph, M.G, { noArm: true, items, flat: c !== ctx });
  FK_F.R.col = keepCol;
  if (lit > 0.01 && c === ctx) { const p = P2.ph(M.G.f.R.pts[2]); softDot(gctx, p[0], p[1], 4.2 * p[2], '#FFD447', 0.22 * lit); }
  return { P2, boots };
}

// ---------------------------------------------------------------- the peg head (a wooden bead with a painted face, a shako)
// (x, y) = where it sits on the knuckles, s = px per cm. o: {mood 'stern' | 'strain' | 'shock' | 'happy' | 'love' | 'proud', look [x, y],
// tilt, hat 0..1 (1 = on), bow 0..1, blink, side (which hand: the moustache's colour)}
function mtPeg(c, x, y, s, t, o = {}) {
  const mood = o.mood || 'stern', lk = o.look || [0, 0.2];
  c.save(); c.translate(x, y); c.rotate(o.tilt || 0); c.scale(s, s); c.translate(0, 0.4);
  actor(() => { rrect(c, -0.9, -1.2, 1.8, 1.8, 0.5); c.fillStyle = '#C88A4E'; c.fill(); });
  actor(() => { c.beginPath(); c.arc(0, -2.5, 1.95, 0, 7); c.fillStyle = '#F6C79A'; c.fill(); });
  paint(() => {
    const eo = mood === 'shock' ? 1.45 : (mood === 'strain' ? 0.75 : 1);
    for (const sd of [-1, 1]) {
      const ex = sd * 0.72, ey = -2.75;
      if (mood === 'happy' || mood === 'love') { c.beginPath(); c.arc(ex, ey + 0.15, 0.36, Math.PI * 1.08, Math.PI * 1.92); c.lineWidth = 0.2; c.strokeStyle = '#1A1020'; c.lineCap = 'round'; c.stroke(); }
      else { ellipse(c, ex, ey, 0.42, 0.5 * eo * (1 - 0.9 * (o.blink || 0)), '#FFFFFF'); circle(c, ex + lk[0] * 0.14, ey + lk[1] * 0.14, mood === 'shock' ? 0.17 : 0.24, '#1A1020'); }
      c.save(); c.translate(ex, ey - 0.75 * eo - (mood === 'shock' ? 0.2 : 0)); c.rotate(sd * (mood === 'stern' || mood === 'strain' ? 0.34 : (mood === 'shock' ? -0.25 : -0.1))); rrect(c, -0.5, -0.13, 1.0, 0.26, 0.12); c.fillStyle = '#4A2A16'; c.fill(); c.restore();
      ellipse(c, sd * 1.35, -2.1, 0.36, 0.26, rgba('#FF5A6E', mood === 'love' || mood === 'happy' ? 0.85 : 0.4));
    }
    // the moustache, and a mouth under it
    c.fillStyle = '#4A2A16'; c.beginPath(); c.moveTo(0, -2.05); c.quadraticCurveTo(0.6, -2.3, 1.15, -1.75); c.quadraticCurveTo(1.5, -1.5, 1.45, -2.0); c.quadraticCurveTo(1.35, -1.25, 0.65, -1.4); c.quadraticCurveTo(0.2, -1.5, 0, -1.75); c.quadraticCurveTo(-0.2, -1.5, -0.65, -1.4); c.quadraticCurveTo(-1.35, -1.25, -1.45, -2.0); c.quadraticCurveTo(-1.5, -1.5, -1.15, -1.75); c.quadraticCurveTo(-0.6, -2.3, 0, -2.05); c.fill();
    if (mood === 'shock' || mood === 'strain') { ellipse(c, 0, -1.12, mood === 'shock' ? 0.36 : 0.5, mood === 'shock' ? 0.42 : 0.2, '#5A1522'); }
    else if (mood === 'happy' || mood === 'love') { c.beginPath(); c.arc(0, -1.35, 0.5, 0.1 * Math.PI, 0.9 * Math.PI); c.lineWidth = 0.2; c.strokeStyle = '#5A1522'; c.stroke(); }
  });
  // hair (under the hat): a little tuft
  const hat = o.hat === undefined ? 1 : o.hat;
  if (hat < 0.5) actor(() => { c.beginPath(); c.moveTo(-1.5, -3.6); c.quadraticCurveTo(-1.2, -4.9, -0.2, -4.6); c.quadraticCurveTo(0.2, -5.4, 0.9, -4.5); c.quadraticCurveTo(1.7, -4.5, 1.6, -3.5); c.quadraticCurveTo(0, -4.2, -1.5, -3.6); c.fillStyle = '#7A4A22'; c.fill(); });
  if (hat >= 0.5) mtShako(c, 0, -3.65, 1, 0);
  c.restore();
}
// a shako: a tall black drum hat with a gold plate, a peak and a red plume (units: cm, its brim's middle at (x, y))
function mtShako(c, x, y, s, rot) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  actor(() => { c.beginPath(); c.moveTo(-1.6, 0); c.lineTo(-1.95, -3.0); c.quadraticCurveTo(0, -3.45, 1.95, -3.0); c.lineTo(1.6, 0); c.quadraticCurveTo(0, 0.45, -1.6, 0); c.fillStyle = '#23202E'; c.fill(); });
  actor(() => { c.beginPath(); c.ellipse(0, 0.12, 1.75, 0.42, 0, 0, Math.PI); c.fillStyle = '#12101A'; c.fill(); });
  paint(() => { c.beginPath(); c.moveTo(-1.9, -2.7); c.quadraticCurveTo(0, -3.1, 1.9, -2.7); c.lineWidth = 0.26; c.strokeStyle = MT_COL.gold; c.stroke(); circle(c, 0, -1.4, 0.62, MT_COL.gold); circle(c, 0, -1.4, 0.3, '#E8384F'); c.beginPath(); c.moveTo(-1.6, -0.2); c.quadraticCurveTo(0, 0.3, 1.6, -0.2); c.lineWidth = 0.2; c.strokeStyle = MT_COL.gold; c.stroke(); });
  actor(() => { ellipse(c, 0, -4.0, 0.55, 1.15, '#FF4D5E'); });
  paint(() => ellipse(c, -0.12, -4.15, 0.2, 0.7, '#FF9AA6'));
  c.restore();
}

// ---------------------------------------------------------------- him behind the table
const MT_RU = 0.285;                          // cm per rig unit
function mtHero(V, t, S) {
  const pose = JSON.parse(JSON.stringify(POSES.sit)); pose.lean = 0;
  const oY = (S.heroY === undefined ? -30 : S.heroY) - 34 * MT_RU;
  const q = fpP(V, [S.heroX || 0, oY, MT.heroZ]), z = q[2] * MT_RU, cam = fp2D(q[0], q[1], z);
  const st = { x: 0, y: 0, s: 1, pose, face: S.face, noArms: true, noLegs: true, headRot: S.hrot || 0, headDY: S.hdy || 0, headDX: S.hdx || 0 };
  const r = charLayer(cam, st, t, { pal: MTPAL, ambient: 0.02, post: S.post });
  gctx.save(); gctx.setTransform(1, 0, 0, 1, 0, 0); gctx.globalCompositeOperation = 'destination-out'; gctx.drawImage(layerC, 0, 0, W / 2, H / 2); gctx.restore();
  screenSpace();
  const head = toScreen(cam, r.head[0] + (st.headDX || 0), r.head[1] + (st.headDY || 0));
  if ((S.sweat || 0) > 0.02) { sweatDrop(ctx, head[0] + 92 * z, head[1] - 34 * z, 1.0 * z, S.sweat); sweatDrop(ctx, head[0] - 96 * z, head[1] - 50 * z, 0.8 * z, S.sweat); }
  return { r, st, cam, z, head, shR: toScreen(cam, r.shL[0], r.shL[1]), shL: toScreen(cam, r.shR[0], r.shR[1]) };
}
function mtUpperArms(V, hero, M2) {
  screenSpace();
  const w = 48 * hero.z;
  actor(() => { for (const [sh, M] of [[hero.shR, M2.R], [hero.shL, M2.L]]) { const el = fpP(V, M.X.elbow); line(ctx, sh[0], sh[1], el[0], el[1], w, MTPAL.coat); circle(ctx, el[0], el[1], w * 0.5, MTPAL.coatSh); } });
}
