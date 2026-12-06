// The place (spinning-silhouette, 7 Dec 2026): Sundown Spire, a needle of rock above a sea of pink cloud at sunset.
// The hiker pirouettes on its tip against the low sun, so he is a black silhouette (backlit); a mountain goat watches
// from the next pinnacle (the running device). Dressing: prayer flags strung from his spire, a little summit cairn, a
// summit sign, a far range, a flock, the cloud sea with the sun's glitter on it.
// The camera of every shot is a view V = {x, y: where his standing foot touches the rock (screen px), s: px per metre,
// el: how far above him the camera looks down from (radians; +7 deg = the illusion's camera), roll}.
'use strict';

const SM = {
  skyTop: '#2B1A6E', skyMid: '#B43C8E', skyLow: '#FF7A45', skyHz: '#FFC96B',
  sun: '#FFF1B8', sunGlow: '#FFB347',
  far1: '#7A3C8C', far2: '#5B2A78', near: '#3A1C5C',
  sea: '#F7A3B6', seaDeep: '#C2659E', seaHi: '#FFE0D2',
  rock: '#160C24', rockLit: '#5B3F6E', rockTop: '#8A6A92',
  flags: ['#3D7BFF', '#FFFFFF', '#FF4D5E', '#3DDC84', '#FFD447'],
};
const SP_EL0 = 7 * Math.PI / 180;      // the illusion's camera: 7 degrees above him (Kayahara's was 6.8)

// the horizon on screen for a view: the camera looking down lifts it, looking up drops it
function smHz(V) { return V.y - V.s * 0.55 - 980 * Math.tan(V.el); }

// ---------------------------------------------------------------- sky, sun, far range, cloud sea (screen space)
function smSky(V, t, o = {}) {
  screenSpace();
  const hz = smHz(V);
  const g = ctx.createLinearGradient(0, hz - 1500, 0, hz);
  g.addColorStop(0, SM.skyTop); g.addColorStop(0.45, SM.skyMid); g.addColorStop(0.8, SM.skyLow); g.addColorStop(1, SM.skyHz);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, Math.max(0, Math.min(H, hz + 2)));
  // the sun: low, behind him (o.sun: its screen point; default behind his chest)
  const sx = o.sunX !== undefined ? o.sunX : V.x - 0.06 * V.s, sy = o.sunY !== undefined ? o.sunY : Math.min(hz - 40, V.y - 1.15 * V.s);
  const sr = o.sunR || Math.max(120, V.s * 0.42);
  if (sy - sr < hz + 40) {
    softDot(ctx, sx, sy, sr * 2.0, SM.sunGlow, 0.38);
    circle(ctx, sx, sy, sr, SM.sun);
    softDot(gctx, sx, sy, sr * 1.08, '#FFE9A8', 0.7);
    softDot(gctx, sx, sy, sr * 2.2, '#FF9A3C', 0.22);
    if (o.rays !== false) sunRays(sx, sy, o.rays || 0.45, { reach: 0.45 });
  }
  // thin clouds across the sun's band (loop-safe drift)
  for (let i = 0; i < 5; i++) {
    const r = mulberry32(31 + i * 7)(), w = 260 + 220 * r, y = hz - 220 - i * 150 - 40 * r;
    if (y < -60 || y > H) continue;
    const x = ((i * 397 + 160 * Math.sin(t * loopW(0.05) + i)) % (W + 600)) - 300;
    ctx.fillStyle = rgba('#FF9FB0', 0.55 - i * 0.07);
    rrect(ctx, x, y, w, 26 + 10 * r, 13); ctx.fill();
  }
  return hz;
}
function smFar(V, t) {
  const hz = smHz(V);
  if (hz < -200) return hz;
  // two far ranges sitting on the horizon (the sea of cloud hides their feet)
  for (const [col, hgt, seed, par] of [[SM.far1, 210, 3, 0.04], [SM.far2, 140, 11, 0.08]]) {
    const rng = mulberry32(seed);
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-60, hz + 40);
    let x = -60;
    const off = (V.x - 540) * par;
    while (x < W + 80) {
      const pw = 120 + 160 * rng(), ph = hgt * (0.35 + 0.65 * rng());
      ctx.lineTo(x + pw * 0.5 + off, hz + 30 - ph); ctx.lineTo(x + pw + off, hz + 30 - ph * 0.25 * rng());
      x += pw;
    }
    ctx.lineTo(W + 80, hz + 40); ctx.closePath(); ctx.fill();
  }
  return hz;
}
function smSea(V, t) {
  const hz = smHz(V);
  const top = Math.max(-10, hz);
  if (top >= H) return;
  const g = ctx.createLinearGradient(0, top, 0, Math.max(top + 10, H));
  g.addColorStop(0, SM.seaHi); g.addColorStop(0.25, SM.sea); g.addColorStop(1, SM.seaDeep);
  ctx.fillStyle = g; ctx.fillRect(0, top, W, H - top);
  // puffs on the cloud sea, rows that get bigger as they come closer
  const k = Math.max(0.2, Math.sin(V.el + 0.25));
  for (let row = 0; row < 7; row++) {
    const y = top + 30 + row * row * 26 * (1.2 / k), sz = 26 + row * 16;
    if (y > H + 80) break;
    const rng = mulberry32(100 + row);
    for (let i = 0; i < 9; i++) {
      const x = ((i * 157 + rng() * 120 + row * 61 + 20 * Math.sin(t * loopW(0.08) + row)) % (W + 200)) - 100;
      ctx.fillStyle = rgba(row % 2 ? '#FFD0D8' : '#FFC2CF', 0.85);
      ctx.beginPath(); ctx.ellipse(x, y, sz * 1.6, sz * 0.55, 0, Math.PI, 0); ctx.fill();
    }
  }
  // the sun's glitter on the cloud tops
  if (hz > 0 && hz < H - 100) wkGlitter(t, { x: V.x - 0.06 * V.s, y0: hz + 6, y1: Math.min(H, hz + 260), n: 26, spread: 60, col: '#FFF4C8', glow: '#FFB84A', a: 0.75 });
}

// ---------------------------------------------------------------- his spire (in his own projection), the flags, the cairn
function smSpire(V, o = {}) {
  const col = o.col || SM.rock, s = V.s, se = Math.sin(V.el), ce = Math.cos(V.el);
  const top = 0.34, L = V.el > 0.9 ? 1.2 : 6;
  // the column under his foot, foreshortened; its top is an ellipse (seen from above) or hidden (from below)
  const pts = [];
  const wob = (i) => 0.06 * Math.sin(i * 2.7) + 0.04 * Math.sin(i * 5.3);
  for (let i = 0; i <= 10; i++) { const d = i / 10; pts.push([-(top + 0.9 * d + wob(i)), d * L]); }
  const back = [];
  for (let i = 10; i >= 0; i--) { const d = i / 10; back.push([top + 0.8 * d + wob(i + 3), d * L]); }
  const shape = pts.concat(back);
  const fill = () => {
    ctx.fillStyle = col; ctx.beginPath();
    shape.forEach(([x, d], i) => { const X = V.x + x * s, Y = V.y + d * s * ce + (d === 0 ? 0 : 0); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); });
    ctx.closePath(); ctx.fill();
    // the flat top, seen from above
    if (se > 0.02) { ctx.beginPath(); ctx.ellipse(V.x, V.y, top * s, Math.max(1, top * s * se), 0, 0, Math.PI * 2); ctx.fill(); }
  };
  if (o.sil) paint(fill); else fill();
  if (!o.sil && se > 0.1) {   // seen from above and lit: the worn top
    ctx.fillStyle = SM.rockTop; ctx.beginPath(); ctx.ellipse(V.x, V.y, top * s * 0.92, top * s * se * 0.9, 0, 0, Math.PI * 2); ctx.fill();
  }
}
function smFlags(V, t, o = {}) {
  // a string of prayer flags from the frame's edge down to a pole beside him (behind him), fluttering on a loop clock
  const se = Math.cos(V.el);
  const x0 = o.x0 !== undefined ? o.x0 : -40, y0 = o.y0 !== undefined ? o.y0 : V.y - 2.3 * V.s * se;
  const x1 = V.x + 0.55 * V.s, y1 = V.y - 1.05 * V.s * se;
  if (o.pole !== false) paint(() => line(ctx, x1, y1, x1 + 0.02 * V.s, V.y + 0.1 * V.s, Math.max(3, V.s * 0.025), SM.rock));
  const n = 9;
  ctx.strokeStyle = rgba('#2A1838', 0.9); ctx.lineWidth = 3; ctx.beginPath();
  for (let i = 0; i <= 20; i++) { const u = i / 20, x = lerp(x0, x1, u), y = lerp(y0, y1, u) + Math.sin(u * Math.PI) * 60; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
  ctx.stroke();
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, x = lerp(x0, x1, u), y = lerp(y0, y1, u) + Math.sin(u * Math.PI) * 60;
    const fl = Math.sin(t * loopW(6.2) + i * 1.3), w = 34 + 10 * (o.big || 0), h = 44 + 12 * (o.big || 0);
    ctx.fillStyle = SM.flags[i % 5];
    ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y + 2);
    ctx.lineTo(x + w / 2 + fl * 6, y + h); ctx.lineTo(x - w / 2 + fl * 8, y + h - 3); ctx.closePath(); ctx.fill();
  }
}
function smCairn(V, o = {}) {
  // three stacked stones at the spire's foot edge (screen-left of his foot), in his projection
  const s = V.s, ce = Math.cos(V.el), col = o.col || SM.rock;
  const f = () => { [[-0.24, 0.0, 0.11, 0.07], [-0.25, -0.11, 0.085, 0.055], [-0.245, -0.2, 0.06, 0.045]].forEach(([x, y, rx, ry]) => ellipse(ctx, V.x + x * s, V.y + y * s * ce, rx * s, ry * s, col)); };
  if (o.sil) paint(f); else f();
}

// ---------------------------------------------------------------- the goat (the running device), side view
// x, y: its hooves; s: scale (1 = about 300 px long); o: {face: +1 right, look: [px, py] pupil shift -1..1, head: tilt
// (radians), back: 0..1 (rolled onto its back, legs up), chew: 0..1, card: draw fn in its mouth, squint, cross}
function smBlinkK(t, times) {
  let k = 0;
  for (const bt of times || []) {
    const u = t - bt;
    if (u < 0 || u >= 0.2) continue;
    k = Math.max(k, u < 0.067 ? u / 0.067 : u < 0.1 ? 1 : 1 - (u - 0.1) / 0.1);
  }
  return k;
}
function smGoat(c, x, y, s, t, o = {}) {
  if (o.blink === undefined && window.TLd && TLd.cues.goat_blinks) o = { ...o, blink: smBlinkK(t, TLd.cues.goat_blinks) };
  const f = o.face || 1, bk = clamp(o.back || 0);
  const body = '#F4EDE4', bodyDk = '#D9CCBE', horn = '#2A1E2E', hoof = '#2A1E2E', beard = '#FFFFFF';
  c.save(); c.translate(x, y); c.scale(f * s, s);
  if (bk > 0) { c.translate(0, -110); c.rotate(Math.PI * E.inOutCubic(bk)); c.translate(0, 110 * (1 - 2 * E.inOutCubic(bk)) * 0); }
  const kick = bk * Math.sin(t * 13) * 10;
  actor(() => {
    // legs
    for (const [lx, ph] of [[-80, 0], [-52, 1.6], [62, 0.8], [88, 2.4]]) {
      const sw = bk * 12 * Math.sin(t * 9 + ph);
      line(c, lx, -100, lx + sw, -8 + kick * (ph > 1 ? 1 : -1), 22, lx > 0 ? body : bodyDk);
      ellipse(c, lx + sw + 3, -6 + kick * (ph > 1 ? 1 : -1), 15, 9, hoof);
    }
    // tail
    c.fillStyle = body; c.beginPath(); c.moveTo(-118, -150); c.quadraticCurveTo(-146, -188, -126, -196); c.quadraticCurveTo(-118, -168, -104, -150); c.fill();
    // body
    ellipse(c, 0, -128, 128, 64, body);
    // neck
    c.save(); c.translate(96, -158); c.rotate((o.head || 0) * 0.5);
    line(c, 0, 0, 30, -56, 54, body);
    // head
    c.translate(36, -72); c.rotate(o.head || 0);
    ellipse(c, 18, 0, 52, 34, body);
    ellipse(c, 58, 14, 30, 24, body);                       // snout
    c.fillStyle = beard; c.beginPath(); c.moveTo(48, 34); c.lineTo(70, 34); c.lineTo(57, 76 + 4 * Math.sin(t * loopW(3))); c.closePath(); c.fill();
    // ear and horns
    c.fillStyle = bodyDk; c.beginPath(); c.ellipse(-22, -4, 30, 11, -0.5, 0, Math.PI * 2); c.fill();
    c.strokeStyle = horn; c.lineCap = 'round'; c.lineWidth = 15;
    c.beginPath(); c.moveTo(6, -26); c.quadraticCurveTo(-18, -82, -62, -70); c.stroke();
    c.lineWidth = 11; c.beginPath(); c.moveTo(22, -28); c.quadraticCurveTo(4, -76, -34, -80); c.stroke();
    // the eye: a goat's sideways pupil
    paint(() => {
      const look = o.look || [0, 0], sq = clamp(o.squint || 0);
      c.fillStyle = '#FFC93D'; c.beginPath(); c.ellipse(24, -10, 24, 21 * (1 - 0.7 * sq), 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#140A1C'; rrect(c, 24 - 14 + look[0] * 8, -10 - 4.5 + look[1] * 7, 28, 9, 4.5); c.fill();
      c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(17 + look[0] * 8, -17 + look[1] * 5, 4, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#140A1C'; c.lineWidth = 4; c.beginPath(); c.ellipse(24, -10, 24, 21 * (1 - 0.7 * sq), 0, 0, Math.PI * 2); c.stroke();
      if (sq > 0.05) { c.strokeStyle = '#2A1E2E'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -36 + 10 * sq); c.lineTo(48, -30 + 8 * sq); c.stroke(); }
      const bl = clamp(o.blink || 0);
      if (bl > 0.01) {   // the lid comes down over the eye (a blink)
        c.save(); c.beginPath(); c.ellipse(24, -10, 25, 22, 0, 0, Math.PI * 2); c.clip();
        c.fillStyle = body; c.fillRect(-4, -34, 56, 46 * bl);
        c.strokeStyle = '#140A1C'; c.lineWidth = 4; c.beginPath(); c.moveTo(-2, -34 + 46 * bl); c.lineTo(50, -34 + 46 * bl); c.stroke();
        c.restore();
      }
      // nostril and mouth (it chews)
      c.fillStyle = '#1A0F22'; c.beginPath(); c.ellipse(80, 6, 4, 3, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#1A0F22'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(62, 26 + 3 * (o.chew || 0) * Math.sin(t * 22)); c.quadraticCurveTo(74, 30, 84, 24); c.stroke();
    });
    if (o.card) o.card(c);
    c.restore();
  });
  c.restore();
}

// ---------------------------------------------------------------- a giant cartoon eye (the viewer's), looking at him
function smEye(x, y, r, look, k, blink = 0) {
  if (k <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  paint(() => {
    ctx.fillStyle = '#140A24'; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.06, r * 0.66 * (1 - blink) + 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.6 * (1 - blink) + 1, 0, 0, Math.PI * 2); ctx.fill();
    if (blink < 0.8) {
      ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.6 * (1 - blink) + 1, 0, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = '#3FA7FF'; ctx.beginPath(); ctx.arc(look[0] * r * 0.4, look[1] * r * 0.3, r * 0.38, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0B0714'; ctx.beginPath(); ctx.arc(look[0] * r * 0.4, look[1] * r * 0.3, r * 0.19, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(look[0] * r * 0.4 - r * 0.1, look[1] * r * 0.3 - r * 0.12, r * 0.07, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.strokeStyle = '#140A24'; ctx.lineWidth = r * 0.09; ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i++) { const a = -Math.PI / 2 + i * 0.32; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.98, Math.sin(a) * r * 0.6 * (1 - blink)); ctx.lineTo(Math.cos(a) * r * 1.22, Math.sin(a) * r * 0.6 * (1 - blink) - r * 0.2); ctx.stroke(); }
  });
  ctx.restore();
}

// ---------------------------------------------------------------- the internet's "brain test" card
function smQuizCard(x, y, k, rot, t, o = {}) {
  if (k <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  const w = 600, h = 470;
  ctx.fillStyle = 'rgba(0,0,10,0.35)'; rrect(ctx, -w / 2 + 12, -h / 2 + 16, w, h, 34); ctx.fill();
  ctx.fillStyle = '#FFFFFF'; rrect(ctx, -w / 2, -h / 2, w, h, 34); ctx.fill();
  ctx.fillStyle = '#7B3CFF'; rrect(ctx, -w / 2, -h / 2, w, 116, 34); ctx.fill(); ctx.fillRect(-w / 2, -h / 2 + 70, w, 46);
  paint(() => {
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 64px Montserrat'; ctx.fillStyle = '#FFFFFF'; ctx.fillText('BRAIN TEST!', 0, -h / 2 + 60);
    ctx.font = '900 54px Montserrat';
    ctx.fillStyle = '#FF7A1A'; ctx.fillText('RIGHT BRAIN', 60, -38);
    ctx.fillStyle = '#1E9BFF'; ctx.fillText('LEFT BRAIN', 60, 108);
  });
  spSpinIconC(-190, -38, 42, 1, '#FF7A1A', t);
  spSpinIconC(-190, 108, 42, -1, '#1E9BFF', t);
  if (o.over) o.over();
  ctx.restore();
}
// a small round arrow drawn under the current transform (for the card)
function spSpinIconC(x, y, r, dir, col, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(dir * t * 2.2);
  ctx.lineCap = 'round'; ctx.lineWidth = r * 0.26; ctx.strokeStyle = col;
  const a0 = dir > 0 ? -2.7 : -0.45, a1 = dir > 0 ? 0.45 : 2.7;
  ctx.beginPath(); ctx.arc(0, 0, r, Math.min(a0, a1), Math.max(a0, a1)); ctx.stroke();
  const ae = dir > 0 ? a1 : a0, hx = Math.cos(ae) * r, hy = Math.sin(ae) * r, tg = ae + dir * Math.PI / 2;
  ctx.fillStyle = col; ctx.beginPath();
  ctx.moveTo(hx + Math.cos(tg) * r * 0.5, hy + Math.sin(tg) * r * 0.5);
  ctx.lineTo(hx + Math.cos(ae) * r * 0.4, hy + Math.sin(ae) * r * 0.4);
  ctx.lineTo(hx - Math.cos(ae) * r * 0.4, hy - Math.sin(ae) * r * 0.4); ctx.closePath(); ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------- the whole place for a view
// o: {col: 0|1 (him coloured), mir, flags, cairn, goat: fn (drawn before him), front: fn (after him), ring: [..],
//     spireSil, sun: {...}}
function smScene(V, t, o = {}) {
  const VW = o.mir ? { ...V, el: -V.el } : V;   // reading B: the camera is below him
  smSky(VW, t, o.sun || {});
  smFar(VW, t);
  smSea(VW, t);
  screenSpace();
  wkFlock(t, { t0: -2.2, t1: 6.8, x0: 1250, y0: Math.max(520, smHz(VW) - 520), x1: -260, y1: Math.max(420, smHz(VW) - 640), n: 5, s: 0.36, loop: true });
  if (o.behind) o.behind();
  if (o.flags !== false) smFlags(V, t, o.flagO || {});
  const sil = !o.col;
  const rockCol = (sil || o.spireSil) ? SM.rock : SM.rockLit;
  smSpire(VW, { sil: sil || o.spireSil, col: rockCol, top: !sil });
  if (o.cairn !== false) smCairn(V, { sil: sil || o.spireSil, col: rockCol });
  const fig = { x: V.x, y: V.y, s: V.s, th: spTheta(t) + (o.ph || 0), el: V.el, mir: !!o.mir, col: o.col ? 1 : 0, blink: o.blink || 0 };
  if (o.rings) o.rings(fig, true);
  const r = spDraw(ctx, fig);
  if (o.rings) o.rings(fig, false);
  spOccludeFig(fig, VW);
  if (o.front) o.front(r, fig);
  return r;
}
// black in the glow layer where he and his spire stand, so the sun's bloom does not shine through them
function spOccludeFig(fig, V) {
  gctx.save(); spDraw(gctx, { ...fig, col: 0, silCol: '#000000' });
  gctx.fillStyle = '#000'; gctx.beginPath(); gctx.moveTo(V.x - 0.34 * V.s, V.y); gctx.lineTo(V.x + 0.34 * V.s, V.y);
  gctx.lineTo(V.x + 1.2 * V.s, V.y + 6 * V.s * Math.cos(V.el)); gctx.lineTo(V.x - 1.3 * V.s, V.y + 6 * V.s * Math.cos(V.el)); gctx.closePath(); gctx.fill();
  gctx.restore();
}
