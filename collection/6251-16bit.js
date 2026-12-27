window.pixelBatch("6251-16bit",[
function(){
const towel_sterilizer_16bit = (() => {
  // 温めタオル蒸し器　12fps・48コマ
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
  const ease = (u, a, b) => { const q = Math.max(0, Math.min(1, (u - a) / (b - a))); return q * q * (3 - 2 * q); };

  const [K, W, C1, C2, D, IN, IN2, O, R, BL] = pal("251728 fffefd e4ecf8 a9b4d4 59587b 5c3b48 7d5560 ff9c32 f43c49 bfe0ff");
  function roll(x, y) {
    draw(ell(x, y, 4.6), W, K, 1);
    draw(cut(ell(x, y, 2.6), ell(x, y, 1.6), box(x, y, 4, 4)), C2);
    px(x, y, C2); px(x - 2, y - 3, C1);
  }
  function steam(x, u) {
    const p = u % 1, r = 1.3 + Math.sin(p * Math.PI) * 2.4;
    draw(ell(x + Math.sin(p * 6.3) * 2.5, 19 - p * 13, r), W, C2, 1);
  }
  function paint(t) {
    draw(box(17, 57, 7, 8, 2), D, K, 2);
    draw(box(51, 57, 7, 8, 2), D, K, 2);
    draw(box(14, 23, 48, 38, 5), W, K, 2);
    draw(box(56, 26, 5, 32, 2), C1);
    draw(box(16, 56, 44, 4, 2), C1);
    draw(box(18, 27, 33, 30, 2), IN, K, 1);
    draw(box(19, 28, 31, 4), IN2);
    draw(box(19, 42, 31, 2), C2);
    draw(box(19, 54, 31, 2), C2);
    for (const x of [24, 34, 44]) { roll(x, 37); roll(x, 49); }
    draw(ell(56, 32, 2.3), t % 16 < 8 ? R : O, K, 1);
    px(55, 31, W);
    draw(ell(56, 43, 3), C2, K, 1);
    draw(cap(56, 43, 57, 41, .6), K);
    [27, 39, 51].forEach((x, k) => steam(x, t / 24 + k / 3));
    const o = t < 36 ? 1 - ease(t, 24, 32) : ease(t, 38, 46);
    const th = o * 1.95, s = Math.sin(th) * 3;
    let fx = 18 + 33 * Math.cos(th);
    fx = fx >= 18 ? Math.max(fx, 22) : Math.min(fx, 13);
    const d = fx > 18 ? 1 : -1;
    const outer = poly(18, 27, fx, 27 - s, fx, 57 + s, 18, 57);
    const inner = poly(18 + 3 * d, 30, fx - 3 * d, 30 - s, fx - 3 * d, 54 + s, 18 + 3 * d, 54);
    if (Math.abs(fx - 18) > 8) {
      draw(cut(outer, inner), C1, K, 1);
      if (d < 0) {
        draw(inner, BL);
        draw(cap(fx + 5, 44, fx + 11, 34, .7), W);
        draw(cap(fx + 8, 48, fx + 10, 45, .7), W);
      } else {
        draw(cap(24, 46, 34, 32, .7), W);
        draw(cap(29, 49, 34, 42, .7), BL);
      }
      draw(cap(fx - 2 * d, 39, fx - 2 * d, 46, 1), O, K, 1);
    } else {
      draw(outer, C1, K, 1);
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
return towel_sterilizer_16bit;
},
function(){
const cup_stacking_16bit = (() => {
  // 早積みカップの塔　12fps・48コマ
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

  const [K, W, B1, B2, B3, Y1, Y2, Y3] = pal("251728 fffefd 1552af 148cef 6fd4ff d98212 ffbf2f ffee8a");
  function cup(x, y, blue, lit) {
    const dark = blue ? B1 : Y1, mid = blue ? B2 : Y2, lite = blue ? B3 : Y3;
    draw(poly(x - 6, y, x + 7, y, x + 10, y + 18, x - 9, y + 18),
      (i, j) => i < x - 3 ? lite : i > x + 4 ? dark : lit ? lite : mid, K, 1.5);
    draw(box(x - 10, y + 15, 21, 3, 1), mid, K, 1);
    draw(box(x - 8, y + 15, 9, 1), lite);
    draw(box(x - 4, y + 2, 9, 1), lite);
    draw(cap(x - 3, y + 4, x - 5, y + 11, .6), W);
  }
  const PYR = [[16, 46], [36, 46], [56, 46], [26, 28], [46, 28], [36, 10]];
  function paint(t) {
    const list = PYR.map(([px0, py0], i) => {
      const cx = 36, cy = 46 - i * 5;
      let q = 1;
      if (t >= 18 && t < 32) q = 1 - ease(t, 18, 26);
      else if (t >= 32) q = ease(t, 32 + i * 2, 37 + i * 2);
      const hop = t >= 32 ? Math.sin(q * Math.PI) * 5 : 0;
      return { i, x: Math.round(cx + (px0 - cx) * q), y: Math.round(cy + (py0 - cy) * q - hop) };
    });
    const lit = t >= 6 && t < 12 && (t & 2) === 0;
    for (const c of list) cup(c.x, c.y, [true, false, true, false, true, false][c.i], lit);
    if (t >= 4 && t < 16) {
      const r = t < 8 ? t - 3 : t < 12 ? 4 : 16 - t;
      spark(17, 20, r, W, Y1);
      spark(57, 30, Math.max(1, r - 1), W, B2);
      spark(55, 13, Math.max(1, r - 2), W, Y1);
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
return cup_stacking_16bit;
},
function(){
const stencil_plate_16bit = (() => {
  // 図形ステンシル板　12fps・48コマ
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
  const ease = (u, a, b) => { const q = Math.max(0, Math.min(1, (u - a) / (b - a))); return q * q * (3 - 2 * q); };

  const [K, G0, G1, G2, G3, Y, Y2, BL, BD, BH, W, D] = pal("251728 1c6b45 35b56a 74e097 c4f7cf ffc629 fff6a8 148cef 1552af 8fe0ff fffefd 59587b");
  const SX = 24, SY = 47;
  const vert = k => {
    const r = k & 1 ? 6 : 12, a = -Math.PI / 2 + k * Math.PI / 5;
    return [SX + Math.cos(a) * r, SY + Math.sin(a) * r];
  };
  const onStar = p => {
    const q = p * 10, i = Math.floor(q), f = q - i, a = vert(i % 10), b = vert((i + 1) % 10);
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  };
  const plate = grab(() => {
    draw(box(7, 31, 58, 32, 5), (x, y) => y < 34 ? G3 : (x + y) % 21 < 4 ? G2 : G1, K, 2);
    draw(star(SX, SY, 12, 6), 0, G0, 1.5);
    draw(ell(44, 43, 6), 0, G0, 1.5);
    draw(poly(43, 55, 50, 50, 50, 53, 61, 53, 61, 58, 50, 58, 50, 61), 0, G0, 1);
    for (let x = 12; x <= 60; x += 4) draw(box(x, 34, 1, x % 8 === 4 ? 4 : 2), G0);
    draw(cut(box(54, 40, 7, 7, 2), box(56, 42, 3, 3)), G0);
  });
  function pen(x, y) {
    draw(cap(x + 6, y - 9, x + 17, y - 24, 3.4), (i, j) => (i - x) * 15 + (j - y) * 11 < -8 ? BH : BL, K, 1.5);
    draw(cap(x + 9, y - 13, x + 11, y - 16, 3.4), BD);
    draw(poly(x, y, x + 3, y - 10, x + 10, y - 5), D, K, 1);
    draw(cap(x + 1, y - 1, x + 2, y - 3, .6), BL);
  }
  function paint(t) {
    const u = (t + 36) % 48;
    blit(plate);
    const p = u < 32 ? u / 32 : 1;
    for (let k = 0; k <= 100 * p; k++) {
      const [x, y] = onStar(k / 100);
      px(x, y, u < 40 ? Y : G3); px(x, y - 1, Y2);
    }
    if (u >= 32) {
      const q = ease(u, 32, 40), y = 41 - 22 * q, r = 6 + 5 * q - 3 * ease(u, 44, 48);
      draw(star(20, y, r, r * .5), Y2, Y, 2);
      draw(star(20, y, r * .5, r * .28), W);
      spark(9, y + 8, u % 4 < 2 ? 2 : 1, Y2, Y);
      spark(33, y - 8, u % 4 < 2 ? 1 : 2, Y2, Y);
    }
    const [x, y] = u < 32 ? onStar(p) : onStar(0);
    pen(Math.round(x), Math.round(y) - (u < 32 ? 0 : 2));
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stencil_plate_16bit;
},
function(){
const hall_tree_stand_16bit = (() => {
  // 鏡付き玄関コート掛け　12fps・48コマ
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

  const [K, W0, W1, W2, W3, M1, M2, W, H1, H2, H3, S1, S2, S3, G] = pal("251728 5a2f2a 8d4f37 b3774c e5ac77 7cbfe4 bfe8fa fffefd 1a3c8a 2f6fd0 6fb0ff 1f78b8 3fb0e8 a6e4ff ffcf6a");
  const stand = grab(() => {
    draw(box(19, 52, 5, 14, 1), W1, K, 2);
    draw(box(50, 52, 5, 14, 1), W1, K, 2);
    draw(box(24, 59, 26, 3), W2, K, 1);
    draw(box(21, 10, 5, 40), W2, K, 2);
    draw(box(47, 10, 5, 40), W2, K, 2);
    draw(box(25, 11, 23, 37), W1, K, 1);
    draw(poly(18, 13, 25, 7, 36, 5, 48, 7, 55, 13), W2, K, 2);
    draw(cap(26, 9, 46, 9, .6), W3);
    draw(ell(36, 9, 2), G, W0, 1);
    draw(box(16, 47, 41, 7, 2), W2, K, 2);
    draw(box(18, 48, 37, 2), W3);
    draw(box(17, 52, 39, 1), W0);
    draw(box(28, 14, 17, 31, 8), (x, y) => (x - y) > 6 ? M2 : M1, W0, 2);
  });
  function paint(t) {
    blit(stand);
    const g = (t % 24) * 3;
    draw(clip(box(28, 14, 17, 31, 8), poly(20 + g, 14, 24 + g, 14, 8 + g, 46, 4 + g, 46)), W);
    draw(clip(box(28, 14, 17, 31, 8), poly(27 + g, 14, 28 + g, 14, 12 + g, 46, 11 + g, 46)), M2);
    if (g > 18 && g < 36) spark(41, 19, g < 27 ? 2 : 3, W, M1);
    const s = wave(t, 24), sw = Math.round(s * 2);
    draw(cap(22, 22, 14, 20, 1.3), G, K, 1);
    draw(cap(50, 22, 56, 20, 1.3), G, K, 1);
    const hx = 14 + Math.round(s);
    const tilt = -0.25 + s * 0.09;
    draw(rot(clip(ell(hx, 27, 8, 9), box(hx - 9, 17, 19, 11)), tilt, hx, 22), H2, K, 1.5);
    draw(rot(box(hx - 10, 27, 21, 4, 2), tilt, hx, 22), H2, K, 1.5);
    draw(rot(box(hx - 8, 25, 17, 2), tilt, hx, 22), H1);
    draw(rot(cap(hx - 4, 21, hx - 1, 19, .8), tilt, hx, 22), H3);
    draw(poly(55, 20, 61, 22, 63 + sw, 39, 57 + sw, 40), S1, K, 1.5);
    draw(poly(52, 21, 59, 20, 60 + sw, 45, 52 + sw, 45), S2, K, 1.5);
    draw(cap(53, 24, 58, 24, .8), S3);
    for (const [y, c] of [[35, S3], [38, H1]]) draw(cap(53 + sw * .7, y, 59 + sw * .7, y, .8), c);
    for (let i = 0; i < 4; i++) draw(cap(53 + sw + i * 2, 46, 53 + sw + i * 2, 49, .5), S1);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hall_tree_stand_16bit;
},
function(){
const osmosis_egg_16bit = (() => {
  // 殻なし卵の浸透実験　12fps・48コマ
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
  const wave = (u, p = T, ph = 0) => Math.sin(u / p * Math.PI * 2 + ph);
  const ease = (u, a, b) => { const q = Math.max(0, Math.min(1, (u - a) / (b - a))); return q * q * (3 - 2 * q); };

  const [K, GL, GL2, WA, WA2, WA3, E1, E2, E3, Y1, Y2, W] = pal("251728 8fb8d8 e4f5ff a8dcf8 7cc4ee 3f8ac8 fff0cc f7cf98 d39461 ffbf2f ff8e17 fffefd");
  function paint(t) {
    draw(box(13, 14, 46, 51, 7), GL2, K, 2);
    draw(box(16, 13, 40, 10), 0);
    draw(box(15, 23, 42, 40, 6), (x, y) => y > 54 ? WA2 : WA);
    for (let x = 15; x <= 56; x++) {
      const y = 23 + Math.round(wave(x + t * 1.5, 16));
      px(x, y, WA3); px(x, y + 1, W);
    }
    const g = ease(t, 6, 24) - ease(t, 36, 46);
    const wob = wave(t, 12) * (0.03 + 0.04 * g);
    const rx = (12 + 5 * g) * (1 + wob), ry = (10.5 + 5 * g) * (1 - wob);
    const cx = 35, cy = 60 - ry;
    draw(ell(cx, cy, rx, ry), (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry, v = a * .6 + b;
      return v > .75 ? E3 : v > .2 ? E2 : E1;
    }, K, 1.5);
    draw(ell(cx + 2, cy + 1, 5.5 + g, 5 + g), Y1, Y2, 1);
    draw(ell(cx, cy - 1, 2, 1.5), E1);
    draw(ell(cx - rx * .5, cy - ry * .45, 2.5, 3), W);
    px(cx - rx * .6, cy + ry * .1, W);
    if (t > 8 && t < 24) {
      const d = (t % 6) * .5;
      for (const [ax, ay, dx] of [[18, cy, 1], [53, cy, -1], [20, cy + 9, 1]]) {
        draw(cap(ax + dx * d, ay - 2, ax + dx * (d + 2), ay, .6), WA3);
        draw(cap(ax + dx * d, ay + 2, ax + dx * (d + 2), ay, .6), WA3);
      }
    }
    for (let k = 0; k < 3; k++) {
      const p = (t / 24 + k / 3) % 1;
      draw(ell([21, 49, 53][k] + Math.round(wave(p, .5)), 57 - p * 30, k === 1 ? 2 : 1.4), W, WA3, 1);
    }
    for (const y of [31, 39, 47, 55]) draw(box(52, y, 5, 1), WA3);
    draw(cap(11, 13, 60, 13, 1.6), GL2, K, 1.5);
    draw(poly(8, 9, 17, 11, 12, 16), GL2, K, 1.5);
    draw(cap(18, 27, 18, 42, .6), W);
    draw(cap(18, 46, 18, 49, .6), W);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return osmosis_egg_16bit;
},
function(){
const portable_projector_16bit = (() => {
  // 手のひら投影プロジェクター　12fps・32コマ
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

  const [K, W, S1, S2, S3, D, D2, BL, BL2, Y, Y2] = pal("251728 fffefd e8eefc b8c2dc 7d88ac 2e2a40 4a4664 8fd4ff 2a8fe0 ffd83a fff6a8");
  function paint(t) {
    const sh = t >> 2;
    draw(poly(36, 40, 40, 7, 67, 34, 42, 47), (x, y) => (x + y + sh) & 1 ? (x - y < 12 ? W : BL) : 0);
    draw(cap(36, 40, 40, 8, .7), BL);
    draw(cap(42, 46, 66, 34, .7), BL);
    const s = 1 + wave(t, 16) * .08;
    draw(star(52, 21, 11 * s, 5 * s, 5, -Math.PI / 2 + wave(t) * .18), Y, K, 1.5);
    draw(star(52, 21, 5.5 * s, 2.6 * s, 5, -Math.PI / 2 + wave(t) * .18), Y2);
    px(50, 19, W); px(51, 19, W); px(50, 20, W);
    spark(63, 14, t % 16 < 8 ? 2 : 1, W, BL2);
    spark(40, 27, t % 16 < 8 ? 1 : 2, W, BL2);
    draw(box(10, 60, 6, 4, 1), D, K, 1.5);
    draw(box(30, 60, 6, 4, 1), D, K, 1.5);
    draw(poly(36, 45, 43, 39, 43, 55, 36, 61), D, K, 2);
    draw(poly(7, 45, 14, 39, 43, 39, 36, 45), S1, K, 2);
    draw(box(7, 45, 30, 16, 2), (x, y) => y < 48 ? S1 : y > 55 ? S3 : S2, K, 2);
    draw(box(9, 55, 26, 4), D2);
    for (let x = 12; x < 25; x += 3) draw(box(x, 56, 1, 2), K);
    draw(ell(32, 57, 1), t % 16 < 8 ? BL : BL2);
    draw(ell(16, 42, 3, 1.5), BL2, K, 1);
    draw(ell(24, 42, 2.5, 1.2), D2, K, 1);
    draw(ell(34, 43, 8), S2, K, 2);
    draw(ell(34, 43, 6), D);
    draw(ell(35, 42, 4), BL2);
    draw(ell(36, 41, 2), BL);
    px(37, 40, W); px(38, 40, W);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return portable_projector_16bit;
},
function(){
const harbor_bollard_lamp_16bit = (() => {
  // 港の照明付き係留柱　12fps・32コマ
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

  const [K, W, R1, R2, R3, T1, T2, T3, F1, F2, F3, D, D2, C] = pal("251728 fffefd ff6a4a d93a2e 92202a f7d595 c49570 8d5a3a ffee8a ffbf2f f07a18 45415e 8893b6 dfe8f8");
  function paint(t) {
    const v = .5 + .5 * wave(t, 16);
    if (v > .35) {
      draw(cut(ell(36, 17, 10 + v * 4), ell(36, 17, 9)), (x, y) => (x + y) & 1 ? F2 : 0);
    }
    const body = (x, y) => x < 27 ? R1 : x > 43 ? R3 : R2;
    draw(box(15, 58, 43, 8, 3), body, K, 2);
    draw(box(22, 31, 29, 28, 2), body, K, 2);
    draw(box(25, 33, 2, 24), W);
    draw(box(17, 27, 39, 8, 3), body, K, 2);
    draw(cap(20, 29, 30, 29, .6), W);
    draw(box(29, 23, 15, 5, 1), D, K, 1.5);
    draw(ell(36, 17, 8, 7), v > .65 ? F1 : v > .3 ? F2 : F3, K, 2);
    draw(ell(36, 18, 3, 3.5), v > .3 ? W : F1);
    draw(cap(31, 15, 33, 12, .6), W);
    draw(box(30, 7, 13, 4, 1), D, K, 1.5);
    draw(ell(36, 6, 2), D2, K, 1);
    for (const y of [39, 44, 49]) {
      draw(cap(21, y, 51, y + 3, 2.6), (x, j) => (x + j * 2) % 6 < 1.5 ? T3 : j - y - (x - 21) * .1 < 0 ? T1 : T2, K, 1.5);
    }
    draw(cap(50, 52, 56, 57, 2), T2, K, 1.5);
    draw(cap(56, 57, 54, 63, 2), T2, K, 1.5);
    for (let i = 0; i < 3; i++) px(53 + i, 64, T1);
    const dx = Math.round(wave(t) * 3);
    draw(cap(9 + dx, 53, 19 + dx, 53, 2), C, D2, 1);
    draw(cap(50 - dx, 21, 62 - dx, 21, 1.8), C, D2, 1);
    draw(cap(43 + dx, 64, 61 + dx, 64, 2), C, D2, 1);
    draw(cap(9 - dx, 23, 17 - dx, 23, 1.4), C, D2, 1);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return harbor_bollard_lamp_16bit;
},
function(){
const desert_oasis_moon_16bit = (() => {
  // 三日月の砂漠オアシス　12fps・48コマ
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

  const [K, W, N1, N2, N3, M1, M2, A1, A2, B1, B2, B3, P1, P2, L1, L2, H, SV] = pal("251728 fffefd 1c2458 2b3b80 4560ac fff3b0 ffd85a b8804a 8d5f42 ffd89a e0ac68 b87c4a 3f8ad8 2456a0 3fae6a 1f6e54 7a4a34 d6ecff");
  const scene = box(6, 6, 61, 61, 17);
  const inside = s => clip(s, scene);
  const sky = grab(() => {
    draw(scene, (x, y) => y < 20 + ((x & 1) * 2) ? N1 : y < 32 + ((x & 1) * 2) ? N2 : N3, K, 2);
    draw(inside(cut(ell(50, 19, 8), ell(46, 16, 7.5))), M1, M2, 1);
    draw(inside(poly(6, 41, 19, 34, 33, 42, 47, 33, 67, 43, 67, 67, 6, 67)), A1);
    draw(inside(poly(47, 33, 67, 43, 67, 50, 50, 42)), A2);
  });
  function palm(bx, by, mx, my, tx, ty, s, sw) {
    draw(cap(bx, by, mx, my, 2.2 * s), H, K, 1.5);
    draw(cap(mx, my, tx, ty, 1.8 * s), H, K, 1.5);
    const leaf = (ex, ey, lx, ly) => draw(inside(poly(tx, ty, tx + lx * s, ty + ly * s, tx + ex * s + sw, ty + ey * s, tx + lx * s * .4, ty + ly * s * .4 + 5 * s)), ey > 0 ? L2 : L1, K, 1);
    leaf(-14, 2, -9, -6);
    leaf(-9, -12, -2, -10);
    leaf(6, -12, 9, -7);
    leaf(14, 0, 9, -7);
    leaf(10, 8, 9, 0);
    draw(ell(tx - 1, ty + 2, 1.6 * s), H, K, 1);
    draw(ell(tx + 2, ty + 1, 1.6 * s), H, K, 1);
  }
  function paint(t) {
    blit(sky);
    [[14, 15], [27, 11], [37, 24], [12, 31], [61, 31], [42, 12]].forEach(([x, y], k) => {
      const r = (t + k * 11) % 24;
      if (r < 6) spark(x, y, 2, W); else { px(x, y, W); if (r > 14) px(x + 1, y, SV); }
    });
    draw(inside(poly(6, 49, 21, 44, 38, 49, 55, 43, 67, 46, 67, 67, 6, 67)), (x, y) => y > 60 ? B3 : B2);
    draw(inside(cap(8, 48, 21, 44, .7)), B1);
    draw(inside(cap(41, 48, 55, 43, .7)), B1);
    draw(ell(36, 55, 19, 6), (x, y) => y > 56 ? P2 : P1, K, 1);
    for (let k = 0; k < 3; k++) {
      const o = Math.round(wave(t, 24, k * 2.1) * 5);
      draw(cap(30 + o - k * 2, 52 + k * 3, 39 + o + k, 52 + k * 3, .5), SV);
    }
    draw(box(47, 16 + 36, 2, 1), SV);
    const sw = Math.round(wave(t, 48, 1));
    palm(55, 51, 56, 44, 53, 39, .65, sw);
    palm(20, 54, 17, 42, 23, 29, 1, sw);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return desert_oasis_moon_16bit;
},
function(){
const biolum_fungus_ground_16bit = (() => {
  // 光る菌糸の地下床　12fps・32コマ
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

  const [K, W, G1, G2, G3, H1, H2, C1, C2, C3, C4, ST] = pal("251728 fffefd 2a173c 3f2458 5c3a7a 2f8fc8 d8ffff a8f4ff 3fc8f0 1f7ac8 154a90 c8ecf8");
  const ground = grab(() => {
    draw(box(8, 42, 57, 23, 9), (x, y) => hash(x >> 1, y >> 1) > .84 ? G3 : y > 57 ? G1 : G2, K, 2);
    draw(ell(36, 43, 28, 12), (x, y) => hash(x >> 1, y >> 1) > .8 ? G2 : G3, K, 2);
    for (const [x, y] of [[18, 40], [57, 40], [27, 51], [47, 52], [15, 60], [50, 61]]) draw(ell(x, y, 2, 1.3), G1, K, 1);
  });
  const PATHS = [[37, 47, 28, 44, 20, 47, 11, 44], [37, 47, 46, 50, 55, 46, 62, 47], [37, 47, 34, 53, 26, 56, 23, 62], [46, 50, 47, 57, 56, 59, 60, 63], [28, 44, 24, 38, 14, 40]];
  function shroom(x, y, r, h, lit) {
    if (lit) draw(cut(ell(x, y - h, r + 4, r * .8 + 4), ell(x, y - h, r + 2, r * .8 + 2)), (i, j) => (i + j) & 1 ? C3 : 0);
    draw(cap(x, y, x + 1, y - h, r * .27 + .4), (i) => i < x ? C1 : ST, K, 1.5);
    draw(ell(x + 1, y - h + 1, r, r * .3), C3, K, 1.5);
    draw(clip(ell(x + 1, y - h, r, r * .8), box(x - r, y - h - r, r * 2 + 3, r + 1)), (i, j) => i + j < x + y - h - r * .6 ? C1 : i > x + r * .45 ? C3 : C2, K, 1.5);
    draw(ell(x - r * .35, y - h - r * .35, r * .17 + .5), H2);
    draw(ell(x + r * .4, y - h - r * .15, r * .12 + .3), H2);
    if (r > 7) draw(ell(x + r * .15, y - h - r * .6, 1), H2);
  }
  function paint(t) {
    blit(ground);
    for (const p of PATHS) {
      let len = 0;
      for (let i = 0; i + 3 < p.length; i += 2) {
        const n = Math.ceil(Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]));
        for (let k = 0; k <= n; k++) {
          const x = p[i] + (p[i + 2] - p[i]) * k / n, y = p[i + 1] + (p[i + 3] - p[i + 1]) * k / n;
          const q = (len + k - t * 1) % 16;
          const hot = (q + 16) % 16 < 4;
          px(x, y, hot ? H2 : C2);
          if (hot) px(x, y + 1, H1);
        }
        len += n;
      }
    }
    const beat = wave(t) > 0, beat2 = wave(t, T, 2) > 0;
    shroom(22, 43, 12, 22, beat);
    shroom(49, 41, 9, 25, beat2);
    shroom(38, 52, 6, 8, !beat);
    shroom(57, 49, 5, 6, !beat2);
    for (let k = 0; k < 4; k++) {
      const p = (t / 32 + k / 4) % 1;
      px([9, 34, 62, 40][k], 40 - p * 28, p < .6 ? H1 : C3);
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
return biolum_fungus_ground_16bit;
},
function(){
const striped_leg_gaiters_16bit = (() => {
  // 登山用の防水ゲイター　12fps・32コマ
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

  const [K, W, N1, N2, N3, O1, O2, O3, V1, V2, Y, M1, M2] = pal("251728 fffefd 1c2a60 2f4592 4a6ac8 ffb44a f47a24 bd4825 45415e 7d7a98 ffee8a 8d5a3a b3855a");
  function gaiter(x) {
    const shape = poly(x + 2, 11, x + 22, 11, x + 20, 42, x + 25, 54, x + 25, 60, x - 1, 60, x - 1, 54, x + 4, 42);
    draw(shape, (i, j) => {
      const lit = i < x + 7, dk = i > x + 17;
      if (j >= 43 || (j >= 16 && j < 20)) return lit ? O1 : dk ? O3 : O2;
      return lit ? N3 : dk ? N1 : N2;
    }, K, 2);
    draw(cap(x + 3, 12, x + 21, 12, .6), N3);
    draw(box(x + 3, 16, 19, 1), K);
    draw(box(x + 3, 20, 18, 1), K);
    draw(box(x + 4, 42, 17, 2), K);
    draw(box(x + 10, 22, 6, 20, 1), V1, K, 1);
    for (let y = 24; y < 40; y += 3) draw(box(x + 11, y, 4, 1), V2);
    draw(box(x + 4, 47, 17, 4, 1), V1, K, 1);
    draw(box(x + 15, 46, 5, 6, 1), V2, K, 1);
    draw(cap(x + 1, 61, x + 23, 61, 2.2), V1, K, 1.5);
    draw(cap(x + 3, 60, x + 12, 60, .5), V2);
  }
  function paint(t) {
    gaiter(10);
    gaiter(39);
    const y = 22 + (t * 2) % 32;
    for (const x of [10, 39]) {
      if (y < 40) { draw(box(x + 10, y, 6, 2), Y); draw(box(x + 11, y, 3, 1), W); }
    }
    if (t % 16 < 8) { spark(22, 25, 3, W, Y); } else spark(55, 35, 3, W, Y);
    for (let k = 0; k < 4; k++) {
      const p = (t / 16 + k / 4) % 1, left = k % 2 === 0;
      const x = (left ? 8 - p * 2 : 65 + p * 2), yy = 62 - Math.sin(p * Math.PI) * (14 + k * 2);
      draw(ell(x, yy, .6 + 1.6 * (1 - p)), M1, K, 1);
      px(x - 1, yy - 1, M2);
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
return striped_leg_gaiters_16bit;
}
]);
