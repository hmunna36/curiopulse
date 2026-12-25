// ot_face.js: Can You Show Your Bottom Teeth on ONE Side? (26 Dec 2026). The hiker close up, built on flip-the-face's uf_face.js
// (real eyes, brows, nose and lips in the rig's head units: the head is about 128 wide, the eyes near y -4, the chin at y 79),
// with a LOWER LIP THAT DROPS ONE SIDE AT A TIME over a row of bottom teeth, a neck whose two cords stand out when he pulls
// hard, a festive sweater with a dentist's paper bib, hands, and two see-through views:
//   otChinGlass   the chin as glass: the lip's two pullers (one a side) hold hands in the middle
//   otSheetGlass  the neck and chest as glass: the thin sheet that runs from the lip down to the chest (and pulls the lip)
// Reserved prefix: ot / OT.  Sides: s = +1 is screen right = HIS LEFT (he faces us), s = -1 is screen left = his right.
'use strict';
const OTP = {
  skin: '#F2B892', skinSh: '#CF8663', skinDk: '#B56A48', skinHi: '#FFDCC4', hair: '#2A1B14', hairHi: '#5A4030', brow: '#2E1C14',
  iris: '#8A5426', irisHi: '#D2924A', irisDk: '#3E200E', pupil: '#120A10', lash: '#2A1510',
  lip: '#CF7466', lipDk: '#A34B42', lipHi: '#EFA595', mouth: '#4A0F1C', gum: '#E6788A', gumDk: '#C2566C', tooth: '#FFFDF6', toothSh: '#D9D4E8',
  knit: '#1E8E5A', knitDk: '#14653F', knitHi: '#3DB57A', knitRed: '#E2343F', knitW: '#FFF6E8',
  bib: '#8FD3F4', bibDk: '#5DB2DE', bibHi: '#C9ECFF', chain: '#B9C2D0',
  musc: '#E5394A', muscDk: '#A81F33', muscHi: '#FF8A8A', bone: '#FFF1D6', boneDk: '#D9C49A', glass: '#BFE9FF',
};
const OT_EYE = [26, -3];

function otHeadPath(c) {
  c.beginPath(); c.moveTo(0, -73);
  c.bezierCurveTo(37, -73, 63, -49, 63.5, -8); c.bezierCurveTo(64, 20, 58, 46, 41, 62); c.bezierCurveTo(29, 74, 14, 79, 0, 79);
  c.bezierCurveTo(-14, 79, -29, 74, -41, 62); c.bezierCurveTo(-58, 46, -64, 20, -63.5, -8); c.bezierCurveTo(-63, -49, -37, -73, 0, -73); c.closePath();
}
// an eye round its own centre; s = -1 screen-left, 1 screen-right; o.sqL / o.sqR squint that side (0..1)
function otEye(c, s, o) {
  const sq = (s > 0 ? o.sqL : o.sqR) || 0, bl = clamp(o.blink || 0), op = (o.open === undefined ? 1 : o.open) * (1 - 0.55 * sq) * (1 - bl);
  const lx = (o.lookX || 0) * 5.4 * s, ly = (o.lookY || 0) * 4.2;
  c.save(); c.scale(s * 1.04, 1.04);
  const up = -17 * op + 6 * (1 - op), lo = 10.6 - 3.5 * sq;
  c.beginPath(); c.moveTo(-18, 2); c.bezierCurveTo(-13, -22, 10, -25, 20, -5); c.lineTo(18, 0); c.bezierCurveTo(11, up * 1.18, -10, up * 1.14, -17, 3); c.closePath(); c.fillStyle = rgba(OTP.skinDk, 0.5); c.fill();
  if (bl > 0.12) { c.beginPath(); c.moveTo(-17, 3); c.bezierCurveTo(-10, -19.4, 11, -20, 18, 0); c.bezierCurveTo(12, lo * 1.16, -8, lo * 1.26, -17, 3); c.closePath(); c.fillStyle = '#E3A27C'; c.fill(); }
  const eye = () => { c.beginPath(); c.moveTo(-17, 3); c.bezierCurveTo(-10, up * 1.14, 11, up * 1.18, 18, 0); c.bezierCurveTo(12, lo * 1.16, -8, lo * 1.26, -17, 3); c.closePath(); };
  if (op > 0.07) {
    eye(); c.fillStyle = '#FFFFFF'; c.fill(); c.save(); eye(); c.clip();
    const ix = lx, iy = -2.4 + ly, R = 11.2 * (o.pupil || 1), g = c.createRadialGradient(ix, iy + 4, 1, ix, iy, R);
    g.addColorStop(0, OTP.irisHi); g.addColorStop(0.6, OTP.iris); g.addColorStop(1, OTP.irisDk);
    c.fillStyle = g; c.beginPath(); c.arc(ix, iy, R, 0, Math.PI * 2); c.fill(); c.lineWidth = 1.4; c.strokeStyle = 'rgba(30,14,8,0.9)'; c.stroke();
    circle(c, ix, iy, 5.8 * (o.pupil || 1), OTP.pupil); circle(c, ix - 3.8 * s, iy - 4.4, 3.4, '#FFFFFF'); circle(c, ix + 3.6 * s, iy + 4, 1.6, 'rgba(255,255,255,0.85)');
    const sh = c.createLinearGradient(0, up - 1, 0, up + 11); sh.addColorStop(0, 'rgba(60,30,70,0.5)'); sh.addColorStop(1, 'rgba(60,30,70,0)'); c.fillStyle = sh; c.fillRect(-20, -26, 42, 40);
    circle(c, -15.2, 2.8, 2.4, '#E9A69C'); c.restore();
  } else {
    c.beginPath(); c.moveTo(-17, 2); c.quadraticCurveTo(0, 7 + 3 * sq, 18, 0); c.lineWidth = 2.6; c.lineCap = 'round'; c.strokeStyle = OTP.lash; c.stroke();
  }
  c.beginPath(); c.moveTo(18, 0); c.bezierCurveTo(12, lo * 1.16, -8, lo * 1.26, -17, 3); c.lineWidth = 1.7; c.lineCap = 'round'; c.strokeStyle = 'rgba(140,74,54,0.9)'; c.stroke();
  if (op > 0.07) { c.beginPath(); c.moveTo(-17.6, 3.6); c.bezierCurveTo(-10, up * 1.14, 11, up * 1.18, 18, 0); c.lineTo(21.4, -3.4); c.bezierCurveTo(12, up * 1.18 - 5.4, -10, up * 1.14 - 3.6, -17.6, 3.6); c.closePath(); c.fillStyle = OTP.lash; c.fill(); }
  if (sq > 0.2) { c.globalAlpha = sq; for (const k of [0, 1]) { c.beginPath(); c.moveTo(21, 2 + 5 * k); c.lineTo(28, 0 + 8 * k); c.lineWidth = 1.6; c.strokeStyle = 'rgba(150,80,56,0.8)'; c.stroke(); } c.globalAlpha = 1; }
  c.beginPath(); c.moveTo(-15, -5); c.bezierCurveTo(-9, -23.5, 9, -26, 20, -9); c.lineWidth = 1.8; c.strokeStyle = 'rgba(150,80,56,0.8)'; c.stroke();
  c.restore();
}
function otBrow(c, s, o) {
  const y = (s > 0 ? o.browL : o.browR), by = y === undefined ? (o.browY || 0) : y, tl = (s > 0 ? o.tiltL : o.tiltR) || o.browTilt || 0;
  c.save(); c.scale(s, 1); c.translate(1, -30 - 7 * by); c.rotate(-0.12 * tl);
  c.beginPath(); c.moveTo(-17, 1); c.bezierCurveTo(-10, -7.5, 8, -9.5, 21.5, -0.5); c.bezierCurveTo(23, 1.5, 21, 3.4, 18.5, 3); c.bezierCurveTo(8, -0.8, -5, 1, -15.5, 8.4); c.bezierCurveTo(-19, 8.4, -19.5, 3.4, -17, 1); c.closePath(); c.fillStyle = OTP.brow; c.fill();
  c.restore();
}
function otNose(c, fl = 0) {
  c.lineCap = 'round';
  ellipse(c, 0, 17, 12 + 2 * fl, 8.5, rgba(OTP.skinSh, 0.5)); ellipse(c, -2.5, 14, 6, 4.4, 'rgba(255,232,214,0.8)');
  c.beginPath(); c.moveTo(-12.5 - fl, 14); c.bezierCurveTo(-16.5 - 2 * fl, 19, -12, 24.5, -6.5, 22.5); c.quadraticCurveTo(0, 26.8, 6.5, 22.5); c.bezierCurveTo(12, 24.5, 16.5 + 2 * fl, 19, 12.5 + fl, 14); c.lineWidth = 2.2; c.strokeStyle = 'rgba(150,80,56,0.8)'; c.stroke();
  ellipse(c, -5.6, 21.4, 2.8 + fl, 1.6 + 0.6 * fl, '#7A3A28', -0.25); ellipse(c, 5.6, 21.4, 2.8 + fl, 1.6 + 0.6 * fl, '#7A3A28', 0.25);
}
function otHair(c) {
  c.beginPath(); c.moveTo(-66, 14); c.quadraticCurveTo(-76, -54, -32, -76); c.quadraticCurveTo(12, -94, 50, -69); c.quadraticCurveTo(78, -46, 66, 14);
  c.quadraticCurveTo(62, -18, 44, -38); c.quadraticCurveTo(20, -30, -8, -47); c.quadraticCurveTo(-50, -38, -66, 14); c.closePath(); c.fillStyle = OTP.hair; c.fill();
  paint(() => { c.lineCap = 'round'; for (const [a, b, d, e] of [[-40, -58, -14, -72], [-6, -66, 26, -74], [22, -56, 48, -58]]) { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo((a + d) / 2, e - 2, d, e); c.lineWidth = 3.4; c.strokeStyle = OTP.hairHi; c.stroke(); } });
}

// ---------------------------------------------------------------- the mouth: an upper lip that stays, a lower lip that drops by side
const OT_MX = 31, OT_MY = 44;                       // the corners (x = +-31) and the line where the lips meet
const otSmooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
// how far the lower lip's top edge drops at x (head units); dL = his left (screen right), dR = his right; the middle follows
// both sides (the two pullers hold hands there)
// each side's weight across the mouth: his left side's pull reaches a little past the middle and fades; both sides equal = one even drop
const otW = (u) => otSmooth(-0.35, 0.7, u);
function otDAt(u, o) { const a = o.dL || 0, b = o.dR || 0, m = Math.min(a, b); return m + (a - m) * otW(u) + (b - m) * otW(-u); }
function otDrop(x, o) {
  const u = clamp(x / OT_MX, -1, 1);
  const env = Math.pow(Math.sin(Math.PI * (u + 1) / 2), 0.55);          // pinned at the corners
  return 17 * otDAt(u, o) * env;
}
const otDS = (s, o) => (s > 0 ? o.dL : o.dR) || 0;
function otCornerDrop(s, o) { return 7.5 * otDS(s, o); }
// the mouth: the upper lip stays put; the lower lip drops by side, rolls out (its wet inside shows) and bares the bottom teeth
// standing in their gum (the gum's points between the teeth face UP: that is what says "bottom teeth")
function otMouth(c, o) {
  const N = 30, XS = []; for (let i = 0; i <= N; i++) XS.push(lerp(-OT_MX, OT_MX, i / N));
  const cy = (s) => OT_MY + otCornerDrop(s, o), cxo = (s) => s * (OT_MX + 2.5 * otDS(s, o));
  const dAt = (x) => otDAt(clamp(x / OT_MX, -1, 1), o);
  const top = XS.map((x) => { const sg = x >= 0 ? 1 : -1, u = Math.abs(x) / OT_MX; return [x * (1 + 0.07 * otDS(sg, o)), OT_MY + 1.0 * Math.cos(Math.PI * x / (2 * OT_MX)) + otDrop(x, o) + otCornerDrop(sg, o) * Math.pow(u, 2.2)]; });
  const thick = (x) => (2.6 + 8.6 * Math.pow(Math.cos(Math.PI * x / (2 * OT_MX)), 0.8)) * (1 - 0.32 * clamp(dAt(x)));
  const bot = top.map(([x, y]) => [x, y + thick(x)]);
  const upY = (x) => OT_MY - 0.5 + 0.4 * Math.cos(Math.PI * x / (2 * OT_MX));
  const mx = Math.max(...top.map((p) => p[1] - OT_MY));
  if (mx > 0.8) {
    const hole = () => { c.beginPath(); c.moveTo(cxo(-1), cy(-1)); for (const x of XS) c.lineTo(x, upY(x)); c.lineTo(cxo(1), cy(1)); for (let i = top.length - 1; i >= 0; i--) c.lineTo(top[i][0], top[i][1] + 0.6); c.closePath(); };
    hole(); c.fillStyle = OTP.mouth; c.fill();
    c.save(); hole(); c.clip();
    const tTop = OT_MY + 1.5, tH = 7.2, TEETH = [];
    for (let i = -5; i < 5; i++) { const xc = (i + 0.5) * 6.0, u = Math.abs(xc) / OT_MX, w = 5.5 * (1 - 0.32 * u * u); TEETH.push({ xc, w, y0: tTop + 1.3 * u * u, h: tH * (1 - 0.12 * u), u }); }
    // the gum: a band whose top edge rises to a point between each pair of teeth
    c.beginPath(); c.moveTo(-OT_MX - 4, 80);
    c.lineTo(-OT_MX - 4, TEETH[0].y0 + TEETH[0].h - 1.6);
    for (let i = 0; i < TEETH.length; i++) {
      const T = TEETH[i], yb = T.y0 + T.h, xl = T.xc - T.w / 2, xr = T.xc + T.w / 2;
      c.lineTo(xl, yb - 2.2); c.quadraticCurveTo(T.xc, yb + 1.4, xr, yb - 2.2);
      if (i < TEETH.length - 1) { const N2 = TEETH[i + 1]; c.lineTo((xr + N2.xc - N2.w / 2) / 2, Math.min(yb, N2.y0 + N2.h) - 3.6); }
    }
    c.lineTo(OT_MX + 4, TEETH[TEETH.length - 1].y0 + TEETH[TEETH.length - 1].h - 1.6); c.lineTo(OT_MX + 4, 80); c.closePath();
    c.fillStyle = OTP.gum; c.fill();
    // the teeth, in front of the gum's points but standing in it (their roots hidden)
    for (const T of TEETH) {
      rrect(c, T.xc - T.w / 2, T.y0, T.w, T.h, 1.5); c.fillStyle = mixHex(OTP.tooth, '#C9C3DA', 0.55 * T.u * T.u); c.fill();
    }
    // the gum laps over each tooth's foot again (the scallop's dips), drawn as its edge line
    paint(() => {
      c.lineWidth = 0.9; c.strokeStyle = OTP.gumDk; c.lineCap = 'round';
      for (let i = 0; i < TEETH.length; i++) { const T = TEETH[i], yb = T.y0 + T.h; c.beginPath(); c.moveTo(T.xc - T.w / 2, yb - 2.2); c.quadraticCurveTo(T.xc, yb + 1.4, T.xc + T.w / 2, yb - 2.2); c.stroke(); }
      c.fillStyle = 'rgba(255,255,255,0.75)'; for (const T of TEETH) if (T.u < 0.6) c.fillRect(T.xc - T.w * 0.3, T.y0 + 0.9, T.w * 0.18, T.h * 0.45);
      // the dark of the mouth above the teeth's edges, under the upper lip
      c.fillStyle = 'rgba(40,6,16,0.55)'; for (const x of XS) c.fillRect(x - 1.1, upY(x), 2.2, 1.1);
    });
    c.restore();
  }
  // the lower lip: its wet inside shows along the top as it rolls out under the pull
  c.beginPath(); c.moveTo(cxo(-1), cy(-1)); for (const p of top) c.lineTo(p[0], p[1]); c.lineTo(cxo(1), cy(1)); for (let i = bot.length - 1; i >= 0; i--) c.lineTo(bot[i][0], bot[i][1]); c.closePath(); c.fillStyle = OTP.lip; c.fill();
  paint(() => {
    c.save(); c.beginPath(); c.moveTo(cxo(-1), cy(-1)); for (const p of top) c.lineTo(p[0], p[1]); c.lineTo(cxo(1), cy(1)); for (let i = bot.length - 1; i >= 0; i--) c.lineTo(bot[i][0], bot[i][1]); c.closePath(); c.clip();
    c.beginPath(); c.moveTo(top[0][0], top[0][1]); for (let i = 0; i <= N; i++) { const x = top[i][0], k = clamp(dAt(x) * 1.3); c.lineTo(x, top[i][1] + (thick(x) * 0.55) * k); } for (let i = N; i >= 0; i--) c.lineTo(top[i][0], top[i][1] - 1); c.closePath();
    c.fillStyle = '#F7A1A0'; c.fill();
    c.beginPath(); for (let i = 7; i <= N - 7; i++) { const x = top[i][0], k = clamp(dAt(x) * 1.3); const y = top[i][1] + thick(x) * 0.22 * k + 0.9; if (i === 7) c.moveTo(x, y); else c.lineTo(x, y); } c.lineWidth = 1.3; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,240,236,0.9)'; c.stroke();
    c.restore();
    c.beginPath(); for (let i = 3; i <= N - 3; i++) { const [x, y] = bot[i]; if (i === 3) c.moveTo(x, y + 1.4); else c.lineTo(x, y + 1.4); } c.lineWidth = 1.5; c.strokeStyle = 'rgba(160,84,64,0.55)'; c.stroke();
  });
  // the upper lip (it never moves): a cupid's bow over the line
  c.beginPath(); c.moveTo(cxo(-1) - 1, cy(-1) - 0.5); c.bezierCurveTo(-24, OT_MY - 5.5, -10, OT_MY - 7.8, -4.5, OT_MY - 8.6); c.quadraticCurveTo(0, OT_MY - 6.2, 4.5, OT_MY - 8.6);
  c.bezierCurveTo(10, OT_MY - 7.8, 24, OT_MY - 5.5, cxo(1) + 1, cy(1) - 0.5);
  for (let i = N; i >= 0; i--) { const x = XS[i]; c.lineTo(x, upY(x)); } c.closePath(); c.fillStyle = OTP.lipDk; c.fill();
  paint(() => {
    c.beginPath(); c.moveTo(cxo(-1), cy(-1)); for (const x of XS) c.lineTo(x, upY(x)); c.lineTo(cxo(1), cy(1)); c.lineWidth = 1.8; c.lineCap = 'round'; c.strokeStyle = 'rgba(90,28,30,0.85)'; c.stroke();
    for (const s of [-1, 1]) { const d = otDS(s, o); c.beginPath(); c.moveTo(cxo(s) - s * 1.5, cy(s) - 4.5 - 2 * d); c.quadraticCurveTo(cxo(s) + s * 5.5, cy(s) + 1 + 2 * d, cxo(s) + s * 2, cy(s) + 6 + 6 * d); c.lineWidth = 2; c.strokeStyle = 'rgba(150,78,54,0.8)'; c.stroke(); }
    // the chin bunches under a pulled side
    for (const s of [-1, 1]) { const d = otDS(s, o); if (d < 0.15) continue; c.globalAlpha = clamp(d * 1.4); for (const [a, r] of [[0, 9], [1, 6]]) { c.beginPath(); c.arc(s * (14 + 3 * a), 68 + 3 * d + 3 * a, r, Math.PI * 0.15, Math.PI * 0.85); c.lineWidth = 1.5; c.strokeStyle = 'rgba(160,84,60,0.65)'; c.stroke(); } c.globalAlpha = 1; }
  });
  return { top, bot };
}
// strain marks: lines between nose and mouth that deepen on a pulled side, and sweat
function otStrainMarks(c, o) {
  paint(() => {
    for (const s of [-1, 1]) { const d = Math.max((s > 0 ? o.dL : o.dR) || 0, (o.strain || 0) * 0.6); if (d < 0.1) continue;
      c.globalAlpha = clamp(d); c.beginPath(); c.moveTo(s * 15, 24); c.quadraticCurveTo(s * 33, 30, s * 37, 50 + 4 * d); c.lineWidth = 2.2; c.lineCap = 'round'; c.strokeStyle = 'rgba(170,92,62,0.7)'; c.stroke(); c.globalAlpha = 1; }
    if (o.sweat > 0.05) { const y = -40 + 30 * ((o.sweatT || 0) % 1); c.globalAlpha = clamp(o.sweat); c.beginPath(); c.moveTo(-50, y - 9); c.quadraticCurveTo(-44, y + 2, -50, y + 6); c.quadraticCurveTo(-56, y + 2, -50, y - 9); c.fillStyle = '#BFEFFF'; c.fill(); c.lineWidth = 1.4; c.strokeStyle = '#5FA9D6'; c.stroke(); c.globalAlpha = 1; }
  });
}
function otHead(c, o = {}) {
  for (const s of [-1, 1]) { ellipse(c, s * 63, 5, 13, 18, OTP.skinSh); paint(() => ellipse(c, s * 64, 5, 7, 11, '#B8704F')); }
  otHeadPath(c);
  const g = c.createRadialGradient(-18, -10, 12, 0, 8, 96); g.addColorStop(0, OTP.skinHi); g.addColorStop(0.5, OTP.skin); g.addColorStop(1, OTP.skinSh); c.fillStyle = g; c.fill();
  otHair(c);
  paint(() => {
    ellipse(c, -42, 25, 13, 8.5, 'rgba(255,96,96,0.26)'); ellipse(c, 42, 25, 13, 8.5, 'rgba(255,96,96,0.26)');
    if (o.flush > 0.02) { ellipse(c, -40, 20, 20, 13, rgba('#FF4D5E', 0.22 * o.flush)); ellipse(c, 40, 20, 20, 13, rgba('#FF4D5E', 0.22 * o.flush)); }
    for (const s of [-1, 1]) { c.save(); c.translate(s * OT_EYE[0], OT_EYE[1]); otBrow(c, s, o); c.restore(); }
    otNose(c, o.flare || 0);
    for (const s of [-1, 1]) { c.save(); c.translate(s * OT_EYE[0], OT_EYE[1] + 2.6); otEye(c, s, o); c.restore(); }
    otStrainMarks(c, o);
    o.mouthOut = otMouth(c, o);
  });
}

// ---------------------------------------------------------------- the neck (with its cords), the sweater, the bib
// cords 0..1: the two bands a side stand out (they show when you pull your lower lip down hard); twang: a wobble that dies
function otNeckCordPath(s, i) { const x0 = s * (9 + 10 * i), x1 = s * (14 + 17 * i); return [[x0, 74], [lerp(x0, x1, 0.45), 104], [x1, 146]]; }
function otNeck(c, t, o) {
  const cd = o.cords || 0;
  c.beginPath(); c.moveTo(-32, 40); c.lineTo(-35, 152); c.lineTo(35, 152); c.lineTo(32, 40); c.closePath();
  const g = c.createLinearGradient(-36, 0, 36, 0); g.addColorStop(0, OTP.skinSh); g.addColorStop(0.3, OTP.skin); g.addColorStop(0.7, OTP.skin); g.addColorStop(1, OTP.skinSh); c.fillStyle = g; c.fill();
  paint(() => {
    const sh = c.createLinearGradient(0, 66, 0, 98); sh.addColorStop(0, 'rgba(150,70,50,0.55)'); sh.addColorStop(1, 'rgba(150,70,50,0)'); c.fillStyle = sh; c.fillRect(-40, 62, 80, 40);   // under the jaw
    ellipse(c, 0, 118, 7, 5, rgba(OTP.skinSh, 0.7));                                                     // the Adam's apple
    if (cd > 0.02) {
      for (const s of [-1, 1]) for (const i of [0, 1]) {
        const P = otNeckCordPath(s, i), w = (o.twang || 0) * 3.5 * Math.sin(t * 70 + i * 2 + s), Q = P.map(([x, y], k) => [x + (k === 1 ? w : 0), y]);
        const k = clamp(cd), ww = 2.4 + 3.4 * k;
        const path = (dx) => { c.beginPath(); c.moveTo(Q[0][0] + dx, Q[0][1]); c.quadraticCurveTo(Q[1][0] + dx, Q[1][1], Q[2][0] + dx, Q[2][1]); };
        c.globalAlpha = clamp(cd * 1.3); c.lineCap = 'round';
        path(s * (1.2 + 1.6 * k)); c.lineWidth = ww + 1.5; c.strokeStyle = 'rgba(140,66,44,0.75)'; c.stroke();
        path(0); c.lineWidth = ww; c.strokeStyle = '#F7C6A3'; c.stroke();
        path(-s * 0.9); c.lineWidth = Math.max(1, ww * 0.3); c.strokeStyle = 'rgba(255,238,222,0.95)'; c.stroke();
        c.globalAlpha = 1;
      }
    }
  });
}
// the sweater from the shoulders down, a ribbed crew neck, a band of snowflakes, and the paper bib on its chain
function otSweater(c, t, o) {
  const tg = o.tug || 0;
  c.beginPath(); c.moveTo(-40, 132); c.bezierCurveTo(-96, 136, -150, 150, -168, 196); c.lineTo(-190, 470); c.lineTo(190, 470); c.lineTo(168, 196); c.bezierCurveTo(150, 150, 96, 136, 40, 132); c.closePath();
  const g = c.createLinearGradient(0, 130, 0, 470); g.addColorStop(0, OTP.knitHi); g.addColorStop(0.35, OTP.knit); g.addColorStop(1, OTP.knitDk); c.fillStyle = g; c.fill();
  paint(() => {
    // the knit: little v stitches; a red band with white snowflakes
    c.lineWidth = 1.5; c.strokeStyle = 'rgba(10,60,36,0.35)';
    for (let y = 205; y < 470; y += 12) for (let x = -176 + ((y / 12) % 2) * 6; x < 176; x += 12) { c.beginPath(); c.moveTo(x - 3.5, y - 3); c.lineTo(x, y + 2); c.lineTo(x + 3.5, y - 3); c.stroke(); }
    c.fillStyle = OTP.knitRed; c.fillRect(-180, 168 - 9 * tg, 360, 30 + 3 * tg);
    for (let x = -160; x <= 160; x += 32) { c.save(); c.translate(x, 183 - 8 * tg); c.strokeStyle = OTP.knitW; c.lineWidth = 2.2; c.lineCap = 'round'; for (let k = 0; k < 3; k++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(-8, 0); c.lineTo(8, 0); c.stroke(); } c.restore(); }
  });
  // the crew neck rib
  c.save(); c.translate(0, -6 * tg);
  c.beginPath(); c.moveTo(-44, 128); c.quadraticCurveTo(0, 162, 44, 128); c.lineTo(50, 140); c.quadraticCurveTo(0, 178, -50, 140); c.closePath(); c.fillStyle = OTP.knitDk; c.fill();
  paint(() => { c.lineWidth = 1.4; c.strokeStyle = 'rgba(255,255,255,0.22)'; for (let i = -10; i <= 10; i++) { const u = i / 10, x = 47 * u, y0 = 132 + 18 * (1 - u * u), y1 = y0 + 11; c.beginPath(); c.moveTo(x * 0.94, y0); c.lineTo(x, y1); c.stroke(); } });
  c.restore();
  if (o.bib !== false) {
    // the chain round the neck and the bib clipped on, swinging a little
    const sw = 2.5 * Math.sin(t * loopW(1.9));
    paint(() => { c.fillStyle = OTP.chain; for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const u = i / 8; circle(c, s * lerp(46, 86, u) + sw * u, lerp(150, 214, u * u), 2.4, OTP.chain); } });
    c.save(); c.translate(sw, 0); c.rotate(0.01 * Math.sin(t * loopW(1.9)));
    rrect(c, -98, 210, 196, 150, 10); c.fillStyle = OTP.bib; c.fill();
    paint(() => { c.fillStyle = OTP.bibHi; c.fillRect(-98, 210, 196, 20); c.strokeStyle = OTP.bibDk; c.lineWidth = 1.6; for (let y = 240; y < 356; y += 14) { c.beginPath(); c.moveTo(-90, y); c.lineTo(90, y); c.stroke(); } for (const s of [-1, 1]) { rrect(c, s * 86 - 7, 204, 14, 18, 3); c.fillStyle = '#9AA6B8'; c.fill(); } });
    c.restore();
  }
}
// a hand: wrist at (x, y), pointing along ang (radians), s = size (head units), side = which hand (mirror); kind 'flat' | 'grip'
function otHand(c, x, y, s, ang, side, o = {}) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s * side);
  const curl = o.curl || 0;
  c.lineCap = 'round';
  for (const [dy, L] of [[-10, 30], [-3.5, 34], [3, 32], [9, 26]]) {
    const ex = 22 + L * (1 - 0.45 * curl), ey = dy * 1.15 + L * 0.35 * curl;
    line(c, 20, dy, ex, ey, 7.6, OTP.skinSh); line(c, 20, dy, ex - 0.6, ey - 0.4, 6.2, OTP.skin);
  }
  line(c, 6, -12, 20, -24, 8, OTP.skin);              // the thumb
  ellipse(c, 10, 0, 17, 15, OTP.skin);
  paint(() => { for (const [dy, L] of [[-10, 30], [-3.5, 34], [3, 32], [9, 26]]) { const ex = 22 + L * (1 - 0.45 * curl); ellipse(c, ex - 2.5, dy * 1.15 + L * 0.35 * curl, 2.6, 2.2, OTP.skinHi); } });
  // the cuff of the sweater
  rrect(c, -22, -15, 20, 30, 5); c.fillStyle = OTP.knitDk; c.fill();
  c.restore();
}
// the whole man, head and shoulders: everything in head units round the middle of his head
function otMan(c, t, o = {}) {
  otNeck(c, t, o);
  otSweater(c, t, o);
  c.save(); c.translate(o.headDX || 0, o.headDY || 0); c.rotate(o.headRot || 0); otHead(c, o);
  if (o.chinGlass > 0.01) otChinGlass(c, t, o);
  if (o.sheetGlass > 0.01) otSheetGlass(c, t, o);
  c.restore();
  if (o.hands) o.hands(c);
}

// ---------------------------------------------------------------- the chin as glass: the lip's two pullers hold hands
// o.chinGlass 0..1 (the lens opens), o.hold 0..1 (their hands reach and clasp), o.bob (a little bow), o.heart; o.dL / o.dR pull
function otLipBot(M, x) {       // the lower lip's bottom edge at x (head units), from otMouth's outline
  const B = M.bot; if (x <= B[0][0]) return B[0][1]; if (x >= B[B.length - 1][0]) return B[B.length - 1][1];
  for (let i = 1; i < B.length; i++) if (x <= B[i][0]) { const u = (x - B[i - 1][0]) / (B[i][0] - B[i - 1][0]); return lerp(B[i - 1][1], B[i][1], u); }
  return B[B.length - 1][1];
}
function otPuller(c, s, o, M, t) {
  const d = (s > 0 ? o.dL : o.dR) || 0, other = (s > 0 ? o.dR : o.dL) || 0, bob = (o.bob || 0) * Math.sin(Math.PI * clamp((t - (o.bobT || 0)) / 0.3 + (s > 0 ? 0 : -0.25)));
  const A = [s * 3, otLipBot(M, s * 3) - 1.5 - bob], D = [s * 25, otLipBot(M, s * 25) - 1.5 - bob], B = [s * 15, 88], C = [s * 38, 86];
  const shape = () => { c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(D[0], D[1]); c.quadraticCurveTo(s * 35, (D[1] + C[1]) / 2, C[0], C[1]); c.quadraticCurveTo(s * 27, 93, B[0], B[1]); c.quadraticCurveTo(s * 6, (A[1] + B[1]) / 2 + 3, A[0], A[1]); c.closePath(); };
  shape(); const g = c.createLinearGradient(0, 90, 0, A[1]); g.addColorStop(0, OTP.muscDk); g.addColorStop(1, '#FF5A62'); c.fillStyle = g; c.fill();
  paint(() => {
    c.save(); shape(); c.clip();
    c.lineWidth = 0.9; c.strokeStyle = rgba(OTP.muscHi, 0.7); c.lineCap = 'round';
    for (let i = 1; i < 7; i++) { const u = i / 7; c.beginPath(); c.moveTo(lerp(A[0], D[0], u), lerp(A[1], D[1], u)); c.lineTo(lerp(B[0], C[0], u), lerp(B[1], C[1], u)); c.stroke(); }
    if (d > 0.15) { c.globalAlpha = clamp(d); for (let i = 1; i <= 3; i++) { const u = i / 4, y = lerp((A[1] + D[1]) / 2, 88, u); c.beginPath(); c.moveTo(s * 2, y); c.quadraticCurveTo(s * 20, y + 1.8, s * 40, y); c.lineWidth = 1.2; c.strokeStyle = 'rgba(255,225,225,0.9)'; c.stroke(); } c.globalAlpha = 1; }
    c.restore();
    shape(); c.lineWidth = 1.3; c.strokeStyle = '#8E1426'; c.stroke();
    // a little face: a gritted grin when it leads the pull, a round "oh" and raised brows when it is dragged along
    const fx = s * 20, fy = lerp((A[1] + D[1]) / 2, 87, 0.42), lead = d - other > 0.04 && d > 0.3, dragged = other - d > 0.04 && d > 0.25;
    const er = dragged ? 2.7 : 2.3;
    for (const e of [-1, 1]) { circle(c, fx + e * 3.6, fy - 1.6, er, '#FFFFFF'); circle(c, fx + e * 3.6 + (dragged ? 0 : s * 0.5), fy - 1.4, er * 0.52, '#2A0A10'); }
    if (dragged) for (const e of [-1, 1]) { c.beginPath(); c.moveTo(fx + e * 5.6, fy - 5.6); c.lineTo(fx + e * 1.8, fy - 6.6); c.lineWidth = 0.9; c.strokeStyle = '#2A0A10'; c.stroke(); }
    if (lead) { for (const e of [-1, 1]) { c.beginPath(); c.moveTo(fx + e * 5.8, fy - 5.2); c.lineTo(fx + e * 1.6, fy - 3.8); c.lineWidth = 0.9; c.strokeStyle = '#2A0A10'; c.stroke(); }
      rrect(c, fx - 3.8, fy + 1.8, 7.6, 3, 0.9); c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = 0.6; c.strokeStyle = '#2A0A10'; c.stroke(); c.beginPath(); c.moveTo(fx - 3.8, fy + 3.3); c.lineTo(fx + 3.8, fy + 3.3); c.stroke(); }
    else if (dragged) { ellipse(c, fx, fy + 3.2, 1.9, 2.4, '#2A0A10'); }
    else { c.beginPath(); c.arc(fx, fy + 1.2, 2.6, 0.25, Math.PI - 0.25); c.lineWidth = 0.9; c.strokeStyle = '#2A0A10'; c.stroke(); }
  });
  return { A, D };
}
function otChinGlass(c, t, o) {
  const k = clamp(o.chinGlass), sc = E.outBack(k, 1.4), rx = 47 * sc, ry = 32 * sc, cy = 66, M = o.mouthOut;
  if (rx < 1 || !M) return;
  c.save();
  c.beginPath(); c.ellipse(0, cy, rx, ry, 0, 0, Math.PI * 2); c.clip();
  const g = c.createRadialGradient(0, cy - 8, 4, 0, cy, 52); g.addColorStop(0, '#F0FAFF'); g.addColorStop(1, '#BDE8FF'); c.fillStyle = g; c.fillRect(-52, cy - 36, 104, 74);
  // the jaw bone along the bottom, the roots of the bottom teeth faint above it
  c.beginPath(); c.moveTo(-52, 90); c.quadraticCurveTo(0, 80, 52, 90); c.lineTo(52, 104); c.lineTo(-52, 104); c.closePath(); c.fillStyle = OTP.bone; c.fill();
  paint(() => { c.lineWidth = 1.2; c.strokeStyle = OTP.boneDk; c.beginPath(); c.moveTo(-52, 90); c.quadraticCurveTo(0, 80, 52, 90); c.stroke(); });
  // the lower lip, drawn again in the glass (the pullers hang from it)
  c.beginPath(); c.moveTo(M.top[0][0], M.top[0][1]); for (const p of M.top) c.lineTo(p[0], p[1]); for (let i = M.bot.length - 1; i >= 0; i--) c.lineTo(M.bot[i][0], M.bot[i][1]); c.closePath();
  c.fillStyle = '#F29A8C'; c.fill(); paint(() => { c.lineWidth = 1; c.strokeStyle = OTP.lipDk; c.stroke(); });
  const L = otPuller(c, 1, o, M, t), R = otPuller(c, -1, o, M, t);
  // their hands: a short arm from each inner top corner, white gloves that meet and clasp in the middle
  const hold = clamp(o.hold || 0);
  if (hold > 0.01) {
    const my = (L.A[1] + R.A[1]) / 2 + 3.5;
    for (const [s, P] of [[1, L.A], [-1, R.A]]) {
      const hx = lerp(P[0] + s * 9, s * 2.4, hold), hy = lerp(P[1] + 9, my, hold);
      c.beginPath(); c.moveTo(P[0] + s * 1.5, P[1] + 3); c.quadraticCurveTo((P[0] + hx) / 2 + s * 2, Math.max(P[1], hy) + 3, hx, hy); c.lineWidth = 2.4; c.lineCap = 'round'; c.strokeStyle = OTP.musc; c.stroke();
      circle(c, hx, hy, 3.4, '#FFFFFF'); paint(() => { c.lineWidth = 0.7; c.strokeStyle = '#8F96AE'; c.beginPath(); c.arc(hx, hy, 3.4, 0, Math.PI * 2); c.stroke(); });
    }
    if (o.heart > 0.02) { const hk = clamp(o.heart), y = my - 9 - 9 * hk; otHeartShape(c, 0, y, 3.4 + 2.6 * E.outBack(clamp(hk * 1.6)), '#FF3D7A'); }
  }
  c.restore();
  paint(() => { c.beginPath(); c.ellipse(0, cy, rx, ry, 0, 0, Math.PI * 2); c.lineWidth = 2.2; c.strokeStyle = '#FFFFFF'; c.stroke(); c.beginPath(); c.ellipse(0, cy, rx * 0.88, ry * 0.84, 0, 3.55, 4.35); c.lineWidth = 1.6; c.strokeStyle = 'rgba(255,255,255,0.85)'; c.stroke(); });
}
function otHeartShape(c, x, y, r, col) {
  c.beginPath(); c.moveTo(x, y + r * 0.9); c.bezierCurveTo(x - r * 1.6, y - r * 0.1, x - r * 0.7, y - r * 1.3, x, y - r * 0.45); c.bezierCurveTo(x + r * 0.7, y - r * 1.3, x + r * 1.6, y - r * 0.1, x, y + r * 0.9); c.closePath(); c.fillStyle = col; c.fill();
}

// ---------------------------------------------------------------- the neck and chest as glass: one thin sheet from the lip to the chest
// o.sheetGlass 0..1 (the glass opens downward from the jaw), o.sheetGlow 0..1 (a light runs down it to the chest), o.chestGlow 0..1
function otSheetPath(c, s, M) {
  const yi = M ? otLipBot(M, s * 6) - 1 : 58, yo = M ? otLipBot(M, s * 30) : 56;
  c.beginPath(); c.moveTo(s * 6, yi); c.quadraticCurveTo(s * 20, yi + 2, s * 34, yo + 1);
  c.bezierCurveTo(s * 50, 76, s * 58, 120, s * 102, 234);
  c.lineTo(s * 30, 262); c.bezierCurveTo(s * 22, 196, s * 10, 112, s * 6, yi); c.closePath();
}
// the window: from the jaw line down the neck, then out over the top of the chest (a cutaway through the sweater)
function otSheetWindow(c) {
  c.moveTo(-41, 62); c.bezierCurveTo(-29, 74, -14, 79, 0, 79); c.bezierCurveTo(14, 79, 29, 74, 41, 62);
  c.lineTo(34, 126); c.bezierCurveTo(60, 131, 100, 140, 113, 176); c.bezierCurveTo(126, 212, 122, 262, 86, 284);
  c.bezierCurveTo(54, 300, -54, 300, -86, 284); c.bezierCurveTo(-122, 262, -126, 212, -113, 176); c.bezierCurveTo(-100, 140, -60, 131, -34, 126);
  c.closePath();
}
function otSheetGlass(c, t, o) {
  const k = clamp(o.sheetGlass), M = o.mouthOut, Y1 = lerp(40, 300, E.inOutSine(k));
  c.save();
  c.beginPath(); c.rect(-200, 30, 400, Y1 - 30); c.clip();
  // the window's glass: cool, lighter in the middle, the windpipe's rings and the collarbones inside
  c.save(); c.beginPath(); otSheetWindow(c); c.clip();
  const gw = c.createRadialGradient(0, 150, 10, 0, 170, 170); gw.addColorStop(0, '#CFEDFC'); gw.addColorStop(1, '#8FCBEA'); c.fillStyle = gw; c.fillRect(-200, 50, 400, 260);
  for (let y = 90; y < 150; y += 9) { rrect(c, -9, y, 18, 5, 2.5); c.fillStyle = '#FFFFFF'; c.fill(); paint(() => { c.lineWidth = 1; c.strokeStyle = '#B58C96'; c.stroke(); }); }
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 12, 160); c.bezierCurveTo(s * 44, 150, s * 80, 162, s * 110, 152); c.lineWidth = 9; c.lineCap = 'round'; c.strokeStyle = OTP.bone; c.stroke(); paint(() => { c.lineWidth = 1.3; c.strokeStyle = OTP.boneDk; c.stroke(); }); }
  c.restore();
  // the two sheets, from the lower lip (over the chin) down through the window
  c.save(); c.beginPath(); otSheetWindow(c); c.rect(-42, 40, 84, 42); c.clip();
  for (const s of [-1, 1]) {
    otSheetPath(c, s, M); c.fillStyle = OTP.musc; c.fill();
    c.save(); otSheetPath(c, s, M); c.clip();
    paint(() => { c.lineWidth = 1.4; c.strokeStyle = OTP.muscHi; for (let i = 0; i <= 10; i++) { const u = i / 10; c.beginPath(); c.moveTo(s * lerp(6, 34, u), lerp(58, 56, u)); c.quadraticCurveTo(s * lerp(14, 58, u), lerp(150, 122, u), s * lerp(30, 102, u), lerp(262, 234, u)); c.stroke(); } });
    if (o.sheetGlow > 0.01 && o.sheetGlow < 1) { const y = lerp(50, 290, o.sheetGlow); const gg = c.createLinearGradient(0, y - 70, 0, y + 14); gg.addColorStop(0, 'rgba(255,244,170,0)'); gg.addColorStop(0.82, 'rgba(255,244,170,1)'); gg.addColorStop(1, 'rgba(255,244,170,0)'); c.fillStyle = gg; c.fillRect(-200, y - 70, 400, 84); }
    if (o.chestGlow > 0.01) { const gg = c.createRadialGradient(s * 66, 240, 4, s * 66, 240, 74); gg.addColorStop(0, rgba('#FFE36A', o.chestGlow)); gg.addColorStop(1, 'rgba(255,227,106,0)'); c.fillStyle = gg; c.fillRect(-200, 140, 400, 170); }
    c.restore();
    paint(() => { otSheetPath(c, s, M); c.lineWidth = 2; c.strokeStyle = OTP.muscDk; c.stroke(); });
  }
  c.restore();
  // the rim and two glints: it is a window
  paint(() => {
    c.beginPath(); otSheetWindow(c); c.lineWidth = 8; c.strokeStyle = '#7CC8EE'; c.stroke(); c.lineWidth = 3.4; c.strokeStyle = '#FFFFFF'; c.stroke();
    c.lineCap = 'round'; c.strokeStyle = '#FFFFFF';
    c.lineWidth = 4; c.beginPath(); c.moveTo(-102, 212); c.lineTo(-84, 188); c.stroke();
    c.lineWidth = 2.5; c.beginPath(); c.moveTo(-96, 236); c.lineTo(-72, 206); c.stroke();
  });
  c.restore();
  if (k < 0.99) paint(() => { c.save(); c.beginPath(); otSheetWindow(c); c.clip(); c.beginPath(); c.moveTo(-180, Y1); c.lineTo(180, Y1); c.lineWidth = 2.4; c.strokeStyle = '#FFFFFF'; c.stroke(); c.restore(); });
}
// where a point in head units lands on screen, for a man drawn at (x, y) with scale S under the camera cam (world coords)
function otPt(cam, x, y, S, hx, hy) { return toScreen(cam, x + hx * S, y + hy * S); }
