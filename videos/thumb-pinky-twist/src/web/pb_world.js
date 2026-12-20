// pb_world.js — Can Your PINKY Bend on Its Own? 🤙 (30 Nov 2026). Loaded after camp.js (mosquito-bites' / wrong-finger's
// campsite at night), fist3d.js, bwhand.js and s7_world.js (sign-seven's hand with every joint set, its glass and reins, the
// charioteer) and before scenes.js. What is new here (borrow it):
// - `pbTable`: a plank picnic table seen from the front at the campsite (`pbBack`: the camp out of focus behind him, the
//   campfire's warm blur on the right);
// - `pbGripItem`: his OTHER hand (the back of it, four fingers across) pinning three fingers of the 3D hand flat, as a
//   depth-sorted item for fkDraw (`span` 3 = index, middle and ring; 2 = the ring let go);
// - `pbRopes`: the deep bending cords as ONE gold rope from the charioteer that splits at the palm into four (fingertip
//   pads), and four thin cyan SPARE ropes to the middle bones; the pinky's spare rope can be tied to the ring finger's
//   with a gold knot (`tie`) or frayed off (`miss`);
// - `pbRaccoon`: wrong-finger's raccoon redrawn with arms for this Short: 'rest', 'test' (one paw up, the other pinning
//   three fingers, its own pinky curling or stuck), 'violin' (a tiny violin under its chin, a bow, a trill), 'shrug',
//   'bow' (a bow to the crowd);
// - `pbGrid`: ninety little violins in rows that light up one by one; `pbNote` (a music note), `pbSparkle`.
// World coords: 1080x1920 at zoom 1. Every time comes from a cue (scenes.js); nothing here is timed.
'use strict';

CAMP.FX = 990;   // the campfire sits behind the table on his left (screen right), set before initCamp paints its ground

const PB = {
  hx: 506, hy: 1500, hs: 1.0,            // the hero's rig origin and scale (stand pose; the table hides his legs)
  tableY: 1268, tableFront: 1500,        // the table top: back edge, front edge
  WR: [704, 1306], EL: [714, 1478],      // his left (3D) forearm: the wrist beside his face, lower and further out than in
                                         // pinky-bend, so the hand tipped to the thumb side stops short of his face
  PX: 36,                                // px per cm of the 3D hand at zoom 2.9
  RAC: [300, 1352], RACS: 0.8,          // the raccoon sits on the table at the left
  LAMP: [946, 1356], MUG: [196, 1330], CASE: [214, 1476], HEAD: [506, 1034],
};
let PB_BGDY = 0;                         // the camera's height for the far camp: + low, - high
const PBR = { fur: '#8E96AC', furSh: '#6C738A', furHi: '#B8BFD2', belly: '#D9DCE6', mask: '#23242E', earIn: '#E7B7C0',
  nose: '#191920', paw: '#33343F', pawHi: '#4C4D5C', pad: '#5A5C6E', toe: '#7A7E96', toeHi: '#A9AEC6', ring: '#2B2D38', white: '#F6F6FA', tongue: '#E0616C',
  mouth: '#4A1420' };
const PBC = { deep: '#C9823F', deepHot: '#FFD36A', deepDk: '#3A1A0C', spare: '#34D6FF', spareHot: '#B4F4FF', spareDk: '#06303F',
  gold: '#F2B632', goldDk: '#5A3608' };

// ---------------------------------------------------------------- the camp behind him and the table
function pbLayerCam(cam, p, dy = 0) {
  return { x: 540 + (cam.x - 540) * p, y: 960 + (cam.y - 960) * p - dy, zoom: 1 + (cam.zoom - 1) * p, rot: cam.rot || 0 };
}
function pbBack(cam, t, o = {}) {
  const lc = pbLayerCam(cam, 0.62, PB_BGDY + 40);
  campBack(lc, t, { soft: o.soft === undefined ? 0.7 : o.soft, fire: 1, lights: 1 });
  // the campfire: a warm blur at the treeline on the right, flickering (it never sits behind his hand: x 990)
  applyCam(lc);
  const fl = 0.86 + 0.1 * Math.sin(t * 11) + 0.06 * Math.sin(t * 23.7);
  softDot(ctx, CAMP.FX, CAMP.GY - 60, 230, '#FF8A3C', 0.42 * fl);
  softDot(ctx, CAMP.FX, CAMP.GY - 30, 95, '#FFD27A', 0.75 * fl);
  softDot(gctx, CAMP.FX, CAMP.GY - 50, 280, '#FF7A2C', 0.55 * fl);
  for (let i = 0; i < 8; i++) {
    const u = (((t * (0.3 + 0.25 * hash(i * 2.3)) + hash(i * 7.7)) % 1) + 1) % 1;
    const sx = CAMP.FX + (hash(i * 3.9) - 0.5) * 120 + 30 * Math.sin(u * 6 + i), sy = CAMP.GY - 90 - 380 * u;
    circle(ctx, sx, sy, 3.5 * (1 - u) + 1.2, rgba('#FFD070', 0.8 * (1 - u))); softDot(gctx, sx, sy, 16, '#FFA040', 0.6 * (1 - u));
  }
}
// the table top from its back edge to its front edge (depth > 1: a high angle shows more of it), then its front face
function pbTable(cam, o = {}) {
  applyCam(cam);
  const depth = o.depth || 1, yb = PB.tableY + (o.dy || 0), yf = yb + (PB.tableFront - PB.tableY) * depth;
  const g = ctx.createLinearGradient(0, yb, 0, yf);
  g.addColorStop(0, '#7A4F33'); g.addColorStop(1, '#A06A42');
  ctx.fillStyle = g; ctx.fillRect(-700, yb, 2500, yf - yb);
  // three planks with dark gaps, grain, two knots
  for (let i = 1; i < 3; i++) { const py = yb + i * (yf - yb) / 3; line(ctx, -700, py, 1800, py, 5, 'rgba(36,18,8,0.7)'); line(ctx, -700, py + 3, 1800, py + 3, 2, 'rgba(255,214,170,0.12)'); }
  const r = mulberry32(31);
  for (let i = 0; i < 14; i++) { const px = -500 + r() * 2000, py = yb + r() * (yf - yb); ellipse(ctx, px, py, 40 + r() * 60, 2.5, 'rgba(60,28,10,0.28)'); }
  for (const [kx, ky] of [[150, 0.3], [980, 0.62]]) { const py = yb + ky * (yf - yb); ellipse(ctx, kx, py, 16, 6, 'rgba(70,34,12,0.5)'); ellipse(ctx, kx, py, 7, 2.6, 'rgba(50,22,8,0.6)'); }
  // moonlight on the planks (cool), the lantern's warm pool
  softDot(ctx, 220, yb + 60, 420, '#6F8CFF', 0.08);
  softDot(ctx, PB.LAMP[0], PB.LAMP[1], 340, '#FFB050', 0.2);
  ctx.fillStyle = '#5E3A22'; ctx.fillRect(-700, yf, 2500, 46);
  ctx.fillStyle = '#3C2414'; ctx.fillRect(-700, yf + 46, 2500, 700);
  line(ctx, -700, yf + 2, 1800, yf + 2, 3, 'rgba(255,200,150,0.18)');
  return { yb, yf };
}
// his violin case lying open on the table, the violin in it (the case's lid stands up behind)
function pbCase(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  ellipse(c, 0, 8, 170, 16, 'rgba(30,12,4,0.45)');
  c.beginPath(); c.moveTo(-160, 0); c.quadraticCurveTo(-170, -46, -110, -50); c.lineTo(120, -40); c.quadraticCurveTo(170, -36, 162, 0); c.closePath();
  c.fillStyle = '#2B1830'; c.fill();
  c.beginPath(); c.moveTo(-148, -6); c.quadraticCurveTo(-154, -38, -106, -40); c.lineTo(116, -32); c.quadraticCurveTo(150, -30, 148, -6); c.closePath();
  c.fillStyle = '#7A2A4A'; c.fill();
  c.restore();
  c.save(); c.translate(x - 10 * s, y - 24 * s); c.rotate(Math.PI / 2 - 0.06); s7Violin(c, 0, 0, 0.92 * s); c.restore();
}

// ---------------------------------------------------------------- him (the hero), his arms
function pbHero(cam, t, S) {
  const p = JSON.parse(JSON.stringify(POSES.stand));
  p.lean = S.lean || -0.01;
  const st = { x: PB.hx, y: PB.hy, s: PB.hs, pose: p, face: S.face, noArms: true, headRot: S.hrot || 0, headDX: S.hdx || 0,
    headDY: 2 * Math.sin(t * loopW(1.6)) + (S.hdy || 0), noLegs: true };
  const fire = 0.9 + 0.1 * Math.sin(t * 11) + 0.05 * Math.sin(t * 23.7);
  const r = charLayer(cam, st, t, {
    pal: CAMPPAL, ambient: 0.07,
    post: (c) => {
      c.save(); c.globalCompositeOperation = 'source-atop';
      const g = c.createRadialGradient(PB.hx + 520, PB.hy - 300, 40, PB.hx + 520, PB.hy - 300, 760);
      g.addColorStop(0, rgba('#FF9A3C', 0.42 * fire)); g.addColorStop(0.5, rgba('#FF7A2C', 0.16 * fire)); g.addColorStop(1, rgba('#FF7A2C', 0));
      c.fillStyle = g; c.fillRect(-3000, -1000, 7000, 5000);
      c.restore();
    },
  });
  gctx.save(); gctx.setTransform(1, 0, 0, 1, 0, 0); gctx.globalCompositeOperation = 'destination-out';
  gctx.drawImage(layerC, 0, 0, W / 2, H / 2); gctx.restore();
  return { r, st, head: toWorld(st, r.head) };
}
// his left upper arm (screen right) from the shoulder to the 3D forearm's elbow: a short sleeve, then skin
function pbUpperArm(cam, hero, P2) {
  const shW = toWorld(hero.st, hero.r.shR), sh = toScreen(cam, shW[0], shW[1]);
  const el = P2.pa([0, -BWK.L * 0.97, 0]);
  const w = 42 * hero.st.s * cam.zoom;
  const dx = el[0] - sh[0], dy = el[1] - sh[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
  const mid = [sh[0] + dx * 0.42, sh[1] + dy * 0.42];
  actor(() => {
    line(ctx, mid[0], mid[1], el[0] - ux * w * 0.2, el[1] - uy * w * 0.2, w * 0.86, CAMPPAL.skin);
    line(ctx, sh[0], sh[1], mid[0], mid[1], w * 1.04, CAMPPAL.coat);
    line(ctx, mid[0] - ux * w * 0.1, mid[1] - uy * w * 0.1, mid[0], mid[1], w * 1.08, CAMPPAL.coatSh);
  });
}
// his right arm (screen left) up to the grip: the shoulder, an elbow on the table, the forearm rising to the back of his
// hand (screen points). gw = the grip's wrist point on screen
function pbGripArm(cam, hero, gw) {
  if (!gw) return;
  const shW = toWorld(hero.st, hero.r.shL), sh = toScreen(cam, shW[0], shW[1]);
  const el = toScreen(cam, PB.hx - 96, PB.tableY + 44);
  const w = 42 * hero.st.s * cam.zoom;
  const dx = el[0] - sh[0], dy = el[1] - sh[1];
  const mid = [sh[0] + dx * 0.45, sh[1] + dy * 0.45];
  actor(() => {
    line(ctx, mid[0], mid[1], el[0], el[1], w * 0.86, CAMPPAL.skin);
    line(ctx, sh[0], sh[1], mid[0], mid[1], w * 1.04, CAMPPAL.coat);
    line(ctx, el[0], el[1], gw[0], gw[1], w * 0.8, CAMPPAL.skin);
    circle(ctx, el[0], el[1], w * 0.45, CAMPPAL.skin);
  });
}

// ---------------------------------------------------------------- the grip: his other hand pinning three fingers flat
// The back of his right hand, its four fingers lying across the palm side of the three fingers (index side -> ring side),
// the nails at the ring finger's outer edge; the knuckles and the back of the hand on the index side, the wrist going down
// to the forearm. span: 3 (index, middle, ring) .. 2 (index, middle: the ring let go). Returns the geometry and a draw fn.
function pbGripGeo(P2, G, o = {}) {
  const span = o.span === undefined ? 3 : o.span, press = o.press || 0;
  const pt = (k, i, u) => P2.ph(fkSegPt(G, k, i, u, 'front', 1.25 + 0.15 * press));
  // the band runs along the fingers from the first bone's top half to just past the middle joint
  const a0 = { I: pt('I', 0, 0.12), M: pt('M', 0, 0.12), R: pt('R', 0, 0.12) };
  const a1 = { I: pt('I', 1, 0.3), M: pt('M', 1, 0.3), R: pt('R', 1, 0.3) };
  const mid = (A, B, u) => [lerp(A[0], B[0], u), lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)];
  const rgt = span >= 3 ? 'R' : 'M', f = clamp(span - 2);
  const R0 = mid(a0.M, a0.R, f), R1 = mid(a1.M, a1.R, f);
  const across = [R0[0] - a0.I[0], R0[1] - a0.I[1]], al = Math.hypot(across[0], across[1]) || 1;
  const ax = [across[0] / al, across[1] / al];
  const k = a0.M[2];                                     // px per cm here
  const ext = 1.05 * k, extL = 0.95 * k;
  // corners: left (index) side and right (ring or middle) side, bottom (toward the palm) and top (toward the tips)
  const LB = [a0.I[0] - ax[0] * extL, a0.I[1] - ax[1] * extL], LT = [a1.I[0] - ax[0] * extL, a1.I[1] - ax[1] * extL];
  const RB = [R0[0] + ax[0] * ext, R0[1] + ax[1] * ext], RT = [R1[0] + ax[0] * ext, R1[1] + ax[1] * ext];
  const z = Math.min(a0.I[3], a0.M[3], R0[3]) - 1.2;
  // the wrist: below and left of the band (the back of the hand runs from the band's left end down to it)
  const down = [(LB[0] - LT[0]), (LB[1] - LT[1])], dl = Math.hypot(down[0], down[1]) || 1;
  const dn = [down[0] / dl, down[1] / dl];
  const back0 = [LB[0] - ax[0] * 1.4 * k, LB[1] - ax[1] * 1.4 * k], back1 = [LT[0] - ax[0] * 1.6 * k, LT[1] - ax[1] * 1.6 * k];
  const wrist = [lerp(back0[0], back1[0], 0.5) - ax[0] * 2.4 * k + dn[0] * 4.6 * k, lerp(back0[1], back1[1], 0.5) - ax[1] * 2.4 * k + dn[1] * 4.6 * k];
  return { LB, LT, RB, RT, ax, dn, k, z, back0, back1, wrist, span };
}
function pbGripDraw(c, Gg, o = {}) {
  const { LB, LT, RB, RT, ax, k, back0, back1, wrist } = Gg;
  const skin = CAMPPAL.skin, sh = CAMPPAL.skinSh || '#C98A62', nail = '#FAD9CC', nailE = '#E7AE9B';
  // the back of the hand and the wrist (one shape), then four fingers across the band, nails at the right end
  c.save();
  // a darker rim first, so his other hand stands off the hand it holds
  c.fillStyle = sh;
  c.beginPath();
  c.moveTo(wrist[0] + ax[1] * 2.2 * k, wrist[1] - ax[0] * 2.2 * k);
  c.quadraticCurveTo(back1[0] - ax[0] * 1.0 * k, back1[1] - ax[1] * 1.0 * k, LT[0] + ax[0] * 0.6 * k, LT[1] + ax[1] * 0.6 * k);
  c.lineTo(RT[0], RT[1]); c.lineTo(RB[0], RB[1]);
  c.lineTo(LB[0] + ax[0] * 0.6 * k, LB[1] + ax[1] * 0.6 * k);
  c.quadraticCurveTo(back0[0] - ax[0] * 0.2 * k, back0[1] - ax[1] * 0.2 * k, wrist[0] - ax[1] * 2.2 * k, wrist[1] + ax[0] * 2.2 * k);
  c.closePath(); c.lineWidth = Math.max(5, k * 0.5); c.lineJoin = 'round'; c.strokeStyle = sh; c.stroke();
  c.fillStyle = skin;
  c.beginPath();
  c.moveTo(wrist[0] + ax[1] * 2.0 * k, wrist[1] - ax[0] * 2.0 * k);
  c.quadraticCurveTo(back1[0] - ax[0] * 0.8 * k, back1[1] - ax[1] * 0.8 * k, LT[0] + ax[0] * 0.6 * k, LT[1] + ax[1] * 0.6 * k);
  c.lineTo(LB[0] + ax[0] * 0.6 * k, LB[1] + ax[1] * 0.6 * k);
  c.quadraticCurveTo(back0[0], back0[1], wrist[0] - ax[1] * 2.0 * k, wrist[1] + ax[0] * 2.0 * k);
  c.closePath(); c.fill();
  // the four fingers: capsules from the knuckle line to the tips, stacked from the band's bottom to its top
  const n = 4;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, L = [lerp(LB[0], LT[0], u), lerp(LB[1], LT[1], u)], R = [lerp(RB[0], RT[0], u), lerp(RB[1], RT[1], u)];
    const th = Math.hypot(LT[0] - LB[0], LT[1] - LB[1]) / n * 0.6;
    const shorten = [0.0, 0.05, 0.02, 0.14][i];
    const Re = [lerp(R[0], L[0], shorten), lerp(R[1], L[1], shorten)];
    fkCap(c, [L[0], L[1]], [Re[0], Re[1]], th * 1.06, th * 0.98, skin);
    // the nail at the tip, and a crease at each joint (as paint)
    paint(() => {
      const nx = Re[0] - ax[0] * th * 0.75, ny = Re[1] - ax[1] * th * 0.75, an = Math.atan2(ax[1], ax[0]);
      ellipse(c, nx, ny, th * 0.62, th * 0.5, nailE, an); ellipse(c, nx, ny, th * 0.5, th * 0.4, nail, an);
      for (const v of [0.36, 0.68]) {
        const q = [lerp(L[0], Re[0], v), lerp(L[1], Re[1], v)];
        line(c, q[0] - ax[1] * th * 0.5 + ax[0] * 2, q[1] + ax[0] * th * 0.5 + ax[1] * 2, q[0] - ax[1] * th * 0.1, q[1] + ax[0] * th * 0.1, Math.max(1.5, k * 0.07), 'rgba(160,86,62,0.55)');
      }
    });
  }
  // the gaps between his fingers and the knuckle bumps
  paint(() => {
    for (let i = 1; i < n; i++) {
      const u = i / n, L = [lerp(LB[0], LT[0], u), lerp(LB[1], LT[1], u)], R = [lerp(RB[0], RT[0], u), lerp(RB[1], RT[1], u)];
      line(c, L[0] + ax[0] * k * 0.4, L[1] + ax[1] * k * 0.4, lerp(L[0], R[0], 0.9), lerp(L[1], R[1], 0.9), Math.max(1.5, k * 0.1), rgba(sh, 0.75));
    }
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, L = [lerp(LB[0], LT[0], u), lerp(LB[1], LT[1], u)];
      ellipse(c, L[0] + ax[0] * k * 0.2, L[1] + ax[1] * k * 0.2, k * 0.42, k * 0.3, 'rgba(255,226,206,0.45)');
    }
  });
  c.restore();
  if (o.pressK > 0.01) {          // a squeeze: little press marks at the band's edges
    paint(() => {
      for (const s of [-1, 1]) {
        const q = s < 0 ? [lerp(LB[0], LT[0], 0.5), lerp(LB[1], LT[1], 0.5)] : [lerp(RB[0], RT[0], 0.5), lerp(RB[1], RT[1], 0.5)];
        for (let i = 0; i < 3; i++) {
          const a = Math.atan2(ax[1], ax[0]) + (s < 0 ? Math.PI : 0) + (i - 1) * 0.5, r0 = k * 1.4, r1 = k * (2.2 + 0.4 * o.pressK);
          line(c, q[0] + Math.cos(a) * r0, q[1] + Math.sin(a) * r0, q[0] + Math.cos(a) * r1, q[1] + Math.sin(a) * r1, Math.max(2, k * 0.14), rgba('#FFFFFF', 0.8 * o.pressK));
        }
      }
    });
  }
}
// the grip as an item for fkDraw's depth sort (it lies in front of the three fingers it pins)
function pbGripItem(c, P2, G, o = {}) {
  const Gg = pbGripGeo(P2, G, o);
  return { geo: Gg, item: { z: Gg.z, fn: () => pbGripDraw(c, Gg, o) } };
}

// ---------------------------------------------------------------- the ropes (the finger-bending cords)
// hand-frame points on the palm side; the deep rope's trunk comes up the forearm from the charioteer's bar
const PB_SPLIT = [-0.15, 2.7, 1.3];
function pbDeepPts(P2, G, k, start) {
  const F = FK_F[k];
  const hand = [PB_SPLIT, [F.x * 0.55, 4.7, 1.25], [F.x * 0.88, 6.9, 1.05], [F.x, F.y - 0.2, 0.92]];
  for (const [i, u] of [[0, 0.2], [0, 0.65], [1, 0.12], [1, 0.62], [2, 0.18], [2, 0.72]]) hand.push(fkSegPt(G, k, i, u, 'front', 0.5));
  return hand.map((p) => { const q = P2.ph(p); return [q[0], q[1]]; });
}
function pbTrunkPts(P2, start) {
  const a = P2.pa([0, -2.4, 1.15]), w = P2.ph([-0.1, 0.9, 1.3]), s2 = P2.ph(PB_SPLIT);
  return [start, [a[0], a[1]], [w[0], w[1]], [s2[0], s2[1]]];
}
function pbSparePts(P2, G, k, o) {
  const F = FK_F[k];
  const wr = (kk) => [FK_F[kk].x * 0.36, 1.1, 1.75];
  let w = wr(k);
  if (k === 'L' && (o.tie || 0) > 0.001) { const r = wr('R'), u = E.inOutCubic(clamp(o.tie)); w = [lerp(w[0], r[0] - 0.25, u), lerp(w[1], r[1] - 0.1, u), lerp(w[2], r[2] + 0.1, u)]; }
  const arm = [P2.pa([F.x * 0.3, -8.8, 1.7]), P2.pa([F.x * 0.32, -2.2, 1.75])];
  const hand = [w, [F.x * 0.62, 4.2, 1.7], [F.x * 0.93, 7.0, 1.5], [F.x, F.y + 0.1, 1.35],
    fkSegPt(G, k, 0, 0.3, 'front', 0.95), fkSegPt(G, k, 0, 0.78, 'front', 0.95), fkSegPt(G, k, 1, 0.32, 'front', 0.8)];
  return arm.map((q) => [q[0], q[1]]).concat(hand.map((p) => { const q = P2.ph(p); return [q[0], q[1]]; }));
}
// a rope along screen points: dark outline, colour, a highlight; drawn growing from its start (k 0..1)
function pbRope(c, g, P, w, col, dk, hot, k = 1, glow = 0) {
  if (k <= 0.01 || P.length < 2) return null;
  const acc = polyLen(P), L = acc[acc.length - 1] * clamp(k), Q = [];
  for (let i = 0; i < P.length; i++) { if (acc[i] <= L) Q.push(P[i]); else { Q.push(polyAt(P, acc, L)); break; } }
  poly(c, Q, w * 1.65, rgba(dk, 0.9));
  poly(c, Q, w, mixH(col, hot, clamp(glow)));
  poly(c, Q.map((q) => [q[0] - w * 0.18, q[1] - w * 0.18]), w * 0.28, rgba('#FFFFFF', 0.4));
  if (glow > 0.01) poly(g, Q, w * 2.4, rgba(hot, 0.3 * glow));
  return Q;
}
// o: {deep 0..1 (drawn), spare 0..1, start [x, y] (the trunk's start on screen: the charioteer's fists), pull 0..1 (taut:
// the deep rope glows), sparePull {I, M, R, L}, tie 0..1, miss 0..1, pinHi 0..1 (the pinky's spare rope lights up),
// t, hidden: {I, M, R} (branches under the grip: drawn, the grip covers them)}
function pbRopes(c, g, P2, G, o = {}) {
  const out = { split: null, knot: null, pinkyMid: null, fray: null, s: 1 };
  const k = P2.ph([0, 4, 1])[2];
  out.s = k;
  paint(() => {
    // the deep rope: the trunk, then four branches
    const dk = clamp(o.deep || 0);
    if (dk > 0.01) {
      const start = o.start || (() => { const q = P2.pa([0, -9.6, 1.0]); return [q[0], q[1]]; })();
      const T = pbTrunkPts(P2, start), wT = Math.max(7, k * 0.62), wB = Math.max(5, k * 0.4);
      const kT = clamp(dk * 2), kB = clamp(dk * 2 - 1);
      pbRope(c, g, T, wT, PBC.deep, PBC.deepDk, PBC.deepHot, kT, o.pull || 0);
      if (kB > 0.01) for (const kk of FK_ORD) pbRope(c, g, pbDeepPts(P2, G, kk), wB, PBC.deep, PBC.deepDk, PBC.deepHot, kB, o.pull || 0);
      const s2 = P2.ph(PB_SPLIT);
      out.split = [s2[0], s2[1]];
      if (kB > 0.2) { circle(c, s2[0], s2[1], wT * 0.95, PBC.deepDk); circle(c, s2[0], s2[1], wT * 0.7, mixH(PBC.deep, PBC.deepHot, clamp(o.pull || 0))); }
    }
    // the spare ropes: one each, to the middle bone
    const sk = clamp(o.spare || 0);
    if (sk > 0.01) {
      const w = Math.max(4, k * 0.3);
      for (const kk of FK_ORD) {
        let P = pbSparePts(P2, G, kk, o);
        let a = 1;
        if (kk === 'L') {
          const miss = clamp(o.miss || 0);
          if (miss > 0.001) {
            // frayed off: the rope shortens toward the finger, from the wrist end, and fades; a frayed end
            const keep = 1 - E.inOutCubic(miss);
            const acc = polyLen(P), L = acc[acc.length - 1], cut = L * (1 - lerp(0.42, 0, 1 - keep));
            const Q = [];
            for (let i = P.length - 1; i >= 0; i--) { if (L - acc[i] <= L - cut + 1e-6 || i === P.length - 1) Q.unshift(P[i]); else { Q.unshift(polyAt(P, acc, cut)); break; } }
            P = Q;
            a = 1 - clamp((miss - 0.55) / 0.45);
            out.fray = P[0];
          }
        }
        const hi = kk === 'L' ? clamp(o.pinHi || 0) : 0;
        const pull = o.sparePull ? clamp(o.sparePull[kk] || 0) : 0;
        c.save(); c.globalAlpha = a;
        const Q = pbRope(c, g, P, w * (1 + 0.35 * hi), PBC.spare, PBC.spareDk, PBC.spareHot, sk, Math.max(hi, pull));
        c.restore();
        if (Q && sk > 0.97 && a > 0.05) { const e = Q[Q.length - 1]; circle(c, e[0], e[1], w * 0.95, rgba(PBC.spareDk, a)); circle(c, e[0], e[1], w * 0.62, rgba(mixH(PBC.spare, PBC.spareHot, hi), a)); }
        if (kk === 'L' && Q) out.pinkyMid = Q[Math.min(Q.length - 1, 6)];
        // the frayed end: a little brush of fibres
        if (kk === 'L' && out.fray && a > 0.05) {
          const f = out.fray;
          for (let i = 0; i < 6; i++) { const an = -Math.PI / 2 + (i - 2.5) * 0.35 + 0.15 * Math.sin((o.t || 0) * 9 + i); line(c, f[0], f[1], f[0] + Math.cos(an) * w * 2.2, f[1] + Math.sin(an) * w * 2.2 + w, Math.max(1.5, w * 0.22), rgba(PBC.spare, a)); }
        }
      }
      // the gold knot that ties the pinky's spare rope to the ring finger's (at the wrist)
      const tk = clamp(o.tie || 0) * sk;
      if (tk > 0.05) {
        const r = P2.ph([FK_F.R.x * 0.36 - 0.12, 1.1, 1.85]), s = k * 0.85, pop = E.outBack(clamp(tk), 2.2);
        out.knot = [r[0], r[1]];
        actor(() => {
          c.save(); c.translate(r[0], r[1]); c.rotate(0.1); c.scale(pop, pop);
          rrect(c, -s * 1.15, -s * 0.62, s * 2.3, s * 1.24, s * 0.5); c.fillStyle = PBC.goldDk; c.fill();
          rrect(c, -s * 1.0, -s * 0.5, s * 2.0, s * 1.0, s * 0.42); c.fillStyle = mixH(PBC.gold, '#FFE58A', clamp(o.knotGlow || 0)); c.fill();
          line(c, -s * 0.5, -s * 0.38, -s * 0.5, s * 0.38, Math.max(2, s * 0.14), '#B57A12'); line(c, s * 0.42, -s * 0.38, s * 0.42, s * 0.38, Math.max(2, s * 0.14), '#B57A12');
          c.restore();
        });
        softDot(g, r[0], r[1], s * 3.4, '#FFD45C', 0.4 * tk);
      }
    }
  });
  return out;
}

// ---------------------------------------------------------------- the raccoon (front view), arms for this Short
// Units: its seat at (0, 0), about 290 tall. o: {t, mood: calm|smirk|laugh|shock|deadpan|focus|curious|proud, look [x, y],
// headRot, blink, arms: 'rest' | 'test' | 'violin' | 'shrug' | 'bow', up: -1 | 1 (the side of the paw held up in the test:
// -1 its right paw, screen left), curl 0..1 (its pinky curls), stuck 0..1 (its pinky shakes, straight), testK 0..1 (paws up),
// bow (the violin bow's travel, -1..1), trill 0..1 (fingers flutter on the neck), shrug 0..1, bowK 0..1 (it bows, head down)}
function pbRacPaw(c, x, y, s, ang, o) {
  // a paw held up, palm to us: four fingers up and a thumb on the inner side (`side` -1 or 1: which side the pinky is on)
  const sd = o.side || 1, cu = clamp(o.curl || 0), st = clamp(o.stuck || 0), t = o.t || 0;
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  // the fingers: index (inner) .. pinky (outer)
  const F = [[-13, 25], [-4.4, 28], [4.4, 26], [13, 20]];
  F.forEach(([fx, L], i) => {
    const X = fx * sd, pinky = i === 3;
    if (!pinky) {
      rrect(c, X - 4.6, -18 - L, 9.2, L + 8, 4.6); c.fillStyle = '#1D1E26'; c.fill();
      rrect(c, X - 3.7, -17 - L, 7.4, L + 6, 3.7); c.fillStyle = PBR.toe; c.fill();
      circle(c, X, -14 - L, 3.0, PBR.toeHi);
      return;
    }
    // the pinky: two bones; the outer one folds toward us (drawn as it swings down over the first)
    const L1 = L * 0.52, L2 = L * 0.5;
    const shake = st * 1.6 * Math.sin(t * 46), tilt = 0.18 * st * sd;
    c.save(); c.translate(X, -16); c.rotate(tilt + shake * 0.02);
    rrect(c, -4.4, -L1 - 2, 8.8, L1 + 6, 4.4); c.fillStyle = '#1D1E26'; c.fill();
    rrect(c, -3.6, -L1 - 1, 7.2, L1 + 4, 3.6); c.fillStyle = PBR.toe; c.fill();
    c.translate(0, -L1);
    const a = lerp(0, Math.PI * 0.92, E.inOutSine(cu)) * -sd;            // the end bone swings over toward the palm
    c.rotate(a);
    const Lv = L2 * (1 - 0.25 * Math.sin(Math.PI * cu));
    rrect(c, -4.0, -Lv - 2, 8.0, Lv + 4, 4.0); c.fillStyle = '#1D1E26'; c.fill();
    rrect(c, -3.3, -Lv - 1, 6.6, Lv + 2.5, 3.3); c.fillStyle = PBR.toe; c.fill();
    circle(c, 0, -Lv + 1, 2.8, PBR.toeHi);
    c.restore();
    if (st > 0.05) {   // shake marks round the stuck pinky
      for (const q of [-1, 1]) { c.beginPath(); c.arc(X, -16 - L1, 13 + 2 * Math.sin(t * 30), q > 0 ? -0.6 : Math.PI - 0.6, q > 0 ? 0.6 : Math.PI + 0.6); c.lineWidth = 2.2; c.strokeStyle = rgba('#FFFFFF', 0.8 * st); c.stroke(); }
    }
  });
  // the palm and the thumb (inner side)
  ellipse(c, 0, -6, 21, 19, '#1D1E26'); ellipse(c, 0, -7, 19, 17, PBR.toe);
  ellipse(c, 0, -4, 9, 7, PBR.toeHi);
  c.save(); c.translate(-17 * sd, -2); c.rotate(-0.7 * sd);
  rrect(c, -4.4, -18, 8.8, 20, 4.4); c.fillStyle = '#1D1E26'; c.fill(); rrect(c, -3.6, -17, 7.2, 18, 3.6); c.fillStyle = PBR.toe; c.fill();
  c.restore();
  c.restore();
}
function pbRaccoon(c, o = {}) {
  const t = o.t || 0, mood = o.mood || 'calm', lk = o.look || [0, 0], arms = o.arms || 'rest';
  c.save();
  // the tail, behind, curling up on its left (screen right)
  const sw = 0.12 * Math.sin(t * loopW(2.3));
  c.save(); c.translate(52, -40); c.rotate(-0.4 + sw);
  const tailPts = [];
  for (let i = 0; i <= 12; i++) { const u = i / 12; tailPts.push([u * 150, -Math.sin(u * 2.4) * 70 - u * 40]); }
  for (let i = 0; i < tailPts.length; i++) { const u = i / 12, [x, y] = tailPts[i], r = 30 - 6 * Math.abs(u - 0.45) * 2; circle(c, x, y, r + 2, PBR.furSh); }
  for (let i = 0; i < tailPts.length; i++) { const u = i / 12, [x, y] = tailPts[i], r = 30 - 6 * Math.abs(u - 0.45) * 2; circle(c, x, y, r, (Math.floor(u * 6.5) % 2) ? PBR.ring : PBR.fur); }
  c.restore();
  // pinky-thumb (7 Dec 2026): the coat bristles behind the body
  if (o.puff) ptRacPuff(c, o.puff, t);
  // the body, its feet
  const bow = clamp(o.bowK || 0);
  c.save(); c.translate(0, -10); c.rotate(-0.0); c.translate(0, 10);
  ellipse(c, 0, -92, 82, 98, PBR.furSh);
  ellipse(c, 0, -94, 78, 94, PBR.fur);
  ellipse(c, 0, -72, 50, 64, PBR.belly);
  ellipse(c, -40, -6, 26, 14, PBR.paw); ellipse(c, 40, -6, 26, 14, PBR.paw);
  c.restore();
  if (o.coat) pbCoat(c, o);                 // thumb-pinky-twist (21 Dec 2026): the hand doctor's white coat
  // the arms
  const shoulder = (sd) => [sd * 56, -138];
  const arm = (sd, hand, w0 = 34) => {
    const s0 = shoulder(sd), mx = (s0[0] + hand[0]) / 2 + sd * 18, my = (s0[1] + hand[1]) / 2 + 14;
    c.lineCap = 'round';
    c.strokeStyle = o.coat ? '#C3C7D4' : PBR.furSh; c.lineWidth = w0; c.beginPath(); c.moveTo(s0[0], s0[1]); c.quadraticCurveTo(mx, my, hand[0], hand[1]); c.stroke();
    c.strokeStyle = o.coat ? '#F4F5FA' : PBR.fur; c.lineWidth = w0 - 5; c.beginPath(); c.moveTo(s0[0], s0[1]); c.quadraticCurveTo(mx, my, hand[0], hand[1]); c.stroke();
    const dx = hand[0] - mx, dy = hand[1] - my, L = Math.hypot(dx, dy) || 1;
    line(c, hand[0] - dx / L * 24, hand[1] - dy / L * 24, hand[0], hand[1], 24, PBR.paw);
    return [dx / L, dy / L];
  };
  const restPaw = (sd) => { const h = [sd * 46, -44]; arm(sd, h); circle(c, h[0], h[1], 17, PBR.paw); for (const k of [-1.5, -0.5, 0.5, 1.5]) circle(c, h[0] + k * 7, h[1] + 12, 5.5, PBR.pawHi); };
  const res = {};
  if (arms === 'rest') { restPaw(-1); restPaw(1); }
  else if (arms === 'test') {
    // one paw up beside its head, palm to us; the other paw crosses over and pins three fingers (the pinky free)
    const up = o.up || -1, tk = E.outBack(clamp(o.testK === undefined ? 1 : o.testK), 1.8);
    const P = [lerp(up * 46, up * 104, tk), lerp(-44, -228, tk)];
    arm(up, [P[0], P[1] + 26]);
    pbRacPaw(c, P[0], P[1] + 14, 2.0, -0.08 * up, { side: up, curl: o.curl, stuck: o.stuck, t });
    // the pinning paw: from the other shoulder across the belly to the three fingers (a dark band over them)
    const other = -up, hand = [lerp(other * 46, P[0] - up * 6, tk), lerp(-44, P[1] - 22, tk)];
    arm(other, hand, 32);
    c.save(); c.translate(P[0] - up * 6, P[1] - 30); c.rotate(-0.08 * up); c.scale(1.25 * -up, 1.25);
    rrect(c, -34, -13, 50, 26, 13); c.fillStyle = '#1D1E26'; c.fill(); rrect(c, -32, -11, 46, 22, 11); c.fillStyle = PBR.paw; c.fill();
    for (let i = 0; i < 3; i++) line(c, -26 + i * 12, -8, -26 + i * 12, 8, 2, PBR.pawHi);
    c.restore();
    res.pinky = [P[0] + up * 13 * 2.0, P[1] - 36];
  } else if (arms === 'six') {
    // pinky-thumb (7 Dec 2026): one paw up beside its head, palm to us, its pinky folding onto its thumb; the other paw rests
    const up = o.up || -1, tk = E.outBack(clamp(o.testK === undefined ? 1 : o.testK), 1.8);
    const P = [lerp(up * 46, up * 104, tk), lerp(-44, -228, tk)];
    arm(up, [P[0], P[1] + 26]);
    ptRacPawSix(c, P[0], P[1] + 14, 2.5, -0.08 * up, { side: up, touch: o.touch, ringBow: o.ringBow, crinkle: o.crinkle, band: o.band, t });
    restPaw(-up);
    res.pinky = [P[0] + up * 6, P[1] - 4];
    res.ring = [P[0] + up * 11, P[1] + 14 - 62];
    res.paw = [P[0], P[1] - 20];
  } else if (arms === 'violin') {
    // a tiny violin under its chin (screen left), its left paw on the neck, the bow in its right paw
    const vx = -34, vy = -176;
    arm(-1, [-112, -232]);
    c.save(); c.translate(vx, vy); c.rotate(-0.95); s7Violin(c, 0, 0, 0.9); c.restore();
    // the fingering paw on the neck (it flutters in a trill)
    const tr = clamp(o.trill || 0);
    c.save(); c.translate(-112, -232); c.rotate(-0.4);
    ellipse(c, 0, 0, 17, 15, PBR.paw);
    for (let i = 0; i < 4; i++) { const lift = tr * (0.5 + 0.5 * Math.sin(t * 38 + i * 1.7)) * 9; rrect(c, -14 + i * 8, -12 - lift, 6, 12, 3); c.fillStyle = PBR.paw; c.fill(); }
    c.restore();
    // the bow arm
    const bv = o.bow || 0, hb = [lerp(70, 40, 0.5 + 0.5 * bv), lerp(-118, -150, 0.5 + 0.5 * bv)];
    arm(1, hb);
    circle(c, hb[0], hb[1], 15, PBR.paw);
    line(c, hb[0] + 18, hb[1] + 8, hb[0] - 170, hb[1] - 112, 5, '#4A2410');
    line(c, hb[0] + 16, hb[1] + 12, hb[0] - 168, hb[1] - 106, 2, '#F4EFE2');
    res.violin = [vx, vy];
  } else if (arms === 'card' || arms === 'peek') {
    // wrist-bend (5 Dec 2026): both arms up, to a score card over its head ('card') or over its eyes ('peek'); the card
    // and the paws are drawn after the head (below)
    const k = E.outBack(clamp(o.cardK === undefined ? 1 : o.cardK), 1.7);
    if (arms === 'card') {
      const cy = o.cardY !== undefined ? o.cardY : o.cardLow ? lerp(-60, -136, k) : lerp(-150, -392, k);   // cardY: thumb-pinky-twist
      res.cardY = cy;
      arm(-1, [lerp(-46, -66, k), cy + 50]); arm(1, [lerp(46, 66, k), cy + 50]);
    } else {
      const pk = clamp(o.peek || 0);
      arm(-1, [-38, -226 + 16 * pk]); arm(1, [38, -226 + 26 * pk]);
    }
  } else if (arms === 'shrug' || arms === 'bow') {
    const k = clamp(arms === 'shrug' ? (o.shrug || 0) : 0);
    for (const sd of [-1, 1]) {
      const h = [lerp(sd * 46, sd * 128, k), lerp(-44, -150, k)];
      arm(sd, h); circle(c, h[0], h[1], 17, PBR.paw);
      for (const kk of [-1.5, -0.5, 0.5, 1.5]) circle(c, h[0] + kk * 7, h[1] - 12 * k + 12 * (1 - k), 5.5, PBR.pawHi);
    }
  }
  // the head (a bow dips it)
  c.save(); c.translate(0, -214 + 40 * bow); c.rotate((o.headRot || 0) + 0.25 * bow);
  for (const sd of [-1, 1]) {
    c.beginPath(); c.moveTo(sd * 30, -50); c.quadraticCurveTo(sd * 52, -104, sd * 76, -78); c.quadraticCurveTo(sd * 80, -50, sd * 66, -30); c.closePath();
    c.fillStyle = PBR.mask; c.fill();
    c.beginPath(); c.moveTo(sd * 40, -50); c.quadraticCurveTo(sd * 55, -86, sd * 68, -72); c.quadraticCurveTo(sd * 70, -52, sd * 60, -40); c.closePath();
    c.fillStyle = PBR.earIn; c.fill();
  }
  ellipse(c, 0, 0, 92, 70, PBR.furSh);
  ellipse(c, 0, -2, 88, 66, PBR.fur);
  for (const sd of [-1, 1]) {
    c.beginPath(); c.moveTo(sd * 60, -20); c.lineTo(sd * 104, 10); c.lineTo(sd * 76, 18); c.lineTo(sd * 98, 34); c.lineTo(sd * 56, 40); c.closePath(); c.fillStyle = PBR.white; c.fill();
  }
  paint(() => {
    ellipse(c, 0, -30, 66, 22, PBR.white);
    c.beginPath(); c.moveTo(-84, -4); c.quadraticCurveTo(-60, -30, -26, -18); c.quadraticCurveTo(0, -8, 26, -18); c.quadraticCurveTo(60, -30, 84, -4);
    c.quadraticCurveTo(62, 26, 30, 18); c.quadraticCurveTo(0, 8, -30, 18); c.quadraticCurveTo(-62, 26, -84, -4); c.closePath();
    c.fillStyle = PBR.mask; c.fill();
    ellipse(c, 0, 26, 40, 30, PBR.white);
    const lx = clamp(lk[0], -1, 1), ly = clamp(lk[1], -1, 1);
    const shut = mood === 'laugh' || mood === 'proud' || (o.blink || 0) > 0.5;
    for (const sd of [-1, 1]) {
      const ex = sd * 36, ey = -4;
      if (shut) { c.beginPath(); c.arc(ex, ey + 4, 11, Math.PI * 1.15, Math.PI * 1.85); c.lineWidth = 4.5; c.strokeStyle = PBR.white; c.lineCap = 'round'; c.stroke(); continue; }
      const big = mood === 'shock' ? 1.3 : mood === 'curious' ? 1.12 : 1;
      ellipse(c, ex, ey, 15 * big, 15 * big, PBR.white);
      circle(c, ex + lx * 5, ey + ly * 5, (mood === 'shock' ? 5.5 : 8.5), '#15131C');
      circle(c, ex + lx * 5 - 2.5, ey + ly * 5 - 3, 2.6, '#FFFFFF');
      const lid = mood === 'deadpan' ? 0.55 : mood === 'smirk' ? 0.38 : mood === 'focus' ? 0.45 : 0;
      if (lid > 0) { c.beginPath(); c.rect(ex - 17 * big, ey - 17 * big, 34 * big, 34 * big * lid); c.fillStyle = PBR.mask; c.fill(); }
    }
    c.beginPath(); c.moveTo(-11, 14); c.quadraticCurveTo(0, 8, 11, 14); c.quadraticCurveTo(8, 26, 0, 27); c.quadraticCurveTo(-8, 26, -11, 14); c.closePath(); c.fillStyle = PBR.nose; c.fill();
    circle(c, -3, 15, 2.4, 'rgba(255,255,255,0.7)');
    c.lineCap = 'round'; c.strokeStyle = PBR.mouth; c.lineWidth = 3;
    if (mood === 'laugh') { ellipse(c, 0, 40, 15, 12, PBR.mouth); ellipse(c, 0, 45, 9, 5, PBR.tongue); }
    else if (mood === 'shock') { ellipse(c, 0, 46, 11, 16, PBR.mouth); }
    else if (mood === 'smirk' || mood === 'proud') { c.beginPath(); c.moveTo(-12, 36); c.quadraticCurveTo(2, 42, 16, 30); c.stroke(); }
    else if (mood === 'focus') { c.beginPath(); c.moveTo(-10, 37); c.lineTo(10, 37); c.stroke(); ellipse(c, 7, 41, 5, 4, PBR.tongue); }
    else if (mood === 'deadpan') { c.beginPath(); c.moveTo(-11, 38); c.lineTo(11, 38); c.stroke(); }
    else { c.beginPath(); c.moveTo(0, 27); c.lineTo(0, 33); c.moveTo(-10, 36); c.quadraticCurveTo(0, 41, 10, 36); c.stroke(); }
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 1.6;
    for (const sd of [-1, 1]) for (const k of [-1, 0, 1]) { c.beginPath(); c.moveTo(sd * 22, 28 + k * 4); c.lineTo(sd * 58, 22 + k * 10); c.stroke(); }
    if (mood === 'shock') for (const sd of [-1, 1]) { ellipse(c, sd * 60, -36, 4, 7, rgba('#9FE8FF', 0.9)); }
  });
  if (o.mirror || o.marsh || o.bump || o.dazed) pbDoctorHead(c, o, t);
  c.restore();
  // wrist-bend: the score card over its head, held at its lower corners; or both paws over its eyes (one lifts to peek)
  if (arms === 'card' && res.cardY !== undefined) {
    const cy = res.cardY + 40 * bow;
    c.save(); c.translate(0, cy); c.rotate(o.cardRot || 0);
    rrect(c, -92, -74, 184, 148, 14); c.fillStyle = '#1C1C26'; c.fill();
    rrect(c, -85, -67, 170, 134, 11); c.fillStyle = '#FFFFFF'; c.fill();
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = o.cardCol || '#1C1C26';
    const txt = String(o.card === undefined ? '' : o.card), outOf = /^[0-9]+$/.test(txt);
    c.font = `900 ${outOf ? 96 : 110}px Montserrat`; c.fillText(txt, 0, outOf ? -6 : 6);
    if (outOf) { c.font = '900 34px Montserrat'; c.fillStyle = '#6A6A78'; c.fillText('/ 10', 0, 46); }
    c.restore();
    for (const sd of [-1, 1]) { circle(c, sd * 70, cy + 54, 19, PBR.paw); for (const kk of [-1, 0, 1]) circle(c, sd * 70 + kk * 8, cy + 40, 6, PBR.pawHi); }
  } else if (arms === 'peek') {
    const pk = clamp(o.peek || 0);
    for (const sd of [-1, 1]) {
      const y = -218 + (sd > 0 ? 30 * pk : 0) + 40 * bow;
      ellipse(c, sd * 36, y, 33, 27, '#1D1E26'); ellipse(c, sd * 36, y, 30, 24, PBR.toe);
      for (const kk of [-1.5, -0.5, 0.5, 1.5]) { circle(c, sd * 36 + kk * 12, y - 19, 9, '#1D1E26'); circle(c, sd * 36 + kk * 12, y - 19, 7.5, PBR.toeHi); }
    }
  }
  c.restore();
  return res;
}
// the raccoon at (x, y) in the current world camera, scale s, as an actor (rim light, shadows); returns its pinky (world)
function pbRaccoonAt(x, y, s, o) {
  let res = {};
  actor(() => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); res = pbRaccoon(ctx, o) || {}; ctx.restore(); });
  if (res.pinky) res.pinkyW = [x + res.pinky[0] * s, y + res.pinky[1] * s];
  return res;
}

// ---------------------------------------------------------------- small things (screen space)
// a music note (♪) that floats up and fades: u 0..1 its life
function pbNote(x, y, s, u, col = '#FFE27A') {
  if (u <= 0 || u >= 1) return;
  const a = Math.sin(Math.PI * u), yy = y - 120 * u, xx = x + 18 * Math.sin(u * 7);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(xx, yy); ctx.rotate(-0.15 + 0.3 * Math.sin(u * 5)); ctx.scale(s, s);
  ctx.globalAlpha = a;
  ellipse(ctx, 0, 0, 13, 10, col, -0.4);
  ctx.fillStyle = col; ctx.fillRect(9, -46, 5, 46);
  ctx.beginPath(); ctx.moveTo(14, -46); ctx.quadraticCurveTo(34, -36, 30, -14); ctx.quadraticCurveTo(26, -30, 14, -32); ctx.closePath(); ctx.fill();
  ctx.restore();
  softDot(gctx, xx, yy - 10, 36 * s, col, 0.45 * a);
}
// a four-point sparkle
function pbSparkle(x, y, r, a, col = '#FFF6C8') {
  if (a <= 0.01) return;
  paint(() => {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(x, y); ctx.fillStyle = rgba(col, a);
    ctx.beginPath(); ctx.moveTo(0, -r); ctx.quadraticCurveTo(0, 0, r, 0); ctx.quadraticCurveTo(0, 0, 0, r); ctx.quadraticCurveTo(0, 0, -r, 0); ctx.quadraticCurveTo(0, 0, 0, -r); ctx.fill();
    ctx.restore();
  });
  softDot(gctx, x, y, r * 1.6, col, 0.5 * a);
}
// ninety violins in rows (10 x 9) in a box; `lit` how many have lit up (0..90, fractional for the newest), grey: the last
// two (they never light), k: the grid's own appearance
function pbGrid(t, lit, k, o = {}) {
  if (k <= 0.01) return;
  const x0 = o.x0 || 150, y0 = o.y0 || 470, cw = o.cw || 78, ch = o.ch || 70, s = o.s || 0.42;
  const cols = o.cols || 10;
  for (let i = 0; i < 90; i++) {
    const r = Math.floor(i / cols), cI = i % cols, x = x0 + cI * cw + cw / 2, y = y0 + r * ch + ch / 2;
    const app = clamp(k * 12 - (r * cols + cI) * 0.12);
    if (app <= 0.01) continue;
    const L = clamp(lit - i), grey = i >= 88;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = app;
    ctx.translate(x, y); ctx.scale(E.outBack(app, 2), E.outBack(app, 2));
    if (grey) { ctx.filter = 'grayscale(1) brightness(0.55)'; }
    s7Violin(ctx, 0, 0, s * (1 + 0.25 * popK(lit - i, 0, 0.6, 0.15, 0.4)), -0.5);
    ctx.filter = 'none';
    ctx.restore();
    if (L > 0.01 && !grey) softDot(gctx, x, y, 30, '#FFD45C', 0.55 * L);
  }
}

// thumb-pinky-twist (21 Dec 2026): the raccoon as the hand doctor. The white coat over its body (its belly shows in the V)
function pbCoat(c, o) {
  c.save();
  c.beginPath(); c.ellipse(0, -94, 80, 96, 0, 0, 7); c.clip();
  c.fillStyle = '#F4F5FA'; c.fillRect(-90, -200, 180, 210);
  c.fillStyle = 'rgba(120,126,150,0.22)'; c.fillRect(-90, -200, 20, 210); c.fillRect(70, -200, 20, 210);
  c.beginPath(); c.moveTo(-28, -192); c.lineTo(0, -100); c.lineTo(28, -192); c.closePath(); c.fillStyle = PBR.belly; c.fill();
  for (const sd of [-1, 1]) {
    c.beginPath(); c.moveTo(sd * 28, -192); c.lineTo(sd * 48, -152); c.lineTo(sd * 16, -130); c.lineTo(0, -100); c.closePath(); c.fillStyle = '#E1E3EE'; c.fill();
    c.beginPath(); c.moveTo(sd * 28, -192); c.lineTo(sd * 48, -152); c.lineTo(sd * 16, -130); c.lineWidth = 2.5; c.strokeStyle = '#C3C7D4'; c.stroke();
  }
  line(c, 0, -100, 0, 6, 2.5, '#C3C7D4');
  for (const y of [-76, -46, -16]) circle(c, 7, y, 4.2, '#B5B9C6');
  rrect(c, -60, -104, 32, 26, 4); c.fillStyle = '#E1E3EE'; c.fill(); line(c, -60, -104, -28, -104, 2.5, '#C3C7D4');
  line(c, -50, -122, -50, -100, 5, '#2F7FD8'); circle(c, -50, -122, 3.2, '#1E5FB0');
  c.restore();
}
// on its head: a band with the round head mirror on its forehead, the marshmallow stuck to the mirror (marsh 0..1: it
// lands), a bump where it hit (bump 0..1), stars going round (dazed 0..1). Head units (its head's middle at 0, 0)
function pbDoctorHead(c, o, t) {
  c.save();
  if (o.mirror) {
    c.beginPath(); c.moveTo(-90, -10); c.quadraticCurveTo(0, -78, 90, -10); c.lineWidth = 11; c.strokeStyle = '#2B2D38'; c.stroke();
    c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,0.25)'; c.beginPath(); c.moveTo(-84, -16); c.quadraticCurveTo(0, -80, 84, -16); c.stroke();
    c.save(); c.translate(-22, -58); c.rotate(-0.28);
    ellipse(c, 0, 0, 31, 27, '#3A3D4C'); ellipse(c, 0, 0, 27, 23, '#DDE4F2');
    ellipse(c, -8, -7, 11, 6, 'rgba(255,255,255,0.95)', -0.5); ellipse(c, 0, 0, 6, 5, '#3A3D4C');
    c.restore();
  }
  if (o.bump > 0.01) { const b = E.outBack(clamp(o.bump), 2.4); ellipse(c, 30, -60, 16 * b, 12 * b, '#F08AA0'); ellipse(c, 26, -65, 5 * b, 3.5 * b, 'rgba(255,255,255,0.8)'); }
  if (o.marsh > 0.01) {
    const k = E.outBack(clamp(o.marsh), 2.2), sq = 0.25 * (1 - clamp(o.marsh * 2 - 1));
    c.save(); c.translate(-20, -84 + 12 * (1 - k)); c.rotate(-0.42); c.scale(k * (1 + sq), k * (1 - sq));
    rrect(c, -22, -26, 44, 50, 13); c.fillStyle = '#E6DDCB'; c.fill(); rrect(c, -20, -26, 40, 47, 12); c.fillStyle = '#FFFDF7'; c.fill();
    ellipse(c, 0, -20, 19, 7, '#FFFFFF'); ellipse(c, -9, -2, 4, 11, 'rgba(255,255,255,0.9)');
    c.restore();
  }
  if (o.dazed > 0.01) {
    for (let i = 0; i < 3; i++) {
      const a = t * 5 + (i * Math.PI * 2) / 3, x = Math.cos(a) * 70, y = -104 + Math.sin(a) * 16;
      c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha = clamp(o.dazed);
      c.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 5 : 12, aa = (j * Math.PI) / 5; c.lineTo(Math.cos(aa) * r, Math.sin(aa) * r); } c.closePath();
      c.fillStyle = '#FFE27A'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#5A3608'; c.stroke();
      c.restore();
    }
  }
  c.restore();
}
