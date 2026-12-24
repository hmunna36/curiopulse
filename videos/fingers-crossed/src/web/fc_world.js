// fc_world.js — Can You Cross Your RING Finger Over the Middle? 🤞 (25 Dec 2026). Loaded after fc_hand.js and fc_cast.js.
// The place (borrow it): the INSIDE of a claw machine in a neon arcade at night. He is one of the prizes.
// - `fcArcade(cam, t, o)`: the arcade beyond the glass (a blurred plate: ceiling tubes, rows of lit cabinets, a carpet of
//   confetti; live lights that twinkle, the ARCADE neon); `fcMachine(cam, t, o)`: the glass box: corner posts with chasing
//   bulbs, the gantry the claw runs on, the pile behind him; `fcFrontPile(cam, t, o)`: the pile in front of him;
// - `fcPlush(c, kind, x, y, s, rot, o)`: plush toys (bear, bunny, duck, star, ball, octo, donut, heart, frog) with stitched faces;
// - `fcClaw(c, x, y, s, open, o)`: the claw on its cable; `fcHero` (the hiker in a short-sleeved shirt, his right arm left
//   out for the 3D hand), `fcUpperArm`, `fcDoc` (the raccoon doctor), `fcHammer`, `fcLens`, `fcClipboard`;
// - `fcPov(t, o)`: what he sees behind his own hand (bokeh, the glass, the tops of the toys);
// - `fcTag`, `fcBurst`, `fcBubble`, `fcRing`, `fcArc` (labels, a comic burst, a speech bubble, a ring, a curved arrow).
// World coords: 1080x1920 at zoom 1. Every time comes from a cue (scenes.js); nothing here is timed.
'use strict';

const FC = { hx: 566, hy: 1500, hs: 1.0, HEAD: [566, 1030], WR: [382, 1292], EL: [376, 1527], PX: 17, pile: 1236,
  POST: [196, 936], TOP: 640 };
const FCPAL = Object.assign({}, PAL, { shortSleeve: true });
const FC_COL = ['#FF5FA8', '#35C9F5', '#FFC928', '#7ED957', '#A876FF', '#FF8A3C', '#FF6B6B', '#2FD6B5'];
const FC_NEON = ['#FF4FB4', '#35E0FF', '#FFD23F', '#8BFF6A', '#B98BFF', '#FF8A4C'];

// ---------------------------------------------------------------- plush toys: about 150 tall at s = 1, their middle at (x, y)
function fcEyes(c, dx, y, r, o = {}) {
  for (const sd of [-1, 1]) {
    if (o.shut) { c.beginPath(); c.arc(sd * dx, y - r * 0.2, r, 0.15 * Math.PI, 0.85 * Math.PI); c.lineWidth = r * 0.55; c.lineCap = 'round'; c.strokeStyle = '#1C1230'; c.stroke(); continue; }
    circle(c, sd * dx, y, r, '#1C1230'); circle(c, sd * dx - r * 0.32, y - r * 0.36, r * 0.36, '#FFFFFF');
    if (o.wide) { c.beginPath(); c.arc(sd * dx, y, r * 1.5, 0, 7); c.lineWidth = r * 0.4; c.strokeStyle = '#FFFFFF'; c.stroke(); }
  }
}
function fcMouth(c, y, w, kind = 'smile') {
  c.lineCap = 'round'; c.lineWidth = w * 0.26; c.strokeStyle = '#1C1230'; c.beginPath();
  if (kind === 'o') { ellipse(c, 0, y + w * 0.3, w * 0.34, w * 0.45, '#5A1230'); return; }
  if (kind === 'flat') { c.moveTo(-w * 0.6, y); c.lineTo(w * 0.6, y); } else { c.moveTo(-w, y); c.quadraticCurveTo(0, y + w * 1.1, w, y); }
  c.stroke();
}
function fcStitch(c, P, col) { c.save(); c.setLineDash([9, 8]); poly(c, P, 3.4, col); c.restore(); }
function fcPlush(c, kind, x, y, s, rot = 0, o = {}) {
  const col = o.col || '#FF5FA8', dk = mixH(col, '#3A1048', 0.32), lt = mixH(col, '#FFFFFF', 0.42);
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s * (o.sx || 1), s * (o.sy || 1));
  switch (kind) {
    case 'bear': {
      for (const sd of [-1, 1]) { ellipse(c, sd * 50, 44, 24, 30, dk, sd * 0.5); ellipse(c, sd * 34, 82, 28, 20, dk); }
      ellipse(c, 0, 44, 54, 50, col); paint(() => { ellipse(c, 0, 50, 32, 32, lt); fcStitch(c, [[0, 22], [0, 78]], dk); });
      for (const sd of [-1, 1]) { circle(c, sd * 44, -62, 22, dk); paint(() => circle(c, sd * 44, -61, 12, lt)); }
      ellipse(c, 0, -24, 60, 52, col); paint(() => { ellipse(c, 0, -8, 27, 21, lt); ellipse(c, 0, -17, 10, 7, '#1C1230'); fcEyes(c, 25, -34, 8, o); fcMouth(c, -4, 9, o.mouth); for (const sd of [-1, 1]) ellipse(c, sd * 42, -14, 9, 6, 'rgba(255,90,120,0.45)'); });
      break;
    }
    case 'bunny': {
      for (const sd of [-1, 1]) { ellipse(c, sd * 24, -92, 16, 46, col, sd * 0.14); paint(() => ellipse(c, sd * 24, -90, 8, 34, lt, sd * 0.14)); }
      ellipse(c, 0, 44, 48, 48, col); paint(() => ellipse(c, 0, 50, 27, 30, lt)); for (const sd of [-1, 1]) ellipse(c, sd * 30, 84, 24, 16, dk);
      ellipse(c, 0, -20, 52, 46, col); paint(() => { fcEyes(c, 21, -24, 8, o); ellipse(c, 0, -10, 7, 5, '#FF6B9A'); fcMouth(c, -2, 8, o.mouth); for (const sd of [-1, 1]) ellipse(c, sd * 34, -8, 9, 6, 'rgba(255,90,120,0.45)'); });
      break;
    }
    case 'duck': {
      ellipse(c, 0, 34, 62, 46, col); for (const sd of [-1, 1]) ellipse(c, sd * 54, 34, 18, 30, dk, sd * 0.4);
      circle(c, 0, -28, 46, col); ellipse(c, 0, -14, 27, 13, '#FF8A1E'); paint(() => { line(c, -22, -13, 22, -13, 3.4, '#A84A08'); fcEyes(c, 19, -38, 8, o); });
      break;
    }
    case 'star': {
      c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 42 : 84, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.lineJoin = 'round'; c.lineWidth = 26; c.strokeStyle = col; c.stroke(); c.fillStyle = col; c.fill();
      paint(() => { fcEyes(c, 19, -8, 8, o); fcMouth(c, 12, 10, o.mouth); for (const sd of [-1, 1]) ellipse(c, sd * 34, 8, 9, 6, 'rgba(255,90,60,0.5)'); });
      break;
    }
    case 'ball': {
      circle(c, 0, 0, 62, col); paint(() => { c.save(); c.beginPath(); c.arc(0, 0, 62, 0, 7); c.clip(); const c2 = o.col2 || '#FFFFFF'; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(0, -4); c.arc(0, 0, 90, i * 2.094, i * 2.094 + 1.047); c.closePath(); c.fillStyle = c2; c.fill(); } circle(c, 0, -4, 14, dk); ellipse(c, -22, -30, 16, 10, 'rgba(255,255,255,0.65)', -0.6); c.restore(); });
      break;
    }
    case 'octo': {
      for (let i = 0; i < 5; i++) ellipse(c, -48 + i * 24, 52, 15, 26, i % 2 ? col : dk, (i - 2) * -0.16);
      ellipse(c, 0, -4, 62, 58, col); paint(() => { fcEyes(c, 23, -4, 9, o); fcMouth(c, 16, 10, o.mouth); for (const [a, b, r] of [[-26, -40, 9], [8, -48, 7], [34, -32, 8]]) circle(c, a, b, r, lt); });
      break;
    }
    case 'donut': {
      circle(c, 0, 0, 66, '#E3A565'); c.beginPath(); for (let i = 0; i <= 28; i++) { const a = i / 28 * Math.PI * 2, r = 57 + 5 * Math.sin(a * 7); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fillStyle = col; c.fill();
      circle(c, 0, 0, 20, '#7A4A2A'); paint(() => { const r = mulberry32(5); for (let i = 0; i < 16; i++) { const a = r() * 6.28, q = 31 + r() * 18, an = r() * 3; line(c, Math.cos(a) * q - Math.cos(an) * 5, Math.sin(a) * q - Math.sin(an) * 5, Math.cos(a) * q + Math.cos(an) * 5, Math.sin(a) * q + Math.sin(an) * 5, 5, FC_COL[i % 8]); } });
      break;
    }
    case 'heart': {
      c.beginPath(); c.moveTo(0, 62); c.bezierCurveTo(-94, 0, -72, -72, -30, -66); c.bezierCurveTo(-10, -64, 0, -48, 0, -36); c.bezierCurveTo(0, -48, 10, -64, 30, -66); c.bezierCurveTo(72, -72, 94, 0, 0, 62); c.closePath(); c.fillStyle = col; c.fill();
      paint(() => { fcEyes(c, 20, -16, 8, o); fcMouth(c, 2, 10, o.mouth); ellipse(c, -36, -40, 12, 8, 'rgba(255,255,255,0.6)', -0.6); });
      break;
    }
    case 'frog': {
      ellipse(c, 0, 30, 60, 46, col); paint(() => ellipse(c, 0, 40, 36, 28, lt)); for (const sd of [-1, 1]) { circle(c, sd * 30, -44, 21, col); }
      ellipse(c, 0, -14, 58, 40, col); paint(() => { for (const sd of [-1, 1]) circle(c, sd * 30, -46, 14, '#FFFFFF'); fcEyes(c, 30, -46, 8, { ...o, wide: 0 }); fcMouth(c, -8, 17, o.mouth); });
      break;
    }
  }
  c.restore();
}
// the piles: [kind, x, y, s, rot, colour, second colour]
let FC_W = null;
function fcInit() {
  if (FC_W) return FC_W;
  const mk = (seed, x0, x1, step, y0, y1, s0, s1) => { const r = mulberry32(seed), K = ['bear', 'ball', 'duck', 'bunny', 'star', 'octo', 'donut', 'heart', 'frog'], P = []; let i = Math.floor(r() * 9); for (let x = x0; x < x1; x += step * (0.85 + 0.3 * r())) { const kind = K[i++ % 9], col = kind === 'duck' ? '#FFD02E' : kind === 'frog' ? '#7ED957' : kind === 'donut' ? '#FF7FC0' : FC_COL[Math.floor(r() * 8)]; P.push([kind, x, lerp(y0, y1, r()), lerp(s0, s1, r()), (r() - 0.5) * 0.9, col, r()]); } return P; };
  const back = mk(3, 90, 1080, 92, 1196, 1246, 0.62, 0.78).concat(mk(8, 60, 1100, 100, 1262, 1300, 0.7, 0.84));
  const front = mk(21, 20, 1130, 104, 1300, 1336, 0.74, 0.9).concat(mk(34, -10, 1150, 118, 1408, 1446, 0.86, 1.02), mk(55, -30, 1170, 128, 1532, 1570, 0.98, 1.14), mk(89, -40, 1190, 140, 1672, 1712, 1.1, 1.25), mk(144, -40, 1190, 150, 1830, 1880, 1.2, 1.35));
  // the arcade, painted once, out of focus
  const PW = 1500, PH = 1900, cv = mkCanvas(PW, PH), c = cv.getContext('2d'), r = mulberry32(12);
  const g = c.createLinearGradient(0, 0, 0, PH); g.addColorStop(0, '#2A1186'); g.addColorStop(0.5, '#5A22B8'); g.addColorStop(0.7, '#8A2FB4'); g.addColorStop(1, '#2A1270'); c.fillStyle = g; c.fillRect(0, 0, PW, PH);
  const vx = PW / 2, vy = 1060;
  for (let i = -5; i <= 5; i++) { const x = vx + i * 330; line(c, vx + i * 26, vy - 90, x, -40, 13, FC_NEON[(i + 6) % 6]); line(c, vx + i * 26, vy - 90, x, -40, 5, '#FFFFFF'); }
  c.fillStyle = '#371A8E'; c.beginPath(); c.moveTo(0, PH); c.lineTo(vx - 200, vy + 60); c.lineTo(vx + 200, vy + 60); c.lineTo(PW, PH); c.closePath(); c.fill();
  for (let i = 0; i < 130; i++) { const u = r(), y = lerp(vy + 70, PH, u * u), x = vx + (r() - 0.5) * lerp(420, 1900, u * u); circle(c, x, y, 3 + 12 * u * u, FC_NEON[Math.floor(r() * 6)]); }
  const cab = (x, y, s, col, scr) => { c.save(); c.translate(x, y); c.scale(s, s); rrect(c, -84, -360, 168, 360, 16); c.fillStyle = mixH(col, '#1A0B4A', 0.45); c.fill(); rrect(c, -74, -348, 148, 62, 10); c.fillStyle = col; c.fill(); rrect(c, -60, -334, 120, 34, 8); c.fillStyle = '#FFFFFF'; c.fill(); rrect(c, -64, -270, 128, 110, 8); c.fillStyle = scr; c.fill(); for (let i = 0; i < 9; i++) { c.fillStyle = FC_NEON[Math.floor(r() * 6)]; c.fillRect(-54 + (i % 3) * 38, -258 + Math.floor(i / 3) * 32, 22, 16); } rrect(c, -80, -146, 160, 44, 8); c.fillStyle = mixH(col, '#FFFFFF', 0.25); c.fill(); circle(c, -36, -128, 13, '#FF4B4B'); circle(c, 20, -122, 9, '#FFE14A'); circle(c, 48, -126, 9, '#4DFFB4'); c.restore(); };
  for (const sd of [-1, 1]) for (let i = 0; i < 6; i++) { const u = i / 5, s = lerp(0.42, 1.55, u * u); cab(vx + sd * lerp(170, 700, u * u), lerp(vy + 96, 1670, u * u), s, FC_COL[(i * 3 + (sd > 0 ? 1 : 4)) % 8], ['#25E0FF', '#FFE45C', '#7CFF8A', '#FF7AD1'][(i + (sd > 0 ? 2 : 0)) % 4]); }
  const soft = mkCanvas(PW, PH), sc = soft.getContext('2d'); sc.filter = 'blur(9px)'; sc.drawImage(cv, 0, 0); sc.filter = 'none';
  const softer = mkCanvas(PW / 2, PH / 2), s2 = softer.getContext('2d'); s2.filter = 'blur(13px)'; s2.drawImage(cv, 0, 0, PW / 2, PH / 2); s2.filter = 'none';
  const lights = [...Array(26)].map(() => [r() * PW, 420 + r() * 1100, r(), Math.floor(r() * 6)]);
  FC_W = { back, front, soft, softer, lights, PW, PH };
  return FC_W;
}
// the arcade beyond the glass. o: {soft 0..1 (how far out of focus), dy (the camera's height)}
function fcArcade(cam, t, o = {}) {
  const Wd = fcInit(), lc = { x: 540 + (cam.x - 540) * 0.34, y: 960 + (cam.y - 960) * 0.34 - (o.dy || 0), zoom: 1 + (cam.zoom - 1) * 0.34, rot: 0 };
  applyCam(lc);
  const X = 540 - Wd.PW / 2, Y = -110;
  ctx.drawImage(o.soft > 0.5 ? Wd.softer : Wd.soft, X, Y, Wd.PW, Wd.PH);
  paint(() => {
    for (const [x, y, p, k] of Wd.lights) { const tw = 0.55 + 0.45 * Math.sin(t * loopW(1.2 + 2 * p) + p * 40), rad = (o.soft > 0.5 ? 40 : 24) * (0.6 + p); ctx.globalAlpha = 0.34 * tw; circle(ctx, X + x, Y + y, rad, FC_NEON[k]); ctx.globalAlpha = 1; softDot(gctx, X + x, Y + y, rad * 1.7, FC_NEON[k], 0.3 * tw); }
    if (o.noSign) return;
    const fl = 0.86 + 0.14 * Math.sin(t * loopW(9)), nx = 380, ny = Y + 806;
    ctx.save(); ctx.translate(nx, ny); ctx.rotate(-0.06); ctx.font = '400 74px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 9; ctx.strokeStyle = rgba('#FF4FB4', 0.95 * fl); ctx.strokeText('ARCADE', 0, 0); ctx.fillStyle = '#FFB4DE'; ctx.fillText('ARCADE', 0, 0); ctx.restore();
    softDot(gctx, nx, ny, 190, '#FF4FB4', 0.2 * fl);
  });
}
// the glass box: its back corners with chasing bulbs, the gantry, a sheen on the glass, then the pile behind him.
// o: {post: 0..1, soft, dy, jig (the pile jumps), hide: [indices of the back pile]}
function fcMachine(cam, t, o = {}) {
  const Wd = fcInit();
  fcArcade(cam, t, o); applyCam(cam);
  const [x0, x1] = FC.POST, yT = FC.TOP;
  paint(() => { ctx.fillStyle = 'rgba(150,225,255,0.07)'; ctx.fillRect(x0, yT, x1 - x0, 900); for (const [a, w, al] of [[x0 + 90, 60, 0.1], [x0 + 180, 22, 0.13], [x1 - 220, 90, 0.09]]) { ctx.beginPath(); ctx.moveTo(a + 210, yT); ctx.lineTo(a + 210 + w, yT); ctx.lineTo(a - 90 + w, yT + 900); ctx.lineTo(a - 90, yT + 900); ctx.closePath(); ctx.fillStyle = `rgba(255,255,255,${al})`; ctx.fill(); } });
  for (const x of [x0, x1]) {
    rrect(ctx, x - 20, yT - 10, 40, 1000, 10); ctx.fillStyle = '#C2307E'; ctx.fill(); rrect(ctx, x - 13, yT, 26, 1000, 8); ctx.fillStyle = '#FF63B0'; ctx.fill();
    for (let i = 0; i < 13; i++) { const on = Math.floor(t * loopW(4.2) / (Math.PI * 2) * 3 + i) % 3 === 0 ? 1 : 0.35, y = yT + 40 + i * 52, col = i % 2 ? '#FFE14A' : '#7FF3FF'; circle(ctx, x, y, 9.5, mixH('#8A1F5C', col, on)); softDot(gctx, x, y, 34, col, 0.7 * on); }
  }
  // the top beam and the rail the claw's trolley runs on
  rrect(ctx, x0 - 60, yT - 66, x1 - x0 + 120, 72, 18); ctx.fillStyle = '#6A1FB8'; ctx.fill(); rrect(ctx, x0 - 50, yT - 56, x1 - x0 + 100, 26, 10); ctx.fillStyle = '#9B4DF0'; ctx.fill();
  for (let i = 0; i < 12; i++) { const x = x0 + 8 + i * (x1 - x0 - 16) / 11, on = Math.floor(t * loopW(4.2) / (Math.PI * 2) * 3 + i + 1) % 3 === 0 ? 1 : 0.35; circle(ctx, x, yT - 14, 8, mixH('#4A1488', '#FFE14A', on)); softDot(gctx, x, yT - 14, 26, '#FFE14A', 0.6 * on); }
  const jig = o.jig || 0;
  Wd.back.forEach((p, i) => { if (o.hide && o.hide.includes(i)) return; fcPlush(ctx, p[0], p[1], p[2] - jig * 16 * Math.abs(Math.sin(i * 1.7)), p[3], p[4] + 0.02 * Math.sin(t * loopW(1.1) + i), { col: p[5] }); });
}
// the pile in front of him. o: {jig, from: the world y it starts at, part: (x) => y offset (a dent), hide}
function fcFrontPile(cam, t, o = {}) {
  const Wd = fcInit(); applyCam(cam); const jig = o.jig || 0, top = cam.y - 1000 / cam.zoom, bot = cam.y + 1080 / cam.zoom;
  Wd.front.forEach((p, i) => { const y = p[2] + (o.dy || 0) + (o.part ? o.part(p[1], p[2]) : 0) - jig * 22 * Math.abs(Math.sin(i * 2.3)) * (p[2] < 1500 ? 1 : 0.4); if (y < top - 120 || y > bot + 140 || p[1] < cam.x - 640 / cam.zoom - 90 || p[1] > cam.x + 640 / cam.zoom + 90) return; if (o.hide && o.hide(p)) return; fcPlush(ctx, p[0], p[1], y, p[3], p[4] + 0.02 * Math.sin(t * loopW(0.9) + i * 2), { col: p[5] }); });
}

// ---------------------------------------------------------------- the claw: (x, y) = the bottom of its hub; prongs hang below
// open 0 (closed) .. 1; o: {top: how high its cable goes, back: draw only the back prong, front: only the front ones, sway}
function fcClaw(c, x, y, s, open, o = {}) {
  const st = '#C9D2E4', dk = '#4B5474', hi = '#FFFFFF';
  c.save(); c.translate(x, y); c.rotate(o.sway || 0); c.scale(s, s);
  const prong = (sd, k) => {                                     // sd -1, 0, 1
    const a = lerp(0.12, 0.78, open) * k, x0 = sd * 26, x1 = x0 + sd * Math.sin(a) * 86 + sd * 26, y1 = Math.cos(a) * 74, x2 = x1 - sd * lerp(52, 16, open), y2 = y1 + 78;
    const P = [[x0, -4], [x1, y1], [x2, y2]];
    poly(c, P, 27, dk); poly(c, P, 18, st); paint(() => { poly(c, [[x0 - 4, -2], [x1 - 4, y1]], 5, hi); }); circle(c, x1, y1, 15, dk); circle(c, x1, y1, 9, '#FF5A8A'); circle(c, x2, y2, 12, '#FF5A8A');
  };
  if (!o.front) {
    line(c, 0, -80, 0, -(o.top || 900), 15, dk); line(c, 0, -80, 0, -(o.top || 900), 7, st);
    const P = [[0, -4], [0, 60], [0, 118 - 26 * open]]; poly(c, P, 25, dk); poly(c, P, 16, '#9AA5C0');
  }
  if (!o.back) {
    prong(-1, 1); prong(1, 1);
    rrect(c, -52, -84, 104, 88, 22); c.fillStyle = dk; c.fill(); rrect(c, -45, -77, 90, 74, 17); c.fillStyle = st; c.fill();
    rrect(c, -45, -50, 90, 24, 4); c.fillStyle = '#FF5A8A'; c.fill(); paint(() => { rrect(c, -36, -72, 16, 62, 8); c.fillStyle = 'rgba(255,255,255,0.8)'; c.fill(); });
    ellipse(c, 0, -84, 34, 13, dk); ellipse(c, 0, -86, 26, 9, st);
  }
  c.restore();
}

// ---------------------------------------------------------------- him, and his right arm (screen left)
// S: {face, hrot, hdx, hdy, lean, dy (he is lifted: negative), arm: false (keep the rig's right arm), legs, armL (his other arm's pose)}
function fcHero(cam, t, S = {}) {
  const p = JSON.parse(JSON.stringify(POSES.stand)); p.lean = S.lean || 0; if (S.pose) Object.assign(p, S.pose);
  const st = { x: FC.hx + (S.dx || 0), y: FC.hy + (S.dy || 0) + 2 * Math.sin(t * loopW(1.7)), s: FC.hs, pose: p, face: S.face || FACES.calm, headRot: S.hrot || 0, headDX: S.hdx || 0, headDY: S.hdy || 0, hideArm: S.arm === false ? undefined : 'L', noLegs: !S.legs, noArms: S.noArms };
  const r = charLayer(cam, st, t, { pal: FCPAL, post: (c) => {
    c.save(); c.globalCompositeOperation = 'source-atop';                       // the neon on him: pink from the left, blue from the right
    for (const [x, col] of [[st.x - 260, '#FF4FB4'], [st.x + 270, '#35C8FF']]) { const g = c.createRadialGradient(x, st.y - 380, 60, x, st.y - 380, 300); g.addColorStop(0, rgba(col, 0.4)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(-2000, -1500, 6000, 6000); }
    c.restore();
    if (S.sweat) { c.save(); c.translate(st.x + (S.hdx || 0), st.y - 470 + (S.hdy || 0)); sweatDrop(c, 56, -34 + 10 * ((t * 1.4) % 1), 0.9, S.sweat); c.restore(); }
  } });
  gctx.save(); gctx.setTransform(1, 0, 0, 1, 0, 0); gctx.globalCompositeOperation = 'destination-out'; gctx.drawImage(layerC, 0, 0, W / 2, H / 2); gctx.restore();
  return { r, st, head: toWorld(st, r.head) };
}
// from his right shoulder to the 3D forearm's elbow: a short sleeve, then skin
function fcUpperArm(cam, hero, P2) {
  const shW = toWorld(hero.st, hero.r.shL), sh = toScreen(cam, shW[0], shW[1]), el = P2.pa([0, -BWK.L * 0.97, 0]), w = 42 * hero.st.s * cam.zoom;
  const dx = el[0] - sh[0], dy = el[1] - sh[1], l = Math.hypot(dx, dy) || 1, mid = [sh[0] + dx * 0.5, sh[1] + dy * 0.5];
  actor(() => {
    line(ctx, mid[0], mid[1], el[0], el[1], w * 0.86, FKC.arm); circle(ctx, el[0], el[1], w * 0.5, FKC.arm);
    line(ctx, sh[0], sh[1], mid[0], mid[1], w * 1.06, FCPAL.coat); line(ctx, mid[0] - dx / l * w * 0.16, mid[1] - dy / l * w * 0.16, mid[0], mid[1], w * 1.12, FCPAL.coatSh);
  });
}

// a short sleeve in a close-up (screen space): its hem at a, on toward b; w0, w1 = widths there
function fcSleeve(a, b, w0, w1, col = FCPAL.coat, hem = FCPAL.coatSh) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, n = [-dy / l, dx / l], an = Math.atan2(n[1], n[0]), at = (u, s, w) => [a[0] + dx * u + n[0] * s * w / 2, a[1] + dy * u + n[1] * s * w / 2];
  const quad = (u0, u1, wa, wb, cc) => { const P = [at(u0, -1, wa), at(u0, 1, wa), at(u1, 1, wb), at(u1, -1, wb)]; ctx.beginPath(); P.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); ctx.fillStyle = cc; ctx.fill(); };
  actor(() => { ellipse(ctx, a[0], a[1], w0 / 2, w0 * 0.16, '#7E4A06', an); quad(0.02, 1, w0 * 0.99, w1, col); quad(0, 0.12, w0 * 1.06, w0 * 1.08, hem); ellipse(ctx, a[0], a[1], w0 * 0.53, w0 * 0.15, hem, an); ellipse(ctx, a[0] - dx / l * w0 * 0.03, a[1] - dy / l * w0 * 0.03, w0 * 0.46, w0 * 0.105, '#7E4A06', an); });
}

// ---------------------------------------------------------------- the doctor and its things
function fcDoc(x, y, s, o = {}) {
  let res = {}; actor(() => { ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s * (o.sx || 1), s * (o.sy || 1)); res = pbRaccoon(ctx, { coat: 1, mirror: 1, arms: 'free', ...o }) || {}; ctx.restore(); });
  return res;
}
// a rubber reflex hammer: held at (0, 0), its head up at `ang`
function fcHammer(c, x, y, s, ang) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  line(c, 0, 26, 0, -112, 15, '#3A4668'); line(c, 0, 26, 0, -112, 9, '#D5DDEC'); line(c, 0, 26, 0, -10, 20, '#2F7FD8');
  c.beginPath(); c.moveTo(-46, -106); c.lineTo(-46, -142); c.lineTo(40, -154); c.quadraticCurveTo(62, -124, 40, -94); c.closePath(); c.fillStyle = '#8E1D1D'; c.fill();
  c.beginPath(); c.moveTo(-40, -110); c.lineTo(-40, -138); c.lineTo(37, -148); c.quadraticCurveTo(54, -124, 37, -100); c.closePath(); c.fillStyle = '#FF5B4A'; c.fill(); paint(() => ellipse(c, 0, -134, 28, 5, 'rgba(255,255,255,0.6)', -0.13));
  c.restore();
}
// a magnifying glass; `fill(c, r)` paints what is seen in it
function fcLens(c, x, y, r, ang, fill) {
  c.save(); c.translate(x, y); c.rotate(ang); line(c, 0, r, 0, r * 2.3, r * 0.34, '#5E3606'); line(c, 0, r, 0, r * 2.3, r * 0.22, '#C9823F'); c.restore();
  circle(c, x, y, r * 1.14, '#5E3606'); circle(c, x, y, r * 1.06, FCC.gold); circle(c, x, y, r * 0.92, '#CFF4FF');
  paint(() => { c.save(); c.beginPath(); c.arc(x, y, r * 0.92, 0, 7); c.clip(); if (fill) fill(c, r); c.beginPath(); c.arc(x, y, r * 0.8, Math.PI * 1.08, Math.PI * 1.42); c.lineWidth = r * 0.07; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,0.75)'; c.stroke(); c.restore(); });
}
function fcClipboard(c, x, y, s, rot, tick) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  rrect(c, -56, -72, 112, 146, 10); c.fillStyle = '#7A4420'; c.fill(); rrect(c, -46, -58, 92, 124, 4); c.fillStyle = '#FFFFFF'; c.fill(); rrect(c, -24, -84, 48, 24, 7); c.fillStyle = '#B8C0D2'; c.fill();
  paint(() => { for (let i = 0; i < 3; i++) line(c, -34, 26 + i * 15, 34 - i * 12, 26 + i * 15, 5, '#B9C3DA'); c.font = '900 40px Montserrat'; if (tick > 0.01) { c.save(); c.translate(0, -18); const k = E.outBack(clamp(tick), 2.2); c.scale(k, k); poly(c, [[-26, 0], [-8, 20], [28, -24]], 13, '#17B26A'); c.restore(); } });
  c.restore();
}

// ---------------------------------------------------------------- what he sees behind his own hand (screen space)
// o: {x, y (how far the view is turned), hue: 'warm' | 'pink' | 'blue', pile: 0..1 (how high the toys come up)}
function fcPov(t, o = {}) {
  const Wd = fcInit(); screenSpace();
  const sc = 1.75, dx = o.x || 0, dy = o.y || 0;
  ctx.drawImage(Wd.softer, W / 2 - Wd.PW * sc / 2 + dx, -1085 + dy, Wd.PW * sc, Wd.PH * sc);
  paint(() => {
    const g = ctx.createLinearGradient(0, 0, 0, H), C = { warm: ['rgba(255,150,60,0.20)', 'rgba(255,90,140,0.10)'], pink: ['rgba(255,70,170,0.26)', 'rgba(140,50,255,0.14)'], blue: ['rgba(40,170,255,0.24)', 'rgba(90,60,255,0.14)'] }[o.hue || 'blue']; g.addColorStop(0, C[0]); g.addColorStop(1, C[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (const [x, y, p, k] of Wd.lights) { const X = (x / Wd.PW) * W * 1.3 - W * 0.15 + dx * 0.6, Y = ((y - 300) / 1500) * 1500 - 40 + dy * 0.6, rad = 40 + 74 * p, tw = 0.6 + 0.4 * Math.sin(t * loopW(1 + 2 * p) + p * 40); ctx.globalAlpha = 0.17 * tw + 0.09; circle(ctx, X, Y, rad, FC_NEON[k]); ctx.globalAlpha = 1; ctx.lineWidth = 3; ctx.strokeStyle = rgba(FC_NEON[k], 0.3 * tw); ctx.beginPath(); ctx.arc(X, Y, rad, 0, 7); ctx.stroke(); softDot(gctx, X, Y, rad * 1.4, FC_NEON[k], 0.16 * tw); }
    for (const [a, w, al] of [[120, 90, 0.09], [300, 30, 0.12], [820, 120, 0.08]]) { ctx.beginPath(); ctx.moveTo(a + 260 + dx, 0); ctx.lineTo(a + 260 + w + dx, 0); ctx.lineTo(a - 200 + w + dx, H); ctx.lineTo(a - 200 + dx, H); ctx.closePath(); ctx.fillStyle = `rgba(255,255,255,${al})`; ctx.fill(); }
  });
  // the tops of the toys along the bottom
  const y0 = 1560 - 160 * (o.pile || 0) + dy * 1.4, T = [['bear', 60, '#35C9F5'], ['ball', 250, '#FF5FA8'], ['duck', 440, '#FFD02E'], ['star', 640, '#A876FF'], ['bunny', 830, '#FF8A3C'], ['octo', 1010, '#2FD6B5']];
  T.forEach(([k, x, col], i) => fcPlush(ctx, k, x + dx * 1.3, y0 + 40 * Math.sin(i * 2.2), 1.75, (i % 2 ? 1 : -1) * 0.2, { col }));
  const T2 = [['heart', -10, '#FF6B6B'], ['frog', 190, '#7ED957'], ['donut', 390, '#FF7FC0'], ['bear', 600, '#FFC928'], ['ball', 800, '#7ED957'], ['heart', 1000, '#FF5FA8']];
  T2.forEach(([k, x, col], i) => fcPlush(ctx, k, x + dx * 1.6, y0 + 250 + 36 * Math.sin(i * 1.7), 2.0, (i % 2 ? -1 : 1) * 0.24, { col }));
  if (y0 < 1560) T.forEach(([k, x, col], i) => fcPlush(ctx, k, x - 60 + dx * 1.8, y0 + 520, 2.2, (i % 2 ? 1 : -1) * 0.2, { col: FC_COL[(i * 3 + 1) % 8] }));
}

// ---------------------------------------------------------------- labels (screen space)
// a pill tag with a dashed leader; its box is kept inside the key zone
function fcTag(txt, x, y, k, col, to, size = 56, ink = '#141028') {
  if (k <= 0.01) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.font = `900 ${size}px Montserrat`; const w = ctx.measureText(txt).width + size * 0.9, h = size * 1.4; ctx.restore();
  const xr = y + h / 2 > 1000 ? 866 : 976; x = clamp(x, 104 + w / 2, xr - w / 2);
  const s = E.outBack(clamp(k), 2.2);
  if (to) { screenSpace(); thinLeader([x, y + h * 0.5 * Math.sign(to[1] - y)], to, clamp(k * 1.5 - 0.3), col); }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = ink; ctx.stroke();
  ctx.font = `900 ${size}px Montserrat`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; paint(() => { ctx.fillStyle = ink; ctx.fillText(txt, 0, size * 0.05); });
  ctx.restore();
  gctx.save(); gctx.setTransform(0.5, 0, 0, 0.5, 0, 0); gctx.globalCompositeOperation = 'destination-out'; gctx.fillStyle = 'rgba(0,0,0,0.9)'; rrect(gctx, x - w * s / 2 - 8, y - h * s / 2 - 8, w * s + 16, h * s + 16, h * s / 2); gctx.fill(); gctx.restore();
}
function fcBurst(x, y, s, k, word, col = '#FFD238', rot = -0.1, size = 112) {
  if (k <= 0.01) return;
  const sc = E.outBack(clamp(k), 2.6) * s;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.beginPath(); for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, r = i % 2 ? 158 : 102 + 14 * (i % 3); ctx.lineTo(Math.cos(a) * r * 1.35, Math.sin(a) * r * 0.82); } ctx.closePath(); ctx.fillStyle = '#FFF7E0'; ctx.fill(); ctx.lineWidth = 10; ctx.lineJoin = 'round'; ctx.strokeStyle = '#1A1030'; ctx.stroke();
  paint(() => { ctx.font = `400 ${size}px Anton`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.lineWidth = size * 0.12; ctx.strokeStyle = '#1A1030'; ctx.strokeText(word, 0, 6); ctx.fillText(word, 0, 6); });
  ctx.restore();
  gctx.save(); gctx.setTransform(0.5, 0, 0, 0.5, 0, 0); gctx.globalCompositeOperation = 'destination-out'; gctx.fillStyle = 'rgba(0,0,0,0.85)'; gctx.beginPath(); gctx.ellipse(x, y, 205 * sc, 130 * sc, rot, 0, 7); gctx.fill(); gctx.restore();
}
function fcBubble(lines, x, y, k, tx, ty, size = 84, rot = -0.04, box = null) {
  if (k <= 0.01) return;
  const s = E.outBack(clamp(k), 2.4); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.font = `400 ${size}px Anton`;
  const w = box ? box[0] : Math.max(...lines.map((l) => ctx.measureText(l).width)) + 74, h = box ? box[1] : size * 1.1 * lines.length + 40;
  ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#140E26'; ctx.lineWidth = 9; ctx.lineJoin = 'round';
  const ax = tx - x, ay = ty - y;
  ctx.beginPath(); ctx.moveTo(-w * 0.14, h * 0.2); ctx.lineTo(ax, ay); ctx.lineTo(w * 0.12, h * 0.2); ctx.closePath(); ctx.fill(); ctx.stroke();
  rrect(ctx, -w / 2, -h / 2, w, h, 38); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-w * 0.12, h / 2 - 7); ctx.lineTo(w * 0.1, h / 2 - 7); ctx.lineWidth = 15; ctx.strokeStyle = '#FFFFFF'; if (ay > 0) ctx.stroke();
  paint(() => { ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#140E26'; lines.forEach((l, i) => ctx.fillText(l, 0, (i - (lines.length - 1) / 2) * size * 1.1 + 5)); });
  ctx.restore();
  gctx.save(); gctx.setTransform(0.5, 0, 0, 0.5, 0, 0); gctx.globalCompositeOperation = 'destination-out'; gctx.fillStyle = 'rgba(0,0,0,0.95)'; rrect(gctx, x - w * s / 2 - 8, y - h * s / 2 - 8, w * s + 16, h * s + 16, 40); gctx.fill(); gctx.restore();
}
// a curved arrow through points (screen space), drawn up to k, dark-edged
function fcArc(P, k, col, w = 20) {
  if (k <= 0.02) return;
  const Q = []; for (let i = 0; i <= 30; i++) { const u = i / 30 * clamp(k), a = 1 - u; Q.push([a * a * P[0][0] + 2 * a * u * P[1][0] + u * u * P[2][0], a * a * P[0][1] + 2 * a * u * P[1][1] + u * u * P[2][1]]); }
  const e = Q[Q.length - 1], d = Q[Q.length - 4], an = Math.atan2(e[1] - d[1], e[0] - d[0]);
  paint(() => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); for (const [cc, ww, hd] of [['#140E26', w + 12, 1.28], [col, w, 1]]) { poly(ctx, Q.slice(0, -3), ww, cc); ctx.save(); ctx.translate(e[0], e[1]); ctx.rotate(an); ctx.beginPath(); ctx.moveTo(w * 1.1 * hd, 0); ctx.lineTo(-w * 1.6 * hd, -w * 1.7 * hd); ctx.lineTo(-w * 1.6 * hd, w * 1.7 * hd); ctx.closePath(); ctx.fillStyle = cc; ctx.fill(); ctx.restore(); } ctx.restore(); });
}
// a winner's rays turning behind him (screen space), k 0..1
function fcRays(x, y, k, t, a = '#FFD238', b = '#FF5FB4') {
  if (k <= 0.01) return; screenSpace();
  paint(() => { ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.55); ctx.globalAlpha = 0.62 * clamp(k); const R = 1700 * E.outCubic(clamp(k)); for (let i = 0; i < 16; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(i * 0.3927 - 0.105) * R, Math.sin(i * 0.3927 - 0.105) * R); ctx.lineTo(Math.cos(i * 0.3927 + 0.105) * R, Math.sin(i * 0.3927 + 0.105) * R); ctx.closePath(); ctx.fillStyle = i % 2 ? a : b; ctx.fill(); } ctx.restore(); });
}
function fcSpark(x, y, r, k, col = '#FFF3B0', seed = 1) {
  if (k <= 0.01 || k >= 1) return;
  const g = E.outCubic(k), a = 1 - k; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = 0; i < 9; i++) { const an = i * 0.698 + seed, d = r * (0.72 + 0.5 * g), s = r * 0.13 * a * (0.7 + 0.6 * hash(i + seed)), px = x + Math.cos(an) * d, py = y + Math.sin(an) * d; ctx.beginPath(); for (let j = 0; j < 8; j++) { const rr = j % 2 ? s * 0.36 : s * 1.5, aa = j * Math.PI / 4; ctx.lineTo(px + Math.cos(aa) * rr, py + Math.sin(aa) * rr); } ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
  ctx.restore(); gctx.save(); gctx.setTransform(0.5, 0, 0, 0.5, 0, 0); softDot(gctx, x, y, r * 0.8, col, 0.05 * a); gctx.restore();
}
