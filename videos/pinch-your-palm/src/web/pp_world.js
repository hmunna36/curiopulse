// pp_world.js — a windy camp on a high meadow (golden morning), a gorge with an overhanging ledge, and the world under the palm's skin.
// - ppWorld(cam, t, o): the camp in depth layers (o.dy camera height, o.sun [x, y] world, o.tents, o.flags, o.wind 0..1)
// - ppCampTent, ppFlags, ppPine, ppCloud, ppLantern · ppGorge(cam, t, o) + ppLedge · ppUnder(t, o): ropes and pegs under the skin
'use strict';
const PPK = { hz: 1230, sky: ['#1767E8', '#2FA4F5', '#7FD6F5', '#FFE29A'], sun: '#FFF3B8', far: '#8C6BE0', farDk: '#6E4FC9', snow: '#FFF6FA', snowSh: '#FFB9D2', mid: '#3D74D6', midDk: '#2D5CBB', hill: '#1FA383', hillDk: '#148067',
  grass: '#6FD345', grassDk: '#35A951', grassLt: '#B9EC5A', pine: '#0F7A5C', pineDk: '#0A5B48', trunk: '#7A4526' };
let PPT = null;
function ppInit() {
  const r = mulberry32(77), ridge = (n, x0, x1, y, amp, seed) => { const P = []; for (let i = 0; i <= n; i++) { const u = i / n; P.push([lerp(x0, x1, u), y - amp * (0.35 + 0.65 * Math.abs(vnoise(u * 7.3 + seed, seed))) * (i % 2 ? 1 : 0.42)]); } return P; };
  PPT = { far: ridge(15, -700, 1800, 1210, 560, 3), mid: ridge(19, -700, 1800, 1230, 330, 8), pines: [], flowers: [], blades: [] };
  for (let i = 0; i < 46; i++) PPT.pines.push([-600 + i * 52 + 26 * r(), 1236 + 12 * r(), 0.7 + 0.55 * r()]);
  for (let i = 0; i < 90; i++) PPT.flowers.push([-500 + 2100 * r(), 1300 + 620 * Math.pow(r(), 1.3), ['#FFFFFF', '#FFD447', '#FF7FB0', '#FF9A3C'][i % 4], r()]);
}
function ppCloud(c, x, y, s, col, sh) { for (const [dx, dy, r] of [[-120, 6, 58], [-58, -34, 78], [22, -52, 92], [98, -18, 72], [156, 12, 46]]) circle(c, x + dx * s, y + dy * s, r * s, col); rrect(c, x - 176 * s, y - 6 * s, 376 * s, 62 * s, 31 * s); c.fillStyle = col; c.fill(); paint(() => { rrect(c, x - 150 * s, y + 24 * s, 330 * s, 30 * s, 15 * s); c.fillStyle = sh; c.fill(); }); }
function ppPine(c, x, y, s, col, dk) { line(c, x, y, x, y - 26 * s, 12 * s, PPK.trunk); for (let i = 0; i < 3; i++) { const w = (54 - i * 13) * s, yy = y - (18 + i * 34) * s; c.beginPath(); c.moveTo(x - w, yy); c.lineTo(x, yy - 66 * s); c.lineTo(x + w, yy); c.closePath(); c.fillStyle = i % 2 ? dk : col; c.fill(); } }
// an A-frame tent seen a little from the side; (x, y) = the middle of its front foot
function ppCampTent(c, x, y, s, t, o = {}) {
  const a = o.col || '#FF8A2B', b = o.dk || '#E0601A', w = o.wind === undefined ? 1 : o.wind, fl = 5 * s * Math.sin(t * loopW(6) + x) * w;
  for (const [gx, gy] of [[-236, 14], [312, 2]]) { line(c, x + (gx < 0 ? -4 : 118) * s, y - (gx < 0 ? 214 : 206) * s, x + gx * s, y + gy * s, 5 * s, '#FFF3D8'); line(c, x + gx * s, y + (gy - 26) * s, x + (gx + (gx < 0 ? -9 : 9)) * s, y + (gy + 12) * s, 11 * s, '#5A4636'); }
  c.beginPath(); c.moveTo(x, y - 222 * s); c.lineTo(x + 128 * s, y - 214 * s); c.lineTo(x + 262 * s, y - 4 * s); c.lineTo(x + 146 * s, y + 6 * s); c.closePath(); c.fillStyle = b; c.fill();
  c.beginPath(); c.moveTo(x, y - 222 * s); c.quadraticCurveTo(x - 92 * s + fl, y - 92 * s, x - 150 * s, y); c.lineTo(x + 146 * s, y + 6 * s); c.quadraticCurveTo(x + 84 * s + fl, y - 92 * s, x, y - 222 * s); c.closePath(); c.fillStyle = a; c.fill();
  paint(() => { c.beginPath(); c.moveTo(x, y - 178 * s); c.quadraticCurveTo(x - 34 * s, y - 60 * s, x - 52 * s, y + 2 * s); c.lineTo(x + 50 * s, y + 4 * s); c.quadraticCurveTo(x + 30 * s, y - 60 * s, x, y - 178 * s); c.closePath(); c.fillStyle = '#5B2350'; c.fill(); if (o.lit !== false) { const g = c.createRadialGradient(x, y - 30 * s, 2, x, y - 30 * s, 90 * s); g.addColorStop(0, 'rgba(255,214,110,0.95)'); g.addColorStop(1, 'rgba(255,190,90,0)'); c.save(); c.clip(); c.fillStyle = g; c.fillRect(x - 90 * s, y - 180 * s, 180 * s, 190 * s); c.restore(); } });
  line(c, x, y - 222 * s, x, y - 282 * s, 7 * s, '#FFF3D8'); c.beginPath(); c.moveTo(x, y - 282 * s); c.quadraticCurveTo(x + 34 * s, y - 276 * s + fl, x + 66 * s, y - 262 * s - fl); c.lineTo(x, y - 244 * s); c.closePath(); c.fillStyle = o.flag || '#1CB3A4'; c.fill();
}
function ppFlags(c, x0, y0, x1, y1, sag, t, w = 1, n = 9) {
  const at = (u) => [lerp(x0, x1, u), lerp(y0, y1, u) + sag * Math.sin(PI * u) * 1.0 + 3 * Math.sin(t * loopW(4) + u * 9)];
  c.beginPath(); for (let i = 0; i <= 20; i++) { const q = at(i / 20); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); } c.lineWidth = 4; c.strokeStyle = '#FFF3D8'; c.stroke();
  const cols = ['#FF5A6E', '#FFD447', '#35D59B', '#4FC3FF', '#FF9A3C', '#C38BFF'];
  for (let i = 0; i < n; i++) { const q = at((i + 0.5) / n), k = 0.5 * w + 0.22 * Math.sin(t * loopW(9) + i * 1.7) * w; c.save(); c.translate(q[0], q[1]); c.rotate(-k); c.beginPath(); c.moveTo(-17, 0); c.lineTo(17, 0); c.lineTo(2 + 7 * Math.sin(t * loopW(11) + i), 46); c.closePath(); c.fillStyle = cols[i % 6]; c.fill(); c.restore(); }
}
function ppLantern(c, x, y, s, t) { c.lineWidth = 4.5 * s; c.lineCap = 'round'; c.strokeStyle = '#33406E'; c.beginPath(); c.arc(x, y - 58 * s, 15 * s, PI * 1.05, PI * 1.95); c.stroke(); rrect(c, x - 19 * s, y - 50 * s, 38 * s, 42 * s, 9 * s); c.fillStyle = '#FFC93C'; c.fill(); paint(() => { ellipse(c, x, y - 27 * s, 8 * s, 13 * s, '#FFF6C8'); }); line(c, x - 19 * s, y - 48 * s, x - 19 * s, y - 10 * s, 5 * s, '#33406E'); line(c, x + 19 * s, y - 48 * s, x + 19 * s, y - 10 * s, 5 * s, '#33406E'); rrect(c, x - 24 * s, y - 13 * s, 48 * s, 14 * s, 5 * s); c.fillStyle = '#33406E'; c.fill(); rrect(c, x - 21 * s, y - 59 * s, 42 * s, 12 * s, 5 * s); c.fillStyle = '#33406E'; c.fill(); wkGlowAt(x, y - 28 * s, 46 * s, '#FFC95A', 0.13 + 0.02 * Math.sin(t * loopW(7))); }
function ppSky(cam, o, hz, dy) {
  screenSpace(); const y1 = wkHorizon(cam, 0.16, { hz, dy }), g = ctx.createLinearGradient(0, Math.min(-100, y1 - 1500), 0, y1); g.addColorStop(0, PPK.sky[0]); g.addColorStop(0.45, PPK.sky[1]); g.addColorStop(0.78, PPK.sky[2]); g.addColorStop(1, PPK.sky[3]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function ppWorld(cam, t, o = {}) {
  if (!PPT) ppInit();
  const hz = PPK.hz, dy = o.dy || 0, w = o.wind === undefined ? 1 : o.wind, sun = o.sun || [930, 700];
  ppSky(cam, o, hz, dy);
  const span = 2600, drift = (v, i) => { const D = TLd.duration || 29.3, k = Math.max(1, Math.round(v * D / span * 3)) / 3; return ((i * 811 + t * k * span / D * 1.0) % span + span) % span - 800; };
  wkLayers(cam, { hz, dy }, [
    [0.05, () => { if (o.sun !== null) { circle(ctx, sun[0], sun[1], 96, PPK.sun); wkGlowAt(sun[0], sun[1], 330, '#FFD98A', 0.55); } }],
    [0.12, () => { const D = TLd.duration || 29.3; for (let i = 0; i < 4; i++) { const x = ((i * 640 + t / D * 640) % 2560) - 700; ppCloud(ctx, x, 610 + (i % 2) * 190 + (i % 3) * 40, 0.86 + 0.24 * (i % 3), '#FFFFFF', '#FFD3DF'); } }],
    [0.20, () => { const P = PPT.far; ctx.beginPath(); ctx.moveTo(-900, 1600); for (const q of P) ctx.lineTo(q[0], q[1]); ctx.lineTo(2000, 1600); ctx.closePath(); ctx.fillStyle = PPK.far; ctx.fill();
      paint(() => { for (let i = 1; i < P.length - 1; i += 2) { const q = P[i], a = P[i - 1], b = P[i + 1], u = 0.36; const L = [lerp(q[0], a[0], u), lerp(q[1], a[1], u)], R2 = [lerp(q[0], b[0], u), lerp(q[1], b[1], u)]; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(R2[0], R2[1]); ctx.lineTo(lerp(L[0], R2[0], 0.72), lerp(L[1], R2[1], 0.72) - 20); ctx.lineTo(lerp(L[0], R2[0], 0.5), lerp(L[1], R2[1], 0.5) + 16); ctx.lineTo(lerp(L[0], R2[0], 0.26), lerp(L[1], R2[1], 0.26) - 16); ctx.lineTo(L[0], L[1]); ctx.closePath(); ctx.fillStyle = PPK.snow; ctx.fill(); ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(lerp(L[0], R2[0], 0.5), lerp(L[1], R2[1], 0.5) + 16); ctx.lineTo(lerp(L[0], R2[0], 0.26), lerp(L[1], R2[1], 0.26) - 16); ctx.lineTo(L[0], L[1]); ctx.closePath(); ctx.fillStyle = PPK.snowSh; ctx.fill(); } }); }],
    [0.32, () => { const P = PPT.mid; ctx.beginPath(); ctx.moveTo(-900, 1700); for (const q of P) ctx.lineTo(q[0], q[1]); ctx.lineTo(2000, 1700); ctx.closePath(); ctx.fillStyle = PPK.mid; ctx.fill(); }],
    [0.46, () => { ctx.beginPath(); ctx.moveTo(-900, 1800); ctx.lineTo(-900, 1190); ctx.bezierCurveTo(-400, 1090, 0, 1240, 420, 1180); ctx.bezierCurveTo(800, 1120, 1200, 1230, 2000, 1150); ctx.lineTo(2000, 1800); ctx.closePath(); ctx.fillStyle = PPK.hill; ctx.fill(); for (const p of PPT.pines) ppPine(ctx, p[0], p[1] - 14, p[2] * 0.86, PPK.pine, PPK.pineDk); }],
    [0.70, () => { const g = ctx.createLinearGradient(0, 1230, 0, 1900); g.addColorStop(0, PPK.grassLt); g.addColorStop(0.3, PPK.grass); g.addColorStop(1, PPK.grassDk); ctx.beginPath(); ctx.moveTo(-900, 2600); ctx.lineTo(-900, 1262); ctx.bezierCurveTo(-200, 1220, 300, 1290, 700, 1250); ctx.bezierCurveTo(1100, 1215, 1500, 1270, 2000, 1235); ctx.lineTo(2000, 2600); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
      if (o.tents !== false) { ppCampTent(ctx, 90, 1330, 0.92, t, { col: '#FF5E57', dk: '#D43A44', flag: '#FFD447', wind: w }); ppCampTent(ctx, 960, 1350, 1.02, t, { col: '#FFB52E', dk: '#EE8A1C', flag: '#FF5A6E', wind: w }); }
      paint(() => { for (const f of PPT.flowers) { const q = 4 + 5 * inv(1300, 1900, f[1]); circle(ctx, f[0], f[1], q, f[2]); circle(ctx, f[0], f[1], q * 0.4, '#FF9A3C'); } }); }],
    [0.80, () => { if (o.flags !== false) { line(ctx, -250, 1420, -238, 800, 14, '#A9683A'); line(ctx, 1290, 1420, 1276, 770, 14, '#A9683A'); ppFlags(ctx, -238, 806, 1276, 776, 210, t, w, 15); } }],
  ]);
  applyCam(cam);
}
// wind: a few quick white strokes and leaves; k 0..1
function ppGust(t, k, seed = 3) {
  if (k <= 0.02) return; screenSpace();
  for (let i = 0; i < 7; i++) { const r = hash(seed * 31 + i * 7.7), y = 260 + 1200 * hash(i * 3.3 + seed), v = 1500 + 900 * r, x = ((t * v + r * 2400) % 2400) - 500; ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x + 90, y - 26, x + 190, y + 24, x + 300, y - 6); ctx.lineWidth = 7 - 3 * r; ctx.lineCap = 'round'; ctx.strokeStyle = `rgba(255,255,255,${0.55 * k})`; ctx.stroke(); }
  for (let i = 0; i < 6; i++) { const r = hash(seed * 17 + i * 5.1), y = 300 + 1100 * hash(i * 9.1 + seed) + 60 * Math.sin(t * 6 + i), x = ((t * (1250 + 500 * r) + r * 2200) % 2200) - 400; ctx.save(); ctx.translate(x, y); ctx.rotate(t * (6 + 4 * r) + i); ellipse(ctx, 0, 0, 24 * k, 11 * k, i % 2 ? '#FF9A3C' : '#7BD94B'); ctx.restore(); }
}

// a plank camp table in front of him (world units; y = its back edge), with a map, an enamel mug and a kettle
function ppTable(t, y) {
  const x0 = -900, x1 = 2000; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.lineTo(x1, y + 900); ctx.lineTo(x0, y + 900); ctx.closePath(); ctx.fillStyle = '#C27C41'; ctx.fill();
  paint(() => {
    for (const [d, w] of [[34, 5], [92, 7], [180, 9], [300, 11]]) line(ctx, x0, y + d, x1, y + d, w, 'rgba(116,62,26,0.75)'); line(ctx, x0, y + 4, x1, y + 4, 8, '#E6A763');
    for (let i = 0; i < 9; i++) { const xx = -200 + i * 190 + 60 * hash(i), yy = y + [16, 62, 132, 236][i % 4]; line(ctx, xx, yy, xx + 60 + 70 * hash(i * 3.1), yy + 2, 4, 'rgba(142,82,38,0.6)'); }
  });
  // the map, folded open
  ctx.save(); ctx.translate(690, y + 60); ctx.rotate(0.06); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(i * 66, i % 2 ? 10 : 0); ctx.lineTo((i + 1) * 66, i % 2 ? 0 : 10); ctx.lineTo((i + 1) * 66 + 10, (i % 2 ? 0 : 10) + 92); ctx.lineTo(i * 66 + 10, (i % 2 ? 10 : 0) + 92); ctx.closePath(); ctx.fillStyle = i % 2 ? '#F2E3BE' : '#FFF3D4'; ctx.fill(); }
  paint(() => { ctx.setLineDash([9, 8]); ctx.beginPath(); ctx.moveTo(16, 74); ctx.bezierCurveTo(60, 20, 104, 96, 168, 32); ctx.lineWidth = 5; ctx.strokeStyle = '#E8434F'; ctx.stroke(); ctx.setLineDash([]); line(ctx, 160, 24, 178, 42, 6, '#E8434F'); line(ctx, 178, 24, 160, 42, 6, '#E8434F'); ctx.beginPath(); ctx.moveTo(40, 50); ctx.lineTo(58, 22); ctx.lineTo(76, 50); ctx.closePath(); ctx.fillStyle = '#5FBF6A'; ctx.fill(); }); ctx.restore();
  // the mug
  ctx.save(); ctx.translate(190, y + 26); ctx.lineWidth = 9; ctx.strokeStyle = '#2F6FE0'; ctx.beginPath(); ctx.arc(38, 24, 17, -1.3, 1.3); ctx.stroke(); rrect(ctx, -34, -6, 68, 64, 12); ctx.fillStyle = '#2F6FE0'; ctx.fill(); paint(() => { ellipse(ctx, 0, -4, 34, 9, '#FFFFFF'); ellipse(ctx, 0, -3, 27, 6, '#6A3A1E'); }); ctx.restore();
}
