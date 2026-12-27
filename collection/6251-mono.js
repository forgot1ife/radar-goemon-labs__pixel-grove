window.pixelBatch("6251-mono",[
function(){
const towel_sterilizer_mono = (() => {
  // 温めタオル蒸し器　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 156, T = 48;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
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
  const ease = (u, a, b) => { const q = Math.max(0, Math.min(1, (u - a) / (b - a))); return q * q * (3 - 2 * q); };
  const K = col("#10101a");
  const W = col("#fffffb");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (d, x, y) => d * 16 > BAYER[(y & 3) * 4 + (x & 3)] + .5 ? K : W;
  const tone = d => (x, y) => dith(d, x, y);
  const hatch = (gap, k = 1, w = 1) => (x, y) => ((x + k * y) % gap + gap) % gap < w ? K : W;
  const orb = (cx, cy, rx, ry, amt = .8) => (x, y) => {
    const a = (x - cx) / rx, b = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
    const lit = Math.max(0, -.5 * a - .6 * b + .63 * z);
    return dith(Math.max(0, Math.min(1, (.92 - lit) * amt)), x, y);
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

  const cabinet = grab(() => {
    for (const x of [40, 112]) draw(box(x, 134, 16, 9, 3), tone(.75), K, 2);
    draw(box(30, 46, 104, 90, 12), W, K, 3);
    draw(box(118, 54, 12, 74, 3), hatch(4, 1, 1), K, 1);
    draw(box(36, 128, 92, 4), tone(.3));
    for (let x = 48; x <= 100; x += 9) draw(box(x, 50, 5, 3, 1), K);
    draw(box(38, 60, 72, 66, 5), tone(.82), K, 3);
    draw(box(41, 63, 66, 5), tone(.6));
    for (const y of [91, 121]) {
      draw(box(40, y, 68, 2), W);
      for (let x = 44; x < 108; x += 7) draw(box(x, y + 2, 1, 3), W);
    }
    for (const y of [80, 110]) for (const x of [52, 74, 96]) {
      draw(ell(x, y, 10.5), orb(x, y, 12, 12, .45), K, 2);
      line(curve(36, q => [x + Math.cos(q * 13) * (1 + q * 7), y + Math.sin(q * 13) * (1 + q * 7)]), .5, K);
    }
    draw(ell(121, 70, 5), W, K, 2);
    draw(ell(121, 108, 8), W, K, 2);
    for (let a = 0; a < 6.2; a += .9) px(121 + Math.cos(a) * 11.5, 108 + Math.sin(a) * 11.5, K);
  });
  function paint(t) {
    blit(cabinet);
    if (t % 16 < 8) draw(ell(121, 70, 3), K); else px(120, 69, K);
    const da = -1.2 + .3 * Math.sin(t / 48 * Math.PI * 2);
    draw(cap(121, 108, 121 + Math.cos(da) * 6, 108 + Math.sin(da) * 6, 1.2), K);
    [56, 78, 100].forEach((x, k) => {
      const p = (t / 24 + k / 3) % 1, base = 44 - p * 17;
      const pts = curve(8, q => [x + Math.sin(q * 6 + p * 6.3) * 4, base - q * 14]);
      draw(tube(pts, 1.6 + Math.sin(p * Math.PI) * 2), W, K, 1.5);
    });
    const o = t < 36 ? 1 - ease(t, 24, 32) : ease(t, 38, 46);
    const th = o * 1.95, s = Math.sin(th) * 6;
    let fx = 39 + 70 * Math.cos(th);
    fx = fx >= 39 ? Math.max(fx, 48) : Math.min(fx, 28);
    const d = fx > 39 ? 1 : -1;
    const outer = poly(39, 60, fx, 60 - s, fx, 127 + s, 39, 127);
    if (Math.abs(fx - 39) < 14) { draw(outer, hatch(3, 0, 1), K, 2); return; }
    const inner = poly(39 + 6 * d, 66, fx - 6 * d, 66 - s, fx - 6 * d, 121 + s, 39 + 6 * d, 121);
    draw(cut(outer, inner), W, K, 2);
    if (d < 0) {
      draw(inner, W, K, 1);
      for (const [y, len] of [[86, 10], [94, 16], [106, 6]]) line([fx + 9, y + len, fx + 9 + len * .6, y], .7, K);
    } else {
      draw(inner, (x, y) => (x + y) % 37 < 2 || (x + y) % 37 === 6 ? W : buf[y * S + x], K, 1);
    }
    draw(cap(fx - 3 * d, 86, fx - 3 * d, 102, 2.4), K, W, 1);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return towel_sterilizer_mono;
},
function(){
const cup_stacking_mono = (() => {
  // 早積みカップの塔　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 156, T = 48;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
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
  const ease = (u, a, b) => { const q = Math.max(0, Math.min(1, (u - a) / (b - a))); return q * q * (3 - 2 * q); };
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const K = col("#10101a");
  const W = col("#fffffb");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (d, x, y) => d * 16 > BAYER[(y & 3) * 4 + (x & 3)] + .5 ? K : W;
  const tone = d => (x, y) => dith(d, x, y);
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  function cup(x, y, dark, lit) {
    const body = poly(x - 12, y, x + 13, y, x + 19, y + 37, x - 18, y + 37);
    draw(body, dark && !lit ? (i, j) => dith(i < x - 7 ? .35 : i > x + 7 ? .95 : .66, i, j) : (i, j) => i > x + 7 ? dith(.45, i, j) : hash(i, j) < (lit ? 0 : .07) ? K : W, K, 2.5);
    line([x - 7, y + 5, x - 11, y + 27], 1.2, W);
    if (!dark) { line([x - 4, y + 5, x - 6, y + 29], .5, K); line([x + 4, y + 5, x + 6, y + 29], .5, K); }
    draw(box(x - 20, y + 31, 41, 7, 3), dark ? tone(.5) : W, K, 2);
    draw(box(x - 17, y + 33, 35, 1), dark ? W : K);
    draw(ell(x, y + 1, 12, 2.6), dark ? tone(.25) : W, K, 1.5);
  }
  const PYR = [[37, 101], [78, 101], [119, 101], [57, 63], [99, 63], [78, 25]];
  function paint(t) {
    draw(box(12, 142, 133, 2), K);
    for (let x = 18; x < 140; x += 8) draw(box(x, 146, 4, 1), K);
    PYR.forEach(([a, b], i) => {
      const cy = 101 - i * 11;
      let q = 1;
      if (t >= 18 && t < 32) q = 1 - ease(t, 18, 26);
      else if (t >= 32) q = ease(t, 32 + i * 2, 37 + i * 2);
      const hop = t >= 32 ? Math.sin(q * Math.PI) * 10 : 0;
      cup(Math.round(78 + (a - 78) * q), Math.round(cy + (b - cy) * q - hop), i % 2 === 0, t >= 6 && t < 12 && (t & 2) === 0);
    });
    if (t >= 4 && t < 16) {
      const r = t < 8 ? (t - 3) * 2 : t < 12 ? 9 : (16 - t) * 2;
      spark(36, 46, r, W, K);
      spark(125, 70, Math.max(2, r - 2), W, K);
      spark(115, 28, Math.max(2, r - 3), W, K);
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
return cup_stacking_mono;
},
function(){
const stencil_plate_mono = (() => {
  // 図形ステンシル板　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 156, T = 48;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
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
  const ease = (u, a, b) => { const q = Math.max(0, Math.min(1, (u - a) / (b - a))); return q * q * (3 - 2 * q); };
  const K = col("#10101a");
  const W = col("#fffffb");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (d, x, y) => d * 16 > BAYER[(y & 3) * 4 + (x & 3)] + .5 ? K : W;
  const ring = (cx, cy, rx, ry, th = 2) => cut(ell(cx, cy, rx, ry), ell(cx, cy, rx - th, ry - th));
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  const vert = k => {
    const r = k & 1 ? 11 : 25, a = -Math.PI / 2 + k * Math.PI / 5;
    return [49 + Math.cos(a) * r, 103 + Math.sin(a) * r];
  };
  const onStar = p => {
    const q = p * 10, i = Math.floor(q), f = q - i, a = vert(i % 10), b = vert((i + 1) % 10);
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  };
  const plate = grab(() => {
    draw(box(13, 70, 128, 68, 9), (x, y) => y < 77 ? W : (x + y * 2) % 13 === 0 ? K : (x > 134 || y > 132) ? dith(.4, x, y) : W, K, 3);
    for (let x = 22; x <= 132; x += 5) draw(box(x, 71, 1, (x - 22) % 25 === 0 ? 10 : 5), K);
    draw(star(49, 103, 25, 11), 0, K, 2);
    draw(ring(95, 100, 17, 17, 1.5), K);
    draw(ell(95, 100, 13), 0, K, 2);
    draw(poly(87, 126, 101, 116, 101, 121, 131, 121, 131, 131, 101, 131, 101, 136), 0, K, 2);
    draw(box(118, 88, 14, 14, 3), 0, K, 2);
    draw(poly(115, 108, 135, 108, 125, 116), 0, K, 1.5);
  });
  function pen(x, y) {
    draw(cap(x + 13, y - 19, x + 38, y - 54, 7), (i, j) => dith((i - x) * 34 + (j - y) * 24 < -40 ? .2 : .75, i, j), K, 2.5);
    draw(cap(x + 21, y - 30, x + 24, y - 34, 7.4), W, K, 1.5);
    draw(cap(x + 30, y - 47, x + 37, y - 57, 1.6), W, K, 1.5);
    draw(poly(x, y, x + 7, y - 23, x + 20, y - 14), W, K, 2);
    draw(poly(x, y, x + 3, y - 9, x + 8, y - 5), K);
  }
  function paint(t) {
    const u = (t + 36) % 48;
    blit(plate);
    const p = u < 32 ? u / 32 : 1;
    if (u < 40) for (let k = 0; k <= 200 * p; k++) {
      const [x, y] = onStar(k / 200);
      draw(ell(x, y, 1.8), K);
      if (k % 7 < 3) px(x, y, W);
    }
    if (u >= 32) {
      const q = ease(u, 32, 40), y = 78 - 36 * q, r = 14 + 10 * q - 7 * ease(u, 44, 48);
      for (let k = 0; k < 10; k++) {
        const a = k * Math.PI / 5 + .3 + u * .05, r0 = r + 4, r1 = r + 6 + (k & 1) * 3;
        line([37 + Math.cos(a) * r0, y + Math.sin(a) * r0, 37 + Math.cos(a) * r1, y + Math.sin(a) * r1], .8, K);
      }
      draw(star(37, y, r, r * .47), W, K, 2.5);
      draw(cut(star(37, y, r * .62, r * .3), star(37, y, r * .4, r * .18)), K);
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
return stencil_plate_mono;
},
function(){
const hall_tree_stand_mono = (() => {
  // 鏡付き玄関コート掛け　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 156, T = 48;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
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
  const K = col("#10101a");
  const W = col("#fffffb");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (d, x, y) => d * 16 > BAYER[(y & 3) * 4 + (x & 3)] + .5 ? K : W;
  const tone = d => (x, y) => dith(d, x, y);
  const hatch = (gap, k = 1, w = 1) => (x, y) => ((x + k * y) % gap + gap) % gap < w ? K : W;
  const ring = (cx, cy, rx, ry, th = 2) => cut(ell(cx, cy, rx, ry), ell(cx, cy, rx - th, ry - th));
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }
  function curve(n, fn) {
    const p = [];
    for (let i = 0; i <= n; i++) p.push(...fn(i / n));
    return p;
  }

  const grain = (x, y) => (x + Math.round(Math.sin(y / 9 + x) * 1.6)) % 4 === 0 ? K : W;
  const stand = grab(() => {
    for (const x of [42, 105]) draw(box(x, 112, 10, 31, 2), grain, K, 2.5);
    draw(box(52, 128, 53, 6), hatch(3, 1, 1), K, 2);
    draw(box(46, 22, 10, 84), grain, K, 2.5);
    draw(box(101, 22, 10, 84), grain, K, 2.5);
    draw(box(56, 24, 45, 80), hatch(5, 0, 2), K, 2);
    draw(poly(38, 28, 52, 17, 68, 15, 78, 9, 89, 15, 105, 17, 119, 28), W, K, 3);
    draw(ring(78, 20, 6, 6, 2), K);
    line([48, 25, 108, 25], .6, K);
    draw(ell(78, 63, 19, 36), W, K, 3);
    draw(ring(78, 63, 16, 33, 1.5), K);
    draw(box(34, 102, 89, 13, 4), W, K, 3);
    draw(box(38, 108, 81, 5), tone(.5));
    draw(box(46, 98, 65, 6, 3), (x, y) => (x + y) % 8 === 0 || (x - y + 800) % 8 === 0 ? K : W, K, 2);
    for (const x of [66, 80]) draw(join(box(x, 135, 10, 8, 2), box(x + 4, 139, 10, 4, 2)), tone(.85), K, 1.5);
  });
  function paint(t) {
    blit(stand);
    const g = (t % 24) * 6, mirror = ell(78, 63, 14, 31);
    draw(clip(mirror, poly(48 + g, 28, 58 + g, 28, 18 + g, 100, 8 + g, 100)), tone(.28));
    draw(clip(mirror, poly(63 + g, 28, 66 + g, 28, 26 + g, 100, 23 + g, 100)), tone(.55));
    if (g > 36 && g < 78) spark(86, 45, g < 58 ? 5 : 7, W, K);
    const s = wave(t, 24);
    line([48, 46, 35, 42], 3, K); line([108, 46, 121, 42], 3, K);
    draw(ell(34, 41, 3.4), W, K, 2); draw(ell(122, 41, 3.4), W, K, 2);
    const hx = 34 + Math.round(s * 2), tilt = -.26 + s * .09;
    draw(rot(clip(ell(hx, 56, 17, 20), box(hx - 19, 35, 39, 22)), tilt, hx, 46), tone(.88), K, 2.5);
    draw(rot(box(hx - 22, 55, 45, 8, 4), tilt, hx, 46), tone(.7), K, 2.5);
    draw(rot(box(hx - 16, 50, 33, 4), tilt, hx, 46), W);
    line(curve(6, q => [hx - 11 + q * 9, 45 - Math.sin(q * 1.6) * 6 + 2]), .8, W);
    const sw = s * 4;
    draw(poly(119, 40, 133, 46, 138 + sw, 84, 126 + sw, 86), (x, y) => (y + 4) % 11 < 5 ? K : W, K, 2);
    draw(poly(112, 42, 127, 39, 128 + sw, 98, 112 + sw, 98), (x, y) => y % 13 < 6 ? dith(.8, x, y) : W, K, 2);
    draw(ell(120, 41, 9, 5), hatch(3, 1, 1), K, 2);
    for (let i = 0; i < 6; i++) line([113.5 + sw + i * 2.8, 99, 113.5 + sw * 1.3 + i * 2.8, 108], .8, K);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hall_tree_stand_mono;
},
function(){
const osmosis_egg_mono = (() => {
  // 殻なし卵の浸透実験　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 156, T = 48;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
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
  const wave = (u, p = T, ph = 0) => Math.sin(u / p * Math.PI * 2 + ph);
  const ease = (u, a, b) => { const q = Math.max(0, Math.min(1, (u - a) / (b - a))); return q * q * (3 - 2 * q); };
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const K = col("#10101a");
  const W = col("#fffffb");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (d, x, y) => d * 16 > BAYER[(y & 3) * 4 + (x & 3)] + .5 ? K : W;
  const tone = d => (x, y) => dith(d, x, y);
  const stip = d => (x, y) => hash(x, y) < d ? K : W;
  const orb = (cx, cy, rx, ry, amt = .8) => (x, y) => {
    const a = (x - cx) / rx, b = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
    const lit = Math.max(0, -.5 * a - .6 * b + .63 * z);
    return dith(Math.max(0, Math.min(1, (.92 - lit) * amt)), x, y);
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

  function paint(t) {
    draw(box(28, 28, 100, 112, 16), W, K, 3);
    draw(box(33, 24, 90, 22), 0);
    line([33, 29, 33, 45], 1.2, K); line([122, 29, 122, 45], 1.2, K);
    draw(box(33, 133, 90, 3), tone(.35));
    const surf = x => 49 + Math.sin((x + t * 3) / 7) * 1.6;
    for (let x = 33; x <= 123; x++) { px(x, surf(x), K); px(x, surf(x) + 1, K); if (x % 9 < 4) px(x, surf(x) + 5, K); }
    for (const [x, y, w] of [[39, 66, 11], [104, 72, 9], [42, 94, 8], [100, 57, 10], [108, 116, 7]]) {
      line(curve(6, q => [x + q * w, y + Math.sin(q * 6.3 + t / 48 * 6.3) * 1.5]), .5, K);
    }
    const g = ease(t, 6, 24) - ease(t, 36, 46);
    const wob = wave(t, 12) * (.03 + .04 * g);
    const rx = (25 + 11 * g) * (1 + wob), ry = (22 + 11 * g) * (1 - wob);
    const cx = 75, cy = 130 - ry;
    draw(ell(cx, cy, rx, ry), orb(cx, cy, rx * 1.1, ry * 1.1, .4), K, 3);
    draw(ell(cx + 4, cy + 2, 12 + 2 * g, 11 + 2 * g), stip(.42), K, 1.5);
    draw(ell(cx + 1, cy - 2, 5, 4), W);
    draw(ring(cx, cy, rx - 4, ry - 4, 1), (x, y) => y < cy && x < cx && (x + y) % 3 ? W : buf[y * S + x]);
    draw(ell(cx - rx * .48, cy - ry * .48, 5, 7), W);
    draw(ell(cx - rx * .62, cy - ry * .12, 2.2), W);
    if (t > 8 && t < 24) {
      const d = (t % 6) * 1.2;
      for (const [ax, ay, dx] of [[38, cy, 1], [117, cy, -1], [41, cy + 18, 1], [114, cy - 18, -1]]) {
        line([ax + dx * d, ay - 4, ax + dx * (d + 5), ay, ax + dx * d, ay + 4], 1, K);
      }
    }
    for (let k = 0; k < 4; k++) {
      const p = (t / 24 + k / 4) % 1, x = [44, 106, 114, 52][k] + Math.sin(p * 9) * 2, y = 124 - p * 66;
      draw(ring(x, y, k & 1 ? 4 : 2.8, k & 1 ? 4 : 2.8, 1.4), K);
    }
    for (let y = 62; y <= 122; y += 10) draw(box((y - 62) % 20 ? 115 : 110, y, (y - 62) % 20 ? 9 : 14, 2), K);
    draw(cap(24, 27, 128, 27, 3.4), W, K, 2);
    draw(poly(17, 18, 35, 23, 26, 33), W, K, 2);
    line([37, 56, 37, 104], 1, K);
    line([37, 112, 37, 118], 1, K);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return osmosis_egg_mono;
},
function(){
const portable_projector_mono = (() => {
  // 手のひら投影プロジェクター　12fps・32コマ
  const canvas = document.createElement("canvas");
  const S = 156, T = 32;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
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
  const K = col("#10101a");
  const W = col("#fffffb");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (d, x, y) => d * 16 > BAYER[(y & 3) * 4 + (x & 3)] + .5 ? K : W;
  const tone = d => (x, y) => dith(d, x, y);
  const ring = (cx, cy, rx, ry, th = 2) => cut(ell(cx, cy, rx, ry), ell(cx, cy, rx - th, ry - th));
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  const unit = grab(() => {
    for (const x of [22, 66]) draw(box(x, 130, 13, 9, 3), tone(.8), K, 2);
    draw(poly(78, 98, 94, 84, 94, 118, 78, 134), tone(.82), K, 3);
    draw(poly(16, 98, 32, 84, 94, 84, 78, 98), (x, y) => hash(x, y) < .04 ? K : W, K, 3);
    draw(box(16, 98, 63, 36, 4), (x, y) => y < 105 ? W : dith(y > 124 ? .55 : .2, x, y), K, 3);
    draw(box(22, 120, 50, 10, 2), K);
    for (let x = 26; x < 54; x += 6) draw(box(x, 122, 2, 6), W);
    draw(ell(36, 91, 7, 3), tone(.6), K, 1.5);
    draw(ell(51, 91, 5, 2.4), W, K, 1.5);
    line([84, 101, 90, 96], 1, W); line([84, 109, 90, 104], 1, W);
    draw(ell(73, 93, 19), W, K, 3);
    draw(ring(73, 93, 15, 15, 3), tone(.6));
    draw(ell(75, 91, 11), K);
    draw(ring(75, 91, 8, 8, 1.2), W);
    draw(ell(78, 88, 3.4), W);
    px(72, 95, W); px(73, 96, W);
  });
  function paint(t) {
    const flow = t % 8;
    for (const [x, y] of [[84, 19], [97, 30], [112, 46], [125, 63], [141, 72]]) {
      const dx = x - 80, dy = y - 88, n = Math.hypot(dx, dy);
      for (let d = 22 + flow; d < n; d += 8) line([80 + dx * d / n, 88 + dy * d / n, 80 + dx * (d + 3) / n, 88 + dy * (d + 3) / n], .7, K);
    }
    line([80, 80, 86, 18], 1, K); line([90, 94, 143, 74], 1, K);
    const s = 1 + wave(t, 16) * .06, a = -Math.PI / 2 + wave(t) * .17;
    draw(star(114, 42, 30 * s, 14 * s, 5, a), W, K, 2.5);
    draw(cut(star(114, 42, 22 * s, 10 * s, 5, a), star(114, 42, 19 * s, 8.4 * s, 5, a)), K);
    draw(star(114, 42, 12 * s, 6 * s, 5, a), (x, y) => (y + (t >> 1)) % 4 < 2 ? K : W);
    spark(139, 17, t % 16 < 8 ? 6 : 3, W, K);
    spark(92, 57, t % 16 < 8 ? 3 : 5, W, K);
    spark(137, 93, t % 16 < 8 ? 2 : 4, W, K);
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
return portable_projector_mono;
},
function(){
const harbor_bollard_lamp_mono = (() => {
  // 港の照明付き係留柱　12fps・32コマ
  const canvas = document.createElement("canvas");
  const S = 156, T = 32;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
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
  function cut(a, ...others) {
    return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && !others.some(b => b[4](x, y))];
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
  const K = col("#10101a");
  const W = col("#fffffb");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (d, x, y) => d * 16 > BAYER[(y & 3) * 4 + (x & 3)] + .5 ? K : W;
  const tone = d => (x, y) => dith(d, x, y);
  const ring = (cx, cy, rx, ry, th = 2) => cut(ell(cx, cy, rx, ry), ell(cx, cy, rx - th, ry - th));
  function tube(p, r) {
    const list = [];
    for (let i = 0; i + 3 < p.length; i += 2) list.push(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r));
    return join(...list);
  }
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  const post = grab(() => {
    const body = (x, y) => (x > 92 ? dith(x > 101 ? .9 : .62, x, y) : x < 58 ? dith(.3, x, y) : (x > 80 && x % 4 === 0) ? K : W);
    draw(box(32, 122, 92, 18, 7), body, K, 3);
    draw(box(47, 66, 62, 58, 4), body, K, 3);
    draw(box(36, 56, 84, 18, 7), body, K, 3);
    draw(box(62, 48, 32, 10, 2), tone(.7), K, 2.5);
    for (const x of [42, 56, 100, 114]) draw(ell(x, 131, 2.6), W, K, 1.5);
    for (const y of [84, 95, 106]) {
      draw(cap(46, y, 110, y + 7, 6), (x, j) => (x + j * 2) % 11 < 2 ? K : j - y - (x - 46) * .11 > 2 ? dith(.45, x, j) : W, K, 2.5);
    }
    draw(tube([108, 114, 120, 121, 122, 129, 117, 136], 4), (x, y) => (x + y) % 7 < 2 ? K : W, K, 2);
    draw(box(64, 14, 28, 9, 2), tone(.85), K, 2);
    draw(ell(78, 11, 4.5), W, K, 2);
    draw(box(60, 45, 36, 5, 1), tone(.85), K, 2);
  });
  function paint(t) {
    const v = .5 + .5 * wave(t, 16);
    for (let k = 0; k < 12; k++) {
      const a = k * Math.PI / 6 + Math.PI / 12;
      if (Math.sin(a) > .8) continue;
      const r0 = 21, r1 = 24 + v * 3 - (k & 1) * 3;
      line([78 + Math.cos(a) * r0, 34 + Math.sin(a) * r0, 78 + Math.cos(a) * r1, 34 + Math.sin(a) * r1], v > .5 ? 1.3 : .7, K);
    }
    blit(post);
    draw(ell(78, 34, 17, 14), (x, y) => {
      const d = Math.hypot(x - 78, (y - 35) * 1.1);
      return dith(Math.max(0, (d - 5 - v * 7) / 16), x, y);
    }, K, 3);
    draw(ring(78, 35, 6, 8, 1.5), K);
    line([74, 37, 78, 31, 82, 37], .7, K);
    line([66, 30, 70, 24], 1.5, W);
    const dx = Math.round(wave(t) * 7);
    for (const [x0, y, w, r, k] of [[23, 112, 26, 4.5, 1], [101, 46, 28, 4, -1], [88, 134, 34, 4, 1], [23, 52, 20, 3.4, -1]]) {
      const x = x0 + dx * k;
      draw(join(cap(x, y, x + w, y, r), ell(x + w * .4, y - 3, r + 2, r + 1)), W, K, 1.5);
      line([x + 4, y + 1, x + w - 6, y + 1], .5, K);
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
return harbor_bollard_lamp_mono;
},
function(){
const desert_oasis_moon_mono = (() => {
  // 三日月の砂漠オアシス　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 156, T = 48;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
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
  const K = col("#10101a");
  const W = col("#fffffb");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (d, x, y) => d * 16 > BAYER[(y & 3) * 4 + (x & 3)] + .5 ? K : W;
  const tone = d => (x, y) => dith(d, x, y);
  const hatch = (gap, k = 1, w = 1) => (x, y) => ((x + k * y) % gap + gap) % gap < w ? K : W;
  const ring = (cx, cy, rx, ry, th = 2) => cut(ell(cx, cy, rx, ry), ell(cx, cy, rx - th, ry - th));
  function tube(p, r) {
    const list = [];
    for (let i = 0; i + 3 < p.length; i += 2) list.push(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r));
    return join(...list);
  }
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  const disc = ell(78, 78, 66);
  const inside = s => clip(s, disc);
  const sky = grab(() => {
    draw(disc, (x, y) => dith(y < 50 ? 1 : y < 68 ? .88 : .72, x, y), K, 3);
    draw(inside(cut(ell(108, 40, 17), ell(99, 34, 16))), W);
    draw(inside(cut(ell(108, 40, 21), ell(108, 40, 20), ell(99, 34, 16))), tone(.5));
    draw(inside(poly(8, 92, 44, 74, 74, 92, 104, 72, 148, 94, 148, 148, 8, 148)), (x, y) => (y * 2 + x) % 7 === 0 ? K : W, K, 2);
    draw(inside(poly(104, 72, 148, 94, 148, 112, 112, 92)), hatch(3, -1, 1));
  });
  function palm(bx, by, mx, my, tx, ty, s, sw) {
    draw(tube([bx, by, mx, my, tx, ty], 4.5 * s), (x, y) => (y + (x >> 2)) % 6 < 2 ? W : K, W, 2);
    for (const [ex, ey] of [[-30, 7], [-22, -20], [5, -30], [26, -15], [30, 10]]) {
      const hx = tx + ex * s + sw, hy = ty + ey * s, lx = tx + ex * s * .55, ly = ty + ey * s * .5 - 11 * s;
      draw(poly(tx, ty, lx, ly, hx, hy, tx + ex * s * .45, ty + ey * s * .45 + 8 * s), K, W, 2);
      line([tx, ty, lx * .7 + hx * .3, ly * .7 + hy * .3 + 3 * s, hx, hy], .5, W);
    }
    draw(ell(tx - 3, ty + 4, 3.4 * s), K, W, 1.5);
    draw(ell(tx + 4, ty + 3, 3.4 * s), K, W, 1.5);
  }
  function paint(t) {
    blit(sky);
    [[34, 34], [60, 22], [80, 48], [26, 62], [133, 62], [86, 19], [66, 62], [122, 70]].forEach(([x, y], k) => {
      const r = (t + k * 7) % 24;
      if (r < 8) spark(x, y, r < 2 || r > 5 ? 2 : 4, W);
      else { px(x, y, W); px(x + 1, y, W); px(x, y + 1, W); }
    });
    draw(inside(poly(8, 108, 40, 92, 76, 106, 114, 92, 148, 100, 148, 148, 8, 148)), (x, y) => hash(x, y) < (y > 130 ? .2 : .05) ? K : W, K, 2);
    draw(inside(ell(79, 119, 42, 14)), K, K, 1);
    draw(inside(ring(79, 119, 39, 12, 1)), W);
    for (let k = 0; k < 4; k++) {
      const o = Math.round(wave(t, 24, k * 1.7) * 9);
      line([64 + o - (k & 1) * 12, 112 + k * 5, 84 + o + k * 2, 112 + k * 5], .7, W);
    }
    line([92, 113, 104, 113], .5, W);
    const sw = wave(t, 48, 1) * 2;
    palm(119, 111, 122, 94, 116, 82, .62, sw);
    palm(43, 118, 34, 92, 48, 61, 1, sw);
    for (const x of [30, 36, 122, 128, 54]) line([x, 128, x - 3, 121], .6, K), line([x, 128, x + 2, 120], .6, K);
    draw(inside(ring(78, 78, 66, 66, 2)), K);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return desert_oasis_moon_mono;
},
function(){
const biolum_fungus_ground_mono = (() => {
  // 光る菌糸の地下床　12fps・32コマ
  const canvas = document.createElement("canvas");
  const S = 156, T = 32;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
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
  const wave = (u, p = T, ph = 0) => Math.sin(u / p * Math.PI * 2 + ph);
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const K = col("#10101a");
  const W = col("#fffffb");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (d, x, y) => d * 16 > BAYER[(y & 3) * 4 + (x & 3)] + .5 ? K : W;
  const orb = (cx, cy, rx, ry, amt = .8) => (x, y) => {
    const a = (x - cx) / rx, b = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
    const lit = Math.max(0, -.5 * a - .6 * b + .63 * z);
    return dith(Math.max(0, Math.min(1, (.92 - lit) * amt)), x, y);
  };
  const ring = (cx, cy, rx, ry, th = 2) => cut(ell(cx, cy, rx, ry), ell(cx, cy, rx - th, ry - th));
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  const soil = grab(() => {
    draw(box(17, 92, 122, 48, 18), (x, y) => hash(x >> 1, y >> 1) < (y > 126 ? .06 : .13) ? W : K, K, 3);
    draw(ell(78, 94, 60, 24), (x, y) => {
      const d = Math.hypot((x - 78) / 60, (y - 94) / 24);
      return dith(.55 + d * .4, x, y);
    }, K, 3);
    draw(ring(78, 94, 60, 24, 1), (x, y) => y < 94 ? W : buf[y * S + x]);
    for (const [x, y, r] of [[36, 88, 5], [122, 90, 4], [56, 112, 4], [104, 115, 5], [30, 128, 3], [126, 126, 3]]) {
      draw(ell(x, y, r, r * .7), orb(x, y, r, r, .7), K, 1.5);
    }
  });
  const PATHS = [[79, 101, 62, 95, 46, 103, 24, 95], [79, 101, 99, 108, 118, 98, 133, 101], [79, 101, 72, 116, 55, 122, 48, 136], [99, 108, 101, 120, 119, 127, 126, 137], [62, 95, 52, 83, 30, 86], [79, 101, 86, 118, 80, 136]];
  function shroom(x, y, r, h, beat) {
    if (beat) for (let k = 0; k < 9; k++) {
      const a = Math.PI + k * Math.PI / 8;
      line([x + Math.cos(a) * (r + 5), y - h + Math.sin(a) * (r * .8 + 5), x + Math.cos(a) * (r + 10), y - h + Math.sin(a) * (r * .8 + 10)], .8, K);
    }
    const w = r * .25 + 1;
    draw(poly(x - w - 2, y, x - w + 1, y - h, x + w + 1, y - h, x + w + 2, y), (i, j) => i > x + 1 && (j % 3 === 0 || i > x + w) ? K : W, K, 2.5);
    draw(ell(x, y - h + 2, r, r * .3), (i, j) => (i - x + 100) % 4 < 2 ? K : W, K, 2);
    draw(clip(ell(x, y - h, r, r * .82), box(x - r - 1, y - h - r, r * 2 + 3, r + 2)), orb(x, y - h, r, r * .85, beat ? .55 : .85), K, 2.5);
    for (const [a, b, s] of [[-.4, -.42, .17], [.34, -.3, .12], [.08, -.64, .09], [-.68, -.12, .09]]) {
      draw(ell(x + a * r, y - h + b * r, r * s + .5, r * s * .8 + .5), W, K, 1);
    }
  }
  function paint(t) {
    blit(soil);
    for (const p of PATHS) {
      line(p, 1.4, W);
      let len = 0;
      for (let i = 0; i + 3 < p.length; i += 2) {
        const n = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]);
        for (let d = (((t * 2 - len) % 16) + 16) % 16; d < n; d += 16) {
          draw(ell(p[i] + (p[i + 2] - p[i]) * d / n, p[i + 1] + (p[i + 3] - p[i + 1]) * d / n, 3), W, K, 1.5);
        }
        len += n;
      }
    }
    const beat = wave(t) > 0, beat2 = wave(t, T, 2) > 0;
    shroom(48, 95, 25, 45, beat);
    shroom(106, 90, 19, 55, beat2);
    shroom(82, 115, 12, 18, !beat);
    shroom(123, 107, 10, 13, !beat2);
    for (let k = 0; k < 5; k++) {
      const p = (t / 32 + k / 5) % 1;
      draw(ring([20, 76, 136, 85, 70][k] + Math.sin(p * 7) * 3, 86 - p * 56, 2.6, 2.6, 1.2), K);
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
return biolum_fungus_ground_mono;
},
function(){
const striped_leg_gaiters_mono = (() => {
  // 登山用の防水ゲイター　12fps・32コマ
  const canvas = document.createElement("canvas");
  const S = 156, T = 32;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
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
  const K = col("#10101a");
  const W = col("#fffffb");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (d, x, y) => d * 16 > BAYER[(y & 3) * 4 + (x & 3)] + .5 ? K : W;
  const tone = d => (x, y) => dith(d, x, y);
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  function gaiter(x, mirror) {
    const X = v => x + (mirror ? 50 - v : v);
    const shape = poly(X(5), 24, X(47), 24, X(43), 90, X(54), 116, X(54), 130, X(-2), 130, X(-2), 114, X(9), 90);
    draw(shape, (i, j) => {
      const u = mirror ? x + 50 - i : i - x;
      if (j >= 94 || (j >= 34 && j < 43)) return (i + j * 2) % 6 === 0 && j % 2 === 0 ? K : u > 39 ? dith(.45, i, j) : W;
      return dith(u < 12 ? .55 : u > 36 ? .95 : .76, i, j);
    }, K, 3);
    for (const y of [28, 34, 43, 93]) line([X(8), y, X(45), y], y === 93 ? 1.6 : .7, y === 93 ? K : y > 30 ? K : W);
    draw(box(Math.min(X(21), X(34)), 46, 14, 44, 3), K, W, 2);
    for (let j = 50; j < 88; j += 4) for (let i = 2; i < 12; i += 3) px(Math.min(X(21), X(34)) + i + (j % 8 ? 1 : 0), j, W);
    draw(poly(X(8), 100, X(46), 100, X(48), 110, X(7), 110), tone(.82), K, 2);
    draw(box(Math.min(X(33), X(45)), 97, 13, 16, 3), W, K, 2);
    line([X(39), 100, X(39), 110], 1, K);
    draw(cap(X(1), 134, X(51), 134, 4.6), K, W, 1.5);
    for (let i = 6; i < 50; i += 7) draw(box(Math.min(X(i), X(i + 2)), 136, 3, 4), K);
    for (let j = 52; j < 90; j += 6) line([X(13), j, X(16), j - 2], .6, W);
  }
  function paint(t) {
    gaiter(20, false);
    gaiter(86, true);
    const y = 49 + (t * 3) % 40;
    for (const x of [41, 101]) if (y < 86) {
      draw(box(x, y, 14, 4), W);
      line([x - 3, y + 5, x + 17, y + 5], .5, W);
    }
    if (t % 16 < 8) spark(43, 54, 9, W, K); else spark(116, 72, 9, W, K);
    for (let k = 0; k < 6; k++) {
      const p = (t / 16 + k / 6) % 1, left = k % 2 === 0;
      const x = left ? 20 - p * 4 : 136 + p * 4, yy = 137 - Math.sin(p * Math.PI) * (26 + k * 4);
      const r = 1.5 + 3 * (1 - p);
      draw(ell(x, yy, r, r * 1.2), K, W, 1);
      if (r > 3) px(x - 1, yy - 1, W);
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
return striped_leg_gaiters_mono;
}
]);
