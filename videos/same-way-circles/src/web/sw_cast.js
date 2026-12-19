// sw_cast.js — Can You Circle Both Fingers the SAME Way? (19 Dec 2026): the cast and the props. New here (borrow them):
// - `swHam`: a golden hamster in a red bobble hat and scarf (faces: calm evil effort shock happy smug dizzy awe sad; its
//   paws go where you point them: a crank, a flag, a cherry), `swBeater` (a hand-cranked eggbeater), `swGear`;
// - `swHalf`: half a brain as a character (a face, a storm in it), `swBridge` (the fibres between the halves, cut or whole);
// - `swDoctor` (a surgeon in cap and mask, from below), `swScissors`, `swGlove`;
// - `swRunner`: a hand running on two fingers in sneakers, with a race number and eyes; `swGinger` (a gingerbread fan);
// - `swCake` (a round cake as a race track, from above its front edge), `swTowel` (a chequered tea towel as the flag).
// All are drawn in the space of the context (feet or middle at x, y; s = scale), as `actor`s with their faces as `paint`.
'use strict';

const HAM = { fur: '#F5A53C', furSh: '#DB8426', furHi: '#FFC878', cream: '#FFF3DE', pink: '#FF97AB', paw: '#FFBFC6', hat: '#E8304A', hatSh: '#B51F3A', band: '#FFF6EC', ink: '#241024' };

// ---------------------------------------------------------------- a toothed wheel: (x, y) its middle, r the teeth's outer radius, n teeth
// o: {knob: 1 (a crank arm and a red knob), col, sh, holes}
function swGear(c, x, y, r, n, ang, o = {}) {
  const col = o.col || SWC.gold, sh = o.sh || SWC.goldSh, ri = r * 0.8;
  const path = (dx, dy, g) => { c.beginPath(); for (let i = 0; i < n; i++) { const a = ang + (i / n) * Math.PI * 2, h = Math.PI / n; for (const [da, rr] of [[-h * 0.95, ri], [-h * 0.5, r], [h * 0.5, r], [h * 0.95, ri]]) c.lineTo(x + dx + Math.cos(a + da) * rr * g, y + dy + Math.sin(a + da) * rr * g); } c.closePath(); };
  actor(() => { path(r * 0.06, r * 0.1, 1); c.fillStyle = SWC.goldDk; c.fill(); path(0, 0, 1); c.fillStyle = col; c.fill(); });
  paint(() => {
    c.beginPath(); c.arc(x, y, ri * 0.82, 0, 7); c.lineWidth = r * 0.07; c.strokeStyle = sh; c.stroke();
    for (let i = 0; i < 5; i++) { const a = ang + (i / 5) * Math.PI * 2; circle(c, x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r * 0.45, r * 0.13, sh); circle(c, x + Math.cos(a) * r * 0.45 + r * 0.015, y + Math.sin(a) * r * 0.45 + r * 0.03, r * 0.105, SWC.goldDk); }
    c.beginPath(); c.arc(x, y, r * 0.66, -2.5, -1.6); c.lineWidth = r * 0.07; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,248,215,0.85)'; c.stroke();
  });
  circle(c, x, y, r * 0.2, sh); circle(c, x, y, r * 0.12, SWC.goldDk);
  if (o.knob) {
    const L = r * 1.38, kx = x + Math.cos(ang) * L, ky = y + Math.sin(ang) * L;
    actor(() => line(c, x, y, kx, ky, r * 0.26, SWC.steelSh)); paint(() => line(c, x, y, kx, ky, r * 0.1, SWC.steel));
    actor(() => circle(c, kx, ky, r * 0.34, SWC.grip)); paint(() => ellipse(c, kx - r * 0.1, ky - r * 0.12, r * 0.1, r * 0.06, 'rgba(255,255,255,0.8)', -0.5));
    return [kx, ky];
  }
  return [x, y];
}
// where the crank's knob is (the same geometry as swGear's)
function swKnob(x, y, r, ang) { return [x + Math.cos(ang) * r * 1.38, y + Math.sin(ang) * r * 1.38]; }

// ---------------------------------------------------------------- a hand-cranked eggbeater (upright; y = its whisks' bottom), about 190 tall
function swBeater(c, x, y, s, rot, ang, o = {}) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  for (const d of [-1, 1]) {
    const cx = d * 15, sp = ang * 2 * d;
    for (let i = 0; i < 3; i++) { const w = 15 * Math.cos(sp + (i / 3) * Math.PI); c.beginPath(); c.moveTo(cx, -78); c.bezierCurveTo(cx + w * 1.5, -66, cx + w * 1.5, -10, cx, 0); c.bezierCurveTo(cx - w * 1.5, -10, cx - w * 1.5, -66, cx, -78); c.lineWidth = 5; c.strokeStyle = SWC.steelDk; c.stroke(); c.lineWidth = 2.8; c.strokeStyle = SWC.steel; c.stroke(); }
    if (o.cream) circle(c, cx, -22, 15, SWC.cream);
    line(c, cx, -78, cx, -98, 5, SWC.steelSh);
  }
  line(c, -15, -98, 15, -98, 7, SWC.steelSh); line(c, 0, -98, 0, -160, 8, SWC.steelSh);
  const k = swGear(c, 0, -116, 24, 10, ang, { knob: 1 });
  actor(() => { rrect(c, -13, -206, 26, 52, 12); c.fillStyle = SWC.grip; c.fill(); });
  paint(() => line(c, -5, -196, -5, -168, 4, 'rgba(255,255,255,0.45)'));
  c.restore();
  return k;
}

// ---------------------------------------------------------------- the hamster: feet at (x, y), about 205 tall with its hat at s = 1
// o: {face, look: [x, y], tilt (head), rot, sq (squash), pr, pl (paw targets in its own units: pr on the right of the
//     picture), blink 0..1, cream 0..1, hat: false, pom (a swing), hop, sit}
const HAM_F = {
  calm: { eo: 1, pu: 1, lid: 0, br: 0.1, bt: 0, m: 'w' }, evil: { eo: 1, pu: 0.9, lid: 0.32, br: -0.3, bt: -0.9, m: 'evil' }, effort: { eo: 0.2, pu: 1, lid: 0, br: -0.4, bt: -0.8, m: 'grit', squeeze: 1 },
  shock: { eo: 1.28, pu: 0.5, lid: 0, br: 1.2, bt: 0.5, m: 'o' }, happy: { eo: 1, pu: 1.1, lid: 0, br: 0.7, bt: 0.1, m: 'shout', arc: 1 }, smug: { eo: 1, pu: 0.95, lid: 0.46, br: 0.2, bt: -0.4, m: 'smirk' },
  dizzy: { eo: 1.1, pu: 1, lid: 0, br: 0.4, bt: 0.8, m: 'wave', spiral: 1 }, awe: { eo: 1.22, pu: 1.35, lid: 0, br: 1.0, bt: 0.3, m: 'ooh', star: 1 }, sad: { eo: 1, pu: 1.15, lid: 0.15, br: 0.4, bt: 1.2, m: 'frown' },
};
function swHam(c, x, y, s, t, o = {}) {
  const F = HAM_F[o.face || 'calm'], look = o.look || [0, 0], sq = o.sq || 0, seed = o.seed || 0;
  const ph = (t * 0.31 + seed * 0.37) % 1, bk = Math.max(o.blink || 0, ph > 0.965 ? 1 : 0);
  c.save(); c.translate(x, y - (o.hop || 0)); c.rotate(o.rot || 0); c.scale(s * (1 + sq * 0.6), s * (1 - sq) * (1 - (o.duck || 0)));
  const H_ = HAM;
  actor(() => { for (const d of [-1, 1]) ellipse(c, d * 27, -5, 21, 10, H_.paw); });
  actor(() => { c.beginPath(); c.moveTo(-40, -8); c.bezierCurveTo(-78, -30, -66, -96, -34, -106); c.lineTo(34, -106); c.bezierCurveTo(66, -96, 78, -30, 40, -8); c.quadraticCurveTo(0, 4, -40, -8); c.closePath(); c.fillStyle = H_.fur; c.fill(); });
  paint(() => ellipse(c, 0, -50, 37, 42, H_.cream));
  // the head
  c.save(); c.translate(0, -112); c.rotate(o.tilt || 0);
  actor(() => { for (const d of [-1, 1]) { circle(c, d * 50, -36, 19, H_.furSh); } });
  paint(() => { for (const d of [-1, 1]) circle(c, d * 51, -34, 11, H_.pink); });
  actor(() => { c.beginPath(); c.moveTo(0, -54); c.bezierCurveTo(46, -54, 66, -24, 70, 8); c.bezierCurveTo(72, 36, 40, 46, 0, 46); c.bezierCurveTo(-40, 46, -72, 36, -70, 8); c.bezierCurveTo(-66, -24, -46, -54, 0, -54); c.closePath(); c.fillStyle = H_.fur; c.fill(); });
  paint(() => {
    for (const d of [-1, 1]) ellipse(c, d * 32, 21, 36, 25, H_.cream, d * -0.1);
    ellipse(c, 0, 22, 22, 20, H_.cream);
    for (const d of [-1, 1]) ellipse(c, d * 49, 20, 11, 7, 'rgba(255,120,130,0.55)');
    // eyes
    for (const d of [-1, 1]) {
      const ex = d * 25, ey = -8, ry = 19 * F.eo, rx = 16;
      if (F.squeeze) { poly(c, [[ex + d * 11, ey - 10], [ex - d * 9, ey], [ex + d * 11, ey + 10]], 6, H_.ink); }
      else if (F.arc || bk > 0.6) { c.beginPath(); if (F.arc) { c.moveTo(ex - 14, ey + 5); c.quadraticCurveTo(ex, ey - 16, ex + 14, ey + 5); } else { c.moveTo(ex - 14, ey - 1); c.quadraticCurveTo(ex, ey + 10, ex + 14, ey - 1); } c.lineWidth = 6; c.strokeStyle = H_.ink; c.lineCap = 'round'; c.stroke(); }
      else {
        ellipse(c, ex, ey, rx, ry, '#FFFFFF');
        const lx = clamp(look[0], -1, 1) * 6, ly = clamp(look[1], -1, 1) * 7, pr = 10.5 * F.pu;
        if (F.spiral) { const P = []; for (let i = 0; i <= 30; i++) { const a = i * 0.5 + t * 9 * d, r = i * 0.45; P.push([ex + Math.cos(a) * r, ey + Math.sin(a) * r]); } poly(c, P, 3.6, H_.ink); }
        else { circle(c, ex + lx, ey + ly, pr, H_.ink); circle(c, ex + lx - 3, ey + ly - 4, pr * 0.36, '#FFFFFF'); if (F.star) circle(c, ex + lx + 4, ey + ly + 4, pr * 0.22, '#FFFFFF'); }
        if (F.lid > 0.01) { c.save(); c.beginPath(); c.ellipse(ex, ey, rx + 1, ry + 1, 0, 0, 7); c.clip(); c.translate(ex, ey - ry); c.rotate(d * F.bt * -0.28); c.fillStyle = H_.furSh; c.fillRect(-rx * 2, -ry, rx * 4, ry + 2 * ry * F.lid); c.restore(); }
      }
      const by = -34 - F.br * 7; line(c, ex - d * 12, by - F.bt * 7, ex + d * 12, by + F.bt * 7, 6.5, '#8A4A12');   // bt > 0: worried, < 0: cross
    }
    // nose and mouth
    c.beginPath(); c.moveTo(-7, 6); c.lineTo(7, 6); c.quadraticCurveTo(3, 14, 0, 14); c.quadraticCurveTo(-3, 14, -7, 6); c.closePath(); c.fillStyle = '#E0506E'; c.fill();
    c.lineWidth = 4; c.strokeStyle = H_.ink; c.lineCap = 'round'; c.lineJoin = 'round';
    const teeth = (yy, h = 11) => { c.fillStyle = '#FFFFFF'; rrect(c, -8, yy, 7.5, h, 2); c.fill(); rrect(c, 0.5, yy, 7.5, h, 2); c.fill(); };
    if (F.m === 'w') { c.beginPath(); c.moveTo(-13, 18); c.quadraticCurveTo(-6, 26, 0, 17); c.quadraticCurveTo(6, 26, 13, 18); c.stroke(); }
    else if (F.m === 'smirk') { c.beginPath(); c.moveTo(-12, 22); c.quadraticCurveTo(4, 28, 18, 14); c.stroke(); teeth(20, 7); }
    else if (F.m === 'evil') { c.beginPath(); c.moveTo(-26, 15); c.quadraticCurveTo(0, 48, 28, 12); c.quadraticCurveTo(0, 24, -26, 15); c.closePath(); c.fillStyle = '#5A1228'; c.fill(); c.stroke(); teeth(19.5, 10); }
    else if (F.m === 'grit') { rrect(c, -20, 16, 40, 16, 7); c.fillStyle = '#FFFFFF'; c.fill(); c.stroke(); for (const q of [-8, 0, 8]) line(c, q, 17, q, 31, 2.6, H_.ink); }
    else if (F.m === 'o') { ellipse(c, 0, 29, 11, 13, '#5A1228'); teeth(16.5, 8); }
    else if (F.m === 'ooh') { ellipse(c, 0, 26, 8, 9, '#5A1228'); }
    else if (F.m === 'shout') { c.beginPath(); c.moveTo(-22, 16); c.quadraticCurveTo(0, 22, 22, 16); c.quadraticCurveTo(20, 44, 0, 44); c.quadraticCurveTo(-20, 44, -22, 16); c.closePath(); c.fillStyle = '#5A1228'; c.fill(); ellipse(c, 0, 38, 10, 6, '#E0616C'); teeth(18.5, 9); }
    else if (F.m === 'wave') { c.beginPath(); c.moveTo(-16, 24); c.bezierCurveTo(-8, 14, -4, 34, 2, 24); c.bezierCurveTo(8, 14, 12, 32, 18, 24); c.stroke(); }
    else { c.beginPath(); c.moveTo(-13, 28); c.quadraticCurveTo(0, 15, 13, 28); c.stroke(); }
    for (const d of [-1, 1]) for (const q of [-1, 1]) line(c, d * 34, 16 + q * 4, d * 62, 12 + q * 10, 2.2, 'rgba(120,70,20,0.45)');
  });
  // the bobble hat
  if (o.hat !== false) {
    const pw = (o.pom || 0) * 10;
    actor(() => { c.beginPath(); c.moveTo(-50, -38); c.bezierCurveTo(-50, -84, -24, -100, 0, -100); c.bezierCurveTo(24, -100, 50, -84, 50, -38); c.quadraticCurveTo(0, -52, -50, -38); c.closePath(); c.fillStyle = H_.hat; c.fill(); });
    paint(() => { for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 19, -48); c.quadraticCurveTo(i * 17, -78, i * 6, -98); c.lineWidth = 4; c.strokeStyle = H_.hatSh; c.stroke(); } });
    actor(() => { c.beginPath(); c.moveTo(-55, -32); c.quadraticCurveTo(0, -50, 55, -32); c.lineTo(53, -50); c.quadraticCurveTo(0, -68, -53, -50); c.closePath(); c.fillStyle = H_.band; c.fill(); });
    paint(() => { for (let i = -5; i <= 5; i++) line(c, i * 9.6, -38 - 7 * (1 - (i / 5) ** 2), i * 9.3, -54 - 7 * (1 - (i / 5) ** 2), 2.4, 'rgba(190,160,150,0.7)'); });
    actor(() => { for (const [dx, dy, r] of [[0, 0, 15], [-9, -4, 9], [9, -5, 9], [0, -11, 9], [-6, 8, 8], [7, 8, 8]]) circle(c, pw + dx, -110 + dy, r, '#FFFFFF'); });
  }
  if ((o.cream || 0) > 0.02) paint(() => { swSplat(c, 30, -26, 26, 12, o.cream, 0.5); swSplat(c, -44, 22, 16, 18, o.cream, 0.3); });
  c.restore();
  // the scarf
  actor(() => { c.beginPath(); c.moveTo(-44, -84); c.quadraticCurveTo(0, -62, 44, -84); c.lineTo(42, -68); c.quadraticCurveTo(0, -46, -42, -68); c.closePath(); c.fillStyle = H_.hat; c.fill(); c.beginPath(); c.moveTo(16, -62); c.lineTo(34, -64); c.lineTo(38 + (o.pom || 0) * 4, -34); c.lineTo(20 + (o.pom || 0) * 4, -30); c.closePath(); c.fillStyle = H_.hatSh; c.fill(); });
  // the arms, in front
  for (const [d, p] of [[1, o.pr || [52, -42]], [-1, o.pl || [-52, -42]]]) {
    const sx = d * 43, sy = -80, mx = (sx + p[0]) / 2 + d * 8, my = (sy + p[1]) / 2 + 10;
    actor(() => { c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(mx, my, p[0], p[1]); c.lineWidth = 21; c.lineCap = 'round'; c.strokeStyle = H_.fur; c.stroke(); circle(c, p[0], p[1], 13.5, H_.paw); });
  }
  c.restore();
}

// ---------------------------------------------------------------- half a brain, close up: side -1 = screen left, 1 = screen right
// (x, y) its middle, s scale (about 420 tall at 1); o: {face: calm | dizzy | pain | relief | side | dare, look: [x, y], jig, storm 0..1}
function swHalf(c, side, x, y, s, t, o = {}) {
  const jg = (o.jig || 0) * 7, jx = jg * Math.sin(t * 47 + side), jy = jg * Math.cos(t * 53 + side * 2);
  c.save(); c.translate(x + jx, y + jy); c.rotate(o.rot || 0); c.scale(s, s);
  if (o.br) { c.translate(0, 200); c.scale(o.br[0], o.br[1]); c.translate(0, -200); }
  c.save(); c.scale(side, 1);
  actor(() => { c.beginPath(); c.moveTo(-140, 190); c.bezierCurveTo(-164, 90, -164, -120, -120, -186); c.bezierCurveTo(-70, -236, 10, -226, 52, -194); c.bezierCurveTo(110, -186, 150, -130, 148, -78); c.bezierCurveTo(188, -30, 182, 50, 146, 84); c.bezierCurveTo(146, 146, 92, 196, 30, 196); c.bezierCurveTo(-30, 222, -110, 218, -140, 190); c.closePath(); c.fillStyle = SWC.brain; c.fill(); });
  paint(() => {
    c.lineCap = 'round'; c.lineWidth = 11; c.strokeStyle = SWC.brainSh;
    for (const p of [[-118, -150, -60, -196, -20, -150, 30, -110], [36, -176, 70, -130, 116, -140, 120, -100], [-126, -92, -80, -122, -50, -84, -10, -104], [70, -70, 110, -60, 130, -20, 160, -10], [-128, 140, -80, 110, -40, 160, 20, 140], [60, 150, 90, 110, 120, 100, 130, 60], [-60, 196, -30, 170, 0, 190, 20, 180]]) { c.beginPath(); c.moveTo(p[0], p[1]); c.bezierCurveTo(p[2], p[3], p[4], p[5], p[6], p[7]); c.stroke(); }
    ellipse(c, -40, -188, 46, 12, 'rgba(255,255,255,0.55)', -0.1); ellipse(c, 84, -158, 18, 8, 'rgba(255,255,255,0.45)', 0.5);
  });
  c.restore();
  const f = o.face || 'calm', look = o.look || [0, 0];
  paint(() => {
    for (const d of [-1, 1]) {
      const ex = d * 46, ey = -14;
      if (f === 'pain') { poly(c, [[ex + d * 22, ey - 20], [ex - d * 18, ey], [ex + d * 22, ey + 20]], 11, SWC.ink); }
      else if (f === 'relief' || (f === 'peek' && d === side)) { c.beginPath(); c.moveTo(ex - 28, ey - 2); c.quadraticCurveTo(ex, ey + 24, ex + 28, ey - 2); c.lineWidth = 11; c.strokeStyle = SWC.ink; c.lineCap = 'round'; c.stroke(); }
      else {
        ellipse(c, ex, ey, 32, 40, '#FFFFFF');
        if (f === 'dizzy') { const P = []; for (let i = 0; i <= 34; i++) { const a = i * 0.5 + t * 8 * side, r = i * 0.78; P.push([ex + Math.cos(a) * r, ey + Math.sin(a) * r]); } poly(c, P, 6, SWC.ink); }
        else { circle(c, ex + look[0] * 13, ey + look[1] * 14, 19, SWC.ink); circle(c, ex + look[0] * 13 - 6, ey + look[1] * 14 - 8, 7, '#FFFFFF'); }
        if (f === 'dare') { c.save(); c.beginPath(); c.ellipse(ex, ey, 34, 42, 0, 0, 7); c.clip(); c.fillStyle = SWC.brainSh; c.translate(ex, ey - 42); c.rotate(d * 0.3); c.fillRect(-60, -40, 120, 64); c.restore(); }
      }
      if (f === 'dare') line(c, ex - d * 26, ey - 34, ex + d * 30, ey - 56, 11, SWC.brainDk); else if (f === 'pain') line(c, ex - d * 26, ey - 58, ex + d * 28, ey - 40, 11, SWC.brainDk); else if (f !== 'dizzy') { const up = f === 'side' ? 8 : f === 'peek' && d !== side ? 22 : 0; line(c, ex - 24, ey - 62 - up, ex + 24, ey - 62 - up, 10, SWC.brainDk); }
    }
    c.lineWidth = 10; c.strokeStyle = SWC.ink; c.lineCap = 'round'; c.beginPath();
    if (f === 'pain') { c.moveTo(-34, 66); c.lineTo(-17, 52); c.lineTo(0, 66); c.lineTo(17, 52); c.lineTo(34, 66); c.stroke(); }
    else if (f === 'relief' || f === 'peek') { c.moveTo(-24, 48); c.quadraticCurveTo(0, 76, 24, 48); c.stroke(); }
    else if (f === 'dizzy') { c.moveTo(-34, 58); c.bezierCurveTo(-14, 36, -8, 78, 8, 56); c.bezierCurveTo(16, 40, 24, 72, 36, 54); c.stroke(); }
    else if (f === 'dare') { c.moveTo(-26, 56); c.quadraticCurveTo(4, 72, 32, 42); c.stroke(); }
    else { c.moveTo(-18, 56); c.lineTo(18, 56); c.stroke(); }
    for (const d of [-1, 1]) ellipse(c, d * 92, 34, 20, 12, 'rgba(235,70,110,0.35)');
  });
  c.restore();
}
// the bridge of fibres between the halves: from (xa, y) to (xb, y); cut 0..1 parts it in the middle, hot 0..1 (the storm on it)
function swBridge(c, xa, xb, y, h, cut, hot, t) {
  const n = 9, xm = (xa + xb) / 2, gap = cut * (xb - xa) * 0.3;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), yy = y - h / 2 + u * h, sag = 26 * (1 - Math.abs(u - 0.5)) , col = i % 2 ? '#FFE3C9' : '#FFC9A6';
    if (cut <= 0.01) { actor(() => { c.beginPath(); c.moveTo(xa, yy); c.quadraticCurveTo(xm, yy + sag, xb, yy); c.lineWidth = h / n * 1.25; c.lineCap = 'butt'; c.strokeStyle = col; c.stroke(); }); }
    else for (const d of [-1, 1]) { const x0 = d < 0 ? xa : xb, x1 = xm + d * gap, dr = cut * (10 + 26 * u); actor(() => { c.beginPath(); c.moveTo(x0, yy); c.quadraticCurveTo(lerp(x0, x1, 0.6), yy + sag * 0.8, x1, yy + sag * 0.6 + dr); c.lineWidth = h / n * 1.25; c.lineCap = 'round'; c.strokeStyle = col; c.stroke(); }); }
  }
  if (hot > 0.02) {                                              // sparks racing across it, both ways
    for (let i = 0; i < 5; i++) { const ph = ((t * (1.9 + 0.3 * i) + i * 0.37) % 1 + 1) % 1, u = i % 2 ? ph : 1 - ph, x = lerp(xa, xb, u), yy = y + (i - 2) * h * 0.17 + 14 * Math.sin(u * Math.PI); paint(() => circle(c, x, yy, 11 * hot, '#FFFFFF')); softDot(gctx, x, yy, 70, '#B98CFF', 0.75 * hot); }
  }
}
// a small storm bolt between two points that jumps every 2 frames
function swBolt(x0, y0, x1, y1, seed, t, a, w = 9, col = '#E9D6FF') {
  if (a <= 0.02) return;
  const r = mulberry32(seed * 97 + Math.floor(t * 15) * 13), P = [[x0, y0]], n = 6;
  const L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
  for (let i = 1; i < n; i++) { const u = i / n, d = (r() - 0.5) * L * 0.34; P.push([lerp(x0, x1, u) + nx * d, lerp(y0, y1, u) + ny * d]); }
  P.push([x1, y1]);
  paint(() => { poly(ctx, P, w * 1.9, rgba('#8B4DFF', 0.75 * a)); poly(ctx, P, w, rgba(col, a)); poly(ctx, P, w * 0.4, rgba('#FFFFFF', a)); });
  poly(gctx, P, w * 4, rgba('#A066FF', 0.6 * a));
}

// ---------------------------------------------------------------- the surgeons, seen from inside his head (they lean over the opening)
function swDoctor(c, x, y, s, rot, t, o = {}) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  const col = o.col || '#25B7A5', sh = o.sh || '#178B7E', skin = o.skin || '#E9AE84';
  actor(() => { c.beginPath(); c.moveTo(-210, 330); c.quadraticCurveTo(-190, 190, -70, 176); c.lineTo(70, 176); c.quadraticCurveTo(190, 190, 210, 330); c.closePath(); c.fillStyle = col; c.fill(); });
  actor(() => { ellipse(c, 0, 20, 118, 142, skin); });
  actor(() => { c.beginPath(); c.moveTo(-126, -26); c.bezierCurveTo(-140, -170, -60, -206, 0, -206); c.bezierCurveTo(60, -206, 140, -170, 126, -26); c.quadraticCurveTo(0, -78, -126, -26); c.closePath(); c.fillStyle = col; c.fill(); });
  paint(() => { c.beginPath(); c.moveTo(-124, -34); c.quadraticCurveTo(0, -86, 124, -34); c.lineWidth = 14; c.strokeStyle = sh; c.stroke(); });
  actor(() => { c.beginPath(); c.moveTo(-112, 52); c.quadraticCurveTo(0, 26, 112, 52); c.quadraticCurveTo(108, 160, 0, 178); c.quadraticCurveTo(-108, 160, -112, 52); c.closePath(); c.fillStyle = '#BFE9F7'; c.fill(); });
  paint(() => {
    for (const q of [80, 106, 132]) { c.beginPath(); c.moveTo(-84, q); c.quadraticCurveTo(0, q - 18, 84, q); c.lineWidth = 5; c.strokeStyle = '#86C4DC'; c.stroke(); }
    const bl = o.blink || 0, look = o.look || [0, 0.6];
    for (const d of [-1, 1]) { if (bl > 0.5) { c.beginPath(); c.moveTo(d * 46 - 22, 4); c.quadraticCurveTo(d * 46, 18, d * 46 + 22, 4); c.lineWidth = 8; c.strokeStyle = SWC.ink; c.stroke(); } else { ellipse(c, d * 46, 0, 27, 29 * (o.wide || 1), '#FFFFFF'); circle(c, d * 46 + look[0] * 10, look[1] * 11, 15, SWC.ink); circle(c, d * 46 + look[0] * 10 - 5, look[1] * 11 - 6, 5, '#FFFFFF'); } line(c, d * 20, -42 - (o.brow || 0) * 6, d * 70, -44 + (o.brow || 0) * 4, 11, o.hair || '#3A2418'); }
  });
  c.restore();
}
// blunt surgical scissors: (x, y) the pivot, pointing along rot, open 0..1
function swScissors(c, x, y, s, rot, open) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  for (const d of [-1, 1]) {
    c.save(); c.rotate(d * open * 0.42);
    actor(() => { c.beginPath(); c.moveTo(-12, d * 3); c.lineTo(150, d * 2); c.quadraticCurveTo(172, d * 6, 150, d * 15); c.lineTo(0, d * 17); c.closePath(); c.fillStyle = d < 0 ? SWC.steel : '#BCCBE6'; c.fill(); });
    actor(() => { line(c, 0, d * 9, -110, -d * 24, 15, SWC.steelSh); c.beginPath(); c.ellipse(-150, -d * 36, 44, 30, -d * 0.25, 0, 7); c.lineWidth = 15; c.strokeStyle = SWC.steelSh; c.stroke(); });
    c.restore();
  }
  circle(c, 0, 0, 13, SWC.steelDk);
  c.restore();
}
// a gloved hand pinching something at (x, y), its wrist toward rot
function swGlove(c, x, y, s, rot, o = {}) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  const g = '#4FA8E8', gs = '#2F7FC2';
  actor(() => { line(c, 150, -30, 420, -30, 124, o.sleeve || '#25B7A5'); });
  actor(() => { rrect(c, 128, -92, 44, 124, 16); c.fillStyle = '#A9D8F7'; c.fill(); });
  actor(() => { rrect(c, 30, -84, 120, 112, 46); c.fillStyle = g; c.fill(); });
  for (const [dx, dy, a] of [[46, 22, 0.62], [60, 6, 0.4], [70, -10, 0.2]]) actor(() => { line(c, dx + 30, dy - 10, dx - 22, dy + 24 * a, 30, gs); });
  actor(() => { line(c, 64, -60, 22, -44, 32, g); line(c, 22, -44, 2, -8, 27, g); });
  actor(() => { line(c, 70, -8, 24, 22, 32, g); line(c, 24, 22, 4, 6, 27, g); });
  c.restore();
}

// ---------------------------------------------------------------- a hand running on two fingers: (x, y) the ground under it, s scale, dir 1 -> right
// ph: the run cycle (rad), o: {num, col, face: 'fast' | 'stroll' | 'shock' | 'dizzy', look, lean, amp}
// a thick bar with a flat foot; its far end round (cap) or cut off
function swBar(c, x0, y0, x1, y1, w, col, cap) {
  const L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0); c.save(); c.translate(x0, y0); c.rotate(a); c.beginPath(); c.moveTo(0, -w / 2); c.lineTo(cap ? L - w * 0.3 : L, -w / 2);
  if (cap) c.quadraticCurveTo(L + w * 0.18, -w / 2, L + w * 0.18, 0), c.quadraticCurveTo(L + w * 0.18, w / 2, L - w * 0.3, w / 2); else c.lineTo(L, w / 2);
  c.lineTo(0, w / 2); c.closePath(); c.fillStyle = col; c.fill(); c.restore();
}
function swRunner(c, x, y, s, dir, ph, t, o = {}) {
  const col = o.col || SWC.cyan, amp = o.amp === undefined ? 1 : o.amp, bob = Math.abs(Math.sin(ph)) * 16 * amp, skin = PAL.skin, sh = PAL.skinSh;
  c.save(); c.translate(x, y); c.scale(s * dir, s);
  ellipse(c, 0, 4, 74, 12, 'rgba(60,20,40,0.28)');
  c.translate(0, -bob); c.rotate((o.lean || 0));
  const hip = [0, -132];
  const leg = (p, back) => {
    const a1 = Math.sin(p) * 0.85 * amp, k = Math.max(0, Math.cos(p)) * 1.15 * amp + 0.12, hx = hip[0] + (back ? -12 : 12), hy = hip[1];
    const kx = hx + Math.sin(a1) * 66, ky = hy + Math.cos(a1) * 62, fx = kx + Math.sin(a1 - k) * 60, fy = ky + Math.cos(a1 - k) * 58;
    actor(() => { line(c, hx, hy, kx, ky, 38, back ? sh : skin); line(c, kx, ky, fx, fy, 33, back ? sh : skin); });
    paint(() => { for (const q of [-5, 4]) { const ux = Math.cos(a1), uy = -Math.sin(a1); line(c, kx - ux * 13 + Math.sin(a1) * q, ky - uy * 13 + Math.cos(a1) * q, kx + ux * 13 + Math.sin(a1) * q, ky + uy * 13 + Math.cos(a1) * q, 3.4, 'rgba(150,80,50,0.55)'); } });
    // a sneaker on the fingertip
    const fa = a1 - k;
    c.save(); c.translate(fx, fy); c.rotate(-fa * 0.75);
    actor(() => { c.beginPath(); c.moveTo(-24, -14); c.lineTo(14, -16); c.quadraticCurveTo(48, -6, 50, 12); c.lineTo(-26, 12); c.closePath(); c.fillStyle = col; c.fill(); });
    paint(() => { rrect(c, -28, 8, 80, 13, 6); c.fillStyle = '#FFFFFF'; c.fill(); line(c, 2, -8, 14, -2, 4, '#FFFFFF'); line(c, 10, -11, 22, -4, 4, '#FFFFFF'); });
    c.restore();
  };
  leg(ph + Math.PI, true);
  // the sleeve and the fist (the body)
  const ar = o.arm ? 1 : 0, sx = -58 - 242 * ar, sy = -352 - 500 * ar;
  // the wrist: an arm in its sleeve up out of the picture (o.arm), or just the hand, finished by a striped sweatband, so nobody takes it for a hat
  actor(() => swBar(c, 0, -170, -16, -226, 84, skin, false));
  if (ar) { paint(() => swBar(c, -11, -207, -16, -226, 92, col, false)); actor(() => swBar(c, -24, -250, sx, sy, 100, PAL.coat, false)); actor(() => swBar(c, -21, -240, -30, -272, 116, PAL.coatSh, false)); }
  else {
    c.save(); c.translate(-13, -214); c.rotate(-0.28);
    actor(() => { rrect(c, -50, -48, 100, 52, 17); c.fillStyle = col; c.fill(); });
    paint(() => { for (const q of [-33, -16]) line(c, -46, q, 46, q, 6, 'rgba(255,255,255,0.92)'); });
    c.restore();
  }
  actor(() => { c.beginPath(); c.moveTo(-56, -186); c.bezierCurveTo(-66, -130, -44, -104, 0, -104); c.bezierCurveTo(48, -104, 70, -130, 60, -186); c.quadraticCurveTo(0, -214, -56, -186); c.closePath(); c.fillStyle = skin; c.fill(); });
  // the curled ring and little fingers, the thumb as an arm that pumps
  actor(() => { line(c, -40, -138, -54, -116, 28, sh); line(c, -24, -126, -36, -104, 28, skin); });
  const ta = Math.sin(ph) * 0.5 * amp;
  actor(() => { const tx = 58 + 30 * Math.cos(ta), ty = -150 + 34 * Math.sin(ta) - 8; line(c, 46, -156, tx, ty, 30, skin); line(c, tx, ty, tx + 16, ty - 26, 26, skin); });
  leg(ph, false);
  // the race number and the eyes
  paint(() => {
    c.save(); c.translate(-12, -142); c.rotate(-0.05); const big = s > 2; if (big) rrect(c, -35, -27, 62, 52, 8); else rrect(c, -30, -22, 52, 42, 7); c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = 4; c.strokeStyle = col; c.stroke(); c.scale(dir, 1); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = SWC.ink;
    if (big) { c.font = '900 16px Montserrat'; c.fillText('HAND', -4 * dir, -14); c.font = '900 31px Montserrat'; c.fillText(String(o.num || 1), -4 * dir, 9); } else { c.font = '900 36px Montserrat'; c.fillText(String(o.num || 1), -4 * dir, 1); } c.restore();
    const f = o.face || 'fast', lk = o.look || [0.6, 0];
    for (const d of [0, 1]) { const ex = 14 + d * 36, ey = -184 - d * 2; ellipse(c, ex, ey, 18, 21, '#FFFFFF'); c.lineWidth = 3; c.strokeStyle = 'rgba(120,60,40,0.5)'; c.beginPath(); c.ellipse(ex, ey, 18, 21, 0, 0, 7); c.stroke();
      if (f === 'dizzy') { const P = []; for (let i = 0; i <= 26; i++) { const a = i * 0.55 + t * 10, r = i * 0.6; P.push([ex + Math.cos(a) * r, ey + Math.sin(a) * r]); } poly(c, P, 3.6, SWC.ink); }
      else circle(c, ex + lk[0] * 8, ey + lk[1] * 8, f === 'shock' ? 6 : 9.5, SWC.ink);
      if (f === 'stroll') { c.save(); c.beginPath(); c.ellipse(ex, ey, 19, 22, 0, 0, 7); c.clip(); c.fillStyle = sh; c.fillRect(ex - 22, ey - 24, 44, 22); c.restore(); }
      if (f === 'fast') line(c, ex - 14, ey - 30 + d * 0, ex + 14, ey - 20, 7, PAL.hair); if (f === 'shock') line(c, ex - 12, ey - 34, ex + 12, ey - 34, 6, PAL.hair); }
    // knuckles, and creases where the fingers bend
    for (const [a, b, d, e] of [[-34, -122, -20, -114], [-50, -132, -38, -124], [34, -128, 52, -124]]) line(c, a, b, d, e, 4, rgba(sh, 0.9));
  });
  c.restore();
}

// ---------------------------------------------------------------- a gingerbread fan: feet at (x, y), s scale; up 0..1 arms in the air
function swGinger(c, x, y, s, t, i, o = {}) {
  const hop = Math.max(0, Math.sin(t * loopW(9 + (i % 3)) + i * 1.7)) * 16 * (o.hop === undefined ? 1 : o.hop), w = Math.sin(t * loopW(12) + i) * 0.16, B = '#C4712E', E_ = '#FFF6E6';
  c.save(); c.translate(x, y - hop * s); c.rotate(0.05 * Math.sin(t * loopW(5) + i)); c.scale(s, s);
  actor(() => { for (const d of [-1, 1]) { line(c, d * 12, -34, d * 17, -8, 22, B); line(c, d * 16, -62, d * 42, -84 + 10 * w * d, 19, B); } rrect(c, -22, -76, 44, 48, 18); c.fillStyle = B; c.fill(); circle(c, 0, -100, 29, B); });
  paint(() => { c.lineCap = 'round'; for (const d of [-1, 1]) { circle(c, d * 10, -104, 4.6, SWC.ink); line(c, d * 8, -14, d * 25, -14, 4, E_); line(c, d * 34, -86 + 10 * w * d, d * 41, -74 + 10 * w * d, 4, E_); } c.beginPath(); c.arc(0, -98, 13, 0.3, Math.PI - 0.3); c.lineWidth = 4; c.strokeStyle = E_; c.stroke(); circle(c, 0, -62, 4.6, ['#E8304A', '#4DC98A', '#7FE9FF'][i % 3]); circle(c, 0, -46, 4.6, ['#E8304A', '#4DC98A', '#7FE9FF'][(i + 1) % 3]); });
  c.restore();
}
// a chequered tea towel waved at (x, y): the paw's corner; w, h its size
function swTowel(c, x, y, w, h, t, dir = 1) {
  const nx = 7, ny = 5, P = (i, j) => { const u = i / nx, v = j / ny, wv = Math.sin(t * 13 - u * 4.6) * (0.1 + 0.34 * u); return [x + dir * w * u * (1 - 0.06 * Math.abs(wv)), y + h * v + h * 0.42 * wv + h * 0.1 * u]; };
  actor(() => { c.beginPath(); for (let i = 0; i <= nx; i++) { const q = P(i, 0); c[i ? 'lineTo' : 'moveTo'](q[0], q[1]); } for (let i = nx; i >= 0; i--) { const q = P(i, ny); c.lineTo(q[0], q[1]); } c.closePath(); c.fillStyle = '#FFFFFF'; c.fill(); });
  paint(() => { c.fillStyle = SWC.ink; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { if ((i + j) % 2) continue; const a = P(i, j), b = P(i + 1, j), d = P(i + 1, j + 1), e = P(i, j + 1); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.lineTo(e[0], e[1]); c.closePath(); c.fill(); } });
}

// ---------------------------------------------------------------- the cake as a race track (screen space): its ring runs on an ellipse
const SW_TRK = { x: 540, y: 990, rx: 386, ry: 212, in: 0.52, side: 240 };
function swTrack(a, k = 1) { return [SW_TRK.x + Math.cos(a) * SW_TRK.rx * k, SW_TRK.y + Math.sin(a) * SW_TRK.ry * k, lerp(0.62, 1.16, (Math.sin(a) + 1) / 2)]; }
function swCake(t, part) {
  const T3 = SW_TRK, c = ctx;
  if (part === 'base') {
    // the plate, the sponge with its jam layers, the icing with drips
    actor(() => { ellipse(c, T3.x, T3.y + T3.side + 20, T3.rx * 1.42, T3.ry * 1.36, '#E9EEFB'); }); paint(() => { c.beginPath(); c.ellipse(T3.x, T3.y + T3.side + 12, T3.rx * 1.33, T3.ry * 1.24, 0, 0, 7); c.lineWidth = 8; c.strokeStyle = '#9FB4DF'; c.stroke(); });
    const body = (y0, y1, col) => actor(() => { c.beginPath(); c.ellipse(T3.x, T3.y + y1, T3.rx * 1.2, T3.ry * 1.2, 0, 0, Math.PI); c.lineTo(T3.x - T3.rx * 1.2, T3.y + y0); c.ellipse(T3.x, T3.y + y0, T3.rx * 1.2, T3.ry * 1.2, 0, Math.PI, 0, true); c.closePath(); c.fillStyle = col; c.fill(); });
    body(0, T3.side, '#F3C27A'); body(86, 118, '#E8304A'); body(176, 208, '#E8304A');
    actor(() => { ellipse(c, T3.x, T3.y, T3.rx * 1.2, T3.ry * 1.2, SWC.cream); c.beginPath(); const n = 22; for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI, dr = 36 + 34 * Math.abs(Math.sin(i * 2.3)); const x = T3.x + Math.cos(a) * T3.rx * 1.2, y = T3.y + Math.sin(a) * T3.ry * 1.2; if (!i) c.moveTo(x, y - 20); c.quadraticCurveTo(x + 14, y + dr * 1.5, x - 34, y + (i % 2 ? 8 : 20)); } c.closePath(); c.fillStyle = SWC.cream; c.fill(); });
    // the track: a pink band with a dashed lane line, between white kerbs
    paint(() => {
      c.beginPath(); c.ellipse(T3.x, T3.y, T3.rx * 1.12, T3.ry * 1.12, 0, 0, 7); c.ellipse(T3.x, T3.y, T3.rx * 0.6, T3.ry * 0.6, 0, 7, 0, true); c.fillStyle = '#FF86A6'; c.fill();
      c.lineWidth = 9; c.strokeStyle = '#FFFFFF'; for (const k of [1.12, 0.6]) { c.beginPath(); c.ellipse(T3.x, T3.y, T3.rx * k, T3.ry * k, 0, 0, 7); c.stroke(); }
      c.setLineDash([34, 26]); c.lineWidth = 7; c.strokeStyle = 'rgba(255,255,255,0.9)'; c.beginPath(); c.ellipse(T3.x, T3.y, T3.rx * 0.86, T3.ry * 0.86, 0, 0, 7); c.stroke(); c.setLineDash([]);
      // the start line
      for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#FFFFFF' : SWC.ink; const a = Math.PI * 0.5 + 0.03 - j * 0.045, k0 = 0.6 + i * 0.13, P = [swTrack(a, k0), swTrack(a - 0.045, k0), swTrack(a - 0.045, k0 + 0.13), swTrack(a, k0 + 0.13)]; c.beginPath(); P.forEach((q, n) => (n ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); c.fill(); }
      const r = mulberry32(88); for (let i = 0; i < 70; i++) { const a = r() * 6.28, k = 0.63 + 0.46 * r(), q = swTrack(a, k), an = r() * 3; line(c, q[0], q[1], q[0] + Math.cos(an) * 10 * q[2], q[1] + Math.sin(an) * 6 * q[2], 6 * q[2], ['#FFD447', '#7FE9FF', '#FFFFFF', '#4DFFB4', '#C8A8FF'][i % 5]); }
    });
  } else {
    // the middle: a cream mound with a cherry
    actor(() => { ellipse(c, T3.x, T3.y - 8, T3.rx * 0.5, T3.ry * 0.5, SWC.creamMid); });
    for (let i = 0; i < 3; i++) actor(() => ellipse(c, T3.x, T3.y - 26 - i * 34, T3.rx * (0.36 - i * 0.09), T3.ry * (0.42 - i * 0.1), i % 2 ? '#FFF6E6' : SWC.cream));
    swCherry(T3.x, T3.y - 150, 30, 0.1);
  }
}
