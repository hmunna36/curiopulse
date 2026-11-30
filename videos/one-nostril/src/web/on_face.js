// one-nostril (1 Dec 2026): his face with a big nose whose two nostrils flare one at a time (they won't), the two tiny doormen
// who hold the nostrils open, the ONE brass bell they share (on the bridge of his nose), the puffs of air that walk in, and
// his fingertips on both sides of the nose.
// drawFace below REPLACES the rig's (character.js; a function declaration loaded later wins), so every shot's face gets it.
// Face fields (all optional, head units; s = -1 his right side = screen-left, +1 his left side = screen-right):
//   flL / flR 0..1.7    how far that nostril is flared (1 = wide, 1.5 = barn doors)
//   prL / prR 0..1      a fingertip pressing that wing in
//   nDX, nRot, scr      the nose pulled sideways, turned, scrunched up (wrinkles on the bridge)
//   red 0..1            a red nose     hairs 0..1 how hard the nose hairs blow (+ in, - out)
//   cross 0..1          the eyes cross, looking down the nose      strain 0..1 the effort (brow tremor, a sweat bead)
//   mouth: flat | press | side | wavy | o | grin | grimace | smirk   (mDX, mOpen)
'use strict';

const ON_LID = '#6A3526';
const ON_BURG = '#B8203E', ON_BURGD = '#7C1228', ON_GOLD = '#FFC93A', ON_GOLDD = '#B9801A', ON_NAVY = '#2B2F66';

function onFl(f, s) { return Math.max(0, (s < 0 ? f.flR : f.flL) || 0); }
function onPr(f, s) { return clamp((s < 0 ? f.prR : f.prL) || 0); }
// where a nostril's wing, its rim (the door's edge) and its hole sit, in head units
function onNoseGeo(f, s) {
  const fl = onFl(f, s), pr = onPr(f, s), dx = f.nDX || 0, dy = -2 * clamp(f.scr || 0);
  const wx = s * (17.5 + 6.0 * fl - 5.5 * pr), wy = 19.2 - 0.9 * fl, rx = 8.2 + 2.5 * fl - 1.8 * pr, ry = 8.8 + 2.2 * fl;
  return { fl, pr, wx: wx + dx, wy: wy + dy, rx, ry, nx: s * (9.5 + 3.3 * fl - 2.6 * pr) + dx, ny: 23.2 + 0.5 * fl + dy,
           hx: (4.9 + 4.4 * fl) * (1 - 0.75 * pr), hy: (3.5 + 4.3 * fl) * (1 - 0.3 * pr), rim: [wx + s * (rx - 1.5) + dx, wy + 1 + dy] };
}

function drawFace(c, f, pal) {
  const strain = clamp(f.strain || 0), tt = f._t || 0;
  for (const s of [-1, 1]) ellipse(c, s * 39, 25 - 3 * clamp(f.scr || 0), 11, 7, `rgba(255,105,105,${0.26 + 0.16 * strain})`);
  const lid = pal.skin[0] === '#' && pal.skinSh[0] === '#' ? mixHex(pal.skin, pal.skinSh, 0.3) : pal.skinSh;
  for (const s of [-1, 1]) {
    const bl = Math.max(f.holdBlink ? 0 : (f.blink || 0), (s < 0 ? f.shutR : f.shutL) || 0), sq = clamp((f.sq || 0) + 0.35 * strain);
    const ex = s * 24, ey = -2, ry = 16 * (f.eyeOpen || 1);
    if (bl >= 0.93) {
      c.beginPath(); c.moveTo(ex - 14, ey - 1); c.quadraticCurveTo(ex, ey + 9, ex + 14, ey - 1);
      c.lineWidth = 4.5; c.strokeStyle = '#5A2E22'; c.lineCap = 'round'; c.stroke();
    } else {
      ellipse(c, ex, ey, 14, ry, '#FFFFFF');
      const cr = clamp(f.cross || 0);
      const lx = lerp((f.lookX || 0) * 5, -s * 6.2, cr), ly = lerp((f.lookY || 0) * Math.min(7, ry * 0.45), 5.2, cr);
      circle(c, ex + lx, ey + ly, 7.5 * (f.pupil || 1), pal.pupil);
      circle(c, ex + lx - 2.2, ey + ly - 2.8, 2.6, '#FFFFFF');
      const up = Math.max(bl, 0.22 * sq), lo = 0.30 * sq;
      if (up > 0.01 || lo > 0.01) {
        c.save(); c.beginPath(); c.ellipse(ex, ey, 15, ry + 1, 0, 0, Math.PI * 2); c.clip();
        c.fillStyle = lid;
        if (up > 0.01) { c.fillRect(ex - 16, ey - ry - 2, 32, (2 * ry + 2) * up + 1); line(c, ex - 15, ey - ry + 2 * ry * up, ex + 15, ey - ry + 2 * ry * up, 2.0, ON_LID); }
        if (lo > 0.01) {
          const yl = ey + ry - 2 * ry * lo;
          c.fillStyle = lid; c.beginPath(); c.moveTo(ex - 16, ey + ry + 2); c.lineTo(ex - 16, yl + 3); c.quadraticCurveTo(ex, yl - 4, ex + 16, yl + 3); c.lineTo(ex + 16, ey + ry + 2); c.closePath(); c.fill();
          c.beginPath(); c.moveTo(ex - 15, yl + 3); c.quadraticCurveTo(ex, yl - 4, ex + 15, yl + 3); c.lineWidth = 2.4; c.strokeStyle = 'rgba(150,70,50,0.65)'; c.stroke();
        }
        c.restore();
      }
    }
    const trem = strain * 1.1 * Math.sin(tt * 51 + s * 2);
    const by = -30 - ((f.browY || 0) + ((s < 0 ? f.browR : f.browL) || 0)) * 8 + trem;
    line(c, s * 11, by - (f.browTilt || 0) * 7, s * 37, by + (f.browTilt || 0) * 3, 7.5, pal.hair);
  }
  if (strain > 0.4) {   // a bead of sweat at the temple
    const k = clamp((strain - 0.4) / 0.3);
    c.beginPath(); c.moveTo(50, -24); c.quadraticCurveTo(56.5, -12, 50, -8); c.quadraticCurveTo(43.5, -12, 50, -24);
    c.fillStyle = `rgba(170,225,255,${0.95 * k})`; c.fill(); circle(c, 48.5, -13, 1.6, `rgba(255,255,255,${k})`);
  }
  onMouth(c, f, pal);
  onNose(c, f, pal);
}

// ---------------------------------------------------------------- the nose: a round tip, two wings that swing out like doors, two holes
function onNose(c, f, pal) {
  const scr = clamp(f.scr || 0), red = clamp(f.red || 0), tt = f._t || 0, dx = f.nDX || 0;
  c.save();
  if (f.nRot) { c.translate(0, 8); c.rotate(f.nRot); c.translate(0, -8); }
  const G = { L: onNoseGeo(f, 1), R: onNoseGeo(f, -1) }, fA = (G.L.fl + G.R.fl) / 2;
  const tip = mixH(mixH(pal.skin, '#F07F5A', 0.55), '#F2404E', 0.62 * red), wing = mixH(mixH(pal.skin, '#E27650', 0.48), '#E23A48', 0.6 * red), wingD = mixH(wing, '#8E3A28', 0.4);
  ellipse(c, dx, 31 + 1.5 * fA, 21 + 6 * fA, 4.6, 'rgba(150,66,44,0.22)');                         // the shade under it
  for (const s of [-1, 1]) {                                                                        // the bridge
    c.beginPath(); c.moveTo(s * 6, -5 - 2 * scr); c.quadraticCurveTo(s * 8 + dx * 0.4, 7, s * 14 + dx, 15); c.lineWidth = 2.6; c.lineCap = 'round'; c.strokeStyle = 'rgba(170,84,56,0.34)'; c.stroke();
  }
  if (scr > 0.04) for (let i = 0; i < 3; i++) {                                                     // scrunch wrinkles
    c.beginPath(); c.moveTo(-6 + dx * 0.3, -5 + i * 4.6); c.quadraticCurveTo(dx * 0.4, -8 + i * 4.6, 6 + dx * 0.3, -5 + i * 4.6); c.lineWidth = 1.9; c.strokeStyle = `rgba(150,70,48,${0.6 * scr})`; c.stroke();
  }
  for (const k of ['R', 'L']) {
    const g = G[k], s = k === 'L' ? 1 : -1;
    ellipse(c, g.wx, g.wy, g.rx + 1.1, g.ry + 1.1, wingD);
    ellipse(c, g.wx, g.wy, g.rx, g.ry, wing);
    c.beginPath(); c.ellipse(g.wx - s * 1.4, g.wy - 2.2, g.rx * 0.62, g.ry * 0.5, 0, 0, Math.PI * 2); c.fillStyle = 'rgba(255,214,190,0.35)'; c.fill();
    if (g.fl > 0.15) {                                                                              // the crease a flare folds into the cheek
      c.beginPath(); c.moveTo(g.wx + s * (g.rx + 1.5), g.wy - g.ry * 0.9); c.quadraticCurveTo(g.wx + s * (g.rx + 5.5), g.wy, g.wx + s * (g.rx + 2), g.wy + g.ry * 0.9);
      c.lineWidth = 2.1; c.strokeStyle = `rgba(150,66,44,${0.5 * clamp(g.fl)})`; c.stroke();
    }
  }
  ellipse(c, dx, 14.2 - 2 * scr, 14.6, 12.8, tip);
  c.beginPath(); c.ellipse(dx, 15 - 2 * scr, 14.6, 12.8, 0, 0.35, Math.PI - 0.35); c.lineWidth = 1.7; c.strokeStyle = 'rgba(150,62,42,0.5)'; c.stroke();
  for (const k of ['R', 'L']) {
    const g = G[k], s = k === 'L' ? 1 : -1;
    ellipse(c, g.nx, g.ny, g.hx + 1.5, g.hy + 1.4, 'rgba(120,40,30,0.55)', s * 0.30);
    ellipse(c, g.nx, g.ny, g.hx, g.hy, '#3C0E18', s * 0.30);
    if (g.fl > 0.2) ellipse(c, g.nx, g.ny + g.hy * 0.25, g.hx * 0.72, g.hy * 0.62, '#1C0408', s * 0.30);
    if ((f.eyesIn || 0) > 0.02) {                                                                    // somebody is in there: a pair of tiny eyes in the dark
      const ek = clamp(f.eyesIn), bl = f.eyesBlink ? 0.12 : 1;
      for (const q of [-1, 1]) {
        ellipse(c, g.nx + q * g.hx * 0.36, g.ny - g.hy * 0.04, g.hx * 0.25, g.hx * 0.29 * ek * bl, '#FFFFFF');
        if (bl > 0.5) circle(c, g.nx + q * g.hx * 0.36 + (f.eyesLook || 0) * g.hx * 0.09, g.ny - g.hy * 0.02, g.hx * 0.12 * ek, '#1A0A10');
      }
    } else if (g.hy > 4.4) {                                                                               // three nose hairs that blow about
      const hb = f.hairs || 0;
      for (let i = -1; i <= 1; i++) {
        const x0 = g.nx + i * g.hx * 0.42, y0 = g.ny + g.hy * 0.86 - Math.abs(i) * 0.8, L = g.hy * 0.62;
        c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + i * 0.8, y0 - L * 0.5, x0 + 1.4 * Math.sin(tt * 23 + i * 2 + s) * (0.3 + Math.abs(hb)) - i * 0.8, y0 - L * (0.75 + 0.35 * hb));
        c.lineWidth = 0.75; c.strokeStyle = 'rgba(230,190,170,0.55)'; c.stroke();
      }
    }
  }
  ellipse(c, -4.4 + dx, 9.2 - 2 * scr, 5, 3.4, 'rgba(255,248,240,0.82)');
  c.restore();
}

function onMouth(c, f, pal) {
  const mo = f.mouthOpen || 0, M = f.mouth || 'flat', dx = f.mDX || 0;
  c.save(); c.translate(dx, 43);
  c.lineCap = 'round'; c.lineJoin = 'round';
  if (M === 'o') { ellipse(c, 0, 1, 6 + 5 * mo, 6 + 8 * mo, pal.mouth); ellipse(c, 0, 5 + 3 * mo, 4 + 3 * mo, 2.5 + 2 * mo, pal.tongue); }
  else if (M === 'grin') {
    c.beginPath(); c.moveTo(-27, -5); c.quadraticCurveTo(0, 28 * mo + 5, 27, -5); c.closePath(); c.fillStyle = pal.mouth; c.fill();
    c.save(); c.clip(); c.fillStyle = pal.teeth; c.fillRect(-27, -6, 54, 9); ellipse(c, 0, 16 * mo + 2, 11, 6, pal.tongue); c.restore();
  } else if (M === 'grimace') {
    rrect(c, -23, -7, 46, 17, 7); c.fillStyle = pal.teeth; c.fill(); c.lineWidth = 3.4; c.strokeStyle = pal.mouth; c.stroke();
    line(c, -21, 1.5, 21, 1.5, 2.2, pal.mouth); for (const x of [-11, 0, 11]) line(c, x, -6, x, 9, 1.8, 'rgba(90,21,34,0.6)');
  } else if (M === 'wavy') {
    c.beginPath(); c.moveTo(-17, 0); c.bezierCurveTo(-10, -7, -4, 7, 2, 0); c.bezierCurveTo(8, -7, 13, 7, 18, 0); c.lineWidth = 4.8; c.strokeStyle = pal.mouth; c.stroke();
  } else if (M === 'press') {   // lips pressed hard, the corners pulled down
    c.beginPath(); c.moveTo(-15, 3); c.quadraticCurveTo(0, -3, 15, 3); c.lineWidth = 5.2; c.strokeStyle = pal.mouth; c.stroke();
    for (const s of [-1, 1]) line(c, s * 17, 1, s * 19.5, 6, 2.2, 'rgba(150,70,50,0.6)');
  } else if (M === 'side') {    // pulled to one side (the effort)
    c.beginPath(); c.moveTo(-9, 3.5); c.quadraticCurveTo(4, -4, 17, -2.5); c.lineWidth = 5; c.strokeStyle = pal.mouth; c.stroke();
    line(c, 18.5, -6, 20.5, 1, 2.3, 'rgba(150,70,50,0.65)');
  } else if (M === 'smirk') {
    c.beginPath(); c.moveTo(-14, 1); c.quadraticCurveTo(2, 8, 17, -3); c.lineWidth = 5; c.strokeStyle = pal.mouth; c.stroke();
  } else {
    c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(0, 3 + mo * 4, 14, 0); c.lineWidth = 5; c.strokeStyle = pal.mouth; c.stroke();
  }
  c.restore();
}

// ---------------------------------------------------------------- his head as a place: draw fn in head units on the world
function onHeadPt(st, lx, ly) {
  const r = rig(st.pose), a = r.lean + (st.headRot || 0), cs = Math.cos(a), sn = Math.sin(a);
  const hx = r.head[0] + (st.headDX || 0), hy = r.head[1] + (st.headDY || 0);
  return [st.x + st.s * (hx + lx * cs - ly * sn), st.y + st.s * (hy + lx * sn + ly * cs)];
}
function onInHead(c, st, fn) {
  const r = rig(st.pose);
  c.save(); c.translate(st.x + st.s * (r.head[0] + (st.headDX || 0)), st.y + st.s * (r.head[1] + (st.headDY || 0)));
  c.rotate(r.lean + (st.headRot || 0)); c.scale(st.s, st.s); fn(c); c.restore();
}

// ---------------------------------------------------------------- a doorman (head units; feet at (x, y), about 31 units tall)
// side s: -1 stands screen-left of the nose and faces right, +1 the mirror. o: {grip: [x, y] the door's handle (null = arm down),
// heave 0..1 (leans back, pulling), hop px, look [x, y], sal 0..1 (salute), tip 0..1 (tips his hat), face: calm | strain | shock | shrug,
// blink, sweat 0..1}
function onDoorman(c, x, y, s, t, o = {}) {
  const hv = clamp(o.heave || 0), k = o.k === undefined ? 1 : o.k;
  if (k <= 0.01) return;
  const lk = o.look || [0, 0];
  c.save(); c.translate(x, y - (o.hop || 0)); c.scale(s * k, k);      // after this: +x = outward (away from the nose)
  c.rotate(0.30 * hv);
  // legs, braced when he heaves
  line(c, -2.6 - 1.6 * hv, -9, -3.4 - 3.4 * hv, -0.8, 3.6, ON_NAVY); line(c, 2.6 + 0.6 * hv, -9, 3.4 + 2.0 * hv, -0.8, 3.6, ON_NAVY);
  ellipse(c, -4.4 - 3.4 * hv, -0.4, 3.1, 1.7, '#15152A'); ellipse(c, 3.4 + 2.4 * hv, -0.4, 3.1, 1.7, '#15152A');
  // coat
  c.beginPath(); c.moveTo(-5.6, -7.5); c.quadraticCurveTo(-6.6, -19, -3.6, -20.2); c.lineTo(3.6, -20.2); c.quadraticCurveTo(6.6, -19, 5.6, -7.5); c.closePath();
  c.fillStyle = ON_BURG; c.fill();
  paint(() => {
    line(c, 0, -19.4, 0, -8, 0.9, ON_BURGD);
    for (let i = 0; i < 3; i++) for (const sx of [-1, 1]) circle(c, sx * 1.9, -17.4 + i * 3.4, 0.75, ON_GOLD);
    rrect(c, -5.7, -10.6, 11.4, 1.9, 0.8); c.fillStyle = ON_GOLD; c.fill();
  });
  for (const sx of [-1, 1]) ellipse(c, sx * 5.0, -19.4, 2.4, 1.3, ON_GOLD);   // epaulettes
  c.restore();
  // head and hat (they follow the lean)
  c.save(); c.translate(x, y - (o.hop || 0)); c.scale(s * k, k); c.rotate(0.30 * hv);
  circle(c, 0, -24.4, 4.7, '#F6C3A4');
  paint(() => {
    const F = o.face || 'calm', bl = o.blink ? 1 : 0;
    for (const sx of [-1, 1]) {
      const ex = -1.2 + sx * 1.75;
      if (F === 'strain') { line(c, ex - 1, -25.2, ex + 0.9, -24.7, 0.8, '#2A1810'); line(c, ex - 1, -24.1, ex + 0.9, -24.7, 0.8, '#2A1810'); }
      else if (bl) line(c, ex - 1, -24.8, ex + 1, -24.8, 0.7, '#2A1810');
      else { circle(c, ex, -25, F === 'shock' ? 1.55 : 1.25, '#FFFFFF'); circle(c, ex + lk[0] * 0.5 * s, -25 + lk[1] * 0.5, F === 'shock' ? 0.55 : 0.75, '#1A1020'); }
    }
    // the moustache, a rosy cheek
    c.beginPath(); c.moveTo(-1.2, -22.9); c.quadraticCurveTo(-3.6, -23.4, -5.4, -21.6 + 0.6 * hv); c.quadraticCurveTo(-3.4, -21.4, -1.2, -22.1); c.quadraticCurveTo(1.0, -21.4, 3.0, -21.6 + 0.6 * hv); c.quadraticCurveTo(1.2, -23.4, -1.2, -22.9); c.closePath();
    c.fillStyle = '#3A2012'; c.fill();
    ellipse(c, 2.6, -23.2, 1.2, 0.9, 'rgba(255,90,90,0.45)');
    if (F === 'shock') ellipse(c, -1.2, -20.8, 0.9, 1.1, '#5A1522');
  });
  c.save(); const tp = clamp(o.tip || 0); c.translate(0, -27.6 - 3.4 * tp); c.rotate(-0.35 * tp);
  ellipse(c, 0, 0, 6.2, 1.5, ON_BURGD); rrect(c, -4.2, -6.4, 8.4, 6.2, 1.6); c.fillStyle = ON_BURG; c.fill(); paint(() => { c.fillStyle = ON_GOLD; c.fillRect(-4.2, -2.6, 8.4, 1.5); });
  c.restore();
  if ((o.sweat || 0) > 0.05) { c.beginPath(); c.moveTo(5.8, -28); c.quadraticCurveTo(7.4, -25.4, 5.8, -24.6); c.quadraticCurveTo(4.2, -25.4, 5.8, -28); c.fillStyle = `rgba(160,220,255,${0.95 * o.sweat})`; c.fill(); }
  c.restore();
  // arms: the near one on the handle, the far one down / saluting / both heaving
  const R = (px, py) => { const a = 0.30 * hv, cs = Math.cos(a), sn = Math.sin(a), qx = px * cs - py * sn, qy = px * sn + py * cs; return [x + s * k * qx, y - (o.hop || 0) + k * qy]; };
  const shI = R(-4.6, -18.4), shO = R(4.8, -18.4);
  const arm = (a, b, bend, out = 0) => {
    const mx = (a[0] + b[0]) / 2 + s * k * out, my = (a[1] + b[1]) / 2 + bend;
    c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(mx, my, b[0], b[1]); c.lineWidth = 3.1; c.strokeStyle = ON_BURGD; c.lineCap = 'round'; c.stroke();
    circle(c, b[0], b[1], 1.85, '#FFFFFF');
  };
  if (o.grip) {
    arm(shI, o.grip, 1.4);
    if (hv > 0.25) arm(shO, [o.grip[0] + s * 1.6, o.grip[1] + 1.6], 2.2);
  } else if (o.pointTo) arm(shI, o.pointTo, 0.6);
  else arm(shI, R(-6.8, -10.5), 0);
  if (!(o.grip && hv > 0.25)) {
    if ((o.sal || 0) > 0.05) arm(shO, [lerp(R(7.2, -10.5)[0], R(13.2, -27.5)[0], o.sal), lerp(R(7.2, -10.5)[1], R(13.2, -27.5)[1], o.sal)], 0, 0.5 * o.sal);
    else if (o.face === 'shrug') arm(shO, R(10.2, -17.5), 2.6);
    else arm(shO, R(7.2, -10.5), 0);
  }
}

// the pair at his nose, by a state: D = {k, kL, kR, L: {...}, R: {...}} (L = screen-right side s=+1, R = screen-left s=-1)
const ON_FEET = { x: 37.5, y: 48.5 };
function onDoormen(c, st, f, t, D) {
  if (!D || (D.k || 0) <= 0.01) return;
  actor(() => onInHead(c, st, (h) => {
    for (const [s, K] of [[-1, 'R'], [1, 'L']]) {
      const q = Object.assign({}, D[K] || {}), kk = clamp(D.k) * (D['k' + K] === undefined ? 1 : D['k' + K]);
      const g = onNoseGeo(f, s);
      if (q.hold !== false) {
        q.grip = [g.rim[0] + s * 2.2, g.rim[1]];
        // the handle: a little brass ring on the door's edge
        paint(() => { h.beginPath(); h.arc(g.rim[0] + s * 1.2, g.rim[1], 2.2, 0, Math.PI * 2); h.lineWidth = 1.3; h.strokeStyle = ON_GOLDD; h.stroke(); h.lineWidth = 0.7; h.strokeStyle = ON_GOLD; h.stroke(); });
      }
      q.k = E.outBack(clamp(kk), 1.5);
      onDoorman(h, s * (ON_FEET.x + 6.6 * clamp(g.fl - 0.35, 0, 1.15) + (q.dx || 0)), ON_FEET.y - 1.2 * clamp(g.fl - 0.35, 0, 1.15) + (q.dy || 0), s, t, q);
    }
  }));
}

// ---------------------------------------------------------------- the bell (head units): a brass desk bell on a wooden bracket
// o: {k 0..1 in, since: seconds since it rang (undefined = quiet), size, letter}
function onBell(c, x, y, t, o = {}) {
  const k = o.k === undefined ? 1 : o.k; if (k <= 0.01) return;
  const since = o.since === undefined ? 9 : o.since, sh = since >= 0 && since < 0.6 ? Math.sin(since * 70) * Math.exp(-since * 7) : 0, sz = (o.size || 1) * k;
  c.save(); c.translate(x, y); c.rotate(0.16 * sh); c.scale(sz, sz);
  rrect(c, -10.5, 2.6, 21, 3.6, 1.6); c.fillStyle = '#5A3418'; c.fill();
  c.beginPath(); c.moveTo(-8.6, 2.8); c.quadraticCurveTo(-8.6, -7.6, 0, -8.2); c.quadraticCurveTo(8.6, -7.6, 8.6, 2.8); c.closePath();
  c.fillStyle = '#FFC93A'; c.fill();
  paint(() => {
    c.beginPath(); c.moveTo(-8.6, 2.8); c.quadraticCurveTo(-8.6, -7.6, 0, -8.2); c.quadraticCurveTo(8.6, -7.6, 8.6, 2.8); c.closePath(); c.lineWidth = 1.1; c.strokeStyle = '#8A5A0E'; c.stroke();
    c.beginPath(); c.ellipse(-3.2, -2.6, 1.6, 3.6, 0.35, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,0.75)'; c.fill();
    c.fillStyle = '#B9801A'; c.fillRect(-8.4, 0.9, 16.8, 1.3);
    if (o.letter) { c.font = '400 8px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#6A3A08'; c.fillText(o.letter, 1.2, -2.4); }
  });
  const pr = since >= 0 && since < 0.12 ? 1 - since / 0.12 : 0;
  rrect(c, -1.4, -10.8 + 1.4 * pr, 2.8, 3, 1.2); c.fillStyle = '#E8EEF4'; c.fill();
  c.restore();
}
// the ring of sound round a bell (drawn on ctx and the glow layer, under the current transform)
function onDing(x, y, r, since, col = '#FFE27A') {
  if (since < 0 || since > 0.75) return;
  const u = since / 0.75;
  for (const [c, w] of [[ctx, 1], [gctx, 1.8]]) for (let i = 0; i < 2; i++) {
    const uu = clamp(u * 1.15 - i * 0.16); if (uu <= 0 || uu >= 1) continue;
    for (const s of [-1, 1]) {
      c.beginPath(); c.arc(x, y, r * (0.75 + 1.1 * E.outCubic(uu)), s > 0 ? -0.75 : Math.PI - 0.75, s > 0 ? 0.75 : Math.PI + 0.75);
      c.lineWidth = r * 0.10 * w * (1 - uu); c.strokeStyle = rgba(col, 0.95 * (1 - uu)); c.lineCap = 'round'; c.stroke();
    }
  }
}

// ---------------------------------------------------------------- a guest: a puff of air with a face and a suitcase (any units; r = its size)
function onPuff(c, x, y, r, t, o = {}) {
  const a = o.a === undefined ? 1 : o.a; if (a <= 0.02 || r <= 0.2) return;
  const b = Math.sin(t * 9 + (o.ph || 0));
  c.save(); c.translate(x, y); c.rotate(0.12 * b); c.scale(r / 10, r / 10); c.globalAlpha = a;
  for (const [px, py, pr, col] of [[-6, 2, 6.4, '#BFE6FF'], [6, 2, 6.2, '#BFE6FF'], [0, -3.5, 7.6, '#E6F6FF'], [-3, 1.5, 6.6, '#F4FBFF'], [4, 1.8, 6.2, '#F4FBFF']]) circle(c, px, py, pr, col);
  if (!o.plain) paint(() => {
    for (const s of [-1, 1]) { ellipse(c, s * 3, -2, 1.25, 1.9, '#1E3A66'); circle(c, s * 3 - 0.4, -2.7, 0.5, '#FFFFFF'); ellipse(c, s * 5.4, 1.2, 1.5, 0.9, 'rgba(255,130,150,0.55)'); }
    c.beginPath(); c.arc(0, 1.0, 2.2, 0.2, Math.PI - 0.2); c.lineWidth = 1; c.strokeStyle = '#1E3A66'; c.lineCap = 'round'; c.stroke();
  });
  if (o.bag) { rrect(c, 5.5, 4.2, 9, 6.6, 1.4); c.fillStyle = o.bag; c.fill(); c.beginPath(); c.arc(10, 4.2, 2, Math.PI, 0); c.lineWidth = 1.1; c.strokeStyle = '#4A2A14'; c.stroke(); }
  c.restore();
}

// ---------------------------------------------------------------- his fingers at the nose (head units): a hand from below, the pointer
// touching that wing. s side, k 0..1 in, push 0..1 pressing
function onFinger(c, s, k, push = 0, o = {}) {
  if (k <= 0.01) return;
  const u = E.outCubic(clamp(k)), tipX = s * (27.5 - 2.6 * push), tipY = 21 + 0.6 * push, off = 120 * (1 - u);
  const bx = s * (47 + off * 0.35), by = 60 + off;
  actor(() => {
    line(c, s * (70 + off * 0.4), 112 + off, s * (112 + off * 0.5), 196 + off, 36, PAL.coat);          // the sleeve
    line(c, s * (66 + off * 0.4), 101 + off, s * (72 + off * 0.4), 114 + off, 33, PAL.coatDk);         // its cuff
    line(c, s * (55 + off * 0.36), 80 + off, s * (64 + off * 0.4), 98 + off, 25, PAL.skin);            // the wrist
    ellipse(c, s * (51 + off * 0.36), 72 + off, 17.5, 16, PAL.skin, s * 0.4);                           // the fist
    line(c, bx, by, tipX + s * 2, tipY + 2 + off * 0.8, 11.5, PAL.skin);                               // the pointer
    circle(c, tipX + s * 1.5, tipY + 1 + off * 0.8, 6.1, PAL.skin);
    paint(() => {
      for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(s * (56 + i * 5.2 + off * 0.36), 72 + i * 5.2 + off, 5.4, s > 0 ? 2.4 : -0.7, s > 0 ? 4.0 : 0.9); c.lineWidth = 1.5; c.strokeStyle = 'rgba(150,80,55,0.55)'; c.stroke(); }
      c.save(); c.translate(tipX + s * 3.2, tipY + 0.2 + off * 0.8); c.rotate(s * 0.75); rrect(c, -2.6, -3.6, 5.2, 6.4, 2.4); c.fillStyle = '#FFDCCB'; c.fill(); c.lineWidth = 0.6; c.strokeStyle = 'rgba(170,90,70,0.6)'; c.stroke(); c.restore();
    });
  });
}
