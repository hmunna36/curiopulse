// ms_cast.js — the cast of Can You Sign Your Name BACKWARDS First Try? (22 Dec 2026):
// - `msSnowman`: a snowman with a tin bucket for a hat, twig arms that come off, and a carrot that points where it looks
//   (turn -1 = profile left .. 0 = facing us .. 1 = profile right); moods, reading glasses, a clipboard, drips;
// - `msCactus` (a pot on the sill with a face), `msMoth` (what is in his hand), `msSole` (a bare foot from below, whose
//   big toe can sign), `msScanner` (the scanner room from the foot of the bed; it pulls the tin hat off), `msScan` (the
//   monitor: a brain in profile with a hand lighting up inside), `msDome` (his skull as a glass dome: the signature
//   burning in his brain), `msBack` (the arrow that reads right to left), `msTagW` (a small tag on the glass).
'use strict';

const SNO = { body: '#F3F8FF', coal: '#1B2036', twig: '#7A4527', carrot: '#FF8A1E', carrotSh: '#D9610C', scarf: '#FF2F62', scarfSh: '#B5123F', tin: '#A9BEDD', tinSh: '#6F88B4', tinHi: '#E2EDFB' };

function msTwig(c, x0, y0, a, L, side, wig = 0) {         // an arm: two bends and three fingers. a: 0 = down, + = outward and up
  const d = (q, l, p) => [p[0] + side * Math.sin(q) * l, p[1] + Math.cos(q) * l], p0 = [x0, y0], p1 = d(a, L * 0.55, p0), p2 = d(a + 0.35 + wig, L * 0.5, p1);
  poly(c, [p0, p1, p2], 15, SNO.twig);
  for (const [q, l] of [[-0.55, 0.26], [0.1, 0.32], [0.7, 0.24]]) { const e = d(a + 0.35 + wig + q, L * l, p2); line(c, p2[0], p2[1], e[0], e[1], 10, SNO.twig); }
  return p2;
}
function msCarrot(c, x, y, L, ang, w = 17) {             // base at (x, y), pointing along ang (rad, 0 = right)
  c.save(); c.translate(x, y); c.rotate(ang);
  c.beginPath(); c.moveTo(-4, -w); c.quadraticCurveTo(L * 0.55, -w * 0.72, L, 0); c.quadraticCurveTo(L * 0.55, w * 0.9, -4, w); c.quadraticCurveTo(-w * 0.8, 0, -4, -w); c.closePath(); c.fillStyle = SNO.carrot; c.fill();
  paint(() => { for (const u of [0.2, 0.42, 0.63]) { c.beginPath(); c.moveTo(L * u, -w * (0.92 - u * 0.8)); c.quadraticCurveTo(L * u + 5, 0, L * u - 1, w * (0.25)); c.lineWidth = 3.4; c.strokeStyle = SNO.carrotSh; c.lineCap = 'round'; c.stroke(); } });
  c.restore();
}
function msBucket(c, x, y, rot, s = 1) {                 // a tin bucket, upside down; (x, y) = the middle of its open rim
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.beginPath(); c.moveTo(-68, 0); c.lineTo(-50, -92); c.quadraticCurveTo(0, -104, 50, -92); c.lineTo(68, 0); c.quadraticCurveTo(0, 20, -68, 0); c.closePath(); c.fillStyle = SNO.tin; c.fill();
  paint(() => {
    c.beginPath(); c.moveTo(-60, -4); c.lineTo(-45, -90); c.lineTo(-30, -93); c.lineTo(-38, 3); c.closePath(); c.fillStyle = SNO.tinHi; c.fill();
    c.beginPath(); c.moveTo(36, 5); c.lineTo(30, -94); c.lineTo(50, -92); c.lineTo(68, 0); c.closePath(); c.fillStyle = SNO.tinSh; c.fill();
    c.beginPath(); c.moveTo(-66, -14); c.quadraticCurveTo(0, 6, 66, -14); c.lineWidth = 6; c.strokeStyle = SNO.tinSh; c.stroke();
    c.beginPath(); c.moveTo(-64, -26); c.bezierCurveTo(-78, 34, 66, 44, 62, -22); c.lineWidth = 5; c.strokeStyle = '#4A5F8E'; c.stroke();
  });
  c.beginPath(); c.moveTo(-48, -90); c.quadraticCurveTo(-30, -118, -4, -108); c.quadraticCurveTo(24, -122, 48, -92); c.quadraticCurveTo(0, -80, -48, -90); c.closePath(); c.fillStyle = '#FFFFFF'; c.fill();
  c.restore();
}
// (x, y) = under its feet. o: {turn, look [x, y], mood, nod, lean, armL, armR (null = gone), hat (null = gone) {dx, dy, rot},
// nose {off: [dx, dy, rot]}, glasses, blink, brow, scarfW, clip, drip 0..1, headOnly}
function msSnowman(c, x, y, s, t, o = {}) {
  const T = clamp(o.turn || 0, -1, 1), mood = o.mood || 'smile', lean = o.lean || 0, K = Math.abs(T);
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(lean * 0.35); c.lineCap = 'round'; c.lineJoin = 'round';
  if (!o.headOnly) {
    ellipse(c, 0, -118, 158, 140, SNO.body);
    if (o.armBack !== undefined && o.armBack !== null) msTwig(c, T * 40, -330, o.armBack, 150, T < 0 ? 1 : -1, 0);
    ellipse(c, 0, -306, 116, 108, SNO.body);
    paint(() => { for (let i = 0; i < 3; i++) circle(c, T * 72, -262 - i * 42 + 6 * i, 9.5, SNO.coal); });
  }
  c.translate(0, -392); c.rotate(lean * 0.65); c.translate(0, 392);
  // the scarf's tail, then the head over it
  if (!o.headOnly) { const fl = 0.18 * Math.sin(t * loopW(3.2)); c.save(); c.translate(-T * 46 - (1 - K) * 44, -392); c.rotate(0.22 * (T < 0 ? -1 : 1) + fl); rrect(c, -21, -6, 42, 118, 9); c.fillStyle = SNO.scarfSh; c.fill(); paint(() => { for (let i = 0; i < 3; i++) { c.fillStyle = '#FFE9C8'; c.fillRect(-21, 62 + i * 17, 42, 7); } }); c.restore(); }
  const hy = -468 + (o.nod || 0), hx = o.hx || 0, fx = hx + T * 48;
  if (!o.headOnly) { ellipse(c, 0, -394, 88, 29, SNO.scarf); }
  circle(c, hx, hy, 92, SNO.body);
  const L = o.look || [0, 0], bl = o.blink || 0;
  paint(() => {
    ellipse(c, fx - 44 * (1 - K * 0.7), hy + 24, 15 * (1 - 0.5 * K), 10, 'rgba(255,120,150,0.42)'); ellipse(c, fx + 44 * (1 - K * 0.7), hy + 24, 15 * (1 - 0.5 * K), 10, 'rgba(255,120,150,0.42)');
    const big = mood === 'shock' ? 1.45 : mood === 'o' ? 1.15 : 1;
    for (const e of [-1, 1]) {
      const ex = fx + e * 31 * (1 - 0.5 * K), ey = hy - 16;
      if (bl > 0.8 || mood === 'happy') { c.beginPath(); c.moveTo(ex - 13, ey + 3); c.quadraticCurveTo(ex, ey - 13, ex + 13, ey + 3); c.lineWidth = 6.5; c.strokeStyle = SNO.coal; c.stroke(); }
      else { ellipse(c, ex, ey, 14 * big * (1 - 0.25 * K), 15.5 * big * (1 - 0.8 * bl), SNO.coal); circle(c, ex + L[0] * 5 - 3, ey + L[1] * 5 - 5, 5 * big, '#FFFFFF'); circle(c, ex + L[0] * 5 + 4, ey + L[1] * 5 + 4, 2.4, 'rgba(255,255,255,0.8)'); }
      const by = ey - 27 * big - 8 * (o.brow || 0), tl = mood === 'smug' ? e * 6 : mood === 'shock' || mood === 'worry' ? -e * 7 : 0;
      line(c, ex - 14, by + tl * -1, ex + 14, by + tl, 7, SNO.twig);
    }
    // the mouth: bits of coal, or wide open
    if (mood === 'shock') { const jaw = o.jaw === undefined ? 1 : o.jaw; ellipse(c, fx, hy + 50 + 8 * jaw, 20 + 6 * jaw, 10 + 24 * jaw, SNO.coal); ellipse(c, fx, hy + 60 + 20 * jaw, 13, 9 * jaw, '#FF6B86'); }
    else if (mood === 'o') { ellipse(c, fx, hy + 54, 11, 13, SNO.coal); }
    else for (let i = -2; i <= 2; i++) { const cu2 = mood === 'flat' || mood === 'worry' ? (mood === 'worry' ? 3 : 0) : mood === 'smug' ? -4 + i * 1.6 : -5; circle(c, fx + i * 13.5 * (1 - 0.4 * K), hy + 56 + cu2 * (Math.abs(i) - 0.6) * (1), 6, SNO.coal); }
  });
  // the hat
  if (o.hat !== null) { const h = o.hat || {}; msBucket(c, hx - T * 6 + (h.dx || 0), hy - 62 + (h.dy || 0), (h.rot === undefined ? -0.10 : h.rot), 1.04); }
  // the carrot
  const nz = o.nose || {}, nb = [fx * 1.06 + (T === 0 ? 0 : 0), hy + 11];
  if (nz.off) msCarrot(c, nb[0] + nz.off[0], nb[1] + nz.off[1], 92, nz.off[2], 17);
  else if (nz.off !== null) { const len = 34 + 92 * K + (o.noseL || 0), an = Math.atan2(16 * (1 - K) + 4 - (o.noseUp || 0) * 60, T * 100 + (1 - K) * 26); msCarrot(c, nb[0], nb[1], len, an, 17); }
  if (o.glasses) paint(() => { for (const e of [-1, 1]) { c.beginPath(); c.arc(fx + e * 27 * (1 - 0.35 * K) + T * 10, hy + 2, 19, 0, 7); c.lineWidth = 5; c.strokeStyle = '#FFD447'; c.stroke(); } line(c, fx - 9 + T * 10, hy + 1, fx + 9 + T * 10, hy + 1, 5, '#FFD447'); });
  if (o.drip) for (let i = 0; i < 4; i++) { const ph = (t * loopFracMs(0.55 + 0.1 * i) * 1 + i * 0.27) % 1, dx = [-58, 60, -24, 36][i]; sweatDrop(c, hx + dx, hy + 6 + 120 * ph * ph, 0.8, o.drip * (1 - ph)); }
  c.restore();
  // the arms in front
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(lean * 0.35);
  if (!o.headOnly) for (const [side, a] of [[-1, o.armL], [1, o.armR]]) {
    if (a === null) continue; const q = a === undefined ? 1.15 : a, sx = side * 96 * (1 - 0.45 * K) + T * 18;
    if (Array.isArray(q)) { c.save(); c.translate(q[0], q[1]); c.rotate(q[2]); msTwig(c, 0, 0, 1.2, 150, side); c.restore(); }
    else { const h = msTwig(c, sx, -330, q, 150, side, 0.08 * Math.sin(t * loopW(4) + side)); if (o.clip && side === o.clip) msClipboard(c, h[0], h[1], side, t, o.clipW || 0); }
  }
  c.restore();
}
function msClipboard(c, x, y, side, t, w = 0) {
  c.save(); c.translate(x + side * 10, y - 8); c.rotate(side * 0.12);
  rrect(c, -58, -78, 116, 150, 10); c.fillStyle = '#A9652F'; c.fill(); rrect(c, -48, -62, 96, 126, 5); c.fillStyle = '#FFFDF4'; c.fill();
  paint(() => { rrect(c, -22, -88, 44, 22, 7); c.fillStyle = SNO.tin; c.fill(); for (let i = 0; i < 5; i++) line(c, -36, -40 + i * 21, lerp(-36, [34, 20, 30, 12, 26][i], clamp(w * 5 - i)), -40 + i * 21, 6, '#7C8FC0'); });
  c.restore();
}

// ---------------------------------------------------------------- the pot on the sill
function msCactus(x, y, s, t, o = {}) {                  // (x, y) = under the pot
  const c = ctx; c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(s, s);
  const m = o.mood || 'calm', L = o.look || [0, 0];
  actor(() => {
    line(c, -54, -170, -92, -178, 34, '#2FA866'); line(c, -92, -178, -94, -222, 34, '#2FA866'); line(c, 54, -140, 90, -150, 30, '#2FA866'); line(c, 90, -150, 92, -190, 30, '#2FA866');
    rrect(c, -58, -286, 116, 210, 58); c.fillStyle = '#35BF76'; c.fill();
    if (o.bare) { c.beginPath(); c.moveTo(-60, -96); c.quadraticCurveTo(-78, -34, -30, -22); c.quadraticCurveTo(0, 0, 32, -24); c.quadraticCurveTo(80, -36, 60, -96); c.closePath(); c.fillStyle = '#6B3F2A'; c.fill(); }      // no pot any more: a lump of earth
    else { c.beginPath(); c.moveTo(-74, -92); c.lineTo(74, -92); c.lineTo(56, 0); c.lineTo(-56, 0); c.closePath(); c.fillStyle = '#E0673A'; c.fill(); rrect(c, -84, -112, 168, 34, 9); c.fillStyle = '#F2814E'; c.fill(); }
    for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283; ellipse(c, 14 + 15 * Math.cos(a), -294 + 11 * Math.sin(a), 13, 11, '#FF6FA8', a); } circle(c, 14, -294, 9, '#FFD447');
  });
  paint(() => {
    for (const [dx, dy] of [[-40, -250], [40, -236], [-44, -130], [42, -120], [0, -122], [-94, -200], [92, -176]]) { line(c, dx - 5, dy, dx + 5, dy, 3, '#E9FFD8'); line(c, dx, dy - 5, dx, dy + 5, 3, '#E9FFD8'); }
    const big = m === 'panic' ? 1.35 : 1;
    if (m === 'dizzy') for (const e of [-1, 1]) { ellipse(c, e * 25, -204, 23, 25, '#FFFFFF'); c.beginPath(); for (let i = 0; i <= 36; i++) { const a = i / 36 * 1.8 * 6.283 + e * t * 16, r = 2 + 17 * i / 36; c[i ? 'lineTo' : 'moveTo'](e * 25 + r * Math.cos(a), -204 + r * Math.sin(a)); } c.lineWidth = 5.5; c.lineCap = 'round'; c.strokeStyle = '#141026'; c.stroke(); }
    else for (const e of [-1, 1]) { ellipse(c, e * 23, -204, 18 * big, 21 * big, '#FFFFFF'); circle(c, e * 23 + L[0] * 8, -204 + L[1] * 9, 9 / (m === 'panic' ? 1.3 : 1), '#141026'); circle(c, e * 23 + L[0] * 8 - 3, -207 + L[1] * 9, 3, '#FFFFFF'); }
    if (m === 'panic' || m === 'dizzy') ellipse(c, 0, -158, 13, m === 'dizzy' ? 11 : 17, '#0E3A2A'); else if (m === 'gulp') { c.beginPath(); c.moveTo(-14, -160); c.bezierCurveTo(-6, -168, 4, -150, 14, -160); c.lineWidth = 6; c.strokeStyle = '#0E3A2A'; c.stroke(); } else { c.beginPath(); c.moveTo(-13, -164); c.quadraticCurveTo(0, -152, 13, -164); c.lineWidth = 6; c.strokeStyle = '#0E3A2A'; c.stroke(); }
  });
  if (o.sweat) sweatDrop(c, -52, -240 + 40 * o.sweat, 1.1, 1 - 0.7 * o.sweat);
  c.restore();
}
function msShards(x, y, t0, t, k = 1, z = 1) {                  // the pot, landing out of sight: bits and earth fly up
  const d = t - t0; if (d < 0 || d > 0.9) return; const r = mulberry32(17); screenSpace();
  for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + (r() - 0.5) * 1.9, v = (520 + 620 * r()) * k, px = x + Math.cos(a) * v * d, py = y + Math.sin(a) * v * d + 1500 * d * d, q = (9 + 15 * r()) * z, al = clamp((0.9 - d) * 4); if (al < 0.05) continue; ctx.save(); ctx.translate(px, py); ctx.rotate(d * (r() - 0.5) * 24); ctx.globalAlpha = al; ctx.fillStyle = z > 1 ? ['#5A3324', '#FF9A5C', '#FFB98A'][i % 3] : i % 3 ? '#E0673A' : '#5A3324'; ctx.beginPath(); ctx.moveTo(-q, q * 0.6); ctx.lineTo(0, -q); ctx.lineTo(q, q * 0.5); ctx.closePath(); ctx.fill(); ctx.restore(); }
}

// ---------------------------------------------------------------- the moth
function msMoth(x, y, s, t, rot = 0) {
  const c = ctx, f = 0.35 + 0.65 * Math.abs(Math.sin(t * 34)); c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  actor(() => {
    for (const e of [-1, 1]) { c.save(); c.scale(e * f, 1); c.beginPath(); c.moveTo(4, -8); c.bezierCurveTo(30, -58, 82, -52, 74, -14); c.bezierCurveTo(70, 8, 30, 8, 4, 4); c.closePath(); c.fillStyle = '#E8D3AE'; c.fill(); c.beginPath(); c.moveTo(4, 2); c.bezierCurveTo(30, 6, 56, 22, 42, 40); c.bezierCurveTo(28, 50, 10, 30, 4, 10); c.closePath(); c.fillStyle = '#CDB083'; c.fill(); c.restore(); }
    ellipse(c, 0, 2, 9, 25, '#8A6440');
  });
  paint(() => { for (const e of [-1, 1]) { c.save(); c.scale(e * f, 1); circle(c, 50, -26, 9, '#A4744A'); circle(c, 50, -26, 4, '#FFF3D8'); c.restore(); c.beginPath(); c.moveTo(e * 3, -22); c.quadraticCurveTo(e * 14, -40, e * 22, -44); c.lineWidth = 3; c.strokeStyle = '#6A4628'; c.stroke(); } circle(c, -5, -17, 5, '#FFFFFF'); circle(c, 5, -17, 5, '#FFFFFF'); circle(c, -4, -17, 2.4, '#141026'); circle(c, 6, -17, 2.4, '#141026'); });
  c.restore();
}

// ---------------------------------------------------------------- a bare foot from below, toes up. (x, y) = its heel
// side 1: the big toe on the right. o: {toe [dx, dy] (the big toe reaches), curl 0..1 (the small toes), rot}
function msSole(c, x, y, s, side, o = {}) {
  const P = PAL, cu2 = o.curl || 0, td = o.toe || [0, 0];
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(s * side, s);
  const toe = (tx, ty, r, h, col) => { ellipse(c, tx, ty, r, h, col); };
  ellipse(c, -24, -272, 60, 30, P.skin);                // (no gap between the toes and the ball of the foot)
  for (const [tx, ty, r, h] of [[-80, -262, 18, 23], [-57, -290, 20, 27], [-29, -309, 22, 31], [3, -318, 24, 34]]) toe(tx, ty + cu2 * 16, r, h * (1 - 0.3 * cu2), P.skin);
  c.beginPath(); c.moveTo(-52, -8); c.bezierCurveTo(-70, -70, -58, -130, -88, -196); c.bezierCurveTo(-104, -262, -40, -292, 18, -286); c.bezierCurveTo(74, -282, 92, -236, 76, -190); c.bezierCurveTo(50, -130, 66, -70, 52, -8); c.bezierCurveTo(40, 26, -40, 26, -52, -8); c.closePath(); c.fillStyle = P.skin; c.fill();
  const bx = 47 + td[0] * side, by = -318 + td[1];
  c.beginPath(); c.moveTo(14, -262); c.quadraticCurveTo(4 + td[0] * side * 0.4, -300 + td[1] * 0.4, bx - 36, by + 4); c.arc(bx, by, 37, Math.PI, 0); c.quadraticCurveTo(88 + td[0] * side * 0.4, -290 + td[1] * 0.4, 82, -246); c.closePath(); c.fillStyle = P.skin; c.fill();
  paint(() => {
    ellipse(c, bx, by - 2, 25, 24, 'rgba(255,140,120,0.42)'); ellipse(c, -4, -232, 66, 36, 'rgba(255,140,120,0.30)', 0.1); ellipse(c, 0, -34, 38, 34, 'rgba(255,140,120,0.32)');
    for (const [tx, ty, r] of [[-80, -262, 11], [-57, -290, 12], [-29, -309, 14], [3, -318, 15]]) ellipse(c, tx, ty + cu2 * 16, r, r * 1.1, 'rgba(255,140,120,0.38)');
    c.beginPath(); c.moveTo(-30, -160); c.quadraticCurveTo(4, -128, 34, -150); c.moveTo(-26, -96); c.quadraticCurveTo(2, -84, 28, -98); c.lineWidth = 4; c.strokeStyle = 'rgba(170,80,60,0.35)'; c.lineCap = 'round'; c.stroke();
  });
  c.restore();
  const cs = Math.cos(o.rot || 0), sn = Math.sin(o.rot || 0), q = [side * s * bx, s * (by - 34)];
  return [x + q[0] * cs - q[1] * sn, y + q[0] * sn + q[1] * cs];      // the tip of the big toe
}

// ---------------------------------------------------------------- the scanner room, from the foot of the bed
const MSS = { bore: [560, 716], r: 196 };
function msScanner(cam, t, o = {}) {
  const c = ctx; applyCam(cam);
  const g = c.createLinearGradient(0, 200, 0, 1250); g.addColorStop(0, '#0E4E86'); g.addColorStop(0.6, '#1B86B8'); g.addColorStop(1, '#0F5E93'); c.fillStyle = g; c.fillRect(-500, -500, W + 1000, 1800);
  paint(() => { for (let x = -500; x < W + 500; x += 168) { c.fillStyle = 'rgba(190,240,255,0.10)'; c.fillRect(x, -500, 6, 1800); } });
  const f = c.createLinearGradient(0, 1130, 0, 1920); f.addColorStop(0, '#1C6F9E'); f.addColorStop(1, '#0B3A66'); c.fillStyle = f; c.fillRect(-500, 1130, W + 1000, 1300);
  // the window of the control room, lit; a warning sign
  rrect(c, -40, 440, 240, 210, 14); c.fillStyle = '#E9F4FF'; c.fill(); rrect(c, -24, 456, 208, 178, 8); c.fillStyle = '#FFD98A'; c.fill(); paint(() => { c.fillStyle = 'rgba(120,60,10,0.25)'; c.fillRect(-24, 570, 208, 10); }); { const m = c.getTransform(); wkGlowAt(80, 545, 150, '#FFC860', 0.35); }
  // the machine: a big white ring in a rounded body
  const [bx, by] = MSS.bore, R = MSS.r;
  rrect(c, bx - 372, by - 366, 744, 860, 150); c.fillStyle = '#F2F6FC'; c.fill();
  circle(c, bx, by, R + 96, '#D6E2F2'); circle(c, bx, by, R + 72, '#FFFFFF'); circle(c, bx, by, R + 14, '#7FE9FF'); circle(c, bx, by, R, '#081B3E');
  paint(() => { const q = c.createRadialGradient(bx, by + 30, 10, bx, by, R); q.addColorStop(0, '#1B4C96'); q.addColorStop(0.7, '#0B2452'); q.addColorStop(1, '#06122E'); c.fillStyle = q; c.beginPath(); c.arc(bx, by, R - 2, 0, 7); c.fill(); });
  wkGl((gc) => { gc.lineWidth = 22; gc.strokeStyle = 'rgba(110,235,255,0.55)'; gc.beginPath(); gc.arc(bx, by, R + 8, 0, 7); gc.stroke(); });
  paint(() => { for (let i = 0; i < 4; i++) circle(c, bx - 338 + i * 30, by + 330, 10, i === Math.floor(t * 5) % 4 ? '#4DFFB4' : '#A9BEDD'); if (o.sign !== false) { c.font = '400 62px Anton'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillStyle = '#2A5C9E'; c.fillText('MRI', bx + 318, by - 300); } });
}
function msBed(cam, t) {                                 // the bed sliding out of the bore, a mint blanket over his legs
  const c = ctx, [bx, by] = MSS.bore; applyCam(cam);
  c.beginPath(); c.moveTo(bx - 128, by + 132); c.lineTo(bx + 128, by + 132); c.lineTo(bx + 330, 1500); c.lineTo(bx - 330, 1500); c.closePath(); c.fillStyle = '#E6EEFA'; c.fill();
  c.beginPath(); c.moveTo(bx - 330, 1500); c.lineTo(bx + 330, 1500); c.lineTo(bx + 300, 1760); c.lineTo(bx - 300, 1760); c.closePath(); c.fillStyle = '#9FB6D8'; c.fill();
  c.beginPath(); c.moveTo(bx - 98, by + 146); c.bezierCurveTo(bx - 60, by + 92, bx + 60, by + 92, bx + 98, by + 146); c.lineTo(bx + 196, 1180); c.bezierCurveTo(bx + 120, 1120, bx - 120, 1120, bx - 196, 1180); c.closePath(); c.fillStyle = '#3FD0A8'; c.fill();
  paint(() => { for (const s of [-1, 1]) { c.beginPath(); c.moveTo(bx + s * 28, by + 116); c.quadraticCurveTo(bx + s * 58, 960, bx + s * 92, 1140); c.lineWidth = 9; c.strokeStyle = 'rgba(8,90,80,0.35)'; c.stroke(); } });
}

// ---------------------------------------------------------------- the monitor: a brain in profile, a hand lighting up inside
function msBrainPath(c) {                                 // about 620 wide, 480 tall round (0, 0), facing left
  c.beginPath(); c.moveTo(-300, 30); c.bezierCurveTo(-330, -90, -250, -200, -120, -226); c.bezierCurveTo(-20, -262, 130, -246, 214, -176); c.bezierCurveTo(300, -110, 328, 10, 276, 92); c.bezierCurveTo(250, 140, 190, 150, 150, 140); c.bezierCurveTo(120, 190, 40, 196, 6, 150); c.bezierCurveTo(-60, 176, -150, 160, -176, 104); c.bezierCurveTo(-240, 116, -288, 90, -300, 30); c.closePath();
}
const MS_GYRI = [[[-250, 20], [-190, -40], [-210, -110], [-130, -150]], [[-160, 70], [-110, 0], [-150, -60], [-70, -120], [-40, -200]], [[-60, 110], [-30, 30], [30, 10], [10, -70], [60, -110], [40, -200]], [[70, 110], [80, 30], [140, 20], [130, -60], [180, -120]], [[170, 90], [200, 30], [250, 20], [236, -50]], [[-120, 120], [-40, 80], [60, 90], [140, 60], [230, 70]]];
function msHandShape(c, s = 1) {                          // an open hand, about 250 tall, round (0, 0)
  c.beginPath(); c.lineCap = 'round'; c.lineJoin = 'round';
  const F = [[-58, -10, -86, -78, 30], [-30, -34, -44, -124, 33], [6, -40, 6, -138, 34], [40, -32, 54, -118, 32], [56, 22, 104, -28, 32]];
  for (const [a, b, d, e, w] of F) line(c, a * s, b * s, d * s, e * s, w * s, c.strokeStyle);
}
function msHotHand(c, x, y, s, col, col2) {
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round';
  const F = [[-50, -8, -84, -74, 29], [-26, -30, -42, -120, 32], [6, -36, 8, -134, 33], [38, -28, 56, -114, 31], [50, 26, 104, -22, 31]];
  for (const [a, b, d, e, w] of F) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); }
  rrect(c, -66, -46, 126, 124, 46); c.fillStyle = col; c.fill();
  if (col2) { for (const [a, b, d, e, w] of F) { c.lineWidth = w * 0.42; c.strokeStyle = col2; c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); } rrect(c, -40, -22, 76, 74, 30); c.fillStyle = col2; c.fill(); }
  c.restore();
}
function msScan(cam, t, o = {}) {
  const c = ctx, x = 540, y = 760; applyCam(cam);
  const fl = o.fl || 0, g = c.createRadialGradient(x, y, 120, x, y, 1200); g.addColorStop(0, lerpHexMs('#2A2F8E', '#FF9A2E', 0.85 * fl)); g.addColorStop(0.55, lerpHexMs('#141A58', '#D9501E', 0.8 * fl)); g.addColorStop(1, lerpHexMs('#090C2E', '#6A1A4E', 0.8 * fl)); c.fillStyle = g; c.fillRect(-600, -500, W + 1200, H + 1000);
  // fl: "lit": the hand's light floods the lab
  if (fl > 0.01) paint(() => { for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2 + t * loopW(0.35), r0 = 200, r1 = 1700; c.beginPath(); c.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); c.lineTo(x + Math.cos(a - 0.07) * r1, y + Math.sin(a - 0.07) * r1); c.lineTo(x + Math.cos(a + 0.07) * r1, y + Math.sin(a + 0.07) * r1); c.closePath(); c.fillStyle = rgba('#FFE08A', 0.22 * fl); c.fill(); } });
  // racks of lamps behind it
  paint(() => { for (let i = 0; i < 46; i++) { const px = (hash(i * 3.3) * 1500) - 210, py = 250 + hash(i * 7.1) * 1300, on = Math.sin(t * loopW(2 + 3 * hash(i)) + i) > -0.2; circle(c, px, py, 7, on ? ['#4DFFB4', '#7FE9FF', '#FFD447', '#FF5A6E'][i % 4] : '#22307A'); if (on) wkGlowAt(px, py, 26, ['#4DFFB4', '#7FE9FF', '#FFD447', '#FF5A6E'][i % 4], 0.4); } });
  rrect(c, x - 60, y + 330, 120, 190, 10); c.fillStyle = '#6E7FB8'; c.fill(); rrect(c, x - 230, y + 490, 460, 46, 20); c.fillStyle = '#8FA2DA'; c.fill();
  rrect(c, x - 442, y - 366, 884, 736, 46); c.fillStyle = '#DDE7FA'; c.fill(); rrect(c, x - 404, y - 328, 808, 660, 26); c.fillStyle = '#071838'; c.fill();
  c.save(); rrect(c, x - 404, y - 328, 808, 660, 26); c.clip();
  paint(() => {
    for (let i = -8; i <= 8; i++) { line(c, x + i * 52, y - 330, x + i * 52, y + 334, 2, 'rgba(110,190,255,0.10)'); line(c, x - 406, y + i * 52, x + 406, y + i * 52, 2, 'rgba(110,190,255,0.10)'); }
    c.save(); c.translate(x + 10, y + 34); c.scale(1.08, 1.08);
    msBrainPath(c); const b = c.createLinearGradient(0, -240, 0, 190); b.addColorStop(0, lerpHexMs('#6FA8FF', '#FF7FC0', fl)); b.addColorStop(1, lerpHexMs('#3E5FD8', '#E0418F', fl)); c.fillStyle = b; c.fill(); c.lineWidth = 9; c.strokeStyle = lerpHexMs('#CFE4FF', '#FFF0B8', fl); c.stroke();
    for (const G of MS_GYRI) { smoothPath(c, G); c.lineWidth = 13; c.strokeStyle = fl > 0.5 ? 'rgba(150,20,90,0.42)' : 'rgba(20,40,140,0.42)'; c.lineCap = 'round'; c.stroke(); }
    c.beginPath(); c.moveTo(60, 160); c.bezierCurveTo(70, 210, 110, 250, 120, 300); c.lineTo(176, 300); c.bezierCurveTo(166, 230, 160, 190, 170, 140); c.closePath(); c.fillStyle = lerpHexMs('#4A6BDE', '#D2408F', fl); c.fill(); ellipse(c, 214, 150, 76, 50, lerpHexMs('#5B80EE', '#F0609F', fl), -0.2);
    const k = o.k || 0;
    if (k > 0.01) { const s = lerp(0.3, 1.12, E.outBack(clamp(k), 2.2)) * (1 + 0.035 * Math.sin(t * loopW(9))) * (1 + 0.30 * fl); c.globalAlpha = clamp(k * 2); softDot(c, 0, -70, 250 + 60 * fl, fl > 0.5 ? '#FFB02E' : '#FF8A1E', 0.75); msHotHand(c, 0, -62, s, '#FF9A2E', '#FFF2A8'); c.globalAlpha = 1; }
    c.restore();
    const sy = y - 328 + ((t * loopFracMs(0.5)) % 1) * 660; c.fillStyle = 'rgba(127,233,255,0.16)'; c.fillRect(x - 404, sy, 808, 12);
  });
  c.restore();
  if ((o.k || 0) > 0.01) wkGl((gc) => { gc.save(); gc.translate(x + 10, y + 34); gc.scale(1.08, 1.08); gc.globalAlpha = 0.75 * clamp(o.k); msHotHand(gc, 0, -62, 1.14 * (1 + 0.30 * fl), '#FFA53A', null); gc.restore(); });
}

function msDesk(t) {                                     // the control desk along the bottom of the lab shots (screen space)
  const c = ctx; screenSpace();
  c.beginPath(); c.moveTo(-40, 1636); c.lineTo(W + 40, 1636); c.lineTo(W + 40, H + 40); c.lineTo(-40, H + 40); c.closePath(); c.fillStyle = '#3A4AA8'; c.fill();
  rrect(c, -40, 1604, W + 80, 46, 14); c.fillStyle = '#7D90E6'; c.fill();
  for (let i = 0; i < 9; i++) { const x = 470 + (i % 5) * 84, y = 1712 + Math.floor(i / 5) * 84, on = Math.sin(t * loopW(1.5 + (i % 4) * 0.6) + i * 1.7) > -0.1; rrect(c, x, y, 58, 50, 12); c.fillStyle = on ? ['#FFD447', '#4DFFB4', '#FF5A6E', '#7FE9FF'][i % 4] : '#24307E'; c.fill(); if (on) softDot(gctx, x + 29, y + 25, 44, ['#FFD447', '#4DFFB4', '#FF5A6E', '#7FE9FF'][i % 4], 0.35); }
  // a mug of hot chocolate, steaming: brave, for a snowman
  rrect(c, 890, 1520, 92, 92, 14); c.fillStyle = '#FF5A6E'; c.fill(); c.beginPath(); c.arc(986, 1564, 24, -1.3, 1.3); c.lineWidth = 14; c.strokeStyle = '#FF5A6E'; c.stroke(); ellipse(c, 936, 1522, 46, 11, '#5E2B1E');
  paint(() => { for (const k of [0, 1]) { c.beginPath(); for (let i = 0; i <= 14; i++) { const u = i / 14, x = 918 + k * 34 + 9 * Math.sin(u * 7 + t * loopW(0.9) * 1 + k * 2), y = 1506 - u * 92; c[i ? 'lineTo' : 'moveTo'](x, y); } c.lineWidth = 9; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,0.35)'; c.stroke(); } });
}

// ---------------------------------------------------------------- his skull as a glass dome (head units, the origin = his head's middle)
function msDome(c, k, t, o = {}) {
  if (k <= 0.01) return; const s = E.outBack(clamp(k), 2.0);
  c.save(); c.translate(0, -34); c.scale(s, s);
  // glass
  c.beginPath(); c.moveTo(-74, 0); c.bezierCurveTo(-138, -52, -122, -186, 0, -190); c.bezierCurveTo(122, -186, 138, -52, 74, 0); c.quadraticCurveTo(0, 16, -74, 0); c.closePath(); c.fillStyle = '#35198A'; c.fill();
  // the brain
  c.beginPath(); const B = [[-86, -30], [-104, -78], [-88, -124], [-52, -156], [-8, -168], [44, -160], [86, -130], [104, -84], [88, -32], [40, -10], [-40, -10]];
  c.moveTo((B[0][0] + B[10][0]) / 2, (B[0][1] + B[10][1]) / 2); for (let i = 0; i < B.length; i++) { const p = B[i], n = B[(i + 1) % B.length], m = [(p[0] + n[0]) / 2, (p[1] + n[1]) / 2], d = Math.hypot(m[0], m[1] + 86) || 1; c.quadraticCurveTo(p[0] * 1.1, (p[1] + 86) * 1.1 - 86, m[0], m[1]); } c.closePath(); c.fillStyle = '#D85FD0'; c.fill();
  paint(() => {
    c.strokeStyle = 'rgba(110,20,130,0.45)'; c.lineWidth = 5; c.lineCap = 'round';
    for (const G of [[[-84, -60], [-62, -84], [-78, -110]], [[-52, -146], [-40, -124], [-56, -104]], [[0, -166], [4, -146], [-6, -132]], [[56, -152], [44, -128], [62, -110]], [[92, -98], [70, -84], [86, -56]], [[-30, -14], [-26, -34], [-44, -42]], [[34, -14], [30, -32], [50, -40]]]) { smoothPath(c, G); c.stroke(); }
    ellipse(c, -58, -150, 34, 12, 'rgba(255,255,255,0.55)', -0.55); ellipse(c, -92, -106, 9, 22, 'rgba(255,255,255,0.4)', 0.25);
    c.beginPath(); c.moveTo(-74, 0); c.bezierCurveTo(-138, -52, -122, -186, 0, -190); c.bezierCurveTo(122, -186, 138, -52, 74, 0); c.lineWidth = 5; c.strokeStyle = 'rgba(200,230,255,0.85)'; c.stroke();
  });
  c.restore();
}
// the signature inside it: screen-space, from the head's own frame. toHead(x, y) -> screen; u: how much is written
function msDomeSig(toHead, k, u, z, t) {
  if (k <= 0.01) return; const K = { S: MS_SIG, x: -84, y: -100, s: 158 }, R = [], e = msAt(MS_SIG, u); let cur = null;
  for (let i = 0; i < e.n; i++) { const p = MS_SIG.P[i]; if (!p[2]) { cur = null; continue; } if (!cur) { cur = []; R.push(cur); } cur.push(toHead(K.x + p[0] * K.s, K.y - p[1] * K.s * 0.92)); }
  const w = 7.2 * z * (1 + 0.10 * Math.sin(t * 22)); paint(() => { for (const P of R) if (P.length > 1) poly(ctx, P, w * 1.9, 'rgba(60,0,80,0.55)'); for (const P of R) if (P.length > 1) poly(ctx, P, w * 1.15, '#FFD447'); for (const P of R) if (P.length > 1) poly(ctx, P, w * 0.5, '#FFFFFF'); });
  for (const P of R) if (P.length > 1) poly(gctx, P, w * 3.0, rgba('#FFC72E', 0.7 * k));
}

// ---------------------------------------------------------------- graphics
// the arrow that reads right to left (screen space), drawn on with k
function msBack(x0, x1, y, k, col, w = 22) {
  if (k <= 0.01) return; const e = E.outCubic(clamp(k)), P = []; for (let i = 0; i <= 24; i++) { const u = (i / 24) * e; P.push([lerp(x0, x1, u), y + 34 * Math.sin(Math.PI * u) * 1]); }
  const a = P[P.length - 1], b = P[P.length - 4], an = Math.atan2(a[1] - b[1], a[0] - b[0]);
  screenSpace(); paint(() => {
    for (const [ww, cc] of [[w + 16, '#0B0B1A'], [w, col]]) {
      poly(ctx, P, ww, cc); ctx.save(); ctx.translate(a[0], a[1]); ctx.rotate(an); ctx.beginPath(); ctx.moveTo(48, 0); ctx.lineTo(-22, -46); ctx.lineTo(-22, 46); ctx.closePath(); ctx.lineJoin = 'round'; if (cc === '#0B0B1A') { ctx.lineWidth = 18; ctx.strokeStyle = cc; ctx.stroke(); } ctx.fillStyle = cc; ctx.fill(); ctx.restore();
    }
  });
}
// a small tag: dark pill, coloured text
function msTagW(txt, x, y, k, col, size = 54, rot = 0) {
  if (k <= 0.01) return; const s = E.outBack(clamp(k), 2.2); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.font = `900 ${size}px Montserrat`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText(txt).width + size * 0.95, h = size * 1.55;
  paint(() => { rrect(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = '#0E1030'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = col; ctx.stroke(); ctx.fillStyle = col; ctx.fillText(txt, 0, 3); }); ctx.restore();
}
