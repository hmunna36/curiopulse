// Frame compositor: runs the active shot, then the light, bloom, the cinema kit (cinema.js), motion blur, captions, grade.
'use strict';

const TLd = window.TL;
let VIGNETTE = null, GRAIN = null;

function shotAt(t) {
  for (const s of TLd.shots) if (t >= s.start - 1e-6 && t < s.end - 1e-6) return s;
  return TLd.shots[TLd.shots.length - 1];
}

function makeVignette() {
  const c = mkCanvas(W, H), x = c.getContext('2d');
  const g = x.createRadialGradient(W / 2, H * 0.46, H * 0.22, W / 2, H * 0.5, H * 0.72);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,12,0.55)');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  return c;
}

function composeGlow(amount) {
  // wide bloom from a quarter-res blur + tight glow from the half-res layer
  bctx.setTransform(1, 0, 0, 1, 0, 0);
  bctx.clearRect(0, 0, W / 4, H / 4);
  bctx.filter = 'blur(7px)';
  bctx.drawImage(glowC, 0, 0, W / 4, H / 4);
  bctx.filter = 'none';
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = amount;
  ctx.filter = 'blur(3px)';
  ctx.drawImage(glowC, 0, 0, W, H);
  ctx.filter = 'none';
  ctx.globalAlpha = amount * 0.75;
  ctx.drawImage(bloomC, 0, 0, W, H);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
}

// motion blur: average n shifted copies (dx, dy = total smear in px)
function dirBlur(dx, dy, n = 10) {
  if (Math.hypot(dx, dy) < 1.5) return;
  tmpx.setTransform(1, 0, 0, 1, 0, 0);
  tmpx.globalCompositeOperation = 'copy'; tmpx.drawImage(mainC, 0, 0); tmpx.globalCompositeOperation = 'source-over';
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1) - 0.5;
    ctx.globalAlpha = 1 / (i + 1);
    ctx.drawImage(tmpC, dx * k, dy * k);
  }
  ctx.globalAlpha = 1;
}
// zoom blur around (cx, cy): amount = relative scale spread (0.1 = 10 %)
function zoomBlur(amount, cx = W / 2, cy = H / 2, n = 10) {
  if (Math.abs(amount) < 0.004) return;
  tmpx.setTransform(1, 0, 0, 1, 0, 0);
  tmpx.globalCompositeOperation = 'copy'; tmpx.drawImage(mainC, 0, 0); tmpx.globalCompositeOperation = 'source-over';
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = 0; i < n; i++) {
    const s = 1 + amount * (i / (n - 1));
    ctx.globalAlpha = 1 / (i + 1);
    ctx.drawImage(tmpC, cx - cx * s, cy - cy * s, W * s, H * s);
  }
  ctx.globalAlpha = 1;
}

// ---------- captions ----------
// Geometry = the Shorts safe area measured on the user's iPhone (30 Sep 2026, reference/visual.md): below y 1000 the
// key-content zone is x 100-870 (the like/comment/share column starts at x ≈ 880; phones crop ≈ 52 px off each side).
// Lines are centred on CAP_X and shrink to fit CAP_MAXW, so every line stays within x 220-860 (+10 px of outline) at
// any capY. Don't widen CAP_MAXW or move CAP_X right; check stills with ~/.claude/skills/cp/bin/safe-area.py.
const CAP_Y = 1330, CAP_X = 540, CAP_SIZE = 96, CAP_LINE = 112, CAP_MAXW = 640;
function drawCaptions(t, capY) {
  const cap = TLd.captions.find((c) => t >= c.start && t < c.end - 0.002);
  if (!cap) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.textBaseline = 'middle';
  const lines = cap.lines;
  const y0 = (capY || CAP_Y) - ((lines.length - 1) * CAP_LINE) / 2;
  const end = cap.end;
  lines.forEach((ln, li) => {
    // measure at full size; shrink the line if it is too wide
    let size = CAP_SIZE * (ln.length === 1 && lines.length > 1 && ln[0].t.length <= 8 && ln[0].c !== '#FFFFFF' ? 1.18 : 1);
    ctx.font = `900 ${size}px Montserrat`;
    const gap = size * 0.28;
    let widths = ln.map((w) => ctx.measureText(w.t).width);
    let total = widths.reduce((a, b) => a + b, 0) + gap * (ln.length - 1);
    if (total > CAP_MAXW) {
      size *= CAP_MAXW / total; ctx.font = `900 ${size}px Montserrat`;
      widths = ln.map((w) => ctx.measureText(w.t).width);
      total = widths.reduce((a, b) => a + b, 0) + size * 0.28 * (ln.length - 1);
    }
    let x = CAP_X - total / 2;
    const y = y0 + li * CAP_LINE;
    ln.forEach((w, wi) => {
      const age = t - w.at;
      const wx = x + widths[wi] / 2;
      x += widths[wi] + size * 0.28;
      if (age < 0) return;
      const pop = E.outBack(clamp(age / 0.16), 2.2);
      const sc = lerp(0.55, 1, pop) * (1 - 0.06 * ramp(t, end - 0.07, end, E.inCubic));
      const rot = (1 - clamp(age / 0.16)) * (wi % 2 ? 0.06 : -0.06);
      ctx.save();
      ctx.translate(wx, y); ctx.rotate(rot); ctx.scale(sc, sc);
      ctx.textAlign = 'center';
      ctx.lineJoin = 'round';
      ctx.fillStyle = 'rgba(0,0,10,0.55)';
      ctx.fillText(w.t, 0, size * 0.07);
      ctx.lineWidth = size * 0.2;
      ctx.strokeStyle = '#0B0B1A';
      ctx.strokeText(w.t, 0, 0);
      ctx.fillStyle = w.c;
      ctx.fillText(w.t, 0, 0);
      ctx.restore();
    });
  });
}

// colour grade: desaturate toward grey, then multiply a tint
function grade(desat, tint, tintA) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (desat > 0) {
    ctx.globalCompositeOperation = 'saturation';
    ctx.fillStyle = `rgba(128,128,128,${clamp(desat)})`; ctx.fillRect(0, 0, W, H);
  }
  if (tint && tintA > 0) {
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = rgba(tint, tintA); ctx.fillRect(0, 0, W, H);
  }
  ctx.globalCompositeOperation = 'source-over';
}
// VHS / glitch: sliced horizontal offsets, chroma ghosts, tracking noise
function vhs(amount, t, seed = 1) {
  if (amount <= 0.01) return;
  const fr = Math.floor(t * FPS);
  const rng = mulberry32(seed * 1000 + fr);
  tmpx.setTransform(1, 0, 0, 1, 0, 0);
  tmpx.globalCompositeOperation = 'copy'; tmpx.drawImage(mainC, 0, 0); tmpx.globalCompositeOperation = 'source-over';
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  let y = 0;
  while (y < H) {
    const h = 8 + rng() * 90;
    const dx = (rng() < 0.35 ? (rng() - 0.5) * 90 : (rng() - 0.5) * 12) * amount;
    ctx.drawImage(tmpC, 0, y, W, h, dx, y, W, h);
    y += h;
  }
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.28 * amount;
  ctx.filter = 'hue-rotate(-60deg) saturate(3)';
  ctx.drawImage(tmpC, 10 * amount, 0);
  ctx.filter = 'hue-rotate(120deg) saturate(3)';
  ctx.drawImage(tmpC, -10 * amount, 0);
  ctx.filter = 'none'; ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 5; i++) {
    const ly = rng() * H, lh = 2 + rng() * 6;
    ctx.fillStyle = `rgba(230,235,255,${(0.15 + rng() * 0.35) * amount})`;
    ctx.fillRect(0, ly, W, lh);
  }
}

function renderFrame(f) {
  const t = f / FPS;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  ctx.fillStyle = '#05060F'; ctx.fillRect(0, 0, W, H);
  gctx.setTransform(1, 0, 0, 1, 0, 0); gctx.clearRect(0, 0, W / 2, H / 2);
  gctx.globalAlpha = 1; gctx.globalCompositeOperation = 'source-over';
  lookFrameStart(f);                 // the cinematic look (look.js): a clean shape map for this frame
  const shot = shotAt(t);
  const CINK = typeof cinemaScene === 'function';   // the cinema kit (cinema.js, 7 Nov 2026)
  if (CINK) cinemaFrameStart(f);
  const tS = CINK && typeof cinHitT === 'function' ? cinHitT(t) : t;   // a hitstop freezes the scene's clock (cinema.js)
  // a planned flash-forward (CAMERA["flash"]; worldkit.js, reference/direction.md rule 4): a later shot fills the frame
  // for half a second, or plays in a window over this one. Nothing is planned in a Short without that entry.
  const ff = typeof wkFlashAt === 'function' ? wkFlashAt(tS) : null;
  if (ff && ff.win) wkFlashGrab(ff, f);
  const post = (ff && !ff.win ? wkFlashRun(ff) : SC[shot.id](tS - shot.start, tS, shot)) || {};
  lookScene(f);                      // the scene is drawn: light it, then add the glow layer on top
  composeGlow(post.glow === undefined ? 0.85 : post.glow);
  if (post.mirror) {                 // the finished scene seen the other way round (his other side), its glow and his place in it too; words come later
    for (const [cv, x] of [[mainC, ctx], [glowC, gctx]]) { tmpx.setTransform(1, 0, 0, 1, 0, 0); tmpx.globalCompositeOperation = 'copy'; tmpx.globalAlpha = 1; tmpx.drawImage(cv, 0, 0); tmpx.globalCompositeOperation = 'source-over'; x.save(); x.setTransform(-1, 0, 0, 1, cv.width, 0); x.globalCompositeOperation = 'copy'; x.globalAlpha = 1; x.drawImage(tmpC, 0, 0, cv.width, cv.height, 0, 0, cv.width, cv.height); x.restore(); }
    if (typeof CIN !== 'undefined' && CIN.hero) CIN.hero = Object.assign({}, CIN.hero, { x: W - CIN.hero.x });
  }
  if (ff && ff.win) wkFlashWindow(ff, t);
  if (CINK) cinemaScene(t, shot, post);   // the mood of the moment, particles in the air, the foreground layer
  // digital camera push (graphic shots): post.push = {k, cx, cy}, k = scale factor
  if (post.push && Math.abs(post.push.k - 1) > 1e-4) {
    const { k, cx = W / 2, cy = H / 2 } = post.push;
    tmpx.setTransform(1, 0, 0, 1, 0, 0);
    tmpx.globalCompositeOperation = 'copy'; tmpx.drawImage(mainC, 0, 0); tmpx.globalCompositeOperation = 'source-over';
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(tmpC, cx - cx * k, cy - cy * k, W * k, H * k);
  }
  if (CINK) cinemaLens(t, shot, post);    // handheld drift, punch-in, dutch tilt and whip pan (then the whip's smear)
  if (post.blur) dirBlur(post.blur[0], post.blur[1]);
  if (post.zblur) zoomBlur(post.zblur, post.zcx, post.zcy);
  if (post.rotblur && CINK) cinRotBlur(post.rotblur, { x: post.rcx || W / 2, y: post.rcy || H / 2 });   // a picture that turns over fast (radians a frame; flip-the-face, 24 Dec 2026)
  if (post.desat || post.tint) grade(post.desat || 0, post.tint, post.tintA || 0);
  if (post.vhs) vhs(post.vhs, t, 1);
  if (post.glitch) vhs(post.glitch, t, 7);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(VIGNETTE, 0, 0);
  lookFinal(f);                      // the lens: bloom, halation, grade, fringing (before grain, captions and the subscribe cue)
  if (post.overlay) post.overlay();
  // water beads on the lens, planned in make_timeline.py (CAMERA["lens"]; worldkit.js): on the glass, so they stay across a cut
  if (!post.noLens && typeof wkLensPlan === 'function') wkLensPlan(t);
  // film grain (the encoder has no noise filter here): one of four noise plates, jittered per frame
  if (post.grain !== 0) {
    const g = GRAIN[f % GRAIN.length];
    ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.07;
    ctx.drawImage(g, -((f * 37) % 64), -((f * 53) % 64), W + 64, H + 64);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
  if (post.flash > 0) {
    ctx.fillStyle = `rgba(235,242,255,${clamp(post.flash)})`;
    ctx.fillRect(0, 0, W, H);
  }
  const subOK = !post.noSubscribe && typeof subActive === 'function';
  // a caption chunk that shares the screen with the subscribe cue at any moment is drawn at SUB_CAPY for its whole
  // life: it never sits under the pill, and it never jumps while it is being read (the cue is mid-video since 5 Oct 2026)
  const capNow = subOK && !post.noCaptions ? TLd.captions.find((c) => t >= c.start && t < c.end - 0.002) : null;
  const lift = Boolean(capNow) && subLift(capNow.start, capNow.end);
  if (!post.noCaptions) drawCaptions(t, lift ? Math.min(post.capY || CAP_Y, SUB_CAPY) : post.capY);
  if (subOK && subActive(t)) drawSubscribe(t);   // the subscribe cue (subscribe.js) sits above captions, inside the safe area
  drawWatermark(t);   // the channel name, on every frame of every Short (user, 6 Oct 2026)
  if (post.flashTop > 0) { // flash that also washes over the captions
    ctx.fillStyle = `rgba(240,246,255,${clamp(post.flashTop)})`;
    ctx.fillRect(0, 0, W, H);
  }
}

// ---------- watermark ----------
// The channel name on every frame, so a re-upload still carries it (user, 6 Oct 2026: "watermark the content ... to
// prevent stealing"). Small and translucent, inside the Shorts key-content zone (x 100-980 for y 400-1000), above the
// action. It swaps sides every WM_PERIOD seconds with a short fade, so one fixed crop or blur box cannot remove it.
// The name works on YouTube and Instagram alike (the handles differ). Never switch it off for a shot.
const WM_TEXT = 'CurioPulse', WM_PERIOD = 8, WM_Y = 430, WM_ALPHA = 0.42;
function drawWatermark(t) {
  const k = Math.floor(t / WM_PERIOD), u = t - k * WM_PERIOD;
  const fade = clamp(Math.min(u / 0.4, (WM_PERIOD - u) / 0.4));
  const left = k % 2 === 0;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'source-over';
  ctx.font = '800 34px Montserrat'; ctx.textBaseline = 'middle'; ctx.textAlign = left ? 'left' : 'right';
  ctx.globalAlpha = WM_ALPHA * fade;
  ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(0,0,10,0.6)';
  ctx.strokeText(WM_TEXT, left ? 118 : 962, WM_Y);
  ctx.fillStyle = '#FFFFFF'; ctx.fillText(WM_TEXT, left ? 118 : 962, WM_Y);
  ctx.restore();
}

async function init() {
  await Promise.all([
    document.fonts.load('900 96px Montserrat'), document.fonts.load('800 40px Montserrat'),
    document.fonts.load('700 30px Montserrat'), document.fonts.load('900 58px Montserrat'), document.fonts.load('400 200px Anton'),
  ]);
  initEnv();
  initScenes();
  initScenes2();
  VIGNETTE = makeVignette();
  GRAIN = [0, 1, 2, 3].map((k) => {
    const c = mkCanvas(W / 2 + 32, H / 2 + 32), x = c.getContext('2d'), id = x.createImageData(c.width, c.height), r = mulberry32(90 + k);
    for (let i = 0; i < id.data.length; i += 4) { const v = 128 + (r() + r() + r() - 1.5) * 90; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
    x.putImageData(id, 0, 0);
    return c;
  });
  window.renderFrame = renderFrame;
  if (typeof afterInit === 'function') afterInit();   // a Short that needs its own finished frame as a picture (a phone that plays it: flip-the-face, 24 Dec 2026)
  window.READY = true;
}
init();
