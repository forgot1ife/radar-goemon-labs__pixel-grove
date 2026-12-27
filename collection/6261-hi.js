window.pixelBatch("6261-hi",[
function(){
const kinako_soy_latte_hi = (() => {
  // きな粉黒蜜豆乳ラテ　12fps・32コマ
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
  function curve(n, fn) {
    const p = [];
    for (let i = 0; i <= n; i++) p.push(...fn(i / n));
    return p;
  }

  const [O, W] = pal("341c1c ffffff");
  const SOY = pal("a86c3c c48c54 d8a870 e8c48c f4dcac fceccc fff8e8");
  const SYR = pal("180a08 2e140c 4c2414 74401e a86c30");
  const KIN = pal("8c5c1c b07c28 d09c3c e8bc58 f8d880 fff0b0");
  const WOOD = pal("3c1c14 5c2e1c 7c4426 9c5e34 bc7c44 d89c5c");
  const GLS = pal("7c98b0 a8c4d8 d0e4f0 f0f8ff");
  const STM = pal("a8a0bc cfc9dc ece9f4 ffffff");
  const coaster = grab(() => {
    draw(ell(75, 141, 60, 10), WOOD[1], O, 1.5);
    draw(ell(75, 137, 60, 10), (x, y) => pick(WOOD, .66 - (x - 75) / 260 + Math.sin(Math.hypot((x - 60) / 4, (y - 139) * 1.3)) * .13, x, y), O, 1.5);
    draw(ring(75, 137, 54, 8, 1), WOOD[5]);
    draw(ell(75, 135, 40, 5), WOOD[1]);
    draw(cut(ell(119, 95, 28, 26), ell(115, 95, 18, 17)), (x, y) => pick(GLS, .85 - ((x - 119) + (y - 95)) / 70, x, y), O, 1.5);
    line(curve(8, q => [118 + Math.cos(q * 2.6 - 1.4) * 23, 95 + Math.sin(q * 2.6 - 1.4) * 21]), .6, W);
  });
  const cup = join(poly(33, 64, 117, 64, 110, 116, 40, 116), box(40, 98, 71, 36, 20));
  function paint(t) {
    blit(coaster);
    draw(cup, (x, y) => {
      const side = (x - 75) / 42;
      const q = y - 88 - Math.sin(x / 11 + t * Math.PI / 16) * 7 - (x - 75) * .25;
      const v = .8 - side * side * .45 - side * .14;
      if (Math.abs(q) < 4.5) return pick(SYR, .55 - Math.abs(q) / 12 - side * .2, x, y);
      if (Math.abs(q) < 8.5) return pick(SOY, v - .48 + (Math.abs(q) - 4.5) * .06, x, y);
      if (Math.abs(q - 25) < 3.5) return pick(SYR, .85 - side * .3, x, y);
      return pick(SOY, v + (y > 122 ? -.2 : 0) + (hash(x, y) - .5) * .06, x, y);
    }, O, 1.5);
    line([41, 72, 46, 115], 2.3, W);
    line([50, 80, 52, 100], .6, SOY[6]);
    line([103, 74, 98, 112], .8, SOY[6]);
    line([52, 127, 64, 130], 1, W);
    draw(ell(75, 64, 43, 14), grad(GLS, 75, 78, 75, 50), O, 1.5);
    draw(ell(75, 65, 37, 10), (x, y) => pick(SOY, .78 - (y - 65) / 40 + (hash(x, y) - .5) * .18, x, y), SOY[0], 1);
    draw(ell(71, 61, 24, 8.5), (x, y) => {
      const v = .62 - (x - 64) / 70 - (y - 58) / 24 + (hash(x, y) - .5) * .55;
      return pick(KIN, v, x, y);
    }, KIN[0], 1);
    line(curve(44, q => [75 + Math.cos(q * 14) * (33 - q * 27), 65 + Math.sin(q * 14) * (9 - q * 7)]), .9, SYR[2]);
    draw(join(cap(105, 65, 105, 80, 2.8), ell(105, 82, 4.2)), lit(SYR, 103, 78, 6, 8), SYR[0], 1);
    px(103, 80, W); px(103, 81, SYR[4]);
    [54, 77, 101].forEach((x, k) => {
      const p = (t / 32 + k / 3) % 1;
      const pts = curve(9, q => [x + Math.sin(q * 6.5 + p * 6.3) * 5, Math.max(17, 51 - p * 14 - q * 23)]);
      draw(tube(pts, 2.4 + Math.sin(p * Math.PI) * .6), STM[2], STM[0], 1);
      line(pts, .7, STM[3]);
    });
    const g = t % 16;
    if (g < 8) spark(92, 92, g < 2 || g > 5 ? 4 : 7, W, KIN[3]);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kinako_soy_latte_hi;
},
function(){
const plush_octopus_flip_hi = (() => {
  // 裏返るタコのぬいぐるみ　12fps・48コマ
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

  const [O, W] = pal("3a1430 ffffff");
  const PINK = pal("8c2458 b83c70 e05c8c fc80a8 ffa4c0 ffc8d8 ffe8ee");
  const BLUE = pal("1c2c74 2c48a0 4068c8 5c90e8 84b8f8 b4d8ff e4f4ff");
  function octo(s, blue, hop) {
    const R = blue ? BLUE : PINK;
    const X = x => 82 + (x - 82) * s;
    [-40, 40, -24, 24, -8, 8].forEach((o, i) => {
      const dir = o < 0 ? -1 : 1, ex = 82 + o * 1.17, ey = 125 + (i > 3 ? 5 : i > 1 ? 2 : -2) + hop;
      const pts = curve(6, q => [X(82 + o * .72 + (ex - 82 - o * .72) * q) + dir * Math.sin(q * 3.1) * 3 * s, 90 + hop + (ey - 90 - hop) * q]);
      const skin = lit(R.slice(0, i < 2 ? 5 : 6), X(ex) - 4, 110 + hop, 26 * Math.max(s, .5), 36, .1);
      draw(join(tube(pts, Math.max(2.5, 9.5 * s)), ell(X(ex + dir * 7), ey + 1, Math.max(2, 7.5 * s), 7.5)), skin, O, 1.5);
      draw(ell(X(ex + dir * 7), ey + 2, Math.max(1, 3.4 * s), 3.4), R[5], R[2], 1);
      for (let k = 2; k < 5; k++) draw(ell(pts[k * 2], pts[k * 2 + 1] + 1, Math.max(.6, 2 * s), 1.8), R[5]);
    });
    const hx = X(82), hy = 64 + hop;
    draw(ell(hx, hy, 50 * s, 43), lit(R, hx - 3, hy - 2, 55 * s, 48, .14), O, 1.5);
    if (s <= .5) return;
    for (let y = 24; y < 48; y += 5) { line([hx, y + hop, hx, y + 2 + hop], .5, R[1]); line([hx - 2, y + 1 + hop, hx + 2, y + 1 + hop], .4, R[6]); }
    draw(rot(ell(X(58), 39 + hop, 10 * s, 5), -.55, X(58), 39 + hop), R[6]);
    draw(ell(X(48), 50 + hop, 2.6 * s, 2.6), W);
    for (const [x, dir] of [[64, 1], [100, -1]]) {
      draw(ell(X(x), 72 + hop, 8 * s, blue ? 7 : 10), lit(pal("0c0818 1c1430 342850 584878"), X(x - 2), 68 + hop, 11 * s, 13), O, 1);
      draw(ell(X(x - 2.5), 68 + hop + (blue ? 2 : 0), 2.8 * s, 3), W);
      draw(ell(X(x + 3), 76 + hop - (blue ? 1 : 0), 1.3 * s, 1.3), R[5]);
      if (blue) {
        draw(poly(X(x - 12), 59 + hop - dir * 4, X(x + 12), 59 + hop + dir * 5, X(x + 12), 67 + hop + dir * 4, X(x - 12), 67 + hop - dir * 3), R[3]);
        line([X(x - 11), 63 + hop - dir * 4, X(x + 11), 63 + hop + dir * 4], 1.8, O);
      }
    }
    if (blue) {
      line([X(72), 94 + hop, X(77), 88 + hop, X(87), 88 + hop, X(92), 94 + hop], 1.6, O);
      draw(join(ell(X(120), 47 + hop, 4.8, 4.8), poly(X(116), 45 + hop, X(120), 34 + hop, X(124), 45 + hop)), lit(BLUE.slice(3), X(118), 45 + hop, 7, 9), BLUE[0], 1);
      px(X(118), 45 + hop, W);
    } else {
      draw(clip(ell(X(82), 85 + hop, 11 * s, 11), box(40, 86 + hop, 84, 16)), PINK[0], O, 1.3);
      draw(ell(X(82), 93 + hop, 6 * s, 3), PINK[3]);
      for (const x of [50, 114]) draw(ell(X(x), 85 + hop, 7 * s, 4), (i, j) => (i + j) & 1 ? PINK[2] : PINK[3]);
    }
  }
  const still = [grab(() => octo(1, false, 0)), grab(() => octo(1, true, 0))];
  function paint(t) {
    let s = 1;
    const blue = t >= 22 && t < 44;
    if (t >= 18 && t < 26) s = Math.abs(Math.cos((t - 18) / 8 * Math.PI));
    if (t >= 40) s = Math.abs(Math.cos((t - 40) / 8 * Math.PI));
    s = Math.max(.14, s);
    if (s > .97) blit(still[blue ? 1 : 0], Math.round(wave(t, 16) * 3));
    else octo(s, blue, -Math.round((1 - s) * 11));
    if (t >= 22 && t < 28) { spark(20, 36, 7, W, BLUE[3]); spark(143, 29, 5, W, BLUE[3]); }
    if (t >= 44) { spark(20, 36, 5, W, PINK[3]); spark(143, 29, 7, W, PINK[3]); }
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plush_octopus_flip_hi;
},
function(){
const oriental_kendama_trick_hi = (() => {
  // 競技けん玉の大皿技　12fps・40コマ
  const canvas = document.createElement("canvas");
  const S = 164, T = 40;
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

  const [O, W] = pal("2a1410 ffffff");
  const WOOD = pal("6c3814 8c5020 b06c2c d08c40 e8ac5c f8cc80 ffe8b0");
  const RED = pal("3c0414 680818 981020 c81c28 ec3830 ff6c50 ffb098");
  const STR = pal("8c7860 d8c8a8 fff8e0");
  const grain = (cx, cy, half) => (x, y) => {
    const g = Math.sin((y + Math.sin(x / 13) * 3) * 1.25 + hash(x >> 4, y) * .8);
    return pick(WOOD, .66 - (y - cy) / half * .34 - (x - cx) / 260 + g * .09, x, y);
  };
  const ken = grab(() => {
    draw(poly(15, 118, 43, 111, 43, 126), grain(30, 118, 9), O, 1.5);
    draw(box(40, 110, 77, 17, 5), grain(78, 118, 10), O, 1.5);
    draw(poly(111, 106, 131, 96, 131, 141, 111, 129), grain(120, 116, 24), O, 1.5);
    draw(ell(131, 118.5, 5.5, 22.5), lit(WOOD, 130, 110, 9, 28), O, 1.5);
    draw(ell(131, 118.5, 2.6, 15), WOOD[1]);
    draw(poly(53, 124, 85, 124, 92, 148, 46, 148), cyl(WOOD, 69, 25, .1), O, 1.5);
    draw(poly(40, 84, 98, 84, 85, 99, 82, 113, 56, 113, 53, 99), cyl(WOOD, 69, 31, .1), O, 1.5);
    draw(ell(69, 84, 29, 5), grad(WOOD, 40, 80, 98, 89), O, 1.5);
    draw(ell(69, 84.5, 22, 2.6), WOOD[1]);
    draw(box(55, 103, 29, 8), cyl(RED, 69, 15), O, 1);
    line([56, 105, 82, 105], .4, RED[5]); line([56, 108, 82, 108], .4, pal("ffd860")[0]);
    line([43, 113, 110, 113], .4, WOOD[6]);
    line([50, 144, 88, 144], .6, WOOD[2]); line([50, 141, 88, 141], .4, WOOD[6]);
  });
  const bez = (a, c, b, q) => (1 - q) * (1 - q) * a + 2 * (1 - q) * q * c + q * q * b;
  function paint(t) {
    let x = 69, y = 63;
    if (t >= 14 && t < 20) { const q = ease(t, 13, 20); x = bez(69, 136, 122, q); y = bez(63, 47, 116, q); }
    else if (t >= 20 && t < 28) { x = 122 - Math.round(Math.sin((t - 20) / 8 * Math.PI * 2) * 4); y = 116; }
    else if (t >= 28) { const q = ease(t, 28, 40); x = bez(122, 134, 69, q); y = bez(116, 8, 63, q); }
    x = Math.round(x); y = Math.round(y);
    blit(ken, 0, t < 2 ? 2 : 0);
    const low = t >= 14, hx = low ? x : x + 16, hy = low ? y - 20 : y + 12;
    const rope = curve(16, q => [bez(86, (86 + hx) / 2 + (low ? 0 : 36), hx, q), bez(118, (118 + hy) / 2 + (low ? (y > 90 ? 8 : 24) : 24), hy, q)]);
    line(rope, 1.2, STR[0]);
    line(rope, .4, STR[2]);
    draw(ell(x, y, 22), (i, j) => {
      const a = (i - x) / 22, b = (j - y) / 22, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      let v = .12 + .74 * Math.max(0, -.45 * a - .55 * b + .72 * z);
      if (a * .6 + b > .72 && z < .55) v += .2;
      return pick(RED, v, i, j);
    }, O, 1.5);
    draw(rot(ell(x - 8, y - 10, 6.5, 4), -.6, x - 8, y - 10), RED[6]);
    draw(ell(x - 9, y - 11, 3, 2), W);
    px(x - 14, y - 2, RED[6]); px(x - 14, y - 1, RED[6]);
    draw(ell(x + 1, y + (low ? -16 : 6), 4), RED[0], RED[6], 1);
    draw(ell(x + 1, y + (low ? -16 : 6), 1.6), STR[1]);
    if (t < 12) {
      const r = t < 3 ? 7 : t < 7 ? 12 : t < 10 ? 7 : 3, GOLD = pal("e89810 fff4b0");
      spark(29, 40, r, GOLD[1], GOLD[0]);
      spark(113, 33, Math.max(2, r - 3), GOLD[1], GOLD[0]);
      spark(109, 72, Math.max(2, r - 5), GOLD[1], GOLD[0]);
      if (t < 5) { line([21, 69, 34, 73], 1.2, WOOD[1]); line([101, 53, 113, 48], 1.2, WOOD[1]); line([24, 88, 35, 87], 1.2, WOOD[1]); }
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
return oriental_kendama_trick_hi;
},
function(){
const felt_garland_balls_hi = (() => {
  // 羊毛フェルト玉の飾り　12fps・32コマ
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
  const ring = (cx, cy, rx, ry, th = 2) => cut(ell(cx, cy, rx, ry), ell(cx, cy, rx - th, ry - th));
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  const [O, W] = pal("40243a ffffff");
  const FELTS = [
    pal("9c4468 c8648c ee8cae ffaec8 ffcce0 ffe6f0"), pal("2c7c64 4ca488 74c8a8 9ce4c8 c4f6e0 e4fff2"),
    pal("a87420 d4a038 f4c850 ffe278 fff0ac fffbd8"), pal("58449c 7c64c4 a08ce4 c0acfa dcccff f0e8ff"),
    pal("2c68a8 4890cc 6cb4ec 94d0ff bce4ff e0f4ff"), pal("a85434 d07850 f49c70 ffbc94 ffd8bc ffeee0")
  ];
  const TWINE = pal("5c3824 8c5c38 b88456 dcb484");
  const WOOD = pal("482414 6c3a1e 92542c b4723c d09450 e8b874");
  const rod = grab(() => {
    line([43, 24, 82, 11, 121, 24], 1.2, TWINE[1]);
    line([43, 23, 82, 10, 121, 23], .4, TWINE[3]);
    draw(ring(82, 10, 5, 5, 2), pick(TWINE, .8, 0, 0), TWINE[0], 1);
    draw(box(17, 22, 131, 13, 6), (x, y) => pick(WOOD, .95 - (y - 22) / 14 + Math.sin(x / 3 + Math.sin(y)) * .08, x, y), O, 1.5);
    for (const x of [21, 143]) draw(ell(x, 28, 3.6, 5.6), lit(WOOD, x - 1, 27, 6, 8), O, 1);
    for (const x of [40, 82, 124]) for (let k = -3; k <= 3; k += 2) line([x + k, 22, x + k - 1, 34], .6, TWINE[k < 0 ? 3 : 2]);
  });
  function woolBall(x, y, c, seed) {
    const R = FELTS[c];
    const shape = [x - 19, y - 19, x + 19, y + 19, (i, j) => {
      const q = Math.atan2(j - y, i - x);
      return Math.hypot(i - x, j - y) <= 16.4 + (hash(Math.floor(q * 14) + 60, seed) - .5) * 2.6;
    }];
    const base = lit(R, x - 1, y - 1, 19);
    draw(shape, (i, j) => {
      const u = i - x, v = j - y;
      const fiber = Math.sin((u * .9 + v * .5) + Math.sin(v * .7 + seed) * 2) * .06 + (hash(u + 30, v + 30 + seed * 7) - .5) * .3;
      const r = .1 + Math.max(0, -.025 * u - .033 * v + .58) * .92 - (u * u + v * v > 190 ? .1 : 0);
      return pick(R, r + fiber, i, j);
    }, R[0], 1.3);
    for (let k = 0; k < 14; k++) {
      const a = hash(k, seed) * 6.3, r = 15.5, b = a + (hash(seed, k) - .5);
      line([x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(b) * (r + 4), y + Math.sin(b) * (r + 4)], .4, R[2]);
    }
  }
  const COLS = [[40, [52, 84, 116], [0, 2, 4]], [82, [60, 94, 127], [3, 5, 1]], [124, [52, 84, 116], [4, 0, 3]]];
  const balls = COLS.map(([x0, ys, cs], k) => ys.map((y, j) => grab(() => woolBall(x0, y, cs[j], k * 7 + j))));
  function paint(t) {
    blit(rod);
    COLS.forEach(([x0, ys], k) => {
      const dx = ys.map((y, j) => Math.round(5.5 * wave(t, T, k * .9 - j * .9) * (j + 1) / 3));
      let lx = x0, ly = 34;
      ys.forEach((y, j) => {
        const x = x0 + dx[j];
        line([lx, ly, x, y], 1.3, TWINE[1]);
        for (let d = .15; d < 1; d += .14) px(lx + (x - lx) * d, ly + (y - ly) * d, TWINE[3]);
        lx = x; ly = y;
      });
      balls[k].forEach((b, j) => blit(b, dx[j], 0));
      const last = x0 + dx[2], by = ys[2] + 17;
      for (let i = -2; i <= 2; i++) line([last, by, last + i * 1.8 + Math.round(dx[2] * .3), by + 7 - Math.abs(i)], .4, TWINE[2]);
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
return felt_garland_balls_hi;
},
function(){
const steel_tongue_drum_hi = (() => {
  // 切り込み舌のタンドラム　12fps・32コマ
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

  const [O, W] = pal("071e28 ffffff");
  const TEAL = pal("06222c 0a3844 10525e 18707a 249092 3cb4ac 6cd8c8 b4f8e8");
  const RUB = pal("500c1c 80121c b41c2c e83c44 ff7c78 ffc4bc");
  const WOOD = pal("683c1c 98602c c48844 e4b068 f8d898");
  const RING = pal("1880d0 30b4f8 80e4ff e0fcff");
  const drum = grab(() => {
    for (const x of [35, 101]) draw(box(x, 136, 19, 12, 5), grad(TEAL, x, 150, x + 16, 134), O, 1.5);
    draw(join(ell(78, 118, 62, 29), box(16, 88, 125, 31)), (x, y) => {
      const u = (x - 78) / 62;
      let v = u < -.82 ? .34 : u < -.45 ? .66 - Math.abs(u + .62) : .48 - (u + .3) * .34;
      return pick(TEAL, v - (y - 100) / 260 + (hash(x, y >> 3) - .5) * .09, x, y);
    }, O, 1.5);
    line(curve(24, q => [78 - Math.cos(q * Math.PI) * 61, 112 + Math.sin(q * Math.PI) * 29]), .8, TEAL[5]);
    line(curve(24, q => [78 - Math.cos(q * Math.PI) * 61, 115 + Math.sin(q * Math.PI) * 29]), .6, TEAL[0]);
    draw(ell(78, 88, 62, 32), (x, y) => {
      const a = Math.atan2((y - 88) * 1.94, x - 78), d = Math.hypot((x - 78) / 62, (y - 88) / 32);
      return pick(TEAL, .5 + Math.cos(a * 2 + 2.2) * .13 - d * .08 + Math.sin(d * 46) * .035, x, y);
    }, O, 1.5);
    draw(ring(78, 88, 61, 31, 1.4), (x, y) => y < 88 ? TEAL[6] : TEAL[5]);
    for (let k = 0; k < 7; k++) {
      const a = k * Math.PI * 2 / 7 - .45, c = Math.cos(a), s = Math.sin(a) * .53;
      const x0 = 78 + c * 20, y0 = 88 + s * 20, x1 = 78 + c * 44, y1 = 88 + s * 44;
      draw(cap(x0, y0, x1, y1, 8.6), TEAL[0]);
      draw(cap(x0 - c * 5, y0 - s * 5, x1, y1, 6), grad(TEAL, x1 + 8, y1 + 10, x0 - 8, y0 - 12, .06));
      line([x0 + c * 2, y0 + s * 2 - 3, x1, y1 - 3], .5, TEAL[6]);
      draw(ell(x1, y1, 1.6, 1), TEAL[7]);
    }
    draw(ell(78, 88, 11, 6), lit(TEAL, 75, 86, 15, 9), TEAL[0], 1.3);
    draw(ell(75, 86, 2.4, 1.4), TEAL[7]);
  });
  function paint(t) {
    blit(drum);
    const hx = 109, hy = 74;
    for (let k = 0; k < 2; k++) {
      const p = (t - k * 6) / 18;
      if (p >= 0 && p < 1) {
        const rx = 12 + p * 34, ry = rx * .55;
        draw(ring(hx, hy, rx, ry, 2.8), (x, y) => 1 - p * .8 > (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16 ? RING[p < .4 ? 2 : 1] : buf[y * S + x]);
        draw(ring(hx, hy, rx - 2.8, ry - 2.4, 1.2), (x, y) => p < .5 || (x + y) & 1 ? RING[0] : buf[y * S + x]);
      }
    }
    const lift = t < 24 ? 16 * ease(t, 0, 7) : 16 * (1 - ease(t, 25, 32));
    const bx = hx, by = hy - 9 - lift;
    draw(cap(bx + 6, by - 5, bx + 31, by - 28, 3.4), (x, y) => pick(WOOD, .62 - ((x - bx - 18) + (y - by + 17)) / 8 + Math.sin(x * 1.7 + y) * .08, x, y), O, 1.5);
    draw(ell(bx, by, 12), lit(RUB, bx - 1, by - 1, 13), O, 1.5);
    draw(rot(ell(bx - 4, by - 5, 3.6, 2.2), -.6, bx - 4, by - 5), W);
    if (t < 4) { spark(77, 40, 8 - t * 2, W, RING[1]); spark(142, 104, 5, W, RING[1]); }
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return steel_tongue_drum_hi;
},
function(){
const beeswax_honeycomb_block_hi = (() => {
  // 六角模様の蜜蝋板　12fps・32コマ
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

  const [O, W] = pal("4c1c08 ffffff");
  const WAX = pal("6c2c0c 98440c c46408 e48808 f8a814 ffc428 ffdc48 ffee84 fff8c4");
  function comb(x, y) {
    const u = x - (y - 82) * .1, v = y + (x - 82) * .1;
    let d1 = 999, d2 = 999, dx = 0, dy = 0, id = 0;
    const j0 = Math.floor(v / 18);
    for (let j = j0 - 1; j <= j0 + 2; j++) {
      const i0 = Math.floor(u / 21);
      for (let i = i0 - 1; i <= i0 + 2; i++) {
        const cx = i * 21 + (j & 1) * 10.5, cy = j * 18, d = Math.hypot(u - cx, v - cy);
        if (d < d1) { d2 = d1; d1 = d; dx = u - cx; dy = v - cy; id = i * 31 + j; } else if (d < d2) d2 = d;
      }
    }
    const e = d2 - d1, q = dx + dy;
    const glow = .1 - (x - 82 + (y - 82) * 1.4) / 620;
    if (e < 2.6) return pick(WAX, .92 + glow - (e < .9 ? .14 : 0), x, y);
    if (e < 4.6) return pick(WAX, q < 0 ? .22 : .8, x, y);
    return pick(WAX, .53 + q / 36 + glow + (hash(id, 5) - .5) * .22, x, y);
  }
  const sheet = grab(() => {
    draw(poly(42, 33, 151, 47, 135, 130, 31, 117), grad(WAX, 140, 130, 50, 30, .08), O, 1.5);
    draw(poly(46, 37, 146, 50, 131, 124, 36, 112), (x, y) => pick(WAX, (x - y + 400) % 9 < 2 ? .7 : .42, x, y));
    draw(poly(19, 62, 126, 45, 143, 139, 38, 153), grad(WAX, 90, 165, 70, 110, .06), O, 1.5);
    draw(poly(19, 62, 38, 149, 38, 153, 19, 66), WAX[1]);
    draw(poly(19, 51, 126, 34, 143, 128, 38, 142), comb, O, 1.5);
    line([21, 52, 124, 36], .7, WAX[8]);
    line([22, 55, 39, 139], .6, WAX[7]);
    line([41, 147, 139, 134], .5, WAX[5]);
  });
  function paint(t) {
    blit(sheet);
    const g = (t % 32) * 7 - 34;
    draw(clip(poly(19, 51, 126, 34, 143, 128, 38, 142), poly(g + 22, 28, g + 32, 28, g - 8, 150, g - 18, 150)), (x, y) => (x + y) & 1 && x % 3 === 0 ? WAX[8] : buf[y * S + x]);
    for (let k = 0; k < 9; k++) {
      const p = (t / 32 + k / 9) % 1;
      const x = 24 + k * 14.5 + Math.sin(p * 6.3 + k) * 6, y = 68 - p * 50 + (k % 3) * 7;
      const r = p < .2 || p > .8 ? 1.4 : 2.6;
      draw(ell(x, y, r), lit(WAX.slice(3), x - 1, y - 1, r + 1), WAX[1], 1);
      if (k % 3 === 0 && r > 2) spark(x, y, 6, WAX[8], WAX[3]);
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
return beeswax_honeycomb_block_hi;
},
function(){
const glass_oil_cruet_hi = (() => {
  // 注ぎ口付きオイル瓶　12fps・40コマ
  const canvas = document.createElement("canvas");
  const S = 164, T = 40;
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
  const ring = (cx, cy, rx, ry, th = 2) => cut(ell(cx, cy, rx, ry), ell(cx, cy, rx - th, ry - th));
  function tube(p, r) {
    const list = [];
    for (let i = 0; i + 3 < p.length; i += 2) list.push(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r));
    return join(...list);
  }
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  const [O, W] = pal("24384c ffffff");
  const GLS = pal("6c94b0 94bcd4 bcdcec e0f4fc f8feff");
  const OIL = pal("704004 9c5c04 c88004 eca408 ffc41c ffdc44 fff080 fffcc4");
  const STL = pal("404660 68708c 98a2bc c8d0e2 eef2fa ffffff");
  const CORK = pal("5c3418 885428 b07c40 d4a864 f0cc90");
  const bodyShape = join(box(41, 75, 57, 72, 17), poly(41, 90, 58, 66, 81, 66, 98, 90), box(59, 38, 21, 34));
  const inner = join(box(46, 80, 47, 61, 13), poly(46, 90, 63, 73, 76, 73, 93, 90), box(64, 46, 11, 32));
  function bottle(a, t) {
    const R = s => rot(s, a, 69, 140);
    draw(R(bodyShape), (x, y) => GLS[x < 60 ? 4 : 3], O, 1.5);
    draw(clip(R(inner), box(10, 94, 140, 60)), (x, y) => {
      const q = (x - 69) / 26;
      let v = .62 - q * .22 - (y - 115) / 130 - (Math.abs(q) > .72 ? .22 : 0);
      const c = Math.sin((x * .4 + Math.sin(y / 7 + t * Math.PI / 20) * 3));
      if (c > .9 && y > 100 && y < 134) v += .2;
      return pick(OIL, v, x, y);
    });
    draw(clip(R(inner), box(10, 92, 140, 4)), OIL[6]);
    line([47, 92, 91, 92], .4, OIL[7]);
    draw(R(box(48, 86, 4, 50, 2)), W);
    draw(R(box(55, 90, 1, 26)), OIL[7]);
    draw(R(box(88, 100, 2, 34)), OIL[7]);
    draw(R(box(63, 44, 2, 32)), W);
    draw(R(box(76, 50, 1, 22)), GLS[1]);
    draw(R(box(54, 33, 31, 10, 4)), cyl(STL, 69, 17), O, 1.5);
    draw(R(box(56, 36, 27, 1)), STL[1]);
    const spout = tube([66, 29, 79, 29, 94, 21, 118, 27], 3.8);
    draw(R(spout), (x, y) => pick(STL, .7 - ((y - 25) - (x - 92) * .05) / 11, x, y), O, 1.5);
    draw(R(cap(78, 26, 94, 19, .5)), W);
    draw(R(ell(65, 25, 7.5, 6)), lit(CORK, 63, 23, 10, 8, .24), O, 1.5);
  }
  const poses = [grab(() => bottle(0, 0)), grab(() => bottle(.2, 0))];
  function paint(t) {
    const u = (t + 20) % 40;
    const a = .2 * (ease(u, 11, 18) - ease(u, 31, 38));
    const co = Math.cos(a), si = Math.sin(a);
    const tip = (x, y) => [69 + (x - 69) * co - (y - 140) * si, 140 + (x - 69) * si + (y - 140) * co];
    draw(ell(72, 149, 42, 4.6), GLS[1], GLS[0], 1);
    if (a === 0) blit(poses[0]);
    else if (a === .2) blit(poses[1]);
    else bottle(a, t);
    for (const [x, y, r] of [[63, 112, 3], [78, 124, 2], [72, 104, 1.6], [60, 128, 1.4]]) {
      const yy = y - ((t + x) % 20) * .5;
      draw(ring(x, yy, r, r, 1.1), OIL[6]); px(x - 1, yy - 1, W);
    }
    const [tx, ty] = tip(120, 29);
    if (u >= 17 && u < 32) {
      const d = u - 17, y = ty + 4 + d * d * .44 + d * .8;
      if (d < 5) { line([tx, ty, tx, ty + d * 2.3], 1.6, OIL[2]); line([tx - 1, ty, tx - 1, ty + d * 2.3], .4, OIL[6]); }
      if (y < 137) {
        draw(join(ell(tx, y + 8, 6), poly(tx - 5.8, y + 6, tx, y - 7, tx + 5.8, y + 6)), lit(OIL, tx - 1, y + 6, 8, 10), OIL[0], 1.3);
        draw(ell(tx - 2, y + 6, 1.4, 2.2), W);
      } else {
        spark(tx, 143, u & 1 ? 4 : 7, OIL[7], OIL[2]);
        for (const s of [-1, 1]) draw(ell(tx + s * 12, 142 - (u & 1) * 2, 2.2), OIL[4], OIL[0], 1);
      }
    }
    if (t % 20 < 10) spark(108, 93, t % 20 < 3 || t % 20 > 6 ? 4 : 7, W, OIL[3]);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glass_oil_cruet_hi;
},
function(){
const shadow_smoke_dash_hi = (() => {
  // 黒煙の瞬間移動残像　12fps・36コマ
  const canvas = document.createElement("canvas");
  const S = 164, T = 36;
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
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }
  function curve(n, fn) {
    const p = [];
    for (let i = 0; i <= n; i++) p.push(...fn(i / n));
    return p;
  }

  const [O, W] = pal("0c0418 ffffff");
  const SMK = pal("12061e 200c34 32144c 482068 643090 8448bc ac74dc d4a8f4");
  const EYE = pal("60001c a80028 f01840 ff5c70 ffb0b8");
  function paint(t) {
    let cx = 88, s = 1, sx = 1;
    if (t >= 10 && t < 17) { cx = 88 + 10 * ease(t, 10, 15); sx = 1 + .12 * Math.sin((t - 10) / 7 * Math.PI); }
    else if (t >= 17 && t < 24) { cx = 98; s = 1 - .8 * ease(t, 17, 24); }
    else if (t >= 24) s = .2 + .8 * ease(t, 24, 33);
    for (let k = 0; k < 6; k++) {
      const y = 52 + k * 12 + (k & 1) * 3, o = (t * 4 + k * 9) % 14;
      line([15 + o + (k & 1) * 6, y, 36 + o + (k % 3) * 4, y], k & 1 ? .5 : 1, SMK[k & 1 ? 6 : 5]);
    }
    [[-41, 16, 5], [-56, 11, 4], [-66, 6.5, 3]].forEach(([o, r, c], k) => {
      const q = 1 + wave(t, 12, -k * 1.7) * .2, x = cx + o * (t >= 24 ? s : 1), y = 84 + wave(t, 18, k * 2) * 6 + k * 4;
      draw(ell(x, y, r * q), lit(SMK.slice(c - 3, c + 2), x - 2, y - 2, r * q + 1, r * q + 1, .12), SMK[c - 1], 1);
      line(curve(8, v => [x + Math.cos(v * 4 + 2) * r * .58, y + Math.sin(v * 4 + 2) * r * .58]), .4, SMK[c + 2]);
    });
    if (t >= 24 && t < 33) {
      const p = 1 - ease(t, 24, 33);
      for (let k = 0; k < 9; k++) {
        const a = k * .7 + p * 2, x = cx + Math.cos(a) * (18 + 40 * p), y = 84 + Math.sin(a) * (18 + 32 * p), r = 3 + 6 * p;
        draw(ell(x, y, r), lit(SMK.slice(1, 6), x - 1, y - 1, r + 1), SMK[1], 1);
      }
    }
    const list = [[0, 0, 29], [-18, -18, 17], [13, -22, 18], [23, 6, 19], [-16, 20, 20], [11, 22, 18], [-25, 2, 16]];
    const blobs = list.map(([x, y, r], k) => [cx + (x + Math.sin(t / 36 * Math.PI * 4 + k) * 2.6) * s * sx, 84 + (y + Math.cos(t / 36 * Math.PI * 4 + k * 2) * 2.6) * s, r * s]);
    draw(join(...blobs.map(([x, y, r]) => ell(x, y, r * sx, r))), SMK[1], O, 1.5);
    for (const i of [1, 2, 6, 3, 4, 5, 0]) {
      const [x, y, r] = blobs[i];
      draw(ell(x - r * .08, y - r * .1, r * .88 * sx, r * .86), (a, b) => {
        const u = (a - x) / r, v = (b - y) / r;
        const l = .3 - u * .24 - v * .36 + (i === 0 ? -.08 : 0) + Math.sin(u * 5 + v * 7 + t * Math.PI / 9) * .05;
        return l < .16 ? buf[b * S + a] : pick(SMK, Math.min(.66, l), a, b);
      });
    }
    for (let k = 0; k < 4; k++) {
      const pts = curve(12, q => {
        const a = k * 1.57 + t * Math.PI / 18 + q * 2.7, r = (12 + q * 26 + (k & 1) * 4) * s;
        return [cx + Math.cos(a) * r * sx, 84 + Math.sin(a) * r];
      });
      line(pts.slice(0, 14), .5, SMK[5]);
      line(pts.slice(12, 22), 1.2, SMK[6]);
      line(pts.slice(20), .5, SMK[7]);
    }
    if (s > .45) {
      const blink = t % 36 === 7;
      for (const [ex, dir] of [[-7, 1], [19, -1]]) {
        const x = cx + ex * s, y = 78;
        draw(ell(x, y, 14 * s, 9 * s), (a, b) => (a + b) & 1 && Math.hypot(a - x, (b - y) * 1.5) < 14 * s ? EYE[0] : buf[b * S + a]);
        draw(ell(x, y, 9 * s, blink ? 1.2 : 6.4 * s), lit(EYE, x, y + 1, 11 * s, 9 * s), EYE[0], 1.3);
        if (!blink) { draw(ell(x + 1, y + 1, 2.4 * s, 3.6 * s), EYE[4]); px(x - 3, y - 2, W); px(x - 2, y - 2, W); }
        draw(cap(x - 10, y - 8 - dir * 4, x + 10, y - 8 + dir * 4, 2.6), SMK[0]);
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
return shadow_smoke_dash_hi;
},
function(){
const mountain_rescue_sled_hi = (() => {
  // 雪山の救助用スノーソリ　12fps・24コマ
  const canvas = document.createElement("canvas");
  const S = 164, T = 24;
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

  const [O, W] = pal("200c1c ffffff");
  const RED = pal("480818 700c1c a01424 cc2430 ec4038 ff6c50 ffa484");
  const STL = pal("303650 505878 7c86a8 acb8d4 d8e0f0 ffffff");
  const SNOW = pal("6c94cc 94bcea bcdcfa dcf0ff f4fcff ffffff");
  const ORG = pal("80340c b05410 dc7814 fca024 ffc450 ffe490");
  const WOOD = pal("582c14 844820 b06c30 d49848");
  function paint(t) {
    const dy = t % 12 < 6 ? 0 : -2, y = v => v + dy;
    draw(ell(82, 142, 66, 9), grad(SNOW, 82, 153, 70, 133, .05), SNOW[0], 1);
    for (let k = 0; k < 4; k++) {
      const x = 132 - ((t * 7 + k * 29) % 100);
      line([x, 140 + (k & 1) * 4, x + 13, 140 + (k & 1) * 4], .5, SNOW[1]);
    }
    draw(tube([30, y(85), 18, y(46)], 3), cyl(STL, 24, 9), O, 1.3);
    draw(cap(18, y(46), 36, y(44), 4.8), grad(RED, 30, y(52), 24, y(39)), O, 1.3);
    line([133, y(91), 144, y(80), 149, y(72)], .7, WOOD[1]);
    for (const x of [41, 103]) draw(tube([x, y(112), x - 4, y(130)], 3.6), grad(STL, x + 5, y(120), x - 8, y(120)), O, 1.3);
    draw(tube([21, y(132), 126, y(132), 139, y(126), 145, y(116), 141, y(109)], 3.8), (i, j) => pick(STL, j < y(131) ? .86 : j > y(133) ? .3 : .6, i, j), O, 1.5);
    line([24, y(130), 120, y(130)], .4, W);
    draw(box(38, y(61), 76, 30, 12), (i, j) => pick(ORG, .74 - (j - y(61)) / 52 + Math.sin(i / 5 + Math.sin(j / 4)) * .12, i, j), O, 1.5);
    for (const x of [54, 92]) draw(box(x, y(61), 7, 24, 1), grad(WOOD, x + 7, 0, x, 0), O, 1);
    draw(poly(22, y(83), 125, y(83), 145, y(95), 123, y(119), 31, y(119)), (i, j) => {
      let v = .74 - (j - y(83)) / 62 - (i - 84) / 520;
      if (j > y(96) && j < y(99)) v += .2;
      return pick(RED, v, i, j);
    }, O, 1.5);
    draw(cap(24, y(83), 125, y(83), 4.6), grad(RED, 0, y(90), 0, y(78)), O, 1.3);
    line([27, y(80), 120, y(80)], .5, RED[6]);
    for (let x = 36; x < 122; x += 9) { draw(ell(x, y(113), 1.8), STL[4], RED[0], 1); }
    line(curve(12, q => [34 + q * 92, y(103) + Math.sin(q * Math.PI * 4) * 2.4 + 2]), .5, ORG[5]);
    draw(box(59, y(87), 39, 30, 7), grad(SNOW, 98, y(125), 62, y(82)), O, 1.3);
    draw(join(box(73, y(90), 11, 24), box(66, y(96), 25, 12)), lit(RED, 74, y(96), 22, 22), RED[0], 1);
    for (let k = 0; k < 5; k++) {
      const p = (t / 12 + k / 5) % 1;
      const x = 32 - p * 12, yy = 130 - p * 34, r = 3 + 7 * (1 - p);
      draw(join(ell(x, yy, r), ell(x + r * .7, yy + r * .3, r * .72)), grad(SNOW, x + r, yy + r, x - r, yy - r), SNOW[1], 1);
    }
    for (let k = 0; k < 9; k++) {
      const p = (t / 24 + k / 9) % 1;
      const x = 148 - ((k * 37 + p * 60) % 122), yy = 16 + p * 40 + (k % 3) * 7;
      spark(x, yy, k % 3 === 0 ? 3 : 1, SNOW[1], k % 3 === 0 ? undefined : SNOW[3]);
      px(x, yy, W);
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
return mountain_rescue_sled_hi;
},
function(){
const loot_rarity_beam_hi = (() => {
  // 希少戦利品の光柱印　12fps・32コマ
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
  function star(cx, cy, r, r2, n = 5, a = -Math.PI / 2) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const q = i & 1 ? r2 : r, u = a + i * Math.PI / n;
      p.push(cx + Math.cos(u) * q, cy + Math.sin(u) * q);
    }
    return poly(...p);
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

  const [O, W] = pal("240c34 ffffff");
  const PUR = pal("2c0c60 44149c 6420d0 8c40f4 b470ff d8acff f4e4ff");
  const GOLD = pal("6c3804 985804 c88408 ecac10 ffd028 ffe868 fff8c0");
  const sack = grab(() => {
    draw(ell(82, 122, 38, 25), (x, y) => {
      const fold = Math.sin((x - 82) / (3 + (y - 96) / 7)) * (y < 128 ? .1 : .04);
      return lit(GOLD, 80, 118, 43, 32, .08)(x, y) === GOLD[0] && fold > 0 ? GOLD[1] : pick(GOLD, .66 - (x - 74) / 90 - (y - 112) / 60 + fold, x, y);
    }, O, 1.5);
    draw(poly(66, 102, 99, 102, 93, 89, 72, 89), grad(GOLD, 100, 102, 66, 90), O, 1.5);
    draw(poly(57, 74, 71, 85, 80, 77, 91, 85, 108, 74, 97, 93, 68, 93), (x, y) => pick(GOLD, .9 - (y - 74) / 30 + Math.sin(x / 2.4) * .18, x, y), O, 1.5);
    draw(cap(68, 95, 97, 95, 4), grad(PUR, 82, 100, 82, 90), O, 1.3);
    draw(tube([92, 97, 98, 107, 102, 115], 2.2), PUR[3], O, 1.3);
    draw(tube([89, 97, 90, 107, 88, 115], 1.8), PUR[2], O, 1.3);
    draw(ell(94, 96, 4.6), lit(PUR, 92, 94, 6), O, 1);
    draw(poly(82, 107, 97, 122, 82, 138, 67, 122), grad(GOLD, 70, 110, 96, 134), O, 1.3);
    draw(poly(82, 111, 93, 122, 82, 134, 71, 122), (x, y) => PUR[x < 82 ? (y < 122 ? 5 : 3) : (y < 122 ? 4 : 2)], PUR[1], 1);
    px(77, 118, W); px(78, 117, W); px(78, 118, W);
    draw(rot(ell(55, 113, 3, 8), .6, 55, 113), GOLD[5]);
    for (const [x, y] of [[33, 144], [128, 148], [130, 140]]) {
      draw(ell(x, y + 2, 12, 5.5), GOLD[1], O, 1.3);
      draw(ell(x, y, 12, 5.5), grad(GOLD, x + 10, y + 5, x - 9, y - 5), O, 1.3);
      draw(ring(x, y, 8, 3.4, 1), GOLD[2]);
    }
  });
  function paint(t) {
    const w = Math.round(wave(t, 16) * 3), flow = t % 8;
    draw(box(47 - w, 14, 71 + w * 2, 76), (x, y) => {
      const d = Math.abs(x - 82) / (36 + w);
      const fade = Math.min(1, (y - 8) / 44);
      const streak = ((y + flow * 2 + Math.abs((x * 7) % 16)) % 16) < 8 ? .2 : 0;
      const dens = (1 - d) * fade * 1.1 + streak * (1 - d);
      if (dens <= (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16) return 0;
      return pick(PUR, .86 - d * .7, x, y);
    });
    draw(box(72, 13, 21, 75), (x, y) => {
      const d = Math.abs(x - 82) / 10.5;
      if (y < 30 && (x + y + (t >> 1)) % 3 === 0) return 0;
      return d < .2 ? W : pick(GOLD, 1.02 - d * .55 + ((y + flow) % 8 < 2 ? .14 : 0), x, y);
    });
    draw(ell(82, 140, 62, 13), (x, y) => {
      const d = Math.hypot((x - 82) / 62, (y - 140) / 13);
      if (d > .78) return pick(PUR, (x + t * 2) % 14 < 7 ? .66 : .4, x, y);
      return d > .66 ? PUR[1] : 0;
    }, PUR[0], 1);
    blit(sack);
    for (let k = 0; k < 8; k++) {
      const p = (t / 32 + k / 8) % 1;
      const x = 82 + Math.sin(p * 9 + k * 2) * 43, y = 106 - p * 84;
      const r = p < .15 || p > .85 ? 3 : 5 + (k % 3);
      draw(star(x, y, r, r * .36, 4), k % 2 ? GOLD[5] : PUR[5], k % 2 ? GOLD[1] : PUR[1], 1.2);
      px(x, y, W);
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
return loot_rarity_beam_hi;
}
]);
