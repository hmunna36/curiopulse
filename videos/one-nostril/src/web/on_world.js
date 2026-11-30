// one-nostril (1 Dec 2026): the place. SNIFF SCHOOL, a sniffer dogs' training yard on a bright morning: a red kennel barn with a
// paw sign, a white fence, hills, bunting, agility gear (a ramp, a hoop, weave poles), three puppies on drums, a plank table
// with scent tins in front of him; the instructor, a bloodhound in a drill sergeant's hat, sits on a drum beside him.
//   onYard(cam, t, o)        the wide set in layers (world; hz = the horizon)
//   onCloseBack(cam, t, o)   the same yard far out of focus behind his head (screen space, a little parallax)
//   onTable(t, o)            the plank table with the scent tins, in front of him and the hound
//   onHound(c, x, y, s, t, o) the bloodhound (front view; (x, y) = the middle of his head): flR / flL (his right nostril is
//                            screen-left), lid, look, brow, ears 0..1 (fly up), mouth: calm | smug | shock | howl, bells 0..1
//                            (sinceR / sinceL = seconds since that bell rang), cone 0..1, tilt, sweat, noHat, hatUp px
//   onVet(x, y, t, o)        the vet from the chest up to the chin (the face is out of frame): white coat, stethoscope, VET badge
//   onSwab(c, x0, y0, x1, y1, t, o) a swab on a stick held by a gloved hand at (x0, y0), its tip at (x1, y1), o.item lemon|lemon2|vet
// World layout: his head at (400, 1000), the hound's at (742, 968); the table's top edge at y 1300.
'use strict';

const ON = { headX: 400, headY: 1000, hz: 1010, dogX: 702, dogY: 968, tableY: 1296 };
// a trainee's vest over the yellow coat: the hiker as always, only the place and a badge are new
const ON_PAL = Object.assign({}, PAL);
const HND = { fur: '#C8803F', furSh: '#9E5C28', furLt: '#E3AC6C', muz: '#EDC08A', ear: '#84431F', earSh: '#62301A', nose: '#2C1E26', noseHi: '#6E5864', rim: '#8A707C', hat: '#6E7B3A', hatD: '#4C5626', cord: '#FFC93A', vest: '#2F6BD6', vestD: '#1E4A9E' };

function onTree(c, x, y, s, seed) {
  const r = mulberry32(seed);
  c.fillStyle = '#7A4A26'; c.fillRect(x - 9 * s, y - 60 * s, 18 * s, 66 * s);
  for (let i = 0; i < 9; i++) { const a = r() * 6.28, d = r() * 52 * s; circle(c, x + Math.cos(a) * d * 1.1, y - 118 * s + Math.sin(a) * d * 0.9, (34 + r() * 22) * s, ['#2E9A4A', '#37AE55', '#2A8A44'][i % 3]); }
  for (let i = 0; i < 5; i++) circle(c, x - 20 * s + r() * 34 * s, y - 150 * s + r() * 40 * s, 14 * s, '#5CCB6C');
}
// ------------------------------------------------ the still layers, painted once: canvases of 1900 x 2300 whose (410, 190) is world (0, 0)
const ON_LW = 1900, ON_LH = 2300, ON_OX = 410, ON_OY = 190;
function onLayer(fn) { const cv = mkCanvas(ON_LW, ON_LH), c = cv.getContext('2d'); c.translate(ON_OX, ON_OY); fn(c); return cv; }
function onBlurOf(cv, px) { const b = mkCanvas(ON_LW / 2, ON_LH / 2), c = b.getContext('2d'); c.filter = `blur(${px}px) saturate(1.28)`; c.drawImage(cv, 0, 0, ON_LW / 2, ON_LH / 2); return b; }
function initOnWorld() {
  const hz = ON.hz;
  // far: the sky, clouds, hills
  ON.far = onLayer((c) => {
    const g = c.createLinearGradient(0, -190, 0, hz); g.addColorStop(0, '#1583F0'); g.addColorStop(0.55, '#45B6FF'); g.addColorStop(1, '#A6E6FF');
    c.fillStyle = g; c.fillRect(-410, -190, 1900, hz + 400);
    const r = mulberry32(5);
    const cloud = (x, y, s) => { for (let i = 0; i < 7; i++) circle(c, x + (i - 3) * 38 * s + r() * 12, y - Math.sin((i / 6) * Math.PI) * 34 * s + r() * 8, (30 + r() * 16) * s, '#FFFFFF'); c.fillStyle = '#E6F4FF'; c.fillRect(x - 110 * s, y + 10 * s, 220 * s, 16 * s); };
    cloud(40, 420, 1.2); cloud(720, 300, 1.5); cloud(1180, 520, 1.1); cloud(-260, 640, 1.0); cloud(420, 640, 0.8);
    const hill = (y, amp, col, ph) => { c.beginPath(); c.moveTo(-420, hz + 80); for (let x = -420; x <= 1500; x += 20) c.lineTo(x, y - amp * (0.5 + 0.5 * Math.sin(x * 0.0052 + ph)) - amp * 0.25 * Math.sin(x * 0.013 + ph)); c.lineTo(1500, hz + 80); c.closePath(); c.fillStyle = col; c.fill(); };
    hill(hz - 40, 150, '#6FD0A0', 0.6); hill(hz - 8, 110, '#46BC64', 2.2);
  });
  // mid: the trees, the barn, the fence
  ON.mid = onLayer((c) => {
    for (const [x, s, sd] of [[-250, 1.5, 3], [-90, 1.2, 4], [980, 1.3, 7], [1130, 1.6, 8], [1300, 1.4, 9]]) onTree(c, x, hz + 18, s, sd);
    // the lawn behind the fence
    c.fillStyle = '#54CC4A'; c.fillRect(-420, hz - 4, 1920, 120);
    // the barn (kennels)
    const bx = 560, by = hz + 26, bw = 330, bh = 250;
    c.fillStyle = '#B5263A'; c.fillRect(bx, by - bh, bw, bh);
    for (let i = 0; i < 12; i++) { c.fillStyle = 'rgba(90,10,24,0.35)'; c.fillRect(bx + i * 28, by - bh, 3, bh); }
    c.beginPath(); c.moveTo(bx - 34, by - bh + 6); c.lineTo(bx + 40, by - bh - 110); c.lineTo(bx + bw - 40, by - bh - 110); c.lineTo(bx + bw + 34, by - bh + 6); c.closePath(); c.fillStyle = '#5E2A22'; c.fill();
    c.fillStyle = '#FFF6E4'; c.fillRect(bx - 6, by - bh, bw + 12, 12);
    for (const dx of [26, 130, 234]) {   // three kennel doors
      c.beginPath(); c.moveTo(bx + dx, by); c.lineTo(bx + dx, by - 82); c.arc(bx + dx + 36, by - 82, 36, Math.PI, 0); c.lineTo(bx + dx + 72, by); c.closePath(); c.fillStyle = '#3A1420'; c.fill();
      c.lineWidth = 8; c.strokeStyle = '#FFF6E4'; c.stroke();
    }
    // the sign with the paw
    rrect(c, bx + 46, by - bh - 88, bw - 92, 74, 14); c.fillStyle = '#FFE07A'; c.fill(); c.lineWidth = 6; c.strokeStyle = '#8A3A1E'; c.stroke();
    c.font = '400 42px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#7A1F2E'; c.fillText('SNIFF SCHOOL', bx + bw / 2, by - bh - 49);
    // the white fence
    for (let x = -420; x < 1500; x += 46) { c.beginPath(); c.moveTo(x, hz + 64); c.lineTo(x, hz - 12); c.lineTo(x + 13, hz - 26); c.lineTo(x + 26, hz - 12); c.lineTo(x + 26, hz + 64); c.closePath(); c.fillStyle = '#FFFFFF'; c.fill(); c.fillStyle = 'rgba(120,150,190,0.35)'; c.fillRect(x + 20, hz - 8, 6, 72); }
    c.fillStyle = '#F2F6FA'; c.fillRect(-420, hz + 4, 1920, 11); c.fillRect(-420, hz + 38, 1920, 11);
  });
  // near: the lawn with mowing stripes and the agility gear
  ON.near = onLayer((c) => {
    const g = c.createLinearGradient(0, hz + 40, 0, hz + 640); g.addColorStop(0, '#6FDB48'); g.addColorStop(1, '#2E9F36');
    c.fillStyle = g; c.fillRect(-420, hz + 56, 1920, 1300);
    for (let i = 0; i < 7; i++) { const y = hz + 60 + i * i * 9 + i * 24; c.fillStyle = i % 2 ? 'rgba(255,255,255,0.07)' : 'rgba(0,70,20,0.07)'; c.fillRect(-420, y, 1920, 24 + i * 12); }
    const r = mulberry32(12);
    for (let i = 0; i < 130; i++) { const x = -400 + r() * 1880, y = hz + 80 + r() * 260; c.fillStyle = r() < 0.5 ? '#2F8F3A' : '#A6EE7E'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 4, y - 14 - r() * 10); c.lineTo(x + 8, y); c.fill(); }
    for (let i = 0; i < 26; i++) { const x = -400 + r() * 1880, y = hz + 90 + r() * 220; for (let k = 0; k < 5; k++) circle(c, x + Math.cos(k * 1.256) * 5, y + Math.sin(k * 1.256) * 5, 3.8, ['#FFFFFF', '#FFB3D1', '#FFE26A'][i % 3]); circle(c, x, y, 3, '#FFB020'); }
    // the A-frame ramp (left)
    c.beginPath(); c.moveTo(-300, hz + 190); c.lineTo(-130, hz - 40); c.lineTo(-96, hz - 40); c.lineTo(-250, hz + 190); c.closePath(); c.fillStyle = '#FFD23E'; c.fill();
    c.beginPath(); c.moveTo(-130, hz - 40); c.lineTo(60, hz + 190); c.lineTo(10, hz + 190); c.lineTo(-130, hz + 6); c.closePath(); c.fillStyle = '#2F7FE6'; c.fill();
    for (let i = 1; i < 6; i++) { const u = i / 6; c.fillStyle = '#C98A10'; c.fillRect(lerp(-290, -124, u), lerp(hz + 180, hz - 34, u), 44, 7); }
    // the hoop (right): red and white
    c.lineWidth = 26; for (let i = 0; i < 12; i++) { c.beginPath(); c.arc(1160, hz + 40, 118, (i / 12) * 6.283, ((i + 1) / 12) * 6.283); c.strokeStyle = i % 2 ? '#FFFFFF' : '#E8304A'; c.stroke(); }
    c.fillStyle = '#E8304A'; c.fillRect(1148, hz + 150, 24, 110); c.fillStyle = '#B01E36'; c.fillRect(1090, hz + 246, 140, 18);
    // weave poles
    for (let i = 0; i < 4; i++) { const x = 120 + i * 62, y = hz + 150 + i * 10; c.fillStyle = '#FFFFFF'; c.fillRect(x, y - 120, 13, 120); c.fillStyle = '#E8304A'; c.fillRect(x, y - 88, 13, 26); c.fillRect(x, y - 36, 13, 24); }
    // two cones
    for (const [x, y] of [[930, hz + 190], [1010, hz + 210]]) { c.beginPath(); c.moveTo(x - 34, y); c.lineTo(x - 9, y - 84); c.lineTo(x + 9, y - 84); c.lineTo(x + 34, y); c.closePath(); c.fillStyle = '#FF7A2E'; c.fill(); c.fillStyle = '#FFFFFF'; c.fillRect(x - 24, y - 46, 48, 14); c.fillStyle = '#D85A14'; c.fillRect(x - 42, y - 6, 84, 10); }
  });
  ON.farB = onBlurOf(ON.far, 7); ON.midB = onBlurOf(ON.mid, 10); ON.nearB = onBlurOf(ON.near, 10);
}
function onPut(cv) { ctx.drawImage(cv, -ON_OX, -ON_OY, ON_LW, ON_LH); }

// bunting across the yard (live: it sways)
function onBunting(c, t, y0 = 0, sc = 1) {
  const n = 22, cols = ['#FF4D6D', '#FFD447', '#39C6FF', '#7BE06A', '#FF9A3C', '#B98CFF'];
  c.save(); c.translate(0, y0);
  const at = (u) => [-380 + 1840 * u, 560 + 70 * Math.sin(Math.PI * ((u * 2) % 1)) + 5 * Math.sin(t * loopW(1.6) + u * 9)];
  c.beginPath(); for (let i = 0; i <= 60; i++) { const p = at(i / 60); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.lineWidth = 4 * sc; c.strokeStyle = '#FFFFFF'; c.stroke();
  for (let i = 0; i < n; i++) {
    const p = at((i + 0.5) / n), sw = 5 * Math.sin(t * loopW(2.3) + i);
    c.beginPath(); c.moveTo(p[0] - 24 * sc, p[1]); c.lineTo(p[0] + 24 * sc, p[1]); c.lineTo(p[0] + sw, p[1] + 52 * sc); c.closePath(); c.fillStyle = cols[i % 6]; c.fill();
  }
  c.restore();
}
// a puppy student on a drum (small, far): o.look, o.hop, o.tail
function onPup(c, x, y, s, t, col, ph, o = {}) {
  const hop = (o.hop || 0) * 16 * Math.abs(Math.sin(t * loopW(7) + ph));
  c.save(); c.translate(x, y); c.scale(s, s);
  rrect(c, -52, -60, 104, 62, 10); c.fillStyle = '#E8304A'; c.fill(); c.fillStyle = '#FFFFFF'; c.fillRect(-52, -44, 104, 12); c.fillRect(-52, -16, 104, 12);
  c.translate(0, -60 - hop);
  const wag = Math.sin(t * loopW(9) + ph);
  line(c, 30, -22, 50, -44 + 8 * wag, 10, col[1]);
  ellipse(c, 0, -34, 38, 40, col[0]); ellipse(c, -18, -4, 13, 8, col[0]); ellipse(c, 18, -4, 13, 8, col[0]);
  c.translate(0, -88); c.rotate(0.08 * Math.sin(t * loopW(1.7) + ph * 2));
  for (const sd of [-1, 1]) { c.save(); c.translate(sd * 34, -16); c.rotate(sd * (0.35 + 0.1 * Math.sin(t * loopW(2) + ph))); ellipse(c, sd * 5, 20, 13, 28, col[1]); c.restore(); }
  ellipse(c, 0, 0, 40, 36, col[0]); ellipse(c, 0, 15, 22, 16, col[2]);
  paint(() => { for (const sd of [-1, 1]) { circle(c, sd * 15, -6, 6, '#1E1418'); circle(c, sd * 15 - 2, -8, 2, '#FFFFFF'); } ellipse(c, 0, 9, 8, 6, '#1E1418'); c.beginPath(); c.moveTo(-9, 22); c.quadraticCurveTo(0, 28, 9, 22); c.lineWidth = 3; c.strokeStyle = '#1E1418'; c.stroke(); });
  c.restore();
}

function onYard(cam, t, o = {}) {
  const L = { hz: ON.hz, dy: o.dy || 0, ax: 560 };
  screenSpace(); ctx.fillStyle = '#6CC8FF'; ctx.fillRect(0, 0, W, H);
  wkLayers(cam, L, [
    [0.16, () => { onPut(ON.far); }],
    [0.45, (c2) => { onBunting(ctx, t, -40, 1); onPut(ON.mid); void c2; }],
    [0.75, () => {
      onPut(ON.near);
      if (!o.noPups) {
        const hop = o.pupHop || 0;
        onPup(ctx, -20, ON.hz + 176, 0.82, t, ['#E9D2AE', '#B98A56', '#FFF4E2'], 0.2, { hop });
        onPup(ctx, 560, ON.hz + 150, 0.74, t, ['#F2C88C', '#B4763A', '#FFF1DC'], 1.7, { hop });
        onPup(ctx, 1010, ON.hz + 196, 0.86, t, ['#D8D8DE', '#8C8C98', '#FFFFFF'], 3.1, { hop });
      }
    }],
  ]);
  screenSpace(); softDot(gctx, 60, 110, 260, '#FFFFFF', 0.12);
  applyCam(cam);
}
// behind his head in the close shots: the yard, far out of focus
function onCloseBack(cam, t, o = {}) {
  screenSpace();
  ctx.fillStyle = '#7FCBFF'; ctx.fillRect(0, 0, W, H);
  const z = cam.zoom || 5, px = ((cam.x || ON.headX) - ON.headX) * 0.22 * Math.min(z, 6), py = ((cam.y || ON.headY) - ON.headY) * 0.22 * Math.min(z, 6);
  const fl = o.flip ? -1 : 1, hy = o.hy || 0;
  const put = (cv, p, sc, ox, oy) => { ctx.save(); ctx.translate(540 - px * p + ox, 1010 - py * p + oy + hy * p); ctx.scale(sc * fl, sc); ctx.drawImage(cv, -ON_OX - 520, -ON_OY - 1010, ON_LW, ON_LH); ctx.restore(); };
  const dx = o.dx || 0;
  put(ON.farB, 0.4, 1.45, dx * 0.3, 60); put(ON.midB, 0.75, 1.75, dx * 0.7 - 60, 120); put(ON.nearB, 1.0, 1.95, dx, 200);
  // the bunting, soft, across the top
  ctx.save(); ctx.globalAlpha = 0.85;
  for (let i = 0; i < 8; i++) {
    const u = (i + 0.5) / 8, x = u * 1200 - 60 + dx * 0.4 - px * 0.5, y = 130 + 90 * Math.sin(Math.PI * u) + 6 * Math.sin(t * loopW(1.6) + i), sw = 7 * Math.sin(t * loopW(2.3) + i);
    const g = ctx.createRadialGradient(x, y + 40, 4, x, y + 40, 74); const col = ['#FF4D6D', '#FFD447', '#39C6FF', '#7BE06A', '#FF9A3C', '#B98CFF'][i % 6];
    g.addColorStop(0, rgba(col, 0.95)); g.addColorStop(0.55, rgba(col, 0.7)); g.addColorStop(1, rgba(col, 0)); ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(x + sw, y + 40, 62, 74, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  softDot(gctx, 40, 90, 240, '#FFFFFF', 0.10);
}

// the plank table in front of them, with the scent tins
function onTable(t, o = {}) {
  const y = ON.tableY;
  actor(() => {
    rrect(ctx, -500, y, 2100, 46, 8); ctx.fillStyle = '#C98A4C'; ctx.fill();
    ctx.fillStyle = '#8E5628'; ctx.fillRect(-500, y + 46, 2100, 700);
  });
  paint(() => {
    for (let i = 0; i < 14; i++) { ctx.fillStyle = 'rgba(60,28,8,0.35)'; ctx.fillRect(-500 + i * 150, y + 46, 5, 700); ctx.fillStyle = 'rgba(255,220,170,0.10)'; ctx.fillRect(-490 + i * 150, y + 46, 20, 700); }
    ctx.fillStyle = 'rgba(255,230,190,0.5)'; ctx.fillRect(-500, y + 3, 2100, 6);
  });
  if (!o.noTins) {
    const tin = (x, s, col, lb) => actor(() => {
      rrect(ctx, x - 44 * s, y - 78 * s, 88 * s, 84 * s, 10 * s); ctx.fillStyle = '#C9D3DC'; ctx.fill();
      ellipse(ctx, x, y - 78 * s, 44 * s, 12 * s, '#8E9AA6'); ellipse(ctx, x, y - 78 * s, 34 * s, 8 * s, '#3E4650');
      paint(() => { ctx.fillStyle = col; ctx.fillRect(x - 44 * s, y - 54 * s, 88 * s, 40 * s); ctx.font = `400 ${30 * s}px Anton`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#FFFFFF'; ctx.fillText(lb, x, y - 33 * s); ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(x - 36 * s, y - 72 * s, 9 * s, 70 * s); });
    });
    tin(190, 0.95, '#E8304A', 'SOCK'); tin(900, 1.0, '#2FA84A', 'MINT');
  }
}

// ---------------------------------------------------------------- the bloodhound
function onHoundPt(x, y, s, o, lx, ly) {
  const a = (o && o.tilt) || 0, cs = Math.cos(a), sn = Math.sin(a), dx = ((o && o.dx) || 0), dy = ((o && o.dy) || 0);
  return [x + s * (dx + lx * cs - ly * sn), y + s * (dy + lx * sn + ly * cs)];
}
// his nostrils in head units: side sd -1 = his RIGHT one (screen-left), +1 = his LEFT one
function onHoundNost(o, sd) {
  const fl = Math.max(0, (sd < 0 ? o.flR : o.flL) || 0);
  return { fl, x: sd * (25 + 8 * fl), y: 27 - 3 * fl, rx: 11.5 + 11 * fl, ry: 9.5 + 11.5 * fl };
}
function onHound(c, x, y, s, t, o = {}) {
  const F = HND, up = clamp(o.ears || 0), M = o.mouth || 'calm', lk = o.look || [0, 0], lid = o.lid === undefined ? 0.36 : o.lid, brow = o.brow || 0;
  const tr = (o.shake || 0) * 3 * Math.sin(t * 61), gx = x + (o.dx || 0) * s + tr, gy = y + (o.dy || 0) * s;
  // the body: chest, the blue vest, the whistle
  if (!o.noBody) actor(() => {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.beginPath(); c.moveTo(-128, 420); c.quadraticCurveTo(-140, 150, -58, 96); c.lineTo(58, 96); c.quadraticCurveTo(140, 150, 128, 420); c.closePath(); c.fillStyle = F.fur; c.fill();
    c.beginPath(); c.moveTo(-116, 420); c.quadraticCurveTo(-126, 170, -52, 122); c.lineTo(-20, 168); c.lineTo(0, 182); c.lineTo(20, 168); c.lineTo(52, 122); c.quadraticCurveTo(126, 170, 116, 420); c.closePath(); c.fillStyle = F.vest; c.fill();
    paint(() => {
      c.beginPath(); c.moveTo(-40, 128); c.quadraticCurveTo(0, 214, 40, 128); c.lineWidth = 5; c.strokeStyle = '#FFFFFF'; c.stroke();
      rrect(c, -18, 180, 36, 20, 8); c.fillStyle = '#D8E2EA'; c.fill(); circle(c, 10, 190, 5, '#7A8894');
      circle(c, 56, 252, 25, '#FFD447'); circle(c, 56, 258, 9.5, '#1E2A4A'); for (let i = 0; i < 4; i++) circle(c, 42 + i * 9.4, 243 + (i === 0 || i === 3 ? 4 : -1), 4.6, '#1E2A4A');   // a paw badge
    });
    c.restore();
  });
  // the cone, behind the head: a wide rim, the wall running back to his neck
  const cn = clamp(o.cone || 0), coneY = -330 * (1 - E.outBounce(cn));
  if (cn > 0.01) actor(() => {
    c.save(); c.translate(gx, gy); c.rotate(o.tilt || 0); c.scale(s, s); c.translate(0, coneY);
    paint(() => {
      c.beginPath(); c.ellipse(0, -14, 178, 168, 0, 0, Math.PI * 2); c.fillStyle = 'rgba(214,236,255,0.46)'; c.fill();
      for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283 + 0.1; line(c, Math.cos(a) * 52, 78 + Math.sin(a) * 30, Math.cos(a) * 170, -14 + Math.sin(a) * 160, 2.2, 'rgba(255,255,255,0.55)'); }
      for (const [rx, ry, yy] of [[132, 122, 8], [92, 80, 34]]) { c.beginPath(); c.ellipse(0, yy, rx, ry, 0, 0, Math.PI * 2); c.lineWidth = 2.4; c.strokeStyle = 'rgba(90,140,190,0.45)'; c.stroke(); }
      // two long glints and the overlap with its snaps
      for (const [a0, a1, r] of [[3.5, 4.3, 158], [5.2, 5.6, 150]]) { c.beginPath(); c.ellipse(0, -14, r, r * 0.94, 0, a0, a1); c.lineWidth = 12; c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineCap = 'round'; c.stroke(); }
      c.beginPath(); c.moveTo(40, 66); c.lineTo(134, -118); c.lineWidth = 5; c.strokeStyle = 'rgba(70,115,165,0.85)'; c.stroke();
      for (let i = 0; i < 3; i++) circle(c, lerp(66, 126, i / 2), lerp(4, -106, i / 2), 7.5, '#3E78B4');
      c.beginPath(); c.ellipse(0, -14, 178, 168, 0, 0, Math.PI * 2); c.lineWidth = 9; c.strokeStyle = '#FFFFFF'; c.stroke(); c.lineWidth = 2.5; c.strokeStyle = 'rgba(70,115,165,0.7)'; c.beginPath(); c.ellipse(0, -14, 184, 174, 0, 0, Math.PI * 2); c.stroke();
    });
    c.restore();
  });
  // ears (behind), then the head
  actor(() => {
    c.save(); c.translate(gx, gy); c.rotate(o.tilt || 0); c.scale(s, s);
    for (const sd of [-1, 1]) {
      c.save(); c.translate(sd * 72, -50); c.rotate(-sd * (2.05 * E.outBack(up, 1.4) + 0.05 * Math.sin(t * loopW(2.1) + sd)));
      c.beginPath(); c.moveTo(-sd * 14, -12); c.quadraticCurveTo(sd * 42, -14, sd * 50, 60); c.quadraticCurveTo(sd * 56, 148, sd * 20, 172); c.quadraticCurveTo(-sd * 16, 164, -sd * 18, 90); c.closePath(); c.fillStyle = F.ear; c.fill();
      c.restore();
    }
    // the skull and the cheeks
    c.beginPath(); c.moveTo(-74, 34); c.quadraticCurveTo(-96, -60, -50, -100); c.quadraticCurveTo(0, -128, 50, -100); c.quadraticCurveTo(96, -60, 74, 34); c.quadraticCurveTo(40, 84, 0, 84); c.quadraticCurveTo(-40, 84, -74, 34); c.closePath(); c.fillStyle = F.fur; c.fill();
    c.restore();
  });
  actor(() => {
    c.save(); c.translate(gx, gy); c.rotate(o.tilt || 0); c.scale(s, s);
    // the chin, the open mouth, the flews (they hang), the muzzle's top
    const op = M === 'howl' ? 1 : M === 'shock' ? 0.6 : 0;
    if (op > 0) { ellipse(c, 0, 104 + 16 * op, 34, 26 + 18 * op, '#5A1624'); ellipse(c, 0, 120 + 20 * op, 20, 14, '#E8707E'); ellipse(c, 0, 134 + 30 * op, 30, 12, F.muz); }
    else ellipse(c, 0, 108, 34, 20, F.muz);
    for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(sd * 40, 72, 44, 46, sd * 0.28, 0, Math.PI * 2); c.fillStyle = F.muz; c.fill(); }
    c.beginPath(); c.ellipse(0, 30, 58, 46, 0, 0, Math.PI * 2); c.fillStyle = F.furLt; c.fill();
    c.restore();
  });
  paint(() => {
    c.save(); c.translate(gx, gy); c.rotate(o.tilt || 0); c.scale(s, s);
    // brow wrinkles
    for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-34 + i * 3, -62 - i * 12 - 3 * brow); c.quadraticCurveTo(0, -54 - i * 13 - 4 * brow, 34 - i * 3, -62 - i * 12 - 3 * brow); c.lineWidth = 4; c.strokeStyle = rgba(F.furSh, 0.75); c.lineCap = 'round'; c.stroke(); }
    for (const sd of [-1, 1]) {
      const ex = sd * 39, ey = -27, wide = clamp(o.wide || 0), R = 16 + 7 * wide, L = wide > 0.3 ? 0 : lid;
      circle(c, ex, ey, R + 2, '#FFFFFF');
      circle(c, ex + lk[0] * 5, ey + lk[1] * 5, R * (wide > 0.3 ? 0.36 : 0.62), '#4A2A14'); circle(c, ex + lk[0] * 5, ey + lk[1] * 5, R * (wide > 0.3 ? 0.22 : 0.36), '#140A0A');
      circle(c, ex + lk[0] * 5 - 4, ey + lk[1] * 5 - 5, 3.6, '#FFFFFF');
      // the droopy red lower lid, the heavy upper lid
      c.beginPath(); c.arc(ex, ey, R + 1, 0.35, Math.PI - 0.35); c.lineWidth = 5.5; c.strokeStyle = '#C8505A'; c.stroke();
      const bl = Math.max(L, o.blink || 0);
      if (bl > 0.02) { c.save(); c.beginPath(); c.arc(ex, ey, R + 3, 0, Math.PI * 2); c.clip(); c.fillStyle = F.fur; c.fillRect(ex - R - 4, ey - R - 4, 2 * R + 8, (2 * R + 6) * bl); c.restore(); line(c, ex - R, ey - R - 3 + (2 * R + 6) * bl, ex + R, ey - R - 3 + (2 * R + 6) * bl, 4.5, F.furSh); }
      line(c, sd * 20, -54 - 8 * brow - 6 * wide, sd * 56, -50 - 12 * brow - 8 * wide + (M === 'smug' && sd > 0 ? -8 : 0), 9, F.furSh);
    }
    // whisker dots, the mouth's line
    for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) circle(c, sd * (40 + i * 11), 66 + (i % 2) * 12, 2.8, 'rgba(110,60,24,0.7)');
    if (M === 'smug') { c.beginPath(); c.moveTo(0, 62); c.lineTo(0, 92); c.moveTo(0, 92); c.quadraticCurveTo(28, 116, 60, 92); c.moveTo(0, 92); c.quadraticCurveTo(-22, 108, -46, 98); c.lineWidth = 5; c.strokeStyle = '#4A2A1A'; c.lineCap = 'round'; c.stroke(); }
    else { c.beginPath(); c.moveTo(0, 62); c.lineTo(0, 90); c.moveTo(0, 90); c.quadraticCurveTo(26, 112, 54, 102); c.moveTo(0, 90); c.quadraticCurveTo(-26, 112, -54, 102); c.lineWidth = 5; c.strokeStyle = '#4A2A1A'; c.lineCap = 'round'; c.stroke(); }
    c.restore();
  });
  // the nose: big, dark, wet; each wing bulges with its own flare
  actor(() => {
    c.save(); c.translate(gx, gy); c.rotate(o.tilt || 0); c.scale(s, s);
    const A = onHoundNost(o, -1), B = onHoundNost(o, 1);
    c.beginPath(); c.moveTo(-40 - 6 * A.fl, -6); c.quadraticCurveTo(0, -22, 40 + 6 * B.fl, -6);
    c.quadraticCurveTo(60 + 22 * B.fl, 6, 54 + 22 * B.fl, 32 + 6 * B.fl); c.quadraticCurveTo(44 + 12 * B.fl, 56 + 8 * B.fl, 14, 52); c.lineTo(0, 62); c.lineTo(-14, 52);
    c.quadraticCurveTo(-44 - 12 * A.fl, 56 + 8 * A.fl, -54 - 22 * A.fl, 32 + 6 * A.fl); c.quadraticCurveTo(-60 - 22 * A.fl, 6, -40 - 6 * A.fl, -6); c.closePath();
    c.fillStyle = F.nose; c.fill();
    paint(() => {
      ellipse(c, -8, -2, 22, 6.5, 'rgba(255,255,255,0.5)');
      line(c, 0, 18, 0, 58, 3, 'rgba(0,0,0,0.55)');
      for (const q of [A, B]) {
        const sd = q === A ? -1 : 1, fk = clamp(q.fl / 0.8);
        ellipse(c, q.x, q.y, q.rx + 3.0, q.ry + 2.8, mixH(F.rim, '#7A5A68', fk), sd * 0.25);
        ellipse(c, q.x, q.y, q.rx, q.ry, mixH('#0A0407', '#B23E58', fk), sd * 0.25);
        ellipse(c, q.x + sd * q.rx * 0.06, q.y + q.ry * 0.16, q.rx * lerp(0.9, 0.80, fk), q.ry * lerp(0.9, 0.76, fk), mixH('#0A0407', '#5E1428', fk), sd * 0.25);
        ellipse(c, q.x + sd * q.rx * 0.10, q.y + q.ry * 0.28, q.rx * 0.60, q.ry * 0.54, '#150308', sd * 0.25);
        if (q.fl > 0.7) for (let i = -1; i <= 1; i++) { const hx0 = q.x + i * q.rx * 0.40, hy0 = q.y + q.ry * 0.86 - Math.abs(i) * 2; c.beginPath(); c.moveTo(hx0, hy0); c.quadraticCurveTo(hx0 + i * 2, hy0 - q.ry * 0.25, hx0 + 3 * Math.sin(t * 31 + i * 2), hy0 - q.ry * 0.42); c.lineWidth = 1.8; c.strokeStyle = 'rgba(240,190,170,0.55)'; c.stroke(); }
        c.beginPath(); c.moveTo(q.x + sd * q.rx * 0.8, q.y + q.ry * 0.55); c.quadraticCurveTo(q.x + sd * (q.rx + 8), q.y + q.ry * 0.75, q.x + sd * (q.rx + 12), q.y + q.ry * 1.05); c.lineWidth = 5; c.strokeStyle = '#0A0407'; c.lineCap = 'round'; c.stroke();
      }
    });
    c.restore();
  });
  // the hat
  if (!o.noHat) actor(() => {
    c.save(); c.translate(gx, gy - (o.hatUp || 0) * s); c.rotate((o.tilt || 0) + (o.hatRot || 0)); c.scale(s, s);
    ellipse(c, 0, -92, 124, 20, F.hatD); ellipse(c, 0, -96, 122, 17, F.hat);
    c.beginPath(); c.moveTo(-62, -98); c.quadraticCurveTo(-66, -168, -30, -188); c.quadraticCurveTo(0, -172, 30, -188); c.quadraticCurveTo(66, -168, 62, -98); c.closePath(); c.fillStyle = F.hat; c.fill();
    paint(() => { c.fillStyle = F.cord; c.fillRect(-63, -116, 126, 13); circle(c, 0, -140, 15, F.cord); circle(c, 0, -137, 6, F.hatD); for (let i = 0; i < 4; i++) circle(c, -9 + i * 6, -147 + (i === 0 || i === 3 ? 3 : 0), 2.8, F.hatD); });
    c.restore();
  });
  // his two bells, one over each nostril
  const bk = clamp(o.bells || 0);
  if (bk > 0.01) actor(() => {
    c.save(); c.translate(gx, gy); c.rotate(o.tilt || 0); c.scale(s, s);
    for (const sd of [-1, 1]) { c.save(); c.translate(sd * (106 + 15 * Math.max(0, (sd < 0 ? o.flR : o.flL) || 0)), 8 - 60 * (1 - E.outBounce(bk))); c.scale(3.1, 3.1); onBell(c, 0, 0, t, { k: clamp(bk * 3), since: sd < 0 ? o.sinceR : o.sinceL, letter: sd < 0 ? 'R' : 'L' }); c.restore(); }
    c.restore();
  });
  // the cone's near rim, in front of his chest; the vet's gloved hands that put it on
  if (cn > 0.01) actor(() => {
    c.save(); c.translate(gx, gy); c.rotate(o.tilt || 0); c.scale(s, s); c.translate(0, coneY);
    paint(() => { c.beginPath(); c.ellipse(0, -14, 178, 168, 0, 0.30, Math.PI - 0.30); c.lineWidth = 12; c.strokeStyle = '#FFFFFF'; c.lineCap = 'round'; c.stroke(); });
    c.restore();
  });
  const hk = o.hands === undefined ? 0 : o.hands;
  if (cn > 0.01 && hk > 0.01) for (const sd of [-1, 1]) {
    const off = 300 * (1 - hk);
    actor(() => {
      c.save(); c.translate(gx, gy); c.scale(s, s); c.translate(0, coneY - off);
      line(c, sd * 152, -128, sd * 300, -1300, 84, '#F6FAFF'); line(c, sd * 152, -120, sd * 158, -168, 62, '#9FE3DA'); ellipse(c, sd * 152, -100, 33, 36, '#9FE3DA');
      for (let i = 0; i < 3; i++) line(c, sd * (136 + i * 17), -88, sd * (134 + i * 17), -58, 15, '#9FE3DA');
      c.restore();
    });
  }
  if ((o.sweat || 0) > 0.05) for (const [sx, sy] of [[-92, -70], [98, -50]]) { const p = onHoundPt(gx, gy, s, { tilt: o.tilt }, sx, sy); sweatDrop(c, p[0], p[1] + 10 * Math.sin(t * 9 + sx), 0.8 * s, o.sweat); }
}

// ---------------------------------------------------------------- the vet, from the thighs to the chin (world units, (x, y) = the badge)
function onVet(x, y, t, o = {}) {
  const s = o.s || 1;
  actor(() => {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(-190, 760); ctx.lineTo(-176, -150); ctx.quadraticCurveTo(-168, -250, -60, -268); ctx.lineTo(60, -268); ctx.quadraticCurveTo(168, -250, 176, -150); ctx.lineTo(190, 760); ctx.closePath(); ctx.fillStyle = '#F6FAFF'; ctx.fill();
    ctx.restore();
  });
  actor(() => {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // the scrubs in the coat's opening, the neck
    rrect(ctx, -34, -330, 68, 90, 18); ctx.fillStyle = '#B97A50'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-62, -268); ctx.lineTo(0, -120); ctx.lineTo(62, -268); ctx.lineTo(40, -268); ctx.lineTo(0, -200); ctx.lineTo(-40, -268); ctx.closePath(); ctx.fillStyle = '#23B5A6'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-62, -268); ctx.lineTo(0, -120); ctx.lineTo(62, -268); ctx.lineTo(34, 760); ctx.lineTo(-34, 760); ctx.closePath(); ctx.fillStyle = '#1FA698'; ctx.fill();
    paint(() => {
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 60, -268); ctx.lineTo(sd * 8, -100); ctx.lineTo(sd * 64, -140); ctx.lineTo(sd * 110, -220); ctx.closePath(); ctx.fillStyle = '#DDE8F2'; ctx.fill(); line(ctx, sd * 34, -100, sd * 34, 760, 4, 'rgba(90,120,160,0.4)'); }
      // the stethoscope
      ctx.beginPath(); ctx.moveTo(-58, -262); ctx.quadraticCurveTo(-74, -80, 0, -40); ctx.quadraticCurveTo(74, -80, 58, -262); ctx.lineWidth = 11; ctx.strokeStyle = '#2A2F45'; ctx.lineCap = 'round'; ctx.stroke();
      line(ctx, 0, -40, 0, 40, 11, '#2A2F45'); circle(ctx, 0, 58, 25, '#C8D2DC'); circle(ctx, 0, 58, 15, '#7E8C9A');
      // the badge
      const bk = o.badgeK === undefined ? 1 : o.badgeK;
      ctx.save(); ctx.translate(-122, -58); ctx.rotate(-0.04); ctx.scale(bk, bk);
      rrect(ctx, -82, -56, 164, 112, 14); ctx.fillStyle = '#E8304A'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#8A1224'; ctx.stroke();
      rrect(ctx, -22, -70, 44, 20, 8); ctx.fillStyle = '#C8D2DC'; ctx.fill();
      ctx.font = '400 92px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#FFFFFF'; ctx.fillText('VET', 0, 6);
      ctx.restore();
    });
    ctx.restore();
  });
}
// a swab on a stick: the gloved hand at (x0, y0), the cotton tip at (x1, y1); o.item: 'lemon' | 'vet' | null, o.sleeve: [x, y] the arm goes off to
function onSwab(c, x0, y0, x1, y1, t, o = {}) {
  const s = o.s || 1, a = Math.atan2(y1 - y0, x1 - x0);
  actor(() => {
    if (o.sleeve) { line(c, x0 + 34 * s, y0 + 8 * s, o.sleeve[0], o.sleeve[1], 92 * s, o.coat || '#F6FAFF'); line(c, x0 + 22 * s, y0 + 5 * s, x0 + 40 * s, y0 + 9 * s, 66 * s, '#9FE3DA'); }
    line(c, x0, y0, x1, y1, 9 * s, '#F2E6C8');
    c.save(); c.translate(x1, y1); c.rotate(a); ellipse(c, 8 * s, 0, 30 * s, 17 * s, '#FFFFFF'); c.restore();
    ellipse(c, x0 + 6 * s, y0 + 2 * s, 36 * s, 31 * s, '#9FE3DA');
  });
  paint(() => { for (let i = -1; i <= 1; i++) { c.beginPath(); c.arc(x0 - 10 * s, y0 + i * 14 * s + 2 * s, 12 * s, 1.9, 4.4); c.lineWidth = 3.4 * s; c.strokeStyle = 'rgba(30,120,110,0.65)'; c.stroke(); } });
}
// a lemon slice with scent wisps (world units)
function onLemon(c, x, y, r, t) {
  actor(() => { circle(c, x, y, r, '#FFD92E'); circle(c, x, y, r * 0.84, '#FFF6B8'); });
  paint(() => { for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283 + 0.2; c.beginPath(); c.moveTo(x + Math.cos(a) * r * 0.1, y + Math.sin(a) * r * 0.1); c.arc(x, y, r * 0.74, a + 0.07, a + 0.71); c.closePath(); c.fillStyle = '#FFE24A'; c.fill(); } });
}
// a smell as two thin dashed wisps and drifting dots along the curve a -> b -> c2 (world points), k 0..1 drawn on
function onWisp(a, b, c2, t, k, col, o = {}) {
  if (k <= 0.01) return;
  const q = (u) => { const v = 1 - u; return [v * v * a[0] + 2 * v * u * b[0] + u * u * c2[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c2[1]]; };
  paint(() => {
    // one soft thin line, and a stream of little drops of smell that shrink as they go in
    ctx.save(); ctx.beginPath();
    for (let i = 0; i <= 24; i++) { const u = (i / 24) * clamp(k), p = q(u), n = 6 * Math.sin(u * 11 - t * 8) * (1 - 0.6 * u); i ? ctx.lineTo(p[0] + n, p[1] + n * 0.4) : ctx.moveTo(p[0] + n, p[1] + n * 0.4); }
    ctx.lineCap = 'round'; ctx.lineWidth = 2.4; ctx.strokeStyle = rgba(col, 0.6); ctx.stroke(); ctx.restore();
    for (let i = 0; i < 11; i++) {
      const u = (t * 0.95 + i / 11) % 1; if (u > k) continue;
      const p = q(u), n = 9 * Math.sin(u * 8 + i * 2.3) * (1 - 0.75 * u), r = lerp(6.2, 2.6, u);
      circle(ctx, p[0] + n, p[1] + n * 0.5, r + 1.2, 'rgba(30,14,40,0.35)'); circle(ctx, p[0] + n, p[1] + n * 0.5, r, col);
    }
  });
}
// wavy scent ribbons from (x0, y0) to (x1, y1), k 0..1 drawn on, marching
function onScent(x0, y0, x1, y1, t, k, col, n = 3, w = 9) {
  if (k <= 0.01) return;
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  paint(() => {
    for (let j = 0; j < n; j++) for (const [c, ww, al] of [[ctx, w, 0.85], [gctx, w * 1.6, 0.30]]) {
      c.beginPath();
      for (let i = 0; i <= 26; i++) { const u = (i / 26) * clamp(k), off = (j - (n - 1) / 2) * 20 * (1 - 0.7 * u) + 12 * Math.sin(u * 9 - t * 8 + j * 1.9) * (0.35 + 0.65 * (1 - u)); const px = x0 + dx * u + nx * off, py = y0 + dy * u + ny * off; i ? c.lineTo(px, py) : c.moveTo(px, py); }
      c.lineWidth = ww; c.strokeStyle = rgba(col, al); c.lineCap = 'round'; c.stroke();
    }
  });
}
// a round dark-edged pill label in screen space, its width measured and clamped to the safe zone
function onPill(txt, x, y, size, k, bg = '#FFD447', fg = '#1A1430') {
  if (k <= 0.01) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.font = `400 ${size}px Anton`;
  const w = ctx.measureText(txt).width + size * 0.9, lim = y > 1000 ? 862 : 970, cx = clamp(x, 112 + w / 2, lim - w / 2);
  ctx.translate(cx, y); const z = E.outBack(clamp(k), 1.7); ctx.scale(z, z);
  rrect(ctx, -w / 2, -size * 0.72, w, size * 1.44, size * 0.4); ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = size * 0.11; ctx.strokeStyle = '#14102A'; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = fg; ctx.fillText(txt, 0, size * 0.05);
  ctx.restore();
}
