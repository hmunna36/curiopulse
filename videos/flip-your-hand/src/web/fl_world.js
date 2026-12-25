// fl_world.js — a researcher's hut in the late Cretaceous (inside, outside), its coral door with a round brass knob, and the
// hiker with his 3D right arm. World units: 1080 x 1920 at zoom 1, the hut's floor at FLW.FY.
'use strict';

const FLW = { FY: 1560, X0: 495, X1: 825, Y0: 470, KX: 776, KY: 1085, WX: 655, WY: 735, WR: 92 };
const FLWC = { wall: ['#2C67A6', '#255A95', '#3373B6'], gap: '#17396A', beam: '#8B4E2C', floor: ['#D08A45', '#C27B3A', '#DB9650'], floorGap: '#8E5425',
  door: '#F4573F', doorLt: '#FF7458', doorDk: '#CB3A2A', frame: '#7A2A22', brass: '#FFCB45', brassLt: '#FFEFA6', brassDk: '#B77C17' };

// ---------------------------------------------------------------- the knob: a brass ball with a keyhole that turns with it
function flKnob(c, x, y, r, turn, o = {}) {
  if (o.plate !== false) { ellipse(c, x, y, r * 1.45, r * 1.45, FLWC.brassDk); ellipse(c, x, y, r * 1.28, r * 1.28, '#E9AE2E'); }
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.08, x, y, r * 1.05); g.addColorStop(0, FLWC.brassLt); g.addColorStop(0.4, FLWC.brass); g.addColorStop(1, FLWC.brassDk); c.fillStyle = g; c.fill();
  paint(() => { c.save(); c.translate(x, y); c.rotate(turn || 0); c.fillStyle = '#6B3E08'; c.beginPath(); c.arc(0, -r * 0.14, r * 0.21, 0, Math.PI * 2); c.fill(); c.beginPath(); c.moveTo(-r * 0.09, -r * 0.06); c.lineTo(r * 0.09, -r * 0.06); c.lineTo(r * 0.19, r * 0.42); c.lineTo(-r * 0.19, r * 0.42); c.closePath(); c.fill(); c.restore(); ellipse(c, x - r * 0.38, y - r * 0.44, r * 0.2, r * 0.13, 'rgba(255,255,255,0.9)', -0.6); });
  if (o.glow) softDot(gctx, x - r * 0.3, y - r * 0.35, r * 1.5, '#FFE9A0', 0.35 * o.glow);
}

// ---------------------------------------------------------------- the hut, inside
// a piece of bright jungle (for the porthole and the open doorway), inside the current clip or over a filled shape
function flJungle(c, x0, y0, x1, y1, t) {
  const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#8FE3FF'); g.addColorStop(0.42, '#FFF2B0'); g.addColorStop(0.6, '#B7E86A'); g.addColorStop(1, '#3FA047'); c.fillStyle = g; c.fillRect(x0, y0, x1 - x0, y1 - y0);
  const w = x1 - x0, h = y1 - y0, r = mulberry32(31);
  for (let i = 0; i < 7; i++) { const x = x0 + w * (0.02 + i * 0.165), hh = h * (0.3 + 0.18 * r()); c.beginPath(); c.moveTo(x - w * 0.12, y1); c.lineTo(x, y1 - hh - h * 0.12); c.lineTo(x + w * 0.12, y1); c.closePath(); c.fillStyle = i % 2 ? '#57B552' : '#3E9A4C'; c.fill(); }
  for (let i = 0; i < 5; i++) dfFern(c, x0 + w * (0.05 + i * 0.23), y1 + 10, (h / 620) * (0.8 + 0.4 * r()), 40 + i, t, '#4CB04A', '#2F8A3E');
}
// the door leaf's face in its own box (0..330 x 0..1090), then the caller's transform places it
function flDoorFace(c, t, o = {}) {
  const w = FLW.X1 - FLW.X0, h = FLW.FY - FLW.Y0;
  c.fillStyle = FLWC.door; c.fillRect(0, 0, w, h);
  paint(() => { for (let i = 1; i < 4; i++) line(c, i * w / 4, 0, i * w / 4, h, 7, FLWC.doorDk); for (let i = 0; i < 9; i++) line(c, 30 + (i * 73) % (w - 60), 60 + i * 118, 30 + (i * 73) % (w - 60), 104 + i * 118, 5, 'rgba(160,40,30,0.55)'); });
  for (const y of [90, h - 170]) { rrect(c, 8, y, w - 16, 74, 10); c.fillStyle = FLWC.doorLt; c.fill(); for (const x of [34, w - 34]) circle(c, x, y + 37, 9, FLWC.brassDk); }
  // the porthole
  const px = FLW.WX - FLW.X0, py = FLW.WY - FLW.Y0, R = FLW.WR;
  circle(c, px, py, R + 22, FLWC.brassDk); circle(c, px, py, R + 15, FLWC.brass); circle(c, px, py, R, '#A8E07A');
  c.save(); c.beginPath(); c.arc(px, py, R, 0, Math.PI * 2); c.clip(); flJungle(c, px - R, py - R, px + R, py + R, t);
  if (o.eye) o.eye(c, px, py, R);
  c.restore();
  paint(() => { c.beginPath(); c.arc(px, py, R * 0.8, 3.6, 4.5); c.lineWidth = 9; c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineCap = 'round'; c.stroke(); });
  flKnob(c, FLW.KX - FLW.X0, FLW.KY - FLW.Y0, 27, o.turn || 0, {});
}
// who is behind the porthole: one yellow eye and blue feathers. k 0..1 slides in from below
function flPeek(k, look, bl) {
  return (c, px, py, R) => { if (k <= 0.01) return; const y = py + R * 1.9 * (1 - k); circle(c, px + 6, y + 26, R * 1.02, FLR.body); for (let i = -2; i <= 2; i++) { c.save(); c.translate(px + 6 + i * 26, y - R * 0.55); c.rotate(i * 0.3); ellipse(c, 0, -14, 15, 42, i % 2 ? FLR.crestDk : FLR.crest); c.restore(); }
    ellipse(c, px, y + 14, 45, 43, '#0E2450'); ellipse(c, px, y + 14, 39, 37, FLR.eye); if (bl > 0.8) { ellipse(c, px, y + 14, 46, 44, FLR.body); c.beginPath(); c.moveTo(px - 38, y + 14); c.quadraticCurveTo(px, y + 34, px + 38, y + 14); for (const [lx, ly, ex2, ey2] of [[-24, 22, -34, 42], [-8, 25, -12, 48], [9, 25, 13, 48], [25, 22, 35, 42]]) { c.moveTo(px + lx, y + ly); c.lineTo(px + ex2, y + ey2); } c.lineWidth = 9; c.strokeStyle = '#0E2450'; c.lineCap = 'round'; c.stroke(); } else { ellipse(c, px + 12 * look[0], y + 14 + 9 * look[1], 12, 30, FLR.pupil); circle(c, px - 9 + 12 * look[0], y + 2, 7, '#FFF'); } };
}
// o: {eye, turn, open 0..1, behind(c) drawn in the open doorway, dy (px: the camera's height), cal (default on)}
function flRoom(cam, t, o = {}) {
  applyCam(cam);
  const FY = FLW.FY;
  ctx.fillStyle = FLWC.wall[1]; ctx.fillRect(-1400, -900, 4200, 2500);
  for (let i = -10; i < 20; i++) { ctx.fillStyle = FLWC.wall[(i + 30) % 3]; ctx.fillRect(i * 124, -900, 124, 2460); }
  paint(() => { for (let i = -10; i < 20; i++) { line(ctx, i * 124, -900, i * 124, FY, 7, FLWC.gap); const r = hash(i * 7 + 3); for (let k = 0; k < 3; k++) { const y = 360 + ((k * 397 + r * 700) % 1100); ellipse(ctx, i * 124 + 36 + 50 * hash(i + k * 5), y, 9, 17, 'rgba(18,48,92,0.45)'); } } });
  softDot(ctx, 250, 620, 640, '#FFC36B', 0.42);
  // the beam, the lantern
  rrect(ctx, -1400, 268, 4200, 66, 6); ctx.fillStyle = FLWC.beam; ctx.fill();
  const sw = 0.035 * Math.sin(t * loopW(1.5));
  ctx.save(); ctx.translate(252, 330); ctx.rotate(sw); line(ctx, 0, 0, 0, 130, 7, '#3B2A2A'); rrect(ctx, -44, 126, 88, 20, 8); ctx.fillStyle = '#3B2A2A'; ctx.fill(); rrect(ctx, -36, 146, 72, 100, 14); ctx.fillStyle = '#FFE08A'; ctx.fill(); rrect(ctx, -44, 244, 88, 18, 8); ctx.fillStyle = '#3B2A2A'; ctx.fill(); paint(() => { ellipse(ctx, 0, 204, 15, 30, '#FFFFFF'); line(ctx, -17, 146, -17, 246, 5, '#3B2A2A'); line(ctx, 17, 146, 17, 246, 5, '#3B2A2A'); }); ctx.restore();
  wkGlowAt(252, 526, 150, '#FFC25E', 0.85);
  // a shelf with finds: an ammonite, books, a jar with a fern
  rrect(ctx, -60, 940, 300, 24, 5); ctx.fillStyle = FLWC.beam; ctx.fill();
  circle(ctx, 22, 884, 54, '#E9B872'); paint(() => { ctx.beginPath(); for (let a = 0; a < 15; a += 0.2) { const rr = 50 * Math.pow(0.88, a); const x = 22 + rr * Math.cos(a), y = 884 + rr * Math.sin(a); a ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.lineWidth = 7; ctx.strokeStyle = '#A86F33'; ctx.stroke(); });
  for (const [x, w, h, col] of [[100, 26, 112, '#F2A13B'], [128, 22, 128, '#46C7A8'], [152, 28, 104, '#E8503A'], [182, 20, 120, '#F6E3B4']]) { rrect(ctx, x, 940 - h, w, h, 4); ctx.fillStyle = col; ctx.fill(); }
  // a framed leaf, to the right of the door
  if (o.cal !== false) { rrect(ctx, 878, 636, 132, 168, 8); ctx.fillStyle = '#8B4E2C'; ctx.fill(); rrect(ctx, 890, 648, 108, 144, 5); ctx.fillStyle = '#FFF6E2'; ctx.fill(); paint(() => { line(ctx, 944, 778, 944, 668, 6, '#3FA047'); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) line(ctx, 944, 758 - i * 20, 944 + s * (34 - i * 4), 738 - i * 20, 8, i % 2 ? '#57B552' : '#3FA047'); }); }
  // floor and rug
  ctx.fillStyle = FLWC.floor[0]; ctx.fillRect(-1400, FY, 4200, 1600);
  for (let i = 0; i < 9; i++) { const y0 = FY + 8 * i * i + 34 * i, y1 = FY + 8 * (i + 1) * (i + 1) + 34 * (i + 1); ctx.fillStyle = FLWC.floor[i % 3]; ctx.fillRect(-1400, y0, 4200, y1 - y0); }
  paint(() => { for (let i = 1; i < 9; i++) { const y = FY + 8 * i * i + 34 * i; line(ctx, -1400, y, 2800, y, 5, 'rgba(120,66,26,0.6)'); } });
  ctx.fillStyle = '#7A4124'; ctx.fillRect(-1400, FY - 44, 4200, 48);
  ellipse(ctx, 470, FY + 118, 470, 74, '#1C8F88'); ellipse(ctx, 470, FY + 114, 420, 62, '#25B3A4'); paint(() => { ctx.save(); ctx.translate(470, FY + 114); ctx.scale(1, 0.148); ctx.beginPath(); ctx.arc(0, 0, 345, 0, 7); ctx.lineWidth = 26; ctx.strokeStyle = '#FFD36B'; ctx.stroke(); ctx.restore(); });
  // the door
  rrect(ctx, FLW.X0 - 30, FLW.Y0 - 32, FLW.X1 - FLW.X0 + 60, FY - FLW.Y0 + 34, 10); ctx.fillStyle = FLWC.frame; ctx.fill();
  const k = clamp(o.open || 0), w = FLW.X1 - FLW.X0, h = FY - FLW.Y0;
  if (k > 0.004) {
    ctx.fillStyle = '#8FE08A'; ctx.fillRect(FLW.X0, FLW.Y0, w, h); flJungle(ctx, FLW.X0, FLW.Y0, FLW.X1, FY, t);
    wkGlowAt(FLW.WX, 640, 200, '#FFF3B0', 0.12 * k);
    if (o.behind) { ctx.save(); ctx.beginPath(); ctx.rect(FLW.X0, FLW.Y0 - 4, w, h); ctx.clip(); ctx.restore(); o.behind(ctx); }
    // the frame again over whoever stands there (his edges stay behind it), then the leaf swinging in toward us, hinged on the left
    ctx.fillStyle = FLWC.frame; ctx.fillRect(FLW.X1, FLW.Y0 - 32, 30, h + 34); ctx.fillRect(FLW.X0 - 30, FLW.Y0 - 32, w + 60, 32);
    ctx.fillStyle = FLWC.wall[1]; ctx.fillRect(FLW.X1 + 30, FLW.Y0 - 32, 600, h - 10); for (let i = 7; i < 12; i++) { ctx.fillStyle = FLWC.wall[(i + 30) % 3]; const x0 = Math.max(FLW.X1 + 30, i * 124); ctx.fillRect(x0, FLW.Y0 - 60, (i + 1) * 124 - x0, h + 16); } ctx.fillStyle = FLWC.wall[1]; ctx.fillRect(FLW.X0 - 30 - 420, FLW.Y0 - 330, w + 60 + 840, 298);
    const th = k * 1.75, xf = FLW.X0 + w * Math.cos(th), gr = 150 * Math.sin(th), face = Math.cos(th) > 0 ? FLWC.door : FLWC.doorDk;
    const quad = (u0, u1, v0, v1, col) => { const X = (u) => lerp(FLW.X0, xf, u), Y = (u, v) => lerp(lerp(FLW.Y0, FLW.Y0 - gr, u), lerp(FY, FY + gr, u), v); ctx.beginPath(); ctx.moveTo(X(u0), Y(u0, v0)); ctx.lineTo(X(u1), Y(u1, v0)); ctx.lineTo(X(u1), Y(u1, v1)); ctx.lineTo(X(u0), Y(u0, v1)); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); };
    quad(0, 1, 0, 1, face); paint(() => { for (let i = 1; i < 4; i++) quad(i / 4 - 0.012, i / 4 + 0.012, 0, 1, FLWC.doorDk); }); quad(0.02, 0.98, 0.083, 0.15, FLWC.doorLt); quad(0.02, 0.98, 0.84, 0.91, FLWC.doorLt);
  } else { ctx.save(); ctx.translate(FLW.X0, FLW.Y0); flDoorFace(ctx, t, o); ctx.restore(); for (const y of [560, 1420]) { rrect(ctx, FLW.X0 - 12, y, 90, 26, 8); ctx.fillStyle = '#4A2A2A'; ctx.fill(); } }
}

// ---------------------------------------------------------------- outside: the hut's front turned a little toward us, the coral door in it,
// the knob sticking out at its left edge. x = the door's left edge, ky = the knob's height. Returns the knob's middle
function flHutSide(c, x, ky, t, o = {}) {
  const r = o.r || 34, gy = DF_GY, w = 230;
  for (let i = 0; i < 12; i++) { c.fillStyle = ['#A9633A', '#9A5830', '#B56D42'][i % 3]; c.fillRect(x - 74 + i * 78, 640, 79, gy - 630); }
  paint(() => { for (let i = 1; i < 12; i++) line(c, x - 74 + i * 78, 640, x - 74 + i * 78, gy, 5, 'rgba(84,40,18,0.7)'); });
  c.fillStyle = '#6E3A20'; c.fillRect(x - 88, 640, 30, gy - 630);
  c.beginPath(); c.moveTo(x - 30, 772); c.lineTo(x + w + 34, 748); c.lineTo(x + w + 34, gy + 12); c.lineTo(x - 30, gy + 4); c.closePath(); c.fillStyle = FLWC.frame; c.fill();
  const q = (u0, u1, v0, v1, col) => { const X = (u) => x + w * u, Y = (u, v) => lerp(lerp(804, 782, u), lerp(gy + 2, gy + 10, u), v); c.beginPath(); c.moveTo(X(u0), Y(u0, v0)); c.lineTo(X(u1), Y(u1, v0)); c.lineTo(X(u1), Y(u1, v1)); c.lineTo(X(u0), Y(u0, v1)); c.closePath(); c.fillStyle = col; c.fill(); };
  q(0, 1, 0, 1, FLWC.door); paint(() => { for (const u of [0.25, 0.5, 0.75]) q(u - 0.012, u + 0.012, 0, 1, FLWC.doorDk); }); q(0.03, 0.97, 0.05, 0.13, FLWC.doorLt); q(0.03, 0.97, 0.86, 0.94, FLWC.doorLt);
  ellipse(c, x + w * 0.52, 1016, 70, 88, FLWC.brassDk); ellipse(c, x + w * 0.52, 1016, 64, 82, FLWC.brass); ellipse(c, x + w * 0.52, 1016, 51, 68, '#2C67A6'); paint(() => { ellipse(c, x + w * 0.44, 1000, 22, 34, 'rgba(255,214,130,0.75)'); });
  // the thatched roof, straw in rows
  c.beginPath(); c.moveTo(x - 190, 728); c.lineTo(x + 60, 420); c.lineTo(x + 900, 330); c.lineTo(x + 900, 700); c.closePath(); c.fillStyle = '#C48A38'; c.fill();
  for (let r2 = 0; r2 < 3; r2++) for (let i = 0; i < 26; i++) { const u = r2 / 3, px = x - 190 + 250 * u + i * 38 + (r2 % 2 ? 18 : 0), py = 734 - 104 * r2 - i * 2.0; c.beginPath(); c.moveTo(px, py - 74); c.lineTo(px + 5, py + 18 + 9 * ((i + r2) % 3)); c.lineTo(px + 36, py - 74); c.closePath(); c.fillStyle = ['#DDA548', '#C98F39', '#E9B85C'][(i + r2 * 2) % 3]; c.fill(); }
  ellipse(c, x + 26, ky, r * 0.7, r * 1.35, FLWC.brassDk); ellipse(c, x + 22, ky, r * 0.55, r * 1.15, '#E9AE2E'); rrect(c, x - r * 0.95, ky - r * 0.4, r * 1.6, r * 0.8, 6); c.fillStyle = '#D9A02A'; c.fill();
  flKnob(c, x - r * 1.5, ky, r, o.turn || 0, { plate: false, glow: 0.5 });
  return [x - r * 1.5, ky];
}
// a wooden board on two ropes from above (screen space): where we are
function flSign(c, x, y, k, l1, t) {
  if (k <= 0.01) return; const a = 0.03 * Math.sin(t * 2.4), dy = (1 - k) * -420;
  c.save(); c.translate(x, y + dy); c.rotate(a); for (const s of [-1, 1]) line(c, s * 150, -46, s * 128, -700, 9, '#7A5230');
  rrect(c, -214, -64, 428, 124, 14); c.fillStyle = '#7A4A26'; c.fill(); rrect(c, -204, -56, 408, 106, 10); c.fillStyle = '#E0A860'; c.fill();
  paint(() => { line(c, -190, -20, 190, -24, 4, 'rgba(140,84,36,0.5)'); line(c, -190, 26, 190, 22, 4, 'rgba(140,84,36,0.5)'); c.fillStyle = '#3A1E10'; c.font = '400 65px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(l1, 0, 0); }); c.restore();
}
// the door from outside, straight on: brown boards, the frame, the coral leaf; his face in the porthole. o: {face, hrot, turn}
function flDoorOut(cam, t, o = {}) {
  applyCam(cam);
  for (let i = -6; i < 20; i++) { ctx.fillStyle = ['#A9633A', '#9A5830', '#B56D42'][(i + 30) % 3]; ctx.fillRect(i * 96, -700, 97, 3200); }
  paint(() => { for (let i = -6; i < 20; i++) line(ctx, i * 96, -700, i * 96, 2500, 6, 'rgba(84,40,18,0.7)'); });
  rrect(ctx, FLW.X0 - 34, FLW.Y0 - 36, FLW.X1 - FLW.X0 + 68, FLW.FY - FLW.Y0 + 60, 10); ctx.fillStyle = FLWC.frame; ctx.fill();
  ctx.save(); ctx.translate(FLW.X0, FLW.Y0);
  flDoorFace(ctx, t, { turn: o.turn, eye: (c, px, py, R) => { c.fillStyle = '#255A95'; c.fillRect(px - R, py - R, 2 * R, 2 * R); softDot(c, px - 60, py - 60, 110, '#FFC36B', 0.8); const s = 0.98; drawCharacterRig(c, { x: px + 4, y: py + 470 * s + 14, s, pose: { ...POSES.stand, handR: 'none', handL: 'none' }, face: o.face || FACES.startled, headRot: o.hrot || 0, noLegs: true }, t, FLPAL); } });
  ctx.restore();
}
// ---------------------------------------------------------------- the hiker, with his right arm in 3D
const flDrawHand0 = drawHand;
drawHand = function (c, wr, d, kind, pal, side, t) { if (kind !== 'none') flDrawHand0(c, wr, d, kind, pal, side, t); };   // eslint-disable-line no-func-assign
// a real hand (3D) at the end of a rig arm. k: 'R' = his left hand (screen right), 'L' = his right. h: {yaw, turn, hand, u}
function flHandAt(cam, st, r, k, h = {}) {
  const w = toScreen(cam, ...toWorld(st, r['wr' + k])), d = r['armDir' + k], z = st.s * cam.zoom;
  const V = { tx: 0, ty: 0.3, tz: 0, yaw: h.yaw === undefined ? 0.75 : h.yaw, pitch: 0, roll: Math.atan2(d[0], -d[1]) + (h.turn || 0), D: 90, f: (h.u || 6.1) * z * 90, cx: w[0], cy: w[1], rotX: 0, mirror: k === 'R' };
  const pr = fkCam(V), G = flGeo(h.hand || FL_HAND.relaxed); actor(() => fkDraw(ctx, pr, G, { noArm: true }));
}
const FLPAL = Object.assign({}, PAL, { shortSleeve: true });
// o: {x, y, s, pose, face, hrot, hdx, hdy, arm: {w: wrist (world), u: px per cm, yaw, roll, pitch, phi, hand, glass, bones, watch, items(P2, G), L}, post, over(P2, sc)}
function flHero(cam, t, o) {
  const h2 = o.hand2 === undefined ? {} : o.hand2, pose = Object.assign({}, o.pose || POSES.stand, h2 || o.noHand2 ? { handR: 'none' } : {}, o.hand1 ? { handL: 'none' } : {});
  const st = { x: o.x, y: o.y, s: o.s, pose, face: o.face || FACES.calm, headRot: o.hrot || 0, headDX: o.hdx || 0, headDY: o.hdy || 0, hideArm: o.arm ? 'L' : undefined, noLegs: o.noLegs };
  const r = charLayer(cam, st, t, { pal: FLPAL, post: o.post });
  screenSpace();
  if (h2) flHandAt(cam, st, r, 'R', h2);
  if (o.hand1) flHandAt(cam, st, r, 'L', o.hand1);
  if (!o.arm) return { r, st };
  const a = o.arm, V = a.V || flView(cam, a.w, a.u, a.yaw || 0, a.roll || 0, a.pitch || 0), P2 = flProj(V, a.phi, a.L), G = flGeo(a.hand || FL_HAND.flat);
  const sh = toScreen(cam, ...toWorld(st, r.shL)), e = P2.pa([0, -P2.L - 0.6, 0]), z = o.s * cam.zoom;
  actor(() => {
    const d = Math.hypot(e[0] - sh[0], e[1] - sh[1]) || 1, ux = (e[0] - sh[0]) / d, uy = (e[1] - sh[1]) / d;
    line(ctx, sh[0], sh[1], e[0] - ux * 10 * z, e[1] - uy * 10 * z, 46 * z, PAL.coat);
    flDraw(ctx, P2, G, { t, watch: a.watch, items: a.items ? a.items(P2, G) : [] });
    line(ctx, e[0] - ux * 16 * z, e[1] - uy * 16 * z, e[0] - ux * 1 * z, e[1] - uy * 1 * z, 56 * z, PAL.coatSh);
    line(ctx, e[0] - ux * 14 * z, e[1] - uy * 14 * z, e[0] - ux * 5 * z, e[1] - uy * 5 * z, 50 * z, PAL.coatHi);
  });
  if (a.glass > 0.01) { flGlass(ctx, P2, G, a.glass, { armOnly: a.armOnly }); if (a.bones) flBones(ctx, P2, Object.assign({ k: a.glass }, a.bones)); }
  return { r, st, P2, G, V, e, sh, z };
}
// his other hand holding the elbow: four fingers over it from the right, screen space
function flGrip(c, x, y, z, press = 0) {
  actor(() => {
    circle(c, x + 34 * z, y + 2 * z, 25 * z, PAL.skin);
    for (let i = 0; i < 4; i++) { const yy = y + (-24 + i * 16) * z, L = (54 + (i === 1 || i === 2 ? 8 : 0) + 3 * press) * z; line(c, x + 34 * z, yy + 4 * z, x + 34 * z - L, yy + (i - 1.5) * 3 * z, 15 * z, i % 2 ? '#F1B68E' : PAL.skin); }
  });
  paint(() => { for (let i = 0; i < 4; i++) { const L = (54 + (i === 1 || i === 2 ? 8 : 0) + 3 * press) * z, yy = y + (-24 + i * 16) * z + (i - 1.5) * 3 * z; ellipse(c, x + 34 * z - L + 1 * z, yy - 1 * z, 5.4 * z, 4 * z, '#FBD9CB'); } });
}

// the crate the baby stands on: (x, y) = the middle of its top
function flCrate(x, y) {
  const w = 236, h = FLW.FY + 40 - y;
  rrect(ctx, x - w / 2, y - 6, w, h, 8); ctx.fillStyle = '#C98A48'; ctx.fill();
  paint(() => { for (let i = 0; i < 3; i++) { const yy = y - 2 + i * h / 3; rrect(ctx, x - w / 2 + 8, yy + 6, w - 16, h / 3 - 14, 5); ctx.fillStyle = i % 2 ? '#DDA05C' : '#D69650'; ctx.fill(); } for (const s of [-1, 1]) { rrect(ctx, x + s * (w / 2 - 20) - 12, y - 4, 24, h - 4, 4); ctx.fillStyle = '#A86C34'; ctx.fill(); for (const yy of [y + 22, y + h - 34]) circle(ctx, x + s * (w / 2 - 20), yy, 5, '#5E3A1C'); } });
  rrect(ctx, x - w / 2 - 8, y - 16, w + 16, 24, 6); ctx.fillStyle = '#E8B06C'; ctx.fill();
}
