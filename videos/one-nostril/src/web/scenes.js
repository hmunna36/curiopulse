// Can You Flare Just ONE Nostril? 👃 (one-nostril, 1 Dec 2026): the shots. Each SC.<id>(lt, t, shot) draws one frame
// (lt = seconds inside the shot, t = seconds in the video). Every beat comes from a cue: cu().name (timeline.json).
// The place: Sniff School (on_world.js). His face, the doormen, the bell, the puffs of air: on_face.js.
// Sides: flL = his LEFT nostril (screen-right), flR = his RIGHT one (screen-left). The hound's RIGHT nostril is screen-left.
// The running device: the bloodhound instructor: one nostril with ease (yard), two bells (dogs), the vet (vet, right, button).
'use strict';

const cu = () => TLd.cues;
const ON_DAY = { ...flipLight(LIGHTS.day), rimAmt: 1.0, halo: 0.08 };
const ON_CLOSE = { ...flipLight(LIGHTS.day), rim: [0.85, 0.95, 1.0], rimAmt: 0.9, halo: 0.05, pool: 0.26 };
const ON_VETL = { ...flipLight(LIGHTS.day), rim: [0.7, 0.85, 1.0], rimAmt: 1.2, pool: 0.42, poolTint: [0.5, 0.56, 0.9] };
setLights({ hook: ON_CLOSE, yard: ON_DAY, both: ON_CLOSE, nothing: ON_CLOSE, answer: ON_CLOSE, breath: ON_CLOSE, doors: ON_CLOSE, bell: ON_CLOSE, touch: ON_CLOSE,
  sniff: ON_CLOSE, feel: ON_CLOSE, rings: ON_CLOSE, air: ON_CLOSE, dogs: ON_DAY, study: ON_DAY, newsmell: ON_DAY, later: ON_DAY, vet: ON_VETL, right: ON_VETL, button: ON_DAY, loop: ON_CLOSE, cover: ON_CLOSE });

// ---------------------------------------------------------------- small helpers
function onSnap(t, t0, t1, o) { return clamp(snapRamp(t, t0, t1, o || { pre: 0.05, ant: 0.06, over: 1.22 }), -0.2, 1.4); }
function onK(t, a, d = 0.2) { return clamp((t - a) / d); }
// progress 0..1 of a burst that starts at t0 (0 before it, 1 after: shockLines draws nothing at either end)
function onU(t, t0, d) { return clamp((t - t0) / d); }
function onBump(t, t0, up = 0.07, hold = 0.12, dn = 0.2) { const u = t - t0; return u < 0 ? 0 : u < up ? E.outBack(u / up, 1.8) : u < up + hold ? 1 : 1 - E.inOutSine(clamp((u - up - hold) / dn)); }

// ---------------------------------------------------------------- his face, by the story's clock
const ON_F0 = { eyeOpen: 1.04, pupil: 1, lookX: 0, lookY: 0, browY: 0.1, browTilt: -0.22, mouth: 'flat', mouthOpen: 0, blink: 0, cross: 0, flL: 0, flR: 0 };
function onStory(t) {
  const c = cu(), F = Object.assign({}, ON_F0, { _t: t });
  let both = 0;                                   // both nostrils together (they always go together)
  // the hook: strain toward the ringed side, then BOTH pop on "one"
  const st0 = E.inOutSine(onK(t, c.strain0, 0.42)), rel0 = onK(t, c.both, 0.25);
  F.strain = 0.95 * st0 * (1 - rel0);
  F.scr = 0.5 * st0 * (1 - rel0); F.nDX = 2.6 * st0 * (1 - onK(t, c.pop0, 0.08)); F.cross = 0.85 * st0 * (1 - onK(t, c.nostrils, 0.3));
  if (st0 > 0.3 && t < c.both - 0.09) F.mouth = 'side';
  F.browTilt = lerp(-0.22, -0.75, st0 * (1 - rel0));
  both = lerp(both, 1.25, onSnap(t, c.pop0, c.pop0 + 0.1, { pre: 0.05, ant: 0.1, over: 1.35 }));
  // the yard: fwup, fwup; then he holds and peeks at the hound
  const flap = onBump(t, c.flap1, 0.05, 0.02, 0.16) + onBump(t, c.flap2, 0.05, 0.02, 0.18);
  both += t < c.both ? 0.45 * flap - 0.5 * (Math.max(0, Math.sin(Math.PI * clamp((t - c.flap1 + 0.1) / 0.14))) + Math.max(0, Math.sin(Math.PI * clamp((t - c.flap2 + 0.1) / 0.14)))) : 0;
  const peek = onK(t, c.hound1 - 0.1, 0.12) * (1 - onK(t, c.both - 0.1, 0.1));
  F.lookX = 1.15 * peek; F.lookY = -0.1 * peek; if (peek > 0.3) { F.mouth = 'wavy'; F.browL = 0.9 * peek; }
  // "Both went?" wide open; "Or nothing?" flat: only the eyebrows jump
  both = lerp(both, 1.5, onSnap(t, c.pop1, c.pop1 + 0.1, { pre: 0.05, ant: 0.15, over: 1.25 }));
  if (t >= c.both - 0.09 && t < c.or) { F.mouth = 'press'; F.cross = 0.6; F.browY = 0.5; F.browTilt = 0; F.lookX = 0; F.browL = 0; }
  const fall = E.inOutSine(onK(t, c.fall, 0.16));
  both = lerp(both, 0, fall);
  if (t >= c.or) {
    const try2 = onK(t, c.nothing - 0.1, 0.15) * (1 - onK(t, c.they, 0.2));
    F.strain = 0.8 * try2; F.scr = 0.12 * try2; F.mouth = try2 > 0.3 ? 'press' : 'flat'; F.cross = 0.7 * try2; F.browTilt = 0; F.nDX = 0;
    F.browL = 1.5 * onBump(t, c.brow1, 0.05, 0.08, 0.12) + 1.7 * onBump(t, c.brow2, 0.05, 0.08, 0.12); F.browR = 1.5 * onBump(t, c.brow1 + 0.1, 0.05, 0.08, 0.12) + 1.7 * onBump(t, c.brow2, 0.05, 0.08, 0.12);
  }
  // "take orders": he looks down his nose; BREATHING: a breath in, the doors fly open
  if (t >= c.they - 0.08) { const d = onK(t, c.they + 0.05, 0.2); both = Math.max(both, 0.42 * E.inOutSine(onK(t, c.orders - 0.12, 0.2)) * (1 - onK(t, c.gasp - 0.02, 0.06))); F.cross = 0.95 * d; F.browY = 0.6 * d; F.mouth = t > c.gasp ? 'o' : 'flat'; F.mouthOpen = 0.35 * onK(t, c.gasp, 0.15); F.strain = 0; F.browTilt = 0.3 * d; }
  const o1 = onSnap(t, c.open1, c.open1 + 0.1, { pre: 0.04, ant: 0.12, over: 1.25 });
  both = lerp(both, 1.4, o1);
  if (t >= c.open1) { F.eyeOpen = lerp(1.04, 1.22, onK(t, c.open1, 0.1) * (1 - onK(t, c.each, 0.4))); F.browY = 1.1; F.hairs = 0.8 * (1 - onK(t, c.each, 0.5)); }
  // the doormen named: the doors held open; "but they": shut, all look up; ONE bell: DING
  both = lerp(both, 0.95, E.inOutSine(onK(t, c.each - 0.1, 0.4)));
  both = lerp(both, 0.12, E.inOutSine(onK(t, c.close1, 0.22)));
  if (t >= c.but) { F.mouth = 'flat'; F.mouthOpen = 0; F.lookY = -0.95 * onK(t, c.share, 0.2) * (1 - onK(t, c.bell_in, 0.1)); F.cross = onK(t, c.bell_in, 0.14); F.eyeOpen = 1.06; F.browY = 0.7; F.browTilt = 0.4; }
  both = lerp(both, 1.42, onSnap(t, c.ding1 + 0.03, c.ding1 + 0.12, { pre: 0.03, ant: 0.1, over: 1.28 }));
  if (t >= c.ding1) { F.mouth = 'o'; F.mouthOpen = 0.45; F.browY = 1.2; F.eyeOpen = 1.18; F.red = 0.25; }
  both = lerp(both, 0.1, E.inOutSine(onK(t, c.shut2, 0.25)));
  // the fingertips; SNIFF! ; Feel both jump?
  if (t >= c.touch - 0.08) { F.mouth = 'press'; F.mouthOpen = 0; F.cross = 0.55 * (1 - onK(t, c.feel, 0.2)); F.browY = 0.3; F.browTilt = 0.1; F.eyeOpen = 1.05; F.red = 0; }
  const pr = onK(t, c.press, 0.15) * (1 - onK(t, c.fing_out, 0.15));
  const s1 = onBump(t, c.ding2, 0.06, 0.28, 0.24), s2 = onBump(t, c.ding3, 0.06, 0.34, 0.26);
  F.prL = F.prR = 0.32 * pr * (1 - 0.9 * Math.max(s1, s2));
  both += 1.2 * s1 + 1.3 * s2;
  if (t >= c.ding2) { F.scr = 0.55 * Math.max(s1, s2); F.hairs = Math.max(s1, s2); F.browY = 0.3 + 0.9 * s1; F.sq = 0.5 * s1; }
  if (t >= c.feel - 0.08) { F.browY = 0.6 + 0.6 * s2; F.eyeOpen = 1.05 + 0.18 * onK(t, c.ding3, 0.08); F.mouth = t > c.ding3 ? 'grin' : 'smirk'; F.mouthOpen = t > c.ding3 ? 0.55 : 0; F.lookX = 0; F.cross = 0; }
  // the payoff: the bell, the doors swing open, hold; then the air
  if (t >= c.it - 0.09) { F.mouth = t < c.it + 0.28 ? 'smirk' : 'flat'; F.mouthOpen = 0; F.cross = 0.6 * (1 - onK(t, c.rush, 0.2)); F.browY = 0.7; F.eyeOpen = 1.08; F.scr = 0; F.sq = 0; }
  both = lerp(both, 1.15, t >= c.it ? onSnap(t, c.open4, c.open4 + 0.2, { pre: 0.03, ant: 0.06, over: 1.12 }) : 0);
  if (t >= c.rush) { F.hairs = 1; F.eyeOpen = 1.15; F.browY = 1.1; both += 0.25 * E.outCubic(onK(t, c.rush + 0.06, 0.25)) + 0.06 * Math.sin(t * 38); F.mouth = 'press'; }
  // the hound's half: he is out of the close shots; the button and the loop settle into frame 0
  if (t >= c.dogs - 0.05) { both = 0.95 * onBump(t, c.study - 0.1, 0.1, 0.35, 0.25); F.hairs = 0; F.cross = 0; F.mouth = 'flat'; F.browY = 0.1; F.eyeOpen = 1.04; F.lookX = 0.9 * (1 - onK(t, c.turn, 0.3)); F.lookY = -0.1; F.browTilt = -0.22; }
  if (t >= c.boom - 0.1) { F.browY = 0.9 * (1 - onK(t, c.pick, 0.3)) + 0.1; F.eyeOpen = 1.04 + 0.2 * (1 - onK(t, c.pick, 0.3)); F.mouth = t < c.cone + 0.2 ? 'o' : t < c.pick ? 'smirk' : 'flat'; F.mouthOpen = t < c.cone + 0.2 ? 0.3 : 0; F.lookY = 0; }
  if ((t > c.open1 - 0.25 && t < c.open1 + 0.7) || (t > c.ding1 - 0.2 && t < c.ding1 + 0.5) || (t > c.ding3 - 0.2 && t < c.ding3 + 0.4) || (t > c.pop1 - 0.2 && t < c.pop1 + 0.4) || (t > c.rush - 0.25 && t < c.rush + 0.7) || (t > c.ding2 + 0.2 && t < c.ding2 + 0.6)) F.holdBlink = true;
  if (t >= c.settle) Object.assign(F, ON_F0, { _t: t });
  F.flL = Math.max(0, both); F.flR = Math.max(0, both);
  return F;
}
function onF(t, extra = {}) { return Object.assign(onStory(t), extra); }

// the doormen, by the story's clock
function onDoorState(t) {
  const c = cu();
  const k = onK(t, c.open1 - 0.02, 0.13) * (1 - onK(t, c.in_end + 0.1, 0.1));
  if (k <= 0.001) return null;
  const D = { k, L: {}, R: {} };
  const wide = (a, u = 0.1) => onK(t, a, u);
  // BREATHING: they heave the doors open, then salute
  const h1 = onBump(t, c.open1, 0.06, 0.22, 0.2), sal = wide(c.open1 + 0.36, 0.14) * (1 - wide(c.each - 0.15, 0.15));
  // DING 1: heave; DING 2 and 3: they jump
  const h2 = onBump(t, c.ding1 + 0.02, 0.07, 0.30, 0.2), s1 = onBump(t, c.ding2, 0.06, 0.26, 0.2), s2 = onBump(t, c.ding3, 0.06, 0.3, 0.2), h4 = onK(t, c.open4, 0.14) * (1 - onK(t, c.rush + 0.1, 0.2));
  const heave = Math.max(h1, h2, 0.7 * s1, 0.6 * s2, 0.75 * h4);
  const up = onK(t, c.share, 0.15) * (1 - onK(t, c.touch, 0.1));
  const fear = onK(t, c.press - 0.35, 0.15) * (1 - onK(t, c.fing_out, 0.2));
  for (const [K, s] of [['R', -1], ['L', 1]]) {
    const q = D[K];
    q.heave = heave;
    q.hop = 7 * (Math.sin(Math.PI * clamp((t - c.ding2) / 0.3)) * (t > c.ding2 && t < c.ding2 + 0.3 ? 1 : 0)) + 6 * (Math.sin(Math.PI * clamp((t - c.ding3) / 0.28)) * (t > c.ding3 && t < c.ding3 + 0.28 ? 1 : 0));
    q.sal = sal; q.look = [0, -1 * up - 0.8 * fear + (t > c.rush - 0.1 ? 0.7 : 0)];
    q.tip = K === 'R' ? onBump(t, c.tipL, 0.12, 0.22, 0.16) : onBump(t, c.tipR, 0.12, 0.22, 0.16);
    if (t > c.rush && t < c.in_end + 0.3) q.tip = Math.max(q.tip, onBump(t, c.rush + 0.12 + (s > 0 ? 0.08 : 0), 0.12, 0.3, 0.2));
    q.face = heave > 0.45 ? 'strain' : fear > 0.5 ? 'shock' : 'calm';
    q.sweat = fear > 0.4 ? 1 : h2 > 0.5 ? 0.8 : 0;
    q.dx = 5.5 * fear + 3.5 * heave; q.dy = 0;
    // they step back from the fingertips (the door's handle is under the finger then)
    if (fear > 0.35) q.hold = false;
    q.blink = Math.sin(t * 2.1 + s) > 0.985;
  }
  return D;
}
// the bell, by the story's clock: {k, y: how far above its place, since}
function onBellState(t) {
  const c = cu();
  const k = onK(t, c.bell_in, 0.05) * (1 - onK(t, c.in_end + 0.1, 0.1));
  if (k <= 0.001) return null;
  const last = [c.ding1, c.ding2, c.ding3, c.ding4].filter((x) => t >= x).pop();
  return { k, y: -60 * (1 - E.outBounce(onK(t, c.bell_in, 0.34))), since: last === undefined ? undefined : t - last };
}

// he stands behind the table, his head at (400, 1000)
function onSeat(o = {}) {
  const pose = o.pose || POSES.stand, s = o.s || 1.0, r = rig(pose);
  return Object.assign({ x: ON.headX - s * r.head[0], y: ON.headY - s * r.head[1], s, pose }, o);
}
// the camera on his face: z = zoom, (hx, hy) = the point of his head (head units) at screen (540, sy)
function onFaceCam(st, z, hx = 0, hy = 18, sy = 960) { const p = onHeadPt(st, hx, hy); return { x: p[0], y: p[1] + (960 - sy) / z, zoom: z, rot: 0 }; }
// a close shot: the soft yard, him, his doormen, his bell
function onClose(cam, st, t, o = {}) {
  onCloseBack(cam, t, o);
  applyCam(cam);
  drawCharacter(ctx, st, t, ON_PAL);
  applyCam(cam);
  const D = o.D === undefined ? onDoorState(t) : o.D, B = o.B === undefined ? onBellState(t) : o.B;
  if (o.behind) o.behind();
  if (D) onDoormen(ctx, st, st.face, t, D);
  if (B && B.k > 0.01) actor(() => onInHead(ctx, st, (h) => {
    // the little wooden bracket it sits on, over the bridge
    onBell(h, 0, -9 + B.y, t, { k: B.k, since: B.since, size: 1.1 });
  }));
  if (B && B.since !== undefined) { const p = onHeadPt(st, 0, -12); onDing(p[0], p[1], 13 * st.s, B.since); }
  applyCam(cam);
  if (cam.zoom < 3.8) onTable(t, { noTins: true });
}
// the wide set: the yard, him, the hound, the table
function onWide(cam, st, t, o = {}) {
  onYard(cam, t, o);
  applyCam(cam);
  drawCharacter(ctx, st, t, ON_PAL);
  applyCam(cam);
  if (o.mid) o.mid();
  if (o.hound !== false) onHound(ctx, ON.dogX, ON.dogY, 1.0, t, o.hound || onDog(t));
  if (o.front) o.front();
  onTable(t, o);
}
// the hound, by the story's clock
function onDog(t) {
  const c = cu(), d = { mouth: 'calm', lid: 0.42, look: [-0.3, 0.1], brow: 0, flR: 0, flL: 0 };
  // set up: one nostril, smugly
  const one = onBump(t, c.hound1, 0.12, 0.3, 0.2); d.flR = 1.0 * one; if (t > c.hound1 - 0.3 && t < c.both) { d.mouth = 'smug'; d.brow = 0.8 * one; d.look = [0.1, 0.1]; d.tilt = 0.05 * one; }
  // escalate: two bells, ding, dong
  if (t >= c.dogs - 0.2) {
    d.bells = onK(t, c.bells_in, 0.34) * (1 - onK(t, c.boom + 0.6, 0.1)); d.mouth = 'smug'; d.look = [0, 0.1]; d.brow = 0.5;
    d.sinceR = t >= c.ringR2 ? t - c.ringR2 : t - c.dingR; d.sinceL = t >= c.dongL2 ? t - c.dongL2 : t - c.dingL;
    d.flR = 1.05 * onBump(t, c.dingR, 0.05, 0.10, 0.16) + 0.9 * onBump(t, c.bells + 0.05, 0.06, 0.12, 0.16) + 1.25 * onBump(t, c.dingR2, 0.07, 0.40, 0.10); d.flL = 1.05 * onBump(t, c.dingL, 0.05, 0.10, 0.16) + 0.9 * onBump(t, c.bells + 0.30, 0.06, 0.12, 0.16) + 1.25 * onBump(t, c.dongL2, 0.07, 0.5, 0.2);
    d.tilt = 0.06 * onBump(t, c.dingR, 0.1, 0.1, 0.2) * -1 + 0.06 * onBump(t, c.dingL, 0.1, 0.1, 0.2);
  }
  if (t >= c.in_one) { d.mouth = 'calm'; d.look = [0.9 * (1 - onK(t, c.right1, 0.2)), 0.35]; d.brow = 0.3; d.lid = 0.3; }
  if (t >= c.dingR2) { d.mouth = 'smug'; d.look = [-0.2, 0.2]; }
  // reverse: the vet
  if (t >= c.the_vet - 0.1) {
    const fr = onK(t, c.freeze, 0.5); d.mouth = 'calm'; d.look = [0.85, -0.2 - 0.6 * fr]; d.wide = 0.55 * fr; d.lid = lerp(0.3, 0, fr); d.brow = 0.8 * fr; d.ears = 0.10 * fr + 0.22 * onBump(t, c.swell - 0.02, 0.06, 0.1, 0.25); d.sweat = onK(t, c.swell, 0.3);
    const sw = onK(t, c.swell, 0.95); d.flR = 0.12 * fr + 1.05 * sw * sw + 0.05 * sw * Math.sin(t * 40); d.shake = 0.6 * sw; d.tilt = 0.03 * fr; d.sinceR = undefined; d.sinceL = undefined;
  }
  if (t >= c.boom - 0.02) {
    const b = onSnap(t, c.boom, c.boom + 0.1, { pre: 0.02, ant: 0.1, over: 1.2 });
    d.flR = lerp(0.9, 2.0, b) + 0.05 * Math.sin(t * 55); d.ears = b; d.wide = 1; d.look = [0.2, -0.1]; d.mouth = 'shock'; d.hatUp = 60 * Math.sin(Math.PI * clamp((t - c.boom) / 0.7)); d.hatRot = 0.25 * b; d.shake = 1; d.brow = 1.4; d.sinceR = t - c.boom; d.sweat = 1;
  }
  // the cone
  if (t >= c.cone - 0.02 && t >= c.boom + 0.4) {
    d.cone = onK(t, c.cone, 0.40); d.hands = 1 - E.inCubic(onK(t, c.cone + 0.42, 0.22)); d.mouth = 'calm'; d.ears = 0; d.wide = 0; d.lid = 0.5; d.brow = -0.3; d.hatUp = 0; d.hatRot = 0.12; d.shake = 0; d.flR = 0.85; d.bells = 0; d.sweat = 0; d.look = [-0.9 + 0.9 * onK(t, c.turnhead, 0.2), 0]; d.sinceR = undefined;
  }
  return d;
}
// ---------------------------------------------------------------- the dare: the ring, the words
function onRing(cam, st, f, s, k, t, bad) {
  if (k <= 0.01) return;
  const g = onNoseGeo(f, s), p = toScreen(cam, ...onHeadPt(st, g.nx + s * 1.5, g.ny - 2)), R = (14.5 + 4.2 * g.fl) * cam.zoom * st.s, col = bad > 0.5 ? '#FF3B5C' : '#37E6FF';
  screenSpace();
  const seg = (Math.PI * 2 * R * 0.97) / 10, off = -(t / TLd.duration) * seg * 60;
  paint(() => { ctx.beginPath(); ctx.ellipse(p[0], p[1], R * k, R * 0.94 * k, 0, 0, Math.PI * 2); ctx.setLineDash([seg * 0.66, seg * 0.34]); ctx.lineDashOffset = off; ctx.lineCap = 'butt'; ctx.lineWidth = 22; ctx.strokeStyle = 'rgba(8,12,40,0.8)'; ctx.stroke(); ctx.setLineDash([]); });
  for (const [c, w, a] of [[ctx, 14, 1], [gctx, 22, 0.5]]) { c.save(); c.beginPath(); c.ellipse(p[0], p[1], R * k, R * 0.94 * k, 0, 0, Math.PI * 2); c.setLineDash([seg * 0.66, seg * 0.34]); c.lineDashOffset = off; c.lineCap = 'butt'; c.lineWidth = w; c.strokeStyle = rgba(col, a); c.stroke(); c.restore(); }
  // the arrow: this way
  const ak = k * (1 - bad);
  if (ak > 0.02) {
    const x0 = p[0] + s * (R + 26 + 9 * Math.sin(t * loopW(7))), y0 = p[1];
    paint(() => {
      ctx.save(); ctx.translate(x0, y0); ctx.scale(s * ak, ak);
      ctx.beginPath(); ctx.moveTo(0, -17); ctx.lineTo(52, -17); ctx.lineTo(52, -44); ctx.lineTo(112, 0); ctx.lineTo(52, 44); ctx.lineTo(52, 17); ctx.lineTo(0, 17); ctx.closePath();
      ctx.lineJoin = 'round'; ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(8,12,40,0.85)'; ctx.stroke(); ctx.fillStyle = col; ctx.fill();
      ctx.restore();
    });
  }
}
function onDare(k) {
  if (k <= 0.01) return;
  bigWord('FLARE JUST', 540, 546, 152, '#FFFFFF', k, -0.02);
  bigWord('ONE NOSTRIL', 540, 712, 160, '#FFD447', k, -0.02);
}

// ---------------------------------------------------------------- 1. the dare (DEMO): his face alone, one nostril ringed
function onHookCam(st, lt) { return onFaceCam(st, 5.75 + 0.42 * E.inOutSine(clamp(lt / 1.5)), 0, 18, 1120); }
SC.hook = (lt, t, shot) => {
  const c = cu(), f = onF(t), st = onSeat({ face: f, headDX: t > c.strain0 ? 0.5 * Math.sin(t * 47) * clamp((t - c.strain0) / 0.3) * (1 - onK(t, c.pop0, 0.1)) : 0, headDY: -2.5 * Math.sin(Math.PI * clamp((t - c.pop0) / 0.22)) * (t > c.pop0 ? 1 : 0) });
  const cam = onHookCam(st, lt);
  onClose(cam, st, t, { D: null, B: null });
  const bad = onK(t, c.pop0, 0.06);
  onRing(cam, st, f, 1, 1 + 0.06 * Math.sin(t * 9), t, bad);
  const g = onNoseGeo(f, -1), p = toScreen(cam, ...onHeadPt(st, g.nx, g.ny));
  screenSpace(); shockLines(p[0], p[1], 150, onU(t, c.pop0, 0.50), 9, '#FFD447', 5);
  onDare(1);
  return { capY: 1535 };
};

// ---------------------------------------------------------------- 2. Sniff School opens up: both flap; the hound does ONE
SC.yard = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, f = onF(t);
  const st = onSeat({ face: f, headDY: -5 * (onBump(t, c.flap1, 0.05, 0.02, 0.14) + onBump(t, c.flap2, 0.05, 0.02, 0.14)) });
  if (t >= c.cut_peek) {
    const d = onDog(t), cam2 = onHoundCam(2.9 + 0.16 * E.inOutSine(onK(t, c.cut_peek, 0.75)), 0, 0, 900);
    onYard(cam2, t, { noPups: true });
    applyCam(cam2);
    onHound(ctx, ON.dogX, ON.dogY, 1.0, t, d);
    const h = onHoundNost(d, -1), q = toScreen(cam2, ...onHoundPt(ON.dogX, ON.dogY, 1, d, h.x - 14, h.y));
    onTable(t, { noTins: true });
    screenSpace(); shockLines(q[0], q[1], 130, onU(t, c.hound1 + 0.04, 0.46), 9, '#4DFFB4', 8);
    return { capY: 1500, focus: toScreen(cam2, ON.dogX, ON.dogY) };
  }
  const cam = { x: 552, y: 1004, zoom: 2.02 + 0.10 * E.inOutSine(clamp(lt / D)), rot: 0 };
  onWide(cam, st, t, {});
  // FWUP: a small word off his nose at each flap, and the gusts
  applyCam(cam);
  for (const ft of [c.flap1, c.flap2]) for (const s of [-1, 1]) {
    const u = clamp((t - ft) / 0.34); if (u <= 0 || u >= 1) continue;
    for (let i = 0; i < 3; i++) { const p = onHeadPt(st, s * (66 + 34 * u), 26 + (i - 1) * 15); paint(() => line(ctx, p[0], p[1], p[0] + s * 30 * (1 - u), p[1] + (i - 1) * 7, 7 * (1 - u), 'rgba(255,255,255,0.95)')); }
  }
  [[c.flap1, 92, -38, -0.16], [c.flap2, 100, 34, 0.12]].forEach(([ft, hx, hy, a]) => {
    const k = Math.min(E.outBack(clamp((t - ft) / 0.1), 2.2), E.outCubic(clamp((ft + 0.42 - t) / 0.12)));
    if (t < ft || k <= 0.01) return;
    const p = toScreen(cam, ...onHeadPt(st, hx, hy)); bigWord('FWUP!', p[0], p[1], 74, '#FFD447', k, a);
  });
  return { capY: 1500, focus: toScreen(cam, ...onHeadPt(st, 0, 10)) };
};

// ---------------------------------------------------------------- 3. ECU, low: both wide open
SC.both = (lt, t, shot) => {
  const D = shot.end - shot.start, f = onF(t), st = onSeat({ face: f });
  const cam = onFaceCam(st, 10.6 + 0.5 * E.inOutSine(clamp(lt / D)), 0, 19, 980);
  onClose(cam, st, t, { D: null, B: null });
  for (const s of [-1, 1]) { const g = onNoseGeo(f, s), p = toScreen(cam, ...onHeadPt(st, g.wx + s * g.rx, g.wy)); screenSpace(); shockLines(p[0], p[1], 120, onU(t, cu().pop1, 0.40), 7, '#FF5A6E', 11 + s); }
  return { capY: 1500 };
};

// ---------------------------------------------------------------- 4. CU, 3/4: nothing but the eyebrows (the flash window)
SC.nothing = (lt, t, shot) => {
  const D = shot.end - shot.start, st = onSeat({ face: onF(t), headRot: -0.07 });
  onClose(onFaceCam(st, 5.0 + 0.25 * E.inOutSine(clamp(lt / D)), 21, 8, 1010), st, t, { D: null, B: null, dx: 60, flip: true });
  return { capY: 1470 };
};

// ---------------------------------------------------------------- 5. MCU, high: he looks down his nose, the camera pushes in
SC.answer = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, f = onF(t);
  // two pairs of tiny eyes open in his nostrils on "orders", look about, blink
  f.eyesIn = E.outBack(onK(t, c.orders - 0.02, 0.12), 1.6) * (1 - onK(t, shot.end - 0.02, 0.02)); f.eyesBlink = t > c.from + 0.10 && t < c.from + 0.19; f.eyesLook = Math.sin((t - c.orders) * 9) > 0 ? -1 : 1;
  const st = onSeat({ face: f, headRot: 0.02, headDY: 4 * E.inOutSine(clamp(lt / D)) });
  const z = lerp(4.7, 8.6, E.inOutCubic(clamp((lt - 0.12) / (D - 0.2))));
  onClose(onFaceCam(st, z, 0, 17, 950), st, t, { D: null, B: null, dx: -70 });
  return { capY: 1450 };
};

// the breath itself: plain puffs of air that rush in from both sides of the frame, under the doormen's feet, up into the nostrils
function onBreath(st, f, t, t0, dur) {
  const u0 = t - t0; if (u0 < 0 || u0 > dur + 0.4) return;
  onInHead(ctx, st, (h) => {
    for (const s of [-1, 1]) {
      const G = onNoseGeo(f, s);
      for (let i = 0; i < 9; i++) {
        const u = clamp((u0 - i * (dur / 9)) / 0.36); if (u <= 0 || u >= 1) continue;
        const e = E.inQuad(u), ax = s * (104 + (i % 3) * 5), ay = 62 + ((i * 5) % 7) * 5, bx = s * 34, by = 70, v = 1 - e;
        const x = v * v * ax + 2 * v * e * bx + e * e * G.nx, y = v * v * ay + 2 * v * e * by + e * e * (G.ny + 2);
        if (e < 0.97) onPuff(h, x, y, lerp(8.6, 2.2, e), t, { ph: i, plain: true, a: 0.96 * (1 - clamp((e - 0.62) / 0.35)) });
      }
    }
  });
}
// ---------------------------------------------------------------- 6. CU, low: BREATHING: the doormen fling both open
SC.breath = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, inh = E.inOutSine(onK(t, c.gasp, 0.25)), f = onF(t);
  if (t < c.open1 + 0.01) { f.eyesIn = 1; f.flL = f.flR = Math.max(f.flL, 0.42); }   // still in there, until the doors fly open
  const st = onSeat({ face: f, headDY: -5 * inh });
  const cam = onFaceCam(st, 5.3 + 0.15 * E.inOutSine(clamp(lt / D)), 0, 24, 985);
  onClose(cam, st, t, { B: null, dx: 40, hy: 190 });
  onBreath(st, f, t, c.gasp, 0.75);
  const p = toScreen(cam, ...onHeadPt(st, 0, 22));
  screenSpace(); shockLines(p[0], p[1], 290, onU(t, c.open1, 0.45), 12, '#FFD447', 6);
  return { capY: 1530, focus: p };
};

// ---------------------------------------------------------------- 7. ECU: the left doorman; cut_right: the right one
SC.doors = (lt, t, shot) => {
  const c = cu(), second = t >= c.cut_right, f = onF(t), st = onSeat({ face: f });
  const u = second ? onK(t, c.cut_right, 1.0) : onK(t, shot.start, 0.8), s = second ? 1 : -1;
  const cam = onFaceCam(st, 11.2 + 0.35 * E.inOutSine(u), s * 27, 26, 960);
  onClose(cam, st, t, { B: null });
  return { capY: 1530, focus: toScreen(cam, ...onHeadPt(st, s * 30, 26)) };
};

// ---------------------------------------------------------------- 8. CU, high: they look up; cut_one: the bell drops in; DING
SC.bell = (lt, t, shot) => {
  const c = cu(), ph = t >= c.cut_ding ? 3 : t >= c.cut_one ? 2 : 1, f = onF(t), st = onSeat({ face: f, headDY: 5 * onBump(t, c.bell_in + 0.1, 0.06, 0.04, 0.2), headRot: ph === 1 ? -0.03 : ph === 2 ? 0.04 : 0 });
  let cam;
  if (ph === 1) { const u = E.inOutSine(onK(t, shot.start + 0.1, 0.85)); cam = onFaceCam(st, lerp(6.9, 6.0, u), 0, lerp(34, -22, u), 960); }        // the camera follows their eyes up
  else if (ph === 2) cam = onFaceCam(st, 8.4 + 0.5 * E.inOutSine(onK(t, c.cut_one, 1.1)), 0, 4, 900);                                              // the bell, his crossed eyes
  else cam = onFaceCam(st, 9.0 + 0.5 * E.outCubic(onK(t, c.cut_ding, 0.4)), 0, 24, 960);                                                           // DING: both doors
  onClose(cam, st, t, { dx: ph === 3 ? 60 : -40, flip: ph !== 3, hy: ph === 1 ? 260 : -230 });
  const p = toScreen(cam, ...onHeadPt(st, 0, 22));
  screenSpace(); shockLines(p[0], p[1], 400, onU(t, c.ding1 + 0.02, 0.43), 12, '#FFD447', 14);
  return { capY: 1530, focus: p };
};

// ---------------------------------------------------------------- 9. MCU, low: the fingertips come in on both sides
function onFingers(st, t) {
  const c = cu(), k = onK(t, c.fing, 0.75) * (1 - E.inCubic(onK(t, c.fing_out, 0.28)));
  const jump = Math.max(onBump(t, c.ding2, 0.05, 0.28, 0.22), onBump(t, c.ding3, 0.05, 0.32, 0.24));
  const push = onK(t, c.press, 0.12) * (1 - 1.4 * jump);
  onInHead(ctx, st, (h) => { for (const s of [-1, 1]) { h.save(); h.translate(s * 8.5 * jump, -2 * jump); onFinger(h, s, k, push); h.restore(); } });
}
SC.touch = (lt, t, shot) => {
  const D = shot.end - shot.start, st = onSeat({ face: onF(t), noArms: true, headRot: -0.05 });
  const cam = onFaceCam(st, 4.35 + 0.4 * E.inOutSine(clamp(lt / D)), 0, 26, 930);
  onClose(cam, st, t, { dx: 30, hy: 330 });
  onFingers(st, t);
  return { capY: 1490 };
};

// ---------------------------------------------------------------- 10. ECU: SNIFF!
SC.sniff = (lt, t, shot) => {
  const c = cu(), st = onSeat({ face: onF(t), noArms: true, headDY: -4 * onBump(t, c.ding2, 0.06, 0.25, 0.25) });
  const cam = onFaceCam(st, 8.4 + 0.3 * E.outCubic(clamp(lt / 0.5)), 0, 19, 960);
  onClose(cam, st, t, {});
  onFingers(st, t);
  const p = toScreen(cam, ...onHeadPt(st, 0, 20));
  screenSpace(); shockLines(p[0], p[1], 400, onU(t, c.ding2, 0.45), 12, '#FFD447', 19);
  return { capY: 1540, zblur: 0.03 * popK(t, c.ding2, c.ding2 + 0.2, 0.04, 0.12) };
};

// ---------------------------------------------------------------- 11. CU, 3/4: again: both jump, his eyes go wide
SC.feel = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, st = onSeat({ face: onF(t), noArms: true, headRot: 0.08, headDY: -5 * onBump(t, c.ding3, 0.05, 0.3, 0.25) });
  const cam = onFaceCam(st, 5.5 + 0.25 * E.inOutSine(clamp(lt / D)), 0, 16, 950);
  onClose(cam, st, t, { dx: 70, flip: true, hy: -150 });
  onFingers(st, t);
  const p = toScreen(cam, ...onHeadPt(st, 0, 20));
  screenSpace(); shockLines(p[0], p[1], 260, onU(t, c.ding3, 0.40), 10, '#FFD447', 23);
  return { capY: 1520 };
};

// ---------------------------------------------------------------- the air's guests: a queue under each door, then the rush in
const ON_GUESTS = (() => { const r = mulberry32(44), a = []; for (let i = 6; i >= 0; i--) for (const s of [-1, 1]) a.push({ s, i, x: 15 + i * 7.6 + (r() - 0.5) * 5, y: 47 + i * 7.4 + (r() - 0.5) * 5, ph: r() * 6.28, sz: 6.4 + r() * 1.4, bag: ['#E8304A', '#2F7FE6', '#2FA84A', '#FF9A3C'][Math.floor(r() * 4)] }); return a; })();
function onGuests(st, f, t, t0) {
  const c = cu();
  onInHead(ctx, st, (h) => {
    for (const g of ON_GUESTS) {
      const inK = E.outBack(onK(t, t0 + 0.04 + (6 - g.i) * 0.02, 0.3), 1.3); if (inK <= 0.01) continue;
      const G = onNoseGeo(f, g.s), u = onK(t, c.rush + g.i * 0.115, 0.34), bob = (t < c.ding4 ? 1.0 : 1.5) * Math.abs(Math.sin(t * 7 + g.ph));
      const qx = g.s * (g.x + 60 * (1 - inK)), qy = g.y + 46 * (1 - inK) - bob;
      const e = E.inOutCubic(u), x = lerp(qx, G.nx, e), y = lerp(qy, G.ny + 2, e) + 6 * Math.sin(Math.PI * u), r = g.sz * lerp(1, 0.52, e);
      if (u < 1) actor(() => onPuff(h, x, y, r, t, { ph: g.ph, bag: g.bag, a: 1 - clamp((u - 0.9) / 0.1) }));
      // the first one on the left holds the sign
      if (g.i === 2 && g.s < 0 && u < 0.5) actor(() => {
        const sy = y - 9 - (1 - inK) * 10;
        line(h, x - 3, y - 2, x - 5, sy - 8, 1.1, '#7A4A22'); rrect(h, x - 16, sy - 19, 22, 11.5, 2); h.fillStyle = '#FFFFFF'; h.fill();
        paint(() => { rrect(h, x - 16, sy - 19, 22, 11.5, 2); h.lineWidth = 1.2; h.strokeStyle = '#1E5FA8'; h.stroke(); h.font = '400 8.6px Anton'; h.textAlign = 'center'; h.textBaseline = 'middle'; h.fillStyle = '#1E5FA8'; h.fillText('AIR', x - 5, sy - 13); });
      });
    }
  });
}
// ---------------------------------------------------------------- 12. CU: DING, the doors swing open... 0.1 s EARLY
SC.rings = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, f = onF(t), st = onSeat({ face: f });
  const cam = onFaceCam(st, 5.2 + 0.3 * E.inOutSine(clamp(lt / D)), 0, 34, 975);
  onClose(cam, st, t, { dx: -30, hy: 260 });
  applyCam(cam); onGuests(st, f, t, shot.start);
  return { capY: 1590, overlay: () => {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    const k = E.outBack(onK(t, c.tenth, 0.16), 2) * (1 - onK(t, shot.end - 0.07, 0.05)), k2 = E.outBack(onK(t, c.slam4, 0.12), 2.2) * (1 - onK(t, shot.end - 0.07, 0.05));
    bigWord('0.1 s', 372, 552, 172, '#FFD447', k, -0.03); bigWord('EARLY', 716, 546, 140, '#FFFFFF', k2, -0.03);
    ctx.restore();
  } };
};

// ---------------------------------------------------------------- 13. ECU, low: the guests rush in through both doors
SC.air = (lt, t, shot) => {
  const D = shot.end - shot.start, f = onF(t), st = onSeat({ face: f, headDY: -3 * E.inOutSine(clamp(lt / 0.4)) });
  const cam = onFaceCam(st, 9.2 + 0.7 * E.inOutSine(clamp(lt / D)), 0, 32, 900);
  onClose(cam, st, t, { hy: 260 });
  applyCam(cam); onGuests(st, f, t, shot.start - 2);
  return { capY: 1540, hand: 0.4 };
};

// ---------------------------------------------------------------- 14. CU: the hound and his TWO bells
function onHoundCam(z, hx = 0, hy = 10, sy = 900) { return { x: ON.dogX + hx, y: ON.dogY + hy + (960 - sy) / z, zoom: z, rot: 0 }; }
SC.dogs = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, d = onDog(t), cam = onHoundCam(3.05 + 0.1 * E.inOutSine(clamp(lt / D)), 0, 0, 900);
  onYard(cam, t, { noPups: true });
  applyCam(cam);
  onHound(ctx, ON.dogX, ON.dogY, 1.0, t, d);
  for (const [sd, dt] of [[-1, c.dingR], [1, c.dingL]]) { const p = onHoundPt(ON.dogX, ON.dogY, 1, d, sd * 118, 0); applyCam(cam); onDing(p[0], p[1], 22, t - dt); }
  onTable(t, { noTins: true });
  return { capY: 1500, focus: toScreen(cam, ON.dogX, ON.dogY) };
};

// ---------------------------------------------------------------- 15. MS: the swab and the lemon come in; ONE STUDY: 30 DOGS
function onLemonSwab(t, c, o = {}) {
  const k = E.outBack(onK(t, c.swab, 0.4), 1.2), x1 = ON.dogX + 4 + 380 * (1 - k), y1 = ON.dogY + 176 + 40 * (1 - k), x0 = x1 + 176, y0 = y1 + 66;
  onSwab(ctx, x0, y0, x1, y1, t, { sleeve: [x0 + 330, y0 + 300], s: 0.66, coat: '#F6FAFF' });
  onLemon(ctx, x1 - 2, y1 - 4, 34, t);
  return [x1 - 8, y1 - 34];
}
SC.study = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, st = onSeat({ face: onF(t) });
  const cam = { x: 574, y: 1030, zoom: 1.80 + 0.10 * E.inOutSine(clamp(lt / D)), rot: 0 };
  onWide(cam, st, t, { front: () => { applyCam(cam); onLemonSwab(t, c); } });
  return { capY: 1500, overlay: () => {
    onPill('ONE STUDY: 30 DOGS', 352, 516, 56, onK(t, c.in_one + 0.02, 0.22));
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 0; i < 30; i++) {   // thirty little dogs pop in, eight to a row
      const k = E.outBack(onK(t, c.in_one + 0.14 + i * 0.016, 0.16), 2); if (k <= 0.01) continue;
      const x = 136 + (i % 8) * 58 + (i >= 24 ? 58 : 0), y = 600 + Math.floor(i / 8) * 50, cl = ['#E9B878', '#B9763C', '#F4E2C4', '#8A5632'][(i * 7) % 4];
      ctx.save(); ctx.translate(x, y); ctx.scale(1.22 * k, 1.22 * k);
      for (const sd of [-1, 1]) ellipse(ctx, sd * 17, -2, 7, 14, mixH(cl, '#3A1E10', 0.45), sd * 0.3);
      circle(ctx, 0, 0, 18, cl); ellipse(ctx, 0, 8, 10, 7, '#FFF3E0'); for (const sd of [-1, 1]) circle(ctx, sd * 6.5, -4, 2.7, '#1E1418'); ellipse(ctx, 0, 5, 4, 3, '#1E1418');
      ctx.restore();
    }
    ctx.restore();
  } };
};

// ---------------------------------------------------------------- 16. CU, 3/4: the new smell goes to his RIGHT nostril
function onSmellShot(lt, t, shot, later) {
  const c = cu(), D = shot.end - shot.start, d = Object.assign(onDog(t), { tilt: later ? -0.06 : 0.05 });
  const cam = later ? onHoundCam(3.9 + 0.2 * E.inOutSine(clamp(lt / D)), 30, 30, 900) : onHoundCam(3.35 + 0.16 * E.inOutSine(clamp(lt / D)), 2, 34, 900);
  onYard(cam, t, { noPups: true });
  applyCam(cam);
  onHound(ctx, ON.dogX, ON.dogY, 1.0, t, d);
  onLemonSwab(t, c);
  // the smell: up round one side of the muzzle, clear of the mouth: NEW goes to his right nostril (screen-left), LATER to his left
  const R = (lx, ly) => onHoundPt(ON.dogX, ON.dogY, 1, d, lx, ly), h = onHoundNost(d, -1), hL = onHoundNost(d, 1);
  if (!later) onWisp(R(-26, 138), R(-128, 108), R(h.x - 4, h.y + 10), t, onK(t, c.scent, 0.4), '#FFF27A');
  else onWisp(R(26, 138), R(128, 108), R(hL.x + 4, hL.y + 10), t, onK(t, shot.start, 0.12), '#FFF27A');
  const pR = R(-122, 0), pL = R(122, 0); onDing(pR[0], pR[1], 22, t - c.ringR2); onDing(pL[0], pL[1], 22, t - c.dongL2);
  onTable(t, { noTins: true });
  const q = toScreen(cam, ...R(-62, 46)), qL = toScreen(cam, ...R(62, 46));
  const lk = later ? 0 : onK(t, c.smells - 0.12, 0.14) * (1 - onK(t, shot.end - 0.05, 0.04)), lk2 = later ? onK(t, shot.start + 0.03, 0.1) * (1 - onK(t, shot.end - 0.05, 0.04)) : 0;
  return { capY: 1590, focus: toScreen(cam, ON.dogX, ON.dogY), overlay: () => {
    thinLeader([300, 1176], [q[0], q[1] + 30], lk, '#4DFFB4'); onPill('NEW: HIS RIGHT', 310, 1206, 60, lk, '#4DFFB4');
    thinLeader([640, 1246], [qL[0], qL[1] + 30], lk2, '#7FE9FF'); onPill('LATER: HIS LEFT', 590, 1280, 66, lk2, '#7FE9FF');
  } };
}
SC.newsmell = (lt, t, shot) => onSmellShot(lt, t, shot, false);
SC.later = (lt, t, shot) => onSmellShot(lt, t, shot, true);

// ---------------------------------------------------------------- 17. the held shot: the VET badge over him
function onVetSwab(d, t, in1, k) {
  const x1 = ON.dogX - 84 + 360 * (1 - in1), y1 = ON.dogY + 150, h = onHoundNost(d, -1), n = onHoundPt(ON.dogX, ON.dogY, 1, d, h.x - 6, h.y + h.ry * 0.5);
  onSwab(ctx, x1 + 270, y1 + 66, x1, y1, t, { sleeve: [x1 + 380, y1 + 300], s: 0.62 });
  onWisp([x1 + 2, y1 - 16], [x1 - 34, y1 - 70], n, t, k, '#E0B0FF');
}
SC.vet = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, d = onDog(t);
  const in1 = E.outCubic(onK(t, c.badge - 0.28, 0.34));
  const cam = { x: ON.dogX + 88, y: ON.dogY + 2 - 14 * E.inOutSine(clamp(lt / D)), zoom: 2.25 + 0.16 * E.inOutSine(clamp(lt / D)), rot: 0 };
  onYard(cam, t, { noPups: true, dy: 160 });
  applyCam(cam);
  onVet(ON.dogX + 262 + 380 * (1 - in1), ON.dogY - 96, t, { s: 1.0, badgeK: 1 + 0.25 * onBump(t, c.badge, 0.06, 0.05, 0.2) });
  applyCam(cam);
  onHound(ctx, ON.dogX, ON.dogY, 1.0, t, d);
  // the swab under his nose, the vet's other hand
  applyCam(cam);
  onVetSwab(d, t, in1, onK(t, c.freeze, 0.5));
  onTable(t, { noTins: true });
  return { capY: 1500, focus: toScreen(cam, ON.dogX, ON.dogY) };
};

// ---------------------------------------------------------------- 18. ECU: the RIGHT nostril, giant
SC.right = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, d = onDog(t);
  const cam = onHoundCam(3.45 + 0.25 * E.inOutSine(clamp(lt / D)), -10, 20, 880);
  onYard(cam, t, { noPups: true, dy: 160 });
  applyCam(cam);
  onVet(ON.dogX + 262, ON.dogY - 96, t, { s: 1.0 });
  applyCam(cam);
  onHound(ctx, ON.dogX, ON.dogY, 1.0, t, d);
  onVetSwab(d, t, 1, 1);
  const h = onHoundNost(d, -1), p = toScreen(cam, ...onHoundPt(ON.dogX, ON.dogY, 1, d, h.x, h.y));
  const b = onHoundPt(ON.dogX, ON.dogY, 1, d, -136, 0); onDing(b[0], b[1], 24, t - c.boom, '#FF5A6E');
  // the air rushes into it
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283 + 0.3, u = ((t - c.boom) * 2.6 + i * 0.37) % 1; if (t < c.boom) break; const r0 = lerp(330, 150, u), r1 = r0 + 70 * (1 - u); paint(() => line(ctx, 0, 0, 0, 0, 1, 'rgba(0,0,0,0)')); screenSpace(); paint(() => line(ctx, p[0] + Math.cos(a) * r0, p[1] + Math.sin(a) * r0, p[0] + Math.cos(a) * r1, p[1] + Math.sin(a) * r1, 7 * u + 2, `rgba(255,255,255,${0.75 * u})`)); }
  screenSpace(); shockLines(p[0], p[1], 250, onU(t, c.boom, 0.60), 14, '#FF3B5C', 31);
  return { capY: 1596, focus: p };
};

// ---------------------------------------------------------------- 19. MS, high: the cone
SC.button = (lt, t, shot) => {
  const c = cu(), D = shot.end - shot.start, st = onSeat({ face: onF(t) });
  const cam = { x: 590, y: 990, zoom: 1.70 + 0.06 * E.inOutSine(clamp(lt / D)), rot: 0 };
  onWide(cam, st, t, { dy: -60, pupHop: 1 });
  return { capY: 1500, focus: toScreen(cam, ON.dogX, ON.dogY) };
};

// ---------------------------------------------------------------- 20. the loop: frame 0's framing
SC.loop = (lt, t, shot) => {
  const D = shot.end - shot.start, f = onF(t), st = onSeat({ face: f });
  const cam0 = onHookCam(st, 0), u = E.inOutSine(clamp(lt / (D - 0.3)));
  const cam = { x: cam0.x, y: cam0.y, zoom: lerp(4.6, cam0.zoom, u), rot: 0 };
  onClose(cam, st, t, { D: null, B: null });
  const k = E.outBack(onK(t, shot.start + 0.5, 0.2), 1.6);
  onRing(cam, st, f, 1, k * (1 + 0.06 * Math.sin((t - TLd.duration) * 9)), t, 0);
  onDare(E.outBack(onK(t, shot.start + 0.72, 0.2), 1.6));
  return { capY: 1535 };
};

// ---------------------------------------------------------------- the cover
SC.cover = (lt, t, shot) => {
  const f = Object.assign({}, ON_F0, { _t: 0.4, flL: 1.35, flR: 1.35, strain: 0.9, mouth: 'side', cross: 0.7, browTilt: -0.7, browY: 0.3, scr: 0.2 });
  const st = onSeat({ face: f }), cam = onFaceCam(st, 6.1, 0, 18, 1170);
  onClose(cam, st, 0.4, { D: null, B: null });
  onRing(cam, st, f, 1, 1, 0.4, 0);
  bigWord('FLARE JUST', 540, 520, 160, '#FFFFFF', 1, -0.03);
  bigWord('ONE NOSTRIL', 540, 694, 164, '#FFD447', 1, -0.03);
  return { noCaptions: true };
};

function initScenes2() { initOnWorld(); }
