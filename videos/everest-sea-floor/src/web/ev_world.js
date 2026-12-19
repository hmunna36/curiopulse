// The Top of EVEREST Is the Bottom of a SEA: the world, part one. Everest's summit above a sea of clouds; the same spot
// about 450 million years ago, the floor of a warm, shallow, sunny sea (sea lilies, long straight-shelled nautiloids,
// trilobites: no fish to speak of, no trees on land); its bare rocky shore; and the running device: a sunbathing sea bug
// (a trilobite) in a striped deck chair under a beach umbrella, alive in its sea, stone in the rock and on the summit.
// Part two (ev_rock.js): the rock in section, the magnifier, the Earth from space, INDIA against ASIA, the elevator.
// World units: screen px at zoom 1. The summit's top is y = SUM.y; the sea floor y = SEA.y. Prefix ev / EV (this video's own).
'use strict';

const SUM = { y: 1197, hz: 1290, x: 560 };
const SEA = { y: 1500 };
const EVG = { ok: false, peaks: {}, puffs: [], crowns: [], lilies: [], shells: [], specks: [] };

// what fn(g) draws is cut out of the glow layer, so a light behind a solid thing does not shine through it; evGlow puts a
// light at a point of ctx's CURRENT frame (a car, a panel), which softDot(gctx, ...) would miss: gctx only follows the camera.
function evGl(fn) { const m = ctx.getTransform(); gctx.save(); gctx.setTransform(m.a / 2, m.b / 2, m.c / 2, m.d / 2, m.e / 2, m.f / 2); fn(gctx); gctx.restore(); }
const evSolid = (fn) => evGl((g) => { g.globalCompositeOperation = 'destination-out'; fn(g); });
const evGlow = (x, y, r, col, a) => evGl((g) => softDot(g, x, y, r, col, a));
// a cloud as ONE shape (its bumps never show through each other): (x, y) = the middle of its base, 220 wide at s 1
function evCloud(c, x, y, s, a = 1, o = {}) {
  const shape = (dx, dy) => { c.beginPath(); for (const [cx, cy, rx, ry] of [[-74, -14, 46, 27], [-22, -34, 52, 40], [42, -24, 50, 33], [92, -10, 34, 21], [6, -8, 118, 19]]) { const X = x + dx + cx * s, Y = y + dy + cy * s * (o.flat || 1); c.moveTo(X + rx * s, Y); c.ellipse(X, Y, rx * s, ry * s * (o.flat || 1), 0, 0, Math.PI * 2); } };
  paint(() => { if (a > 0.95) { shape(0, 8 * s); c.fillStyle = o.shade || '#CFE4FA'; c.fill(); } shape(0, 0); c.fillStyle = rgba('#FFFFFF', a); c.fill(); });
}
const evFill = (c, pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fill(); };
const evRR = (c, x, y, w, h, r, col) => { rrect(c, x, y, w, h, r); c.fillStyle = col; c.fill(); };

function initEV() {
  const R = mulberry32(88490);
  // the far ranges: peaks {x, h, w, k (where the ridge line falls)}
  for (const [name, n, h0, h1] of [['far', 26, 90, 230], ['mid', 17, 150, 360]]) {
    const arr = [];
    for (let i = 0; i < n; i++) arr.push({ x: -1100 + (i + 0.5 + (R() - 0.5) * 0.7) * (3300 / n), h: lerp(h0, h1, R()), w: lerp(0.55, 0.85, R()), k: (R() - 0.5) * 0.3, s: R() });
    arr.sort((a, b) => a.h - b.h);
    EVG.peaks[name] = arr;
  }
  for (let r = 0; r < 8; r++) for (let i = 0; i < 12; i++) EVG.puffs.push({ r, x: -500 + (i + R() * 0.8) * 175, s: 0.75 + 0.6 * R(), ph: R() * 6 });
  // sea lily crowns, painted once in four colours
  const cols = [['#FF5C8A', '#C22E62', '#FFD0DC'], ['#FFC63F', '#D98A12', '#FFF0B8'], ['#FF7A4A', '#C9461E', '#FFD2B8'], ['#B06BFF', '#7433C9', '#E5CDFF']];
  for (const [c1, c2, c3] of cols) {
    const cv = mkCanvas(360, 340), c = cv.getContext('2d');
    c.lineCap = 'round';
    const n = 11;
    for (let j = 0; j < n; j++) {
      const u = (j / (n - 1)) * 2 - 1, a = u * 1.25, L = 250 - 46 * Math.abs(u);
      const x0 = 180, y0 = 300, mx = x0 + Math.sin(a) * L * 0.55, my = y0 - Math.cos(a) * L * 0.62, x1 = x0 + Math.sin(a) * L * 1.0 + u * 26, y1 = y0 - Math.cos(a) * L * 0.95 + 30 * u * u;
      const q = (v) => [lerp(lerp(x0, mx, v), lerp(mx, x1, v), v), lerp(lerp(y0, my, v), lerp(my, y1, v), v)];
      for (let k = 2; k <= 11; k++) {           // the feathery side branches
        const v = k / 11, p = q(v), p2 = q(Math.min(1, v + 0.03)), th = Math.atan2(p2[1] - p[1], p2[0] - p[0]);
        for (const s of [-1, 1]) line(c, p[0], p[1], p[0] + Math.cos(th + s * 0.85) * 24 * (1.1 - v * 0.6), p[1] + Math.sin(th + s * 0.85) * 24 * (1.1 - v * 0.6), 4.5, k % 2 ? c1 : c3);
      }
      c.strokeStyle = j % 2 ? c1 : c2; c.lineWidth = 12; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx, my, x1, y1); c.stroke();
    }
    c.fillStyle = c2; c.beginPath(); c.moveTo(150, 284); c.quadraticCurveTo(180, 268, 210, 284); c.quadraticCurveTo(206, 326, 180, 334); c.quadraticCurveTo(154, 326, 150, 284); c.fill();
    EVG.crowns.push(cv);
  }
  // three depths of sea lilies: p, then each {x, h, s, col, ph}
  for (const [p, n, s0, s1, hh] of [[0.35, 26, 0.42, 0.62, 300], [0.6, 18, 0.62, 0.9, 420], [1, 13, 0.85, 1.15, 520]]) {
    const arr = [];
    for (let i = 0; i < n; i++) {
      const x = -900 + (i + 0.5 + (R() - 0.5) * 0.7) * (2900 / n);
      arr.push({ x, h: hh * (0.55 + 0.6 * R()), s: lerp(s0, s1, R()), col: Math.floor(R() * 4), ph: R() * 6, dy: R() * 26 });
    }
    EVG.lilies.push([p, arr]);
  }
  for (let i = 0; i < 46; i++) EVG.shells.push({ x: -700 + R() * 2500, y: SEA.y + 26 + Math.pow(R(), 1.2) * 620, r: 9 + 15 * R(), k: Math.floor(R() * 4), a: R() * 6 });
  EVG.shells.sort((a, b) => a.y - b.y);
  for (let i = 0; i < 260; i++) EVG.specks.push([R(), R(), R(), R()]);
  EVG.ok = true;
}

// ---------------------------------------------------------------- the sea bug (a trilobite): the running device
// The classic view from above as a character that faces us: a wide head shield with swept-back spines, a ribbed body in
// three lobes, a small tail. (x, y) = its middle, s = scale (about 200 wide, 280 tall at 1).
// o: {stone 0..1, shades 0 (on its eyes) .. 1 (pulled down), look [x, y], blink, sip 0..1, toast 0..1, frozen 0..1,
//     medal 0..1, press: [x, y] (its right leg reaches there, its own units), noDrink, nod, sx, sy, rot, smile}
const EV_LIVE = { base: '#FF7A34', dark: '#C9441A', light: '#FFB566', head: '#FF8840', leg: '#C2421A', spot: '#FFDCA0' };
const EV_STONE = { base: '#DCA557', dark: '#93622A', light: '#F4D498', head: '#E2AF65', leg: '#A26F33', spot: '#F9E3B6' };
function evBugPal(k) { const o = {}; for (const q of Object.keys(EV_LIVE)) o[q] = k <= 0 ? EV_LIVE[q] : k >= 1 ? EV_STONE[q] : mixH(EV_LIVE[q], EV_STONE[q], k); return o; }
function evDrink(c, x, y, s, t, fr) {
  // a tall glass: orange to red, a slice, a paper umbrella; frozen: a block of ice with icicles
  c.save(); c.translate(x, y); c.scale(s, s);
  const g = c.createLinearGradient(0, -34, 0, 34);
  g.addColorStop(0, mixH('#FFC93D', '#BDF0FF', fr)); g.addColorStop(1, mixH('#FF3D6E', '#6FC8F2', fr));
  c.fillStyle = g; c.beginPath(); c.moveTo(-21, -36); c.lineTo(21, -36); c.lineTo(15, 36); c.lineTo(-15, 36); c.closePath(); c.fill();
  paint(() => {
    c.fillStyle = 'rgba(255,255,255,0.55)'; c.fillRect(-15, -30, 6, 52);
    circle(c, 20, -40, 14, mixH('#FF9A1F', '#D8F6FF', fr)); circle(c, 20, -40, 9, mixH('#FFD36B', '#F2FCFF', fr));
    line(c, -6, -34, -18, -66, 3, '#8A5A2A');
    c.fillStyle = mixH('#3DDC84', '#DFF9FF', fr); c.beginPath(); c.moveTo(-40, -58); c.quadraticCurveTo(-22, -88, 4, -70); c.closePath(); c.fill();
    if (fr > 0.02) {
      c.fillStyle = `rgba(225,248,255,${0.75 * fr})`; rrect(c, -27, -46, 54, 88, 10); c.fill();
      for (const [ix, L] of [[-18, 22], [-4, 34], [12, 26]]) { c.beginPath(); c.moveTo(ix - 6, 40); c.lineTo(ix + 6, 40); c.lineTo(ix, 40 + L * fr); c.closePath(); c.fill(); }
      line(c, -18, -34, -18, 10, 5, '#FFFFFF');
    }
  });
  c.restore();
}
function evBug(c, x, y, s, t, o = {}) {
  const st = clamp(o.stone || 0), P = evBugPal(st), sw = Math.sin(t * loopW(1.7)), br = 1 + 0.012 * Math.sin(t * loopW(2.1)) * (1 - 0.6 * st);
  const toast = o.toast || 0, sip = clamp(o.sip || 0), nod = o.nod || 0;
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(s * (o.sx || 1), s * (o.sy || 1) * br);
  const poly3 = (a, b, d, w) => poly(c, [a, b, d], w, P.leg);
  actor(() => {
    // the far legs: one behind its head, small ones at the sides, two crossed at the bottom with flip-flops
    poly3([-66, -30], [-138, -74], [-84, -120], 13);
    for (const sd of [-1, 1]) { poly3([sd * 78, 8], [sd * 116, 26], [sd * 108, 52], 10); poly3([sd * 70, 46], [sd * 104, 66], [sd * 94, 92], 10); }
    poly3([24, 112], [2, 150], [-38, 182], 12); poly3([-24, 112], [0, 152], [40, 182], 12);
    ellipse(c, -50, 187, 21, 8, '#2EC4B6', 0.25); ellipse(c, 52, 187, 21, 8, '#2EC4B6', -0.25);
    // the tail, then the ribs from the back to the front
    ellipse(c, 0, 122, 44, 32, P.base);
    for (let i = 7; i >= 0; i--) {
      const yy = -46 + i * 20.5, hw = 90 - i * 5 - (i > 4 ? (i - 4) * 3 : 0);
      c.fillStyle = i % 2 ? P.base : mixH(P.base, P.light, 0.3);
      c.beginPath(); c.moveTo(-hw, yy); c.lineTo(hw, yy);
      c.quadraticCurveTo(hw + 14, yy + 10, hw + 11, yy + 30); c.quadraticCurveTo(hw, yy + 23, hw - 14, yy + 23);
      c.lineTo(-hw + 14, yy + 23); c.quadraticCurveTo(-hw, yy + 23, -hw - 11, yy + 30); c.quadraticCurveTo(-hw - 14, yy + 10, -hw, yy);
      c.closePath(); c.fill();
    }
    for (let i = 7; i >= 0; i--) ellipse(c, 0, -34 + i * 20.5, 27 - i * 1.6, 11.5, i % 2 ? P.light : mixH(P.light, P.base, 0.25));
    paint(() => {
      for (let i = 0; i < 8; i++) { const yy = -46 + i * 20.5, hw = 84 - i * 5 - (i > 4 ? (i - 4) * 3 : 0); line(c, -hw, yy + 1, hw, yy + 1, 3, rgba(P.dark, 0.75)); }
      for (let i = 0; i < 4; i++) line(c, -30 + i * 20, 118, -22 + i * 15, 146, 3, rgba(P.dark, 0.6));
    });
  });
  // the head shield with its spines (it nods a little)
  c.save(); c.translate(0, -40); c.rotate(0.02 * sw + 0.04 * Math.sin(nod * 3)); c.translate(0, 40 + 12 * nod);
  actor(() => {
    for (const sd of [-1, 1]) {            // the feelers
      c.lineCap = 'round'; c.strokeStyle = P.leg; c.lineWidth = 6;
      c.beginPath(); c.moveTo(sd * 30, -138); c.bezierCurveTo(sd * 44, -188, sd * (86 + 3 * sw), -206, sd * 116 + 8 * sw, -178 - 4 * sw); c.stroke();
    }
    c.fillStyle = P.head; c.beginPath(); c.moveTo(-106, -34); c.quadraticCurveTo(-112, -142, 0, -150); c.quadraticCurveTo(112, -142, 106, -34);
    c.lineTo(114, 40); c.quadraticCurveTo(96, -8, 72, -24); c.quadraticCurveTo(0, -4, -72, -24); c.quadraticCurveTo(-96, -8, -114, 40); c.closePath(); c.fill();
    c.fillStyle = P.light; c.beginPath(); c.ellipse(0, -84, 30, 46, 0, 0, Math.PI * 2); c.fill();      // the bump down the middle
  });
  paint(() => {
    c.strokeStyle = rgba(P.dark, 0.7); c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-92, -38); c.quadraticCurveTo(-96, -128, 0, -134); c.quadraticCurveTo(96, -128, 92, -38); c.stroke();
    for (const sd of [-1, 1]) ellipse(c, sd * 74, -50, 13, 8, rgba('#FF5A5A', 0.35 * (1 - st)));       // cheeks
    // the eyes
    const k = clamp(o.shades || 0), look = o.look || [0, 0], bl = clamp(o.blink || 0);
    for (const sd of [-1, 1]) {
      ellipse(c, sd * 45, -86, 27, 29, P.dark); ellipse(c, sd * 45, -86, 24, 26, '#FFFFFF');
      circle(c, sd * 45 + look[0] * 10, -86 + look[1] * 11, 12, '#1A1024'); circle(c, sd * 45 + look[0] * 10 - 4, -90 + look[1] * 11, 4, '#FFFFFF');
      if (bl > 0.02) { c.save(); c.beginPath(); c.ellipse(sd * 45, -86, 25, 27, 0, 0, Math.PI * 2); c.clip(); c.fillStyle = P.head; c.fillRect(sd * 45 - 30, -116, 60, 60 * bl); c.restore(); }
    }
    // the sunglasses: pink, with a glint that slides across
    c.save(); c.translate(0, 44 * k); c.rotate(-0.05 * k);
    line(c, -88, -96, 88, -96, 8, '#FF2E88');
    for (const sd of [-1, 1]) {
      rrect(c, sd * 45 - 37, -106, 74, 50, 20); c.fillStyle = '#FF2E88'; c.fill();
      rrect(c, sd * 45 - 30, -100, 60, 38, 15); const lg = c.createLinearGradient(0, -100, 0, -62); lg.addColorStop(0, '#1B1036'); lg.addColorStop(1, '#5B2A8C'); c.fillStyle = lg; c.fill();
      c.save(); rrect(c, sd * 45 - 30, -100, 60, 38, 15); c.clip();
      const gx = sd * 45 - 14 + 10 * Math.sin(t * loopW(0.9)); line(c, gx - 8, -60, gx + 10, -102, 8, 'rgba(255,255,255,0.75)'); line(c, gx + 8, -60, gx + 24, -102, 4, 'rgba(255,255,255,0.5)');
      c.restore();
    }
    c.restore();
    // the mouth: a lazy smile, an "o" round the straw
    if (sip > 0.4) { ellipse(c, 10, -33, 9, 8, '#6A1A1E'); }
    else { c.beginPath(); c.arc(0, -46, 26, 0.35, Math.PI - 0.35); c.lineWidth = 6; c.strokeStyle = '#6A1A1E'; c.lineCap = 'round'; c.stroke(); }
    if (st > 0.02) {                       // stone: cracks and specks
      c.globalAlpha = st;
      for (const P2 of [[[-60, -132], [-48, -112], [-58, -98]], [[70, -120], [58, -104], [68, -88], [60, -74]], [[-70, 12], [-44, 20], [-52, 40]], [[52, 70], [36, 82], [44, 98]], [[-20, 60], [-34, 78]], [[84, -20], [66, -8], [74, 8]]]) poly(c, P2, 3.5, rgba('#6E4518', 0.85));
      for (let i = 0; i < 26; i++) { const q = EVG.specks[i]; circle(c, -80 + 160 * q[0], -130 + 250 * q[1], 2 + 2.5 * q[2], i % 2 ? rgba('#FFF2CE', 0.8) : rgba('#7C5222', 0.6)); }
      c.globalAlpha = 1;
    }
  });
  c.restore();
  // the medal on its ribbon
  if (o.medal > 0.01) {
    const k = o.medal, my = 58;
    paint(() => { line(c, -50, -26, 0, my - 22, 15, '#E8263C'); line(c, 50, -26, 0, my - 22, 15, '#2B59FF'); });
    actor(() => circle(c, 0, my + 6, 42 * k, '#FFC21F'));
    paint(() => { circle(c, 0, my + 6, 33 * k, '#FFE07A'); c.font = `400 ${Math.max(1, 56 * k)}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#A35A00'; c.fillText('1', 0, my + 10); });
    softDot(c === ctx ? gctx : c, 0, my + 6, 90 * k, '#FFD447', c === ctx ? 0.35 : 0.0001);
  }
  // the near leg: the drink (or the elevator button)
  const hand = o.press ? o.press : [132 - 8 * sip, -52 - 58 * toast - 8 * sip];
  actor(() => poly3([74, -26], o.press ? [lerp(74, hand[0], 0.55), lerp(-26, hand[1], 0.35) + 34] : [142, 14 - 30 * toast], hand, 13));
  if (!o.press && !o.noDrink) {
    actor(() => evDrink(c, hand[0] + 4, hand[1] - 20, 0.95, t, clamp(o.frozen || 0)));
    paint(() => {                          // the straw, to its mouth when it sips
      const tx = lerp(hand[0] - 24, 14, sip), ty = lerp(hand[1] - 92, -36 + 12 * nod, sip);
      c.strokeStyle = '#FFFFFF'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(hand[0] + 2, hand[1] - 40); c.quadraticCurveTo(hand[0] - 10, hand[1] - 92, tx, ty); c.stroke();
      c.strokeStyle = '#FF3D6E'; c.lineWidth = 5; c.setLineDash([9, 11]); c.beginPath(); c.moveTo(hand[0] + 2, hand[1] - 40); c.quadraticCurveTo(hand[0] - 10, hand[1] - 92, tx, ty); c.stroke(); c.setLineDash([]);
    });
  }
  c.restore();
}
// the deck chair it lies in, seen from the front; (x, y) = the bug's middle
function evChair(c, x, y, s, o = {}) {
  const wood = '#D18A48', dk = '#8F5524';
  c.save(); c.translate(x, y); c.scale(s * (o.sx || 1), s * (o.sy || 1));
  line(c, -92, 110, -64, 216, 13, dk); line(c, 92, 110, 64, 216, 13, dk);
  line(c, -90, -184, -118, 216, 15, wood); line(c, 90, -184, 118, 216, 15, wood);
  const cloth = () => { c.beginPath(); c.moveTo(-84, -178); c.lineTo(84, -178); c.quadraticCurveTo(98, 0, 110, 156); c.quadraticCurveTo(0, 186, -110, 156); c.quadraticCurveTo(-98, 0, -84, -178); c.closePath(); };
  cloth(); c.fillStyle = '#F7FBFF'; c.fill();
  paint(() => {
    c.save(); cloth(); c.clip();
    for (let i = -3; i <= 3; i += 2) evFill(c, [[i * 24 - 13, -190], [i * 24 + 13, -190], [i * 32 + 17, 190], [i * 32 - 17, 190]], '#12B5B0');
    c.restore();
  });
  line(c, -98, -182, 98, -182, 16, wood); line(c, -116, 162, 116, 162, 16, wood);
  c.restore();
}
// the beach umbrella behind it. o: {shut 0..1 (folded), snow 0..1 (snow on top)}
function evParasol(c, x, y, s, t, o = {}) {
  const k = clamp(o.shut || 0);
  c.save(); c.translate(x, y); c.scale(s, s); c.translate(132, 216); c.rotate(-0.21 + 0.018 * Math.sin(t * loopW(1.1)));
  line(c, 0, 0, 0, -478, 12, '#F4F1E8');
  const hw = lerp(212, 30, k), top = -540, bot = lerp(-440, -330, k), sc = lerp(26, 8, k);
  const xs = [-1, -0.62, -0.2, 0.2, 0.62, 1].map((u) => u * hw);
  const dome = () => {
    c.beginPath(); c.moveTo(-hw, bot); c.quadraticCurveTo(-hw * 0.92, top + 14, 0, top); c.quadraticCurveTo(hw * 0.92, top + 14, hw, bot);
    for (let i = 5; i > 0; i--) c.quadraticCurveTo((xs[i] + xs[i - 1]) / 2, bot + sc, xs[i - 1], bot);
    c.closePath();
  };
  dome(); c.fillStyle = '#FFFFFF'; c.fill();
  paint(() => {
    c.save(); dome(); c.clip();
    for (const i of [0, 2, 4]) { c.fillStyle = '#F0283F'; c.beginPath(); c.moveTo(0, top - 4); c.quadraticCurveTo(xs[i] * 0.94, top + 24, xs[i], bot + 30); c.lineTo(xs[i + 1], bot + 30); c.quadraticCurveTo(xs[i + 1] * 0.94, top + 24, 0, top - 4); c.closePath(); c.fill(); }
    if (o.snow > 0.01) { c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-hw * 0.72, top + 34); c.quadraticCurveTo(0, top - 40, hw * 0.72, top + 34); c.quadraticCurveTo(hw * 0.4, top + 22, hw * 0.2, top + 36); c.quadraticCurveTo(0, top + 20, -hw * 0.25, top + 38); c.quadraticCurveTo(-hw * 0.5, top + 22, -hw * 0.72, top + 34); c.fill(); }
    c.restore();
  });
  circle(c, 0, top - 4, 9, '#FFD447');
  c.restore();
}
// all three together (the parasol behind, then the chair, then the bug)
function evSunbather(c, x, y, s, t, o = {}) {
  if (c === ctx) evSolid((g) => evSunbather(g, x, y, s, t, o));
  if (o.parasol !== false) evParasol(c, x, y, s, t, o.par || {});
  evChair(c, x, y, s);
  evBug(c, x, y - 4 * s, s * 0.94, t, o);
}

// ---------------------------------------------------------------- him: the rig in this video's outfits
function evHeadSpace(c, r, st, fn) {
  c.save(); c.translate(st.x + (r.head[0] + (st.headDX || 0)) * st.s, st.y + (r.head[1] + (st.headDY || 0)) * st.s);
  c.rotate(r.lean + (st.headRot || 0)); c.scale(st.s, st.s); fn(c); c.restore();
}
const EV_PAL = Object.assign({}, PAL, { pants: '#2F4BB8', pantsSh: '#1E2F86', strap: '#E8364A', strapSh: '#A81E30' });       // the climber
const EV_BEACH = Object.assign({}, PAL, { pants: '#12B5B0', pantsSh: '#0B7F7C', shortSleeve: true });
// a red bobble hat with goggles pushed up, frost on his brows, an icicle on his nose
function evBeanie(c, t, o = {}) {
  const fr = o.frost === undefined ? 1 : o.frost;
  actor(() => {
    c.fillStyle = '#E8283C'; c.beginPath(); c.moveTo(-70, -24); c.quadraticCurveTo(-76, -100, 0, -108); c.quadraticCurveTo(76, -100, 70, -24); c.closePath(); c.fill();
    circle(c, 4 + 3 * Math.sin(t * loopW(5)), -118, 23, '#FFFFFF');
    evRR(c, -76, -50, 152, 30, 14, '#FFFFFF');
  });
  paint(() => {
    for (let i = -4; i <= 4; i++) line(c, i * 16, -100 + Math.abs(i) * 3.4, i * 16.5, -52, 4, rgba('#A81226', 0.55));
    for (let i = -5; i <= 5; i++) line(c, i * 13.6, -46, i * 13.6, -25, 3, rgba('#B9C7DA', 0.8));
  });
  if (o.goggles !== false) {
    actor(() => evRR(c, -52, -92, 104, 42, 19, '#20263F'));
    paint(() => { rrect(c, -44, -86, 88, 30, 14); const g = c.createLinearGradient(0, -86, 0, -56); g.addColorStop(0, '#FFE14D'); g.addColorStop(1, '#FF6A1F'); c.fillStyle = g; c.fill(); line(c, -26, -62, -10, -84, 6, 'rgba(255,255,255,0.8)'); });
  }
  if (fr > 0) paint(() => {
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) circle(c, s * (14 + i * 7), -31 - (i % 2) * 4, 4.6, '#FFFFFF');
    c.fillStyle = '#D9F4FF'; c.beginPath(); c.moveTo(-5, 21); c.lineTo(5, 21); c.lineTo(1, 44 * fr); c.closePath(); c.fill(); line(c, -1, 23, 0, 36, 2, '#FFFFFF');
    for (let i = 0; i < 9; i++) circle(c, -34 + i * 8.5, 56 + 7 * Math.cos((i - 4) * 0.42), 4.4, '#FFFFFF');          // frost on his chin
  });
}
function evHelmet(c, t, o = {}) {
  actor(() => { c.fillStyle = '#E8283C'; c.beginPath(); c.moveTo(-78, 4); c.quadraticCurveTo(-88, -104, 0, -112); c.quadraticCurveTo(88, -104, 78, 4); c.quadraticCurveTo(64, -30, 0, -34); c.quadraticCurveTo(-64, -30, -78, 4); c.closePath(); c.fill(); });
  paint(() => {
    evFill(c, [[-15, -111], [15, -111], [13, -34], [-13, -34]], '#FFFFFF');
    line(c, -70, -6, -30, 62, 6, '#20263F'); line(c, 70, -6, 30, 62, 6, '#20263F'); line(c, -30, 62, 30, 62, 6, '#20263F');
    line(c, -56, -74, -34, -92, 7, 'rgba(255,255,255,0.7)');
  });
}
function evBeard(c, t, L) {                  // a long grey beard: L = how far below his chin it hangs
  actor(() => { c.fillStyle = '#E9E6F2'; c.beginPath(); c.moveTo(-58, 14); c.quadraticCurveTo(-66, 70, -44, 60 + L * 0.55); c.quadraticCurveTo(-20 + 8 * Math.sin(t * loopW(1.3)), 70 + L, 6 + 8 * Math.sin(t * loopW(1.3)), 66 + L); c.quadraticCurveTo(40, 64 + L * 0.7, 46, 60 + L * 0.5); c.quadraticCurveTo(66, 70, 58, 14); c.quadraticCurveTo(40, 34, 22, 28); c.quadraticCurveTo(0, 20, -22, 28); c.quadraticCurveTo(-40, 34, -58, 14); c.closePath(); c.fill(); });
  paint(() => {
    for (let i = -3; i <= 3; i++) { c.strokeStyle = rgba('#A9A4C2', 0.8); c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(i * 13, 52); c.quadraticCurveTo(i * 12 + 5, 60 + L * 0.5, i * 7 + 6 * Math.sin(t * loopW(1.3)), 46 + L * (0.95 - Math.abs(i) * 0.1)); c.stroke(); }
    ellipse(c, 0, 42, 13, 7, '#7A2A34');
  });
}
function evMask(c) {                         // a dive mask and a snorkel
  paint(() => { rrect(c, -54, -30, 108, 56, 22); c.fillStyle = 'rgba(160,240,255,0.30)'; c.fill(); c.lineWidth = 9; c.strokeStyle = '#1C2440'; c.stroke(); line(c, -36, 12, -16, -20, 6, 'rgba(255,255,255,0.7)'); line(c, -54, -4, -68, -8, 8, '#1C2440'); line(c, 54, -4, 68, -8, 8, '#1C2440'); });
  actor(() => { c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#FF7A1F'; c.lineWidth = 15; c.beginPath(); c.moveTo(18, 46); c.quadraticCurveTo(84, 62, 84, -10); c.lineTo(84, -118); c.stroke(); });
}
function evCheeks(c, k) {                    // a breath held: two round cheeks and a tiny shut mouth
  if (k <= 0.01) return;
  actor(() => { for (const s of [-1, 1]) ellipse(c, s * 40, 30, 35 * k, 29 * k, PAL.skin); });
  paint(() => {
    ellipse(c, 0, 34, 30, 22, PAL.skin);                                     // the middle of the face stays one piece
    for (const s of [-1, 1]) { ellipse(c, s * 46, 28, 19 * k, 15 * k, rgba('#FF6A6A', 0.55)); ellipse(c, s * 50 - 4, 18, 7 * k, 4 * k, 'rgba(255,255,255,0.55)', s * 0.5); }
    ellipse(c, 0, 40, 9, 7, '#7A2A34'); for (const s of [-1, 1]) line(c, s * 13, 34, s * 17, 46, 3, rgba(PAL.skinSh, 0.9));
  });
}
// A = {x, y, s, face, pose, armL, armR: {e, w} (rig-local elbow, wrist), legL, legR, hand, handL, handR, lean, headRot,
//      headDX, headDY, pal, hat: fn(c in head space), post(lc, r, st), pre(lc, st), noLegs, noArms}
function evHero(cam, t, A) {
  const st = { x: A.x, y: A.y, s: A.s || 1, face: A.face, headRot: A.headRot || 0, headDX: A.headDX || 0, headDY: A.headDY || 0, blink: 0, noLegs: A.noLegs, noArms: A.noArms, frizz: A.frizz || 0 };
  let pose = JSON.parse(JSON.stringify(A.pose || POSES.stand));
  if (A.armL) pose = armAt(pose, 'L', A.armL.e, A.armL.w);
  if (A.armR) pose = armAt(pose, 'R', A.armR.e, A.armR.w);
  for (const k of ['legL', 'legR', 'hand', 'handL', 'handR', 'hipY']) if (A[k] !== undefined) pose[k] = A[k];
  if (A.lean) pose.lean = A.lean;
  st.pose = pose;
  const r = charLayer(cam, st, t, {
    pal: A.pal || EV_PAL, pre: A.pre ? (lc) => A.pre(lc, st) : undefined,
    post: (lc, r2, st2) => { if (A.hat) evHeadSpace(lc, r2, st2, A.hat); if (A.post) A.post(lc, r2, st2); },
  });
  // his shape leaves the glow layer, so a light behind him does not shine through
  gctx.save(); gctx.setTransform(1, 0, 0, 1, 0, 0); gctx.globalCompositeOperation = 'destination-out'; gctx.drawImage(layerC, 0, 0, W / 2, H / 2); gctx.restore();
  applyCam(cam);
  return { r, st };
}
const evWrist = (h, k) => [h.st.x + h.r['wr' + k][0] * h.st.s, h.st.y + h.r['wr' + k][1] * h.st.s];
// his own layer turned: a camera that puts rig point (px, py) of the world at screen (sx, sy), rotated and scaled
const evTurnCam = (px, py, sx, sy, rot, zoom) => ({ x: px, y: py, zoom, rot, sx: sx - W / 2, sy: sy - H / 2 });

// a paper tag in screen space: white or coloured letters on a dark pill (<= 5 words)
function evTag(txt, x, y, k, col = '#FFE36A', size = 70, rot = 0) {
  if (k <= 0.01) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(x, y); ctx.rotate(rot);
  const s = E.outBack(clamp(k), 1.8); ctx.scale(s, s);
  ctx.font = `400 ${size}px Anton`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(txt).width + size * 0.8, h = size * 1.45;
  paint(() => { rrect(ctx, -w / 2, -h / 2, w, h, h * 0.28); ctx.fillStyle = 'rgba(10,14,40,0.90)'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = col; ctx.stroke(); ctx.fillStyle = col; ctx.fillText(txt, 0, size * 0.04); });
  ctx.restore();
}

// ---------------------------------------------------------------- the summit: sky, sun, far peaks, the sea of clouds
// o: {dy: the camera's height (px), sun: [x, y] on screen, noRays, deep 0..1 (a darker, higher sky), clouds: false}
function evSkyHz(cam, o = {}) { return wkHorizon(cam, 0.12, { hz: SUM.hz, dy: o.dy || 0 }); }
function evSky(cam, t, o = {}) {
  screenSpace();
  const hy = evSkyHz(cam, o), dp = o.deep || 0;
  const g = ctx.createLinearGradient(0, Math.min(0, hy - 1250), 0, hy + 4);
  g.addColorStop(0, mixH('#0F3FC0', '#0A2A8C', dp)); g.addColorStop(0.45, mixH('#2E86EE', '#1F63D6', dp)); g.addColorStop(0.82, '#7CCBFA'); g.addColorStop(1, '#E4F5FF');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const [sx, sy] = o.sun || [880, 560];
  softDot(gctx, sx, sy, 210, '#FFE9B0', 0.26); softDot(gctx, sx, sy, 80, '#FFF6D8', 0.5);
  circle(ctx, sx, sy, 44, '#FFF8DC');
  if (!o.noRays) { screenSpace(); sunRays(sx, sy, 0.35, { reach: 0.42 }); }
  // two ranges standing in the clouds
  for (const [name, p, up, lit, sh] of [['far', 0.12, 6, '#D6E9FF', '#8FB4EC'], ['mid', 0.2, 46, '#F4FAFF', '#7FA3E2']]) {
    const c2 = wkLayerCam(cam, p, { hz: SUM.hz, dy: o.dy || 0 });
    for (const q of EVG.peaks[name]) {
      const b = toScreen(c2, q.x, SUM.hz + up), z = c2.zoom, h = q.h * z, w = h * q.w * 1.25;
      if (b[0] + w < -40 || b[0] - w > W + 40) continue;
      const ax = b[0], ay = b[1] - h, rx = b[0] + w * q.k;
      evFill(ctx, [[ax, ay], [b[0] + w, b[1] + 30], [b[0] - w, b[1] + 30]], lit);
      paint(() => {
        evFill(ctx, [[ax, ay], [b[0] + w, b[1] + 30], [rx, b[1] + 30], [ax + w * 0.12, ay + h * 0.62], [ax - w * 0.05, ay + h * 0.34]], sh);
        for (let i = 0; i < 3; i++) line(ctx, ax - w * (0.18 + 0.2 * i), ay + h * (0.36 + 0.2 * i), ax - w * (0.26 + 0.2 * i), ay + h * (0.5 + 0.2 * i), 4 * z, rgba('#6E86B8', 0.7));
      });
    }
  }
  if (o.clouds !== false) evCloudSea(cam, t, hy, o);
  return hy;
}
function evCloudSea(cam, t, hy, o = {}) {
  screenSpace();
  const top = hy + 4;
  if (top > H) return;
  const g = ctx.createLinearGradient(0, top, 0, H);
  g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.35, '#D9EAFF'); g.addColorStop(1, '#8FB9F2');
  ctx.fillStyle = g; ctx.fillRect(0, top, W, H - top);
  const px = (cam.x - 540) * 0.2;
  for (const q of EVG.puffs) {
    const y = top + 8 + q.r * q.r * 17 + q.r * 12, sz = (24 + q.r * 17) * q.s;
    if (y - sz > H) continue;
    const x = ((q.x - px * (0.4 + q.r * 0.12) + 26 * Math.sin(t * loopW(0.22) + q.ph)) % (W + 500) + W + 500) % (W + 500) - 250;
    ellipse(ctx, x, y + sz * 0.28, sz * 1.9, sz * 0.62, '#B9D3F8'); ellipse(ctx, x, y, sz * 1.8, sz * 0.62, '#FFFFFF');
  }
}
// the summit ridge, close up: a snow cap on grey limestone with bedding lines, ripples and bits of shell in it
function evRidgeY(x) { const d = (x - SUM.x) / 430; return SUM.y + 54 * d * d + 4 * Math.sin(x * 0.027) + 2.5 * Math.sin(x * 0.061 + 1); }
// old sea creatures pressed into the rock (a cartoon of them: the real ones up there are crumbs a millimetre wide)
const EV_FOSS = [[196, 330, 1.0, -0.4, 'bug'], [420, 468, 0.85, 0.5, 'shell'], [660, 356, 0.8, 0.2, 'lily'], [880, 452, 1.15, 0.35, 'bug'], [560, 620, 1.2, -0.2, 'bug'], [250, 560, 1.0, 0.3, 'lily'], [800, 640, 0.95, -0.4, 'shell']];
function evFossil(c, x, y, s, rot, kind) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  paint(() => {
    const lo = '#8A5428', hi = '#F3CE8C';
    if (kind === 'bug') {
      // a trilobite: a wide head shield with long cheek spines, a bump down the middle, ribs, a small tail
      for (const [d, col] of [[5, lo], [0, hi]]) {
        ellipse(c, 0, 24 + d, 38, 62, col);
        c.fillStyle = col; c.beginPath(); c.moveTo(-60, 14 + d); c.quadraticCurveTo(-68, -62 + d, 0, -66 + d); c.quadraticCurveTo(68, -62 + d, 60, 14 + d); c.quadraticCurveTo(50, -16 + d, 0, -14 + d); c.quadraticCurveTo(-50, -16 + d, -60, 14 + d); c.fill();
      }
      for (let i = 0; i < 8; i++) { const w = 37 * Math.sqrt(Math.max(0.05, 1 - Math.pow((i * 10 - 24) / 62, 2))); c.beginPath(); c.moveTo(-w, 2 + i * 10); c.quadraticCurveTo(0, -5 + i * 10, w, 2 + i * 10); c.lineWidth = 3.5; c.strokeStyle = rgba(lo, 0.85); c.stroke(); }
      ellipse(c, 0, -38, 14, 22, '#FFE3AE'); c.lineWidth = 3; c.strokeStyle = rgba(lo, 0.8); c.beginPath(); c.ellipse(0, -38, 14, 22, 0, 0, 7); c.stroke();
      line(c, -12, -12, -5, 76, 3.5, rgba(lo, 0.85)); line(c, 12, -12, 5, 76, 3.5, rgba(lo, 0.85));
      for (const q of [-1, 1]) { c.beginPath(); c.arc(q * 30, -34, 9, q > 0 ? -1.3 : Math.PI - 1.3 + 0.5, q > 0 ? 0.9 : Math.PI + 1.3); c.lineWidth = 5; c.strokeStyle = lo; c.stroke(); }
    } else if (kind === 'shell') {
      c.fillStyle = lo; c.beginPath(); c.arc(0, 4, 44, Math.PI, 0); c.quadraticCurveTo(0, 46, -44, 4); c.fill(); c.fillStyle = hi; c.beginPath(); c.arc(0, 0, 44, Math.PI, 0); c.quadraticCurveTo(0, 40, -44, 0); c.fill(); for (let i = -3; i <= 3; i++) line(c, 0, 18, i * 13, -42 + Math.abs(i) * 6, 4, lo);
    } else {
      for (let i = 0; i < 6; i++) { ellipse(c, -50 + i * 20, 4, 9, 15, lo); ellipse(c, -50 + i * 20, 0, 9, 15, hi); } for (let i = -2; i <= 2; i++) line(c, 62, 0, 100 - Math.abs(i) * 6, i * 17, 7, i % 2 ? hi : lo);
    }
  });
  c.restore();
}
function evRidge(cam, t) {
  applyCam(cam);
  const top = [], N = 60, X = (i) => -700 + i * (2500 / N);
  for (let i = 0; i <= N; i++) top.push([X(i), evRidgeY(X(i)) + 8]);
  const g = ctx.createLinearGradient(0, SUM.y, 0, SUM.y + 700);
  g.addColorStop(0, '#E3BE7C'); g.addColorStop(0.5, '#CF9A54'); g.addColorStop(1, '#A8693A');
  ctx.fillStyle = g; ctx.beginPath(); top.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.lineTo(1800, 2800); ctx.lineTo(-700, 2800); ctx.closePath(); ctx.fill();
  paint(() => {
    for (let j = 0; j < 24; j++) {           // bedding: the old sea floors, one on top of another
      const off = 54 + j * 30 + 8 * Math.sin(j * 2.1);
      ctx.beginPath(); for (let i = 0; i <= N; i++) { const x = X(i), y = evRidgeY(x) * 0.6 + (SUM.y + 20) * 0.4 + off + 4 * Math.sin(x * 0.03 + j); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.lineWidth = j % 3 ? 4 : 10; ctx.strokeStyle = j % 3 ? rgba('#8A5428', 0.5) : rgba('#FFE2A4', 0.75); ctx.stroke();
    }
    for (let i = 0; i < 40; i++) {           // shells and sea lily rings in the rock
      const q = EVG.specks[i], x = 180 + 760 * q[0], y = SUM.y + 66 + 190 * q[1];
      if (i % 3 === 0) { circle(ctx, x, y, 6 + 3 * q[2], '#EAD9B4'); circle(ctx, x, y, 2.4, '#7E6A4A'); }
      else if (i % 3 === 1) { ctx.beginPath(); ctx.arc(x, y, 7 + 3 * q[2], Math.PI + q[3], Math.PI * 2 + q[3]); ctx.closePath(); ctx.fillStyle = '#E2CBA0'; ctx.fill(); }
      else line(ctx, x, y, x + 12 * Math.cos(q[3] * 6), y + 12 * Math.sin(q[3] * 6), 3, rgba('#5F4A34', 0.6));
    }
  });
  for (const [x, dy, s, rot, kind] of EV_FOSS) evFossil(ctx, x, SUM.y + dy, s, rot, kind);
  // the snow cap, with a soft scalloped lower edge and a blue shade under it
  const cap = (col, dy) => {
    ctx.fillStyle = col; ctx.beginPath();
    for (let i = 0; i <= N; i++) { const x = X(i), y = evRidgeY(x); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    for (let i = N; i >= 0; i--) { const x = X(i); ctx.lineTo(x, evRidgeY(x) + dy + 13 * Math.abs(Math.sin(x * 0.034 + 0.8)) + 6 * Math.sin(x * 0.09)); }
    ctx.closePath(); ctx.fill();
  };
  cap('#A9C8F5', 36); cap('#FFFFFF', 26);
}
// the board on its pole and the prayer flags
function evSign(c, x, y, s, o = {}) {
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(o.rot || -0.03);
  evRR(c, -7, -20, 14, 560, 4, '#8C5A33');
  evRR(c, -118, -62, 236, 124, 12, '#C98F55');
  paint(() => {
    c.strokeStyle = rgba('#7A4A22', 0.7); c.lineWidth = 3; for (const yy of [-30, 4, 36]) { c.beginPath(); c.moveTo(-110, yy); c.lineTo(110, yy + 2); c.stroke(); }
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#FFFFFF'; c.font = '400 66px Anton'; c.lineJoin = 'round'; c.strokeStyle = '#4A2A12'; c.lineWidth = 9;
    c.strokeText('EVEREST', 0, -20); c.fillText('EVEREST', 0, -20); c.font = '400 42px Anton'; c.strokeText('8,849 m', 0, 35); c.fillStyle = '#FFE36A'; c.fillText('8,849 m', 0, 35);
  });
  evFill(c, [[-120, -64], [120, -64], [104, -84], [60, -74], [10, -90], [-50, -74], [-100, -84]], '#FFFFFF');
  c.restore();
}
const EV_FLAGC = ['#2F6BFF', '#FFFFFF', '#FF3D4F', '#2ECC71', '#FFD21F'];
function evFlags(c, a, b, t, o = {}) {
  const n = o.n || 8, sag = o.sag || 40, s = o.s || 1;
  const q = (u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * sag];
  paint(() => { c.beginPath(); for (let i = 0; i <= 20; i++) { const p = q(i / 20); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.lineWidth = 2.5 * s; c.strokeStyle = '#3A4468'; c.stroke(); });
  for (let i = 0; i < n; i++) {
    const p = q((i + 0.5) / n), f = Math.sin(t * loopW(7.5) + i * 1.3), w = 24 * s, h = 30 * s;
    evFill(c, [[p[0] - w / 2, p[1]], [p[0] + w / 2, p[1] + 1], [p[0] + w / 2 + f * 5 * s, p[1] + h], [p[0] - w / 2 + f * 6.5 * s, p[1] + h - 2]], EV_FLAGC[i % 5]);
  }
}
function evMitten(c, x, y, s, flip = 1) {
  actor(() => { ellipse(c, x, y, 25 * s, 19 * s, '#E8283C'); ellipse(c, x - flip * 22 * s, y - 4 * s, 10 * s, 12 * s, '#E8283C', flip * 0.5); });
  paint(() => { for (let i = -1; i <= 1; i++) line(c, x + i * 9 * s, y + 2 * s, x + i * 9 * s, y + 14 * s, 2.5 * s, rgba('#8E1020', 0.7)); });
}

// ---------------------------------------------------------------- the whole mountain from afar (the flood)
const EVM = { x: 540, y: 905 };              // its flat little top
function evMountain(cam, t) {
  applyCam(cam);
  const x = EVM.x, y = EVM.y;
  evFill(ctx, [[x - 92, y], [x + 24, y - 2], [x + 10, y + 260], [x + 70, y + 620], [x - 30, y + 1300], [x - 1000, y + 1300], [x - 560, y + 660], [x - 350, y + 420], [x - 190, y + 150]], '#F7FBFF');
  evFill(ctx, [[x + 24, y - 2], [x + 118, y], [x + 230, y + 160], [x + 400, y + 430], [x + 620, y + 660], [x + 1040, y + 1300], [x - 30, y + 1300], [x + 70, y + 620], [x + 10, y + 260]], '#8DAFE8');
  paint(() => {
    const band = (pts, col) => evFill(ctx, pts, col);
    // the rock shows through: grey limestone at the top, the yellow band, dark slate lower down
    band([[x - 70, y + 34], [x + 12, y + 46], [x + 8, y + 96], [x - 120, y + 78]], '#B79D78'); band([[x + 22, y + 46], [x + 120, y + 30], [x + 176, y + 88], [x + 18, y + 104]], '#8B7562');
    band([[x - 236, y + 260], [x + 14, y + 300], [x + 20, y + 350], [x - 286, y + 316]], '#E6B75A'); band([[x + 14, y + 300], [x + 290, y + 262], [x + 330, y + 318], [x + 20, y + 352]], '#A5783C');
    for (let i = 0; i < 16; i++) {
      const q = EVG.specks[60 + i], s = i % 2 ? 1 : -1, yy = y + 160 + 560 * q[0], hw = (yy - y) * 0.72 + 60, xx = x + s * hw * (0.2 + 0.7 * q[1]);
      evFill(ctx, [[xx, yy], [xx + s * 40, yy + 60], [xx + s * 70, yy + 150], [xx + s * 26, yy + 110]], s < 0 ? rgba('#8FA0C4', 0.8) : rgba('#54699C', 0.85));
    }
  });
  evFill(ctx, [[x - 104, y + 4], [x - 80, y - 16], [x + 20, y - 20], [x + 106, y - 14], [x + 130, y + 4], [x + 90, y + 20], [x + 30, y + 12], [x - 20, y + 24], [x - 70, y + 10]], '#FFFFFF');
  // the plume of snow the wind pulls off the top
  paint(() => { for (let i = 0; i < 9; i++) softDot(ctx, x + 130 + i * 62, y - 6 + 5 * i + 8 * Math.sin(t * 5 + i), 40 + 9 * i, '#FFFFFF', 0.30 - 0.026 * i); });
}
// the water over everything below screen y `yw` (see-through, with shafts, shapes in it, foam on its crest)
function evFloodWater(t, yw, k) {
  screenSpace();
  const crest = (x) => yw + 26 * Math.sin(x * 0.0085 + t * 6.5) + 13 * Math.sin(x * 0.021 - t * 9);
  const path = () => { ctx.beginPath(); ctx.moveTo(-20, crest(-20)); for (let x = 0; x <= W + 20; x += 20) ctx.lineTo(x, crest(x)); ctx.lineTo(W + 20, H + 20); ctx.lineTo(-20, H + 20); ctx.closePath(); };
  paint(() => {
    const g = ctx.createLinearGradient(0, yw, 0, yw + 1200);
    g.addColorStop(0, 'rgba(88,226,232,0.80)'); g.addColorStop(0.3, 'rgba(24,160,205,0.86)'); g.addColorStop(1, 'rgba(8,82,158,0.95)');
    path(); ctx.fillStyle = g; ctx.fill();
    ctx.save(); path(); ctx.clip(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) { const x = -60 + i * 220 + 40 * Math.sin(t * 2 + i), sg = ctx.createLinearGradient(0, yw, 0, yw + 900); sg.addColorStop(0, 'rgba(220,255,250,0.28)'); sg.addColorStop(1, 'rgba(220,255,250,0)'); ctx.fillStyle = sg; ctx.beginPath(); ctx.moveTo(x, yw - 40); ctx.lineTo(x + 70, yw - 40); ctx.lineTo(x + 230, yw + 900); ctx.lineTo(x + 60, yw + 900); ctx.closePath(); ctx.fill(); }
    ctx.globalCompositeOperation = 'source-over';
    evOrtho(ctx, 230 + 420 * k, yw + 560, 0.34, t, { ghost: 0.7 }); evOrtho(ctx, 900 - 300 * k, yw + 900, 0.26, t + 2, { ghost: 0.6, face: -1 });
    for (let i = 0; i < 40; i++) { const q = EVG.specks[i], bx = q[0] * W, by = yw + 60 + ((q[1] * 900 - t * (180 + 160 * q[2])) % 900 + 900) % 900, r = 5 + 12 * q[3]; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(235,255,252,0.75)'; ctx.beginPath(); ctx.arc(bx, by, r, 0, 7); ctx.stroke(); }
    ctx.restore();
    ctx.beginPath(); for (let x = -20; x <= W + 20; x += 20) (x === -20 ? ctx.moveTo(x, crest(x)) : ctx.lineTo(x, crest(x)));
    ctx.lineWidth = 34; ctx.lineJoin = 'round'; ctx.strokeStyle = '#FFFFFF'; ctx.stroke(); ctx.translate(0, 26); ctx.lineWidth = 12; ctx.strokeStyle = '#BFF6FA'; ctx.stroke(); ctx.translate(0, -26);
    for (let i = 0; i < 46; i++) { const q = EVG.specks[100 + i], u = (q[2] + t * 2.1) % 1, x = q[0] * W, r = 5 + 13 * q[1]; circle(ctx, x + 40 * (q[3] - 0.5) * u, crest(x) - 130 * u * (0.5 + q[3]) + 110 * u * u, r * (1 - 0.6 * u), '#FFFFFF'); }
  });
}

// ---------------------------------------------------------------- the old sea
// a straight-shelled nautiloid, as long as a bus: (x, y) = its mouth; it faces right (face -1: left); 900 long at s 1
function evOrtho(c, x, y, s, t, o = {}) {
  const gh = o.ghost ? (f) => paint(f) : (f) => actor(f), mix = (h) => (o.ghost ? mixH(h, '#1F8FC2', o.ghost) : h);
  c.save(); c.translate(x, y); c.scale((o.face || 1) * s, s); c.rotate((o.rot || 0) + 0.015 * Math.sin(t * 1.2));
  gh(() => {
    for (let i = 0; i < 9; i++) {            // its arms
      const u = (i - 4) / 4, w = 26 * Math.sin(t * 2.6 + i * 0.9), L = 170 + 40 * Math.cos(i * 1.7);
      c.lineCap = 'round'; c.strokeStyle = mix(i % 2 ? '#FFB48A' : '#F58C68'); c.lineWidth = 19 - 5 * Math.abs(u);
      c.beginPath(); c.moveTo(60, u * 46); c.bezierCurveTo(120, u * 70 + w * 0.4, 60 + L * 0.8, u * 95 + w, 70 + L, u * 120 + w * 1.5); c.stroke();
    }
    ellipse(c, 34, 0, 78, 82, mix('#FF9E76'));
    c.fillStyle = mix('#FFF0D2'); c.beginPath(); c.moveTo(22, -100); c.quadraticCurveTo(-420, -84, -900, -2); c.quadraticCurveTo(-420, 84, 22, 100); c.quadraticCurveTo(52, 0, 22, -100); c.closePath(); c.fill();
  });
  paint(() => {
    c.save(); c.beginPath(); c.moveTo(22, -100); c.quadraticCurveTo(-420, -84, -900, -2); c.quadraticCurveTo(-420, 84, 22, 100); c.quadraticCurveTo(52, 0, 22, -100); c.closePath(); c.clip();
    for (let i = 0; i < 12; i++) { const bx = -8 - i * 74, w = 30 - i * 1.2; c.strokeStyle = mix(i % 2 ? '#D8542C' : '#F08A34'); c.lineWidth = w; c.lineJoin = 'round'; c.beginPath(); c.moveTo(bx + 16, -120); c.lineTo(bx - 12, -40); c.lineTo(bx + 14, 10); c.lineTo(bx - 12, 60); c.lineTo(bx + 16, 120); c.stroke(); }
    c.fillStyle = rgba('#FFFFFF', 0.28); c.beginPath(); c.moveTo(30, -86); c.quadraticCurveTo(-420, -66, -880, -6); c.quadraticCurveTo(-420, -40, 30, -44); c.closePath(); c.fill();
    c.restore();
    const lk = o.look || [0.4, 0.1];
    circle(c, 52, -22, 38, mix('#FFFFFF')); circle(c, 52 + 14 * lk[0], -22 + 14 * lk[1], 20, mix('#FFC21F')); ellipse(c, 52 + 16 * lk[0], -22 + 14 * lk[1], 7, 15, mix('#171024')); circle(c, 44 + 14 * lk[0], -31 + 14 * lk[1], 6, mix('#FFFFFF'));
  });
  c.restore();
}
function evLily(c, q, y, t, haze) {
  const sw = 0.10 * Math.sin(t * loopW(0.9) + q.ph) + 0.05 * Math.sin(t * loopW(1.6) + q.ph * 2), h = q.h;
  const tx = q.x + Math.sin(sw) * h, ty = y - Math.cos(sw) * h, mx = q.x + Math.sin(sw * 0.35) * h * 0.5, my = y - h * 0.52;
  c.lineCap = 'round'; c.strokeStyle = haze ? mixH('#E9C58E', '#2FA3C4', haze) : '#E9C58E'; c.lineWidth = 15 * q.s;
  c.beginPath(); c.moveTo(q.x, y); c.quadraticCurveTo(mx, my, tx, ty); c.stroke();
  if (!haze || haze < 0.4) paint(() => { c.setLineDash([3 * q.s, 13 * q.s]); c.lineCap = 'butt'; c.strokeStyle = rgba('#9A6A36', 0.8); c.lineWidth = 15 * q.s; c.beginPath(); c.moveTo(q.x, y); c.quadraticCurveTo(mx, my, tx, ty); c.stroke(); c.setLineDash([]); });
  c.save(); c.translate(tx, ty); c.rotate(sw * 1.6); c.scale(q.s * 0.86, q.s * 0.86); c.drawImage(EVG.crowns[q.col], -180, -326); c.restore();
  if (haze) paint(() => { softDot(c, tx, ty - 110 * q.s, 190 * q.s, '#39B4D2', 0.30 * haze); });
}
// the water, the light, the far gardens. o: {dy}
function evSeaBack(cam, t, o = {}) {
  screenSpace();
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#A9F7EC'); g.addColorStop(0.16, '#5FE0E4'); g.addColorStop(0.45, '#22B3D6'); g.addColorStop(0.8, '#1287BE'); g.addColorStop(1, '#0D6AA4');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // the surface above, and the sun through it
  const sy = wkHorizon(cam, 0.25, { hz: 420, dy: (o.dy || 0) });
  paint(() => {
    for (let i = 0; i < 16; i++) { const x = -60 + i * 78 + 30 * Math.sin(t * loopW(0.9) + i), y = sy - 40 + 46 * Math.sin(i * 1.9); ellipse(ctx, x, y, 92, 10 + 5 * Math.sin(t * loopW(1.7) + i * 2), 'rgba(255,255,255,0.55)'); }
  });
  if (o.sunA !== 0) softDot(gctx, (o.sunX || 660) - (cam.x - 540) * 0.1, sy - 90, 420, '#E8FFF0', 0.34 * (o.sunA === undefined ? 1 : o.sunA));
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 8; i++) {
    const x = 120 + i * 140 + 36 * Math.sin(t * loopW(0.5) + i * 2.1) - (cam.x - 540) * 0.15, a = 0.12 + 0.05 * Math.sin(t * loopW(0.9) + i * 2.7), w = 34 + 30 * Math.sin(i * 1.7) ** 2;
    const sg = ctx.createLinearGradient(0, sy, 0, 1650); sg.addColorStop(0, `rgba(240,255,225,${a})`); sg.addColorStop(1, 'rgba(240,255,225,0)');
    paint(() => { ctx.fillStyle = sg; ctx.beginPath(); ctx.moveTo(x - w, sy - 60); ctx.lineTo(x + w, sy - 60); ctx.lineTo(x + w * 2.6 - 260, 1650); ctx.lineTo(x - w * 2.6 - 260, 1650); ctx.closePath(); ctx.fill(); });
  }
  ctx.restore();
  for (const [p, col, hh, hz] of [[0.16, '#2FA9CE', 190, 0.8], [0.35, '#2796BE', 120, 0.55], [0.6, '#5FA7A6', 60, 0.25]]) {
    const c2 = wkLayerCam(cam, p, { hz: 1180, dy: o.dy || 0 }); applyCam(c2);
    const y0 = 1180 + 320 * p;
    if (p < 0.2) { paint(() => { evOrtho(ctx, 1150 - 900 * ((t * loopW(0.12) / 6.2832) % 1), 900, 0.22, t, { ghost: 0.82, face: -1 }); evOrtho(ctx, 100 + 600 * ((t * loopW(0.12) / 6.2832 + 0.4) % 1), 1010, 0.16, t + 1, { ghost: 0.86 }); }); }
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-1400, 2700);
    for (let x = -1400; x <= 2500; x += 50) ctx.lineTo(x, y0 - hh * (0.35 + 0.3 * Math.sin(x * 0.0041 + p * 9) + 0.2 * Math.sin(x * 0.011 + p * 20)));
    ctx.lineTo(2500, 2700); ctx.closePath(); ctx.fill();
    for (const [pl, arr] of EVG.lilies) if (Math.abs(pl - p) < 0.01) for (const q of arr) evLily(ctx, q, y0 + q.dy, t, hz);
  }
  applyCam(cam);
}
// the sand: ripple marks, light moving on it, shells, small trilobites out for a walk. o: {lilies: [x0, x1] kept clear}
function evSeaFloor(cam, t, o = {}) {
  applyCam(cam);
  const yt = (x) => SEA.y + 10 * Math.sin(x * 0.006) + 5 * Math.sin(x * 0.017 + 1);
  const path = () => { ctx.beginPath(); ctx.moveTo(-1200, 2800); for (let x = -1200; x <= 2300; x += 40) ctx.lineTo(x, yt(x)); ctx.lineTo(2300, 2800); ctx.closePath(); };
  const g = ctx.createLinearGradient(0, SEA.y - 10, 0, SEA.y + 560);
  g.addColorStop(0, '#FBE7AE'); g.addColorStop(0.4, '#F3D08C'); g.addColorStop(1, '#D9A765');
  path(); ctx.fillStyle = g; ctx.fill();
  paint(() => {
    for (let i = 0; i < 18; i++) { const y = SEA.y + 26 + i * 20 + i * i * 1.3; ctx.beginPath(); for (let x = -1200; x <= 2300; x += 50) (x === -1200 ? ctx.moveTo(x, y) : ctx.lineTo(x, y + 7 * Math.sin(x * 0.019 + i * 1.4))); ctx.lineWidth = 3 + i * 0.4; ctx.strokeStyle = `rgba(176,120,52,${0.22 + 0.01 * i})`; ctx.stroke(); }
    ctx.save(); path(); ctx.clip(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 11; i++) { ctx.beginPath(); for (let x = -1200; x <= 2300; x += 34) { const y = SEA.y + 18 + i * 34 + i * i * 2 + 15 * Math.sin(x * 0.013 + t * loopW(1.1) + i * 1.3) + 9 * Math.sin(x * 0.034 - t * loopW(1.7) + i * 2.2); x === -1200 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(255,252,220,0.20)'; ctx.stroke(); }
    ctx.restore();
  });
  for (const [pl, arr] of EVG.lilies) if (pl === 1) for (const q of arr) { if (o.clear && q.x > o.clear[0] && q.x < o.clear[1]) continue; evLily(ctx, q, yt(q.x) + 8, t, 0); }
  for (const q of EVG.shells) {
    if (q.k === 0) { ctx.beginPath(); ctx.arc(q.x, q.y, q.r * 1.4, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#FFB7A0'; ctx.fill(); paint(() => { for (let j = -2; j <= 2; j++) line(ctx, q.x, q.y, q.x + j * q.r * 0.5, q.y - q.r * 1.1, 2, rgba('#C25A48', 0.7)); }); }
    else if (q.k === 1) { circle(ctx, q.x, q.y, q.r * 0.8, '#FFF3D6'); paint(() => circle(ctx, q.x, q.y, q.r * 0.3, '#C9935A')); }
    else if (q.k === 2) evTiny(ctx, q.x + 60 * Math.sin(t * loopW(0.25) + q.a), q.y, q.r * 0.055, t, Math.cos(t * loopW(0.25) + q.a) > 0 ? 1 : -1);
  }
}
// a small trilobite in side-top view, walking
function evTiny(c, x, y, s, t, face = 1) {
  c.save(); c.translate(x, y); c.scale(face * s, s);
  for (let i = 0; i < 6; i++) { const a = 0.5 * Math.sin(t * 16 + i * 1.5); line(c, -34 + i * 14, 4, -34 + i * 14 + 8 * Math.sin(a), 20, 4, '#A23A18'); }
  ellipse(c, 0, 0, 54, 19, '#F0713A'); ellipse(c, 38, -2, 25, 19, '#FF8B4C');
  paint(() => { for (let i = 0; i < 5; i++) line(c, -36 + i * 13, -14, -38 + i * 13, 10, 3, rgba('#9C3414', 0.8)); circle(c, 42, -10, 8, '#FFFFFF'); circle(c, 44, -10, 4, '#1A1024'); });
  c.restore();
}
function evBubbles(x, y, t, t0, n, rise, r, seed = 1) {    // a burst of bubbles that start at t0 (world coords, camera applied)
  paint(() => {
    for (let i = 0; i < n; i++) {
      const q = EVG.specks[(seed * 17 + i * 3) % 250], d = t - t0 - q[0] * 0.6;
      if (d < 0) continue;
      const u = d * (0.8 + 0.6 * q[1]); if (u > 1.6) continue;
      const bx = x + (q[2] - 0.5) * (70 + 200 * u) + 10 * Math.sin(t * 7 + i), by = y - rise * u, rr = r * (0.4 + q[3]) * Math.min(1, 0.3 + u * 2);
      ctx.lineWidth = Math.max(2, rr * 0.16); ctx.strokeStyle = 'rgba(240,255,253,0.9)'; ctx.fillStyle = 'rgba(205,250,255,0.42)'; ctx.beginPath(); ctx.arc(bx, by, rr, 0, 7); ctx.fill(); ctx.stroke(); circle(ctx, bx - rr * 0.35, by - rr * 0.35, rr * 0.22, '#FFFFFF');
    }
  });
}

// ---------------------------------------------------------------- the bare shore
const SHO = { hz: 1010, y: 1290 };
function evShore(cam, t) {
  screenSpace();
  const hy = wkHorizon(cam, 0.12, { hz: SHO.hz });
  const g = ctx.createLinearGradient(0, hy - 1000, 0, hy);
  g.addColorStop(0, '#1B8FF0'); g.addColorStop(0.55, '#5FC6F8'); g.addColorStop(1, '#FFF1C9');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  softDot(gctx, 560, 600, 230, '#FFE9A8', 0.28); circle(ctx, 560, 600, 50, '#FFF8D6'); sunRays(560, 600, 0.3, { reach: 0.4 });
  // the sea, then bare headlands: rock and nothing else
  const g2 = ctx.createLinearGradient(0, hy, 0, hy + 420); g2.addColorStop(0, '#1FA7D8'); g2.addColorStop(1, '#5FE3DC'); ctx.fillStyle = g2; ctx.fillRect(0, hy, W, H - hy);
  wkGlitter(t, { x: 560, y0: hy + 4, y1: hy + 300, n: 40, spread: 130, col: '#FFFBE0', glow: '#FFE296', a: 0.9 });
  const c2 = wkLayerCam(cam, 0.3, { hz: SHO.hz }); applyCam(c2);
  for (const [pts, col, sh] of [[[[-500, 1060], [-420, 820], [-250, 770], [-120, 850], [-30, 930], [60, 1000], [160, 1060]], '#C98A5E', '#9A5F40'], [[[900, 1060], [980, 960], [1080, 880], [1210, 800], [1390, 830], [1560, 1060]], '#B97A54', '#8A5238']]) {
    evFill(ctx, pts, col); paint(() => { for (let i = 0; i < 5; i++) { const a = pts[1 + (i % (pts.length - 2))]; line(ctx, a[0] + 20, a[1] + 40 + i * 8, a[0] + 70, 1050, 12, rgba(sh, 0.7)); } });
  }
  applyCam(cam);
  const yt = (x) => SHO.y + 14 * Math.sin(x * 0.005 + 1), g3 = ctx.createLinearGradient(0, SHO.y, 0, SHO.y + 520);
  g3.addColorStop(0, '#FFE9B0'); g3.addColorStop(1, '#EDBE78');
  paint(() => { ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(-700, 1500); for (let x = -700; x <= 1800; x += 30) ctx.lineTo(x, yt(x) - 26 + 8 * Math.sin(x * 0.03 + t * loopW(1.4))); ctx.lineTo(1800, 1500); ctx.closePath(); ctx.fill(); });
  ctx.fillStyle = g3; ctx.beginPath(); ctx.moveTo(-700, 2700); for (let x = -700; x <= 1800; x += 30) ctx.lineTo(x, yt(x)); ctx.lineTo(1800, 2700); ctx.closePath(); ctx.fill();
  paint(() => { for (let i = 0; i < 70; i++) { const q = EVG.specks[i + 40]; ellipse(ctx, -300 + 1700 * q[0], SHO.y + 40 + 520 * q[1], 5 + 8 * q[2], 3 + 3 * q[3], i % 2 ? rgba('#B98A4E', 0.5) : rgba('#FFF6DC', 0.8)); } });
}
// a palm: ghost 0 = a real one, 1 = a dashed outline of a tree that is not there yet
function evPalm(c, x, y, h, lean, t, ghost = 0) {
  const tx = x + lean, ty = y - h, mx = x + lean * 0.1, my = y - h * 0.55, sw = 0.04 * Math.sin(t * loopW(1.3) + x);
  const fr = []; for (let i = 0; i < 8; i++) { const a = -Math.PI * 0.98 + (i / 7) * Math.PI * 0.96 + sw, L = 205 - 24 * Math.abs(i - 3.5) / 3.5; fr.push([a, L]); }
  const leaf = (a, L) => { const ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * 0.62 + 78 + 18 * Math.abs(Math.cos(a)), cx = tx + Math.cos(a) * L * 0.62, cy = ty + Math.sin(a) * L * 0.72 - 24; c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(cx, cy - 20, ex, ey); c.quadraticCurveTo(cx - 6, cy + 34, tx, ty + 12); c.closePath(); };
  if (ghost < 0.5) {
    c.strokeStyle = '#A8683A'; c.lineCap = 'round'; c.lineWidth = 46; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(mx, my, tx, ty); c.stroke();
    paint(() => { c.setLineDash([7, 27]); c.lineCap = 'butt'; c.strokeStyle = rgba('#6E3E1C', 0.8); c.lineWidth = 46; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(mx, my, tx, ty); c.stroke(); c.setLineDash([]); });
    fr.forEach(([a, L], i) => { leaf(a, L); c.fillStyle = i % 2 ? '#23A455' : '#3CC96E'; c.fill(); });
    for (const [dx, dy] of [[-18, 14], [16, 18], [0, 28]]) circle(c, tx + dx, ty + dy, 19, '#7A4A24');
  } else paint(() => {
    c.save(); c.setLineDash([22, 17]); c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 8; c.strokeStyle = '#FFFFFF';
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * 24, y); c.quadraticCurveTo(mx + s * 22, my, tx + s * 17, ty + 12); c.stroke(); }
    fr.forEach(([a, L]) => { leaf(a, L); c.stroke(); });
    c.restore();
  });
}
