window.pixelBatch("6251-iso",[
function(){
const towel_sterilizer_iso = (() => {
  // 温めタオル蒸し器　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 80, T = 48;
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
  const K = col("#251728");
  const W = col("#fffefd");
  let OX = S / 2, OY = S / 2;
  const at = (u, v, z = 0) => [OX + u - v, OY + (u + v) / 2 - z];
  function face(list, c, edge = K) { draw(poly(...list.flatMap(p => at(p[0], p[1], p[2]))), c, edge); }
  function prism(u, v, z, du, dv, dz, top, left, right, edge) {
    const a = u + du, b = v + dv, h = z + dz;
    face([[u, b, z], [a, b, z], [a, b, h], [u, b, h]], left, edge);
    face([[a, v, z], [a, b, z], [a, b, h], [a, v, h]], right, edge);
    face([[u, v, h], [a, v, h], [a, b, h], [u, b, h]], top, edge);
  }
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  const [TOP, LF, RF, D, D2, C1, C2, O, R, BL] = pal("fffefd dfe6f5 a9b4d4 6a4a58 8a6670 e4ecf8 a9b4d4 ff9c32 f43c49 bfe0ff");
  OX = 43; OY = 46;
  const cabinet = grab(() => {
    prism(1, 2, -4, 5, 5, 4, D, D, D);
    prism(22, 14, -4, 5, 5, 4, D, D, D);
    prism(22, 2, -4, 5, 5, 4, D, D, D);
    prism(1, 14, -4, 5, 5, 4, D, D, D);
    prism(0, 0, 0, 29, 20, 30, TOP, LF, RF);
    face([[3, 20, 3], [23, 20, 3], [23, 20, 27], [3, 20, 27]], D);
    face([[3, 20, 14], [23, 20, 14], [23, 20, 16], [3, 20, 16]], C2, undefined);
    face([[3, 20, 4], [23, 20, 4], [23, 20, 5], [3, 20, 5]], C2, undefined);
    for (const u of [7, 13, 19]) for (const z of [9, 20]) {
      const [x, y] = at(u, 20, z);
      draw(ell(x, y, 3.2), W, K);
      draw(cut(ell(x, y, 1.6), ell(x, y, .6)), C2);
    }
    face([[29, 4, 6], [29, 16, 6], [29, 16, 8], [29, 4, 8]], D, undefined);
    face([[29, 4, 11], [29, 16, 11], [29, 16, 13], [29, 4, 13]], D, undefined);
    for (let u = 6; u < 22; u += 4) face([[u, 5, 30], [u + 2, 5, 30], [u + 2, 14, 30], [u, 14, 30]], C2, undefined);
  });
  function steam(x, y, u) {
    const p = u % 1;
    draw(ell(x + Math.sin(p * 6.3) * 2, y - p * 11, 1.2 + Math.sin(p * Math.PI) * 2.2), W, C2);
  }
  function paint(t) {
    blit(cabinet);
    const [lx, ly] = at(26, 20, 22);
    draw(ell(lx, ly, 2), t % 16 < 8 ? R : O, K);
    const [kx, ky] = at(26, 20, 12);
    draw(ell(kx, ky, 2), C1, K);
    px(kx, ky - 1, K);
    [[37, 24], [47, 27], [56, 31]].forEach(([x, y], k) => steam(x, y - 5, t / 24 + k / 3));
    const o = t < 36 ? 1 - ease(t, 24, 32) : ease(t, 38, 46);
    const th = o * 1.4, L = 20, u = 3 + Math.cos(th) * L, v = 20 + Math.sin(th) * L;
    const q = (a, z) => [3 + (u - 3) * a, 20 + (v - 20) * a, z];
    const frame = poly(...[q(0, 3), q(1, 3), q(1, 27), q(0, 27)].flatMap(p => at(...p)));
    const glass = poly(...[q(.14, 6), q(.86, 6), q(.86, 24), q(.14, 24)].flatMap(p => at(...p)));
    draw(cut(frame, glass), C1, K);
    if (o > .5) {
      draw(glass, BL, K);
      line([...at(...q(.3, 12)), ...at(...q(.7, 21))], .6, W);
    } else {
      line([...at(...q(.25, 9)), ...at(...q(.7, 21))], .5, W);
      line([...at(...q(.55, 8)), ...at(...q(.75, 13))], .5, BL);
    }
    line([...at(...q(.92, 12)), ...at(...q(.92, 19))], .9, O);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return towel_sterilizer_iso;
},
function(){
const cup_stacking_iso = (() => {
  // 早積みカップの塔　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 80, T = 48;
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
  const K = col("#251728");
  const W = col("#fffefd");
  let OX = S / 2, OY = S / 2;
  const at = (u, v, z = 0) => [OX + u - v, OY + (u + v) / 2 - z];
  function face(list, c, edge = K) { draw(poly(...list.flatMap(p => at(p[0], p[1], p[2]))), c, edge); }
  function prism(u, v, z, du, dv, dz, top, left, right, edge) {
    const a = u + du, b = v + dv, h = z + dz;
    face([[u, b, z], [a, b, z], [a, b, h], [u, b, h]], left, edge);
    face([[a, v, z], [a, b, z], [a, b, h], [a, v, h]], right, edge);
    face([[u, v, h], [a, v, h], [a, b, h], [u, b, h]], top, edge);
  }
  const bands = (cx, r, a, b, c) => x => x < cx - r * .38 ? a : x < cx + r * .34 ? b : c;
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  const [BL1, BL2, BL3, YL1, YL2, YL3, M1, M2, M3] = pal("6fd4ff 148cef 1552af ffee8a ffbf2f d98212 59587b 453049 36304a");
  OX = 40; OY = 54;
  const mat = grab(() => prism(-25, -10, -5, 50, 20, 4, M1, M2, M3));
  function cup(x, y, blue, flash) {
    const [a, b, c] = blue ? [BL1, BL2, BL3] : [YL1, YL2, YL3];
    const side = flash ? bands(x, 9, a, a, b) : bands(x, 9, a, b, c);
    draw(join(poly(x - 5, y - 15, x + 6, y - 15, x + 10, y, x - 9, y), ell(x, y, 9.4, 4.4)), side, K);
    draw(cut(ell(x, y - 1, 9.4, 4.4), ell(x, y - 3, 9.4, 4.4)), a);
    draw(ell(x, y - 15, 5.4, 2.6), flash ? W : a, K);
    draw(ell(x, y - 15, 2.6, 1), b);
    line([x - 3, y - 11, x - 5, y - 5], .5, W);
  }
  const PYR = [[-17, -8], [0, 0], [17, 8], [-9, -18], [9, -10], [0, -28]];
  function paint(t) {
    blit(mat);
    const list = PYR.map(([a, b], i) => {
      let q = 1;
      if (t >= 18 && t < 32) q = 1 - ease(t, 18, 26);
      else if (t >= 32) q = ease(t, 32 + i * 2, 37 + i * 2);
      const hop = t >= 32 ? Math.sin(q * Math.PI) * 5 : 0;
      return [Math.round(40 + a * q), Math.round(54 - i * 4 + (b + i * 4) * q - hop), i];
    });
    for (const [x, y, i] of list) cup(x, y, i % 2 === 0, t >= 6 && t < 12 && (t & 2) === 0);
    if (t >= 4 && t < 16) {
      const r = t < 8 ? t - 3 : t < 12 ? 4 : 16 - t;
      spark(17, 22, r, W, YL3);
      spark(63, 37, Math.max(1, r - 1), W, BL2);
      spark(56, 16, Math.max(1, r - 2), W, YL3);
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
return cup_stacking_iso;
},
function(){
const stencil_plate_iso = (() => {
  // 図形ステンシル板　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 80, T = 48;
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
  const K = col("#251728");
  const W = col("#fffefd");
  let OX = S / 2, OY = S / 2;
  const at = (u, v, z = 0) => [OX + u - v, OY + (u + v) / 2 - z];
  function face(list, c, edge = K) { draw(poly(...list.flatMap(p => at(p[0], p[1], p[2]))), c, edge); }
  function prism(u, v, z, du, dv, dz, top, left, right, edge) {
    const a = u + du, b = v + dv, h = z + dz;
    face([[u, b, z], [a, b, z], [a, b, h], [u, b, h]], left, edge);
    face([[a, v, z], [a, b, z], [a, b, h], [a, v, h]], right, edge);
    face([[u, v, h], [a, v, h], [a, b, h], [u, b, h]], top, edge);
  }
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  const [G1, G2, G3, G4, Y, Y2, BL1, BL2, BL3, D] = pal("7ce29a 3fbf6a 2a9454 1c6b45 ffc629 fff6a8 8fe0ff 148cef 1552af 59587b");
  OX = 32; OY = 40;
  const HS = [13, 16];
  const vert = k => {
    const r = k & 1 ? 4.6 : 9.5, a = -Math.PI * .75 + k * Math.PI / 5;
    return [HS[0] + Math.cos(a) * r, HS[1] + Math.sin(a) * r];
  };
  const onStar = p => {
    const q = p * 10, i = Math.floor(q), f = q - i, a = vert(i % 10), b = vert((i + 1) % 10);
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  };
  const plate = grab(() => {
    prism(0, 0, 0, 42, 26, 5, G1, G2, G3);
    const hole = list => draw(poly(...list.flatMap(([u, v]) => at(u, v, 5))), 0, G4);
    hole([...Array(10).keys()].map(vert));
    hole([...Array(14).keys()].map(k => [28 + Math.cos(k * .449) * 6, 9 + Math.sin(k * .449) * 6]));
    hole([[21, 20], [29, 15], [29, 18], [39, 18], [39, 23], [29, 23], [29, 25]]);
    hole([[36, 6], [40, 6], [40, 12], [36, 12]]);
    for (let u = 4; u < 41; u += 4) line([...at(u, 1, 5), ...at(u, u % 8 === 4 ? 5 : 3, 5)], .5, G4);
    line([...at(1, 25, 5), ...at(41, 25, 5)], .5, W);
  });
  function paint(t) {
    const u = (t + 36) % 48;
    blit(plate);
    const p = u < 32 ? u / 32 : 1;
    if (u < 40) for (let k = 0; k <= 90 * p; k++) {
      const [a, b] = onStar(k / 90), [x, y] = at(a, b, 5);
      px(x, y, Y); px(x, y - 1, Y2);
    }
    if (u >= 32) {
      const q = ease(u, 32, 40), r = 6 + 4 * q - 3 * ease(u, 44, 48);
      const [cx, cy0] = at(HS[0], HS[1], 5), cy = cy0 - 4 - 16 * q;
      draw(star(cx + 2, cy + 1.5, r, r * .5), col("#d98212"), K);
      draw(star(cx, cy, r, r * .5), Y, K);
      draw(star(cx - .5, cy - .5, r * .55, r * .28), Y2);
      spark(cx - 13, cy + 5, u % 4 < 2 ? 2 : 1, Y2, Y);
      spark(cx + 14, cy - 5, u % 4 < 2 ? 1 : 2, Y2, Y);
    }
    const [a, b] = u < 32 ? onStar(p) : onStar(0);
    const [x0, y0] = at(a, b, u < 32 ? 5 : 8), x = Math.round(x0), y = Math.round(y0);
    draw(cap(x + 6, y - 8, x + 17, y - 20, 3), (i, j) => (i - x) * 12 + (j - y) * 11 < -8 ? BL1 : (i - x) * 12 + (j - y) * 11 > 14 ? BL3 : BL2, K);
    draw(ell(x + 17, y - 20, 2.4), BL1, K);
    draw(poly(x, y, x + 3, y - 9, x + 9, y - 4), D, K);
    px(x + 1, y - 2, BL2);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stencil_plate_iso;
},
function(){
const hall_tree_stand_iso = (() => {
  // 鏡付き玄関コート掛け　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 80, T = 48;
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
  const K = col("#251728");
  const W = col("#fffefd");
  let OX = S / 2, OY = S / 2;
  const at = (u, v, z = 0) => [OX + u - v, OY + (u + v) / 2 - z];
  function face(list, c, edge = K) { draw(poly(...list.flatMap(p => at(p[0], p[1], p[2]))), c, edge); }
  function prism(u, v, z, du, dv, dz, top, left, right, edge) {
    const a = u + du, b = v + dv, h = z + dz;
    face([[u, b, z], [a, b, z], [a, b, h], [u, b, h]], left, edge);
    face([[a, v, z], [a, b, z], [a, b, h], [a, v, h]], right, edge);
    face([[u, v, h], [a, v, h], [a, b, h], [u, b, h]], top, edge);
  }
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  const [W0, W1, W2, W3, M1, M2, H1, H2, H3, S1, S2, S3, G] = pal("5a2f2a 8d4f37 b3774c e5ac77 7cbfe4 bfe8fa 1a3c8a 2f6fd0 6fb0ff 1f78b8 3fb0e8 a6e4ff ffcf6a");
  OX = 31; OY = 48;
  const stand = grab(() => {
    prism(2, 0, -2, 4, 4, 40, W3, W2, W1);
    prism(30, 0, -2, 4, 4, 40, W3, W2, W1);
    prism(5, 1, 14, 26, 3, 26, W2, W1, W0);
    prism(1, 0, 40, 34, 4, 3, W3, W2, W1);
    const oval = (ru, rz) => poly(...[...Array(20).keys()].flatMap(k => at(18 + Math.cos(k * .314) * ru, 4, 27 + Math.sin(k * .314) * rz)));
    draw(oval(9, 13), W3, K);
    draw(oval(7, 11), M1, W0);
    prism(2, 2, -2, 4, 4, 12, W2, W1, W0);
    prism(2, 13, -2, 4, 4, 12, W2, W1, W0);
    prism(30, 2, -2, 4, 4, 12, W2, W1, W0);
    prism(30, 13, -2, 4, 4, 12, W2, W1, W0);
    prism(0, 1, 10, 36, 17, 5, W3, W2, W1);
    line([...at(3, 15, 15), ...at(33, 15, 15)], .5, W2);
  });
  function paint(t) {
    blit(stand);
    const g = (t % 24) * 1.6 - 14;
    const inside = poly(...[...Array(20).keys()].flatMap(k => at(18 + Math.cos(k * .314) * 7, 4, 27 + Math.sin(k * .314) * 11)));
    draw(clip(inside, poly(OX + 14 + g, 8, OX + 18 + g, 8, OX - 2 + g, 60, OX - 6 + g, 60)), M2);
    if (g > -2 && g < 12) spark(at(20, 4, 33)[0], at(20, 4, 33)[1], g < 4 ? 2 : 3, W, M1);
    const s = wave(t, 24), sw = Math.round(s * 2);
    line([...at(3, 4, 36), ...at(1, 10, 37)], 1.2, G);
    const [hx0, hy] = at(1, 11, 36), hx = Math.round(hx0 + s);
    draw(rot(clip(ell(hx, hy, 8, 9), box(hx - 9, hy - 11, 19, 12)), -.2 + s * .08, hx, hy), H2, K);
    draw(rot(ell(hx, hy + 2, 10, 4), -.2 + s * .08, hx, hy), H1, K);
    draw(rot(clip(ell(hx, hy - 1, 7, 7), box(hx - 8, hy - 9, 17, 9)), -.2 + s * .08, hx, hy), H2);
    px(hx - 3, hy - 5, H3); px(hx - 4, hy - 4, H3); px(hx - 2, hy - 6, H3);
    line([...at(33, 4, 36), ...at(34, 9, 36)], 1.2, G);
    const [sx0, sy] = at(34, 9, 37);
    draw(poly(sx0 + 1, sy, sx0 + 7, sy + 3, sx0 + 8 + sw, sy + 20, sx0 + 2 + sw, sy + 19), S1, K);
    draw(poly(sx0 - 3, sy, sx0 + 4, sy - 1, sx0 + 4 + sw, sy + 27, sx0 - 3 + sw, sy + 25), S2, K);
    for (const d of [17, 21]) line([sx0 - 2 + sw * d / 26, sy + d, sx0 + 3 + sw * d / 26, sy + d + 1], .6, S3);
    for (let i = 0; i < 3; i++) line([sx0 - 2 + sw + i * 2, sy + 26, sx0 - 2 + sw + i * 2, sy + 29], .5, S1);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hall_tree_stand_iso;
},
function(){
const osmosis_egg_iso = (() => {
  // 殻なし卵の浸透実験　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 80, T = 48;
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
  const wave = (u, p = T, ph = 0) => Math.sin(u / p * Math.PI * 2 + ph);
  const ease = (u, a, b) => { const q = Math.max(0, Math.min(1, (u - a) / (b - a))); return q * q * (3 - 2 * q); };
  const K = col("#251728");
  const W = col("#fffefd");
  const bands = (cx, r, a, b, c) => x => x < cx - r * .38 ? a : x < cx + r * .34 ? b : c;
  const orb = (cx, cy, r, a, b, c) => (x, y) => {
    const k = (x - cx) + (y - cy) * 1.3;
    return k < -r * .6 ? a : k > r * .55 ? c : b;
  };
  const ring = (cx, cy, rx, ry, th = 1) => cut(ell(cx, cy, rx, ry), ell(cx, cy, rx - th, ry - th));
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  const [GL, GL2, GL3, WA1, WA2, WA3, E1, E2, E3, Y1, Y2] = pal("7fa8c8 c4e4f8 eefaff 9ad4f6 6fb8ea 3f8ac8 fff0cc f7cf98 d39461 ffbf2f ff8e17");
  const CX = 40, BOT = 60, R0 = 25;
  function paint(t) {
    draw(join(ell(CX, BOT, R0, 12.5), box(CX - R0, 26, R0 * 2 + 1, BOT - 25), ell(CX, 26, R0, 12.5)), bands(CX, R0, GL3, GL2, GL), K);
    draw(ell(CX, 26, R0 - 2, 10.5), GL3, GL);
    draw(clip(ell(CX, 26, R0 - 2, 10.5), box(10, 26, 60, 14)), GL2);
    draw(join(ell(CX, BOT, R0 - 3, 11), box(CX - R0 + 3, 34, R0 * 2 - 5, BOT - 33)), bands(CX, R0, WA1, WA1, WA2), WA3);
    const bob = wave(t, 24);
    draw(ell(CX, 34 + bob * .7, R0 - 3, 10), WA1, W);
    const g = ease(t, 6, 24) - ease(t, 36, 46);
    const wob = wave(t, 12) * (.03 + .04 * g);
    const rx = (12 + 5 * g) * (1 + wob), ry = (10 + 4 * g) * (1 - wob), cy = 65 - ry;
    draw(ell(CX, 64, rx * .8, 3.5), WA2);
    draw(ell(CX - 1, cy, rx, ry), orb(CX - 1, cy, rx, E1, E2, E3), K);
    draw(ell(CX - 2, cy - 1, rx * .74, ry * .72), E1);
    draw(ell(CX + 2, cy + 1, 5 + g * 1.5, 4.5 + g), orb(CX + 2, cy + 1, 6, Y1, Y1, Y2), Y2);
    draw(ell(CX - rx * .5, cy - ry * .45, 2.5, 2), W);
    px(CX, cy, E1); px(CX + 1, cy - 1, E1);
    if (t > 8 && t < 24) {
      const d = (t % 6) * .5;
      for (const [ax, ay, dx] of [[19, cy, 1], [61, cy, -1]]) {
        line([ax + dx * d, ay - 2, ax + dx * (d + 3), ay, ax + dx * d, ay + 2], .6, WA3);
      }
    }
    for (let k = 0; k < 3; k++) {
      const p = (t / 24 + k / 3) % 1;
      draw(ell([23, 57, 52][k] + Math.round(wave(p, .5)), 61 - p * 26, k === 1 ? 2 : 1.4), W, WA3);
    }
    draw(ring(CX, 26, R0 + 1.5, 13.5, 2), (x, y) => y > 26 ? W : GL2, K);
    draw(poly(10, 19, 20, 22, 16, 28), GL2, K);
    line([20, 40, 20, 57], .6, W);
    line([24, 44, 24, 50], .5, GL3);
    for (const [y, w] of [[42, 6], [48, 4], [54, 6], [60, 4]]) line([61 - w, y + 3, 61, y], .5, WA3);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return osmosis_egg_iso;
},
function(){
const portable_projector_iso = (() => {
  // 手のひら投影プロジェクター　12fps・32コマ
  const canvas = document.createElement("canvas");
  const S = 80, T = 32;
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
  const K = col("#251728");
  const W = col("#fffefd");
  let OX = S / 2, OY = S / 2;
  const at = (u, v, z = 0) => [OX + u - v, OY + (u + v) / 2 - z];
  function face(list, c, edge = K) { draw(poly(...list.flatMap(p => at(p[0], p[1], p[2]))), c, edge); }
  function prism(u, v, z, du, dv, dz, top, left, right, edge) {
    const a = u + du, b = v + dv, h = z + dz;
    face([[u, b, z], [a, b, z], [a, b, h], [u, b, h]], left, edge);
    face([[a, v, z], [a, b, z], [a, b, h], [a, v, h]], right, edge);
    face([[u, v, h], [a, v, h], [a, b, h], [u, b, h]], top, edge);
  }
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  const [S1, S2, S3, D1, D2, D3, BL1, BL2, Y, Y2] = pal("eef2fc b8c2dc 7d88ac 59587b 453049 2e2a40 8fd4ff 2a8fe0 ffc629 fff6a8");
  OX = 29; OY = 52;
  const unit = grab(() => {
    for (const [u, v] of [[1, 1], [20, 1], [1, 16], [20, 16]]) prism(u, v, -3, 4, 4, 4, D2, D2, D3);
    prism(0, 0, 0, 26, 22, 14, S1, S2, S3);
    prism(0, 0, 0, 26, 22, 3, D1, D2, D3);
    for (let u = 4; u < 20; u += 4) face([[u, 22, 6], [u + 2, 22, 6], [u + 2, 22, 11], [u, 22, 11]], D3, undefined);
    const spot = (u, v, c) => { const [x, y] = at(u, v, 14); draw(ell(x, y, 3.4, 1.8), c, K); };
    spot(6, 14, BL2); spot(13, 17, D1);
    face([[26, 3, 4], [26, 19, 4], [26, 19, 13], [26, 3, 13]], D1);
  });
  function paint(t) {
    const sh = t >> 2;
    const [lx, ly] = at(27, 11, 9);
    draw(poly(lx, ly - 4, lx - 1, 9, 72, 36, lx + 5, ly + 3), (x, y) => (x + y + sh) & 1 ? (y < 30 ? BL1 : W) : 0);
    line([lx, ly - 4, lx - 1, 9], .5, BL1);
    line([lx + 5, ly + 3, 72, 36], .5, BL1);
    const s = 1 + wave(t, 16) * .08, a = -Math.PI / 2 + wave(t) * .18;
    draw(star(60, 21, 12 * s, 5.6 * s, 5, a), col("#d98212"), K);
    draw(star(58.5, 20, 12 * s, 5.6 * s, 5, a), Y, K);
    draw(star(58, 19.5, 6 * s, 2.8 * s, 5, a), Y2);
    px(56, 17, W); px(57, 17, W); px(56, 18, W);
    spark(70, 13, t % 16 < 8 ? 2 : 1, W, BL2);
    spark(45, 25, t % 16 < 8 ? 1 : 2, W, BL2);
    blit(unit);
    draw(ell(lx, ly, 5.5, 6.5), S2, K);
    draw(ell(lx + 1, ly, 4, 5), D3);
    draw(ell(lx + 1.5, ly, 2.6, 3.4), BL2);
    draw(ell(lx + 1, ly - 1, 1, 1.4), BL1);
    px(lx + 1, ly - 2, W);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return portable_projector_iso;
},
function(){
const harbor_bollard_lamp_iso = (() => {
  // 港の照明付き係留柱　12fps・32コマ
  const canvas = document.createElement("canvas");
  const S = 80, T = 32;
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
  const wave = (u, p = T, ph = 0) => Math.sin(u / p * Math.PI * 2 + ph);
  const K = col("#251728");
  const W = col("#fffefd");
  let OX = S / 2, OY = S / 2;
  const at = (u, v, z = 0) => [OX + u - v, OY + (u + v) / 2 - z];
  function face(list, c, edge = K) { draw(poly(...list.flatMap(p => at(p[0], p[1], p[2]))), c, edge); }
  function prism(u, v, z, du, dv, dz, top, left, right, edge) {
    const a = u + du, b = v + dv, h = z + dz;
    face([[u, b, z], [a, b, z], [a, b, h], [u, b, h]], left, edge);
    face([[a, v, z], [a, b, z], [a, b, h], [a, v, h]], right, edge);
    face([[u, v, h], [a, v, h], [a, b, h], [u, b, h]], top, edge);
  }
  function drum(cx, cy, r, h, top, side, edge = K) {
    draw(join(ell(cx, cy, r, r / 2), box(cx - r, cy - h, r * 2 + 1, h + 1), ell(cx, cy - h, r, r / 2)), side, edge);
    draw(ell(cx, cy - h, r, r / 2), top, edge);
  }
  const bands = (cx, r, a, b, c) => x => x < cx - r * .38 ? a : x < cx + r * .34 ? b : c;
  function tube(p, r) {
    const list = [];
    for (let i = 0; i + 3 < p.length; i += 2) list.push(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r));
    return join(...list);
  }
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  const [R1, R2, R3, T1, T2, T3, F1, F2, F3, D1, D2, ST1, ST2, ST3, C] = pal("ff6a4a d93a2e 92202a f7d595 c49570 8d5a3a ffee8a ffbf2f f07a18 59587b 453049 b8b4c8 8c88a0 625e78 dfe8f8");
  function paint(t) {
    const v = .5 + .5 * wave(t, 16);
    OX = 40; OY = 59;
    prism(0, 0, 0, 1, 1, 1, ST1, ST2, ST3);
    prism(-15, -15, 0, 30, 30, 6, ST1, ST2, ST3);
    if (v > .35) draw(cut(ell(40, 20, 11 + v * 4), ell(40, 20, 10)), (x, y) => (x + y) & 1 ? F2 : 0);
    drum(40, 57, 17, 6, R1, bands(40, 17, R1, R2, R3));
    drum(40, 51, 12, 19, R1, bands(40, 12, R1, R2, R3));
    drum(40, 33, 15, 5, R1, bands(40, 16, R1, R2, R3));
    line([30, 26, 35, 24], .5, W);
    line([31, 35, 31, 37], .5, W);
    for (const y of [38, 43, 48]) {
      draw(cut(ell(40, y, 14, 7), ell(40, y - 4, 14, 7)), (x, j) => (x + j * 2) % 6 < 2 ? T3 : x < 36 ? T1 : T2, K);
    }
    draw(tube([52, 50, 58, 56, 60, 62, 56, 68], 1.8), T2, K);
    for (let i = -1; i <= 1; i++) px(55 + i * 2, 71, T1);
    drum(40, 29, 7, 3, D1, bands(40, 7, D1, D2, D2));
    draw(ell(40, 20, 8, 8), v > .65 ? F1 : v > .3 ? F2 : F3, K);
    draw(ell(40, 21, 3, 3.5), v > .3 ? W : F1);
    line([35, 18, 37, 15], .6, W);
    line([40, 13, 40, 26], .4, D1);
    drum(40, 13, 7, 2, D1, bands(40, 7, D1, D2, D2));
    draw(ell(40, 9, 2), D1, K);
    const dx = Math.round(wave(t) * 3);
    draw(cap(10 + dx, 52, 20 + dx, 52, 2), C, ST3);
    draw(cap(56 - dx, 24, 68 - dx, 24, 1.8), C, ST3);
    draw(cap(36 + dx, 70, 52 + dx, 70, 1.8), C, ST3);
    draw(cap(11 - dx, 26, 19 - dx, 26, 1.4), C, ST3);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return harbor_bollard_lamp_iso;
},
function(){
const desert_oasis_moon_iso = (() => {
  // 三日月の砂漠オアシス　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 80, T = 48;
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
  const K = col("#251728");
  const W = col("#fffefd");
  let OX = S / 2, OY = S / 2;
  const at = (u, v, z = 0) => [OX + u - v, OY + (u + v) / 2 - z];
  function face(list, c, edge = K) { draw(poly(...list.flatMap(p => at(p[0], p[1], p[2]))), c, edge); }
  function prism(u, v, z, du, dv, dz, top, left, right, edge) {
    const a = u + du, b = v + dv, h = z + dz;
    face([[u, b, z], [a, b, z], [a, b, h], [u, b, h]], left, edge);
    face([[a, v, z], [a, b, z], [a, b, h], [a, v, h]], right, edge);
    face([[u, v, h], [a, v, h], [a, b, h], [u, b, h]], top, edge);
  }
  function tube(p, r) {
    const list = [];
    for (let i = 0; i + 3 < p.length; i += 2) list.push(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r));
    return join(...list);
  }
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  const [N1, N2, N3, M1, M2, SD1, SD2, SD3, P1, P2, P3, L1, L2, L3, T1, T2, SV] = pal("1c2458 2b3b80 4560ac fff3b0 ffd85a ffd89a e0ac68 b87c4a 6cbcf0 3f8ad8 2456a0 7ad08a 3fae6a 1f6e54 b3774c 7a4a34 d6ecff");
  OX = 40; OY = 38;
  const room = grab(() => {
    face([[0, 0, 0], [0, 32, 0], [0, 32, 30], [0, 0, 30]], (x, y) => y < 22 ? N1 : y < 34 ? N2 : N3);
    face([[0, 0, 0], [32, 0, 0], [32, 0, 30], [0, 0, 30]], (x, y) => y < 22 ? N1 : y < 34 ? N1 : N2);
    face([[2, 0, 0], [12, 0, 8], [19, 0, 2], [26, 0, 9], [32, 0, 3], [32, 0, 0]], SD3, undefined);
    face([[0, 3, 0], [0, 11, 7], [0, 20, 2], [0, 27, 6], [0, 32, 0]], SD2, undefined);
    prism(0, 0, -8, 32, 32, 8, SD1, SD2, SD3);
    for (const [u, v] of [[5, 26], [27, 5], [28, 27], [8, 8]]) { const [x, y] = at(u, v); draw(cap(x - 2, y, x + 2, y, .4), SD2); }
  });
  function palm(u, v, h, s, sw) {
    const [x, y] = at(u, v);
    const tx = x + 3 * s, ty = y - h;
    draw(tube([x, y, x - s, y - h * .5, tx, ty], 1.8 * s), (i, j) => j % 4 === 0 ? T2 : T1, K);
    for (const [ex, ey, c] of [[-12, 3, L2], [-9, -8, L1], [5, -10, L2], [12, -2, L1], [8, 7, L3], [-5, 8, L3]]) {
      const hx = tx + ex * s + sw, hy = ty + ey * s, mx = tx + ex * s * .55, my = ty + ey * s * .4 - 4 * s;
      draw(poly(tx, ty, mx, my, hx, hy, mx, my + 5 * s), c, K);
    }
    draw(ell(tx - 1, ty + 2, 1.6 * s), T1, K);
    draw(ell(tx + 2, ty + 1, 1.6 * s), T1, K);
  }
  function paint(t) {
    blit(room);
    const mx = 54, my = 17;
    draw(cut(ell(mx, my, 6.5), ell(mx - 3, my - 2, 6)), M1, M2);
    [[20, 24], [30, 16], [44, 11], [64, 28], [16, 34], [38, 22]].forEach(([x, y], k) => {
      const r = (t + k * 11) % 24;
      if (r < 6) spark(x, y, 2, W); else px(x, y, r > 14 ? SV : W);
    });
    const [px0, py0] = at(20, 19);
    draw(ell(px0, py0, 17, 8.5), SD3);
    draw(ell(px0, py0 + 1, 15, 7), (x, y) => y > py0 + 3 ? P3 : y < py0 - 1 ? P1 : P2, P3);
    for (let k = 0; k < 3; k++) {
      const o = Math.round(wave(t, 24, k * 2.1) * 4);
      line([px0 - 7 + o - k, py0 - 2 + k * 3, px0 + o + k * 2, py0 - 2 + k * 3], .4, SV);
    }
    const sw = Math.round(wave(t, 48, 1));
    palm(24, 6, 18, .7, sw);
    palm(5, 17, 29, 1, sw);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return desert_oasis_moon_iso;
},
function(){
const biolum_fungus_ground_iso = (() => {
  // 光る菌糸の地下床　12fps・32コマ
  const canvas = document.createElement("canvas");
  const S = 80, T = 32;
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
  const K = col("#251728");
  const W = col("#fffefd");
  let OX = S / 2, OY = S / 2;
  const at = (u, v, z = 0) => [OX + u - v, OY + (u + v) / 2 - z];
  function face(list, c, edge = K) { draw(poly(...list.flatMap(p => at(p[0], p[1], p[2]))), c, edge); }
  function prism(u, v, z, du, dv, dz, top, left, right, edge) {
    const a = u + du, b = v + dv, h = z + dz;
    face([[u, b, z], [a, b, z], [a, b, h], [u, b, h]], left, edge);
    face([[a, v, z], [a, b, z], [a, b, h], [a, v, h]], right, edge);
    face([[u, v, h], [a, v, h], [a, b, h], [u, b, h]], top, edge);
  }
  function drum(cx, cy, r, h, top, side, edge = K) {
    draw(join(ell(cx, cy, r, r / 2), box(cx - r, cy - h, r * 2 + 1, h + 1), ell(cx, cy - h, r, r / 2)), side, edge);
    draw(ell(cx, cy - h, r, r / 2), top, edge);
  }
  const bands = (cx, r, a, b, c) => x => x < cx - r * .38 ? a : x < cx + r * .34 ? b : c;
  const orb = (cx, cy, r, a, b, c) => (x, y) => {
    const k = (x - cx) + (y - cy) * 1.3;
    return k < -r * .6 ? a : k > r * .55 ? c : b;
  };

  const [G1, G2, G3, G4, C1, C2, C3, C4, ST] = pal("5c3a7a 3f2458 2a173c 170b22 d8ffff a8f4ff 3fc8f0 1f7ac8 c8ecf8");
  OX = 40; OY = 34;
  const block = grab(() => {
    prism(0, 0, -11, 32, 32, 11, G1, G2, G3);
    for (let k = 0; k < 26; k++) {
      const u = 2 + hash(k, 1) * 27, v = 2 + hash(k, 2) * 27;
      face([[u, v, 0], [u + 2, v, 0], [u + 2, v + 2, 0], [u, v + 2, 0]], G2, undefined);
    }
    for (let k = 0; k < 10; k++) {
      const [x, y] = at(32, 2 + k * 3, -3 - hash(k, 5) * 7); draw(ell(x, y, 1.5, 1), G4);
      const [x2, y2] = at(3 + k * 3, 32, -3 - hash(k, 7) * 7); draw(ell(x2, y2, 1.5, 1), G3);
    }
  });
  const PATHS = [
    [[17, 17, 0], [12, 20, 0], [8, 26, 0], [6, 32, 0], [6, 32, -7]],
    [[17, 17, 0], [23, 20, 0], [28, 18, 0], [32, 19, 0], [32, 20, -8]],
    [[17, 17, 0], [19, 24, 0], [25, 28, 0], [27, 32, 0], [28, 32, -9]],
    [[17, 17, 0], [14, 10, 0], [6, 9, 0], [1, 6, 0]]
  ];
  function shroom(u, v, r, h, beat) {
    const [x, y] = at(u, v);
    draw(ell(x + 1, y, r * .8, r * .35), G3);
    if (beat) draw(cut(ell(x, y - h, r + 3, r * .85 + 3), ell(x, y - h, r + 1.5, r * .85 + 1.5)), (i, j) => (i + j) & 1 ? C3 : buf[j * S + i]);
    drum(x, y, Math.max(1.5, r * .28), h, ST, bands(x, r * .28, W, ST, C3));
    draw(ell(x, y - h + 1, r, r * .5), C4, K);
    draw(clip(ell(x, y - h, r, r * .82), box(x - r - 1, y - h - r, r * 2 + 3, r + 2)), orb(x, y - h - r * .3, r, C2, C3, C4), K);
    draw(ell(x - r * .4, y - h - r * .45, r * .17 + .3, r * .12 + .3), C1);
    draw(ell(x + r * .35, y - h - r * .3, r * .13 + .2), C1);
    if (r > 7) draw(ell(x + r * .05, y - h - r * .65, 1), C1);
  }
  function paint(t) {
    blit(block);
    for (const path of PATHS) {
      const p = path.flatMap(q => at(...q));
      let len = 0;
      for (let i = 0; i + 3 < p.length; i += 2) {
        const n = Math.ceil(Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]));
        for (let k = 0; k <= n; k++) {
          const x = p[i] + (p[i + 2] - p[i]) * k / n, y = p[i + 1] + (p[i + 3] - p[i + 1]) * k / n;
          const hot = ((len + k - t) % 16 + 16) % 16 < 4;
          px(x, y, hot ? C1 : C3);
          if (hot) px(x, y - 1, C2);
        }
        len += n;
      }
    }
    const beat = wave(t) > 0, beat2 = wave(t, T, 2) > 0;
    shroom(9, 9, 12, 24, beat);
    shroom(23, 7, 9, 27, beat2);
    shroom(14, 23, 6, 9, !beat);
    shroom(26, 24, 5, 6, !beat2);
    for (let k = 0; k < 4; k++) {
      const p = (t / 32 + k / 4) % 1;
      px([10, 36, 68, 62][k], 35 - p * 30, p < .6 ? C2 : C3);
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
return biolum_fungus_ground_iso;
},
function(){
const striped_leg_gaiters_iso = (() => {
  // 登山用の防水ゲイター　12fps・32コマ
  const canvas = document.createElement("canvas");
  const S = 80, T = 32;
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
  const K = col("#251728");
  const W = col("#fffefd");
  const bands = (cx, r, a, b, c) => x => x < cx - r * .38 ? a : x < cx + r * .34 ? b : c;

  const [N1, N2, N3, N4, O1, O2, O3, V1, V2, Y, M1, M2] = pal("6a8ad8 4560b8 2f4592 1c2a60 ffb44a f47a24 bd4825 59587b 9d9ab8 ffee8a 8d5a3a b3855a");
  function gaiter(x, y) {
    draw(join(ell(x - 4, y + 1, 11, 5.5), poly(x - 15, y + 1, x - 7, y - 8, x + 7, y - 3, x + 7, y + 3), ell(x + 1, y - 1, 9, 4.5)), bands(x - 3, 11, O1, O2, O3), K);
    draw(join(ell(x - 4, y + 3, 11, 5.5), ell(x + 1, y + 1, 9, 4.5)), V1, K);
    draw(join(ell(x - 4, y, 11, 5), ell(x + 1, y - 2, 9, 4.5)), bands(x - 3, 11, O1, O2, O3), K);
    draw(join(poly(x - 8, y - 33, x + 9, y - 33, x + 8, y - 4, x - 7, y - 3), ell(x + .5, y - 4, 7.8, 3.8)), bands(x, 9, N1, N2, N3), K);
    draw(join(cut(ell(x + .5, y - 26, 9, 4.5), ell(x + .5, y - 29, 9, 4.5))), bands(x, 9, O1, O2, O3), N4);
    draw(cut(ell(x + .5, y - 8, 8.5, 4), ell(x + .5, y - 11, 8.5, 4)), bands(x, 9, N2, N3, N4), N4);
    draw(ell(x + .5, y - 33, 9, 4.5), N1, K);
    draw(ell(x + .5, y - 33, 6.5, 3), N4);
    draw(box(x - 5, y - 23, 5, 14, 1), V1, K);
    for (let j = y - 21; j < y - 11; j += 3) px(x - 3, j, V2), px(x - 2, j + 1, V2);
    draw(box(x - 8, y - 6, 9, 3), V1, K);
    draw(box(x - 3, y - 7, 4, 5), V2, K);
  }
  function paint(t) {
    gaiter(26, 55);
    gaiter(55, 66);
    const s = (t * 1) % 16;
    for (const [x, y] of [[26, 55], [55, 66]]) {
      draw(box(x - 5, y - 22 + s * .75, 5, 2), Y);
      draw(box(x - 4, y - 22 + s * .75, 2, 1), W);
    }
    if (t % 16 < 8) spark(34, 29, 3, W, Y); else spark(64, 46, 3, W, Y);
    for (let k = 0; k < 4; k++) {
      const p = (t / 16 + k / 4) % 1;
      const x = [11, 45, 40, 69][k] + (k % 2 ? p * 2 : -p * 2), y = [60, 72, 62, 67][k] - Math.sin(p * Math.PI) * (10 + k * 2);
      draw(ell(x, y, .6 + 1.5 * (1 - p)), M1, K);
      px(x - 1, y - 1, M2);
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
return striped_leg_gaiters_iso;
}
]);
