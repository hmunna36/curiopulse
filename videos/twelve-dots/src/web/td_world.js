// The twelve-dots Short: the test card, the fairground lane behind the hero, the stall's booth behind the goat, the
// painter brain's room, the teddy-bear prize, the bucket of grey paint, the thumb.
// The test card is Ninio & Stevens' extinction illusion (Perception 2000) drawn to Michael Bach's geometry
// (michaelbach.de/ot/lum-NinioDots, OTView.j: grid pitch 57 px, lines 8 px at 50 % white on a 95 % white ground,
// diagonals through every other crossing, dots 12 px black with a 1.25 px white rim, one dot every 4 cells). It is drawn
// at those pixel sizes in the 1080 x 1920 frame (about 0.4-0.5 of Bach's angles on a phone held at 30 cm), as cached
// images, so the light stage never shades it, and it always sits at the same place on screen: the viewer's eyes never
// have to find the dots again after a cut.
'use strict';

const TD = {
  seam: 1190,                      // split shots: the card above, the world below
  d: 57, lw: 8, dotR: 6, rim: 1.25,
  bg: '#F2F2F2', ln: '#808080', grey: '#8A8A8A',
  ox: 198, oy: 520, cols: 4, rows: 3, step: 4,
  stare: 4,                        // the dot the ring asks the viewer to stare at (row 1, column 0: x 198, y 748)
};
const TD_DOTS = [];
for (let r = 0; r < TD.rows; r++) for (let c = 0; c < TD.cols; c++) TD_DOTS.push([TD.ox + c * TD.step * TD.d, TD.oy + r * TD.step * TD.d]);
let TD_CW = null, TD_CN = null, TD_CB = null, TD_CG = null, TD_COMP = null;
const tdW = (n) => (2 * Math.PI * n) / TLd.duration;   // an angular speed that fits the runtime n times (loop-safe)

function tdDot(x, px, py, s = 1) {
  x.beginPath(); x.arc(px, py, TD.dotR * s, 0, Math.PI * 2);
  x.fillStyle = '#000000'; x.fill();
  x.lineWidth = TD.rim * s; x.strokeStyle = '#FFFFFF'; x.stroke();
}
function tdDrawGrid(x, o) {
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.fillStyle = o.bg; x.fillRect(0, 0, W, H);
  if (o.lines !== false) {
    const d = TD.d;
    const k0 = Math.floor(-TD.ox / d) - 2, k1 = Math.ceil((W - TD.ox) / d) + 2;
    const m0 = Math.floor(-TD.oy / d) - 2, m1 = Math.ceil((H - TD.oy) / d) + 2;
    x.beginPath();
    for (let k = k0; k <= k1; k++) { const px = TD.ox + k * d; x.moveTo(px, -40); x.lineTo(px, H + 40); }
    for (let m = m0; m <= m1; m++) { const py = TD.oy + m * d; x.moveTo(-40, py); x.lineTo(W + 40, py); }
    // diagonals at gx - gy odd and gx + gy odd (grid units from a dot): they cross only at the "star" crossings, never at a dot
    for (let n = k0 - m1 - 2; n <= k1 - m0 + 2; n++) {
      if (((n % 2) + 2) % 2 !== 1) continue;
      x.moveTo(TD.ox + (n + m0) * d, TD.oy + m0 * d); x.lineTo(TD.ox + (n + m1) * d, TD.oy + m1 * d);
    }
    for (let n = k0 + m0 - 2; n <= k1 + m1 + 2; n++) {
      if (((n % 2) + 2) % 2 !== 1) continue;
      x.moveTo(TD.ox + (n - m0) * d, TD.oy + m0 * d); x.lineTo(TD.ox + (n - m1) * d, TD.oy + m1 * d);
    }
    x.lineWidth = TD.lw; x.lineCap = 'butt'; x.strokeStyle = o.ln; x.stroke();
  }
  if (o.dots) for (const [px, py] of TD_DOTS) tdDot(x, px, py, 1);
}
function tdInitCard() {
  TD_CW = mkCanvas(W, H); tdDrawGrid(TD_CW.getContext('2d'), { bg: TD.bg, ln: TD.ln, dots: true });
  TD_CN = mkCanvas(W, H); tdDrawGrid(TD_CN.getContext('2d'), { bg: TD.bg, ln: TD.ln, dots: false });
  TD_CB = mkCanvas(W, H);
  const b = TD_CB.getContext('2d'); b.fillStyle = TD.bg; b.fillRect(0, 0, W, H); b.filter = 'blur(9px)'; b.drawImage(TD_CW, 0, 0); b.filter = 'none';
  TD_CG = mkCanvas(W, H); tdDrawGrid(TD_CG.getContext('2d'), { bg: TD.grey, ln: TD.grey, dots: true, lines: false });
  TD_COMP = mkCanvas(W, H);
}
// the card for this frame. o: {blur 0..1, sharp: [x, y, r], paint: [[x0, y0, x1, y1], ...] (fresh grid, no dots),
// grey: (c) => a path (the grey paint), wipe: x (the squeegee: grey to the left of it is gone)}
function tdCard(o = {}) {
  const x = TD_COMP.getContext('2d');
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.filter = 'none'; x.globalCompositeOperation = 'source-over';
  x.drawImage(TD_CW, 0, 0);
  const bl = clamp(o.blur || 0);
  if (bl > 0.001) { x.globalAlpha = bl; x.drawImage(TD_CB, 0, 0); x.globalAlpha = 1; }
  if (o.paint && o.paint.length) {
    x.save(); x.beginPath(); for (const r of o.paint) x.rect(r[0], r[1], r[2] - r[0], r[3] - r[1]); x.clip(); x.drawImage(TD_CN, 0, 0); x.restore();
  }
  if (o.sharp && bl > 0.001) {
    x.save(); x.beginPath(); x.arc(o.sharp[0], o.sharp[1], o.sharp[2], 0, Math.PI * 2); x.clip(); x.drawImage(TD_CW, 0, 0); x.restore();
  }
  if (o.grey) {
    x.save(); x.beginPath(); o.grey(x); x.clip();
    if (o.wipe !== undefined) { x.beginPath(); x.rect(o.wipe, -10, W + 20, H + 20); x.clip(); }
    x.drawImage(TD_CG, 0, 0); x.restore();
  }
  return TD_COMP;
}
// put the card on screen: the whole frame, or the part above the seam (split shots)
function tdPutCard(img, split = true) {
  screenSpace();
  const h = split ? TD.seam : H;
  ctx.drawImage(img, 0, 0, W, h, 0, 0, W, h);
}
// the rail on the seam: red and gold, with chasing bulbs (they also make the first half second move)
function tdRail(t, o = {}) {
  screenSpace();
  const y = TD.seam, c = ctx;
  paint(() => {
    c.fillStyle = '#7A0F1E'; c.fillRect(0, y - 4, W, 40);
    c.fillStyle = '#C21F33'; c.fillRect(0, y, W, 28);
    c.fillStyle = '#F2C14E'; c.fillRect(0, y - 4, W, 5); c.fillRect(0, y + 28, W, 5);
  });
  const n = 18, fl = o.flash || 0;
  for (let i = 0; i < n; i++) {
    const px = 30 + i * (W - 60) / (n - 1), on = 0.5 + 0.5 * Math.sin(t * tdW(18) - i * 1.15);
    const a = clamp(0.35 + 0.65 * on + fl);
    const col = i % 2 ? '#FFE9A8' : '#FFC36A';
    paint(() => { circle(c, px, y + 14, 8.5, mixH('#7A4A20', col, a)); });
    softDot(gctx, px, y + 14, 26, col, 0.55 * a);
  }
}
// the ring that asks for one dot to be stared at
function tdRing(t, i, k, o = {}) {
  if (k <= 0.01) return;
  screenSpace();
  const [x, y] = TD_DOTS[i], c = ctx, pop = E.outBack(clamp(k), 2.2), pulse = 1 + 0.06 * Math.sin(t * tdW(40));
  const r = (o.r || 40) * pop * pulse;
  paint(() => {
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.lineWidth = 9; c.strokeStyle = 'rgba(20,16,40,0.55)'; c.stroke();
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.lineWidth = 5.5; c.strokeStyle = o.col || '#FFD447'; c.stroke();
  });
}
// a small label pill (paint): text, centre, colour, pop 0..1
function tdTag(txt, x, y, col, k, size = 50, tilt = -0.04) {
  if (k <= 0.01) return;
  screenSpace();
  const c = ctx, s = E.outBack(clamp(k), 2);
  c.save(); c.translate(x, y); c.rotate(tilt); c.scale(s, s);
  c.font = `900 ${size}px Montserrat`; c.textAlign = 'center'; c.textBaseline = 'middle';
  const w = c.measureText(txt).width + size * 0.9, h = size * 1.45;
  paint(() => {
    rrect(c, -w / 2 + 5, -h / 2 + 7, w, h, h / 2); c.fillStyle = 'rgba(10,8,30,0.45)'; c.fill();
    rrect(c, -w / 2, -h / 2, w, h, h / 2); c.fillStyle = col; c.fill();
    c.lineWidth = 5; c.strokeStyle = '#141028'; c.stroke();
    c.fillStyle = '#141028'; c.fillText(txt, 0, 3);
  });
  c.restore();
}

// ---------------------------------------------------------------- the lane behind the hero (spicy-food's night market, rebuilt)
let TD_LANE = null, TD_LANE_B = null;
function tdInitLane() {
  TD_LANE = mkCanvas(1500, 1500);
  const x = TD_LANE.getContext('2d'), rng = mulberry32(73);
  x.translate(210, 100);                                  // world (0, 0) at (210, 100): the canvas covers x -210..1290, y -100..1400
  let g = x.createLinearGradient(0, -100, 0, 1400);
  g.addColorStop(0, '#070A2A'); g.addColorStop(0.45, '#1D1A5A'); g.addColorStop(1, '#4A2366');
  x.fillStyle = g; x.fillRect(-210, -100, 1500, 1500);
  for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(255,255,255,${0.25 + 0.6 * rng()})`; x.beginPath(); x.arc(-200 + rng() * 1480, -90 + rng() * 520, 0.9 + rng() * 1.9, 0, 7); x.fill(); }
  // the Ferris wheel, far off, out of focus (its bulbs twinkle every frame: tdLaneBack)
  x.filter = 'blur(3px)';
  const wx = 990, wy = 640, wr = 330;
  x.strokeStyle = '#3A2F7A'; x.lineWidth = 16; x.beginPath(); x.arc(wx, wy, wr, 0, 7); x.stroke();
  x.lineWidth = 8; x.beginPath(); x.arc(wx, wy, wr * 0.62, 0, 7); x.stroke();
  x.lineWidth = 6; for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; x.beginPath(); x.moveTo(wx, wy); x.lineTo(wx + wr * Math.cos(a), wy + wr * Math.sin(a)); x.stroke(); }
  x.lineWidth = 22; x.beginPath(); x.moveTo(wx - 170, 1180); x.lineTo(wx, wy); x.lineTo(wx + 170, 1180); x.stroke();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; x.fillStyle = ['#C7283A', '#2E8F8A', '#F0C24A', '#8E3A8A'][i % 4]; rrect(x, wx + wr * Math.cos(a) - 30, wy + wr * Math.sin(a) - 6, 60, 46, 10); x.fill(); }
  // the market behind the lane, out of focus
  x.filter = 'blur(5px)';
  for (let bx = -210; bx < 1290;) {
    const bw = 70 + rng() * 120, bh = 190 + rng() * 300;
    x.fillStyle = '#16144A'; x.fillRect(bx, 1040 - bh, bw, bh + 300);
    for (let yy = 1040 - bh + 18; yy < 880; yy += 34) for (let xx = bx + 10; xx < bx + bw - 14; xx += 22) if (rng() < 0.3) { x.fillStyle = rng() < 0.75 ? 'rgba(255,205,130,0.6)' : 'rgba(150,215,255,0.55)'; x.fillRect(xx, yy, 9, 13); }
    bx += bw + 4;
  }
  g = x.createLinearGradient(0, 700, 0, 1100); g.addColorStop(0, 'rgba(255,140,70,0)'); g.addColorStop(1, 'rgba(255,140,70,0.45)');
  x.fillStyle = g; x.fillRect(-210, 700, 1500, 400);
  for (const [sx, sw, col] of [[-150, 290, '#B8324A'], [200, 210, '#2E8F8A'], [690, 220, '#C9772E'], [960, 300, '#8E3A8A']]) {
    const sy = 880;
    x.fillStyle = 'rgba(255,205,125,0.62)'; x.fillRect(sx + 6, sy + 40, sw - 12, 120);
    x.fillStyle = col; x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + sw, sy); x.lineTo(sx + sw + 20, sy + 46); x.lineTo(sx - 20, sy + 46); x.closePath(); x.fill();
    for (let i = 0; i < 3; i++) { const px = sx + 34 + rng() * (sw - 68); x.fillStyle = '#160C26'; x.beginPath(); x.arc(px, sy + 96, 14, 0, 7); x.fill(); x.fillRect(px - 16, sy + 108, 32, 70); }
    x.fillStyle = '#1A0F2A'; x.fillRect(sx - 6, sy + 150, sw + 12, 200);
  }
  x.filter = 'blur(2px)';
  for (let i = 0; i < 44; i++) {                          // bokeh
    const px = -200 + rng() * 1480, py = 560 + rng() * 440, r = 10 + rng() * 30;
    const col = ['#FFB24A', '#FF7A3C', '#FFD98A', '#FF5A6E', '#6FD8E8'][Math.floor(rng() * 5)];
    const gg = x.createRadialGradient(px, py, 0, px, py, r); gg.addColorStop(0, rgba(col, 0.42)); gg.addColorStop(0.72, rgba(col, 0.26)); gg.addColorStop(1, rgba(col, 0));
    x.fillStyle = gg; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill();
  }
  x.filter = 'none';
  // bunting over the lane
  for (const [y0, sag, ph] of [[560, 60, 0], [640, 44, 0.5]]) {
    x.beginPath();
    for (let i = 0; i <= 40; i++) { const u = i / 40, px = -210 + u * 1500, py = y0 + sag * Math.sin(Math.PI * u); i ? x.lineTo(px, py) : x.moveTo(px, py); }
    x.lineWidth = 3; x.strokeStyle = '#2A2440'; x.stroke();
    for (let i = 0; i < 17; i++) {
      const u = (i + ph) / 17, px = -210 + u * 1500, py = y0 + sag * Math.sin(Math.PI * u);
      x.fillStyle = ['#C7283A', '#F0C24A', '#2E8F8A', '#E8E0D0'][i % 4]; x.globalAlpha = 0.85;
      x.beginPath(); x.moveTo(px - 26, py); x.lineTo(px + 26, py); x.lineTo(px, py + 54); x.closePath(); x.fill(); x.globalAlpha = 1;
    }
  }
  // paper lanterns (their glow is drawn every frame)
  for (const lx of [236, 846]) {
    line(x, lx, 600, lx, 672, 3, '#B9A27A');
    g = x.createRadialGradient(lx - 12, 716, 6, lx, 724, 70); g.addColorStop(0, '#FFE9A8'); g.addColorStop(0.5, '#FF9A3C'); g.addColorStop(1, '#D0521A');
    x.fillStyle = g; x.beginPath(); x.ellipse(lx, 724, 50, 58, 0, 0, 7); x.fill();
    for (let i = -2; i <= 2; i++) { x.beginPath(); x.ellipse(lx, 724, Math.abs(50 * Math.cos(i * 0.5)), 58, 0, 0, 7); x.lineWidth = 2; x.strokeStyle = 'rgba(140,40,10,0.35)'; x.stroke(); }
    rrect(x, lx - 20, 662, 40, 12, 4); x.fillStyle = '#3A1A12'; x.fill(); rrect(x, lx - 20, 776, 40, 12, 4); x.fill();
  }
  // a blurred copy for the thumb shot (what the side of the eye sees)
  TD_LANE_B = mkCanvas(1500, 1500);
  const b = TD_LANE_B.getContext('2d'); b.filter = 'blur(14px)'; b.drawImage(TD_LANE, 0, 0); b.filter = 'none';
}
function tdLaneBack(cam, t, o = {}) {
  applyCam(cam);
  const c = ctx;
  c.drawImage(o.blurred ? TD_LANE_B : TD_LANE, -210, -100);
  const wx = 990, wy = 640, wr = 330, spin = t * tdW(1);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 + spin, px = wx + wr * Math.cos(a), py = wy + wr * Math.sin(a);
    const tw = 0.6 + 0.4 * Math.sin(t * tdW(14) + i * 2.1), col = ['#FFE2A6', '#FF7A9A', '#7FE9FF'][i % 3];
    if (!o.blurred) circle(c, px, py, 6, col);
    softDot(gctx, px, py, 26, col, 0.6 * tw);
  }
  for (const lx of [236, 846]) {
    const fl = 0.86 + 0.14 * Math.sin(t * tdW(9) + lx);
    softDot(gctx, lx, 724, 120, '#FF9A3C', 0.7 * fl);
    c.save(); c.globalCompositeOperation = 'lighter'; softDot(c, lx, 724, 330, '#FF8A3C', 0.14 * fl); c.restore();
  }
}

// ---------------------------------------------------------------- the hero at the counter (spicy-food's stHero, without the chilli)
const TDH = { hx: 540, seatY: 1190, hs: 1.3, topY: 1075, frontY: 1215 };
function tdLayer(cam, st, draw) {
  lctx.setTransform(1, 0, 0, 1, 0, 0);
  lctx.clearRect(0, 0, W, H);
  camTransform(lctx, cam, 1);
  const r = draw(lctx);
  lctx.setTransform(1, 0, 0, 1, 0, 0);
  lctx.globalCompositeOperation = 'source-atop';
  const hy = H / 2 + (cam.sy || 0) + (st.y - 370 * st.s - cam.y) * cam.zoom, ty = H / 2 + (cam.sy || 0) + (TDH.topY - cam.y) * cam.zoom;
  const g = lctx.createLinearGradient(0, hy - 120 * cam.zoom, 0, ty + 40);
  g.addColorStop(0, 'rgba(255,190,120,0.14)'); g.addColorStop(0.5, 'rgba(255,170,110,0.03)'); g.addColorStop(1, 'rgba(40,10,50,0.38)');
  lctx.fillStyle = g; lctx.fillRect(0, 0, W, H);
  lctx.globalCompositeOperation = 'source-over';
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(layerC, 0, 0);
  return r;
}
function tdReach(pose, side, target) {
  const a = ikReach(pose, side, target, 1), b = ikReach(pose, side, target, -1);
  return rig(a)['el' + side][1] >= rig(b)['el' + side][1] ? a : b;
}
// o: {face, right: [x, y] / left: [x, y] (rig-local wrists), handR, handL, headDX, headDY, headRot, lean, post(lc, r, st)}
function tdHero(cam, t, o = {}) {
  const s = TDH.hs;
  const st = { x: TDH.hx + (o.dx || 0), y: TDH.seatY - (o.jolt || 0) * 14 * s, s, face: o.face || FACES.calm, headDX: o.headDX || 0, headDY: o.headDY || 0, headRot: o.headRot || 0, noLegs: true };
  let pose = JSON.parse(JSON.stringify(POSES.sit));
  pose.lean = o.lean || 0;
  pose.armL = { a: 0.42, b: -0.1 }; pose.armR = { a: 0.42, b: -0.1 };
  if (o.left) pose = tdReach(pose, 'L', o.left);
  if (o.right) pose = tdReach(pose, 'R', o.right);
  if (o.handR) pose.handR = o.handR;
  if (o.handL) pose.handL = o.handL;
  const r = tdLayer(cam, st, (lc) => {
    const rr = drawCharacter(lc, Object.assign({}, st, { pose }), t, o.pal || PAL);
    if (o.post) { lc.save(); lc.translate(st.x, st.y); lc.scale(st.s, st.s); o.post(lc, rr, st); lc.restore(); }
    return rr;
  });
  const r0 = rig(pose), hd = [r0.head[0] + st.headDX, r0.head[1] + st.headDY];
  return { st, r, pose, head: toWorld(st, hd), wrR: toWorld(st, r.wrR), wrL: toWorld(st, r.wrL) };
}
function tdCounter(c, y0 = TDH.topY, y1 = TDH.frontY) {
  c.beginPath(); c.moveTo(-190, y0); c.lineTo(1270, y0); c.lineTo(1350, y1); c.lineTo(-270, y1); c.closePath();
  let g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#6E4226'); g.addColorStop(1, '#9A6238');
  c.fillStyle = g; c.fill();
  for (let i = 0; i < 6; i++) { const yy = y0 + 14 + i * 23; line(c, -250, yy, 1330, yy + 3 * Math.sin(i * 2.1), 2, 'rgba(60,28,12,0.28)'); }
  line(c, -190, y0 + 2, 1270, y0 + 2, 4, 'rgba(255,205,150,0.35)');
  g = c.createLinearGradient(0, y1, 0, y1 + 900); g.addColorStop(0, '#4A2616'); g.addColorStop(0.08, '#35190F'); g.addColorStop(1, '#120807');
  c.fillStyle = g; c.fillRect(-300, y1, 1700, 900);
  c.fillStyle = '#5A311B'; c.fillRect(-300, y1, 1700, 24);
}
// a gold coin seen from the front (paint: its face and its shine)
function tdCoin(c, x, y, r, rot = 0, spin = 1) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(Math.max(0.12, Math.abs(spin)), 1);
  ellipse(c, 0, 0, r, r, '#B8821E'); ellipse(c, 0, 0, r * 0.82, r * 0.82, '#F2C14E');
  c.font = `900 ${r * 0.9}px Montserrat`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#B8821E'; c.fillText('1', 0, 2);
  c.restore();
}

// ---------------------------------------------------------------- the booth behind the goat (the stall, seen from the customer's side)
let TD_BOOTH = null;
function tdInitBooth() {
  TD_BOOTH = mkCanvas(1600, 1300);
  const x = TD_BOOTH.getContext('2d');
  x.translate(260, 200);                                   // world (0, 0) at (260, 200): covers x -260..1340, y -200..1100... plus
  // the back wall: red-and-cream striped canvas, lit from the bulbs above
  for (let i = -4; i < 16; i++) {
    const sx = i * 96, red = (i + 100) % 2 === 0;
    const g = x.createLinearGradient(0, -200, 0, 1100);
    if (red) { g.addColorStop(0, '#5A0C1A'); g.addColorStop(0.5, '#A81E34'); g.addColorStop(1, '#6A1020'); } else { g.addColorStop(0, '#8C7A62'); g.addColorStop(0.5, '#EADBBE'); g.addColorStop(1, '#9C8A70'); }
    x.fillStyle = g; x.fillRect(sx, -200, 97, 1300);
  }
  // the shelf of prizes along the top (small plush bears and ducks, out of focus)
  x.filter = 'blur(2px)';
  x.fillStyle = '#4A2A18'; x.fillRect(-260, 300, 1600, 26);
  const rng = mulberry32(11);
  for (let i = 0; i < 14; i++) {
    const px = -200 + i * 112 + rng() * 20, col = ['#C98A4A', '#F2C14E', '#E86A8A', '#7FC8E8'][i % 4];
    x.fillStyle = col; x.beginPath(); x.arc(px, 262, 34, 0, 7); x.fill(); x.beginPath(); x.arc(px, 214, 26, 0, 7); x.fill();
    x.beginPath(); x.arc(px - 18, 194, 10, 0, 7); x.arc(px + 18, 194, 10, 0, 7); x.fill();
  }
  x.filter = 'none';
  // the posts at the sides
  for (const px of [-60, 1090]) { const g = x.createLinearGradient(px, 0, px + 40, 0); g.addColorStop(0, '#5A3226'); g.addColorStop(0.5, '#3E2018'); g.addColorStop(1, '#22100C'); x.fillStyle = g; x.fillRect(px, -200, 40, 1300); }
}
function tdBoothBack(cam, t, o = {}) {
  applyCam(cam);
  const c = ctx;
  c.drawImage(TD_BOOTH, -260, -200);
  // a string of bulbs across the wall
  c.beginPath();
  for (let i = 0; i <= 30; i++) { const u = i / 30, px = -200 + u * 1500, py = 420 + 40 * Math.sin(Math.PI * u); i ? c.lineTo(px, py) : c.moveTo(px, py); }
  c.lineWidth = 3; c.strokeStyle = '#1A1020'; c.stroke();
  for (let i = 0; i < 15; i++) {
    const u = (i + 0.5) / 15, px = -200 + u * 1500, py = 426 + 40 * Math.sin(Math.PI * u);
    const tw = 0.72 + 0.28 * Math.sin(t * tdW(6 + (i % 4)) + i * 1.9) + (o.flash || 0), col = ['#FFE2A6', '#FFB65A', '#FF8A7A'][i % 3];
    circle(c, px, py + 6, 9, col); softDot(gctx, px, py + 6, 40, col, 0.7 * clamp(tw));
    c.save(); c.globalCompositeOperation = 'lighter'; softDot(c, px, py + 6, 90, '#FFB65A', 0.09 * clamp(tw)); c.restore();
  }
}

// ---------------------------------------------------------------- the teddy bear (the prize)
// origin: the middle of its tummy; ~300 units tall. o: {hang 0..1 (a string from its head), squash, wave}
function tdBear(c, x, y, s, t, o = {}) {
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(s, s * (1 - 0.08 * (o.squash || 0)));
  const fur = '#B9773C', furDk = '#8E5426', furLt = '#E3B07A';
  if (o.hang) { line(c, 0, -150, 0, -150 - 400 * o.hang, 4, '#E8E0D0'); }
  actor(() => {
    for (const sx of [-1, 1]) { ellipse(c, sx * 58, 92, 40, 34, fur); }                       // feet
    ellipse(c, 0, 20, 86, 96, fur);                                                            // body
    for (const sx of [-1, 1]) { c.save(); c.translate(sx * 78, -20); c.rotate(sx * (0.5 + 0.25 * (o.wave || 0) * Math.sin(t * 14))); ellipse(c, 0, 34, 26, 52, fur); c.restore(); }   // arms
    for (const sx of [-1, 1]) { circle(c, sx * 58, -150, 30, fur); }                              // ears
    circle(c, 0, -100, 74, fur);                                                               // head
  });
  paint(() => {
    for (const sx of [-1, 1]) { circle(c, sx * 58, -150, 16, furLt); ellipse(c, sx * 58, 96, 24, 20, furLt); }
    ellipse(c, 0, 30, 52, 60, furLt);
    ellipse(c, 0, -76, 34, 26, furLt);
    ellipse(c, 0, -88, 13, 9, '#2A1810');
    c.beginPath(); c.moveTo(0, -80); c.lineTo(0, -66); c.moveTo(-12, -60); c.quadraticCurveTo(0, -52, 12, -60); c.lineWidth = 4; c.strokeStyle = '#2A1810'; c.lineCap = 'round'; c.stroke();
    for (const sx of [-1, 1]) { circle(c, sx * 28, -118, 9, '#1A1010'); circle(c, sx * 28 - 3, -121, 3, '#FFFFFF'); }
    // the red bow
    c.fillStyle = '#E0263C'; c.beginPath(); c.moveTo(0, -32); c.lineTo(-40, -52); c.lineTo(-40, -12); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(0, -32); c.lineTo(40, -52); c.lineTo(40, -12); c.closePath(); c.fill(); circle(c, 0, -32, 11, '#B81A2E');
  });
  c.restore();
}

// ---------------------------------------------------------------- the painter brain's room (inside his head)
function tdBrainRoom(t, o = {}) {
  screenSpace();
  const c = ctx, y0 = o.y0 === undefined ? TD.seam : o.y0;
  const g = c.createLinearGradient(0, y0, 0, H);
  g.addColorStop(0, '#3A0F4A'); g.addColorStop(0.6, '#5A1A5E'); g.addColorStop(1, '#2A0A36');
  c.fillStyle = g; c.fillRect(0, y0, W, H - y0);
  // the curve of the skull's inside, and soft pink glows
  c.fillStyle = '#4A1456'; c.beginPath(); c.ellipse(540, H + 260, 760, 560, 0, Math.PI, 2 * Math.PI); c.fill();
  for (let i = 0; i < 7; i++) {
    const px = 80 + ((i * 173) % 920), py = y0 + 90 + ((i * 97) % 380), tw = 0.6 + 0.4 * Math.sin(t * tdW(8) + i);
    softDot(c, px, py, 70, '#FF7AB6', 0.10 * tw); softDot(gctx, px, py, 40, '#FF9AC8', 0.25 * tw);
  }
  // nerve threads (the cable from the eyes) along the floor
  for (let i = 0; i < 3; i++) {
    c.beginPath(); c.moveTo(-20, 1820 - i * 26); c.bezierCurveTo(300, 1760 - i * 30, 620, 1860 - i * 20, 1100, 1780 - i * 34);
    c.lineWidth = 10; c.strokeStyle = ['#F2A65A', '#E07A9A', '#9A7AE8'][i]; c.stroke();
    const u = (t * tdW(6) / (2 * Math.PI) + i * 0.33) % 1;
    softDot(gctx, lerp(-20, 1100, u), lerp(1820 - i * 26, 1780 - i * 34, u) - 30 * Math.sin(Math.PI * u), 30, '#FFE9A8', 0.6);
  }
}
// the brain in a painter's beret, with a roller on a long pole. pole: [x0, y0, x1, y1] in screen px (its hands to the roller)
function tdBeret(c, x, y, s, tilt = -0.2) {
  c.save(); c.translate(x, y); c.rotate(tilt); c.scale(s, s);
  ellipse(c, 0, 0, 120, 38, '#1E1E3A'); ellipse(c, 0, -14, 96, 30, '#2E2E5A'); line(c, 0, -40, 8, -70, 9, '#1E1E3A');
  c.restore();
}
function tdRoller(c, x, y, h, k = 1, wet = '#8A8A8A') {
  // a paint roller standing upright at (x, y) (it rolls sideways): the fuzzy sleeve, soaked grey, and its bent wire frame
  // from the bottom end; returns where the handle starts (the frame's end)
  const w = 84, top = y - h / 2, bot = y + h / 2;
  rrect(c, x - w / 2, top, w, h, 26); c.fillStyle = wet; c.fill();
  rrect(c, x - w / 2 + 8, top + 10, 18, h - 20, 9); c.fillStyle = '#B4B4B4'; c.fill();             // the shine on the wet paint
  for (let i = 0; i < 9; i++) line(c, x - w / 2 + 4, top + 16 + i * (h - 32) / 8, x + w / 2 - 4, top + 16 + i * (h - 32) / 8, 4, 'rgba(70,70,70,0.75)');   // the grid it rolls
  for (const fx of [-0.25, 0.25]) line(c, x + fx * w, top + 12, x + fx * w, bot - 12, 4, 'rgba(70,70,70,0.75)');
  for (let i = 0; i < 4; i++) line(c, x - w / 2 + 6, top + 16 + i * 2 * (h - 32) / 8, x + w / 2 - 6, top + 16 + (i * 2 + 2) * (h - 32) / 8, 3, 'rgba(70,70,70,0.55)');
  ellipse(c, x + w / 2 - 6, bot - 6, 9, 14, wet);                                                       // a drip
  rrect(c, x - 10, top - 18, 20, 22, 6); c.fillStyle = '#C9CED8'; c.fill();                         // the end caps
  rrect(c, x - 10, bot - 4, 20, 22, 6); c.fill();
  c.beginPath(); c.moveTo(x, bot + 14); c.lineTo(x, bot + 54); c.quadraticCurveTo(x, bot + 84, x - 34, bot + 96);   // the wire frame
  c.lineWidth = 9; c.lineCap = 'round'; c.strokeStyle = '#8E96A6'; c.stroke();
  return [x - 34, bot + 96];
}

// ---------------------------------------------------------------- the bucket of grey paint, and the paint in the air
function tdBucket(c, x, y, s, rot, fill = '#8A8A8A', o = {}) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.beginPath(); c.moveTo(-74, -80); c.lineTo(74, -80); c.lineTo(58, 84); c.lineTo(-58, 84); c.closePath(); c.fillStyle = '#C9D2DE'; c.fill();
  line(c, -72, -50, 72, -50, 7, '#9AA6B8'); line(c, -62, 60, 62, 60, 7, '#9AA6B8');
  rrect(c, -50, -34, 100, 74, 10); c.fillStyle = '#E0263C'; c.fill();                                // the label
  c.font = '900 34px Montserrat'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#FFFFFF'; c.fillText('GREY', 0, -12);
  c.font = '900 22px Montserrat'; c.fillText('PAINT', 0, 18);
  ellipse(c, 0, -80, 74, 18, '#5A6578'); ellipse(c, 0, -80, 66, 14, fill);
  if (!o.empty) {   // grey paint running down over the rim
    c.fillStyle = fill;
    for (const [dx, len] of [[-44, 30], [-8, 40], [30, 24]]) { rrect(c, dx - 9, -84, 18, len, 9); c.fill(); circle(c, dx, -84 + len, 11, fill); }
  }
  c.beginPath(); c.arc(0, -80, 84, Math.PI * 1.08, Math.PI * 1.92); c.lineWidth = 6; c.strokeStyle = '#4A4A58'; c.stroke();
  c.restore();
}
// the splash path on the card: blobs that grow from the hit point to cover everything (k 0..1)
function tdSplashPath(x, k, cx = 560, cy = 860) {
  const rng = mulberry32(5), e = E.outCubic(clamp(k));
  x.moveTo(cx + 10, cy); x.arc(cx, cy, 1 + 1500 * e, 0, Math.PI * 2);
  for (let i = 0; i < 22; i++) {
    const a = rng() * Math.PI * 2, d = (150 + 650 * rng()) * e, r = (60 + 160 * rng()) * e;
    const px = cx + d * Math.cos(a), py = cy + d * Math.sin(a);
    x.moveTo(px + r, py); x.arc(px, py, r, 0, Math.PI * 2);
  }
}
// the glob of paint in flight (screen space): from a to b over k 0..1
function tdGlob(c, a, b, k) {
  if (k <= 0 || k >= 1) return;
  const e = E.inQuad(k), px = lerp(a[0], b[0], e), py = lerp(a[1], b[1], e) - 260 * Math.sin(Math.PI * k);
  const r = lerp(40, 110, e);
  ellipse(c, px, py, r * 0.8, r * 1.25, '#8A8A8A');
  for (let i = 0; i < 6; i++) circle(c, px + Math.sin(i * 2.4) * r * 1.3, py + r * 1.1 + i * 16, 10 - i, '#8A8A8A');
}

// ---------------------------------------------------------------- the thumb, held up at arm's length (POV: it comes up from the bottom)
function tdThumb(c, x, y, s, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  const skin = PAL.skin, skinSh = PAL.skinSh;
  actor(() => {
    // the sleeve and the wrist
    c.fillStyle = PAL.coat; c.beginPath(); c.moveTo(-150, 640); c.lineTo(-120, 330); c.lineTo(130, 330); c.lineTo(170, 640); c.closePath(); c.fill();
    c.fillStyle = skin; rrect(c, -110, 120, 220, 240, 70); c.fill();
    // the fist: four curled fingers, side on
    for (let i = 0; i < 4; i++) { rrect(c, -118 + i * 6, -10 + i * 52, 150, 58, 28); c.fillStyle = i % 2 ? skin : mixH(skin, skinSh, 0.25); c.fill(); }
    // the thumb, straight up
    rrect(c, 4, -250, 92, 290, 46); c.fillStyle = skin; c.fill();
  });
  paint(() => {
    // the thumbnail and the knuckle creases
    rrect(c, 18, -238, 64, 78, 26); c.fillStyle = '#F7D6C4'; c.fill(); c.lineWidth = 4; c.strokeStyle = 'rgba(150,90,70,0.5)'; c.stroke();
    line(c, 14, -96, 88, -100, 4, 'rgba(150,90,70,0.5)');
    for (let i = 0; i < 3; i++) line(c, -60, 40 + i * 52, 10, 38 + i * 52, 4, 'rgba(150,90,70,0.45)');
  });
  c.restore();
}

function initTD() { tdInitCard(); tdInitLane(); tdInitBooth(); }
