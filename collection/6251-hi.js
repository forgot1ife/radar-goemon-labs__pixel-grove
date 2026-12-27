window.pixelBatch("6251-hi",[
function(){
const towel_sterilizer_hi = (() => {
  // 温めタオル蒸し器　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 164, T = 48;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  const pal = s => s.split(" ").map(h => col("#" + h));
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) buf[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry = rx) {
    return [cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / (rx + 0.25), b = (y - cy) / (ry + 0.25);
      return a * a + b * b <= 1;
    }];
  }
  function box(x0, y0, w, h, r = 0) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    return [x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      const dx = Math.max(x0 + r - x, x - x1 + r, 0), dy = Math.max(y0 + r - y, y - y1 + r, 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }];
  }
  function poly(...p) {
    const xs = p.filter((v, i) => !(i & 1)), ys = p.filter((v, i) => i & 1);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const yi = p[i + 1], yj = p[j + 1];
        if ((yi > y) !== (yj > y) && x < (p[j] - p[i]) * (y - yi) / (yj - yi) + p[i]) inside = !inside;
      }
      return inside;
    }];
  }
  function cap(x1, y1, x2, y2, r = 0.5) {
    const dx = x2 - x1, dy = y2 - y1, n = dx * dx + dy * dy || 1;
    return [Math.min(x1, x2) - r, Math.min(y1, y2) - r, Math.max(x1, x2) + r, Math.max(y1, y2) + r, (x, y) => {
      const q = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / n));
      return Math.hypot(x - x1 - dx * q, y - y1 - dy * q) <= r;
    }];
  }
  function cut(a, ...others) {
    return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && !others.some(b => b[4](x, y))];
  }
  function clip(a, b) {
    return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && b[4](x, y)];
  }
  function join(...list) {
    return [Math.min(...list.map(s => s[0])), Math.min(...list.map(s => s[1])),
      Math.max(...list.map(s => s[2])), Math.max(...list.map(s => s[3])),
      (x, y) => list.some(s => s[4](x, y))];
  }
  function draw(s, fill, line, lw = 1) {
    const x0 = Math.floor(s[0]), y0 = Math.floor(s[1]);
    const w = Math.ceil(s[2]) - x0 + 1, h = Math.ceil(s[3]) - y0 + 1;
    const m = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) m[j * w + i] = s[4](x0 + i, y0 + j) ? 1 : 0;
    const has = (i, j) => i >= 0 && j >= 0 && i < w && j < h && m[j * w + i] === 1;
    if (line !== undefined) {
      const r = Math.ceil(lw), rr = lw * lw + lw * 0.5;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        if (!m[j * w + i] || (has(i - 1, j) && has(i + 1, j) && has(i, j - 1) && has(i, j + 1))) continue;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b <= rr && !has(i + a, j + b)) px(x0 + i + a, y0 + j + b, line);
        }
      }
    }
    const dynamic = typeof fill === "function";
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      if (m[j * w + i]) px(x0 + i, y0 + j, dynamic ? fill(x0 + i, y0 + j) : fill);
    }
  }
  function grab(fn) {
    const keep = buf.slice();
    buf.fill(0);
    fn();
    const out = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) out.push(i, buf[i]);
    buf.set(keep);
    return out;
  }
  function blit(layer, dx = 0, dy = 0) {
    for (let k = 0; k < layer.length; k += 2) px(layer[k] % S + dx, Math.floor(layer[k] / S) + dy, layer[k + 1]);
  }
  const wave = (u, p = T, ph = 0) => Math.sin(u / p * Math.PI * 2 + ph);
  const ease = (u, a, b) => { const q = Math.max(0, Math.min(1, (u - a) / (b - a))); return q * q * (3 - 2 * q); };
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const n = r.length - 1, i = Math.floor(v * n + (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  const lit = (r, cx, cy, rx, ry = rx, tex = 0) => (x, y) => {
    const a = (x - cx) / rx, b = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
    let v = .06 + .96 * Math.max(0, -.42 * a - .55 * b + .72 * z);
    if (tex) v += (hash(x, y) - .5) * tex;
    return pick(r, v, x, y);
  };
  const cyl = (r, cx, rx, tex = 0) => (x, y) => {
    const u = (x - cx) / rx;
    let v = u < -.8 ? .4 : u < -.2 ? .98 - Math.abs(u + .52) * .9 : .72 - (u + .2) * .6;
    if (tex) v += (hash(x, y) - .5) * tex;
    return pick(r, v, x, y);
  };
  const grad = (r, x0, y0, x1, y1, tex = 0) => {
    const dx = x1 - x0, dy = y1 - y0, n = dx * dx + dy * dy;
    return (x, y) => pick(r, ((x - x0) * dx + (y - y0) * dy) / n + (tex ? (hash(x, y) - .5) * tex : 0), x, y);
  };
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }
  function curve(n, fn) {
    const p = [];
    for (let i = 0; i <= n; i++) p.push(...fn(i / n));
    return p;
  }

  const [O, W] = pal("2b1c30 ffffff");
  const ENAMEL = pal("6d6e90 8d92b0 aab2cc c4cde2 d9e2f0 ebf1fa f9fcff ffffff");
  const CHROME = pal("3a3b55 5c6284 8a93b4 b6c0da e2e9f6 ffffff");
  const WARM = pal("2a1822 3d2430 55333b 6f4648 8a5c56");
  const TERRY = pal("9a93aa bcb6c8 d8d4e0 eeeaf2 fbf9fd ffffff");
  const BLUE = pal("2a5f9e 3d86c8 68b4ea a8dcfa");
  const cabinet = grab(() => {
    for (const x of [38, 112]) draw(box(x, 138, 14, 12, 4), cyl(CHROME, x + 7, 8), O, 1.5);
    draw(poly(30, 50, 42, 39, 143, 39, 131, 50), grad(ENAMEL, 143, 36, 40, 52), O, 1.5);
    draw(poly(131, 50, 143, 39, 143, 130, 131, 143), grad(ENAMEL, 143, 40, 120, 80), O, 1.5);
    draw(box(27, 49, 106, 95, 9), grad(ENAMEL, 135, 160, 30, 40), O, 1.5);
    line([33, 52, 126, 52], .7, W); line([30, 58, 30, 134], .7, W);
    draw(box(34, 61, 75, 72, 5), grad(CHROME, 34, 61, 110, 133), O, 1);
    draw(box(38, 65, 67, 64, 3), grad(WARM, 70, 62, 78, 130, .1), O, 1);
    for (const y of [94, 123]) {
      draw(box(38, y, 67, 3), grad(CHROME, 0, y + 3, 0, y));
      for (let x = 43; x < 104; x += 8) line([x, y + 3, x - 1, y + 5], .5, CHROME[2]);
    }
    for (const y of [83, 112]) for (const x of [50, 72, 94]) {
      draw(ell(x, y, 10.5), lit(TERRY, x - 1, y - 1, 13, 13, .16), O, 1);
      const sp = curve(40, q => [x + Math.cos(q * 14) * (1 + q * 7.5), y + Math.sin(q * 14) * (1 + q * 7.5)]);
      line(sp, .5, TERRY[1]);
      draw(clip(ell(x, y, 10.5), box(x - 11, y + 5, 23, 2)), BLUE[2]);
    }
    draw(box(113, 61, 15, 72, 3), grad(ENAMEL, 128, 130, 112, 60), ENAMEL[1], 1);
    draw(box(115, 64, 11, 11, 2), pal("20303a")[0], O, 1);
    draw(ell(120.5, 111, 6.5), lit(CHROME, 120, 110, 7.5), O, 1.5);
    draw(ell(120.5, 124, 3), lit(CHROME, 120, 123, 4), O, 1);
    for (let y = 137; y < 142; y += 2) line([44, y, 104, y], .5, ENAMEL[2]);
  });
  function paint(t) {
    blit(cabinet);
    const on = t % 16 < 8;
    draw(ell(120.5, 92, 4.2), lit(on ? pal("7a1a28 c02a38 f4505a ff9098 ffdade") : pal("8a4a10 c87818 f8a830 ffd070 fff0c8"), 120, 91, 5), O, 1.2);
    for (const [dx, h] of [[117, 7], [121, 5], [124, 7]]) line([dx, 66, dx, 66 + h - ((t >> 3) & 1) * 2], .5, pal("7df0c0")[0]);
    line([120.5, 111, 120.5 + Math.cos(-1.3 + wave(t, 48) * .4) * 5, 111 + Math.sin(-1.3 + wave(t, 48) * .4) * 5], .7, O);
    [52, 80, 110].forEach((x, k) => {
      const p = (t / 24 + k / 3) % 1, parts = [], inner = [];
      for (let i = 0; i < 6; i++) {
        const q = i / 5, cx = x + Math.sin(q * 5 + p * 6.3) * 4, cy = 36 - p * 14 - q * 12, r = (2 + Math.sin(q * 3.1) * 3) * (.5 + Math.sin(p * Math.PI) * .6);
        parts.push(ell(cx, cy, r)); inner.push(ell(cx - .8, cy - .8, r * .55));
      }
      draw(join(...parts), pal("e4eaf8")[0], pal("aab6d4")[0], 1);
      draw(join(...inner), W);
    });
    const o = t < 36 ? 1 - ease(t, 24, 32) : ease(t, 38, 46);
    const th = o * 1.95, s = Math.sin(th) * 7;
    let fx = 36 + 72 * Math.cos(th);
    fx = fx >= 36 ? Math.max(fx, 46) : Math.min(fx, 26);
    const d = fx > 36 ? 1 : -1;
    const outer = poly(36, 62, fx, 62 - s, fx, 133 + s, 36, 133);
    if (Math.abs(fx - 36) < 14) { draw(outer, grad(CHROME, fx, 60, 36, 130), O, 1.5); return; }
    const inner = poly(36 + 6 * d, 68, fx - 6 * d, 68 - s, fx - 6 * d, 127 + s, 36 + 6 * d, 127);
    draw(cut(outer, inner), grad(CHROME, 0, 140, 60, 50), O, 1.5);
    if (d < 0) {
      draw(inner, grad(BLUE, fx - 10, 140, 40, 60), O, 1);
      line([fx + 8, 100, fx + 17, 76], 1.4, W);
      line([fx + 13, 112, fx + 18, 99], .7, W);
    } else {
      draw(inner, (x, y) => {
        const k = (x + y) % 46;
        return k < 3 && (x + y) % 2 === 0 ? W : k === 8 ? BLUE[3] : buf[y * S + x];
      }, CHROME[1], 1);
    }
    draw(cap(fx - 3 * d, 88, fx - 3 * d, 108, 2.6), cyl(CHROME, fx - 3 * d, 3), O, 1);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return towel_sterilizer_hi;
},
function(){
const cup_stacking_hi = (() => {
  // 早積みカップの塔　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 164, T = 48;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  const pal = s => s.split(" ").map(h => col("#" + h));
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) buf[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry = rx) {
    return [cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / (rx + 0.25), b = (y - cy) / (ry + 0.25);
      return a * a + b * b <= 1;
    }];
  }
  function box(x0, y0, w, h, r = 0) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    return [x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      const dx = Math.max(x0 + r - x, x - x1 + r, 0), dy = Math.max(y0 + r - y, y - y1 + r, 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }];
  }
  function poly(...p) {
    const xs = p.filter((v, i) => !(i & 1)), ys = p.filter((v, i) => i & 1);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const yi = p[i + 1], yj = p[j + 1];
        if ((yi > y) !== (yj > y) && x < (p[j] - p[i]) * (y - yi) / (yj - yi) + p[i]) inside = !inside;
      }
      return inside;
    }];
  }
  function cap(x1, y1, x2, y2, r = 0.5) {
    const dx = x2 - x1, dy = y2 - y1, n = dx * dx + dy * dy || 1;
    return [Math.min(x1, x2) - r, Math.min(y1, y2) - r, Math.max(x1, x2) + r, Math.max(y1, y2) + r, (x, y) => {
      const q = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / n));
      return Math.hypot(x - x1 - dx * q, y - y1 - dy * q) <= r;
    }];
  }
  function cut(a, ...others) {
    return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && !others.some(b => b[4](x, y))];
  }
  function draw(s, fill, line, lw = 1) {
    const x0 = Math.floor(s[0]), y0 = Math.floor(s[1]);
    const w = Math.ceil(s[2]) - x0 + 1, h = Math.ceil(s[3]) - y0 + 1;
    const m = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) m[j * w + i] = s[4](x0 + i, y0 + j) ? 1 : 0;
    const has = (i, j) => i >= 0 && j >= 0 && i < w && j < h && m[j * w + i] === 1;
    if (line !== undefined) {
      const r = Math.ceil(lw), rr = lw * lw + lw * 0.5;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        if (!m[j * w + i] || (has(i - 1, j) && has(i + 1, j) && has(i, j - 1) && has(i, j + 1))) continue;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b <= rr && !has(i + a, j + b)) px(x0 + i + a, y0 + j + b, line);
        }
      }
    }
    const dynamic = typeof fill === "function";
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      if (m[j * w + i]) px(x0 + i, y0 + j, dynamic ? fill(x0 + i, y0 + j) : fill);
    }
  }
  function spark(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    if (edge !== undefined) {
      for (let k = -r - 1; k <= r + 1; k++) {
        px(x + k, y, edge); px(x, y + k, edge);
        if (Math.abs(k) <= r) { px(x + k, y - 1, edge); px(x + k, y + 1, edge); px(x - 1, y + k, edge); px(x + 1, y + k, edge); }
      }
    }
    for (let k = -r; k <= r; k++) { px(x + k, y, c); px(x, y + k, c); }
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y + 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
  }
  const ease = (u, a, b) => { const q = Math.max(0, Math.min(1, (u - a) / (b - a))); return q * q * (3 - 2 * q); };
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const n = r.length - 1, i = Math.floor(v * n + (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  const cyl = (r, cx, rx, tex = 0) => (x, y) => {
    const u = (x - cx) / rx;
    let v = u < -.8 ? .4 : u < -.2 ? .98 - Math.abs(u + .52) * .9 : .72 - (u + .2) * .6;
    if (tex) v += (hash(x, y) - .5) * tex;
    return pick(r, v, x, y);
  };
  const grad = (r, x0, y0, x1, y1, tex = 0) => {
    const dx = x1 - x0, dy = y1 - y0, n = dx * dx + dy * dy;
    return (x, y) => pick(r, ((x - x0) * dx + (y - y0) * dy) / n + (tex ? (hash(x, y) - .5) * tex : 0), x, y);
  };
  const ring = (cx, cy, rx, ry, th = 2) => cut(ell(cx, cy, rx, ry), ell(cx, cy, rx - th, ry - th));
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  const [O, W] = pal("23182c ffffff");
  const BL = pal("0c2b6a 1047a0 1668d0 1c8cf0 45b8ff 8ddcff e0f8ff");
  const YL = pal("8a4a08 b86c08 e09410 ffb820 ffd848 ffec90 fffbe0");
  const MAT = pal("23263c 303452 3e4468 4e567e");
  function cup(x, y, r, flash) {
    const body = poly(x - 13, y + 1, x + 13, y + 1, x + 20, y + 37, x - 20, y + 37);
    const shade = cyl(r, x, 20, .03);
    draw(body, flash ? (i, j) => pick(r, .9 - Math.abs(i - x) / 80, i, j) : shade, O, 1.3);
    for (const k of [-6, 7]) line([x + k * .75, y + 7, x + k * 1.15, y + 30], .4, k < 0 ? r[5] : r[2]);
    draw(box(x - 21, y + 32, 43, 7, 3), cyl(r, x, 22), O, 1.3);
    line([x - 18, y + 33, x + 4, y + 33], .5, r[6]);
    draw(ell(x, y + 2, 13, 3.4), grad(r, x + 12, y + 6, x - 12, y - 2), O, 1.2);
    draw(ell(x, y + 2, 7, 1.4), r[2]);
    line([x - 9, y + 9, x - 13, y + 27], 1.2, W);
    px(x - 8, y + 7, W);
  }
  const PYR = [[39, 101], [82, 101], [125, 101], [60, 63], [104, 63], [82, 25]];
  function paint(t) {
    draw(ell(82, 140, 68, 9), grad(MAT, 82, 150, 82, 130), O, 1.3);
    draw(ring(82, 140, 62, 6.5, 1.2), MAT[3]);
    PYR.forEach(([a, b], i) => {
      const cy = 101 - i * 11;
      let q = 1;
      if (t >= 18 && t < 32) q = 1 - ease(t, 18, 26);
      else if (t >= 32) q = ease(t, 32 + i * 2, 37 + i * 2);
      const hop = t >= 32 ? Math.sin(q * Math.PI) * 11 : 0;
      cup(Math.round(82 + (a - 82) * q), Math.round(cy + (b - cy) * q - hop), i % 2 ? YL : BL, t >= 6 && t < 12 && (t & 2) === 0);
    });
    if (t >= 4 && t < 16) {
      const r = t < 8 ? (t - 3) * 2 : t < 12 ? 9 : (16 - t) * 2;
      spark(38, 46, r, W, YL[3]);
      spark(132, 72, Math.max(2, r - 2), W, BL[3]);
      spark(119, 30, Math.max(2, r - 3), W, YL[3]);
    }
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cup_stacking_hi;
},
function(){
const stencil_plate_hi = (() => {
  // 図形ステンシル板　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 164, T = 48;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  const pal = s => s.split(" ").map(h => col("#" + h));
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) buf[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry = rx) {
    return [cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / (rx + 0.25), b = (y - cy) / (ry + 0.25);
      return a * a + b * b <= 1;
    }];
  }
  function box(x0, y0, w, h, r = 0) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    return [x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      const dx = Math.max(x0 + r - x, x - x1 + r, 0), dy = Math.max(y0 + r - y, y - y1 + r, 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }];
  }
  function poly(...p) {
    const xs = p.filter((v, i) => !(i & 1)), ys = p.filter((v, i) => i & 1);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const yi = p[i + 1], yj = p[j + 1];
        if ((yi > y) !== (yj > y) && x < (p[j] - p[i]) * (y - yi) / (yj - yi) + p[i]) inside = !inside;
      }
      return inside;
    }];
  }
  function cap(x1, y1, x2, y2, r = 0.5) {
    const dx = x2 - x1, dy = y2 - y1, n = dx * dx + dy * dy || 1;
    return [Math.min(x1, x2) - r, Math.min(y1, y2) - r, Math.max(x1, x2) + r, Math.max(y1, y2) + r, (x, y) => {
      const q = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / n));
      return Math.hypot(x - x1 - dx * q, y - y1 - dy * q) <= r;
    }];
  }
  function cut(a, ...others) {
    return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && !others.some(b => b[4](x, y))];
  }
  function clip(a, b) {
    return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && b[4](x, y)];
  }
  function draw(s, fill, line, lw = 1) {
    const x0 = Math.floor(s[0]), y0 = Math.floor(s[1]);
    const w = Math.ceil(s[2]) - x0 + 1, h = Math.ceil(s[3]) - y0 + 1;
    const m = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) m[j * w + i] = s[4](x0 + i, y0 + j) ? 1 : 0;
    const has = (i, j) => i >= 0 && j >= 0 && i < w && j < h && m[j * w + i] === 1;
    if (line !== undefined) {
      const r = Math.ceil(lw), rr = lw * lw + lw * 0.5;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        if (!m[j * w + i] || (has(i - 1, j) && has(i + 1, j) && has(i, j - 1) && has(i, j + 1))) continue;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b <= rr && !has(i + a, j + b)) px(x0 + i + a, y0 + j + b, line);
        }
      }
    }
    const dynamic = typeof fill === "function";
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      if (m[j * w + i]) px(x0 + i, y0 + j, dynamic ? fill(x0 + i, y0 + j) : fill);
    }
  }
  function grab(fn) {
    const keep = buf.slice();
    buf.fill(0);
    fn();
    const out = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) out.push(i, buf[i]);
    buf.set(keep);
    return out;
  }
  function blit(layer, dx = 0, dy = 0) {
    for (let k = 0; k < layer.length; k += 2) px(layer[k] % S + dx, Math.floor(layer[k] / S) + dy, layer[k + 1]);
  }
  function star(cx, cy, r, r2, n = 5, a = -Math.PI / 2) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const q = i & 1 ? r2 : r, u = a + i * Math.PI / n;
      p.push(cx + Math.cos(u) * q, cy + Math.sin(u) * q);
    }
    return poly(...p);
  }
  const ease = (u, a, b) => { const q = Math.max(0, Math.min(1, (u - a) / (b - a))); return q * q * (3 - 2 * q); };
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const n = r.length - 1, i = Math.floor(v * n + (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  const lit = (r, cx, cy, rx, ry = rx, tex = 0) => (x, y) => {
    const a = (x - cx) / rx, b = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
    let v = .06 + .96 * Math.max(0, -.42 * a - .55 * b + .72 * z);
    if (tex) v += (hash(x, y) - .5) * tex;
    return pick(r, v, x, y);
  };
  const grad = (r, x0, y0, x1, y1, tex = 0) => {
    const dx = x1 - x0, dy = y1 - y0, n = dx * dx + dy * dy;
    return (x, y) => pick(r, ((x - x0) * dx + (y - y0) * dy) / n + (tex ? (hash(x, y) - .5) * tex : 0), x, y);
  };
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  const [O, W] = pal("1c2a30 ffffff");
  const GR = pal("0c4a34 12684a 1c8a5c 2cae72 4cce8c 80e6ac b8f8d0 e8fff0");
  const PEN = pal("0c2460 143c94 1c5cc8 2884f0 5ab4ff a8e0ff");
  const ST = pal("a86808 d89410 ffbc20 ffdc48 fff088 fffbd0");
  const CH = pal("3a4060 68709a a0aacc d0d8ee ffffff");
  const vert = k => {
    const r = k & 1 ? 12 : 26, a = -Math.PI / 2 + k * Math.PI / 5;
    return [52 + Math.cos(a) * r, 109 + Math.sin(a) * r];
  };
  const onStar = p => {
    const q = p * 10, i = Math.floor(q), f = q - i, a = vert(i % 10), b = vert((i + 1) % 10);
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  };
  const DIGITS = ["111101101101111", "010110010010111", "111001111100111", "111001111001111", "101101111001001", "111100111001111"];
  const plate = grab(() => {
    draw(box(14, 75, 136, 70, 9), grad(GR, 160, 160, 20, 60, .05), O, 1.5);
    draw(cut(box(17, 78, 130, 64, 7), box(19, 80, 127, 61, 6)), (x, y) => x + y < 180 ? GR[6] : GR[2]);
    for (const [x, w] of [[58, 9], [72, 3], [128, 7]]) draw(clip(box(20, 90, 124, 49, 4), poly(x + 30, 90, x + 30 + w, 90, x + w, 140, x, 140)), (i, j) => (i + j) & 1 ? GR[6] : buf[j * S + i]);
    for (let x = 22, i = 0; x <= 140; x += 4, i++) line([x, 79, x, i % 5 === 0 ? 87 : 83], .4, GR[1]);
    for (let n = 0; n < 6; n++) for (let k = 0; k < 15; k++) {
      if (DIGITS[n][k] === "1") px(21 + n * 20 + k % 3, 89 + Math.floor(k / 3), GR[0]);
    }
    const holes = [star(52, 109, 26, 12), ell(101, 108, 15), poly(94, 132, 107, 122, 107, 127, 138, 127, 138, 137, 107, 137, 107, 142), box(123, 97, 16, 16, 3)];
    for (const h of holes) {
      draw(h, 0, O, 2.5);
      draw(h, 0, GR[6], 1);
    }
  });
  function pen(x, y) {
    draw(cap(x + 14, y - 20, x + 40, y - 57, 7.5), (i, j) => pick(PEN, .62 - ((i - x) * 37 + (j - y) * 26) / 520, i, j), O, 1.5);
    line([x + 13, y - 23, x + 36, y - 56], .6, PEN[5]);
    draw(cap(x + 15, y - 21, x + 23, y - 33, 7.9), (i, j) => (i * 2 - j + 500) % 5 < 2 ? PEN[0] : PEN[1], O, 1);
    draw(cap(x + 35, y - 50, x + 37, y - 53, 8), grad(CH, x + 45, y - 45, x + 28, y - 57), O, 1);
    draw(cap(x + 46, y - 55, x + 40, y - 46, 1.6), CH[2], O, 1);
    draw(poly(x, y, x + 6, y - 23, x + 21, y - 14), grad(CH, x + 18, y - 8, x + 4, y - 22), O, 1.2);
    draw(poly(x, y, x + 3, y - 9, x + 8, y - 5), PEN[2], O, 1);
  }
  function paint(t) {
    const u = (t + 36) % 48;
    blit(plate);
    const p = u < 32 ? u / 32 : 1;
    if (u < 40) for (let k = 0; k <= 180 * p; k++) {
      const [x, y] = onStar(k / 180);
      draw(ell(x, y, 2), ST[2]);
      px(x, y, ST[5]);
    }
    if (u >= 32) {
      const q = ease(u, 32, 40), y = 82 - 40 * q, r = 14 + 11 * q - 7 * ease(u, 44, 48);
      for (let k = 0; k < 16; k++) {
        const a = k * Math.PI / 8 + u * .06, r0 = r + 3, r1 = r + 6 + (k & 1) * 4;
        line([38 + Math.cos(a) * r0, y + Math.sin(a) * r0, 38 + Math.cos(a) * r1, y + Math.sin(a) * r1], .5, ST[2]);
      }
      draw(star(38, y, r, r * .48), grad(ST, 38 + r, y + r, 38 - r * .6, y - r * .7), ST[0], 1.5);
      draw(star(38, y, r * .52, r * .26), lit(ST.slice(2), 36, y - 2, r * .7), undefined);
      px(36, y - 3, W); px(37, y - 4, W); px(36, y - 4, W);
    }
    const [x, y] = u < 32 ? onStar(p) : onStar(0);
    pen(Math.round(x), Math.round(y) - (u < 32 ? 0 : 4));
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stencil_plate_hi;
},
function(){
const hall_tree_stand_hi = (() => {
  // 鏡付き玄関コート掛け　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 164, T = 48;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  const pal = s => s.split(" ").map(h => col("#" + h));
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) buf[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry = rx) {
    return [cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / (rx + 0.25), b = (y - cy) / (ry + 0.25);
      return a * a + b * b <= 1;
    }];
  }
  function box(x0, y0, w, h, r = 0) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    return [x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      const dx = Math.max(x0 + r - x, x - x1 + r, 0), dy = Math.max(y0 + r - y, y - y1 + r, 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }];
  }
  function poly(...p) {
    const xs = p.filter((v, i) => !(i & 1)), ys = p.filter((v, i) => i & 1);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const yi = p[i + 1], yj = p[j + 1];
        if ((yi > y) !== (yj > y) && x < (p[j] - p[i]) * (y - yi) / (yj - yi) + p[i]) inside = !inside;
      }
      return inside;
    }];
  }
  function cap(x1, y1, x2, y2, r = 0.5) {
    const dx = x2 - x1, dy = y2 - y1, n = dx * dx + dy * dy || 1;
    return [Math.min(x1, x2) - r, Math.min(y1, y2) - r, Math.max(x1, x2) + r, Math.max(y1, y2) + r, (x, y) => {
      const q = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / n));
      return Math.hypot(x - x1 - dx * q, y - y1 - dy * q) <= r;
    }];
  }
  function rot(s, a, cx, cy) {
    const co = Math.cos(a), si = Math.sin(a);
    const pts = [[s[0], s[1]], [s[2], s[1]], [s[0], s[3]], [s[2], s[3]]]
      .map(([x, y]) => [cx + (x - cx) * co - (y - cy) * si, cy + (x - cx) * si + (y - cy) * co]);
    const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) =>
      s[4](cx + (x - cx) * co + (y - cy) * si, cy - (x - cx) * si + (y - cy) * co)];
  }
  function cut(a, ...others) {
    return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && !others.some(b => b[4](x, y))];
  }
  function clip(a, b) {
    return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && b[4](x, y)];
  }
  function join(...list) {
    return [Math.min(...list.map(s => s[0])), Math.min(...list.map(s => s[1])),
      Math.max(...list.map(s => s[2])), Math.max(...list.map(s => s[3])),
      (x, y) => list.some(s => s[4](x, y))];
  }
  function draw(s, fill, line, lw = 1) {
    const x0 = Math.floor(s[0]), y0 = Math.floor(s[1]);
    const w = Math.ceil(s[2]) - x0 + 1, h = Math.ceil(s[3]) - y0 + 1;
    const m = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) m[j * w + i] = s[4](x0 + i, y0 + j) ? 1 : 0;
    const has = (i, j) => i >= 0 && j >= 0 && i < w && j < h && m[j * w + i] === 1;
    if (line !== undefined) {
      const r = Math.ceil(lw), rr = lw * lw + lw * 0.5;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        if (!m[j * w + i] || (has(i - 1, j) && has(i + 1, j) && has(i, j - 1) && has(i, j + 1))) continue;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b <= rr && !has(i + a, j + b)) px(x0 + i + a, y0 + j + b, line);
        }
      }
    }
    const dynamic = typeof fill === "function";
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      if (m[j * w + i]) px(x0 + i, y0 + j, dynamic ? fill(x0 + i, y0 + j) : fill);
    }
  }
  function grab(fn) {
    const keep = buf.slice();
    buf.fill(0);
    fn();
    const out = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) out.push(i, buf[i]);
    buf.set(keep);
    return out;
  }
  function blit(layer, dx = 0, dy = 0) {
    for (let k = 0; k < layer.length; k += 2) px(layer[k] % S + dx, Math.floor(layer[k] / S) + dy, layer[k + 1]);
  }
  function spark(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    if (edge !== undefined) {
      for (let k = -r - 1; k <= r + 1; k++) {
        px(x + k, y, edge); px(x, y + k, edge);
        if (Math.abs(k) <= r) { px(x + k, y - 1, edge); px(x + k, y + 1, edge); px(x - 1, y + k, edge); px(x + 1, y + k, edge); }
      }
    }
    for (let k = -r; k <= r; k++) { px(x + k, y, c); px(x, y + k, c); }
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y + 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
  }
  const wave = (u, p = T, ph = 0) => Math.sin(u / p * Math.PI * 2 + ph);
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const n = r.length - 1, i = Math.floor(v * n + (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  const lit = (r, cx, cy, rx, ry = rx, tex = 0) => (x, y) => {
    const a = (x - cx) / rx, b = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
    let v = .06 + .96 * Math.max(0, -.42 * a - .55 * b + .72 * z);
    if (tex) v += (hash(x, y) - .5) * tex;
    return pick(r, v, x, y);
  };
  const grad = (r, x0, y0, x1, y1, tex = 0) => {
    const dx = x1 - x0, dy = y1 - y0, n = dx * dx + dy * dy;
    return (x, y) => pick(r, ((x - x0) * dx + (y - y0) * dy) / n + (tex ? (hash(x, y) - .5) * tex : 0), x, y);
  };
  const ring = (cx, cy, rx, ry, th = 2) => cut(ell(cx, cy, rx, ry), ell(cx, cy, rx - th, ry - th));
  function tube(p, r) {
    const list = [];
    for (let i = 0; i + 3 < p.length; i += 2) list.push(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r));
    return join(...list);
  }
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  const [O, W] = pal("2a1418 ffffff");
  const WOOD = pal("3a1c18 542a1e 723c24 93522c b36c38 d08c4c e8ac6c f8cc94");
  const GLASS = pal("3c6c9c 5a92c0 7cb4dc a0d2ee c4e8fa e4f6ff");
  const FELT = pal("0a1c48 12306c 1c4c9c 2a6cc8 4890e8 80bcfa");
  const WOOL = pal("0c4470 16649c 2488c4 3cace4 70ccf4 b0e8ff");
  const BRASS = pal("704008 a86c10 e0a020 ffd050 fff0a8");
  const grain = (dir, base = .55) => (x, y) => {
    const a = dir ? y : x, b = dir ? x : y;
    const g = Math.sin(a * 1.1 + Math.sin(b / 11) * 2.2 + hash(a, b >> 4) * 1.3);
    return pick(WOOD, base + g * .12 - (dir ? (y - 80) / 700 : (x - 82) / 500), x, y);
  };
  const stand = grab(() => {
    for (const x of [45, 108]) draw(poly(x, 118, x + 12, 118, x + 10, 152, x + 2, 152), grain(false, .42), O, 1.5);
    draw(box(55, 136, 54, 7, 2), grain(true, .45), O, 1.5);
    for (const x of [48, 107]) {
      draw(box(x, 24, 10, 90, 3), grain(false, .62), O, 1.5);
      line([x + 2, 27, x + 2, 108], .5, WOOD[6]);
      draw(ell(x + 5, 20, 5.5), lit(WOOD, x + 5, 19, 6.5), O, 1.5);
    }
    draw(box(57, 30, 51, 80), grain(false, .32), O, 1.5);
    draw(poly(52, 32, 56, 22, 70, 21, 76, 13, 89, 13, 95, 21, 109, 22, 113, 32), grain(true, .64), O, 1.5);
    draw(ring(82.5, 22, 7, 7, 2), BRASS[2], O, 1);
    draw(ell(82.5, 22, 3), lit(BRASS, 82, 21, 4));
    line([57, 30, 108, 30], .7, WOOD[7]);
    draw(ell(82.5, 68, 22, 37), grain(true, .7), O, 1.5);
    draw(ring(82.5, 68, 19.5, 34.5, 1.5), WOOD[1]);
    draw(ell(82.5, 68, 17, 32), grad(GLASS, 100, 100, 66, 36), O, 1);
    draw(box(36, 113, 93, 12, 4), grain(true, .68), O, 1.5);
    line([39, 115, 125, 115], .6, WOOD[7]);
    draw(box(40, 121, 85, 6, 2), grain(true, .4), O, 1);
    draw(box(48, 105, 69, 10, 5), lit(FELT, 82, 108, 45, 9, .12), O, 1.5);
    for (let x = 58; x < 112; x += 13) draw(ell(x, 110, 1.5), FELT[1]);
    draw(box(68, 130, 30, 6, 2), lit(WOOD, 80, 131, 18, 5), O, 1);
  });
  function paint(t) {
    blit(stand);
    const g = (t % 24) * 6, mirror = ell(82.5, 68, 17, 32);
    draw(clip(mirror, poly(52 + g, 32, 62 + g, 32, 22 + g, 104, 12 + g, 104)), (x, y) => GLASS[(x + y) & 1 ? 5 : 4]);
    draw(clip(mirror, poly(66 + g, 32, 70 + g, 32, 30 + g, 104, 26 + g, 104)), W);
    if (g > 36 && g < 78) spark(90, 49, g < 58 ? 5 : 7, W, GLASS[2]);
    const s = wave(t, 24), sw = s * 4;
    for (const [a, b] of [[50, 37], [115, 128]]) {
      draw(tube([a, 50, b, 48, b + (b < a ? -2 : 2), 43], 2.4), grad(BRASS, b, 54, b, 40), O, 1);
    }
    const hx = 36 + Math.round(s * 2), tilt = -.26 + s * .09;
    draw(rot(clip(ell(hx, 60, 17, 21), box(hx - 19, 38, 39, 23)), tilt, hx, 50), lit(FELT, hx - 2, 54, 20, 19, .1), O, 1.5);
    draw(rot(box(hx - 17, 54, 35, 6), tilt, hx, 50), FELT[0]);
    draw(rot(ell(hx, 61, 23, 5), tilt, hx, 50), lit(FELT, hx - 6, 59, 27, 8, .08), O, 1.5);
    draw(rot(ell(hx + 9, 57, 2.4), tilt, hx, 50), BRASS[3], O, 1);
    const knit = (x, y) => {
      const stripe = (y + 6) % 17 < 5;
      const v = .55 + (((x + Math.abs((y % 4) - 2)) % 4) - 1.5) * .12 - (x - 126 - sw) / 90;
      return pick(stripe ? GLASS : WOOL, v + (stripe ? .2 : 0), x, y);
    };
    draw(poly(125, 45, 137, 50, 143 + sw, 92, 131 + sw, 95), knit, O, 1.3);
    draw(poly(117, 47, 132, 44, 134 + sw, 106, 118 + sw, 106), knit, O, 1.3);
    draw(ell(126, 47, 10, 6), lit(WOOL, 124, 45, 12, 9, .15), O, 1.3);
    for (let i = 0; i < 6; i++) line([119.5 + sw + i * 2.7, 107, 119.5 + sw * 1.3 + i * 2.7, 116 - (i & 1) * 2], .6, WOOL[2]);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hall_tree_stand_hi;
},
function(){
const osmosis_egg_hi = (() => {
  // 殻なし卵の浸透実験　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 164, T = 48;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  const pal = s => s.split(" ").map(h => col("#" + h));
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) buf[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry = rx) {
    return [cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / (rx + 0.25), b = (y - cy) / (ry + 0.25);
      return a * a + b * b <= 1;
    }];
  }
  function box(x0, y0, w, h, r = 0) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    return [x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      const dx = Math.max(x0 + r - x, x - x1 + r, 0), dy = Math.max(y0 + r - y, y - y1 + r, 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }];
  }
  function poly(...p) {
    const xs = p.filter((v, i) => !(i & 1)), ys = p.filter((v, i) => i & 1);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const yi = p[i + 1], yj = p[j + 1];
        if ((yi > y) !== (yj > y) && x < (p[j] - p[i]) * (y - yi) / (yj - yi) + p[i]) inside = !inside;
      }
      return inside;
    }];
  }
  function cap(x1, y1, x2, y2, r = 0.5) {
    const dx = x2 - x1, dy = y2 - y1, n = dx * dx + dy * dy || 1;
    return [Math.min(x1, x2) - r, Math.min(y1, y2) - r, Math.max(x1, x2) + r, Math.max(y1, y2) + r, (x, y) => {
      const q = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / n));
      return Math.hypot(x - x1 - dx * q, y - y1 - dy * q) <= r;
    }];
  }
  function rot(s, a, cx, cy) {
    const co = Math.cos(a), si = Math.sin(a);
    const pts = [[s[0], s[1]], [s[2], s[1]], [s[0], s[3]], [s[2], s[3]]]
      .map(([x, y]) => [cx + (x - cx) * co - (y - cy) * si, cy + (x - cx) * si + (y - cy) * co]);
    const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) =>
      s[4](cx + (x - cx) * co + (y - cy) * si, cy - (x - cx) * si + (y - cy) * co)];
  }
  function cut(a, ...others) {
    return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && !others.some(b => b[4](x, y))];
  }
  function clip(a, b) {
    return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && b[4](x, y)];
  }
  function draw(s, fill, line, lw = 1) {
    const x0 = Math.floor(s[0]), y0 = Math.floor(s[1]);
    const w = Math.ceil(s[2]) - x0 + 1, h = Math.ceil(s[3]) - y0 + 1;
    const m = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) m[j * w + i] = s[4](x0 + i, y0 + j) ? 1 : 0;
    const has = (i, j) => i >= 0 && j >= 0 && i < w && j < h && m[j * w + i] === 1;
    if (line !== undefined) {
      const r = Math.ceil(lw), rr = lw * lw + lw * 0.5;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        if (!m[j * w + i] || (has(i - 1, j) && has(i + 1, j) && has(i, j - 1) && has(i, j + 1))) continue;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b <= rr && !has(i + a, j + b)) px(x0 + i + a, y0 + j + b, line);
        }
      }
    }
    const dynamic = typeof fill === "function";
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      if (m[j * w + i]) px(x0 + i, y0 + j, dynamic ? fill(x0 + i, y0 + j) : fill);
    }
  }
  const wave = (u, p = T, ph = 0) => Math.sin(u / p * Math.PI * 2 + ph);
  const ease = (u, a, b) => { const q = Math.max(0, Math.min(1, (u - a) / (b - a))); return q * q * (3 - 2 * q); };
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const n = r.length - 1, i = Math.floor(v * n + (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  const lit = (r, cx, cy, rx, ry = rx, tex = 0) => (x, y) => {
    const a = (x - cx) / rx, b = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
    let v = .06 + .96 * Math.max(0, -.42 * a - .55 * b + .72 * z);
    if (tex) v += (hash(x, y) - .5) * tex;
    return pick(r, v, x, y);
  };
  const grad = (r, x0, y0, x1, y1, tex = 0) => {
    const dx = x1 - x0, dy = y1 - y0, n = dx * dx + dy * dy;
    return (x, y) => pick(r, ((x - x0) * dx + (y - y0) * dy) / n + (tex ? (hash(x, y) - .5) * tex : 0), x, y);
  };
  const ring = (cx, cy, rx, ry, th = 2) => cut(ell(cx, cy, rx, ry), ell(cx, cy, rx - th, ry - th));
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }
  function curve(n, fn) {
    const p = [];
    for (let i = 0; i <= n; i++) p.push(...fn(i / n));
    return p;
  }

  const [O, W] = pal("24405c ffffff");
  const GLASS = pal("6c98bc 94bcd8 bcdaee e0f0fa f6fcff");
  const WATER = pal("3c84c0 54a0d8 70bae8 90d0f2 b4e4fa d4f2ff");
  const EGG = pal("b8705c d8946c eeb884 f8d4a0 ffe8bc fff6da ffffff");
  const YOLK = pal("c86008 ee8810 ffac18 ffcc30 ffe870");
  function paint(t) {
    draw(box(29, 30, 106, 118, 18), GLASS[3], O, 1.5);
    draw(box(33, 26, 98, 22), 0);
    line([33, 30, 33, 48], 1.3, GLASS[1]); line([130, 30, 130, 48], 1.3, GLASS[1]);
    const surf = x => 52 + Math.round(Math.sin((x + t * 3) / 7) * 1.7);
    draw([34, 49, 129, 142, (x, y) => y >= surf(x) && box(34, 36, 96, 108, 14)[4](x, y)], grad(WATER, 118, 160, 56, 40));
    for (let x = 35; x <= 128; x++) { px(x, surf(x), W); px(x, surf(x) + 1, WATER[1]); px(x, surf(x) - 1, WATER[2]); }
    for (const [x, y, w] of [[42, 68, 12], [108, 76, 10], [45, 100, 8], [103, 61, 11], [111, 122, 7]]) {
      line(curve(6, q => [x + q * w, y + Math.sin(q * 6.3 + t / 48 * 6.3) * 1.6]), .4, WATER[5]);
    }
    const g = ease(t, 6, 24) - ease(t, 36, 46);
    const wob = wave(t, 12) * (.03 + .04 * g);
    const rx = (26 + 12 * g) * (1 + wob), ry = (23 + 12 * g) * (1 - wob);
    const cx = 79, cy = 137 - ry;
    const skin = lit(EGG, cx - 1, cy - 1, rx * 1.08, ry * 1.08);
    const yx = cx + 5, yy = cy + 3, yr = 14 + 2 * g;
    draw(ell(cx, cy, rx, ry), (x, y) => {
      const d = Math.hypot(x - yx, y - yy) / yr;
      if (d < .72) return pick(YOLK, .95 - d * .5 - (x - yx + y - yy) / (yr * 3), x, y);
      if (d < 1.15 && (d - .72) / .43 < BAYER[(y & 3) * 4 + (x & 3)] / 16) return YOLK[3];
      return skin(x, y);
    }, pal("8a4c48")[0], 1.5);
    draw(clip(ring(cx, cy, rx - 2, ry - 2, 1.6), box(cx - rx, cy + 3, rx * 1.4, ry)), EGG[3]);
    draw(rot(ell(cx - rx * .46, cy - ry * .5, 7, 4), -.7, cx - rx * .46, cy - ry * .5), W);
    draw(ell(cx - rx * .66, cy - ry * .14, 2), W);
    draw(ell(yx - 4, yy - 4, 2.4, 1.8), EGG[6]);
    if (t > 8 && t < 24) {
      const d = (t % 6) * 1.2;
      for (const [ax, ay, dx] of [[39, cy, 1], [123, cy, -1], [43, cy + 19, 1], [119, cy - 19, -1]]) {
        line([ax + dx * d, ay - 4, ax + dx * (d + 5), ay, ax + dx * d, ay + 4], 1, WATER[0]);
      }
    }
    for (let k = 0; k < 5; k++) {
      const p = (t / 24 + k / 5) % 1, x = [45, 112, 119, 53, 100][k] + Math.sin(p * 9) * 2, y = 132 - p * 70;
      const r = k & 1 ? 4 : 2.6;
      draw(ell(x, y, r), WATER[4], WATER[1], 1);
      px(x - 1, y - 1, W);
    }
    for (let i = 0; i < 9; i++) draw(box(i % 2 ? 119 : 113, 64 + i * 8, i % 2 ? 9 : 15, 1), O);
    draw(cap(26, 29, 134, 29, 3.6), grad(GLASS, 80, 35, 80, 24), O, 1.5);
    draw(poly(19, 20, 36, 25, 27, 35), GLASS[2], O, 1.5);
    line([30, 28, 128, 28], .5, W);
    line([38, 58, 38, 112], 1.2, W);
    line([38, 120, 38, 127], 1.2, W);
    line([43, 144, 120, 144], 1.4, GLASS[1]);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return osmosis_egg_hi;
},
function(){
const portable_projector_hi = (() => {
  // 手のひら投影プロジェクター　12fps・32コマ
  const canvas = document.createElement("canvas");
  const S = 164, T = 32;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  const pal = s => s.split(" ").map(h => col("#" + h));
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) buf[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry = rx) {
    return [cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / (rx + 0.25), b = (y - cy) / (ry + 0.25);
      return a * a + b * b <= 1;
    }];
  }
  function box(x0, y0, w, h, r = 0) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    return [x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      const dx = Math.max(x0 + r - x, x - x1 + r, 0), dy = Math.max(y0 + r - y, y - y1 + r, 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }];
  }
  function poly(...p) {
    const xs = p.filter((v, i) => !(i & 1)), ys = p.filter((v, i) => i & 1);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const yi = p[i + 1], yj = p[j + 1];
        if ((yi > y) !== (yj > y) && x < (p[j] - p[i]) * (y - yi) / (yj - yi) + p[i]) inside = !inside;
      }
      return inside;
    }];
  }
  function cap(x1, y1, x2, y2, r = 0.5) {
    const dx = x2 - x1, dy = y2 - y1, n = dx * dx + dy * dy || 1;
    return [Math.min(x1, x2) - r, Math.min(y1, y2) - r, Math.max(x1, x2) + r, Math.max(y1, y2) + r, (x, y) => {
      const q = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / n));
      return Math.hypot(x - x1 - dx * q, y - y1 - dy * q) <= r;
    }];
  }
  function cut(a, ...others) {
    return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && !others.some(b => b[4](x, y))];
  }
  function draw(s, fill, line, lw = 1) {
    const x0 = Math.floor(s[0]), y0 = Math.floor(s[1]);
    const w = Math.ceil(s[2]) - x0 + 1, h = Math.ceil(s[3]) - y0 + 1;
    const m = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) m[j * w + i] = s[4](x0 + i, y0 + j) ? 1 : 0;
    const has = (i, j) => i >= 0 && j >= 0 && i < w && j < h && m[j * w + i] === 1;
    if (line !== undefined) {
      const r = Math.ceil(lw), rr = lw * lw + lw * 0.5;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        if (!m[j * w + i] || (has(i - 1, j) && has(i + 1, j) && has(i, j - 1) && has(i, j + 1))) continue;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b <= rr && !has(i + a, j + b)) px(x0 + i + a, y0 + j + b, line);
        }
      }
    }
    const dynamic = typeof fill === "function";
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      if (m[j * w + i]) px(x0 + i, y0 + j, dynamic ? fill(x0 + i, y0 + j) : fill);
    }
  }
  function grab(fn) {
    const keep = buf.slice();
    buf.fill(0);
    fn();
    const out = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) out.push(i, buf[i]);
    buf.set(keep);
    return out;
  }
  function blit(layer, dx = 0, dy = 0) {
    for (let k = 0; k < layer.length; k += 2) px(layer[k] % S + dx, Math.floor(layer[k] / S) + dy, layer[k + 1]);
  }
  function star(cx, cy, r, r2, n = 5, a = -Math.PI / 2) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const q = i & 1 ? r2 : r, u = a + i * Math.PI / n;
      p.push(cx + Math.cos(u) * q, cy + Math.sin(u) * q);
    }
    return poly(...p);
  }
  function spark(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    if (edge !== undefined) {
      for (let k = -r - 1; k <= r + 1; k++) {
        px(x + k, y, edge); px(x, y + k, edge);
        if (Math.abs(k) <= r) { px(x + k, y - 1, edge); px(x + k, y + 1, edge); px(x - 1, y + k, edge); px(x + 1, y + k, edge); }
      }
    }
    for (let k = -r; k <= r; k++) { px(x + k, y, c); px(x, y + k, c); }
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y + 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
  }
  const wave = (u, p = T, ph = 0) => Math.sin(u / p * Math.PI * 2 + ph);
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const n = r.length - 1, i = Math.floor(v * n + (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  const lit = (r, cx, cy, rx, ry = rx, tex = 0) => (x, y) => {
    const a = (x - cx) / rx, b = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
    let v = .06 + .96 * Math.max(0, -.42 * a - .55 * b + .72 * z);
    if (tex) v += (hash(x, y) - .5) * tex;
    return pick(r, v, x, y);
  };
  const grad = (r, x0, y0, x1, y1, tex = 0) => {
    const dx = x1 - x0, dy = y1 - y0, n = dx * dx + dy * dy;
    return (x, y) => pick(r, ((x - x0) * dx + (y - y0) * dy) / n + (tex ? (hash(x, y) - .5) * tex : 0), x, y);
  };
  const ring = (cx, cy, rx, ry, th = 2) => cut(ell(cx, cy, rx, ry), ell(cx, cy, rx - th, ry - th));
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  const [O, W] = pal("161428 ffffff");
  const SILVER = pal("42466a 5e648a 7e86aa a0aac8 c2cce2 e0e8f6 f8fbff");
  const BLACK = pal("12101e 1e1c30 2e2c46 45435f 62607e");
  const BEAM = pal("2a84e0 58b0fa 90d8ff c8f0ff f4fdff");
  const HOLO = pal("e08810 ffb820 ffdc40 fff288 fffcd8");
  const unit = grab(() => {
    for (const x of [24, 70]) draw(box(x, 136, 13, 10, 4), lit(BLACK, x + 6, 139, 9), O, 1.5);
    draw(poly(82, 105, 101, 87, 101, 122, 82, 141), grad(BLACK, 80, 145, 100, 86), O, 1.5);
    for (let k = 0; k < 4; k++) line([86, 116 + k * 6, 97, 106 + k * 6], .5, BLACK[0]);
    draw(poly(17, 105, 36, 87, 101, 87, 82, 105), grad(SILVER, 100, 84, 26, 110, .06), O, 1.5);
    draw(box(17, 105, 66, 36, 4), (x, y) => pick(SILVER, .72 - (y - 105) / 80 + (hash(x >> 3, y) - .5) * .16, x, y), O, 1.5);
    line([20, 106, 80, 106], .5, W);
    draw(box(22, 127, 56, 10, 3), grad(BLACK, 22, 140, 30, 124), O, 1);
    for (let x = 27; x < 58; x += 6) draw(box(x, 129, 3, 6, 1), BLACK[0]);
    draw(ell(38, 95, 8, 3.4), lit(BLACK, 36, 94, 10, 5), O, 1);
    draw(ell(55, 95, 6, 2.6), lit(SILVER, 53, 94, 8, 4), O, 1);
    draw(ell(77, 98, 20), lit(SILVER, 72, 92, 25), O, 1.5);
    draw(ring(77, 98, 16, 16, 3), grad(BLACK, 66, 86, 88, 110));
    draw(ell(79, 96, 12.5), lit(pal("081430 102c60 1c4c9c 2a78d0 58b8f8 b8ecff"), 76, 93, 14), O, 1);
    draw(ring(79, 96, 8, 8, 1), BEAM[1]);
    draw(ell(82, 92, 3.4, 2.6), W);
    px(75, 101, BEAM[3]); px(76, 102, BEAM[3]); px(77, 102, BEAM[2]);
  });
  function paint(t) {
    const flow = t % 8;
    const beam = poly(83, 87, 89, 14, 151, 79, 95, 99);
    draw(beam, (x, y) => {
      const d = Math.hypot(x - 84, y - 92);
      const band = (d - flow * 2 + 800) % 16;
      const density = .72 - d / 130 + (band < 5 ? .3 : 0);
      return density > (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16 ? pick(BEAM, 1 - d / 95, x, y) : 0;
    });
    line([83, 87, 89, 14], .6, BEAM[1]); line([95, 99, 151, 79], .6, BEAM[1]);
    const s = 1 + wave(t, 16) * .06, a = -Math.PI / 2 + wave(t) * .17;
    const face = star(119, 46, 31 * s, 14.5 * s, 5, a);
    draw(face, (x, y) => (y + (t >> 1)) % 5 === 0 ? BEAM[2] : pick(HOLO, 1 - (x - 100 + y - 24) / 62, x, y), BEAM[0], 1.5);
    draw(star(119, 46, 16 * s, 7.5 * s, 5, a), (x, y) => (y + (t >> 1)) % 5 === 0 ? BEAM[3] : pick(HOLO.slice(2), 1 - (x - 108 + y - 34) / 30, x, y));
    draw(ell(114, 40, 2.6, 2), W);
    spark(146, 20, t % 16 < 8 ? 6 : 3, W, BEAM[1]);
    spark(98, 62, t % 16 < 8 ? 3 : 5, W, BEAM[1]);
    spark(145, 100, t % 16 < 8 ? 2 : 4, W, HOLO[1]);
    blit(unit);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return portable_projector_hi;
},
function(){
const harbor_bollard_lamp_hi = (() => {
  // 港の照明付き係留柱　12fps・32コマ
  const canvas = document.createElement("canvas");
  const S = 164, T = 32;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  const pal = s => s.split(" ").map(h => col("#" + h));
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) buf[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry = rx) {
    return [cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / (rx + 0.25), b = (y - cy) / (ry + 0.25);
      return a * a + b * b <= 1;
    }];
  }
  function box(x0, y0, w, h, r = 0) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    return [x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      const dx = Math.max(x0 + r - x, x - x1 + r, 0), dy = Math.max(y0 + r - y, y - y1 + r, 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }];
  }
  function cap(x1, y1, x2, y2, r = 0.5) {
    const dx = x2 - x1, dy = y2 - y1, n = dx * dx + dy * dy || 1;
    return [Math.min(x1, x2) - r, Math.min(y1, y2) - r, Math.max(x1, x2) + r, Math.max(y1, y2) + r, (x, y) => {
      const q = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / n));
      return Math.hypot(x - x1 - dx * q, y - y1 - dy * q) <= r;
    }];
  }
  function rot(s, a, cx, cy) {
    const co = Math.cos(a), si = Math.sin(a);
    const pts = [[s[0], s[1]], [s[2], s[1]], [s[0], s[3]], [s[2], s[3]]]
      .map(([x, y]) => [cx + (x - cx) * co - (y - cy) * si, cy + (x - cx) * si + (y - cy) * co]);
    const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) =>
      s[4](cx + (x - cx) * co + (y - cy) * si, cy - (x - cx) * si + (y - cy) * co)];
  }
  function cut(a, ...others) {
    return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && !others.some(b => b[4](x, y))];
  }
  function clip(a, b) {
    return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && b[4](x, y)];
  }
  function join(...list) {
    return [Math.min(...list.map(s => s[0])), Math.min(...list.map(s => s[1])),
      Math.max(...list.map(s => s[2])), Math.max(...list.map(s => s[3])),
      (x, y) => list.some(s => s[4](x, y))];
  }
  function draw(s, fill, line, lw = 1) {
    const x0 = Math.floor(s[0]), y0 = Math.floor(s[1]);
    const w = Math.ceil(s[2]) - x0 + 1, h = Math.ceil(s[3]) - y0 + 1;
    const m = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) m[j * w + i] = s[4](x0 + i, y0 + j) ? 1 : 0;
    const has = (i, j) => i >= 0 && j >= 0 && i < w && j < h && m[j * w + i] === 1;
    if (line !== undefined) {
      const r = Math.ceil(lw), rr = lw * lw + lw * 0.5;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        if (!m[j * w + i] || (has(i - 1, j) && has(i + 1, j) && has(i, j - 1) && has(i, j + 1))) continue;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b <= rr && !has(i + a, j + b)) px(x0 + i + a, y0 + j + b, line);
        }
      }
    }
    const dynamic = typeof fill === "function";
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      if (m[j * w + i]) px(x0 + i, y0 + j, dynamic ? fill(x0 + i, y0 + j) : fill);
    }
  }
  function grab(fn) {
    const keep = buf.slice();
    buf.fill(0);
    fn();
    const out = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) out.push(i, buf[i]);
    buf.set(keep);
    return out;
  }
  function blit(layer, dx = 0, dy = 0) {
    for (let k = 0; k < layer.length; k += 2) px(layer[k] % S + dx, Math.floor(layer[k] / S) + dy, layer[k + 1]);
  }
  const wave = (u, p = T, ph = 0) => Math.sin(u / p * Math.PI * 2 + ph);
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const n = r.length - 1, i = Math.floor(v * n + (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  const lit = (r, cx, cy, rx, ry = rx, tex = 0) => (x, y) => {
    const a = (x - cx) / rx, b = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
    let v = .06 + .96 * Math.max(0, -.42 * a - .55 * b + .72 * z);
    if (tex) v += (hash(x, y) - .5) * tex;
    return pick(r, v, x, y);
  };
  const cyl = (r, cx, rx, tex = 0) => (x, y) => {
    const u = (x - cx) / rx;
    let v = u < -.8 ? .4 : u < -.2 ? .98 - Math.abs(u + .52) * .9 : .72 - (u + .2) * .6;
    if (tex) v += (hash(x, y) - .5) * tex;
    return pick(r, v, x, y);
  };
  const grad = (r, x0, y0, x1, y1, tex = 0) => {
    const dx = x1 - x0, dy = y1 - y0, n = dx * dx + dy * dy;
    return (x, y) => pick(r, ((x - x0) * dx + (y - y0) * dy) / n + (tex ? (hash(x, y) - .5) * tex : 0), x, y);
  };
  function tube(p, r) {
    const list = [];
    for (let i = 0; i + 3 < p.length; i += 2) list.push(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r));
    return join(...list);
  }
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  const [O, W] = pal("26101c ffffff");
  const RED = pal("3c0c1c 601424 8c1c2c b82830 dc3c34 f45c40 ff8c60 ffc0a0");
  const ROPE = pal("4c2c1c 744828 9c6c3c c49558 e4bc7c f8dca8");
  const IRON = pal("18141f 2c2838 474258 6a647e 948ea6");
  const AMBER = pal("a83c08 dc6408 ff9010 ffb828 ffdc58 fff4a8 ffffff");
  const FOG = pal("93a6c6 bccbe2 dce6f4 f4f8ff");
  const post = grab(() => {
    const paintwork = cyl(RED, 82, 44, .06);
    draw(box(35, 134, 95, 17, 7), paintwork, O, 1.5);
    draw(box(51, 74, 63, 62, 4), cyl(RED, 82, 32, .06), O, 1.5);
    draw(box(40, 62, 85, 18, 8), paintwork, O, 1.5);
    line([44, 65, 96, 65], .7, RED[6]); line([39, 137, 92, 137], .7, RED[6]);
    for (const x of [46, 62, 103, 118]) {
      draw(ell(x, 143, 2.8), lit(RED, x - 1, 142, 3.4), RED[0], 1);
      draw(ell(x, 72, 2.4), lit(RED, x - 1, 71, 3), RED[0], 1);
    }
    for (const [x, y] of [[58, 84], [106, 126], [52, 130], [99, 68]]) draw(ell(x, y, 2.4, 1.3), IRON[1]);
    draw(box(66, 53, 32, 11, 3), cyl(IRON, 82, 17), O, 1.5);
    for (const y of [89, 101, 113]) {
      draw(cap(49, y, 115, y + 8, 6.6), (x, j) => {
        const across = (j - y - (x - 49) * .12) / 6.6, twist = ((x + (j - y) * 1.6) % 10 + 10) % 10;
        return pick(ROPE, .72 - across * .34 - (x - 80) / 180 - (twist < 2.4 ? .34 : 0), x, j);
      }, O, 1.5);
    }
    draw(tube([113, 120, 121, 124, 127, 134, 124, 144], 4.6), (x, y) => pick(ROPE, (x + y) % 8 < 2 ? .3 : .68, x, y), O, 1.5);
    for (const k of [-3, 0, 3]) line([124 + k, 146, 123 + k * 1.6, 153], .5, ROPE[3]);
  });
  function paint(t) {
    const v = .5 + .5 * wave(t, 16);
    draw(cut(ell(82, 37, 24 + v * 7), ell(82, 37, 19, 17)), (x, y) => {
      const d = (Math.hypot(x - 82, y - 37) - 17) / (7 + v * 9);
      return (1 - d) * v > (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16 ? AMBER[d < .4 ? 3 : 2] : 0;
    });
    blit(post);
    draw(ell(82, 37, 18, 17), (x, y) => {
      const d = Math.hypot(x - 80, y - 36) / (15 + v * 7);
      return pick(AMBER, .98 - d * .86 + v * .16, x, y);
    }, O, 1.5);
    draw(ell(82, 40, 4.5, 6), pick(AMBER, .7 + v * .3, 0, 0), AMBER[2], 1);
    line([80, 46, 80, 50], .5, IRON[1]); line([84, 46, 84, 50], .5, IRON[1]);
    for (const x of [72, 92]) line([x, 24, x + (x < 82 ? -5 : 5), 37, x, 51], .7, IRON[2]);
    draw(rot(ell(73, 29, 2, 6), .7, 73, 29), W);
    draw(box(66, 50, 33, 6, 2), cyl(IRON, 82, 18), O, 1.5);
    draw(box(68, 16, 29, 8, 3), cyl(IRON, 82, 16), O, 1.5);
    draw(clip(ell(82, 17, 11, 8), box(68, 8, 30, 9)), lit(IRON, 80, 13, 13, 9), O, 1.5);
    draw(ell(82, 10, 3.6), lit(IRON, 81, 9, 4.6), O, 1.5);
    const dx = Math.round(wave(t) * 7);
    for (const [x0, y, w, r, k] of [[24, 118, 27, 4.6, 1], [108, 52, 29, 4, -1], [92, 142, 34, 4, 1], [24, 56, 20, 3.4, -1]]) {
      const x = x0 + dx * k;
      draw(join(cap(x, y, x + w, y, r), ell(x + w * .36, y - 3, r + 3, r + 1), ell(x + w * .68, y - 1, r + 1, r)), grad(FOG, x + 6, y + r + 2, x + 4, y - r - 3), FOG[0], 1);
    }
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return harbor_bollard_lamp_hi;
},
function(){
const desert_oasis_moon_hi = (() => {
  // 三日月の砂漠オアシス　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 164, T = 48;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  const pal = s => s.split(" ").map(h => col("#" + h));
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) buf[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry = rx) {
    return [cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / (rx + 0.25), b = (y - cy) / (ry + 0.25);
      return a * a + b * b <= 1;
    }];
  }
  function box(x0, y0, w, h, r = 0) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    return [x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      const dx = Math.max(x0 + r - x, x - x1 + r, 0), dy = Math.max(y0 + r - y, y - y1 + r, 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }];
  }
  function poly(...p) {
    const xs = p.filter((v, i) => !(i & 1)), ys = p.filter((v, i) => i & 1);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const yi = p[i + 1], yj = p[j + 1];
        if ((yi > y) !== (yj > y) && x < (p[j] - p[i]) * (y - yi) / (yj - yi) + p[i]) inside = !inside;
      }
      return inside;
    }];
  }
  function cap(x1, y1, x2, y2, r = 0.5) {
    const dx = x2 - x1, dy = y2 - y1, n = dx * dx + dy * dy || 1;
    return [Math.min(x1, x2) - r, Math.min(y1, y2) - r, Math.max(x1, x2) + r, Math.max(y1, y2) + r, (x, y) => {
      const q = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / n));
      return Math.hypot(x - x1 - dx * q, y - y1 - dy * q) <= r;
    }];
  }
  function cut(a, ...others) {
    return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && !others.some(b => b[4](x, y))];
  }
  function clip(a, b) {
    return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && b[4](x, y)];
  }
  function join(...list) {
    return [Math.min(...list.map(s => s[0])), Math.min(...list.map(s => s[1])),
      Math.max(...list.map(s => s[2])), Math.max(...list.map(s => s[3])),
      (x, y) => list.some(s => s[4](x, y))];
  }
  function draw(s, fill, line, lw = 1) {
    const x0 = Math.floor(s[0]), y0 = Math.floor(s[1]);
    const w = Math.ceil(s[2]) - x0 + 1, h = Math.ceil(s[3]) - y0 + 1;
    const m = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) m[j * w + i] = s[4](x0 + i, y0 + j) ? 1 : 0;
    const has = (i, j) => i >= 0 && j >= 0 && i < w && j < h && m[j * w + i] === 1;
    if (line !== undefined) {
      const r = Math.ceil(lw), rr = lw * lw + lw * 0.5;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        if (!m[j * w + i] || (has(i - 1, j) && has(i + 1, j) && has(i, j - 1) && has(i, j + 1))) continue;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b <= rr && !has(i + a, j + b)) px(x0 + i + a, y0 + j + b, line);
        }
      }
    }
    const dynamic = typeof fill === "function";
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      if (m[j * w + i]) px(x0 + i, y0 + j, dynamic ? fill(x0 + i, y0 + j) : fill);
    }
  }
  function grab(fn) {
    const keep = buf.slice();
    buf.fill(0);
    fn();
    const out = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) out.push(i, buf[i]);
    buf.set(keep);
    return out;
  }
  function blit(layer, dx = 0, dy = 0) {
    for (let k = 0; k < layer.length; k += 2) px(layer[k] % S + dx, Math.floor(layer[k] / S) + dy, layer[k + 1]);
  }
  function spark(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    if (edge !== undefined) {
      for (let k = -r - 1; k <= r + 1; k++) {
        px(x + k, y, edge); px(x, y + k, edge);
        if (Math.abs(k) <= r) { px(x + k, y - 1, edge); px(x + k, y + 1, edge); px(x - 1, y + k, edge); px(x + 1, y + k, edge); }
      }
    }
    for (let k = -r; k <= r; k++) { px(x + k, y, c); px(x, y + k, c); }
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y + 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
  }
  const wave = (u, p = T, ph = 0) => Math.sin(u / p * Math.PI * 2 + ph);
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const n = r.length - 1, i = Math.floor(v * n + (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  const lit = (r, cx, cy, rx, ry = rx, tex = 0) => (x, y) => {
    const a = (x - cx) / rx, b = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
    let v = .06 + .96 * Math.max(0, -.42 * a - .55 * b + .72 * z);
    if (tex) v += (hash(x, y) - .5) * tex;
    return pick(r, v, x, y);
  };
  const grad = (r, x0, y0, x1, y1, tex = 0) => {
    const dx = x1 - x0, dy = y1 - y0, n = dx * dx + dy * dy;
    return (x, y) => pick(r, ((x - x0) * dx + (y - y0) * dy) / n + (tex ? (hash(x, y) - .5) * tex : 0), x, y);
  };
  function tube(p, r) {
    const list = [];
    for (let i = 0; i + 3 < p.length; i += 2) list.push(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r));
    return join(...list);
  }
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }
  function curve(n, fn) {
    const p = [];
    for (let i = 0; i <= n; i++) p.push(...fn(i / n));
    return p;
  }

  const [O, W] = pal("141030 ffffff");
  const SKY = pal("0e0c30 141848 1c2660 273878 36508f 4c6ca4 6c8cb4");
  const MOON = pal("c8a050 e8c468 fbe088 fff2b8 fffbe4");
  const SAND = pal("4c2c34 6c4038 8c5a3c ac7844 c89854 e0b86c f4d890 fff0bc");
  const POOL = pal("0c1c48 14306c 1c4890 2c68b0 4c94cc 88c4e4 d8f0ff");
  const LEAF = pal("0a2c30 104438 186044 288050 40a058 70c064 b0e080");
  const TRUNK = pal("2c1820 4c2a24 6c402c 8c5a34 ac7844");
  const frame = box(13, 13, 139, 139, 30);
  const inside = s => clip(s, frame);
  const sky = grab(() => {
    draw(frame, grad(SKY, 82, 14, 82, 102), O, 2);
    draw(inside(cut(ell(114, 44, 22), ell(105, 37, 20))), (x, y) => pick(SKY, .78, x, y));
    draw(inside(cut(ell(114, 44, 17), ell(105, 37, 16))), grad(MOON, 104, 36, 128, 56, .12));
    for (const [x, y, r] of [[122, 52, 2.4], [126, 42, 1.4], [113, 58, 1.6]]) draw(clip(ell(x, y, r), cut(ell(114, 44, 16), ell(105, 37, 17))), MOON[1]);
    for (let i = 0; i < 60; i++) {
      const x = 18 + Math.floor(hash(i, 3) * 128), y = 18 + Math.floor(hash(i, 9) * 62);
      if (Math.hypot(x - 114, y - 44) > 26 && frame[4](x, y)) px(x, y, SKY[hash(i, 1) > .6 ? 6 : 5]);
    }
    draw(inside(poly(13, 94, 34, 80, 52, 84, 78, 98, 104, 76, 124, 86, 152, 92, 152, 152, 13, 152)), grad(SAND, 60, 140, 90, 74, .08));
    draw(inside(poly(104, 76, 124, 86, 152, 92, 152, 112, 126, 102, 112, 88)), grad(SAND, 150, 100, 100, 70, .1));
    draw(inside(poly(34, 80, 52, 84, 78, 98, 62, 100, 46, 88)), grad(SAND, 40, 104, 58, 80, .08));
    line([36, 81, 52, 85, 76, 97], .5, SAND[5]); line([106, 77, 124, 87, 148, 92], .5, SAND[5]);
  });
  const shore = grab(() => {
    draw(inside(poly(13, 110, 40, 100, 72, 112, 110, 100, 152, 106, 152, 152, 13, 152)), grad(SAND, 90, 160, 60, 96, .14));
    line([15, 111, 40, 101, 72, 113], .6, SAND[6]); line([74, 112, 110, 101, 148, 107], .6, SAND[6]);
    draw(inside(ell(83, 127, 46, 15)), SAND[2]);
    draw(inside(ell(83, 126, 43, 13)), grad(POOL, 83, 112, 83, 142), POOL[0], 1);
  });
  function palm(bx, by, mx, my, tx, ty, s, sw) {
    const trunk = tube([bx, by, mx, my, tx, ty], 4.6 * s);
    draw(trunk, (x, y) => pick(TRUNK, ((y + (x >> 1)) % 7 < 2 ? .15 : .72) - (x - mx) / 60, x, y), O, 1.3);
    [[-33, 9], [-27, -19], [2, -32], [28, -19], [34, 9], [-12, 20]].forEach(([ex, ey], k) => {
      const hx = tx + ex * s + sw, hy = ty + ey * s, lx = tx + ex * s * .52, ly = ty + ey * s * .5 - 12 * s;
      const spine = curve(9, q => [(1 - q) * (1 - q) * tx + 2 * q * (1 - q) * lx + q * q * hx, (1 - q) * (1 - q) * ty + 2 * q * (1 - q) * ly + q * q * hy]);
      for (let i = 2; i < spine.length - 2; i += 2) {
        const x = spine[i], y = spine[i + 1], len = (11 - i * .35) * s;
        const dx = spine[i + 2] - spine[i - 2], dy = spine[i + 3] - spine[i - 1], n = Math.hypot(dx, dy) || 1;
        for (const side of [-1, 1]) {
          const c = LEAF[side < 0 ? 4 - (k % 2) : 2 + (k % 2)];
          line([x, y, x + (-dy / n * side + dx / n * .7) * len, y + (dx / n * side + dy / n * .7) * len + 2], .7, c);
        }
      }
      line(spine, .6, LEAF[5]);
    });
    for (const [ox, oy] of [[-4, 4], [4, 3], [0, 6]]) draw(ell(tx + ox * s, ty + oy * s, 3.6 * s), lit(TRUNK, tx + ox * s - 1, ty + oy * s - 1, 4.6 * s), O, 1);
  }
  function paint(t) {
    blit(sky);
    blit(shore);
    [[40, 34], [66, 24], [86, 52], [28, 58], [138, 68], [90, 20], [56, 62]].forEach(([x, y], k) => {
      const r = (t + k * 7) % 24;
      if (r < 8) spark(x, y, r < 2 || r > 5 ? 2 : 4, W, SKY[4]);
      else px(x, y, MOON[4]);
    });
    for (let k = 0; k < 6; k++) {
      const o = Math.round(wave(t, 24, k * 1.7) * 7);
      line([96 + o - (k & 1) * 6, 117 + k * 3.6, 106 + o + (k % 3) * 3, 117 + k * 3.6], .5, k % 2 ? POOL[6] : MOON[2]);
      line([62 - o + (k & 1) * 8, 119 + k * 3, 72 - o + (k & 1) * 8, 119 + k * 3], .5, POOL[5]);
    }
    const sw = wave(t, 48, 1) * 2;
    palm(122, 118, 126, 100, 119, 86, .62, sw);
    palm(47, 125, 36, 96, 51, 65, 1, sw);
    for (const [x, y] of [[32, 134], [40, 138], [124, 137], [133, 129], [60, 141]]) {
      for (const [dx, h] of [[-4, 7], [0, 10], [4, 6]]) line([x, y, x + dx + sw * .5, y - h], .5, LEAF[dx === 0 ? 4 : 3]);
    }
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return desert_oasis_moon_hi;
},
function(){
const biolum_fungus_ground_hi = (() => {
  // 光る菌糸の地下床　12fps・32コマ
  const canvas = document.createElement("canvas");
  const S = 164, T = 32;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  const pal = s => s.split(" ").map(h => col("#" + h));
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) buf[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry = rx) {
    return [cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / (rx + 0.25), b = (y - cy) / (ry + 0.25);
      return a * a + b * b <= 1;
    }];
  }
  function box(x0, y0, w, h, r = 0) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    return [x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      const dx = Math.max(x0 + r - x, x - x1 + r, 0), dy = Math.max(y0 + r - y, y - y1 + r, 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }];
  }
  function poly(...p) {
    const xs = p.filter((v, i) => !(i & 1)), ys = p.filter((v, i) => i & 1);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const yi = p[i + 1], yj = p[j + 1];
        if ((yi > y) !== (yj > y) && x < (p[j] - p[i]) * (y - yi) / (yj - yi) + p[i]) inside = !inside;
      }
      return inside;
    }];
  }
  function cap(x1, y1, x2, y2, r = 0.5) {
    const dx = x2 - x1, dy = y2 - y1, n = dx * dx + dy * dy || 1;
    return [Math.min(x1, x2) - r, Math.min(y1, y2) - r, Math.max(x1, x2) + r, Math.max(y1, y2) + r, (x, y) => {
      const q = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / n));
      return Math.hypot(x - x1 - dx * q, y - y1 - dy * q) <= r;
    }];
  }
  function rot(s, a, cx, cy) {
    const co = Math.cos(a), si = Math.sin(a);
    const pts = [[s[0], s[1]], [s[2], s[1]], [s[0], s[3]], [s[2], s[3]]]
      .map(([x, y]) => [cx + (x - cx) * co - (y - cy) * si, cy + (x - cx) * si + (y - cy) * co]);
    const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) =>
      s[4](cx + (x - cx) * co + (y - cy) * si, cy - (x - cx) * si + (y - cy) * co)];
  }
  function cut(a, ...others) {
    return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && !others.some(b => b[4](x, y))];
  }
  function clip(a, b) {
    return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && b[4](x, y)];
  }
  function draw(s, fill, line, lw = 1) {
    const x0 = Math.floor(s[0]), y0 = Math.floor(s[1]);
    const w = Math.ceil(s[2]) - x0 + 1, h = Math.ceil(s[3]) - y0 + 1;
    const m = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) m[j * w + i] = s[4](x0 + i, y0 + j) ? 1 : 0;
    const has = (i, j) => i >= 0 && j >= 0 && i < w && j < h && m[j * w + i] === 1;
    if (line !== undefined) {
      const r = Math.ceil(lw), rr = lw * lw + lw * 0.5;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        if (!m[j * w + i] || (has(i - 1, j) && has(i + 1, j) && has(i, j - 1) && has(i, j + 1))) continue;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b <= rr && !has(i + a, j + b)) px(x0 + i + a, y0 + j + b, line);
        }
      }
    }
    const dynamic = typeof fill === "function";
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      if (m[j * w + i]) px(x0 + i, y0 + j, dynamic ? fill(x0 + i, y0 + j) : fill);
    }
  }
  function grab(fn) {
    const keep = buf.slice();
    buf.fill(0);
    fn();
    const out = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) out.push(i, buf[i]);
    buf.set(keep);
    return out;
  }
  function blit(layer, dx = 0, dy = 0) {
    for (let k = 0; k < layer.length; k += 2) px(layer[k] % S + dx, Math.floor(layer[k] / S) + dy, layer[k + 1]);
  }
  function spark(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    if (edge !== undefined) {
      for (let k = -r - 1; k <= r + 1; k++) {
        px(x + k, y, edge); px(x, y + k, edge);
        if (Math.abs(k) <= r) { px(x + k, y - 1, edge); px(x + k, y + 1, edge); px(x - 1, y + k, edge); px(x + 1, y + k, edge); }
      }
    }
    for (let k = -r; k <= r; k++) { px(x + k, y, c); px(x, y + k, c); }
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y + 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
  }
  const wave = (u, p = T, ph = 0) => Math.sin(u / p * Math.PI * 2 + ph);
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const n = r.length - 1, i = Math.floor(v * n + (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  const lit = (r, cx, cy, rx, ry = rx, tex = 0) => (x, y) => {
    const a = (x - cx) / rx, b = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
    let v = .06 + .96 * Math.max(0, -.42 * a - .55 * b + .72 * z);
    if (tex) v += (hash(x, y) - .5) * tex;
    return pick(r, v, x, y);
  };
  const cyl = (r, cx, rx, tex = 0) => (x, y) => {
    const u = (x - cx) / rx;
    let v = u < -.8 ? .4 : u < -.2 ? .98 - Math.abs(u + .52) * .9 : .72 - (u + .2) * .6;
    if (tex) v += (hash(x, y) - .5) * tex;
    return pick(r, v, x, y);
  };
  const ring = (cx, cy, rx, ry, th = 2) => cut(ell(cx, cy, rx, ry), ell(cx, cy, rx - th, ry - th));
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  const [O, W] = pal("120a24 ffffff");
  const SOIL = pal("140a20 221234 321c48 462a5c 5e3c70 7a5684 9c7a9c");
  const GLOW = pal("0c3478 1458a8 1c84d0 30b0f0 64d8fc a8f4ff e8ffff");
  const STEM = pal("2c6898 4c94bc 7cbcd8 b0e0ec dcf8fc ffffff");
  const soil = grab(() => {
    draw(box(18, 96, 129, 52, 20), (x, y) => pick(SOIL, .34 - (y - 110) / 140 + (hash(x >> 1, y >> 1) - .5) * .4, x, y), O, 1.5);
    draw(ell(82, 98, 64, 25), (x, y) => {
      const d = Math.hypot((x - 70) / 74, (y - 90) / 32);
      return pick(SOIL, .72 - d * .38 + (hash(x >> 1, y) - .5) * .28, x, y);
    }, O, 1.5);
    draw(ring(82, 98, 63, 24, 1), (x, y) => y < 98 ? SOIL[5] : SOIL[1]);
    for (const [x, y, r] of [[38, 92, 6], [128, 94, 4.5], [58, 117, 5], [109, 120, 6], [31, 134, 4], [134, 132, 3.6], [87, 137, 3]]) {
      draw(ell(x, y, r, r * .68), lit(SOIL, x - 1, y - 1, r + 1, r, .2), O, 1);
    }
    for (const p of [[34, 122, 40, 132, 36, 142], [70, 124, 74, 135, 68, 145], [118, 126, 113, 137, 118, 144]]) line(p, .5, SOIL[5]);
  });
  const PATHS = [[83, 106, 71, 99, 58, 103, 47, 108, 26, 99], [83, 106, 96, 113, 113, 107, 122, 103, 141, 106], [83, 106, 76, 121, 61, 126, 54, 134, 50, 145], [104, 112, 106, 125, 122, 131, 132, 143], [66, 101, 55, 89, 32, 90], [83, 106, 91, 123, 84, 133, 87, 146]];
  function shroom(x, y, r, h, beat) {
    draw(cut(ell(x, y - h, r + 7, r * .82 + 7), ell(x, y - h, r + 1, r * .82 + 1)), (i, j) => {
      const d = (Math.hypot(i - x, (j - y + h) * 1.15) - r) / 9;
      return (beat ? .55 : .22) * (1 - d) > (BAYER[(j & 3) * 4 + (i & 3)] + .5) / 16 ? GLOW[3] : buf[j * S + i];
    });
    const w = r * .22 + 1;
    draw(poly(x - w - 3, y, x - w + 1, y - h, x + w + 1, y - h, x + w + 3, y), cyl(STEM, x, w + 3, .05), O, 1.3);
    draw(ell(x, y - h + 3, r - 1, r * .3), (i, j) => GLOW[(Math.floor(Math.atan2((j - y + h) * 4, i - x) * 9) & 1) ? 2 : 4], O, 1.3);
    draw(clip(ell(x, y - h, r, r * .82), box(x - r - 1, y - h - r, r * 2 + 3, r + 3)), lit(GLOW.slice(0, 6), x - r * .1, y - h, r * 1.08, r * .92, .06), O, 1.3);
    for (const [a, b, s] of [[-.4, -.44, .16], [.36, -.32, .12], [.08, -.66, .08], [-.68, -.14, .09], [.62, -.08, .07]]) {
      draw(ell(x + a * r, y - h + b * r, r * s + .4, r * s * .78 + .4), beat ? GLOW[6] : GLOW[5]);
    }
    draw(rot(ell(x - r * .5, y - h - r * .52, r * .2, r * .07), -.6, x - r * .5, y - h - r * .52), W);
  }
  function paint(t) {
    blit(soil);
    for (const p of PATHS) {
      line(p, 1.3, GLOW[1]);
      line(p, .5, GLOW[3]);
      let len = 0;
      for (let i = 0; i + 3 < p.length; i += 2) {
        const n = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]);
        for (let d = (((t * 1 - len) % 16) + 16) % 16; d < n; d += 16) {
          const x = p[i] + (p[i + 2] - p[i]) * d / n, y = p[i + 1] + (p[i + 3] - p[i + 1]) * d / n;
          draw(ell(x, y, 2.4), GLOW[5], GLOW[3], 1);
          px(x, y, W);
        }
        len += n;
      }
    }
    const beat = wave(t) > 0, beat2 = wave(t, T, 2) > 0;
    shroom(51, 101, 26, 47, beat);
    shroom(112, 96, 20, 58, beat2);
    shroom(86, 122, 13, 19, !beat);
    shroom(128, 115, 10, 14, !beat2);
    shroom(32, 118, 7, 9, beat2);
    for (let k = 0; k < 7; k++) {
      const p = (t / 32 + k / 7) % 1, x = [22, 78, 142, 88, 72, 137, 17][k] + Math.sin(p * 7 + k) * 3, y = 92 - p * 62;
      spark(x, y, k % 3 === 0 && p < .6 ? 2 : 1, GLOW[5], GLOW[2]);
    }
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return biolum_fungus_ground_hi;
},
function(){
const striped_leg_gaiters_hi = (() => {
  // 登山用の防水ゲイター　12fps・32コマ
  const canvas = document.createElement("canvas");
  const S = 164, T = 32;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  const pal = s => s.split(" ").map(h => col("#" + h));
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) buf[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry = rx) {
    return [cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / (rx + 0.25), b = (y - cy) / (ry + 0.25);
      return a * a + b * b <= 1;
    }];
  }
  function box(x0, y0, w, h, r = 0) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    return [x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      const dx = Math.max(x0 + r - x, x - x1 + r, 0), dy = Math.max(y0 + r - y, y - y1 + r, 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }];
  }
  function poly(...p) {
    const xs = p.filter((v, i) => !(i & 1)), ys = p.filter((v, i) => i & 1);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const yi = p[i + 1], yj = p[j + 1];
        if ((yi > y) !== (yj > y) && x < (p[j] - p[i]) * (y - yi) / (yj - yi) + p[i]) inside = !inside;
      }
      return inside;
    }];
  }
  function cap(x1, y1, x2, y2, r = 0.5) {
    const dx = x2 - x1, dy = y2 - y1, n = dx * dx + dy * dy || 1;
    return [Math.min(x1, x2) - r, Math.min(y1, y2) - r, Math.max(x1, x2) + r, Math.max(y1, y2) + r, (x, y) => {
      const q = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / n));
      return Math.hypot(x - x1 - dx * q, y - y1 - dy * q) <= r;
    }];
  }
  function draw(s, fill, line, lw = 1) {
    const x0 = Math.floor(s[0]), y0 = Math.floor(s[1]);
    const w = Math.ceil(s[2]) - x0 + 1, h = Math.ceil(s[3]) - y0 + 1;
    const m = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) m[j * w + i] = s[4](x0 + i, y0 + j) ? 1 : 0;
    const has = (i, j) => i >= 0 && j >= 0 && i < w && j < h && m[j * w + i] === 1;
    if (line !== undefined) {
      const r = Math.ceil(lw), rr = lw * lw + lw * 0.5;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        if (!m[j * w + i] || (has(i - 1, j) && has(i + 1, j) && has(i, j - 1) && has(i, j + 1))) continue;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b <= rr && !has(i + a, j + b)) px(x0 + i + a, y0 + j + b, line);
        }
      }
    }
    const dynamic = typeof fill === "function";
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      if (m[j * w + i]) px(x0 + i, y0 + j, dynamic ? fill(x0 + i, y0 + j) : fill);
    }
  }
  function spark(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    if (edge !== undefined) {
      for (let k = -r - 1; k <= r + 1; k++) {
        px(x + k, y, edge); px(x, y + k, edge);
        if (Math.abs(k) <= r) { px(x + k, y - 1, edge); px(x + k, y + 1, edge); px(x - 1, y + k, edge); px(x + 1, y + k, edge); }
      }
    }
    for (let k = -r; k <= r; k++) { px(x + k, y, c); px(x, y + k, c); }
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y + 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const n = r.length - 1, i = Math.floor(v * n + (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  const lit = (r, cx, cy, rx, ry = rx, tex = 0) => (x, y) => {
    const a = (x - cx) / rx, b = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
    let v = .06 + .96 * Math.max(0, -.42 * a - .55 * b + .72 * z);
    if (tex) v += (hash(x, y) - .5) * tex;
    return pick(r, v, x, y);
  };
  const cyl = (r, cx, rx, tex = 0) => (x, y) => {
    const u = (x - cx) / rx;
    let v = u < -.8 ? .4 : u < -.2 ? .98 - Math.abs(u + .52) * .9 : .72 - (u + .2) * .6;
    if (tex) v += (hash(x, y) - .5) * tex;
    return pick(r, v, x, y);
  };
  const grad = (r, x0, y0, x1, y1, tex = 0) => {
    const dx = x1 - x0, dy = y1 - y0, n = dx * dx + dy * dy;
    return (x, y) => pick(r, ((x - x0) * dx + (y - y0) * dy) / n + (tex ? (hash(x, y) - .5) * tex : 0), x, y);
  };
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  const [O, W] = pal("14101e ffffff");
  const NAVY = pal("0c1030 141c48 1e2a64 2a3c84 3a54a4 5474c0 80a0dc");
  const ORG = pal("6c1c10 942c10 c04414 e86418 ff8c24 ffb448 ffd884");
  const BLK = pal("14121c 24222e 383646 504e62 6e6c84 9896ac");
  const STL = pal("464c68 7880a0 acb6d0 e0e6f4 ffffff");
  const MUD = pal("3c2014 603820 885430 b07844");
  function gaiter(x, mirror) {
    const X = v => x + (mirror ? 52 - v : v);
    const shape = poly(X(5), 24, X(26), 21, X(48), 24, X(46), 60, X(43), 94, X(56), 122, X(55), 136, X(-3), 136, X(-3), 119, X(8), 94, X(7), 60);
    draw(shape, (i, j) => {
      const u = i - (x + 26), fold = Math.sin(j * .33 + Math.sin(i / 7) * 1.4);
      let v = .68 - u / 52 - u * u / 2200 + (fold > .82 ? .16 : fold < -.86 ? -.15 : 0);
      if (j >= 99 || (j >= 33 && j < 43)) return pick(ORG, v + .04, i, j);
      if ((i % 5 === 0 && j % 2 === 0) || (j % 5 === 0 && i % 2 === 0)) v -= .1;
      return pick(NAVY, v, i, j);
    }, O, 1.5);
    for (const y of [27, 31, 45, 97]) {
      for (let i = 8; i < 45; i += 4) line([X(i), y, X(i + 2), y], .4, y === 31 ? ORG[5] : NAVY[6]);
    }
    line([X(8), 99, X(43), 99], .7, BLK[1]);
    const vx = Math.min(X(20), X(34));
    draw(box(vx, 47, 15, 47, 4), grad(BLK, vx + 15, 90, vx, 50, .1), O, 1.3);
    for (let j = 51; j < 92; j += 3) for (let i = 3; i < 13; i += 3) px(vx + i + (j % 2), j, BLK[4]);
    line([vx + 2, 50, vx + 2, 90], .4, BLK[5]);
    draw(poly(X(8), 104, X(47), 104, X(50), 113, X(6), 113), cyl(BLK, x + 26, 24), O, 1.3);
    const bx = Math.min(X(33), X(45));
    draw(box(bx, 100, 13, 17, 3), lit(STL, bx + 4, 105, 12, 13), O, 1.3);
    draw(box(bx + 4, 104, 5, 9, 1), BLK[2], O, 1);
    for (let j = 52; j < 92; j += 8) draw(ell(X(13), j, 1.8), STL[2], O, 1);
    draw(cap(X(0), 140, X(52), 140, 5), grad(BLK, x, 147, x, 134), O, 1.5);
    line([X(3), 137, X(49), 137], .4, BLK[4]);
    for (let i = 5; i < 50; i += 8) draw(box(Math.min(X(i), X(i + 3)), 143, 4, 5, 1), BLK[1], O, 1);
  }
  function paint(t) {
    gaiter(20, false);
    gaiter(92, true);
    const y = 50 + (t * 3) % 42;
    for (const x of [40, 114]) if (y < 90) {
      draw(box(x, y, 15, 3), pick(STL, .9, 0, 0));
      draw(box(x + 3, y + 1, 9, 1), W);
      line([x + 1, y + 5, x + 13, y + 5], .4, STL[1]);
    }
    if (t % 16 < 8) spark(44, 56, 9, W, ORG[4]); else spark(120, 74, 9, W, ORG[4]);
    for (let k = 0; k < 8; k++) {
      const p = (t / 16 + k / 8) % 1, left = k % 2 === 0;
      const x = left ? 20 - p * 5 : 144 + p * 5, yy = 143 - Math.sin(p * Math.PI) * (20 + k * 4);
      const r = 1.2 + 3.2 * (1 - p);
      draw(ell(x, yy, r, r * 1.15), lit(MUD, x - 1, yy - 1, r + 1), MUD[0], 1);
      if (r > 2.5) px(x - 1, yy - 1, ORG[6]);
    }
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return striped_leg_gaiters_hi;
}
]);
