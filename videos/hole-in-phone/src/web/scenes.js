// There's a HOLE in Your Phone 🕳️ Short: the shots. Each SC.<id>(lt, t, shot) draws one frame (lt = seconds inside the
// shot, t = seconds in the video) and returns post options for main.js. Every beat comes from a cue (make_timeline.py).
// The running device is a cartoon portable HOLE: on the phone (frame 0), slapped on his forehead (the answer), and for
// sale by the dozen inside the raccoon's coat (the button), from where one goes back on the phone: frame 0.
'use strict';

const cu = () => TLd.cues;
const CLINIC = { ...LIGHTS.candle, rimFrom: [0.90, -0.30], rim: [1.0, 0.42, 0.78], rimAmt: 1.25, pool: 0.50, poolTint: [0.44, 0.50, 0.90], halo: 0.08 };
const HEADLIGHT = { ...LIGHTS.inside, pool: 0.34, halo: 0, key: [-0.30, -0.74, 0.60] };
setLights({
  hook: CLINIC, fist: CLINIC, phone: CLINIC, relax: CLINIC, windup: CLINIC, slap: CLINIC, shut: CLINIC, loop: CLINIC, cover: CLINIC,
  coat: { ...CLINIC, pool: 0.62, rimAmt: 1.5 },
  room: { ...LIGHTS.room, pool: 0.15, halo: 0 }, sees: { ...LIGHTS.room, pool: 0.25, halo: 0 }, fixed: { ...LIGHTS.room, pool: 0.25, halo: 0 },
  nose: { ...LIGHTS.candle, pool: 0.25, halo: 0 },
  desk: HEADLIGHT, edits: HEADLIGHT, snip: { ...LIGHTS.diagram, form: 0.8, cast: 0.9, pool: 0.25 }, always: { ...LIGHTS.inside, pool: 0.4, halo: 0 },
});

// ---------------------------------------------------------------- helpers
// the raccoon's mouth on the words between t0 and t1
function hpTalk(t, t0, t1) {
  let k = 0;
  for (const w of TLd.words) {
    if (w.start < t0 - 0.02 || w.start > t1 || t < w.start || t > w.end + 0.04) continue;
    const L = Math.max(0.09, w.end - w.start), u = clamp((t - w.start) / L), n = Math.max(1, Math.round(L / 0.24));
    k = Math.max(k, 0.30 + 0.70 * Math.abs(Math.sin(Math.PI * u * n)));
  }
  return k;
}
const hpBump = (t, t0, d) => (t < t0 || t > t0 + d ? 0 : Math.sin(Math.PI * (t - t0) / d));          // 0 → 1 → 0
const hpRing = (t, t0, f = 9, dec = 7) => (t < t0 ? 0 : Math.exp(-(t - t0) * dec) * Math.sin((t - t0) * f * Math.PI * 2));   // a damped wobble
const hpBreath = (t) => 1.3 * Math.sin(t * loopW(1.9));

// the clinic from the front: him behind the counter, the raccoon on it
function hpFront(cam, t, o) {
  hpClinic(cam, t, o.clinic || {});
  if (!o.noHero) hpHero(cam, t, Object.assign({ x: HP.hx, y: HP.hy, s: HP.hs, breath: hpBreath(t) }, o.hero));
  if (o.racBehind) hpRacAt(o.racBehind.x, o.racBehind.y, o.racBehind.s || HP.rs, Object.assign({ t }, o.racBehind));
  hpCounter(t, o.counter || {});
  if (o.rac) hpRacAt(o.rac.x === undefined ? HP.rx : o.rac.x, o.rac.y === undefined ? HP.ry : o.rac.y, o.rac.s || HP.rs, Object.assign({ t }, o.rac));
}
// a little pointer in the raccoon's paw: from the paw (0, 0) to (dx, dy)
const hpPointer = (dx, dy) => (c) => { line(c, -dx * 0.16, -dy * 0.16, dx, dy, 9, '#6B3A16'); line(c, -dx * 0.16, -dy * 0.16, dx, dy, 5.5, '#FFCB8A'); circle(c, dx, dy, 8, HPC.red); };

// the picture of frame 0 (and of the last frame): he does the test, the hole is in the phone, the raccoon points at it.
// S: {hole, eye, mouth, rac, phoneJ (a jolt of the phone), headDX, headDY}
function hpFrame0(cam, t, S) {
  const j = S.phoneJ || 0;
  hpFront(cam, t, {
    clinic: S.clinic, counter: S.counter,
    hero: {
      face: Object.assign({}, FACES.worried, { browY: 1.1, browTilt: 0.9 }, S.face || {}), headDX: S.headDX || 0, headDY: S.headDY || 0, headRot: S.headRot || 0,
      mouth: S.mouth || ['o', 1, 6, 49],
      phone: { x: -40 + 2.2 * j, y: -34 + (S.phoneDY || 0), rot: -0.03 + 0.05 * j, hole: S.hole },
      fist: { x: 27, y: -2, eye: Object.assign({ look: [0, 0] }, S.fistEye || {}) },
    },
    rac: Object.assign({ mood: 'curious', look: [0.35, -0.5], headRot: -0.06, armL: { to: [-50, -44] }, armR: { to: [96, -262], ang: -1.45, hold: hpPointer(-4, -120) } }, S.rac || {}),
  });
}

const HP_CAM0 = { x: 536, y: 884, zoom: 1.14 };   // the camera of frame 0 and of the last frame

// ---------------------------------------------------------------- 1 the claim
SC.hook = (lt, t) => {
  const c = cu(), tap = c.claim_hole + 0.06, pu = ramp(lt, 0, 1.6, E.inOutSine), cam = { x: HP_CAM0.x - 8 * pu, y: HP_CAM0.y - 18 * pu, zoom: HP_CAM0.zoom + 0.07 * pu, rot: 0 };
  const g = ramp(t, c.claim_hole + 0.62, c.claim_hole + 0.74, E.outBack), lookR = hpBump(t, 0.30, 0.55);
  hpFrame0(cam, t, {
    phoneJ: hpRing(t, tap, 8, 8), headDX: -1.6 * g, headDY: -2.5 * g,
    hole: { jig: 0.05 * hpRing(t, tap, 7, 6), eye: { look: [-0.5 * lookR, 0.9 * lookR], pupil: 1 - 0.28 * g, open: 1 + 0.10 * g, shut: hpBump(t, 0.93, 0.13) } },
    fistEye: { look: [-0.6 * lookR, 0.7 * lookR], shut: hpBump(t, 0.93, 0.13) },
    mouth: ['o', 1 + 0.75 * g, 6, 49 + 2 * g],
    rac: { talk: hpTalk(t, c.claim, c.claim_end), headRot: -0.06 + 0.04 * Math.sin(t * 9) * (t < c.claim_end ? ramp(t, 0.06, 0.2) : 0), headDY: -4 * hpBump(t, tap - 0.12, 0.3),
      armR: { to: [96 + 10 * hpBump(t, tap - 0.16, 0.2), -262 - 16 * hpBump(t, tap - 0.14, 0.26)], ang: -1.45, hold: hpPointer(-4, -120) } },
  });
  return { glow: 0.8 };
};

// ---------------------------------------------------------------- 2 the test: the fist
SC.fist = (lt, t) => {
  const c = cu(), k = snapRamp(t, c.peek + 0.05, c.fist_on, { ant: 0.05, over: 1.3 }), curl = ramp(t, c.peek + 0.12, c.fist_on - 0.06, E.inOutCubic), hit = hpRing(t, c.fist_on, 7, 8);
  const cam = { x: lerp(650, 622, ramp(lt, 0, 1.2, E.inOutSine)), y: 778, zoom: 2.05 + 0.16 * ramp(lt, 0, 1.2, E.inOutSine), rot: 0 };
  const on = ramp(t, c.fist_on - 0.02, c.fist_on + 0.05);
  hpFront(cam, t, {
    hero: {
      face: Object.assign({}, FACES.calm, { lookX: lerp(1, 0.2, k), lookY: lerp(1, -0.1, k), browY: 0.5 + 0.6 * on, browL: 0.8 * on, browTilt: 0.1, shutL: 0 }),
      headDX: -2.4 * hit - 1.5 * on, headRot: -0.02 * on + 0.015 * hit, mouth: [t < c.fist_end ? 'flat' : 'grin', 0.5, 0, 42],
      fist: { x: lerp(118, 27, k), y: lerp(150, -2, k), rot: lerp(0.7, 0, k), s: lerp(1.18, 1, k) * (1 + 0.05 * hit), curl, el: [lerp(178, 130, k), lerp(-250, -318, k)],
        eye: on > 0.2 ? { look: [0.9 * Math.sin((t - c.fist_on) * 9) * ramp(t, c.fist_on + 0.10, c.fist_on + 0.2), -0.1], shut: hpBump(t, c.fist_on - 0.01, 0.14), open: 1.06 } : null },
    }, clinic: { neon: null },
  });
  hpTag('LOOK FAR AWAY', 540, 512, '#7FE9FF', inv(c.peek + 0.16, c.peek + 0.36, t), 46);
  return { glow: 0.8 };
};

// ---------------------------------------------------------------- 3 the test: the phone
SC.phone = (lt, t) => {
  const c = cu(), k = snapRamp(t, c.phone_w + 0.02, c.phone_w + 0.40, { over: 1.5 }), p = ramp(t, c.pop, c.pop + 0.22, (x) => E.outBack(x, 2.6)), w = hpRing(t, c.pop, 7, 6), eyeIn = ramp(t, c.pop + 0.12, c.pop + 0.20);
  const cam = { x: 552, y: lerp(884, 872, ramp(lt, 0, 2, E.inOutSine)), zoom: lerp(1.10, 1.20, ramp(lt, 0.7, 2, E.inOutSine)), rot: 0 };
  const hop = hpBump(t, c.pop + 0.06, 0.26), plan = t > c.eye_w + 0.10, rub = plan ? Math.sin(t * 22) : 0;
  hpFront(cam, t, {
    hero: {
      face: Object.assign({}, FACES.calm, { lookX: lerp(-1, 0, k), lookY: lerp(0.9, 0, k), browY: lerp(0.3, 1.3, p), browTilt: lerp(0.1, 0.8, p) }),
      headDX: 3 * p * (1 - 0.5 * eyeIn) + 2 * w, headDY: -3 * p, headRot: 0.02 * p, mouth: p < 0.4 ? ['flat', 0.4, 4, 47] : ['gasp', 0.55 + 0.45 * p + 0.12 * w, 7, 50],
      phone: { x: lerp(-150, -40, k), y: lerp(110, -34, k), rot: lerp(-0.85, -0.03, k) + 0.04 * w, el: [lerp(-190, -132, k), lerp(-250, -322, k)],
        hole: { k: p, jig: 0.08 * w, eye: { eyeK: ramp(t, c.pop + 0.22, c.pop + 0.38, (x) => E.outBack(x, 2.2)), shut: hpBump(t, c.eye_w + 0.03, 0.15), look: [0.35 * hpBump(t, c.eye_w + 0.30, 0.30), 0], pupil: 0.72, open: 1.08 } } },
      fist: { x: 27, y: -2, eye: { look: [lerp(-0.9, -0.3, eyeIn) * k, 0.1], open: 1 + 0.08 * p } },
    },
    rac: { x: 330, y: HP.ry - 46 * hop, mood: p < 0.05 ? 'deadpan' : plan ? 'smirk' : 'shock', look: plan ? [0.1, 0.1] : [0.35, -0.9], headRot: plan ? 0.06 : -0.04, sy: 1 + 0.08 * hop,
      armL: plan ? { to: [-20 + 7 * rub, -108] } : { to: [-50, -44] }, armR: plan ? { to: [20 - 7 * rub, -112] } : { to: [50, -44] }, armsTop: plan },
  });
  if (t < c.pop + 0.34) shockLines(...toScreen(cam, 452, 725), 96 * cam.zoom, inv(c.pop, c.pop + 0.34, t), 12, '#FFFFFF', 3);
  hpTag('LOOK FAR AWAY', 742, 530, '#7FE9FF', 1 - inv(c.other - 0.40, c.other - 0.30, t), 46);      // one order at a time, in one place
  hpTag('BOTH EYES OPEN', 742, 530, '#FFD447', inv(c.other - 0.30, c.other - 0.14, t), 46);
  return { glow: 0.8 };
};

// ---------------------------------------------------------------- 4 "Relax": it peels off
SC.relax = (lt, t) => {
  const c = cu(), u = ramp(t, c.peel, c.off, E.inOutSine), out = ramp(t, c.off - 0.04, c.off + 0.12, E.inCubic), reach = snapRamp(t, c.relax - 0.02, c.grab, { over: 1.2 });
  const cam = { x: lerp(452, 462, ramp(lt, 0, 0.9)), y: lerp(720, 770, ramp(lt, 0.3, 0.9, E.inOutSine)), zoom: 1.92, rot: 0 };
  let tip = [HPP.hx, HPP.hy - HPP.hr];
  const P = { x: -40, y: -34, rot: -0.03 + 0.02 * Math.sin(Math.PI * u) }, gone = out > 0.5;
  hpFront(cam, t, {
    hero: {
      face: Object.assign({}, FACES.worried, { browY: 1.2 }), mouth: [u > 0.7 ? 'wavy' : 'o', 0.8, 6, 49],
      phone: Object.assign(P, { draw: (q) => {
        if (u < 0.93) { q.save(); q.beginPath(); q.arc(HPP.hx, HPP.hy, HPP.hr, 0, 7); q.clip(); q.restore(); }
        if (!gone) {
          if (u < 0.02) { hpHole(q, HPP.hx, HPP.hy, HPP.hr, HPP.hr * 1.04, { eye: 1, inside: (z) => hpEye(z, 0.4, 0.2, 15.2, { lid: HPC.skin, look: [0, lerp(0, -1, reach)], pupil: 0.72 }) }); tip = [HPP.hx, HPP.hy - HPP.hr]; }
          else { q.save(); q.translate(0, 150 * out); tip = hpPeel(q, HPP.hx, HPP.hy, HPP.hr, u, -Math.PI / 2); q.restore(); tip = [tip[0], tip[1] + 150 * out]; }
        }
      } }),
      fist: { x: 27, y: -2, eye: { look: [-0.9, 0.2] } },
    }, clinic: { neon: null },
  });
  // the raccoon reaches up, takes the top edge and pulls it down
  const ra = [244, lerp(1290, 1216, reach)], wx = HP.hx + (P.x + tip[0] * Math.cos(P.rot) - tip[1] * Math.sin(P.rot)) * HP.hs, wy = HP.hy + (-470 + hpBreath(t) + P.y + tip[1]) * HP.hs;
  const px = lerp(330, wx, reach), py = lerp(1180, wy, reach);
  hpRacAt(ra[0], ra[1], HP.rs, { t, mood: u > 0.6 ? 'grin' : 'focus', look: [0.8, lerp(-1, 0.1, u)], headRot: 0.10 - 0.08 * u, armsTop: true, armL: { to: [-50, -44] }, armR: { to: [(px - 8 - ra[0]) / HP.rs, (py + 22 - ra[1]) / HP.rs], ang: -1.2, el: 26 } });
  // the glass underneath was fine all along
  const z = inv(c.off - 0.06, c.off + 0.16, t);
  if (z > 0 && z < 1) { const [sx, sy] = toScreen(cam, 470, 690); hpSpark(sx, sy, 120 * Math.sin(Math.PI * z), '#FFFFFF'); }
  return { glow: 0.8 };
};
function hpSpark(x, y, r, col = '#FFFFFF') {
  if (r < 2) return;
  screenSpace();
  paint(() => { ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, q = i % 2 ? r * 0.16 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); ctx.fillStyle = col; ctx.fill(); });
  softDot(gctx, x, y, r * 0.9, col, 0.34);
}

// ---------------------------------------------------------------- 5 "The hole's in your...": the raccoon shows it off, then leaps
SC.windup = (lt, t) => {
  const c = cu(), jump = ramp(t, c.windup + 0.10, c.slap + 0.02, E.inOutSine), cr = ramp(t, c.windup - 0.12, c.windup + 0.06, E.inOutSine) * (1 - ramp(t, c.windup + 0.08, c.windup + 0.15));
  const cam = { x: lerp(520, 500, ramp(lt, 0, 1.5)), y: lerp(930, 880, ramp(lt, 0.4, 1.5, E.inOutSine)), zoom: lerp(1.02, 1.16, ramp(lt, 0.2, 1.5, E.inOutSine)), rot: 0 };
  const show = ramp(t, c.holes - 0.08, c.holes + 0.16, E.outBack), wob = Math.sin((t - c.holes) * 9.2) * (1 - jump);
  const rx = lerp(290, 396, jump), ry = lerp(HP.ry, 1030, jump), Hc = [lerp(6 + 14 * wob, 104, jump), lerp(-398 - 14 * show, -384, jump) + 14 * cr];      // well clear of his ears: any lower and it is a black hat
  const look = [lerp(-0.9, -0.3, jump), lerp(0.5, -0.6, jump)];
  hpFront(cam, t, {
    hero: {
      face: Object.assign({}, FACES.worried, { lookX: look[0], lookY: look[1], browY: 1 + 0.5 * jump, browTilt: 0.7 }), headRot: -0.03 + 0.05 * jump, headDX: 4 * jump,
      mouth: ['wavy', 0.6, 0, 43],
      phone: { x: -74, y: 108, rot: -0.22, el: [-150, -262] },
      fist: { x: 27, y: -2, eye: { look: [-0.8, 0.4], open: 1 + 0.1 * jump } },
    },
    rac: { x: rx, y: ry, sy: 1 - 0.20 * cr + 0.14 * Math.sin(Math.PI * jump), rot: 0.16 * jump, mood: jump > 0.05 ? 'laugh' : cr > 0.3 ? 'focus' : 'smirk', look: [0.3, jump > 0.05 ? -0.8 : 0], headRot: 0.07 * Math.sin((t - c.holes) * 7) * (1 - cr),
      armsTop: true, armL: { to: [Hc[0] - 52, Hc[1] + 20 - 10 * wob], el: 44, ang: -1.2, holdUnder: (q) => hpHole(q, 52, -20 + 10 * wob, 60, 60 * (1 - 0.10 * Math.abs(wob)), { rot: 0.20 * wob, jig: 0.05 * Math.sin(t * 20), rim: 7 }) },
      armR: { to: [Hc[0] + 52, Hc[1] + 20 + 10 * wob], el: 44, ang: -1.9 } },
  });
  return { glow: 0.8 };
};

// ---------------------------------------------------------------- 6 "HEAD": the slap, and who lives there
SC.slap = (lt, t) => {
  const c = cu(), h = c.slap + 0.02, w = hpRing(t, h, 6.5, 5.5), paw = ramp(t, h + 0.10, h + 0.34, E.inCubic), br = snapRamp(t, h + 0.26, h + 0.46, { over: 2 }), wave = ramp(t, c.peekout - 0.06, c.peekout + 0.06);
  const cam = { x: 552, y: lerp(752, 738, ramp(lt, 0, 1.2, E.inOutSine)), zoom: lerp(1.60, 1.74, ramp(lt, 0.1, 1.2, E.inOutSine)), rot: 0 };
  const side = t < c.peekout - 0.10 ? Math.sign(Math.sin((t - h) * 9 + 0.4)) : 0;
  hpFront(cam, t, {
    hero: {
      face: Object.assign({}, FACES.startled, { lookX: 0.5, lookY: -1.25, noBrows: true, eyeOpen: 1.3, pupil: 0.62 }), headDX: 3 * w, headDY: 7 * Math.max(0, w) + 2, headRot: 0.035 * w,
      mouth: [t < h + 0.5 ? 'gasp' : 'wavy', t < h + 0.5 ? 1 : 0.8, 0, 46],
      phone: { x: -78, y: 112, rot: -0.22, el: [-150, -262] },
      fist: { x: 27, y: -2, eye: { look: [-0.5, -1.1], open: 1.12, pupil: 0.8 } },
      fore: { k: 1 + 0.16 * Math.max(0, w) + 0.04 * Math.max(0, 1 - (t - h) * 4), jig: 0.10 * w, sx: 1 + 0.10 * w, sy: 1 - 0.14 * w,
        brain: { mood: wave > 0.4 ? 'grin' : 'wow', look: [side * 0.9, wave > 0.4 ? 0.2 : 0], y: lerp(64, 8, br), noStem: true, noArms: true, still: true }, arm: { k: snapRamp(t, c.peekout - 0.08, c.peekout + 0.08, { over: 1.8 }), w: Math.sin((t - c.peekout) * 24) } },
    }, clinic: { neon: null },
  });
  if (paw < 1) {   // the raccoon, at the top of his leap, then gone
    const bx = lerp(318, 250, paw), by = lerp(1076, 1720, paw), hand = [lerp(520, 400, paw), lerp(640, 1180, paw)];
    hpRacAt(bx, by, HP.rs, { t, mood: 'laugh', headRot: 0.10, rot: 0.06, sy: 1.08, armsTop: true, armL: { to: [-96, -220], paw: 'flat', ang: -1.9 }, armR: { to: [(hand[0] - bx) / HP.rs, (hand[1] - by) / HP.rs], paw: 'flat', ang: -0.95, el: 10 } });
  }
  if (t < h + 0.40) shockLines(...toScreen(cam, 560, 598), 250, inv(h, h + 0.40, t), 16, '#FFD447', 8);
  return { glow: 0.85 };
};

// ---------------------------------------------------------------- 7 one eye, through the fist
SC.room = (lt, t) => {
  const c = cu(), f = ramp(t, c.across - 0.2, c.room_w - 0.03, E.inOutCubic), hello = ramp(t, c.room_w - 0.16, c.room_w - 0.02, E.outBack);   // the push lands on "room"
  const cx = 540 + 5 * Math.sin(t * 1.9), cy = 800 + 6 * Math.sin(t * 2.3 + 1);
  hpTunnel(cx, cy, 366, t, (k) => { const s = lerp(0.66, 0.96, f); k.save(); k.translate(0, lerp(10, 44, f)); k.scale(s, s); hpFarWall(k, t, { cat: { eyes: hello > 0.5 ? 'happy' : 'wide', wave: 0.5 + 0.5 * Math.sin(t * 13) } }); k.restore(); });
  hpLids(1 - ramp(lt, 0.02, 0.20, E.outCubic));
  hpTag('EYE 1', 540, 510, '#FFB066', inv(0.10, 0.28, lt), 52, -0.03);
  return { glow: 0.7 };
};

// ---------------------------------------------------------------- 8 the other eye: the phone, near
SC.sees = (lt, t) => {
  const c = cu(), k = snapRamp(t, c.theother - 0.04, c.theother + 0.24, { over: 1.2 }), z = ramp(t, c.yourphone - 0.1, c.yourphone_end + 0.1, E.inOutSine), see = ramp(t, c.yourphone + 0.02, c.yourphone + 0.14, E.outBack);
  hpSoftWall(1 + 0.06 * z, 0, -60);
  screenSpace();
  const s = lerp(1.10, 1.24, z), x = 500, y = lerp(1850, 884, k) + 5 * Math.sin(t * 2.1);
  ctx.save(); ctx.translate(x, y); ctx.rotate(lerp(0.16, -0.015, k)); ctx.scale(s, s);
  actor(() => hpOwnHand(ctx, 566, 1060, 'back'));
  hpScreen(ctx, 566, 1060, { t, look: [0, 0.1 - 0.5 * see], face: Object.assign({}, FACES.worried, { browY: 1 + 0.7 * see }), mouth: 'o', mouthK: 0.8 + 0.7 * see, headDX: 2 * hpRing(t, c.yourphone + 0.04, 7, 7) });
  actor(() => hpOwnHand(ctx, 566, 1060, 'front'));
  ctx.restore();
  hpLids(clamp(1 - ramp(lt, 0.02, 0.18, E.outCubic)));
  hpTag('EYE 2', 540, 520, '#B9A8FF', inv(0.10, 0.28, lt), 52, 0.03);
  return { glow: 0.7 };
};

// ---------------------------------------------------------------- 9 inside his head: two windows, one table
function hpEyeViews(t, o = {}) {
  hpWindow(ctx, HR.wl[0], HR.wl[1], HR.r, t, { glow: '#FFD890', shut: o.shutL || 0, draw: (c) => {
    c.fillStyle = '#5C2A1E'; c.fillRect(-520, -520, 1040, 1040); paint(() => { for (const [r, q] of [[500, '#86422F'], [452, '#C0714F'], [404, '#F2B892']]) { c.save(); c.rotate(r); hpBlob(c, r, r, 0.02, r); c.fillStyle = q; c.fill(); c.restore(); } });
    circle(c, 0, 0, 356, '#2C55B8'); c.save(); c.beginPath(); c.arc(0, 0, 356, 0, 7); c.clip(); c.translate(0, 34); c.scale(0.86, 0.86); hpFarWall(c, t, { cat: { wave: 0.5 + 0.5 * Math.sin(t * 13) } }); c.restore();
  } });
  hpWindow(ctx, HR.wr[0], HR.wr[1], HR.r, t, { glow: '#B9A8FF', shut: o.shutR || 0, draw: (c) => {
    const g = c.createLinearGradient(0, -500, 0, 500); g.addColorStop(0, '#2A4AA8'); g.addColorStop(1, '#6A78C8'); c.fillStyle = g; c.fillRect(-520, -520, 1040, 1040);
    c.save(); c.translate(0, 70); hpScreen(c, 600, 1060, { t }); c.restore();
  } });
}
SC.desk = (lt, t) => {
  const c = cu(), one = snapRamp(t, c.one - 0.08, c.one + 0.10, { over: 2 }), cut = ramp(t, c.picture + 0.04, c.picture + 0.20, E.outBack), snip = cut > 0.5 ? Math.abs(Math.sin((t - c.picture) * 15)) : 0.6;
  // it cannot choose: left eye, right eye, left, right, faster each time, and the picture it is not looking at goes half dark
  const D = [c.brain - 0.2, c.brain + 0.30, c.brain + 0.60, c.brain + 0.84, c.one - 0.10], di = D.filter((d) => t >= d).length - 1, L = di > 3 ? 0 : di % 2 ? 1 : -1;
  const lidOf = (sd) => { let v = 0; for (let i = 0; i < 5; i++) { const want = i > 3 ? 0 : (i % 2 ? 1 : -1) === sd ? 0 : 0.62; v = lerp(v, want, ramp(t, D[i], D[i] + 0.10, E.inOutSine)); } return v; };
  const cam = { x: 540, y: lerp(900, 926, ramp(lt, 0, 2.3, E.inOutSine)), zoom: lerp(1.0, 1.10, ramp(lt, 0, 2.3, E.inOutSine)), rot: 0 };
  applyCam(cam);
  hpHeadBack(t);
  hpEyeViews(t, { shutL: lidOf(-1), shutR: lidOf(1) });
  hpIgnoredNose(t, hpBump(t, c.one + 0.5, 0.3));
  actor(() => hpBrain(ctx, 540 + 10 * L, 1078 - 10 * one, 1.06, t, { mood: L ? 'worried' : cut > 0.3 ? 'grin' : 'think', look: [L, L ? -0.9 : cut > 0.3 ? 0.2 : -0.2], lean: 0.05 * L,
    armR: [lerp(214, 222, one), lerp(96, -78, one)], handR: one > 0.5 ? 'point' : 'ball',
    armL: [lerp(-206, -226, cut), lerp(100, 6, cut)], handL: cut > 0.05 ? (q, x, y) => hpScissors(q, x - 22, y - 44, 1.2, -2.2, snip) : 'ball' }));
  hpTable();
  hpTagW(cam, 'EYE 1', HR.wl[0] - 60, 852, '#FFB066', 1, 40); hpTagW(cam, 'EYE 2', HR.wr[0] + 60, 852, '#B9A8FF', 1, 40);
  return { glow: 0.75 };
};
function hpTagW(cam, txt, x, y, col, k, size) { const [sx, sy] = toScreen(cam, x, y); hpTag(txt, sx, sy, col, k, size * cam.zoom); }

// ---------------------------------------------------------------- 10 "so it cuts and pastes": the table from above
SC.snip = (lt, t) => {
  const c = cu(), cut = ramp(t, c.so - 0.02, c.cuts_end - 0.10, E.inOutSine), lift = ramp(t, c.cuts_end - 0.10, c.paste_hit, E.inOutCubic), hit = hpRing(t, c.paste_hit, 6, 6), on = t >= c.paste_hit;
  const cam = { x: lerp(330, 1210, ramp(t, c.cuts_end - 0.12, c.paste_hit + 0.04, E.inOutCubic)), y: lerp(830, 850, lift), zoom: lerp(1.16, 1.0, Math.sin(Math.PI * lift) * 0.5 + 0.5 * lift) + 0.10 * ramp(t, c.paste_hit, c.paste_hit + 0.9, E.inOutSine), rot: lerp(-0.05, 0.03, lift) };
  applyCam(cam);
  const A = [330, 830], B = [1210, 850], R = 208;
  ctx.fillStyle = '#0E7A6E'; ctx.fillRect(-900, -600, 3300, 3200);
  paint(() => { for (let i = -15; i < 42; i++) { line(ctx, i * 60, -600, i * 60, 2600, i % 5 ? 2 : 5, 'rgba(190,255,235,0.24)'); line(ctx, -900, i * 60, 2400, i * 60, i % 5 ? 2 : 5, 'rgba(190,255,235,0.24)'); } });
  const view = (k) => { k.save(); k.beginPath(); k.arc(0, 0, 1, 0, 7); k.clip(); k.scale(1 / 356, 1 / 356); k.translate(0, 34); k.scale(0.86, 0.86); hpFarWall(k, t, { cat: { wave: 0.5 + 0.5 * Math.sin(t * 13), eyes: on ? 'happy' : 'wide' } }); k.restore(); };
  // the print from eye 1: his fist round the cat
  ctx.save(); ctx.translate(A[0], A[1]); ctx.rotate(-0.06);
  rrect(ctx, -318, -330, 636, 720, 12); ctx.fillStyle = '#FFFDF6'; ctx.fill(); rrect(ctx, -290, -302, 580, 604, 6); ctx.fillStyle = '#5C2A1E'; ctx.fill();
  paint(() => { ctx.save(); rrect(ctx, -290, -302, 580, 604, 6); ctx.clip(); for (const [r, q] of [[380, '#86422F'], [318, '#C0714F'], [262, '#F2B892']]) { hpBlob(ctx, r, r, 0.02, r); ctx.fillStyle = q; ctx.fill(); } ctx.restore(); });
  if (lift < 0.02) { paint(() => { ctx.save(); ctx.scale(R, R); view(ctx); ctx.restore(); }); }
  else { circle(ctx, 0, 0, R, '#0A5A52'); paint(() => { ctx.beginPath(); ctx.arc(0, 0, R - 7, Math.PI * 1.02, Math.PI * 1.98); ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(2,30,28,0.5)'; ctx.stroke(); }); }
  if (cut > 0 && lift < 0.02) paint(() => { ctx.beginPath(); ctx.arc(0, 0, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * cut); ctx.lineWidth = 9; ctx.strokeStyle = '#FFFFFF'; ctx.stroke(); ctx.setLineDash([16, 14]); ctx.beginPath(); ctx.arc(0, 0, R, -Math.PI / 2 + Math.PI * 2 * cut, Math.PI * 1.5); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.stroke(); ctx.setLineDash([]); });
  ctx.restore();
  // the print from eye 2: the phone
  ctx.save(); ctx.translate(B[0] + 3 * hit, B[1] + 5 * hit); ctx.rotate(0.03 + 0.012 * hit); hpScreen(ctx, 520, 980, { t, look: [0, on ? 0.9 : 0], miniHole: null, face: on ? FACES.startled : FACES.calm, mouth: on ? 'o' : 'flat' }); ctx.restore();
  // the disc on its way, in the brain's hands
  if (lift > 0.02) {
    const x = lerp(A[0], B[0], lift), y = lerp(A[1], B[1] - 40, lift) - 120 * Math.sin(Math.PI * lift), s = R * (1 + 0.22 * Math.sin(Math.PI * lift)) * (1 + 0.05 * Math.max(0, hit));
    if (!on) ellipse(ctx, x + 30 * Math.sin(Math.PI * lift), y + 60 * Math.sin(Math.PI * lift) + 16, s * 1.02, s * 1.02, 'rgba(3,40,38,0.45)');
    ctx.save(); ctx.translate(x, y); ctx.rotate(0.25 * Math.sin(Math.PI * lift)); circle(ctx, 0, 0, s + 9, '#FFFFFF'); circle(ctx, 0, 0, s, '#2C55B8'); paint(() => { ctx.save(); ctx.scale(s, s); view(ctx); ctx.restore(); }); ctx.restore();
    const away = ramp(t, c.paste_hit + 0.12, c.paste_hit + 0.34, E.inCubic);
    if (away < 1) for (const sd of [-1, 1]) actor(() => { const hx = x + sd * (s * 0.92 + 240 * away), hy = y + s * 0.42 + 700 * away; line(ctx, hx + sd * 150, hy + 1500, hx + sd * 6, hy + 40, 82, '#E0688E'); circle(ctx, hx, hy, 70, '#FFA9C0'); for (const q of [-32, 0, 32]) line(ctx, hx - sd * 10, hy + q, hx - sd * 66, hy + q * 1.1 - 8, 31, '#FFA9C0'); });
  }
  if (lift < 0.35) { // the scissors run round the cut
    const a = -Math.PI / 2 + Math.PI * 2 * cut, q = 1 - ramp(t, c.cuts_end - 0.12, c.cuts_end - 0.02, E.inOutSine), x = A[0] + Math.cos(a - 0.06) * R, y = A[1] + Math.sin(a - 0.06) * R;
    actor(() => hpScissors(ctx, x - Math.cos(a + Math.PI / 2) * 90 - 620 * (1 - q), y - Math.sin(a + Math.PI / 2) * 90 - 760 * (1 - q), 1.75, a + Math.PI / 2, 0.25 + 0.75 * Math.abs(Math.sin((t - c.so) * 20))));
  }
  if (on && t < c.paste_hit + 0.35) shockLines(...toScreen(cam, B[0], B[1] - 40), R * 1.12 * cam.zoom, inv(c.paste_hit, c.paste_hit + 0.35, t), 14, '#FFFFFF', 5);
  return { glow: 0.6 };
};

// ---------------------------------------------------------------- 11 "Shut the fist eye...": the raccoon begs him not to
SC.shut = (lt, t) => {
  const c = cu(), up = snapRamp(t, c.shut + 0.16, c.shut + 0.38, { over: 1.6 }), lid = ramp(t, c.lid + 0.02, c.lid + 0.20, E.inOutSine), no = t > c.shut + 0.36 && t < c.lid + 0.04 ? Math.sin((t - c.shut) * 24) : 0, beg = ramp(t, c.lid + 0.02, c.lid + 0.16, E.outBack);
  const cam = { x: lerp(604, 618, ramp(lt, 0, 1.5)), y: lerp(868, 876, ramp(lt, 0, 1.5, E.inOutSine)), zoom: lerp(1.36, 1.46, ramp(lt, 0, 1.5, E.inOutSine)), rot: 0 }, hop = up * Math.abs(Math.sin((t - c.shut) * 11)) * (1 - beg);
  hpFront(cam, t, {
    hero: {
      face: Object.assign({}, FACES.calm, { browY: 0.3 - 0.6 * lid, browTilt: -0.2, browL: -0.9 * lid, shutL: lid }), headRot: 0.02 * lid, mouth: [lid > 0.6 ? 'grin' : 'flat', 0.55, 6, 47],
      phone: { x: -40, y: -34, rot: -0.03, hole: { k: 1 - 0.56 * ramp(t, c.lid + 0.08, c.lid_end + 0.16, E.inOutSine), jig: 0.03 * Math.sin(t * 10) * (1 - lid) + 0.07 * Math.sin(t * 38) * lid, eye: { look: [0.8, 0.5], pupil: 1 - 0.35 * lid } } },
      fist: { x: 27, y: -2, eye: { shut: lid, look: [0.7, 0.7 * (1 - lid)], open: 1.08 } },
    }, clinic: { neon: null },
    rac: { x: 766, y: lerp(2020, HP.ry - 104, up) - 46 * hop, mood: beg > 0.4 ? 'sad' : 'shock', look: [-0.9, -0.8], headRot: 0.10 * no - 0.08 * beg, flip: false,
      armL: { to: [lerp(-96, -34, beg) + 14 * no, lerp(-226, -112, beg)], paw: beg > 0.4 ? 'ball' : 'flat', ang: -1.5 + 0.2 * no }, armR: { to: [lerp(96, 34, beg) + 14 * no, lerp(-226, -112, beg)], paw: beg > 0.4 ? 'ball' : 'flat', ang: -1.6 + 0.2 * no } },
  });
  hpShout('NOOO!', 826, 738, ramp(t, c.shut + 0.26, c.shut + 0.38) * (1 - ramp(t, c.lid - 0.02, c.lid + 0.06)), 62, 830, 896, no);
  return { glow: 0.8 };
};

// ---------------------------------------------------------------- 12 "fixed!"
SC.fixed = (lt, t) => {
  const c = cu(), q = ramp(t, c.close, c.close + 0.16, (x) => x * x * (2.6 * x - 1.6) * 1), k = clamp(1 - q) * (0.78 - 0.16 * ramp(lt, 0, 0.22, E.inOutSine)), done = t > c.close + 0.16, w = hpRing(t, c.close + 0.16, 6, 6), up = snapRamp(t, c.fixed_end + 0.02, c.fixed_end + 0.24, { over: 1.8 }), duck = ramp(t, c.hello - 0.60, c.hello - 0.40, E.inBack);
  hpSoftWall(1.04, 0, -60); screenSpace();
  const px = 622, py = 852 + 4 * Math.sin(t * 2.2), s = 0.90 + 0.05 * ramp(lt, 0, 1.4, E.inOutSine);
  if (up > 0.01) hpRacAt(lerp(330, 228, up) - 20 * duck, lerp(1500, 1330, up) + 1080 * duck, 1.5, { t, mood: 'deadpan', look: [t > c.fixed_end + 0.27 ? 0 : 1, 0], headRot: -0.10, armL: { to: [-40, -60] }, armR: { to: [66, -70] } });
  screenSpace();
  ctx.save(); ctx.translate(px + 4 * w, py); ctx.rotate(0.02 + 0.015 * w); ctx.scale(s * (1 + 0.03 * Math.max(0, w)), s * (1 + 0.03 * Math.max(0, w)));
  actor(() => hpOwnHand(ctx, 566, 1040, 'back'));
  hpScreen(ctx, 566, 1040, { t, fistShut: 1, miniHole: null, look: [0, done ? 0 : 0.9], face: done ? FACES.grin : FACES.startled, mouth: done ? 'grin' : 'o', mouthK: 1,
    hole: k > 0.03 ? { k: k * 0.74, r: 206, x: 0, y: -20, jig: 0.05 * q * Math.sin(t * 40), inside: (z) => { z.save(); z.translate(0, 18); z.scale(0.50, 0.50); hpFarWall(z, t, { plant: false, cat: { eyes: 'wide', wave: 0.5 + 0.5 * Math.sin(t * 13) } }); z.restore(); } } : null });
  actor(() => hpOwnHand(ctx, 566, 1040, 'front'));
  ctx.restore();
  const z = inv(c.close + 0.12, c.close + 0.55, t);
  if (z > 0 && z < 1) { hpSpark(px, py - 20, 150 * Math.sin(Math.PI * Math.min(1, z * 1.1)), '#FFFFFF'); hpSpark(px + 168, py - 250, 84 * Math.sin(Math.PI * clamp(z * 1.3 - 0.3)), '#FFF2A8'); hpSpark(px - 168, py + 190, 72 * Math.sin(Math.PI * clamp(z * 1.4 - 0.4)), '#9FF2FF'); }
  return { glow: 0.8 };
};

// ---------------------------------------------------------------- 13 "And hello, NOSE!"
SC.nose = (lt, t) => {
  const c = cu(), down = ramp(t, c.hello - 0.28, c.hello + 0.06, E.inCubic), n = snapRamp(t, c.nose_in - 0.10, c.nose_in + 0.12, { over: 2.0, ant: 0.02 }), w = hpRing(t, c.nose_in + 0.02, 4.5, 4.5), poke = snapRamp(t, c.boop - 0.24, c.boop, { over: 1.1 }) * (1 - ramp(t, c.boop + 0.08, c.boop + 0.24)), b = hpRing(t, c.boop, 7, 7), sq = hpBump(t, c.boop - 0.02, 0.18), shock = t > c.nose_in + 0.02 && t < c.boop - 0.26, laugh = t > c.boop + 0.04;
  const peek = ramp(t, c.hello + 0.04, c.hello + 0.34, E.outCubic), z = lerp(1, 1.06, ramp(lt, 0.4, 2.4, E.inOutSine)), cam = { x: 540, y: 960, zoom: z, rot: 0 };
  applyCam(cam);
  ctx.save(); ctx.translate(560, 640); ctx.scale(1.04, 1.04); hpFarWall(ctx, t, { cat: { eyes: n > 0.3 || peek > 0.7 ? 'wide' : 'happy', look: -1 } }); ctx.restore();
  hpCounter(t, { box: false });
  const jump = hpBump(t, c.nose_in + 0.02, 0.30), lean = poke * 0.12;
  const inn = ramp(t, c.hello - 0.26, c.hello - 0.02, E.outQuad), see = ramp(t, c.hello + 0.36, c.hello + 0.62, E.inOutSine);      // a hop in from the right; then his eyes go to the edge, slowly
  hpRacAt(lerp(1330, 742, inn) - 44 * poke, HP.ry - 60 * jump - 130 * Math.sin(Math.PI * inn), 1.36, { t, mood: laugh ? 'laugh' : shock ? 'shock' : poke > 0.05 ? 'focus' : see > 0.5 ? 'curious' : 'deadpan', look: [-see, -0.1 * see], headRot: -0.10 * poke - 0.18 * see * (1 - n) + (laugh ? 0.06 * Math.sin(t * 26) : 0), rot: -lean - 0.06 * see * (1 - n), sy: 1 + 0.06 * jump,
    armL: poke > 0.02 ? { to: [lerp(-70, -178, poke), lerp(-90, -206, poke)], paw: 'point', ang: Math.PI + 0.05 } : shock ? { to: [-92, -222], paw: 'flat', ang: -1.9 } : { to: [-46, -64] }, armR: shock ? { to: [92, -222], paw: 'flat', ang: -1.2 } : { to: [46, -64] } });
  // the phone, put down
  if (down < 1) { screenSpace(); ctx.save(); ctx.translate(590 - 60 * down, 870 + 1300 * down); ctx.rotate(0.02 - 0.2 * down); ctx.scale(0.95, 0.95); actor(() => hpOwnHand(ctx, 566, 1040, 'back')); hpScreen(ctx, 566, 1040, { t, miniHole: null, look: [0, 0], face: FACES.grin, mouth: 'grin', fistShut: 1 }); actor(() => hpOwnHand(ctx, 566, 1040, 'front')); ctx.restore(); }
  if (n > 0.005 || peek > 0.005) { screenSpace(); actor(() => { ctx.save(); ctx.translate(lerp(lerp(-640, -412, peek) + 58 * ramp(t, c.hello + 0.40, c.nose_in - 0.08, E.inOutSine), -26, n) + 10 * w - 30 * sq, 905 + 8 * w + 6 * b); ctx.rotate(-0.04 + 0.03 * w + 0.03 * b); hpNose(ctx, 1.0, { squash: sq, sniff: 0.7 * Math.sin((t - c.hello) * 22) * peek * (1 - ramp(t, c.hello + 0.50, c.hello + 0.62)) + 0.5 * Math.sin((t - c.nose) * 12) * ramp(t, c.nose + 0.4, c.nose + 0.5) * (1 - ramp(t, c.boop - 0.2, c.boop - 0.1)) + 0.8 * b }); ctx.restore(); }); }
  if (t > c.boop && t < c.boop + 0.30) shockLines(560, 985, 90, inv(c.boop, c.boop + 0.30, t), 10, '#FFD447', 4);
  return { glow: 0.65 };
};

// ---------------------------------------------------------------- 14 "It's always there": every picture he ever took
const HP_SNAPS = [
  (c) => { const g = c.createLinearGradient(0, -600, 0, 600); g.addColorStop(0, '#FF8A5C'); g.addColorStop(0.5, '#FFD07A'); c.fillStyle = g; c.fillRect(-520, -700, 1040, 1400); circle(c, 150, -60, 130, '#FFF2B0'); c.fillStyle = '#2BA8D8'; c.fillRect(-520, 40, 1040, 700); for (let i = 0; i < 5; i++) rrect(c, 40 - i * 22, 70 + i * 46, 230 + i * 30, 12, 6), c.fillStyle = '#FFF2B0', c.fill(); c.beginPath(); c.moveTo(-520, 420); c.quadraticCurveTo(0, 250, 520, 400); c.lineTo(520, 700); c.lineTo(-520, 700); c.closePath(); c.fillStyle = '#FFE0A0'; c.fill(); line(c, 340, 420, 380, -160, 34, '#8A5A2A'); for (const a of [-2.7, -2.1, -1.2, -0.5, 0.1]) { c.beginPath(); c.moveTo(380, -160); c.quadraticCurveTo(380 + Math.cos(a) * 150, -240 + Math.sin(a) * 90, 380 + Math.cos(a) * 250, -120 + Math.sin(a) * 130); c.lineWidth = 46; c.lineCap = 'round'; c.strokeStyle = '#1E9C5A'; c.stroke(); } },
  (c, t) => { c.fillStyle = '#7A3FC0'; c.fillRect(-520, -700, 1040, 1400); for (let i = 0; i < 12; i++) circle(c, -470 + ((i * 173) % 960), -560 + ((i * 97) % 520), 24, ['#FFD447', '#FF7FB0', '#6FE0FF'][i % 3]); ellipse(c, 120, 330, 360, 60, '#F4F0FF'); rrect(c, -150, 60, 540, 270, 40); c.fillStyle = '#FF8FB4'; c.fill(); rrect(c, -150, 60, 540, 90, 40); c.fillStyle = '#FFFFFF'; c.fill(); for (let i = 0; i < 6; i++) circle(c, -110 + i * 92, 152, 34, '#FFFFFF'); for (let i = 0; i < 4; i++) { line(c, -60 + i * 120, 50, -60 + i * 120, -70, 26, ['#6FE0FF', '#FFD447', '#8CF0A8', '#FF9A3C'][i]); ellipse(c, -60 + i * 120, -108 + 4 * Math.sin(t * 20 + i), 17, 34, '#FFE27A'); } },
  (c, t) => { c.fillStyle = '#39B8A8'; c.fillRect(-520, -700, 1040, 1400); c.fillStyle = '#7FD65C'; c.fillRect(-520, 250, 1040, 600); ellipse(c, 150, 330, 230, 150, '#C98A4A'); ellipse(c, 150, -20, 190, 170, '#E0A864'); for (const s of [-1, 1]) { ellipse(c, 150 + s * 170, 10, 62, 140, '#8A5426', s * 0.25); circle(c, 150 + s * 70, -50, 40, '#FFFFFF'); circle(c, 150 + s * 70, -44, 24, '#1C1420'); circle(c, 150 + s * 70 - 8, -54, 8, '#FFFFFF'); } ellipse(c, 150, 60, 92, 66, '#FFE9C8'); ellipse(c, 150, 24, 36, 26, '#1C1420'); ellipse(c, 150, 126 + 5 * Math.sin(t * 18), 34, 50, '#FF6F86'); },
];
SC.always = (lt, t) => {
  const c = cu(), X = [290, 760, 1230], at = [c.its + 0.02, c.always + 0.02, c.there + 0.02];
  const cam = { x: lerp(410, 1110, ramp(lt, 0.05, 1.34, E.inOutSine)), y: 872, zoom: 1.34, rot: lerp(-0.03, 0.03, ramp(lt, 0, 1.4)) };
  applyCam(cam);
  const g = ctx.createRadialGradient(760, 700, 60, 760, 900, 1300); g.addColorStop(0, '#E0447E'); g.addColorStop(0.45, '#8E1F62'); g.addColorStop(1, '#300B3C'); ctx.fillStyle = g; ctx.fillRect(-600, -600, 2800, 3200);
  paint(() => { for (let i = 0; i < 8; i++) { ctx.beginPath(); for (let x = -500; x <= 2000; x += 60) { const yy = -40 + i * 220 + 34 * Math.sin(x * 0.009 + i * 1.7); if (x === -500) ctx.moveTo(x, yy); else ctx.lineTo(x, yy); } ctx.lineWidth = 26; ctx.strokeStyle = 'rgba(50,6,54,0.28)'; ctx.stroke(); } });
  ctx.beginPath(); ctx.moveTo(-300, 470); ctx.quadraticCurveTo(760, 640, 1900, 450); ctx.lineWidth = 8; ctx.strokeStyle = '#FFE0B0'; ctx.stroke();
  X.forEach((x, i) => {
    const k = ramp(t, at[i], at[i] + 0.16, (u) => E.outBack(u, 2.6)), w = hpRing(t, at[i] + 0.08, 4.5, 5), sw = 0.03 * Math.sin(t * 2.6 + i * 1.4) + 0.05 * w, y0 = 545 + (i === 1 ? 10 : 0);
    ctx.save(); ctx.translate(x, y0); ctx.rotate(sw + (i - 1) * 0.04); ctx.translate(0, 262);
    hpPrint(ctx, 0, 0, 372, 430, 0, (q) => { HP_SNAPS[i](q, t); q.save(); q.translate(lerp(-1000, -520, k) + 14 * w, 330); q.rotate(-0.05 + 0.05 * w); hpNose(q, 0.98, { sniff: 0.8 * w }); q.restore(); });
    ctx.restore();
    hpPeg(ctx, x - 110, y0 - 2, 1.5); hpPeg(ctx, x + 110, y0 - 2, 1.5);
  });
  return { glow: 0.6 };
};

// ---------------------------------------------------------------- 15 "Your brain edits it out": a patch... and a sneeze
SC.edits = (lt, t) => {
  const c = cu(), P = [432, 760], W0 = 560, H0 = 640, pat = ramp(t, c.patch - 0.20, c.patch, E.inCubic), stuck = t >= c.patch, hit = hpRing(t, c.patch, 6, 7), smug = ramp(t, c.out + 0.02, c.out + 0.14, E.outBack), inh = ramp(t, c.out_end + 0.02, c.choo - 0.03, E.inOutSine), ach = t >= c.choo, fly = ramp(t, c.choo, c.choo + 0.16, E.outCubic), a2 = hpRing(t, c.choo, 6, 6);
  const cam = { x: lerp(572, 600, ramp(lt, 0, 2)), y: lerp(872, 846, ramp(lt, 0, 2, E.inOutSine)), zoom: lerp(1.0, 1.10, ramp(lt, 0, 2, E.inOutSine)), rot: 0 };   // right of centre, so the brain's eyes stay left of the app's buttons
  applyCam(cam);
  hpHeadBack(t);
  // the picture on its easel: what the open eye sees, the nose in it
  line(ctx, 230, 1240, 340, 380, 26, '#B5652E'); line(ctx, 640, 1240, 530, 380, 26, '#B5652E'); rrect(ctx, 110, P[1] + H0 / 2 + 24, 646, 34, 10); ctx.fillStyle = '#D98A45'; ctx.fill();
  const noseX = -512 + 26 * a2 - 40 * inh * (ach ? 0 : 1), sn = ach ? 0.6 * a2 : inh * 1.5;
  const hb = stuck ? 1 : 0;
  hpPrint(ctx, P[0] + 4 * hit, P[1] + 6 * a2, W0, H0, -0.02 + 0.015 * hit + 0.03 * a2, (q) => {
    q.save(); q.translate(120, -60); q.scale(1.02, 1.02); hpFarWall(q, t, { cat: { eyes: ach ? 'wide' : 'happy', wave: 0.5 + 0.5 * Math.sin(t * 9) } }); q.restore();
    q.save(); q.translate(noseX, 250); q.rotate(-0.05 + 0.05 * a2 - 0.05 * inh * (ach ? 0 : 1)); hpNose(q, 1.0 + 0.10 * inh * (ach ? 0 : 1), { sniff: sn }); q.restore();
    if (stuck && !ach) { q.save(); q.translate(noseX, 250); q.rotate(-0.05 + 0.012 * hit - 0.05 * inh + 0.02 * Math.sin(t * 60) * inh); const g = 1.03 + 0.10 * inh; q.scale(g, g); hpNosePatch(q); q.restore(); }
  }, { foot: 2 });
  // the brain at the right, its arm across
  const bx = 806, by = 984 + 14 * smug;
  const pw = [lerp(-250, -330, pat), lerp(20, -60, pat)];
  actor(() => hpBrain(ctx, bx, by, 0.98, t, { mood: ach ? (t > c.choo + 0.14 ? 'calm' : 'wow') : inh > 0.25 ? 'worried' : smug > 0.3 ? 'happy' : 'squint', look: [ach ? -1 + ramp(t, c.choo + 0.18, c.choo + 0.30) : -1, inh > 0.25 ? -0.2 : 0], lean: -0.10 * (1 - smug) - 0.04 + 0.12 * a2, noArms: false,
    armL: stuck ? (smug > 0.3 ? [-150 + 40 * Math.sin(t * 20) * (inh > 0.1 ? 0 : 1), 118] : [pw[0] + 24 * Math.abs(Math.sin((t - c.patch) * 14)), pw[1] + 40]) : pw, armR: smug > 0.3 && inh < 0.1 ? [-90 - 40 * Math.sin(t * 20), 122] : [176, 108] }));
  const K0 = W0 / 1000, place = (cx, cy, k, rot, fl = 1) => { ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(k * fl, k); ctx.translate(-150, 150); hpNosePatch(ctx); ctx.restore(); };   // the patch by its middle
  if (!stuck) { const e = [P[0] + (noseX + 150 * 1.03) * K0, P[1] + (250 - 162) * K0]; place(lerp(bx + pw[0] * 0.98 - 40, e[0], pat), lerp(by + pw[1] * 0.98 - 24, e[1], pat), K0 * lerp(1.0, 1.03, pat), lerp(0.22, -0.05, pat)); }
  if (ach) {   // ACHOO: the patch is on the brain's face now
    const x = lerp(P[0] - 110, bx - 2, fly), y = lerp(P[1] + 60, by + 66, fly) - 150 * Math.sin(Math.PI * fly);
    actor(() => place(x, y, lerp(K0 * 1.1, 0.225, fly), lerp(-0.1, -0.76, fly) + 0.06 * a2));      // it lands like a moustache: both eyes stay, deadpan, over it
    const u = inv(c.choo, c.choo + 0.42, t);
    if (u < 1) { for (let i = 0; i < 16; i++) { const a = -0.5 + (i / 15) * 1.0, v = 300 + 460 * hash(i + 2), q = E.outCubic(u), x2 = P[0] - 20 + Math.cos(a) * v * q, y2 = P[1] + 150 + Math.sin(a) * v * q + 160 * u * u; circle(ctx, x2, y2, (7 + 12 * hash(i)) * (1 - u), '#CFF3FF'); } }
  }
  if (ach) hpShout('ACHOO!', 404, 1196, ramp(t, c.choo, c.choo + 0.12), 60, 196, 1122, Math.sin((t - c.choo) * 40) * (1 - inv(c.choo, c.choo + 0.3, t)));
  return { glow: 0.7 };
};
// the piece of wall the brain pastes over the nose: taped at its corners
function hpPatch(c, x, y, w, h, rot, t) {
  c.save(); c.translate(x, y); c.rotate(rot);
  rrect(c, -w / 2 - 12, -h / 2 - 12, w + 24, h + 24, 10); c.fillStyle = '#FFFFFF'; c.fill();
  rrect(c, -w / 2, -h / 2, w, h, 6); c.fillStyle = '#2C55B8'; c.fill();
  paint(() => {
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) star5(c, i * 112 + (j % 2 ? 56 : 0), j * 104, 13, 'rgba(160,200,255,0.34)');
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { c.save(); c.translate((sx * w) / 2, (sy * h) / 2); c.rotate(sx * sy * 0.78); rrect(c, -62, -19, 124, 38, 4); c.fillStyle = 'rgba(255,240,170,0.95)'; c.fill(); c.restore(); }
  });
  c.restore();
}

// ---------------------------------------------------------------- 16 the button: what is in the coat
SC.coat = (lt, t) => {
  const c = cu(), op = ramp(t, c.open, c.open + 0.24, (u) => E.outBack(u, 2.2)), shifty = t < c.open + 0.02 ? (lt < 0.06 ? -1 : 1) : 0, wink = t > c.pay + 0.02 && t < c.raccoon - 0.14, gold = t > c.raccoon - 0.14, w = hpRing(t, c.open + 0.2, 5, 6);
  const cam = { x: lerp(340, 336, ramp(lt, 0, 1.5)), y: lerp(1136, 1148, ramp(lt, 0, 1.5, E.inOutSine)), zoom: lerp(1.46, 1.60, ramp(lt, 0.1, 1.5, E.inOutSine)) * (1 + 0.07 * snapRamp(t, c.raccoon - 0.17, c.raccoon - 0.02, { over: 1.5 })), rot: 0 };   // closer on "raccoon"
  hpFront(cam, t, {
    noHero: true, clinic: { neon: [336, 826, 0.50], beds: false, lamp: false, p: 1 }, counter: { box: false },
    rac: { coat: op, mood: wink ? 'wink' : gold ? 'grin' : op > 0.3 ? 'grin' : 'deadpan', gold: true, look: [shifty, 0], headRot: 0.05 * Math.sin(t * 7) + (wink ? 0.08 : 0), headDY: -3 * w, sy: 1 + 0.03 * w,
      armL: { to: [lerp(-40, -176, op), lerp(-96, -186, op)], el: 10 }, armR: { to: [lerp(40, 176, op), lerp(-96, -186, op)], el: 10 },
      wares: (q, sd, k) => {
        const tags = sd < 0 ? ['$9', '$19', '$29'] : ['$39', '$99', '$5'];
        for (let j = 0; j < 3; j++) { const x = sd * (112 + (j % 2 ? 6 : -4)), y = -148 + j * 56, pk = E.outBack(clamp(k * 1.8 - j * 0.3), 2.2); hpHole(q, x, y, 33, 23, { k: pk, rim: 3.2, jig: 0.05 * w }); if (pk > 0.4) paint(() => { q.save(); q.translate(x + sd * 24, y + 17); q.rotate(0.12 * sd); rrect(q, -18, -10, 36, 20, 4); q.fillStyle = '#FFE27A'; q.fill(); q.font = '900 15px Montserrat'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#3A1020'; q.fillText(tags[j], 0, 1); q.restore(); }); }
      } },
  });
  const z = inv(c.raccoon - 0.14, c.raccoon + 0.20, t);
  if (z > 0 && z < 1) { const [sx, sy] = toScreen(cam, HP.rx + 11 * HP.rs, HP.ry - 170 * HP.rs); hpSpark(sx, sy, 92 * Math.sin(Math.PI * z), '#FFF2A8'); }
  return { glow: 0.8 };
};

// ---------------------------------------------------------------- 17 the loop: a fresh one goes on the phone
SC.loop = (lt, t, shot) => {
  const c = cu(), end = shot.end, h = c.stick, go = ramp(t, h - 0.26, h, E.inCubic), on = t >= h, w = hpRing(t, h, 7, 6.5) * (1 - ramp(t, end - 0.30, end - 0.04)), back = ramp(t, h + 0.14, h + 0.46, E.inOutSine), eye = ramp(t, h + 0.22, h + 0.38, (x) => E.outBack(x, 2.2)), o = ramp(t, h + 0.04, h + 0.16, E.outBack);
  const cam = { x: HP_CAM0.x, y: lerp(HP_CAM0.y - 8, HP_CAM0.y, ramp(lt, 0, 1.1, E.inOutSine)), zoom: HP_CAM0.zoom * lerp(1.07, 1, ramp(lt, 0, 1.15, E.inOutSine)), rot: 0 };
  const Hc = [lerp(30, 91, go), lerp(-366, -444, go)], let_ = ramp(t, h + 0.05, h + 0.34, E.inOutSine);      // the hole he carries by its rim; then the paws let go
  hpFrame0(cam, t, {
    phoneJ: 1.4 * w, headDX: 5 * Math.max(0, w), headDY: -2 * Math.max(0, w),
    hole: on ? { k: 1 + 0.25 * Math.max(0, w), jig: 0.09 * w, eye: { eyeK: eye, look: [0, 0] } } : null,
    face: on ? {} : { browY: lerp(0.3, 1.1, o), browTilt: lerp(0.1, 0.9, o) }, fistEye: { shut: hpBump(t, h - 0.01, 0.16) },
    mouth: on ? ['o', lerp(1.5, 1, ramp(t, h + 0.2, h + 0.5)), 6, 49] : ['flat', 0.5, 6, 49],
    rac: { mood: on && back < 0.9 ? 'smirk' : on ? 'curious' : 'smirk', look: [0.35, -0.5], headRot: lerp(0.05, -0.06, back), headDY: -5 * hpBump(t, h - 0.1, 0.3),
      armsTop: let_ < 0.6,
      armL: { to: on ? [lerp(Hc[0] - 52, -50, let_), lerp(Hc[1] + 18, -44, let_)] : [Hc[0] - 52, Hc[1] + 18], el: lerp(40, 20, let_), ang: on && let_ > 0.6 ? undefined : -1.2, holdUnder: on ? null : (q) => hpHole(q, 52, -18, 48, 49, { jig: 0.05 * Math.sin(t * 22), rim: 5 }) },
      armR: { to: on ? [lerp(Hc[0] + 52, 96, let_), lerp(Hc[1] + 18, -262, let_)] : [Hc[0] + 52, Hc[1] + 18], el: lerp(40, 20, let_), ang: lerp(-1.9, -1.45, let_), hold: on && let_ > 0.5 ? hpPointer(-4, -120 * ramp(t, h + 0.26, h + 0.42, E.outBack)) : null } },
  });
  if (on && t < h + 0.34) shockLines(...toScreen(cam, 452, 725), 100, inv(h, h + 0.34, t), 12, '#FFFFFF', 3);
  return { glow: 0.8 };
};

// ---------------------------------------------------------------- the cover
SC.cover = (lt, t) => {
  const cam = { x: 508, y: 858, zoom: 1.50, rot: 0 };
  hpFrame0(cam, 0, { clinic: { neon: null, lamp: false }, counter: { box: false }, hole: { eye: { look: [0, 0], pupil: 0.8, open: 1.08 } }, mouth: ['gasp', 1, 8, 52], rac: { mood: 'curious' } });
  return { glow: 0.8, noCaptions: true, overlay: () => { bigWord('THERE\'S A HOLE', 540, 1392, 162, '#FFD447', 1, -0.03); bigWord('IN YOUR PHONE', 540, 1566, 162, '#FFFFFF', 1, -0.03); } };
};

function initScenes2() { hpInitWorld(); }
