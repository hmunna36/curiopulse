// sv_cast.js: Stare at the X and He'll VANISH 👻 (21 Dec 2026). Loaded after worldkit.js and before sv_world.js.
// What is new here (borrow it):
// - `svRac`: hole-in-phone's raccoon outdoors: a red bobble beanie and a striped scarf, bare fur arms (a target and a paw
//   each), moods incl. 'squint' and 'chew', snow on him (`snow` 0..1), or a heap with two blinking eyes (`svHeap`);
// - the giant red MARKER (`svMarker`) and what it draws: the X (`svX`, two strokes), a hand-drawn circle (`svLoop`, returns
//   the tip) and an arrow (`svArrow`): flat ink, the running device of this Short;
// - `svPry`: the hiker holding his own eyes open with finger and thumb (in head space), bloodshot;
// - `svSuitcase`, `svSnowOn` (a cap of snow, frosted brows, an icicle), `svHero` (the rig with outfits and hooks),
//   `svTag` (a small label), `svTorch` (a torch that shines at us).
// Units: the rig's (a head is 128 wide) unless a line says otherwise. Nothing here is timed.
'use strict';

const SVC = {
  red: '#F0203A', redDk: '#A50D26', redHi: '#FF7E88', ink: '#15132A', cream: '#FFF3DA',
  fur: '#8E96AC', furSh: '#666E88', belly: '#DDE0EA', mask: '#23242E', earIn: '#E7B7C0', nose: '#191920',
  paw: '#33343F', pawHi: '#5A5D70', ring: '#2B2D38', tongue: '#F0707C', mouth: '#4A1420', white: '#F7F8FD',
  wood: '#D08A48', woodSh: '#A7622D', woodHi: '#F3B978', woodDk: '#71401C',
  case: '#12B8A6', caseSh: '#0B8578', caseHi: '#7CF0DF', tan: '#E9A850', tanSh: '#B87425',
  snow: '#FFFFFF', snowSh: '#CDC6FF',
};
const svN = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
const svBump = (t, t0, d) => (t < t0 || t > t0 + d ? 0 : Math.sin(Math.PI * (t - t0) / d));                                        // 0 -> 1 -> 0
const svRing = (t, t0, f = 9, dec = 7) => (t < t0 ? 0 : Math.exp(-(t - t0) * dec) * Math.sin((t - t0) * f * Math.PI * 2));          // a damped wobble
function svPoly(c, pts, col) { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fillStyle = col; c.fill(); }
function svRR(c, x, y, w, h, r, col) { rrect(c, x, y, w, h, r); c.fillStyle = col; c.fill(); }

// ---------------------------------------------------------------- the marker and its ink
// origin = the grip; the tip points along +x at (svMarkerTip, 0). s 1 = about 210 long
const SV_TIP = 118;
function svMarker(c, s = 1) {
  c.save(); c.scale(s, s);
  svRR(c, -92, -25, 30, 50, 10, SVC.redDk); svRR(c, -70, -27, 138, 54, 12, '#FFFFFF');
  c.beginPath(); c.moveTo(66, -24); c.lineTo(90, -14); c.lineTo(90, 14); c.lineTo(66, 24); c.closePath(); c.fillStyle = '#D9DCE8'; c.fill();
  c.beginPath(); c.moveTo(88, -12); c.lineTo(112, -10); c.quadraticCurveTo(122, 0, 114, 12); c.lineTo(88, 12); c.closePath(); c.fillStyle = SVC.red; c.fill();
  paint(() => { svRR(c, -40, -27, 74, 54, 2, SVC.red); line(c, -62, -15, 58, -15, 6, 'rgba(255,255,255,0.75)'); line(c, -30, 8, 22, 8, 7, '#FFFFFF'); });
  c.restore();
}
// one brush stroke of ink along pts, drawn up to k (0..1); it is thick in the middle and blunt at the ends
function svInk(c, pts, k, w, col = SVC.red) {
  if (k <= 0.01) return pts[0];
  const acc = polyLen(pts), L = acc[acc.length - 1] * clamp(k), out = [pts[0]];
  for (let i = 1; i < pts.length && acc[i] < L; i++) out.push(pts[i]);
  const e = polyAt(pts, acc, L); out.push([e[0], e[1]]);
  c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = col; c.lineWidth = w;
  c.beginPath(); out.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke();
  return [e[0], e[1]];
}
const svCurve = (a, b, bow, n = 14) => { const d = svN(a, b), L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [...Array(n + 1)].map((_, i) => { const u = i / n, q = bow * L * 4 * u * (1 - u); return [lerp(a[0], b[0], u) - d[1] * q, lerp(a[1], b[1], u) + d[0] * q]; }); };
// the X: centre (x, y), r = half its width; k1, k2 = how far each stroke has got. Returns the two tips.
function svX(c, x, y, r, k1 = 1, k2 = 1, o = {}) {
  const w = r * (o.w || 0.46), col = o.col || SVC.red, A = [[x - r, y - r * 0.98], [x + r * 0.96, y + r]], B = [[x + r * 0.98, y - r], [x - r, y + r * 0.96]];
  const t1 = svInk(c, svCurve(A[0], A[1], 0.035), k1, w, col), t2 = svInk(c, svCurve(B[0], B[1], -0.03), k2, w, col);
  return [t1, t2];
}
// a circle drawn by hand: from the top right, anticlockwise, a little past its start. Returns the tip.
function svLoopPts(x, y, rx, ry, o = {}) {
  const n = 72, a0 = o.a0 === undefined ? -0.9 : o.a0, turn = (o.turn || 1.07) * Math.PI * 2, sd = o.seed || 1, pts = [];
  for (let i = 0; i <= n; i++) { const u = i / n, a = a0 - turn * u, q = 1 + 0.028 * Math.sin(2 * a + sd) + 0.016 * Math.sin(3 * a + 2 * sd) + 0.06 * (u - 0.5); pts.push([x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q]); }
  return pts;
}
const svLoop = (c, x, y, rx, ry, k, w, o = {}) => svInk(c, svLoopPts(x, y, rx, ry, o), k, w, o.col || SVC.red);
function svArrow(c, a, b, k, w, bow = 0.16, col = SVC.red) {
  const pts = svCurve(a, b, bow, 22), tip = svInk(c, pts, clamp(k / 0.8), w, col);
  if (k > 0.8) { const q = (k - 0.8) / 0.2, e = pts[pts.length - 1], d = svN(pts[pts.length - 4], e), L = w * 3.1 * q; for (const s of [-1, 1]) { const an = Math.atan2(d[1], d[0]) + Math.PI - s * 0.62; line(c, e[0], e[1], e[0] + Math.cos(an) * L, e[1] + Math.sin(an) * L, w, col); } }
  return tip;
}

// ---------------------------------------------------------------- the raccoon
// o: {t, mood: calm | grin | smirk | shock | curious | deadpan | focus | sad | laugh | squint | chew, look, blink, talk, headRot, headDY, headDX, sy (squash),
//     armL, armR: {to: [x, y], paw: 'ball' | 'point' | 'flat', ang, hold: fn(c), holdUnder: fn(c), el}, armsTop, tail, tailSide, snow: 0..1, hat: false}
function svRac(c, o = {}) {
  const t = o.t || 0, mood = o.mood || 'calm', lk = o.look || [0, 0];
  c.save(); if (o.sy) c.scale(1 / Math.sqrt(o.sy), o.sy);
  if (o.tail !== false) {
    const sd = o.tailSide || 1, sw = 0.07 * Math.sin(t * loopW(2.3)), B = [[44, -22], [156, 6], [186, -132], [126, -232]], n = 44;
    const at = (u) => { const v = 1 - u, q = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u]; return [0, 1].map((i) => q[0] * B[0][i] + q[1] * B[1][i] + q[2] * B[2][i] + q[3] * B[3][i]); };
    const rad = (u) => (u < 0.55 ? lerp(15, 34, Math.sin((u / 0.55) * Math.PI / 2)) : 34 * Math.sqrt(Math.max(0.03, 1 - Math.pow((u - 0.55) / 0.46, 2))));
    c.save(); c.scale(sd, 1); c.translate(44, -22); c.rotate(sw); c.translate(-44, 22);
    for (let i = 0; i <= n; i++) { const [x, y] = at(i / n); circle(c, x, y, rad(i / n) + 3, SVC.furSh); }
    for (let i = 0; i <= n; i++) { const u = i / n, [x, y] = at(u); circle(c, x, y, rad(u), u > 0.90 || Math.floor(u * 9.4) % 2 ? SVC.ring : SVC.fur); }
    c.restore();
  }
  ellipse(c, 0, -92, 82, 98, SVC.furSh); ellipse(c, 0, -94, 78, 94, SVC.fur); ellipse(c, 0, -74, 52, 68, SVC.belly);
  paint(() => { for (const [x, y] of [[-16, -60], [0, -52], [16, -60], [-8, -36], [10, -38]]) { c.beginPath(); c.moveTo(x - 6, y); c.quadraticCurveTo(x, y + 8, x + 6, y); c.lineWidth = 3; c.lineCap = 'round'; c.strokeStyle = 'rgba(142,150,172,0.7)'; c.stroke(); } });
  if (o.crossed) { ellipse(c, 26, -6, 27, 15, SVC.paw, 0.2); ellipse(c, -18, -8, 27, 15, SVC.paw, -0.2); } else { ellipse(c, -40, -6, 27, 15, SVC.paw); ellipse(c, 40, -6, 27, 15, SVC.paw); }
  const arm = (sd, A, w0 = 34) => {
    const s0 = [sd * 58, -138], h = A && A.to ? A.to : [sd * 50, -46], mx = (s0[0] + h[0]) / 2 + sd * (A && A.el !== undefined ? A.el : 20), my = (s0[1] + h[1]) / 2 + 14;
    c.lineCap = 'round';
    c.strokeStyle = SVC.furSh; c.lineWidth = w0 + 4; c.beginPath(); c.moveTo(s0[0], s0[1]); c.quadraticCurveTo(mx, my, h[0], h[1]); c.stroke();
    c.strokeStyle = SVC.fur; c.lineWidth = w0; c.beginPath(); c.moveTo(s0[0], s0[1]); c.quadraticCurveTo(mx, my, h[0], h[1]); c.stroke();
    const d = svN([mx, my], h), kind = (A && A.paw) || 'ball', ang = A && A.ang !== undefined ? A.ang : Math.atan2(d[1], d[0]);
    if (A && A.holdUnder) { c.save(); c.translate(h[0], h[1]); A.holdUnder(c); c.restore(); }
    line(c, h[0] - d[0] * 12, h[1] - d[1] * 12, h[0] + d[0] * 8, h[1] + d[1] * 8, 31, SVC.paw);
    c.save(); c.translate(h[0] + d[0] * 12, h[1] + d[1] * 12); c.rotate(ang);
    circle(c, 4, 0, 19, SVC.paw);
    if (kind === 'point') { line(c, 8, -4, 44, -4, 11.5, SVC.paw); circle(c, 44, -4, 3.4, SVC.pawHi); for (const q of [4, 12]) circle(c, 17, q, 7, SVC.pawHi); }
    else if (kind === 'flat') { for (const q of [-15, -5, 5, 15]) line(c, 12, q, 33, q * 1.25, 10, SVC.paw); circle(c, 3, 0, 9, SVC.pawHi); }
    else for (const q of [-12, -4, 4, 12]) circle(c, 17, q, 6.4, SVC.pawHi);
    c.restore();
    if (A && A.hold) { c.save(); c.translate(h[0], h[1]); A.hold(c); c.restore(); }
  };
  if (!o.armsTop) { arm(-1, o.armL); arm(1, o.armR); }
  c.save(); c.translate(o.headDX || 0, -214 + (o.headDY || 0)); c.rotate(o.headRot || 0);
  svRacHead(c, o, t, mood, lk);
  c.restore();
  // the scarf: a thick roll with a tail that swings
  const fl = 0.16 * Math.sin(t * loopW(3.1));
  c.save(); c.translate(34, -140); c.rotate(-0.15 + fl); svRR(c, -15, 0, 34, 74, 8, SVC.redDk); svRR(c, -15, 0, 31, 72, 8, SVC.red); paint(() => { svRR(c, -15, 40, 31, 12, 0, '#FFFFFF'); for (const q of [-9, 0, 9]) line(c, q, 70, q, 82, 5, SVC.red); }); c.restore();
  c.lineCap = 'round'; c.beginPath(); c.moveTo(-56, -158); c.quadraticCurveTo(0, -126, 56, -158); c.lineWidth = 33; c.strokeStyle = SVC.redDk; c.stroke(); c.lineWidth = 28; c.strokeStyle = SVC.red; c.stroke();
  paint(() => { for (const q of [-0.62, -0.1, 0.42]) { const x = q * 56, y = -142 - 16 * q * q; line(c, x, y - 11, x + 5, y + 11, 8, '#FFFFFF'); } });
  if (o.armsTop) { arm(-1, o.armL); arm(1, o.armR); }
  c.restore();
}
// the head alone (origin = its centre, about 190 wide), for close-ups too
function svRacHead(c, o, t, mood, lk) {
  for (const sd of [-1, 1]) {
    c.beginPath(); c.moveTo(sd * 34, -44); c.quadraticCurveTo(sd * 56, -104, sd * 82, -76); c.quadraticCurveTo(sd * 86, -48, sd * 70, -26); c.closePath(); c.fillStyle = SVC.mask; c.fill();
    c.beginPath(); c.moveTo(sd * 46, -46); c.quadraticCurveTo(sd * 60, -86, sd * 73, -70); c.quadraticCurveTo(sd * 75, -50, sd * 64, -38); c.closePath(); c.fillStyle = SVC.earIn; c.fill();
  }
  ellipse(c, 0, 0, 92, 70, SVC.furSh); ellipse(c, 0, -2, 88, 66, SVC.fur);
  for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 60, -20); c.lineTo(sd * 104, 10); c.lineTo(sd * 76, 18); c.lineTo(sd * 98, 34); c.lineTo(sd * 56, 40); c.closePath(); c.fillStyle = SVC.white; c.fill(); }
  paint(() => {
    ellipse(c, 0, -30, 66, 22, SVC.white);
    c.beginPath(); c.moveTo(-84, -4); c.quadraticCurveTo(-60, -30, -26, -18); c.quadraticCurveTo(0, -8, 26, -18); c.quadraticCurveTo(60, -30, 84, -4);
    c.quadraticCurveTo(62, 26, 30, 18); c.quadraticCurveTo(0, 8, -30, 18); c.quadraticCurveTo(-62, 26, -84, -4); c.closePath(); c.fillStyle = SVC.mask; c.fill();
    ellipse(c, 0, 28, 42, 33, SVC.white);
    const lx = clamp(lk[0], -1, 1), ly = clamp(lk[1], -1, 1), shut = mood === 'laugh' || (o.blink || 0) > 0.5;
    for (const sd of [-1, 1]) {
      const ex = sd * 36, ey = -4;
      if (shut) { c.beginPath(); c.arc(ex, ey + 4, 12, Math.PI * 1.15, Math.PI * 1.85); c.lineWidth = 5; c.strokeStyle = SVC.white; c.lineCap = 'round'; c.stroke(); continue; }
      const big = mood === 'shock' ? 1.34 : mood === 'curious' ? 1.16 : 1.06;
      ellipse(c, ex, ey, 15.5 * big, 15.5 * big, SVC.white);
      circle(c, ex + lx * 5.5, ey + ly * 5.5, mood === 'shock' ? 5.5 : 9, '#15131C'); circle(c, ex + lx * 5.5 - 2.6, ey + ly * 5.5 - 3.2, 2.9, '#FFFFFF');
      const lid = mood === 'deadpan' ? 0.52 : mood === 'squint' ? 0.46 : mood === 'smirk' ? 0.34 : mood === 'focus' ? 0.4 : 0;
      if (lid > 0) { c.beginPath(); c.rect(ex - 18 * big, ey - 17.5 * big, 36 * big, 35 * big * lid); c.fillStyle = SVC.mask; c.fill(); }
      if (mood === 'squint') { c.beginPath(); c.rect(ex - 18 * big, ey + 17.5 * big * 0.52, 36 * big, 12); c.fillStyle = SVC.mask; c.fill(); line(c, ex - sd * 19, ey - 4 - 1, ex + sd * 20, ey - 13, 6.5, SVC.white); }
      if (mood === 'sad') { c.beginPath(); c.moveTo(ex - sd * 18, ey - 24); c.lineTo(ex + sd * 20, ey - 10); c.lineTo(ex + sd * 20, ey - 26); c.closePath(); c.fillStyle = SVC.mask; c.fill(); }
    }
    c.beginPath(); c.moveTo(-12, 13); c.quadraticCurveTo(0, 7, 12, 13); c.quadraticCurveTo(9, 26, 0, 27); c.quadraticCurveTo(-9, 26, -12, 13); c.closePath(); c.fillStyle = SVC.nose; c.fill();
    circle(c, -3.4, 14.6, 2.6, 'rgba(255,255,255,0.75)');
    const tk = clamp(o.talk || 0);
    c.lineCap = 'round'; c.strokeStyle = SVC.mouth; c.lineWidth = 3.4;
    if (mood === 'chew') {   // two full cheeks going round
      const q = Math.sin(t * 17), w = 3 * Math.cos(t * 17);
      for (const sd of [-1, 1]) ellipse(c, sd * 30 + w, 36 + q * 2, 24, 18, SVC.white);
      c.beginPath(); c.moveTo(-12 + w, 40 + q * 2); c.quadraticCurveTo(w, 34 - q * 4, 12 + w, 40 + q * 2); c.stroke();
    }
    else if (tk > 0.05) { ellipse(c, 0, 40, 13 + 3 * (1 - tk), 4 + 12 * tk, SVC.mouth); ellipse(c, 0, 43 + 5 * tk, 8, 2 + 4.4 * tk, SVC.tongue); }
    else if (mood === 'laugh') { ellipse(c, 0, 41, 17, 13, SVC.mouth); ellipse(c, 0, 46, 10, 5.5, SVC.tongue); }
    else if (mood === 'shock') ellipse(c, 0, 45, 11, 15, SVC.mouth);
    else if (mood === 'grin') { c.beginPath(); c.moveTo(-25, 32); c.quadraticCurveTo(0, 62, 25, 32); c.quadraticCurveTo(0, 40, -25, 32); c.closePath(); c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = 3; c.stroke(); }
    else if (mood === 'smirk') { c.beginPath(); c.moveTo(-13, 37); c.quadraticCurveTo(3, 45, 18, 31); c.stroke(); }
    else if (mood === 'deadpan' || mood === 'squint') { c.beginPath(); c.moveTo(-12, 39); c.lineTo(12, 39); c.stroke(); }
    else if (mood === 'sad') { c.beginPath(); c.moveTo(-13, 45); c.quadraticCurveTo(0, 33, 13, 45); c.stroke(); }
    else if (mood === 'focus') { c.beginPath(); c.moveTo(-10, 38); c.lineTo(10, 38); c.stroke(); ellipse(c, 9, 43, 6, 5, SVC.tongue); }
    else { c.beginPath(); c.moveTo(0, 27); c.lineTo(0, 34); c.moveTo(-11, 36); c.quadraticCurveTo(0, 43, 11, 36); c.stroke(); }
    c.strokeStyle = 'rgba(60,64,84,0.45)'; c.lineWidth = 1.8;
    for (const sd of [-1, 1]) for (const k of [-1, 0, 1]) { c.beginPath(); c.moveTo(sd * 28, 29 + k * 4); c.lineTo(sd * 62, 24 + k * 10); c.stroke(); }
  });
  if (o.hat !== false) {   // the beanie sits between the ears
    c.save(); c.translate(0, o.hatDY || 0); c.rotate(o.hatRot || 0);
    c.beginPath(); c.moveTo(-54, -42); c.quadraticCurveTo(-58, -116, 0, -120); c.quadraticCurveTo(58, -116, 54, -42); c.closePath(); c.fillStyle = SVC.red; c.fill();
    paint(() => { for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 7, -118); c.quadraticCurveTo(i * 17, -90, i * 15, -50); c.lineWidth = 3.4; c.strokeStyle = rgba(SVC.redDk, 0.55); c.stroke(); } c.beginPath(); c.moveTo(-40, -70); c.quadraticCurveTo(-36, -102, -14, -110); c.lineWidth = 6; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,0.35)'; c.stroke(); });
    svRR(c, -62, -60, 124, 25, 12, '#FFFFFF'); paint(() => { for (let i = -5; i <= 5; i++) line(c, i * 10.6, -56, i * 10.6, -40, 3, 'rgba(170,176,205,0.8)'); });
    circle(c, 2 + 3 * Math.sin(t * loopW(4.4)), -128, 20, '#FFFFFF');
    c.restore();
  }
  const sn = clamp(o.snow || 0);
  if (sn > 0.02) { ellipse(c, 0, -58, 72 * sn, 26 * sn, '#FFFFFF'); for (const [x, y, r] of [[-60, -30, 17], [58, -34, 15], [-20, -78, 20], [26, -74, 17]]) circle(c, x, y, r * sn, '#FFFFFF'); }
}
function svRacAt(x, y, s, o) { if (!o.tailSide) o = Object.assign({ tailSide: x < 480 ? -1 : 1 }, o); actor(() => { ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s); ctx.rotate(o.rot || 0); svRac(ctx, o); ctx.restore(); }); }
// a heap of snow with somebody in it: two eyes and the bobble of a beanie. (x, y) = the middle of its foot
function svHeap(c, x, y, s, t, o = {}) {
  c.save(); c.translate(x, y); c.scale(s * (o.sx || 1), s * (o.sy || 1));
  actor(() => {
    circle(c, 8, -206, 20, '#FFFFFF'); c.beginPath(); c.moveTo(-30, -168); c.quadraticCurveTo(-24, -200, 6, -202); c.quadraticCurveTo(38, -200, 40, -166); c.closePath(); c.fillStyle = SVC.red; c.fill();
    c.beginPath(); c.moveTo(-142, 4); c.quadraticCurveTo(-150, -44, -112, -62); c.quadraticCurveTo(-112, -124, -62, -130); c.quadraticCurveTo(-44, -184, 4, -182); c.quadraticCurveTo(58, -184, 72, -128); c.quadraticCurveTo(122, -118, 116, -60); c.quadraticCurveTo(152, -40, 144, 4); c.closePath(); c.fillStyle = '#FFFFFF'; c.fill();
  });
  paint(() => {
    c.beginPath(); c.moveTo(-96, -16); c.quadraticCurveTo(-40, 8, 20, -10); c.moveTo(-70, -84); c.quadraticCurveTo(-50, -72, -30, -82); c.moveTo(60, -50); c.quadraticCurveTo(84, -38, 104, -52); c.lineWidth = 6; c.lineCap = 'round'; c.strokeStyle = SVC.snowSh; c.stroke();
    const sh = o.blink || 0;
    for (const q of [-26, 34]) {
      ellipse(c, q, -116, 25, 25, SVC.mask);
      if (sh > 0.5) { c.beginPath(); c.moveTo(q - 13, -116); c.lineTo(q + 13, -116); c.lineWidth = 5; c.strokeStyle = '#FFFFFF'; c.stroke(); } else { circle(c, q, -117, 17, '#FFFFFF'); circle(c, q + (o.look || 0) * 6, -116, 9, '#15131C'); circle(c, q + (o.look || 0) * 6 - 3, -120, 3, '#FFFFFF'); }
    }
  });
  c.restore();
}

// ---------------------------------------------------------------- the hiker
function svHeadSpace(c, r, st, fn) {
  c.save(); c.translate(st.x + (r.head[0] + (st.headDX || 0)) * st.s, st.y + (r.head[1] + (st.headDY || 0)) * st.s);
  c.rotate(r.lean + (st.headRot || 0)); c.scale(st.s, st.s); fn(c); c.restore();
}
// A = {x, y, s, face, pose, armL, armR: {e, w} (rig-local elbow, wrist), hand, handL, handR, lean, headRot, headDX, headDY, pal,
//      head: fn(c in head space), post(lc, r, st), pre(lc, st), noLegs, noArms}
function svHero(cam, t, A) {
  const st = { x: A.x, y: A.y, s: A.s || 1, face: A.face || FACES.calm, headRot: A.headRot || 0, headDX: A.headDX || 0, headDY: A.headDY || 0, noLegs: A.noLegs, noArms: A.noArms };
  st.pose = svPoseOf(A);
  const r = charLayer(cam, st, t, {
    pal: A.pal || PAL, pre: A.pre ? (lc) => A.pre(lc, st) : undefined,
    post: (lc, r2, st2) => { if (A.head) svHeadSpace(lc, r2, st2, A.head); if (A.post) A.post(lc, r2, st2); },
  });
  gctx.save(); gctx.setTransform(1, 0, 0, 1, 0, 0); gctx.globalCompositeOperation = 'destination-out'; gctx.drawImage(layerC, 0, 0, W / 2, H / 2); gctx.restore();
  applyCam(cam);
  return { r, st };
}
function svPoseOf(A) {
  let pose = JSON.parse(JSON.stringify(A.pose || POSES.stand));
  if (A.armL) pose = armAt(pose, 'L', A.armL.e, A.armL.w);
  if (A.armR) pose = armAt(pose, 'R', A.armR.e, A.armR.w);
  for (const k of ['legL', 'legR', 'hand', 'handL', 'handR', 'hipY']) if (A[k] !== undefined) pose[k] = A[k];
  if (A.lean) pose.lean = A.lean;
  return pose;
}
// he holds his own eyes open: finger above, thumb below, each side (head space). k 0..1 = how far open; look -1..1
function svPry(c, k, look = [0, 0], t = 0, o = {}) {
  const shiver = 0.5 * Math.sin(t * 31);
  for (const s of [-1, 1]) {
    const ex = s * 25, ey = -2, ry = lerp(13, 25, k), rx = lerp(14, 20.5, k);
    paint(() => {
      ellipse(c, ex, ey, rx + 3.5, ry + 3.5, '#C27A58'); ellipse(c, ex, ey, rx, ry, '#FFFFFF');
      c.save(); c.beginPath(); c.ellipse(ex, ey, rx, ry, 0, 0, 7); c.clip();
      c.lineCap = 'round'; c.strokeStyle = 'rgba(240,40,60,0.75)'; c.lineWidth = 1.5;            // bloodshot: the first of the blood vessels
      for (let i = 0; i < 9; i++) { const a = i * 0.7 + s, r0 = 1.05, r1 = 0.62 + 0.1 * Math.sin(i * 2.3); c.beginPath(); c.moveTo(ex + Math.cos(a) * rx * r0, ey + Math.sin(a) * ry * r0); c.quadraticCurveTo(ex + Math.cos(a + 0.22) * rx * 0.86, ey + Math.sin(a + 0.22) * ry * 0.86, ex + Math.cos(a + 0.05) * rx * r1, ey + Math.sin(a + 0.05) * ry * r1); c.stroke(); }
      const px = ex + look[0] * rx * 0.36, py = ey + look[1] * ry * 0.38;
      const pr = lerp(7.2, 5.4, Math.max(0, Math.min(1, (k - 0.84) / 0.31))); circle(c, px, py, pr, '#15132A'); circle(c, px - 2.3, py - 2.8, 2.5, '#FFFFFF');
      c.restore();
    });
    // the hand at his temple: finger to the upper lid, thumb to the lower one
    const hx = s * (78 + shiver), hy = 4, up = ey - ry - 2, dn = ey + ry + 2;
    line(c, hx, hy - 8, s * 34, up, 14.5, PAL.skinSh); line(c, hx, hy + 10, s * 36, dn, 15.5, PAL.skinSh);
    line(c, hx, hy - 8, s * 34, up, 11.5, PAL.skin); line(c, hx, hy + 10, s * 36, dn, 12.5, PAL.skin);
    paint(() => { ellipse(c, s * 35, up - 0.5, 5, 4, '#FFE3D3'); ellipse(c, s * 37, dn + 0.5, 5, 4.2, '#FFE3D3'); });
    circle(c, hx + s * 4, hy, 20, PAL.skin);
    if (!o.noCurl) for (const q of [-9, 0, 9]) circle(c, hx + s * 15, hy + q, 7.5, PAL.skin);
  }
}
// a cap of snow on his hair, frosted brows, an icicle on his nose (head space). k = how much, slide = the cap's own offset and turn
function svSnowOn(c, k = 1, o = {}) {
  if (!o.noCap) actor(() => { c.save(); c.translate(o.dx || 0, o.dy || 0); c.rotate(o.rot || 0);
    c.beginPath(); c.moveTo(-72, -34); c.quadraticCurveTo(-84, -66, -54, -76); c.quadraticCurveTo(-48, -116, -6, -116); c.quadraticCurveTo(40, -122, 52, -80); c.quadraticCurveTo(84, -70, 72, -32); c.quadraticCurveTo(52, -46, 34, -40); c.quadraticCurveTo(10, -56, -14, -42); c.quadraticCurveTo(-44, -52, -72, -34); c.closePath(); c.fillStyle = '#FFFFFF'; c.fill();
    paint(() => { c.beginPath(); c.moveTo(-50, -64); c.quadraticCurveTo(-30, -54, -8, -62); c.moveTo(14, -84); c.quadraticCurveTo(30, -74, 46, -78); c.lineWidth = 5; c.lineCap = 'round'; c.strokeStyle = SVC.snowSh; c.stroke(); });
    c.restore(); });
  if (!o.noFrost) paint(() => {
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) circle(c, s * (14 + i * 7), -33 - (i % 2) * 4, 5 * k, '#FFFFFF');
    c.fillStyle = '#D9F4FF'; c.beginPath(); c.moveTo(-6, 21); c.lineTo(6, 21); c.lineTo(1, 21 + 31 * k); c.closePath(); c.fill(); line(c, -1.5, 23, 0, 21 + 20 * k, 2.4, '#FFFFFF');
  });
}
// a travelling case hanging from a hand: (x, y) = its handle; 118 wide, 96 tall
function svSuitcase(c, x, y, s = 1, rot = 0, o = {}) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.beginPath(); c.moveTo(-20, 18); c.quadraticCurveTo(-18, -4, 0, -4); c.quadraticCurveTo(18, -4, 20, 18); c.lineWidth = 9; c.lineCap = 'round'; c.strokeStyle = SVC.tanSh; c.stroke();
  svRR(c, -62, 14, 124, 92, 15, SVC.caseSh); svRR(c, -60, 14, 118, 87, 14, SVC.case);
  paint(() => {
    svRR(c, -40, 14, 13, 87, 0, SVC.tan); svRR(c, 27, 14, 13, 87, 0, SVC.tan); for (const q of [-33.5, 33.5]) svRR(c, q - 8, 26, 16, 13, 3, '#FFE9A8');
    for (const [q, w] of [[-60, 1], [58, -1]]) for (const yy of [14, 101]) { c.beginPath(); c.moveTo(q, yy); c.lineTo(q + w * 20, yy); c.lineTo(q, yy + (yy < 50 ? 20 : -20)); c.closePath(); c.fillStyle = SVC.tanSh; c.fill(); }
    circle(c, -2, 70, 15, '#FFD447'); c.save(); c.translate(-2, 70); svPoly(c, [[-9, 6], [0, -9], [9, 6]], '#5B4BDB'); c.restore(); line(c, -52, 22, 50, 22, 4, rgba(SVC.caseHi, 0.8));
  });
  if (o.snow) { ellipse(c, 0, 13, 58 * o.snow, 15 * o.snow, '#FFFFFF'); ellipse(c, -22, 7, 26 * o.snow, 13 * o.snow, '#FFFFFF'); }
  c.restore();
}

// ---------------------------------------------------------------- small things
// a label: letters on a dark pill (screen space, 5 words at most)
function svTag(txt, x, y, k, col = '#FFE36A', size = 54, rot = 0) {
  if (k <= 0.01) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(x, y); ctx.rotate(rot);
  const s = E.outBack(clamp(k), 1.8); ctx.scale(s, s);
  ctx.font = `400 ${size}px Anton`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(txt).width + size * 0.8, h = size * 1.45;
  paint(() => { rrect(ctx, -w / 2, -h / 2, w, h, h * 0.28); ctx.fillStyle = 'rgba(16,12,44,0.92)'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = col; ctx.stroke(); ctx.fillStyle = col; ctx.fillText(txt, 0, size * 0.04); });
  ctx.restore();
}
// flying clods of snow from (x, y), thrown at t0 (world units of the current camera)
function svSnowBurst(x, y, t0, t, n = 26, o = {}) {
  const u = t - t0; if (u < 0 || u > (o.life || 0.9)) return;
  const r = mulberry32(o.seed || 7);
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (r() - 0.5) * (o.arc || 2.6), v = (o.v || 620) * (0.35 + 0.75 * r()), s = (o.r || 15) * (0.35 + 0.8 * r()), px = x + Math.cos(a) * v * u, py = y + Math.sin(a) * v * u + 900 * u * u, k = 1 - clamp((u - 0.45) / ((o.life || 0.9) - 0.45));
    if (k > 0.02) circle(ctx, px, py, s * k, '#FFFFFF');
  }
}
