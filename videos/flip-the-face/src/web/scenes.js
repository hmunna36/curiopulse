// flip-the-face (24 Dec 2026): the shots. Every beat comes from a cue: cu().name (timeline.json).
'use strict';
const cu = () => TLd.cues, UD = () => TLd.duration;
const UFEERIE = { tint: '#FF3A1E', tintA: 0.12, keep: 0.8, sat: 1.18, bright: 0.98, pool: 0.5 };   // the awful face: the edges fall away, its colours stay
const UFWARM = { key: [-0.42, -0.62, 0.62], keyTint: [1.08, 1.02, 0.92], rimFrom: [0.85, -0.35], rim: [1.0, 0.72, 0.42], rimAmt: 1.2 };
setLights({
  hook: UFWARM, flip: UFWARM, loop: UFWARM, button: UFWARM, cover: UFWARM,
  answer: { ...UFWARM, rim: [0.55, 0.78, 1.0] }, upside: { ...UFWARM, rim: [0.55, 0.78, 1.0] },
  stop: UFWARM, wheel: UFWARM, side: UFWARM, right: { ...UFWARM, rim: [0.5, 0.7, 1.0] },
  why: LIGHTS.room, count: LIGHTS.room, two: LIGHTS.room, fine: LIGHTS.room, alarm: (lt, t) => ({ ...LIGHTS.room, rim: [1.0, 0.25, 0.3], rimAmt: 1.5 + 0.8 * Math.sin(t * 26) }),
  chimp: LIGHTS.day, chimp2: LIGHTS.day,
});

// ---------------------------------------------------------------- him
function ufLife(t, k = 1) {                              // blinks and eye darts (acting.js' clocks), a breath in the smile
  const d = typeof actDartAt === 'function' ? actDartAt(((t % UD()) + UD()) % UD()) : [0, 0], q = Array.isArray(d) ? d : [d.x || 0, d.y || 0];
  return { blink: t > 0.7 && t < UD() - 0.8 ? actBlinkAt(t) : 0, lookX: 0.45 * q[0] * k, lookY: 0.35 * q[1] * k, mo: 0.93 + 0.07 * Math.sin(t * loopW(4)) };
}
const ufBounce = (t) => (t <= 0 ? -1 : -Math.cos(10.5 * t) * Math.exp(-3.4 * t));     // he has just come down the flue; -1 = pulled up, on frame 0 and before
function ufHang(t, o = {}) {                             // him in the chimney, upside down, his eyes and mouth turned round in his face
  const b = ufBounce(t), y = UF_HD[1] + 44 * b + 5 * Math.sin(t * loopW(1.7)), x = UF_HD[0] + 7 * Math.sin(t * loopW(1.3)), rot = Math.PI + 0.02 * Math.sin(t * loopW(1.3));
  const lk = lookHeroBegin(ctx, { x, y: y + 250 * UF_S * 0.5, s: UF_S * 0.5 });
  try { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(UF_S, UF_S * (1 + 0.035 * b)); ufSanta(ctx, t, Object.assign({ fe: 1, fm: 1, swing: 0.26 * Math.sin(t * loopW(2.6) + 0.5) }, ufLife(t), o)); if (o.stick) o.stick(ctx); ctx.restore(); } finally { lookHeroEnd(lk); }
  return [x, y];
}
function ufSoot(t, t0, n = 26) {                         // soot shaken loose above him
  if (t < t0 || t > t0 + 1.6) return;
  for (let i = 0; i < n; i++) { const a = t - t0 - hash(i) * 0.25; if (a < 0) continue; const sd = i % 2 ? 1 : -1, x = 540 + sd * (318 + 84 * hash(i + 7)), y = 330 + 200 * a + 620 * a * a, r = 3 + 6 * hash(i + 3); if (y < 1640) circle(ctx, x + 10 * Math.sin(a * 6 + i), y, r, '#2A1614'); }
}
// the mark FINE, stuck on the end of his hat's trim (head units, turned with him)
const ufStick = (t, k) => (c) => { c.save(); c.translate(-65, -37); c.rotate(Math.PI + 0.16); c.scale(1 / UF_S, 1 / UF_S); ufBadge(c, 0, 0, 0.94, 0, 'FINE', k); c.restore(); };
const ufPop = (t, t0, d = 0.16) => (t < t0 ? 0 : lerp(1.7, 1, E.outCubic(clamp((t - t0) / d))));     // something slammed on: from big to its size

function ufHookScene(t, cam) {
  applyCam(cam);
  const c = cu(), k = t < 0 ? 0 : ufPop(t, c.fine0 - 0.02);
  ufChimney(t, () => { ufSoot(t, 0.02); ufHang(t, { stick: ufStick(t, k), browY: 0.25 + 0.5 * ramp(t, c.fine0 - 0.12, c.fine0 + 0.02) }); });
}
SC.hook = (lt, t) => {
  const z = 1.055 + 0.035 * ramp(Math.max(0, t), 0, 1.5, E.inOutSine);
  ufHookScene(t, { x: 540, y: 1008 - 8 * ramp(Math.max(0, t), 0, 1.5), zoom: z, rot: 0 });
  return { glow: 0.8 };
};
SC.loop = (lt, t) => SC.hook(0, t - UD());

// the chimp beside him, hanging head down from the garland; k = how far it has dropped in, y = how hard it yells
function ufHangChimp(t, k, yell, x = 1048) {
  const s = 1.24, y = 520 - 620 * (1 - k) + 6 * Math.sin(t * 5), tr = yell * 5 * Math.sin(t * 60);
  const hands = yell > 0.3 ? { armL: { to: [-84, -206], hand: 'flat', ang: -1.5, el: 46, ey: 30 }, armR: { to: [84, -206], hand: 'flat', ang: -1.64, el: 46, ey: 30 }, armsTop: true } : { armL: { to: [-120, -250], hand: 'flat' }, armR: { to: [96, -80] } };
  ufChimpAt(x + tr, y, s, Math.PI + 0.05 * Math.sin(t * 3.1), Object.assign({ mood: yell > 0.3 ? 'scream' : 'calm', look: [-0.9, 0.1], tip: -0.5 + 0.2 * Math.sin(t * 5), footL: [-40, -14], footR: [40, -14] }, hands));
}
SC.flip = (lt, t) => {
  const c = cu(), m = ramp(t, c.phone_end - 0.06, c.phone_end + 0.42, E.inOutCubic), yl = ramp(t, c.yell, c.yell + 0.08);
  const cam = { x: lerp(566, 648, m), y: lerp(962, 985, m), zoom: lerp(1.22 + 0.03 * lt, 0.92, m), rot: 0 };
  applyCam(cam);
  ufChimney(t, () => { ufHang(t, { stick: ufStick(t, 1), lookX: 0.2 * m, browY: 0.4 }); });
  if (t > c.chimpin - 0.05) ufHangChimp(t, snapRamp(t, c.chimpin, c.chimpin + 0.34, { over: 1.3 }), yl);
  // for whoever has turned the phone: a card they can read
  const bk = c.roll - 0.62, pop = (a) => (t < a ? 0 : E.outBack(clamp((t - a) / 0.18), 2));
  if (t < bk) ufCard(ctx, 541, 1228, 340, 176, Math.PI - 0.05, ['OOPS!'], '#E8283A', pop(c.yell + 0.04)); else ufCard(ctx, 541, 1228, 400, 190, Math.PI + 0.04, ['FLIP BACK!'], '#0B8F56', lerp(0.6, 1, pop(bk)));
  screenSpace();
  const turns = snapRamp(t, c.flip - 0.02, c.flip + 0.42, { over: 1.3 });      // half a turn, and it stays that way up
  ufFlipPair(228, 1128, 0.86, E.outBack(clamp((t - c.now + 0.02) / 0.2), 2) * (1 - ramp(t, c.phone_end + 0.12, c.phone_end + 0.26)), turns);
  return { glow: 0.8 };
};
const UCAMR = { x: 640, y: 684, zoom: 0.95, rot: Math.PI };       // the room the other way up
SC.answer = (lt, t) => {
  const c = cu(), k = E.inOutCubic(clamp((t - c.roll) / 0.32));
  const cam = { x: lerp(648, UCAMR.x, k), y: lerp(985, UCAMR.y, k), zoom: lerp(0.92, UCAMR.zoom, k) - 0.10 * Math.sin(Math.PI * k) + 0.075 * snapRamp(t, c.mouth - 0.20, c.mouth + 0.02, { over: 1.4 }), rot: Math.PI * k };
  applyCam(cam);
  const dE = E.outBack(clamp((t - c.eyes + 0.16) / 0.18), 1.6), dM = E.outBack(clamp((t - c.mouth + 0.17) / 0.18), 1.6);
  ufChimney(t, () => { ufHang(t, { dE: clamp(dE, 0, 1.2), dM: clamp(dM, 0, 1.2), browY: 0.5, lookX: 0, blink: 0, stick: k < 1 ? ufStick(t, 1) : null }); });
  ufHangChimp(t, 1, 1);
  ufCard(ctx, 541, 1228, 340, 176, Math.PI - 0.05, ['OOPS!'], '#E8283A', 1);      // now everybody can read it
  screenSpace();
  if (k >= 1) { const a = t - c.roll - 0.32; ufBadge(ctx, 352 - 60 * a, 600 + 60 * a + 2300 * a * a, 0.97, -0.16 - 2.6 * a, 'FINE', 1); }   // the mark comes off and falls
  return { glow: 0.8, mood: k > 0.5 ? UFEERIE : undefined, rotblur: k > 0.02 && k < 0.98 ? 0.16 : 0 };
};
SC.upside = (lt, t) => {
  const c = cu(), back = c.back, tw = [c.tw1, c.tw2, c.tw3], sh = 0.035 * ramp(t, c.upside - 0.05, c.upside + 0.1) * Math.sin(t * 46);
  const turn = (k) => (t < tw[0] - 0.06 ? 1 + sh * (k === 1 ? -1 : 1) : t < back ? 1 - snapRamp(t, tw[k], tw[k] + 0.17, { pre: 0.05, ant: 0.06, over: 1.5 }) : clamp(snapRamp(t, back + 0.02 * k, back + 0.02 * k + 0.12, { pre: 0.01, over: 2.4 }), 0, 1.3));
  const ok = t > c.set && t < back, rg = t < back ? 1 - ramp(t, c.set + 0.06, c.set + 0.20) : 0;
  applyCam({ x: 540, y: 716 - 4 * lt, zoom: 1.28 + 0.05 * ramp(lt, 0, 1.2, E.inOutSine), rot: Math.PI });
  ufChimney(t, () => { ufHang(t, { feL: turn(0), fe: turn(1), fm: turn(2), dE: rg, dM: rg, browY: ok ? 1 : 0.4, lookX: 0, lookY: 0, blink: 0 }); });
  screenSpace();
  if (ok) { const a = clamp((t - c.set) / 0.42); for (let i = 0; i < 6; i++) { const q = -2.6 + i * 0.95, r = 350 + 70 * a; ufStar(540 + Math.cos(q) * r, 770 + Math.sin(q) * r * 1.05, 40 * Math.sin(Math.PI * clamp(a * 0.9 + 0.1)), '#FFF3B0'); } }
  return { glow: 0.8, focus: [540, 780], noCaptions: t > c.set - 0.04, mood: t < c.set || t > back + 0.1 ? UFEERIE : 'warm' };
};
function ufStar(x, y, r, col) { if (r < 1) return; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, q = i % 2 ? r * 0.3 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); ctx.fillStyle = col; paint(() => ctx.fill()); wkGlowAt(x, y, r * 1.6, '#FFE07A', 0.4); }

// ---------------------------------------------------------------- the peppermint wheel
const UWH = [640, 760, 330];
const ufTurnK = (t) => clamp((t - cu().turn0) / (cu().turn1 - cu().turn0));
function ufWheelFace(t, o = {}) { return (c) => { c.scale(2.72, 2.72); ufHead(c, Object.assign({ fe: 1, fm: 1, pom: false }, ufLife(t, 0.4), o)); }; }
function ufWheelScene(t, cam, o = {}) {
  applyCam(cam);
  const c = cu(), k = ufTurnK(t), rot = Math.PI + Math.PI * k;
  ufParlour(t, { treeX: 1130, winX: -90, winY: 330, tree: o.tree !== false });
  ufGift(ctx, 216, 1560, 330, 200, '#8A3FD1', '#FFD447'); ufGift(ctx, 214, 1356, 250, 160, '#FF7A2F', '#FFFFFF'); ufGift(ctx, 960, 1580, 230, 170, '#E8283A', '#FFE9A8');
  ufWheel(UWH[0], UWH[1], UWH[2], rot, t, ufWheelFace(t, o.face), {});
  if (o.chimp) o.chimp(rot, k);
}
SC.stop = (lt, t) => {
  const c = cu(), up = snapRamp(t, c.stopw - 0.26, c.stopw - 0.02, { over: 1.7, pre: 0.08 });
  ufWheelScene(t, { x: 556, y: 905 - 14 * lt, zoom: 0.97 + 0.03 * lt, rot: 0 }, { chimp: () => {
    const h = [lerp(-84, -66, up), lerp(-40, -286, up)];
    ufChimpAt(244, 1196, 1.12, -0.03, { mood: up > 0.5 ? 'sly' : 'calm', look: [0.3, 0], tip: 0.6 + 0.2 * Math.sin(t * 5), armR: { to: [118, -236], hand: 'fist', el: 22 }, armL: { to: h, hand: 'fist', el: 44, ey: 40 } });
    ufStopSign(244 + h[0] * 1.12 - 10, 1196 + h[1] * 1.12, 0.84, -0.16 - 0.9 * (1 - up) + 0.03 * Math.sin(t * 9), clamp(up * 1.2, 0, 1));
  } });
  return { glow: 0.85 };
};
SC.wheel = (lt, t) => {
  const c = cu(), k = ufTurnK(t);
  ufWheelScene(t, { x: 640, y: 893, zoom: 1.31 + 0.05 * k, rot: 0 }, {});
  screenSpace();
  if (t > c.creepy_end + 0.08) { const b = (t - c.creepy_end - 0.08) % 0.34, q = 1 + 0.10 * Math.exp(-b * 12); bigWord('SAY STOP!', 540, 1330, 138 * q, '#FFFFFF', ramp(t, c.creepy_end + 0.08, c.creepy_end + 0.2)); }
  return { glow: 0.85, noCaptions: t > c.creepy_end + 0.08 };      // her words first, then the order, never one over the other
};
SC.side = (lt, t) => {
  const c = cu(), R = UWH[2] * 1.24, a = ramp(t, c.just - 0.06, c.sideways - 0.06, E.inOutCubic), end = Math.PI / 2 + (97 / 180) * Math.PI;
  const cam = { x: 566, y: 915, zoom: 0.94 + 0.02 * lt, rot: 0 };
  ufWheelScene(t, cam, { tree: true, chimp: () => ufChimpAt(150, 1196, 1.0, -0.02 + 0.02 * Math.sin(t * 40), { mood: 'unsure', look: [0.9, -0.5], tip: -0.6, armR: { to: [40, -262], hand: 'flat', ang: -1.9, el: 50, ey: 50 }, armL: { to: [-44, -262], hand: 'flat', ang: -1.2, el: 50, ey: 50 }, armsTop: true }) });
  applyCam(cam);
  const X0 = UWH[0], Y0 = UWH[1], P = (a2, r) => [X0 + Math.cos(a2) * r, Y0 + Math.sin(a2) * r];
  paint(() => {
    ctx.lineCap = 'round';
    const e2 = lerp(Math.PI / 2 + 0.05, end - 0.10, a), h = P(e2 + 0.075, R), T = e2 + 0.075 + Math.PI / 2;
    for (const [w, col, z] of [[30, '#0B0B1A', 1.3], [17, '#FFD447', 1]]) { ctx.beginPath(); ctx.arc(X0, Y0, R, Math.PI / 2 + 0.02, e2); ctx.lineWidth = w; ctx.strokeStyle = col; ctx.stroke(); ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(T); ctx.beginPath(); ctx.moveTo(34 * z, 0); ctx.lineTo(-20 * z, -30 * z); ctx.lineTo(-20 * z, 30 * z); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.restore(); }
  });
  const k = E.outBack(clamp((t - c.sideways + 0.16) / 0.20), 1.8), F = P(end + 0.06, R);
  if (k > 0.02) { ctx.save(); ctx.translate(F[0], F[1]); ctx.rotate(-0.10); ctx.scale(k, k); line(ctx, 0, 0, 0, -150, 14, '#8C4A1C'); ufRR(ctx, -150, -268, 330, 132, 24, '#FFFFFF'); paint(() => { rrect(ctx, -141, -259, 312, 114, 18); ctx.lineWidth = 6; ctx.strokeStyle = '#E8283A'; ctx.stroke(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#E8283A'; ctx.font = '400 44px Anton'; ctx.fillText('IN THE LAB', 15, -232); ctx.font = '400 66px Anton'; ctx.fillText('STOP: 97°', 15, -178); }); ctx.restore(); }
  screenSpace();
  return { glow: 0.85 };
};
SC.right = (lt, t) => {
  const c = cu(), b = ramp(t, c.right - 0.24, c.right - 0.04) * (1 - ramp(t, c.right + 0.30, c.right + 0.46));
  ufWheelScene(t, { x: 640, y: 838, zoom: 2.18 + 0.16 * lt, rot: 0 }, { tree: false, face: { blink: b, lookX: 0, lookY: 0, mo: 0.86 + 0.14 * ramp(t, c.right, c.right + 0.2), browY: 0.2 + 0.9 * ramp(t, c.right + 0.44, c.right + 0.54, E.outBack) } });
  return { glow: 0.7, focus: [540, 780], mood: UFEERIE };
};

// ---------------------------------------------------------------- FACE CHECK
const UBR = [262, 838, 0.97];
function ufDeskFace(t, o) { return (c) => { c.save(); c.beginPath(); c.rect(-UDW.w / 2, -UDW.h / 2, UDW.w, UDW.h); c.clip(); c.translate(o.x || 0, o.y || 0); c.rotate(o.rot || 0); c.translate(0, 26); c.scale(2.72, 2.72); ufHead(c, Object.assign({ fe: 1, fm: 1 }, ufLife(t, 0.5), o.f || {})); c.restore(); }; }
function ufTick(x, y, k) { if (k < 0.02) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); circle(ctx, 0, 0, 62, '#FFFFFF'); circle(ctx, 0, 0, 53, '#0FA968'); paint(() => { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 17; ctx.strokeStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(-25, 2); ctx.lineTo(-6, 22); ctx.lineTo(27, -20); ctx.stroke(); }); ctx.restore(); }
const ufClipWin = (fn) => (c) => { c.save(); c.beginPath(); c.rect(-UDW.w / 2, -UDW.h / 2, UDW.w, UDW.h); c.clip(); fn(c); c.restore(); };
SC.why = (lt, t, shot) => {                              // three faces the right way up: read, read, read
  const D = (shot.end - shot.start) / 3, i = Math.min(2, Math.floor(lt / D)), u = lt - i * D, x = i === 2 && u > D - 0.12 ? -600 * E.inCubic(clamp((u - D + 0.12) / 0.12)) : 600 * (1 - snapRamp(u, 0.02, 0.20, { pre: 0.01, over: 1.2 })) - (i < 2 ? 600 * E.inCubic(clamp((u - D + 0.12) / 0.12)) : 0), sc = clamp((u - 0.20) / 0.26);
  applyCam({ x: 540, y: 868 - 8 * lt, zoom: 0.985 + 0.025 * lt, rot: 0 });
  ufDesk(t, { face: ufClipWin((c) => { c.translate(x, 34 + 7 * Math.sin(t * 9)); c.scale(3.25, 3.25); ufGuest(c, i, t); }) });
  ufBrain(ctx, UBR[0], UBR[1] - 8 * Math.exp(-u * 9) * (i > 0 ? 1 : 0), UBR[2], t, { mood: 'read', look: [0.95, 0.25 - 0.6 * sc], lean: 0.05, armL: [-120, 196], armR: [170, 176] });
  if (sc > 0.01 && sc < 0.99) { const y = UDW.y - UDW.h / 2 + UDW.h * sc; paint(() => { ctx.fillStyle = 'rgba(120,255,214,0.9)'; ctx.fillRect(UDW.x - UDW.w / 2, y - 6, UDW.w, 12); }); wkGlowAt(UDW.x, y, 190, '#5BFFD0', 0.42); }
  ufTick(UDW.x + 178, UDW.y - 226, u > 0.44 ? E.outBack(clamp((u - 0.44) / 0.14), 2.4) * (1 - ramp(u, D - 0.09, D - 0.02)) : 0);
  ufCounter(t);
  return { glow: 0.8 };
};
SC.alarm = (lt, t) => {
  const c = cu(), inn = snapRamp(lt, 0.02, 0.22, { pre: 0.01, over: 1.3 }), al = ramp(lt, 0.26, 0.34), j = Math.abs(Math.sin(t * 15)) * 20 * al;
  applyCam({ x: 512, y: 800, zoom: 1.12 + 0.04 * lt, rot: 0 });
  ufDesk(t, { alarm: al, txt: al > 0.5 ? 'OOPS!' : 'FACE CHECK', col: al > 0.5 ? '#FF4B5C' : '#5BE37A', face: ufDeskFace(t, { x: 600 * (1 - inn), y: 34 + 5 * Math.sin(t * 5), f: { browY: 0.7 * al * Math.max(0, Math.sin(t * 9)), dE: 0.9 * ramp(t, c.rightway - 0.1, c.rightway + 0.06), dM: 0.9 * ramp(t, c.rightway, c.rightway + 0.16) } }) });
  ufBrain(ctx, UBR[0] + al * 5 * Math.sin(t * 50), UBR[1] + 6, UBR[2], t, { mood: al > 0.5 ? 'alarm' : 'read', look: [0.9, 0], lean: -0.10 * al, cap: 26 * al + j, capRot: 0.10 * al * Math.sin(t * 15), armL: al > 0.5 ? [-190, -90 + 26 * Math.sin(t * 22)] : [-120, 196], armR: al > 0.5 ? [186, -130 + 26 * Math.cos(t * 22)] : [170, 176], el: al > 0.5 ? 56 : 26, still: true });
  ufCounter(t);
  return { glow: 0.85, focus: [420, 800] };
};
const ufDrop = (t) => { const c = cu(); return snapRamp(t, c.ups2 + 0.16, c.ups2 + 0.50, { over: 1.5, pre: 0.01 }); };
SC.count = (lt, t) => {
  const c = cu(), out = ramp(t, c.ups2 - 0.10, c.ups2 + 0.08, E.inCubic), inn = ufDrop(t), n = t < c.counts ? 0 : t < c.counts + 0.24 ? 1 : 2;
  applyCam({ x: 540, y: 858 + 6 * lt, zoom: 1.02 + 0.02 * lt, rot: 0 });
  ufDesk(t, { face: inn > 0.001 ? ufDeskFace(t, { rot: Math.PI + 0.05 * Math.sin(t * 7) * (1 - ramp(t, c.ups2 + 0.4, c.ups2 + 1.2)), y: -34 - 660 * (1 - inn) }) : ufDeskFace(t, { y: 34 + 660 * out }) });
  ufBrain(ctx, UBR[0], UBR[1], UBR[2], t, { mood: t < c.it - 0.05 ? (inn > 0.8 ? 'relief' : 'alarm') : 'count', look: [0.8, -0.1], lean: 0.04, armL: [-120, 196], armR: n ? [196, -96 - 14 * Math.exp(-Math.max(0, t - c.counts - (n > 1 ? 0.24 : 0)) * 12), 'up', n] : [170, 176], armRTop: true, cap: 0, el: n ? 70 : 26 });
  ufCounter(t);
  return { glow: 0.8 };
};
function ufNum(x, y, n, k, col = '#FFD447') { if (k < 0.02) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); circle(ctx, 0, 0, 62, '#0B0B1A'); circle(ctx, 0, 0, 52, col); paint(() => { ctx.font = '400 84px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#0B0B1A'; ctx.fillText(n, 0, 5); }); ctx.restore(); }
SC.two = (lt, t) => {
  const c = cu(), P = (t0) => (t < t0 ? 0 : E.outBack(clamp((t - t0) / 0.18), 2.4));
  const cam = { x: UDW.x, y: 812, zoom: 1.84 + 0.06 * lt, rot: 0 };
  applyCam(cam);
  ufDesk(t, { sign: false, face: ufDeskFace(t, { rot: Math.PI, y: -34, f: { browY: 0.5 * P(c.two) } }) });
  ufNum(UDW.x - 176, UDW.y - 50, '1', P(c.two - 0.05) * 0.72); ufNum(UDW.x + 176, UDW.y - 50, '2', P(c.eyes2 - 0.05) * 0.72); ufNum(UDW.x + 140, UDW.y - 206, '1', P(c.one - 0.05) * 0.72, '#5BE37A');
  return { glow: 0.8 };
};
SC.fine = (lt, t) => {
  const c = cu(), hit = c.stampin, dn = E.inCubic(clamp((t - (hit - 0.20)) / 0.20)), up = ramp(t, hit + 0.14, hit + 0.42, E.inOutCubic);
  applyCam({ x: 560, y: 842, zoom: 1.14 + 0.04 * ramp(t, hit, hit + 0.1), rot: 0 });
  ufDesk(t, { face: ufDeskFace(t, { rot: Math.PI, y: -34 + 10 * Math.exp(-Math.max(0, t - hit) * 9) * (t > hit ? 1 : 0), f: { blink: t > hit && t < hit + 0.2 ? 1 : 0, lookY: 0.4 } }) });
  if (t >= hit) ufBadge(ctx, UDW.x - 6, UDW.y + 160, 1.5, -0.10, 'FINE', ufPop(t, hit, 0.05));
  const sx = lerp(UDW.x - 236, UDW.x - 6, dn) - 236 * up, sy = lerp(UDW.y - 10, UDW.y + 88, dn) - 104 * up - 90 * Math.sin(Math.PI * dn) * (t < hit ? 1 : 0);
  ufBrain(ctx, UBR[0] - 14, UBR[1] + 10, UBR[2], t, { mood: t > hit ? 'smug' : 'count', look: [0.9, 0.3], lean: 0.10, armL: [-120, 196], armR: false, cap: 14 * Math.exp(-Math.max(0, t - hit) * 8) * (t > hit ? 1 : 0) });
  actor(() => { ctx.lineCap = 'round'; ctx.strokeStyle = CHP.green; ctx.lineWidth = 36; ctx.beginPath(); ctx.moveTo(UBR[0] + 116, UBR[1] + 30); ctx.quadraticCurveTo(lerp(UBR[0] + 116, sx, 0.35), sy - 300, sx - 26, sy - 168); ctx.stroke(); line(ctx, sx - 34, sy - 176, sx - 26, sy - 168, 48, CHP.red); });
  ufStamper(ctx, sx, sy + 20, 1.2, -0.06 - 0.3 * up); actor(() => circle(ctx, sx - 2, sy - 132, 25, '#FFB3C8'));
  ufCounter(t);
  if (t > hit) shockLines(UDW.x, UDW.y + 160, 250, clamp((t - hit) / 0.35), 12, '#FFFFFF');
  return { glow: 0.8, focus: [660, 1000] };
};

// ---------------------------------------------------------------- the chimps' touch screen
function ufScreenFace(t, rot, o = {}) { return (c) => { c.save(); c.beginPath(); c.rect(-ULS.w / 2, -ULS.h / 2, ULS.w, ULS.h); c.clip(); c.rotate(rot); c.translate(0, 50); c.scale(2.62, 2.62); ufHead(c, Object.assign({ fe: 1, fm: 1 }, ufLife(t, 0.3), o)); c.restore(); }; }
function ufStool(x, y) { ufRR(ctx, x - 104, y, 208, 34, 15, '#E8283A'); for (const s of [-1, 1]) line(ctx, x + s * 64, y + 36, x + s * 92, y + 330, 20, '#66738F'); line(ctx, x - 78, y + 190, x + 78, y + 190, 16, '#66738F'); }
SC.chimp = (lt, t) => {
  const c = cu(), th = ramp(t, c.chimps - 0.12, c.chimps + 0.05, E.outBack), hop = 16 * Math.abs(Math.sin((t - c.one2) * 7)) * th;
  applyCam({ x: 540, y: 892, zoom: 0.98 + 0.03 * lt, rot: 0 });
  ufLab(t, { face: ufScreenFace(t, Math.PI) });
  ufStool(214, 1150);
  ufChimpAt(214, 1160 - hop, 1.34, 0.02, { mood: th > 0.5 ? 'love' : 'calm', look: [0.9, 0], tip: -0.6 + 0.2 * Math.sin(t * 6), noFeet: false, armR: { to: [lerp(92, 156, th), lerp(-60, -236, th)], hand: 'thumb', el: 44 }, armL: { to: [-104, -70] } });
  ufBadge(ctx, ULS.x + 84, ULS.y + 206, 0.96, -0.14, 'FINE', ufPop(t, c.chimps + 0.10, 0.1));
  return { glow: 0.75 };
};
SC.chimp2 = (lt, t) => {
  const c = cu(), r = snapRamp(t, c.turned, c.turned + 0.26, { over: 1.5, pre: 0.02 }), s = clamp((t - c.scream) / 0.06), w = ramp(t, c.turned + 0.34, c.turned + 0.5), a = Math.max(0, t - c.scream), jump = a < 0.02 ? 0 : 150 * Math.sin(Math.PI * clamp(a / 0.5)) * (a < 0.5 ? 1 : 0), fall = Math.max(0, t - c.fell - 0.1);
  applyCam({ x: 500, y: 846, zoom: 1.03 + 0.02 * lt, rot: 0 });
  ufLab(t, { col: s > 0.5 ? '#FF9A8A' : '#FFC860', face: ufScreenFace(t, Math.PI + Math.PI * r, { browY: 0.8 * s, blink: 0, lookX: -0.7 * s }) });
  ufStool(214, 1150 + 0); ufBadge(ctx, ULS.x + 84 + 40 * fall, ULS.y + 206 + 2200 * fall * fall, 0.96, -0.14 + 3 * fall, 'FINE', 1);
  ufChimpAt(206 + 7 * s * Math.sin(t * 55), 1160 - jump, 1.34, -0.05 * s, { mood: s > 0.3 ? 'scream' : w > 0.5 ? 'unsure' : 'love', look: [0.9, 0], headDX: 16 * w * (1 - s), headRot: 0.10 * w * (1 - s), tip: s ? 0.1 : -0.6 + 0.2 * Math.sin(t * 6), hat: s ? 26 + 60 * Math.exp(-a * 3) * Math.abs(Math.sin(a * 11)) : 0, footL: s > 0.3 && a < 0.55 ? [-66 - 14 * Math.sin(a * 40), 34] : undefined, footR: s > 0.3 && a < 0.55 ? [66 + 14 * Math.sin(a * 40 + 1), 38] : undefined, armsTop: s > 0.3, armL: s > 0.3 ? { to: [-84, -214], hand: 'flat', ang: -1.5, el: 48, ey: 30 } : { to: [-104, -70] }, armR: s > 0.3 ? { to: [84, -214], hand: 'flat', ang: -1.64, el: 48, ey: 30 } : { to: [lerp(156, 96, w), lerp(-236, -70, w)], hand: w > 0.6 ? 'fist' : 'thumb', el: 44 } });
  return { glow: 0.75, focus: [600, 760] };
};

// ---------------------------------------------------------------- the button: the phone, and into its screen
SC.button = (lt, t, shot) => {
  const c = cu(), up = snapRamp(t, c.now2 + 0.02, c.now2 + 0.42, { over: 1.3, pre: 0.01 }), shh = ramp(t, c.someone_end - 0.10, c.someone_end + 0.08, E.outBack), go = E.inOutCubic(clamp((t - (c.and - 0.02)) / (shot.end - 0.04 - (c.and - 0.02))));
  applyCam({ x: 540, y: 960, zoom: 1.0 + 0.02 * lt, rot: 0 });
  ufParlour(t, { treeX: 1010, treeS: 1.1, winX: -20, winY: 380, floor: 1600 });
  const lean = 0.05 * Math.sin(t * 3), s = lerp(0.86, 2.5, go), x = lerp(778, 540, go), y = lerp(lerp(2300, 1000, up), 960, go), rot = lerp(0.09, 0, clamp(go * 1.15));
  ufChimpAt(384, 1340, 1.86, lean * 0.4, { mood: shh > 0.4 ? 'sly' : 'calm', look: [lerp(-0.8, 0.1, up), 0.1], tip: 0.7 + 0.15 * Math.sin(t * 5), armL: { to: [lerp(-92, 2, shh), lerp(-60, -150, shh)], hand: shh > 0.5 ? 'point' : 'fist', ang: shh > 0.5 ? -Math.PI / 2 : undefined, el: 62, ey: 66 }, armR: { to: [lerp(110, (x - 238 * s - 384) / 1.86 - 6, up * (1 - go)), lerp(-60, (y + 96 * s - 1340) / 1.86, up * (1 - go))], hand: 'fist', el: 30, ey: 30 }, armsTop: true });
  screenSpace();
  ufPhone(x, y, s, rot, { off: clamp((go - 0.12) / 0.6) });
  return { glow: 0.8 * (1 - go), noCaptions: go > 0.8 };
};

SC.cover = (lt, t) => {
  const c = cu(); applyCam({ x: 540, y: 946, zoom: 1.24, rot: 0 });
  ufChimney(0.6, () => ufHang(0.6, { blink: 0, lookX: 0, lookY: 0, browY: 0.6, mo: 1 }));
  screenSpace();
  bigWord('FLIP', 392, 1236, 292, '#FFD447', 1, -0.03); bigWord('YOUR PHONE', 520, 1482, 196, '#FFFFFF', 1, -0.03);
  ufFlipSign(790, 1212, 0.92, 0, 1, 0.42);
  return { noCaptions: true, mood: 'warm', hand: 0 };
};
function initScenes2() {}
function afterInit() {                                   // this Short's own first frame, lit but not graded (the phone's screen is graded with the rest)
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.fillStyle = '#05060F'; ctx.fillRect(0, 0, W, H);
  gctx.setTransform(1, 0, 0, 1, 0, 0); gctx.clearRect(0, 0, W / 2, H / 2); gctx.globalAlpha = 1; gctx.globalCompositeOperation = 'source-over';
  lookFrameStart(0); cinemaFrameStart(0); const post = SC.hook(0, 0); lookScene(0); composeGlow(post.glow);
  UF_SNAP = mkCanvas(W, H); UF_SNAP.getContext('2d').drawImage(mainC, 0, 0);
}
