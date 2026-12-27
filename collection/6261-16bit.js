window.pixelBatch("6261-16bit",[
function(){
const kinako_soy_latte_16bit = (() => {
  // きな粉黒蜜豆乳ラテ　12fps・32コマ
  const canvas = document.createElement("canvas");
  const S = 72, T = 32;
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

  const [K, W, C1, C2, C3, S1, S2, P1, P2, P3, G1, G2, W1, W2, ST] = pal("251728 fffefd fff0cc f2d29c d9a86a 4a2016 7d3c24 e8b45a c8883a f7d595 d8efff 9cc4e0 b3774c 8d4f37 a9a4c8");
  function steam(x, u) {
    const p = u % 1, parts = [];
    for (let k = 0; k < 7; k++) {
      const y = 22 - p * 9 - k * 1.5;
      if (y > 5) parts.push(ell(x + Math.sin(k * .7 + p * 6.3) * 2.2, y, k < 2 || k > 4 ? .8 : 1.6));
    }
    if (parts.length) draw(join(...parts), W, ST, 1);
  }
  function paint(t) {
    draw(ell(33, 62, 26, 4.5), W1, K, 2);
    draw(ell(33, 61, 22, 2.5), W2);
    draw(cut(ell(51, 43, 12, 11), ell(50, 43, 7, 6)), G1, K, 2);
    draw(join(poly(14, 29, 52, 29, 49, 54, 17, 54), box(17, 45, 33, 17, 8)), (x, y) => {
      const q = y - 40 - Math.sin(x / 5 + t * Math.PI / 16) * 3 - (x - 33) * .25;
      if (Math.abs(q) < 2.2) return Math.abs(q) < 1 ? S1 : S2;
      if (Math.abs(q - 11) < 1.6) return S2;
      return x > 44 ? C3 : y > 49 ? C1 : C2;
    }, K, 2);
    draw(cap(18, 33, 20, 52, .9), W);
    draw(cap(22, 56, 27, 57, .6), W);
    draw(ell(33, 29, 19, 6), C1, K, 2);
    draw(ell(33, 29, 16, 4), C2);
    draw(ell(31, 27, 10, 3.6), (x, y) => hash(x, y) > .72 ? P3 : hash(y, x) > .7 ? P2 : P1);
    for (let k = 0; k <= 40; k++) {
      const a = k * .32, r = 14 - k * .25;
      px(33 + Math.cos(a) * r, 29 + Math.sin(a) * r * .28, S1);
    }
    draw(cap(46, 29, 46, 36, 1.2), S1);
    draw(ell(46, 37, 1.8), S1); px(45, 36, C1);
    [25, 36, 45].forEach((x, k) => steam(x, t / 32 + k / 3));
    const g = t % 16;
    if (g < 8) spark(41, 40, g < 2 || g > 5 ? 2 : 3, W, P1);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kinako_soy_latte_16bit;
},
function(){
const plush_octopus_flip_16bit = (() => {
  // 裏返るタコのぬいぐるみ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 72, T = 48;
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

  const [K, W, P1, P2, P3, B1, B2, B3, BL, SW] = pal("251728 fffefd ffc4d8 ff8fb0 d9567f c4e8ff 6fb8ff 3a6fc8 ff5f88 7ad0ff");
  function paint(t) {
    let s = 1, blue = t >= 22 && t < 44;
    if (t >= 18 && t < 26) s = Math.abs(Math.cos((t - 18) / 8 * Math.PI));
    if (t >= 40) s = Math.abs(Math.cos((t - 40) / 8 * Math.PI));
    s = Math.max(.14, s);
    const [lite, mid, dark] = blue ? [B1, B2, B3] : [P1, P2, P3];
    const sway = Math.round(wave(t, 16) * 1.5), hop = -Math.round((1 - s) * 5);
    const X = x => 36 + (x - 36) * s + (s > .9 ? sway : 0);
    [-17, 17, -10, 10, -3.5, 3.5].forEach((o, i) => {
      const bx = 36 + o * .8, ex = 36 + o * 1.18, dir = o < 0 ? -1 : 1;
      const ey = 55 + (i > 3 ? 2 : 0) + hop;
      draw(cap(X(bx) - (s > .9 ? sway * .5 : 0), 40 + hop, X(ex), ey, Math.max(1.5, 4.4 * s)), i < 2 ? dark : mid, K, 2);
      draw(ell(X(ex + dir * 3), ey + 1, Math.max(1, 3.2 * s), 3.2), mid, K, 1.5);
      draw(ell(X(ex + dir * 2), ey + 1, Math.max(.5, 1.2 * s), 1.2), lite);
    });
    draw(ell(X(36), 29 + hop, 22 * s, 19), (x, y) => {
      const a = (x - X(36)) / (22 * s), b = (y - 29 - hop) / 19;
      return a * .5 + b > .55 ? dark : a + b < -.75 ? lite : mid;
    }, K, 2);
    if (s > .5) {
      draw(ell(X(25), 18 + hop, 4 * s, 2.5), W);
      for (let y = 12; y < 22; y += 3) draw(box(X(36), y + hop, 1, 2), dark);
      const eye = x => {
        draw(ell(X(x), 32 + hop, 3 * s, blue ? 2.4 : 3.6), K);
        px(X(x) - 1, 30 + hop + (blue ? 1 : 0), W); px(X(x), 30 + hop + (blue ? 1 : 0), W);
      };
      eye(28); eye(44);
      if (blue) {
        draw(cap(X(23), 25 + hop, X(31), 28 + hop, .8), K);
        draw(cap(X(49), 25 + hop, X(41), 28 + hop, .8), K);
        draw(cap(X(32), 41 + hop, X(36), 38 + hop, .8), K);
        draw(cap(X(36), 38 + hop, X(40), 41 + hop, .8), K);
        draw(cap(X(52), 17 + hop, X(52), 20 + hop, 1.6), SW, K, 1);
      } else {
        draw(clip(ell(X(36), 37 + hop, 5 * s, 5), box(20, 38 + hop, 34, 8)), BL, K, 1);
        draw(ell(X(22), 37 + hop, 3 * s, 1.6), P3);
        draw(ell(X(50), 37 + hop, 3 * s, 1.6), P3);
      }
    }
    if (t >= 22 && t < 28) { spark(9, 16, 3, W, B3); spark(63, 13, 2, W, B3); }
    if (t >= 44) { spark(9, 16, 2, W, P3); spark(63, 13, 3, W, P3); }
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plush_octopus_flip_16bit;
},
function(){
const oriental_kendama_trick_16bit = (() => {
  // 競技けん玉の大皿技　12fps・40コマ
  const canvas = document.createElement("canvas");
  const S = 72, T = 40;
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
  const ease = (u, a, b) => { const q = Math.max(0, Math.min(1, (u - a) / (b - a))); return q * q * (3 - 2 * q); };

  const [K, W, W1, W2, W3, R1, R2, R3, Y, Y2, D, ST] = pal("251728 fffefd f7d595 e8ac60 a8683a ff8980 f43c49 a81830 ffc629 fff6a8 45415e 59587b");
  const wood = (x, y) => x + y < 76 ? W1 : x + y > 92 ? W3 : W2;
  const ken = grab(() => {
    draw(poly(7, 52, 19, 49, 19, 55), W1, K, 2);
    draw(box(18, 49, 33, 7, 2), wood, K, 2);
    draw(poly(48, 47, 57, 43, 57, 62, 48, 57), W2, K, 2);
    draw(cap(56, 45, 56, 60, .8), W1);
    draw(poly(23, 55, 37, 55, 40, 65, 20, 65), wood, K, 2);
    draw(poly(18, 37, 43, 37, 37, 44, 36, 50, 25, 50, 24, 44), wood, K, 2);
    draw(box(19, 37, 23, 2), W1);
    draw(box(25, 45, 11, 3), R2);
    draw(box(25, 47, 11, 1), R3);
    draw(cap(22, 62, 37, 62, .5), W1);
  });
  const bez = (a, c, b, q) => (1 - q) * (1 - q) * a + 2 * (1 - q) * q * c + q * q * b;
  function paint(t) {
    let x = 30, y = 29;
    if (t >= 14 && t < 20) { const q = ease(t, 13, 20); x = bez(30, 60, 54, q); y = bez(29, 22, 52, q); }
    else if (t >= 20 && t < 28) { x = 54 - Math.round(Math.sin((t - 20) / 8 * Math.PI * 2) * 2); y = 52; }
    else if (t >= 28) { const q = ease(t, 28, 40); x = bez(54, 59, 30, q); y = bez(52, 4, 29, q); }
    x = Math.round(x); y = Math.round(y);
    blit(ken, 0, t < 2 ? 1 : 0);
    const hang = y > 40, ax = 38, ay = 52, hx = x + (t >= 14 ? 0 : 7), hy = y + (t >= 14 ? -9 : 5);
    for (let k = 0; k <= 40; k++) {
      const q = k / 40, sag = hang ? 4 : 12;
      px(bez(ax, (ax + hx) / 2 + (t < 14 ? 16 : 0), hx, q), bez(ay, (ay + hy) / 2 + sag, hy, q), ST);
    }
    draw(ell(x, y, 10), (i, j) => {
      const a = i - x, b = j - y;
      return a + b < -7 ? R1 : a * .6 + b > 5 ? R3 : R2;
    }, K, 2);
    draw(ell(x - 4, y - 4, 2.2, 1.8), W);
    draw(ell(x + 1, y + (t >= 14 ? -7 : 2), 1.6), K);
    if (t < 12) {
      const r = t < 3 ? 3 : t < 7 ? 5 : t < 10 ? 3 : 1;
      spark(13, 20, r, Y2, Y);
      spark(52, 17, Math.max(1, r - 1), Y2, Y);
      spark(49, 33, Math.max(1, r - 2), Y2, Y);
      if (t < 5) { draw(cap(10, 33, 15, 35, .7), D); draw(cap(46, 26, 51, 24, .7), D); draw(cap(12, 41, 16, 40, .7), D); }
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
return oriental_kendama_trick_16bit;
},
function(){
const felt_garland_balls_16bit = (() => {
  // 羊毛フェルト玉の飾り　12fps・32コマ
  const canvas = document.createElement("canvas");
  const S = 72, T = 32;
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
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const [K, W, TW, TW2, A1, A2, A3, B1, B2, B3, C1, C2, C3, D1, D2, D3, E1, E2, E3, F1, F2, F3] = pal("251728 fffefd c49570 8d5a3a ffdbe6 ffa8c0 d9678c d8fff0 98e4c4 58ac8c fff6c8 ffe27a d8a844 ebe0ff c4a8f4 8a6cc8 d8f0ff 96ccff 5a94d8 ffe6d0 ffbc90 d97f5c");
  const SETS = [[A1, A2, A3], [B1, B2, B3], [C1, C2, C3], [D1, D2, D3], [E1, E2, E3], [F1, F2, F3]];
  function ball(x, y, c, seed) {
    const [a, b, d] = SETS[c];
    const shape = [x - 8, y - 8, x + 8, y + 8, (i, j) => {
      const q = Math.atan2(j - y, i - x);
      return Math.hypot(i - x, j - y) <= 7.4 + (hash(Math.floor(q * 5) + 20, seed) - .5) * 1.4;
    }];
    draw(shape, (i, j) => {
      const u = i - x, v = j - y, n = hash((u + 9) * 3 + seed, v + 9);
      if (u * .7 + v > 4) return n > .8 ? b : d;
      if (u + v < -5) return n > .7 ? b : a;
      return n > .86 ? a : n < .1 ? d : b;
    }, K, 1.5);
    px(x - 3, y - 4, W); px(x - 4, y - 3, W);
  }
  function paint(t) {
    draw(cap(20, 10, 36, 5, .9), TW2);
    draw(cap(36, 5, 52, 10, .9), TW2);
    draw(ell(36, 5, 1.8), TW, K, 1);
    draw(box(7, 10, 59, 5, 2), (x, y) => y < 12 ? TW : TW2, K, 2);
    const cols = [[17, [23, 37, 51], [0, 2, 4]], [36, [27, 42, 56], [3, 5, 1]], [55, [23, 37, 51], [4, 0, 3]]];
    cols.forEach(([x0, ys, cs], k) => {
      let lx = x0, ly = 14;
      const pts = ys.map((y, j) => [x0 + Math.round(2.6 * wave(t, T, k * .9 - j * .9) * (j + 1) / 3), y]);
      for (const [x, y] of pts) { draw(cap(lx, ly, x, y, .9), TW2); lx = x; ly = y; }
      pts.forEach(([x, y], j) => ball(x, y, cs[j], k * 7 + j));
    });
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return felt_garland_balls_16bit;
},
function(){
const steel_tongue_drum_16bit = (() => {
  // 切り込み舌のタンドラム　12fps・32コマ
  const canvas = document.createElement("canvas");
  const S = 72, T = 32;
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

  const [K, W, T0, T1, T2, T3, T4, M1, M2, C1, C2, R1, R2] = pal("251728 fffefd 0a3844 14606a 1f8a90 3fbcb4 a8f0e0 e8ac60 8d5a3a 3fc8f0 d8ffff f43c49 ff8980");
  const drum = grab(() => {
    draw(box(13, 59, 8, 6, 2), M2, K, 2);
    draw(box(49, 59, 8, 6, 2), M2, K, 2);
    draw(join(ell(35, 51, 27, 14), box(8, 39, 55, 13)), (x) => x < 16 ? T2 : x > 50 ? T0 : T1, K, 2);
    draw(cap(13, 49, 13, 55, .8), T3);
    draw(ell(35, 39, 27, 15), (x, y) => (x - 35) + (y - 39) * 2 < -30 ? T3 : T2, K, 2);
    for (let k = 0; k < 7; k++) {
      const a = k * Math.PI * 2 / 7 - .45, c = Math.cos(a), s = Math.sin(a) * .55;
      draw(cap(35 + c * 9, 39 + s * 9, 35 + c * 19, 39 + s * 19, 3.2), k === 0 ? T3 : T2, T0, 1.5);
      px(35 + c * 19, 38 + s * 19, T4);
    }
    draw(ell(35, 39, 4, 2.4), T3, T0, 1.5);
  });
  function paint(t) {
    blit(drum);
    const hx = 49, hy = 32;
    for (let k = 0; k < 2; k++) {
      const p = (t - k * 6) / 18;
      if (p >= 0 && p < 1) {
        const rx = 5 + p * 15, ry = rx * .55;
        draw(cut(ell(hx, hy, rx, ry), ell(hx, hy, rx - 1.7, ry - 1.4)), p < .6 ? C1 : (x, y) => (x + y) & 1 ? C1 : 0);
        draw(cut(ell(hx, hy, rx - 1.7, ry - 1.4), ell(hx, hy, rx - 2.7, ry - 2.2)), (x, y) => (x + y) & 1 ? C2 : buf[y * S + x]);
      }
    }
    const lift = t < 24 ? 8 * ease(t, 0, 7) : 8 * (1 - ease(t, 25, 32));
    const bx = hx, by = hy - 4 - lift;
    draw(cap(bx + 2, by - 2, bx + 12, by - 11, 1.6), M1, K, 1.5);
    draw(ell(bx, by, 4.8), (x, y) => x + y < bx + by - 3 ? R2 : R1, K, 2);
    px(bx - 2, by - 2, W);
    if (t < 4) { spark(34, 18, 3 - (t >> 1), W, C1); spark(62, 45, 2, W, C1); }
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return steel_tongue_drum_16bit;
},
function(){
const beeswax_honeycomb_block_16bit = (() => {
  // 六角模様の蜜蝋板　12fps・32コマ
  const canvas = document.createElement("canvas");
  const S = 72, T = 32;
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

  const [K, W, H1, H2, H3, H4, H5, H6] = pal("251728 fffefd fff2a0 ffdc4a ffbf2f e8961a be631b 80371c");
  function comb(x, y) {
    const u = x - (y - 36) * .1, v = y + (x - 36) * .1;
    let d1 = 99, d2 = 99, dx = 0, dy = 0;
    const j0 = Math.floor(v / 9);
    for (let j = j0 - 1; j <= j0 + 2; j++) {
      const i0 = Math.floor(u / 10);
      for (let i = i0 - 1; i <= i0 + 2; i++) {
        const cx = i * 10 + (j & 1) * 5, cy = j * 9, d = Math.hypot(u - cx, v - cy);
        if (d < d1) { d2 = d1; d1 = d; dx = u - cx; dy = v - cy; } else if (d < d2) d2 = d;
      }
    }
    const e = d2 - d1;
    if (e < 1.5) return H1;
    if (e < 2.8) return dx + dy < 0 ? H5 : H2;
    return dx + dy < -2 ? H4 : dx + dy > 3 ? H2 : H3;
  }
  const sheet = grab(() => {
    draw(poly(19, 15, 66, 21, 59, 58, 14, 52), H5, K, 2);
    draw(poly(9, 27, 55, 20, 62, 62, 17, 68), H6, K, 2);
    draw(poly(9, 23, 55, 16, 62, 58, 17, 64), comb, K, 1.5);
    draw(cap(11, 24, 53, 18, .5), W);
  });
  function paint(t) {
    blit(sheet);
    for (let k = 0; k < 6; k++) {
      const p = (t / 32 + k / 6) % 1;
      const x = 11 + k * 9.6 + Math.sin(p * 6.3 + k) * 3, y = 34 - p * 24;
      spark(x, y, p < .2 || p > .8 ? 1 : 2, H1, H5);
    }
    const g = (t % 32) * 3 - 16;
    draw(clip(poly(9, 23, 55, 16, 62, 58, 17, 64), poly(g + 8, 12, g + 11, 12, g - 8, 68, g - 11, 68)), (x, y) => (x + y) & 1 ? W : buf[y * S + x]);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return beeswax_honeycomb_block_16bit;
},
function(){
const glass_oil_cruet_16bit = (() => {
  // 注ぎ口付きオイル瓶　12fps・40コマ
  const canvas = document.createElement("canvas");
  const S = 72, T = 40;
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

  const [K, W, GL, GL2, GL3, O1, O2, O3, O4, M1, M2, C1] = pal("251728 fffefd 9cc4d8 d8f0ff eefaff fff2a0 ffd23a e8a010 a86a0a b8c2dc 7d88ac c49570");
  const bodyShape = join(box(18, 33, 25, 32, 7), poly(18, 40, 26, 29, 35, 29, 43, 40), box(26, 16, 9, 16));
  const inner = join(box(21, 35, 19, 27, 5), poly(21, 40, 28, 31, 33, 31, 40, 40), box(29, 20, 3, 14));
  function paint(t) {
    const u = (t + 20) % 40;
    const a = .2 * (ease(u, 11, 18) - ease(u, 31, 38));
    const tip = (x, y) => [30 + (x - 30) * Math.cos(a) - (y - 62) * Math.sin(a), 62 + (x - 30) * Math.sin(a) + (y - 62) * Math.cos(a)];
    const R = s => rot(s, a, 30, 62);
    draw(R(bodyShape), GL2, K, 2);
    draw(clip(R(inner), box(5, 40, 62, 30)), (x, y) => y < 42 ? O1 : x + y * .2 < 36 ? O2 : x > 40 || y > 58 ? O4 : O3);
    draw(R(box(21, 37, 2, 21, 1)), W);
    draw(R(box(24, 38, 1, 12)), GL3);
    draw(R(box(37, 45, 1, 13)), O1);
    draw(R(box(28, 19, 1, 14)), W);
    draw(R(box(24, 14, 13, 4, 1)), M1, K, 1.5);
    draw(R(join(cap(29, 12, 34, 12, 2), cap(32, 11, 41, 9, 1.8), cap(41, 9, 51, 11, 1.2))), M1, K, 1.5);
    draw(R(cap(31, 10, 40, 8, .5)), W);
    draw(R(ell(28, 10, 3, 2.4)), C1, K, 1.5);
    const [tx, ty] = tip(52, 12);
    if (u >= 17 && u < 32) {
      const d = u - 17, y = ty + 2 + d * d * .2 + d * .4;
      if (d < 4) draw(cap(tx, ty, tx, ty + d, .8), O2, K, 1);
      if (y < 60) {
        draw(join(ell(tx, y + 3, 2.6), poly(tx - 2.5, y + 2, tx, y - 3, tx + 2.5, y + 2)), O2, K, 1.5);
        px(tx - 1, y + 2, W); px(tx - 1, y + 3, O1);
      } else {
        spark(tx, 63, u & 1 ? 2 : 3, O1, O4);
      }
    }
    if (t % 20 < 10) spark(47, 41, t % 20 < 3 || t % 20 > 6 ? 2 : 3, W, O3);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glass_oil_cruet_16bit;
},
function(){
const shadow_smoke_dash_16bit = (() => {
  // 黒煙の瞬間移動残像　12fps・36コマ
  const canvas = document.createElement("canvas");
  const S = 72, T = 36;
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
  function cap(x1, y1, x2, y2, r = 0.5) {
    const dx = x2 - x1, dy = y2 - y1, n = dx * dx + dy * dy || 1;
    return [Math.min(x1, x2) - r, Math.min(y1, y2) - r, Math.max(x1, x2) + r, Math.max(y1, y2) + r, (x, y) => {
      const q = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / n));
      return Math.hypot(x - x1 - dx * q, y - y1 - dy * q) <= r;
    }];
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
  const wave = (u, p = T, ph = 0) => Math.sin(u / p * Math.PI * 2 + ph);
  const ease = (u, a, b) => { const q = Math.max(0, Math.min(1, (u - a) / (b - a))); return q * q * (3 - 2 * q); };

  const [K, V0, V1, V2, V3, V4, R1, R2, W] = pal("251728 170b22 341c50 573084 8a58c4 c4a0f0 ff2a4a ffa0b0 fffefd");
  function puffs(cx, cy, s, sx, t) {
    const list = [[0, 0, 13], [-8, -8, 8], [6, -10, 8], [10, 3, 9], [-7, 9, 9], [5, 10, 8], [-11, 1, 7]];
    return join(...list.map(([x, y, r], k) => ell(cx + (x + Math.sin(t / 36 * Math.PI * 4 + k) * 1.3) * s * sx, cy + (y + Math.cos(t / 36 * Math.PI * 4 + k * 2) * 1.3) * s, r * s * sx, r * s)));
  }
  function paint(t) {
    let cx = 39, s = 1, sx = 1;
    if (t >= 10 && t < 17) { cx = 39 + 5 * ease(t, 10, 15); sx = 1 + .12 * Math.sin((t - 10) / 7 * Math.PI); }
    else if (t >= 17 && t < 24) { cx = 44; s = 1 - .8 * ease(t, 17, 24); }
    else if (t >= 24) { s = .2 + .8 * ease(t, 24, 33); }
    const trail = [[-17, 7], [-23, 5], [-27, 3]];
    trail.forEach(([o, r], k) => {
      const q = 1 + wave(t, 12, -k * 1.7) * .2;
      draw(ell(cx + o * (t >= 24 ? s : 1), 37 + wave(t, 18, k * 2) * 3 + k * 2, r * q), k ? V2 : V1, V0, 1.5);
    });
    for (let k = 0; k < 3; k++) {
      const y = 27 + k * 11 + (k & 1);
      draw(cap(8 + k * 2 + ((t * 2) % 6), y, 16 + k * 2 + ((t * 2) % 6), y, .6), V3);
    }
    if (t >= 24 && t < 33) {
      const p = 1 - ease(t, 24, 33);
      for (let k = 0; k < 6; k++) {
        const a = k * 1.05 + p * 2;
        draw(ell(cx + Math.cos(a) * (8 + 18 * p), 37 + Math.sin(a) * (8 + 14 * p), 1.5 + 3 * p), V2, V0, 1);
      }
    }
    draw(puffs(cx, 37, s, sx, t), (x, y) => (x - cx) * .5 + (y - 37) > 8 * s ? V0 : (x - cx) + (y - 37) < -13 * s ? V2 : V1, K, 2);
    for (let k = 0; k < 3; k++) {
      for (let i = 0; i < 30; i++) {
        const a = k * 2.1 + t * Math.PI / 18 + i * .09, r = (5 + i * .27 + k * 1.5) * s;
        const x = cx + Math.cos(a) * r * sx, y = 37 + Math.sin(a) * r;
        const c = i > 20 ? V4 : V3;
        px(x, y, c); if (i > 8) px(x + 1, y, c);
      }
    }
    if (s > .45) {
      const blink = t % 36 === 7;
      for (const [ex, dir] of [[-3, 1], [8, -1]]) {
        const x = cx + ex * s, y = 34;
        draw(ell(x, y, 4.2 * s, blink ? .6 : 3 * s), R1, V0, 1.5);
        draw(cap(x - 4, y - 3 - dir * 1.5, x + 4, y - 3 + dir * 1.5, 1.2), V0);
        px(x, y, R2); px(x - 1, y, W);
      }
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
return shadow_smoke_dash_16bit;
},
function(){
const mountain_rescue_sled_16bit = (() => {
  // 雪山の救助用スノーソリ　12fps・24コマ
  const canvas = document.createElement("canvas");
  const S = 72, T = 24;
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

  const [K, W, R1, R2, R3, S1, S2, S3, SN, SN2, O1, O2, WD] = pal("251728 fffefd ff6a5a e02a38 8a1a30 e8eefc a9b4d4 59587b dff0ff 8fbce8 ffc04a e07a18 8d5a3a");
  function paint(t) {
    const dy = t % 12 < 6 ? 0 : -1;
    draw(ell(36, 63, 29, 3.5), SN, SN2, 1.5);
    for (let k = 0; k < 4; k++) {
      const x = 62 - ((t * 3 + k * 14) % 54);
      draw(box(x, 62 + (k & 1) * 2, 4, 1), SN2);
    }
    const y = v => v + dy;
    draw(cap(13, y(37), 8, y(20), 1.6), S2, K, 1.5);
    draw(cap(8, y(20), 16, y(19), 2.2), WD, K, 1.5);
    draw(cap(59, y(40), 66, y(33), .8), WD);
    for (const x of [18, 45]) draw(cap(x, y(49), x - 2, y(57), 1.6), S2, K, 1.5);
    draw(join(cap(9, y(58), 57, y(58), 1.8), cap(57, y(58), 63, y(54), 1.8), cap(63, y(54), 63, y(49), 1.8)), S1, K, 2);
    draw(cap(10, y(59), 56, y(59), .5), S3);
    draw(box(17, y(27), 33, 12, 5), (i, j) => j < y(30) ? O1 : O2, K, 2);
    for (const x of [24, 40]) draw(box(x, y(27), 3, 10), WD);
    draw(poly(10, y(36), 55, y(36), 64, y(42), 55, y(52), 15, y(52)), (i, j) => j < y(39) ? R1 : j > y(47) ? R3 : R2, K, 2);
    draw(cap(11, y(36), 55, y(36), 2.2), R3, K, 1.5);
    draw(cap(13, y(35), 52, y(35), .5), R1);
    draw(box(26, y(39), 17, 13, 3), R2, R3, 1);
    draw(join(box(32, y(40), 6, 11), box(29, y(43), 12, 5)), W, K, 1);
    for (let k = 0; k < 3; k++) {
      const p = (t / 12 + k / 3) % 1;
      draw(ell(13 - p * 6, 57 - p * 13, 1.2 + 3.2 * (1 - p)), W, SN2, 1);
    }
    for (let k = 0; k < 6; k++) {
      const p = (t / 24 + k / 6) % 1;
      const x = 66 - ((k * 19 + p * 30) % 58), yy = 8 + p * 20 + (k % 3) * 3;
      px(x, yy, SN2); px(x - 1, yy, SN2); px(x, yy - 1, SN2); px(x + 1, yy, SN2); px(x, yy + 1, SN2);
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
return mountain_rescue_sled_16bit;
},
function(){
const loot_rarity_beam_16bit = (() => {
  // 希少戦利品の光柱印　12fps・32コマ
  const canvas = document.createElement("canvas");
  const S = 72, T = 32;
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
  const wave = (u, p = T, ph = 0) => Math.sin(u / p * Math.PI * 2 + ph);

  const [K, W, V1, V2, V3, Y1, Y2, Y3, Y4] = pal("251728 fffefd 5a2aa0 9a4ae8 d0a0ff fff6a8 ffd23a e89a14 9a5a10");
  function paint(t) {
    const w = Math.round(wave(t, 16) * 1.5);
    const dith = (c, lim) => (x, y) => y < lim && (x + y + (t >> 1)) & 1 ? 0 : c;
    draw(box(25 - w, 5, 23 + w * 2, 34), (x, y) => (x + y + (t >> 1)) & 1 && (y < 26 || x < 28 - w || x > 44 + w) ? V2 : y > 25 ? V3 : 0);
    draw(box(30 - w, 4, 13 + w * 2, 35), dith(V3, 14));
    draw(box(33, 4, 7, 35), dith(Y2, 9));
    draw(box(35, 6, 3, 33), Y1);
    draw(box(36, 8, 1, 30), W);
    draw(cut(ell(36, 61, 27, 7), ell(36, 61, 23, 4.5)), (x, y) => (x + y + t) % 6 < 3 ? V3 : V2);
    draw(ell(36, 54, 17, 11), (x, y) => (x - 36) + (y - 54) * 1.5 < -10 ? Y1 : (x - 36) * .6 + (y - 54) > 4 ? Y3 : Y2, K, 2);
    draw(poly(29, 46, 44, 46, 41, 40, 32, 40), Y3, K, 1.5);
    draw(poly(25, 34, 32, 38, 36, 35, 41, 38, 48, 34, 43, 42, 30, 42), Y2, K, 2);
    draw(cap(30, 43, 43, 43, 1.6), V2, K, 1.5);
    draw(cap(41, 44, 45, 51, 1.1), V2, K, 1);
    draw(poly(36, 50, 42, 55, 36, 61, 30, 55), V2, Y4, 1.5);
    draw(poly(36, 52, 39, 55, 36, 55, 33, 55), V3);
    draw(cap(23, 52, 26, 48, .8), W);
    draw(ell(15, 63, 5, 2.6), Y2, K, 1.5);
    draw(ell(57, 64, 5, 2.6), Y2, K, 1.5);
    draw(ell(57, 60, 4, 2.2), Y1, K, 1.5);
    for (let k = 0; k < 6; k++) {
      const p = (t / 32 + k / 6) % 1;
      const x = 36 + Math.sin(p * 9 + k * 2) * 18, y = 46 - p * 37;
      const r = p < .15 || p > .85 ? 1 : 2 + (k % 2);
      spark(x, y, r, Y1, k % 2 ? V1 : Y4);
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
return loot_rarity_beam_16bit;
}
]);
