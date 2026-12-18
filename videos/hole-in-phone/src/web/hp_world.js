// hp_world.js — There's a HOLE in Your Phone 🕳️: the places. Loaded after hp_cast.js and before scenes.js.
// - `hpClinic`: the raccoon's night-time phone clinic from the front: teal wall with little phones and plasters, a neon
//   PHONE DOCTOR sign, phones asleep in tiny beds, a rainy window, a warm lamp, and the counter (`hpCounter`, drawn in
//   front of him);
// - `hpFarWall`: the wall across the room (what his fist eye sees): the lucky cat on its shelf; a 1000 x 1000 picture
//   round (0, 0) that fits any round window; `HP_SOFT` is the same wall out of focus;
// - `hpTunnel`: looking out through your own fist; `hpScreen`: the phone from its user's side, playing this very Short;
//   `hpLids`: an eyelid over the whole frame; `hpNose`: your own nose, from behind it;
// - `hpHeadRoom`: inside his head: two round windows (his eyes), the brain's cutting table, a thing under a sheet
//   between the windows marked IGNORE (the nose), `hpPrint` (a photo print).
'use strict';

const HP = { hx: 560, hy: 2051, hs: 2.8, rx: 336, ry: 1296, rs: 1.28, top: 1290 };   // his feet and scale (head at (560, 735)); the raccoon; the counter's edge
let HP_WALL = null, HP_SOFT = null, HP_PATCH = null;

// ---------------------------------------------------------------- small icons
function hpIconPhone(c, x, y, s, rot, col) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); rrect(c, -11, -20, 22, 40, 5); c.lineWidth = 4; c.strokeStyle = col; c.stroke(); circle(c, 0, 13, 2, col); c.restore(); }
function hpIconPlaster(c, x, y, s, rot, col) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); rrect(c, -24, -9, 48, 18, 9); c.lineWidth = 4; c.strokeStyle = col; c.stroke(); for (const q of [-4, 4]) for (const r of [-3, 3]) circle(c, q, r, 1.5, col); c.restore(); }
function hpPlaster(c, x, y, s, rot) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  rrect(c, -46, -15, 92, 30, 15); c.fillStyle = '#F2B07A'; c.fill(); rrect(c, -15, -15, 30, 30, 3); c.fillStyle = '#FFD9B4'; c.fill();
  paint(() => { for (const q of [-7, 0, 7]) for (const r of [-6, 2]) circle(c, q, r + 2, 1.9, '#D98A55'); });
  c.restore();
}

// ---------------------------------------------------------------- the clinic, from the front
function hpInitWall() {
  HP_WALL = mkCanvas(1000, 1200);                       // half size: world x -460..1540, y -300..2100
  const c = HP_WALL.getContext('2d'); c.scale(0.5, 0.5); c.translate(460, 300);
  const g = c.createLinearGradient(0, -200, 0, 1500); g.addColorStop(0, '#0C6478'); g.addColorStop(0.5, '#118C92'); g.addColorStop(1, '#0B5A70');
  c.fillStyle = g; c.fillRect(-460, -300, 2000, 2400);
  for (let j = 0; j < 14; j++) for (let i = -4; i < 14; i++) {
    const x = i * 118 + (j % 2 ? 59 : 0), y = -230 + j * 108;
    if ((i + j) % 2) hpIconPhone(c, x, y, 0.95, 0.25 * ((i * 7 + j * 3) % 3 - 1), 'rgba(160,255,240,0.17)'); else hpIconPlaster(c, x, y, 0.95, 0.5 * ((i * 5 + j) % 3 - 1), 'rgba(160,255,240,0.17)');
  }
  // the panelling below
  c.fillStyle = '#12405E'; c.fillRect(-460, 1040, 2000, 1100); c.fillStyle = '#2E86A8'; c.fillRect(-460, 1026, 2000, 22); c.fillStyle = '#0B2E48'; c.fillRect(-460, 1048, 2000, 8);
  for (let i = -4; i < 13; i++) { c.strokeStyle = 'rgba(8,30,52,0.6)'; c.lineWidth = 5; c.beginPath(); c.moveTo(i * 130, 1056); c.lineTo(i * 130, 2100); c.stroke(); }
}
// a phone asleep in a tiny bed: w about 150
function hpBed(c, x, y, s, col, t, i) {
  const br = Math.sin(t * loopW(1.9) + i * 1.7);
  c.save(); c.translate(x, y); c.scale(s, s);
  rrect(c, -74, -92, 148, 92, 16); c.fillStyle = '#B5652E'; c.fill(); rrect(c, -64, -82, 128, 70, 12); c.fillStyle = '#D98A45'; c.fill();
  rrect(c, -54, -70, 108, 44, 16); c.fillStyle = '#FFFFFF'; c.fill();
  rrect(c, -27, -104 + br * 1.5, 54, 92, 11); c.fillStyle = '#141433'; c.fill(); rrect(c, -22, -98 + br * 1.5, 44, 80, 7); c.fillStyle = col; c.fill();
  paint(() => {
    const y0 = -66 + br * 1.5; c.lineWidth = 3.6; c.lineCap = 'round'; c.strokeStyle = '#141433';
    for (const q of [-9, 9]) { c.beginPath(); c.moveTo(q - 5, y0); c.quadraticCurveTo(q, y0 + 5, q + 5, y0); c.stroke(); }
    c.beginPath(); c.arc(0, y0 + 11, 3.4, 0, 7); c.stroke();
  });
  line(c, 4, -55 + br * 1.5, 30, -64 + br * 1.5, 4.4, '#FFFFFF'); circle(c, 31, -64 + br * 1.5, 3.6, HPC.red);
  rrect(c, -70, -44 - br * 2, 140, 46 + br * 2, 12); c.fillStyle = '#FF7FA5'; c.fill(); paint(() => { for (const q of [-42, -14, 14, 42]) line(c, q, -38, q, -4, 8, '#FFB7CB'); rrect(c, -70, -44 - br * 2, 140, 12, 6); c.fillStyle = '#FFFFFF'; c.fill(); });
  c.restore();
}
function hpNeon(c, g2, x, y, s, t) {
  const fl = 0.93 + 0.07 * Math.sin(t * loopW(21)) , a = fl;
  for (const [q, main] of [[g2, 0], [c, 1]]) {
    q.save(); q.translate(x, y); q.scale(s, s); q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = '400 92px Anton'; q.lineJoin = 'round';
    if (main) { rrect(q, -262, -72, 524, 144, 34); q.fillStyle = '#0B2740'; q.fill(); q.lineWidth = 8; q.strokeStyle = '#FF4FA0'; q.stroke(); paint(() => { q.lineWidth = 9; q.strokeStyle = '#FF4FA0'; q.strokeText('PHONE DOCTOR', 0, 6); q.fillStyle = '#FFE9F4'; q.fillText('PHONE DOCTOR', 0, 6); }); }
    else { q.globalAlpha = 0.5 * a; q.lineWidth = 14; q.strokeStyle = '#FF2F8E'; rrect(q, -262, -72, 524, 144, 34); q.stroke(); q.fillStyle = '#FF2F8E'; q.fillText('PHONE DOCTOR', 0, 6); }
    q.restore();
  }
}
// o: {neon: [x, y, s] | null, beds: true, window: true, lamp: true, dy}
function hpClinic(cam, t, o = {}) {
  const c2 = wkLayerCam(cam, o.p === undefined ? 0.84 : o.p, { hz: 900, dy: o.dy || 0 });
  applyCam(c2);
  const c = ctx;
  c.drawImage(HP_WALL, -460, -300, 2000, 2400);
  if (o.window !== false) {   // a rainy night window on the right, the city out of focus behind the glass
    const x = 792, y = 470, w = 300, h = 400;
    rrect(c, x - 18, y - 18, w + 36, h + 36, 14); c.fillStyle = '#F2A65A'; c.fill();
    rrect(c, x, y, w, h, 6); const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#101C5C'); g.addColorStop(0.6, '#3A2A8C'); g.addColorStop(1, '#7A3FA0'); c.fillStyle = g; c.fill();
    paint(() => {
      c.save(); rrect(c, x, y, w, h, 6); c.clip();
      const cols = ['#FFD36A', '#FF7FB0', '#6FE0FF', '#FFB066', '#9C8CFF'];
      for (let i = 0; i < 18; i++) { const bx = x + 14 + hash(i + 31) * (w - 28), by = y + 170 + hash(i + 71) * 220, br = 13 + 20 * hash(i + 13); circle(c, bx, by, br, rgba(cols[i % 5], 0.55)); if (i % 3 === 0) softDot(gctx, bx, by, br * 1.7, cols[i % 5], 0.20); }
      for (let i = 0; i < 16; i++) { const v = 190 + 90 * hash(i), D = TLd.duration, n = Math.max(1, Math.round((v * D) / (h + 60))), u = ((t * n * (h + 60)) / D + hash(i + 5) * (h + 60)) % (h + 60), rx = x + hash(i + 11) * w; line(c, rx, y - 50 + u, rx - 3, y - 50 + u + 34, 3.4, 'rgba(205,232,255,0.62)'); }
      c.restore();
    });
    line(c, x + w / 2, y, x + w / 2, y + h, 13, '#F2A65A'); line(c, x, y + h * 0.46, x + w, y + h * 0.46, 13, '#F2A65A');
    rrect(c, x - 30, y + h + 14, w + 60, 24, 8); c.fillStyle = '#FFC27E'; c.fill();
  }
  if (o.beds !== false) {   // the ward: phones in bed on two shelves, left
    for (const [sy, kk] of [[700, 0], [948, 1]]) {
      rrect(c, -60, sy, 330, 24, 8); c.fillStyle = '#FFB869'; c.fill(); rrect(c, -60, sy + 18, 330, 10, 4); c.fillStyle = '#C26F2E'; c.fill();
      hpBed(c, 22, sy, 0.98, kk ? '#FFD447' : '#6FE8C8', t, kk * 2); hpBed(c, 188, sy, 0.98, kk ? '#8FD0FF' : '#FF9C7A', t, kk * 2 + 1);
    }
  }
  if (o.neon !== null) { const n = o.neon || [560, 384, 0.70]; hpNeon(c, gctx, n[0], n[1], n[2], t); }
  if (o.lamp !== false) {   // the warm lamp, upper left
    const lx = 170, ly = 262, sw = 0.03 * Math.sin(t * loopW(1.1));
    c.save(); c.translate(lx, ly - 420); c.rotate(sw); line(c, 0, 0, 0, 352, 6, '#3A1E2A');
    c.beginPath(); c.moveTo(-30, 350); c.lineTo(30, 350); c.quadraticCurveTo(76, 380, 86, 428); c.lineTo(-86, 428); c.quadraticCurveTo(-76, 380, -30, 350); c.closePath(); c.fillStyle = '#FF6B4A'; c.fill();
    ellipse(c, 0, 428, 86, 13, '#FFE7A8'); c.restore();
    softDot(gctx, lx, ly + 22, 210, '#FFB85C', 0.34); softDot(gctx, lx, ly + 14, 80, '#FFE0A0', 0.55);
  }
  applyCam(cam);
}
// the counter in front of him, with the clinic's first-aid box on it. o: {box: false, bell: true, bellX}
function hpBox(c, x, y) {
  rrect(c, x - 34, y - 122, 68, 34, 14); c.lineWidth = 11; c.strokeStyle = '#9FB4CC'; c.stroke();
  rrect(c, x - 92, y - 104, 184, 104, 18); c.fillStyle = '#FFFFFF'; c.fill(); rrect(c, x - 92, y - 30, 184, 30, 14); c.fillStyle = '#D5E0EE'; c.fill();
  paint(() => { circle(c, x, y - 54, 36, HPC.red); rrect(c, x - 9, y - 78, 18, 48, 4); c.fillStyle = '#FFFFFF'; c.fill(); rrect(c, x - 24, y - 63, 48, 18, 4); c.fill(); for (const q of [-1, 1]) { rrect(c, x + q * 68 - 9, y - 80, 18, 22, 5); c.fillStyle = '#9FB4CC'; c.fill(); } });
}
function hpCounter(t, o = {}) {
  const c = ctx, y = HP.top;
  rrect(c, -500, y - 14, 2100, 58, 12); const g = c.createLinearGradient(0, y - 14, 0, y + 44); g.addColorStop(0, '#FFC173'); g.addColorStop(0.35, '#F29A4A'); g.addColorStop(1, '#B75C28'); c.fillStyle = g; c.fill();
  c.fillStyle = '#7E2440'; c.fillRect(-500, y + 40, 2100, 1000);
  paint(() => {
    const h = c.createLinearGradient(0, y + 40, 0, y + 160); h.addColorStop(0, 'rgba(30,4,22,0.6)'); h.addColorStop(1, 'rgba(30,4,22,0)'); c.fillStyle = h; c.fillRect(-500, y + 40, 2100, 120);
    for (let i = -2; i < 8; i++) { rrect(c, i * 210 - 40, y + 90, 180, 620, 18); c.lineWidth = 8; c.strokeStyle = 'rgba(255,140,130,0.30)'; c.stroke(); }
  });
  if (o.box !== false) hpBox(c, 766, y + 4);
  if (o.bell) { const x = o.bellX || 980; ellipse(c, x, y - 10, 46, 10, '#7A4A1A'); c.beginPath(); c.arc(x, y - 12, 40, Math.PI, 0); c.closePath(); c.fillStyle = HPC.gold; c.fill(); circle(c, x, y - 56, 8, HPC.goldSh); }
}

// ---------------------------------------------------------------- the wall across the room: a 1000 x 1000 picture round (0, 0)
function hpFarWall(c, t, o = {}) {
  const g = c.createLinearGradient(0, -520, 0, 520); g.addColorStop(0, '#16307A'); g.addColorStop(0.55, '#2C55B8'); g.addColorStop(1, '#1B2F78');
  c.fillStyle = g; c.fillRect(-900, -900, 1800, 1800);
  paint(() => {
    for (let i = -5; i < 6; i++) for (let j = -5; j < 5; j++) star5(c, i * 112 + (j % 2 ? 56 : 0), j * 104 + 20, 11, 'rgba(160,200,255,0.20)');
    const h = c.createRadialGradient(0, -30, 30, 0, 0, 430); h.addColorStop(0, 'rgba(255,226,140,0.80)'); h.addColorStop(0.5, 'rgba(255,190,90,0.28)'); h.addColorStop(1, 'rgba(255,190,90,0)'); c.fillStyle = h; c.fillRect(-900, -900, 1800, 1800);
  });
  // string lights
  c.beginPath(); c.moveTo(-560, -330); c.quadraticCurveTo(-240, -200, 0, -318); c.quadraticCurveTo(240, -200, 560, -330); c.lineWidth = 5; c.strokeStyle = '#0D1A4A'; c.stroke();
  const L = [[-470, -292], [-372, -262], [-268, -250], [-164, -262], [-70, -292], [70, -292], [164, -262], [268, -250], [372, -262], [470, -292]], cols = ['#FF5A78', '#FFD447', '#58E8C0', '#7FC8FF', '#FF9A3C'];
  L.forEach(([x, y], i) => ellipse(c, x, y + 17, 12, 17, cols[i % 5]));
  // the shelf, the cat, a plant and a clock
  rrect(c, -430, 208, 860, 34, 10); c.fillStyle = '#FFB869'; c.fill(); rrect(c, -430, 234, 860, 14, 6); c.fillStyle = '#B9652C'; c.fill();
  if (o.plant !== false) {
    rrect(c, -336, 120, 92, 90, 14); c.fillStyle = '#E8564A'; c.fill();
    for (const [a, r] of [[-0.9, 100], [-0.45, 128], [0, 140], [0.45, 126], [0.9, 98]]) { const x = -290 + Math.sin(a) * r, y = 120 - Math.cos(a) * r; c.beginPath(); c.moveTo(-290, 124); c.quadraticCurveTo(-290 + Math.sin(a) * r * 0.2, 120 - Math.cos(a) * r * 0.8, x, y); c.quadraticCurveTo(-290 + Math.sin(a) * r * 0.9, 120 - Math.cos(a) * r * 0.3, -290, 124); c.fillStyle = '#35C46A'; c.fill(); }
    circle(c, 296, 128, 82, '#E8394A'); circle(c, 296, 128, 66, '#FFF7E6'); paint(() => { line(c, 296, 128, 296, 84, 8, '#1B2350'); line(c, 296, 128, 328, 140, 8, '#1B2350'); circle(c, 296, 128, 7, '#E8394A'); });
  }
  c.save(); c.translate(0, 208); c.scale(1.36, 1.36); hpCat(c, t, o.cat || {}); c.restore();
}
function hpInitSoft() {
  const a = mkCanvas(270, 480), x = a.getContext('2d'); x.setTransform(0.36, 0, 0, 0.36, 135, 226); hpFarWall(x, 0, { cat: { wave: 0.5 } });
  HP_SOFT = mkCanvas(270, 480); const y = HP_SOFT.getContext('2d'); y.drawImage(a, 0, 0); y.filter = 'blur(6px)'; y.drawImage(a, 0, 0); y.filter = 'none';
}
// the same wall out of focus, over the whole frame (screen space)
function hpSoftWall(k = 1, dx = 0, dy = 0) { screenSpace(); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(HP_SOFT, dx - 60 * k, dy - 106 * k, W + 120 * k, H + 213 * k); }

// ---------------------------------------------------------------- through your own fist: the round view (cx, cy, R) and the fingers round it
function hpTunnel(cx, cy, R, t, draw) {
  screenSpace();
  const c = ctx, cols = ['#3A1512', '#5C2A1E', '#86422F', '#B4654A', '#DB9270'], n = cols.length;
  c.fillStyle = '#220B0D'; c.fillRect(0, 0, W, H);
  paint(() => {
    for (let i = 0; i < n; i++) {
      const r = R + (n - i) * 92, ox = Math.sin(i * 1.9) * 16, oy = (n - 1 - i) * 13, w = 0.006 * Math.sin(t * loopW(2.1) + i);
      c.save(); c.translate(cx + ox, cy + oy); c.rotate(i * 0.7);
      hpBlob(c, r * 1.02, r, 0.02 + w, i * 1.1); const g = c.createRadialGradient(0, 0, r - 96, 0, 0, r); g.addColorStop(0, i === n - 1 ? '#FFD0AE' : mixH(cols[i], '#F2B892', 0.30)); g.addColorStop(0.45, cols[i]); g.addColorStop(1, '#2A0E0F'); c.fillStyle = g; c.fill();
      for (let q = 0; q < 3; q++) { const a = -0.6 + q * 2.1 + i * 0.5; c.beginPath(); c.moveTo(Math.cos(a) * (r - 84), Math.sin(a) * (r - 84)); c.quadraticCurveTo(Math.cos(a + 0.05) * (r - 50), Math.sin(a + 0.05) * (r - 50), Math.cos(a + 0.02) * (r - 14), Math.sin(a + 0.02) * (r - 14)); c.lineWidth = 7; c.lineCap = 'round'; c.strokeStyle = 'rgba(60,18,14,0.55)'; c.stroke(); }
      c.restore();
    }
  });
  paint(() => {   // the nearest finger, curled round the view: its tip and its nail
    c.lineCap = 'round'; c.beginPath(); c.arc(cx, cy, R + 50, Math.PI * 0.62, Math.PI * 2.30); c.lineWidth = 104; c.strokeStyle = '#7A3A28'; c.stroke(); c.lineWidth = 90; c.strokeStyle = '#E9A482'; c.stroke();
    c.beginPath(); c.arc(cx, cy, R + 72, Math.PI * 0.80, Math.PI * 2.15); c.lineWidth = 16; c.strokeStyle = 'rgba(255,224,200,0.55)'; c.stroke();
    const e = Math.PI * 0.625; ellipse(c, cx + Math.cos(e) * (R + 56), cy + Math.sin(e) * (R + 56), 46, 31, HPC.nail, e + Math.PI / 2);
    for (const a of [Math.PI * 1.12, Math.PI * 1.72]) for (const d of [-0.028, 0.028]) { c.beginPath(); c.moveTo(cx + Math.cos(a + d) * (R + 16), cy + Math.sin(a + d) * (R + 16)); c.quadraticCurveTo(cx + Math.cos(a + d * 1.6) * (R + 46), cy + Math.sin(a + d * 1.6) * (R + 46), cx + Math.cos(a + d) * (R + 80), cy + Math.sin(a + d) * (R + 80)); c.lineWidth = 6; c.strokeStyle = 'rgba(150,74,52,0.7)'; c.stroke(); }
  });
  circle(c, cx, cy, R, '#2C55B8');
  c.save(); c.beginPath(); c.arc(cx, cy, R, 0, 7); c.clip(); c.translate(cx, cy); draw(c); c.restore();
  paint(() => { const g = c.createRadialGradient(cx, cy, R * 0.80, cx, cy, R * 1.01); g.addColorStop(0, 'rgba(30,8,10,0)'); g.addColorStop(1, 'rgba(30,8,10,0.62)'); c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fillStyle = g; c.fill(); });
  softDot(gctx, cx, cy, R * 1.2, '#FFE0A0', 0.06);
}

// ---------------------------------------------------------------- the phone from its user's side, playing this very Short (origin = its centre, w x h px)
// o: {t, hole: {...hpHole options, x, y, r} | null, face, talk, reel: fn(c, w, h) instead of the hiker}
function hpScreen(c, w, h, o = {}) {
  const r = w * 0.13, t = o.t || 0, b = w * 0.034;
  rrect(c, -w / 2 - 7, -h / 2 - 7, w + 14, h + 14, r + 7); c.fillStyle = HPC.ph; c.fill();
  rrect(c, -w / 2, -h / 2, w, h, r); c.fillStyle = '#0C0B18'; c.fill();
  const sw = w - 2 * b, sh = h - 2 * b, k = sw / 1080;
  rrect(c, -sw / 2, -sh / 2, sw, sh, r - b * 0.6); c.fillStyle = '#118C92'; c.fill();
  paint(() => {
    c.save(); rrect(c, -sw / 2, -sh / 2, sw, sh, r - b * 0.6); c.clip();
    const g = c.createLinearGradient(0, -sh / 2, 0, sh / 2); g.addColorStop(0, '#0C6478'); g.addColorStop(0.5, '#18A0A2'); g.addColorStop(1, '#0B5A70'); c.fillStyle = g; c.fillRect(-sw / 2, -sh / 2, sw, sh);
    c.translate(-540 * k, -900 * k); c.scale(k, k);                                       // now the Short's own 1080 x 1920 frame
    for (let j = 0; j < 12; j++) for (let i = 0; i < 9; i++) hpIconPhone(c, i * 140 + (j % 2 ? 70 : 0), -100 + j * 170, 1.3, 0.2 * ((i + j) % 3 - 1), 'rgba(170,255,240,0.20)');
    // the hiker, doing the test in the Short on the phone he does the test with
    c.save(); c.translate(0, 70);
    const st = { x: 560, y: 2051, s: 2.8, pose: POSES.stand, face: Object.assign({}, o.face || FACES.worried, { mouth: 'none' }), noLegs: true, noArms: true, headDX: o.headDX || 0 };
    const q = drawCharacterRig(c, st, t, PAL), hd = [q.head[0] + (o.headDX || 0), q.head[1]];
    c.save(); c.translate(560, 2051); c.scale(2.8, 2.8);
    hpMouth(c, hd[0] + 6, hd[1] + 48, o.mouth || 'o', o.mouthK === undefined ? 1 : o.mouthK);
    hpSleeve(c, q.shL, [-132, -322], [hd[0] - 90, hd[1] + 18]);
    c.save(); c.translate(hd[0] - 40, hd[1] - 34); hpGripPalm(c, -1); hpPhoneBack(c, { hole: o.miniHole === undefined ? { eye: { look: o.look || [0, 0] } } : o.miniHole }); hpGripFingers(c, -1); c.restore();
    hpSleeve(c, q.shR, [130, -318], [hd[0] + 51, hd[1] + 43]);
    c.save(); c.translate(hd[0] + 27, hd[1] - 2); c.scale(-1, 1); hpFist(c, { eye: { look: [-(o.look || [0, 0])[0], (o.look || [0, 0])[1]], shut: o.fistShut || 0 } }); c.restore();
    c.restore(); c.restore();
    rrect(c, -60, 1360, 1300, 800, 10); c.fillStyle = '#7E2440'; c.fill(); rrect(c, -60, 1340, 1300, 58, 12); c.fillStyle = '#F29A4A'; c.fill();
    // a like, a comment, a share, the time bar
    c.globalAlpha = 0.95;
    c.save(); c.translate(985, 1060); c.scale(1.5, 1.5); c.beginPath(); c.moveTo(0, 26); c.bezierCurveTo(-44, -2, -30, -38, 0, -18); c.bezierCurveTo(30, -38, 44, -2, 0, 26); c.fillStyle = '#FF4D6D'; c.fill(); c.restore();
    rrect(c, 944, 1170, 84, 62, 26); c.fillStyle = '#FFFFFF'; c.fill(); c.beginPath(); c.moveTo(964, 1224); c.lineTo(956, 1256); c.lineTo(994, 1230); c.fill();
    c.beginPath(); c.moveTo(944, 1350); c.quadraticCurveTo(952, 1306, 992, 1306); c.lineTo(992, 1282); c.lineTo(1034, 1322); c.lineTo(992, 1360); c.lineTo(992, 1336); c.quadraticCurveTo(960, 1334, 944, 1350); c.closePath(); c.fill();
    c.restore();
    rrect(c, -sw * 0.14, -sh / 2 + h * 0.012, sw * 0.28, h * 0.026, h * 0.013); c.fillStyle = '#0C0B18'; c.fill();
  });
  if (o.hole) hpHole(c, o.hole.x || 0, o.hole.y || 0, o.hole.r, o.hole.r * 1.03, Object.assign({ rim: o.hole.r * 0.07 }, o.hole));
  paint(() => { c.save(); rrect(c, -sw / 2, -sh / 2, sw, sh, r - b * 0.6); c.clip(); c.beginPath(); c.moveTo(sw * 0.10, -sh / 2); c.lineTo(sw * 0.36, -sh / 2); c.lineTo(-sw * 0.30, sh / 2); c.lineTo(-sw * 0.56, sh / 2); c.closePath(); c.fillStyle = 'rgba(255,255,255,0.07)'; c.fill(); c.restore(); });
}
// his own right hand on the phone's right edge, from his side: call it twice, 'back' before hpScreen (sleeve and palm), then 'front' (the thumb)
function hpOwnHand(c, w, h, part) {
  const X = w / 2;
  if (part === 'back') {
    line(c, X + 96, 250, X + 420, 900, 214, HPC.coat); line(c, X + 74, 206, X + 104, 264, 232, HPC.coatSh);
    c.beginPath(); c.moveTo(X - 40, -170); c.bezierCurveTo(X + 70, -190, X + 104, -60, X + 128, 60); c.bezierCurveTo(X + 150, 170, X + 120, 250, X + 30, 250); c.bezierCurveTo(X - 60, 250, X - 60, 0, X - 40, -170); c.closePath(); c.fillStyle = HPC.skinSh; c.fill();
  } else {
    const T = () => { c.beginPath(); c.moveTo(X + 84, 196); c.quadraticCurveTo(X + 62, 96, X - 34, 22); };
    c.lineCap = 'round'; T(); c.lineWidth = 88; c.strokeStyle = HPC.skinDk; c.stroke(); T(); c.lineWidth = 79; c.strokeStyle = HPC.skin; c.stroke();
    paint(() => { ellipse(c, X - 40, 16, 27, 20, HPC.nail, 0.66); c.beginPath(); c.moveTo(X + 40, 70); c.quadraticCurveTo(X + 60, 84, X + 72, 110); c.lineWidth = 9; c.strokeStyle = rgba(HPC.skinHi, 0.8); c.stroke(); });
  }
}

// ---------------------------------------------------------------- an eyelid over the whole frame: k 0 open .. 1 shut
function hpLids(k) {
  if (k <= 0.005) return;
  screenSpace(); const c = ctx, y0 = lerp(-160, 1010, k), y1 = lerp(2080, 1000, k), b = lerp(260, 60, k);
  paint(() => {
    c.fillStyle = '#B9694B'; c.beginPath(); c.moveTo(-20, -20); c.lineTo(W + 20, -20); c.lineTo(W + 20, y0 - b); c.quadraticCurveTo(540, y0 + b * 1.1, -20, y0 - b); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-20, H + 20); c.lineTo(W + 20, H + 20); c.lineTo(W + 20, y1 + b * 0.5); c.quadraticCurveTo(540, y1 - b * 0.6, -20, y1 + b * 0.5); c.closePath(); c.fill();
    c.lineWidth = 26; c.lineCap = 'round'; c.strokeStyle = '#3B1512'; c.beginPath(); c.moveTo(-20, y0 - b); c.quadraticCurveTo(540, y0 + b * 1.1, W + 20, y0 - b); c.stroke();
  });
}
// a little tag in the colour of the eye it belongs to
function hpShout(txt, x, y, k, size, tx, ty, jig = 0) {   // a spiky bubble, its tail at (tx, ty)
  if (k <= 0.02) return;
  screenSpace(); const c = ctx;
  paint(() => {
    c.save(); c.translate(x, y); c.rotate(-0.05 + 0.05 * jig); const s = E.outBack(clamp(k), 2.4); c.scale(s, s);
    c.font = `900 ${size}px Montserrat`; c.textAlign = 'center'; c.textBaseline = 'middle'; const w = c.measureText(txt).width / 2 + size * 0.62, h = size * 1.02;
    const path = (g) => { c.beginPath(); for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2, q = (i % 2 ? 0.86 : 1.10) + g; c.lineTo(Math.cos(a) * w * q, Math.sin(a) * h * q); } c.closePath(); };
    for (const [g, col] of [[0.10, '#141028'], [0, '#FFFFFF']]) { c.beginPath(); const e = g ? 9 : 0; c.moveTo(-24 - e, h * 0.5); c.lineTo(tx - x, ty - y + e); c.lineTo(30 + e, h * 0.5); c.closePath(); c.fillStyle = col; c.fill(); path(g); c.fillStyle = col; c.fill(); }
    c.fillStyle = '#E5264B'; c.fillText(txt, 0, size * 0.05);
    c.restore();
  });
}
function hpTag(txt, x, y, col, k, size = 50, rot = 0) {
  if (k <= 0.01) return;
  screenSpace(); const c = ctx;
  paint(() => {
    c.save(); c.translate(x, y); c.rotate(rot); const s = E.outBack(clamp(k), 2.2); c.scale(s, s);
    c.font = `900 ${size}px Montserrat`; c.textAlign = 'center'; c.textBaseline = 'middle';
    const w = c.measureText(txt).width + size * 1.1, h = size * 1.62;
    rrect(c, -w / 2, -h / 2 + 7, w, h, h / 2); c.fillStyle = 'rgba(8,6,24,0.55)'; c.fill();
    rrect(c, -w / 2, -h / 2, w, h, h / 2); c.fillStyle = '#FFFFFF'; c.fill();
    rrect(c, -w / 2 + 6, -h / 2 + 6, w - 12, h - 12, h / 2 - 6); c.fillStyle = col; c.fill();
    c.fillStyle = '#141028'; c.fillText(txt, 0, size * 0.04);
    c.restore();
  });
}

// ---------------------------------------------------------------- your own nose, from behind it (origin = where it leaves the frame's LEFT edge; about 560 px out)
// o: {sniff: -1..1 (it widens), squash: 0..1 (a boop), blur: soft edge}
function hpNosePath(c, X = 540, q = 0, sn = 0) {
  c.beginPath(); c.moveTo(-260, -640); c.quadraticCurveTo(10, -560, 90, -330); c.quadraticCurveTo(150, -150, X * 0.80, -70 + 18 * q);
  c.bezierCurveTo(X * 1.06, -20, X * 1.08, 190 + 30 * q, X * 0.78, 214 + 30 * q); c.quadraticCurveTo(X * 0.62, 232 + 30 * q, X * 0.50, 190);
  c.bezierCurveTo(X * 0.50, 300 + 16 * sn, X * 0.10, 318 + 24 * sn, -20, 250); c.lineTo(-260, 300); c.closePath();
}
// a piece of the far wall cut to the shape of the nose, with its white cut edge and its tape (same coordinates as hpNose)
function hpNosePatch(c) {
  c.save(); c.lineJoin = 'round';
  hpNosePath(c); c.lineWidth = 58; c.strokeStyle = '#FFFFFF'; c.stroke(); c.lineWidth = 34; c.strokeStyle = '#2C55B8'; c.stroke(); c.fillStyle = '#2C55B8'; c.fill();
  paint(() => {
    c.save(); hpNosePath(c); c.clip(); for (let i = -3; i <= 6; i++) for (let j = -6; j <= 3; j++) star5(c, i * 112 + (j % 2 ? 56 : 0), j * 104 + 30, 13, 'rgba(160,200,255,0.40)'); c.restore();
    for (const [x, y, r] of [[96, -330, 1.0], [500, -40, 0.75], [470, 226, -0.6], [40, 284, 0.15]]) { c.save(); c.translate(x, y); c.rotate(r); rrect(c, -64, -21, 128, 42, 4); c.fillStyle = 'rgba(255,240,170,0.96)'; c.fill(); c.restore(); }
  });
  c.restore();
}
function hpNose(c, s, o = {}) {
  const q = o.squash || 0, sn = o.sniff || 0, X = 540 * (1 - 0.20 * q), dy = 0;
  c.save(); c.scale(s, s);
  const body = () => hpNosePath(c, X, q, sn);
  body(); const g = c.createRadialGradient(X * 0.62, -10, 20, X * 0.30, 40, 640); g.addColorStop(0, '#FFC2A6'); g.addColorStop(0.30, '#F7A88A'); g.addColorStop(0.62, '#E2876A'); g.addColorStop(1, '#A9523F'); c.fillStyle = g; c.fill();
  paint(() => {
    c.save(); body(); c.clip();
    const r = c.createRadialGradient(X * 0.80, 70, 10, X * 0.80, 70, 190); r.addColorStop(0, 'rgba(255,90,90,0.55)'); r.addColorStop(1, 'rgba(255,90,90,0)'); c.fillStyle = r; c.fillRect(0, -200, 800, 600);       // a rosy tip
    ellipse(c, X * 0.30, 232 + 10 * sn, 92 + 22 * sn, 40 + 16 * sn, '#5A1F1C', -0.10);                                                                     // the nostril
    ellipse(c, X * 0.30, 246 + 10 * sn, 78 + 20 * sn, 26 + 12 * sn, '#2E0C10', -0.10);
    c.beginPath(); c.moveTo(X * 0.06, 120); c.quadraticCurveTo(X * 0.34, 92, X * 0.50, 186); c.lineWidth = 12; c.lineCap = 'round'; c.strokeStyle = 'rgba(150,60,46,0.55)'; c.stroke();     // the wing's fold
    ellipse(c, X * 0.70, -8, 66, 32, 'rgba(255,255,255,0.62)', 0.5); ellipse(c, X * 0.80, 44, 15, 11, 'rgba(255,255,255,0.7)', 0.4);                      // the shine
    for (const [fx, fy] of [[0.30, -84], [0.42, -40], [0.24, -20], [0.50, 30]]) ellipse(c, X * fx, fy, 9, 7, 'rgba(170,74,50,0.5)');
    c.restore();
  });
  c.restore();
}

// ---------------------------------------------------------------- inside his head
// the two windows: where they are in the room (screen space at zoom 1)
const HR = { wl: [292, 640], wr: [788, 640], r: 200, table: 1176 };
// a round window with an eyelid for a shutter; draw(c) fills it in a frame where 1000 units = its diameter
function hpWindow(c, x, y, r, t, o) {
  circle(c, x, y, r + 34, '#8C2358'); circle(c, x, y, r + 24, '#FFB0C6'); circle(c, x, y, r + 8, '#5A1440');
  circle(c, x, y, r, '#0E0A1E');
  c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip();
  c.save(); c.translate(x, y); c.scale((2 * r) / 1000, (2 * r) / 1000); o.draw(c); c.restore();
  const k = clamp(o.shut || 0);
  if (k > 0.01) { const yy = y - r - 10 + (2 * r + 20) * k; c.beginPath(); c.moveTo(x - r - 10, y - r - 20); c.lineTo(x + r + 10, y - r - 20); c.lineTo(x + r + 10, yy - 26); c.quadraticCurveTo(x, yy + 34, x - r - 10, yy - 26); c.closePath(); c.fillStyle = '#F2A98A'; c.fill(); c.lineWidth = 12; c.strokeStyle = '#6A2A22'; c.beginPath(); c.moveTo(x + r + 10, yy - 26); c.quadraticCurveTo(x, yy + 34, x - r - 10, yy - 26); c.stroke(); }
  c.restore();
  paint(() => { c.beginPath(); c.arc(x, y, r + 16, Math.PI * 1.08, Math.PI * 1.62); c.lineWidth = 8; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,0.75)'; c.stroke(); });
  softDot(gctx, x, y, r * 1.35, o.glow || '#FFD890', 0.28);
}
// o: {ignore: 0..1 (the sheet between the windows is there), twitch}
function hpHeadBack(t, o = {}) {
  const c = ctx;
  const g = c.createRadialGradient(540, 620, 80, 540, 820, 1250); g.addColorStop(0, '#E0447E'); g.addColorStop(0.42, '#9A2468'); g.addColorStop(1, '#3A0F45');
  c.fillStyle = g; c.fillRect(-500, -500, 2080, 2920);
  paint(() => {   // the folds of the inside of a head, like padded walls
    c.lineCap = 'round';
    for (let i = 0; i < 9; i++) { const y = -60 + i * 190; c.beginPath(); for (let x = -120; x <= 1200; x += 60) { const yy = y + 34 * Math.sin(x * 0.011 + i * 1.7) + 16 * Math.sin(x * 0.031 + i); if (x === -120) c.moveTo(x, yy); else c.lineTo(x, yy); } c.lineWidth = 26; c.strokeStyle = 'rgba(60,8,60,0.28)'; c.stroke(); c.lineWidth = 8; c.strokeStyle = 'rgba(255,150,190,0.16)'; c.stroke(); }
  });
}
// between the two windows, over their frames: his nose, from behind, with a note on it
function hpIgnoredNose(t, tw = 0) {
  const c = ctx;
  {
    c.save(); c.translate(540, 762); c.rotate(0.015 * Math.sin(t * loopW(3)) + tw * 0.05); c.scale(1 + 0.05 * tw, 1 + 0.07 * tw);
    const path = () => { c.beginPath(); c.moveTo(-19, -104); c.bezierCurveTo(-22, -46, -32, -6, -42, 26); c.bezierCurveTo(-96, 32, -100, 106, -52, 112); c.quadraticCurveTo(-32, 114, -24, 102); c.quadraticCurveTo(0, 128, 24, 102); c.quadraticCurveTo(32, 114, 52, 112); c.bezierCurveTo(100, 106, 96, 32, 42, 26); c.bezierCurveTo(32, -6, 22, -46, 19, -104); c.quadraticCurveTo(0, -116, -19, -104); c.closePath(); };
    path(); c.lineJoin = 'round'; c.lineWidth = 13; c.strokeStyle = '#7A2A3A'; c.stroke(); const g = c.createRadialGradient(-12, 44, 8, 0, 30, 150); g.addColorStop(0, '#FFD0B4'); g.addColorStop(0.45, '#F7A88A'); g.addColorStop(1, '#D97A60'); c.fillStyle = g; c.fill();
    paint(() => {
      for (const q of [-1, 1]) { ellipse(c, q * 31, 95, 15, 10, '#4A1620', -q * 0.30); c.beginPath(); c.arc(q * 58, 74, 34, q > 0 ? Math.PI * 0.85 : Math.PI * 1.60, q > 0 ? Math.PI * 1.40 : Math.PI * 2.15); c.lineWidth = 5; c.lineCap = 'round'; c.strokeStyle = 'rgba(150,60,46,0.6)'; c.stroke(); }
      ellipse(c, -14, 54, 17, 11, 'rgba(255,255,255,0.75)', -0.5);
      c.save(); c.translate(0, -18); c.rotate(-0.07); rrect(c, -74, -25, 148, 50, 8); c.fillStyle = 'rgba(60,8,40,0.35)'; c.save(); c.translate(3, 6); c.fill(); c.restore(); rrect(c, -74, -25, 148, 50, 8); c.fillStyle = '#FFE27A'; c.fill();
      c.font = '900 33px Montserrat'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#3A1020'; c.fillText('IGNORE', 0, 2); c.restore(); });
    c.restore();
  }
}
function hpTable(y = HR.table) {
  const c = ctx;
  rrect(c, -300, y, 1680, 46, 12); const g = c.createLinearGradient(0, y, 0, y + 46); g.addColorStop(0, '#FFD08A'); g.addColorStop(1, '#C9773A'); c.fillStyle = g; c.fill();
  c.fillStyle = '#4A1550'; c.fillRect(-300, y + 42, 1680, 1200);
  paint(() => { const h = c.createLinearGradient(0, y + 42, 0, y + 180); h.addColorStop(0, 'rgba(14,2,24,0.65)'); h.addColorStop(1, 'rgba(14,2,24,0)'); c.fillStyle = h; c.fillRect(-300, y + 42, 1680, 140); });
}
// a photo print: origin = its centre. draw(c) fills a frame where 1000 units = its width
function hpPrint(c, x, y, w, h, rot, draw, o = {}) {
  c.save(); c.translate(x, y); c.rotate(rot);
  const m = w * 0.06;
  rrect(c, -w / 2 - m, -h / 2 - m, w + 2 * m, h + m * (o.foot === undefined ? 4 : o.foot), 10); c.fillStyle = '#FFFDF6'; c.fill();
  rrect(c, -w / 2, -h / 2, w, h, 4); c.fillStyle = '#123'; c.fill();
  c.save(); rrect(c, -w / 2, -h / 2, w, h, 4); c.clip(); c.scale(w / 1000, w / 1000); paint(() => draw(c)); c.restore();
  c.restore();
}
function hpPeg(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); rrect(c, -9, -24, 18, 56, 5); c.fillStyle = '#FFC173'; c.fill(); line(c, -11, 0, 11, 0, 6, '#8A8FA8'); c.restore(); }

function hpInitWorld() { hpInitWall(); hpInitSoft(); }
