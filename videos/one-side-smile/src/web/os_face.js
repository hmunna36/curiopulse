// one-side-smile (30 Nov 2026): his face, able to smile with ONE side (a closed-lip smirk) while the other corner tries to
// stay still, the full real grin with teeth, the cowboy hat, and the glass cheeks with the two smile strings.
// Built on elvis-lip's elface.js (the lids, the crow's feet, the sweat bead). drawFace below REPLACES the rig's (character.js;
// a function declaration loaded later wins), so every shot's face gets it.
// Face fields (all optional, head units; s = -1 his right side = screen-left, +1 his left side = screen-right):
//   smL / smR 0..1      a closed smile on that side: the corner goes up and out, the cheek bunches up, that eye narrows a bit
//   grin 0..1           the real grin: the mouth opens on both sides, teeth, both cheeks up, both eyes crinkle
//   strainR / strainL   effort to keep that side still: that brow climbs, a tremor, a sweat bead at that temple
//   hat                 the cowboy hat (true, or {tip: angle})
//   xr: {k, pullL, pullR, slackR, gold, goldK}   the glass cheeks: one red smile string from each mouth corner up to the
//                       cheekbone and on up past the temple (the scene draws the rest, up to the puppet bar); pullL/pullR
//                       0..1 how hard that string is pulled (it glows and bunches); slackR 0..1 the screen-left string goes
//                       slack and grey (the stroke beat); goldK 0..1 a gold string beside each red one (the joke wiring)
//   holdBlink           the automatic blinks are ignored
'use strict';

const OS_LIDLINE = '#6A3526', OS_MUS = '#E2344E', OS_MUS_HI = '#FF8AA0', OS_GOLD = '#FFC93A', OS_GOLD_HI = '#FFF1A8';
const OS_HAT = { felt: '#B8743A', feltHi: '#D9965A', feltSh: '#7E4A22', band: '#5A2414', star: '#FFD447' };

function osSm(f, s) { return clamp((s < 0 ? f.smR : f.smL) || 0); }
function osLidGeom(f, s) {
  const blBase = f.holdBlink ? 0 : (f.blink || 0);
  const g = clamp(f.grin || 0), sm = osSm(f, s);
  const sq = clamp(Math.max(0.42 * sm, 0.78 * g) + ((s < 0 ? f.sqR : f.sqL) || 0));
  const up = Math.max(blBase, 0.34 * sq), lo = 0.42 * sq;
  return { up, lo, sq };
}
// where a mouth corner sits (head units, the mouth's own frame at y 40): up and out with the smile
function osCorner(f, s) {
  const sm = osSm(f, s), k = Math.max(sm, clamp(f.grin || 0)), strain = clamp((s < 0 ? f.strainR : f.strainL) || 0);
  return [s * (17 + 6 * k - 1.5 * strain * (1 - clamp(sm / 0.3))), -13 * k + 2.5 * strain * (1 - clamp(sm / 0.3))];
}

function drawFace(c, f, pal) {
  const smL = osSm(f, 1), smR = osSm(f, -1), g = clamp(f.grin || 0);
  if (f.hat) osHat(c, f);
  // cheeks: the apple bunches up on a smiling side
  for (const s of [-1, 1]) {
    const k = Math.max(osSm(f, s), g);
    ellipse(c, s * 37, 25 - 8 * k, 11 + 4 * k, 7 + 3 * k, `rgba(255,105,105,${0.26 + 0.22 * k})`);
    if (k > 0.25) ellipse(c, s * 35, 20 - 8 * k, 4.5, 2.4, `rgba(255,235,225,${0.5 * (k - 0.25)})`);
  }
  const lid = pal.skin[0] === '#' && pal.skinSh[0] === '#' ? mixHex(pal.skin, pal.skinSh, 0.3) : pal.skinSh;
  for (const s of [-1, 1]) {
    const G = osLidGeom(f, s), ex = s * 24, ey = -2, ry = 16 * (f.eyeOpen || 1), bl = G.up;
    const gL = clamp(((f.grin || 0) - 0.55) / 0.25);
    if (gL > 0.5 && bl < 0.93) {   // laughing: the eye closes into a happy arc, the cheek pushes up under it
      c.beginPath(); c.moveTo(ex - 15, ey + 4); c.quadraticCurveTo(ex, ey - 12, ex + 15, ey + 4);
      c.lineWidth = 5; c.strokeStyle = '#3A1E14'; c.lineCap = 'round'; c.stroke();
      for (let i = -1; i <= 1; i++) line(c, ex + s * 18, ey + i * 6, ex + s * (25 + 3 * Math.abs(i)), ey - 2 + i * 9, 2.4, 'rgba(120,60,40,0.7)');
    } else if (bl >= 0.93) {
      c.beginPath(); c.moveTo(ex - 14, ey - 1); c.quadraticCurveTo(ex, ey + 9, ex + 14, ey - 1);
      c.lineWidth = 4.5; c.strokeStyle = '#5A2E22'; c.lineCap = 'round'; c.stroke();
    } else {
      ellipse(c, ex, ey, 14, ry, '#FFFFFF');
      const lx = (f.lookX || 0) * 5, ly = (f.lookY || 0) * Math.min(7, ry * 0.45);
      circle(c, ex + lx, ey + ly, 7.5 * (f.pupil || 1), pal.pupil);
      circle(c, ex + lx - 2.2, ey + ly - 2.8, 2.6, '#FFFFFF');
      if (bl > 0.01 || G.lo > 0.01) {
        c.save(); c.beginPath(); c.ellipse(ex, ey, 15, ry + 1, 0, 0, Math.PI * 2); c.clip();
        if (bl > 0.01) {
          c.fillStyle = lid; c.fillRect(ex - 16, ey - ry - 2, 32, (2 * ry + 2) * bl + 1);
          line(c, ex - 15, ey - ry + (2 * ry) * bl, ex + 15, ey - ry + (2 * ry) * bl, 3.5, OS_LIDLINE);
        }
        if (G.lo > 0.01) {   // the lower lid pushed up by the cheek: the smile's squint
          const yl = ey + ry - (2 * ry) * G.lo;
          c.fillStyle = lid; c.beginPath(); c.moveTo(ex - 16, ey + ry + 2); c.lineTo(ex - 16, yl + 3); c.quadraticCurveTo(ex, yl - 4, ex + 16, yl + 3); c.lineTo(ex + 16, ey + ry + 2); c.closePath(); c.fill();
          c.beginPath(); c.moveTo(ex - 15, yl + 3); c.quadraticCurveTo(ex, yl - 4, ex + 15, yl + 3); c.lineWidth = 2.6; c.strokeStyle = 'rgba(150,70,50,0.7)'; c.stroke();
        }
        c.restore();
      }
      if (G.sq > 0.1) for (let i = -1; i <= 1; i++)   // crow's feet
        line(c, ex + s * 18, ey + i * 6, ex + s * (25 + 3 * Math.abs(i)), ey - 2 + i * 9, 2.3, `rgba(120,60,40,${0.65 * G.sq})`);
    }
    // the brow: a strained side climbs (fighting to hold that corner still) with a small tremor
    const strain = clamp((s < 0 ? f.strainR : f.strainL) || 0);
    const trem = strain * 1.2 * Math.sin((f._t || 0) * 53 + s);
    const by = -30 - ((f.browY || 0) + ((s < 0 ? f.browR : f.browL) || 0)) * 8 + 3 * G.sq - 9 * strain + trem;
    if (!f.noBrows) line(c, s * 11, by - (f.browTilt || 0) * 7 + 2 * strain, s * 37, by + (f.browTilt || 0) * 3 - 4 * strain, 7.5, pal.hair);
  }
  // effort: a bead of sweat at the temple of the side he is holding still
  for (const s of [-1, 1]) {
    const st = clamp((s < 0 ? f.strainR : f.strainL) || 0);
    if (st <= 0.35) continue;
    const k = clamp((st - 0.35) / 0.45);
    c.save(); c.scale(s, 1);
    c.beginPath(); c.moveTo(52, -26); c.quadraticCurveTo(58, -14, 52, -10); c.quadraticCurveTo(46, -14, 52, -26);
    c.fillStyle = `rgba(170,225,255,${0.95 * k})`; c.fill(); circle(c, 50.5, -15, 1.6, `rgba(255,255,255,${k})`);
    c.restore();
  }
  // the nose (a smile pulls nothing here)
  ellipse(c, 0, 16, 8, 6, 'rgba(190,110,80,0.55)');
  for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 7, 18.5, 3.6, s < 0 ? 1.9 : -0.6, s < 0 ? 3.7 : 1.2); c.lineWidth = 1.8; c.strokeStyle = 'rgba(150,72,50,0.4)'; c.stroke(); }
  ellipse(c, -2, 14, 3, 2, 'rgba(255,230,210,0.8)');
  // the smile folds: from beside the nose down round the corner, deeper on a smiling side
  for (const s of [-1, 1]) {
    const k = Math.max(osSm(f, s), g);
    if (k < 0.06) continue;
    const cn = osCorner(f, s);
    c.beginPath(); c.moveTo(s * 13, 19); c.quadraticCurveTo(s * (27 + 3 * k), 26 - 2 * k, cn[0] + s * 7, 40 + cn[1] + 3);
    c.lineWidth = 2.8; c.strokeStyle = `rgba(150,70,50,${0.8 * k})`; c.lineCap = 'round'; c.stroke();
  }
  osMouth(c, f, pal, smL, smR, g);
  if (f.xr) osStrings(c, f);
}

// the mouth: a closed line that turns up on each smiling side (lopsided when one side smiles), or the open grin
function osMouth(c, f, pal, smL, smR, g) {
  c.save(); c.translate(0, 40);
  const kOf = (x) => (x >= 0 ? smL : smR);
  if (g > 0.05) {
    // the grin: the corners up and out, the upper lip a smile curve, the lower lip dropping; teeth and the tongue
    const cl = osCorner(f, -1), cr = osCorner(f, 1), drop = 17 * g;
    const upY = (u) => cl[1] * (u < 0 ? 1 : 0) + cr[1] * (u > 0 ? 1 : 0);
    const pts = 22, top = [], bot = [];
    for (let i = 0; i <= pts; i++) {
      const u = -1 + (2 * i) / pts, x = u < 0 ? -u * cl[0] : u * cr[0];
      const cy = (u < 0 ? cl[1] : cr[1]) * Math.pow(Math.abs(u), 1.7);
      top.push([x, cy + 2.2 * (1 - u * u) - 0.5 * g]);
      bot.push([x, cy + drop * (1 - u * u) + 1.5 * (1 - u * u)]);
    }
    c.beginPath(); top.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
    for (let i = bot.length - 1; i >= 0; i--) c.lineTo(bot[i][0], bot[i][1]);
    c.closePath(); c.fillStyle = pal.mouth; c.fill();
    c.save(); c.clip();
    c.beginPath(); top.forEach((p, i) => (i ? c.lineTo(p[0], p[1] + 0.5) : c.moveTo(p[0], p[1] + 0.5)));
    for (let i = top.length - 1; i >= 0; i--) c.lineTo(top[i][0], top[i][1] + 7.5 * g + 1);
    c.closePath(); c.fillStyle = pal.teeth; c.fill();
    for (const x of [-9, -3, 3, 9]) line(c, x, top[Math.round((x / 26 + 1) * pts / 2)][1] + 1.5, x, top[Math.round((x / 26 + 1) * pts / 2)][1] + 7 * g, 0.9, 'rgba(160,150,170,0.5)');
    ellipse(c, 0, drop * 0.78, 10 * g, 5 * g, pal.tongue);
    c.restore();
    c.beginPath(); top.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
    c.lineWidth = 4.2; c.strokeStyle = pal.mouth; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
    void upY;
    c.restore(); return;
  }
  // the closed smile: a line from corner to corner; each half rises toward its own corner by that side's smile
  const cl = osCorner(f, -1), cr = osCorner(f, 1), P = [];
  for (let i = 0; i <= 24; i++) {
    const u = -1 + i / 12, s = u < 0 ? -1 : 1, k = kOf(u), cn = s < 0 ? cl : cr;
    const x = Math.abs(u) * cn[0] * (u < 0 ? -1 : 1) * (u < 0 ? -1 : 1) * s * s;
    const xx = u * Math.abs(cn[0]);
    const y = 1.6 * (1 - u * u) + cn[1] * Math.pow(Math.abs(u), 1.8) + 1.2 * k * (1 - Math.abs(u));
    void x; P.push([xx, y]);
  }
  c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
  c.lineWidth = 4.8; c.strokeStyle = pal.mouth; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
  // the corner creases: a small hook at each smiling corner, and the lower lip's soft shadow under the line
  for (const s of [-1, 1]) {
    const k = s < 0 ? smR : smL, cn = s < 0 ? cl : cr;
    if (k > 0.2) { c.beginPath(); c.arc(cn[0] + s * 2.5, cn[1] + 1.5, 3.4, s > 0 ? -1.2 : 1.2 + Math.PI * 0.4, s > 0 ? 1.0 : Math.PI + 1.2 + 0.2); c.lineWidth = 2.2; c.strokeStyle = `rgba(150,60,50,${0.75 * k})`; c.stroke(); }
  }
  c.beginPath(); c.ellipse(0, 7, 9, 2.6, 0, 0, Math.PI * 2); c.fillStyle = 'rgba(160,70,60,0.22)'; c.fill();
  c.restore();
}

// ---------------------------------------------------------------- the cowboy hat (head units; drawn on top of the hair)
function osHat(c, f) {
  const tip = (f.hat && f.hat.tip) || 0, H = OS_HAT;
  c.save(); c.translate(0, -56); c.rotate(tip);
  // the brim: a wide oval, curled up at both ends
  c.beginPath(); c.moveTo(-104, -10); c.quadraticCurveTo(-92, 14, 0, 14); c.quadraticCurveTo(92, 14, 104, -10);
  c.quadraticCurveTo(84, 2, 0, 2); c.quadraticCurveTo(-84, 2, -104, -10); c.closePath();
  c.fillStyle = H.feltSh; c.fill();
  c.beginPath(); c.moveTo(-104, -10); c.quadraticCurveTo(-84, -2, 0, -2); c.quadraticCurveTo(84, -2, 104, -10);
  c.quadraticCurveTo(90, 8, 0, 8); c.quadraticCurveTo(-90, 8, -104, -10); c.closePath();
  c.fillStyle = H.felt; c.fill();
  // the crown with its dent, and the band
  c.beginPath(); c.moveTo(-50, 0); c.quadraticCurveTo(-56, -48, -40, -66); c.quadraticCurveTo(-18, -58, 0, -72);
  c.quadraticCurveTo(18, -58, 40, -66); c.quadraticCurveTo(56, -48, 50, 0); c.quadraticCurveTo(0, 8, -50, 0); c.closePath();
  const gr = c.createLinearGradient(-50, 0, 50, 0); gr.addColorStop(0, H.feltSh); gr.addColorStop(0.35, H.feltHi); gr.addColorStop(1, H.felt);
  c.fillStyle = gr; c.fill();
  c.beginPath(); c.moveTo(-14, -60); c.quadraticCurveTo(0, -44, 14, -60); c.lineWidth = 3; c.strokeStyle = 'rgba(90,45,20,0.55)'; c.stroke();
  c.beginPath(); c.moveTo(-51, -6); c.quadraticCurveTo(0, 2, 51, -6); c.lineTo(52, -17); c.quadraticCurveTo(0, -9, -52, -17); c.closePath();
  c.fillStyle = H.band; c.fill();
  // a tin star on the band
  c.save(); c.translate(-30, -11); c.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 2.4 : 5.6; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  c.closePath(); c.fillStyle = H.star; c.fill(); c.restore();
  c.restore();
}

// ---------------------------------------------------------------- the glass cheeks and the smile strings (head units)
// The smile muscle on each side runs from the cheekbone (by the temple) down to the mouth's corner: a red spindle that bunches
// when pulled. A thin string carries on up from the cheekbone past the temple to (s*58, -64), where the scene takes over.
function osStringTop(s) { return [s * 60, -60]; }
function osCheekbone(s) { return [s * 53, 4]; }
// The smile muscle as a red cord: from a knot at the mouth's corner, up and out to a little brass pulley on the cheekbone,
// then a thin string on up past the temple to (s*60, -60), where the scene takes over (the puppet bar).
function osStrings(c, f) {
  const X = f.xr, k = clamp(X.k || 0);
  if (k <= 0.01) return;
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  for (const s of [-1, 1]) {
    const pull = clamp((s < 0 ? X.pullR : X.pullL) || 0), slack = s < 0 ? clamp(X.slackR || 0) : 0;
    const kk = clamp(k * 1.6 - (s < 0 ? 0.6 : 0) * (X.stagger || 0));
    if (kk <= 0.01) continue;
    c.globalAlpha = kk;
    const cn = osCorner(f, s), a = [cn[0], 40 + cn[1]], b = osCheekbone(s), top = osStringTop(s);
    const grey = slack > 0.5, red = grey ? '#9A8E96' : (pull > 0.5 ? '#FF4A64' : '#E2283F'), dark = grey ? '#5E5660' : '#7A0E20';
    // the cord from the corner to the pulley: taut and straight, or (the stroke beat) sagging in a loose U
    const cord = (w, col) => {
      c.beginPath(); c.moveTo(a[0], a[1]);
      if (slack > 0.02) { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + 16 * slack; c.quadraticCurveTo(mx, my + 8 * slack, b[0], b[1]); }
      else c.lineTo(b[0], b[1]);
      c.lineWidth = w; c.strokeStyle = col; c.stroke();
    };
    cord(6.6 + 1.6 * pull, dark); cord(4.4 + 1.4 * pull, red);
    if (!grey) { c.globalAlpha = kk * (0.5 + 0.5 * pull); cord(1.2, '#FFD6DE'); c.globalAlpha = kk; }
    // the string on up from the pulley: taut, or slack and wavy
    c.beginPath(); c.moveTo(b[0], b[1]);
    if (slack > 0.02) {
      for (let i = 1; i <= 14; i++) {
        const u = i / 14;
        c.lineTo(lerp(b[0], top[0], u) + s * 10 * slack * Math.sin(Math.PI * u), lerp(b[1], top[1], u) + 14 * slack * Math.sin(Math.PI * u) + 2.2 * slack * Math.sin(u * 20));
      }
    } else c.lineTo(top[0], top[1]);
    c.lineWidth = 2.6; c.strokeStyle = red; c.stroke();
    // the knot at the corner, the brass pulley on the cheekbone
    circle(c, a[0], a[1], 3.0, grey ? '#C8C0C8' : '#FFE9B0');
    circle(c, b[0], b[1], 5.2, grey ? '#8A8290' : '#D8A83A'); circle(c, b[0], b[1], 2.0, '#5A3A12');
    // the joke wiring: a gold string beside the red one, from above all the way down to the same corner
    const gk = clamp(X.goldK || 0);
    if (gk > 0.01) {
      const off = s * 6, end = [a[0] + s * 1.5, a[1] - 3], u = E.outCubic(gk);
      const p0 = [top[0] + off, top[1] - 4], p1 = [b[0] + off, b[1] - 4];
      c.beginPath(); c.moveTo(p0[0], p0[1]);
      const u1 = clamp(u / 0.5), u2 = clamp((u - 0.5) / 0.5);
      c.lineTo(lerp(p0[0], p1[0], u1), lerp(p0[1], p1[1], u1));
      if (u2 > 0) c.lineTo(lerp(p1[0], end[0], u2), lerp(p1[1], end[1], u2));
      c.lineWidth = 4.6; c.strokeStyle = '#6A4000'; c.stroke(); c.lineWidth = 3.2; c.strokeStyle = OS_GOLD; c.stroke();
      if (gk > 0.95) circle(c, end[0], end[1], 2.6, OS_GOLD_HI);
    }
  }
  c.restore();
}

// where a point of his head (head units) lands in world coordinates, for a hiker drawn with st
function osHeadPt(st, lx, ly) {
  const r = rig(st.pose), a = r.lean + (st.headRot || 0), cs = Math.cos(a), sn = Math.sin(a);
  const hx = r.head[0] + (st.headDX || 0), hy = r.head[1] + (st.headDY || 0);
  return [st.x + st.s * (hx + lx * cs - ly * sn), st.y + st.s * (hy + lx * sn + ly * cs)];
}
