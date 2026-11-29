// one-side-smile (30 Nov 2026): the place. A Wild West photographer's studio in the afternoon: plank walls, a window on the
// main street (the saloon across the road), a painted desert backdrop on a frame behind his chair, an oil lamp, a wagon
// wheel, a potted cactus; the bulldog photographer (elvis-lip's elDog, in a flat cap) beside a bellows camera on a tripod,
// with a flash pan on a stick. The WANTED posters it takes of him are pinned on the backdrop's frame.
//   osCloseBack(cam, t, o)   the close set (screen space, a little parallax): the painted backdrop behind his head, its wooden
//                            frame at the frame's edges, the posters pinned on it (o.posters: [{n, k, stamps}]), the lamp
//   osStudio(cam, t, o)      the wide set (world): the room, the window, the backdrop on its frame, the posters, the chair
//   osCamera(t, o)           the bellows camera on its tripod (world), its black hood
//   osDogPhoto(t, o)         the bulldog photographer beside it: o.pan 0..1 (the flash pan raised), o.fire (a cue: FOOMP),
//                            o.sign 0..1 (the SMILE! paddle), o.groucho 0..1 (joke glasses), plus elDog's own fields
//   osPoster(c, x, y, s, n, o) a WANTED poster with his face (n 1: a big friendly smile, 2: the same, squinting, 3: the
//                            biggest laughing grin) and o.stamps TOO NICE stamps (0..3, each 0..1)
//   osBars(cam, st, t, o)    the puppet bars over his hat (world): the blue ON PURPOSE bar held by a tiny brain sitting on
//                            the crown (o.lift, o.tilt), the gold JOKE bar (o.gold 0..1 in, o.goldLift), strings down to his
//                            temples (osStringTop); o.slackR the blue bar's screen-left string hangs loose
// World layout (wide): floor y 1520; the backdrop frame x 60-740, y 420-1330; his chair at x 400; him seated, head near
// (400, 1000); the camera at x 770 (lens at y 1130, pointing left); the dog at (900, 1520).
'use strict';

const OS = { floorY: 1520, bf: [60, 420, 740, 1330], headX: 400, headY: 1000, camX: 770, dogX: 900, dogS: 0.62 };
const OS_PAL = Object.assign({}, PAL);   // the hiker as always (the yellow coat): only the hat and the place are new

function initOsWorld() {
  // the painted desert backdrop, painted once (it fills the close shots: 1500 x 2300, centred on the frame)
  const cv = document.createElement('canvas'); cv.width = 1500; cv.height = 2300;
  const c = cv.getContext('2d'), rng = mulberry32(31);
  const sky = c.createLinearGradient(0, 0, 0, 1500);
  sky.addColorStop(0, '#FF6A3D'); sky.addColorStop(0.38, '#FF9A4A'); sky.addColorStop(0.7, '#FFC870'); sky.addColorStop(1, '#FFE3A2');
  c.fillStyle = sky; c.fillRect(0, 0, 1500, 1500);
  // the painted sun, low, with brushy rings
  for (let i = 5; i >= 0; i--) { c.globalAlpha = 0.16 + 0.12 * (5 - i) / 5; c.beginPath(); c.arc(1060, 760, 150 + i * 46, 0, Math.PI * 2); c.fillStyle = i ? '#FFE9A8' : '#FFF4D0'; c.fill(); }
  c.globalAlpha = 1; c.beginPath(); c.arc(1060, 760, 140, 0, Math.PI * 2); c.fillStyle = '#FFF3C4'; c.fill();
  // painted clouds: long flat streaks
  for (let i = 0; i < 9; i++) {
    const x = rng() * 1500, y = 160 + rng() * 520, w = 220 + rng() * 360;
    c.globalAlpha = 0.45; c.beginPath(); c.ellipse(x, y, w, 20 + rng() * 14, 0, 0, Math.PI * 2); c.fillStyle = '#FFD7B0'; c.fill();
    c.globalAlpha = 0.35; c.beginPath(); c.ellipse(x + 30, y + 10, w * 0.7, 10, 0, 0, Math.PI * 2); c.fillStyle = '#FF7E62'; c.fill();
  }
  c.globalAlpha = 1;
  // the mesas: far (pink-violet), then near (red rock), flat tops and steep sides
  const mesa = (y0, col, pts) => { c.beginPath(); c.moveTo(-20, 1600); pts.forEach(p => c.lineTo(p[0], y0 - p[1])); c.lineTo(1520, 1600); c.closePath(); c.fillStyle = col; c.fill(); };
  mesa(1130, '#C9607A', [[-20, 120], [160, 130], [210, 330], [470, 335], [520, 140], [800, 120], [860, 260], [1010, 262], [1050, 110], [1520, 90]]);
  mesa(1220, '#C8462C', [[-20, 60], [90, 70], [140, 420], [380, 425], [440, 120], [1080, 90], [1130, 380], [1300, 385], [1350, 70], [1520, 60]]);
  for (let i = 0; i < 40; i++) { const x = rng() * 1500, y = 820 + rng() * 380; c.globalAlpha = 0.25; c.fillStyle = '#8E2A1E'; c.fillRect(x, y, 3 + rng() * 5, 30 + rng() * 80); }
  c.globalAlpha = 1;
  // the sand, then the brushy foreground scrub
  const sand = c.createLinearGradient(0, 1180, 0, 2300); sand.addColorStop(0, '#F2B062'); sand.addColorStop(1, '#D98A42');
  c.fillStyle = sand; c.fillRect(0, 1180, 1500, 1120);
  for (let i = 0; i < 260; i++) { const x = rng() * 1500, y = 1200 + rng() * 1100; c.globalAlpha = 0.3; c.fillStyle = rng() < 0.5 ? '#FFD08A' : '#B8702E'; c.fillRect(x, y, 14 + rng() * 40, 3); }
  c.globalAlpha = 1;
  // two painted saguaros, one each side (outside where his head will be)
  const saguaro = (x, y, h, sc) => {
    c.save(); c.translate(x, y); c.scale(sc, sc);
    c.lineCap = 'round';
    const arm = (dx, up, out) => { c.beginPath(); c.moveTo(0, -h * up); c.lineTo(dx * out, -h * up); c.lineTo(dx * out, -h * up - 120); c.lineWidth = 40; c.strokeStyle = '#2F7A3C'; c.stroke(); };
    arm(-1, 0.45, 70); arm(1, 0.62, 66);
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -h); c.lineWidth = 58; c.strokeStyle = '#2F7A3C'; c.stroke();
    c.beginPath(); c.moveTo(-10, -10); c.lineTo(-10, -h + 10); c.lineWidth = 6; c.strokeStyle = '#5FB26A'; c.stroke();
    c.restore();
  };
  saguaro(170, 1500, 430, 1.0); saguaro(1330, 1460, 360, 0.9);
  // canvas texture: faint brush strokes everywhere (it is a painting)
  for (let i = 0; i < 900; i++) { const x = rng() * 1500, y = rng() * 2300; c.globalAlpha = 0.06; c.fillStyle = rng() < 0.5 ? '#FFFFFF' : '#5A2A10'; c.fillRect(x, y, 20 + rng() * 50, 2); }
  c.globalAlpha = 1;
  OS.backdrop = cv;
  // the plank wall, painted once (warm brown boards with knots), 1400 x 2400
  const pw = document.createElement('canvas'); pw.width = 1400; pw.height = 2400;
  const p = pw.getContext('2d'), r2 = mulberry32(8);
  for (let x = 0, i = 0; x < 1400; x += 70, i++) {
    p.fillStyle = ['#8A5230', '#93593A', '#7E4A2A', '#9A6240'][i % 4]; p.fillRect(x, 0, 70, 2400);
    p.fillStyle = 'rgba(40,18,8,0.55)'; p.fillRect(x, 0, 4, 2400);
    for (let k = 0; k < 3; k++) { const ky = r2() * 2400; p.beginPath(); p.ellipse(x + 20 + r2() * 30, ky, 6, 10, 0, 0, Math.PI * 2); p.fillStyle = 'rgba(60,28,12,0.5)'; p.fill(); }
    for (let k = 0; k < 10; k++) { p.fillStyle = 'rgba(255,220,180,0.06)'; p.fillRect(x + 8 + r2() * 50, r2() * 2400, 2, 120 + r2() * 200); }
  }
  OS.planks = pw;
}

// ---------------------------------------------------------------- the close set (screen space)
function osCloseBack(cam, t, o = {}) {
  screenSpace();
  ctx.fillStyle = '#6A3A20'; ctx.fillRect(0, 0, W, H);
  const z = cam.zoom || 4.5, px = ((cam.x || 440) - OS.headX) * 0.18 * Math.min(z, 6), py = ((cam.y || 1000) - OS.headY) * 0.18 * Math.min(z, 6);
  const sc = 1.0 + 0.03 * (z - 4.5);
  ctx.save(); ctx.translate(540 - px, 980 - py); ctx.scale(sc, sc); ctx.drawImage(OS.backdrop, -750, -1150); ctx.restore();
  // the warm lamp light on the painting: a soft glow from the upper right (glow layer)
  softDot(gctx, 960 - px * 0.5, 300 - py * 0.5, 380, '#FFB561', 0.45);
  // the backdrop's wooden frame, at the frame's edges (so it reads as a painting behind him, not the real desert)
  const fx0 = 26 - px * 0.6, fx1 = W - 26 - px * 0.6;
  for (const x of [fx0, fx1]) {
    ctx.fillStyle = '#5A3218'; ctx.fillRect(x - 34, 0, 68, H);
    ctx.fillStyle = '#7E4A26'; ctx.fillRect(x - 26, 0, 14, H);
    ctx.fillStyle = 'rgba(255,210,160,0.35)'; ctx.fillRect(x - 24, 0, 3, H);
  }
}
// a poster that flies in and slaps flat (k 0..1), then its stamps
function osPosterPinned(c, x, y, s, q, rot) {
  const k = clamp(q.k), sk = 1 + 0.9 * Math.pow(1 - E.outCubic(k), 2), a = rot + 0.5 * (1 - E.outBack(k, 1.6));
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s * sk, s * sk); c.globalAlpha = clamp(k * 4);
  osPoster(c, 0, 0, 1, q.n, q);
  c.restore();
}

// ---------------------------------------------------------------- a WANTED poster (its own units: 220 x 300, centred)
function osPoster(c, x, y, s, n, o = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  // the paper: torn corners, aged
  c.beginPath(); c.moveTo(-110, -150); c.lineTo(104, -150); c.lineTo(110, -140); c.lineTo(110, 150); c.lineTo(-104, 150); c.lineTo(-110, 140); c.closePath();
  c.fillStyle = '#F4DFAE'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#B88A4E'; c.stroke();
  c.beginPath(); c.rect(-96, -136, 192, 272); c.lineWidth = 2; c.strokeStyle = 'rgba(120,70,30,0.5)'; c.stroke();
  c.fillStyle = '#4A220E'; c.font = '400 54px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('WANTED', 0, -106);
  // his portrait in an oval: a big friendly smile (the opposite of an outlaw's)
  c.save(); c.beginPath(); c.rect(-74, -76, 148, 150); c.fillStyle = '#E9C88C'; c.fill(); c.clip();
  osMiniHim(c, 0, 8, 0.92, n);
  c.restore();
  c.beginPath(); c.rect(-74, -76, 148, 150); c.lineWidth = 3; c.strokeStyle = '#6A3A18'; c.stroke();
  c.fillStyle = '#4A220E'; c.font = '400 26px Anton'; c.fillText(n === 3 ? 'REWARD: A HUG' : 'REWARD $5', 0, 102);
  // the pin
  circle(c, 0, -142, 7, '#D8323F'); circle(c, -2, -144, 2.4, '#FFB0B8');
  // the TOO NICE stamps
  const st = o.stamps || [];
  st.forEach((k, i) => {
    if (k <= 0.01) return;
    const sz = lerp(1.9, 1, E.outCubic(clamp(k))), rot = [-0.22, 0.18, -0.05][i] || 0, dy = [8, -36, 52][i] || 0;
    c.save(); c.translate([0, 6, -4][i] || 0, dy); c.rotate(rot); c.scale(sz, sz); c.globalAlpha = clamp(k * 3) * 0.95;
    c.font = '400 46px Anton'; const w = c.measureText('TOO NICE').width + 26;
    rrect(c, -w / 2, -30, w, 60, 8); c.lineWidth = 6; c.strokeStyle = '#D21E3A'; c.stroke();
    c.fillStyle = '#D21E3A'; c.fillText('TOO NICE', 0, 3);
    c.restore();
  });
  c.restore();
}
// his face on a poster (drawn small): 1 a closed friendly smile, 2 the same with a squint, 3 the laughing grin
function osMiniHim(c, x, y, s, n) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rrect(c, -40, 40, 80, 60, 20); c.fillStyle = '#E8B23A'; c.fill();   // the yellow coat's shoulders
  ellipse(c, 0, 0, 44, 50, PAL.skin);
  c.beginPath(); c.ellipse(0, -20, 46, 30, 0, Math.PI, Math.PI * 2); c.fillStyle = PAL.hair; c.fill();
  // the hat
  ellipse(c, 0, -40, 70, 10, OS_HAT.felt); rrect(c, -32, -78, 64, 40, 12); c.fillStyle = OS_HAT.felt; c.fill(); c.fillStyle = OS_HAT.band; c.fillRect(-32, -50, 64, 8);
  for (const sd of [-1, 1]) {
    if (n >= 2) { c.beginPath(); c.moveTo(sd * 16 - 8, -2); c.quadraticCurveTo(sd * 16, -9, sd * 16 + 8, -2); c.lineWidth = 3.4; c.strokeStyle = '#2A1810'; c.lineCap = 'round'; c.stroke(); }
    else { circle(c, sd * 16, -2, 6, '#FFFFFF'); circle(c, sd * 16, -2, 3.4, '#15132A'); }
    ellipse(c, sd * 26, 14, 8, 5, 'rgba(255,100,100,0.45)');
  }
  if (n === 3) {
    c.beginPath(); c.moveTo(-22, 16); c.quadraticCurveTo(0, 48, 22, 16); c.closePath(); c.fillStyle = '#3A1220'; c.fill();
    c.save(); c.clip(); c.fillStyle = '#FFFFFF'; c.fillRect(-22, 14, 44, 8); ellipse(c, 0, 34, 9, 5, '#FF7A90'); c.restore();
  } else {
    c.beginPath(); c.moveTo(-20, 16); c.quadraticCurveTo(0, 32, 20, 16); c.lineWidth = 3.6; c.strokeStyle = '#7A1A28'; c.lineCap = 'round'; c.stroke();
  }
  c.restore();
}

// ---------------------------------------------------------------- the wide set (world)
function osStudio(cam, t, o = {}) {
  applyCam(cam);
  // the plank wall
  ctx.drawImage(OS.planks, -320, -300, 1400 * 1.3, 2400 * 0.82);
  // the window on the left wall: the main street in the afternoon (blue sky, the saloon front across the road, a cactus)
  const wx0 = -170, wy0 = 520, ww = 250, wh = 330;
  rrect(ctx, wx0, wy0, ww, wh, 6); ctx.fillStyle = '#5FC4FF'; ctx.fill();
  ctx.save(); rrect(ctx, wx0, wy0, ww, wh, 6); ctx.clip();
  const g = ctx.createLinearGradient(0, wy0, 0, wy0 + wh); g.addColorStop(0, '#3DA8FF'); g.addColorStop(1, '#A8E2FF'); ctx.fillStyle = g; ctx.fillRect(wx0, wy0, ww, wh);
  ctx.fillStyle = '#E8B070'; ctx.fillRect(wx0, wy0 + 250, ww, 80);
  ctx.fillStyle = '#B5562E'; ctx.fillRect(wx0 + 20, wy0 + 120, 200, 140); ctx.fillStyle = '#8A3A1E'; ctx.fillRect(wx0 + 20, wy0 + 110, 200, 18);
  ctx.fillStyle = '#FFE08A'; ctx.font = '400 34px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('SALOON', wx0 + 120, wy0 + 150);
  ctx.fillStyle = '#5A2A12'; ctx.fillRect(wx0 + 95, wy0 + 185, 50, 75);
  ctx.restore();
  rrect(ctx, wx0, wy0, ww, wh, 6); ctx.lineWidth = 16; ctx.strokeStyle = '#4A2A14'; ctx.stroke();
  line(ctx, wx0 + ww / 2, wy0, wx0 + ww / 2, wy0 + wh, 8, '#4A2A14'); line(ctx, wx0, wy0 + wh / 2, wx0 + ww, wy0 + wh / 2, 8, '#4A2A14');
  // sun through the window: a warm shaft on the floor (glow)
  softDot(gctx, wx0 + 260, 1500, 260, '#FFD08A', 0.35);
  // the floor boards, in perspective
  ctx.fillStyle = '#6E3E20'; ctx.fillRect(-600, OS.floorY, 2400, 900);
  for (let i = 0, y = OS.floorY; i < 12; i++) { line(ctx, -600, y, 1800, y, 3, 'rgba(40,18,8,0.5)'); y += 22 + i * 9; }
  for (let x = -600; x < 1800; x += 90) line(ctx, x, OS.floorY, x + (x - 540) * 0.8, OS.floorY + 500, 2.5, 'rgba(40,18,8,0.4)');
  // the backdrop on its frame, the posters pinned on it
  const [x0, y0, x1, y1] = OS.bf;
  rrect(ctx, x0 - 22, y0 - 22, x1 - x0 + 44, y1 - y0 + 44, 6); ctx.fillStyle = '#5A3218'; ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
  ctx.drawImage(OS.backdrop, x0 - 60, y0 - 140, (x1 - x0) + 120, ((x1 - x0) + 120) * 2300 / 1500);
  ctx.restore();
  line(ctx, x0 - 10, y1 + 22, x0 - 30, OS.floorY, 12, '#5A3218'); line(ctx, x1 + 10, y1 + 22, x1 + 30, OS.floorY, 12, '#5A3218');
  const P = o.posters || [];
  for (const q of P) {
    if ((q.k || 0) <= 0.01) continue;
    const spot = q.n === 1 ? [628, 760, 0.07] : q.n === 2 ? [172, 690, -0.08] : [628, 1040, -0.05];
    osPosterPinned(ctx, spot[0], spot[1], 0.74, q, spot[2]);
  }
  // the shelf with the oil lamp (right wall), and the lamp's warm glow
  rrect(ctx, 820, 600, 230, 18, 4); ctx.fillStyle = '#4A2A14'; ctx.fill();
  osLamp(ctx, 900, 600, 1.0, t);
  // a wagon wheel leaning on the wall (far right), a potted cactus (left)
  osWheel(ctx, 1080, 1380, 150);
  osCactusPot(ctx, 30, OS.floorY, 0.9);
  // his chair: a carved wooden studio chair (the back shows above his shoulders)
  rrect(ctx, OS.headX - 120, 1040, 240, 30, 10); ctx.fillStyle = '#6A3418'; ctx.fill();
  rrect(ctx, OS.headX - 110, 1060, 18, 300, 8); ctx.fill(); rrect(ctx, OS.headX + 92, 1060, 18, 300, 8); ctx.fill();
  rrect(ctx, OS.headX - 130, 1300, 260, 26, 8); ctx.fillStyle = '#7A4020'; ctx.fill();
  for (const sd of [-1, 1]) line(ctx, OS.headX + sd * 110, 1320, OS.headX + sd * 120, OS.floorY, 14, '#5A2C12');
}
function osLamp(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  ellipse(c, 0, -14, 34, 16, '#B8862E'); rrect(c, -10, -40, 20, 26, 4); c.fillStyle = '#8A6420'; c.fill();
  c.beginPath(); c.moveTo(-22, -40); c.quadraticCurveTo(-30, -90, 0, -120); c.quadraticCurveTo(30, -90, 22, -40); c.closePath();
  c.fillStyle = 'rgba(255,240,200,0.55)'; c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,0.7)'; c.stroke();
  const fl = 1 + 0.06 * Math.sin(t * loopW(9)) + 0.04 * Math.sin(t * loopW(13.7));
  ellipse(c, 0, -66, 7 * fl, 14 * fl, '#FFC24A'); ellipse(c, 0, -63, 3.5, 8, '#FFF6D0');
  c.restore();
  softDot(gctx, x, y - 66 * s, 170 * s, '#FFB350', 0.85); softDot(gctx, x, y - 66 * s, 50 * s, '#FFF0C0', 0.9);
}
function osWheel(c, x, y, r) {
  c.save(); c.translate(x, y);
  c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.lineWidth = 22; c.strokeStyle = '#5A3218'; c.stroke();
  c.beginPath(); c.arc(0, 0, r - 12, 0, Math.PI * 2); c.lineWidth = 5; c.strokeStyle = '#8A8A92'; c.stroke();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; line(c, 0, 0, Math.cos(a) * (r - 10), Math.sin(a) * (r - 10), 9, '#6E3E1E'); }
  circle(c, 0, 0, 22, '#4A2A14');
  c.restore();
}
function osCactusPot(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.beginPath(); c.moveTo(-60, -110); c.lineTo(60, -110); c.lineTo(46, 0); c.lineTo(-46, 0); c.closePath(); c.fillStyle = '#C8582E'; c.fill();
  rrect(c, -66, -126, 132, 22, 6); c.fillStyle = '#E0703A'; c.fill();
  c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, -120); c.lineTo(0, -330); c.lineWidth = 50; c.strokeStyle = '#3E8F4A'; c.stroke();
  c.beginPath(); c.moveTo(0, -210); c.lineTo(-56, -210); c.lineTo(-56, -280); c.lineWidth = 30; c.stroke();
  c.beginPath(); c.moveTo(-8, -130); c.lineTo(-8, -320); c.lineWidth = 5; c.strokeStyle = '#6CC478'; c.stroke();
  circle(c, 6, -338, 12, '#FF6FA8');
  c.restore();
}

// ---------------------------------------------------------------- the bellows camera on its tripod (world)
function osCamera(t, o = {}) {
  const x = OS.camX, y = 1130;
  actor(() => {
    // the tripod legs
    line(ctx, x, y + 40, x - 90, OS.floorY + 10, 12, '#6E3E1E'); line(ctx, x, y + 40, x + 70, OS.floorY + 10, 12, '#5A3218'); line(ctx, x + 10, y + 40, x + 10, OS.floorY + 20, 10, '#7E4A26');
    // the box at the back, the bellows, the lens board and the brass lens (pointing left, at him)
    rrect(ctx, x - 10, y - 70, 110, 120, 8); ctx.fillStyle = '#7A4A26'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - 10, y - 60); ctx.lineTo(x - 110, y - 40); ctx.lineTo(x - 110, y + 30); ctx.lineTo(x - 10, y + 40); ctx.closePath(); ctx.fillStyle = '#2A1A22'; ctx.fill();
    for (let i = 1; i < 6; i++) { const u = i / 6; line(ctx, lerp(x - 10, x - 110, u), lerp(y - 60, y - 40, u), lerp(x - 10, x - 110, u), lerp(y + 40, y + 30, u), 3, 'rgba(120,100,130,0.6)'); }
    rrect(ctx, x - 140, y - 56, 34, 100, 6); ctx.fillStyle = '#8A5A30'; ctx.fill();
    rrect(ctx, x - 186, y - 26, 50, 44, 8); ctx.fillStyle = '#C89A3A'; ctx.fill();
    ellipse(ctx, x - 188, y - 4, 10, 22, '#2A3A5A'); ellipse(ctx, x - 190, y - 10, 3, 7, 'rgba(200,230,255,0.85)');
  });
  // the black hood over the back (draped)
  const hood = clamp(o.hood || 0);
  if (hood > 0.01) {
    ctx.beginPath(); ctx.moveTo(x + 10, y - 80); ctx.quadraticCurveTo(x + 120, y - 120, x + 150, y - 20 + 80 * hood); ctx.lineTo(x + 40, y + 70); ctx.closePath();
    ctx.fillStyle = '#16121C'; ctx.fill();
  }
}

// ---------------------------------------------------------------- the bulldog photographer (world), beside the camera
function osDogPhoto(t, o = {}) {
  const x = o.x || OS.dogX, y = o.y || OS.floorY, s = o.s || OS.dogS;
  const look = o.look || [-1, -0.1];
  elDog(ctx, x, y, s, t, Object.assign({ look }, o));
  const top = elDogPt(x, y, s, o, 0, -72);
  // the flat cap
  actor(() => {
    ctx.save(); ctx.translate(top[0], top[1]); ctx.rotate((o.tilt || 0) - 0.1); ctx.scale(s, s);
    ctx.beginPath(); ctx.ellipse(0, -6, 70, 34, 0, Math.PI, Math.PI * 2); ctx.fillStyle = '#4A5A8A'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(-46, 0, 46, 12, -0.15, 0, Math.PI * 2); ctx.fillStyle = '#3A4870'; ctx.fill();
    circle(ctx, 0, -38, 6, '#2A3456');
    ctx.restore();
  });
  // joke glasses: big round frames, bushy brows, a big pink nose and a moustache
  const gk = clamp(o.groucho || 0);
  if (gk > 0.01) {
    const p = elDogPt(x, y, s, o, 0, -14), wig = o.wiggle || 0;
    paint(() => {
      ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(o.tilt || 0); ctx.scale(s * E.outBack(gk, 2), s * E.outBack(gk, 2));
      for (const sd of [-1, 1]) {
        ctx.beginPath(); ctx.arc(sd * 34, 0, 26, 0, Math.PI * 2); ctx.lineWidth = 9; ctx.strokeStyle = '#141018'; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(sd * 12, -30 - 10 * wig); ctx.quadraticCurveTo(sd * 34, -50 - 16 * wig, sd * 58, -30 - 8 * wig); ctx.lineWidth = 14; ctx.strokeStyle = '#1A1210'; ctx.lineCap = 'round'; ctx.stroke();
      }
      line(ctx, -8, 0, 8, 0, 8, '#141018');
      ellipse(ctx, 0, 30, 24, 20, '#FF9AB0'); ellipse(ctx, -7, 24, 7, 5, 'rgba(255,255,255,0.6)');
      ctx.beginPath(); ctx.moveTo(-44, 58); ctx.quadraticCurveTo(-20, 40, 0, 52); ctx.quadraticCurveTo(20, 40, 44, 58); ctx.quadraticCurveTo(20, 66, 0, 58); ctx.quadraticCurveTo(-20, 66, -44, 58); ctx.fillStyle = '#1A1210'; ctx.fill();
      ctx.restore();
    });
  }
  // the raised paw holding the flash pan on its stick, and the FOOMP (a white burst, a smoke puff)
  const pan = clamp(o.pan || 0);
  if (pan > 0.01) {
    const sh = [x + 70 * s, y - 150 * s], hand = [x + (110 + 20 * pan) * s, y - (170 + 210 * pan) * s];
    actor(() => {
      line(ctx, sh[0], sh[1], hand[0], hand[1], 34 * s, EL_BULL.fur);
      circle(ctx, hand[0], hand[1], 22 * s, EL_BULL.white);
      line(ctx, hand[0] - 10 * s, hand[1] + 40 * s, hand[0] + 6 * s, hand[1] - 120 * s, 9 * s, '#3A2A1A');
      ctx.save(); ctx.translate(hand[0] + 6 * s, hand[1] - 120 * s); ctx.rotate(-0.12);
      rrect(ctx, -60 * s, -10 * s, 120 * s, 16 * s, 4 * s); ctx.fillStyle = '#9AA0AE'; ctx.fill();
      ctx.restore();
    });
    if (o.fire !== undefined) {
      const u = t - o.fire;
      if (u > -0.02 && u < 0.9) {
        const px = hand[0] + 6 * s, py = hand[1] - 130 * s;
        const b = u < 0.12 ? 1 : Math.max(0, 1 - (u - 0.12) / 0.3);
        softDot(gctx, px, py, 420 * b + 60, '#FFFFFF', 0.95 * b);
        softDot(ctx, px, py, 120 * b + 10, '#FFFFFF', 0.9 * b);
        // the smoke puff rising
        for (let i = 0; i < 7; i++) {
          const a = i * 0.9, r = (40 + 90 * E.outCubic(clamp(u / 0.8))) * s * (0.7 + 0.15 * (i % 3));
          const sx = px + Math.cos(a) * r * 0.7, sy = py - 60 * s * clamp(u / 0.8) + Math.sin(a) * r * 0.4;
          ellipse(ctx, sx, sy, r * 0.6, r * 0.5, `rgba(235,230,225,${0.6 * (1 - clamp(u / 0.9))})`);
        }
      }
    }
  }
  // the SMILE! paddle sign, held up in the other paw
  const sg = clamp(o.sign || 0);
  if (sg > 0.01) {
    const hx = x - 80 * s, hy = y - (200 + 230 * E.outBack(sg, 1.8)) * s;
    actor(() => {
      line(ctx, x - 70 * s, y - 150 * s, hx, hy + 60 * s, 30 * s, EL_BULL.fur);
      line(ctx, hx, hy + 60 * s, hx, hy - 60 * s, 10 * s, '#6E3E1E');
      rrect(ctx, hx - 140 * s, hy - 170 * s, 280 * s, 120 * s, 14 * s); ctx.fillStyle = '#F4DFAE'; ctx.fill();
      ctx.lineWidth = 6 * s; ctx.strokeStyle = '#6E3E1E'; ctx.stroke();
      circle(ctx, hx, hy + 60 * s, 20 * s, EL_BULL.white);
    });
    paint(() => { ctx.fillStyle = '#C8203E'; ctx.font = `400 ${90 * s}px Anton`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('SMILE!', hx, hy - 108 * s); });
  }
}

// ---------------------------------------------------------------- the puppet bars over his hat (world), and the tiny brain
// st: his state (for the string tops at his temples). o: {k 0..1 (the blue bar in), lift (px up), tilt (radians: + lifts the
// screen-right end, his LEFT side), slackR 0..1, gold 0..1 (the gold bar in), goldLift (px), brain {strain, look, sweat,
// panic}, label 0..1 (the ON PURPOSE / JOKE labels)}
function osBars(cam, st, t, o = {}) {
  applyCam(cam);
  const k = clamp(o.k || 0), s = st.s;
  if (k <= 0.01 && (o.gold || 0) <= 0.01) return;
  const top = osHeadPt(st, 0, -128), tl = osHeadPt(st, -58, -64), tr = osHeadPt(st, 58, -64);
  const half = 74 * s, by = top[1] - 70 * s - (o.lift || 0) * s - 90 * s * (1 - E.outCubic(k)), bx = top[0], a = -(o.tilt || 0);
  const endL = [bx - half * Math.cos(a), by - half * Math.sin(a)], endR = [bx + half * Math.cos(a), by + half * Math.sin(a)];
  // the gold JOKE bar: drops in above, its strings straight down to the same temples
  const gk = clamp(o.gold || 0);
  if (gk > 0.01) {
    const gy = top[1] - 150 * s - (o.goldLift || 0) * s - 260 * s * (1 - E.outBack(gk, 1.4)), gh = 86 * s;
    const gl = [bx - gh, gy], gr = [bx + gh, gy];
    ctx.globalAlpha = clamp(gk * 3);
    for (const [w, col] of [[6 * s, '#6A4000'], [3.8 * s, OS_GOLD]]) { line(ctx, gl[0], gl[1], tl[0] - 5 * s, tl[1] - 4 * s, w, col); line(ctx, gr[0], gr[1], tr[0] + 5 * s, tr[1] - 4 * s, w, col); }
    actor(() => { rrect(ctx, gl[0] - 8 * s, gy - 9 * s, 2 * gh + 16 * s, 18 * s, 9 * s); ctx.fillStyle = '#D98A0E'; ctx.fill(); ctx.lineWidth = 4.5 * s; ctx.strokeStyle = '#4A2800'; ctx.stroke(); });
    line(ctx, gl[0], gy - 3 * s, gr[0], gy - 3 * s, 4 * s, OS_GOLD_HI);
    const yk = clamp(o.yankK || 0);
    if (yk > 0.02) for (let i = -2; i <= 2; i++) line(ctx, bx + i * 34 * s, gy + 18 * s, bx + i * 34 * s, gy + (18 + 60 * yk) * s, 4 * s, `rgba(255,240,180,${0.85 * yk})`);
    // its hook and spring up out of frame (it hangs on its own: nobody holds it)
    for (let i = 0; i < 6; i++) line(ctx, bx - 10 * s, gy - 12 * s - i * 14 * s, bx + 10 * s, gy - 19 * s - i * 14 * s, 3.5 * s, '#C8C8D0');
    line(ctx, bx, gy - 96 * s, bx, gy - 600 * s, 3 * s, '#C8C8D0');
    softDot(gctx, bx, gy, 120 * s * gk, '#FFD45A', 0.5 * gk);
    ctx.globalAlpha = 1;
    if ((o.labelJ || 0) > 0.01) osTag(bx + gh + 48 * s, gy - 26 * s, 'JOKE', OS_GOLD, '#4A2A00', clamp(o.labelJ), s);
  }
  if (k <= 0.01) return;
  ctx.globalAlpha = clamp(k * 3);
  // the strings from the bar's ends down to his temples (the screen-left one slack in the stroke beat)
  const sl = clamp(o.slackR || 0);
  const strLine = (p, q, slack) => {
    ctx.beginPath(); ctx.moveTo(p[0], p[1]);
    if (slack > 0.02) { for (let i = 1; i <= 16; i++) { const u = i / 16; ctx.lineTo(lerp(p[0], q[0], u) - 40 * s * slack * Math.sin(Math.PI * u), lerp(p[1], q[1], u) + 50 * s * slack * Math.sin(Math.PI * u)); } }
    else ctx.lineTo(q[0], q[1]);
    ctx.lineWidth = 2.6 * s; ctx.strokeStyle = slack > 0.5 ? '#9A8E96' : '#E2344E'; ctx.stroke();
  };
  strLine(endL, tl, sl); strLine(endR, tr, 0);
  if (sl > 0.3) {   // where it came loose: a little spark at the bar's end
    const u = clamp((t - (o.slackT || 0)) / 0.35);
    if (u < 1) for (let i = 0; i < 6; i++) { const aa = i * 1.05; line(ctx, endL[0], endL[1], endL[0] + Math.cos(aa) * 26 * s * (0.4 + u), endL[1] + Math.sin(aa) * 26 * s * (0.4 + u), 3 * s, `rgba(255,220,90,${1 - u})`); }
  }
  // the bar itself: painted blue wood with a centre grip
  actor(() => {
    ctx.save(); ctx.translate(bx, by); ctx.rotate(a);
    rrect(ctx, -half - 8 * s, -9 * s, 2 * half + 16 * s, 18 * s, 8 * s); ctx.fillStyle = '#3A7BD5'; ctx.fill();
    rrect(ctx, -12 * s, -14 * s, 24 * s, 28 * s, 6 * s); ctx.fillStyle = '#245AA8'; ctx.fill();
    ctx.restore();
  });
  line(ctx, endL[0], endL[1] - 3 * s, endR[0], endR[1] - 3 * s, 3 * s, '#9CC8FF');
  ctx.globalAlpha = 1;
  if ((o.labelP || 0) > 0.01) osTag(bx, by - 40 * s, 'ON PURPOSE', '#3A7BD5', '#FFFFFF', clamp(o.labelP), s);
  // the tiny brain on the hat's crown, both arms up on the grip
  osBrain(bx, top[1] + 6 * s, s, t, Object.assign({ grip: [bx, by] }, o.brain || {}));
}
function osTag(x, y, txt, col, ink, k, s) {
  paint(() => {
    ctx.save(); ctx.translate(x, y); const z = s * E.outBack(k, 2); ctx.scale(z, z);
    ctx.font = '900 23px Montserrat'; const w = ctx.measureText(txt).width + 24;
    rrect(ctx, -w / 2, -19, w, 38, 10); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#FFFFFF'; ctx.stroke();
    ctx.fillStyle = ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, 2);
    ctx.restore();
  });
}
// the tiny brain: a pink blob with brain squiggles, two eyes, little arms up to the grip, little legs on the hat
function osBrain(x, y, s, t, o = {}) {
  const gx = o.grip ? o.grip[0] : x, gy = o.grip ? o.grip[1] : y - 80 * s, strain = clamp(o.strain || 0), panic = clamp(o.panic || 0);
  const cy = y - 34 * s, bob = 2 * s * Math.sin(t * loopW(6));
  actor(() => {
    // legs
    line(ctx, x - 12 * s, cy + 22 * s, x - 18 * s, y, 5 * s, '#E9789A'); line(ctx, x + 12 * s, cy + 22 * s, x + 18 * s, y, 5 * s, '#E9789A');
    // arms up to the grip
    line(ctx, x - 26 * s, cy - 4 * s + bob, gx - 8 * s, gy + 6 * s, 5 * s, '#E9789A'); line(ctx, x + 26 * s, cy - 4 * s + bob, gx + 8 * s, gy + 6 * s, 5 * s, '#E9789A');
    // the brain
    ctx.beginPath(); ctx.ellipse(x, cy + bob, 36 * s, 28 * s, 0, 0, Math.PI * 2); ctx.fillStyle = '#FF9CBC'; ctx.fill();
  });
  paint(() => {
    ctx.lineWidth = 2.6 * s; ctx.strokeStyle = '#D85C86'; ctx.lineCap = 'round';
    for (const p of [[-18, -12, -4, -16, 4], [6, -14, 20, -8, 2], [-24, 4, -10, 0, 8], [10, 2, 24, 8, 4], [-4, -22, 2, -10, 6]]) {
      ctx.beginPath(); ctx.moveTo(x + p[0] * s, cy + bob + p[1] * s); ctx.quadraticCurveTo(x + p[2] * s, cy + bob + p[3] * s, x + (p[2] + p[4]) * s, cy + bob + (p[3] + 8) * s); ctx.stroke();
    }
    line(ctx, x, cy + bob - 26 * s, x, cy + bob + 24 * s, 2 * s, '#D85C86');
    const lk = o.look || [0, 0];
    for (const sd of [-1, 1]) {
      const ex = x + sd * 12 * s, ey = cy + bob + 4 * s, R = (6 + 3 * panic) * s;
      circle(ctx, ex, ey, R, '#FFFFFF'); circle(ctx, ex + lk[0] * 2 * s, ey + lk[1] * 2 * s, R * 0.55, '#1A1020');
      if (strain > 0.1) line(ctx, ex - 7 * s, ey - 10 * s + sd * 2 * s * strain, ex + 7 * s, ey - 10 * s - sd * 2 * s * strain, 2.6 * s, '#8A2A4A');
    }
    if ((o.sweat || 0) > 0.1) sweatDrop(ctx, x + 38 * s, cy + bob - 10 * s, 0.6 * s, clamp(o.sweat));
  });
}

// the bulldog's paw coming in from off frame (from), holding the flash pan up at (x, y); fire: the FOOMP cue
function osPan(x, y, s, t, fire, from) {
  actor(() => {
    line(ctx, from[0], from[1], x, y, 34 * s, EL_BULL.fur);
    circle(ctx, x, y, 22 * s, EL_BULL.white);
    line(ctx, x - 6 * s, y + 30 * s, x + 6 * s, y - 120 * s, 11 * s, '#3A2A1A');
    ctx.save(); ctx.translate(x + 6 * s, y - 120 * s); ctx.rotate(-0.12);
    ctx.beginPath(); ctx.moveTo(-70 * s, -18 * s); ctx.lineTo(70 * s, -18 * s); ctx.lineTo(56 * s, 8 * s); ctx.lineTo(-56 * s, 8 * s); ctx.closePath();
    ctx.fillStyle = '#B8BECC'; ctx.fill(); ctx.lineWidth = 4 * s; ctx.strokeStyle = '#5A6070'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -18 * s, 52 * s, 14 * s, 0, Math.PI, Math.PI * 2); ctx.fillStyle = '#F4F2EA'; ctx.fill();
    rrect(ctx, 14 * s, 8 * s, 10 * s, 34 * s, 4 * s); ctx.fillStyle = '#8A3A1E'; ctx.fill();
    ctx.restore();
    for (let i = -1; i <= 1; i++) circle(ctx, x + i * 13 * s, y - 16 * s, 7 * s, '#E9A0A8');
  });
  const u = t - fire;
  if (u > -0.02 && u < 0.9) {
    const px = x + 6 * s, py = y - 132 * s, b = u < 0.12 ? 1 : Math.max(0, 1 - (u - 0.12) / 0.3);
    softDot(gctx, px, py, 300 * s * b + 40 * s, '#FFFFFF', 0.95 * b);
    softDot(ctx, px, py, 90 * s * b + 8, '#FFFFFF', 0.9 * b);
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9, r = (40 + 90 * E.outCubic(clamp(u / 0.8))) * s * (0.7 + 0.15 * (i % 3));
      ellipse(ctx, px + Math.cos(a) * r * 0.7, py - 60 * s * clamp(u / 0.8) + Math.sin(a) * r * 0.4, r * 0.6, r * 0.5, `rgba(235,230,225,${0.6 * (1 - clamp(u / 0.9))})`);
    }
  }
}
