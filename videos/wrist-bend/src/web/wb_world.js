// wb_world.js — Which Way Does Your Hand Bend FURTHER? ✋ (5 Dec 2026). Loaded after pb_world.js (pinky-bend's campsite
// table and raccoon), fist3d.js, bwhand.js and s7_world.js (sign-seven's 3D hand). What is new here (borrow it):
// - a wrist that TIPS SIDEWAYS as well as bending: `wbProj(V, d, th)` (d > 0 toward the thumb, d < 0 toward the pinky,
//   th > 0 toward the palm), `wbDraw` / `wbGlass` (bwhand's forearm, joint and glass with the sideways tip);
// - the bones inside the glass (`wbBones`): the forearm's two bones (the thumb side's ends in a knob that sticks out:
//   the DOORSTOP; the pinky side's stops short with a pink cushion in the gap), the wrist bones as pebbles that move with
//   the hand (the thumb side's pebble hits the knob at `WB.thumbStop`), and the hand bones, faint;
// - `wbArc`: the path of the middle fingertip as the hand tips (a range arc in 3D, drawn on screen), `wbStopBar`;
// - `wbPoke`: his other hand's fingertip pressing the bump on the thumb side of the wrist;
// - `wbDartItem`: a 3D dart held in the pinch (depth-sorted with the hand), `wbDart2D` (a dart seen from the side),
//   `wbBoard` (a dartboard: 20 segments, treble and double rings, the bull, wires), `wbBoardRim` (the dartboard's view:
//   the board's own rim out of focus round the frame);
// - `wbCave`: a cave wall in torchlight with ochre hand stencils, a painted hunter who flicks a stone and a painted
//   mammoth that turns round when it lands; `wbStamp` (a rubber stamp word), `wbDoorstopIcon`.
// Hand frame (fist3d.js): origin = the middle of the wrist, +y toward the fingers, +x toward the thumb, +z out of the palm.
// The forearm runs along -y (bwhand.js). World coords: 1080x1920 at zoom 1. Nothing here is timed (scenes.js gives cues).
'use strict';

const WB = { thumbStop: 0.33, pinkyStop: -0.62, rest: -0.42 };
const WBC = { bone: '#F7ECD6', boneSh: '#DCC8A4', boneDk: '#7A5E3E', knob: '#FF9A3C', knobHot: '#FFD36A', hit: '#FF4A5E',
  cushion: '#FF72B6', cushionDk: '#B23F7C', cushionHi: '#FFD0E8', green: '#4DFFB4', red: '#FF5A6E', gold: '#FFD447',
  ochre: '#B8442A', ochreLt: '#D9682E', soot: '#2A1810' };

// ---------------------------------------------------------------- the wrist: a sideways tip and a bend
function wbRotZ(p, d) { const c = Math.cos(d), s = Math.sin(d); return [p[0] * c + p[1] * s, -p[0] * s + p[1] * c, p[2]]; }
function wbHand(p, d, th) { return bwRot(wbRotZ(p, d), th); }
function wbProj(V, d, th = 0) { const pa = fkCam(V); return { pa, ph: (p) => pa(wbHand(p, d, th)), th, d, V }; }
// the wrist joint as one hull: the forearm's end ring, a ball turned half way, the hand's first ring
function wbJointOutline(P2) {
  const pts = [];
  for (const q of bwArmRing(0.0, 0)) pts.push(P2.pa(q));
  for (const q of bwArmRing(0.05, 0)) pts.push(P2.pa(q));
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    for (const h of [-0.55, 0, 0.55]) {
      const r = Math.sqrt(1 - h * h);
      pts.push(P2.pa(wbHand([2.5 * r * Math.cos(a), h * 1.25, 1.45 * r * Math.sin(a)], P2.d / 2, P2.th / 2)));
    }
    pts.push(P2.ph([2.6 * Math.cos(a), 0.9, 1.3 * Math.sin(a)]));
  }
  return fkHull(pts.map((q) => [q[0], q[1]]));
}
function wbArmItems(c, P2, o = {}) {
  const zw = P2.pa([0, 0, 0])[3], col = o.armCol || BWC.arm;
  return [
    { z: zw + 6, fn: () => { c.fillStyle = col; fkSmooth(c, bwArmOutline(P2.pa, 0)); c.fill(); } },
    { z: zw + 4, fn: () => { c.fillStyle = col; fkSmooth(c, wbJointOutline(P2)); c.fill(); } },
  ];
}
function wbDraw(c, P2, G, o = {}) { fkDraw(c, P2.ph, G, { noArm: true, items: wbArmItems(c, P2, o).concat(o.items || []) }); }
// the hand and forearm as rosy glass (bwGlass with the sideways tip)
function wbGlass(c, P2, G, k) {
  if (k <= 0.01) return;
  const m = c.getTransform();
  tctx.setTransform(1, 0, 0, 1, 0, 0); tctx.globalCompositeOperation = 'source-over'; tctx.globalAlpha = 1; tctx.clearRect(0, 0, W, H);
  tctx.setTransform(m);
  const col = BWC.glass;
  tctx.fillStyle = col; fkSmooth(tctx, bwArmOutline(P2.pa, 0)); tctx.fill();
  fkSmooth(tctx, wbJointOutline(P2)); tctx.fill();
  fkSmooth(tctx, fkHull(fkPalmPts().map(P2.ph).map((q) => [q[0], q[1]]))); tctx.fill();
  const T = G.thumb, Tp = T.pts.map(P2.ph);
  for (let i = 0; i < 3; i++) fkCap(tctx, Tp[i], Tp[i + 1], T.rad[i] * Tp[i][2], T.rad[i + 1] * Tp[i + 1][2], col);
  for (const kk of FK_ORD) {
    const F = G.f[kk], Pp = F.pts.map(P2.ph);
    for (let i = 0; i < 3; i++) fkCap(tctx, Pp[i], Pp[i + 1], F.rad[i] * Pp[i][2], F.rad[i + 1] * Pp[i + 1][2], col);
  }
  tctx.globalCompositeOperation = 'source-atop';
  const q = P2.pa([0, -6, 0.6]), g = tctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], q[2] * 12);
  g.addColorStop(0, 'rgba(236,178,212,0.7)'); g.addColorStop(1, 'rgba(236,178,212,0)');
  tctx.setTransform(1, 0, 0, 1, 0, 0); tctx.fillStyle = g; tctx.fillRect(0, 0, W, H);
  tctx.globalCompositeOperation = 'source-over';
  paint(() => {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 0.7 * k; c.drawImage(tintC, 0, 0); c.restore();
    c.save(); c.lineWidth = 4; c.strokeStyle = `rgba(255,214,236,${0.5 * k})`; fkSmooth(c, bwArmOutline(P2.pa, 0)); c.stroke(); c.restore();
  });
}

// ---------------------------------------------------------------- the bones
// outlines in cm (x toward the thumb, y toward the fingers), drawn in the plane z
const WB_RADIUS = [[1.25, -13.2], [1.55, -9], [1.8, -6], [2.15, -3], [2.45, -1.4], [2.6, -0.45], [2.5, 0.1], [2.15, 0.12],
  [1.6, -0.02], [0.9, -0.2], [0.2, -0.36], [-0.3, -0.5], [-0.35, -1.4], [0.1, -3.5], [0.5, -6], [0.5, -9], [0.45, -13.2]];
const WB_ULNA = [[-0.75, -13.2], [-0.95, -9], [-1.0, -4], [-0.8, -1.7], [-0.9, -1.0], [-1.3, -0.78], [-1.85, -0.84],
  [-2.2, -0.66], [-2.38, -1.0], [-2.28, -1.8], [-2.12, -4], [-2.0, -9], [-1.85, -13.2]];
// the wrist bones (hand frame): [x, y, rx, ry, rot]; the first is the thumb side's pebble (it hits the knob)
const WB_CARP = [[1.45, 1.15, 0.86, 0.5, -0.35], [0.2, 1.08, 0.56, 0.5, 0], [-1.2, 1.05, 0.56, 0.46, 0.3],
  [2.2, 2.4, 0.56, 0.48, 0.2], [1.2, 2.5, 0.46, 0.46, 0], [0.1, 2.5, 0.56, 0.72, 0], [-1.15, 2.4, 0.62, 0.56, -0.15]];
function wbEll(pr, e, z, n = 18) {
  const P = [], c = Math.cos(e[4]), s = Math.sin(e[4]);
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, x = e[2] * Math.cos(a), y = e[3] * Math.sin(a); const q = pr([e[0] + x * c - y * s, e[1] + x * s + y * c, z]); P.push([q[0], q[1]]); }
  return P;
}
function wbOutline(pr, pts, z) { return pts.map(([x, y]) => { const q = pr([x, y, z]); return [q[0], q[1]]; }); }
// a bone: an outline, filled, a darker edge and a highlight line
function wbBoneFill(c, P, col = WBC.bone, edge = WBC.boneDk, lw = 3) {
  fkSmooth(c, P); c.fillStyle = col; c.fill(); c.lineWidth = lw; c.strokeStyle = edge; c.stroke();
}
// o: {k (0..1 shown), knob 0..1 (the doorstop glows), hit 0..1 (the contact flash), squish 0..1 (the cushion pressed),
// cushion 0..1 (the cushion shown), short 0..1 (the short bone glows), meta 0..1 (the hand bones)}
// returns screen points: knob (the knob's tip), scaph (the thumb side's pebble), ulna (the short bone's end), cushion
function wbBones(c, g, P2, o = {}) {
  const k = clamp(o.k === undefined ? 1 : o.k);
  const res = {};
  if (k <= 0.01) return res;
  const z = 0.35, pa = P2.pa, ph = P2.ph;
  const R = wbOutline(pa, WB_RADIUS, z), U = wbOutline(pa, WB_ULNA, z);
  res.knob = pa([2.5, 0.0, z]); res.ulna = pa([-1.6, -0.8, z]); res.scaph = ph([2.15, 0.92, z]);
  res.cushion = pa([-1.4, -0.32, z]);
  paint(() => {
    c.save(); c.globalAlpha = k;
    // the forearm's two bones
    wbBoneFill(c, R); wbBoneFill(c, U);
    // the doorstop: the knob of the thumb side's bone glows orange
    const kn = clamp(o.knob || 0);
    if (kn > 0.01) {
      c.save(); fkSmooth(c, R); c.clip();
      const q = pa([2.35, -0.55, z]), gg = c.createRadialGradient(q[0], q[1], 0, q[0], q[1], q[2] * 2.2);
      gg.addColorStop(0, rgba(WBC.knobHot, 0.95 * kn)); gg.addColorStop(0.55, rgba(WBC.knob, 0.85 * kn)); gg.addColorStop(1, rgba(WBC.knob, 0));
      c.fillStyle = gg; c.fillRect(q[0] - q[2] * 3, q[1] - q[2] * 3, q[2] * 6, q[2] * 6);
      c.restore();
      softDot(g, q[0], q[1], q[2] * 2.4, WBC.knob, 0.55 * kn);
    }
    // the short bone glows cyan
    const sh = clamp(o.short || 0);
    if (sh > 0.01) {
      c.save(); fkSmooth(c, U); c.clip();
      const q = pa([-1.6, -1.2, z]), gg = c.createRadialGradient(q[0], q[1], 0, q[0], q[1], q[2] * 2.4);
      gg.addColorStop(0, rgba('#B4F4FF', 0.95 * sh)); gg.addColorStop(1, rgba('#34D6FF', 0));
      c.fillStyle = gg; c.fillRect(q[0] - q[2] * 3, q[1] - q[2] * 3, q[2] * 6, q[2] * 6);
      c.restore();
    }
    // the cushion in the gap on the pinky side (a pink pillow), pressed flat by the wrist bones
    const cu_ = clamp(o.cushion === undefined ? 1 : o.cushion), sq = clamp(o.squish || 0);
    if (cu_ > 0.01) {
      const cy = -0.26 - 0.18 * sq, hy = 0.56 * (1 - 0.4 * sq), hx = 1.3 * (1 + 0.16 * sq);
      const C = [];
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
        const rr = 1 + 0.08 * Math.cos(2 * a);
        C.push([-1.42 + hx * rr * Math.sign(ca) * Math.pow(Math.abs(ca), 0.7), cy + hy * Math.sign(sa) * Math.pow(Math.abs(sa), 0.7)]);
      }
      const CP = wbOutline(pa, C, z + 0.05);
      c.globalAlpha = k * cu_;
      fkSmooth(c, CP); c.fillStyle = WBC.cushion; c.fill(); c.lineWidth = 4; c.strokeStyle = WBC.cushionDk; c.stroke();
      { const q = pa([-1.42, cy, z]); softDot(g, q[0], q[1], q[2] * 1.6, '#FF6FB8', 0.45 * cu_ * k); }
      // a highlight and a seam of stitches
      const hl = wbOutline(pa, [[-1.9, cy + hy * 0.45], [-1.1, cy + hy * 0.55]], z + 0.06);
      line(c, hl[0][0], hl[0][1], hl[1][0], hl[1][1], Math.max(3, pa([0, 0, 0])[2] * 0.12), rgba(WBC.cushionHi, 0.9));
      c.setLineDash([6, 6]); c.lineWidth = 2; c.strokeStyle = rgba(WBC.cushionDk, 0.8);
      const s0 = wbOutline(pa, [[-2.25, cy], [-0.6, cy]], z + 0.06);
      c.beginPath(); c.moveTo(s0[0][0], s0[0][1]); c.lineTo(s0[1][0], s0[1][1]); c.stroke(); c.setLineDash([]);
      c.globalAlpha = k;
    }
    // the hand bones, faint, then the wrist bones (the thumb side's pebble flashes red when it hits)
    const me = clamp(o.meta === undefined ? 0.75 : o.meta);
    if (me > 0.01) {
      c.globalAlpha = k * me;
      for (const kk of FK_ORD) {
        const F = FK_F[kk], a = ph([F.x * 0.5, 2.95, z]), b = ph([F.x * 0.98, F.y - 0.55, z]);
        fkCap(c, a, b, a[2] * 0.34, b[2] * 0.4, WBC.boneSh);
      }
      const a = ph([2.55, 2.75, z]), b = ph([4.4, 4.3, z]);
      fkCap(c, a, b, a[2] * 0.38, b[2] * 0.42, WBC.boneSh);
      c.globalAlpha = k;
    }
    WB_CARP.forEach((e, i) => {
      const P = wbEll(ph, e, z + 0.02);
      const hot = i === 0 ? clamp(o.hit || 0) : 0;
      wbBoneFill(c, P, hot > 0.01 ? mixH(WBC.bone, WBC.hit, hot) : WBC.bone);
      if (i === 0 && hot > 0.01) { const q = ph([e[0], e[1], z]); softDot(g, q[0], q[1], q[2] * 1.8, WBC.hit, 0.6 * hot); }
    });
    c.restore();
  });
  return res;
}

// ---------------------------------------------------------------- the range arcs (screen space)
// the middle fingertip's path as the hand tips from d0 to d1 (V = the hand's camera, th = the bend), a glowing stroke
// with a round end; k: how much of it is drawn (0..1)
function wbArcPts(V, G, th, d0, d1, n = 22) {
  const pa = fkCam(V), tip = fkTip(G, 'M', 0.6), P = [];
  for (let i = 0; i <= n; i++) { const q = pa(wbHand(tip, lerp(d0, d1, i / n), th)); P.push([q[0], q[1]]); }
  return P;
}
function wbArc(V, G, th, d0, d1, col, k = 1, w = 12) {
  if (k <= 0.01 || Math.abs(d1 - d0) < 0.01) return null;
  const P = wbArcPts(V, G, th, d0, lerp(d0, d1, clamp(k)));
  paint(() => {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = rgba('#10102A', 0.55); ctx.lineWidth = w + 8;
    ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = w;
    ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
    const e = P[P.length - 1]; circle(ctx, e[0], e[1], w * 0.95, col);
    ctx.restore();
  });
  gctx.save(); gctx.lineCap = 'round'; gctx.strokeStyle = rgba(col, 0.55); gctx.lineWidth = w * 2.2;
  gctx.beginPath(); P.forEach((p, i) => (i ? gctx.lineTo(p[0], p[1]) : gctx.moveTo(p[0], p[1]))); gctx.stroke(); gctx.restore();
  return P[P.length - 1];
}
// ---------------------------------------------------------------- the range gauge (behind the hand; screen space)
// a translucent wedge from the wrist (the pivot) out to the fingertip's path, from the upright hand (d = 0) to d; and a
// dashed line straight up (the hand's start). Drawn BEFORE the hand, so the hand covers its own edge.
function wbWedge(V, G, d1, col, a = 0.3, upLine = true) {
  if (Math.abs(d1) < 0.01 || a <= 0.01) return;
  const pa = fkCam(V), piv = pa([0, 0.4, 0]), P = wbArcPts(V, G, 0, 0, d1, 18);
  paint(() => {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.beginPath(); ctx.moveTo(piv[0], piv[1]); P.forEach((p) => ctx.lineTo(p[0], p[1])); ctx.closePath();
    ctx.fillStyle = rgba(col, a); ctx.fill();
    if (upLine) {
      ctx.setLineDash([16, 12]); ctx.lineWidth = 5; ctx.strokeStyle = rgba('#FFFFFF', 0.55 * Math.min(1, a * 3));
      ctx.beginPath(); ctx.moveTo(piv[0], piv[1]); ctx.lineTo(P[0][0], P[0][1]); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.restore();
  });
}
// a small label at an arc's end: THUMB / PINKY (screen space); away: px out from the arc's end along (dx, dy)
// o.near: px to keep above the labelled point; o.avoid: [x, y, r] his head on screen (hair included): a label that would sit on it moves right, clear of it;
// o.clear: another label's box [x0, y0, x1, y1]: a label that would overlap it moves up above it. Returns the box.
function wbEndLabel(txt, at, col, k = 1, dx = 0, dy = -70, size = 44, o = {}) {
  if (!at || k <= 0.01) return null;
  const s = E.outBack(clamp(k), 2.0);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.font = `900 ${size}px Montserrat`;
  const w = ctx.measureText(txt).width + size * 0.8, h = size * 1.35;
  let x = clamp(at[0] + dx, 110 + w / 2, 970 - w / 2), y = clamp(at[1] + dy, 470, 1120);
  // o.near: keep this far (px) above the point it labels, so the arc's stop bar (painted on top) never crosses it
  if (o.near && Math.abs(x - at[0]) < w / 2 + o.near && y + h / 2 > at[1] - o.near) y = Math.max(430, at[1] - o.near - h / 2);
  if (o.avoid) {
    const [hx, hy, hr] = o.avoid;
    if (y + h / 2 > hy - hr * 1.3 && y - h / 2 < hy + hr * 1.1 && x - w / 2 < hx + hr + 28) x = Math.min(970 - w / 2, hx + hr + 28 + w / 2);
  }
  if (o.clear) {
    const b = o.clear;
    if (x + w / 2 > b[0] - 12 && x - w / 2 < b[2] + 12 && y + h / 2 > b[1] - 10 && y - h / 2 < b[3] + 10) y = Math.max(430, b[1] - 10 - h / 2);
  }
  const box = [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
  ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = '#141428'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = col; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(txt, 0, size * 0.05);
  ctx.restore();
  return box;
}
// his head on screen as [x, y, r] (r takes in the ears and the hair), for wbEndLabel's o.avoid
function wbHeadAt(R) {
  if (!R || !R.hero || !R.hero.head) return null;
  const q = toScreen(R.cam, R.hero.head[0], R.hero.head[1]);
  return [q[0], q[1], 82 * (R.hero.st.s || 1) * R.cam.zoom];
}
// a red stop bar across the end of an arc (a wall the finger hits); at: the arc's end point, along: the arc's direction
function wbStopBar(at, dir, k, len = 70) {
  if (!at || k <= 0.01) return;
  const l = Math.hypot(dir[0], dir[1]) || 1, nx = -dir[1] / l, ny = dir[0] / l, s = E.outBack(clamp(k), 2.4);
  paint(() => {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.lineCap = 'round';
    line(ctx, at[0] - nx * len * s, at[1] - ny * len * s, at[0] + nx * len * s, at[1] + ny * len * s, 22, '#2A0A12');
    line(ctx, at[0] - nx * len * s, at[1] - ny * len * s, at[0] + nx * len * s, at[1] + ny * len * s, 14, WBC.red);
    ctx.restore();
  });
  softDot(gctx, at[0], at[1], 90 * s, WBC.red, 0.5 * clamp(k));
}

// ---------------------------------------------------------------- his other hand: a fingertip on the bump
// The bump is the end of the thumb side's forearm bone, felt just above the wrist. His right arm (screen left) comes up
// from an elbow on the table; the hand is a loose fist with the index finger out, its pad on the bump. k: 0 away .. 1 on
// it; press: 0..1 (the finger flattens a little). Returns the fingertip and the hand's wrist (screen).
function wbPokeGeo(P2, k, press = 0) {
  const tip = P2.pa([2.95, -1.05, 0.55]), px = tip[2];
  const dir = [-0.62, 0.78], L = 6.2 * px, away = (1 - E.inOutCubic(clamp(k))) * 9 * px;
  const t0 = [tip[0] + dir[0] * away - 0.12 * px * press, tip[1] + dir[1] * away];
  const kn = [t0[0] + dir[0] * L, t0[1] + dir[1] * L];
  const wr = [kn[0] + dir[0] * 4.2 * px - 0.6 * px, kn[1] + dir[1] * 4.2 * px + 1.2 * px];
  return { tip: t0, kn, wr, px, dir };
}
function wbPokeDraw(c, P, o = {}) {
  const { tip, kn, wr, px, dir } = P, nx = -dir[1], ny = dir[0], an = Math.atan2(dir[1], dir[0]);
  const skin = CAMPPAL.skin, dk = '#A8623F', lt = '#FFD2B4';
  // the fist: seen from its thumb side, the back of the hand up; three curled fingers under the index, the thumb along
  c.save(); c.translate(kn[0], kn[1]); c.rotate(an);
  // (local: +x from the knuckles toward the wrist, +y toward the palm side)
  const R = (x, y, w, h, r, col) => { rrect(c, x, y, w, h, r); c.fillStyle = col; c.fill(); };
  R(-0.4 * px, -2.0 * px, 5.6 * px, 4.2 * px, 1.9 * px, dk);
  R(-0.25 * px, -1.85 * px, 5.3 * px, 3.9 * px, 1.75 * px, skin);
  for (let i = 0; i < 3; i++) {               // the curled fingers: rounded knuckle rolls under the index
    const y = (0.15 + i * 0.62) * px;
    rrect(c, -0.9 * px + i * 0.25 * px, y, 2.6 * px, 0.78 * px, 0.39 * px); c.fillStyle = dk; c.fill();
    rrect(c, -0.85 * px + i * 0.25 * px, y + 0.05 * px, 2.5 * px, 0.66 * px, 0.33 * px); c.fillStyle = skin; c.fill();
  }
  R(1.2 * px, -2.25 * px, 3.2 * px, 1.1 * px, 0.55 * px, lt);                // a light on the back of the hand
  // the thumb, tucked along the curled fingers
  rrect(c, 0.6 * px, 1.6 * px, 3.0 * px, 1.0 * px, 0.5 * px); c.fillStyle = dk; c.fill();
  rrect(c, 0.65 * px, 1.62 * px, 2.9 * px, 0.88 * px, 0.44 * px); c.fillStyle = skin; c.fill();
  c.restore();
  // the index finger, out to the bump, with its joint creases and the nail on its back
  fkCap(c, [kn[0] - nx * 0.5 * px, kn[1] - ny * 0.5 * px, 0, 0], [tip[0], tip[1], 0, 0], 1.0 * px, 0.82 * px, dk);
  fkCap(c, [kn[0] - nx * 0.5 * px, kn[1] - ny * 0.5 * px, 0, 0], [tip[0], tip[1], 0, 0], 0.9 * px, 0.74 * px, skin);
  for (const u of [0.38, 0.68]) {
    const q = [lerp(kn[0], tip[0], u) - nx * 0.5 * px * (1 - u), lerp(kn[1], tip[1], u) - ny * 0.5 * px * (1 - u)];
    line(c, q[0] + nx * 0.55 * px, q[1] + ny * 0.55 * px, q[0] + nx * 0.15 * px, q[1] + ny * 0.15 * px, 3, rgba(dk, 0.75));
  }
  const nq = [tip[0] - nx * 0.38 * px - dir[0] * 0.95 * px, tip[1] - ny * 0.38 * px - dir[1] * 0.95 * px];
  c.save(); c.translate(nq[0], nq[1]); c.rotate(an);
  ellipse(c, 0, 0, 0.95 * px, 0.46 * px, FKC.nail); c.lineWidth = 2; c.strokeStyle = FKC.nailEdge; c.stroke();
  c.restore();
}

// ---------------------------------------------------------------- darts
// a 3D dart held in the pinch: its point at `at` (hand frame) along `dir` (hand frame, unit-ish), length ~14 cm.
// Returns a depth-sort item for fkDraw. o: {flight: [col1, col2]}
function wbDartItem(c, ph, at, dir, o = {}) {
  const l = Math.hypot(dir[0], dir[1], dir[2]) || 1, u = [dir[0] / l, dir[1] / l, dir[2] / l];
  const P = (s) => ph([at[0] + u[0] * s, at[1] + u[1] * s, at[2] + u[2] * s]);
  const tip = P(4.2), b0 = P(2.6), b1 = P(-1.4), s1 = P(-5.2), f0 = P(-5.0), f1 = P(-8.6);
  const z = (tip[3] + f1[3]) / 2 - 0.5;
  // two perpendiculars for the flights
  const a = Math.abs(u[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const p1 = [u[1] * a[2] - u[2] * a[1], u[2] * a[0] - u[0] * a[2], u[0] * a[1] - u[1] * a[0]];
  const l1 = Math.hypot(...p1) || 1; p1[0] /= l1; p1[1] /= l1; p1[2] /= l1;
  const p2 = [u[1] * p1[2] - u[2] * p1[1], u[2] * p1[0] - u[0] * p1[2], u[0] * p1[1] - u[1] * p1[0]];
  const fl = o.flight || ['#FF3B5C', '#FFD447'];
  return {
    z, fn: () => {
      // the flights: four fins round the shaft's end
      [[p1, 1], [p2, 1], [p1, -1], [p2, -1]].forEach(([p, sgn], i) => {
        const q = (s, w) => ph([at[0] + u[0] * s + p[0] * w * sgn, at[1] + u[1] * s + p[1] * w * sgn, at[2] + u[2] * s + p[2] * w * sgn]);
        const A = q(-5.0, 0.15), B = q(-6.0, 1.7), C = q(-8.8, 1.7), D = q(-8.6, 0.15);
        c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.lineTo(C[0], C[1]); c.lineTo(D[0], D[1]); c.closePath();
        c.fillStyle = fl[i % 2]; c.fill(); c.lineWidth = 2; c.strokeStyle = '#1A1020'; c.stroke();
      });
      fkCap(c, s1, b1, s1[2] * 0.22, b1[2] * 0.26, '#2E3A60');                     // the shaft
      fkCap(c, b1, b0, b1[2] * 0.42, b0[2] * 0.42, '#C9CED8');                     // the barrel
      for (let i = 1; i < 4; i++) { const m = P(-1.4 + i * 1.0); circle(c, m[0], m[1], m[2] * 0.44, '#8C93A4'); }
      fkCap(c, b0, tip, b0[2] * 0.16, tip[2] * 0.05, '#EEF2F8');                   // the steel point
      void f0; void f1;
    },
  };
}
// a dart seen from the side (screen space): point at (x, y), the body toward angle a, s px per cm
function wbDart2D(c, x, y, a, s, o = {}) {
  const fl = o.flight || ['#FF3B5C', '#FFD447'];
  c.save(); c.translate(x, y); c.rotate(a);
  line(c, 0, 0, 3.2 * s, 0, 0.32 * s, '#EEF2F8');
  rrect(c, 3.0 * s, -0.42 * s, 4.2 * s, 0.84 * s, 0.4 * s); c.fillStyle = '#C9CED8'; c.fill();
  for (let i = 1; i < 4; i++) line(c, (3.0 + i * 1.05) * s, -0.42 * s, (3.0 + i * 1.05) * s, 0.42 * s, 0.14 * s, '#8C93A4');
  line(c, 7.2 * s, 0, 10.6 * s, 0, 0.36 * s, '#2E3A60');
  for (const sg of [-1, 1]) {
    c.beginPath(); c.moveTo(10.0 * s, 0); c.lineTo(11.0 * s, sg * 1.9 * s); c.lineTo(13.8 * s, sg * 1.9 * s); c.lineTo(13.4 * s, 0); c.closePath();
    c.fillStyle = sg > 0 ? fl[0] : fl[1]; c.fill(); c.lineWidth = Math.max(2, 0.1 * s); c.strokeStyle = '#1A1020'; c.stroke();
  }
  c.restore();
}

// ---------------------------------------------------------------- the dartboard
const WB_NUMS = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
// (x, y) its middle, r the double ring's outer radius (px), o: {sq (squash: a board seen at an angle), nums, glow}
function wbBoard(c, x, y, r, o = {}) {
  c.save(); c.translate(x, y); c.scale(1, o.sq || 1);
  circle(c, 0, 0, r * 1.3, '#4A2A14');                       // the wooden backboard ring
  circle(c, 0, 0, r * 1.24, '#16161C');                      // the black number ring
  for (let i = 0; i < 20; i++) {
    const a0 = (i - 0.5) * Math.PI / 10 - Math.PI / 2, a1 = a0 + Math.PI / 10, dark = i % 2 === 0;
    const seg = (r0, r1, col) => { c.beginPath(); c.arc(0, 0, r1, a0, a1); c.arc(0, 0, r0, a1, a0, true); c.closePath(); c.fillStyle = col; c.fill(); };
    seg(0.1 * r, r, dark ? '#1E1E24' : '#F4E5BE');
    seg(0.58 * r, 0.65 * r, dark ? '#E0283C' : '#18A858');
    seg(0.92 * r, r, dark ? '#E0283C' : '#18A858');
  }
  circle(c, 0, 0, 0.16 * r, '#18A858'); circle(c, 0, 0, 0.07 * r, '#E0283C');
  // the wires
  c.strokeStyle = 'rgba(210,214,224,0.85)'; c.lineWidth = Math.max(1.5, r * 0.008);
  for (const rr of [0.07, 0.16, 0.58, 0.65, 0.92, 1.0]) { c.beginPath(); c.arc(0, 0, rr * r, 0, Math.PI * 2); c.stroke(); }
  for (let i = 0; i < 20; i++) { const a = (i - 0.5) * Math.PI / 10 - Math.PI / 2; c.beginPath(); c.moveTo(Math.cos(a) * 0.16 * r, Math.sin(a) * 0.16 * r); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); c.stroke(); }
  if (o.nums !== false) {
    c.font = `800 ${Math.round(r * 0.13)}px Montserrat`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#F4F0E6';
    for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10 - Math.PI / 2; c.save(); c.translate(Math.cos(a) * 1.12 * r, Math.sin(a) * 1.12 * r); c.rotate(a + Math.PI / 2); c.fillText(String(WB_NUMS[i]), 0, 0); c.restore(); }
  }
  c.restore();
}
// the dartboard's view: the board's black rim and coloured segments out of focus round the frame's edge (screen space)
function wbBoardRim(k = 1) {
  if (k <= 0.01) return;
  paint(() => {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = k;
    ctx.filter = 'blur(6px)';
    const cx = 540, cy = 880, R0 = 620, R1 = 760;
    for (let i = 0; i < 20; i++) {
      const a0 = (i - 0.5) * Math.PI / 10 - Math.PI / 2, a1 = a0 + Math.PI / 10, dark = i % 2 === 0;
      ctx.beginPath(); ctx.arc(cx, cy, R1, a0, a1); ctx.arc(cx, cy, R0, a1, a0, true); ctx.closePath();
      ctx.fillStyle = dark ? '#151519' : '#E9D7AE'; ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy, R1, a0, a1); ctx.arc(cx, cy, R1 - 50, a1, a0, true); ctx.closePath();
      ctx.fillStyle = dark ? '#D72538' : '#17A055'; ctx.fill();
    }
    // the black number ring outside the double ring, with its numbers (what makes it a dartboard)
    ctx.beginPath(); ctx.arc(cx, cy, R1 + 900, 0, Math.PI * 2); ctx.arc(cx, cy, R1, 0, Math.PI * 2, true); ctx.fillStyle = '#16161C'; ctx.fill();
    ctx.font = '900 92px Montserrat'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#F4F0E6';
    for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10 - Math.PI / 2; ctx.save(); ctx.translate(cx + Math.cos(a) * (R1 + 75), cy + Math.sin(a) * (R1 + 75)); ctx.rotate(a + Math.PI / 2); ctx.fillText(String(WB_NUMS[i]), 0, 0); ctx.restore(); }
    ctx.filter = 'none';
    ctx.restore();
  });
}

// ---------------------------------------------------------------- stamps and icons (screen space)
// k: the stamp coming down (big -> 1); fade: an alpha for its exit (a plain fade, so it never balloons over him on the way out)
function wbStamp(txt, x, y, k, col = '#FF4A5E', size = 120, rot = -0.14, fade = 1) {
  if (k <= 0.01 || fade <= 0.01) return;
  const s = 1 + 1.4 * (1 - E.outCubic(clamp(k * 1.6))), a = clamp(k * 3) * clamp(fade);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha = a;
  ctx.font = `900 ${size}px Montserrat`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(txt).width + size * 0.7, h = size * 1.35;
  rrect(ctx, -w / 2, -h / 2, w, h, size * 0.18); ctx.lineWidth = size * 0.1; ctx.strokeStyle = col; ctx.stroke();
  ctx.fillStyle = col; ctx.fillText(txt, 0, size * 0.04);
  ctx.restore();
}
// a rubber doorstop (a wedge) for a tag
function wbDoorstopIcon(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.beginPath(); c.moveTo(-26, 14); c.lineTo(26, 14); c.lineTo(26, -12); c.closePath(); c.fillStyle = '#C25A1E'; c.fill();
  c.beginPath(); c.moveTo(-26, 14); c.lineTo(26, 14); c.lineTo(26, 8); c.lineTo(-14, 9); c.closePath(); c.fillStyle = '#8A3A10'; c.fill();
  c.restore();
}

// ---------------------------------------------------------------- the cave wall (screen space, painted per frame)
// t: seconds; o: {toss 0..1 (the stone's flight), arm 0..1 (the hunter's flick: back .. through), bonk 0..1 (the
// mammoth turns round), torch 0..1, pan (px the wall slides), zoom}
let WB_CAVE = null;
function wbInitCave() {
  const C = mkCanvas(1400, 2200), c = C.getContext('2d');
  const g = c.createLinearGradient(0, 0, 1400, 2200);
  g.addColorStop(0, '#C98A4E'); g.addColorStop(0.5, '#B0703C'); g.addColorStop(1, '#7E4A26');
  c.fillStyle = g; c.fillRect(0, 0, 1400, 2200);
  const r = mulberry32(77);
  for (let i = 0; i < 260; i++) {
    const x = r() * 1400, y = r() * 2200, rr = 30 + r() * 160;
    const gg = c.createRadialGradient(x, y, 0, x, y, rr);
    const lt = r() < 0.5;
    gg.addColorStop(0, lt ? 'rgba(236,180,120,0.22)' : 'rgba(80,40,18,0.22)'); gg.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = gg; c.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
  // cracks
  c.strokeStyle = 'rgba(60,30,12,0.55)'; c.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    let x = r() * 1400, y = r() * 2200; c.lineWidth = 2 + r() * 3; c.beginPath(); c.moveTo(x, y);
    for (let j = 0; j < 7; j++) { x += (r() - 0.5) * 140; y += 30 + r() * 90; c.lineTo(x, y); }
    c.stroke();
  }
  // ochre hand stencils (a spray of dots round a hand's shape, the hand itself left bare)
  const stencil = (hx, hy, s, rot) => {
    const H = mkCanvas(400, 520), h = H.getContext('2d');
    h.translate(200, 300); h.rotate(rot); h.scale(s, s);
    for (let i = 0; i < 4200; i++) { const a = r() * Math.PI * 2, d = 50 + r() * 120; h.fillStyle = `rgba(170,52,30,${0.12 + r() * 0.16})`; h.beginPath(); h.arc(Math.cos(a) * d * 0.9, Math.sin(a) * d * 1.15 - 30, 2 + r() * 5, 0, Math.PI * 2); h.fill(); }
    h.globalCompositeOperation = 'destination-out'; h.fillStyle = '#000';
    rrect(h, -48, -40, 96, 110, 30); h.fill();
    for (const [fx, fl, fa] of [[-38, 100, -0.12], [-14, 120, -0.04], [10, 116, 0.04], [32, 96, 0.14]]) { h.save(); h.translate(fx, -30); h.rotate(fa); rrect(h, -11, -fl, 22, fl, 11); h.fill(); h.restore(); }
    h.save(); h.translate(48, 20); h.rotate(0.9); rrect(h, -11, -80, 22, 80, 11); h.fill(); h.restore();
    c.drawImage(H, hx - 200, hy - 300);
  };
  stencil(1000, 700, 1.05, 0.25); stencil(330, 1640, 0.9, -0.4); stencil(1130, 1600, 0.75, 0.1); stencil(420, 640, 0.8, -0.2);
  WB_CAVE = C;
}
function wbCave(t, o = {}) {
  if (!WB_CAVE) wbInitCave();
  const c = ctx, pan = o.pan || 0, z = o.zoom || 1;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  c.translate(540, 960); c.scale(z, z); c.translate(-540 - pan, -960);
  c.drawImage(WB_CAVE, -160, -140);
  // the painted mammoth (black outline, ochre fill) on the right; it turns round when the stone lands
  const bk = clamp(o.bonk || 0), turn = E.inOutCubic(clamp(bk * 1.6));
  const mx = 700, my = 1030;
  c.save(); c.translate(mx, my); c.scale(1.1 * lerp(1, -1, turn), 1.1 * (1 - 0.06 * Math.sin(Math.PI * clamp(bk * 2))));
  c.lineCap = 'round'; c.lineJoin = 'round';
  // the body: a sloping back from the hump down to the rump, shaggy hair along the belly, four thick legs
  c.beginPath();
  c.moveTo(-190, 30);
  c.quadraticCurveTo(-200, -90, -120, -120);                  // the rump
  c.quadraticCurveTo(-20, -150, 70, -205);                     // the sloping back up to the hump
  c.quadraticCurveTo(130, -250, 175, -200);                    // the domed head
  c.quadraticCurveTo(215, -150, 205, -70);                     // the forehead
  c.quadraticCurveTo(200, 0, 185, 60);                         // the face down to the trunk
  c.quadraticCurveTo(175, 150, 212, 205);                      // the trunk
  c.quadraticCurveTo(226, 228, 200, 236); c.quadraticCurveTo(178, 230, 190, 212);   // its curled tip
  c.quadraticCurveTo(150, 150, 150, 80);
  c.lineTo(140, 150); c.lineTo(100, 150); c.lineTo(96, 80);    // the front legs
  c.lineTo(-70, 80); c.lineTo(-74, 150); c.lineTo(-114, 150); c.lineTo(-118, 70);   // the back legs
  c.quadraticCurveTo(-170, 70, -190, 30);
  c.closePath();
  c.fillStyle = rgba(WBC.ochreLt, 0.6); c.fill();
  c.lineWidth = 12; c.strokeStyle = rgba(WBC.soot, 0.88); c.stroke();
  // shaggy hair hanging from the belly and the shoulder
  c.lineWidth = 6; c.strokeStyle = rgba(WBC.soot, 0.75);
  for (let k = 0; k < 9; k++) { const x = -110 + k * 26; c.beginPath(); c.moveTo(x, 66); c.lineTo(x - 6, 96); c.stroke(); }
  for (let k = 0; k < 5; k++) { const x = 40 + k * 22; c.beginPath(); c.moveTo(x, -150 + k * 6); c.lineTo(x - 10, -120 + k * 8); c.stroke(); }
  // the ear, the tusk, the eye (it glares after the bonk)
  c.beginPath(); c.moveTo(118, -150); c.quadraticCurveTo(90, -110, 110, -70); c.quadraticCurveTo(140, -80, 138, -140); c.lineWidth = 8; c.strokeStyle = rgba(WBC.soot, 0.8); c.stroke();
  c.beginPath(); c.moveTo(175, 40); c.quadraticCurveTo(250, 120, 280, 30); c.quadraticCurveTo(286, 8, 268, 0); c.lineWidth = 14; c.strokeStyle = 'rgba(250,238,210,0.95)'; c.stroke();
  circle(c, 168, -110, 9, rgba(WBC.soot, 0.95));
  if (bk > 0.3) { line(c, 148, -136, 190, -126, 7, rgba(WBC.soot, 0.95)); }
  c.restore();
  // the painted hunter (a stick figure) on the left, flicking a stone diagonally
  const ak = clamp(o.arm || 0), hx = 250, hy = 1060;
  c.save(); c.translate(hx, hy); c.scale(1.35, 1.35); c.lineCap = 'round'; c.strokeStyle = rgba(WBC.soot, 0.9); c.lineWidth = 13;
  circle(c, 0, -170, 30, rgba(WBC.soot, 0.9));
  c.beginPath(); c.moveTo(0, -140); c.lineTo(6, -20); c.lineTo(-40, 90); c.moveTo(6, -20); c.lineTo(52, 92); c.stroke();
  c.beginPath(); c.moveTo(2, -110); c.lineTo(-54, -60); c.stroke();                         // the free arm
  // the throwing arm: the elbow, then the hand cocked back and up (toward the thumb) .. flicked forward and down
  const sh = [4, -116], el = [lerp(-34, 64, ak), lerp(-160, -120, ak)];
  const ha = lerp(-2.4, 0.5, E.inOutCubic(ak)), hd = 62;
  const hn = [el[0] + Math.cos(ha) * hd, el[1] + Math.sin(ha) * hd];
  c.beginPath(); c.moveTo(sh[0], sh[1]); c.lineTo(el[0], el[1]); c.lineTo(hn[0], hn[1]); c.stroke();
  // motion lines along the diagonal flick
  if (ak > 0.2 && ak < 0.95) { c.lineWidth = 6; c.strokeStyle = rgba(WBC.ochre, 0.8); for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(el[0], el[1], hd + 18 + i * 14, ha - 1.1, ha - 0.25); c.stroke(); } }
  // the dart path's gold dashed arc, the same diagonal (back and up .. forward and down)
  c.setLineDash([16, 12]); c.lineWidth = 9; c.strokeStyle = rgba(WBC.gold, 0.9 * clamp(o.path === undefined ? 1 : o.path));
  c.beginPath(); c.arc(el[0], el[1], hd + 40, -2.5, 0.6); c.stroke(); c.setLineDash([]);
  c.restore();
  // the stone: in the hand, then flying in an arc to the mammoth
  const tk = clamp(o.toss || 0);
  const s0 = [hx + 150, hy - 200], s1 = [mx - 150, my - 70];
  const sx = lerp(s0[0], s1[0], tk), sy = lerp(s0[1], s1[1], tk) - Math.sin(Math.PI * tk) * 160;
  if (tk < 0.999) { circle(c, sx, sy, 22, rgba(WBC.soot, 0.92)); circle(c, sx - 6, sy - 6, 7, 'rgba(255,230,190,0.5)'); }
  c.restore();
  // the torch: warm flickering light from the left, a flame at the frame's edge (in the glow layer)
  const fl = 0.85 + 0.1 * Math.sin(t * 13) + 0.06 * Math.sin(t * 29);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  const g = c.createRadialGradient(60, 720, 40, 60, 720, 1500);
  g.addColorStop(0, rgba('#FFC070', 0.35 * fl)); g.addColorStop(0.45, rgba('#FF8A3C', 0.12 * fl)); g.addColorStop(1, 'rgba(40,12,0,0.38)');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.restore();
  // a dark vignette: the torch lights the middle of the wall
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  const vg = c.createRadialGradient(480, 960, 300, 480, 960, 1150);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(30,10,2,0.55)');
  c.fillStyle = vg; c.fillRect(0, 0, W, H); c.restore();
  softDot(gctx, 40, 700, 260 * fl, '#FF9A3C', 0.6);
  softDot(gctx, 40, 700, 90, '#FFE6A0', 0.9);
}

// ---------------------------------------------------------------- borrowed from pinky-bend's scenes.js
// the 3D camera tied to the 2D one: the wrist lands where the 2D camera puts the world wrist, the size follows the zoom
function pbView(cam, ang) {
  const sc = toScreen(cam, PB.WR[0], PB.WR[1]), el = toScreen(cam, PB.EL[0], PB.EL[1]), D = 55;
  const dx = el[0] - sc[0], dy = el[1] - sc[1], l = Math.hypot(dx, dy) || 1;
  const roll = Math.atan2(-dx / l, dy / l);
  return { yaw: ang.yaw, pitch: ang.pitch, roll, tx: 0, ty: 0, tz: 0, D, cx: sc[0], cy: sc[1], f: PB.PX * D * cam.zoom / 2.9, mirror: true };
}
function wfLanternPb(x, y, s, t) {
  const c = ctx, fl = 0.9 + 0.07 * Math.sin(t * 9.3) + 0.04 * Math.sin(t * 21.1);
  c.save(); c.translate(x, y); c.scale(s, s);
  ellipse(c, 0, 4, 46, 10, 'rgba(40,16,8,0.45)');
  rrect(c, -34, -12, 68, 16, 6); c.fillStyle = '#2C3A4A'; c.fill();
  rrect(c, -26, -96, 52, 86, 14); c.fillStyle = 'rgba(255,214,140,0.95)'; c.fill();
  for (const sx of [-26, 26]) line(c, sx, -96, sx, -12, 6, '#2C3A4A');
  rrect(c, -32, -108, 64, 16, 7); c.fillStyle = '#2C3A4A'; c.fill();
  c.beginPath(); c.arc(0, -120, 18, Math.PI, 0); c.lineWidth = 4; c.strokeStyle = '#2C3A4A'; c.stroke();
  ellipse(c, 0, -52, 9, 20, '#FFF6D8');
  c.restore();
  softDot(gctx, x, y - 52 * s, 150 * s * fl, '#FFB45A', 0.75);
  softDot(gctx, x, y - 52 * s, 50 * s, '#FFF0C0', 0.9);
}
function cfMugPb(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  ellipse(c, 0, 4, 40, 9, 'rgba(40,16,8,0.4)');
  rrect(c, -30, -64, 60, 66, 10); c.fillStyle = '#E8343C'; c.fill();
  ellipse(c, 0, -64, 30, 8, '#F4EDE6'); ellipse(c, 0, -63, 24, 5, '#5A3418');
  c.beginPath(); c.arc(32, -34, 15, -1.2, 1.2); c.lineWidth = 7; c.strokeStyle = '#E8343C'; c.stroke();
  for (let i = 0; i < 3; i++) { const u = ((t * loopW(0.5) / (Math.PI * 2) + i / 3) % 1 + 1) % 1; c.strokeStyle = rgba('#FFFFFF', 0.25 * (1 - u)); c.lineWidth = 4; c.beginPath(); c.moveTo(-8 + i * 8, -72 - u * 60); c.quadraticCurveTo(4 + i * 8, -90 - u * 60, -6 + i * 8, -110 - u * 60); c.stroke(); }
  c.restore();
}
