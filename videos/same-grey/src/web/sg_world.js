// sg_world.js — Which Square Is DARKER: A or B? ♟️ (same-grey, 15 Dec 2026). Loaded after camp.js, pb_world.js and
// td_cast.js, before scenes.js. New here (borrow it):
// - THE TEST CARD: our own checker-shadow board (after Adelson's checker-shadow illusion, MIT 1995, drawn new): a 5 x 5
//   board turned 45 degrees on the camp table, seen from above, a fat green thermos on it whose soft shadow falls over
//   the middle. Square A (a dark check in the light) and square B (a light check in the shadow) are EXACTLY the same
//   grey, sRGB 120 120 120: the light checks are painted 200, the dark ones 120, and the shadow lets through 60 % of the
//   light (200 x 0.6 = 120). The card is drawn AFTER every light, glow, grade and vignette (main.js `post.overlay`), so
//   nothing on screen changes A's or B's pixels: `sgCheckCard()` reads them back and says so in the console.
// - B as a sticker: `sgCard({slide})` lifts B out of its slot and slides it along the board, its outline following the
//   perspective, onto the light check beside A; `slide` 0..1 and back.
// - `sgTable(cam, t, o)`: the camp table seen from the front with the same board, the thermos and the lantern on it.
// - `sgLaptop(...)`: the brain's laptop with a photo editor on it (the board, a lasso round the shadow, a BRIGHTNESS
//   slider); `sgLine(...)`: a clothesline with a white T-shirt in the shadow and a black one under a lantern; `sgMeter`.
// World coords: 1080 x 1920 at zoom 1. Every time comes from a cue (scenes.js); nothing here is timed.
'use strict';

const SG = {
  seam: 1190,                         // split shots: the card above, the world below
  grey: 120, light: 220, shade: 139 / 255,   // A = B = 120; light checks 220; the shadow passes 54.5 % (220 x 139/255 = 120)
  // the board's camera (a ground plane seen from above and in front)
  n: 7,                               // a 7 x 7 board: A sits five checks from B, with all its neighbours lit
  h: 12.6, d: 11.9, cx: 540, cy: 690, F: 1490,
  // the thermos: its base on the ground (X, Z), radius, height; the lantern is behind it, so its shadow runs toward us
  th: { X: 2.12, Z: 1.79, r: 1.7, hgt: 3.2 },   // its foot sits 2.5 checks behind B's centre, so all of B shows
  dir: [0, -1], shadowLen: 4.5, soft: 22,
  A: [1, 5], B: [4, 1], TGT: [2, 5],  // the cells: A, B, and the light check beside A where B's sticker lands
  frame: 0.42,                        // the board's wooden rim, in cells
};
SG.L = Math.hypot(SG.h, SG.d);
let SG_LIT = null, SG_BASE = null, SG_COMP = null, SG_MASK = null, SG_TH = null;

// a ground point (X across, Z away from us, Y up) to the screen
function sgP(X, Z, Y = 0) {
  const vx = X, vy = Y - SG.h, vz = Z + SG.d;
  const zc = (-SG.h * vy + SG.d * vz) / SG.L, yc = (SG.d * vy + SG.h * vz) / SG.L;
  return [SG.cx + SG.F * vx / zc, SG.cy - SG.F * yc / zc, zc];
}
// board-local (lx, ly) in cells, centre (0, 0), turned 45 degrees: to the ground
function sgG(lx, ly) { return [(lx - ly) / Math.SQRT2, (lx + ly) / Math.SQRT2]; }
function sgPL(lx, ly, Y = 0) { const g = sgG(lx, ly); return sgP(g[0], g[1], Y); }
// a cell's four corners on screen (fractional cells allowed, for the sliding sticker)
function sgCellPts(i, j, inset = 0) {
  const h = SG.n / 2, x0 = i - h + inset, x1 = i - h + 1 - inset, y0 = j - h + inset, y1 = j - h + 1 - inset;
  return [sgPL(x0, y0), sgPL(x1, y0), sgPL(x1, y1), sgPL(x0, y1)].map((p) => [p[0], p[1]]);
}
function sgCellC(i, j) { const h = SG.n / 2, p = sgPL(i - h + 0.5, j - h + 0.5); return [p[0], p[1]]; }
function sgPoly(c, P) { c.beginPath(); P.forEach((p, k) => (k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); }
const sgRGB = (v) => `rgb(${v},${v},${v})`;

// the shadow on the ground: the thermos's base swept along the light's direction (a capsule), as a screen polygon
function sgShadowPoly() {
  const { X, Z, r } = SG.th, [dx, dz] = SG.dir, Lh = SG.shadowLen, nx = -dz, nz = dx, P = [];
  const ex = X + dx * Lh, ez = Z + dz * Lh;
  // the far cap round the shadow's end, then the near cap round the thermos's foot
  for (let k = 0; k <= 24; k++) { const a = (k / 24) * Math.PI; P.push([ex + r * (nx * Math.cos(a) + dx * Math.sin(a)), ez + r * (nz * Math.cos(a) + dz * Math.sin(a))]); }
  for (let k = 0; k <= 24; k++) { const a = Math.PI + (k / 24) * Math.PI; P.push([X + r * (nx * Math.cos(a) + dx * Math.sin(a)), Z + r * (nz * Math.cos(a) + dz * Math.sin(a))]); }
  return P.map(([gx, gz]) => { const s = sgP(gx, gz); return [s[0], s[1]]; });
}

// the table (planks, seen from above), the board's rim and its 25 checks, lit
function sgDrawScene(c, mult) {
  const f = (v) => Math.round(v * mult);
  c.setTransform(1, 0, 0, 1, 0, 0);
  // the table top: warm planks running away from us (they converge a little)
  c.fillStyle = `rgb(${f(122)},${f(80)},${f(52)})`; c.fillRect(0, 0, W, SG.seam + 40);
  for (let k = -9; k <= 9; k++) {
    const a = sgP(k * 1.6, 12.6), b = sgP(k * 1.6, -8.4);
    c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineWidth = 5; c.strokeStyle = `rgba(${f(48)},${f(28)},${f(16)},0.75)`; c.stroke();
  }
  const r = mulberry32(77);
  for (let k = 0; k < 40; k++) {
    const gx = -11 + r() * 22, gz = -7 + r() * 18, p = sgP(gx, gz), q = sgP(gx, gz + 1.1 + 1.4 * r());
    c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.lineWidth = 2; c.strokeStyle = `rgba(${f(70)},${f(42)},${f(24)},0.45)`; c.stroke();
  }
  // the board's wooden rim
  const e = SG.n / 2 + SG.frame;
  const rim = [sgPL(-e, -e), sgPL(e, -e), sgPL(e, e), sgPL(-e, e)].map((p) => [p[0], p[1]]);
  // its thickness: the two front faces
  const dn = (p) => [p[0], p[1] + 16];
  sgPoly(c, [rim[0], rim[1], dn(rim[1]), dn(rim[0])]); c.fillStyle = `rgb(${f(60)},${f(36)},${f(22)})`; c.fill();
  sgPoly(c, [rim[3], rim[0], dn(rim[0]), dn(rim[3])]); c.fillStyle = `rgb(${f(74)},${f(44)},${f(26)})`; c.fill();
  sgPoly(c, rim); c.fillStyle = `rgb(${f(92)},${f(56)},${f(34)})`; c.fill();
  // the checks
  for (let i = 0; i < SG.n; i++) for (let j = 0; j < SG.n; j++) {
    sgPoly(c, sgCellPts(i, j));
    c.fillStyle = sgRGB(f((i + j) % 2 === 0 ? SG.grey : SG.light)); c.fill();
  }
}
function sgThermos(c) {
  const { X, Z, r, hgt } = SG.th, N = 48;
  const ring = (Y, rr = r) => [...Array(N)].map((_, k) => { const a = (k / N) * Math.PI * 2; const p = sgP(X + Math.cos(a) * rr, Z + Math.sin(a) * rr, Y); return [p[0], p[1]]; });
  const bot = ring(0), top = ring(hgt), capB = ring(hgt, r * 0.8), capT = ring(hgt + 0.5, r * 0.8);
  const hull = (A, B) => {   // the side: left- and right-most points of both rings
    const all = A.concat(B), lx = all.reduce((m, p) => (p[0] < m[0] ? p : m)), rx = all.reduce((m, p) => (p[0] > m[0] ? p : m));
    return [lx, rx];
  };
  const body = (A, B, col0, col1, col2) => {
    const [l, rr] = hull(A, B);
    const xs = A.map((p) => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs);
    const g = c.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, col0); g.addColorStop(0.55, col1); g.addColorStop(0.92, col2); g.addColorStop(1, col1);
    // the side's outline: the bottom ring's front half, then the top ring's front half back
    const front = (R) => R.filter((p, k) => { const a = (k / N) * Math.PI * 2; return Math.sin(a) < 0.02; });
    const fb = front(A).sort((p, q) => p[0] - q[0]), ft = front(B).sort((p, q) => q[0] - p[0]);
    c.beginPath(); fb.forEach((p, k) => (k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); ft.forEach((p) => c.lineTo(p[0], p[1])); c.closePath();
    c.fillStyle = g; c.fill();
    return [l, rr];
  };
  // a soft dark ring where it stands (it never reaches B)
  c.save(); c.filter = 'blur(6px)'; sgPoly(c, ring(0, r * 1.06)); c.fillStyle = 'rgba(10,8,6,0.55)'; c.fill(); c.restore();
  body(bot, top, '#0E4A2A', '#1E8A4C', '#7BE3A0');
  // a white band and the brand-free label
  const band0 = ring(hgt * 0.42), band1 = ring(hgt * 0.62);
  body(band0, band1, '#A9B4AE', '#E9F1EC', '#FFFFFF');
  sgPoly(c, top); c.fillStyle = '#2FAE62'; c.fill();
  // the cup-cap
  body(capB, capT, '#1A1E24', '#3A424C', '#8A96A4');
  sgPoly(c, capT); c.fillStyle = '#4A535E'; c.fill();
  // its handle on the left
  const h0 = sgP(X - r * 0.98, Z - 0.15, hgt * 0.78), h1 = sgP(X - r * 1.38, Z - 0.15, hgt * 0.62), h2 = sgP(X - r * 0.98, Z - 0.15, hgt * 0.3);
  c.beginPath(); c.moveTo(h0[0], h0[1]); c.quadraticCurveTo(h1[0] - 26, (h0[1] + h2[1]) / 2, h2[0], h2[1]); c.lineWidth = 16; c.strokeStyle = '#123A24'; c.lineCap = 'round'; c.stroke();
  c.lineWidth = 8; c.strokeStyle = '#2B7A48'; c.stroke();
}
function sgInitCard() {
  SG_LIT = mkCanvas(W, H); sgDrawScene(SG_LIT.getContext('2d'), 1);
  const shade = mkCanvas(W, H); sgDrawScene(shade.getContext('2d'), SG.shade);
  SG_MASK = mkCanvas(W, H);
  const m = SG_MASK.getContext('2d');
  m.filter = `blur(${SG.soft}px)`; sgPoly(m, sgShadowPoly()); m.fillStyle = '#000'; m.fill(); m.filter = 'none';
  // the shadow: the shaded scene, only where the mask is
  const sm = mkCanvas(W, H), sx = sm.getContext('2d');
  sx.drawImage(shade, 0, 0); sx.globalCompositeOperation = 'destination-in'; sx.drawImage(SG_MASK, 0, 0); sx.globalCompositeOperation = 'source-over';
  SG_BASE = mkCanvas(W, H);
  const b = SG_BASE.getContext('2d');
  b.drawImage(SG_LIT, 0, 0); b.drawImage(sm, 0, 0);
  // A and B: one flat grey, set again exactly (both already are: A is lit dark paint, B is shaded light paint)
  for (const [i, j] of [SG.A, SG.B]) { sgPoly(b, sgCellPts(i, j, 0.004)); b.fillStyle = sgRGB(SG.grey); b.fill(); }
  // the thermos on its own layer, drawn last, so B's empty slot never cuts into it
  SG_TH = mkCanvas(W, H); sgThermos(SG_TH.getContext('2d'));
  b.drawImage(SG_TH, 0, 0);
  SG_COMP = mkCanvas(W, H);
}
// the mask's darkness at a point (0 lit .. 1 full shadow), to check the geometry once
function sgMaskAt(x, y) { return SG_MASK.getContext('2d').getImageData(Math.round(x), Math.round(y), 1, 1).data[3] / 255; }

// the sticker's corners at slide u (0 = in B's slot, 1 = on the light check beside A): it slides along the board,
// so its outline follows the perspective; a lift raises it off the board a little (its shadow drops away)
function sgStickerPts(u) {
  const [i0, j0] = SG.B, [i1, j1] = SG.TGT, e = E.inOutCubic(clamp(u));
  // the path goes round the thermos's foot: out toward us first, then across and up to A
  const i = lerp(i0, i1, e) - 0.35 * Math.sin(Math.PI * e), j = lerp(j0, j1, e);
  return sgCellPts(i, j);
}
// the card for this frame. o: {slide 0..1, lift 0..1 (the sticker's raised look), hole 0..1}
function sgCard(o = {}) {
  const x = SG_COMP.getContext('2d');
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.filter = 'none'; x.globalCompositeOperation = 'source-over';
  x.drawImage(SG_BASE, 0, 0);
  const lift = clamp(o.lift || 0), u = clamp(o.slide || 0);
  if (lift > 0.001) {
    // B's empty slot: a dark recess
    const P = sgCellPts(SG.B[0], SG.B[1]);
    sgPoly(x, P); x.fillStyle = '#3A2414'; x.fill();
    x.save(); sgPoly(x, P); x.clip(); x.lineWidth = 14; x.strokeStyle = 'rgba(0,0,0,0.6)'; x.filter = 'blur(5px)'; sgPoly(x, P); x.stroke(); x.restore();
    // the sticker: a drop shadow below it, then the flat grey on top (its pixels stay 120)
    const S = sgStickerPts(u);
    x.save(); x.shadowColor = `rgba(0,0,0,${0.55 * lift})`; x.shadowBlur = 22 * lift; x.shadowOffsetX = 8 * lift; x.shadowOffsetY = 16 * lift;
    sgPoly(x, S); x.fillStyle = sgRGB(SG.grey); x.fill(); x.restore();
    sgPoly(x, S); x.fillStyle = sgRGB(SG.grey); x.fill();
    // a thin white edge so it reads as a cut-out (outside the grey, never on it)
    x.save(); sgPoly(x, S); x.lineWidth = 5; x.strokeStyle = `rgba(255,255,255,${0.85 * lift})`; x.lineJoin = 'round';
    // stroke only outside: clip to the inverse of the sticker
    x.beginPath(); x.rect(0, 0, W, H); S.slice().reverse().forEach((p, k) => (k ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.closePath(); x.clip('evenodd');
    sgPoly(x, S); x.stroke(); x.restore();
    x.drawImage(SG_TH, 0, 0);
  }
  return SG_COMP;
}
// the sticker's centre on screen at slide u
function sgStickerC(u) { const P = sgStickerPts(u); return [P.reduce((s, p) => s + p[0], 0) / 4, P.reduce((s, p) => s + p[1], 0) / 4]; }

// put the card on screen, above the seam (or the whole frame), with nothing on top of it but what the caller draws
function sgPutCard(img, split = true) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  const h = split ? SG.seam : H;
  ctx.drawImage(img, 0, 0, W, h, 0, 0, W, h);
  ctx.restore();
}
// the seam: the table's front edge, a strip of bulbs (the camp's string lights), so the first half second moves
function sgRail(t) {
  const c = ctx, y = SG.seam;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = '#2A170C'; c.fillRect(0, y - 6, W, 44);
  c.fillStyle = '#6A4428'; c.fillRect(0, y - 6, W, 8);
  c.fillStyle = '#4A2C18'; c.fillRect(0, y + 30, W, 6);
  const n = 16;
  for (let i = 0; i < n; i++) {
    const px = 34 + i * (W - 68) / (n - 1), on = 0.5 + 0.5 * Math.sin(t * loopW(9) - i * 0.9);
    const col = ['#FFD98A', '#FF9A6E', '#9FE8FF', '#FFC0D8'][i % 4];
    circle(c, px, y + 16, 9, mixH('#5A3A20', col, 0.45 + 0.55 * on));
    circle(c, px - 2.5, y + 13, 3, rgba('#FFFFFF', 0.5 * on));
  }
  c.restore();
}
// a letter badge (A or B) with its pointer to the square (screen space, drawn over the card)
function sgBadge(txt, x, y, tx, ty, col, k = 1, s = 1) {
  if (k <= 0.01) return;
  const c = ctx, p = E.outBack(clamp(k), 2) * s;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  c.lineCap = 'round';
  c.beginPath(); c.moveTo(x, y); c.lineTo(lerp(x, tx, clamp(k)), lerp(y, ty, clamp(k))); c.lineWidth = 9; c.strokeStyle = '#14101E'; c.stroke();
  c.lineWidth = 4.5; c.strokeStyle = col; c.stroke();
  circle(c, tx, ty, 7 * clamp(k), '#14101E'); circle(c, tx, ty, 4.2 * clamp(k), col);
  c.translate(x, y); c.scale(p, p);
  circle(c, 3, 6, 50, 'rgba(10,8,20,0.45)');
  circle(c, 0, 0, 50, '#14101E'); circle(c, 0, 0, 44, col); circle(c, 0, 0, 36, '#FFFFFF');
  c.font = '900 56px Montserrat'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#14101E'; c.fillText(txt, 0, 3);
  c.restore();
}
// a letter printed on a square (screen space, over the card), as on the original: white with a dark edge
function sgLetter(txt, x, y, k = 1, s = 1) {
  if (k <= 0.01) return;
  const c = ctx;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.translate(x, y); c.scale(s, s * 0.82);
  c.font = '900 50px Montserrat'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.globalAlpha = clamp(k); c.lineJoin = 'round';
  c.lineWidth = 8; c.strokeStyle = '#14101E'; c.strokeText(txt, 0, 4);
  c.fillStyle = '#FFFFFF'; c.fillText(txt, 0, 4);
  c.restore();
}
// a pill label drawn straight on the frame (screen space; over the card it never touches A or B)
function sgPill(txt, x, y, col, k = 1, size = 52, tilt = -0.04, fg = '#141028') {
  if (k <= 0.01) return;
  const c = ctx, s = E.outBack(clamp(k), 2);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.translate(x, y); c.rotate(tilt); c.scale(s, s);
  c.font = `900 ${size}px Montserrat`; c.textAlign = 'center'; c.textBaseline = 'middle';
  const w = c.measureText(txt).width + size * 0.9, h = size * 1.45;
  rrect(c, -w / 2 + 5, -h / 2 + 7, w, h, h / 2); c.fillStyle = 'rgba(10,8,30,0.45)'; c.fill();
  rrect(c, -w / 2, -h / 2, w, h, h / 2); c.fillStyle = col; c.fill();
  c.lineWidth = 5; c.strokeStyle = '#141028'; c.stroke();
  c.fillStyle = fg; c.fillText(txt, 0, 3);
  c.restore();
}
// a stamp (screen space): a rotated box with big words, it thumps in (k 0..1)
function sgStamp(txt, x, y, col, k, size = 84, rot = -0.12) {
  if (k <= 0.01) return;
  const c = ctx, s = lerp(1.6, 1, E.outCubic(clamp(k * 1.4))), a = clamp(k * 3);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.globalAlpha = a;
  c.font = `900 ${size}px Montserrat`; c.textAlign = 'center'; c.textBaseline = 'middle';
  const w = c.measureText(txt).width + size * 0.7, h = size * 1.35;
  rrect(c, -w / 2, -h / 2, w, h, 16); c.fillStyle = 'rgba(12,10,24,0.82)'; c.fill();
  c.lineWidth = 9; c.strokeStyle = col; c.stroke();
  c.fillStyle = col; c.fillText(txt, 0, 4);
  c.restore();
}
// the card's own check: read A's and B's pixels back from the finished frame (console, once per call)
function sgCheckCard(label) {
  const read = (i, j) => { const q = sgCellC(i, j); const d = ctx.getImageData(Math.round(q[0]) - 3, Math.round(q[1]) - 3, 7, 7).data; let s = [0, 0, 0]; for (let k = 0; k < d.length; k += 4) { s[0] += d[k]; s[1] += d[k + 1]; s[2] += d[k + 2]; } return s.map((v) => Math.round(v / (d.length / 4))); };
  const a = read(SG.A[0], SG.A[1]), b = read(SG.B[0], SG.B[1]);
  console.log(`sgCheckCard ${label}: A ${a.join(',')} B ${b.join(',')} mask A ${sgMaskAt(...sgCellC(...SG.A)).toFixed(3)} B ${sgMaskAt(...sgCellC(...SG.B)).toFixed(3)}`);
  return [a, b];
}

// ---------------------------------------------------------------- the camp table seen from the front (the world below the seam)
// the board lies flat on the table, seen almost edge-on: a thin diamond of checks; the thermos stands on it; the lantern
// sits behind on the right (it is the light that casts the thermos's shadow). o: {x, y, s (scale)}
function sgTableProps(c, t, o = {}) {
  const x = o.x || 560, y = o.y || 1330, s = o.s || 1;
  c.save(); c.translate(x, y); c.scale(s, s);
  // the board: a flat diamond (front corner at y 40, back at -34)
  const pts = (fx, fz) => [fx * 300 - fz * 300 * 0.0, fz * -36 + fx * 0];
  const P = (lx, ly) => { const gx = (lx - ly) / Math.SQRT2, gz = (lx + ly) / Math.SQRT2; return [gx * 62, -gz * 9 + 4]; };
  const hn = SG.n / 2, e = hn + SG.frame;
  ellipse(c, 0, 14, 260, 30, 'rgba(20,10,4,0.45)');
  c.save(); c.scale(5 / SG.n, 5 / SG.n);
  sgPoly(c, [P(-e, -e), P(e, -e), P(e, e), P(-e, e)]); c.fillStyle = '#5C3820'; c.fill();
  for (let i = 0; i < SG.n; i++) for (let j = 0; j < SG.n; j++) {
    sgPoly(c, [P(i - hn, j - hn), P(i - hn + 1, j - hn), P(i - hn + 1, j - hn + 1), P(i - hn, j - hn + 1)]);
    c.fillStyle = (i + j) % 2 === 0 ? '#5E5E66' : '#B9B9C2'; c.fill();
  }
  c.restore();
  // the thermos (on the board's right)
  const tx = 236, ty = -10; c.save(); c.translate(tx, ty); c.scale(0.78, 0.78); c.translate(-tx, -ty);
  const g = c.createLinearGradient(tx - 52, 0, tx + 52, 0); g.addColorStop(0, '#0E4A2A'); g.addColorStop(0.5, '#1E8A4C'); g.addColorStop(0.9, '#7BE3A0'); g.addColorStop(1, '#1E8A4C');
  rrect(c, tx - 52, ty - 190, 104, 194, 20); c.fillStyle = g; c.fill();
  c.fillStyle = '#E9F1EC'; c.fillRect(tx - 52, ty - 118, 104, 34);
  rrect(c, tx - 42, ty - 236, 84, 52, 12); c.fillStyle = '#3A424C'; c.fill();
  ellipse(c, tx, ty - 236, 42, 9, '#4A535E');
  c.beginPath(); c.moveTo(tx - 52, ty - 150); c.quadraticCurveTo(tx - 96, ty - 110, tx - 52, ty - 66); c.lineWidth = 14; c.strokeStyle = '#123A24'; c.lineCap = 'round'; c.stroke();
  c.restore();
  c.restore();
}

// ---------------------------------------------------------------- the brain's laptop and its photo editor
// screen-space: a laptop at (x, y) (the hinge's middle), scale s; o: {lid 0..1 (1 open), sel 0..1 (the lasso round the
// shadow), bright 0..1 (the BRIGHTNESS slider; B on the screen gets lighter with it), t}
function sgLaptop(c, x, y, s, o = {}) {
  const lid = clamp(o.lid === undefined ? 1 : o.lid), t = o.t || 0;
  c.save(); c.translate(x, y); c.scale(s, s);
  // the base (keyboard), seen from the front and above
  c.beginPath(); c.moveTo(-300, 0); c.lineTo(300, 0); c.lineTo(350, 90); c.lineTo(-350, 90); c.closePath(); c.fillStyle = '#B8C0CC'; c.fill();
  c.beginPath(); c.moveTo(-350, 90); c.lineTo(350, 90); c.lineTo(350, 104); c.lineTo(-350, 104); c.closePath(); c.fillStyle = '#7C8594'; c.fill();
  for (let r = 0; r < 3; r++) for (let k = 0; k < 11; k++) { const kx = -250 + k * 50 + r * 6, ky = 14 + r * 22; rrect(c, kx, ky, 40, 16, 4); c.fillStyle = '#5A6272'; c.fill(); }
  rrect(c, -70, 70, 140, 14, 5); c.fillStyle = '#9AA2B0'; c.fill();
  // the lid: it closes by squashing toward the hinge
  if (lid > 0.02) {
    const hgt = 400 * lid;
    c.save(); c.translate(0, 0); c.scale(1, lid);
    rrect(c, -300, -400, 600, 400, 18); c.fillStyle = '#2A3140'; c.fill();
    rrect(c, -282, -384, 564, 368, 8); c.fillStyle = '#10141E'; c.fill();
    // the editor: a dark app, a top bar, the photo, a side panel with the slider
    c.fillStyle = '#1C2230'; c.fillRect(-282, -384, 564, 34);
    for (const [k, col] of [[0, '#FF5F57'], [1, '#FEBC2E'], [2, '#28C840']]) circle(c, -262 + k * 20, -367, 6, col);
    c.font = '800 20px Montserrat'; c.fillStyle = '#C9D2E4'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('BRAIN EDITOR', -186, -366);
    // the photo: the card, small (its own copy, so B can be edited on it)
    const px = -270, py = -340, pw = 360, ph = 300;
    c.save(); rrect(c, px, py, pw, ph, 6); c.clip();
    c.drawImage(SG_BASE, 60, 360, 960, 800, px, py, pw, ph);
    const map = (q) => [px + (q[0] - 60) * pw / 960, py + (q[1] - 360) * ph / 800];
    const br = clamp(o.bright || 0);
    if (br > 0.001) {   // the brain's version: the shadow brightened (only on its screen, never on the real card)
      c.save(); sgPoly(c, sgShadowPoly().map(map)); c.clip();
      c.globalCompositeOperation = 'screen'; c.fillStyle = `rgba(255,236,190,${0.38 * br})`; c.fillRect(px, py, pw, ph);
      c.restore();
    }
    const sel = clamp(o.sel || 0);
    if (sel > 0.01) {   // marching ants round the shadow
      const P = sgShadowPoly().map(map), n = Math.max(2, Math.floor(P.length * sel));
      c.beginPath(); for (let k = 0; k < n; k++) (k ? c.lineTo(P[k][0], P[k][1]) : c.moveTo(P[k][0], P[k][1])); if (sel > 0.99) c.closePath();
      c.lineWidth = 3; c.setLineDash([9, 7]); c.lineDashOffset = -t * 40; c.strokeStyle = '#FFFFFF'; c.stroke();
      c.lineDashOffset = -t * 40 + 8; c.strokeStyle = '#141420'; c.stroke(); c.setLineDash([]);
    }
    c.restore();
    // the side panel: a sun icon and the BRIGHTNESS slider
    const sx0 = 112, sw = 152;
    c.fillStyle = '#1A2030'; c.fillRect(sx0 - 10, -340, sw + 20, 300);
    c.font = '900 19px Montserrat'; c.fillStyle = '#FFD447'; c.textAlign = 'center'; c.fillText('BRIGHTNESS', sx0 + sw / 2, -312);
    sunIcon(sx0 + sw / 2, -260, 22, t);
    const v = 0.3 + 0.62 * br, ty0 = -200;
    rrect(c, sx0, ty0 - 10, sw, 20, 10); c.fillStyle = '#3A4258'; c.fill();
    rrect(c, sx0, ty0 - 10, sw * v, 20, 10); c.fillStyle = '#FFD447'; c.fill();
    circle(c, sx0 + sw * v, ty0, 22, '#FFFFFF'); circle(c, sx0 + sw * v, ty0, 13, '#FFD447');
    // a big arrow up while it slides (no number: a phone can't read it)
    if (br > 0.02 && br < 0.98) { c.fillStyle = '#FFD447'; c.beginPath(); c.moveTo(sx0 + sw / 2, -175); c.lineTo(sx0 + sw / 2 - 26, -130); c.lineTo(sx0 + sw / 2 + 26, -130); c.closePath(); c.fill(); }
    c.restore();
  }
  c.restore();
}

// ---------------------------------------------------------------- the clothesline: two T-shirts, one in shadow, one under a lantern
// a T-shirt at (x, y) (its collar), scale s; col: body, sh: its shade
function sgTee(c, x, y, s, col, sh, sw = 0) {
  c.save(); c.translate(x, y); c.rotate(sw); c.scale(s, s);
  c.beginPath();
  c.moveTo(-60, 0); c.lineTo(-150, 40); c.lineTo(-118, 120); c.lineTo(-86, 106); c.lineTo(-90, 330); c.lineTo(90, 330);
  c.lineTo(86, 106); c.lineTo(118, 120); c.lineTo(150, 40); c.lineTo(60, 0); c.quadraticCurveTo(0, 46, -60, 0); c.closePath();
  c.fillStyle = col; c.fill();
  c.save(); c.clip();
  c.fillStyle = sh; c.beginPath(); c.moveTo(20, 40); c.quadraticCurveTo(60, 200, 40, 330); c.lineTo(100, 330); c.lineTo(100, 0); c.closePath(); c.globalAlpha = 0.5; c.fill();
  c.restore();
  // two pegs
  for (const px of [-56, 56]) { rrect(c, px - 8, -22, 16, 40, 4); c.fillStyle = '#C89A5A'; c.fill(); }
  c.restore();
}
// a light meter dial (screen space): needle 0..1, label
function sgMeter(c, x, y, s, needle, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rrect(c, -150, -120, 300, 230, 26); c.fillStyle = '#20242E'; c.fill();
  rrect(c, -138, -108, 276, 160, 18); c.fillStyle = '#F4EFE2'; c.fill();
  c.beginPath(); c.arc(0, 40, 110, Math.PI * 1.15, Math.PI * 1.85); c.lineWidth = 16; c.strokeStyle = '#D9D2C0'; c.stroke();
  c.beginPath(); c.arc(0, 40, 110, Math.PI * 1.15, Math.PI * 1.5); c.lineWidth = 16; c.strokeStyle = '#6A7BA6'; c.stroke();
  c.beginPath(); c.arc(0, 40, 110, Math.PI * 1.5, Math.PI * 1.85); c.lineWidth = 16; c.strokeStyle = '#FFC24A'; c.stroke();
  const a = Math.PI * (1.18 + 0.64 * clamp(needle)) + 0.02 * Math.sin(t * 30);
  line(c, 0, 40, Math.cos(a) * 112, 40 + Math.sin(a) * 112, 6, '#E8343C');
  circle(c, 0, 40, 12, '#20242E');
  c.font = '900 30px Montserrat'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#F4EFE2'; c.fillText('LIGHT', 0, 84);
  c.restore();
}
// the brain's eyedropper (screen space): its tip at (x, y); k pops a ring at the tip (it samples)
function sgEyedropper(x, y, s, k, col) {
  const c = ctx;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.translate(x, y); c.scale(s, s); c.rotate(-0.75);
  // a glass pipette: a clear tube (filled with what it sampled), a narrow tip, a squeeze bulb
  rrect(c, -14, -150, 28, 112, 12); c.fillStyle = 'rgba(225,240,255,0.55)'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#14101E'; c.stroke();
  if (col) { rrect(c, -10, -92, 20, 52, 8); c.fillStyle = `rgb(${col[0]},${col[1]},${col[2]})`; c.fill(); }
  line(c, -6, -140, -6, -60, 3, 'rgba(255,255,255,0.8)');
  c.beginPath(); c.moveTo(-8, -38); c.lineTo(-2, 0); c.lineTo(2, 0); c.lineTo(8, -38); c.closePath(); c.fillStyle = 'rgba(225,240,255,0.75)'; c.fill(); c.lineWidth = 3; c.stroke();
  c.beginPath(); c.ellipse(0, -178, 22, 30, 0, 0, Math.PI * 2); c.fillStyle = '#FF93B0'; c.fill(); c.lineWidth = 4; c.stroke();
  rrect(c, -18, -156, 36, 10, 4); c.fillStyle = '#14101E'; c.fill();
  c.restore();
  if (k > 0.01 && k < 0.999) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.beginPath(); c.arc(x, y, 10 + 40 * clamp(k), 0, 7); c.lineWidth = 5; c.strokeStyle = rgba('#FFFFFF', 1 - clamp(k)); c.stroke(); c.restore(); }
}
// a colour chip (screen space): the sampled colour, big, with its name under it
function sgChip(x, y, s, col, name) {
  if (s <= 0.01) return;
  const c = ctx;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.translate(x, y); c.scale(s, s);
  rrect(c, -118, -96, 236, 236, 26); c.fillStyle = 'rgba(10,8,20,0.5)'; c.fill();
  rrect(c, -124, -104, 248, 232, 24); c.fillStyle = '#F4F1EA'; c.fill(); c.lineWidth = 6; c.strokeStyle = '#14101E'; c.stroke();
  rrect(c, -104, -86, 208, 150, 14); c.fillStyle = `rgb(${col[0]},${col[1]},${col[2]})`; c.fill();
  c.font = '900 44px Montserrat'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#14101E'; c.fillText(name, 0, 98);
  c.restore();
}
function initSG() { sgInitCard(); }
