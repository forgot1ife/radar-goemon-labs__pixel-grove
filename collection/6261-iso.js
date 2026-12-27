window.pixelBatch("6261-iso",[
function(){
const kinako_soy_latte_iso = (() => {
  // きな粉黒蜜豆乳ラテ　12fps・32コマ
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

  const [C1, C2, C3, C4, S1, S2, P1, P2, P3, G1, G2, W1, W2, W3, ST] = pal("fff0cc f7d595 e5ac77 c8874c 3c1c14 7d3c24 ffd070 e8b45a b87c34 eefaff 9cc4e0 c4905c 9c643c 6c3c28 a9a4c8");
  OX = 38; OY = 57;
  const CX = 36, TOPY = 30, BOTY = 56;
  const slab = grab(() => {
    OX = 40; OY = 57;
    prism(-17, -17, 0, 34, 34, 5, W1, W2, W3);
    face([[-14, -14, 5], [14, -14, 5], [14, 14, 5], [-14, 14, 5]], W1, W2);
  });
  function steam(x, u) {
    const p = u % 1, parts = [];
    for (let k = 0; k < 6; k++) {
      const y = 25 - p * 10 - k * 1.7;
      if (y > 5) parts.push(ell(x + Math.sin(k * .7 + p * 6.3) * 2, y, k < 1 || k > 4 ? .8 : 1.5));
    }
    if (parts.length) draw(join(...parts), W, ST);
  }
  function paint(t) {
    blit(slab);
    draw(ell(CX + 1, BOTY + 1, 20, 9), W2);
    draw(cut(ell(CX + 24, 41, 10, 11), ell(CX + 23, 42, 5.5, 6.5)), bands(CX + 24, 10, G1, G1, G2), K);
    const cup = join(ell(CX, BOTY, 17, 8.5), box(CX - 17, TOPY, 35, BOTY - TOPY), ell(CX, TOPY, 19, 9.5), poly(CX - 19, TOPY, CX + 19, TOPY, CX + 17, BOTY, CX - 17, BOTY));
    draw(cup, (x, y) => {
      const e = y - Math.sqrt(Math.max(0, 1 - ((x - CX) / 19) ** 2)) * 8;
      const q = e - 37 - Math.sin(x / 4 + t * Math.PI / 16) * 2.4 - (x - CX) * .15;
      if (Math.abs(q) < 1.8) return Math.abs(q) < .8 ? S1 : S2;
      if (Math.abs(q - 8) < 1.2) return S2;
      return x < CX - 7 ? C1 : x < CX + 7 ? C2 : C3;
    }, K);
    line([CX - 14, 42, CX - 13, 56], .7, W);
    draw(ell(CX, TOPY, 19, 9.5), G1, K);
    draw(ell(CX, TOPY + 1, 16.5, 8), C1, C3);
    draw(ell(CX - 2, TOPY - .5, 10, 5), (x, y) => hash(x, y) > .7 ? P1 : hash(y, x) > .68 ? P3 : P2);
    for (let k = 0; k <= 44; k++) {
      const a = k * .3, r = 14 - k * .24;
      px(CX + Math.cos(a) * r, TOPY + 1 + Math.sin(a) * r * .48, S2);
    }
    line([CX + 14, TOPY + 4, CX + 14, TOPY + 11], 1, S1);
    draw(ell(CX + 14, TOPY + 12, 1.7), S1);
    px(CX + 13, TOPY + 11, C1);
    [27, 37, 47].forEach((x, k) => steam(x, t / 32 + k / 3));
    const g = t % 16;
    if (g < 8) spark(45, 48, g < 2 || g > 5 ? 2 : 3, W, P2);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kinako_soy_latte_iso;
},
function(){
const plush_octopus_flip_iso = (() => {
  // 裏返るタコのぬいぐるみ　12fps・48コマ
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
  const wave = (u, p = T, ph = 0) => Math.sin(u / p * Math.PI * 2 + ph);
  const K = col("#251728");
  const W = col("#fffefd");
  const orb = (cx, cy, r, a, b, c) => (x, y) => {
    const k = (x - cx) + (y - cy) * 1.3;
    return k < -r * .6 ? a : k > r * .55 ? c : b;
  };
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  const [P1, P2, P3, P4, B1, B2, B3, B4, BL] = pal("ffd8e8 ffa4c0 f06c98 b83c70 d4f0ff 84c4ff 4c8ce0 2c54a8 ff5f88");
  function paint(t) {
    let s = 1;
    const blue = t >= 22 && t < 44;
    if (t >= 18 && t < 26) s = Math.abs(Math.cos((t - 18) / 8 * Math.PI));
    if (t >= 40) s = Math.abs(Math.cos((t - 40) / 8 * Math.PI));
    s = Math.max(.14, s);
    const [a, b, c, d] = blue ? [B1, B2, B3, B4] : [P1, P2, P3, P4];
    const sway = s > .9 ? Math.round(wave(t, 16) * 1.4) : 0, hop = -Math.round((1 - s) * 6);
    const X = x => 40 + (x - 40) * s + sway;
    draw(ell(40, 62, 24 * Math.max(.4, s), 10), col("#c4cade"));
    [[-20, -4], [20, -4], [-8, -9], [-21, 8], [21, 8], [-7, 13], [8, 13]].forEach(([dx, dy], i) => {
      const bx = 40 + dx * .35, ex = 40 + dx, ey = 54 + dy + hop + (i % 2 ? sway * .5 : -sway * .5);
      const skin = dy < 0 ? c : orb(X(ex), ey, 6, a, b, c);
      draw(join(cap(X(bx), 45 + hop + dy * .3, X(ex), ey, Math.max(1.4, 4.4 * s)), ell(X(ex + Math.sign(dx) * 2.5), ey + 1, Math.max(1, 3.8 * s), 3)), skin, K);
      if (dy > 0) px(X(ex + Math.sign(dx) * 2.5), ey + 1, a), px(X(ex), ey - 1, a);
    });
    const hx = X(40), hy = 31 + hop;
    draw(join(ell(hx, hy, 21 * s, 20), ell(hx, hy + 9, 19 * s, 12)), (x, y) => {
      const u = (x - hx) / (21 * s), v = (y - hy) / 20, k = u * .5 + v;
      return k > .62 ? d : k > .22 ? c : u + v < -.8 ? a : b;
    }, K);
    if (s <= .5) return;
    draw(rot(ell(X(30), 18 + hop, 5 * s, 2.6), -.55, X(30), 18 + hop), W);
    for (let y = 13; y < 23; y += 3) line([X(43), y + hop, X(43), y + 1 + hop], .4, d);
    for (const [x, y] of [[26, 34], [40, 37]]) {
      draw(ell(X(x), y + hop, 2.8 * s, blue ? 2.4 : 3.6), K);
      px(X(x) - 1, y - 2 + hop + (blue ? 1 : 0), W); px(X(x), y - 2 + hop + (blue ? 1 : 0), W);
    }
    if (blue) {
      line([X(21), 28 + hop, X(29), 31 + hop], .8, K);
      line([X(46), 32 + hop, X(37), 34 + hop], .8, K);
      line([X(29), 46 + hop, X(32), 43 + hop, X(36), 45 + hop], .7, K);
      draw(ell(X(52), 24 + hop, 1.8, 2.4), B1, K);
    } else {
      draw(clip(ell(X(32), 41 + hop, 4.5 * s, 5), box(10, 42 + hop, 50, 8)), BL, K);
      draw(ell(X(20), 39 + hop, 3 * s, 1.6), P3);
      draw(ell(X(47), 43 + hop, 3 * s, 1.6), P3);
    }
    if (t >= 22 && t < 28) { spark(10, 18, 3, W, B3); spark(70, 15, 2, W, B3); }
    if (t >= 44) { spark(10, 18, 2, W, P3); spark(70, 15, 3, W, P3); }
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plush_octopus_flip_iso;
},
function(){
const oriental_kendama_trick_iso = (() => {
  // 競技けん玉の大皿技　12fps・40コマ
  const canvas = document.createElement("canvas");
  const S = 80, T = 40;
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
  function drum(cx, cy, r, h, top, side, edge = K) {
    draw(join(ell(cx, cy, r, r / 2), box(cx - r, cy - h, r * 2 + 1, h + 1), ell(cx, cy - h, r, r / 2)), side, edge);
    draw(ell(cx, cy - h, r, r / 2), top, edge);
  }
  const bands = (cx, r, a, b, c) => x => x < cx - r * .38 ? a : x < cx + r * .34 ? b : c;
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }
  function curve(n, fn) {
    const p = [];
    for (let i = 0; i <= n; i++) p.push(...fn(i / n));
    return p;
  }

  const [W1, W2, W3, W4, R1, R2, R3, Y, Y2, STR] = pal("ffe8b0 f7c878 d0944c 96602c ff8980 f43c49 a81830 ffc629 fff6a8 59587b");
  OX = 40; OY = 56;
  const stem = grab(() => {
    const [ax, ay] = at(-25, 0, 12), [bx, by] = at(20, 0, 12);
    draw(poly(ax - 5, ay - 3, ax + 3, ay - 2, ax + 1, ay + 3), W2, K);
    draw(cap(ax + 2, ay, bx, by, 3.6), (x, y) => (y - ay) - (x - ax) * .5 < -1 ? W1 : (y - ay) - (x - ax) * .5 > 1.5 ? W3 : W2, K);
    draw(ell(bx + 2, by + 1, 6, 9), W2, K);
    draw(ell(bx + 3, by + 1.5, 3.4, 6), W4);
    const tier = (cy, r, h) => drum(36, cy, r, h, W1, bands(36, r, W1, W2, W3));
    tier(69, 11, 6);
    draw(poly(30, 46, 42, 46, 40, 64, 32, 64), bands(36, 6, W1, W2, W3), K);
    draw(poly(21, 39, 51, 39, 42, 50, 30, 50), bands(36, 15, W1, W2, W3), K);
    draw(cut(ell(36, 55, 5.5, 2.8), ell(36, 52, 5.5, 2.8)), bands(36, 6, R1, R2, R3), K);
    draw(ell(36, 39, 15, 7), W1, K);
    draw(ell(36, 39.5, 11, 5), W4);
    draw(ell(36, 41, 9, 3.6), W3);
  });
  const bez = (a, c, b, q) => (1 - q) * (1 - q) * a + 2 * (1 - q) * q * c + q * q * b;
  function paint(t) {
    let x = 36, y = 32;
    if (t >= 14 && t < 20) { const q = ease(t, 13, 20); x = bez(36, 68, 61, q); y = bez(32, 22, 58, q); }
    else if (t >= 20 && t < 28) { x = 61 - Math.round(Math.sin((t - 20) / 8 * Math.PI * 2) * 2); y = 58; }
    else if (t >= 28) { const q = ease(t, 28, 40); x = bez(61, 66, 36, q); y = bez(58, 4, 32, q); }
    x = Math.round(x); y = Math.round(y);
    blit(stem, 0, t < 2 ? 1 : 0);
    const low = t >= 14, hx = low ? x : x + 8, hy = low ? y - 10 : y + 5;
    line(curve(12, q => [bez(43, (43 + hx) / 2 + (low ? 0 : 17), hx, q), bez(54, (54 + hy) / 2 + (low ? 4 : 12), hy, q)]), .4, STR);
    draw(ell(x, y, 10), (i, j) => {
      const a = i - x, b = j - y;
      return a + b * 1.2 < -7 ? R1 : a * .6 + b > 4.5 ? R3 : R2;
    }, K);
    draw(rot(ell(x - 4, y - 5, 2.6, 1.6), -.6, x - 4, y - 5), W);
    draw(ell(x + 1, y + (low ? -8 : 2), 1.8, 1.4), K);
    if (t < 12) {
      const r = t < 3 ? 3 : t < 7 ? 5 : t < 10 ? 3 : 1;
      spark(16, 24, r, Y2, Y);
      spark(57, 18, Math.max(1, r - 1), Y2, Y);
      spark(58, 34, Math.max(1, r - 2), Y2, Y);
      if (t < 5) { line([12, 36, 17, 38], .6, STR); line([52, 28, 57, 26], .6, STR); }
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
return oriental_kendama_trick_iso;
},
function(){
const felt_garland_balls_iso = (() => {
  // 羊毛フェルト玉の飾り　12fps・32コマ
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
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  const [TW, TW2, WD1, WD2, WD3, A1, A2, A3, B1, B2, B3, C1, C2, C3, D1, D2, D3, E1, E2, E3, F1, F2, F3] = pal("c49570 8d5a3a e5ac77 b3774c 8d4f37 ffdbe6 ffa8c0 d9678c d8fff0 98e4c4 58ac8c fff6c8 ffe27a d8a844 ebe0ff c4a8f4 8a6cc8 d8f0ff 96ccff 5a94d8 ffe6d0 ffbc90 d97f5c");
  OX = 40; OY = 26;
  const SETS = [[A1, A2, A3], [B1, B2, B3], [C1, C2, C3], [D1, D2, D3], [E1, E2, E3], [F1, F2, F3]];
  function ball(x, y, c, seed) {
    const [a, b, d] = SETS[c];
    draw(ell(x, y, 5.5), (i, j) => {
      const k = (i - x) + (j - y) * 1.3, n = hash(i - x + 9 + seed * 7, j - y + 9);
      if (k > 4) return n > .85 ? b : d;
      if (k < -4) return n > .75 ? b : a;
      return n > .88 ? a : n < .08 ? d : b;
    }, K);
    px(x - 2, y - 3, W); px(x - 3, y - 2, W);
  }
  function paint(t) {
    line([...at(-24, 0, 4), 42, 7, ...at(24, 0, 4)], .6, TW2);
    draw(ell(42, 7, 1.6), TW, K);
    prism(-30, -3, 0, 60, 5, 5, WD1, WD2, WD3);
    [[-22, [0, 2, 4]], [0, [3, 5, 1]], [22, [4, 0, 3]]].forEach(([u, cs], k) => {
      const [x0, y0] = at(u, 2, 0);
      let lx = x0, ly = y0;
      const pts = [9, 19, 29].map((d, j) => [x0 + Math.round(2.4 * wave(t, T, k * .9 - j * .9) * (j + 1) / 3), y0 + d]);
      for (const [x, y] of pts) { line([lx, ly, x, y], .6, TW2); lx = x; ly = y; }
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
return felt_garland_balls_iso;
},
function(){
const steel_tongue_drum_iso = (() => {
  // 切り込み舌のタンドラム　12fps・32コマ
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
  const ease = (u, a, b) => { const q = Math.max(0, Math.min(1, (u - a) / (b - a))); return q * q * (3 - 2 * q); };
  const K = col("#251728");
  const W = col("#fffefd");
  function drum(cx, cy, r, h, top, side, edge = K) {
    draw(join(ell(cx, cy, r, r / 2), box(cx - r, cy - h, r * 2 + 1, h + 1), ell(cx, cy - h, r, r / 2)), side, edge);
    draw(ell(cx, cy - h, r, r / 2), top, edge);
  }
  const bands = (cx, r, a, b, c) => x => x < cx - r * .38 ? a : x < cx + r * .34 ? b : c;
  const orb = (cx, cy, r, a, b, c) => (x, y) => {
    const k = (x - cx) + (y - cy) * 1.3;
    return k < -r * .6 ? a : k > r * .55 ? c : b;
  };
  const ring = (cx, cy, rx, ry, th = 1) => cut(ell(cx, cy, rx, ry), ell(cx, cy, rx - th, ry - th));
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  const [T0, T1, T2, T3, T4, M1, M2, C1, C2, R1, R2] = pal("0a3844 14606a 1f8a90 3fbcb4 a8f0e0 e8ac60 8d5a3a 3fc8f0 d8ffff f43c49 ff8980");
  const CX = 36, CY = 43, R = 27;
  const pan = grab(() => {
    for (const [x, y] of [[18, 66], [36, 71], [54, 66]]) draw(ell(x, y, 4, 2.6), M2, K);
    drum(CX, CY + 15, R, 15, (x, y) => (x - CX) + (y - CY) * 2 < -30 ? T3 : T2, bands(CX, R, T2, T1, T0));
    draw(clip(cut(ell(CX, CY + 11, R, R / 2), ell(CX, CY + 9, R, R / 2)), box(CX - R, CY + 9, R * 2 + 1, 20)), T3);
    draw(ring(CX, CY, R - 2.5, R / 2 - 1.5), T3);
    for (let k = 0; k < 7; k++) {
      const a = k * Math.PI * 2 / 7 - .45, c = Math.cos(a), s = Math.sin(a) * .5;
      draw(cap(CX + c * 10, CY + s * 10, CX + c * 19, CY + s * 19, 2.3), k === 0 ? T3 : T1, T0);
      px(CX + c * 19, CY + s * 19 - 1, T4);
    }
    draw(ell(CX, CY, 4.5, 2.5), T3, T0);
  });
  function paint(t) {
    blit(pan);
    const hx = 48, hy = 40;
    for (let k = 0; k < 2; k++) {
      const p = (t - k * 6) / 18;
      if (p >= 0 && p < 1) {
        const rx = 5 + p * 14;
        draw(clip(ring(hx, hy, rx, rx * .5, 1.8), ell(CX, CY, R - 1, R / 2 - 1)), p < .55 ? C1 : C2);
      }
    }
    const lift = t < 24 ? 8 * ease(t, 0, 7) : 8 * (1 - ease(t, 25, 32));
    const by = Math.round(hy - 5 - lift);
    draw(cap(hx + 2, by - 2, hx + 14, by - 14, 1.6), M1, K);
    draw(ell(hx, by, 4.8), orb(hx, by, 4.8, R2, R1, R1), K);
    px(hx - 2, by - 2, W);
    if (t < 4) { spark(37, 33, 3 - (t >> 1), W, C1); spark(61, 42, 2, W, C1); }
    for (let k = 0; k < 3; k++) {
      const p = (t / 32 + k / 3) % 1;
      const x = [12, 27, 67][k] + Math.sin(p * 6 + k) * 2, y = 30 - p * 15;
      line([x + 2, y, x + 2, y - 6, x + 4, y - 4], .5, K);
      draw(ell(x, y, 2.2, 1.6), C1, K);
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
return steel_tongue_drum_iso;
},
function(){
const beeswax_honeycomb_block_iso = (() => {
  // 六角模様の蜜蝋板　12fps・32コマ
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

  const [H1, H2, H3, H4, H5, H6] = pal("fff2a0 ffdc4a ffbf2f e8961a be631b 80371c");
  OX = 39; OY = 40;
  const DU = 32, DV = 30, HT = 16;
  function comb(x, y) {
    const a = (x - OX) / 2, b = y - OY + HT;
    const u = b + a, v = b - a;
    let d1 = 99, d2 = 99, ex = 0, ey = 0;
    const j0 = Math.floor(v / 8);
    for (let j = j0 - 1; j <= j0 + 2; j++) {
      const i0 = Math.floor(u / 9);
      for (let i = i0 - 1; i <= i0 + 2; i++) {
        const qx = i * 9 + (j & 1) * 4.5, qy = j * 8, d = Math.hypot(u - qx, v - qy);
        if (d < d1) { d2 = d1; d1 = d; ex = u - qx; ey = v - qy; } else if (d < d2) d2 = d;
      }
    }
    const e = d2 - d1;
    if (e < 1.5) return H1;
    if (e < 2.8) return ex + ey < 0 ? H5 : H2;
    return ex + ey < -1.5 ? H4 : ex + ey > 2 ? H2 : H3;
  }
  const sheet = grab(() => {
    prism(0, 0, 0, DU, DV, HT, comb, H4, H5);
    for (const z of [5, 10]) {
      line([...at(1, DV, z), ...at(DU - 1, DV, z)], .5, H5);
      line([...at(DU, DV - 1, z), ...at(DU, 1, z)], .5, H6);
    }
    for (const [u, len] of [[7, 7], [18, 11], [27, 5]]) {
      const [x, y] = at(u, DV, HT);
      draw(cap(x, y, x, y + len, 1.6), H2, H6);
      px(x - 1, y + len - 1, H1);
    }
    const [x, y] = at(DU, 12, HT);
    draw(cap(x, y, x, y + 8, 1.6), H3, H6);
    line([...at(1, DV, HT), ...at(DU, DV, HT), ...at(DU, 1, HT)], .5, H1);
  });
  function paint(t) {
    blit(sheet);
    const g = (t % 32) * 3 - 14;
    const top = poly(...at(0, 0, HT), ...at(DU, 0, HT), ...at(DU, DV, HT), ...at(0, DV, HT));
    draw(clip(top, poly(g + 14, 0, g + 18, 0, g - 14, 70, g - 18, 70)), (x, y) => (x + y) & 1 ? W : buf[y * S + x]);
    for (let k = 0; k < 6; k++) {
      const p = (t / 32 + k / 6) % 1;
      const x = 15 + k * 10 + Math.sin(p * 6.3 + k) * 3, y = 32 - p * 24;
      spark(x, y, p < .2 || p > .8 ? 1 : 2, H1, H5);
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
return beeswax_honeycomb_block_iso;
},
function(){
const glass_oil_cruet_iso = (() => {
  // 注ぎ口付きオイル瓶　12fps・40コマ
  const canvas = document.createElement("canvas");
  const S = 80, T = 40;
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

  const [GL2, GL3, O1, O2, O3, O4, M1, M2, C1, WD1, WD2, WD3] = pal("d8f0ff eefaff fff2a0 ffd23a e8a010 a86a0a b8c2dc 7d88ac c49570 e5ac77 b3774c 8d4f37");
  OX = 36; OY = 61;
  const CX = 34, BASE = 57;
  const flask = join(ell(CX, BASE, 15, 7.5), poly(CX - 15, BASE, CX - 5, 33, CX + 6, 33, CX + 15, BASE), box(CX - 5, 22, 11, 14));
  const inside = join(ell(CX, BASE, 12.5, 6), poly(CX - 12.5, BASE, CX - 3, 38, CX + 3, 38, CX + 12.5, BASE));
  function paint(t) {
    prism(-16, -16, 0, 32, 32, 3, WD1, WD2, WD3);
    draw(ell(CX + 2, BASE + 2, 16, 8), WD2);
    const u = (t + 20) % 40;
    const a = .2 * (ease(u, 11, 18) - ease(u, 31, 38));
    const spin = (x, y) => [CX + (x - CX) * Math.cos(a) - (y - BASE) * Math.sin(a), BASE + (x - CX) * Math.sin(a) + (y - BASE) * Math.cos(a)];
    const R = s => rot(s, a, CX, BASE);
    draw(R(flask), GL2, K);
    const level = 44, [sx] = spin(CX, level);
    draw(clip(R(inside), box(0, level, 80, 30)), (x, y) => x - y * .15 < 20 ? O2 : x > 42 || y > 60 ? O4 : O3);
    draw(ell(sx, level, 6, 2.2), O1, O3);
    draw(R(cap(CX - 11, 55, CX - 4, 38, .6)), W);
    draw(R(cap(CX - 2, 24, CX - 2, 32, .5)), W);
    draw(R(cap(CX + 9, 50, CX + 12, 57, .6)), O1);
    draw(R(join(ell(CX, 22, 7, 3.5), box(CX - 7, 18, 15, 5), ell(CX, 18, 7, 3.5))), bands(CX, 7, M1, M1, M2), K);
    draw(R(join(cap(CX + 4, 18, CX + 10, 16, 1.8), cap(CX + 10, 16, CX + 19, 19, 1.3))), M1, K);
    draw(R(ell(CX, 18, 7, 3.5)), M1, K);
    draw(R(ell(CX - 1, 16, 3, 2.2)), C1, K);
    const [tx, ty] = spin(CX + 20, 19);
    if (u >= 17 && u < 32) {
      const d = u - 17, y = ty + 2 + d * d * .15 + d * .4;
      if (d < 4) draw(cap(tx, ty, tx, ty + d, .8), O2, K);
      if (y < 55) {
        draw(join(ell(tx, y + 3, 2.6), poly(tx - 2.5, y + 2, tx, y - 3, tx + 2.5, y + 2)), O2, K);
        px(tx - 1, y + 2, W); px(tx - 1, y + 3, O1);
      } else {
        draw(ell(tx, 58, 4, 2), O2, O4);
        spark(tx, 55, u & 1 ? 2 : 3, O1, O4);
      }
    }
    if (t % 20 < 10) spark(58, 40, t % 20 < 3 || t % 20 > 6 ? 2 : 3, W, O3);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glass_oil_cruet_iso;
},
function(){
const shadow_smoke_dash_iso = (() => {
  // 黒煙の瞬間移動残像　12fps・36コマ
  const canvas = document.createElement("canvas");
  const S = 80, T = 36;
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
  const wave = (u, p = T, ph = 0) => Math.sin(u / p * Math.PI * 2 + ph);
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
  const orb = (cx, cy, r, a, b, c) => (x, y) => {
    const k = (x - cx) + (y - cy) * 1.3;
    return k < -r * .6 ? a : k > r * .55 ? c : b;
  };
  const ring = (cx, cy, rx, ry, th = 1) => cut(ell(cx, cy, rx, ry), ell(cx, cy, rx - th, ry - th));
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  const [V0, V1, V2, V3, V4, R1, R2, S1, S2, S3] = pal("170b22 341c50 573084 8a58c4 c4a0f0 ff2a4a ffa0b0 a9b4d4 7d88ac 565576");
  OX = 40; OY = 60;
  const LIST = [[0, 0, 13], [-8, -7, 8], [5, -10, 8], [10, 2, 9], [-7, 8, 9], [6, 8, 8], [-12, 0, 7]];
  const floor = grab(() => {
    prism(-17, -17, 0, 34, 34, 5, S1, S2, S3);
    for (const [u, v] of [[-10, 8], [8, -12], [11, 10], [-12, -6]]) { const [x, y] = at(u, v, 5); line([x - 3, y, x, y + 1, x + 4, y], .5, S2); }
  });
  const puff = (x, y, r, edge) => draw(ell(x, y, r), orb(x, y, r, V3, V2, V1), edge);
  function paint(t) {
    blit(floor);
    let dx = 0, s = 1;
    if (t >= 10 && t < 17) dx = 10 * ease(t, 10, 15);
    else if (t >= 17 && t < 24) { dx = 10; s = 1 - .8 * ease(t, 17, 24); }
    else if (t >= 24) s = .2 + .8 * ease(t, 24, 33);
    const cx = 38 + dx, cy = 33 + dx / 2;
    draw(ell(cx + 2, 56 + dx / 2, 16 * s, 8 * s), V0);
    draw(ring(cx + 2, 56 + dx / 2, 20 * s, 10 * s, 1.6), V2);
    [[-17, -6, 6], [-23, -10, 4.5], [-28, -13, 3]].forEach(([ox, oy, r], k) => puff(cx + ox * (t >= 24 ? s : 1), cy + oy + wave(t, 18, k * 2) * 2, r * (1 + wave(t, 12, -k * 1.7) * .2), K));
    for (let k = 0; k < 3; k++) {
      const x = 8 + k * 3 + ((t * 2) % 6), y = 34 + k * 7;
      line([x, y, x + 8, y + 4], .6, V3);
    }
    if (t >= 24 && t < 33) {
      const p = 1 - ease(t, 24, 33);
      for (let k = 0; k < 6; k++) {
        const a = k * 1.05 + p * 2;
        puff(cx + Math.cos(a) * (8 + 18 * p), cy + Math.sin(a) * (6 + 10 * p), 1.5 + 3 * p, V0);
      }
    }
    const list = LIST.map(([x, y, r], k) => [cx + (x + Math.sin(t / 36 * Math.PI * 4 + k) * 1.3) * s, cy + (y + Math.cos(t / 36 * Math.PI * 4 + k * 2) * 1.3) * s, r * s]);
    draw(join(...list.map(([x, y, r]) => ell(x, y, r))), V1, K);
    for (const [x, y, r] of list) draw(ell(x - .5, y - .5, r - 1.5), orb(x, y, r, V2, V1, V0));
    for (let k = 0; k < 3; k++) {
      for (let i = 0; i < 28; i++) {
        const a = k * 2.1 + t * Math.PI / 18 + i * .09, r = (5 + i * .27 + k * 1.5) * s;
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * .8, c = i > 19 ? V4 : V3;
        px(x, y, c); if (i > 8) px(x + 1, y, c);
      }
    }
    if (s > .45) {
      const blink = t % 36 === 7;
      for (const [ex, ey, dir] of [[0, -1, 1], [11, 2, -1]]) {
        const x = cx + ex * s, y = cy + ey * s;
        draw(ell(x, y, 4 * s, blink ? .6 : 2.8 * s), R1, V0);
        line([x - 4, y - 3 - dir * 1.5, x + 4, y - 3 + dir * 1.5], 1.2, V0);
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
return shadow_smoke_dash_iso;
},
function(){
const mountain_rescue_sled_iso = (() => {
  // 雪山の救助用スノーソリ　12fps・24コマ
  const canvas = document.createElement("canvas");
  const S = 80, T = 24;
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
  function curve(n, fn) {
    const p = [];
    for (let i = 0; i <= n; i++) p.push(...fn(i / n));
    return p;
  }

  const [R1, R2, R3, S1, S2, S3, SN, SN2, SN3, O1, O2, WD1, WD2] = pal("ff6a5a e02a38 8a1a30 e8eefc a9b4d4 59587b eef8ff bfdcf8 8fbce8 ffc04a e07a18 b3774c 8d4f37");
  OX = 39; OY = 50;
  function paint(t) {
    const d = t % 12 < 6 ? 0 : 1;
    prism(-22, -12, -6, 44, 24, 4, SN, SN2, SN3);
    for (let k = 0; k < 4; k++) {
      const u = 18 - ((t * 2 + k * 12) % 40);
      for (const v of [-7.5, 7.5]) line([...at(u, v, -2), ...at(u + 3, v, -2)], .5, SN3);
    }
    const ski = v => {
      prism(-22, v, d, 44, 3, 3, S1, S2, S3);
      draw(cap(...at(22, v + 1.5, d + 1), ...at(26, v + 1.5, d + 6), 1.4), S1, K);
    };
    const strut = v => { for (const u of [-14, 11]) prism(u, v, d + 3, 3, 3, 5, S1, S2, S3); };
    ski(-9); strut(-9); strut(6);
    prism(-20, -8, 8 + d, 40, 16, 9, R1, R2, R3);
    face([[20, 8, 8 + d], [27, 0, 11 + d], [27, 0, 17 + d], [20, 8, 17 + d]], R3);
    face([[20, -8, 17 + d], [27, 0, 17 + d], [20, 8, 17 + d]], R1);
    ski(6);
    line([...at(-18, 8, 15 + d), ...at(18, 8, 15 + d)], .5, R1);
    const bar = (u0, u1, z0, z1) => poly(...at(u0, 8, z0 + d), ...at(u1, 8, z0 + d), ...at(u1, 8, z1 + d), ...at(u0, 8, z1 + d));
    draw(join(bar(-6, 7, 10.5, 14), bar(-2, 3, 8.5, 16)), W, K);
    prism(-13, -6, 17 + d, 26, 12, 6, O1, O2, O2);
    for (const u of [-7, 6]) line([...at(u, -6, 23 + d), ...at(u, 6, 23 + d), ...at(u, 6, 17 + d)], 1.1, WD2);
    for (const v of [-7, 7]) draw(cap(...at(-20, v, 17 + d), ...at(-22, v, 28 + d), 1.3), S2, K);
    draw(cap(...at(-22, -7, 28 + d), ...at(-22, 7, 28 + d), 1.8), WD1, K);
    line(curve(8, q => { const [x, y] = at(27, 0, 14 + d); return [x - q * 4, y + q * 9 + Math.sin(q * Math.PI) * 4]; }), .5, WD2);
    for (let k = 0; k < 3; k++) {
      const p = (t / 12 + k / 3) % 1;
      draw(ell(11 - p * 5, 44 - p * 13, 1 + 2.6 * (1 - p)), W, SN3);
    }
    for (let k = 0; k < 6; k++) {
      const p = (t / 24 + k / 6) % 1;
      const x = 68 - ((k * 19 + p * 30) % 56), y = 9 + p * 16 + (k % 3) * 3;
      px(x, y, SN3); px(x - 1, y, SN3); px(x, y - 1, SN3); px(x + 1, y, SN3); px(x, y + 1, SN3);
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
return mountain_rescue_sled_iso;
},
function(){
const loot_rarity_beam_iso = (() => {
  // 希少戦利品の光柱印　12fps・32コマ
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
  function drum(cx, cy, r, h, top, side, edge = K) {
    draw(join(ell(cx, cy, r, r / 2), box(cx - r, cy - h, r * 2 + 1, h + 1), ell(cx, cy - h, r, r / 2)), side, edge);
    draw(ell(cx, cy - h, r, r / 2), top, edge);
  }
  const bands = (cx, r, a, b, c) => x => x < cx - r * .38 ? a : x < cx + r * .34 ? b : c;
  const orb = (cx, cy, r, a, b, c) => (x, y) => {
    const k = (x - cx) + (y - cy) * 1.3;
    return k < -r * .6 ? a : k > r * .55 ? c : b;
  };
  const ring = (cx, cy, rx, ry, th = 1) => cut(ell(cx, cy, rx, ry), ell(cx, cy, rx - th, ry - th));

  const [V1, V2, V3, Y1, Y2, Y3, Y4, S1, S2, S3] = pal("5a2aa0 9a4ae8 d0a0ff fff6a8 ffd23a e89a14 9a5a10 a9b4d4 7d88ac 565576");
  OX = 40; OY = 58;
  const dais = grab(() => {
    prism(-17, -17, 0, 34, 34, 6, S1, S2, S3);
    prism(-12, -12, 6, 24, 24, 4, S1, S2, S3);
    for (const u of [-9, 0, 9]) {
      face([[u, 17, 2], [u + 2, 17, 2], [u + 2, 17, 4], [u, 17, 4]], V3, V2);
      face([[17, u, 2], [17, u + 2, 2], [17, u + 2, 4], [17, u, 4]], V2, V1);
    }
  });
  const pouch = grab(() => {
    draw(ell(40, 40, 14, 11), orb(40, 40, 14, Y1, Y2, Y3), K);
    draw(poly(35, 32, 46, 32, 43, 27, 37, 27), Y3, K);
    draw(poly(31, 20, 37, 25, 40, 21, 44, 25, 50, 20, 46, 29, 34, 29), Y2, K);
    draw(cap(34, 30, 46, 30, 1.5), V2, K);
    draw(cap(45, 31, 49, 38, 1.1), V2, K);
    draw(poly(40, 35, 46, 41, 40, 47, 34, 41), V2, Y4);
    draw(poly(40, 37, 43, 41, 40, 41, 37, 41), V3);
    draw(cap(29, 40, 32, 35, .6), W);
  });
  function orbit(t, front) {
    for (let k = 0; k < 6; k++) {
      const p = (t / 32 + k / 6) % 1, a = p * Math.PI * 4 + k * 2;
      if ((Math.sin(a) > 0) !== front) continue;
      const x = 40 + Math.cos(a) * 20, y = 46 - p * 33 + Math.sin(a) * 9;
      spark(x, y, p < .15 || p > .85 ? 1 : 2 + (k % 2), Y1, k % 2 ? V1 : Y4);
    }
  }
  function paint(t) {
    blit(dais);
    const w = Math.round(wave(t, 16) * 1.5);
    draw(join(box(26 - w, 7, 29 + w * 2, 42), ell(40, 48, 14 + w, 7)), (x, y) => {
      const d = Math.abs(x - 40);
      if ((x + y + (t >> 1)) & 1) return y < 14 && d > 7 ? 0 : d > 10 ? V2 : d > 4 ? V3 : Y2;
      return d > 10 || y < 20 ? buf[y * S + x] : d > 4 ? V3 : Y1;
    });
    draw(ring(40, 48, 17 + w, 8.5, 2), (x, y) => (x + y + t) % 6 < 3 ? V3 : V2);
    orbit(t, false);
    blit(pouch, 0, wave(t, 32) > 0 ? -1 : 0);
    for (const [u, v] of [[-4, 15], [15, -3], [15, 8]]) {
      const [x, y] = at(u, v, 6);
      drum(x, y, 4, 2, Y1, bands(x, 4, Y2, Y3, Y4));
    }
    orbit(t, true);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return loot_rarity_beam_iso;
}
]);
