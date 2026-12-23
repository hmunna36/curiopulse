// uf_face.js: This Face Looks FINE. Now Flip Your Phone (24 Dec 2026): the hiker's face close up, with real eyelids, irises, lips and
// teeth, so that an eye or a mouth has a right way up (the rig's round dot eyes have none). Head units, as the rig's: the head is about
// 128 wide, the eyes near y -4, the chin at y 79. Reserved prefix: uf / UF.
//   ufHead(c, o)      ears, skull, hair, face; o.hat = a Santa hat (o.swing -1..1 bends its tip, o.hatUp px lifts it off)
//   o.fe / o.fm       how far each eye / the mouth is turned round in its own place: 0 = right, 1 = half a turn (the illusion)
//   o.dial            0..1: the dashed cuts they turn in; o.blink, o.lookX, o.lookY, o.browY, o.browTilt, o.mo (mouth open 0..1), o.open
//   ufSanta(c, t, o)  him in a Santa suit from the chest up, arms by elbow and hand (o.aL, o.aR = [ex, ey, hx, hy, hand])
// All of it is drawn the right way up round the middle of his head; the scene turns the whole man.
'use strict';
const UFP = {
  skin: '#F2B892', skinSh: '#CF8663', skinDk: '#B56A48', skinHi: '#FFDCC4', hair: '#2A1B14', hairHi: '#5A4030', brow: '#2E1C14',
  iris: '#8A5426', irisHi: '#D2924A', irisDk: '#3E200E', pupil: '#120A10', lash: '#2A1510',
  lip: '#CF7466', lipDk: '#A34B42', lipHi: '#EFA595', mouth: '#4A0F1C', tongue: '#E0616C',
  red: '#E01F31', redDk: '#A81322', fur: '#FFFFFF', furSh: '#D5DCF2', belt: '#241A22',
};
const UF_EYE = [26, -3], UF_MOUTH = [0, 43];

function ufHeadPath(c, j = 0) {
  const q = 13 * j;
  c.beginPath(); c.moveTo(0, -73);
  c.bezierCurveTo(37, -73, 63, -49, 63.5, -8); c.bezierCurveTo(64, 20, 58, 46, 41, 62 + q); c.bezierCurveTo(29, 74 + q, 14, 79 + q, 0, 79 + q);
  c.bezierCurveTo(-14, 79 + q, -29, 74 + q, -41, 62 + q); c.bezierCurveTo(-58, 46, -64, 20, -63.5, -8); c.bezierCurveTo(-63, -49, -37, -73, 0, -73); c.closePath();
}
// one eye round its own centre; s = -1 screen-left, 1 screen-right (its outer corner points to s)
function ufEye(c, s, o) {
  const bl = clamp(o.blink || 0), op = (o.open === undefined ? 1 : o.open) * (1 - bl), lx = (o.lookX || 0) * 5.4 * s, ly = (o.lookY || 0) * 4.2;
  c.save(); c.scale(s * 1.04, 1.04);
  const up = -17 * op + 6 * (1 - op), lo = 10.6;
  c.beginPath(); c.moveTo(-18, 2); c.bezierCurveTo(-13, -22, 10, -25, 20, -5); c.lineTo(18, 0); c.bezierCurveTo(11, up * 1.18, -10, up * 1.14, -17, 3); c.closePath(); c.fillStyle = rgba(UFP.skinDk, 0.5); c.fill();   // the lid
  if (bl > 0.12) { c.beginPath(); c.moveTo(-17, 3); c.bezierCurveTo(-10, -19.4, 11, -20, 18, 0); c.bezierCurveTo(12, lo * 1.16, -8, lo * 1.26, -17, 3); c.closePath(); c.fillStyle = '#E3A27C'; c.fill(); }   // a lid coming down over the eye
  const eye = () => { c.beginPath(); c.moveTo(-17, 3); c.bezierCurveTo(-10, up * 1.14, 11, up * 1.18, 18, 0); c.bezierCurveTo(12, lo * 1.16, -8, lo * 1.26, -17, 3); c.closePath(); };
  if (op > 0.07) {
    eye(); c.fillStyle = '#FFFFFF'; c.fill(); c.save(); eye(); c.clip();
    const ix = lx, iy = -2.4 + ly, R = 11.2, g = c.createRadialGradient(ix, iy + 4, 1, ix, iy, R);
    g.addColorStop(0, UFP.irisHi); g.addColorStop(0.6, UFP.iris); g.addColorStop(1, UFP.irisDk);
    c.fillStyle = g; c.beginPath(); c.arc(ix, iy, R, 0, Math.PI * 2); c.fill(); c.lineWidth = 1.4; c.strokeStyle = 'rgba(30,14,8,0.9)'; c.stroke();
    circle(c, ix, iy, 5.8, UFP.pupil); circle(c, ix - 3.8 * s, iy - 4.4, 3.4, '#FFFFFF'); circle(c, ix + 3.6 * s, iy + 4, 1.6, 'rgba(255,255,255,0.85)');
    const sh = c.createLinearGradient(0, up - 1, 0, up + 11); sh.addColorStop(0, 'rgba(60,30,70,0.5)'); sh.addColorStop(1, 'rgba(60,30,70,0)'); c.fillStyle = sh; c.fillRect(-20, -26, 42, 40);
    circle(c, -15.2, 2.8, 2.4, '#E9A69C'); c.restore();
  }
  c.beginPath(); c.moveTo(18, 0); c.bezierCurveTo(12, lo * 1.16, -8, lo * 1.26, -17, 3); c.lineWidth = 1.7; c.lineCap = 'round'; c.strokeStyle = 'rgba(140,74,54,0.9)'; c.stroke();   // lower lid
  c.beginPath(); c.moveTo(-17.6, 3.6); c.bezierCurveTo(-10, up * 1.14, 11, up * 1.18, 18, 0); c.lineTo(21.4, -3.4);      // upper lashes: one line that grows toward the outer corner
  c.bezierCurveTo(12, up * 1.18 - 5.4, -10, up * 1.14 - 3.6, -17.6, 3.6); c.closePath(); c.fillStyle = UFP.lash; c.fill();
  c.beginPath(); c.moveTo(-15, -5); c.bezierCurveTo(-9, -23.5, 9, -26, 20, -9); c.lineWidth = 1.8; c.strokeStyle = 'rgba(150,80,56,0.8)'; c.stroke();
  c.restore();
}
function ufBrow(c, s, o) {
  c.save(); c.scale(s, 1); c.translate(1, -30 - 7 * (o.browY || 0)); c.rotate(-0.12 * (o.browTilt || 0));
  c.beginPath(); c.moveTo(-17, 1); c.bezierCurveTo(-10, -7.5, 8, -9.5, 21.5, -0.5); c.bezierCurveTo(23, 1.5, 21, 3.4, 18.5, 3); c.bezierCurveTo(8, -0.8, -5, 1, -15.5, 8.4); c.bezierCurveTo(-19, 8.4, -19.5, 3.4, -17, 1); c.closePath(); c.fillStyle = UFP.brow; c.fill();
  c.restore();
}
// the mouth round its own centre: a wide open smile, upper teeth
function ufMouth(c, o) {
  const m = o.mo === undefined ? 1 : o.mo, bot = 7 + 17 * m;
  const hole = () => { c.beginPath(); c.moveTo(-29, -7); c.bezierCurveTo(-15, 0.5, 15, 0.5, 29, -7); c.bezierCurveTo(22, bot + 3, -22, bot + 3, -29, -7); c.closePath(); };
  c.save(); if (o.mw) c.scale(o.mw, 1);
  c.beginPath(); c.moveTo(-33, -8.8); c.bezierCurveTo(-20, -7.6, -9, -7, -5, -6); c.quadraticCurveTo(0, -4.2, 5, -6); c.bezierCurveTo(9, -7, 20, -7.6, 33, -8.8);
  c.bezierCurveTo(25, bot + 10.5, -25, bot + 10.5, -33, -8.8); c.closePath(); c.fillStyle = UFP.lip; c.fill();
  c.beginPath(); c.moveTo(-13, bot + 2.4); c.quadraticCurveTo(0, bot + 5.4, 13, bot + 2.4); c.lineWidth = 2; c.lineCap = 'round'; c.strokeStyle = rgba(UFP.lipHi, 0.8); c.stroke();
  hole(); c.fillStyle = UFP.mouth; c.fill(); c.save(); hole(); c.clip();
  ellipse(c, 0, bot + 1.5, 16, 8.5, UFP.tongue);
  c.beginPath(); c.moveTo(-30, -10); c.lineTo(30, -10); c.lineTo(28, -2); c.bezierCurveTo(15, 9.5, -15, 9.5, -28, -2); c.closePath(); c.fillStyle = '#FFFFFF'; c.fill();
  c.lineWidth = 0.9; c.strokeStyle = 'rgba(120,110,150,0.42)'; for (const x of [0, -7.6, 7.6, -14.6, 14.6, -20.6, 20.6]) { c.beginPath(); c.moveTo(x, -8); c.lineTo(x * 0.98, 7.5); c.stroke(); }
  c.restore();
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 32, -14.5); c.quadraticCurveTo(s * 38.5, -8, s * 34, -1); c.lineWidth = 2.1; c.strokeStyle = 'rgba(150,78,54,0.85)'; c.stroke(); }
  c.restore();
}
function ufNose(c) {
  c.lineCap = 'round';
  ellipse(c, 0, 17, 12, 8.5, rgba(UFP.skinSh, 0.5)); ellipse(c, -2.5, 14, 6, 4.4, 'rgba(255,232,214,0.8)');
  c.beginPath(); c.moveTo(-12.5, 14); c.bezierCurveTo(-16.5, 19, -12, 24.5, -6.5, 22.5); c.quadraticCurveTo(0, 26.8, 6.5, 22.5); c.bezierCurveTo(12, 24.5, 16.5, 19, 12.5, 14); c.lineWidth = 2.2; c.strokeStyle = 'rgba(150,80,56,0.8)'; c.stroke();
  ellipse(c, -5.6, 21.4, 2.8, 1.6, '#7A3A28', -0.25); ellipse(c, 5.6, 21.4, 2.8, 1.6, '#7A3A28', 0.25);
}
function ufHair(c) {
  c.beginPath(); c.moveTo(-66, 14); c.quadraticCurveTo(-76, -54, -32, -76); c.quadraticCurveTo(12, -94, 50, -69); c.quadraticCurveTo(78, -46, 66, 14);
  c.quadraticCurveTo(62, -18, 44, -38); c.quadraticCurveTo(20, -30, -8, -47); c.quadraticCurveTo(-50, -38, -66, 14); c.closePath(); c.fillStyle = UFP.hair; c.fill();
  paint(() => { c.lineCap = 'round'; for (const [a, b, d, e] of [[-40, -58, -14, -72], [-6, -66, 26, -74], [22, -56, 48, -58]]) { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo((a + d) / 2, e - 2, d, e); c.lineWidth = 3.4; c.strokeStyle = UFP.hairHi; c.stroke(); } });
}
// a feature in its round dial, turned by k half-turns; dial 0..1 = the ring, with two arrowheads that go round with it
function ufTurn(c, x, y, rx, ry, k, dial, fn) {
  c.save(); c.translate(x, y);
  if (dial > 0.01) { c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); c.fillStyle = '#F6C19D'; c.fill(); }
  c.save(); c.rotate(Math.PI * k); fn(); c.restore();
  if (dial > 0.01) {
    const q = Math.min(1, dial), a0 = -Math.PI * k;
    for (const [w, col] of [[5.6, '#0B0B1A'], [3.1, '#FFD447']]) {
      c.lineCap = 'round'; c.lineWidth = w * q; c.strokeStyle = col; c.fillStyle = col;
      for (const b of [0.55, 0.55 + Math.PI]) {
        c.beginPath(); c.ellipse(0, 0, rx, ry, 0, a0 + b, a0 + b + 2.35); c.stroke();
        const e = a0 + b + 2.42, X = Math.cos(e) * rx, Y = Math.sin(e) * ry, T = Math.atan2(Math.cos(e) * ry, -Math.sin(e) * rx), z = (w > 4 ? 1.36 : 1) * q;
        c.save(); c.translate(X, Y); c.rotate(T); c.beginPath(); c.moveTo(8.2 * z, 0); c.lineTo(-3.6 * z, -6.4 * z); c.lineTo(-3.6 * z, 6.4 * z); c.closePath(); c.fill(); c.restore();
      }
    }
  }
  c.restore();
}
// fluffy white trim: one shape from circles along a curve
function ufFluff(c, pts, r, col, seed = 1) {
  c.beginPath(); pts.forEach(([x, y], i) => { const q = r * (0.86 + 0.3 * hash(i * 3.1 + seed)); c.moveTo(x + q, y); c.arc(x, y, q, 0, Math.PI * 2); }); c.fillStyle = col; c.fill();
}
function ufHat(c, t, o) {
  const sw = o.swing || 0, up = o.hatUp || 0, tip = [sw * 42, -152 + Math.abs(sw) * 7];
  c.save(); c.translate(0, -up); c.rotate(o.hatRot || 0);
  c.beginPath(); c.moveTo(-64, -46); c.bezierCurveTo(-62, -92, -32 + sw * 14, -114, tip[0] - 9, tip[1]); c.lineTo(tip[0] + 9, tip[1]); c.bezierCurveTo(36 + sw * 14, -112, 63, -90, 64, -46); c.closePath(); c.fillStyle = UFP.red; c.fill();
  paint(() => { c.lineCap = 'round'; c.lineWidth = 3.6; c.strokeStyle = UFP.redDk; for (const [x, a] of [[-26, 0.5], [18, 0.62]]) { c.beginPath(); c.moveTo(x, -72); c.quadraticCurveTo(x * 0.8 + sw * 11, -94, lerp(x, tip[0], a) * 0.8, -116); c.stroke(); } });
  const B = []; for (let i = 0; i <= 12; i++) { const u = i / 12, x = lerp(-66, 66, u); B.push([x, -52 - 9 * Math.sin(Math.PI * u)]); }
  ufFluff(c, B, 13.5, UFP.fur, 2); paint(() => { for (let i = 1; i < 12; i++) { const [x, y] = B[i]; c.beginPath(); c.arc(x + 3, y + 2, 7, 0.4, 2.2); c.lineWidth = 2; c.strokeStyle = UFP.furSh; c.stroke(); } });
  if (o.pom !== false) ufFluff(c, [[0, 0], [10, 6], [-9, 7], [6, -9], [-7, -8], [12, -3], [-12, -1]].map(([x, y]) => [tip[0] + x, tip[1] - 8 + y]), 11.5, UFP.fur, 5);
  c.restore();
}
function ufHead(c, o = {}) {
  const fe = o.fe || 0, fm = o.fm || 0, d = o.dial || 0, dE = o.dE === undefined ? d : o.dE, dM = o.dM === undefined ? d : o.dM, fL = o.feL === undefined ? fe : o.feL;
  for (const s of [-1, 1]) { ellipse(c, s * 63, 5, 13, 18, UFP.skinSh); paint(() => ellipse(c, s * 64, 5, 7, 11, '#B8704F')); }
  ufHeadPath(c, o.jaw || 0);
  const g = c.createRadialGradient(-18, -10, 12, 0, 8, 96); g.addColorStop(0, UFP.skinHi); g.addColorStop(0.5, UFP.skin); g.addColorStop(1, UFP.skinSh); c.fillStyle = g; c.fill();
  ufHair(c);
  paint(() => {
    ellipse(c, -42, 25, 13, 8.5, 'rgba(255,96,96,0.26)'); ellipse(c, 42, 25, 13, 8.5, 'rgba(255,96,96,0.26)');
    if (o.soot) { ellipse(c, 40, 46, 13, 7, 'rgba(40,26,34,0.34)', -0.5); ellipse(c, -50, -14, 9, 6, 'rgba(40,26,34,0.3)', 0.6); }
    for (const s of [-1, 1]) { c.save(); c.translate(s * UF_EYE[0], UF_EYE[1]); ufBrow(c, s, o); c.restore(); }
    ufNose(c);
    for (const s of [-1, 1]) ufTurn(c, s * UF_EYE[0], UF_EYE[1], 24.5, 21, s < 0 ? fL : fe, dE, () => { c.translate(0, 2.6); ufEye(c, s, o); });
    ufTurn(c, UF_MOUTH[0], UF_MOUTH[1], 41, 21.5, fm, dM, () => { c.translate(0, -6); ufMouth(c, o); });
  });
  if (o.hat !== false) ufHat(c, 0, o);
}
// an arm of the suit: shoulder, elbow, hand; hand: 'wave' (spread fingers), 'fist', 'flat'; ang = where the hand points
function ufArm(c, s, A, o = {}) {
  const [ex, ey, hx, hy, kind = 'wave', turn = 0] = A, sh = [s * 62, 122], d = [hx - ex, hy - ey], L = Math.hypot(d[0], d[1]) || 1, u = [d[0] / L, d[1] / L];
  c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = UFP.red; c.lineWidth = 45; c.beginPath(); c.moveTo(sh[0], sh[1]); c.quadraticCurveTo(ex, ey, hx - u[0] * 24, hy - u[1] * 24); c.stroke();
  const a = Math.atan2(u[1], u[0]) + turn;
  c.save(); c.translate(hx, hy); c.rotate(a);
  if (kind === 'wave') { for (const [q, l] of [[-0.62, 25], [-0.2, 31], [0.2, 31], [0.6, 26]]) line(c, 9 + Math.cos(q) * 6, Math.sin(q) * 15, 9 + Math.cos(q) * l, Math.sin(q) * (l + 6), 11.5, UFP.skin); line(c, -2, -s * 14, 7, -s * 29, 11.5, UFP.skin); }
  ellipse(c, 0, 0, 21, 19, UFP.skin);
  if (kind === 'fist') paint(() => { for (const q of [-9, -1, 7]) line(c, 12, q, 19, q, 3, UFP.skinDk); });
  ufFluff(c, [[-24, -17], [-26, -6], [-26, 6], [-24, 17], [-18, -12], [-18, 12], [-20, 0]], 10.5, UFP.fur, 7);
  c.restore();
}
function ufSanta(c, t, o = {}) {
  if (o.body !== false) {
    c.beginPath(); c.moveTo(-36, 86); c.bezierCurveTo(-74, 92, -92, 116, -94, 160); c.lineTo(-100, 420); c.lineTo(100, 420); c.lineTo(94, 160); c.bezierCurveTo(92, 116, 74, 92, 36, 86); c.closePath(); c.fillStyle = UFP.red; c.fill();
    const F = []; for (let i = 0; i <= 12; i++) F.push([0, 116 + i * 24]); ufFluff(c, F, 15, UFP.fur, 3);
    rrect(c, -102, 296, 204, 34, 6); c.fillStyle = UFP.belt; c.fill(); rrect(c, -26, 288, 52, 50, 8); c.fillStyle = '#FFC53D'; c.fill(); rrect(c, -14, 300, 28, 26, 4); c.fillStyle = UFP.belt; c.fill();
  }
  if (o.aL) ufArm(c, -1, o.aL); if (o.aR) ufArm(c, 1, o.aR);
  if (o.body !== false) {
    rrect(c, -17, 62, 34, 40, 10); c.fillStyle = UFP.skinSh; c.fill();
    const N = []; for (let i = 0; i <= 10; i++) { const u = i / 10; N.push([lerp(-52, 52, u), 92 + 17 * Math.sin(Math.PI * u)]); } ufFluff(c, N, 15, UFP.fur, 4);
    paint(() => { for (let i = 1; i < 10; i++) { const [x, y] = N[i]; c.beginPath(); c.arc(x + 2, y + 2, 8, 0.4, 2.2); c.lineWidth = 2; c.strokeStyle = UFP.furSh; c.stroke(); } });
  }
  c.save(); c.translate(o.headDX || 0, o.headDY || 0); c.rotate(o.headRot || 0); ufHead(c, o); c.restore();
}
