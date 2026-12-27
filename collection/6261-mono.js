window.pixelBatch("6261-mono",[
function(){
const kinako_soy_latte_mono = (() => {
  // きな粉黒蜜豆乳ラテ　12fps・32コマ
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
  function curve(n, fn) {
    const p = [];
    for (let i = 0; i <= n; i++) p.push(...fn(i / n));
    return p;
  }

  function paint(t) {
    draw(ell(72, 133, 56, 10), (x, y) => (y + Math.round(Math.sin(x / 11) * 2)) % 4 === 0 ? K : W, K, 3);
    draw(ell(72, 130, 46, 5), tone(.55));
    draw(cut(ell(113, 93, 27, 25), ell(110, 93, 17, 16)), W, K, 3);
    line(curve(8, q => [112 + Math.cos(q * 2.6 - 1.3) * 22, 93 + Math.sin(q * 2.6 - 1.3) * 20]), .6, K);
    const cup = join(poly(32, 62, 112, 62, 105, 116, 39, 116), box(39, 98, 67, 32, 18));
    draw(cup, (x, y) => {
      const q = y - 86 - Math.sin(x / 11 + t * Math.PI / 16) * 7 - (x - 72) * .25;
      if (Math.abs(q) < 4) return K;
      if (Math.abs(q) < 7) return dith(.5, x, y);
      if (Math.abs(q - 24) < 3) return dith(.75, x, y);
      return x > 96 ? dith(.34, x, y) : hash(x, y) < .025 ? K : W;
    }, K, 3);
    line([40, 70, 45, 114], 2.2, W);
    line([50, 122, 62, 125], 1.2, W);
    draw(ell(72, 62, 41, 13), W, K, 3);
    draw(ring(72, 63, 35, 9, 1), K);
    draw(ell(68, 59, 23, 8.5), (x, y) => hash(x, y) < .34 ? K : dith(.12, x, y), K, 1.5);
    line(curve(42, q => [72 + Math.cos(q * 14) * (32 - q * 26), 63 + Math.sin(q * 14) * (8.5 - q * 7)]), .9, K);
    draw(join(cap(101, 63, 101, 78, 2.6), ell(101, 80, 4)), K, W, 1);
    px(99, 78, W); px(99, 79, W);
    [52, 75, 98].forEach((x, k) => {
      const p = (t / 32 + k / 3) % 1;
      const pts = curve(9, q => [x + Math.sin(q * 6.5 + p * 6.3) * 5, Math.max(15, 50 - p * 14 - q * 24)]);
      draw(tube(pts, 2.6), W, K, 1.5);
    });
    const g = t % 16;
    if (g < 8) spark(90, 90, g < 2 || g > 5 ? 4 : 7, W, K);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kinako_soy_latte_mono;
},
function(){
const plush_octopus_flip_mono = (() => {
  // 裏返るタコのぬいぐるみ　12fps・48コマ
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

  function paint(t) {
    let s = 1;
    const blue = t >= 22 && t < 44;
    if (t >= 18 && t < 26) s = Math.abs(Math.cos((t - 18) / 8 * Math.PI));
    if (t >= 40) s = Math.abs(Math.cos((t - 40) / 8 * Math.PI));
    s = Math.max(.14, s);
    const sway = s > .9 ? Math.round(wave(t, 16) * 3) : 0, hop = -Math.round((1 - s) * 11);
    const X = x => 78 + (x - 78) * s + sway;
    const skin = blue ? (x, y) => (x + y) % 4 === 0 || (x - y + 400) % 4 === 0 ? K : W : (x, y) => hash(x, y) < .02 ? K : W;
    [-38, 38, -23, 23, -8, 8].forEach((o, i) => {
      const dir = o < 0 ? -1 : 1, ex = 78 + o * 1.17, ey = 119 + (i > 3 ? 5 : 0) + hop;
      const pts = curve(5, q => [X(78 + o * .75 + (ex - 78 - o * .75) * q) + dir * Math.sin(q * 3.1) * 3 * s, 88 + hop + (ey - 88 - hop) * q]);
      draw(tube(pts, Math.max(2.5, 9 * s)), skin, K, 2.5);
      draw(ell(X(ex + dir * 7), ey + 1, Math.max(2, 7 * s), 7), skin, K, 2.5);
      for (let k = 2; k < 5; k++) draw(ring(pts[k * 2], pts[k * 2 + 1], Math.max(1, 2.6 * s), 2.6, 1.2), K);
    });
    const hx = X(78), hy = 62 + hop;
    draw(ell(hx, hy, 47 * s, 41), (x, y) => {
      const a = (x - hx) / (47 * s), b = (y - hy) / 41, v = a * .55 + b;
      if (blue) return v > .5 ? dith(.92, x, y) : a + b < -.8 ? dith(.3, x, y) : dith(.62, x, y);
      return v > .75 ? dith(.45, x, y) : v > .45 ? dith(.2, x, y) : W;
    }, K, 3);
    if (s <= .5) return;
    for (let y = 24; y < 44; y += 6) line([hx, y + hop, hx, y + 3 + hop], .8, blue ? W : K);
    draw(ell(X(54), 40 + hop, 8 * s, 4.5), W);
    for (const [x, dir] of [[61, 1], [95, -1]]) {
      draw(ell(X(x), 69 + hop, 9 * s, blue ? 7 : 10), W, K, 2);
      draw(ell(X(x), 70 + hop + (blue ? 1 : 0), 6 * s, blue ? 5 : 7.5), K);
      draw(ell(X(x - 2), 67 + hop + (blue ? 1 : 0), 2.2 * s, 2.4), W);
      if (blue) {
        draw(poly(X(x - 12), 57 + hop - dir * 3, X(x + 12), 57 + hop + dir * 5, X(x + 12), 65 + hop + dir * 4, X(x - 12), 65 + hop - dir * 2), dith(.62, 0, 0), undefined);
        draw(cap(X(x - 11), 61 + hop - dir * 4, X(x + 11), 61 + hop + dir * 4, 2.6), K, W, 1);
      }
    }
    if (blue) {
      draw(tube([X(68), 91 + hop, X(73), 85 + hop, X(83), 85 + hop, X(88), 91 + hop], 2), K, W, 1.5);
      draw(join(ell(X(113), 45 + hop, 4.5, 4.5), poly(X(109), 44 + hop, X(113), 33 + hop, X(117), 44 + hop)), W, K, 2);
    } else {
      draw(clip(ell(X(78), 82 + hop, 12 * s, 11), box(40, 83 + hop, 76, 16)), K, W, 1);
      draw(ell(X(78), 90 + hop, 6 * s, 3), tone(.4));
      for (const x of [48, 108]) for (let k = -1; k < 2; k++) line([X(x + k * 5), 86 + hop, X(x + k * 5 - 3), 80 + hop], .7, K);
    }
    if (t >= 22 && t < 28) { spark(20, 34, 7, W, K); spark(137, 27, 5, W, K); }
    if (t >= 44) { spark(20, 34, 5, W, K); spark(137, 27, 7, W, K); }
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plush_octopus_flip_mono;
},
function(){
const oriental_kendama_trick_mono = (() => {
  // 競技けん玉の大皿技　12fps・40コマ
  const canvas = document.createElement("canvas");
  const S = 156, T = 40;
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
  const K = col("#10101a");
  const W = col("#fffffb");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (d, x, y) => d * 16 > BAYER[(y & 3) * 4 + (x & 3)] + .5 ? K : W;
  const tone = d => (x, y) => dith(d, x, y);
  const ring = (cx, cy, rx, ry, th = 2) => cut(ell(cx, cy, rx, ry), ell(cx, cy, rx - th, ry - th));
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }
  function curve(n, fn) {
    const p = [];
    for (let i = 0; i <= n; i++) p.push(...fn(i / n));
    return p;
  }

  const grain = base => (x, y) => (y * 2 + Math.round(Math.sin(x / 8) * 3)) % 9 === 0 ? K : y > base ? dith(.35, x, y) : W;
  const ken = grab(() => {
    draw(poly(14, 112, 40, 106, 40, 119), grain(115), K, 3);
    draw(box(38, 105, 72, 16, 4), grain(115), K, 3);
    draw(poly(105, 101, 124, 92, 124, 134, 105, 123), grain(122), K, 3);
    draw(ell(124, 113, 5, 21), tone(.5), K, 2.5);
    draw(poly(50, 119, 80, 119, 87, 141, 43, 141), (x, y) => x > 74 ? dith(.5, x, y) : grain(136)(x, y), K, 3);
    draw(poly(38, 80, 92, 80, 80, 95, 78, 108, 54, 108, 50, 95), (x, y) => x > 75 ? dith(.45, x, y) : grain(104)(x, y), K, 3);
    draw(ell(65, 80, 27, 4), tone(.6), K, 2);
    draw(box(53, 98, 26, 7), tone(.9), K, 1);
    line([56, 101, 76, 101], .5, W);
    line([46, 137, 84, 137], .6, K);
  });
  const bez = (a, c, b, q) => (1 - q) * (1 - q) * a + 2 * (1 - q) * q * c + q * q * b;
  function paint(t) {
    let x = 65, y = 60;
    if (t >= 14 && t < 20) { const q = ease(t, 13, 20); x = bez(65, 130, 117, q); y = bez(60, 45, 112, q); }
    else if (t >= 20 && t < 28) { x = 117 - Math.round(Math.sin((t - 20) / 8 * Math.PI * 2) * 4); y = 112; }
    else if (t >= 28) { const q = ease(t, 28, 40); x = bez(117, 128, 65, q); y = bez(112, 7, 60, q); }
    x = Math.round(x); y = Math.round(y);
    blit(ken, 0, t < 2 ? 2 : 0);
    const low = t >= 14, hx = low ? x : x + 15, hy = low ? y - 20 : y + 11;
    const rope = curve(14, q => [bez(82, (82 + hx) / 2 + (low ? 0 : 34), hx, q), bez(112, (112 + hy) / 2 + (low ? (y > 90 ? 8 : 24) : 24), hy, q)]);
    line(rope, 1.6, W);
    line(rope, .6, K);
    draw(ell(x, y, 21), (i, j) => {
      const a = (i - x) / 21, b = (j - y) / 21;
      return dith(a * .6 + b > .45 ? .95 : a + b < -.6 ? .45 : .78, i, j);
    }, K, 3);
    draw(ring(x, y, 17, 17, 1.6), (i, j) => i > x && j > y ? W : buf[j * S + i]);
    draw(ell(x - 8, y - 9, 5.5, 4), W);
    px(x - 12, y - 2, W); px(x - 11, y - 2, W);
    draw(ell(x + 1, y + (low ? -15 : 5), 3.6), K, W, 1.5);
    if (t < 12) {
      const r = t < 3 ? 7 : t < 7 ? 12 : t < 10 ? 7 : 3;
      spark(27, 37, r, W, K);
      spark(108, 31, Math.max(2, r - 3), W, K);
      spark(104, 68, Math.max(2, r - 5), W, K);
      if (t < 5) { line([20, 66, 32, 70], 1.4, K); line([97, 51, 108, 46], 1.4, K); line([23, 85, 33, 84], 1.4, K); }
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
return oriental_kendama_trick_mono;
},
function(){
const felt_garland_balls_mono = (() => {
  // 羊毛フェルト玉の飾り　12fps・32コマ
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
  const K = col("#10101a");
  const W = col("#fffffb");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (d, x, y) => d * 16 > BAYER[(y & 3) * 4 + (x & 3)] + .5 ? K : W;
  const ring = (cx, cy, rx, ry, th = 2) => cut(ell(cx, cy, rx, ry), ell(cx, cy, rx - th, ry - th));
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  const FUZZ = [
    d => (x, y) => hash(x, y) < .05 + d * .3 ? K : W,
    d => (x, y) => (x + y) % 6 < 2 || d > .6 ? dith(.55 + d * .3, x, y) : W,
    d => (x, y) => dith(.6 + d * .35, x, y),
    d => (x, y) => x % 5 < 2 && y % 5 < 2 || d > .6 ? K : dith(d * .5, x, y),
    d => (x, y) => (y + Math.round(Math.sin(x / 2) * 1.5)) % 5 === 0 || d > .7 ? K : W,
    d => (x, y) => d < .25 ? W : dith(.3 + d * .5, x, y)
  ];
  function ball(x, y, c, seed) {
    const shape = [x - 18, y - 18, x + 18, y + 18, (i, j) => {
      const q = Math.atan2(j - y, i - x);
      return Math.hypot(i - x, j - y) <= 15.6 + (hash(Math.floor(q * 9) + 40, seed) - .5) * 3;
    }];
    const light = FUZZ[c](0), shade = FUZZ[c](.8);
    draw(shape, (i, j) => ((i - x) * .7 + (j - y) > 9 + hash(i, j) * 4 ? shade : light)(i, j), K, 2.5);
    draw(ell(x - 6, y - 7, 3.5, 3), W);
    for (let k = 0; k < 6; k++) {
      const a = k * 1.05 + seed, r = 16;
      line([x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a + .2) * (r + 3.5), y + Math.sin(a + .2) * (r + 3.5)], .5, K);
    }
  }
  function paint(t) {
    line([42, 22, 78, 11, 114, 22], 1.6, K);
    draw(ring(78, 11, 5, 5, 2), K);
    draw(box(15, 21, 127, 12, 5), (x, y) => y > 28 ? dith(.6, x, y) : (x + Math.round(Math.sin(y) * 3)) % 17 < 8 && y === 25 ? K : W, K, 3);
    const cols = [[38, [50, 82, 113], [0, 2, 4]], [78, [58, 92, 124], [3, 5, 1]], [118, [50, 82, 113], [4, 0, 3]]];
    cols.forEach(([x0, ys, cs], k) => {
      const pts = ys.map((y, j) => [x0 + Math.round(5.5 * wave(t, T, k * .9 - j * .9) * (j + 1) / 3), y]);
      let lx = x0, ly = 32;
      for (const [x, y] of pts) {
        line([lx, ly, x, y], 1.8, K);
        for (let d = .2; d < 1; d += .15) px(lx + (x - lx) * d, ly + (y - ly) * d, W);
        lx = x; ly = y;
      }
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
return felt_garland_balls_mono;
},
function(){
const steel_tongue_drum_mono = (() => {
  // 切り込み舌のタンドラム　12fps・32コマ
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
  const K = col("#10101a");
  const W = col("#fffffb");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (d, x, y) => d * 16 > BAYER[(y & 3) * 4 + (x & 3)] + .5 ? K : W;
  const tone = d => (x, y) => dith(d, x, y);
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

  const drum = grab(() => {
    for (const x of [32, 98]) draw(box(x, 131, 18, 11, 3), tone(.5), K, 2.5);
    draw(join(ell(74, 112, 59, 28), box(15, 84, 119, 29)), (x, y) => dith(x < 30 ? .45 : x > 110 ? .97 : .7 + (x - 30) / 400, x, y), K, 3);
    line([24, 108, 25, 122], 2, W);
    line(curve(20, q => [74 - Math.cos(q * Math.PI) * 58, 108 + Math.sin(q * Math.PI) * 28]), 1, W);
    draw(ell(74, 84, 59, 31), (x, y) => dith((x - 74) + (y - 84) * 2 < -50 ? .15 : .42, x, y), K, 3);
    draw(ring(74, 84, 53, 27, 1.4), K);
    for (let k = 0; k < 7; k++) {
      const a = k * Math.PI * 2 / 7 - .45, c = Math.cos(a), s = Math.sin(a) * .55;
      const x0 = 74 + c * 18, y0 = 84 + s * 18, x1 = 74 + c * 41, y1 = 84 + s * 41;
      draw(cap(x0, y0, x1, y1, 7), k === 0 ? W : tone(.18), K, 2);
      line([x0 + c * 5, y0 + s * 5 - 2, x1 - c * 2, y1 - s * 2 - 2], .7, W);
    }
    draw(ell(74, 84, 9, 5), W, K, 2);
    draw(ell(74, 84, 3, 2), K);
  });
  function paint(t) {
    blit(drum);
    const hx = 104, hy = 70;
    for (let k = 0; k < 2; k++) {
      const p = (t - k * 6) / 18;
      if (p >= 0 && p < 1) {
        const rx = 11 + p * 32, ry = rx * .55;
        draw(ring(hx, hy, rx + 2, ry + 1.6, 6), K);
        draw(ring(hx, hy, rx, ry, 2.4), p < .6 ? W : (x, y) => (x + y) % 4 < 2 ? W : K);
      }
    }
    const lift = t < 24 ? 16 * ease(t, 0, 7) : 16 * (1 - ease(t, 25, 32));
    const bx = hx, by = hy - 9 - lift;
    draw(cap(bx + 5, by - 4, bx + 28, by - 25, 3.4), (x, y) => (x + y) % 7 === 0 ? K : W, K, 2.5);
    draw(ell(bx, by, 11), orb(bx, by, 11, 11, 1), K, 3);
    draw(ell(bx - 4, by - 4, 2.6), W);
    if (t < 4) { spark(73, 38, 8 - t * 2, W, K); spark(136, 100, 5, W, K); }
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return steel_tongue_drum_mono;
},
function(){
const beeswax_honeycomb_block_mono = (() => {
  // 六角模様の蜜蝋板　12fps・32コマ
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
  const K = col("#10101a");
  const W = col("#fffffb");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (d, x, y) => d * 16 > BAYER[(y & 3) * 4 + (x & 3)] + .5 ? K : W;
  const tone = d => (x, y) => dith(d, x, y);
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  function comb(x, y) {
    const u = x - (y - 78) * .1, v = y + (x - 78) * .1;
    let d1 = 999, d2 = 999, dx = 0, dy = 0;
    const j0 = Math.floor(v / 19);
    for (let j = j0 - 1; j <= j0 + 2; j++) {
      const i0 = Math.floor(u / 22);
      for (let i = i0 - 1; i <= i0 + 2; i++) {
        const cx = i * 22 + (j & 1) * 11, cy = j * 19, d = Math.hypot(u - cx, v - cy);
        if (d < d1) { d2 = d1; d1 = d; dx = u - cx; dy = v - cy; } else if (d < d2) d2 = d;
      }
    }
    const e = d2 - d1;
    if (e < 3.4) return e < 1.4 ? K : W;
    if (e < 5.4) return K;
    const q = dx + dy;
    return dith(q < -5 ? .72 : q < 1 ? .38 : q < 7 ? .14 : 0, x, y);
  }
  const sheet = grab(() => {
    draw(poly(40, 33, 142, 46, 127, 126, 30, 113), (x, y) => (x - y + 400) % 5 < 2 ? K : W, K, 3);
    draw(poly(19, 58, 119, 43, 135, 134, 36, 147), tone(.82), K, 3);
    draw(poly(19, 49, 119, 34, 135, 125, 36, 138), comb, K, 3);
    line([23, 52, 117, 38], 1, W);
    line([39, 141, 131, 129], .6, W);
  });
  function paint(t) {
    blit(sheet, 0, -3);
    for (let k = 0; k < 6; k++) {
      const p = (t / 32 + k / 6) % 1;
      const x = 24 + k * 21 + Math.sin(p * 6.3 + k) * 6, y = 70 - p * 50;
      const r = p < .2 || p > .8 ? 2 : 3.6;
      draw(ell(x, y, r), W, K, 2);
      if (k % 2 === 0 && r > 3) spark(x, y, 8, W, K);
    }
    const g = (t % 32) * 6 - 30;
    draw(clip(poly(19, 46, 119, 31, 135, 122, 36, 135), poly(g + 18, 25, g + 24, 25, g - 14, 145, g - 20, 145)), (x, y) => (x + y) % 3 ? W : buf[y * S + x]);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return beeswax_honeycomb_block_mono;
},
function(){
const glass_oil_cruet_mono = (() => {
  // 注ぎ口付きオイル瓶　12fps・40コマ
  const canvas = document.createElement("canvas");
  const S = 156, T = 40;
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
  const stip = d => (x, y) => hash(x, y) < d ? K : W;
  const ring = (cx, cy, rx, ry, th = 2) => cut(ell(cx, cy, rx, ry), ell(cx, cy, rx - th, ry - th));
  function tube(p, r) {
    const list = [];
    for (let i = 0; i + 3 < p.length; i += 2) list.push(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r));
    return join(...list);
  }
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  const bodyShape = join(box(39, 72, 54, 68, 15), poly(39, 86, 55, 63, 77, 63, 93, 86), box(56, 36, 20, 33));
  const inner = join(box(45, 78, 42, 56, 10), poly(45, 86, 60, 70, 72, 70, 87, 86), box(62, 44, 8, 30));
  function paint(t) {
    const u = (t + 20) % 40;
    const a = .2 * (ease(u, 11, 18) - ease(u, 31, 38));
    const co = Math.cos(a), si = Math.sin(a);
    const tip = (x, y) => [65 + (x - 65) * co - (y - 134) * si, 134 + (x - 65) * si + (y - 134) * co];
    const R = s => rot(s, a, 65, 134);
    draw(R(bodyShape), W, K, 3);
    draw(clip(R(inner), box(10, 88, 136, 60)), (x, y) => y < 92 ? K : y < 95 ? W : dith(x > 83 || y > 126 ? .8 : x < 55 ? .2 : .46, x, y));
    for (const [x, y, r] of [[60, 108, 3], [73, 118, 2], [68, 101, 1.6]]) draw(ring(x, y, r, r, 1.2), W);
    draw(R(box(46, 82, 4, 46, 2)), W);
    draw(R(box(53, 86, 1, 24)), K);
    draw(R(box(80, 100, 2, 28)), W);
    draw(R(box(60, 42, 2, 28)), K);
    draw(R(box(51, 31, 30, 9, 3)), tone(.55), K, 2.5);
    draw(R(box(54, 33, 24, 2)), W);
    draw(R(tube([63, 27, 74, 27, 88, 20, 110, 25], 3.6)), (x, y) => (x + y) % 6 < 2 ? K : W, K, 2.5);
    draw(R(ell(61, 23, 7, 5.5)), stip(.3), K, 2.5);
    const [tx, ty] = tip(112, 27);
    if (u >= 17 && u < 32) {
      const d = u - 17, y = ty + 4 + d * d * .42 + d * .8;
      if (d < 4) line([tx, ty, tx, ty + d * 2.2], 1.6, K);
      if (y < 130) {
        draw(join(ell(tx, y + 7, 5.6), poly(tx - 5.4, y + 5, tx, y - 6, tx + 5.4, y + 5)), tone(.4), K, 2);
        draw(ell(tx - 2, y + 6, 1.6, 2.2), W);
      } else {
        spark(tx, 137, u & 1 ? 4 : 7, W, K);
        line([tx - 14, 141, tx - 8, 140], 1, K); line([tx + 8, 140, tx + 14, 141], 1, K);
      }
    }
    line([22, 143, 126, 143], 1, K);
    if (t % 20 < 10) spark(103, 89, t % 20 < 3 || t % 20 > 6 ? 4 : 7, W, K);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glass_oil_cruet_mono;
},
function(){
const shadow_smoke_dash_mono = (() => {
  // 黒煙の瞬間移動残像　12fps・36コマ
  const canvas = document.createElement("canvas");
  const S = 156, T = 36;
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
  const K = col("#10101a");
  const W = col("#fffffb");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (d, x, y) => d * 16 > BAYER[(y & 3) * 4 + (x & 3)] + .5 ? K : W;
  const tone = d => (x, y) => dith(d, x, y);
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }
  function curve(n, fn) {
    const p = [];
    for (let i = 0; i <= n; i++) p.push(...fn(i / n));
    return p;
  }

  function paint(t) {
    let cx = 84, s = 1, sx = 1;
    if (t >= 10 && t < 17) { cx = 84 + 10 * ease(t, 10, 15); sx = 1 + .12 * Math.sin((t - 10) / 7 * Math.PI); }
    else if (t >= 17 && t < 24) { cx = 94; s = 1 - .8 * ease(t, 17, 24); }
    else if (t >= 24) s = .2 + .8 * ease(t, 24, 33);
    for (let k = 0; k < 5; k++) {
      const y = 52 + k * 13 + (k & 1) * 4, o = (t * 4 + k * 9) % 14;
      line([15 + o + (k & 1) * 6, y, 33 + o + (k % 3) * 3, y], k & 1 ? .6 : 1.2, K);
    }
    [[-39, 15, .25], [-53, 10, .45], [-62, 6, .62]].forEach(([o, r, d], k) => {
      const q = 1 + wave(t, 12, -k * 1.7) * .2, x = cx + o * (t >= 24 ? s : 1), y = 80 + wave(t, 18, k * 2) * 6 + k * 4;
      draw(ell(x, y, r * q), tone(1 - d), K, 2);
      line(curve(8, v => [x + Math.cos(v * 4 + 2) * r * .55, y + Math.sin(v * 4 + 2) * r * .55]), .7, W);
    });
    if (t >= 24 && t < 33) {
      const p = 1 - ease(t, 24, 33);
      for (let k = 0; k < 8; k++) {
        const a = k * .79 + p * 2;
        draw(ell(cx + Math.cos(a) * (18 + 38 * p), 80 + Math.sin(a) * (18 + 30 * p), 3 + 6 * p), tone(.8), K, 1.5);
      }
    }
    const list = [[0, 0, 28], [-17, -17, 17], [13, -21, 17], [22, 6, 19], [-15, 19, 19], [11, 21, 17], [-24, 2, 15]];
    const smoke = join(...list.map(([x, y, r], k) => ell(cx + (x + Math.sin(t / 36 * Math.PI * 4 + k) * 2.6) * s * sx, 80 + (y + Math.cos(t / 36 * Math.PI * 4 + k * 2) * 2.6) * s, r * s * sx, r * s)));
    draw(smoke, (x, y) => {
      const v = (x - cx) * .5 + (y - 80);
      return v > 14 * s ? K : (x - cx) + (y - 80) < -30 * s ? dith(.62, x, y) : dith(.86, x, y);
    }, K, 3);
    for (let k = 0; k < 4; k++) {
      const pts = curve(12, q => {
        const a = k * 1.57 + t * Math.PI / 18 + q * 2.7, r = (11 + q * 24 + (k & 1) * 4) * s;
        return [cx + Math.cos(a) * r * sx, 80 + Math.sin(a) * r];
      });
      line(pts.slice(0, 14), .6, W);
      line(pts.slice(12), 1.5, W);
    }
    if (s > .45) {
      const blink = t % 36 === 7;
      for (const [ex, dir] of [[-6, 1], [18, -1]]) {
        const x = cx + ex * s, y = 74;
        draw(ell(x, y, 10 * s, blink ? 1.4 : 7 * s), W, K, 3);
        if (!blink) { draw(ell(x + 1, y + 1, 2.8 * s, 4 * s), K); px(x - 1, y - 2, W); }
        draw(cap(x - 10, y - 8 - dir * 4, x + 10, y - 8 + dir * 4, 3), K);
        line([x - 8, y + 11, x + 8, y + 11], .5, W);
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
return shadow_smoke_dash_mono;
},
function(){
const mountain_rescue_sled_mono = (() => {
  // 雪山の救助用スノーソリ　12fps・24コマ
  const canvas = document.createElement("canvas");
  const S = 156, T = 24;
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
  const K = col("#10101a");
  const W = col("#fffffb");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (d, x, y) => d * 16 > BAYER[(y & 3) * 4 + (x & 3)] + .5 ? K : W;
  const tone = d => (x, y) => dith(d, x, y);
  function tube(p, r) {
    const list = [];
    for (let i = 0; i + 3 < p.length; i += 2) list.push(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r));
    return join(...list);
  }
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  function paint(t) {
    const dy = t % 12 < 6 ? 0 : -2, y = v => v + dy;
    draw(ell(78, 134, 63, 8), (i, j) => j > 136 ? dith(.3, i, j) : W, K, 2);
    for (let k = 0; k < 4; k++) {
      const x = 126 - ((t * 7 + k * 29) % 100);
      line([x, 132 + (k & 1) * 4, x + 11, 132 + (k & 1) * 4], .7, K);
    }
    draw(tube([28, y(80), 17, y(43)], 3), tone(.5), K, 2.5);
    draw(cap(17, y(43), 34, y(41), 4.6), tone(.85), K, 2);
    line([127, y(86), 137, y(75), 141, y(68)], .9, K);
    for (const x of [39, 98]) draw(tube([x, y(106), x - 4, y(122)], 3.4), W, K, 2.5);
    draw(tube([20, y(124), 120, y(124), 132, y(118), 138, y(108), 134, y(102)], 3.6), (i, j) => j > y(124) ? dith(.55, i, j) : W, K, 3);
    draw(box(36, y(58), 72, 28, 11), (i, j) => j < y(65) ? W : dith(j > y(75) ? .6 : .25, i, j), K, 3);
    for (const x of [51, 87]) draw(box(x, y(58), 7, 23), K, W, 1);
    draw(poly(21, y(78), 119, y(78), 138, y(90), 117, y(112), 30, y(112)), (i, j) => dith(j < y(86) ? .62 : j > y(103) ? .97 : .82, i, j), K, 3);
    draw(cap(23, y(78), 119, y(78), 4.5), K, W, 1.5);
    line([27, y(75), 112, y(75)], .6, W);
    for (let x = 34; x < 116; x += 8) draw(ell(x, y(106), 1.3), W);
    draw(box(56, y(82), 37, 29, 6), W, K, 2.5);
    draw(join(box(69, y(85), 11, 23), box(62, y(91), 25, 11)), K);
    for (let k = 0; k < 4; k++) {
      const p = (t / 12 + k / 4) % 1;
      const x = 30 - p * 11, yy = 122 - p * 32, r = 3 + 7 * (1 - p);
      draw(join(ell(x, yy, r), ell(x + r * .7, yy + r * .3, r * .7)), W, K, 1.5);
    }
    for (let k = 0; k < 7; k++) {
      const p = (t / 24 + k / 7) % 1;
      const x = 140 - ((k * 37 + p * 60) % 118), yy = 17 + p * 40 + (k % 3) * 6;
      line([x - 3, yy, x + 3, yy], .5, K); line([x, yy - 3, x, yy + 3], .5, K);
      px(x - 2, yy - 2, K); px(x + 2, yy + 2, K); px(x + 2, yy - 2, K); px(x - 2, yy + 2, K);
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
return mountain_rescue_sled_mono;
},
function(){
const loot_rarity_beam_mono = (() => {
  // 希少戦利品の光柱印　12fps・32コマ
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
  function star(cx, cy, r, r2, n = 5, a = -Math.PI / 2) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const q = i & 1 ? r2 : r, u = a + i * Math.PI / n;
      p.push(cx + Math.cos(u) * q, cy + Math.sin(u) * q);
    }
    return poly(...p);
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

  function paint(t) {
    const w = Math.round(wave(t, 16) * 3), sh = t % 8;
    for (const [dx, th, gap] of [[24 + w, .7, 8], [17 + w, 1.2, 8], [9, .6, 8]]) {
      for (const s of [-1, 1]) {
        const x = 78 + s * dx;
        for (let y = 12 - sh; y < 84; y += gap) line([x, Math.max(10, y + (dx & 7)), x, Math.min(84, y + 5 + (dx & 7))], th, K);
      }
    }
    draw(box(73, 12, 11, 68), (x, y) => y < 26 && (x + y + (t >> 1)) % 3 ? W : (y + sh) % 8 < 2 ? dith(.4, x, y) : W, K, 2);
    draw(ring(78, 134, 58, 12, 4), (x, y) => (x + t * 2) % 12 < 6 ? K : dith(.4, x, y));
    draw(ell(78, 115, 36, 24), (x, y) => (x + y) % 6 === 0 || (x - y + 600) % 6 === 0 ? K : dith(Math.max(0, ((x - 78) * .5 + (y - 115)) / 30), x, y), K, 3);
    draw(poly(63, 96, 94, 96, 89, 84, 68, 84), tone(.5), K, 2.5);
    draw(poly(54, 70, 68, 80, 76, 73, 87, 80, 102, 70, 92, 88, 64, 88), (x, y) => y > 82 ? dith(.3, x, y) : W, K, 3);
    draw(cap(64, 90, 93, 90, 4), K, W, 1.5);
    draw(tube([88, 92, 93, 102, 97, 108], 2.2), K, W, 1.5);
    draw(tube([85, 92, 86, 101, 84, 108], 1.8), K, W, 1.5);
    draw(poly(77, 102, 91, 115, 77, 130, 63, 115), K, W, 2);
    draw(poly(77, 108, 84, 115, 77, 123, 70, 115), W);
    draw(poly(77, 108, 84, 115, 70, 115), tone(.35));
    line([50, 112, 56, 102], 1.6, W);
    for (const [x, y] of [[31, 137], [123, 140], [124, 132]]) {
      draw(ell(x, y, 11, 5.5), (i, j) => j > y + 1 ? dith(.6, i, j) : W, K, 2);
      line([x - 5, y - 1, x + 5, y - 1], .6, K);
    }
    for (let k = 0; k < 6; k++) {
      const p = (t / 32 + k / 6) % 1;
      const x = 78 + Math.sin(p * 9 + k * 2) * 40, y = 100 - p * 80;
      const r = p < .15 || p > .85 ? 3 : 6 + (k % 2) * 2;
      draw(star(x, y, r, r * .36, 4), k % 2 ? K : W, k % 2 ? W : K, 2);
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
return loot_rarity_beam_mono;
}
]);
