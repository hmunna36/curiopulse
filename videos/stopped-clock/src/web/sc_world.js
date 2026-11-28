// Look at This Clock. Did It FREEZE? Short (28 Nov 2026): a little railway halt on one-eye's mountain meadow (oneeye.js,
// trail.js, eyes.js) with smooth-eyes' jumping eyes (se_world.js). What this file adds:
//   scSecAt(t)                     the second hand's step at time t: it ticks every 1.0 s from cues.tick0 (valid at negative
//                                  time, so the button's clock runs straight on into frame 0's)
//   scClock(c, x, y, r, t, o)      the station clock: a black rim, a white face with bars, black hands, a red second hand that
//                                  jumps once a second with a small overshoot; o = {step (override), hold (dramatised: the
//                                  hand shivers, glued), noPigeon}
//   scSignal(c, x, y, s, t, o)     the red signal lamp (the dot) on its black disc and hood, glowing into the glow layer
//   scPigeon(c, x, y, s, t, o)     the station pigeon: o = {walk (a phase), leg 0..1 (one foot up), frozen 0..1 (wide eyes,
//                                  stiff), shake 0..1 (head shake: nope), look (-1..1), smug, flip}
//   scRing(x, y, r, t, k, o)       screen space: the ring that marks what to look at (pulses unless o.still)
//   scHopArrow(a, b, k, o)         screen space: a dotted hop arc with an arrowhead from a to b (k = how far it has got)
//   scStrip(x, y, fw, fh, F, t)    screen space: a film strip; F = frames {kind: dot | blur | clock | gap, dx, dy, rot, a, tag}
//   scScissors(x, y, s, open, rot) screen space: a pair of scissors
//   scStation(cam, t)              world (his plane): the halt's sign, a bench, the lamp post with a lantern, the clock's post
//   scTag(txt, x, y, col, k, size) a label pill (screen)
// World units are one-eye's: his feet at (540, 1500), his head's middle at (540, 1030). The clock hangs at (650, 860).
'use strict';

const SCW = { rim: '#1D2230', rimHi: '#3A4258', face: '#FBFAF4', bar: '#16181F', red: '#E8302C', redDk: '#9A1A18',
  post: '#2C6B4A', postDk: '#1C4A33', postHi: '#4C9A6E', sign: '#2457C8', signDk: '#163A8A', lamp: '#FFE7A8', lampGlow: '#FFB84A',
  stone: '#B9B2A6', stoneDk: '#8C857A', yellow: '#FFD23A', wood: '#9A6238', woodDk: '#6A3E20',
  film: '#17120E', filmHi: '#3A2E24', gold: '#FFD447', cyan: '#7FE9FF' };
const SC_CLOCK = [650, 860, 70];          // world: the clock's middle and radius (his plane)
const SC_BASE_SEC = 8;                    // the second hand's step on frame 0 (8 s past the minute)

// ---------------------------------------------------------------- the ticking (cues.tick0: one of the ticks, in seconds)
function scSecAt(t) {
  const t0 = (TLd && TLd.cues && TLd.cues.tick0) || 0.6;
  return SC_BASE_SEC + Math.floor(t - t0) + 1;
}
function scSinceTick(t) {
  const t0 = (TLd && TLd.cues && TLd.cues.tick0) || 0.6;
  const u = t - t0;
  return u - Math.floor(u);
}

// ---------------------------------------------------------------- the station clock
function scClock(c, x, y, r, t, o = {}) {
  const step = o.step !== undefined ? o.step : scSecAt(t);
  const since = o.step !== undefined ? 1 : scSinceTick(t);
  // a quartz jump: 6 degrees in 2 frames, a 1.4-degree overshoot that settles (the frame is honest: one step a second)
  const over = since < 0.16 ? 1.4 * Math.sin(Math.PI * clamp(since / 0.16)) * (1 - since / 0.16) : 0;
  const shiver = o.hold ? o.hold * 1.6 * Math.sin(t * 61) : 0;
  const aSec = ((step % 60) * 6 + over + shiver - 90) * Math.PI / 180;
  const aMin = ((57 + step / 60) * 6 - 90) * Math.PI / 180;
  const aHr = ((4 + 57 / 60) * 30 - 90) * Math.PI / 180;
  // the bracket it hangs from (a short collar on top)
  rrect(c, x - r * 0.14, y - r * 1.16, r * 0.28, r * 0.24, r * 0.05); c.fillStyle = SCW.rim; c.fill();
  // rim and face
  circle(c, x, y, r, SCW.rim);
  circle(c, x, y, r * 0.9, SCW.face);
  paint(() => {
    // the minute bars: twelve fat ones, the rest thin
    for (let i = 0; i < 60; i++) {
      const a = i * Math.PI / 30, big = i % 5 === 0;
      const r0 = r * (big ? 0.64 : 0.76), r1 = r * 0.84;
      line(c, x + Math.cos(a) * r0, y + Math.sin(a) * r0, x + Math.cos(a) * r1, y + Math.sin(a) * r1, r * (big ? 0.075 : 0.022), SCW.bar);
    }
    // a soft glint on the glass
    c.beginPath(); c.ellipse(x - r * 0.3, y - r * 0.42, r * 0.42, r * 0.16, -0.5, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fill();
  });
  // the hour and minute hands (black, tapered)
  const hand = (a, len, w0, w1, col) => {
    const ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca;
    c.beginPath();
    c.moveTo(x - ca * len * 0.18 + px * w0, y - sa * len * 0.18 + py * w0);
    c.lineTo(x + ca * len + px * w1, y + sa * len + py * w1);
    c.lineTo(x + ca * len - px * w1, y + sa * len - py * w1);
    c.lineTo(x - ca * len * 0.18 - px * w0, y - sa * len * 0.18 - py * w0);
    c.closePath(); c.fillStyle = col; c.fill();
  };
  hand(aHr, r * 0.5, r * 0.06, r * 0.045, SCW.bar);
  hand(aMin, r * 0.78, r * 0.05, r * 0.035, SCW.bar);
  // the red second hand: a long thin needle with a counterweight tail
  const ca = Math.cos(aSec), sa = Math.sin(aSec);
  line(c, x - ca * r * 0.26, y - sa * r * 0.26, x + ca * r * 0.82, y + sa * r * 0.82, Math.max(2, r * 0.03), SCW.red);
  circle(c, x - ca * r * 0.2, y - sa * r * 0.2, r * 0.055, SCW.red);
  circle(c, x, y, r * 0.06, SCW.red);
  circle(c, x, y, r * 0.025, SCW.redDk);
  return { aSec, tip: [x + ca * r * 0.82, y + sa * r * 0.82] };
}

// ---------------------------------------------------------------- the signal lamp: the dot
function scSignal(c, x, y, s, t, o = {}) {
  const R = 40 * s;
  if (o.mast) { line(c, x, y + R * 0.9, x + (o.mastDx || 0), y + o.mast, 14 * s, '#2A2E3A'); }
  // the hood over the lamp and the black disc
  c.beginPath(); c.arc(x, y, R * 1.05, Math.PI * 1.05, Math.PI * 1.95); c.lineWidth = R * 0.22; c.strokeStyle = '#11131A'; c.stroke();
  circle(c, x, y, R, '#151820');
  circle(c, x, y, R * 0.92, '#262A36');
  const fl = 0.92 + 0.08 * Math.sin(t * loopW(1.3));
  paint(() => {
    circle(c, x, y, R * 0.56, '#FF3A2E');
    circle(c, x - R * 0.16, y - R * 0.18, R * 0.2, '#FFB09A');
  });
  // the lamp glows (the glow layer blooms; same coordinates as ctx)
  softDot(gctx, x, y, R * 2.6 * fl, '#FF3A2E', 0.55);
  softDot(gctx, x, y, R * 0.9, '#FFC0A8', 0.6);
}

// ---------------------------------------------------------------- the station pigeon (efPigeon's shape, with acting)
function scPigeon(c, x, y, s, t, o = {}) {
  const fz = clamp(o.frozen || 0), walk = o.walk || 0, leg = clamp(o.leg || 0);
  const bob = fz > 0.5 ? 0 : Math.max(0, Math.sin(walk * Math.PI * 2));
  const shake = (o.shake || 0) * Math.sin(t * 38) * 0.45;
  const flip = o.flip || 1;
  actor(() => {
    c.save(); c.translate(x, y); c.scale(s * flip, s);
    // legs: one can be up mid-step (the frozen statue pose)
    line(c, -5, -4, -7, 6, 3.4, '#E0705A');
    if (leg > 0.02) { line(c, 5, -4, 11 + 5 * leg, -3 - 7 * leg, 3.4, '#E0705A'); line(c, 11 + 5 * leg, -3 - 7 * leg, 16 + 6 * leg, -4 - 6 * leg, 3, '#E0705A'); }
    else line(c, 5, -4, 7, 6, 3.4, '#E0705A');
    // body, tail, wing
    ellipse(c, -2, -20, 27, 17, '#8E97A8');
    c.beginPath(); c.moveTo(-22, -24); c.lineTo(-44, -14); c.lineTo(-20, -11); c.closePath(); c.fillStyle = '#6F778A'; c.fill();
    ellipse(c, -5, -23, 18, 10, '#A7AFBF');
    line(c, -12, -21, 4, -19, 2.2, '#6F778A'); line(c, -10, -16, 6, -15, 2.2, '#6F778A');
    // neck and head (the head bobs forward on each step; a shake for "nope")
    const hx = 18 + 6 * bob + 2 * (o.look || 0), hy = -40 + 3 * bob - 2 * fz;
    ellipse(c, 12 + 3 * bob, -31, 10, 13, '#7DA59A');
    ellipse(c, 13 + 3 * bob, -34, 6, 7, '#9C7FB8');
    c.save(); c.translate(hx, hy); c.rotate(shake);
    circle(c, 0, 0, 10.5, '#8E97A8');
    c.beginPath(); c.moveTo(8, -2); c.lineTo(18, 2); c.lineTo(8, 4.5); c.closePath(); c.fillStyle = '#3A3A44'; c.fill();
    circle(c, 8.5, -2.5, 2.2, '#F2F0EA');
    paint(() => {
      const er = 2.8 + 1.7 * fz, pr = 1.4 - 0.4 * fz;
      circle(c, 3, -3, er, '#F2A23C'); circle(c, 3 + 0.4 * fz, -3, pr, '#111');
      if (o.smug) { line(c, -2, -8, 8, -6, 1.8, '#3A3A44'); }
    });
    c.restore();
    c.restore();
  });
}

// ---------------------------------------------------------------- what to look at
function scRing(x, y, r, t, k, o = {}) {
  if (k <= 0.01) return;
  const e = E.outBack(clamp(k), 2.0);
  const p = o.still ? 1 : 1 + 0.11 * Math.sin(t * Math.PI * 2 * 1.6);
  const rr = r * p * (0.6 + 0.4 * e), col = o.col || '#FFD447';
  screenSpace();
  ctx.save(); ctx.globalAlpha = clamp(k * 1.4);
  ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.lineWidth = 16; ctx.strokeStyle = 'rgba(10,12,26,0.55)'; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.lineWidth = 9; ctx.strokeStyle = col; ctx.stroke();
  ctx.restore();
  gctx.save(); gctx.globalAlpha = 0.5 * clamp(k);
  gctx.beginPath(); gctx.arc(x, y, rr, 0, Math.PI * 2); gctx.lineWidth = 14; gctx.strokeStyle = col; gctx.stroke();
  gctx.restore();
}
function scHopArrow(a, b, k, o = {}) {
  if (k <= 0.01) return;
  screenSpace();
  const n = 13, lift = o.lift || 160, col = o.col || '#FFD447', dr = o.dot || 9, al = o.a === undefined ? 1 : o.a;
  const P = (u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - lift * 4 * u * (1 - u)];
  for (let i = 0; i <= n; i++) {
    const u = i / n; if (u > k + 0.001) break;
    const p = P(u);
    circle(ctx, p[0], p[1], dr * 1.45, rgba('#0B0B1A', 0.45 * al)); circle(ctx, p[0], p[1], dr, rgba(col, al));
  }
  if (k >= 0.99) {
    const p = P(1), q = P(0.93), ang = Math.atan2(p[1] - q[1], p[0] - q[0]), h = dr * 3.2;
    ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(ang); ctx.globalAlpha = al;
    ctx.beginPath(); ctx.moveTo(h * 0.9, 0); ctx.lineTo(-h * 0.6, h * 0.75); ctx.lineTo(-h * 0.6, -h * 0.75); ctx.closePath();
    ctx.lineWidth = 6; ctx.strokeStyle = '#0B0B1A'; ctx.stroke(); ctx.fillStyle = col; ctx.fill();
    ctx.restore();
  }
}
function scTag(txt, x, y, col, k, size = 44, ink = '#0B0B1A') {
  if (k <= 0.01) return;
  const e = E.outBack(clamp(k), 2.2);
  screenSpace();
  ctx.save(); ctx.translate(x, y); ctx.scale(e, e);
  ctx.font = `900 ${size}px Montserrat`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(txt).width + size * 0.9, h = size * 1.5;
  rrect(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = col; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = '#0B0B1A'; ctx.stroke();
  ctx.fillStyle = ink; ctx.fillText(txt, 0, 2);
  ctx.restore();
}

// ---------------------------------------------------------------- the film strip of what your eyes sent
// one frame's picture, in a box (x, y) .. (x + w, y + h)
function scFramePic(kind, x, y, w, h, t, o = {}) {
  ctx.save();
  rrect(ctx, x, y, w, h, 10); ctx.clip();
  if (kind === 'dot') {
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#3E8EF0'); g.addColorStop(0.62, '#8FC8FF'); g.addColorStop(0.63, '#5DBB4A'); g.addColorStop(1, '#2E8A34');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    circle(ctx, x + w * 0.5, y + h * 0.42, h * 0.2, '#151820'); circle(ctx, x + w * 0.5, y + h * 0.42, h * 0.12, '#FF3A2E');
    softDot(gctx, x + w * 0.5, y + h * 0.42, h * 0.32, '#FF3A2E', 0.45);
  } else if (kind === 'blur') {
    // the jump: everything smeared sideways (sky, meadow, the red dot and the white clock dragged into streaks)
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#5FA2F2'); g.addColorStop(0.6, '#9DD0FF'); g.addColorStop(0.61, '#6CC25A'); g.addColorStop(1, '#3A9A3E');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    const r = mulberry32(31 + (o.seed || 0));
    for (let i = 0; i < 11; i++) {
      const yy = y + h * (0.08 + 0.84 * r()), ww = w * (0.5 + 0.7 * r()), xx = x - w * 0.2 + w * 0.6 * r();
      const cols = ['rgba(255,255,255,0.55)', 'rgba(255,80,60,0.55)', 'rgba(30,40,60,0.35)', 'rgba(255,255,255,0.4)', 'rgba(60,140,60,0.5)'];
      rrect(ctx, xx, yy, ww, h * (0.04 + 0.06 * r()), h * 0.03); ctx.fillStyle = cols[i % cols.length]; ctx.fill();
    }
  } else if (kind === 'clock') {
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#3E8EF0'); g.addColorStop(1, '#8FC8FF');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    scClock(ctx, x + w * 0.5, y + h * 0.56, h * 0.33, t, { step: o.step === undefined ? 9 : o.step });
    scPigeon(ctx, x + w * 0.5 - 2, y + h * 0.56 - h * 0.33 - 1, h * 0.0062 * 1.0, t, { frozen: 1, leg: 1 });
  } else {
    ctx.fillStyle = '#0B0806'; ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
}
// x, y: the strip's left edge and middle; fw, fh: one frame; F: the frames
function scStrip(x, y, fw, fh, F, t, o = {}) {
  screenSpace();
  const gap = fw * 0.12, n = F.length, W2 = n * (fw + gap) + gap, H2 = fh * 1.42;
  const k = o.k === undefined ? 1 : o.k;
  const layout = { W: W2, H: H2, at: (i) => [x + gap / 2 + i * (fw + gap) + (fw + gap) / 2, y] };
  if (k <= 0.01) return layout;
  ctx.save(); ctx.translate(x, y); ctx.scale(1, E.outBack(clamp(k), 1.6)); ctx.translate(-x, -y);
  // the band and its sprocket holes (the frames that fall out take their piece of band with them, so draw band per frame)
  const tags = [];
  for (let i = 0; i < n; i++) {
    const f = F[i]; if (f.kind === 'none') continue;
    const fx = x + gap / 2 + i * (fw + gap) + (f.dx || 0), fy = y - H2 / 2 + (f.dy || 0);
    ctx.save(); ctx.globalAlpha = f.a === undefined ? 1 : f.a;
    ctx.translate(fx + (fw + gap) / 2, fy + H2 / 2); ctx.rotate(f.rot || 0); ctx.translate(-(fx + (fw + gap) / 2), -(fy + H2 / 2));
    if (f.kind !== 'gap') {
      ctx.fillStyle = SCW.film; ctx.fillRect(fx, fy, fw + gap + 1, H2);
      for (let j = 0; j < 3; j++) {
        const hx = fx + (fw + gap) * (0.18 + 0.32 * j);
        rrect(ctx, hx, fy + H2 * 0.04, fw * 0.14, H2 * 0.07, 3); ctx.fillStyle = '#E9E2D2'; ctx.fill();
        rrect(ctx, hx, fy + H2 * 0.89, fw * 0.14, H2 * 0.07, 3); ctx.fillStyle = '#E9E2D2'; ctx.fill();
      }
      scFramePic(f.kind, fx + gap / 2, fy + (H2 - fh) / 2, fw, fh, t, { seed: i, step: f.step });
      if (f.tint) { rrect(ctx, fx + gap / 2, fy + (H2 - fh) / 2, fw, fh, 10); ctx.fillStyle = rgba(f.tint, 0.22); ctx.fill(); }
      if (f.ring) { rrect(ctx, fx + gap / 2 - 4, fy + (H2 - fh) / 2 - 4, fw + 8, fh + 8, 13); ctx.lineWidth = 7; ctx.strokeStyle = f.ring; ctx.stroke(); }
    } else {
      // the hole left behind: a dashed outline where the band was
      ctx.setLineDash([14, 10]); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.strokeRect(fx + 2, fy + 2, fw + gap - 4, H2 - 4); ctx.setLineDash([]);
    }
    ctx.restore();
    if (f.tag && f.tagK > 0.01) tags.push([f.tag, fx + (fw + gap) / 2, fy - 34, f.tagCol || SCW.gold, f.tagK]);
  }
  ctx.restore();
  for (const g of tags) scTag(g[0], g[1], g[2], g[3], g[4], 30);
  return layout;
}
function scScissors(x, y, s, open, rot = 0) {
  screenSpace();
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const a = 0.08 + 0.42 * clamp(open);
  for (const sd of [-1, 1]) {
    ctx.save(); ctx.rotate(sd * a);
    // the blade
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-150, sd * -8); ctx.quadraticCurveTo(-160, sd * -2, -150, sd * 6); ctx.lineTo(0, sd * 14); ctx.closePath();
    ctx.fillStyle = '#DCE2EC'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#4A5266'; ctx.stroke();
    // the handle loop
    ctx.beginPath(); ctx.ellipse(48, sd * 20, 30, 20, sd * 0.3, 0, Math.PI * 2); ctx.lineWidth = 13; ctx.strokeStyle = '#E8302C'; ctx.stroke();
    ctx.lineWidth = 3; ctx.strokeStyle = '#7A1412'; ctx.stroke();
    ctx.restore();
  }
  circle(ctx, 0, 0, 7, '#4A5266'); circle(ctx, 0, 0, 3, '#DCE2EC');
  ctx.restore();
}

// ---------------------------------------------------------------- the halt itself (his plane; the camera is applied)
function scStation(cam, t, o = {}) {
  applyCam(cam);
  // the platform under his feet: paving, the yellow line, the edge, the rails beyond (only seen in wide shots)
  const g = ctx.createLinearGradient(0, 1440, 0, 1600);
  g.addColorStop(0, '#C9C1B2'); g.addColorStop(1, '#A69E90');
  ctx.fillStyle = g; ctx.fillRect(-900, 1450, 2880, 150);
  ctx.fillStyle = SCW.yellow; ctx.fillRect(-900, 1560, 2880, 12);
  ctx.fillStyle = '#7C7468'; ctx.fillRect(-900, 1600, 2880, 26);
  ctx.fillStyle = '#5C4A3A'; ctx.fillRect(-900, 1626, 2880, 400);
  for (let i = -12; i < 40; i++) rrect(ctx, i * 70, 1660, 46, 30, 4), ctx.fillStyle = '#7A5A3E', ctx.fill();
  line(ctx, -900, 1668, 1980, 1668, 8, '#B8BCC6'); line(ctx, -900, 1700, 1980, 1700, 8, '#B8BCC6');
  // the halt's sign on two posts, behind him to his right (screen left)
  const sx = 250, sy = 1180;
  line(ctx, sx - 110, sy, sx - 110, 1460, 12, '#2A2E3A'); line(ctx, sx + 110, sy, sx + 110, 1460, 12, '#2A2E3A');
  rrect(ctx, sx - 150, sy - 52, 300, 104, 12); ctx.fillStyle = SCW.sign; ctx.fill();
  rrect(ctx, sx - 140, sy - 42, 280, 84, 9); ctx.fillStyle = SCW.signDk; ctx.fill();
  paint(() => { ctx.font = '900 40px Montserrat'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#FFFFFF'; ctx.fillText('MEADOW', sx, sy - 14); ctx.font = '800 24px Montserrat'; ctx.fillText('HALT  ·  1840 m', sx, sy + 22); });
  // a bench under the sign
  rrect(ctx, sx - 130, 1370, 260, 20, 6); ctx.fillStyle = SCW.wood; ctx.fill();
  rrect(ctx, sx - 130, 1330, 260, 16, 6); ctx.fillStyle = SCW.woodDk; ctx.fill();
  line(ctx, sx - 110, 1390, sx - 116, 1452, 10, '#2A2E3A'); line(ctx, sx + 110, 1390, sx + 116, 1452, 10, '#2A2E3A');
  // the lamp post with a lantern, far right
  const lx = 960;
  line(ctx, lx, 1460, lx, 720, 16, SCW.postDk); line(ctx, lx - 3, 1460, lx - 3, 722, 9, SCW.post);
  rrect(ctx, lx - 30, 660, 60, 72, 10); ctx.fillStyle = '#1F2A22'; ctx.fill();
  rrect(ctx, lx - 22, 670, 44, 52, 8); ctx.fillStyle = SCW.lamp; ctx.fill();
  softDot(gctx, lx, 696, 90, SCW.lampGlow, 0.5);
  // the clock's post and arm: the clock hangs from it at SC_CLOCK (drawn after him, by the shots)
  const [cx, cy, cr] = SC_CLOCK;
  line(ctx, cx + 120, 1460, cx + 120, cy - cr - 40, 18, SCW.postDk); line(ctx, cx + 117, 1460, cx + 117, cy - cr - 38, 10, SCW.post);
  line(ctx, cx + 128, cy - cr - 36, cx - 6, cy - cr - 36, 14, SCW.postDk);
  line(ctx, cx, cy - cr - 36, cx, cy - cr * 1.05, 8, SCW.postDk);
}
// the clock with its pigeon on top, in his plane (call it AFTER him: the test prop stays sharp, visual.md)
function scClockWorld(cam, t, o = {}) {
  applyCam(cam);
  const [cx, cy, cr] = SC_CLOCK;
  const r = scClock(ctx, cx, cy, cr, o.clockT === undefined ? t : o.clockT, o);
  if (!o.noPigeon) scPigeon(ctx, cx - 4 + (o.pgDx || 0), cy - cr * 1.16, 0.92, t, o.pg || { frozen: 1, leg: 1 });
  return r;
}
// a far layer that moves by p times the camera, relative to a reference camera R (where it sits as drawn)
function scFarCam(cam, R, p) {
  return { x: R.x + (cam.x - R.x) * p, y: R.y + (cam.y - R.y) * p, zoom: R.zoom * (1 + (cam.zoom / R.zoom - 1) * p), rot: 0,
    sx: (cam.sx || 0) * p, sy: (cam.sy || 0) * p };
}
