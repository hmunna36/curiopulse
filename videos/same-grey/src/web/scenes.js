// Which Square Is DARKER: A or B? ♟️ — the shots. Each SC.<id>(lt, t, shot) draws one frame (lt = seconds inside the
// shot, t = seconds in the video) and returns post options for main.js:
//   {glow, push: {k, cx, cy}, blur, zblur, focus, noCaptions, capY, grain, overlay, ...}
// Every beat comes from a cue: cu().name (timeline.json), never a typed-in time.
// Worlds: camp.js (the campsite at night), pb_world.js (the camp table, the raccoon and its cards), td_cast.js (the
// brain), sg_world.js (the test card, the table's board and thermos, the brain's laptop, the clothesline, the meter).
// The test card sits above the seam in every split shot, locked off, drawn in `post.overlay` after every light and grade,
// so A and B stay exactly the same grey on screen.
'use strict';

const cu = () => TLd.cues;
const shOf = (id) => TLd.shots.find((s) => s.id === id) || { id, start: 1e9, end: 1e9 };

// ---------------------------------------------------------------- the light of each place
const SG_CAMP = { ...LIGHTS.lanterns, keyFrom: [0.6, -0.8], rim: [1.0, 0.7, 0.4], rimFrom: [0.85, -0.35], rimAmt: 1.1, pool: 0.45 };
const SG_HEAD = { ...LIGHTS.inside, rim: [1.0, 0.6, 0.9], rimAmt: 1.0 };
setLights({ hook: SG_CAMP, hookb: SG_CAMP, answer: SG_CAMP, same: SG_CAMP, brain: SG_HEAD, slide: SG_CAMP, twins: SG_CAMP,
  back: SG_CAMP, lighten: SG_HEAD, shirts: SG_CAMP, meter: SG_CAMP, white: SG_CAMP, button: SG_CAMP, loop: SG_CAMP, cover: SG_CAMP });

function sgBlink(tt, w = 0.45) { const u = ((tt * loopW(w) / (Math.PI * 2) + 0.3) % 1 + 1) % 1; return u < 0.03 ? Math.sin(u / 0.03 * Math.PI) : 0; }
const r_ = (tt, a, b, e = E.inOutCubic) => (tt < 0 ? 0 : ramp(tt, a, b, e));
const pk_ = (tt, a, b, i = 0.08, o = 0.12) => (tt < 0 ? 0 : popK(tt, a, b, i, o));

// ---------------------------------------------------------------- the world below the seam: him at the camp table
const SGW = { hx: 560, hy: 1612, hs: 1.0, tableY: 1352, tableFront: 1600, board: [520, 1470], lamp: [930, 1430], rac: [196, 1404], racS: 0.78 };
// the frame-0 look: his eyes up at the card (the board), chin on his fist
const SG_LOOK_A = { lookX: -0.75, lookY: -0.95 }, SG_LOOK_B = { lookX: 0.45, lookY: -1.0 };
function sgPose(k = {}) {
  const p = JSON.parse(JSON.stringify(POSES.stand));
  p.lean = k.lean || 0;
  p.armR = { a: 0.32, b: 0.5 }; p.armL = { a: 0.32, b: 0.5 };   // his forearms on the table (behind its edge)
  if (k.shrug) { const s = k.shrug; p.armL = { a: lerp(p.armL.a, 1.15, s), b: lerp(p.armL.b, -1.25, s) }; p.armR = { a: lerp(p.armR.a, 1.15, s), b: lerp(p.armR.b, -1.25, s) }; }
  p.hand = 'open';
  return p;
}
function sgHero(cam, t, S) {
  const st = { x: SGW.hx, y: SGW.hy, s: SGW.hs, pose: sgPose(S.pose || {}), face: S.face, headRot: S.hrot || 0, headDX: S.hdx || 0,
    headDY: 2 * Math.sin(t * loopW(1.6)) + (S.hdy || 0), noLegs: true };
  const fire = 0.9 + 0.1 * Math.sin(t * 11) + 0.05 * Math.sin(t * 23.7);
  const r = charLayer(cam, st, t, {
    pal: CAMPPAL, ambient: 0.06,
    post: (c) => {
      c.save(); c.globalCompositeOperation = 'source-atop';
      const g = c.createRadialGradient(SGW.lamp[0], SGW.lamp[1] - 60, 40, SGW.lamp[0], SGW.lamp[1] - 60, 700);
      g.addColorStop(0, rgba('#FFB060', 0.4 * fire)); g.addColorStop(0.5, rgba('#FF8A3C', 0.14 * fire)); g.addColorStop(1, rgba('#FF7A2C', 0));
      c.fillStyle = g; c.fillRect(-3000, -1000, 7000, 5000);
      c.restore();
    },
  });
  gctx.save(); gctx.setTransform(1, 0, 0, 1, 0, 0); gctx.globalCompositeOperation = 'destination-out';
  gctx.drawImage(layerC, 0, 0, W / 2, H / 2); gctx.restore();
  return { r, st, head: toWorld(st, r.head) };
}
// the lantern on the table (a practical light, in the glow layer)
function sgLantern(x, y, s, t) {
  const c = ctx, fl = 0.9 + 0.07 * Math.sin(t * 9.3) + 0.04 * Math.sin(t * 21.1);
  c.save(); c.translate(x, y); c.scale(s, s);
  ellipse(c, 0, 4, 46, 10, 'rgba(40,16,8,0.45)');
  rrect(c, -34, -12, 68, 16, 6); c.fillStyle = '#2C3A4A'; c.fill();
  rrect(c, -26, -96, 52, 86, 14); c.fillStyle = 'rgba(255,214,140,0.95)'; c.fill();
  for (const sx of [-26, 26]) line(c, sx, -96, sx, -12, 6, '#2C3A4A');
  rrect(c, -32, -108, 64, 16, 7); c.fillStyle = '#2C3A4A'; c.fill();
  c.beginPath(); c.arc(0, -120, 18, Math.PI, 0); c.lineWidth = 4; c.strokeStyle = '#2C3A4A'; c.stroke();
  ellipse(c, 0, -52, 9, 20, '#FFF6D8');
  c.restore();
  softDot(gctx, x, y - 52 * s, 150 * s * fl, '#FFB45A', 0.75);
  softDot(gctx, x, y - 52 * s, 50 * s, '#FFF0C0', 0.9);
}

// ---------------------------------------------------------------- the whole story's state at video time tt
// tt < 0: the loop's last frames (= frame 0)
function sgS(tt) {
  const c = cu(), S = {};
  const r = (a, b, e) => r_(tt, a, b, e), pk = (a, b, i, o) => pk_(tt, a, b, i, o);
  const end = c.end, back = tt < 0 ? 0 : r(end - 0.62, end - 0.12, E.inOutSine);
  // ---- the card: B lifts on "Slide B", slides over to A by "twins", slides home on "Slide it back", sinks in
  S.lift = r(c.slide - 0.05, c.slide + 0.25, E.outBack) * (1 - r(c.back_end + 0.1, c.back_end + 0.32));
  S.slide = r(c.sb - 0.05, c.twins - 0.12, E.inOutSine) * (1 - r(c.back_w - 0.1, c.back_end + 0.08, E.inOutSine));
  S.twinRing = pk(c.twins - 0.03, shOf('back').start + 0.15, 0.1, 0.15);
  S.badges = 1;
  S.dare = tt < 0 ? 1 : Math.max(1 - r(c.ans - 0.2, c.ans + 0.05), r(shOf('loop').start, shOf('loop').start + 0.25));   // DARKER? on the card
  S.sameStamp = pk(c.grey - 0.08, shOf('brain').start - 0.02, 0.1, 0.12);   // SAME GREY thumps on with "grey"
  S.greyRing = pk(c.same - 0.06, c.grey_end + 0.45, 0.08, 0.2);                  // "Same": both squares ringed, side by side
  S.bRing = pk(c.sb - 0.06, c.sb + 0.4, 0.06, 0.2);                                // "B": the sticker flashes as it sets off
  S.shadowTag = pk(c.shadow2 - 0.05, shOf('shirts').start - 0.05, 0.12, 0.1);
  // ---- the raccoon's card: A (beat 1), dropped on "twins" (beat 2), A again on the button (beat 3)
  S.racCard = r(c.ans - 0.12, c.ans + 0.25, E.outBack) * (1 - r(c.twins + 0.1, c.twins + 0.4, E.inCubic)) + r(c.help - 0.05, c.help + 0.35, E.outBack);
  S.racCard = clamp(S.racCard);
  // ---- his face
  const up = { ...FACES.calm, ...SG_LOOK_A, eyeOpen: 1.1, mouth: 'flat', mouthOpen: 0.15, browTilt: 0.3, browY: 0.3 };
  let f = { ...up };
  if (tt >= 0) {
    // the hook: A ... B, back and forth (his eyes do the test)
    const sw = r(c.qa - 0.1, c.qa + 0.12) * (1 - r(c.qb - 0.1, c.qb + 0.1)) ;
    const toB = r(c.qb - 0.1, c.qb + 0.12) * (1 - r(c.ans - 0.1, c.ans + 0.15));
    f = lerpFace(f, { ...up, lookX: SG_LOOK_A.lookX, lookY: SG_LOOK_A.lookY, eyeOpen: 1.2, browY: 0.6 }, sw);
    f = lerpFace(f, { ...up, ...SG_LOOK_B, eyeOpen: 1.15, browY: 0.5 }, toB);
    // "A, right?" he nods, smug
    f = lerpFace(f, { ...FACES.grin, lookX: -0.5, lookY: -0.7, eyeOpen: 0.95 }, r(c.right - 0.1, c.right + 0.15));
    // "Same exact grey" his jaw drops
    f = lerpFace(f, { ...FACES.startled, ...SG_LOOK_A, eyeOpen: 1.45, mouth: 'o', mouthOpen: 0.95 }, r(c.same - 0.05, c.same + 0.12));
    // the slide: he leans in and follows the sticker (right-down to left-up)
    const fol = r(c.sb, c.twins - 0.1);
    f = lerpFace(f, { ...FACES.worried, lookX: lerp(0.35, -0.7, fol), lookY: lerp(-0.6, -0.95, fol), mouth: 'o', mouthOpen: 0.35, eyeOpen: 1.2 }, r(c.slide - 0.15, c.slide + 0.1));
    // "twins." shock
    f = lerpFace(f, { ...FACES.shock, lookX: -0.4, lookY: -0.8 }, r(c.twins - 0.03, c.twins + 0.08));
    // "Slide it back" a squint at B going home
    f = lerpFace(f, { ...FACES.annoyed, lookX: 0.3, lookY: -0.9, eyeOpen: 0.7, blink: 0.45, mouth: 'flat' }, r(c.back - 0.1, c.back + 0.2));
    // the button: deadpan at the raccoon, then the facepalm
    f = lerpFace(f, { ...FACES.annoyed, lookX: -0.9, lookY: 0.1, eyeOpen: 0.85, mouth: 'flat', blink: 0.3 }, r(c.knowing - 0.1, c.knowing + 0.2));
    f = lerpFace(f, { ...FACES.drowsy, lookX: -0.2, lookY: 0.3, mouth: 'wavy', mouthOpen: 0.25 }, r(c.help + 0.05, c.help + 0.25));
    f = lerpFace(f, up, r(shOf('loop').start - 0.05, shOf('loop').start + 0.3));
  }
  f.blink = Math.max(f.blink || 0, sgBlink(tt + 0.4));
  S.face = f;
  const lean = tt < 0 ? 0.0 : 0.05 * r(c.slide, c.slide + 0.4) * (1 - r(c.twins, c.twins + 0.2)) - 0.04 * pk(c.twins, c.twins + 0.5, 0.05, 0.3);
  S.pose = { lean, chin: tt < 0 ? 1 : 1 - r(c.same - 0.05, c.same + 0.12) + r(c.back - 0.1, c.back + 0.25), point: 0,
    shrug: tt < 0 ? 0 : 0.85 * r(c.twins + 0.02, c.twins + 0.22, E.outBack) * (1 - r(shOf('back').start - 0.1, shOf('back').start + 0.15)) };
  S.pose.chin = clamp(S.pose.chin);
  S.hrot = tt < 0 ? 0.0 : 0.05 * pk(c.right - 0.05, c.right + 0.5, 0.1, 0.25) - 0.04 * pk(c.twins, c.twins + 0.6, 0.05, 0.3);
  S.hdy = tt < 0 ? 0 : -10 * pk(c.same, c.same + 0.4, 0.05, 0.25) - 14 * pk(c.twins, c.twins + 0.4, 0.05, 0.25) + 8 * pk(c.right, c.right + 0.35, 0.08, 0.2);
  // ---- the raccoon
  let rac = { arms: 'card', card: 'A', cardK: S.racCard, mood: 'smirk', look: [0.6, -0.9], cardCol: '#1C1C26' };
  if (tt >= 0) {
    if (tt >= c.twins - 0.05 && tt < shOf('back').start + 0.4) rac = { ...rac, mood: 'shock', look: [0.4, -0.9], cardRot: 0.4 * r(c.twins, c.twins + 0.3) };
    if (tt >= shOf('button').start) {
      const peek = r(c.knowing, c.knowing + 0.3);
      rac = { ...rac, mood: tt >= c.help + 0.3 ? 'smirk' : 'focus', look: [lerp(-0.6, 0.6, peek), -0.95] };
    }
  }
  if (rac.cardK < 0.12) rac = { ...rac, arms: 'rest' };            // the card is down: its paws rest, its face shows
  rac.blink = sgBlink(tt + 1.1, 0.5); rac.t = tt;
  S.rac = rac;
  return S;
}

// ---------------------------------------------------------------- the cameras below the seam (world coords; subject at screen y ~1560)
const SG_SUBY = 1440;   // his face sits here: below the captions (y 1262), above the title row (y 1640)
function sgCamOn(x, y, zoom, dx = 0) { return { x: x + dx, y: y - (SG_SUBY - H / 2) / zoom, zoom, rot: 0 }; }
// the two-shot: his head and the raccoon's card both at screen y ~1420, small enough to fit the panel
function sgCamTwo(x, zoom) { return { x, y: 1132 - (1420 - H / 2) / zoom, zoom, rot: 0 }; }
const SG_HOOKCAM = () => sgCamOn(SGW.hx + 6, 1132, 2.05);
function sgCam(tt, id) {
  const c = cu(), sh = shOf(id), u = ramp(tt, sh.start, sh.end, E.inOutSine);
  const L = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), zoom: lerp(a.zoom, b.zoom, k), rot: 0 });
  switch (id) {
    case 'hook': return L(SG_HOOKCAM(), sgCamOn(SGW.hx + 4, 1130, 2.18), u);
    case 'hookb': {   // his face from the other side, then (cut_ab, on "A, or B?") his eyes, extreme close, darting A ... B
      if (tt < c.cut_ab) return L(sgCamOn(SGW.hx + 60, 1128, 2.75), sgCamOn(SGW.hx + 56, 1124, 2.9), ramp(tt, sh.start, c.cut_ab));
      return L(sgCamOn(SGW.hx + 2, 1110, 3.9), sgCamOn(SGW.hx + 2, 1108, 4.05), ramp(tt, c.cut_ab, sh.end));
    }
    case 'answer': return L(sgCamTwo(400, 0.95), sgCamTwo(408, 1.0), u);
    case 'same': return L(sgCamOn(SGW.hx, 1146, 1.85), sgCamOn(SGW.hx, 1142, 2.05), u);
    case 'slide': return L(sgCamOn(SGW.hx - 10, 1180, 1.55), sgCamOn(SGW.hx - 14, 1170, 1.75), u);
    case 'twins': return L(sgCamTwo(380, 1.02), sgCamTwo(386, 1.08), u);
    case 'back': return L(sgCamOn(SGW.hx + 20, 1128, 2.6), sgCamOn(SGW.hx + 22, 1126, 2.75), u);
    case 'button': return L(sgCamTwo(360, 0.98), sgCamTwo(372, 1.04), u);
    case 'loop': {
      const k = ramp(tt, c.end - 0.62, c.end - 0.12, E.inOutSine);
      return L(L(sgCamOn(SGW.hx + 2, 1134, 2.0), sgCamOn(SGW.hx + 6, 1132, 2.05), ramp(tt, sh.start, c.end - 0.62)), SG_HOOKCAM(), k);
    }
  }
  return SG_HOOKCAM();
}

// the world below the seam at time tt with camera cam (the card is drawn later, in the overlay)
function sgWorld(tt, t, cam, o = {}) {
  const S = o.S || sgS(tt);
  PB_BGDY = 0;
  pbBack(cam, t, { soft: cam.zoom > 2.4 ? 0.95 : cam.zoom > 1.5 ? 0.82 : 0.65 });
  // the table top and its front face
  applyCam(cam);
  const g = ctx.createLinearGradient(0, SGW.tableY, 0, SGW.tableFront);
  g.addColorStop(0, '#7A4F33'); g.addColorStop(1, '#A06A42');
  ctx.fillStyle = g; ctx.fillRect(-900, SGW.tableY, 2900, SGW.tableFront - SGW.tableY);
  for (let i = 1; i < 3; i++) { const py = SGW.tableY + i * (SGW.tableFront - SGW.tableY) / 3; line(ctx, -900, py, 2000, py, 5, 'rgba(36,18,8,0.7)'); }
  softDot(ctx, SGW.lamp[0], SGW.lamp[1], 380, '#FFB050', 0.22);
  sgLantern(SGW.lamp[0], SGW.lamp[1], 1.1, t);
  // him (behind the props on the table)
  let hero = null;
  if (!o.noHero) hero = sgHero(cam, t, S);
  applyCam(cam);
  ptPennantsSG(cam, t);
  applyCam(cam);
  // the table's front edge over his lower body, then the board and the thermos on it
  ctx.fillStyle = '#5E3A22'; ctx.fillRect(-900, SGW.tableFront, 2900, 50);
  ctx.fillStyle = '#3C2414'; ctx.fillRect(-900, SGW.tableFront + 50, 2900, 800);
  const gt = ctx.createLinearGradient(0, SGW.tableY + 120, 0, SGW.tableFront);
  gt.addColorStop(0, '#8A5A3A'); gt.addColorStop(1, '#A06A42');
  ctx.fillStyle = gt; ctx.fillRect(-900, SGW.tableY + 120, 2900, SGW.tableFront - SGW.tableY - 120);
  sgTableProps(ctx, t, { x: SGW.board[0], y: SGW.board[1], s: 1.05 });
  // the raccoon on the table at the left, with its card
  let rac = {};
  if (!o.noRac) {
    // its crate on the table
    rrect(ctx, SGW.rac[0] - 96, SGW.rac[1] - 4, 192, 120, 8); ctx.fillStyle = '#8A5A34'; ctx.fill();
    for (let k = 1; k < 3; k++) line(ctx, SGW.rac[0] - 96, SGW.rac[1] - 4 + k * 40, SGW.rac[0] + 96, SGW.rac[1] - 4 + k * 40, 4, '#5A3A20');
    line(ctx, SGW.rac[0] - 96, SGW.rac[1] - 2, SGW.rac[0] + 96, SGW.rac[1] - 2, 5, '#B07A4A');
    rac = pbRaccoonAt(SGW.rac[0], SGW.rac[1], SGW.racS, S.rac);
  }
  return { S, hero, rac };
}
// camp pennants behind him (world coords)
function ptPennantsSG(cam, t) {
  const c = ctx, y0 = 880, cols = ['#E8343C', '#FFD447', '#2F7FD8', '#4DCB72', '#FF9A3C'];
  const P = [];
  for (let i = 0; i <= 12; i++) { const x = -60 + i * 110; P.push([x, y0 + 46 * Math.sin((i / 12) * Math.PI) + 4 * Math.sin(t * 1.3 + i)]); }
  c.save(); c.globalAlpha = 0.9;
  poly(c, P, 3, '#2A2232');
  for (let i = 0; i < 12; i++) {
    const a = P[i], b = P[i + 1], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 2], sw = 3 * Math.sin(t * 2.1 + i * 1.3);
    c.beginPath(); c.moveTo(a[0] + 8, a[1] + 1); c.lineTo(b[0] - 8, b[1] + 1); c.lineTo(m[0] + sw, m[1] + 58); c.closePath();
    c.fillStyle = cols[i % cols.length]; c.fill();
  }
  c.restore();
}

// ---------------------------------------------------------------- what goes on the card (in the overlay: after every light)
function sgCardOverlay(tt, t, o = {}) {
  const S = o.S || sgS(tt);
  return () => {
    sgPutCard(sgCard({ slide: S.slide, lift: S.lift }));
    sgRail(t);
    // the letters: A at its square; B rides on the sticker
    const a = sgCellC(...SG.A), b = S.lift > 0.01 ? sgStickerC(S.slide) : sgCellC(...SG.B);
    sgLetter('A', a[0], a[1], S.badges);
    sgLetter('B', b[0], b[1] - 14 * S.lift, S.badges, 1 + 0.08 * S.lift);
    if (S.dare > 0.01) sgPill('WHICH IS DARKER?', 540, 1128, '#FFFFFF', S.dare, 46, 0);
    if (S.sameStamp > 0.01) sgStamp('SAME GREY', 300, 1080, '#4DFFB4', S.sameStamp, 70, -0.1);
    // rings drawn OUTSIDE the squares (never on their grey): A and B on "grey", the sticker on "B"
    const ringOut = (P, k, col) => {
      if (k <= 0.01) return;
      const m = [P.reduce((q, p) => q + p[0], 0) / 4, P.reduce((q, p) => q + p[1], 0) / 4];
      const grow = (f) => P.map(([x, y]) => [m[0] + (x - m[0]) * f, m[1] + (y - m[1]) * f]);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.rect(0, 0, W, H); P.slice().reverse().forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.clip('evenodd');
      sgPoly(ctx, grow(1.12 + 0.06 * (1 - clamp(k)))); ctx.lineWidth = 9; ctx.strokeStyle = '#14101E'; ctx.globalAlpha = clamp(k); ctx.stroke();
      ctx.lineWidth = 5; ctx.strokeStyle = col; ctx.stroke();
      ctx.restore();
    };
    ringOut(sgCellPts(...SG.A), S.greyRing, '#4DFFB4');
    ringOut(sgCellPts(...SG.B), S.greyRing, '#4DFFB4');
    if (S.lift > 0.01) ringOut(sgStickerPts(S.slide), S.bRing, '#4DE1FF');
    if (S.twinRing > 0.01) {
      const P = sgCellPts(...SG.A), Q = sgStickerPts(1), k = clamp(S.twinRing);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      for (const R of [P, Q]) { sgPoly(ctx, R.map(([x, y]) => [lerp(a[0], x, 1.18), lerp(a[1], y, 1.18)])); }
      ctx.restore();
      const m = [(a[0] + sgStickerC(1)[0]) / 2, (a[1] + sgStickerC(1)[1]) / 2];
      sgPill('TWINS', m[0] - 40, m[1] - 190, '#4DFFB4', k, 64, -0.06);
    }
    if (S.shadowTag > 0.01) { const P = sgShadowPoly(); const q = P[Math.floor(P.length * 0.25)]; sgPill('SHADOW', clamp(q[0] - 60, 200, 740), clamp(q[1] + 40, 470, 1100), '#B58CFF', S.shadowTag, 50, 0.05); }
    if (o.after) o.after();
    // the flash-forward's window sits over the card: draw it again on top (main.js drew it before the overlay)
    const ff = typeof wkFlashAt === 'function' ? wkFlashAt(t) : null;
    if (ff && ff.win) { ff.ok = true; ff.focus = null; wkFlashWindow(ff, t); }
  };
}

// ---------------------------------------------------------------- the split shots
function sgSplit(lt, t, shot, extra = {}) {
  const tt = t, S = sgS(tt), cam = extra.cam || sgCam(tt, shot.id);
  const R = sgWorld(tt, t, cam, { S, noRac: extra.noRac, noHero: extra.noHero });
  if (extra.draw) extra.draw(R, cam, S);
  const hd = R.hero ? toScreen(cam, R.hero.head[0], R.hero.head[1]) : [540, 1560];
  return { glow: 0.8, grain: 0, capY: 1262, overlay: sgCardOverlay(tt, t, { S, after: extra.after }), focus: [clamp(hd[0], 260, 820), clamp(hd[1], 1240, 1700)] };
}
SC.hook = (lt, t, shot) => sgSplit(lt, t, shot, { noRac: true });
SC.hookb = (lt, t, shot) => sgSplit(lt, t, shot, { noRac: true });
SC.answer = (lt, t, shot) => sgSplit(lt, t, shot, {});
SC.same = (lt, t, shot) => sgSplit(lt, t, shot, { noRac: true });
SC.slide = (lt, t, shot) => sgSplit(lt, t, shot, { noRac: true });
SC.twins = (lt, t, shot) => sgSplit(lt, t, shot, {});
SC.back = (lt, t, shot) => sgSplit(lt, t, shot, { noRac: true });
SC.button = (lt, t, shot) => sgSplit(lt, t, shot, {});
SC.loop = (lt, t, shot) => sgSplit(lt, t, shot, { noRac: true });

// ---------------------------------------------------------------- inside his head: the brain at its laptop
function sgBrainRoom(t) {
  screenSpace();
  const c = ctx, y0 = SG.seam;
  const g = c.createLinearGradient(0, y0, 0, H);
  g.addColorStop(0, '#3A0F4A'); g.addColorStop(0.6, '#5A1A5E'); g.addColorStop(1, '#2A0A36');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#4A1456'; c.beginPath(); c.ellipse(540, H + 260, 760, 560, 0, Math.PI, 2 * Math.PI); c.fill();
  for (let i = 0; i < 7; i++) {
    const px = 80 + ((i * 173) % 920), py = y0 + 90 + ((i * 97) % 380), tw = 0.6 + 0.4 * Math.sin(t * loopW(8) + i);
    softDot(c, px, py, 70, '#FF7AB6', 0.10 * tw); softDot(gctx, px, py, 40, '#FF9AC8', 0.25 * tw);
  }
  // a desk
  c.fillStyle = '#2A0F2E'; c.fillRect(0, 1800, W, 120);
  c.fillStyle = '#6A3A4A'; c.fillRect(0, 1792, W, 12);
}
function sgBrainShot(lt, t, shot) {
  const c = cu(), id = shot.id;
  sgBrainRoom(t);
  screenSpace();
  let lid = 1, sel = 0, bright = 0, mood = 'calm', look = [0.2, 0.6], bx = 250, by = 1500, s = 0.58, lx = 664, ly = 1618, ls = 0.72, push = 1;
  if (id === 'brain') {
    // caught: it is pushing B's brightness up; on PHOTOSHOPPED it looks at us, then slams the lid and whistles
    bright = 1; sel = 1;
    const caught = r_(t, c.photo - 0.05, c.photo + 0.12);
    look = caught > 0.5 ? [-0.2, -0.1] : [0.6, 0.7];
    mood = caught > 0.5 ? (t > c.photo_end ? 'grin' : 'wow') : 'think';
    lid = 1 - r_(t, c.photo_end - 0.08, c.photo_end + 0.1, E.inCubic);
  } else {
    // lighten: it lassoes the shadow ("sees the shadow"), then (cut_screen) its laptop close: BRIGHTNESS up
    lid = r_(t, shot.start, shot.start + 0.35, E.outBack);            // it opens its editor again: here's how
    sel = r_(t, c.sees - 0.1, c.shadow2 + 0.55, E.inOutSine);
    bright = r_(t, c.lightens - 0.05, c.lightens_end + 0.1, E.inOutSine);
    mood = t < c.lightens ? 'calm' : 'grin'; look = [0.6, 0.7];
    if (t >= c.cut_screen) { lx = 520; ly = 1700; ls = 0.95; bx = -999; }
  }
  if (bx > -500) actor(() => erBrain(ctx, bx, by, s, t, { mood, look, armR: [370, 150], armL: [-170, 120] }));
  sgLaptop(ctx, lx, ly, ls, { lid, sel, bright, t });
  if (id === 'brain') {
    const k = pk_(t, c.brain - 0.05, shOf('slide').start - 0.05, 0.1, 0.1);
    sgPill('YOUR BRAIN', 322, 1386, '#FF93B0', k, 34, -0.05);
  }
  if (id === 'lighten' && t >= c.cut_screen) {
    const k = pk_(t, c.lightens + 0.05, shOf('shirts').start - 0.05, 0.1, 0.1);
    sgPill('LIGHTER!', 250, 1395, '#FFD447', k, 52, -0.06);
  }
  return { glow: 0.85, grain: 0, capY: 1262, overlay: sgCardOverlay(t, t, {}) };
}
SC.brain = sgBrainShot;
SC.lighten = sgBrainShot;

// ---------------------------------------------------------------- the clothesline (full frame, no card)
// The board's trick again, on two T-shirts: a tarp behind a clothesline, the tent's soft shadow over its left half, the
// lantern's pool of light on its right half. The WHITE shirt hangs in the shadow, its right sleeve poking out into the
// light; the BLACK shirt hangs in the lamp's pool. Lit by hand (paint, not the light stage), so the eyedropper's chips
// can show what is really on screen: the white shirt in shadow is DARKER than the black one under the lamp.
const SGL = { white: [345, 940], black: [745, 940], lamp: [745, 742], y: 930 };
let SGL_SH = null, SGL_LT = null;
function sgLineInit() {
  // the shadow's mask (world coords, its own canvas: 1080 x 1920 over x 0..1080, y 400..2320 of the world)
  SGL_SH = mkCanvas(W, H);
  const m = SGL_SH.getContext('2d');
  m.translate(0, -400); m.filter = 'blur(14px)';
  m.beginPath(); m.moveTo(-300, 300); m.lineTo(560, 300); m.lineTo(468, 900); m.lineTo(450, 1000); m.lineTo(444, 1130); m.lineTo(416, 1900); m.lineTo(-300, 1900); m.closePath();
  m.fillStyle = '#000'; m.fill();
  // the lamp's light: a warm pool on the right, nothing of it inside the shadow
  SGL_LT = mkCanvas(W, H);
  const l = SGL_LT.getContext('2d');
  l.translate(0, -400);
  const g = l.createRadialGradient(SGL.black[0], SGL.black[1] + 90, 40, SGL.black[0], SGL.black[1] + 90, 560);
  g.addColorStop(0, 'rgba(104,84,58,1)'); g.addColorStop(0.55, 'rgba(76,58,38,1)'); g.addColorStop(1, 'rgba(0,0,0,1)');
  l.fillStyle = g; l.fillRect(0, 300, W, 1700);
  l.setTransform(1, 0, 0, 1, 0, 0); l.globalCompositeOperation = 'destination-out'; l.drawImage(SGL_SH, 0, 0);
}
function sgLineScene(t, cam, o = {}) {
  PB_BGDY = 0;
  pbBack(cam, t, { soft: 0.45 });
  applyCam(cam);
  const c = ctx;
  paint(() => {
    // the tarp on two poles
    line(c, 70, 1460, 70, 640, 14, '#3A2414'); line(c, 1010, 1460, 1010, 640, 14, '#3A2414');
    c.fillStyle = '#C9B48A'; c.beginPath(); c.moveTo(80, 690); c.quadraticCurveTo(540, 720, 1000, 690); c.lineTo(1000, 1400); c.quadraticCurveTo(540, 1380, 80, 1400); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(120,96,60,0.5)'; c.lineWidth = 4;
    for (const fx of [300, 540, 780]) { c.beginPath(); c.moveTo(fx, 705); c.quadraticCurveTo(fx + 14, 1050, fx - 6, 1390); c.stroke(); }
    // the line and the shirts, in their own colours: white and black
    line(c, 70, SGL.y + 8, 1010, SGL.y - 8, 5, '#E2D3B4');
    const sw = 0.02 * Math.sin(t * loopW(2)), sw2 = 0.02 * Math.sin(t * loopW(2) + 1.3);
    sgTee(c, SGL.white[0], SGL.y + 4, 1.08, '#F2F4F8', '#D9DEE8', sw);
    sgTee(c, SGL.black[0], SGL.y - 4, 1.08, '#26262C', '#141418', sw2);
    // the light: the tent's shadow (multiply, cool), then the lamp's pool (added, warm), both soft-edged, on the tarp only
    c.save();
    c.beginPath(); c.moveTo(80, 690); c.quadraticCurveTo(540, 720, 1000, 690); c.lineTo(1000, 1400); c.quadraticCurveTo(540, 1380, 80, 1400); c.closePath(); c.clip();
    c.setTransform(1, 0, 0, 1, 0, 0);
    const k = cam.zoom, ox = W / 2 + (cam.sx || 0) - cam.x * k, oy = H / 2 + (cam.sy || 0) - cam.y * k;
    sgTmp(); const tx = SGL_TMP.getContext('2d');
    tx.setTransform(1, 0, 0, 1, 0, 0); tx.globalCompositeOperation = 'copy'; tx.fillStyle = '#5E626C'; tx.fillRect(0, 0, W, H);
    tx.globalCompositeOperation = 'destination-in'; tx.drawImage(SGL_SH, ox, oy + 400 * k, W * k, H * k);
    c.globalCompositeOperation = 'multiply'; c.drawImage(SGL_TMP, 0, 0);
    c.globalCompositeOperation = 'lighter'; c.drawImage(SGL_LT, ox, oy + 400 * k, W * k, H * k);
    c.restore();
  });
  // the lantern over the black shirt, in the glow layer
  applyCam(cam);
  line(ctx, SGL.lamp[0], 420, SGL.lamp[0], SGL.lamp[1] - 125, 4, '#2C3A4A');
  sgLantern(SGL.lamp[0], SGL.lamp[1], 1.15, t);
  return {};
}
let SGL_TMP = null;
function sgTmp() { if (!SGL_TMP) SGL_TMP = mkCanvas(W, H); }
function sgLabelsLine(t, cam, kW, kB) {
  const w = toScreen(cam, SGL.white[0], SGL.y - 70), b = toScreen(cam, SGL.black[0], SGL.y - 70);
  sgPill('WHITE', clamp(w[0], 210, 860), clamp(w[1], 490, 1500), '#FFFFFF', kW, 54, -0.05);
  sgPill('BLACK', clamp(b[0], 210, 860), clamp(b[1], 490, 1500), '#26262C', kB, 54, 0.05, '#FFFFFF');
}
SC.shirts = (lt, t, shot) => {
  const c = cu(), u = ramp(t, shot.start, shot.end, E.inOutSine);
  const cam = { x: lerp(556, 562, u), y: lerp(1050, 1044, u), zoom: lerp(0.93, 0.97, u), rot: 0 };
  sgLineScene(t, cam);
  // the raccoon on a log in the lamp's light, looking from one shirt to the other
  applyCam(cam);
  ctx.fillStyle = '#4A2C18'; rrect(ctx, 600, 1452, 280, 56, 28); ctx.fill();
  const lk = t < c.shirt + 0.3 ? [-0.8, -0.8] : [0.6, -0.9];
  pbRaccoonAt(740, 1458, 0.58, { arms: 'rest', mood: t < c.shirt + 0.3 ? 'curious' : 'focus', look: lk, t, blink: sgBlink(t + 1.1, 0.5) });
  screenSpace();
  sgLabelsLine(t, cam, pk_(t, c.shirt - 0.25, shOf('meter').start + 1, 0.12, 0.1), pk_(t, c.shirt + 0.05, shOf('meter').start + 1, 0.12, 0.1));
  return { glow: 0.85, capY: 1330 };
};
// the brain's eyedropper samples each shirt on screen; the two chips land side by side: WHITE is the darker one
const SGE = { w: [330, 1050], b: [760, 1045] };   // where it samples (world): the white shirt's chest in shadow, the black one's in the light
function sgDropCam(t) {
  const c = cu();
  return t < c.cut_meter ? { x: 520, y: 1040, zoom: 1.1, rot: 0 } : { x: 560, y: 1036, zoom: 1.16, rot: 0 };
}
SC.meter = (lt, t, shot) => {
  const c = cu(), cam = sgDropCam(t);
  sgLineScene(t, cam);
  screenSpace();
  sgLabelsLine(t, cam, 1, 1);
  return { glow: 0.85, capY: 1265, grain: 0, overlay: () => sgDropOverlay(t, cam) };
};
function sgSample(x, y) {
  const d = ctx.getImageData(Math.round(x) - 6, Math.round(y) - 6, 13, 13).data;
  let r = 0, g = 0, b = 0;
  for (let k = 0; k < d.length; k += 4) { r += d[k]; g += d[k + 1]; b += d[k + 2]; }
  const n = d.length / 4; return [Math.round(r / n), Math.round(g / n), Math.round(b / n)];
}
function sgDropOverlay(t, cam) {
  const c = cu();
  const pw = toScreen(cam, SGE.w[0], SGE.w[1]), pb = toScreen(cam, SGE.b[0], SGE.b[1]);
  // read both colours off the finished frame before anything is drawn on it
  const colW = sgSample(pw[0], pw[1]), colB = sgSample(pb[0], pb[1]);
  const kW = r_(t, c.less - 0.12, c.less + 0.12, E.outBack), kB = r_(t, c.black - 0.12, c.black + 0.12, E.outBack);
  const join = r_(t, c.lamp - 0.2, c.lamp + 0.25, E.inOutCubic);
  // the eyedropper: at the white shirt for "less", the black one for "black"
  const onB = t >= c.black - 0.35;
  const tip = onB ? pb : pw, arrive = onB ? r_(t, c.black - 0.4, c.black - 0.12, E.outCubic) : r_(t, shOf('meter').start, c.less - 0.12, E.outCubic);
  const from = onB ? pw : [pw[0] + 160, pw[1] + 240];
  const ex = lerp(from[0], tip[0], arrive), ey = lerp(from[1], tip[1], arrive);
  if (join < 0.98) sgEyedropper(ex, ey, 1.0, onB ? kB : kW, onB ? (kB > 0.2 ? colB : null) : (kW > 0.2 ? colW : null));
  // the chips: out of each shirt, then side by side, big, at the bottom
  const slotW = [362, 1432], slotB = [718, 1432];
  const chipAt = (p, slot, k) => [lerp(p[0], lerp(p[0] + 40, slot[0], join), clamp(k)), lerp(p[1], lerp(p[1] + 150, slot[1], join), clamp(k))];
  if (kW > 0.01) sgChip(...chipAt(pw, slotW, kW), lerp(0.6, 1, join) * clamp(kW), colW, 'WHITE');
  if (kB > 0.01) sgChip(...chipAt(pb, slotB, kB), lerp(0.6, 1, join) * clamp(kB), colB, 'BLACK');
  const kl = pk_(t, c.lamp + 0.15, shOf('white').start, 0.1, 0.06);
  sgPill('LESS LIGHT', slotW[0], slotW[1] + 166, '#8A9BD0', kl, 34, -0.03, '#141028');
  sgPill('MORE LIGHT', slotB[0], slotB[1] + 166, '#FFC24A', kl, 34, 0.03);
}
SC.white = (lt, t, shot) => {
  const c = cu(), u = ramp(t, shot.start, shot.end, E.inOutSine);
  const cam = { x: lerp(372, 378, u), y: lerp(1080, 1072, u), zoom: lerp(1.42, 1.52, u), rot: 0 };
  sgLineScene(t, cam);
  // he rises into the bottom left (his waist below the frame), squinting at it, then startled
  const f = t < c.look_white ? { ...FACES.confused, lookX: 0.6, lookY: -0.8 } : { ...FACES.startled, lookX: 0.6, lookY: -0.8, mouth: 'o', mouthOpen: 0.6 };
  f.blink = sgBlink(t + 0.4);
  const st = { x: 236, y: 1940, s: 1.0, pose: sgPose({}), face: f, headRot: 0.08, noLegs: true };
  charLayer(cam, st, t, { pal: CAMPPAL, ambient: 0.12 });
  screenSpace();
  const k = pk_(t, c.look_white - 0.05, shot.end + 1, 0.12, 0.1);
  sgStamp('STILL WHITE', 560, 640, '#FFFFFF', k, 76, -0.08);
  return { glow: 0.85, capY: 1265 };
};

// ---------------------------------------------------------------- the cover: the board, the two letters, his puzzled look up
SC.cover = (lt, t, shot) => {
  const R = sgSplit(lt, 0.0, { id: 'hook', start: 0, end: 1.6 }, { noRac: true });
  const base = R.overlay;
  R.overlay = () => { base(); sgPill('WHICH IS DARKER?', 540, 1112, '#FFD447', 1, 70, -0.03); };
  R.noCaptions = true;
  return R;
};

function initScenes2() { initCamp(); initSG(); sgLineInit(); }
