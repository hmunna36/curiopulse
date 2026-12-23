// uf_world.js (flip-the-face, 24 Dec 2026): the places. Loaded after uf_face.js, before uf_cast.js and scenes.js.
//   ufChimney(t, who, o)   a brick fireplace on Christmas Eve seen from the room: the firebox, `who()` hanging in it, then the brick front with
//                          its stone arch, a garland with lit bulbs, two stockings. World units; his head's middle is at UF_HD
//   ufParlour(t, o)        the living room beside it: wallpaper, a night window with snow, the tree with lit bulbs, presents, a wooden floor
//   ufWheel(x, y, R, rot, t, face)   a peppermint wheel on a stand with a hole in the middle for his head (`face(c)` in wheel units, R = 1 unit * R)
//   ufDesk(t, o)           FACE CHECK: a sign with a lamp, a window for the face (o.face(c)), a counter; o.alarm 0..1, o.txt, o.col
//   ufLab(t, o)            a tiled lab with a touch screen (o.face(c)) and a grape chute
//   ufPhone(x, y, s, rot, o)   a phone whose screen shows UF_SNAP (frame 0 of this Short), hairy fingers round it
//   ufFlipSign(x, y, s, t, k)  a phone that turns over between two arrows; ufCard(c, x, y, w, h, rot, lines, col)   a white card on a stick
'use strict';
const UF_HD = [540, 850], UF_S = 4.5;
let UF_SNAP = null;
const UW = { brick: ['#B9482F', '#A83E2A', '#C75538', '#9E3826'], mortar: '#6B2418', stone: '#F0D3A2', stoneSh: '#C99C64', fire: '#3A1712', fireDk: '#170807', pine: '#0E8A48', pineDk: '#0A5F36', wall: '#0E6A66', wallDk: '#0B524F', wood: '#A65A2A', woodDk: '#7C3D1B' };
const UBULB = ['#FFC53D', '#FF4B5C', '#4FB6FF', '#5BE37A', '#FF7AD0'];

function ufBricks(c, x0, y0, x1, y1, bw, bh, cols, seed) {
  for (let r = 0, y = y0; y < y1; y += bh, r++) for (let x = x0 - (r % 2 ? bw / 2 : 0); x < x1; x += bw) { const h = hash(r * 31.7 + Math.round(x) * 0.37 + seed); rrect(c, x + 4, y + 4, bw - 8, bh - 8, 7); c.fillStyle = cols[Math.floor(h * cols.length)]; c.fill(); }
}
function ufArchPath(c, d = 0) {                          // the opening; d widens it
  c.moveTo(120 - d, 1660); c.lineTo(120 - d, 560); c.bezierCurveTo(120 - d, 330 - d, 300, 262 - d, 540, 262 - d); c.bezierCurveTo(780, 262 - d, 960 + d, 330 - d, 960 + d, 560); c.lineTo(960 + d, 1660);
}
const UARCH = (u) => {                                   // a point on the arch's outer edge, u 0..1 left foot to right foot
  const P = [[84, 1500], [84, 1200], [84, 900], [84, 620], [120, 420], [250, 292], [400, 236], [540, 222], [680, 236], [830, 292], [960, 420], [996, 620], [996, 900], [996, 1200], [996, 1500]], s = u * (P.length - 1), i = Math.min(P.length - 2, Math.floor(s)), f = s - i;
  return [lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f)];
};
function ufBulb(x, y, r, col, t, i, a = 1) {
  const tw = 0.62 + 0.38 * Math.sin(t * loopW(3 + (i % 3)) + i * 2.1);
  ellipse(ctx, x, y, r, r * 1.22, col); paint(() => ellipse(ctx, x - r * 0.3, y - r * 0.4, r * 0.26, r * 0.42, 'rgba(255,255,255,0.85)')); wkGlowAt(x, y, r * 3.6, col, 0.36 * tw * a); wkGlowAt(x, y, r * 1.2, '#FFFFFF', 0.34 * tw * a);
}
function ufSprig(c, x, y, s, a, col) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); for (let i = 0; i < 7; i++) { const q = -1.15 + i * 0.383; c.moveTo(0, 0); c.lineTo(Math.cos(q) * s, Math.sin(q) * s); } c.lineWidth = s * 0.2; c.lineCap = 'round'; c.strokeStyle = col; c.stroke(); c.restore(); }
function ufStocking(c, x, y, s, col, sway) {
  c.save(); c.translate(x, y); c.rotate(sway); c.scale(s, s);
  c.beginPath(); c.moveTo(-38, 30); c.lineTo(40, 30); c.lineTo(42, 150); c.quadraticCurveTo(44, 200, -4, 226); c.quadraticCurveTo(-60, 252, -86, 216); c.quadraticCurveTo(-98, 186, -62, 172); c.quadraticCurveTo(-36, 160, -38, 128); c.closePath(); c.fillStyle = col; c.fill();
  ufRR(c, -48, 0, 98, 46, 16, '#FFFFFF'); paint(() => { ellipse(c, -66, 208, 26, 20, '#FFFFFF', -0.4); c.beginPath(); c.moveTo(8, 0); c.quadraticCurveTo(22, -26, 34, 0); c.lineWidth = 6; c.strokeStyle = '#FFFFFF'; c.stroke(); }); c.restore();
}
function ufChimney(t, who, o = {}) {
  const c = ctx;
  const g = c.createLinearGradient(0, 240, 0, 1660); g.addColorStop(0, '#2A0F0E'); g.addColorStop(0.45, '#5A241A'); g.addColorStop(1, '#7A3320'); c.fillStyle = g; c.fillRect(90, 220, 900, 1460);
  paint(() => { c.globalAlpha = 0.55; ufBricks(c, 100, 240, 980, 1640, 176, 78, ['#4A1D15', '#5B251A', '#421811', '#68301F'], 9); c.globalAlpha = 1; const s = c.createLinearGradient(0, 230, 0, 700); s.addColorStop(0, 'rgba(10,3,6,0.92)'); s.addColorStop(1, 'rgba(10,3,6,0)'); c.fillStyle = s; c.fillRect(90, 220, 900, 500); });
  for (const [x, y, r, a] of [[330, 1600, 46, 0.05], [560, 1612, 50, -0.04], [770, 1598, 44, 0.08]]) { c.save(); c.translate(x, y); c.rotate(a); ufRR(c, -170, -r, 340, r * 2, r, '#8C4C26'); ellipse(c, 168, 0, r * 0.62, r, '#E9B26C'); paint(() => { c.beginPath(); c.ellipse(168, 0, r * 0.34, r * 0.56, 0, 0, 7); c.lineWidth = 5; c.strokeStyle = '#B97A3C'; c.stroke(); }); c.restore(); }
  who();
  // the brick front, with the opening cut out of it
  c.beginPath(); c.rect(-900, -700, 2880, 2400); c.moveTo(120, 1700); ufArchPath(c, 0); c.lineTo(960, 1700); c.closePath(); c.fillStyle = UW.mortar; c.fill('evenodd');
  paint(() => { c.save(); c.beginPath(); c.rect(-900, -700, 2880, 2400); c.moveTo(66, 1700); ufArchPath(c, 54); c.lineTo(1014, 1700); c.closePath(); c.clip('evenodd'); ufBricks(c, -900, -690, 1980, 1700, 168, 76, UW.brick, 3); c.restore(); });
  c.beginPath(); c.moveTo(66, 1700); ufArchPath(c, 54); c.lineTo(1014, 1700); c.lineTo(960, 1700); c.lineTo(960, 560); c.bezierCurveTo(960, 330, 780, 262, 540, 262); c.bezierCurveTo(300, 262, 120, 330, 120, 560); c.lineTo(120, 1700); c.closePath(); c.fillStyle = UW.stone; c.fill();
  paint(() => { c.lineWidth = 5; c.strokeStyle = UW.stoneSh; c.lineCap = 'butt'; for (const [a, b, d, e] of [[66, 700, 120, 700], [66, 880, 120, 880], [66, 1060, 120, 1060], [66, 1240, 120, 1240], [66, 1420, 120, 1420], [960, 700, 1014, 700], [960, 880, 1014, 880], [960, 1060, 1014, 1060], [960, 1240, 1014, 1240], [960, 1420, 1014, 1420], [92, 452, 146, 478], [186, 320, 226, 362], [352, 232, 372, 286], [540, 208, 540, 262], [728, 232, 708, 286], [894, 320, 854, 362], [988, 452, 934, 478]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); } });
  // the garland over the arch
  for (let i = 0; i <= 64; i++) { const u = 0.13 + 0.74 * i / 64, [x, y] = UARCH(u), a = hash(i * 7.3) * 6.28; ufSprig(c, x + (hash(i) - 0.5) * 22, y + (hash(i + 50) - 0.5) * 22, 46, a, i % 2 ? UW.pine : UW.pineDk); }
  for (let i = 0; i < 17; i++) { const [x, y] = UARCH(0.15 + 0.70 * i / 16); ufBulb(x + (i % 2 ? 12 : -12), y + 6, 15, UBULB[i % 5], t, i); }
  // the hearth: a stone slab, a rug, a plate of cookies and a glass of milk
  ufRR(c, -900, 1640, 2880, 90, 18, '#E8CBA0'); paint(() => { c.fillStyle = '#C99C64'; c.fillRect(-900, 1712, 2880, 18); for (let i = 0; i < 16; i++) c.fillRect(-840 + i * 188, 1640, 6, 74); });
  c.fillStyle = UW.wood; c.fillRect(-900, 1730, 2880, 1200); ufRR(c, -260, 1764, 1600, 900, 60, '#C9202F'); paint(() => { rrect(c, -226, 1798, 1532, 832, 40); c.lineWidth = 16; c.strokeStyle = '#FFE1A6'; c.stroke(); });
}

// ---------------------------------------------------------------- the living room beside the chimney
function ufTree(x, y, s, t, seed = 0) {                  // foot of the trunk; 1000 px tall at s 1
  const c = ctx; c.save(); c.translate(x, y); c.scale(s, s);
  ufRR(c, -40, -110, 80, 120, 10, '#6A3A1C');
  for (const [yy, w, h, col] of [[-80, 330, 330, '#0C7A40'], [-290, 268, 290, '#0E8A48'], [-480, 204, 250, '#109A50'], [-650, 140, 220, '#12AA58']]) { c.beginPath(); c.moveTo(0, yy - h); c.quadraticCurveTo(w * 0.36, yy - h * 0.36, w, yy); for (let i = 0; i < 6; i++) { const a = w - (i + 0.5) * w / 3, b = w - (i + 1) * w / 3; c.quadraticCurveTo(a, yy + 34, b, yy - 4); } c.quadraticCurveTo(-w * 0.36, yy - h * 0.36, 0, yy - h); c.closePath(); c.fillStyle = col; c.fill(); }
  for (let i = 0; i < 22; i++) { const v = (i + 0.5) / 22, yy = -110 - v * 700, w = lerp(270, 44, v), xx = Math.sin(i * 2.4 + 1) * w * 0.86; if (i % 3 === 0) { circle(c, xx, yy, 25, UBULB[(i + 1) % 5]); paint(() => ellipse(c, xx - 8, yy - 9, 6, 8, 'rgba(255,255,255,0.8)', 0.5)); } else ufBulb(xx, yy, 12, UBULB[i % 5], t, i + seed); }
  c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 28 : 66; c.lineTo(Math.cos(a) * r, -880 + Math.sin(a) * r); } c.closePath(); c.fillStyle = '#FFD447'; c.fill(); wkGlowAt(0, -880, 170, '#FFC53D', 0.5); c.restore();
}
function ufGift(c, x, y, w, h, col, rib) { ufRR(c, x - w / 2, y - h, w, h, 10, col); ufRR(c, x - w / 2 - 7, y - h - 6, w + 14, h * 0.24, 9, col); ufRR(c, x - w * 0.09, y - h - 6, w * 0.18, h + 6, 3, rib); for (const s of [-1, 1]) ellipse(c, x + s * w * 0.15, y - h - 20, w * 0.16, w * 0.09, rib, s * 0.45); }
function ufWindow(c, x, y, w, h, t) {
  ufRR(c, x - 26, y - 26, w + 52, h + 52, 18, '#FFFFFF'); ufRR(c, x, y, w, h, 8, '#16307A');
  paint(() => { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#101F66'); g.addColorStop(1, '#3B62C4'); c.fillStyle = g; c.fillRect(x, y, w, h); circle(c, x + w * 0.7, y + h * 0.24, w * 0.12, '#FFF6D8'); c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + h * 0.82); c.quadraticCurveTo(x + w * 0.4, y + h * 0.72, x + w, y + h * 0.86); c.lineTo(x + w, y + h); c.closePath(); c.fillStyle = '#E6EEFF'; c.fill();
    for (let i = 0; i < 26; i++) { const u = (hash(i) + t * (0.09 + 0.05 * hash(i + 9)) / 1) % 1; circle(c, x + 8 + (w - 16) * ((hash(i + 40) + 0.03 * Math.sin(t * 1.3 + i)) % 1), y + 6 + (h - 12) * u, 3 + 3.4 * hash(i + 3), '#FFFFFF'); } });
  ufRR(c, x + w / 2 - 8, y, 16, h, 2, '#FFFFFF'); ufRR(c, x, y + h * 0.46, w, 16, 2, '#FFFFFF'); ufRR(c, x - 44, y + h + 22, w + 88, 30, 8, '#FFFFFF');
}
function ufParlour(t, o = {}) {
  const c = ctx; c.fillStyle = UW.wall; c.fillRect(-900, -900, 2880, 2400);
  paint(() => { for (let r = 0; r < 20; r++) for (let q = 0; q < 24; q++) { const x = -880 + q * 124 + (r % 2 ? 62 : 0), y = -860 + r * 116; c.save(); c.translate(x, y); c.rotate(Math.PI / 4); c.fillStyle = r % 2 ? 'rgba(255,212,90,0.30)' : 'rgba(190,255,236,0.16)'; c.fillRect(-9, -9, 18, 18); c.restore(); } });
  const fy = o.floor || 1490; ufRR(c, -900, fy - 150, 2880, 160, 0, '#F3E3C4'); paint(() => { c.fillStyle = '#D9C096'; c.fillRect(-900, fy - 150, 2880, 12); c.fillRect(-900, fy - 22, 2880, 10); });
  c.fillStyle = UW.wood; c.fillRect(-900, fy, 2880, 1400); paint(() => { c.strokeStyle = UW.woodDk; c.lineWidth = 6; for (const y of [58, 142, 262, 420]) { c.beginPath(); c.moveTo(-900, fy + y); c.lineTo(1980, fy + y); c.stroke(); } for (let i = 0; i < 26; i++) { const r = i % 4, y0 = [0, 58, 142, 262][r], y1 = [58, 142, 262, 420][r], x = -860 + i * 112; c.beginPath(); c.moveTo(x, fy + y0); c.lineTo(x, fy + y1); c.stroke(); } });
  if (o.win !== false) ufWindow(c, o.winX === undefined ? -40 : o.winX, o.winY || 420, 330, 480, t);
  if (o.tree !== false) ufTree(o.treeX || 1010, fy + 40, o.treeS || 1.08, t);
}
// the peppermint wheel: rot turns it with the head in the middle; R = its radius
function ufWheel(x, y, R, rot, t, face, o = {}) {
  const c = ctx; c.lineCap = 'round';
  if (o.stand !== false) { for (const s of [-1, 1]) line(c, x + s * R * 0.16, y + R * 0.4, x + s * R * 0.78, y + R * 1.98, R * 0.13, '#8C4A1C'); line(c, x - R * 0.62, y + R * 1.62, x + R * 0.62, y + R * 1.62, R * 0.1, '#A65A2A'); }
  c.save(); c.translate(x, y);
  circle(c, 0, 0, R * 0.8, '#0B5D4C'); c.save(); c.rotate(rot); actor(() => face(c)); c.restore();
  const ring = (a, b, col) => { c.beginPath(); c.arc(0, 0, R * b, 0, Math.PI * 2); c.closePath(); c.moveTo(R * a, 0); c.arc(0, 0, R * a, 0, Math.PI * 2, true); c.closePath(); c.fillStyle = col; c.fill('evenodd'); };
  ring(0.99, 1.09, CHP.gold); ring(0.725, 1.0, '#FFFFFF');
  paint(() => {
    c.save(); c.rotate(rot); const N = 9; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, b = a + Math.PI / N, tw = 0.5; c.beginPath(); for (let k = 0; k <= 8; k++) { const q = k / 8, r = R * lerp(0.725, 1, q), z = a + tw * q; c.lineTo(Math.cos(z) * r, Math.sin(z) * r); } for (let k = 8; k >= 0; k--) { const q = k / 8, r = R * lerp(0.725, 1, q), z = b + tw * q; c.lineTo(Math.cos(z) * r, Math.sin(z) * r); } c.closePath(); c.fillStyle = CHP.red; c.fill(); } c.restore();
    c.beginPath(); c.arc(0, 0, R, 0, 7); c.lineWidth = R * 0.03; c.strokeStyle = '#D18F14'; c.stroke();
    c.beginPath(); c.arc(0, 0, R * 0.725, 0, 7); c.lineWidth = R * 0.036; c.strokeStyle = CHP.gold; c.stroke();
  });
  for (let i = 0; i < 24; i++) { const a = rot + i / 24 * Math.PI * 2, on = (i + Math.floor(t * 7)) % 3 === 0; circle(c, Math.cos(a) * R * 1.045, Math.sin(a) * R * 1.045, R * 0.026, on ? '#FFFFFF' : '#FFE9A8'); wkGlowAt(Math.cos(a) * R * 1.045, Math.sin(a) * R * 1.045, R * 0.1, '#FFD98A', on ? 0.55 : 0.2); }
  c.restore();
}

// ---------------------------------------------------------------- FACE CHECK
const UDW = { x: 716, y: 770, w: 520, h: 640 };           // the window
function ufDesk(t, o = {}) {
  const c = ctx, al = o.alarm || 0, bl = al > 0 ? 0.55 + 0.45 * Math.sin(t * 26) : 0;
  const g = c.createLinearGradient(0, 200, 0, 1500); g.addColorStop(0, '#2C2FA8'); g.addColorStop(1, '#4C3CCB'); c.fillStyle = g; c.fillRect(-900, -900, 2880, 2900);
  paint(() => { c.strokeStyle = 'rgba(255,255,255,0.10)'; c.lineWidth = 5; for (let i = 0; i < 26; i++) { c.beginPath(); c.moveTo(-900 + i * 112, -900); c.lineTo(-900 + i * 112, 1500); c.stroke(); } if (al) { c.fillStyle = `rgba(255,30,60,${0.40 * al * (0.6 + 0.4 * bl)})`; c.fillRect(-900, -900, 2880, 2900); } });
  // the window and who is in it
  const { x, y, w, h } = UDW; ufRR(c, x - w / 2 - 26, y - h / 2 - 26, w + 52, h + 52, 40, al > 0.5 ? '#FF3B52' : '#FFC53D'); ufRR(c, x - w / 2, y - h / 2, w, h, 24, '#0F6E86');
  c.save(); rrect(c, x - w / 2, y - h / 2, w, h, 24); c.clip(); paint(() => { const q = c.createRadialGradient(x, y, 40, x, y, h * 0.62); q.addColorStop(0, al > 0.5 ? '#FF9A6B' : '#3FC6D9'); q.addColorStop(1, al > 0.5 ? '#B3202E' : '#0F6E86'); c.fillStyle = q; c.fillRect(x - w / 2, y - h / 2, w, h); for (let i = 0; i < 9; i++) { c.fillStyle = 'rgba(255,255,255,0.14)'; c.fillRect(x - w / 2, y - h / 2 + 30 + i * 72, 46 - (i % 2) * 16, 6); } }); c.restore();
  if (o.face) actor(() => { c.save(); c.translate(x, y); o.face(c); c.restore(); });
  // a garland with bulbs over the wall, two notices, a key rack
  for (let i = 0; i <= 46; i++) { const u = i / 46, gx = -60 + u * 1240, gy = 250 + 54 * Math.abs(Math.sin(u * Math.PI * 3)); ufSprig(c, gx, gy + (hash(i + 50) - 0.5) * 18, 40, hash(i * 7.3) * 6.28, i % 2 ? UW.pine : UW.pineDk); }
  for (let i = 0; i < 15; i++) { const u = (i + 0.5) / 15; ufBulb(-60 + u * 1240, 256 + 54 * Math.abs(Math.sin(u * Math.PI * 3)), 14, UBULB[i % 5], t, i); }
  for (const [nx, ny, nr, w, ic] of [[92, 560, -0.05, 128, 0], [246, 566, 0.04, 128, 1]]) { c.save(); c.translate(nx, ny); c.rotate(nr); ufRR(c, -w / 2, -78, w, 150, 8, '#FFF3D6'); paint(() => { circle(c, 0, -66, 8, '#E8283A'); if (ic) { c.beginPath(); c.moveTo(-34, -8); c.quadraticCurveTo(0, 34, 34, -8); c.closePath(); c.fillStyle = '#C94A4A'; c.fill(); } else for (const q of [-24, 24]) { ellipse(c, q, 0, 19, 15, '#FFFFFF'); c.lineWidth = 4; c.strokeStyle = '#2A1B14'; c.beginPath(); c.ellipse(q, 0, 19, 15, 0, 0, 7); c.stroke(); circle(c, q, 0, 7, '#2A1B14'); } line(c, -40, 46, 40, 46, 7, '#D9C096'); }); c.restore(); }
  // the sign and its lamp (clear of the channel's name, which sits at x 118 or x 962, y 430)
  if (o.sign !== false) {
    const sx = 555, sy = 432, sw = 440; ufRR(c, sx - sw / 2, sy - 56, sw, 108, 26, '#15103F'); paint(() => { rrect(c, sx - sw / 2 + 9, sy - 47, sw - 18, 90, 20); c.lineWidth = 6; c.strokeStyle = o.col || '#5BE37A'; c.stroke(); c.font = '400 70px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = o.col || '#5BE37A'; c.fillText(o.txt || 'FACE CHECK', sx, sy + 2, sw - 50); });
    gctx.save(); gctx.globalAlpha = 0.34; gctx.font = '400 70px Anton'; gctx.textAlign = 'center'; gctx.textBaseline = 'middle'; gctx.fillStyle = o.col || '#5BE37A'; gctx.fillText(o.txt || 'FACE CHECK', sx, sy + 2, sw - 50); gctx.restore();
    const lx = 555, ly = 340; ufRR(c, lx - 44, ly + 10, 88, 28, 8, '#C9CCEA'); c.beginPath(); c.moveTo(lx - 36, ly + 12); c.lineTo(lx - 36, ly - 16); c.quadraticCurveTo(lx, ly - 66, lx + 36, ly - 16); c.lineTo(lx + 36, ly + 12); c.closePath(); c.fillStyle = al > 0.1 ? '#FF3048' : '#5BE37A'; c.fill(); wkGlowAt(lx, ly - 10, 200, al > 0.1 ? '#FF3048' : '#5BE37A', al > 0.1 ? 0.35 + 0.5 * bl : 0.25);
  }
}
// who else is in the queue: a snowman, a gingerbread man, a reindeer (head units, about as wide as his head)
function ufGuest(c, kind, t) {
  if (kind === 0) {
    circle(c, 0, 8, 66, '#FFFFFF'); ufRR(c, -58, -58, 116, 15, 7, '#23233F'); ufRR(c, -38, -112, 76, 60, 8, '#23233F'); ufRR(c, -38, -72, 76, 14, 2, '#E8283A');
    paint(() => { circle(c, -22, -8, 8, '#23233F'); circle(c, 22, -8, 8, '#23233F'); circle(c, -25, -11, 2.6, '#FFFFFF'); circle(c, 19, -11, 2.6, '#FFFFFF'); for (let i = 0; i < 6; i++) { const a = 0.5 + i * 0.43; circle(c, Math.cos(a) * 37, 10 + Math.sin(a) * 31, 4.4, '#23233F'); } ellipse(c, -40, 16, 11, 7, 'rgba(255,130,150,0.4)'); ellipse(c, 40, 16, 11, 7, 'rgba(255,130,150,0.4)'); });
    c.beginPath(); c.moveTo(-6, 2); c.lineTo(44, 14); c.lineTo(-5, 18); c.closePath(); c.fillStyle = '#FF8A2A'; c.fill();
  } else if (kind === 1) {
    circle(c, 0, 4, 68, '#C9803F'); paint(() => { c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i <= 40; i++) { const a = Math.PI * 2 * i / 40, r = 57 + (i % 2 ? 4 : -1); c.lineTo(Math.cos(a) * r, 4 + Math.sin(a) * r); } c.closePath(); c.lineWidth = 4.6; c.strokeStyle = '#FFF7E8'; c.stroke(); circle(c, -21, -8, 8.5, '#3A1E10'); circle(c, 21, -8, 8.5, '#3A1E10'); circle(c, -23.5, -11, 2.8, '#FFFFFF'); circle(c, 18.5, -11, 2.8, '#FFFFFF'); c.beginPath(); c.moveTo(-28, 18); c.quadraticCurveTo(0, 50, 28, 18); c.lineWidth = 7; c.strokeStyle = '#FFF7E8'; c.stroke(); circle(c, 0, 8, 7, '#E8283A'); });
  } else {
    for (const q of [-1, 1]) { c.save(); c.scale(q, 1); c.lineCap = 'round'; c.strokeStyle = '#C99C64'; c.lineWidth = 11; c.beginPath(); c.moveTo(24, -52); c.quadraticCurveTo(40, -88, 66, -98); c.moveTo(40, -78); c.quadraticCurveTo(38, -98, 46, -114); c.stroke(); ellipse(c, 62, -30, 23, 12, '#8A5530', -0.45); c.restore(); }
    c.beginPath(); c.moveTo(0, -62); c.bezierCurveTo(48, -62, 56, -20, 46, 18); c.bezierCurveTo(44, 62, 30, 80, 0, 80); c.bezierCurveTo(-30, 80, -44, 62, -46, 18); c.bezierCurveTo(-56, -20, -48, -62, 0, -62); c.closePath(); c.fillStyle = '#A86A3C'; c.fill();
    paint(() => { ellipse(c, 0, 50, 35, 28, '#D9A878'); for (const q of [-19, 19]) { ellipse(c, q, -8, 11, 14, '#FFFFFF'); circle(c, q, -5, 7, '#23140E'); circle(c, q - 2.4, -8, 2.4, '#FFFFFF'); } c.beginPath(); c.moveTo(-15, 60); c.quadraticCurveTo(0, 73, 15, 60); c.lineWidth = 4.6; c.lineCap = 'round'; c.strokeStyle = '#5A2A16'; c.stroke(); }); circle(c, 0, 34, 16, '#F0334A'); paint(() => circle(c, -5, 28, 5, '#FFC4CC'));
  }
}
function ufCounter(t) {                                   // in front of the brain
  { const c = ctx, mx = 72; paint(() => { for (let i = 0; i < 3; i++) { const a = (t * 0.5 + i / 3) % 1; circle(c, mx + 34 + i * 14 + 9 * Math.sin(t * 3 + i * 2), 992 - 90 * a, 13 + 12 * a, `rgba(255,255,255,${0.24 * Math.sin(Math.PI * a)})`); } }); }
  const c = ctx; ufRR(c, -900, 1096, 2880, 60, 14, '#FFC53D'); ufRR(c, -900, 1146, 2880, 900, 0, '#2A1F8C'); paint(() => { for (let i = 0; i < 16; i++) { ufRR(c, -870 + i * 190, 1186, 160, 420, 18, 'rgba(140,130,255,0.26)'); } });
  // on the counter: a mug, a call bell
  ufRR(c, 40, 1008, 88, 90, 14, '#FFFFFF'); paint(() => { c.beginPath(); c.arc(36, 1052, 22, 1.7, 4.6); c.lineWidth = 12; c.strokeStyle = '#FFFFFF'; c.stroke(); circle(c, 84, 1052, 20, '#FF93B0'); });
  c.beginPath(); c.arc(1012, 1096, 46, Math.PI, 0); c.closePath(); c.fillStyle = CHP.gold; c.fill(); circle(c, 1012, 1046, 9, '#D18F14'); ufRR(c, 958, 1090, 108, 14, 6, '#D18F14');
}

// ---------------------------------------------------------------- the lab with the touch screen
const ULS = { x: 690, y: 770, w: 560, h: 600 };
function ufLab(t, o = {}) {
  const c = ctx; c.fillStyle = '#38B9C9'; c.fillRect(-900, -900, 2880, 2900);      // a strong teal: pale tiles measured 42 % saturation against 60-79 everywhere else
  paint(() => { c.strokeStyle = 'rgba(10,92,116,0.34)'; c.lineWidth = 5; for (let i = 0; i < 24; i++) { c.beginPath(); c.moveTo(-900 + i * 124, -900); c.lineTo(-900 + i * 124, 1420); c.stroke(); c.beginPath(); c.moveTo(-900, -900 + i * 124); c.lineTo(1980, -900 + i * 124); c.stroke(); } });
  c.beginPath(); for (let i = 0; i <= 60; i++) { const x = -300 + i * 28, y = 380 + 58 * Math.sin((i / 60) * Math.PI * 4) + 10 * hash(i); if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.lineWidth = 30; c.lineJoin = 'round'; c.strokeStyle = '#F0334A'; c.stroke(); paint(() => { for (let i = 0; i < 60; i++) { const x = -300 + i * 28, y = 380 + 58 * Math.sin((i / 60) * Math.PI * 4); line(c, x - 9, y - 16 + 8 * hash(i), x + 9, y + 14 - 8 * hash(i + 4), 5, i % 2 ? '#FFD447' : '#FF8A98'); } });
  ufRR(c, 56, 470, 330, 100, 20, '#1B2A86'); paint(() => { rrect(c, 65, 479, 312, 82, 14); c.lineWidth = 5; c.strokeStyle = '#FFFFFF'; c.stroke(); c.font = '400 60px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#FFFFFF'; c.fillText('CHIMP LAB', 221, 523, 280); });
  c.fillStyle = '#2B62C4'; c.fillRect(-900, 1420, 2880, 900); paint(() => { c.fillStyle = '#1F4C9E'; c.fillRect(-900, 1420, 2880, 16); });
  const { x, y, w, h } = ULS; line(c, x, y + h / 2, x, 1470, 60, '#7C8AA6'); ufRR(c, x - 150, 1440, 300, 46, 20, '#66738F');
  ufRR(c, x - w / 2 - 34, y - h / 2 - 34, w + 68, h + 68, 46, '#2B2F55'); ufRR(c, x - w / 2, y - h / 2, w, h, 20, o.col || '#FFE08A');
  c.save(); rrect(c, x - w / 2, y - h / 2, w, h, 20); c.clip(); paint(() => { const q = c.createRadialGradient(x, y, 40, x, y, h * 0.62); q.addColorStop(0, '#FFF6D6'); q.addColorStop(1, o.col || '#FFC860'); c.fillStyle = q; c.fillRect(x - w / 2, y - h / 2, w, h); }); c.restore();
  if (o.face) actor(() => { c.save(); c.translate(x, y); o.face(c); c.restore(); });
}

// ---------------------------------------------------------------- signs, the phone
function ufCard(c, x, y, w, h, rot, lines, col, k = 1) {
  if (k < 0.02) return; c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k);
  ufRR(c, -w / 2, -h / 2, w, h, 16, '#FFFFFF'); paint(() => { rrect(c, -w / 2 + 9, -h / 2 + 9, w - 18, h - 18, 10); c.lineWidth = 6; c.strokeStyle = col; c.stroke(); const n = lines.length, f = Math.min(h / n * 0.72, 200); c.font = `400 ${f}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle'; const m = Math.max(...lines.map((l) => c.measureText(l).width)), q = Math.min(1, (w - 44) / m); c.font = `400 ${f * q}px Anton`; c.fillStyle = col; lines.forEach((l, i) => c.fillText(l, 0, (i - (n - 1) / 2) * f * q * 1.16 + 4)); });
  c.restore();
}
function ufFlipSign(x, y, s, t, k, rot) {                 // screen space: a phone turning over, two arrows round it
  if (k < 0.02) return; const c = ctx; c.save(); c.translate(x, y); c.scale(s * k, s * k); paint(() => { circle(c, 0, 0, 166, '#FFFFFF'); circle(c, 0, 0, 155, '#2B2FA8'); });
  paint(() => {
    for (const [w, col] of [[30, '#0B0B1A'], [17, '#FFD447']]) for (const b of [0, Math.PI]) { c.beginPath(); c.arc(0, 0, 118, b - 0.95, b + 0.55); c.lineWidth = w; c.lineCap = 'round'; c.strokeStyle = col; c.stroke(); const e = b + 0.62, X = Math.cos(e) * 118, Y = Math.sin(e) * 118; c.save(); c.translate(X, Y); c.rotate(e + Math.PI / 2); c.beginPath(); c.moveTo(-6, -31); c.lineTo(44, 0); c.lineTo(-6, 31); c.closePath(); if (w > 20) { c.lineWidth = 16; c.lineJoin = 'round'; c.stroke(); } c.fillStyle = col; c.fill(); c.restore(); }
    c.rotate(rot); ufRR(c, -51, -86, 102, 172, 22, '#0B0B1A'); ufRR(c, -43, -78, 86, 156, 15, '#FFFFFF'); ufRR(c, -34, -64, 68, 128, 7, '#4FB6FF');
    circle(c, 0, 4, 25, '#FFD9B8'); circle(c, -9, 10, 4, '#2A1B14'); circle(c, 9, 10, 4, '#2A1B14'); c.beginPath(); c.arc(0, -4, 10, Math.PI + 0.3, -0.3); c.lineWidth = 4; c.strokeStyle = '#2A1B14'; c.stroke(); ufRR(c, -14, -74, 28, 6, 3, '#0B0B1A');
  });
  c.restore();
}
function ufPhone(x, y, s, rot, o = {}) {                  // its screen is 432 x 768 at s 1; o.off 0..1 = its hand lets go
  const c = ctx, f = o.off || 0; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  actor(() => { for (const q of [40, 104, 168, 230]) line(c, -196 - 170 * f, q + 14, -258 - 170 * f, q, 48, CHP.skinDk); });
  ufRR(c, -238, -412, 476, 824, 58, '#1B1740'); paint(() => { c.lineWidth = 8; c.strokeStyle = '#8D7BFF'; rrect(c, -234, -408, 468, 816, 54); c.stroke(); });
  ufRR(c, -216, -384, 432, 768, 34, '#5A2A22'); if (UF_SNAP) { c.save(); rrect(c, -216, -384, 432, 768, 34); c.clip(); c.drawImage(UF_SNAP, -216, -384, 432, 768); c.restore(); }
  actor(() => { for (const q of [40, 104, 168, 230]) { line(c, -262 - 170 * f, q, -216 - 170 * f, q - 8, 44, CHP.ear); paint(() => ellipse(c, -206 - 170 * f, q - 9, 11, 13, CHP.skinHi)); } });
  c.restore();
}
function ufStopSign(x, y, s, rot, k) {                     // a red paddle; (x, y) = the hand on its stick
  if (k < 0.02) return; const c = ctx; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s * k, s * k);
  line(c, 0, 26, 0, -110, 17, '#F3E3C4'); const oct = (r) => { c.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; c.lineTo(Math.cos(a) * r, -190 + Math.sin(a) * r); } c.closePath(); };
  oct(112); c.fillStyle = '#FFFFFF'; c.fill(); oct(101); c.fillStyle = '#E01F31'; c.fill();
  paint(() => { c.font = '400 82px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#FFFFFF'; c.fillText('STOP', 0, -186); }); c.restore();
}
function ufPhoneIcon(c, x, y, rot) {                      // a small phone with a face on it
  c.save(); c.translate(x, y); c.rotate(rot); ufRR(c, -45, -76, 90, 152, 20, '#0B0B1A'); ufRR(c, -38, -69, 76, 138, 14, '#FFFFFF'); ufRR(c, -30, -56, 60, 112, 7, '#4FB6FF'); ufRR(c, -13, -65, 26, 5, 2, '#0B0B1A');
  circle(c, 0, 0, 24, '#FFD9B8'); circle(c, -8.5, -5, 4, '#2A1B14'); circle(c, 8.5, -5, 4, '#2A1B14'); c.beginPath(); c.arc(0, 3, 10, 0.3, Math.PI - 0.3); c.lineWidth = 4; c.lineCap = 'round'; c.strokeStyle = '#2A1B14'; c.stroke(); c.restore();
}
function ufFlipPair(x, y, s, k, u) {                      // screen space: this way up, an arrow, upside down; u 0..1 turns the second phone over
  if (k < 0.02) return; const c = ctx; c.save(); c.translate(x, y); c.scale(s * k, s * k);
  paint(() => {
    ufRR(c, -172, -106, 344, 212, 44, '#FFFFFF'); ufRR(c, -162, -96, 324, 192, 36, '#2B2FA8'); ufPhoneIcon(c, -98, 0, 0); ufPhoneIcon(c, 98, 0, Math.PI * u);
    for (const [w, col, z] of [[21, '#0B0B1A', 1.3], [12, '#FFD447', 1]]) { c.beginPath(); c.arc(0, 26, 46, -2.5, -0.95); c.lineWidth = w; c.lineCap = 'round'; c.strokeStyle = col; c.stroke(); c.save(); c.translate(Math.cos(-0.72) * 46, 26 + Math.sin(-0.72) * 46); c.rotate(-0.72 + Math.PI / 2); c.beginPath(); c.moveTo(22 * z, 0); c.lineTo(-10 * z, -20 * z); c.lineTo(-10 * z, 20 * z); c.closePath(); c.fillStyle = col; c.fill(); c.restore(); }
  });
  c.restore();
}
