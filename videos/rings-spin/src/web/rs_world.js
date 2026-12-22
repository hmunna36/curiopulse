// rs_world.js: Bring Your Phone CLOSER. Does It SPIN? (22 Dec 2026): the places. Loaded after worldkit.js, before rs_cast.js.
// - THE TEST: `rsBuildWreaths` draws each wreath ONCE on its own canvas (RS_WR.lean, RS_WR.straight): two rings of iced
//   cookies on fir. Every frame shows that same picture, only larger or smaller, so nothing on it can turn. The geometry is
//   Pinna & Brelstaff's (Vision Research 2000): each cookie has one light and one dark long side and leans 36 degrees off the
//   radius, one ring each way; `straight` is the same wreath with no lean (the control: no turn).
// - `rsDoor`: a hut door with a round window (a real hole: what is drawn before it shows through), `rsRoom` the warm room
//   behind the window, `rsGlass` the pane, `rsBow`, `rsLights` (a string of bulbs), `rsHut` (logs, eave, icicles, snow),
//   `rsNight` (sky, moon, hills, pines, in depth layers), `rsSnow` (falling snow on a loop-safe clock).
// World units: the wreath's middle is RS.C, and at zoom 1 the world is the screen.
'use strict';

const RS = { C: [540, 760], rw: 212, rf: 238, r0: 243, r1: 466, ri: 298, ro: 404, L: 88, Wd: 44, ed: 11.5, n1: 20, n2: 27, R: 500, q: 2.4, tilt: 36 * Math.PI / 180 };
const RSC = {
  ice: '#FFFAF0', choc: '#26100A', body: '#C27C3E', bodyD: '#A5652E', fir: '#2E8A4B',
  firs: ['#2F8F4E', '#3A9A58', '#2A7E47', '#45A661', '#339453'], bow: '#E5263B', bowD: '#A81329', bowH: '#FF6B78',
  red: { slab: '#C9252F', seam: '#8E1420', hi: '#E8474C', frame: '#6A3A1E', frameHi: '#96592F' },
  blue: { slab: '#1E7FC2', seam: '#125588', hi: '#49A5E0', frame: '#6A3A1E', frameHi: '#96592F' },
  log: '#8C5530', logD: '#6B3D20', logH: '#B27443', snow: '#F4F8FF', snowSh: '#B9CDF5', brass: '#F2B63C', brassD: '#B97A18', brassH: '#FFE9A0', iron: '#2A2B38',
};
const rsPoly = (c, pts, col) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fillStyle = col; c.fill(); };
const rsRR = (c, x, y, w, h, r, col) => { rrect(c, x, y, w, h, r); c.fillStyle = col; c.fill(); };

// ---------------------------------------------------------------- the wreaths
let RS_WR = {};
// one cookie, long axis along x, middle at (0, 0): icing on one long side, dark chocolate on the other
function rsCookie(c, L = RS.L, w = RS.Wd, e = RS.ed) {
  rrect(c, -L / 2, -w / 2, L, w, w * 0.2); c.fillStyle = RSC.body; c.fill();
  for (const q of [-0.25, 0, 0.25]) circle(c, q * L, 0, w * 0.072, RSC.bodyD);
  c.lineCap = 'round'; c.lineWidth = e;
  c.strokeStyle = RSC.choc; c.beginPath(); c.moveTo(-L / 2 + e * 0.5, w / 2); c.lineTo(L / 2 - e * 0.5, w / 2); c.stroke();
  c.strokeStyle = RSC.ice; c.beginPath(); c.moveTo(-L / 2 + e * 0.5, -w / 2); c.lineTo(L / 2 - e * 0.5, -w / 2); c.stroke();
}
// where cookie i of a ring sits: [x, y, angle of its long axis] round (0, 0). ring 0 = inner, 1 = outer
function rsSlot(ring, i, tilt) {
  const n = ring ? RS.n2 : RS.n1, r = ring ? RS.ro : RS.ri, a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
  return [Math.cos(a) * r, Math.sin(a) * r, a + (ring ? 1 : -1) * tilt];
}
function rsFir(c, seed) {
  const r = mulberry32(seed), pick = () => RSC.firs[Math.floor(r() * RSC.firs.length)];
  c.beginPath(); c.arc(0, 0, RS.r1 - 14, 0, 7); c.closePath(); c.moveTo(RS.r0 + 10, 0); c.arc(0, 0, RS.r0 + 10, 0, 7, true); c.closePath(); c.fillStyle = RSC.fir; c.fill('evenodd');
  for (let i = 0; i < 620; i++) {                                         // the fringe, inside and out
    const a = r() * 6.2832, out = r() < 0.68, R0 = out ? RS.r1 - 22 : RS.r0 + 16, d = a + (out ? 0 : Math.PI) + (r() - 0.5) * 2.0, L = 20 + r() * 20, x = Math.cos(a) * R0, y = Math.sin(a) * R0;
    line(c, x, y, x + Math.cos(d) * L, y + Math.sin(d) * L, 5.2, pick());
  }
  for (let i = 0; i < 4200; i++) {                                        // the needles: every direction alike, so the fir itself points nowhere
    const a = r() * 6.2832, rr = Math.sqrt(lerp((RS.r0 + 8) ** 2, (RS.r1 - 14) ** 2, r())), d = r() * 6.2832, L = 13 + r() * 15, x = Math.cos(a) * rr, y = Math.sin(a) * rr;
    line(c, x - Math.cos(d) * L / 2, y - Math.sin(d) * L / 2, x + Math.cos(d) * L / 2, y + Math.sin(d) * L / 2, 4.4, pick());
  }
}
function rsBuildWreaths() {
  const mk = (tilt) => {
    const S = Math.round(2 * RS.R * RS.q), cv = mkCanvas(S, S), c = cv.getContext('2d');
    c.translate(S / 2, S / 2); c.scale(RS.q, RS.q); rsFir(c, 11);
    for (const ring of [0, 1]) for (let i = 0; i < (ring ? RS.n2 : RS.n1); i++) { const [x, y, a] = rsSlot(ring, i, tilt); c.save(); c.translate(x, y); c.rotate(a); rsCookie(c); c.restore(); }
    return cv;
  };
  RS_WR = { lean: mk(RS.tilt), straight: mk(0) };
  const S = Math.round(2 * RS.R * RS.q), cv = mkCanvas(S, S), c = cv.getContext('2d'); c.translate(S / 2, S / 2); c.scale(RS.q, RS.q); rsFir(c, 11); RS_WR.bare = cv;
}
function rsBow(c, x, y, s, t = 0) {                    // a satin bow; (x, y) = its knot
  c.save(); c.translate(x, y); c.scale(s, s);
  for (const sd of [-1, 1]) {                          // tails, then loops
    rsPoly(c, [[sd * 4, 4], [sd * 62, 96], [sd * 40, 92], [sd * 26, 112], [sd * -4, 20]], RSC.bowD);
    c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(sd * 40, -62, sd * 118, -58, sd * 112, -4); c.bezierCurveTo(sd * 116, 46, sd * 44, 44, 0, 0); c.closePath(); c.fillStyle = RSC.bow; c.fill();
    paint(() => { c.beginPath(); c.moveTo(sd * 14, -4); c.bezierCurveTo(sd * 44, -34, sd * 84, -36, sd * 88, -6); c.bezierCurveTo(sd * 84, 18, sd * 46, 20, sd * 14, -4); c.closePath(); c.fillStyle = RSC.bowD; c.fill(); line(c, sd * 34, -40, sd * 82, -44, 6, RSC.bowH); });
  }
  rsRR(c, -19, -20, 38, 40, 14, RSC.bow); paint(() => line(c, -8, -10, 6, -12, 6, RSC.bowH));
  c.restore();
}
// the wreath on a door, with its soft shadow and its bow. kind: 'lean' | 'straight'
function rsWreath(kind, o = {}) {
  const [x, y] = RS.C, R = RS.R;
  paint(() => { const g = ctx.createRadialGradient(x + 10, y + 26, RS.r1 - 60, x + 10, y + 26, RS.r1 + 46); g.addColorStop(0, 'rgba(20,2,14,0.55)'); g.addColorStop(1, 'rgba(20,2,14,0)'); ctx.beginPath(); ctx.arc(x + 10, y + 26, RS.r1 + 46, 0, Math.PI * 2); ctx.closePath(); ctx.moveTo(x + RS.r0 + 20, y); ctx.arc(x, y, RS.r0 + 20, 0, Math.PI * 2, true); ctx.closePath(); ctx.fillStyle = g; ctx.fill('evenodd'); });
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  if (o.stand && o.stand(1) < 1) {                      // the cookies standing up, clack clack clack, round the ring (then it is the still picture again)
    ctx.drawImage(RS_WR.bare, x - R, y - R, 2 * R, 2 * R);
    paint(() => { for (const ring of [0, 1]) { const n = ring ? RS.n2 : RS.n1; for (let i = 0; i < n; i++) { const [cx, cy, a] = rsSlot(ring, i, RS.tilt * (1 - o.stand(i / n))); ctx.save(); ctx.translate(x + cx, y + cy); ctx.rotate(a); rsCookie(ctx); ctx.restore(); } } });
  } else ctx.drawImage(RS_WR[kind], x - R, y - R, 2 * R, 2 * R);
  wkGl((g) => { g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(x, y, RS.r1, 0, Math.PI * 2); g.closePath(); g.moveTo(x + RS.rf, y); g.arc(x, y, RS.rf, 0, Math.PI * 2, true); g.closePath(); g.fill('evenodd'); });
  if (o.bow !== false) rsBow(ctx, x, y + RS.r1 + 14, 1.0);
}

// ---------------------------------------------------------------- the room behind the window, the pane
function rsRoom(col, t) {
  const [x, y] = RS.C, r = RS.rf - 4, warm = col === 'red';
  const g = ctx.createRadialGradient(x - 60, y - 120, 20, x, y, r * 1.3); g.addColorStop(0, warm ? '#FFE9A6' : '#D9FFE9'); g.addColorStop(0.45, warm ? '#FFB44D' : '#4FCFA4'); g.addColorStop(1, warm ? '#C25A1C' : '#157A6B');
  circle(ctx, x, y, r, g);
  paint(() => {
    // a shelf with jars, and a lamp, out of focus
    const wd = warm ? '#9A4A18' : '#0F5F56';
    rsRR(ctx, x - 214, y - 96, 118, 12, 3, wd); rsRR(ctx, x + 100, y - 96, 118, 12, 3, wd);
    for (const [dx, w, h, q] of [[-190, 34, 48, '#E5484D'], [-148, 28, 38, '#FFF0C2'], [116, 30, 42, '#6CC3F0'], [156, 34, 52, '#F7C64A']]) rsRR(ctx, x + dx, y - 98 - h, w, h, 7, q);
    softDot(ctx, x, y - 200, 190, '#FFF6CF', 0.65);
  });
  softDot(gctx, x, y - 170, 210, warm ? '#FFB04A' : '#7FF0C8', 0.16);
}
function rsGlass(t, o = {}) {                          // reflections on the pane, and the breath of whoever leans on it
  const [x, y] = RS.C;
  paint(() => {
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, RS.rw, 0, 7); ctx.clip();
    ctx.globalAlpha = 0.16; rsPoly(ctx, [[x - 230, y + 30], [x - 60, y - 230], [x - 14, y - 230], [x - 230, y + 104]], '#FFFFFF'); rsPoly(ctx, [[x + 60, y + 230], [x + 230, y - 30], [x + 230, y + 2], [x + 84, y + 230]], '#FFFFFF');
    ctx.globalAlpha = 1;
    if (o.fog) for (const sd of [-1, 1]) softDot(ctx, x + sd * 46, y + 66, 84 * o.fog, '#FFFFFF', 0.34 * o.fog);
    ctx.restore();
  });
}

// ---------------------------------------------------------------- the door
function rsDoor(col, t, o = {}) {
  const K = RSC[col], [x, y] = RS.C, hole = RS.rf - 8, h = (dx) => (Math.abs(dx) < hole ? Math.sqrt(hole * hole - dx * dx) : 0);
  const arch = (l, top, r2, bot) => { ctx.moveTo(l, bot); ctx.lineTo(l, top + 270); ctx.quadraticCurveTo(l, top, 540, top); ctx.quadraticCurveTo(r2, top, r2, top + 270); ctx.lineTo(r2, bot); ctx.closePath(); };
  const cut = () => { ctx.moveTo(x + hole, y); ctx.arc(x, y, hole, 0, Math.PI * 2, true); ctx.closePath(); };
  ctx.beginPath(); arch(4, 8, 1076, 1668); cut(); ctx.fillStyle = K.frame; ctx.fill('evenodd');
  paint(() => { ctx.beginPath(); arch(20, 24, 1060, 1900); ctx.lineWidth = 7; ctx.strokeStyle = K.frameHi; ctx.stroke(); });
  ctx.beginPath(); arch(46, 52, 1034, 1668); cut(); ctx.fillStyle = K.slab; ctx.fill('evenodd');
  paint(() => {
    // planks: a seam, its lit edge, a little grain. A seam stops at the window
    const yTop = (px) => { const u = Math.abs(px - 540) / 494; return 52 + 270 * (1 - Math.sqrt(Math.max(0, 1 - u * u))) + 6; };
    const seg = (px, w, c2) => { const d = h(px - x), a = yTop(px); ctx.strokeStyle = c2; ctx.lineWidth = w; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(px, a); if (d) { ctx.lineTo(px, y - d); ctx.moveTo(px, y + d); } ctx.lineTo(px, 1664); ctx.stroke(); };
    for (let i = 1; i < 6; i++) { const px = 46 + i * 164.7; seg(px, 8, K.seam); seg(px + 6, 3, K.hi); }
    const r = mulberry32(col === 'red' ? 5 : 9);
    for (let i = 0; i < 46; i++) { const px = 70 + r() * 940, L = 40 + r() * 120, py = 330 + r() * 1230; if (Math.hypot(px - x, py + L / 2 - y) < hole + L / 2 + 10) continue; line(ctx, px, py, px + (r() - 0.5) * 6, py + L, 2.6, r() < 0.5 ? K.seam : K.hi); }
  });
  // iron straps, a brass knob, a letter slot
  for (const yy of [1318]) { rsRR(ctx, 46, yy, 300, 40, 12, RSC.iron); paint(() => { for (const q of [84, 170, 256, 320]) circle(ctx, q, yy + 20, 8, '#6C6E86'); }); }
  circle(ctx, 952, 1330, 38, RSC.brassD); circle(ctx, 950, 1326, 33, RSC.brass); paint(() => circle(ctx, 939, 1314, 10, RSC.brassH));
  if (o.slot !== false) { rsRR(ctx, 420, 1500, 240, 62, 12, RSC.brassD); rsRR(ctx, 426, 1503, 228, 50, 9, RSC.brass); paint(() => { rsRR(ctx, 444, 1518, 192, 18, 6, '#5A3608'); line(ctx, 440, 1509, 640, 1509, 3, RSC.brassH); }); }
  // the window's wooden rim, with snow lying in it
  ctx.beginPath(); ctx.arc(x, y, RS.rf + 8, 0, Math.PI * 2); ctx.closePath(); ctx.moveTo(x + RS.rw, y); ctx.arc(x, y, RS.rw, 0, Math.PI * 2, true); ctx.closePath(); ctx.fillStyle = '#8F5127'; ctx.fill('evenodd');
  paint(() => { ctx.beginPath(); ctx.arc(x, y, RS.rw + 6, 0, 7); ctx.lineWidth = 6; ctx.strokeStyle = '#5E3115'; ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, RS.rf - 5, Math.PI * 1.05, Math.PI * 1.7); ctx.lineWidth = 6; ctx.strokeStyle = '#D08A4E'; ctx.stroke(); });
  paint(() => { ctx.beginPath(); ctx.arc(x, y, RS.rw + 4, 0.86, Math.PI - 0.86); ctx.bezierCurveTo(x - 66, y + RS.rw - 10, x + 52, y + RS.rw - 24, x + Math.cos(0.86) * (RS.rw + 4), y + Math.sin(0.86) * (RS.rw + 4)); ctx.closePath(); ctx.fillStyle = RSC.snow; ctx.fill(); });
}
// a string of bulbs across the top of the door
function rsLights(t, o = {}) {
  const P = (u) => [lerp(-190, 1270, u), 96 + 128 * Math.sin(Math.PI * clamp((u * 3) % 1)) * 0.62 + 0], cols = ['#FFC53D', '#FF4B4B', '#4FE07A', '#4FB6FF', '#FF7AD0'];
  paint(() => { ctx.beginPath(); for (let i = 0; i <= 120; i++) { const [px, py] = P(i / 120); if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); } ctx.lineWidth = 6; ctx.strokeStyle = '#173224'; ctx.stroke(); });
  for (let i = 0; i < 19; i++) {
    const [px, py] = P((i + 0.5) / 19), col = cols[i % 5], tw = 0.72 + 0.28 * Math.sin(t * loopW(2.4 + (i % 3) * 0.8) + i * 1.9);
    rsRR(ctx, px - 8, py - 2, 16, 14, 4, '#173224');
    ctx.beginPath(); ctx.moveTo(px - 13, py + 14); ctx.quadraticCurveTo(px - 19, py + 34, px, py + 50); ctx.quadraticCurveTo(px + 19, py + 34, px + 13, py + 14); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
    paint(() => ellipse(ctx, px - 5, py + 24, 3.4, 7, 'rgba(255,255,255,0.8)'));
    wkGlowAt(px, py + 28, 62, col, 0.42 * tw); wkGlowAt(px, py + 28, 20, '#FFFFFF', 0.5 * tw);
  }
}

// ---------------------------------------------------------------- the hut and the night round it (for the wider shots)
function rsPine(c, x, y, s, o = {}) {                 // a pine loaded with snow; (x, y) = the foot of its trunk, 300 px tall at s 1 (stare-and-vanish's)
  c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s);
  const g = o.col || '#1B6E7C', d = o.dk || '#124C62', sn = o.snow || '#E9F1FF';
  rsRR(c, -9, -34, 18, 40, 4, '#5A3420');
  for (const [yy, w, h] of [[-26, 96, 96], [-92, 78, 88], [-152, 60, 80], [-206, 40, 70]]) {
    c.beginPath(); c.moveTo(0, yy - h); c.quadraticCurveTo(w * 0.36, yy - h * 0.36, w, yy); c.quadraticCurveTo(w * 0.5, yy + 13, 0, yy + 8); c.quadraticCurveTo(-w * 0.5, yy + 13, -w, yy); c.quadraticCurveTo(-w * 0.36, yy - h * 0.36, 0, yy - h); c.closePath(); c.fillStyle = g; c.fill();
    paint(() => {
      c.beginPath(); c.moveTo(0, yy - h); c.quadraticCurveTo(-w * 0.36, yy - h * 0.36, -w, yy); c.quadraticCurveTo(-w * 0.5, yy + 13, -w * 0.1, yy + 8); c.quadraticCurveTo(-w * 0.16, yy - h * 0.4, 0, yy - h); c.closePath(); c.fillStyle = d; c.fill();
      c.beginPath(); c.moveTo(0, yy - h - 3); c.quadraticCurveTo(w * 0.40, yy - h * 0.40, w * 0.86, yy - h * 0.10); c.quadraticCurveTo(w * 0.52, yy - h * 0.16, w * 0.40, yy - h * 0.02); c.quadraticCurveTo(w * 0.18, yy - h * 0.34, -w * 0.10, yy - h * 0.16); c.quadraticCurveTo(-w * 0.30, yy - h * 0.34, -w * 0.52, yy - h * 0.16); c.quadraticCurveTo(-w * 0.28, yy - h * 0.60, 0, yy - h - 3); c.closePath(); c.fillStyle = sn; c.fill();
    });
  }
  c.restore();
}
function rsNight(cam, t, o = {}) {
  screenSpace();
  const g = ctx.createLinearGradient(0, 0, 0, 1500); g.addColorStop(0, '#14135E'); g.addColorStop(0.45, '#2B3FB4'); g.addColorStop(0.8, '#5A7FE6'); g.addColorStop(1, '#9CC0FF');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  paint(() => { const r = mulberry32(5); for (let i = 0; i < 60; i++) { const x = r() * W, y = r() * 900, a = 0.35 + 0.5 * Math.sin(t * loopW(1.6 + r()) + i); circle(ctx, x, y, 1.6 + r() * 2.4, `rgba(255,255,255,${clamp(a)})`); } });
  wkLayers(cam, { hz: 1500, dy: o.dy || 0 }, [
    [0.10, () => { if (o.moon === false) return; const [mx, my] = o.moon || [900, 420]; paint(() => { circle(ctx, mx, my, 74, '#FFF6D6'); circle(ctx, mx - 22, my - 12, 13, '#EBDDB0'); circle(ctx, mx + 20, my + 22, 9, '#EBDDB0'); }); softDot(gctx, mx, my, 190, '#CFE0FF', 0.34); }],
    [0.25, () => { for (const [x, w, h, a, b] of [[60, 900, 520, '#3A56C6', '#7F9FF2'], [980, 1000, 610, '#3550BE', '#86A7F6']]) { rsPoly(ctx, [[x - w / 2, 1520], [x, 1520 - h], [x + w / 2, 1520]], a); paint(() => rsPoly(ctx, [[x, 1520 - h], [x + w * 0.10, 1520 - h * 0.62], [x + w * 0.02, 1520 - h * 0.4], [x + w * 0.12, 1520], [x + w / 2, 1520]], b)); } }],
    [0.55, () => { for (const [x, y, s] of [[-420, 1560, 1.5], [-250, 1590, 1.9], [-90, 1570, 1.4], [1180, 1570, 1.5], [1330, 1600, 2.0], [1500, 1570, 1.6]]) rsPine(ctx, x, y, s, { col: '#23659E', dk: '#1A4A86', snow: '#BCD2FF' }); }],
    [0.8, () => { for (const [x, y, s] of [[-470, 1700, 2.6], [1560, 1700, 2.7]]) rsPine(ctx, x, y, s); }],
  ]);
}
function rsHut(col, t, o = {}) {                       // logs either side of the door, an eave with snow and icicles, the ground
  for (let i = 0; i < 19; i++) { const yy = -30 + i * 92; rsRR(ctx, -196, yy, 236, 88, 40, i % 2 ? RSC.log : '#7F4B29'); rsRR(ctx, 1040, yy, 236, 88, 40, i % 2 ? '#7F4B29' : RSC.log); }
  paint(() => { for (let i = 0; i < 19; i++) { const yy = -30 + i * 92; line(ctx, -160, yy + 20, 0, yy + 20, 6, RSC.logH); line(ctx, 1080, yy + 20, 1236, yy + 20, 6, RSC.logH); } });
}
function rsEave(t) {
  rsRR(ctx, -300, -150, 1680, 74, 22, RSC.logD);
  const r = mulberry32(17);
  paint(() => { for (let i = 0; i < 26; i++) { const x = -280 + i * 64 + r() * 22, L = 34 + r() * 78, w = 9 + r() * 7; rsPoly(ctx, [[x - w, -80], [x + w, -80], [x + 1, -80 + L]], 'rgba(214,234,255,0.92)'); line(ctx, x - w * 0.35, -76, x - 1, -80 + L * 0.7, 2.4, '#FFFFFF'); } });
  ctx.beginPath(); ctx.moveTo(-340, -110); ctx.quadraticCurveTo(-350, -330, -150, -330); for (let i = 0; i < 6; i++) ctx.quadraticCurveTo(-20 + i * 230, -400 + (i % 2) * 34, 90 + i * 230, -330 + (i % 2) * 22); ctx.quadraticCurveTo(1450, -300, 1424, -110);
  for (let i = 0; i < 9; i++) ctx.quadraticCurveTo(1326 - i * 196, -70 - (i % 2) * 22, 1228 - i * 196, -112); ctx.closePath(); ctx.fillStyle = RSC.snow; ctx.fill();
  paint(() => { ctx.beginPath(); ctx.moveTo(-320, -120); ctx.quadraticCurveTo(540, -180, 1410, -120); ctx.lineWidth = 16; ctx.strokeStyle = RSC.snowSh; ctx.stroke(); });
}
function rsGround(t) {
  const g = ctx.createLinearGradient(0, 1630, 0, 2300); g.addColorStop(0, '#EAF2FF'); g.addColorStop(0.28, '#A9C8FF'); g.addColorStop(1, '#4F78E0');
  ctx.beginPath(); ctx.moveTo(-1400, 1720); ctx.quadraticCurveTo(-700, 1600, -260, 1668); ctx.quadraticCurveTo(140, 1700, 540, 1672); ctx.quadraticCurveTo(940, 1650, 1300, 1676); ctx.quadraticCurveTo(1800, 1600, 2600, 1720); ctx.lineTo(2600, 2900); ctx.lineTo(-1400, 2900); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
  paint(() => { softDot(ctx, 540, 1700, 620, '#FFB45E', 0.50); for (const [gx, gy, gw] of [[120, 1700, 150], [900, 1712, 170], [-260, 1730, 200], [1300, 1722, 190]]) ellipse(ctx, gx, gy, gw, 24, 'rgba(255,255,255,0.75)'); rsRR(ctx, 300, 1706, 480, 92, 20, '#7A3A22'); rsRR(ctx, 316, 1718, 448, 68, 14, '#A6552F'); ctx.font = '900 41px Montserrat'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#FFE0B0'; ctx.fillText('WIPE YOUR NOSE', 540, 1754); });
}
// what stands about in the snow by the door: a lantern, a little fir in a pot, skis against the wall, firewood
function rsLantern(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const fl = 0.86 + 0.14 * Math.sin(t * loopW(9)) * Math.sin(t * loopW(5.3) + 1);
  paint(() => ellipse(ctx, 0, 4, 78, 15, 'rgba(40,70,160,0.45)'));
  ctx.beginPath(); ctx.arc(0, -196, 26, Math.PI, 0); ctx.lineWidth = 9; ctx.strokeStyle = '#23263A'; ctx.stroke();
  rsRR(ctx, -46, -22, 92, 24, 8, '#23263A'); rsRR(ctx, -38, -150, 76, 130, 8, '#FFD56A'); paint(() => { rsRR(ctx, -38, -150, 76, 130, 8, '#FFB12E'); softDot(ctx, 0, -78, 66, '#FFF7C8', 0.95); ctx.beginPath(); ctx.moveTo(0, -118 - 8 * fl); ctx.quadraticCurveTo(22, -78, 0, -54); ctx.quadraticCurveTo(-22, -78, 0, -118 - 8 * fl); ctx.fillStyle = '#FFFFFF'; ctx.fill(); });
  for (const q of [-40, 0, 40]) rsRR(ctx, q - 4, -152, 8, 134, 3, '#23263A');
  rsPoly(ctx, [[-56, -148], [56, -148], [26, -190], [-26, -190]], '#23263A'); paint(() => { ctx.beginPath(); ctx.moveTo(-54, -150); ctx.quadraticCurveTo(-30, -204, 0, -200); ctx.quadraticCurveTo(34, -204, 54, -150); ctx.quadraticCurveTo(24, -170, 0, -164); ctx.quadraticCurveTo(-28, -172, -54, -150); ctx.fillStyle = RSC.snow; ctx.fill(); });
  wkGlowAt(0, -84, 150, '#FFA938', 0.42 * fl); wkGlowAt(0, -84, 40, '#FFF2C0', 0.5 * fl); ctx.restore();
}
function rsPotFir(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); paint(() => ellipse(ctx, 0, 4, 84, 15, 'rgba(40,70,160,0.45)'));
  rsPine(ctx, 0, -58, 0.86, { col: '#2B8F55', dk: '#1D6E42', snow: '#F4F8FF' });
  rsPoly(ctx, [[-46, -74], [46, -74], [34, 0], [-34, 0]], '#D9622B'); rsRR(ctx, -54, -90, 108, 26, 8, '#EF7A3C');
  for (const [i, [bx, by]] of [[-44, -112], [30, -122], [-18, -164], [34, -190], [-8, -230]].entries()) { const col = ['#FFD23D', '#FF5A5A', '#5FE08A', '#58BBFF', '#FF86D4'][i]; circle(ctx, bx, by, 8.5, col); wkGlowAt(bx, by, 30, col, 0.4 + 0.12 * Math.sin(t * loopW(2.8) + i * 2)); }
  ctx.restore();
}
function rsYard(t) {
  for (const [x0, x1, col] of [[-132, -96, '#FFC53D'], [-86, -60, '#F0A51E']]) { ctx.beginPath(); ctx.moveTo(x0 - 13, 1690); ctx.lineTo(x1 - 13, 1090); ctx.quadraticCurveTo(x1, 1040, x1 + 16, 1086); ctx.lineTo(x0 + 13, 1690); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
  for (let r2 = 0; r2 < 3; r2++) for (let i = 0; i < 4 - r2; i++) { const x = 1106 + i * 62 + r2 * 31, y = 1672 - r2 * 54; circle(ctx, x, y, 31, '#6B3D20'); circle(ctx, x, y, 25, '#E0A869'); paint(() => { ctx.beginPath(); ctx.arc(x, y, 15, 0, 7); ctx.lineWidth = 3.5; ctx.strokeStyle = '#B97A3E'; ctx.stroke(); circle(ctx, x, y, 5, '#B97A3E'); }); }
  paint(() => { ctx.beginPath(); ctx.moveTo(1140, 1530); ctx.quadraticCurveTo(1200, 1500, 1262, 1536); ctx.quadraticCurveTo(1200, 1552, 1140, 1530); ctx.fillStyle = RSC.snow; ctx.fill(); });
  rsLantern(128, 1794, 1.06, t); rsPotFir(946, 1800, 1.0, t);
}
// everything of one place in one call: what: {col, kind, room: fn (who is in the window), glass: {}, wide: bool}
function rsPlace(cam, t, o) {
  if (o.wide) rsNight(cam, t, o); else { screenSpace(); ctx.fillStyle = '#6B3D20'; ctx.fillRect(0, 0, W, H); }
  applyCam(cam);
  rsRoom(o.col, t); if (o.room) o.room();
  applyCam(cam);
  rsHut(o.col, t); rsDoor(o.col, t, o); rsGround(t); if (o.yard !== false) rsYard(t); rsGlass(t, o.glass || {});
  if (o.wide) rsEave(t);
  if (o.lights !== false) rsLights(t);
  if (o.kind) rsWreath(o.kind, o);
}
function rsPhoneSign(x, y, k, dir, a, t) {
  if (a <= 0.02) return;
  screenSpace(); const c = ctx, s = 0.80 * E.outBack(clamp(a), 1.4);
  paint(() => {
    c.save(); c.translate(x, y); c.scale(s, s);
    rsRR(c, -236, -66, 472, 132, 66, 'rgba(16,10,34,0.86)'); rrect(c, -236, -66, 472, 132, 66); c.lineWidth = 5; c.strokeStyle = 'rgba(255,255,255,0.85)'; c.stroke();
    c.beginPath(); c.moveTo(-204, 0); c.quadraticCurveTo(-156, -48, -108, 0); c.quadraticCurveTo(-156, 48, -204, 0); c.closePath(); c.fillStyle = '#FFFFFF'; c.fill();
    circle(c, -150, 0, 20, '#6B3BE0'); circle(c, -147, 0, 10, '#140E22'); circle(c, -153, -7, 5, '#FFFFFF');
    const px = lerp(176, -46, k), q = (t * 2.4) % 1;
    for (let i = 0; i < 3; i++) { const u = (i + (dir > 0 ? q : 1 - q)) / 3, cx = dir > 0 ? px - 56 - 74 * u : px - 130 + 74 * (1 - u), al = Math.sin(Math.PI * u) * clamp((px + 60) / 90); if (al > 0.03 && cx > -96) { c.beginPath(); c.moveTo(cx + dir * 9, -17); c.lineTo(cx - dir * 9, 0); c.lineTo(cx + dir * 9, 17); c.lineWidth = 9; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = `rgba(255,225,77,${al})`; c.stroke(); } }
    c.translate(px, 0); c.rotate(0.06); rsRR(c, -31, -54, 62, 108, 13, '#FFFFFF'); rsRR(c, -25, -47, 50, 94, 8, '#C9252F');
    c.beginPath(); c.arc(0, -6, 17, 0, 7); c.lineWidth = 9; c.strokeStyle = '#3FA45C'; c.stroke(); circle(c, 0, -6, 9, '#FFD9A6'); rsRR(c, -9, 34, 18, 4, 2, '#FFFFFF');
    c.restore();
  });
}
function rsSnow(t, n = 40, o = {}) {                  // falling snow (screen space), on clocks that divide the Short; o.mask(x, y) thins it
  const D = TLd.duration, r = mulberry32(o.seed || 61);
  paint(() => {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 0; i < n; i++) {
      const x0 = r() * (W + 120) - 60, y0 = r() * 2100, s = (o.r || 3) + r() * (o.dr || 7), k = 2 + Math.floor(r() * 3), ph = r() * 7;
      const y = (y0 + (t / D) * 2100 * k) % 2100 - 90, x = x0 + 30 * Math.sin(t * loopW(0.9) + ph);
      let a = 0.9; if (o.mask) a *= o.mask(x, y); if (a > 0.02) circle(ctx, x, y, s, `rgba(255,255,255,${a})`);
    }
    ctx.restore();
  });
}
