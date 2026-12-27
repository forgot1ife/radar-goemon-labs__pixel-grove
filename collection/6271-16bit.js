window.pixelBatch("6271-16bit",[
function(){
const lantern_paper_workshop_16bit = (() => {
  // 提灯職人の古い町家　12fps・48コマ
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

  const [K, W, RF1, RF2, RF3, WD1, WD2, WD3, PL, PL2, G1, G2, G3, R1, R2, R3, ST] = pal("251728 fffefd 7d88ac 565576 39385a c49570 8d5a3a 5a3430 f4e6c8 d8c49c fff2a0 ffcf6a ff9c32 ff8980 e83a40 a01c30 a9a4b8");
  const house = grab(() => {
    draw(box(12, 26, 49, 37), (x, y) => y < 31 ? PL2 : PL, K, 2);
    draw(box(12, 26, 4, 37), WD2, K, 1);
    draw(box(57, 26, 4, 37), WD2, K, 1);
    draw(box(23, 37, 27, 26), WD3, K, 1.5);
    draw(box(17, 46, 4, 10), G2, WD3, 1);
    draw(box(52, 46, 4, 10), G2, WD3, 1);
    draw(box(10, 62, 53, 5, 2), ST, K, 2);
    for (let x = 16; x < 60; x += 11) draw(box(x, 63, 1, 3), RF2);
    draw(poly(14, 9, 58, 9, 66, 23, 6, 23), (x, y) => (x + (y >> 2 & 1) * 0) % 6 < 2 ? RF3 : (y - 9) % 5 === 4 ? RF3 : x % 6 < 4 ? RF1 : RF2, K, 2);
    draw(box(15, 6, 43, 4, 1), RF2, K, 2);
    draw(cap(17, 7, 54, 7, .5), RF1);
    draw(box(8, 23, 57, 4, 1), WD2, K, 1.5);
    draw(box(9, 23, 55, 1), WD1);
  });
  function paint(t) {
    blit(house);
    const flick = (t % 12 < 3) ? G2 : G1;
    draw(box(25, 39, 23, 24), (x, y) => y > 55 ? G3 : (x - 36) ** 2 + (y - 52) ** 2 < 80 ? flick : G2);
    for (let x = 25; x <= 47; x += 4) draw(box(x, 39, 1, 24), WD2);
    for (let y = 39; y <= 60; y += 6) draw(box(25, y, 23, 1), WD2);
    draw(box(36, 39, 2, 24), WD3);
    [13, 25, 36, 48, 59].forEach((x0, k) => {
      const red = k % 2 === 0;
      const dx = Math.round(wave(t, 24, k * .9) * 2), x = x0 + dx;
      draw(cap(x0, 26, x, 30, .6), K);
      draw(ell(x, 37, 4.6, 6.6), (i, j) => {
        const d = i - x;
        if ((j - 30) % 3 === 0) return red ? R3 : PL2;
        return d < -2 ? (red ? R1 : W) : d > 2 ? (red ? R3 : G2) : red ? (Math.abs(j - 38) < 3 ? G3 : R2) : (Math.abs(j - 38) < 3 ? G1 : W);
      }, K, 1.5);
      draw(box(x - 3, 29, 7, 3), K);
      draw(box(x - 3, 43, 7, 3), K);
      draw(cap(x, 46, x + Math.round(dx * .5), 49, .6), red ? R2 : G3);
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
return lantern_paper_workshop_16bit;
},
function(){
const herbalist_bandolier_16bit = (() => {
  // 薬草師の斜め掛け革帯　12fps・32コマ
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

  const [K, W, L1, L2, L3, B1, B2, H1, H2, H3, H4, G1, G2, G3, G4, C1] = pal("251728 fffefd c88a54 9a5a34 643420 ffd86a c8902a b8c070 8a9448 5a6434 b88a4a d8ffe8 74e0a0 2faa6a 176a50 e8b878");
  function herb(x, y, dx, alt) {
    const c = alt ? [H4, C1, H3] : [H2, H1, H3];
    draw(cap(x, y, x + dx * .4, y + 5, .8), L3, K, 1);
    [[-6, 13, 0], [6, 13, 2], [-3, 16, 1], [3, 16, 0], [0, 18, 1]].forEach(([ox, oy, i]) => {
      draw(cap(x + dx * .4, y + 6, x + dx + ox, y + oy, 2.3), c[i], K, 1.5);
      draw(cap(x + dx * .4, y + 7, x + dx + ox, y + oy, .5), c[2]);
    });
    draw(box(x + Math.round(dx * .4) - 3, y + 5, 7, 3), B2, K, 1);
  }
  function vial(x, y, dx, t) {
    draw(cap(x, y, x + dx * .4, y + 4, 1.2), L3, K, 1);
    const cx = x + Math.round(dx);
    draw(box(cx - 2, y + 4, 6, 4, 1), C1, K, 1.5);
    draw(box(cx - 4, y + 8, 10, 13, 4), (i, j) => j < y + 12 ? G1 : i < cx - 2 ? G2 : i > cx + 2 ? G4 : G3, K, 2);
    draw(box(cx - 2, y + 12, 1, 6), W);
    px(cx + ((t >> 2) % 3), y + 18 - (t % 16) / 3, G1);
  }
  function paint(t) {
    draw(cap(13, 12, 59, 53, 5.5), L2, K, 2);
    draw(cap(13, 9, 60, 51, .7), L1);
    for (let k = 0; k < 14; k++) {
      const x = 13 + k * 3.4, y = 14.5 + k * 3.03;
      draw(cap(x, y, x + 1.4, y + 1.2, .5), C1);
    }
    draw(rot(box(14, 8, 12, 12, 2), .72, 20, 14), B2, K, 1.5);
    draw(rot(box(17, 11, 6, 6), .72, 20, 14), L3);
    draw(cap(17, 10, 23, 16, .6), B1);
    const s = k => wave(t, 16, k * 1.4) * 2;
    herb(21, 21, s(0), false);
    vial(33, 29, s(1), t);
    herb(43, 39, s(2), true);
    vial(55, 46, s(3) * .8, t + 8);
    if (t % 16 < 6) spark(36 + Math.round(s(1)), 40, t % 16 < 2 || t % 16 > 3 ? 2 : 3, W, G3);
    if (t % 16 >= 8 && t % 16 < 14) spark(56 + Math.round(s(3) * .8), 57, 2, W, G3);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return herbalist_bandolier_16bit;
},
function(){
const floating_lotus_bud_16bit = (() => {
  // 開く前の桃色蓮のつぼみ　12fps・48コマ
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
  const ease = (u, a, b) => { const q = Math.max(0, Math.min(1, (u - a) / (b - a))); return q * q * (3 - 2 * q); };

  const [K, W, L1, L2, L3, L4, P1, P2, P3, P4, Y1, Y2, WA, WA2] = pal("251728 fffefd 8ae07a 45b866 24884e 135a40 fff0f6 ffc4da ff86b4 d94a86 fff6a8 ffd23a bfe8ff 6fbcec");
  function pad(cx, cy, rx, ry, notch, dark) {
    const shape = cut(ell(cx, cy, rx, ry), poly(cx, cy, cx + Math.cos(notch - .28) * rx * 1.6, cy + Math.sin(notch - .28) * ry * 1.6, cx + Math.cos(notch + .28) * rx * 1.6, cy + Math.sin(notch + .28) * ry * 1.6));
    draw(shape, (x, y) => dark ? (y > cy + 1 ? L4 : L3) : (x - cx) / rx + (y - cy) / ry < -.55 ? L1 : (y - cy) / ry > .4 ? L3 : L2, K, 2);
    for (let k = 0; k < 7; k++) {
      const a = notch + .75 + k * .8;
      draw(cap(cx, cy, cx + Math.cos(a) * rx * .72, cy + Math.sin(a) * ry * .72, .5), dark ? L2 : L1);
    }
  }
  function petal(bx, by, tx, ty, wd, fill, hi) {
    const mx = (bx + tx) / 2, my = (by + ty) / 2, dx = tx - bx, dy = ty - by, n = Math.hypot(dx, dy);
    const nx = -dy / n * wd, ny = dx / n * wd;
    draw(poly(bx - 2, by, mx + nx - dx * .08, my + ny - dy * .08, mx + nx * .7 + dx * .25, my + ny * .7 + dy * .25, tx, ty,
      mx - nx * .7 + dx * .25, my - ny * .7 + dy * .25, mx - nx - dx * .08, my - ny - dy * .08, bx + 2, by), fill, K, 1.5);
    draw(cap(mx - nx * .35, my - ny * .35, bx + dx * .82, by + dy * .82, .6), hi);
  }
  function paint(t) {
    const o = ease(t, 8, 22) - ease(t, 32, 44);
    for (let k = 0; k < 2; k++) {
      const p = (t / 24 + k / 2) % 1;
      draw(cut(ell(36, 57, 24 + p * 7, 7 + p * 3), ell(36, 57, 22.6 + p * 7, 5.8 + p * 3)), p < .5 ? WA2 : WA);
    }
    pad(46, 46, 16, 8, .6, true);
    pad(25, 56, 18, 9, -.5, false);
    pad(50, 58, 15, 7.5, 3.7, false);
    draw(cap(37, 57, 34, 47, 1.6), L2, K, 1.5);
    draw(cap(34, 47, 36, 37, 1.6), L2, K, 1.5);
    petal(36, 38, 36 - o, 9, 9, P3, P2);
    petal(35, 39, 23 - o * 3, 18 + o * 2, 7, P3, P2);
    petal(37, 39, 49 + o * 3, 18 + o * 2, 7, P4, P3);
    petal(34, 40, 30 - o * 2, 14 + o, 7, P2, P1);
    petal(38, 40, 43 + o * 2, 15 + o, 7, P3, P2);
    petal(36, 41, 36, 18 + o * 2, 7.5, (x, y) => y < 24 ? P3 : y > 34 ? P1 : P2, W);
    if (o > .5) { draw(ell(33, 14, 1), Y2); draw(ell(39, 13, 1), Y1); }
    const g = .5 + .5 * wave(t, 24);
    for (const [x1, y1, x2, y2] of [[9, 11, 15, 17], [16, 7, 20, 13], [8, 21, 14, 23]]) {
      draw(cap(x1, y1, x2, y2, .7), g > .4 ? Y2 : Y1);
    }
    spark(58, 17, g > .7 ? 3 : 2, W, Y2);
    spark(13, 37, g < .3 ? 3 : 1, W, Y2);
    spark(59, 33, o > .7 ? 2 : 1, W, P3);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return floating_lotus_bud_16bit;
},
function(){
const weavers_wooden_shuttle_16bit = (() => {
  // 機織りの舟形シャトル　12fps・32コマ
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

  const [K, W, W1, W2, W3, W4, R1, R2, R3, M1, M2] = pal("251728 fffefd f7d595 e0a056 a8682e 6a3a20 ff8980 e83248 98183a dfe8f8 8893b6");
  const A = -.42, CO = Math.cos(A), SI = Math.sin(A);
  function paint(t) {
    const off = 5 * wave(t), cx = 36 + off * CO, cy = 37 + off * SI;
    let lx = cx - 2, ly = cy + 3;
    for (let k = 1; k <= 24; k++) {
      const q = k / 24;
      const x = cx - 2 + (10 - cx + 2) * q, y = cy + 3 + (59 - cy - 3) * q + Math.sin(q * 9 - t * Math.PI / 8) * 4 * q + Math.sin(q * Math.PI) * 8;
      draw(cap(lx, ly, x, y, 1), R2, R3, 1);
      lx = x; ly = y;
    }
    draw(ell(11, 59, 3.4), R2, K, 1.5);
    px(10, 58, R1);
    const at = (x, y) => [cx + x * CO - y * SI, cy + x * SI + y * CO];
    const path = list => poly(...list.flatMap(([x, y]) => at(x, y)));
    draw(path([[-27, 0], [-18, -7], [-8, -10], [8, -10], [18, -7], [27, 0], [18, 7], [8, 10], [-8, 10], [-18, 7]]),
      (x, y) => { const v = -(x - cx) * SI + (y - cy) * CO; return v < -6 ? W1 : v > 6 ? W3 : W2; }, K, 2);
    draw(path([[-13, -5], [13, -5], [15, 0], [13, 5], [-13, 5], [-15, 0]]), W4, K, 1.5);
    draw(path([[-10, -4], [9, -4], [9, 4], [-10, 4]]), (x, y) => {
      const u = (x - cx) * CO + (y - cy) * SI, v = -(x - cx) * SI + (y - cy) * CO;
      return ((Math.floor(u + v * .5 + (t >> 1)) % 4) + 4) % 4 === 0 ? R3 : v < -1.5 ? R1 : R2;
    }, K, 1);
    draw(path([[9, -1.5], [13, -1.5], [13, 1.5], [9, 1.5]]), M1, K, 1);
    draw(path([[-13, -1.5], [-10, -1.5], [-10, 1.5], [-13, 1.5]]), M1, K, 1);
    draw(path([[-27, 0], [-20, -5], [-20, 5]]), M2, K, 1);
    draw(path([[27, 0], [20, -5], [20, 5]]), M1, K, 1);
    draw(cap(...at(-16, -7.5), ...at(4, -8), .5), W);
    draw(cap(...at(-15, 7.5), ...at(12, 7.5), .5), W4);
    const dir = Math.cos(t / T * Math.PI * 2) > 0 ? -1 : 1;
    for (const v of [-6, 0, 6]) {
      const u = dir * (31 + (v ? 0 : 2));
      const p = at(u, v + 8 * dir * .4), q = at(u - dir * 5, v + 8 * dir * .4);
      if (p[0] > 7 && p[0] < 65) draw(cap(p[0], p[1], q[0], q[1], .6), M2);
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
return weavers_wooden_shuttle_16bit;
},
function(){
const mushroom_lantern_imp_16bit = (() => {
  // 光る傘の小鬼マッシュ　12fps・32コマ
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

  const [K, W, B1, B2, B3, B4, B5, G1, G2, G3, T1, T2, Y, P] = pal("251728 fffefd d8ffff 7ad8ff 3098f0 1c60c0 163c80 c4ee8a 8ccc58 588c40 b87c4a 7d4c34 ffe05a ff8aa0");
  function paint(t) {
    const q = (t % 16) / 16, dy = -Math.round(4 * Math.sin(q * Math.PI));
    const land = q < .1 || q > .9, s = land ? 1.05 : q > .3 && q < .7 ? .97 : 1;
    const y = v => v + dy + (land ? 1 : 0);
    const glow = wave(t, 16) > 0;
    draw(cut(ell(36, y(29), 29 * s, 21), ell(36, y(29), 27 * s, 19)), (i, j) => (i + j) & 1 && j < y(29) ? B2 : 0);
    draw(ell(28, y(61), 5, 3.6), T2, K, 2);
    draw(ell(44, y(61), 5, 3.6), T2, K, 2);
    draw(poly(28, y(47), 44, y(47), 48, y(59), 24, y(59)), (i, j) => i < 30 ? T1 : j > y(55) ? T2 : T1, K, 2);
    draw(box(27, y(53), 19, 3), T2);
    draw(box(34, y(52), 5, 5, 1), Y, K, 1);
    const wig = land ? 1 : -1;
    draw(cap(28, y(50), 19, y(52) + wig * 2, 2.6), G2, K, 1.5);
    draw(cap(44, y(50), 53, y(52) - wig * 2, 2.6), G2, K, 1.5);
    draw(poly(23, y(38), 11, y(36), 22, y(46)), G2, K, 1.5);
    draw(poly(49, y(38), 61, y(36), 50, y(46)), G3, K, 1.5);
    draw(ell(36, y(41), 15, 10.5), (i, j) => j < y(36) ? G3 : j > y(46) && i > 40 ? G3 : i < 30 && j > y(40) ? G1 : G2, K, 2);
    const blink = t % 32 === 21 || t % 32 === 22;
    for (const x of [29, 43]) {
      if (blink) draw(cap(x - 3, y(40), x + 3, y(40), .8), K);
      else {
        draw(ell(x, y(40), 4.4, 4.8), Y, K, 1.5);
        draw(ell(x + 1, y(41), 2.2, 2.8), K);
        px(x, y(39), W); px(x + 1, y(39), W);
      }
    }
    draw(cap(33, y(47), 36, y(48), .7), K);
    draw(cap(36, y(48), 39, y(47), .7), K);
    px(34, y(48), W);
    draw(ell(23, y(45), 2, 1.3), P);
    draw(ell(49, y(45), 2, 1.3), P);
    draw(ell(36, y(32), 27 * s, 5), (i, j) => (i % 4 === 0 ? B5 : B4), K, 2);
    draw(clip(ell(36, y(32), 28 * s, 20), box(0, y(32) - 21, 72, 21)), (i, j) => {
      const a = (i - 36) / (28 * s), b = (j - y(32)) / 20;
      return a * .6 + b > -.12 ? B4 : a + b < -.95 ? B2 : B3;
    }, K, 2);
    for (const [x, v, r] of [[22, 21, 4], [39, 17, 3.4], [51, 24, 3.8], [33, 26, 2], [14, 28, 1.8]]) {
      draw(ell(36 + (x - 36) * s, y(v), r, r * .8), glow ? B1 : B2);
    }
    draw(cap(24, y(14), 31, y(11), .8), W);
    for (let k = 0; k < 4; k++) {
      const p = (t / 32 + k / 4) % 1;
      spark([8, 64, 13, 61][k], 58 - p * 26, p < .25 || p > .75 ? 1 : 2, B1, B3);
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
return mushroom_lantern_imp_16bit;
},
function(){
const tea_master_whisking_16bit = (() => {
  // 抹茶を点てる茶人　12fps・48コマ // w3-s4
  const size = 72, pad = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size + pad * 2;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size + pad * 2, size + pad * 2);
  const data = new Uint32Array(frameData.data.buffer);
  const main = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let cur = main, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * size + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(h => hx("#" + h)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / (ry + 0.35);
      const s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const yy = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= yy && b[1] > yy) || (b[1] <= yy && a[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function part(ink, fn, thick = 1) {
    cur = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    cur = main;
    if (bx1 < 0) return;
    const x0 = Math.max(0, bx0 - thick), x1 = Math.min(size - 1, bx1 + thick);
    const y0 = Math.max(0, by0 - thick), y1 = Math.min(size - 1, by1 + thick);
    const at = (x, y) => x >= 0 && y >= 0 && x < size && y < size && top[y * size + x];
    if (ink) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (top[y * size + x]) continue;
      if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) ||
        (thick > 1 && (at(x - 2, y) || at(x + 2, y) || at(x, y - 2) || at(x, y + 2) ||
          at(x - 1, y - 1) || at(x + 1, y - 1) || at(x - 1, y + 1) || at(x + 1, y + 1)))) main[y * size + x] = ink;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * size + x;
      if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  function rim(c) {
    const add = [];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (main[i]) continue;
      if ((x > 0 && main[i - 1]) || (x < size - 1 && main[i + 1]) || (y > 0 && main[i - size]) || (y < size - 1 && main[i + size])) add.push(i);
    }
    for (const i of add) main[i] = c;
  }
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  const scene = (function () {
    const [K, skin, skinD, hair, hairL, robe, robeD, robeL, white, obi, bowl, bowlL, tea, teaL, foam, wood, woodD, pink] =
      pal("251728 ffd3ad dd9a78 45404f 736d80 5c7a5e 3c5446 82a27c fff8e8 b9903f 2b2531 5e5566 5fae2e 93d442 d6f57a e6bd72 a8763a f08a80");
    return function (t) {
      const s = Math.round(wav(t, 8) * 3);
      part(K, () => {
        poly([[24, 31], [48, 31], [58, 40], [61, 58], [11, 58], [14, 40]], robe);
        poly([[24, 31], [30, 31], [20, 58], [11, 58], [14, 40]], robeL);
        poly([[48, 31], [58, 40], [61, 58], [50, 58]], robeD);
      });
      poly([[29, 31], [36, 42], [43, 31], [40, 31], [36, 37], [32, 31]], white);
      line(36, 42, 30, 50, robeD);
      rect(23, 46, 27, 3, obi);
      part(K, () => { oval(36, 19, 13, 12, hair); oval(36, 7, 4, 3, hair); });
      part(K, () => {
        oval(36, 22, 11, 9, skin);
        poly([[25, 20], [28, 13], [36, 11], [44, 13], [47, 20], [40, 16], [34, 17]], hair);
      });
      line(30, 10, 34, 9, hairL, 2);
      path([[29, 22], [31, 23], [33, 22]], K);
      path([[39, 22], [41, 23], [43, 22]], K);
      rect(27, 25, 3, 2, pink); rect(43, 25, 3, 2, pink);
      path([[34, 27], [36, 28], [38, 27]], skinD);
      const hx0 = 38 + s;
      part(K, () => {
        poly([[20, 44], [56, 44], [53, 57], [47, 63], [27, 63], [22, 57]], bowl);
        oval(38, 44, 18, 5, bowl);
      });
      line(24, 50, 25, 55, bowlL, 2); line(27, 58, 31, 61, bowlL);
      oval(38, 44, 16, 3.5, tea);
      oval(38 - s, 45, 9, 2, teaL);
      const n = 4 + Math.floor(t / 4);
      for (let i = 0; i < Math.min(n, 14); i++) {
        const a = i * 2.4, r = 3 + (i * 7) % 11;
        const bx = 38 + Math.cos(a) * r, by = 43 + Math.sin(a) * r * 0.22 - (i % 3 === 0 ? 1 : 0);
        oval(bx, by, 1.6, 1, foam);
        px(bx - 1, by - 1, white);
      }
      part(K, () => {
        line(hx0 + 5, 30, hx0 + 1, 36, wood, 4);
        for (let i = -2; i <= 2; i++) line(hx0, 37, hx0 + i * 2 - s / 2, 43, i % 2 ? woodD : wood);
      });
      line(hx0 - 2, 37, hx0 + 2, 38, K);
      part(K, () => {
        poly([[52, 35], [60, 40], [58, 47], [hx0 + 10, 34]], robe);
        oval(hx0 + 7, 30, 4, 3.5, skin);
      });
      px(hx0 + 5, 31, skinD); px(hx0 + 7, 32, skinD);
      part(K, () => { oval(20, 49, 4, 4, skin); poly([[11, 50], [18, 46], [21, 53], [14, 57]], robeL); });
      px(21, 48, skinD); px(22, 50, skinD);
      for (let j = 0; j < 2; j++) {
        const q = ((t + j * 24) % 48) / 48, y = 40 - q * 18;
        if (q < 0.8) for (let k = 0; k < 4; k++) px(14 + j * 4 + Math.round(wav(k + t / 3, 8) * 2), y - k, white);
      }
      rim(K);
    };
  })();
  return function(frame = 0) {
    main.fill(0);
    scene(((frame % 48) + 48) % 48);
    for (let y = 0; y < size; y++) data.set(main.subarray(y * size, (y + 1) * size), (y + pad) * (size + pad * 2) + pad);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tea_master_whisking_16bit;
},
function(){
const qr_scan_frame_16bit = (() => {
  // 読み取り枠のスキャン線　12fps・36コマ // w3-s4
  const size = 72, pad = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size + pad * 2;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size + pad * 2, size + pad * 2);
  const data = new Uint32Array(frameData.data.buffer);
  const main = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let cur = main, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * size + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(h => hx("#" + h)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / (ry + 0.35);
      const s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function part(ink, fn, thick = 1) {
    cur = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    cur = main;
    if (bx1 < 0) return;
    const x0 = Math.max(0, bx0 - thick), x1 = Math.min(size - 1, bx1 + thick);
    const y0 = Math.max(0, by0 - thick), y1 = Math.min(size - 1, by1 + thick);
    const at = (x, y) => x >= 0 && y >= 0 && x < size && y < size && top[y * size + x];
    if (ink) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (top[y * size + x]) continue;
      if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) ||
        (thick > 1 && (at(x - 2, y) || at(x + 2, y) || at(x, y - 2) || at(x, y + 2) ||
          at(x - 1, y - 1) || at(x + 1, y - 1) || at(x - 1, y + 1) || at(x + 1, y + 1)))) main[y * size + x] = ink;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * size + x;
      if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  function spark(x, y, r, c, o) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    if (o) for (let i = -r - 1; i <= r + 1; i++) {
      const w = Math.abs(i) > r ? 0 : 1;
      px(x + i, y - w, o); px(x + i, y + w, o); px(x - w, y + i, o); px(x + w, y + i, o);
    }
    for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y + 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(q) { return q * q * (3 - 2 * q); }
  const scene = (function () {
    const [K, blue, blueL, blueD, cyan, cyanL, white, navy, navyL, lit] =
      pal("251728 1f6fe0 6fbcff 14469a 27e6f5 b8fbff ffffff 2f3566 59609c 1796b8");
    const cells = ["#######.#.###", "#.....#..##..", "#.###.#.#.#.#", "#.###.#...##.", "#.....#.##..#", "#######.#.#.#",
      "........##...", "#.##.##..#.##", ".#..#...##.#.", "#######..#..#", "#.....#.##.#.", "#.###.#..#.##", "#######.##..#"];
    return function (t) {
      const q = t < 18 ? ease(t / 18) : ease((36 - t) / 18);
      const y = Math.round(14 + q * 43), dir = t < 18 ? -1 : 1;
      part(K, () => {
        for (let j = 0; j < 13; j++) for (let i = 0; i < 13; i++) if (cells[j][i] === "#") {
          const yy = 17 + j * 3;
          const near = Math.abs(yy - y) < 5;
          rect(17 + i * 3, yy, 3, 3, near ? lit : (i + j) % 5 === 0 ? navyL : navy);
        }
      });
      for (let k = 3; k < 10; k++) {
        const ty = y + dir * k;
        for (let x = 12; x <= 60; x++) if ((x + ty) % (k < 6 ? 2 : 4) === 0) px(x, ty, k < 6 ? cyan : cyanL);
      }
      part(K, () => {
        rect(9, y - 1, 55, 3, cyan);
        rect(14, y, 45, 1, white);
        oval(9, y, 2, 2, cyanL); oval(63, y, 2, 2, cyanL);
      });
      for (const [cx, cy, sx, sy] of [[7, 7, 1, 1], [65, 7, -1, 1], [7, 65, 1, -1], [65, 65, -1, -1]]) {
        part(K, () => {
          const r = (w, h, dx, dy, c) => rect(sx > 0 ? cx + dx : cx - dx - w + 1, sy > 0 ? cy + dy : cy - dy - h + 1, w, h, c);
          r(17, 6, 0, 0, blue); r(6, 17, 0, 0, blue);
          r(15, 2, 1, 1, blueL); r(2, 15, 1, 1, blueL);
          r(12, 1, 5, 5, blueD); r(1, 12, 5, 5, blueD);
        });
      }
      const g1 = pulse(t, -1, 1, 3, 8) + pulse(t, 35, 37, 39, 44);
      const g2 = pulse(t, 16, 19, 21, 27);
      if (g1 > 0) { spark(10, 10, g1 * 4, white, blueD); spark(62, 10, g1 * 4, white, blueD); }
      if (g2 > 0) { spark(10, 62, g2 * 4, white, blueD); spark(62, 62, g2 * 4, white, blueD); }
    };
  })();
  return function(frame = 0) {
    main.fill(0);
    scene(((frame % 36) + 36) % 36);
    for (let y = 0; y < size; y++) data.set(main.subarray(y * size, (y + 1) * size), (y + pad) * (size + pad * 2) + pad);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return qr_scan_frame_16bit;
},
function(){
const pangolin_curl_ball_16bit = (() => {
  // 丸くなる鱗のセンザンコウ　12fps・60コマ // w3-s4
  const size = 72, pad = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size + pad * 2;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size + pad * 2, size + pad * 2);
  const data = new Uint32Array(frameData.data.buffer);
  const main = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let cur = main, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * size + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(h => hx("#" + h)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / (ry + 0.35);
      const s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const yy = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= yy && b[1] > yy) || (b[1] <= yy && a[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function bez(a, b, c, q) {
    const p = 1 - q;
    return [p * p * a[0] + 2 * p * q * b[0] + q * q * c[0], p * p * a[1] + 2 * p * q * b[1] + q * q * c[1]];
  }
  function part(ink, fn, thick = 1) {
    cur = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    cur = main;
    if (bx1 < 0) return;
    const x0 = Math.max(0, bx0 - thick), x1 = Math.min(size - 1, bx1 + thick);
    const y0 = Math.max(0, by0 - thick), y1 = Math.min(size - 1, by1 + thick);
    const at = (x, y) => x >= 0 && y >= 0 && x < size && y < size && top[y * size + x];
    if (ink) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (top[y * size + x]) continue;
      if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) ||
        (thick > 1 && (at(x - 2, y) || at(x + 2, y) || at(x, y - 2) || at(x, y + 2) ||
          at(x - 1, y - 1) || at(x + 1, y - 1) || at(x - 1, y + 1) || at(x + 1, y + 1)))) main[y * size + x] = ink;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * size + x;
      if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  function rim(c) {
    const add = [];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (main[i]) continue;
      if ((x > 0 && main[i - 1]) || (x < size - 1 && main[i + 1]) || (y > 0 && main[i - size]) || (y < size - 1 && main[i + size])) add.push(i);
    }
    for (const i of add) main[i] = c;
  }
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(q) { return q * q * (3 - 2 * q); }
  function lerp(a, b, q) { return a + (b - a) * q; }
  const scene = (function () {
    const [K, br, brL, brD, brH, face, faceD, white, pink, claw] =
      pal("251728 a5693a c9904f 74452b e8bd74 f0c9a0 cf9a78 ffffff e88888 fff0cc");
    return function (t) {
      const q = ease(pulse(t, 14, 25, 40, 51));
      const bob = q > 0.95 ? Math.round(wav(t, 8)) : 0;
      const cx = lerp(39, 37, q), cy = lerp(35, 36, q) - bob, rx = lerp(20, 23, q), ry = lerp(17, 22, q);
      const hxp = lerp(17, 34, q), hyp = lerp(40, 45, q);
      const head = () => {
        part(K, () => {
          oval(hxp, hyp, 10, 9, face);
          poly([[hxp - 7, hyp - 2], [hxp - 13, hyp + 6], [hxp - 10, hyp + 9], [hxp - 1, hyp + 8]], face);
          oval(hxp + 6, hyp - 8, 3, 4, brL);
        });
        part(K, () => { oval(hxp + 2, hyp - 5, 8, 5, br); oval(hxp, hyp - 6, 4, 2, brL); });
        px(hxp + 6, hyp - 8, pink);
        const blink = t > 55 && t < 58;
        if (blink) line(hxp - 4, hyp + 1, hxp, hyp + 1, K);
        else { rect(hxp - 4, hyp - 1, 4, 5, K); rect(hxp - 3, hyp, 2, 2, white); }
        rect(hxp - 13, hyp + 6, 3, 3, K);
        rect(hxp + 1, hyp + 4, 3, 2, pink);
        line(hxp - 8, hyp + 8, hxp - 4, hyp + 7, faceD);
      };
      if (q < 0.3) {
        part(K, () => { oval(30, 55, 5, 5, brD); oval(48, 55, 6, 6, brD); });
        for (let i = 0; i < 3; i++) { px(26 + i * 3, 61, claw); px(44 + i * 3, 62, claw); }
      }
      if (q >= 0.3) head();
      part(K, () => oval(cx, cy, rx, ry, br));
      for (let r = 0; r < 8; r++) for (let c = -1; c < 7; c++) {
        const sx = cx - rx + c * 8 + (r % 2) * 4 + 2, sy = cy - ry + r * 5 + 2;
        const u = (sx - cx) / rx, v = (sy - cy) / ry;
        if (u * u + v * v > 0.82) continue;
        const light = -u - v > 0.25, dark = u + v > 0.5;
        poly([[sx - 3, sy - 2], [sx + 3, sy - 2], [sx + 2, sy + 1], [sx, sy + 3], [sx - 2, sy + 1]], light ? brL : dark ? brD : br);
        path([[sx - 4, sy - 1], [sx - 3, sy + 1], [sx, sy + 4], [sx + 3, sy + 1], [sx + 4, sy - 1]], K);
        line(sx - 2, sy - 2, sx + 1, sy - 2, light ? brH : dark ? br : brL);
      }
      if (q < 0.3) head();
      const a = [56, 40], b = [68, 62], c = [lerp(44, 24, q), lerp(60, 46, q)];
      const bb = [lerp(68, 54, q), lerp(61, 72, q)];
      part(K, () => {
        for (let i = 0; i <= 20; i++) {
          const p = bez(a, bb, c, i / 20), r = 6.5 - i * 0.21;
          oval(p[0], p[1], r, r, br);
        }
      });
      for (let i = 1; i <= 8; i++) {
        const p = bez(a, bb, c, i / 9), r = 6 - i * 0.45;
        path([[p[0] - r + 1, p[1] - 2], [p[0], p[1] + r - 2], [p[0] + r - 1, p[1] - 2]], brD);
        line(p[0] - 1, p[1] - r + 1, p[0] + 1, p[1] - r + 1, brH);
      }
      rim(K);
    };
  })();
  return function(frame = 0) {
    main.fill(0);
    scene(((frame % 60) + 60) % 60);
    for (let y = 0; y < size; y++) data.set(main.subarray(y * size, (y + 1) * size), (y + pad) * (size + pad * 2) + pad);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pangolin_curl_ball_16bit;
},
function(){
const peach_tart_slice_16bit = (() => {
  // 瑞々しい白桃タルト　12fps・40コマ // w3-s4
  const size = 72, pad = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size + pad * 2;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size + pad * 2, size + pad * 2);
  const data = new Uint32Array(frameData.data.buffer);
  const main = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let cur = main, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * size + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(h => hx("#" + h)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / (ry + 0.35);
      const s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function rov(cx, cy, rx, ry, a, c) {
    const co = Math.cos(a), si = Math.sin(a), r = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * co + dy * si) / (rx + 0.3), v = (dy * co - dx * si) / (ry + 0.3);
      if (u * u + v * v <= 1) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const yy = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= yy && b[1] > yy) || (b[1] <= yy && a[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function bez(a, b, c, q) {
    const p = 1 - q;
    return [p * p * a[0] + 2 * p * q * b[0] + q * q * c[0], p * p * a[1] + 2 * p * q * b[1] + q * q * c[1]];
  }
  function part(ink, fn, thick = 1) {
    cur = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    cur = main;
    if (bx1 < 0) return;
    const x0 = Math.max(0, bx0 - thick), x1 = Math.min(size - 1, bx1 + thick);
    const y0 = Math.max(0, by0 - thick), y1 = Math.min(size - 1, by1 + thick);
    const at = (x, y) => x >= 0 && y >= 0 && x < size && y < size && top[y * size + x];
    if (ink) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (top[y * size + x]) continue;
      if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) ||
        (thick > 1 && (at(x - 2, y) || at(x + 2, y) || at(x, y - 2) || at(x, y + 2) ||
          at(x - 1, y - 1) || at(x + 1, y - 1) || at(x - 1, y + 1) || at(x + 1, y + 1)))) main[y * size + x] = ink;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * size + x;
      if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  function rim(c) {
    const add = [];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (main[i]) continue;
      if ((x > 0 && main[i - 1]) || (x < size - 1 && main[i + 1]) || (y > 0 && main[i - size]) || (y < size - 1 && main[i + size])) add.push(i);
    }
    for (const i of add) main[i] = c;
  }
  function spark(x, y, r, c, o) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    if (o) for (let i = -r - 1; i <= r + 1; i++) {
      const w = Math.abs(i) > r ? 0 : 1;
      px(x + i, y - w, o); px(x + i, y + w, o); px(x - w, y + i, o); px(x + w, y + i, o);
    }
    for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y + 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  const scene = (function () {
    const [K, crust, crustL, crustD, cream, creamD, glaze, peach, peachL, peachD, rose, white, leaf, leafD] =
      pal("251728 d6913c f4bd62 9d5a24 ffe9a8 edc468 ffcf6e ffb08c ffd9bd f77a68 e85a62 ffffff 6cc04a 33803a");
    return function (t) {
      const T = [7, 40], L = [40, 16], R = [65, 36], R2 = [65, 51], T2 = [7, 50];
      part(K, () => {
        poly([T, R, R2, [40, 61], T2], crust);
        poly([T, R, [65, 44], [7, 44]], cream);
        poly([[7, 43], [65, 42], [65, 45], [7, 45]], creamD);
      });
      poly([T, L, R], glaze);
      poly([[7, 49], [40, 60], [65, 49], R2, [40, 61], T2], crustD);
      line(7, 45, 40, 53, creamD); line(40, 53, 65, 45, creamD);
      for (let i = 0; i < 9; i++) { rect(13 + i * 6, 49 + Math.round(5 - Math.abs(i * 6 - 27) / 6), 1, 5, crustL); }
      line(7, 40, 40, 46, creamD); line(40, 46, 65, 36, creamD);
      part(K, () => {
        path([[40, 15], [53, 22], [66, 36]], crust, 6);
        path([[39, 13], [52, 20], [65, 33]], crustL, 3);
      });
      for (let i = 0; i < 7; i++) { const p = bez([39, 14], [58, 20], [66, 36], i / 6); oval(p[0], p[1], 2.5, 2.5, i % 2 ? crustL : crust); px(p[0] - 1, p[1] - 1, cream); }
      const slice = (x, y, a, len) => {
        part(K, () => {
          const co = Math.cos(a), si = Math.sin(a), out = [], inn = [];
          for (let i = 0; i <= 10; i++) {
            const u = -len + i * len / 5, k = 1 - (u / len) * (u / len);
            out.push([x + u * co + (6.5 * k) * si, y + u * si - (6.5 * k) * co]);
            inn.push([x + u * co + (1 * k) * si, y + u * si - (1 * k) * co]);
          }
          poly(out.concat(inn.reverse()), peach);
          path(out, peachD, 2);
          path(inn, peachL, 2);
        });
        line(x + Math.sin(a) * 3.5 - Math.cos(a) * 3, y - Math.cos(a) * 3.5 - Math.sin(a) * 3, x + Math.sin(a) * 3.5 + Math.cos(a) * 2, y - Math.cos(a) * 3.5 + Math.sin(a) * 2, white);
      };
      slice(41, 27, -0.15, 9);
      slice(51, 34, 0.75, 9);
      slice(31, 33, -0.6, 9);
      slice(43, 41, 0.15, 10);
      slice(21, 41, -0.25, 9);
      part(K, () => { rov(48, 24, 5, 2.5, -0.6, leaf); rov(55, 27, 5, 2.5, 0.5, leaf); });
      line(45, 26, 51, 22, leafD); line(51, 25, 58, 29, leafD);
      part(K, () => oval(50, 28, 2.5, 2.5, rose));
      px(49, 27, white);
      const g = ((t + 4) % 40) / 24;
      if (g < 1) {
        const gx = 14 + g * 46, gy = 40 - Math.sin(g * Math.PI) * 13;
        spark(gx, gy, 1 + Math.sin(g * Math.PI) * 4, white, peachD);
      }
      const g2 = pulse(t, 26, 30, 32, 38);
      spark(36, 30, g2 * 4, white, crust);
      rim(K);
    };
  })();
  return function(frame = 0) {
    main.fill(0);
    scene(((frame % 40) + 40) % 40);
    for (let y = 0; y < size; y++) data.set(main.subarray(y * size, (y + 1) * size), (y + pad) * (size + pad * 2) + pad);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return peach_tart_slice_16bit;
},
function(){
const spinal_disc_16bit = (() => {
  // 背骨のクッション軟骨　12fps・36コマ // w3-s4
  const size = 72, pad = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size + pad * 2;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size + pad * 2, size + pad * 2);
  const data = new Uint32Array(frameData.data.buffer);
  const main = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let cur = main, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * size + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(h => hx("#" + h)); }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / (ry + 0.35);
      const s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function rov(cx, cy, rx, ry, a, c) {
    const co = Math.cos(a), si = Math.sin(a), r = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * co + dy * si) / (rx + 0.3), v = (dy * co - dx * si) / (ry + 0.3);
      if (u * u + v * v <= 1) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const yy = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= yy && b[1] > yy) || (b[1] <= yy && a[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function part(ink, fn, thick = 1) {
    cur = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    cur = main;
    if (bx1 < 0) return;
    const x0 = Math.max(0, bx0 - thick), x1 = Math.min(size - 1, bx1 + thick);
    const y0 = Math.max(0, by0 - thick), y1 = Math.min(size - 1, by1 + thick);
    const at = (x, y) => x >= 0 && y >= 0 && x < size && y < size && top[y * size + x];
    if (ink) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (top[y * size + x]) continue;
      if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) ||
        (thick > 1 && (at(x - 2, y) || at(x + 2, y) || at(x, y - 2) || at(x, y + 2) ||
          at(x - 1, y - 1) || at(x + 1, y - 1) || at(x - 1, y + 1) || at(x + 1, y + 1)))) main[y * size + x] = ink;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * size + x;
      if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  function rim(c) {
    const add = [];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (main[i]) continue;
      if ((x > 0 && main[i - 1]) || (x < size - 1 && main[i + 1]) || (y > 0 && main[i - size]) || (y < size - 1 && main[i + size])) add.push(i);
    }
    for (const i of add) main[i] = c;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  const scene = (function () {
    const [K, bone, boneL, boneD, pore, disc, discL, discD, core, white, nerve, nerveD] =
      pal("251728 efe2c4 fffaea c7ab82 b3906a 5cc8f0 b4ecff 2487c4 d9f7ff ffffff ffd45c d8982c");
    return function (t) {
      const s = [0, 1, 2, 4, 5, 6, 6, 5, 3, 0, -2, -3, -2, -1, 1, 1, 0, 0][Math.floor(t / 2)];
      const vert = (y, seed) => {
        part(K, () => {
          poly([[41, y + 6], [58, y + 3], [65, y + 8], [63, y + 13], [56, y + 12], [42, y + 15]], bone);
          poly([[13, y], [47, y], [49, y + 3], [44, y + 7], [44, y + 12], [49, y + 17], [47, y + 19], [13, y + 19], [11, y + 17], [16, y + 12], [16, y + 7], [11, y + 3]], bone);
        });
        poly([[13, y], [47, y], [49, y + 3], [11, y + 3]], boneL);
        poly([[11, y + 17], [49, y + 17], [47, y + 19], [13, y + 19]], boneD);
        line(42, y + 5, 42, y + 15, boneD, 2);
        line(48, y + 14, 58, y + 11, boneD);
        line(46, y + 6, 61, y + 6, boneL, 2);
        line(18, y + 5, 18, y + 13, boneL, 2);
        for (let i = 0; i < 16; i++) {
          const x = 21 + Math.floor(hash(i, seed) * 19), yy = y + 5 + Math.floor(hash(seed, i) * 10);
          px(x, yy, pore); if (i % 3 === 0) px(x + 1, yy, pore);
          px(x, yy + 1, boneL);
        }
      };
      const top = 7 + s;
      path([[52, 6], [54, 24], [50, 36], [55, 48], [52, 66]], nerveD, 4);
      path([[52, 6], [54, 24], [50, 36], [55, 48], [52, 66]], nerve, 2);
      vert(45, 3);
      const dh = 46 - (top + 19), mid = top + 19 + dh / 2 - 0.5, w = 19 + (14 - dh) * 0.7;
      part(K, () => rov(30, mid, w, dh / 2, 0, disc));
      oval(30, mid + dh / 4, w - 3, dh / 5, discD);
      oval(30, mid - 1, w - 5, dh / 4, disc);
      oval(30, mid, 8, Math.max(1, dh / 4), core);
      line(30 - w + 5, mid - dh / 4, 30 - w / 3, mid - dh / 2 + 1, discL, 2);
      px(30 - w + 4, mid, white); px(33, mid - 1, white);
      vert(top, 9);
      const m = pulse(t, 6, 10, 13, 18);
      if (m > 0.3) {
        const o = Math.round(m * 3);
        line(8 - o, mid - 3, 5 - o, mid - 6, discD, 2); line(8 - o, mid, 4 - o, mid, discD, 2); line(8 - o, mid + 3, 5 - o, mid + 6, discD, 2);
      }
      rim(K);
    };
  })();
  return function(frame = 0) {
    main.fill(0);
    scene(((frame % 36) + 36) % 36);
    for (let y = 0; y < size; y++) data.set(main.subarray(y * size, (y + 1) * size), (y + pad) * (size + pad * 2) + pad);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return spinal_disc_16bit;
}
]);
