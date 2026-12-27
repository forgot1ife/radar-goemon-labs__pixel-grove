window.pixelBatch("6271-mono",[
function(){
const lantern_paper_workshop_mono = (() => {
  // 提灯職人の古い町家　12fps・48コマ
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
  const tone = d => (x, y) => dith(d, x, y);
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  const house = grab(() => {
    draw(box(27, 56, 103, 80), (x, y) => y < 68 ? dith(.45, x, y) : hash(x, y) < .025 ? K : W, K, 3);
    for (const x of [27, 121]) draw(box(x, 56, 9, 80), (i, j) => (i + Math.round(Math.sin(j / 7))) % 3 ? dith(.8, i, j) : W, K, 2);
    draw(box(50, 80, 57, 56), K, K, 3);
    for (const x of [38, 111]) {
      draw(box(x, 99, 8, 24), W, K, 2);
      for (let y = 103; y < 123; y += 5) line([x, y, x + 7, y], .5, K);
    }
    draw(box(22, 135, 113, 10, 3), (x, y) => (x + (y > 139 ? 8 : 0)) % 16 === 0 || y === 140 ? K : dith(.25, x, y), K, 2.5);
    draw(poly(31, 19, 125, 19, 143, 50, 13, 50), (x, y) => {
      const row = Math.floor((y - 19) / 8), u = (x + (row & 1) * 4) % 9, v = (y - 19) % 8;
      return v > 5 - Math.abs(u - 4) * .5 ? K : u < 3 ? W : dith(.55, x, y);
    }, K, 3);
    draw(box(33, 13, 91, 8, 2), tone(.75), K, 2.5);
    for (const x of [33, 119]) draw(box(x, 9, 6, 12, 2), W, K, 2);
    line([38, 15, 119, 15], .6, W);
    draw(box(18, 50, 121, 8, 2), (x, y) => y < 53 ? W : dith(.8, x, y), K, 2.5);
    for (let x = 23; x < 136; x += 9) draw(box(x, 53, 4, 3), K);
  });
  function paint(t) {
    blit(house);
    const flick = t % 12 < 3;
    draw(box(54, 85, 49, 49), (x, y) => {
      const d = Math.hypot(x - 78, y - 112);
      return dith(Math.max(0, (d - (flick ? 12 : 18)) / 40), x, y);
    });
    for (let x = 54; x <= 103; x += 8) draw(box(x, 85, 2, 49), K);
    for (let y = 85; y <= 128; y += 12) draw(box(54, y, 49, 2), K);
    draw(box(77, 85, 4, 49), K);
    [30, 54, 78, 102, 126].forEach((x0, k) => {
      const dark = k % 2 === 0;
      const dx = Math.round(wave(t, 24, k * .9) * 4), x = x0 + dx;
      line([x0, 57, x, 64], .8, K);
      draw(ell(x, 79, 10, 14), (i, j) => {
        const d = (i - x) / 10;
        if ((j - 67 - Math.round(d * d * 3)) % 5 === 0) return dark ? W : K;
        return dark ? dith(d < -.4 ? .6 : d > .45 ? .97 : .82, i, j) : dith(d > .5 ? .35 : 0, i, j);
      }, K, 2.5);
      draw(box(x - 6, 63, 13, 6, 2), K, W, 1);
      draw(box(x - 6, 90, 13, 6, 2), K, W, 1);
      line([x, 96, x + Math.round(dx * .5), 104], 1.4, K);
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
return lantern_paper_workshop_mono;
},
function(){
const herbalist_bandolier_mono = (() => {
  // 薬草師の斜め掛け革帯　12fps・32コマ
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
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  const leather = (x, y) => {
    const v = (y - 22) - (x - 25) * .885;
    return dith(v > 6 ? .85 : v < -6 ? .25 : .55, x, y);
  };
  function herb(x, y, dx, round) {
    line([x, y, x + dx * .4, y + 12], 1.6, K);
    const tips = [[-14, 33, -1], [14, 32, 1], [-7, 40, -1], [7, 40, 1], [0, 44, 0]];
    for (const [ox, oy, side] of tips) {
      const bx = x + dx * .4, by = y + 14, ex = x + dx + ox, ey = y + oy;
      if (round) {
        line([bx, by, ex, ey], .8, K);
        draw(ell(ex, ey, 5, 6), stip(.28), K, 2);
        for (let k = 1; k < 3; k++) draw(ell(bx + (ex - bx) * k / 3 + side * 3, by + (ey - by) * k / 3, 3.4, 4), W, K, 1.5);
      } else {
        const mx = (bx + ex) / 2 + side * 5, my = (by + ey) / 2;
        draw(poly(bx, by, mx + 4, my - 3, ex, ey, mx - 4, my + 3), side < 0 ? tone(.3) : W, K, 2);
        line([bx, by, ex, ey], .5, K);
      }
    }
    draw(box(x + Math.round(dx * .4) - 7, y + 10, 15, 7, 2), (i, j) => (i + j) % 4 < 2 ? K : W, K, 2);
  }
  function vial(x, y, dx, t) {
    line([x, y, x + dx * .4, y + 10], 2, K);
    const cx = x + Math.round(dx);
    draw(box(cx - 5, y + 10, 11, 10, 2), stip(.45), K, 2);
    draw(box(cx - 6, y + 19, 13, 5, 1), W, K, 1.5);
    draw(box(cx - 10, y + 24, 21, 28, 9), (i, j) => {
      const level = y + 33 + Math.round(Math.sin(i / 3 + t * Math.PI / 8) * 1.2);
      if (j < level) return W;
      if (j === level || j === level + 1) return K;
      return dith(i > cx + 4 ? .85 : i < cx - 5 ? .35 : .58, i, j);
    }, K, 2.5);
    line([cx - 6, y + 29, cx - 6, y + 43], 1, W);
    draw(ell(cx + 3, y + 46 - (t % 16) * .7, 1.6), W, K, 1);
  }
  function paint(t) {
    draw(cap(27, 24, 128, 113, 12.5), leather, K, 3);
    line([33, 20, 133, 108], .6, K);
    for (let k = 0; k < 17; k++) {
      const x = 24 + k * 6.1, y = 30 + k * 5.4;
      line([x, y, x + 3, y + 2.7], .7, W);
      line([x + 9, y - 10, x + 12, y - 7.3], .7, W);
    }
    draw(rot(box(26, 15, 29, 27, 5), .72, 40, 28), W, K, 3);
    draw(rot(box(33, 22, 15, 13, 2), .72, 40, 28), tone(.85), K, 2);
    line([34, 22, 48, 35], 1.8, W);
    const s = k => wave(t, 16, k * 1.4) * 4;
    herb(43, 42, s(0), false);
    vial(69, 59, s(1), t);
    herb(93, 83, s(2), true);
    vial(119, 95, s(3) * .8, t + 8);
    if (t % 16 < 6) spark(84 + Math.round(s(1)), 84, t % 16 < 2 || t % 16 > 3 ? 5 : 8, W, K);
    if (t % 16 >= 8 && t % 16 < 14) spark(134, 122, 6, W, K);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return herbalist_bandolier_mono;
},
function(){
const floating_lotus_bud_mono = (() => {
  // 開く前の桃色蓮のつぼみ　12fps・48コマ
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
  const ease = (u, a, b) => { const q = Math.max(0, Math.min(1, (u - a) / (b - a))); return q * q * (3 - 2 * q); };
  const K = col("#10101a");
  const W = col("#fffffb");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (d, x, y) => d * 16 > BAYER[(y & 3) * 4 + (x & 3)] + .5 ? K : W;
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

  function pad(cx, cy, rx, ry, notch, dark) {
    const shape = cut(ell(cx, cy, rx, ry), poly(cx, cy, cx + Math.cos(notch - .26) * rx * 1.6, cy + Math.sin(notch - .26) * ry * 1.6, cx + Math.cos(notch + .26) * rx * 1.6, cy + Math.sin(notch + .26) * ry * 1.6));
    draw(shape, (x, y) => {
      const v = (x - cx) / rx * .4 + (y - cy) / ry;
      return dith(dark ? (v > .2 ? .92 : .74) : v > .5 ? .72 : v > -.1 ? .42 : .18, x, y);
    }, K, 3);
    for (let k = 0; k < 11; k++) {
      const a = notch + .55 + k * .52, ex = cx + Math.cos(a) * rx * .82, ey = cy + Math.sin(a) * ry * .82;
      line([cx, cy, (cx + ex) / 2 + 2, (cy + ey) / 2 - 1, ex, ey], .6, dark ? W : K);
    }
    draw(ring(cx, cy, rx - 2.5, ry - 2.5, 1.2), (x, y) => y < cy && shape[4](x, y) ? W : buf[y * S + x]);
  }
  function petal(bx, by, tx, ty, wd, deep) {
    const mx = (bx + tx) / 2, my = (by + ty) / 2, dx = tx - bx, dy = ty - by, n = Math.hypot(dx, dy);
    const nx = -dy / n * wd, ny = dx / n * wd;
    const shape = poly(bx - 4, by, mx + nx - dx * .1, my + ny - dy * .1, mx + nx * .75 + dx * .24, my + ny * .75 + dy * .24, tx, ty,
      mx - nx * .75 + dx * .24, my - ny * .75 + dy * .24, mx - nx - dx * .1, my - ny - dy * .1, bx + 4, by);
    draw(shape, (x, y) => {
      const q = ((x - bx) * dx + (y - by) * dy) / (n * n);
      return dith(Math.max(0, deep * (q - .45) * 1.6) + (q < .12 ? .3 : 0), x, y);
    }, K, 2.5);
    for (const f of [-.5, 0, .5]) {
      line(curve(6, q => [bx + dx * (.15 + q * .6) + nx * f * Math.sin(q * 2.6 + .3), by + dy * (.15 + q * .6) + ny * f * Math.sin(q * 2.6 + .3)]), .5, K);
    }
  }
  // 葉と茎は動かないので一度だけ描いて使い回す
  const still = grab(() => {
    pad(100, 98, 36, 17, .6, true);
    pad(55, 121, 40, 20, -.5, false);
    pad(108, 126, 33, 16, 3.7, false);
    draw(tube([80, 123, 73, 101, 78, 80], 3.6), (x, y) => (x + y * 3) % 11 === 0 ? K : x > 77 ? dith(.6, x, y) : W, K, 2.5);
  });
  function paint(t) {
    const o = ease(t, 8, 22) - ease(t, 32, 44);
    for (let k = 0; k < 2; k++) {
      const p = (t / 24 + k / 2) % 1;
      draw(ring(78, 122, 52 + p * 16, 15 + p * 7, 1.4), (x, y) => p < .5 || (x >> 2) & 1 ? K : buf[y * S + x]);
    }
    blit(still);
    petal(78, 82, 78 - o * 2, 19, 20, .9);
    petal(75, 84, 49 - o * 7, 39 + o * 5, 15, 1);
    petal(81, 84, 107 + o * 7, 39 + o * 5, 15, 1);
    petal(74, 86, 65 - o * 4, 31 + o * 2, 15, .6);
    petal(82, 86, 93 + o * 4, 33 + o * 2, 15, .75);
    petal(78, 88, 78, 39 + o * 4, 17, .45);
    if (o > .5) { draw(ell(71, 31, 2.4), W, K, 1.5); draw(ell(84, 28, 2.4), W, K, 1.5); }
    const g = .5 + .5 * wave(t, 24);
    for (const [x1, y1, x2, y2] of [[19, 23, 33, 37], [35, 15, 43, 29], [17, 46, 30, 51]]) {
      const k = g * 3;
      line([x1 + k, y1 + k, x2 - 2 + k, y2 - 2 + k], 1.2, K);
    }
    spark(126, 37, g > .7 ? 8 : 5, W, K);
    spark(27, 80, g < .3 ? 8 : 3, W, K);
    spark(130, 70, o > .7 ? 5 : 2, W, K);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return floating_lotus_bud_mono;
},
function(){
const weavers_wooden_shuttle_mono = (() => {
  // 機織りの舟形シャトル　12fps・32コマ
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

  const A = -.42, CO = Math.cos(A), SI = Math.sin(A);
  function paint(t) {
    const off = 11 * wave(t), cx = 79 + off * CO, cy = 79 + off * SI;
    const rope = curve(22, q => [cx - 4 + (24 - cx + 4) * q, cy + 6 + (128 - cy - 6) * q + Math.sin(q * 9 - t * Math.PI / 8) * 9 * q + Math.sin(q * Math.PI) * 17]);
    line(rope, 3.4, W);
    line(rope, 2, K);
    draw(ell(24, 128, 8), (x, y) => (x + y) % 4 < 2 ? W : K, K, 2.5);
    const at = (x, y) => [cx + x * CO - y * SI, cy + x * SI + y * CO];
    const path = list => poly(...list.flatMap(([x, y]) => at(x, y)));
    const uv = (x, y) => [(x - cx) * CO + (y - cy) * SI, -(x - cx) * SI + (y - cy) * CO];
    draw(path([[-60, 0], [-42, -15], [-20, -22], [20, -22], [42, -15], [60, 0], [42, 15], [20, 22], [-20, 22], [-42, 15]]), (x, y) => {
      const [u, v] = uv(x, y);
      const ripple = Math.round(Math.sin(u / 12) * 2.4);
      if (((Math.round(v) + ripple) % 7 + 7) % 7 === 0) return K;
      return v > 12 ? dith(.62, x, y) : v > 6 ? dith(.25, x, y) : W;
    }, K, 3);
    draw(path([[-29, -12], [29, -12], [35, 0], [29, 12], [-29, 12], [-35, 0]]), K, W, 1.5);
    draw(path([[-23, -9], [21, -9], [21, 9], [-23, 9]]), (x, y) => {
      const [u, v] = uv(x, y);
      const k = ((Math.floor(u + v * .5 + (t >> 1) * 2) % 6) + 6) % 6;
      return k < 2 ? W : v > 4 ? K : dith(.75, x, y);
    }, W, 1.5);
    for (const u of [-27, 25]) draw(path([[u - 3, -4], [u + 3, -4], [u + 3, 4], [u - 3, 4]]), W, K, 1.5);
    draw(path([[-60, 0], [-44, -11], [-44, 11]]), tone(.8), K, 2);
    draw(path([[60, 0], [44, -11], [44, 11]]), tone(.45), K, 2);
    line([...at(-38, -16), ...at(10, -18)], .7, W);
    const dir = Math.cos(t / T * Math.PI * 2) > 0 ? -1 : 1;
    for (const v of [-14, 0, 14]) {
      const u = dir * (68 + (v ? 0 : 4));
      const p = at(u, v + 18 * dir * .4), q = at(u - dir * 11, v + 18 * dir * .4);
      if (p[0] > 14 && p[0] < 142) line([...p, ...q], .9, K);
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
return weavers_wooden_shuttle_mono;
},
function(){
const mushroom_lantern_imp_mono = (() => {
  // 光る傘の小鬼マッシュ　12fps・32コマ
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
  function curve(n, fn) {
    const p = [];
    for (let i = 0; i <= n; i++) p.push(...fn(i / n));
    return p;
  }

  function paint(t) {
    const q = (t % 16) / 16, dy = -Math.round(7 * Math.sin(q * Math.PI));
    const land = q < .1 || q > .9, s = land ? 1.05 : q > .3 && q < .7 ? .97 : 1;
    const y = v => v + dy + (land ? 2 : 0);
    const glow = wave(t, 16) > 0;
    for (let k = 0; k < 13; k++) {
      const a = Math.PI + k * Math.PI / 12, r = glow ? 6 : 3;
      line([78 + Math.cos(a) * 60 * s, y(68) + Math.sin(a) * 46, 78 + Math.cos(a) * (60 * s + r), y(68) + Math.sin(a) * (46 + r)], .8, K);
    }
    for (const [x, c] of [[61, 1], [95, 0]]) {
      draw(ell(x, y(134), 12, 8), tone(.82), K, 2.5);
      line([x - 7, y(131), x + 3, y(130)], .6, W);
    }
    draw(poly(60, y(100), 96, y(100), 105, y(129), 51, y(129)), (i, j) => (i - j + 400) % 8 < 2 ? K : i > 88 ? dith(.6, i, j) : W, K, 3);
    draw(box(56, y(115), 45, 6), tone(.9));
    draw(box(72, y(112), 12, 12, 2), W, K, 2);
    draw(box(76, y(116), 4, 4), K);
    const wig = land ? 2 : -2;
    draw(tube([60, y(107), 48, y(115), 39, y(111) + wig * 2], 5), stip(.2), K, 2.5);
    draw(tube([96, y(107), 108, y(115), 117, y(111) - wig * 2], 5), stip(.2), K, 2.5);
    draw(poly(52, y(80), 22, y(74), 33, y(84), 50, y(98)), tone(.25), K, 2.5);
    draw(poly(104, y(80), 134, y(74), 123, y(84), 106, y(98)), tone(.45), K, 2.5);
    draw(ell(78, y(88), 32, 23), (i, j) => {
      if (j < y(77)) return dith(.8, i, j);
      return (i - 78) * .5 + (j - y(88)) > 13 ? dith(.45, i, j) : hash(i, j - dy) < .04 ? K : W;
    }, K, 3);
    const blink = t % 32 === 21 || t % 32 === 22;
    for (const x of [63, 93]) {
      if (blink) line([x - 8, y(87), x, y(89), x + 8, y(87)], 1.4, K);
      else {
        draw(ell(x, y(87), 9.5, 10.5), W, K, 2.5);
        draw(ell(x + 1, y(89), 5, 6.5), K);
        draw(ell(x - 1, y(86), 2, 2.4), W);
      }
    }
    line([71, y(101), 75, y(104), 81, y(104), 86, y(101)], 1, K);
    draw(poly(73, y(104), 77, y(104), 75, y(108)), W, K, 1);
    draw(ell(78, y(68), 50 * s, 11), (i, j) => (Math.floor(Math.atan2((j - y(62)) * 3, i - 78) * 22) & 1) ? K : W, K, 3);
    const cap0 = clip(ell(78, y(68), 55 * s, 41), box(0, y(68) - 45, 156, 45));
    draw(cap0, (i, j) => {
      const a = (i - 78) / (55 * s), b = (j - y(68)) / 43;
      return dith(a * .6 + b > -.15 ? .93 : a + b < -.95 ? .55 : .76, i, j);
    }, K, 3);
    for (const [x, v, r] of [[50, 46, 9], [85, 35, 7.5], [109, 52, 8], [71, 56, 4.5], [36, 61, 4], [101, 36, 3]]) {
      const px0 = 78 + (x - 78) * s;
      if (glow) draw(ring(px0, y(v), r + 3.5, r * .8 + 3.5, 1.2), W);
      draw(ell(px0, y(v), r, r * .8), W, K, 1.5);
    }
    line(curve(8, v => [52 + v * 18, y(36) - Math.sin(v * 2) * 6 - v * 3]), 1, W);
    for (let k = 0; k < 4; k++) {
      const p = (t / 32 + k / 4) % 1;
      spark([19, 137, 29, 130][k], 122 - p * 52, p < .25 || p > .75 ? 3 : 5, W, K);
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
return mushroom_lantern_imp_mono;
},
function(){
const tea_master_whisking_mono = (() => {
  // 抹茶を点てる茶人　12fps・48コマ // w3-s4
  const size = 156, pad = 4;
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
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2) + 2, pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dith(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const TAU = Math.PI * 2;
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  const INK = hx("#10101a");
  const PAPER = hx("#fffffb");
  function tone(d) { return (x, y) => d > dith(x, y) ? INK : PAPER; }
  function shade(cx, cy, rx, ry, lo = 0, hi = 0.9) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, 0.1 - 0.42 * u - 0.55 * v + 0.7 * z));
      return hi - (hi - lo) * l * 1.15 > dith(x, y) ? INK : PAPER;
    };
  }
  function hatch(step, sx, sy, base = PAPER) {
    return (x, y) => ((((x * sx + y * sy) % step) + step) % step === 0 ? INK : base);
  }
  const scene = (function () {
    return function (t) {
      const s = Math.round(wav(t, 8) * 6);
      part(INK, () => {
        poly([[52, 68], [108, 68], [130, 86], [138, 128], [20, 128], [28, 86]], tone(0.55));
      }, 2);
      poly([[52, 68], [68, 68], [42, 128], [20, 128], [28, 86]], tone(0.25));
      poly([[108, 68], [130, 86], [138, 128], [112, 128]], tone(0.82));
      for (let i = 0; i < 4; i++) {
        path([[34 + i * 5, 90 + i * 3], [30 + i * 6, 126]], INK);
        path([[122 - i * 5, 90 + i * 3], [128 - i * 6, 126]], PAPER);
      }
      part(INK, () => poly([[62, 68], [80, 94], [98, 68], [90, 68], [80, 82], [70, 68]], PAPER), 2);
      path([[66, 70], [80, 90], [94, 70]], INK);
      path([[80, 94], [66, 112]], INK, 2);
      for (const x of [40, 116]) { oval(x, 92, 6, 6, PAPER); arc(x, 92, 3, 3, 0, TAU, INK); px(x, 92, INK); }
      part(INK, () => { rect(54, 98, 52, 8, hatch(4, 1, 1)); }, 2);
      part(INK, () => { oval(80, 38, 28, 27, shade(74, 26, 34, 34, 0.55, 1)); oval(80, 12, 9, 7, tone(0.8)); }, 2);
      path([[73, 14], [87, 14]], PAPER, 2);
      part(INK, () => {
        oval(80, 45, 23, 20, shade(68, 36, 44, 40, 0, 0.35));
        poly([[57, 43], [62, 27], [80, 22], [98, 27], [103, 43], [92, 34], [82, 31], [74, 37], [66, 36]], tone(0.9));
      }, 2);
      for (let i = 0; i < 6; i++) arc(80, 46, 24 + i, 24 + i, 4.1 + i * 0.06, 4.6 + i * 0.06, i % 2 ? PAPER : INK);
      arc(69, 43, 5, 3, 0.3, 2.8, INK, 2); arc(91, 43, 5, 3, 0.3, 2.8, INK, 2);
      arc(69, 40, 7, 4, 3.8, 5.6, INK); arc(91, 40, 7, 4, 3.8, 5.6, INK);
      path([[80, 46], [78, 52], [81, 53]], INK);
      arc(80, 54, 6, 4, 0.5, 2.6, INK, 2);
      for (const x of [62, 94]) for (let i = 0; i < 3; i++) line(x + i * 3, 53, x + i * 3 - 2, 56, INK);
      part(INK, () => {
        poly([[42, 98], [122, 98], [117, 123], [102, 137], [62, 137], [47, 123]], shade(66, 104, 52, 40, 0.45, 1));
        oval(82, 98, 40, 11, tone(0.85));
      }, 2);
      arc(82, 100, 33, 30, 1.9, 2.8, PAPER, 3);
      path([[55, 116], [62, 127], [72, 132]], PAPER, 2);
      for (let i = 0; i < 40; i++) px(95 + hash(i, 1) * 20, 110 + hash(i, 2) * 20, PAPER);
      path([[64, 134], [100, 134]], PAPER);
      oval(82, 98, 35, 8, PAPER);
      oval(82, 99, 33, 6.5, tone(0.38));
      const n = 8 + Math.floor(t / 2);
      for (let i = 0; i < Math.min(n, 30); i++) {
        const a = i * 2.4, r = 5 + (i * 13) % 26;
        const bx = 82 + Math.cos(a) * r, by = 98 + Math.sin(a) * r * 0.19 - (i % 4 === 0 ? 2 : 0);
        const rr = i % 3 === 0 ? 3 : 2;
        oval(bx, by, rr, rr * 0.7, PAPER); arc(bx, by, rr, rr * 0.7, 0.2, 3, INK);
      }
      const hx0 = 84 + s;
      part(INK, () => {
        line(hx0 + 9, 66, hx0 + 2, 79, PAPER, 8);
        for (let i = -4; i <= 4; i++) path([[hx0 + i, 82], [hx0 + i * 3 - s / 2, 90], [hx0 + i * 3 - s / 2 + (i > 0 ? -2 : 2), 97]], i % 2 ? PAPER : INK, i % 2 ? 2 : 1);
      }, 1);
      line(hx0 - 4, 81, hx0 + 6, 83, INK, 3);
      for (let k = 0; k < 3; k++) line(hx0 + 4 + k, 70 + k * 3, hx0 + 9 + k, 72 + k * 3, INK);
      part(INK, () => {
        poly([[112, 76], [132, 88], [128, 104], [hx0 + 22, 76]], tone(0.65));
        oval(hx0 + 16, 66, 9, 8, shade(hx0 + 12, 62, 16, 14, 0, 0.45));
      }, 2);
      for (let k = 0; k < 3; k++) path([[hx0 + 8 + k * 2, 64 + k * 4], [hx0 + 15 + k * 2, 63 + k * 4]], INK);
      part(INK, () => { poly([[20, 112], [38, 100], [48, 114], [30, 128]], tone(0.35)); oval(45, 108, 9, 9, shade(42, 104, 16, 16, 0, 0.45)); }, 2);
      for (let k = 0; k < 3; k++) path([[46, 102 + k * 5], [53, 104 + k * 5]], INK);
      for (let j = 0; j < 3; j++) {
        const q = ((t + j * 16) % 48) / 48, y = 84 - q * 46, x = 24 + j * 8;
        if (q < 0.85) part(INK, () => { for (let k = 0; k < 14 - q * 8; k++) px(x + wav(k * 2 + t, 24, j) * 4, y - k, PAPER); }, 1);
      }
      rim(INK);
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
return tea_master_whisking_mono;
},
function(){
const qr_scan_frame_mono = (() => {
  // 読み取り枠のスキャン線　12fps・36コマ // w3-s4
  const size = 156, pad = 4;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dith(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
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
  const INK = hx("#10101a");
  const PAPER = hx("#fffffb");
  function tone(d) { return (x, y) => d > dith(x, y) ? INK : PAPER; }
  function hatch(step, sx, sy, base = PAPER) {
    return (x, y) => ((((x * sx + y * sy) % step) + step) % step === 0 ? INK : base);
  }
  const scene = (function () {
    const fin = (i, j, ox, oy) => {
      const u = i - ox, v = j - oy;
      if (u < -1 || v < -1 || u > 7 || v > 7) return -1;
      const r = Math.max(Math.abs(u - 3), Math.abs(v - 3));
      return r === 2 || r === 4 ? 0 : 1;
    };
    return function (t) {
      const q = t < 18 ? ease(t / 18) : ease((36 - t) / 18);
      const y = Math.round(30 + q * 96), dir = t < 18 ? -1 : 1;
      part(0, () => {
        for (let j = 0; j < 21; j++) for (let i = 0; i < 21; i++) {
          let f = fin(i, j, 0, 0);
          if (f < 0) f = fin(i, j, 14, 0);
          if (f < 0) f = fin(i, j, 0, 14);
          if (f < 0) f = hash(i, j + 31) > 0.52 ? 1 : 0;
          if (f) {
            const yy = 36 + j * 4;
            rect(36 + i * 4, yy, 4, 4, Math.abs(yy - y) < 10 ? tone(0.45) : INK);
          }
        }
      });
      for (let k = 5; k < 22; k++) {
        const d = 0.5 * (1 - k / 22);
        for (let x = 24; x <= 132; x++) if (d > dith(x, y + dir * k)) px(x, y + dir * k, INK);
      }
      part(INK, () => {
        rect(20, y - 3, 116, 7, PAPER);
        oval(20, y, 5, 5, PAPER); oval(136, y, 5, 5, PAPER);
      }, 2);
      rect(26, y, 104, 1, hatch(3, 1, 0));
      oval(20, y, 2, 2, INK); oval(136, y, 2, 2, INK);
      for (const [cx, cy, sx, sy] of [[14, 14, 1, 1], [141, 14, -1, 1], [14, 141, 1, -1], [141, 141, -1, -1]]) {
        const P = (a, b) => [cx + a * sx, cy + b * sy];
        part(INK, () => poly([P(0, 0), P(38, 0), P(38, 12), P(12, 12), P(12, 38), P(0, 38)], tone(0.75)), 2);
        poly([P(3, 3), P(35, 3), P(35, 6), P(6, 6), P(6, 35), P(3, 35)], PAPER);
        path([P(14, 14), P(34, 14)], INK, 2); path([P(14, 14), P(14, 34)], INK, 2);
        for (let k = 18; k < 36; k += 5) { path([P(k, 9), P(k + 3, 12)], PAPER); path([P(9, k), P(12, k + 3)], PAPER); }
      }
      const g1 = pulse(t, -1, 1, 3, 8) + pulse(t, 35, 37, 39, 44), g2 = pulse(t, 16, 19, 21, 27);
      if (g1 > 0) { spark(17, 17, g1 * 9, PAPER, INK); spark(138, 17, g1 * 9, PAPER, INK); }
      if (g2 > 0) { spark(17, 138, g2 * 9, PAPER, INK); spark(138, 138, g2 * 9, PAPER, INK); }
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
return qr_scan_frame_mono;
},
function(){
const pangolin_curl_ball_mono = (() => {
  // 丸くなる鱗のセンザンコウ　12fps・60コマ // w3-s4
  const size = 156, pad = 4;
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
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2) + 2, pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dith(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(q) { return q * q * (3 - 2 * q); }
  function lerp(a, b, q) { return a + (b - a) * q; }
  const INK = hx("#10101a");
  const PAPER = hx("#fffffb");
  function tone(d) { return (x, y) => d > dith(x, y) ? INK : PAPER; }
  function shade(cx, cy, rx, ry, lo = 0, hi = 0.9) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, 0.1 - 0.42 * u - 0.55 * v + 0.7 * z));
      return hi - (hi - lo) * l * 1.15 > dith(x, y) ? INK : PAPER;
    };
  }
  const scene = (function () {
    return function (t) {
      const q = ease(pulse(t, 14, 25, 40, 51));
      const bob = q > 0.95 ? Math.round(wav(t, 8) * 2) : 0;
      const cx = lerp(84, 80, q), cy = lerp(76, 78, q) - bob, rx = lerp(44, 50, q), ry = lerp(37, 48, q);
      const hxp = Math.round(lerp(36, 72, q)), hyp = Math.round(lerp(86, 96, q));
      const head = () => {
        part(INK, () => {
          oval(hxp, hyp, 22, 19, shade(hxp - 6, hyp - 6, 34, 30, 0, 0.45));
          poly([[hxp - 16, hyp - 6], [hxp - 29, hyp + 13], [hxp - 22, hyp + 20], [hxp - 4, hyp + 19]], tone(0.08));
          poly([[hxp + 8, hyp - 12], [hxp + 14, hyp - 25], [hxp + 21, hyp - 18], [hxp + 17, hyp - 8]], tone(0.55));
        }, 2);
        path([[hxp + 13, hyp - 13], [hxp + 16, hyp - 20]], PAPER, 2);
        part(INK, () => {
          oval(hxp + 4, hyp - 12, 19, 10, tone(0.6));
        }, 2);
        for (let i = 0; i < 4; i++) path([[hxp - 11 + i * 8, hyp - 17], [hxp - 7 + i * 8, hyp - 10], [hxp - 3 + i * 8, hyp - 17]], INK, 2);
        if (t > 55 && t < 58) arc(hxp - 6, hyp, 5, 3, 0.2, 2.9, INK, 2);
        else { oval(hxp - 6, hyp + 1, 5, 6, INK); oval(hxp - 8, hyp - 2, 2, 2, PAPER); px(hxp - 4, hyp + 4, PAPER); }
        arc(hxp - 6, hyp - 2, 8, 7, 3.7, 5.6, INK);
        oval(hxp - 27, hyp + 15, 4, 3.5, INK); px(hxp - 28, hyp + 13, PAPER);
        path([[hxp - 22, hyp + 19], [hxp - 14, hyp + 17], [hxp - 9, hyp + 15]], INK, 2);
        for (let i = 0; i < 3; i++) line(hxp + i * 4, hyp + 9, hxp + i * 4 - 3, hyp + 13, INK);
      };
      if (q < 0.3) {
        part(INK, () => { oval(64, 118, 11, 11, tone(0.6)); oval(104, 118, 13, 12, tone(0.7)); }, 2);
        for (let i = 0; i < 3; i++) {
          part(INK, () => poly([[55 + i * 7, 126], [61 + i * 7, 126], [55 + i * 7, 134]], PAPER), 1);
          part(INK, () => poly([[95 + i * 8, 127], [101 + i * 8, 127], [96 + i * 8, 135]], PAPER), 1);
        }
      }
      if (q >= 0.3) head();
      part(INK, () => oval(cx, cy, rx, ry, tone(0.5)), 2);
      for (let r = 0; r < 10; r++) for (let c = -1; c < 9; c++) {
        const sx = cx - rx + c * 15 + (r % 2) * 7.5 + 3, sy = cy - ry + r * 10 + 3;
        const u = (sx - cx) / rx, v = (sy - cy) / ry;
        if (u * u + v * v > 0.86) continue;
        const l = Math.max(0.06, Math.min(0.85, 0.42 + 0.34 * u + 0.38 * v));
        part(INK, () => poly([[sx - 7, sy - 4], [sx + 7, sy - 4], [sx + 6, sy + 2], [sx, sy + 9], [sx - 6, sy + 2]], tone(l)), 1);
        line(sx - 5, sy - 3, sx + 4, sy - 3, PAPER);
        line(sx, sy - 1, sx, sy + 5, l > 0.5 ? PAPER : INK);
        line(sx - 3, sy - 1, sx - 2, sy + 3, l > 0.5 ? PAPER : INK);
      }
      if (q < 0.3) head();
      const a = [120, 88], b = [lerp(148, 118, q), lerp(134, 148, q)], c = [lerp(94, 52, q), lerp(130, 100, q)];
      part(INK, () => {
        for (let i = 0; i <= 40; i++) {
          const p = bez(a, b, c, i / 40), r = 14 - i * 0.23;
          oval(p[0], p[1], r, r, tone(0.4));
        }
      }, 2);
      for (let i = 1; i <= 9; i++) {
        const p = bez(a, b, c, i / 10), n = bez(a, b, c, i / 10 + 0.04), r = 13.5 - i * 0.9;
        const dx = n[0] - p[0], dy = n[1] - p[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
        path([[p[0] - uy * r, p[1] + ux * r], [p[0] + ux * r * 0.8, p[1] + uy * r * 0.8], [p[0] + uy * r, p[1] - ux * r]], INK, 2);
        line(p[0] - ux * 2, p[1] - uy * 2, p[0] + ux * r * 0.3, p[1] + uy * r * 0.3, PAPER);
        line(p[0] - uy * r * 0.6 - ux * 3, p[1] + ux * r * 0.6 - uy * 3, p[0] - uy * r * 0.4, p[1] + ux * r * 0.4, PAPER);
      }
      rim(INK);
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
return pangolin_curl_ball_mono;
},
function(){
const peach_tart_slice_mono = (() => {
  // 瑞々しい白桃タルト　12fps・40コマ // w3-s4
  const size = 156, pad = 4;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dith(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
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
  const INK = hx("#10101a");
  const PAPER = hx("#fffffb");
  function tone(d) { return (x, y) => d > dith(x, y) ? INK : PAPER; }
  function shade(cx, cy, rx, ry, lo = 0, hi = 0.9) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, 0.1 - 0.42 * u - 0.55 * v + 0.7 * z));
      return hi - (hi - lo) * l * 1.15 > dith(x, y) ? INK : PAPER;
    };
  }
  function hatch(step, sx, sy, base = PAPER) {
    return (x, y) => ((((x * sx + y * sy) % step) + step) % step === 0 ? INK : base);
  }
  const scene = (function () {
    return function (t) {
      const T = [14, 86], L = [86, 34], R = [142, 76];
      part(INK, () => poly([T, R, [142, 110], [86, 134], [14, 108]], tone(0.3)), 2);
      poly([T, R, [142, 94], [86, 117], [14, 94]], tone(0.06));
      path([[14, 95], [86, 118], [142, 95]], INK, 2);
      path([[16, 90], [86, 110], [140, 85]], tone(0.6), 2);
      for (let i = 0; i < 90; i++) {
        const x = 16 + hash(i, 1) * 124, y0 = x < 86 ? 96 + (x - 14) / 72 * 23 : 119 - (x - 86) / 56 * 23;
        px(x, y0 + 2 + hash(i, 2) * 11, INK);
      }
      for (let i = 0; i < 14; i++) {
        const x = 20 + i * 9, y0 = x < 86 ? 98 + (x - 14) / 72 * 23 : 121 - (x - 86) / 56 * 23;
        line(x, y0, x, y0 + 12, hatch(2, 0, 1));
      }
      part(INK, () => poly([T, L, R, [86, 101]], tone(0.1)), 2);
      part(INK, () => path([L, [102, 36], [124, 50], [138, 64], [144, 76]], tone(0.3), 12), 2);
      for (let i = 0; i < 10; i++) {
        const p = bez([86, 33], [128, 40], [143, 76], i / 9);
        part(INK, () => oval(p[0], p[1], 6.5, 6.5, shade(p[0] - 2, p[1] - 3, 9, 9, 0, 0.7)), 1);
        px(p[0] + 1, p[1] + 2, INK); px(p[0] + 3, p[1], INK);
      }
      const slice = (x, y, a, len) => {
        const co = Math.cos(a), si = Math.sin(a);
        const P = (u, v) => [x + u * co + v * si, y + u * si - v * co];
        part(INK, () => {
          const out = [], inn = [];
          for (let i = 0; i <= 14; i++) {
            const u = -len + i * len / 7, k = 1 - (u / len) * (u / len);
            out.push(P(u, 14 * k)); inn.push(P(u, 2 * k));
          }
          poly(out.concat(inn.reverse()), PAPER);
        }, 2);
        for (let u = -len + 4; u < len - 2; u += 4) {
          const k = 1 - (u / len) * (u / len);
          path([P(u, 2 * k + 1), P(u * 1.05, 6 * k)], INK);
        }
        const arcPts = [];
        for (let i = 1; i < 12; i++) { const u = -len + i * len / 6, k = 1 - (u / len) * (u / len); arcPts.push(P(u, 11 * k)); }
        path(arcPts, tone(0.5), 2);
        path([P(-len * 0.4, 9), P(len * 0.2, 10)], PAPER, 2);
      };
      slice(88, 59, -0.15, 20);
      slice(110, 73, 0.75, 20);
      slice(65, 70, -0.6, 20);
      slice(92, 88, 0.15, 22);
      slice(44, 87, -0.25, 20);
      const leafAt = (x, y, a) => {
        part(INK, () => rov(x, y, 12, 6, a, tone(0.72)), 2);
        const co = Math.cos(a), si = Math.sin(a);
        line(x - co * 10, y - si * 10, x + co * 9, y + si * 9, PAPER);
        for (let k = -5; k < 8; k += 5) line(x + co * k, y + si * k, x + co * (k + 3) + si * 3, y + si * (k + 3) - co * 3, PAPER);
      };
      leafAt(104, 50, -0.6); leafAt(121, 58, 0.45);
      part(INK, () => oval(109, 62, 6, 6, shade(107, 60, 8, 8, 0.4, 1)), 2);
      px(107, 60, PAPER); px(108, 59, PAPER);
      const g = ((t + 4) % 40) / 24;
      if (g < 1) spark(30 + g * 98, 86 - Math.sin(g * Math.PI) * 28, 2 + Math.sin(g * Math.PI) * 9, PAPER, INK);
      spark(76, 66, pulse(t, 26, 30, 32, 38) * 8, PAPER, INK);
      rim(INK);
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
return peach_tart_slice_mono;
},
function(){
const spinal_disc_mono = (() => {
  // 背骨のクッション軟骨　12fps・36コマ // w3-s4
  const size = 156, pad = 4;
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
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2) + 2, pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dith(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const TAU = Math.PI * 2;
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  const INK = hx("#10101a");
  const PAPER = hx("#fffffb");
  function tone(d) { return (x, y) => d > dith(x, y) ? INK : PAPER; }
  function shade(cx, cy, rx, ry, lo = 0, hi = 0.9) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, 0.1 - 0.42 * u - 0.55 * v + 0.7 * z));
      return hi - (hi - lo) * l * 1.15 > dith(x, y) ? INK : PAPER;
    };
  }
  function hatch(step, sx, sy, base = PAPER) {
    return (x, y) => ((((x * sx + y * sy) % step) + step) % step === 0 ? INK : base);
  }
  const scene = (function () {
    return function (t) {
      const s = 2 * [0, 1, 2, 4, 5, 6, 6, 5, 3, 0, -2, -3, -2, -1, 1, 1, 0, 0][Math.floor(t / 2)];
      const cord = [[114, 12], [118, 52], [110, 78], [120, 104], [113, 144]];
      part(INK, () => path(cord, PAPER, 9), 2);
      path(cord, hatch(4, 0, 1, 0), 7);
      path(cord, INK);
      const vert = (y, seed) => {
        const body = [[26, y], [100, y], [105, y + 7], [94, y + 15], [94, y + 27], [105, y + 36], [100, y + 41], [26, y + 41], [21, y + 36], [32, y + 27], [32, y + 15], [21, y + 7]];
        part(INK, () => {
          poly([[90, y + 13], [126, y + 6], [142, y + 17], [138, y + 28], [122, y + 25], [90, y + 32]], shade(112, y + 12, 36, 18, 0, 0.55));
          poly(body, shade(52, y + 14, 60, 36, 0, 0.4));
        }, 2);
        path([[24, y + 7], [102, y + 7]], INK); path([[24, y + 34], [102, y + 34]], INK);
        for (let x = 30; x < 100; x += 4) { line(x, y + 2, x, y + 5, INK); line(x + 2, y + 36, x + 2, y + 39, INK); }
        for (let i = 0; i < 26; i++) {
          const x = 40 + Math.floor(hash(i, seed) * 46), yy = y + 11 + Math.floor(hash(seed, i) * 20);
          const r = hash(i, seed + 2) > 0.6 ? 2.5 : 1.5;
          arc(x, yy, r, r, 3.2, 6.6, INK);
        }
        path([[90, y + 13], [88, y + 22], [90, y + 32]], INK, 2);
        path([[96, y + 28], [120, y + 21]], INK);
      };
      const top = 16 + s;
      vert(99, 3);
      const dh = 99 - (top + 41), mid = top + 41 + dh / 2 - 0.5, w = 41 + (30 - dh) * 0.7;
      part(INK, () => rov(63, mid, w, dh / 2, 0, PAPER), 2);
      for (let k = 0; k < 4; k++) arc(63, mid, w - 3 - k * 5, Math.max(1, dh / 2 - 2 - k * 2.6), 0, TAU, k % 2 ? tone(0.45) : INK);
      part(INK, () => rov(63, mid, 16, Math.max(2, dh / 4), 0, tone(0.55)), 1);
      path([[53, mid - 2], [62, mid - dh / 6]], PAPER, 3);
      px(69, mid - 2, PAPER); px(71, mid, PAPER);
      vert(top, 9);
      const m = pulse(t, 6, 10, 13, 18);
      if (m > 0.3) {
        const o = Math.round(m * 5);
        for (const sx of [-1, 1]) {
          const bx = sx < 0 ? 18 - o : 112 + o;
          if (sx < 0) for (const dy of [-10, 0, 10]) part(INK, () => line(bx - 4, mid + dy * 1.3, bx + 3, mid + dy * 0.6, INK, 2), 0);
        }
      }
      rim(INK);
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
return spinal_disc_mono;
}
]);
