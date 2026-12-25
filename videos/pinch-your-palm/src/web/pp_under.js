// pp_under.js — under the palm's skin, seen from the floor by a tiny camper: the skin is the canopy, rows of SHORT ropes tie it to pegs in a tough
// woven sheet. ppUnder(t, o): {lift 0..1 (the giant fingers pull at the canopy), slam 0..1 (it snaps back down), px (camera drift, px), glow 0..1 (the ropes
// light up), grip 0..1 (the two finger shadows close)} · also the gorge with an overhanging ledge (ppGorge, ppLedge) and the baggy mitten (ppMitt)
'use strict';
const PPU = { hz: 905, sky: '#FF9A72', skyLt: '#FFD0A0', skyDk: '#E8567A', floor: '#FFE9C6', floorDk: '#E7B98A', deep: '#7A2160', rope: '#FFF4DC', ropeDk: '#C98A4A', peg: '#FF7A2E', pegDk: '#C24E12', fat: '#FFCF4D', fatDk: '#F0A52A' };
const PPU_Z = [5.2, 3.7, 2.7, 2.0, 1.5, 1.12];
function ppuCeil(x, z, o) {    // the canopy's height above the floor line at a screen-like x (px at z = 1, from the middle) and depth z
  const d = Math.exp(-(Math.pow((x - 150) / 330, 2) + Math.pow((z - 1.75) / 0.8, 2)));
  return 600 + 74 * d * (o.lift || 0) - 96 * d * (o.slam || 0) + 12 * Math.sin(x * 0.011 + z * 2);
}
function ppUnder(t, o = {}) {
  const Z = o.zoom || 1, px = o.px || 0, hz = o.hz || PPU.hz, X = (x, z) => 540 + (x - px) * Z / z, Yf = (z) => hz + 560 * Z / z, Yc = (x, z) => hz - ppuCeil(x, z, o) * Z / z, gl = o.glow || 0;
  screenSpace();
  let g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#D9567C'); g.addColorStop(0.40, '#FF9C86'); g.addColorStop(0.5, '#FFD9AE'); g.addColorStop(0.58, '#FFB08C'); g.addColorStop(1, PPU.deep); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  softDot(gctx, 640, hz - 10, 300, '#FFCF86', 0.10);
  // the canopy: strips from far to near, each a little darker toward us, dimpled where the ropes pull it down
  const zs = [9, 5.2, 3.7, 2.7, 2.0, 1.5, 1.12, 0.78];
  for (let i = 0; i < zs.length - 1; i++) {
    const a = zs[i], b = zs[i + 1]; ctx.beginPath();
    for (let j = 0; j <= 26; j++) { const x = -1500 * a / 2 + j / 26 * 1500 * a; const q = [X(x, a), Yc(x, a) + 10 * Math.abs(Math.sin(j * PI / 2)) / a]; j ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }
    for (let j = 26; j >= 0; j--) { const x = -1500 * b / 2 + j / 26 * 1500 * b; ctx.lineTo(X(x, b), Yc(x, b) + 10 * Math.abs(Math.sin(j * PI / 2)) / b); }
    ctx.closePath(); ctx.fillStyle = mixH('#FFD3B6', '#F28C7E', i / 6); ctx.fill();
  }
  ctx.fillStyle = '#F28C7E'; { ctx.beginPath(); ctx.moveTo(-20, -20); ctx.lineTo(W + 20, -20); for (let j = 26; j >= 0; j--) { const x = -1500 * 0.78 / 2 + j / 26 * 1500 * 0.78; ctx.lineTo(X(x, 0.78), Yc(x, 0.78) + 13 * Math.abs(Math.sin(j * PI / 2))); } ctx.closePath(); ctx.fill(); }
  paint(() => {   // light coming through the skin, and the giant fingertips pressing on it from outside
    const cx = X(150, 1.75), cy = Yc(150, 1.75); let q = ctx.createRadialGradient(cx, cy + 20, 10, cx, cy + 20, 430); q.addColorStop(0, 'rgba(255,238,200,0.55)'); q.addColorStop(1, 'rgba(255,225,180,0)'); ctx.fillStyle = q; ctx.fillRect(0, 0, W, hz);
    const gp = o.grip === undefined ? 0.5 : o.grip; for (const s of [-1, 1]) { const x = cx + s * lerp(250, 104, gp) * Z, y = cy - 26 - 26 * (o.lift || 0); ctx.save(); ctx.translate(x, y); ctx.scale(Z, Z); ctx.rotate(s * 0.34); const r = ctx.createRadialGradient(0, -60, 20, 0, -60, 260); r.addColorStop(0, 'rgba(140,30,70,0.80)'); r.addColorStop(0.80, 'rgba(160,40,78,0.72)'); r.addColorStop(1, 'rgba(170,50,84,0)'); ctx.fillStyle = r; ctx.beginPath(); ctx.ellipse(0, -120, 88, 222, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(s * 14, 34, 46, 58, 0, 0, 7); ctx.fillStyle = 'rgba(255,176,176,0.62)'; ctx.fill(); ctx.lineCap = 'round'; ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(110,16,54,0.5)'; for (const yy of [-92, -76]) { ctx.beginPath(); ctx.moveTo(-52, yy); ctx.quadraticCurveTo(0, yy + 14, 52, yy); ctx.stroke(); } ctx.restore(); }
  });
  // the floor: a tough woven sheet
  g = ctx.createLinearGradient(0, hz, 0, H); g.addColorStop(0, '#FFE2B0'); g.addColorStop(0.35, PPU.floor); g.addColorStop(1, PPU.floorDk); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-20, hz + 56); ctx.lineTo(W + 20, hz + 56); ctx.lineTo(W + 20, H + 20); ctx.lineTo(-20, H + 20); ctx.closePath(); ctx.fill();
  paint(() => { ctx.lineCap = 'butt'; for (let i = -26; i <= 26; i++) { const x = i * 130; ctx.beginPath(); ctx.moveTo(X(x, 9), Yf(9)); ctx.lineTo(X(x, 0.5), Yf(0.5)); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(206,140,84,0.45)'; ctx.stroke(); } for (let i = 0; i < 22; i++) { const z = 9 / (1 + i * 0.62); ctx.beginPath(); ctx.moveTo(0, Yf(z)); ctx.lineTo(W, Yf(z)); ctx.lineWidth = 7 / z + 1; ctx.strokeStyle = 'rgba(206,140,84,0.40)'; ctx.stroke(); } });
  // rows of ropes, far to near, with soft yellow cushions between them
  const r = mulberry32(9);
  PPU_Z.forEach((z, ri) => {
    const n = 7, sp = 300; for (let i = -n; i <= n; i++) {
      const jx = (r() - 0.5) * 70, x = i * sp + (ri % 2) * sp / 2 + jx, fx = X(x, z), k = Z / z, fat = r();
      if (fx < -160 || fx > W + 160) continue;
      if (fat < 0.42 && z > 1.2) { const cx = X(x + sp * 0.45, z), cy = Yf(z) - 34 * k; ellipse(ctx, cx, cy, 104 * k, 66 * k, PPU.fatDk); ellipse(ctx, cx - 6 * k, cy - 8 * k, 96 * k, 57 * k, PPU.fat); paint(() => ellipse(ctx, cx - 34 * k, cy - 34 * k, 26 * k, 11 * k, 'rgba(255,255,255,0.7)', -0.4)); }
      if (o.skip && o.skip(x, z)) continue;
      const y0 = Yf(z) - 24 * k, y1 = Yc(x, z) + 6 * k, near = Math.exp(-Math.pow((x - 150) / 420, 2) - Math.pow((z - 1.75) / 0.9, 2)), ten = clamp((o.lift || 0) * near), vib = ten * 7 * Math.sin(t * 90 + i * 2 + ri), sag = (1 - ten) * 16 * Math.sin(i * 1.7 + ri), mx = (fx + 0) + sag * k + vib * k, my = (y0 + y1) / 2;
      const w = 22 * k;
      // peg, patch, rope
      line(ctx, fx + 16 * k, y0 + 34 * k, fx - 9 * k, y0 - 26 * k, 20 * k, PPU.pegDk); line(ctx, fx + 15 * k, y0 + 30 * k, fx - 8 * k, y0 - 22 * k, 13 * k, PPU.peg);
      ellipse(ctx, fx, y1 - 2 * k, 40 * k, 17 * k, '#FFF1D8'); 
      ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(fx, y0); ctx.quadraticCurveTo(mx, my, fx, y1); ctx.lineWidth = w + 7 * k; ctx.strokeStyle = PPU.ropeDk; ctx.stroke(); ctx.lineWidth = w; ctx.strokeStyle = mixH(PPU.rope, '#FFF07A', clamp(gl * (0.35 + near))); ctx.stroke();
      paint(() => { ctx.lineWidth = 4.5 * k; ctx.strokeStyle = 'rgba(190,120,60,0.75)'; const L = y0 - y1, m = Math.floor(L / (26 * k)); for (let j = 1; j < m; j++) { const u = j / m, xx = lerp(lerp(fx, mx, u), lerp(mx, fx, u), u), yy = lerp(y0, y1, u); ctx.beginPath(); ctx.moveTo(xx - w * 0.42, yy + 6 * k); ctx.lineTo(xx + w * 0.42, yy - 7 * k); ctx.stroke(); } });
      ellipse(ctx, fx - 2 * k, y0 - 12 * k, 17 * k, 11 * k, PPU.ropeDk); ellipse(ctx, fx - 2 * k, y0 - 13 * k, 12 * k, 7 * k, PPU.rope);
      if (gl * near > 0.05) { gctx.save(); gctx.lineCap = 'round'; gctx.beginPath(); gctx.moveTo(fx, y0); gctx.quadraticCurveTo(mx, my, fx, y1); gctx.lineWidth = w * 1.3; gctx.strokeStyle = `rgba(255,214,100,${0.10 * gl * near})`; gctx.stroke(); gctx.restore(); }
    }
    if (o.at && Math.abs(z - o.at.z) < 1e-6) o.at.fn(X(o.at.x, z), Yf(z), Z / z);
  });
  return { X, Yf, Yc };
}
function ppuRope(fx, y0, y1, k, bow, gl) {
  const w = 22 * k, mx = fx + bow, my = (y0 + y1) / 2; ellipse(ctx, fx, y1 - 2 * k, 40 * k, 17 * k, '#FFF1D8'); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(fx, y0); ctx.quadraticCurveTo(mx, my, fx, y1); ctx.lineWidth = w + 7 * k; ctx.strokeStyle = PPU.ropeDk; ctx.stroke(); ctx.lineWidth = w; ctx.strokeStyle = mixH(PPU.rope, '#FFF07A', clamp(gl)); ctx.stroke();
  paint(() => { ctx.lineWidth = 4.5 * k; ctx.strokeStyle = 'rgba(190,120,60,0.75)'; const m = Math.floor((y0 - y1) / (26 * k)); for (let j = 1; j < m; j++) { const u = j / m, xx = lerp(lerp(fx, mx, u), lerp(mx, fx, u), u), yy = lerp(y0, y1, u); ctx.beginPath(); ctx.moveTo(xx - w * 0.42, yy + 6 * k); ctx.lineTo(xx + w * 0.42, yy - 7 * k); ctx.stroke(); } });
}
// ---------------------------------------------------------------- the baggy mitten. (x, y) = the middle of its cuff's lower edge, k px per cm, pointing up; o: {thumb 1 | -1,
// stretch (1 = as knitted), flop 0..1 (nobody in it: the top falls over to `fs`), fs 1 | -1, sway}
function ppMitt(c, x, y, k, rot, t, o = {}) {
  const st = o.stretch || 1, fl = clamp(o.flop || 0), s = o.fs || 1, th = o.thumb || 1, sw = (o.sway || 0), L = 15.5 * st;
  const bend = (u) => fl * s * (3.4 * u * u + 2.2 * Math.pow(clamp((u - 0.55) / 0.45), 2)) + sw * u, drop = (u) => fl * 3.6 * Math.pow(clamp((u - 0.5) / 0.5), 1.6);
  const wd = (u) => (u < 0.12 ? 3.5 : lerp(3.9, 4.8, Math.sin(Math.min(1, (u - 0.12) / 0.5) * PI / 2))) * (1 - 0.08 * (st - 1)) + 0.22 * Math.sin(u * 26 + 1) * (u > 0.15 ? 1 : 0), pt = (u, e) => { const cap = u > 0.8 ? Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.8) / 0.2, 2))) : 1; return [bend(u) + e * wd(u) * lerp(0.18, 1, cap), -L * u + drop(u)]; };
  const P = (q) => { const cs = Math.cos(rot), sn = Math.sin(rot); return [x + (q[0] * cs - q[1] * sn) * k, y + (q[0] * sn + q[1] * cs) * k]; };
  actor(() => {
    { const a = P([bend(0.34) + th * 2.6, -L * 0.30]), b = P([bend(0.5) + th * 6.4, -L * 0.52 + drop(0.5) + fl * 2.2]); fkCap(c, a, b, 1.9 * k, 1.75 * k, PPC.wool); }
    c.beginPath(); for (let i = 0; i <= 22; i++) { const q = P(pt(i / 22, -1)); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); } for (let i = 22; i >= 0; i--) { const q = P(pt(i / 22, 1)); c.lineTo(q[0], q[1]); } c.closePath(); c.fillStyle = PPC.wool; c.fill();
    { const a = P([-3.6, -1.1]), b = P([3.6, -1.1]); c.lineCap = 'round'; line(c, a[0], a[1], b[0], b[1], 3.4 * k, PPC.cuff); }
  });
  paint(() => {
    c.lineCap = 'round'; for (let i = -3; i <= 3; i++) { const a = P([i * 1.12, -2.3]), b = P([i * 1.12, 0.1]); line(c, a[0], a[1], b[0], b[1], 0.24 * k, PPC.cuffDk); }
    for (const [u, w] of [[0.30, 0.55], [0.44, 0.7], [0.62, 0.6]]) { const a = P([bend(u) - wd(u) * w, -L * u + drop(u)]), b = P([bend(u) + wd(u) * w, -L * u + drop(u) + 0.3]), m = P([bend(u), -L * u + drop(u) + 1.3]); c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(m[0], m[1], b[0], b[1]); c.lineWidth = 0.34 * k; c.strokeStyle = PPC.woolDk; c.stroke(); }
    const u = 0.74, m = (a, b) => P([bend(u) + a, -L * u + drop(u) + b]); for (let i = 0; i < 3; i++) { const an = i * PI / 3; const a = m(1.7 * Math.cos(an), 1.7 * Math.sin(an)), b = m(-1.7 * Math.cos(an), -1.7 * Math.sin(an)); line(c, a[0], a[1], b[0], b[1], 0.42 * k, '#FFF1DC'); }
    const h0 = P(pt(0.3, -0.72)), h1 = P(pt(0.62, -0.74)); line(c, h0[0], h0[1], h1[0], h1[1], 0.5 * k, rgba(PPC.woolHi, 0.85));
  });
}
// ---------------------------------------------------------------- the gorge: far peaks, red walls going down to a river, clouds below. World: the ledge's edge at y 620
function ppGorge(cam, t, o = {}) {
  if (!PPT) ppInit();
  const hz = 1180, dy = o.dy || 0; screenSpace();
  const yh = wkHorizon(cam, 0.12, { hz, dy }), g = ctx.createLinearGradient(0, yh - 1300, 0, yh + 900); g.addColorStop(0, '#1767E8'); g.addColorStop(0.32, '#41B4F6'); g.addColorStop(0.55, '#BDEBF2'); g.addColorStop(0.60, '#FFE6AE'); g.addColorStop(1, '#7FC7E8'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const wall = (side, x0, col, dk, lt, seed) => {
    const P = []; for (let i = 0; i <= 12; i++) { const u = i / 12; P.push([x0 + side * -(520 * Math.pow(u, 1.25) + 60 * ((i % 2) ? 1 : 0) + 40 * vnoise(i * 1.3, seed)), 860 + 1750 * u]); }
    ctx.beginPath(); ctx.moveTo(x0 + side * 1800, 760); ctx.lineTo(x0 + side * 120, 800); for (const q of P) ctx.lineTo(q[0], q[1]); ctx.lineTo(x0 + side * 1800, 2800); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
    paint(() => { for (let i = 1; i < 11; i++) { const q = P[i], e = 170 + 260 * hash(i + seed); ctx.beginPath(); ctx.moveTo(q[0] + side * 12, q[1]); ctx.lineTo(q[0] + side * e, q[1] - 16); ctx.lineTo(q[0] + side * (e + 40), q[1] + 22); ctx.lineTo(q[0] + side * 30, q[1] + 34); ctx.closePath(); ctx.fillStyle = i % 2 ? dk : lt; ctx.fill(); } });
    ctx.beginPath(); ctx.moveTo(x0 + side * 1800, 700); ctx.lineTo(x0 + side * 1800, 800); ctx.lineTo(x0 + side * 90, 836); ctx.quadraticCurveTo(x0 + side * 60, 780, x0 + side * 160, 772); ctx.closePath(); ctx.fillStyle = PPK.grass; ctx.fill();
  };
  wkLayers(cam, { hz, dy }, [
    [0.10, () => { for (let i = 0; i < 3; i++) { const D = TLd.duration || 29.3, x = ((i * 860 + t / D * 860) % 2580) - 700; ppCloud(ctx, x, 560 + (i % 2) * 150, 0.9, '#FFFFFF', '#FFD3DF'); } }],
    [0.18, () => { const P = PPT.far; ctx.beginPath(); ctx.moveTo(-900, 1700); for (const q of P) ctx.lineTo(q[0], q[1] - 30); ctx.lineTo(2000, 1700); ctx.closePath(); ctx.fillStyle = PPK.far; ctx.fill(); paint(() => { for (let i = 1; i < P.length - 1; i += 2) { const q = P[i], A = P[i - 1], B2 = P[i + 1], u = 0.34, L = [lerp(q[0], A[0], u), lerp(q[1], A[1], u) - 30], R2 = [lerp(q[0], B2[0], u), lerp(q[1], B2[1], u) - 30]; ctx.beginPath(); ctx.moveTo(q[0], q[1] - 30); ctx.lineTo(R2[0], R2[1]); ctx.lineTo(lerp(L[0], R2[0], 0.7), lerp(L[1], R2[1], 0.7) - 20); ctx.lineTo(lerp(L[0], R2[0], 0.48), lerp(L[1], R2[1], 0.48) + 14); ctx.lineTo(lerp(L[0], R2[0], 0.25), lerp(L[1], R2[1], 0.25) - 16); ctx.lineTo(L[0], L[1]); ctx.closePath(); ctx.fillStyle = PPK.snow; ctx.fill(); } }); }],
    [0.28, () => { const q = ctx.createLinearGradient(0, 1180, 0, 2700); q.addColorStop(0, '#9BE07A'); q.addColorStop(0.35, '#3FB65A'); q.addColorStop(1, '#167A58'); ctx.beginPath(); ctx.moveTo(-1200, 1196); ctx.lineTo(2300, 1186); ctx.lineTo(2300, 3600); ctx.lineTo(-1200, 3600); ctx.closePath(); ctx.fillStyle = q; ctx.fill();
      paint(() => { ctx.beginPath(); ctx.moveTo(560, 1196); ctx.bezierCurveTo(760, 1290, 330, 1420, 520, 1600); ctx.bezierCurveTo(700, 1780, 330, 2000, 380, 2900); ctx.lineTo(820, 2900); ctx.bezierCurveTo(760, 2050, 860, 1800, 650, 1590); ctx.bezierCurveTo(470, 1420, 820, 1300, 580, 1196); ctx.closePath(); ctx.fillStyle = '#36C6FF'; ctx.fill(); }); }],
    [0.42, () => { wall(-1, 120, '#D9603F', '#B8442F', '#EE8354', 3); wall(1, 980, '#E6734A', '#C24F34', '#F79A62', 7); }],
    [0.58, () => { const D = TLd.duration || 29.3; for (let i = 0; i < 3; i++) { const x = ((i * 900 + 300 - t / D * 900) % 2700 + 2700) % 2700 - 800; ppCloud(ctx, x, 2050 + i * 130, 1.2, '#FFFFFF', '#CDE9FF'); } }],
  ]);
  applyCam(cam);
}
// the ledge he hangs from: a slab of rock with grass on top; its near edge at y 620
function ppLedge(t, o = {}) {
  const x0 = -900, x1 = o.x1 || 860;
  ctx.beginPath(); ctx.moveTo(x0, 628); ctx.lineTo(x1 - 40, 628); ctx.quadraticCurveTo(x1 + 20, 640, x1 - 6, 706); ctx.lineTo(x1 - 60, 742); ctx.lineTo(x1 - 130, 730); ctx.lineTo(x1 - 260, 800); ctx.lineTo(x1 - 420, 784); ctx.lineTo(x1 - 640, 880); ctx.lineTo(x1 - 900, 900); ctx.lineTo(x0, 1100); ctx.closePath(); ctx.fillStyle = '#B4583F'; ctx.fill();
  paint(() => { for (const [a, b, w, col] of [[60, 690, 330, '#93422F'], [330, 720, 260, '#D67450'], [-240, 742, 300, '#D67450'], [560, 676, 210, '#D67450'], [-60, 820, 260, '#93422F']]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(a + w, b - 8); ctx.lineTo(a + w - 30, b + 26); ctx.lineTo(a + 20, b + 34); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); } });
  ctx.beginPath(); ctx.moveTo(x0, 560); ctx.lineTo(x1 - 60, 566); ctx.quadraticCurveTo(x1 + 24, 574, x1 + 6, 640); for (let x = x1 - 20; x > x0; x -= 46) ctx.quadraticCurveTo(x - 10, 634 + 26 * hash(Math.round(x)), x - 46, 634); ctx.closePath(); ctx.fillStyle = PPK.grass; ctx.fill();
}

// ---------------------------------------------------------------- the palm from its side with a tent flap in it: roll the flap up and look inside.
// World = screen at zoom 1. o: {lift 0..1 (the fingers pull), slam 0..1, glow 0..1, roll 0..1 (the flap is up), front(fn) drawn on the sheet among the ropes}
const PPX = { x0: 84, x1: 996, top: 815, th: 46, bot: 1226, cx: 600 };
function ppxSkin(x, o) {
  const b = Math.exp(-Math.pow((x - PPX.cx) / 82, 2)), w = Math.exp(-Math.pow((x - PPX.cx) / 300, 2));
  return PPX.top - 20 * Math.exp(-Math.pow((x - 220) / 170, 2)) - 16 * Math.exp(-Math.pow((x - 930) / 120, 2)) + 10 * w - 78 * b * (o.lift || 0) + 26 * w * (o.slam || 0);
}
function ppCutaway(c, t, o = {}) {
  const X = PPX, S = (x) => ppxSkin(x, o), gl = o.glow || 0, roll = o.roll === undefined ? 1 : clamp(o.roll);
  // the hand itself: wrist to the left, fingers to the right, the palm on top
  c.beginPath(); c.moveTo(-120, 852); for (let x = -40; x <= 1010; x += 14) c.lineTo(x, S(x) + (x < 90 ? 34 * (1 - inv(-40, 90, x)) : 0)); c.quadraticCurveTo(1030, 834, 1046, 846); c.lineTo(1300, 838); c.lineTo(1300, 1040); c.lineTo(1120, 1056); c.quadraticCurveTo(1060, 1240, 940, 1296); c.quadraticCurveTo(520, 1330, 160, 1300); c.lineTo(-120, 1282); c.closePath(); c.fillStyle = PPC.palm; c.fill();
  c.beginPath(); c.moveTo(1052, 1068); c.quadraticCurveTo(1100, 1040, 1300, 1050); c.lineTo(1300, 1230); c.lineTo(1080, 1220); c.quadraticCurveTo(1010, 1180, 1052, 1068); c.closePath(); c.fillStyle = '#F2B792'; c.fill();
  const win = (g) => { g.beginPath(); g.moveTo(X.x0 + 30, S(X.x0 + 30) + X.th + 8); for (let x = X.x0 + 30; x <= X.x1 - 30; x += 12) g.lineTo(x, S(x) + X.th); g.quadraticCurveTo(X.x1, S(X.x1) + X.th + 4, X.x1, S(X.x1) + X.th + 44); g.lineTo(X.x1, X.bot - 40); g.quadraticCurveTo(X.x1, X.bot, X.x1 - 40, X.bot); g.lineTo(X.x0 + 40, X.bot); g.quadraticCurveTo(X.x0, X.bot, X.x0, X.bot - 40); g.lineTo(X.x0, S(X.x0) + X.th + 44); g.quadraticCurveTo(X.x0, S(X.x0) + X.th + 6, X.x0 + 30, S(X.x0 + 30) + X.th); g.closePath(); };
  win(c); c.fillStyle = '#FF9A86'; c.fill();
  c.save(); win(c); c.clip();
  let g = c.createLinearGradient(0, 850, 0, X.bot); g.addColorStop(0, '#D9486E'); g.addColorStop(0.45, '#FF8A72'); g.addColorStop(1, '#FFC48E'); c.fillStyle = g; c.fillRect(0, 780, W, 480);
  g = c.createRadialGradient(X.cx, 900, 20, X.cx, 900, 420); g.addColorStop(0, 'rgba(255,232,180,0.70)'); g.addColorStop(1, 'rgba(255,220,160,0)'); c.fillStyle = g; c.fillRect(0, 780, W, 480);
  // the tough woven sheet the ropes are pegged to
  g = c.createLinearGradient(0, 1124, 0, X.bot); g.addColorStop(0, '#F2CFA0'); g.addColorStop(1, '#FFF3DA'); c.fillStyle = g; c.fillRect(0, 1124, W, 110);
  c.strokeStyle = 'rgba(190,122,70,0.42)'; for (let i = -14; i <= 14; i++) { c.beginPath(); c.moveTo(540 + i * 52, 1124); c.lineTo(540 + i * 78, X.bot + 6); c.lineWidth = 4; c.stroke(); } for (const y of [1138, 1158, 1184, 1214]) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.lineWidth = 4; c.stroke(); }
  const r = mulberry32(21), row = (n, k, fy, tint, ph) => { for (let i = 0; i < n; i++) { const x = X.x0 + 20 + (i + 0.5 + ph) * (X.x1 - X.x0 - 20) / n + (r() - 0.5) * 16; if (o.skip && o.skip(x, k)) continue; const near = Math.exp(-Math.pow((x - X.cx) / 150, 2)), ten = near * (o.lift || 0), y1 = S(x) + X.th - 2, bow = (1 - ten) * 15 * Math.sin(i * 1.9 + n) * k + ten * 7 * Math.sin(t * 90 + i * 2); r();
    line(c, x + 13 * k, fy + 14 * k, x - 7 * k, fy - 24 * k, 17 * k, '#C24E12'); line(c, x + 12 * k, fy + 11 * k, x - 6 * k, fy - 21 * k, 11 * k, '#FF7A2E'); ppuRope(x, fy - 18 * k, y1, k * 0.95, bow, Math.max(gl * near, ten)); } };
  row(13, 0.52, 1138, '#FF9A86', 0); row(11, 0.72, 1160, '#FF9A86', 0.2);
  if (o.mid) o.mid();
  row(9, 1.0, 1200, '#FF9A86', 0);
  if (o.front) o.front();
  // the light falling in at the top edge under the skin, then the striped flap rolling up
  g = c.createLinearGradient(0, 850, 0, 905); g.addColorStop(0, 'rgba(110,20,60,0.42)'); g.addColorStop(1, 'rgba(110,20,60,0)'); c.fillStyle = g; c.fillRect(0, 780, W, 130);
  if (roll < 0.999) { const yb = lerp(X.bot + 10, 838, roll); for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#F0453C' : '#FFF8EC'; c.fillRect(X.x0 - 10 + i * 59, 770, 60, yb - 770); } rrect(c, X.x0 - 20, yb - 26, X.x1 - X.x0 + 40, 52 + 20 * roll, 30); c.fillStyle = '#FFE9CF'; c.fill(); for (let i = 0; i < 16; i += 2) { rrect(c, X.x0 + 46 + i * 59, yb - 26, 60, 52 + 20 * roll, 8); c.fillStyle = '#D8362F'; c.fill(); } }
  c.restore();
  paint(() => { win(c); c.lineJoin = 'round'; c.lineWidth = 13; c.strokeStyle = '#C9785A'; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#FFE2CC'; c.stroke(); });
  // the rolled flap, tied up at both ends of the window
  if (roll > 0.9) for (const x of [X.x0 + 96, X.x1 - 96]) { const y = S(x) + X.th + 6; rrect(c, x - 74, y - 16, 148, 34, 17); c.fillStyle = '#FFF8EC'; c.fill(); paint(() => { for (const d of [-48, -8, 32]) { rrect(c, x + d, y - 16, 20, 34, 4); c.fillStyle = '#F0453C'; c.fill(); } }); }
  return S;
}
// ---------------------------------------------------------------- one knuckle, huge: the skin on top of it is folded like an accordion and opens when the finger bends.
// bend 0..1. Returns {a, b}: where the folds begin and end (for the camper's feet), and the top in between
function ppAccordion(c, t, bend, o = {}) {
  const J = [430, 1105], R = 168, th = 1.08 * bend, n = 5, L1 = 330, L2 = 215, R2 = 146, R3 = 128, ux = [Math.cos(th), Math.sin(th)], K = [J[0] + ux[0] * L1, J[1] + ux[1] * L1], th2 = th + 0.75 * bend, T = [K[0] + Math.cos(th2) * L2, K[1] + Math.sin(th2) * L2];
  const cap = (a, b, ra, rb, col) => { fkCap(c, a, b, ra, rb, col); };
  actor(() => { cap([-420, J[1] + 26], J, R + 6, R, PPC.skin); cap(J, K, R, R2, PPC.skin); cap(K, T, R2, R3, PPC.skin); });
  paint(() => { // nail and the small folds of the end joint
    const nx = Math.sin(th2), ny = -Math.cos(th2), q = [lerp(K[0], T[0], 0.92) + nx * R3 * 0.62, lerp(K[1], T[1], 0.92) + ny * R3 * 0.62]; c.save(); c.translate(q[0], q[1]); c.rotate(th2); ellipse(c, 22, 0, 106, 46, FKC.nailEdge); ellipse(c, 27, -3, 94, 37, FKC.nail); ellipse(c, 6, -14, 40, 9, 'rgba(255,255,255,0.75)'); c.restore();
    for (const d of [-26, 4, 34]) { const m = [K[0] + ux[0] * d + Math.sin(th) * R2 * 0.92, K[1] + ux[1] * d - Math.cos(th) * R2 * 0.92], e = [m[0] - Math.sin(th) * 54, m[1] + Math.cos(th) * 54]; line(c, m[0], m[1], e[0], e[1], 9, `rgba(196,112,78,${0.6 * (1 - 0.6 * bend)})`); }
  });
  // the folded skin over the knuckle
  const half = 150, len = 2 * half + R * th, at = (s, off) => { const e = s - half; let p, m; if (e < 0) { p = [J[0] + e, J[1] - R + (-e) * 0.05]; m = [0, -1]; } else if (e < R * th) { const a = e / R; p = [J[0] + Math.sin(a) * R, J[1] - Math.cos(a) * R]; m = [Math.sin(a), -Math.cos(a)]; } else { const d = e - R * th; p = [J[0] + Math.sin(th) * R + ux[0] * d, J[1] - Math.cos(th) * R + ux[1] * d]; m = [Math.sin(th), -Math.cos(th)]; } return [p[0] + m[0] * off, p[1] + m[1] * off]; };
  const H0 = 58 * (1 - 0.90 * bend), P = [], N = 90, wave = (u) => H0 * Math.pow(Math.abs(Math.sin(PI * n * u)), 0.75) + 4;
  for (let i = 0; i <= N; i++) P.push(at(len * i / N, wave(i / N)));
  c.beginPath(); c.moveTo(P[0][0], P[0][1]); for (const q of P) c.lineTo(q[0], q[1]); for (let i = N; i >= 0; i -= 3) { const q = at(len * i / N, -70); c.lineTo(q[0], q[1]); } c.closePath(); c.fillStyle = PPC.skin; c.fill();
  paint(() => {
    c.lineCap = 'round'; for (let i = 0; i <= n; i++) { const u = i / n, a = at(len * u, 2), b = at(len * u, -58 - 26 * Math.sin(PI * u)); line(c, a[0], a[1], b[0], b[1], lerp(17, 7, bend), `rgba(196,112,78,${lerp(0.75, 0.28, bend)})`); }
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, a = at(len * u, wave(u) - 14), b = at(len * u, -26); line(c, a[0], a[1], b[0], b[1], lerp(24, 13, bend), `rgba(255,226,204,${lerp(0.95, 0.55, bend)})`); }
  });
  return { a: at(18, 6), b: at(len - 18, 6), top: (u) => at(len * u, wave(u)), th };
}
