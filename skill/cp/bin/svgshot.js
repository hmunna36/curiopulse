// svgshot.js — draw a Short's shots as SVG in Node (no browser, no light stage): a recording 2D context. For checking composition.
// usage: node svgshot.js <web dir> <timeline.json> <out dir> "0,30,60" [cover]
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const [webDir, tlPath, out, framesArg, extra] = process.argv.slice(2);
const TL = JSON.parse(fs.readFileSync(tlPath, 'utf8'));
let UID = 0;
const f2 = (v) => (Math.round(v * 100) / 100).toString();
const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
function col(s) {
  if (typeof s !== 'string') return null; s = s.trim();
  if (s[0] === '#') { if (s.length === 4) s = '#' + [...s.slice(1)].map((c) => c + c).join(''); return [s.slice(0, 7), s.length === 9 ? parseInt(s.slice(7), 16) / 255 : 1]; }
  const m = s.match(/rgba?\(([^)]+)\)/); if (m) { const p = m[1].split(',').map(parseFloat); return [`rgb(${p.slice(0, 3).map((v) => Math.max(0, Math.min(255, Math.round(v)))).join(',')})`, p.length > 3 ? Math.max(0, Math.min(1, p[3])) : 1]; }
  return ['#000000', 1];
}
class Grad { constructor(k, a) { this.k = k; this.a = a; this.st = []; } addColorStop(o, c) { this.st.push([o, c]); } }
class Ctx {
  constructor(cv) { this.canvas = cv; this.reset(); }
  reset() { this.L = []; this.S = { m: [1, 0, 0, 1, 0, 0], fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, lineCap: 'butt', lineJoin: 'miter', globalAlpha: 1, globalCompositeOperation: 'source-over', font: '10px sans', textAlign: 'left', textBaseline: 'alphabetic', filter: 'none', clip: [], dash: [], lineDashOffset: 0 }; this.stack = []; this.P = []; }
  save() { this.stack.push(Object.assign({}, this.S, { m: this.S.m.slice(), clip: this.S.clip.slice(), dash: this.S.dash.slice() })); }
  restore() { if (this.stack.length) this.S = this.stack.pop(); }
  setTransform(a, b, c, d, e, f) { this.S.m = typeof a === 'object' && a ? [a.a, a.b, a.c, a.d, a.e, a.f] : [a, b, c, d, e, f]; }
  resetTransform() { this.S.m = [1, 0, 0, 1, 0, 0]; }
  transform(...n) { this.S.m = mul(this.S.m, n); }
  translate(x, y) { this.S.m = mul(this.S.m, [1, 0, 0, 1, x, y]); }
  rotate(r) { const c = Math.cos(r), s = Math.sin(r); this.S.m = mul(this.S.m, [c, s, -s, c, 0, 0]); }
  scale(x, y) { this.S.m = mul(this.S.m, [x, 0, 0, y, 0, 0]); }
  getTransform() { const m = this.S.m; return { a: m[0], b: m[1], c: m[2], d: m[3], e: m[4], f: m[5], inverse() { return this; } }; }
  p(x, y) { const m = this.S.m; return f2(m[0] * x + m[2] * y + m[4]) + ' ' + f2(m[1] * x + m[3] * y + m[5]); }
  beginPath() { this.P = []; this.cur = null; }
  moveTo(x, y) { this.P.push('M' + this.p(x, y)); this.cur = [x, y]; }
  lineTo(x, y) { this.P.push((this.cur ? 'L' : 'M') + this.p(x, y)); this.cur = [x, y]; }
  bezierCurveTo(a, b, c, d, x, y) { if (!this.cur) this.moveTo(a, b); this.P.push('C' + this.p(a, b) + ' ' + this.p(c, d) + ' ' + this.p(x, y)); this.cur = [x, y]; }
  quadraticCurveTo(a, b, x, y) { if (!this.cur) this.moveTo(a, b); this.P.push('Q' + this.p(a, b) + ' ' + this.p(x, y)); this.cur = [x, y]; }
  closePath() { this.P.push('Z'); }
  rect(x, y, w, h) { this.moveTo(x, y); this.lineTo(x + w, y); this.lineTo(x + w, y + h); this.lineTo(x, y + h); this.closePath(); }
  ellipse(x, y, rx, ry, rot, a0, a1, ccw) {
    let d = a1 - a0; const T = Math.PI * 2; if (!ccw) { if (d >= T) d = T; else d = ((d % T) + T) % T; } else { if (d <= -T) d = -T; else d = -(((-d % T) + T) % T); }
    const n = Math.max(1, Math.ceil(Math.abs(d) / (Math.PI / 2))), s = d / n, k = 4 / 3 * Math.tan(s / 4), c = Math.cos(rot), q = Math.sin(rot), pt = (u, v) => [x + rx * u * c - ry * v * q, y + rx * u * q + ry * v * c];
    let a = a0; const p0 = pt(Math.cos(a), Math.sin(a)); this.lineTo(p0[0], p0[1]);
    for (let i = 0; i < n; i++) { const b = a + s, c1 = pt(Math.cos(a) - k * Math.sin(a), Math.sin(a) + k * Math.cos(a)), c2 = pt(Math.cos(b) + k * Math.sin(b), Math.sin(b) - k * Math.cos(b)), e = pt(Math.cos(b), Math.sin(b)); this.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], e[0], e[1]); a = b; }
  }
  arc(x, y, r, a0, a1, ccw) { this.ellipse(x, y, r, r, 0, a0, a1, ccw); }
  arcTo(x1, y1, x2, y2, r) { const [x0, y0] = this.cur || [x1, y1], a = [x0 - x1, y0 - y1], b = [x2 - x1, y2 - y1], la = Math.hypot(...a) || 1, lb = Math.hypot(...b) || 1; const cs = (a[0] * b[0] + a[1] * b[1]) / la / lb, th = Math.acos(Math.max(-1, Math.min(1, cs))), t = Math.min(la, lb, r / Math.max(1e-6, Math.tan(th / 2))); const p = [x1 + a[0] / la * t, y1 + a[1] / la * t], q = [x1 + b[0] / lb * t, y1 + b[1] / lb * t]; this.lineTo(p[0], p[1]); this.quadraticCurveTo(x1, y1, q[0], q[1]); }
  roundRect(x, y, w, h) { this.rect(x, y, w, h); }
  sc() { const m = this.S.m; return Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])); }
  paintOf(st) {
    if (st instanceof Grad) { const id = 'g' + (++UID), s = this.sc(), P = (x, y) => this.p(x, y).split(' '); let h; const stops = st.st.map(([o, c]) => { const k = col(c); return `<stop offset="${f2(o)}" stop-color="${k[0]}" stop-opacity="${f2(k[1])}"/>`; }).join('');
      if (st.k === 'l') { const a = P(st.a[0], st.a[1]), b = P(st.a[2], st.a[3]); h = `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}">${stops}</linearGradient>`; } else { const b = P(st.a[3], st.a[4]), r0 = st.a[2] * s, r1 = st.a[5] * s; const st2 = st.st.map(([o, c]) => { const k = col(c), oo = (r0 + (r1 - r0) * o) / Math.max(r1, 0.01); return `<stop offset="${f2(oo)}" stop-color="${k[0]}" stop-opacity="${f2(k[1])}"/>`; }).join(''); h = `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${b[0]}" cy="${b[1]}" r="${f2(Math.max(r1, 0.01))}">${st2}</radialGradient>`; }
      return [`url(#${id})`, 1, h]; }
    const k = col(st) || ['#888', 1]; return [k[0], k[1], ''];
  }
  emit(s) { const o = this.S.globalCompositeOperation; if (o === 'destination-out' || o === 'source-atop' || o === 'multiply' || o === 'overlay' || o === 'saturation') return; if (o === 'copy') this.L = []; let e = s; for (const c of this.S.clip) e = `<g clip-path="url(#${c})">${e}</g>`; this.L.push(e); }
  fill() { if (!this.P.length) return; const [c, a, d] = this.paintOf(this.S.fillStyle), al = a * this.S.globalAlpha; if (al < 0.004) return; this.emit(`${d}<path d="${this.P.join('')}" fill="${c}"${al < 1 ? ` fill-opacity="${f2(al)}"` : ''}/>`); }
  stroke() { if (!this.P.length) return; const [c, a, d] = this.paintOf(this.S.strokeStyle), al = a * this.S.globalAlpha; if (al < 0.004) return; const w = this.S.lineWidth * this.sc(); this.emit(`${d}<path d="${this.P.join('')}" fill="none" stroke="${c}" stroke-width="${f2(w)}" stroke-linecap="${this.S.lineCap}" stroke-linejoin="${this.S.lineJoin}"${al < 1 ? ` stroke-opacity="${f2(al)}"` : ''}${this.S.dash.length ? ` stroke-dasharray="${this.S.dash.map((v) => f2(v * this.sc())).join(' ')}"` : ''}/>`); }
  fillRect(x, y, w, h) { if (this.S.globalCompositeOperation === 'source-in') { const c = this.paintOf(this.S.fillStyle)[0]; if (c.startsWith('url')) return; this.L = this.L.map((e) => e.replace(/fill="(?!none)[^"]*"/g, `fill="${c}"`).replace(/stroke="[^"]*"/g, `stroke="${c}"`)); return; } const P = this.P, cur = this.cur; this.P = []; this.cur = null; this.rect(x, y, w, h); this.fill(); this.P = P; this.cur = cur; }
  strokeRect(x, y, w, h) { const P = this.P; this.P = []; this.rect(x, y, w, h); this.stroke(); this.P = P; }
  clearRect() { this.L = []; }
  clip() { const id = 'c' + (++UID); this.L.push(`<clipPath id="${id}"><path d="${this.P.join('')}"/></clipPath>`); this.S.clip.push(id); }
  drawImage(img, ...a) { const x = img && img._ctx; if (!x) return; let sx = 0, sy = 0, sw = img.width, sh = img.height, dx, dy, dw = sw, dh = sh; if (a.length === 2) [dx, dy] = a; else if (a.length === 4) [dx, dy, dw, dh] = a; else [sx, sy, sw, sh, dx, dy, dw, dh] = a; const m = mul(this.S.m, [dw / sw, 0, 0, dh / sh, dx, dy]); this.emit(`<g transform="matrix(${m.map(f2).join(',')})" opacity="${f2(this.S.globalAlpha)}">${x.L.join('')}</g>`); }
  text(s, x, y, st) { const m = this.S.m, z = (this.S.font.match(/([\d.]+)px/) || [0, 10])[1] * 1, anton = /Anton/.test(this.S.font), [c, a] = this.paintOf(st ? this.S.strokeStyle : this.S.fillStyle), dy = this.S.textBaseline === 'middle' ? z * 0.36 : 0; this.emit(`<text transform="matrix(${m.map(f2).join(',')})" x="${f2(x)}" y="${f2(y + dy)}" font-family="${anton ? 'Impact' : 'Arial Black'}" font-size="${f2(z * (anton ? 0.98 : 0.86))}" text-anchor="${{ center: 'middle', right: 'end' }[this.S.textAlign] || 'start'}" ${st ? `fill="none" stroke="${c}" stroke-width="${f2(this.S.lineWidth)}" stroke-linejoin="round"` : `fill="${c}"`} opacity="${f2(a * this.S.globalAlpha)}">${String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`); }
  fillText(s, x, y) { this.text(s, x, y, false); } strokeText(s, x, y) { this.text(s, x, y, true); }
  measureText(s) { const z = (this.S.font.match(/([\d.]+)px/) || [0, 10])[1] * 1; return { width: String(s).length * z * (/Anton/.test(this.S.font) ? 0.46 : 0.70), actualBoundingBoxAscent: z * 0.7, actualBoundingBoxDescent: z * 0.2 }; }
  createLinearGradient(...a) { return new Grad('l', a); } createRadialGradient(...a) { return new Grad('r', a); } createConicGradient() { return new Grad('l', [0, 0, 1, 1]); } createPattern() { return '#888888'; }
  getImageData(x, y, w, h) { return { data: new Uint8ClampedArray(Math.max(1, w * h * 4)), width: w, height: h }; } createImageData(w, h) { return this.getImageData(0, 0, w, h); } putImageData() {}
  setLineDash(d) { this.S.dash = d; } getLineDash() { return this.S.dash; } isPointInPath() { return false; }
}
for (const k of ['fillStyle', 'strokeStyle', 'lineWidth', 'lineCap', 'lineJoin', 'globalAlpha', 'globalCompositeOperation', 'font', 'textAlign', 'textBaseline', 'filter', 'lineDashOffset', 'shadowBlur', 'shadowColor', 'imageSmoothingEnabled', 'miterLimit']) Object.defineProperty(Ctx.prototype, k, { get() { return this.S[k]; }, set(v) { this.S[k] = v; } });
function mk(w = 300, h = 150) { const c = { width: w, height: h, style: {} }; c.getContext = (k) => (k === '2d' ? (c._ctx = c._ctx || new Ctx(c)) : null); c.toDataURL = () => 'data:,'; return c; }
const main = mk(1080, 1920);
const sb = { console, Math, JSON, Date, Promise, Uint8ClampedArray, Float32Array, Uint8Array, Int32Array, Array, Object, Map, Set, WeakMap, Number, String, Boolean, Symbol, Error, TypeError, RangeError, Proxy, Reflect, parseInt, parseFloat, isFinite, isNaN, setTimeout, clearTimeout, performance: { now: () => 0 }, document: { createElement: (n) => (n === 'canvas' ? mk() : { style: {}, appendChild() {} }), getElementById: () => main, fonts: { load: () => Promise.resolve(), ready: Promise.resolve() }, body: { appendChild() {} } }, Image: function () {}, Path2D: function () { return new Proxy({}, { get: () => function () {} }); }, OffscreenCanvas: function (w, h) { return mk(w, h); }, CanvasRenderingContext2D: Ctx, navigator: { userAgent: 'node' } };
sb.window = sb; sb.self = sb; sb.globalThis = sb; sb.TL = TL; vm.createContext(sb);
const html = fs.readFileSync(path.join(webDir, 'scene.html'), 'utf8');
for (const s of [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1])) { let code = fs.readFileSync(path.join(webDir, s), 'utf8'); vm.runInContext(code, sb, { filename: s }); }
(async () => {
  for (let i = 0; i < 400 && !sb.READY; i++) await new Promise((r) => setTimeout(r, 10));
  sb.OUT = []; const names = extra ? ['cover'] : framesArg.split(',').map(Number);
  for (const n of names) {
    vm.runInContext(`(() => { const f = ${extra ? 0 : n}, t = f / FPS, shot = ${extra ? '{id: "cover", start: 0, end: 1}' : 'shotAt(t)'}; for (const x of [ctx, gctx, lctx, tctx, tmpx]) x.reset(); ctx.fillStyle = '#05060F'; ctx.fillRect(0, 0, W, H); const post = SC[shot.id](t - shot.start, t, shot) || {}; if (post.overlay) post.overlay(); if (!post.noCaptions) drawCaptions(t, post.capY); OUT.push([shot.id, ctx.L.join('\\n')]); })()`, sb);
    const [id, body] = sb.OUT[sb.OUT.length - 1]; fs.writeFileSync(path.join(out, `${extra ? 'cover' : 's_' + String(n).padStart(4, '0')}_${id}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${body}</svg>`);
  }
  console.log('svg:', names.length, 'frames');
})();
