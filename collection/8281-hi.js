window.pixelBatch("8281-hi",[
function(){
const raffia_sun_wall_mirror_hi = (() => {
  // 太陽の光芒を編んだラフィア丸壁鏡　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  let G = screen;
  const TAU = Math.PI * 2;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const hexMemo = {};
  function rgb(h) {
    let c = hexMemo[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexMemo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  // 素材：暗い順の色の並び。先頭は輪郭色
  function M(list) {
    const a = list.split(" ").map(h => rgb("#" + h));
    return { ol: a[0], r: a.slice(1) };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // 形：[x0, y0, x1, y1, 内外判定]
  function E(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    return [cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }];
  }
  function Q(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d, (x, y) => {
      let inn = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
      }
      return inn;
    }];
  }
  function R(x0, y0, w, h, r) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1, k = r || 0;
    return [x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      const dx = Math.max(x0 + k - x, x - x1 + k, 0), dy = Math.max(y0 + k - y, y - y1 + k, 0);
      return dx * dx + dy * dy <= k * k + 0.8;
    }];
  }
  function C(x0, y0, x1, y1, r0, r1) {
    const q = r1 === undefined ? r0 : r1, m = Math.max(r0, q) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return [Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (q - r0) * s + 0.3;
      return ex * ex + ey * ey <= w * w;
    }];
  }
  function U(...s) {
    return [Math.min(...s.map(a => a[0])), Math.min(...s.map(a => a[1])), Math.max(...s.map(a => a[2])), Math.max(...s.map(a => a[3])),
      (x, y) => { for (let i = 0; i < s.length; i++) if (s[i][4](x, y)) return true; return false; }];
  }
  function D(a, b) { return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && !b[4](x, y)]; }
  function I(a, b) { return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && b[4](x, y)]; }
  // 折れ線の太い管
  function T(p, r0, r1) {
    const q = r1 === undefined ? r0 : r1, n = p.length - 1, parts = [];
    for (let i = 0; i < n; i++) parts.push(C(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (q - r0) * i / n, r0 + (q - r0) * (i + 1) / n));
    return U(...parts);
  }

  // 質感
  const TX = {
    grain: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.1 : hash(x, y) < 0.06 ? -0.1 : 0),
    woodH: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.12) * 5; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodV: (x, y) => TX.woodH(y, x),
    brush: (x, y) => (noise(x * 0.06, y * 0.9) - 0.5) * 0.15,
    brushV: (x, y) => (noise(x * 0.9, y * 0.06) - 0.5) * 0.15,
    leather: (x, y) => (noise(x * 0.65, y * 0.65) - noise(x * 0.65 - 0.5, y * 0.65 - 0.5)) * 0.22,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 300) % 4 === 0 ? 0.05 : 0) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.9 + y * 0.25, y * 0.34) - 0.5) * 0.34 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    rock: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.24 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? -0.12 : 0),
    soft: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.06
  };

  // 部品を作る：縁からの距離で丸みを付けて陰影を計算する
  const dist = new Float32Array(N), mask = new Uint8Array(N);
  function part(shape, mat, o) {
    o = o || {};
    const x0 = Math.max(2, Math.floor(shape[0])), y0 = Math.max(2, Math.floor(shape[1]));
    const x1 = Math.min(S - 3, Math.ceil(shape[2])), y1 = Math.min(S - 3, Math.ceil(shape[3]));
    const test = shape[4];
    for (let y = y0 - 2; y <= y1 + 2; y++) mask.fill(0, y * S + x0 - 2, y * S + x1 + 3);
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * S + x, inn = x >= x0 && x <= x1 && y >= y0 && y <= y1 && test(x, y);
      mask[i] = inn ? 1 : 0;
      dist[i] = inn ? 99 : 0;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - S] + 1, dist[i - S - 1] + 1.4, dist[i - S + 1] + 1.4);
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * S + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + S] + 1, dist[i + S + 1] + 1.4, dist[i + S - 1] + 1.4);
    }
    const bev = o.bevel === undefined ? 6 : o.bevel, base = o.base === undefined ? 0.56 : o.base;
    const amp = o.amp === undefined ? 0.55 : o.amp, tex = o.tex, add = o.add;
    const gx = o.gx === undefined ? 0.14 : o.gx, gy = o.gy === undefined ? 0.2 : o.gy;
    const w = x1 - x0 || 1, h = y1 - y0 || 1, ramp = mat.r, n = ramp.length;
    const height = d => { if (!bev) return 0; const k = 1 - Math.min(d, bev) / bev; return Math.sqrt(1 - k * k) * bev; };
    const ix = [], col = [], lit = [], ol = [];
    const line = o.ol === false ? 0 : o.ol ? rgb(o.ol) : mat.ol;
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * S + x;
      if (!mask[i]) {
        if (line && (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S])) ol.push(i);
        continue;
      }
      const sx = (height(dist[i + 1]) - height(dist[i - 1])) * 0.5, sy = (height(dist[i + S]) - height(dist[i - S])) * 0.5;
      const len = Math.sqrt(sx * sx + sy * sy + 1);
      let t = base + amp * ((0.5 * sx + 0.62 * sy + 0.6) / len - 0.6);
      t += gx * (0.5 - (x - x0) / w) + gy * (0.5 - (y - y0) / h);
      if (tex) t += tex(x, y);
      if (add) t += add(x, y, dist[i]);
      const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6;
      let k = Math.round(t * (n - 1) + d);
      k = k < 0 ? 0 : k >= n ? n - 1 : k;
      ix.push(i); col.push(ramp[k]); lit.push(ramp[Math.min(n - 1, k + 2)]);
    }
    return { i: Int32Array.from(ix), c: Uint32Array.from(col), h: Uint32Array.from(lit), o: Int32Array.from(ol), line };
  }
  // 部品を貼る。band(x,y)が真の画素は明るくする
  function put(p, dx, dy, band) {
    const d = (dy | 0) * S + (dx | 0);
    for (let k = 0; k < p.o.length; k++) G[p.o[k] + d] = p.line;
    if (band) {
      for (let k = 0; k < p.i.length; k++) { const j = p.i[k] + d; G[j] = band(j % S, (j / S) | 0) ? p.h[k] : p.c[k]; }
    } else {
      for (let k = 0; k < p.i.length; k++) G[p.i[k] + d] = p.c[k];
    }
  }
  function add(shape, mat, o) { put(part(shape, mat, o), 0, 0); }
  const memo = new Map();
  function once(key, make) { let v = memo.get(key); if (!v) memo.set(key, v = make()); return v; }
  function layer(fn) {
    const prev = G, buf = new Uint32Array(N);
    G = buf; fn(); G = prev;
    const ix = [], col = [];
    for (let i = 0; i < N; i++) if (buf[i]) { ix.push(i); col.push(buf[i]); }
    return { i: Int32Array.from(ix), c: Uint32Array.from(col) };
  }
  function show(l, dx, dy, band) {
    const d = (dy | 0) * S + (dx | 0);
    for (let k = 0; k < l.i.length; k++) {
      const j = l.i[k] + d;
      let c = l.c[k];
      if (band && band(j % S, (j / S) | 0)) c = tint(c, 70);
      G[j] = c;
    }
  }
  // 行ごとに横へずらして貼る（揺れ）
  function sway(l, off) {
    for (let k = 0; k < l.i.length; k++) {
      const j = l.i[k], y = (j / S) | 0, x = j % S + Math.round(off(y, j % S));
      if (x > 1 && x < S - 2) G[y * S + x] = l.c[k];
    }
  }
  function tint(c, v) {
    const r = Math.max(0, Math.min(255, (c & 255) + v)), g = Math.max(0, Math.min(255, (c >> 8 & 255) + v));
    const b = Math.max(0, Math.min(255, (c >> 16 & 255) + v * 0.8));
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) G[y * S + x] = typeof c === "string" ? rgb(c) : c;
  }
  function box(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) px(x, y, c);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (k === 1) px(x, y, c); else box(x - (k >> 1), y - (k >> 1), k, k, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      if (!w || w === 1) px(x, y, c); else box(Math.round(x) - (w >> 1), Math.round(y) - (w >> 1), w, w, c);
    }
  }
  // 十字のきらめき（size 1〜7）
  function glint(x, y, size, c, edge) {
    const s = Math.round(size);
    if (s < 1) return;
    x = Math.round(x); y = Math.round(y);
    const e = edge || "#ffe58a";
    for (let k = 1; k <= s; k++) {
      const col = k > s * 0.6 ? e : (c || "#ffffff");
      px(x + k, y, col); px(x - k, y, col); px(x, y + k, col); px(x, y - k, col);
    }
    px(x, y, "#ffffff");
    if (s > 2) { px(x + 1, y + 1, e); px(x - 1, y + 1, e); px(x + 1, y - 1, e); px(x - 1, y - 1, e); }
  }
  function twinkle(f, at, x, y, size, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) glint(x, y, size * Math.sin((t + 0.5) / 12 * Math.PI), c, edge);
  }
  // くねって昇る湯気
  function steam(x, y, h, f, seed, amp) {
    for (let k = 0; k <= h; k++) {
      const u = k / h, phase = ((k - f + seed * 17) % 24 + 24) % 24;
      if (phase >= 17) continue;
      const sx = x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * (amp || 6) * (0.3 + u * 0.7);
      const w = Math.max(1, Math.round(Math.sin((phase + 0.5) / 17 * Math.PI) * (1 - u * 0.45) * 4));
      const X = Math.round(sx - w / 2), Y = y - k;
      px(X - 1, Y, "#8f89ac"); px(X + w, Y, "#8f89ac");
      for (let i = 0; i < w; i++) px(X + i, Y, i === w - 1 && w > 1 ? "#cfd2ea" : "#ffffff");
    }
  }
  function flush() { ctx.putImageData(image, 0, 0); return canvas; }
  function clear() { G = screen; screen.fill(0); }
  const wrap = frame => ((Math.floor(frame) % 48) + 48) % 48;

  const straw = M("4a2a14 7a4a1c 9c6a28 be8a38 d8aa50 ecca74 fae6a4 fff6d0");
  const strawD = M("3a1e10 5c3414 7c4c1e 9a662a b4823a cc9e52");
  const glass = M("1c2448 2c4474 3a6498 508abc 72aed8 9cd0ec c8ecfa f2fdff");
  const twine = M("301808 5a3010 80481a a26628");

  function rays(n) {
    const ph = n * TAU / 12;
    const pt = (a, r) => [82 + Math.cos(a) * r, 82 + Math.sin(a) * r];
    for (let i = 0; i < 12; i++) {
      const a = (i + 0.5) * TAU / 12 + Math.sin(ph + i * 1.9) * 0.03;
      const L = 57 + Math.sin(ph + i * 1.1) * 1.2;
      add(Q([pt(a - 0.17, 36), pt(a - 0.09, L - 6), pt(a, L), pt(a + 0.09, L - 6), pt(a + 0.17, 36)]), strawD, { bevel: 4, tex: TX.fur });
      for (let k = -2; k <= 2; k++) path([pt(a + k * 0.055, 38), pt(a + k * 0.022, L - 4)], k < 1 ? "#cc9e52" : "#5c3414");
    }
    for (let i = 0; i < 12; i++) {
      const s = Math.sin(ph + i * 2.3) * 0.035;
      const a = i * TAU / 12 + s, L = 69 + Math.sin(ph + i * 1.7) * 1;
      const shape = Q([pt(a - 0.13, 36), pt(a - 0.14, 50), pt(a - 0.05, 62), pt(a, L), pt(a + 0.05, 62), pt(a + 0.14, 50), pt(a + 0.13, 36)]);
      add(shape, straw, { bevel: 6, base: 0.6, tex: (x, y) => (noise(x * 0.8, y * 0.8) - 0.5) * 0.14 });
      for (let k = -3; k <= 3; k++) {
        path([pt(a + k * 0.036, 38), pt(a + k * 0.036, 50), pt(a + k * 0.007, L - 4)], k < 0 ? "#fae6a4" : k > 0 ? "#9c6a28" : "#ecca74");
      }
      for (const r of [47, 51]) {
        path([pt(a - 0.14, r), pt(a, r + 2), pt(a + 0.14, r)], "#80481a", 2);
        path([pt(a - 0.12, r - 1), pt(a, r + 1)], "#ecca74");
      }
    }
  }
  const variant = n => once(n, () => layer(() => rays(n)));
  variant(0);
  const centre = layer(() => {
    add(E(82, 82, 39, 39), straw, { bevel: 9, base: 0.52 });
    for (let i = 0; i < 40; i++) {
      const a = i * TAU / 40;
      add(E(82 + Math.cos(a) * 34, 82 + Math.sin(a) * 34, 5.2, 3.2, a + 2.2), i % 2 ? straw : strawD, { bevel: 3, base: 0.62, gx: 0, gy: 0 });
    }
    for (let i = 0; i < 40; i++) {
      const a = (i + 0.5) * TAU / 40;
      seg(82 + Math.cos(a) * 30, 82 + Math.sin(a) * 30, 82 + Math.cos(a + 0.08) * 38, 82 + Math.sin(a + 0.08) * 38, "#80481a");
    }
    add(E(82, 82, 29, 29), twine, { bevel: 4, base: 0.6 });
  });
  const mirror = part(E(82, 82, 24, 24), glass, {
    bevel: 5, base: 0.58, gx: 0.3, gy: 0.5,
    add: (x, y) => (noise(x * 0.04 + y * 0.04, y * 0.1) - 0.5) * 0.1 + (y > 92 + Math.sin(x * 0.1) * 2 ? -0.14 : 0)
  });
  return function(frame = 0) {
    const f = wrap(frame);
    clear();
    show(variant(f % 12), 0, 0);
    show(centre, 0, 0);
    const pos = f * 2.5 + 110;
    put(mirror, 0, 0, (x, y) => {
      const s = x + y - pos;
      return (s >= 0 && s < 9) || (s >= 13 && s < 16);
    });
    arc(82, 82, 21, 21, Math.PI * 1.05, Math.PI * 1.45, "#f2fdff", 2);
    arc(82, 82, 21, 21, Math.PI * 0.15, Math.PI * 0.35, "#9cd0ec");
    twinkle(f, 10, 72, 70, 7, "#ffffff", "#bfe8ff");
    twinkle(f, 34, 95, 93, 4, "#ffffff", "#bfe8ff");
    twinkle(f, 22, 45, 45, 5);
    twinkle(f, 46, 124, 116, 5);
    return flush();
  };
})();
return raffia_sun_wall_mirror_hi;
},
function(){
const raw_damascus_steel_billet_hi = (() => {
  // 波紋鋼の層が光る鍛造ダマスカス鋼塊　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  let G = screen;
  const TAU = Math.PI * 2;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const hexMemo = {};
  function rgb(h) {
    let c = hexMemo[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexMemo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  // 素材：暗い順の色の並び。先頭は輪郭色
  function M(list) {
    const a = list.split(" ").map(h => rgb("#" + h));
    return { ol: a[0], r: a.slice(1) };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // 形：[x0, y0, x1, y1, 内外判定]
  function E(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    return [cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }];
  }
  function Q(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d, (x, y) => {
      let inn = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
      }
      return inn;
    }];
  }
  function R(x0, y0, w, h, r) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1, k = r || 0;
    return [x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      const dx = Math.max(x0 + k - x, x - x1 + k, 0), dy = Math.max(y0 + k - y, y - y1 + k, 0);
      return dx * dx + dy * dy <= k * k + 0.8;
    }];
  }
  function C(x0, y0, x1, y1, r0, r1) {
    const q = r1 === undefined ? r0 : r1, m = Math.max(r0, q) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return [Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (q - r0) * s + 0.3;
      return ex * ex + ey * ey <= w * w;
    }];
  }
  function U(...s) {
    return [Math.min(...s.map(a => a[0])), Math.min(...s.map(a => a[1])), Math.max(...s.map(a => a[2])), Math.max(...s.map(a => a[3])),
      (x, y) => { for (let i = 0; i < s.length; i++) if (s[i][4](x, y)) return true; return false; }];
  }
  function D(a, b) { return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && !b[4](x, y)]; }
  function I(a, b) { return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && b[4](x, y)]; }
  // 折れ線の太い管
  function T(p, r0, r1) {
    const q = r1 === undefined ? r0 : r1, n = p.length - 1, parts = [];
    for (let i = 0; i < n; i++) parts.push(C(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (q - r0) * i / n, r0 + (q - r0) * (i + 1) / n));
    return U(...parts);
  }

  // 質感
  const TX = {
    grain: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.1 : hash(x, y) < 0.06 ? -0.1 : 0),
    woodH: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.12) * 5; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodV: (x, y) => TX.woodH(y, x),
    brush: (x, y) => (noise(x * 0.06, y * 0.9) - 0.5) * 0.15,
    brushV: (x, y) => (noise(x * 0.9, y * 0.06) - 0.5) * 0.15,
    leather: (x, y) => (noise(x * 0.65, y * 0.65) - noise(x * 0.65 - 0.5, y * 0.65 - 0.5)) * 0.22,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 300) % 4 === 0 ? 0.05 : 0) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.9 + y * 0.25, y * 0.34) - 0.5) * 0.34 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    rock: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.24 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? -0.12 : 0),
    soft: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.06
  };

  // 部品を作る：縁からの距離で丸みを付けて陰影を計算する
  const dist = new Float32Array(N), mask = new Uint8Array(N);
  function part(shape, mat, o) {
    o = o || {};
    const x0 = Math.max(2, Math.floor(shape[0])), y0 = Math.max(2, Math.floor(shape[1]));
    const x1 = Math.min(S - 3, Math.ceil(shape[2])), y1 = Math.min(S - 3, Math.ceil(shape[3]));
    const test = shape[4];
    for (let y = y0 - 2; y <= y1 + 2; y++) mask.fill(0, y * S + x0 - 2, y * S + x1 + 3);
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * S + x, inn = x >= x0 && x <= x1 && y >= y0 && y <= y1 && test(x, y);
      mask[i] = inn ? 1 : 0;
      dist[i] = inn ? 99 : 0;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - S] + 1, dist[i - S - 1] + 1.4, dist[i - S + 1] + 1.4);
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * S + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + S] + 1, dist[i + S + 1] + 1.4, dist[i + S - 1] + 1.4);
    }
    const bev = o.bevel === undefined ? 6 : o.bevel, base = o.base === undefined ? 0.56 : o.base;
    const amp = o.amp === undefined ? 0.55 : o.amp, tex = o.tex, add = o.add;
    const gx = o.gx === undefined ? 0.14 : o.gx, gy = o.gy === undefined ? 0.2 : o.gy;
    const w = x1 - x0 || 1, h = y1 - y0 || 1, ramp = mat.r, n = ramp.length;
    const height = d => { if (!bev) return 0; const k = 1 - Math.min(d, bev) / bev; return Math.sqrt(1 - k * k) * bev; };
    const ix = [], col = [], lit = [], ol = [];
    const line = o.ol === false ? 0 : o.ol ? rgb(o.ol) : mat.ol;
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * S + x;
      if (!mask[i]) {
        if (line && (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S])) ol.push(i);
        continue;
      }
      const sx = (height(dist[i + 1]) - height(dist[i - 1])) * 0.5, sy = (height(dist[i + S]) - height(dist[i - S])) * 0.5;
      const len = Math.sqrt(sx * sx + sy * sy + 1);
      let t = base + amp * ((0.5 * sx + 0.62 * sy + 0.6) / len - 0.6);
      t += gx * (0.5 - (x - x0) / w) + gy * (0.5 - (y - y0) / h);
      if (tex) t += tex(x, y);
      if (add) t += add(x, y, dist[i]);
      const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6;
      let k = Math.round(t * (n - 1) + d);
      k = k < 0 ? 0 : k >= n ? n - 1 : k;
      ix.push(i); col.push(ramp[k]); lit.push(ramp[Math.min(n - 1, k + 2)]);
    }
    return { i: Int32Array.from(ix), c: Uint32Array.from(col), h: Uint32Array.from(lit), o: Int32Array.from(ol), line };
  }
  // 部品を貼る。band(x,y)が真の画素は明るくする
  function put(p, dx, dy, band) {
    const d = (dy | 0) * S + (dx | 0);
    for (let k = 0; k < p.o.length; k++) G[p.o[k] + d] = p.line;
    if (band) {
      for (let k = 0; k < p.i.length; k++) { const j = p.i[k] + d; G[j] = band(j % S, (j / S) | 0) ? p.h[k] : p.c[k]; }
    } else {
      for (let k = 0; k < p.i.length; k++) G[p.i[k] + d] = p.c[k];
    }
  }
  function add(shape, mat, o) { put(part(shape, mat, o), 0, 0); }
  const memo = new Map();
  function once(key, make) { let v = memo.get(key); if (!v) memo.set(key, v = make()); return v; }
  function layer(fn) {
    const prev = G, buf = new Uint32Array(N);
    G = buf; fn(); G = prev;
    const ix = [], col = [];
    for (let i = 0; i < N; i++) if (buf[i]) { ix.push(i); col.push(buf[i]); }
    return { i: Int32Array.from(ix), c: Uint32Array.from(col) };
  }
  function show(l, dx, dy, band) {
    const d = (dy | 0) * S + (dx | 0);
    for (let k = 0; k < l.i.length; k++) {
      const j = l.i[k] + d;
      let c = l.c[k];
      if (band && band(j % S, (j / S) | 0)) c = tint(c, 70);
      G[j] = c;
    }
  }
  // 行ごとに横へずらして貼る（揺れ）
  function sway(l, off) {
    for (let k = 0; k < l.i.length; k++) {
      const j = l.i[k], y = (j / S) | 0, x = j % S + Math.round(off(y, j % S));
      if (x > 1 && x < S - 2) G[y * S + x] = l.c[k];
    }
  }
  function tint(c, v) {
    const r = Math.max(0, Math.min(255, (c & 255) + v)), g = Math.max(0, Math.min(255, (c >> 8 & 255) + v));
    const b = Math.max(0, Math.min(255, (c >> 16 & 255) + v * 0.8));
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) G[y * S + x] = typeof c === "string" ? rgb(c) : c;
  }
  function box(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) px(x, y, c);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (k === 1) px(x, y, c); else box(x - (k >> 1), y - (k >> 1), k, k, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      if (!w || w === 1) px(x, y, c); else box(Math.round(x) - (w >> 1), Math.round(y) - (w >> 1), w, w, c);
    }
  }
  // 十字のきらめき（size 1〜7）
  function glint(x, y, size, c, edge) {
    const s = Math.round(size);
    if (s < 1) return;
    x = Math.round(x); y = Math.round(y);
    const e = edge || "#ffe58a";
    for (let k = 1; k <= s; k++) {
      const col = k > s * 0.6 ? e : (c || "#ffffff");
      px(x + k, y, col); px(x - k, y, col); px(x, y + k, col); px(x, y - k, col);
    }
    px(x, y, "#ffffff");
    if (s > 2) { px(x + 1, y + 1, e); px(x - 1, y + 1, e); px(x + 1, y - 1, e); px(x - 1, y - 1, e); }
  }
  function twinkle(f, at, x, y, size, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) glint(x, y, size * Math.sin((t + 0.5) / 12 * Math.PI), c, edge);
  }
  // くねって昇る湯気
  function steam(x, y, h, f, seed, amp) {
    for (let k = 0; k <= h; k++) {
      const u = k / h, phase = ((k - f + seed * 17) % 24 + 24) % 24;
      if (phase >= 17) continue;
      const sx = x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * (amp || 6) * (0.3 + u * 0.7);
      const w = Math.max(1, Math.round(Math.sin((phase + 0.5) / 17 * Math.PI) * (1 - u * 0.45) * 4));
      const X = Math.round(sx - w / 2), Y = y - k;
      px(X - 1, Y, "#8f89ac"); px(X + w, Y, "#8f89ac");
      for (let i = 0; i < w; i++) px(X + i, Y, i === w - 1 && w > 1 ? "#cfd2ea" : "#ffffff");
    }
  }
  function flush() { ctx.putImageData(image, 0, 0); return canvas; }
  function clear() { G = screen; screen.fill(0); }
  const wrap = frame => ((Math.floor(frame) % 48) + 48) % 48;

  const dark = M("0c0c18 161624 222236 30324a 40445e 545a76");
  const light = M("0c0c18 5a607e 7c849e a0a8c0 c2cadc e0e8f2 ffffff");
  const front = Q([[12, 76], [116, 98], [116, 138], [12, 114]]);
  const top = Q([[12, 76], [46, 44], [152, 62], [116, 98]]);
  const side = Q([[116, 98], [152, 62], [152, 102], [116, 138]]);
  // 面ごとの波紋模様
  const waveF = (x, y) => {
    const v = y - (x - 12) * 0.2 + Math.sin(x * 0.11 + noise(x * 0.05, y * 0.06) * 6) * 4.5 + noise(x * 0.09, y * 0.09) * 15;
    return ((v % 9) + 9) % 9;
  };
  const waveT = (x, y) => {
    const u = x + (y - 70) * 0.9, v = (y - 70) * 2.2 - (x - 80) * 0.36;
    let r = 999;
    for (const c of [[48, 4], [104, -6], [150, 8]]) r = Math.min(r, Math.hypot(u - c[0], v * 0.8 - c[1]));
    return (((r + noise(x * 0.08, y * 0.12) * 14) % 8) + 8) % 8;
  };
  const waveS = (x, y) => {
    const v = y + (x - 116) * 0.95 + Math.sin(x * 0.3) * 2 + noise(x * 0.1, y * 0.1) * 13;
    return ((v % 8) + 8) % 8;
  };
  const pattern = (face, wave, w) => I(face, [face[0], face[1], face[2], face[3], (x, y) => wave(x, y) < w]);
  const faces = [
    [front, waveF, 4.2, 0.46], [top, waveT, 4, 0.66], [side, waveS, 3.2, 0.28]
  ];
  const parts = [];
  for (const [shape, wave, width, base] of faces) {
    parts.push(part(shape, dark, { bevel: 3, base, tex: TX.brush, gx: 0.2 }));
    parts.push(part(pattern(shape, wave, width), light, {
      bevel: 2, base, ol: false, gx: 0.3, gy: 0.16,
      add: (x, y) => (wave(x, y) < 1.2 ? 0.14 : wave(x, y) > width - 1 ? -0.16 : 0) + TX.brush(x, y)
    }));
  }
  const edges = layer(() => {
    path([[14, 77], [115, 98]], "#e0e8f2");
    path([[14, 76], [46, 46], [149, 63]], "#c2cadc");
    path([[117, 98], [150, 64]], "#a0a8c0");
    path([[115, 100], [115, 135]], "#7c849e");
    for (let k = 0; k < 60; k++) {
      const x = 16 + hash(k, 1) * 96, y = 76 + (x - 12) * 0.22 + 4 + hash(1, k) * 32;
      px(x, y, k % 3 ? "#0c0c18" : "#e0e8f2");
    }
  });
  return function(frame = 0) {
    const f = wrap(frame);
    clear();
    const pos = f * 5 - 2;
    const band = (x, y) => {
      const s = x + y * 0.6 - pos - 30;
      return (s >= 0 && s < 15) || (s >= 21 && s < 25);
    };
    for (const p of parts) put(p, 0, 0, band);
    show(edges, 0, 0, band);
    twinkle(f, 3, 46, 46, 7, "#ffffff", "#bfe0ff");
    twinkle(f, 19, 116, 99, 7, "#ffffff", "#bfe0ff");
    twinkle(f, 33, 88, 70, 5, "#ffffff", "#bfe0ff");
    twinkle(f, 40, 40, 104, 4, "#ffffff", "#bfe0ff");
    return flush();
  };
})();
return raw_damascus_steel_billet_hi;
},
function(){
const turkish_saz_baglama_hi = (() => {
  // 細長い棹と丸胴が優雅なトルコ弦楽器サズ　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  let G = screen;
  const TAU = Math.PI * 2;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const hexMemo = {};
  function rgb(h) {
    let c = hexMemo[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexMemo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  // 素材：暗い順の色の並び。先頭は輪郭色
  function M(list) {
    const a = list.split(" ").map(h => rgb("#" + h));
    return { ol: a[0], r: a.slice(1) };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // 形：[x0, y0, x1, y1, 内外判定]
  function E(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    return [cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }];
  }
  function Q(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d, (x, y) => {
      let inn = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
      }
      return inn;
    }];
  }
  function R(x0, y0, w, h, r) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1, k = r || 0;
    return [x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      const dx = Math.max(x0 + k - x, x - x1 + k, 0), dy = Math.max(y0 + k - y, y - y1 + k, 0);
      return dx * dx + dy * dy <= k * k + 0.8;
    }];
  }
  function C(x0, y0, x1, y1, r0, r1) {
    const q = r1 === undefined ? r0 : r1, m = Math.max(r0, q) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return [Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (q - r0) * s + 0.3;
      return ex * ex + ey * ey <= w * w;
    }];
  }
  function U(...s) {
    return [Math.min(...s.map(a => a[0])), Math.min(...s.map(a => a[1])), Math.max(...s.map(a => a[2])), Math.max(...s.map(a => a[3])),
      (x, y) => { for (let i = 0; i < s.length; i++) if (s[i][4](x, y)) return true; return false; }];
  }
  function D(a, b) { return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && !b[4](x, y)]; }
  function I(a, b) { return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && b[4](x, y)]; }
  // 折れ線の太い管
  function T(p, r0, r1) {
    const q = r1 === undefined ? r0 : r1, n = p.length - 1, parts = [];
    for (let i = 0; i < n; i++) parts.push(C(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (q - r0) * i / n, r0 + (q - r0) * (i + 1) / n));
    return U(...parts);
  }

  // 質感
  const TX = {
    grain: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.1 : hash(x, y) < 0.06 ? -0.1 : 0),
    woodH: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.12) * 5; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodV: (x, y) => TX.woodH(y, x),
    brush: (x, y) => (noise(x * 0.06, y * 0.9) - 0.5) * 0.15,
    brushV: (x, y) => (noise(x * 0.9, y * 0.06) - 0.5) * 0.15,
    leather: (x, y) => (noise(x * 0.65, y * 0.65) - noise(x * 0.65 - 0.5, y * 0.65 - 0.5)) * 0.22,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 300) % 4 === 0 ? 0.05 : 0) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.9 + y * 0.25, y * 0.34) - 0.5) * 0.34 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    rock: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.24 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? -0.12 : 0),
    soft: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.06
  };

  // 部品を作る：縁からの距離で丸みを付けて陰影を計算する
  const dist = new Float32Array(N), mask = new Uint8Array(N);
  function part(shape, mat, o) {
    o = o || {};
    const x0 = Math.max(2, Math.floor(shape[0])), y0 = Math.max(2, Math.floor(shape[1]));
    const x1 = Math.min(S - 3, Math.ceil(shape[2])), y1 = Math.min(S - 3, Math.ceil(shape[3]));
    const test = shape[4];
    for (let y = y0 - 2; y <= y1 + 2; y++) mask.fill(0, y * S + x0 - 2, y * S + x1 + 3);
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * S + x, inn = x >= x0 && x <= x1 && y >= y0 && y <= y1 && test(x, y);
      mask[i] = inn ? 1 : 0;
      dist[i] = inn ? 99 : 0;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - S] + 1, dist[i - S - 1] + 1.4, dist[i - S + 1] + 1.4);
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * S + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + S] + 1, dist[i + S + 1] + 1.4, dist[i + S - 1] + 1.4);
    }
    const bev = o.bevel === undefined ? 6 : o.bevel, base = o.base === undefined ? 0.56 : o.base;
    const amp = o.amp === undefined ? 0.55 : o.amp, tex = o.tex, add = o.add;
    const gx = o.gx === undefined ? 0.14 : o.gx, gy = o.gy === undefined ? 0.2 : o.gy;
    const w = x1 - x0 || 1, h = y1 - y0 || 1, ramp = mat.r, n = ramp.length;
    const height = d => { if (!bev) return 0; const k = 1 - Math.min(d, bev) / bev; return Math.sqrt(1 - k * k) * bev; };
    const ix = [], col = [], lit = [], ol = [];
    const line = o.ol === false ? 0 : o.ol ? rgb(o.ol) : mat.ol;
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * S + x;
      if (!mask[i]) {
        if (line && (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S])) ol.push(i);
        continue;
      }
      const sx = (height(dist[i + 1]) - height(dist[i - 1])) * 0.5, sy = (height(dist[i + S]) - height(dist[i - S])) * 0.5;
      const len = Math.sqrt(sx * sx + sy * sy + 1);
      let t = base + amp * ((0.5 * sx + 0.62 * sy + 0.6) / len - 0.6);
      t += gx * (0.5 - (x - x0) / w) + gy * (0.5 - (y - y0) / h);
      if (tex) t += tex(x, y);
      if (add) t += add(x, y, dist[i]);
      const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6;
      let k = Math.round(t * (n - 1) + d);
      k = k < 0 ? 0 : k >= n ? n - 1 : k;
      ix.push(i); col.push(ramp[k]); lit.push(ramp[Math.min(n - 1, k + 2)]);
    }
    return { i: Int32Array.from(ix), c: Uint32Array.from(col), h: Uint32Array.from(lit), o: Int32Array.from(ol), line };
  }
  // 部品を貼る。band(x,y)が真の画素は明るくする
  function put(p, dx, dy, band) {
    const d = (dy | 0) * S + (dx | 0);
    for (let k = 0; k < p.o.length; k++) G[p.o[k] + d] = p.line;
    if (band) {
      for (let k = 0; k < p.i.length; k++) { const j = p.i[k] + d; G[j] = band(j % S, (j / S) | 0) ? p.h[k] : p.c[k]; }
    } else {
      for (let k = 0; k < p.i.length; k++) G[p.i[k] + d] = p.c[k];
    }
  }
  function add(shape, mat, o) { put(part(shape, mat, o), 0, 0); }
  const memo = new Map();
  function once(key, make) { let v = memo.get(key); if (!v) memo.set(key, v = make()); return v; }
  function layer(fn) {
    const prev = G, buf = new Uint32Array(N);
    G = buf; fn(); G = prev;
    const ix = [], col = [];
    for (let i = 0; i < N; i++) if (buf[i]) { ix.push(i); col.push(buf[i]); }
    return { i: Int32Array.from(ix), c: Uint32Array.from(col) };
  }
  function show(l, dx, dy, band) {
    const d = (dy | 0) * S + (dx | 0);
    for (let k = 0; k < l.i.length; k++) {
      const j = l.i[k] + d;
      let c = l.c[k];
      if (band && band(j % S, (j / S) | 0)) c = tint(c, 70);
      G[j] = c;
    }
  }
  // 行ごとに横へずらして貼る（揺れ）
  function sway(l, off) {
    for (let k = 0; k < l.i.length; k++) {
      const j = l.i[k], y = (j / S) | 0, x = j % S + Math.round(off(y, j % S));
      if (x > 1 && x < S - 2) G[y * S + x] = l.c[k];
    }
  }
  function tint(c, v) {
    const r = Math.max(0, Math.min(255, (c & 255) + v)), g = Math.max(0, Math.min(255, (c >> 8 & 255) + v));
    const b = Math.max(0, Math.min(255, (c >> 16 & 255) + v * 0.8));
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) G[y * S + x] = typeof c === "string" ? rgb(c) : c;
  }
  function box(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) px(x, y, c);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (k === 1) px(x, y, c); else box(x - (k >> 1), y - (k >> 1), k, k, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      if (!w || w === 1) px(x, y, c); else box(Math.round(x) - (w >> 1), Math.round(y) - (w >> 1), w, w, c);
    }
  }
  // 十字のきらめき（size 1〜7）
  function glint(x, y, size, c, edge) {
    const s = Math.round(size);
    if (s < 1) return;
    x = Math.round(x); y = Math.round(y);
    const e = edge || "#ffe58a";
    for (let k = 1; k <= s; k++) {
      const col = k > s * 0.6 ? e : (c || "#ffffff");
      px(x + k, y, col); px(x - k, y, col); px(x, y + k, col); px(x, y - k, col);
    }
    px(x, y, "#ffffff");
    if (s > 2) { px(x + 1, y + 1, e); px(x - 1, y + 1, e); px(x + 1, y - 1, e); px(x - 1, y - 1, e); }
  }
  function twinkle(f, at, x, y, size, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) glint(x, y, size * Math.sin((t + 0.5) / 12 * Math.PI), c, edge);
  }
  // くねって昇る湯気
  function steam(x, y, h, f, seed, amp) {
    for (let k = 0; k <= h; k++) {
      const u = k / h, phase = ((k - f + seed * 17) % 24 + 24) % 24;
      if (phase >= 17) continue;
      const sx = x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * (amp || 6) * (0.3 + u * 0.7);
      const w = Math.max(1, Math.round(Math.sin((phase + 0.5) / 17 * Math.PI) * (1 - u * 0.45) * 4));
      const X = Math.round(sx - w / 2), Y = y - k;
      px(X - 1, Y, "#8f89ac"); px(X + w, Y, "#8f89ac");
      for (let i = 0; i < w; i++) px(X + i, Y, i === w - 1 && w > 1 ? "#cfd2ea" : "#ffffff");
    }
  }
  function flush() { ctx.putImageData(image, 0, 0); return canvas; }
  function clear() { G = screen; screen.fill(0); }
  const wrap = frame => ((Math.floor(frame) % 48) + 48) % 48;

  const walnut = M("1e0a0a 36140c 522010 6e3014 8c441a a85a24 c47634");
  const maple = M("3a1810 8a5424 aa7030 c68e44 dcaa5e eec680 fade9e");
  const spruce = M("3a1810 9a5c28 bc7c36 d89c4c ecba66 f8d486 ffe8aa");
  const ebony = M("0e0810 1c1018 2e1c24 442c34 604248");
  const pearl = M("3a2030 9a90b0 c4bcd8 e4e0f0 ffffff");
  const gold = M("4a2410 8a5210 c08418 e8b42c ffdc60 fff4b0");

  const bowl = E(47, 112, 36, 37, -0.75);
  const base = layer(() => {
    add(U(bowl, Q([[14, 100], [72, 80], [86, 98], [62, 142]])), walnut, { bevel: 16, tex: TX.woodV, base: 0.5 });
    // 胴の寄せ木の縞
    for (let k = 0; k < 7; k++) {
      const off = k * 6;
      const p = spline([[78 - off * 0.2, 83 - off * 0.1], [44 - off * 0.9, 94 + off * 0.1], [18 + off * 0.1, 118 + off * 0.7], [30 + off * 1.2, 140 + off * 0.2], [62 + off * 0.3, 141 - off * 0.8]], 40);
      for (const q of p) if (bowl[4](q[0], q[1]) && bowl[4](q[0] + 2, q[1] - 2)) { px(q[0], q[1], k % 2 ? "#eec680" : "#36140c"); px(q[0] + 1, q[1], k % 2 ? "#aa7030" : "#8c441a"); }
    }
    const face = U(E(53, 109, 29, 28), Q([[34, 90], [73, 77], [87, 90], [75, 122]]));
    add(face, walnut, { bevel: 3, base: 0.34 });
    add(U(E(53, 109, 26, 25), Q([[37, 92], [73, 79], [85, 90], [73, 118]])), spruce, {
      bevel: 5, base: 0.64, gy: 0.3, gx: 0.2,
      tex: (x, y) => { const g = (x * 0.72 + y * 0.69) * 0.42 + noise(x * 0.08, y * 0.08) * 1.6; return (g - Math.floor(g) < 0.25 ? -0.11 : 0.02); }
    });
    // 響き穴と飾り
    add(E(60, 101, 8, 8), maple, { bevel: 3 });
    disc(60, 101, 5.5, "#1e0a0a");
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8; disc(60 + Math.cos(a) * 7, 101 + Math.sin(a) * 7, 0.6, "#36140c"); }
    seg(55, 101, 65, 101, "#8c441a"); seg(60, 96, 60, 106, "#8c441a");
    add(Q([[29, 120], [35, 115], [49, 130], [43, 135]]), ebony, { bevel: 3 });
    path([[32, 119], [45, 132]], "#eec680");
    // 棹
    add(C(70, 91, 133, 26, 6.4, 4.6), maple, { bevel: 5, tex: (x, y) => TX.woodH((x - y) * 0.7, (x + y) * 0.7) });
    add(C(73, 88, 132, 27, 3.2, 2.4), walnut, { bevel: 2, ol: false, base: 0.42 });
    for (let i = 0; i < 14; i++) {
      const u = 1 - Math.pow(0.91, i + 1), x = 134 - u * 76, y = 25 + u * 78;
      seg(x - 4, y - 4, x + 4, y + 4, i % 2 ? "#e4e0f0" : "#c4bcd8");
    }
    add(C(130, 29, 145, 15, 5.6, 4.4), walnut, { bevel: 5, tex: TX.woodH });
    add(E(145, 15, 4.4, 4.4), ebony, { bevel: 3 });
    for (const p of [[132, 27, -1], [140, 19, -1], [137, 23, 1], [144, 17, 1]]) {
      const s = p[2], ex = p[0] + s * 8, ey = p[1] + s * 8;
      add(C(p[0] + s * 3, p[1] + s * 3, ex, ey, 1.6), maple, { bevel: 2 });
      add(E(ex + s * 1.5, ey + s * 1.5, 4.6, 3, -0.8), walnut, { bevel: 3 });
      disc(ex + s * 1.5, ey + s * 1.5, 1, "#ffdc60");
    }
    add(E(64, 97, 2, 2), pearl, { bevel: 2 });
  });
  function note(x, y, col, dbl) {
    const art = () => {
      disc(x, y, 3, col); box(x + 2, y - 13, 2, 13, col);
      if (dbl) { disc(x + 11, y - 2, 3, col); box(x + 13, y - 15, 2, 13, col); seg(x + 2, y - 13, x + 14, y - 15, col, 3); }
      else { seg(x + 3, y - 13, x + 8, y - 9, col, 2); seg(x + 8, y - 9, x + 7, y - 5, col, 2); }
    };
    const l = layer(art), has = new Set(l.i);
    for (const i of l.i) for (const d of [-1, 1, -S, S]) if (!has.has(i + d)) G[i + d] = rgb("#3a1810");
    show(l, 0, 0);
  }
  return function(frame = 0) {
    const f = wrap(frame), w = f * TAU / 48;
    clear();
    show(base, 0, 0);
    for (let s = -1; s <= 1; s++) {
      const x0 = 37 + s * 2.6, y0 = 126 + s * 2.6, x1 = 138 + s * 1.8, y1 = 22 + s * 1.8;
      const amp = Math.sin(f * Math.PI * 0.75 + s * 2.1) * (2 + Math.cos(w * 2 + s));
      const p = [];
      for (let k = 0; k <= 24; k++) {
        const u = k / 24, a = u < 0.66 ? Math.sin(u / 0.66 * Math.PI) * amp : 0;
        p.push([x0 + (x1 - x0) * u + a * 0.7, y0 + (y1 - y0) * u + a * 0.7]);
      }
      path(p, s === 0 ? "#ffffff" : "#e4e0f0");
    }
    const rise = [[26, 82, 0, 0], [56, 56, 16, 1], [116, 110, 32, 0], [104, 140, 8, 1]];
    for (let k = 0; k < 4; k++) {
      const n = rise[k], t = (f + n[2]) % 48;
      if (t < 36) note(Math.round(n[0] + Math.sin(t * 0.25 + k) * 4), Math.round(n[1] - t * 0.8), k % 2 ? "#f08a2c" : "#e8b42c", n[3]);
    }
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 16) % 24;
      if (t < 12) for (let j = 0; j < 6; j++) {
        const a = j * TAU / 6 + k, r = 8 + t;
        box(Math.round(60 + Math.cos(a) * r), Math.round(101 + Math.sin(a) * r), t < 6 ? 2 : 1, t < 6 ? 2 : 1, "#fff4b0");
      }
    }
    twinkle(f, 12, 140, 20, 5);
    twinkle(f, 36, 34, 96, 5);
    return flush();
  };
})();
return turkish_saz_baglama_hi;
},
function(){
const brass_tofu_skimmer_net_hi = (() => {
  // 豆腐をそっと掬う真鍮細網の丸杓子　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  let G = screen;
  const TAU = Math.PI * 2;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const hexMemo = {};
  function rgb(h) {
    let c = hexMemo[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexMemo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  // 素材：暗い順の色の並び。先頭は輪郭色
  function M(list) {
    const a = list.split(" ").map(h => rgb("#" + h));
    return { ol: a[0], r: a.slice(1) };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // 形：[x0, y0, x1, y1, 内外判定]
  function E(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    return [cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }];
  }
  function Q(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d, (x, y) => {
      let inn = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
      }
      return inn;
    }];
  }
  function R(x0, y0, w, h, r) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1, k = r || 0;
    return [x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      const dx = Math.max(x0 + k - x, x - x1 + k, 0), dy = Math.max(y0 + k - y, y - y1 + k, 0);
      return dx * dx + dy * dy <= k * k + 0.8;
    }];
  }
  function C(x0, y0, x1, y1, r0, r1) {
    const q = r1 === undefined ? r0 : r1, m = Math.max(r0, q) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return [Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (q - r0) * s + 0.3;
      return ex * ex + ey * ey <= w * w;
    }];
  }
  function U(...s) {
    return [Math.min(...s.map(a => a[0])), Math.min(...s.map(a => a[1])), Math.max(...s.map(a => a[2])), Math.max(...s.map(a => a[3])),
      (x, y) => { for (let i = 0; i < s.length; i++) if (s[i][4](x, y)) return true; return false; }];
  }
  function D(a, b) { return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && !b[4](x, y)]; }
  function I(a, b) { return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && b[4](x, y)]; }
  // 折れ線の太い管
  function T(p, r0, r1) {
    const q = r1 === undefined ? r0 : r1, n = p.length - 1, parts = [];
    for (let i = 0; i < n; i++) parts.push(C(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (q - r0) * i / n, r0 + (q - r0) * (i + 1) / n));
    return U(...parts);
  }

  // 質感
  const TX = {
    grain: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.1 : hash(x, y) < 0.06 ? -0.1 : 0),
    woodH: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.12) * 5; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodV: (x, y) => TX.woodH(y, x),
    brush: (x, y) => (noise(x * 0.06, y * 0.9) - 0.5) * 0.15,
    brushV: (x, y) => (noise(x * 0.9, y * 0.06) - 0.5) * 0.15,
    leather: (x, y) => (noise(x * 0.65, y * 0.65) - noise(x * 0.65 - 0.5, y * 0.65 - 0.5)) * 0.22,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 300) % 4 === 0 ? 0.05 : 0) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.9 + y * 0.25, y * 0.34) - 0.5) * 0.34 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    rock: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.24 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? -0.12 : 0),
    soft: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.06
  };

  // 部品を作る：縁からの距離で丸みを付けて陰影を計算する
  const dist = new Float32Array(N), mask = new Uint8Array(N);
  function part(shape, mat, o) {
    o = o || {};
    const x0 = Math.max(2, Math.floor(shape[0])), y0 = Math.max(2, Math.floor(shape[1]));
    const x1 = Math.min(S - 3, Math.ceil(shape[2])), y1 = Math.min(S - 3, Math.ceil(shape[3]));
    const test = shape[4];
    for (let y = y0 - 2; y <= y1 + 2; y++) mask.fill(0, y * S + x0 - 2, y * S + x1 + 3);
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * S + x, inn = x >= x0 && x <= x1 && y >= y0 && y <= y1 && test(x, y);
      mask[i] = inn ? 1 : 0;
      dist[i] = inn ? 99 : 0;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - S] + 1, dist[i - S - 1] + 1.4, dist[i - S + 1] + 1.4);
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * S + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + S] + 1, dist[i + S + 1] + 1.4, dist[i + S - 1] + 1.4);
    }
    const bev = o.bevel === undefined ? 6 : o.bevel, base = o.base === undefined ? 0.56 : o.base;
    const amp = o.amp === undefined ? 0.55 : o.amp, tex = o.tex, add = o.add;
    const gx = o.gx === undefined ? 0.14 : o.gx, gy = o.gy === undefined ? 0.2 : o.gy;
    const w = x1 - x0 || 1, h = y1 - y0 || 1, ramp = mat.r, n = ramp.length;
    const height = d => { if (!bev) return 0; const k = 1 - Math.min(d, bev) / bev; return Math.sqrt(1 - k * k) * bev; };
    const ix = [], col = [], lit = [], ol = [];
    const line = o.ol === false ? 0 : o.ol ? rgb(o.ol) : mat.ol;
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * S + x;
      if (!mask[i]) {
        if (line && (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S])) ol.push(i);
        continue;
      }
      const sx = (height(dist[i + 1]) - height(dist[i - 1])) * 0.5, sy = (height(dist[i + S]) - height(dist[i - S])) * 0.5;
      const len = Math.sqrt(sx * sx + sy * sy + 1);
      let t = base + amp * ((0.5 * sx + 0.62 * sy + 0.6) / len - 0.6);
      t += gx * (0.5 - (x - x0) / w) + gy * (0.5 - (y - y0) / h);
      if (tex) t += tex(x, y);
      if (add) t += add(x, y, dist[i]);
      const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6;
      let k = Math.round(t * (n - 1) + d);
      k = k < 0 ? 0 : k >= n ? n - 1 : k;
      ix.push(i); col.push(ramp[k]); lit.push(ramp[Math.min(n - 1, k + 2)]);
    }
    return { i: Int32Array.from(ix), c: Uint32Array.from(col), h: Uint32Array.from(lit), o: Int32Array.from(ol), line };
  }
  // 部品を貼る。band(x,y)が真の画素は明るくする
  function put(p, dx, dy, band) {
    const d = (dy | 0) * S + (dx | 0);
    for (let k = 0; k < p.o.length; k++) G[p.o[k] + d] = p.line;
    if (band) {
      for (let k = 0; k < p.i.length; k++) { const j = p.i[k] + d; G[j] = band(j % S, (j / S) | 0) ? p.h[k] : p.c[k]; }
    } else {
      for (let k = 0; k < p.i.length; k++) G[p.i[k] + d] = p.c[k];
    }
  }
  function add(shape, mat, o) { put(part(shape, mat, o), 0, 0); }
  const memo = new Map();
  function once(key, make) { let v = memo.get(key); if (!v) memo.set(key, v = make()); return v; }
  function layer(fn) {
    const prev = G, buf = new Uint32Array(N);
    G = buf; fn(); G = prev;
    const ix = [], col = [];
    for (let i = 0; i < N; i++) if (buf[i]) { ix.push(i); col.push(buf[i]); }
    return { i: Int32Array.from(ix), c: Uint32Array.from(col) };
  }
  function show(l, dx, dy, band) {
    const d = (dy | 0) * S + (dx | 0);
    for (let k = 0; k < l.i.length; k++) {
      const j = l.i[k] + d;
      let c = l.c[k];
      if (band && band(j % S, (j / S) | 0)) c = tint(c, 70);
      G[j] = c;
    }
  }
  // 行ごとに横へずらして貼る（揺れ）
  function sway(l, off) {
    for (let k = 0; k < l.i.length; k++) {
      const j = l.i[k], y = (j / S) | 0, x = j % S + Math.round(off(y, j % S));
      if (x > 1 && x < S - 2) G[y * S + x] = l.c[k];
    }
  }
  function tint(c, v) {
    const r = Math.max(0, Math.min(255, (c & 255) + v)), g = Math.max(0, Math.min(255, (c >> 8 & 255) + v));
    const b = Math.max(0, Math.min(255, (c >> 16 & 255) + v * 0.8));
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) G[y * S + x] = typeof c === "string" ? rgb(c) : c;
  }
  function box(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) px(x, y, c);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (k === 1) px(x, y, c); else box(x - (k >> 1), y - (k >> 1), k, k, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      if (!w || w === 1) px(x, y, c); else box(Math.round(x) - (w >> 1), Math.round(y) - (w >> 1), w, w, c);
    }
  }
  // 十字のきらめき（size 1〜7）
  function glint(x, y, size, c, edge) {
    const s = Math.round(size);
    if (s < 1) return;
    x = Math.round(x); y = Math.round(y);
    const e = edge || "#ffe58a";
    for (let k = 1; k <= s; k++) {
      const col = k > s * 0.6 ? e : (c || "#ffffff");
      px(x + k, y, col); px(x - k, y, col); px(x, y + k, col); px(x, y - k, col);
    }
    px(x, y, "#ffffff");
    if (s > 2) { px(x + 1, y + 1, e); px(x - 1, y + 1, e); px(x + 1, y - 1, e); px(x - 1, y - 1, e); }
  }
  function twinkle(f, at, x, y, size, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) glint(x, y, size * Math.sin((t + 0.5) / 12 * Math.PI), c, edge);
  }
  // くねって昇る湯気
  function steam(x, y, h, f, seed, amp) {
    for (let k = 0; k <= h; k++) {
      const u = k / h, phase = ((k - f + seed * 17) % 24 + 24) % 24;
      if (phase >= 17) continue;
      const sx = x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * (amp || 6) * (0.3 + u * 0.7);
      const w = Math.max(1, Math.round(Math.sin((phase + 0.5) / 17 * Math.PI) * (1 - u * 0.45) * 4));
      const X = Math.round(sx - w / 2), Y = y - k;
      px(X - 1, Y, "#8f89ac"); px(X + w, Y, "#8f89ac");
      for (let i = 0; i < w; i++) px(X + i, Y, i === w - 1 && w > 1 ? "#cfd2ea" : "#ffffff");
    }
  }
  function flush() { ctx.putImageData(image, 0, 0); return canvas; }
  function clear() { G = screen; screen.fill(0); }
  const wrap = frame => ((Math.floor(frame) % 48) + 48) % 48;

  const brass = M("3a1c12 6e3a12 9a5c14 c4851c e4ac2c f8d252 fff0a0 fffbe0");
  const bamboo = M("2c2408 5c5214 827420 a89a34 c8bc50 e0d878 f4f0a8");
  const tofu = M("5c4a58 b8a89c d4c6b2 e8dcc6 f6eedc fffaee ffffff");
  const cx = 66, cy = 112;
  const net = layer(() => {
    // 持ち手
    add(C(108, 90, 147, 20, 5.6, 5.6), bamboo, { bevel: 6, tex: (x, y) => TX.woodH((x * 0.5 - y) * 0.8, (x + y * 0.5) * 0.3) * 0.6 });
    for (const u of [0.34, 0.68, 0.96]) {
      const x = 108 + 39 * u, y = 90 - 70 * u;
      seg(x - 6, y - 3, x + 6, y + 3, "#5c5214", 3);
      seg(x - 5, y - 4, x + 5, y + 2, "#f4f0a8");
    }
    add(C(101, 100, 112, 84, 3, 4), brass, { bevel: 3 });
    seg(106, 86, 117, 93, "#6e3a12", 3); seg(106, 89, 115, 95, "#fff0a0");
    // 網（すくう深み）
    const inner = (x, y) => (x - cx) * (x - cx) / 2400 + (y - cy) * (y - cy) / 870 <= 1;
    for (let k = -8; k <= 8; k++) {
      for (let t = -60; t <= 60; t++) {
        const a = t / 60;
        const x1 = cx + a * 54, y1 = cy + k * 7.2 + (1 - a * a) * 8 + a * 9 - 3;
        if (inner(x1, y1)) { px(x1, y1, y1 > cy + 8 ? "#9a5c14" : "#e4ac2c"); px(x1, y1 + 1, "#6e3a12"); }
      }
      for (let t = -40; t <= 40; t++) {
        const a = t / 40;
        const x2 = cx + k * 11 - a * 14 + (1 - a * a) * k * 1.6, y2 = cy + a * 34;
        if (inner(x2, y2)) { px(x2, y2, y2 > cy + 8 ? "#c4851c" : "#f8d252"); px(x2 + 1, y2, "#6e3a12"); }
      }
    }
    add(D(E(cx, cy, 55, 34), E(cx, cy, 48, 28)), brass, { bevel: 4, base: 0.58, gy: 0.34 });
    for (let i = 0; i < 44; i++) {
      const a = i * TAU / 44;
      seg(cx + Math.cos(a) * 49, cy + Math.sin(a) * 29, cx + Math.cos(a + 0.1) * 54, cy + Math.sin(a + 0.1) * 33, i % 2 ? "#9a5c14" : "#c4851c");
    }
    arc(cx, cy, 52, 31, Math.PI * 1.05, Math.PI * 1.5, "#fffbe0", 2);
    arc(cx, cy, 52, 31, Math.PI * 0.2, Math.PI * 0.55, "#fff0a0");
  });
  const soft = (x, y) => (noise(x * 0.6, y * 0.6) - 0.5) * 0.08 + (hash(x, y) > 0.975 ? -0.16 : 0);
  const block = layer(() => {
    add(Q([[35, 70], [66, 82], [66, 126], [63, 128], [38, 119], [35, 114]]), tofu, { bevel: 7, base: 0.58, tex: soft });
    add(Q([[66, 82], [97, 68], [97, 111], [93, 115], [69, 127], [66, 126]]), tofu, { bevel: 7, base: 0.4, tex: soft });
    add(Q([[35, 70], [38, 66], [63, 56], [68, 56], [95, 65], [97, 68], [69, 82], [63, 82]]), tofu, { bevel: 6, base: 0.76, tex: soft });
    path([[37, 70], [63, 81], [69, 81], [95, 68]], "#ffffff");
    path([[66, 84], [66, 122]], "#fffaee");
    for (let y = 92; y < 118; y += 9) path([[40, y - 4], [50, y], [61, y + 3]], "#e8dcc6");
  });
  return function(frame = 0) {
    const f = wrap(frame), w = f * TAU / 48;
    clear();
    show(net, 0, 0);
    const jig = Math.sin(w * 3) * (2.4 + Math.cos(w) * 1.4);
    // 影
    for (let y = 108; y < 134; y++) for (let x = 36; x < 108; x++) {
      const u = (x - 72) / 33, v = (y - 121) / 9;
      if (u * u + v * v < 1 && (x + y) % 2 === 0) px(x, y, "#6e3a12");
    }
    sway(block, y => (127 - y) / 60 * jig);
    steam(52, 50, 30, f, 0, 7);
    steam(70, 46, 36, f, 2.3, 8);
    steam(88, 52, 28, f, 4.4, 6);
    twinkle(f, 5, 24, 98, 6);
    twinkle(f, 22, 100, 137, 5);
    twinkle(f, 38, 135, 38, 5);
    return flush();
  };
})();
return brass_tofu_skimmer_net_hi;
},
function(){
const fx_ocean_biolum_ripple_hi = (() => {
  // 夜光虫の蒼白い光輪が広がる水面波紋　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  let G = screen;
  const TAU = Math.PI * 2;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const hexMemo = {};
  function rgb(h) {
    let c = hexMemo[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexMemo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  // 素材：暗い順の色の並び。先頭は輪郭色
  function M(list) {
    const a = list.split(" ").map(h => rgb("#" + h));
    return { ol: a[0], r: a.slice(1) };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // 形：[x0, y0, x1, y1, 内外判定]
  function E(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    return [cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }];
  }
  function Q(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d, (x, y) => {
      let inn = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
      }
      return inn;
    }];
  }
  function R(x0, y0, w, h, r) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1, k = r || 0;
    return [x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      const dx = Math.max(x0 + k - x, x - x1 + k, 0), dy = Math.max(y0 + k - y, y - y1 + k, 0);
      return dx * dx + dy * dy <= k * k + 0.8;
    }];
  }
  function C(x0, y0, x1, y1, r0, r1) {
    const q = r1 === undefined ? r0 : r1, m = Math.max(r0, q) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return [Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (q - r0) * s + 0.3;
      return ex * ex + ey * ey <= w * w;
    }];
  }
  function U(...s) {
    return [Math.min(...s.map(a => a[0])), Math.min(...s.map(a => a[1])), Math.max(...s.map(a => a[2])), Math.max(...s.map(a => a[3])),
      (x, y) => { for (let i = 0; i < s.length; i++) if (s[i][4](x, y)) return true; return false; }];
  }
  function D(a, b) { return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && !b[4](x, y)]; }
  function I(a, b) { return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && b[4](x, y)]; }
  // 折れ線の太い管
  function T(p, r0, r1) {
    const q = r1 === undefined ? r0 : r1, n = p.length - 1, parts = [];
    for (let i = 0; i < n; i++) parts.push(C(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (q - r0) * i / n, r0 + (q - r0) * (i + 1) / n));
    return U(...parts);
  }

  // 質感
  const TX = {
    grain: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.1 : hash(x, y) < 0.06 ? -0.1 : 0),
    woodH: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.12) * 5; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodV: (x, y) => TX.woodH(y, x),
    brush: (x, y) => (noise(x * 0.06, y * 0.9) - 0.5) * 0.15,
    brushV: (x, y) => (noise(x * 0.9, y * 0.06) - 0.5) * 0.15,
    leather: (x, y) => (noise(x * 0.65, y * 0.65) - noise(x * 0.65 - 0.5, y * 0.65 - 0.5)) * 0.22,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 300) % 4 === 0 ? 0.05 : 0) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.9 + y * 0.25, y * 0.34) - 0.5) * 0.34 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    rock: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.24 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? -0.12 : 0),
    soft: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.06
  };

  // 部品を作る：縁からの距離で丸みを付けて陰影を計算する
  const dist = new Float32Array(N), mask = new Uint8Array(N);
  function part(shape, mat, o) {
    o = o || {};
    const x0 = Math.max(2, Math.floor(shape[0])), y0 = Math.max(2, Math.floor(shape[1]));
    const x1 = Math.min(S - 3, Math.ceil(shape[2])), y1 = Math.min(S - 3, Math.ceil(shape[3]));
    const test = shape[4];
    for (let y = y0 - 2; y <= y1 + 2; y++) mask.fill(0, y * S + x0 - 2, y * S + x1 + 3);
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * S + x, inn = x >= x0 && x <= x1 && y >= y0 && y <= y1 && test(x, y);
      mask[i] = inn ? 1 : 0;
      dist[i] = inn ? 99 : 0;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - S] + 1, dist[i - S - 1] + 1.4, dist[i - S + 1] + 1.4);
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * S + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + S] + 1, dist[i + S + 1] + 1.4, dist[i + S - 1] + 1.4);
    }
    const bev = o.bevel === undefined ? 6 : o.bevel, base = o.base === undefined ? 0.56 : o.base;
    const amp = o.amp === undefined ? 0.55 : o.amp, tex = o.tex, add = o.add;
    const gx = o.gx === undefined ? 0.14 : o.gx, gy = o.gy === undefined ? 0.2 : o.gy;
    const w = x1 - x0 || 1, h = y1 - y0 || 1, ramp = mat.r, n = ramp.length;
    const height = d => { if (!bev) return 0; const k = 1 - Math.min(d, bev) / bev; return Math.sqrt(1 - k * k) * bev; };
    const ix = [], col = [], lit = [], ol = [];
    const line = o.ol === false ? 0 : o.ol ? rgb(o.ol) : mat.ol;
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * S + x;
      if (!mask[i]) {
        if (line && (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S])) ol.push(i);
        continue;
      }
      const sx = (height(dist[i + 1]) - height(dist[i - 1])) * 0.5, sy = (height(dist[i + S]) - height(dist[i - S])) * 0.5;
      const len = Math.sqrt(sx * sx + sy * sy + 1);
      let t = base + amp * ((0.5 * sx + 0.62 * sy + 0.6) / len - 0.6);
      t += gx * (0.5 - (x - x0) / w) + gy * (0.5 - (y - y0) / h);
      if (tex) t += tex(x, y);
      if (add) t += add(x, y, dist[i]);
      const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6;
      let k = Math.round(t * (n - 1) + d);
      k = k < 0 ? 0 : k >= n ? n - 1 : k;
      ix.push(i); col.push(ramp[k]); lit.push(ramp[Math.min(n - 1, k + 2)]);
    }
    return { i: Int32Array.from(ix), c: Uint32Array.from(col), h: Uint32Array.from(lit), o: Int32Array.from(ol), line };
  }
  // 部品を貼る。band(x,y)が真の画素は明るくする
  function put(p, dx, dy, band) {
    const d = (dy | 0) * S + (dx | 0);
    for (let k = 0; k < p.o.length; k++) G[p.o[k] + d] = p.line;
    if (band) {
      for (let k = 0; k < p.i.length; k++) { const j = p.i[k] + d; G[j] = band(j % S, (j / S) | 0) ? p.h[k] : p.c[k]; }
    } else {
      for (let k = 0; k < p.i.length; k++) G[p.i[k] + d] = p.c[k];
    }
  }
  function add(shape, mat, o) { put(part(shape, mat, o), 0, 0); }
  const memo = new Map();
  function once(key, make) { let v = memo.get(key); if (!v) memo.set(key, v = make()); return v; }
  function layer(fn) {
    const prev = G, buf = new Uint32Array(N);
    G = buf; fn(); G = prev;
    const ix = [], col = [];
    for (let i = 0; i < N; i++) if (buf[i]) { ix.push(i); col.push(buf[i]); }
    return { i: Int32Array.from(ix), c: Uint32Array.from(col) };
  }
  function show(l, dx, dy, band) {
    const d = (dy | 0) * S + (dx | 0);
    for (let k = 0; k < l.i.length; k++) {
      const j = l.i[k] + d;
      let c = l.c[k];
      if (band && band(j % S, (j / S) | 0)) c = tint(c, 70);
      G[j] = c;
    }
  }
  // 行ごとに横へずらして貼る（揺れ）
  function sway(l, off) {
    for (let k = 0; k < l.i.length; k++) {
      const j = l.i[k], y = (j / S) | 0, x = j % S + Math.round(off(y, j % S));
      if (x > 1 && x < S - 2) G[y * S + x] = l.c[k];
    }
  }
  function tint(c, v) {
    const r = Math.max(0, Math.min(255, (c & 255) + v)), g = Math.max(0, Math.min(255, (c >> 8 & 255) + v));
    const b = Math.max(0, Math.min(255, (c >> 16 & 255) + v * 0.8));
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) G[y * S + x] = typeof c === "string" ? rgb(c) : c;
  }
  function box(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) px(x, y, c);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (k === 1) px(x, y, c); else box(x - (k >> 1), y - (k >> 1), k, k, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      if (!w || w === 1) px(x, y, c); else box(Math.round(x) - (w >> 1), Math.round(y) - (w >> 1), w, w, c);
    }
  }
  // 十字のきらめき（size 1〜7）
  function glint(x, y, size, c, edge) {
    const s = Math.round(size);
    if (s < 1) return;
    x = Math.round(x); y = Math.round(y);
    const e = edge || "#ffe58a";
    for (let k = 1; k <= s; k++) {
      const col = k > s * 0.6 ? e : (c || "#ffffff");
      px(x + k, y, col); px(x - k, y, col); px(x, y + k, col); px(x, y - k, col);
    }
    px(x, y, "#ffffff");
    if (s > 2) { px(x + 1, y + 1, e); px(x - 1, y + 1, e); px(x + 1, y - 1, e); px(x - 1, y - 1, e); }
  }
  function twinkle(f, at, x, y, size, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) glint(x, y, size * Math.sin((t + 0.5) / 12 * Math.PI), c, edge);
  }
  // くねって昇る湯気
  function steam(x, y, h, f, seed, amp) {
    for (let k = 0; k <= h; k++) {
      const u = k / h, phase = ((k - f + seed * 17) % 24 + 24) % 24;
      if (phase >= 17) continue;
      const sx = x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * (amp || 6) * (0.3 + u * 0.7);
      const w = Math.max(1, Math.round(Math.sin((phase + 0.5) / 17 * Math.PI) * (1 - u * 0.45) * 4));
      const X = Math.round(sx - w / 2), Y = y - k;
      px(X - 1, Y, "#8f89ac"); px(X + w, Y, "#8f89ac");
      for (let i = 0; i < w; i++) px(X + i, Y, i === w - 1 && w > 1 ? "#cfd2ea" : "#ffffff");
    }
  }
  function flush() { ctx.putImageData(image, 0, 0); return canvas; }
  function clear() { G = screen; screen.fill(0); }
  const wrap = frame => ((Math.floor(frame) % 48) + 48) % 48;

  const sea = M("0a0c30 101a52 162870 1e3c92 2456ae");
  const drop = M("0a1450 1458b8 1c8ad8 30bcec 6ce4fa b8fcff ffffff");
  const CX = 82, CY = 100;
  const pool = layer(() => {
    add(E(CX, CY, 34, 18), sea, { bevel: 10, tex: (x, y) => (noise(x * 0.12, y * 0.4) - 0.5) * 0.4, base: 0.55 });
    for (let k = 0; k < 9; k++) {
      const x = CX - 26 + hash(k, 2) * 46, y = CY - 10 + hash(2, k) * 20;
      seg(x, y, x + 4 + hash(k, k) * 5, y, "#30bcec");
    }
  });
  const bead = part(U(E(40, 40, 8, 8), Q([[33, 37], [40, 20], [47, 37]])), drop, { bevel: 8, base: 0.66, gx: 0.3 });
  // 波紋の輪。u は 0〜1 の進み具合
  function ring(u) {
    const rx = 18 + u * 53, ry = rx * 0.54;
    const thick = 7.5 - u * 4.5;
    for (let y = Math.floor(CY - ry - 6); y <= CY + ry + 6; y++) {
      for (let x = Math.floor(CX - rx - 6); x <= CX + rx + 6; x++) {
        const dx = x - CX, dy = (y - CY) / 0.54;
        const d = Math.sqrt(dx * dx + dy * dy) - rx;
        const t = thick * (dy > 0 ? 1.1 : 0.85);
        if (d < -t / 2 - 2.2 || d > t / 2 + 1.6) continue;
        const ang = Math.atan2(dy, dx);
        if (u > 0.82 && Math.sin(ang * 16 + u * 9) > 1.5 - (u - 0.8) * 8) continue;
        let c;
        const v = d / t;
        if (d > t / 2 || d < -t / 2 - 1) c = "#101a52";
        else if (d < -t / 2) c = "#1e3c92";
        else if (v > 0.18) c = u > 0.66 ? "#2456ae" : "#1c8ad8";
        else if (v > -0.12) c = u > 0.72 ? "#1c8ad8" : "#30bcec";
        else if (v > -0.34) c = u > 0.5 ? "#30bcec" : "#6ce4fa";
        else c = u > 0.6 ? "#1c8ad8" : "#30bcec";
        if (u < 0.55 && v <= -0.12 && v > -0.34 && Math.sin(ang * 3 - 0.8 + u * 4) > 0.45) c = "#e8ffff";
        px(x, y, c);
      }
    }
  }
  return function(frame = 0) {
    const f = wrap(frame), w = f * TAU / 48;
    clear();
    show(pool, 0, 0);
    const us = [0, 1, 2].map(k => ((f + k * 16 + 8) % 48) / 48).sort((a, b) => b - a);
    for (const u of us) ring(u);
    // 中央で跳ねる光の雫
    const t = f % 24, h = Math.sin(t / 24 * Math.PI);
    const y = Math.round(CY - 12 - h * 46);
    if (h > 0.15) {
      for (let j = y + 12; j < CY - 2; j++) {
        const wd = Math.max(1, Math.round((1 - (j - y) / (CY - y)) * 3 + ((j - y) / (CY - y)) * (j > CY - 9 ? 7 : 2)));
        box(CX - wd, j, wd * 2 + 1, 1, "#1c8ad8");
        px(CX - wd - 1, j, "#0a1450"); px(CX + wd + 1, j, "#0a1450");
        px(CX - Math.max(0, wd - 1), j, "#b8fcff");
      }
    }
    put(bead, CX - 40, y - 40);
    disc(CX - 3, y - 2, 1.6, "#ffffff");
    for (let k = 0; k < 10; k++) {
      const a = k * TAU / 10 + 0.3, r = 9 + t * 0.9;
      const x = CX + Math.cos(a) * r, yy = CY - 3 + Math.sin(a) * r * 0.45 - Math.sin(t / 24 * Math.PI) * 13;
      if (t < 20) { disc(x, yy, t < 10 ? 2 : 1, "#1458b8"); disc(x, yy - 1, t < 10 ? 1 : 0, "#b8fcff"); }
    }
    for (let k = 0; k < 16; k++) {
      const a = k * 2.4, r = 40 + hash(k, 8) * 30;
      const x = CX + Math.cos(a) * r, yy = CY + Math.sin(a) * r * 0.55 - 8 - Math.sin(w + k) * 5;
      const s = Math.sin(w * 2 + k * 1.7);
      if (s > 0) glint(x, yy, s * (k % 4 === 0 ? 6 : 3.4), "#b8fcff", "#1c8ad8");
      else disc(x, yy, 1, "#1458b8");
    }
    for (let k = 0; k < 5; k++) {
      const t2 = (f + k * 10) % 48, x = CX - 50 + k * 25, yy = 76 - t2 * 1.05 + (k % 2) * 8;
      if (t2 < 36) { glint(x + Math.sin(t2 * 0.2 + k) * 4, yy, 4 * Math.sin((t2 + 1) / 37 * Math.PI), "#ffffff", "#30bcec"); }
    }
    return flush();
  };
})();
return fx_ocean_biolum_ripple_hi;
},
function(){
const seahorse_prehensile_tail_hi = (() => {
  // くるんと巻くタツノオトシゴの尾　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  let G = screen;
  const TAU = Math.PI * 2;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const hexMemo = {};
  function rgb(h) {
    let c = hexMemo[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexMemo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  // 素材：暗い順の色の並び。先頭は輪郭色
  function M(list) {
    const a = list.split(" ").map(h => rgb("#" + h));
    return { ol: a[0], r: a.slice(1) };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // 形：[x0, y0, x1, y1, 内外判定]
  function E(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    return [cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }];
  }
  function Q(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d, (x, y) => {
      let inn = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
      }
      return inn;
    }];
  }
  function R(x0, y0, w, h, r) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1, k = r || 0;
    return [x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      const dx = Math.max(x0 + k - x, x - x1 + k, 0), dy = Math.max(y0 + k - y, y - y1 + k, 0);
      return dx * dx + dy * dy <= k * k + 0.8;
    }];
  }
  function C(x0, y0, x1, y1, r0, r1) {
    const q = r1 === undefined ? r0 : r1, m = Math.max(r0, q) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return [Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (q - r0) * s + 0.3;
      return ex * ex + ey * ey <= w * w;
    }];
  }
  function U(...s) {
    return [Math.min(...s.map(a => a[0])), Math.min(...s.map(a => a[1])), Math.max(...s.map(a => a[2])), Math.max(...s.map(a => a[3])),
      (x, y) => { for (let i = 0; i < s.length; i++) if (s[i][4](x, y)) return true; return false; }];
  }
  function D(a, b) { return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && !b[4](x, y)]; }
  function I(a, b) { return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && b[4](x, y)]; }
  // 折れ線の太い管
  function T(p, r0, r1) {
    const q = r1 === undefined ? r0 : r1, n = p.length - 1, parts = [];
    for (let i = 0; i < n; i++) parts.push(C(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (q - r0) * i / n, r0 + (q - r0) * (i + 1) / n));
    return U(...parts);
  }

  // 質感
  const TX = {
    grain: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.1 : hash(x, y) < 0.06 ? -0.1 : 0),
    woodH: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.12) * 5; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodV: (x, y) => TX.woodH(y, x),
    brush: (x, y) => (noise(x * 0.06, y * 0.9) - 0.5) * 0.15,
    brushV: (x, y) => (noise(x * 0.9, y * 0.06) - 0.5) * 0.15,
    leather: (x, y) => (noise(x * 0.65, y * 0.65) - noise(x * 0.65 - 0.5, y * 0.65 - 0.5)) * 0.22,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 300) % 4 === 0 ? 0.05 : 0) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.9 + y * 0.25, y * 0.34) - 0.5) * 0.34 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    rock: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.24 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? -0.12 : 0),
    soft: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.06
  };

  // 部品を作る：縁からの距離で丸みを付けて陰影を計算する
  const dist = new Float32Array(N), mask = new Uint8Array(N);
  function part(shape, mat, o) {
    o = o || {};
    const x0 = Math.max(2, Math.floor(shape[0])), y0 = Math.max(2, Math.floor(shape[1]));
    const x1 = Math.min(S - 3, Math.ceil(shape[2])), y1 = Math.min(S - 3, Math.ceil(shape[3]));
    const test = shape[4];
    for (let y = y0 - 2; y <= y1 + 2; y++) mask.fill(0, y * S + x0 - 2, y * S + x1 + 3);
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * S + x, inn = x >= x0 && x <= x1 && y >= y0 && y <= y1 && test(x, y);
      mask[i] = inn ? 1 : 0;
      dist[i] = inn ? 99 : 0;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - S] + 1, dist[i - S - 1] + 1.4, dist[i - S + 1] + 1.4);
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * S + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + S] + 1, dist[i + S + 1] + 1.4, dist[i + S - 1] + 1.4);
    }
    const bev = o.bevel === undefined ? 6 : o.bevel, base = o.base === undefined ? 0.56 : o.base;
    const amp = o.amp === undefined ? 0.55 : o.amp, tex = o.tex, add = o.add;
    const gx = o.gx === undefined ? 0.14 : o.gx, gy = o.gy === undefined ? 0.2 : o.gy;
    const w = x1 - x0 || 1, h = y1 - y0 || 1, ramp = mat.r, n = ramp.length;
    const height = d => { if (!bev) return 0; const k = 1 - Math.min(d, bev) / bev; return Math.sqrt(1 - k * k) * bev; };
    const ix = [], col = [], lit = [], ol = [];
    const line = o.ol === false ? 0 : o.ol ? rgb(o.ol) : mat.ol;
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * S + x;
      if (!mask[i]) {
        if (line && (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S])) ol.push(i);
        continue;
      }
      const sx = (height(dist[i + 1]) - height(dist[i - 1])) * 0.5, sy = (height(dist[i + S]) - height(dist[i - S])) * 0.5;
      const len = Math.sqrt(sx * sx + sy * sy + 1);
      let t = base + amp * ((0.5 * sx + 0.62 * sy + 0.6) / len - 0.6);
      t += gx * (0.5 - (x - x0) / w) + gy * (0.5 - (y - y0) / h);
      if (tex) t += tex(x, y);
      if (add) t += add(x, y, dist[i]);
      const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6;
      let k = Math.round(t * (n - 1) + d);
      k = k < 0 ? 0 : k >= n ? n - 1 : k;
      ix.push(i); col.push(ramp[k]); lit.push(ramp[Math.min(n - 1, k + 2)]);
    }
    return { i: Int32Array.from(ix), c: Uint32Array.from(col), h: Uint32Array.from(lit), o: Int32Array.from(ol), line };
  }
  // 部品を貼る。band(x,y)が真の画素は明るくする
  function put(p, dx, dy, band) {
    const d = (dy | 0) * S + (dx | 0);
    for (let k = 0; k < p.o.length; k++) G[p.o[k] + d] = p.line;
    if (band) {
      for (let k = 0; k < p.i.length; k++) { const j = p.i[k] + d; G[j] = band(j % S, (j / S) | 0) ? p.h[k] : p.c[k]; }
    } else {
      for (let k = 0; k < p.i.length; k++) G[p.i[k] + d] = p.c[k];
    }
  }
  function add(shape, mat, o) { put(part(shape, mat, o), 0, 0); }
  const memo = new Map();
  function once(key, make) { let v = memo.get(key); if (!v) memo.set(key, v = make()); return v; }
  function layer(fn) {
    const prev = G, buf = new Uint32Array(N);
    G = buf; fn(); G = prev;
    const ix = [], col = [];
    for (let i = 0; i < N; i++) if (buf[i]) { ix.push(i); col.push(buf[i]); }
    return { i: Int32Array.from(ix), c: Uint32Array.from(col) };
  }
  function show(l, dx, dy, band) {
    const d = (dy | 0) * S + (dx | 0);
    for (let k = 0; k < l.i.length; k++) {
      const j = l.i[k] + d;
      let c = l.c[k];
      if (band && band(j % S, (j / S) | 0)) c = tint(c, 70);
      G[j] = c;
    }
  }
  // 行ごとに横へずらして貼る（揺れ）
  function sway(l, off) {
    for (let k = 0; k < l.i.length; k++) {
      const j = l.i[k], y = (j / S) | 0, x = j % S + Math.round(off(y, j % S));
      if (x > 1 && x < S - 2) G[y * S + x] = l.c[k];
    }
  }
  function tint(c, v) {
    const r = Math.max(0, Math.min(255, (c & 255) + v)), g = Math.max(0, Math.min(255, (c >> 8 & 255) + v));
    const b = Math.max(0, Math.min(255, (c >> 16 & 255) + v * 0.8));
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) G[y * S + x] = typeof c === "string" ? rgb(c) : c;
  }
  function box(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) px(x, y, c);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (k === 1) px(x, y, c); else box(x - (k >> 1), y - (k >> 1), k, k, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      if (!w || w === 1) px(x, y, c); else box(Math.round(x) - (w >> 1), Math.round(y) - (w >> 1), w, w, c);
    }
  }
  // 十字のきらめき（size 1〜7）
  function glint(x, y, size, c, edge) {
    const s = Math.round(size);
    if (s < 1) return;
    x = Math.round(x); y = Math.round(y);
    const e = edge || "#ffe58a";
    for (let k = 1; k <= s; k++) {
      const col = k > s * 0.6 ? e : (c || "#ffffff");
      px(x + k, y, col); px(x - k, y, col); px(x, y + k, col); px(x, y - k, col);
    }
    px(x, y, "#ffffff");
    if (s > 2) { px(x + 1, y + 1, e); px(x - 1, y + 1, e); px(x + 1, y - 1, e); px(x - 1, y - 1, e); }
  }
  function twinkle(f, at, x, y, size, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) glint(x, y, size * Math.sin((t + 0.5) / 12 * Math.PI), c, edge);
  }
  // くねって昇る湯気
  function steam(x, y, h, f, seed, amp) {
    for (let k = 0; k <= h; k++) {
      const u = k / h, phase = ((k - f + seed * 17) % 24 + 24) % 24;
      if (phase >= 17) continue;
      const sx = x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * (amp || 6) * (0.3 + u * 0.7);
      const w = Math.max(1, Math.round(Math.sin((phase + 0.5) / 17 * Math.PI) * (1 - u * 0.45) * 4));
      const X = Math.round(sx - w / 2), Y = y - k;
      px(X - 1, Y, "#8f89ac"); px(X + w, Y, "#8f89ac");
      for (let i = 0; i < w; i++) px(X + i, Y, i === w - 1 && w > 1 ? "#cfd2ea" : "#ffffff");
    }
  }
  function flush() { ctx.putImageData(image, 0, 0); return canvas; }
  function clear() { G = screen; screen.fill(0); }
  const wrap = frame => ((Math.floor(frame) % 48) + 48) % 48;

  const gold = M("3a1408 6a2e0a 8e440c b46410 d68a18 eeb02c fcd250 ffee94");
  const amber = M("3a1408 5a2408 7a360a 9e500e c27216 da9426 ecb64a");
  const spineM = M("3a1408 8e440c c27216 e8a82a ffd860 fff6b8");
  // 尾の中心線。curl が大きいほど先端がきつく巻く
  function spineLine(curl) {
    const pts = [];
    let x = 112, y = 30, a = 1.7;
    const total = 205, n = 84;
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      pts.push({ x, y, a, u });
      const bend = 0.001 + Math.pow(u, 2.5) * 0.12 * curl;
      a += bend * total / n;
      x += Math.cos(a) * total / n;
      y += Math.sin(a) * total / n;
    }
    return pts;
  }
  function tail(curl) {
    const pts = spineLine(curl);
    const segs = [];
    let i = 0;
    while (i < pts.length - 1) {
      const step = i < 36 ? 5 : i < 60 ? 4 : 3;
      segs.push([i, Math.min(pts.length - 1, i + step)]);
      i += step;
    }
    const width = u => 17.5 * Math.pow(1 - u, 0.72) + 2.6;
    const at = (p, off) => [p.x + Math.cos(p.a + Math.PI / 2) * off, p.y + Math.sin(p.a + Math.PI / 2) * off];
    for (let s = segs.length - 1; s >= 0; s--) {
      const p = pts[segs[s][0]], q = pts[segs[s][1]], m = pts[(segs[s][0] + segs[s][1]) >> 1];
      const wp = width(p.u), wq = width(q.u), wm = width(m.u);
      // 節の外側のとげ
      add(Q([at(p, -wp * 0.7), at(q, -wq - 1 - wm * 0.3), at(q, -wq * 0.6)]), spineM, { bevel: 3, base: 0.62 });
      const shape = Q([at(p, -wp), at(m, -wm * 1.14), at(q, -wq * 0.96), at(q, wq * 0.9), at(m, wm * 1.04), at(p, wp * 0.94)]);
      add(shape, s % 2 ? gold : gold, { bevel: Math.max(3, wm * 0.8), base: 0.58, tex: TX.grain, gx: 0.2 });
      if (wm > 5) {
        path([at(m, -wm * 0.95), [m.x, m.y], at(m, wm * 0.85)], "#b46410");
        path([at(p, -wp * 0.82), at(p, -wp * 0.1)], "#ffee94");
        const k = at(m, -wm * 0.45), l = at(m, wm * 0.45);
        disc(k[0], k[1], wm > 11 ? 2 : 1, "#ffee94"); disc(k[0] + 1, k[1] + 1, wm > 11 ? 1 : 0, "#d68a18");
        disc(l[0], l[1], wm > 11 ? 1.6 : 0.8, "#8e440c");
      }
      if (wm > 4) add(C(...at(p, wp * 0.92), ...at(q, wq * 0.9), Math.max(1, wm * 0.17)), amber, { bevel: 2 });
    }
    const top = pts[0];
    // 背びれの付け根と胴の端
    add(Q([[top.x + 14, top.y + 2], [top.x + 29, top.y - 6], [top.x + 36, top.y + 7], [top.x + 33, top.y + 22], [top.x + 13, top.y + 34]]), spineM, { bevel: 4, base: 0.6 });
    for (let k = 0; k < 5; k++) path([[top.x + 16, top.y + 8 + k * 5], [top.x + 29 + (k < 3 ? k * 2 : 6 - k), top.y - 3 + k * 6]], "#c27216");
    add(E(top.x + 1, top.y - 1, 18, 14, 0.2), gold, { bevel: 12, base: 0.62, tex: TX.grain });
    add(Q([[top.x - 8, top.y - 11], [top.x - 4, top.y - 19], [top.x + 2, top.y - 13], [top.x + 8, top.y - 19], [top.x + 11, top.y - 10]]), spineM, { bevel: 3 });
    path(spline([[top.x - 16, top.y + 3], [top.x, top.y + 8], [top.x + 18, top.y + 2]]), "#8e440c", 2);
    disc(top.x - 7, top.y - 4, 2, "#ffee94"); disc(top.x + 5, top.y - 3, 1.5, "#ffee94");
  }
  const pose = n => once(n, () => layer(() => tail(0.78 + n / 12 * 0.34)));
  pose(0);
  return function(frame = 0) {
    const f = wrap(frame), w = f * TAU / 48;
    clear();
    const n = Math.round((Math.cos(w) * 0.5 + 0.5) * 12);
    show(pose(12 - n), 0, 0, (x, y) => {
      const s = x * 0.5 + y - f * 5.5;
      return s >= 0 && s < 8;
    });
    for (let k = 0; k < 6; k++) {
      const x = [34, 132, 46, 138, 30, 122][k], y = [52, 44, 26, 104, 96, 138][k];
      const s = Math.sin(w * 2 + k * 1.9);
      if (s > 0) glint(x, y, s * 6, "#ffffff", "#5cc8e8");
      const t = (f + k * 8) % 48;
      const bx = x + 8 + Math.sin(t * 0.3) * 3, by = y + 18 - t * 0.6;
      if (t < 34) { arc(bx, by, 3, 3, 0, TAU, "#3c9cc8"); px(bx - 1, by - 1, "#e8fcff"); }
    }
    return flush();
  };
})();
return seahorse_prehensile_tail_hi;
},
function(){
const watch_mainspring_winder_hi = (() => {
  // 時計ぜんまいを巻き収める真鍮筒具　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  let G = screen;
  const TAU = Math.PI * 2;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const hexMemo = {};
  function rgb(h) {
    let c = hexMemo[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexMemo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  // 素材：暗い順の色の並び。先頭は輪郭色
  function M(list) {
    const a = list.split(" ").map(h => rgb("#" + h));
    return { ol: a[0], r: a.slice(1) };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // 形：[x0, y0, x1, y1, 内外判定]
  function E(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    return [cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }];
  }
  function Q(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d, (x, y) => {
      let inn = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
      }
      return inn;
    }];
  }
  function R(x0, y0, w, h, r) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1, k = r || 0;
    return [x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      const dx = Math.max(x0 + k - x, x - x1 + k, 0), dy = Math.max(y0 + k - y, y - y1 + k, 0);
      return dx * dx + dy * dy <= k * k + 0.8;
    }];
  }
  function C(x0, y0, x1, y1, r0, r1) {
    const q = r1 === undefined ? r0 : r1, m = Math.max(r0, q) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return [Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (q - r0) * s + 0.3;
      return ex * ex + ey * ey <= w * w;
    }];
  }
  function U(...s) {
    return [Math.min(...s.map(a => a[0])), Math.min(...s.map(a => a[1])), Math.max(...s.map(a => a[2])), Math.max(...s.map(a => a[3])),
      (x, y) => { for (let i = 0; i < s.length; i++) if (s[i][4](x, y)) return true; return false; }];
  }
  function D(a, b) { return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && !b[4](x, y)]; }
  function I(a, b) { return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && b[4](x, y)]; }
  // 折れ線の太い管
  function T(p, r0, r1) {
    const q = r1 === undefined ? r0 : r1, n = p.length - 1, parts = [];
    for (let i = 0; i < n; i++) parts.push(C(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (q - r0) * i / n, r0 + (q - r0) * (i + 1) / n));
    return U(...parts);
  }

  // 質感
  const TX = {
    grain: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.1 : hash(x, y) < 0.06 ? -0.1 : 0),
    woodH: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.12) * 5; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodV: (x, y) => TX.woodH(y, x),
    brush: (x, y) => (noise(x * 0.06, y * 0.9) - 0.5) * 0.15,
    brushV: (x, y) => (noise(x * 0.9, y * 0.06) - 0.5) * 0.15,
    leather: (x, y) => (noise(x * 0.65, y * 0.65) - noise(x * 0.65 - 0.5, y * 0.65 - 0.5)) * 0.22,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 300) % 4 === 0 ? 0.05 : 0) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.9 + y * 0.25, y * 0.34) - 0.5) * 0.34 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    rock: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.24 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? -0.12 : 0),
    soft: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.06
  };

  // 部品を作る：縁からの距離で丸みを付けて陰影を計算する
  const dist = new Float32Array(N), mask = new Uint8Array(N);
  function part(shape, mat, o) {
    o = o || {};
    const x0 = Math.max(2, Math.floor(shape[0])), y0 = Math.max(2, Math.floor(shape[1]));
    const x1 = Math.min(S - 3, Math.ceil(shape[2])), y1 = Math.min(S - 3, Math.ceil(shape[3]));
    const test = shape[4];
    for (let y = y0 - 2; y <= y1 + 2; y++) mask.fill(0, y * S + x0 - 2, y * S + x1 + 3);
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * S + x, inn = x >= x0 && x <= x1 && y >= y0 && y <= y1 && test(x, y);
      mask[i] = inn ? 1 : 0;
      dist[i] = inn ? 99 : 0;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - S] + 1, dist[i - S - 1] + 1.4, dist[i - S + 1] + 1.4);
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * S + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + S] + 1, dist[i + S + 1] + 1.4, dist[i + S - 1] + 1.4);
    }
    const bev = o.bevel === undefined ? 6 : o.bevel, base = o.base === undefined ? 0.56 : o.base;
    const amp = o.amp === undefined ? 0.55 : o.amp, tex = o.tex, add = o.add;
    const gx = o.gx === undefined ? 0.14 : o.gx, gy = o.gy === undefined ? 0.2 : o.gy;
    const w = x1 - x0 || 1, h = y1 - y0 || 1, ramp = mat.r, n = ramp.length;
    const height = d => { if (!bev) return 0; const k = 1 - Math.min(d, bev) / bev; return Math.sqrt(1 - k * k) * bev; };
    const ix = [], col = [], lit = [], ol = [];
    const line = o.ol === false ? 0 : o.ol ? rgb(o.ol) : mat.ol;
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * S + x;
      if (!mask[i]) {
        if (line && (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S])) ol.push(i);
        continue;
      }
      const sx = (height(dist[i + 1]) - height(dist[i - 1])) * 0.5, sy = (height(dist[i + S]) - height(dist[i - S])) * 0.5;
      const len = Math.sqrt(sx * sx + sy * sy + 1);
      let t = base + amp * ((0.5 * sx + 0.62 * sy + 0.6) / len - 0.6);
      t += gx * (0.5 - (x - x0) / w) + gy * (0.5 - (y - y0) / h);
      if (tex) t += tex(x, y);
      if (add) t += add(x, y, dist[i]);
      const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6;
      let k = Math.round(t * (n - 1) + d);
      k = k < 0 ? 0 : k >= n ? n - 1 : k;
      ix.push(i); col.push(ramp[k]); lit.push(ramp[Math.min(n - 1, k + 2)]);
    }
    return { i: Int32Array.from(ix), c: Uint32Array.from(col), h: Uint32Array.from(lit), o: Int32Array.from(ol), line };
  }
  // 部品を貼る。band(x,y)が真の画素は明るくする
  function put(p, dx, dy, band) {
    const d = (dy | 0) * S + (dx | 0);
    for (let k = 0; k < p.o.length; k++) G[p.o[k] + d] = p.line;
    if (band) {
      for (let k = 0; k < p.i.length; k++) { const j = p.i[k] + d; G[j] = band(j % S, (j / S) | 0) ? p.h[k] : p.c[k]; }
    } else {
      for (let k = 0; k < p.i.length; k++) G[p.i[k] + d] = p.c[k];
    }
  }
  function add(shape, mat, o) { put(part(shape, mat, o), 0, 0); }
  const memo = new Map();
  function once(key, make) { let v = memo.get(key); if (!v) memo.set(key, v = make()); return v; }
  function layer(fn) {
    const prev = G, buf = new Uint32Array(N);
    G = buf; fn(); G = prev;
    const ix = [], col = [];
    for (let i = 0; i < N; i++) if (buf[i]) { ix.push(i); col.push(buf[i]); }
    return { i: Int32Array.from(ix), c: Uint32Array.from(col) };
  }
  function show(l, dx, dy, band) {
    const d = (dy | 0) * S + (dx | 0);
    for (let k = 0; k < l.i.length; k++) {
      const j = l.i[k] + d;
      let c = l.c[k];
      if (band && band(j % S, (j / S) | 0)) c = tint(c, 70);
      G[j] = c;
    }
  }
  // 行ごとに横へずらして貼る（揺れ）
  function sway(l, off) {
    for (let k = 0; k < l.i.length; k++) {
      const j = l.i[k], y = (j / S) | 0, x = j % S + Math.round(off(y, j % S));
      if (x > 1 && x < S - 2) G[y * S + x] = l.c[k];
    }
  }
  function tint(c, v) {
    const r = Math.max(0, Math.min(255, (c & 255) + v)), g = Math.max(0, Math.min(255, (c >> 8 & 255) + v));
    const b = Math.max(0, Math.min(255, (c >> 16 & 255) + v * 0.8));
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) G[y * S + x] = typeof c === "string" ? rgb(c) : c;
  }
  function box(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) px(x, y, c);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (k === 1) px(x, y, c); else box(x - (k >> 1), y - (k >> 1), k, k, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      if (!w || w === 1) px(x, y, c); else box(Math.round(x) - (w >> 1), Math.round(y) - (w >> 1), w, w, c);
    }
  }
  // 十字のきらめき（size 1〜7）
  function glint(x, y, size, c, edge) {
    const s = Math.round(size);
    if (s < 1) return;
    x = Math.round(x); y = Math.round(y);
    const e = edge || "#ffe58a";
    for (let k = 1; k <= s; k++) {
      const col = k > s * 0.6 ? e : (c || "#ffffff");
      px(x + k, y, col); px(x - k, y, col); px(x, y + k, col); px(x, y - k, col);
    }
    px(x, y, "#ffffff");
    if (s > 2) { px(x + 1, y + 1, e); px(x - 1, y + 1, e); px(x + 1, y - 1, e); px(x - 1, y - 1, e); }
  }
  function twinkle(f, at, x, y, size, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) glint(x, y, size * Math.sin((t + 0.5) / 12 * Math.PI), c, edge);
  }
  // くねって昇る湯気
  function steam(x, y, h, f, seed, amp) {
    for (let k = 0; k <= h; k++) {
      const u = k / h, phase = ((k - f + seed * 17) % 24 + 24) % 24;
      if (phase >= 17) continue;
      const sx = x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * (amp || 6) * (0.3 + u * 0.7);
      const w = Math.max(1, Math.round(Math.sin((phase + 0.5) / 17 * Math.PI) * (1 - u * 0.45) * 4));
      const X = Math.round(sx - w / 2), Y = y - k;
      px(X - 1, Y, "#8f89ac"); px(X + w, Y, "#8f89ac");
      for (let i = 0; i < w; i++) px(X + i, Y, i === w - 1 && w > 1 ? "#cfd2ea" : "#ffffff");
    }
  }
  function flush() { ctx.putImageData(image, 0, 0); return canvas; }
  function clear() { G = screen; screen.fill(0); }
  const wrap = frame => ((Math.floor(frame) % 48) + 48) % 48;

  const brass = M("3a1c12 6e3a12 9a5c14 c4851c e4ac2c f8d252 fff0a0 fffbe0");
  const steel = M("18182c 3a3e5c 5c6484 848ca8 acb4cc d4dcec ffffff");
  const wood = M("2a0c10 481418 6a2018 8e3020 b0482a cc6a3a");
  const inner = M("140c24 1e1636 2a224a 382e60 4a3e78");
  const cx = 104, cy = 82;
  const knurl = (x, y) => (x % 4 === 0 ? -0.2 : x % 4 === 1 ? 0.14 : 0);
  const body = layer(() => {
    // 台座
    add(Q([[93, 118], [115, 118], [118, 136], [90, 136]]), brass, { bevel: 5, add: x => (x > 100 && x < 104 ? 0.22 : 0) });
    add(E(104, 140, 30, 8), brass, { bevel: 5, tex: TX.brush, base: 0.54 });
    add(E(104, 137, 16, 4), brass, { bevel: 3, base: 0.66 });
    // 横軸
    add(R(32, 72, 36, 20, 3), brass, { bevel: 9, gy: 0.5 });
    add(R(40, 68, 12, 28, 3), brass, { bevel: 6, tex: (x, y) => (y % 4 === 0 ? -0.2 : y % 4 === 1 ? 0.14 : 0) });
    add(R(57, 75, 16, 14, 2), steel, { bevel: 6, gy: 0.5 });
    // 胴
    add(E(cx, cy, 45, 45), brass, { bevel: 8, base: 0.56, gx: 0.26, gy: 0.3, tex: TX.brush });
    add(E(cx, cy, 37, 37), brass, { bevel: 4, base: 0.34, gx: -0.3, gy: -0.3 });
    add(E(cx, cy, 33, 33), inner, { bevel: 5, base: 0.5, gx: -0.2, gy: -0.3 });
    for (let i = 0; i < 24; i++) {
      const a = i * TAU / 24;
      px(cx + Math.cos(a) * 41, cy + Math.sin(a) * 41, "#6e3a12");
      px(cx + Math.cos(a) * 40, cy + Math.sin(a) * 40, "#fff0a0");
    }
    arc(cx, cy, 43, 43, Math.PI * 1.05, Math.PI * 1.4, "#fffbe0", 2);
  });
  const hubs = part(E(cx, cy, 7, 7), brass, { bevel: 7, base: 0.62 });
  // ぜんまい
  function spring(rot, rmax, turns) {
    const steps = 420;
    let prev = null;
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const u = i / steps, a = rot + u * turns * TAU, r = 7 + u * (rmax - 7);
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    for (const [dx, dy, c, wd] of [[1, 1, "#140c24", 3], [0, 0, "#848ca8", 2], [-1, -1, "#d4dcec", 1]]) {
      path(pts.map(p => [p[0] + dx, p[1] + dy]), c, wd);
    }
    const e = pts[pts.length - 1];
    disc(e[0], e[1], 2.4, "#acb4cc"); px(e[0] - 1, e[1] - 1, "#ffffff");
  }
  const crank = [];
  for (let n = 0; n < 24; n++) {
    crank.push(layer(() => {
      const a = n * TAU / 24;
      const hx = 32, c = Math.cos(a), s = Math.sin(a);
      const ex = hx + s * 5, ey = 82 - c * 33;
      const knob = () => {
        add(C(ex - 1, ey, ex - 15, ey, 6.4, 6.4), wood, { bevel: 6, tex: TX.woodH });
        add(E(ex - 16, ey, 3, 4.5), brass, { bevel: 3 });
      };
      const armPart = () => add(C(hx, 82, ex, ey, 4.6, 3.6), steel, { bevel: 4 });
      if (s < 0) { knob(); armPart(); } else { armPart(); knob(); }
      add(E(ex, ey, 3, 3), brass, { bevel: 3 });
      add(E(hx + 1, 82, 7, 11), brass, { bevel: 6 });
      disc(hx - 1, 82, 2, "#6e3a12");
    }));
  }
  return function(frame = 0) {
    const f = wrap(frame), w = f * TAU / 48;
    clear();
    show(body, 0, 0);
    const tight = 0.5 - Math.cos(w) * 0.5;
    spring(f * TAU / 48, 30 - tight * 9, 3.2 + tight * 1.4);
    put(hubs, 0, 0);
    const a = f * TAU / 24;
    box(cx - 1 + Math.round(Math.cos(a) * 3), cy - 1 + Math.round(Math.sin(a) * 3), 3, 3, "#6e3a12");
    disc(cx + Math.cos(a + Math.PI) * 3, cy + Math.sin(a + Math.PI) * 3, 1, "#fffbe0");
    show(crank[f % 24], 0, 0);
    arc(cx, cy, 29, 29, Math.PI * 1.08, Math.PI * 1.3, "#8a7cb8");
    twinkle(f, 6, 76, 50, 7);
    twinkle(f, 28, 135, 110, 5);
    twinkle(f, 40, 108, 138, 4);
    return flush();
  };
})();
return watch_mainspring_winder_hi;
},
function(){
const char_gold_leaf_beater_hi = (() => {
  // 金箔を極薄に打ち伸ばす金箔打ち職人　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  let G = screen;
  const TAU = Math.PI * 2;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const hexMemo = {};
  function rgb(h) {
    let c = hexMemo[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexMemo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  // 素材：暗い順の色の並び。先頭は輪郭色
  function M(list) {
    const a = list.split(" ").map(h => rgb("#" + h));
    return { ol: a[0], r: a.slice(1) };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // 形：[x0, y0, x1, y1, 内外判定]
  function E(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    return [cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }];
  }
  function Q(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d, (x, y) => {
      let inn = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
      }
      return inn;
    }];
  }
  function R(x0, y0, w, h, r) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1, k = r || 0;
    return [x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      const dx = Math.max(x0 + k - x, x - x1 + k, 0), dy = Math.max(y0 + k - y, y - y1 + k, 0);
      return dx * dx + dy * dy <= k * k + 0.8;
    }];
  }
  function C(x0, y0, x1, y1, r0, r1) {
    const q = r1 === undefined ? r0 : r1, m = Math.max(r0, q) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return [Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (q - r0) * s + 0.3;
      return ex * ex + ey * ey <= w * w;
    }];
  }
  function U(...s) {
    return [Math.min(...s.map(a => a[0])), Math.min(...s.map(a => a[1])), Math.max(...s.map(a => a[2])), Math.max(...s.map(a => a[3])),
      (x, y) => { for (let i = 0; i < s.length; i++) if (s[i][4](x, y)) return true; return false; }];
  }
  function D(a, b) { return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && !b[4](x, y)]; }
  function I(a, b) { return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && b[4](x, y)]; }
  // 折れ線の太い管
  function T(p, r0, r1) {
    const q = r1 === undefined ? r0 : r1, n = p.length - 1, parts = [];
    for (let i = 0; i < n; i++) parts.push(C(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (q - r0) * i / n, r0 + (q - r0) * (i + 1) / n));
    return U(...parts);
  }

  // 質感
  const TX = {
    grain: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.1 : hash(x, y) < 0.06 ? -0.1 : 0),
    woodH: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.12) * 5; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodV: (x, y) => TX.woodH(y, x),
    brush: (x, y) => (noise(x * 0.06, y * 0.9) - 0.5) * 0.15,
    brushV: (x, y) => (noise(x * 0.9, y * 0.06) - 0.5) * 0.15,
    leather: (x, y) => (noise(x * 0.65, y * 0.65) - noise(x * 0.65 - 0.5, y * 0.65 - 0.5)) * 0.22,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 300) % 4 === 0 ? 0.05 : 0) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.9 + y * 0.25, y * 0.34) - 0.5) * 0.34 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    rock: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.24 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? -0.12 : 0),
    soft: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.06
  };

  // 部品を作る：縁からの距離で丸みを付けて陰影を計算する
  const dist = new Float32Array(N), mask = new Uint8Array(N);
  function part(shape, mat, o) {
    o = o || {};
    const x0 = Math.max(2, Math.floor(shape[0])), y0 = Math.max(2, Math.floor(shape[1]));
    const x1 = Math.min(S - 3, Math.ceil(shape[2])), y1 = Math.min(S - 3, Math.ceil(shape[3]));
    const test = shape[4];
    for (let y = y0 - 2; y <= y1 + 2; y++) mask.fill(0, y * S + x0 - 2, y * S + x1 + 3);
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * S + x, inn = x >= x0 && x <= x1 && y >= y0 && y <= y1 && test(x, y);
      mask[i] = inn ? 1 : 0;
      dist[i] = inn ? 99 : 0;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - S] + 1, dist[i - S - 1] + 1.4, dist[i - S + 1] + 1.4);
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * S + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + S] + 1, dist[i + S + 1] + 1.4, dist[i + S - 1] + 1.4);
    }
    const bev = o.bevel === undefined ? 6 : o.bevel, base = o.base === undefined ? 0.56 : o.base;
    const amp = o.amp === undefined ? 0.55 : o.amp, tex = o.tex, add = o.add;
    const gx = o.gx === undefined ? 0.14 : o.gx, gy = o.gy === undefined ? 0.2 : o.gy;
    const w = x1 - x0 || 1, h = y1 - y0 || 1, ramp = mat.r, n = ramp.length;
    const height = d => { if (!bev) return 0; const k = 1 - Math.min(d, bev) / bev; return Math.sqrt(1 - k * k) * bev; };
    const ix = [], col = [], lit = [], ol = [];
    const line = o.ol === false ? 0 : o.ol ? rgb(o.ol) : mat.ol;
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * S + x;
      if (!mask[i]) {
        if (line && (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S])) ol.push(i);
        continue;
      }
      const sx = (height(dist[i + 1]) - height(dist[i - 1])) * 0.5, sy = (height(dist[i + S]) - height(dist[i - S])) * 0.5;
      const len = Math.sqrt(sx * sx + sy * sy + 1);
      let t = base + amp * ((0.5 * sx + 0.62 * sy + 0.6) / len - 0.6);
      t += gx * (0.5 - (x - x0) / w) + gy * (0.5 - (y - y0) / h);
      if (tex) t += tex(x, y);
      if (add) t += add(x, y, dist[i]);
      const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6;
      let k = Math.round(t * (n - 1) + d);
      k = k < 0 ? 0 : k >= n ? n - 1 : k;
      ix.push(i); col.push(ramp[k]); lit.push(ramp[Math.min(n - 1, k + 2)]);
    }
    return { i: Int32Array.from(ix), c: Uint32Array.from(col), h: Uint32Array.from(lit), o: Int32Array.from(ol), line };
  }
  // 部品を貼る。band(x,y)が真の画素は明るくする
  function put(p, dx, dy, band) {
    const d = (dy | 0) * S + (dx | 0);
    for (let k = 0; k < p.o.length; k++) G[p.o[k] + d] = p.line;
    if (band) {
      for (let k = 0; k < p.i.length; k++) { const j = p.i[k] + d; G[j] = band(j % S, (j / S) | 0) ? p.h[k] : p.c[k]; }
    } else {
      for (let k = 0; k < p.i.length; k++) G[p.i[k] + d] = p.c[k];
    }
  }
  function add(shape, mat, o) { put(part(shape, mat, o), 0, 0); }
  const memo = new Map();
  function once(key, make) { let v = memo.get(key); if (!v) memo.set(key, v = make()); return v; }
  function layer(fn) {
    const prev = G, buf = new Uint32Array(N);
    G = buf; fn(); G = prev;
    const ix = [], col = [];
    for (let i = 0; i < N; i++) if (buf[i]) { ix.push(i); col.push(buf[i]); }
    return { i: Int32Array.from(ix), c: Uint32Array.from(col) };
  }
  function show(l, dx, dy, band) {
    const d = (dy | 0) * S + (dx | 0);
    for (let k = 0; k < l.i.length; k++) {
      const j = l.i[k] + d;
      let c = l.c[k];
      if (band && band(j % S, (j / S) | 0)) c = tint(c, 70);
      G[j] = c;
    }
  }
  // 行ごとに横へずらして貼る（揺れ）
  function sway(l, off) {
    for (let k = 0; k < l.i.length; k++) {
      const j = l.i[k], y = (j / S) | 0, x = j % S + Math.round(off(y, j % S));
      if (x > 1 && x < S - 2) G[y * S + x] = l.c[k];
    }
  }
  function tint(c, v) {
    const r = Math.max(0, Math.min(255, (c & 255) + v)), g = Math.max(0, Math.min(255, (c >> 8 & 255) + v));
    const b = Math.max(0, Math.min(255, (c >> 16 & 255) + v * 0.8));
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) G[y * S + x] = typeof c === "string" ? rgb(c) : c;
  }
  function box(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) px(x, y, c);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (k === 1) px(x, y, c); else box(x - (k >> 1), y - (k >> 1), k, k, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      if (!w || w === 1) px(x, y, c); else box(Math.round(x) - (w >> 1), Math.round(y) - (w >> 1), w, w, c);
    }
  }
  // 十字のきらめき（size 1〜7）
  function glint(x, y, size, c, edge) {
    const s = Math.round(size);
    if (s < 1) return;
    x = Math.round(x); y = Math.round(y);
    const e = edge || "#ffe58a";
    for (let k = 1; k <= s; k++) {
      const col = k > s * 0.6 ? e : (c || "#ffffff");
      px(x + k, y, col); px(x - k, y, col); px(x, y + k, col); px(x, y - k, col);
    }
    px(x, y, "#ffffff");
    if (s > 2) { px(x + 1, y + 1, e); px(x - 1, y + 1, e); px(x + 1, y - 1, e); px(x - 1, y - 1, e); }
  }
  function twinkle(f, at, x, y, size, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) glint(x, y, size * Math.sin((t + 0.5) / 12 * Math.PI), c, edge);
  }
  // くねって昇る湯気
  function steam(x, y, h, f, seed, amp) {
    for (let k = 0; k <= h; k++) {
      const u = k / h, phase = ((k - f + seed * 17) % 24 + 24) % 24;
      if (phase >= 17) continue;
      const sx = x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * (amp || 6) * (0.3 + u * 0.7);
      const w = Math.max(1, Math.round(Math.sin((phase + 0.5) / 17 * Math.PI) * (1 - u * 0.45) * 4));
      const X = Math.round(sx - w / 2), Y = y - k;
      px(X - 1, Y, "#8f89ac"); px(X + w, Y, "#8f89ac");
      for (let i = 0; i < w; i++) px(X + i, Y, i === w - 1 && w > 1 ? "#cfd2ea" : "#ffffff");
    }
  }
  function flush() { ctx.putImageData(image, 0, 0); return canvas; }
  function clear() { G = screen; screen.fill(0); }
  const wrap = frame => ((Math.floor(frame) % 48) + 48) % 48;

  const skin = M("4a1c18 9a5038 bc6c48 d8885c eca474 f8c094 ffdcb4");
  const indigo = M("0c0e2a 161c44 202a5e 2c3c7c 3e549c 5874b8 7c9ad4");
  const hair = M("0c0810 1c1420 2e2230 443444 5e4a5c");
  const cloth = M("5a5478 a8a4c4 cccadf e8e7f4 ffffff");
  const gold = M("5a2a08 9a5c0c c4860e e8b41c fcd836 fff07c fffbd0");
  const stone = M("1a1a2a 36384c 50546a 6c7088 8a8ea4 a8acc0");
  const wood = M("2a1008 5a2c10 7c4418 9e6022 be8232 daa24a f0c46c");
  const paper = M("5a4430 b49c74 d4c098 ecdcb8 faf0d4");

  const rear = layer(() => {
    // 座った脚
    add(U(E(50, 134, 30, 13), C(30, 138, 84, 137, 11, 9)), indigo, { bevel: 10, tex: TX.cloth, base: 0.46 });
    add(E(26, 141, 10, 7, -0.2), cloth, { bevel: 5, base: 0.55 });
    path(spline([[30, 128], [52, 126], [70, 134]]), "#161c44", 2);
    // 胴
    add(Q([[36, 74], [52, 66], [66, 68], [78, 80], [78, 110], [72, 132], [32, 132], [30, 100]]), indigo, { bevel: 14, tex: TX.cloth, base: 0.56 });
    path([[52, 70], [64, 92], [68, 70]], "#e8e7f4", 3);
    path([[50, 70], [63, 95], [66, 92]], "#0c0e2a");
    add(R(31, 111, 47, 9, 3), hair, { bevel: 4, tex: TX.cloth, base: 0.6 });
    for (let k = 0; k < 14; k++) {
      const x = 38 + hash(k, 3) * 26, y = 84 + hash(3, k) * 24;
      seg(x - 1, y, x + 1, y, "#7c9ad4"); px(x, y - 1, "#7c9ad4"); px(x, y + 1, "#7c9ad4");
    }
  });
  const head = layer(() => {
    add(R(54, 58, 14, 14, 4), skin, { bevel: 5, base: 0.46 });
    add(E(61, 44, 20, 21), skin, { bevel: 11, base: 0.6 });
    add(U(E(56, 30, 23, 15), E(44, 42, 9, 16)), hair, { bevel: 9, tex: (x, y) => (noise(x * 0.8, y * 0.2) - 0.5) * 0.3 });
    add(E(50, 47, 4, 5.5), skin, { bevel: 3 });
    px(50, 47, "#9a5038"); px(50, 48, "#9a5038");
    // 鉢巻き
    add(Q([[36, 32], [58, 28], [83, 34], [82, 42], [58, 37], [37, 41]]), cloth, { bevel: 3, base: 0.66 });
    add(Q([[37, 36], [20, 30], [16, 37], [36, 42]]), cloth, { bevel: 3, base: 0.62 });
    add(Q([[37, 39], [23, 48], [28, 53], [39, 43]]), cloth, { bevel: 3, base: 0.5 });
    add(E(37, 38, 5, 5), cloth, { bevel: 4 });
    disc(68, 35, 2.4, "#d83838");
    // 顔（伏し目）
    path([[63, 45], [68, 44], [70, 45]], "#1c1420", 2);
    path([[76, 45], [79, 45]], "#1c1420", 2);
    box(65, 48, 4, 3, "#1c1420"); px(66, 48, "#ffffff");
    box(76, 48, 3, 3, "#1c1420"); px(77, 48, "#ffffff");
    path([[74, 50], [76, 54], [73, 55]], "#bc6c48");
    path([[68, 60], [72, 61], [75, 59]], "#8a2c28", 2);
    disc(62, 55, 2.6, "#f08474");
  });
  const table = layer(() => {
    add(Q([[82, 122], [148, 122], [152, 144], [80, 144]]), stone, { bevel: 7, tex: TX.rock });
    add(Q([[86, 112], [144, 112], [149, 123], [81, 123]]), stone, { bevel: 3, tex: TX.rock, base: 0.72 });
    for (let k = 0; k < 4; k++) {
      const y = 116 - k * 3;
      add(Q([[91 - k % 2 * 2, y - 2], [137 + k % 2 * 3, y - 2], [140 + k % 2 * 3, y + 3], [89 - k % 2 * 2, y + 3]]), k === 3 ? gold : paper, { bevel: 2, base: 0.64, tex: TX.grain });
    }
  });
  const free = layer(() => {
    add(T([[70, 82], [88, 96]], 9, 7), indigo, { bevel: 8, tex: TX.cloth, base: 0.45 });
    add(C(88, 96, 98, 103, 4.6, 4), skin, { bevel: 4 });
    add(E(101, 105, 6, 4.5, 0.3), skin, { bevel: 4 });
    for (let k = 0; k < 3; k++) path([[102 + k * 2, 104 + k], [105 + k * 2, 107 + k]], "#9a5038");
  });
  // 打ち下ろす腕と木槌。n=0 が振り上げ、8 が打撃
  const arms = [];
  for (let n = 0; n <= 8; n++) {
    arms.push(layer(() => {
      const u = n / 8;
      const hx = 96 + u * 12, hy = 58 + u * 30;
      const ang = -1.25 + u * 1.55;
      const mx = hx + Math.cos(ang) * 23, my = hy + Math.sin(ang) * 23;
      const ex = 80 + u * 4, ey = 84 + u * 8;
      add(T([[60, 80], [ex, ey]], 10, 8), indigo, { bevel: 9, tex: TX.cloth, base: 0.58 });
      add(C(ex, ey, hx, hy, 5.2, 4.2), skin, { bevel: 5 });
      add(C(ex - 2, ey, ex + (hx - ex) * 0.18, ey + (hy - ey) * 0.18, 7, 6), cloth, { bevel: 4, base: 0.55 });
      add(C(hx - Math.cos(ang) * 8, hy - Math.sin(ang) * 8, mx, my, 2.6), wood, { bevel: 3 });
      const nx = -Math.sin(ang), ny = Math.cos(ang);
      add(C(mx - nx * 9, my - ny * 9, mx + nx * 9, my + ny * 9, 9), wood, { bevel: 8, tex: TX.woodH, base: 0.6 });
      for (const s of [-1, 1]) add(C(mx + nx * 4 * s - Math.cos(ang) * 8, my + ny * 4 * s - Math.sin(ang) * 8, mx + nx * 4 * s + Math.cos(ang) * 8, my + ny * 4 * s + Math.sin(ang) * 8, 1), hair, { bevel: 1 });
      add(E(hx, hy, 6, 6), skin, { bevel: 4 });
      seg(hx - 2, hy - 1, hx + 2, hy + 2, "#9a5038");
    }));
  }
  return function(frame = 0) {
    const f = wrap(frame);
    clear();
    const t = f % 24;
    const u = t < 10 ? 1 - t / 10 : t < 16 ? 0 : (t - 15) / 8;
    const n = Math.round(Math.max(0, Math.min(1, t < 16 ? u : u * u)) * 8);
    const hit = t < 3;
    const bob = hit ? 1 : 0;
    show(rear, 0, 0);
    show(head, 0, bob);
    show(table, 0, hit ? 1 : 0);
    show(free, 0, 0);
    show(arms[n], 0, 0);
    // 金の星粉
    if (t < 16) {
      for (let k = 0; k < 14; k++) {
        const a = Math.PI + (k + 0.5) / 14 * Math.PI, r = 8 + t * (1.6 + hash(k, 1) * 1.5);
        const x = 123 + Math.cos(a) * r * 1.1, y = 107 + Math.sin(a) * r * 0.9 + t * t * 0.07;
        const s = (1 - t / 16) * (3 + hash(1, k) * 3.4);
        if (x < 152) glint(x, y, s, "#fff07c", "#c4860e");
      }
    }
    twinkle(f, 14, 96, 106, 5);
    twinkle(f, 38, 132, 110, 5);
    twinkle(f, 30, 115, 26, 4);
    return flush();
  };
})();
return char_gold_leaf_beater_hi;
},
function(){
const chalk_flint_band_cliff_hi = (() => {
  // 白亜の崖に黒い火打石の帯が走る地形　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  let G = screen;
  const TAU = Math.PI * 2;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const hexMemo = {};
  function rgb(h) {
    let c = hexMemo[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexMemo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  // 素材：暗い順の色の並び。先頭は輪郭色
  function M(list) {
    const a = list.split(" ").map(h => rgb("#" + h));
    return { ol: a[0], r: a.slice(1) };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // 形：[x0, y0, x1, y1, 内外判定]
  function E(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    return [cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }];
  }
  function Q(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d, (x, y) => {
      let inn = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
      }
      return inn;
    }];
  }
  function R(x0, y0, w, h, r) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1, k = r || 0;
    return [x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      const dx = Math.max(x0 + k - x, x - x1 + k, 0), dy = Math.max(y0 + k - y, y - y1 + k, 0);
      return dx * dx + dy * dy <= k * k + 0.8;
    }];
  }
  function C(x0, y0, x1, y1, r0, r1) {
    const q = r1 === undefined ? r0 : r1, m = Math.max(r0, q) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return [Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (q - r0) * s + 0.3;
      return ex * ex + ey * ey <= w * w;
    }];
  }
  function U(...s) {
    return [Math.min(...s.map(a => a[0])), Math.min(...s.map(a => a[1])), Math.max(...s.map(a => a[2])), Math.max(...s.map(a => a[3])),
      (x, y) => { for (let i = 0; i < s.length; i++) if (s[i][4](x, y)) return true; return false; }];
  }
  function D(a, b) { return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && !b[4](x, y)]; }
  function I(a, b) { return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && b[4](x, y)]; }
  // 折れ線の太い管
  function T(p, r0, r1) {
    const q = r1 === undefined ? r0 : r1, n = p.length - 1, parts = [];
    for (let i = 0; i < n; i++) parts.push(C(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (q - r0) * i / n, r0 + (q - r0) * (i + 1) / n));
    return U(...parts);
  }

  // 質感
  const TX = {
    grain: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.1 : hash(x, y) < 0.06 ? -0.1 : 0),
    woodH: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.12) * 5; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodV: (x, y) => TX.woodH(y, x),
    brush: (x, y) => (noise(x * 0.06, y * 0.9) - 0.5) * 0.15,
    brushV: (x, y) => (noise(x * 0.9, y * 0.06) - 0.5) * 0.15,
    leather: (x, y) => (noise(x * 0.65, y * 0.65) - noise(x * 0.65 - 0.5, y * 0.65 - 0.5)) * 0.22,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 300) % 4 === 0 ? 0.05 : 0) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.9 + y * 0.25, y * 0.34) - 0.5) * 0.34 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    rock: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.24 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? -0.12 : 0),
    soft: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.06
  };

  // 部品を作る：縁からの距離で丸みを付けて陰影を計算する
  const dist = new Float32Array(N), mask = new Uint8Array(N);
  function part(shape, mat, o) {
    o = o || {};
    const x0 = Math.max(2, Math.floor(shape[0])), y0 = Math.max(2, Math.floor(shape[1]));
    const x1 = Math.min(S - 3, Math.ceil(shape[2])), y1 = Math.min(S - 3, Math.ceil(shape[3]));
    const test = shape[4];
    for (let y = y0 - 2; y <= y1 + 2; y++) mask.fill(0, y * S + x0 - 2, y * S + x1 + 3);
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * S + x, inn = x >= x0 && x <= x1 && y >= y0 && y <= y1 && test(x, y);
      mask[i] = inn ? 1 : 0;
      dist[i] = inn ? 99 : 0;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - S] + 1, dist[i - S - 1] + 1.4, dist[i - S + 1] + 1.4);
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * S + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + S] + 1, dist[i + S + 1] + 1.4, dist[i + S - 1] + 1.4);
    }
    const bev = o.bevel === undefined ? 6 : o.bevel, base = o.base === undefined ? 0.56 : o.base;
    const amp = o.amp === undefined ? 0.55 : o.amp, tex = o.tex, add = o.add;
    const gx = o.gx === undefined ? 0.14 : o.gx, gy = o.gy === undefined ? 0.2 : o.gy;
    const w = x1 - x0 || 1, h = y1 - y0 || 1, ramp = mat.r, n = ramp.length;
    const height = d => { if (!bev) return 0; const k = 1 - Math.min(d, bev) / bev; return Math.sqrt(1 - k * k) * bev; };
    const ix = [], col = [], lit = [], ol = [];
    const line = o.ol === false ? 0 : o.ol ? rgb(o.ol) : mat.ol;
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * S + x;
      if (!mask[i]) {
        if (line && (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S])) ol.push(i);
        continue;
      }
      const sx = (height(dist[i + 1]) - height(dist[i - 1])) * 0.5, sy = (height(dist[i + S]) - height(dist[i - S])) * 0.5;
      const len = Math.sqrt(sx * sx + sy * sy + 1);
      let t = base + amp * ((0.5 * sx + 0.62 * sy + 0.6) / len - 0.6);
      t += gx * (0.5 - (x - x0) / w) + gy * (0.5 - (y - y0) / h);
      if (tex) t += tex(x, y);
      if (add) t += add(x, y, dist[i]);
      const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6;
      let k = Math.round(t * (n - 1) + d);
      k = k < 0 ? 0 : k >= n ? n - 1 : k;
      ix.push(i); col.push(ramp[k]); lit.push(ramp[Math.min(n - 1, k + 2)]);
    }
    return { i: Int32Array.from(ix), c: Uint32Array.from(col), h: Uint32Array.from(lit), o: Int32Array.from(ol), line };
  }
  // 部品を貼る。band(x,y)が真の画素は明るくする
  function put(p, dx, dy, band) {
    const d = (dy | 0) * S + (dx | 0);
    for (let k = 0; k < p.o.length; k++) G[p.o[k] + d] = p.line;
    if (band) {
      for (let k = 0; k < p.i.length; k++) { const j = p.i[k] + d; G[j] = band(j % S, (j / S) | 0) ? p.h[k] : p.c[k]; }
    } else {
      for (let k = 0; k < p.i.length; k++) G[p.i[k] + d] = p.c[k];
    }
  }
  function add(shape, mat, o) { put(part(shape, mat, o), 0, 0); }
  const memo = new Map();
  function once(key, make) { let v = memo.get(key); if (!v) memo.set(key, v = make()); return v; }
  function layer(fn) {
    const prev = G, buf = new Uint32Array(N);
    G = buf; fn(); G = prev;
    const ix = [], col = [];
    for (let i = 0; i < N; i++) if (buf[i]) { ix.push(i); col.push(buf[i]); }
    return { i: Int32Array.from(ix), c: Uint32Array.from(col) };
  }
  function show(l, dx, dy, band) {
    const d = (dy | 0) * S + (dx | 0);
    for (let k = 0; k < l.i.length; k++) {
      const j = l.i[k] + d;
      let c = l.c[k];
      if (band && band(j % S, (j / S) | 0)) c = tint(c, 70);
      G[j] = c;
    }
  }
  // 行ごとに横へずらして貼る（揺れ）
  function sway(l, off) {
    for (let k = 0; k < l.i.length; k++) {
      const j = l.i[k], y = (j / S) | 0, x = j % S + Math.round(off(y, j % S));
      if (x > 1 && x < S - 2) G[y * S + x] = l.c[k];
    }
  }
  function tint(c, v) {
    const r = Math.max(0, Math.min(255, (c & 255) + v)), g = Math.max(0, Math.min(255, (c >> 8 & 255) + v));
    const b = Math.max(0, Math.min(255, (c >> 16 & 255) + v * 0.8));
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) G[y * S + x] = typeof c === "string" ? rgb(c) : c;
  }
  function box(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) px(x, y, c);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (k === 1) px(x, y, c); else box(x - (k >> 1), y - (k >> 1), k, k, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      if (!w || w === 1) px(x, y, c); else box(Math.round(x) - (w >> 1), Math.round(y) - (w >> 1), w, w, c);
    }
  }
  // 十字のきらめき（size 1〜7）
  function glint(x, y, size, c, edge) {
    const s = Math.round(size);
    if (s < 1) return;
    x = Math.round(x); y = Math.round(y);
    const e = edge || "#ffe58a";
    for (let k = 1; k <= s; k++) {
      const col = k > s * 0.6 ? e : (c || "#ffffff");
      px(x + k, y, col); px(x - k, y, col); px(x, y + k, col); px(x, y - k, col);
    }
    px(x, y, "#ffffff");
    if (s > 2) { px(x + 1, y + 1, e); px(x - 1, y + 1, e); px(x + 1, y - 1, e); px(x - 1, y - 1, e); }
  }
  function twinkle(f, at, x, y, size, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) glint(x, y, size * Math.sin((t + 0.5) / 12 * Math.PI), c, edge);
  }
  // くねって昇る湯気
  function steam(x, y, h, f, seed, amp) {
    for (let k = 0; k <= h; k++) {
      const u = k / h, phase = ((k - f + seed * 17) % 24 + 24) % 24;
      if (phase >= 17) continue;
      const sx = x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * (amp || 6) * (0.3 + u * 0.7);
      const w = Math.max(1, Math.round(Math.sin((phase + 0.5) / 17 * Math.PI) * (1 - u * 0.45) * 4));
      const X = Math.round(sx - w / 2), Y = y - k;
      px(X - 1, Y, "#8f89ac"); px(X + w, Y, "#8f89ac");
      for (let i = 0; i < w; i++) px(X + i, Y, i === w - 1 && w > 1 ? "#cfd2ea" : "#ffffff");
    }
  }
  function flush() { ctx.putImageData(image, 0, 0); return canvas; }
  function clear() { G = screen; screen.fill(0); }
  const wrap = frame => ((Math.floor(frame) % 48) + 48) % 48;

  const chalk = M("4a4668 8e8cac b4b2cc d2d2e4 e8e8f2 f8f8fc ffffff");
  const flint = M("08080e 14141e 22222e 343442 4c4c5c 6e6e80 9a9aac");
  const grass = M("0c2410 164a18 22681e 339026 52b030 86d040 c4ee6c");
  const soil = M("2a140c 4a2a14 6e421c 8e5c28");
  const sea = M("08204a 0e3c78 1660a4 2288c4 3cb0da 74d4ea");

  const cliff = layer(() => {
    add(Q([[18, 44], [60, 40], [108, 45], [110, 80], [106, 100], [113, 118], [110, 136], [22, 137], [14, 120], [20, 100], [15, 70]]), chalk, { bevel: 8, tex: TX.rock, base: 0.68 });
    add(Q([[108, 45], [144, 38], [148, 66], [143, 92], [150, 112], [146, 128], [110, 136], [113, 118], [106, 100], [110, 80]]), chalk, { bevel: 8, tex: TX.rock, base: 0.42 });
    // 地層と割れ目
    for (const y of [58, 71, 112, 124]) {
      for (let x = 19; x < 145; x++) {
        const yy = y + Math.round((noise(x * 0.09, y) - 0.5) * 6) - (x > 108 ? Math.round((x - 108) * 0.22) : 0);
        if (hash(x >> 3, y) > 0.22) { px(x, yy, x > 108 ? "#8e8cac" : "#b4b2cc"); px(x, yy + 1, "#ffffff"); }
      }
    }
    for (const c of [[34, 50, 30], [62, 100, 32], [88, 46, 38], [126, 98, 28], [46, 104, 24]]) {
      let x = c[0];
      for (let k = 0; k < c[2]; k++) {
        const nx = x + (hash(c[0], k) - 0.5) * 2.6;
        px(nx, c[1] + k, "#8e8cac"); px(nx + 1, c[1] + k, "#ffffff");
        x = nx;
      }
    }
    // 火打石の帯
    const stones = [[23, 90, 8, 6], [37, 88, 7, 7], [50, 92, 8, 5.5], [64, 89, 8, 7], [78, 91, 6.5, 6], [90, 88, 8, 6.5], [103, 90, 7, 6], [116, 86, 7, 7], [129, 84, 7.5, 5.5], [141, 81, 6, 6]];
    for (let i = 0; i < stones.length; i++) {
      const s = stones[i];
      add(U(E(s[0], s[1], s[2], s[3], (i % 3 - 1) * 0.3), E(s[0] + (i % 2 ? 3 : -3), s[1] + 2, s[2] * 0.6, s[3] * 0.7)), flint, { bevel: 7, base: 0.5, tex: TX.grain, ol: "#c4c2dc" });
      disc(s[0] - 2, s[1] - 2, 1.2, "#9a9aac");
    }
    for (let i = 0; i < 26; i++) {
      const x = 20 + i * 5 + hash(i, 4) * 3, y = 100 + hash(4, i) * 4 - (x > 108 ? (x - 108) * 0.2 : 0) - (i % 2) * 22;
      disc(x, y, 1.4, "#343442"); px(x - 1, y - 1, "#8e8cac");
    }
    // 崖下の落石
    add(E(38, 137, 13, 8), chalk, { bevel: 7, tex: TX.rock, base: 0.6 });
    add(E(58, 140, 8, 6), chalk, { bevel: 5, tex: TX.rock, base: 0.52 });
    add(E(128, 135, 11, 8), chalk, { bevel: 7, tex: TX.rock, base: 0.5 });
    add(E(52, 143, 5, 3.5), flint, { bevel: 3 });
    add(Q([[14, 37], [50, 31], [100, 36], [148, 30], [148, 42], [110, 50], [60, 46], [15, 50]]), soil, { bevel: 3, tex: TX.grain });
    const turf = [E(82, 34, 62, 7)];
    for (let x = 18; x <= 146; x += 8) turf.push(E(x, 37 + (hash(x, 1) - 0.5) * 6 - (x > 108 ? (x - 108) * 0.14 : 0), 7, 6 + hash(1, x) * 4));
    add(U(...turf), grass, { bevel: 6, tex: TX.fur, base: 0.6, gy: 0.4 });
  });
  function blades(f) {
    const w = f * TAU / 24;
    for (let i = 0; i < 24; i++) {
      const x = 19 + i * 5.4 + (hash(i, 9) - 0.5) * 5, root = 36 - Math.abs(Math.sin(i * 1.7)) * 5 - (x > 112 ? (x - 112) * 0.12 : 0);
      const len = 5 + hash(i, 7) * 8;
      const lean = (hash(7, i) - 0.3) * 8 + Math.sin(w - i * 0.62) * 3.4;
      const p = [[x, root + 3], [x + lean * 0.35, root - len * 0.55], [x + lean, root - len]];
      path([[p[0][0] + 1, p[0][1]], [p[1][0] + 1, p[1][1]], [p[2][0], p[2][1]]], "#164a18");
      path(p, i % 3 === 0 ? "#c4ee6c" : i % 3 === 1 ? "#52b030" : "#86d040");
      if (i % 6 === 3) { disc(p[2][0], p[2][1], 2, "#ffffff"); px(p[2][0], p[2][1], "#f8c830"); }
    }
  }
  const water = part(Q([[11, 139], [30, 136], [60, 142], [100, 138], [130, 134], [152, 138], [148, 150], [110, 153], [40, 153], [14, 149]]), sea, { bevel: 5, tex: (x, y) => (noise(x * 0.08, y * 0.5) - 0.5) * 0.36 });
  return function(frame = 0) {
    const f = wrap(frame), w = f * TAU / 48;
    clear();
    show(cliff, 0, 0);
    blades(f);
    put(water, 0, 0);
    for (let x = 14; x < 149; x++) {
      const crest = Math.round(139 - (x > 116 ? 2 : 0) + Math.sin(x * 0.14 - w * 2) * 2.4);
      if (noise(x * 0.12 - f % 48 * 0, 3) > 0.2) { px(x, crest, "#ffffff"); px(x, crest + 1, Math.sin(x * 0.5 - w * 4) > 0 ? "#ffffff" : "#74d4ea"); }
      const c2 = Math.round(147 + Math.sin(x * 0.11 - w * 2 + 2) * 1.6);
      if (Math.sin(x * 0.21 - w * 2) > 0.3) px(x, c2, "#74d4ea");
    }
    for (let g = 0; g < 2; g++) {
      const x = 82 + Math.cos(w + g * 2.6) * 54, y = 17 + g * 6 + Math.sin(w * 2 + g) * 3;
      const up = Math.sin(w * 4 + g * 2) * 3;
      for (const [c, o] of [["#4a4668", 1], ["#ffffff", 0]]) {
        path([[x - 6, y - up + o], [x - 2, y - 1 + o], [x, y + 1 + o]], c, 2 - o);
        path([[x, y + 1 + o], [x + 2, y - 1 + o], [x + 6, y - up + o]], c, 2 - o);
      }
    }
    twinkle(f, 8, 44, 62, 5, "#ffffff", "#b4d8ff");
    twinkle(f, 30, 90, 86, 5, "#ffffff", "#b4d8ff");
    return flush();
  };
})();
return chalk_flint_band_cliff_hi;
},
function(){
const bg_clockmaker_attic_window_hi = (() => {
  // 大時計の裏側から夕暮れの街を望む景　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  let G = screen;
  const TAU = Math.PI * 2;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const hexMemo = {};
  function rgb(h) {
    let c = hexMemo[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexMemo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  // 素材：暗い順の色の並び。先頭は輪郭色
  function M(list) {
    const a = list.split(" ").map(h => rgb("#" + h));
    return { ol: a[0], r: a.slice(1) };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // 形：[x0, y0, x1, y1, 内外判定]
  function E(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    return [cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }];
  }
  function Q(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d, (x, y) => {
      let inn = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
      }
      return inn;
    }];
  }
  function R(x0, y0, w, h, r) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1, k = r || 0;
    return [x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      const dx = Math.max(x0 + k - x, x - x1 + k, 0), dy = Math.max(y0 + k - y, y - y1 + k, 0);
      return dx * dx + dy * dy <= k * k + 0.8;
    }];
  }
  function C(x0, y0, x1, y1, r0, r1) {
    const q = r1 === undefined ? r0 : r1, m = Math.max(r0, q) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return [Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (q - r0) * s + 0.3;
      return ex * ex + ey * ey <= w * w;
    }];
  }
  function U(...s) {
    return [Math.min(...s.map(a => a[0])), Math.min(...s.map(a => a[1])), Math.max(...s.map(a => a[2])), Math.max(...s.map(a => a[3])),
      (x, y) => { for (let i = 0; i < s.length; i++) if (s[i][4](x, y)) return true; return false; }];
  }
  function D(a, b) { return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && !b[4](x, y)]; }
  function I(a, b) { return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && b[4](x, y)]; }
  // 折れ線の太い管
  function T(p, r0, r1) {
    const q = r1 === undefined ? r0 : r1, n = p.length - 1, parts = [];
    for (let i = 0; i < n; i++) parts.push(C(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (q - r0) * i / n, r0 + (q - r0) * (i + 1) / n));
    return U(...parts);
  }

  // 質感
  const TX = {
    grain: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.1 : hash(x, y) < 0.06 ? -0.1 : 0),
    woodH: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.12) * 5; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodV: (x, y) => TX.woodH(y, x),
    brush: (x, y) => (noise(x * 0.06, y * 0.9) - 0.5) * 0.15,
    brushV: (x, y) => (noise(x * 0.9, y * 0.06) - 0.5) * 0.15,
    leather: (x, y) => (noise(x * 0.65, y * 0.65) - noise(x * 0.65 - 0.5, y * 0.65 - 0.5)) * 0.22,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 300) % 4 === 0 ? 0.05 : 0) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.9 + y * 0.25, y * 0.34) - 0.5) * 0.34 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    rock: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.24 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? -0.12 : 0),
    soft: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.06
  };

  // 部品を作る：縁からの距離で丸みを付けて陰影を計算する
  const dist = new Float32Array(N), mask = new Uint8Array(N);
  function part(shape, mat, o) {
    o = o || {};
    const x0 = Math.max(2, Math.floor(shape[0])), y0 = Math.max(2, Math.floor(shape[1]));
    const x1 = Math.min(S - 3, Math.ceil(shape[2])), y1 = Math.min(S - 3, Math.ceil(shape[3]));
    const test = shape[4];
    for (let y = y0 - 2; y <= y1 + 2; y++) mask.fill(0, y * S + x0 - 2, y * S + x1 + 3);
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * S + x, inn = x >= x0 && x <= x1 && y >= y0 && y <= y1 && test(x, y);
      mask[i] = inn ? 1 : 0;
      dist[i] = inn ? 99 : 0;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - S] + 1, dist[i - S - 1] + 1.4, dist[i - S + 1] + 1.4);
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * S + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + S] + 1, dist[i + S + 1] + 1.4, dist[i + S - 1] + 1.4);
    }
    const bev = o.bevel === undefined ? 6 : o.bevel, base = o.base === undefined ? 0.56 : o.base;
    const amp = o.amp === undefined ? 0.55 : o.amp, tex = o.tex, add = o.add;
    const gx = o.gx === undefined ? 0.14 : o.gx, gy = o.gy === undefined ? 0.2 : o.gy;
    const w = x1 - x0 || 1, h = y1 - y0 || 1, ramp = mat.r, n = ramp.length;
    const height = d => { if (!bev) return 0; const k = 1 - Math.min(d, bev) / bev; return Math.sqrt(1 - k * k) * bev; };
    const ix = [], col = [], lit = [], ol = [];
    const line = o.ol === false ? 0 : o.ol ? rgb(o.ol) : mat.ol;
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * S + x;
      if (!mask[i]) {
        if (line && (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S])) ol.push(i);
        continue;
      }
      const sx = (height(dist[i + 1]) - height(dist[i - 1])) * 0.5, sy = (height(dist[i + S]) - height(dist[i - S])) * 0.5;
      const len = Math.sqrt(sx * sx + sy * sy + 1);
      let t = base + amp * ((0.5 * sx + 0.62 * sy + 0.6) / len - 0.6);
      t += gx * (0.5 - (x - x0) / w) + gy * (0.5 - (y - y0) / h);
      if (tex) t += tex(x, y);
      if (add) t += add(x, y, dist[i]);
      const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6;
      let k = Math.round(t * (n - 1) + d);
      k = k < 0 ? 0 : k >= n ? n - 1 : k;
      ix.push(i); col.push(ramp[k]); lit.push(ramp[Math.min(n - 1, k + 2)]);
    }
    return { i: Int32Array.from(ix), c: Uint32Array.from(col), h: Uint32Array.from(lit), o: Int32Array.from(ol), line };
  }
  // 部品を貼る。band(x,y)が真の画素は明るくする
  function put(p, dx, dy, band) {
    const d = (dy | 0) * S + (dx | 0);
    for (let k = 0; k < p.o.length; k++) G[p.o[k] + d] = p.line;
    if (band) {
      for (let k = 0; k < p.i.length; k++) { const j = p.i[k] + d; G[j] = band(j % S, (j / S) | 0) ? p.h[k] : p.c[k]; }
    } else {
      for (let k = 0; k < p.i.length; k++) G[p.i[k] + d] = p.c[k];
    }
  }
  function add(shape, mat, o) { put(part(shape, mat, o), 0, 0); }
  const memo = new Map();
  function once(key, make) { let v = memo.get(key); if (!v) memo.set(key, v = make()); return v; }
  function layer(fn) {
    const prev = G, buf = new Uint32Array(N);
    G = buf; fn(); G = prev;
    const ix = [], col = [];
    for (let i = 0; i < N; i++) if (buf[i]) { ix.push(i); col.push(buf[i]); }
    return { i: Int32Array.from(ix), c: Uint32Array.from(col) };
  }
  function show(l, dx, dy, band) {
    const d = (dy | 0) * S + (dx | 0);
    for (let k = 0; k < l.i.length; k++) {
      const j = l.i[k] + d;
      let c = l.c[k];
      if (band && band(j % S, (j / S) | 0)) c = tint(c, 70);
      G[j] = c;
    }
  }
  // 行ごとに横へずらして貼る（揺れ）
  function sway(l, off) {
    for (let k = 0; k < l.i.length; k++) {
      const j = l.i[k], y = (j / S) | 0, x = j % S + Math.round(off(y, j % S));
      if (x > 1 && x < S - 2) G[y * S + x] = l.c[k];
    }
  }
  function tint(c, v) {
    const r = Math.max(0, Math.min(255, (c & 255) + v)), g = Math.max(0, Math.min(255, (c >> 8 & 255) + v));
    const b = Math.max(0, Math.min(255, (c >> 16 & 255) + v * 0.8));
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) G[y * S + x] = typeof c === "string" ? rgb(c) : c;
  }
  function box(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) px(x, y, c);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (k === 1) px(x, y, c); else box(x - (k >> 1), y - (k >> 1), k, k, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      if (!w || w === 1) px(x, y, c); else box(Math.round(x) - (w >> 1), Math.round(y) - (w >> 1), w, w, c);
    }
  }
  // 十字のきらめき（size 1〜7）
  function glint(x, y, size, c, edge) {
    const s = Math.round(size);
    if (s < 1) return;
    x = Math.round(x); y = Math.round(y);
    const e = edge || "#ffe58a";
    for (let k = 1; k <= s; k++) {
      const col = k > s * 0.6 ? e : (c || "#ffffff");
      px(x + k, y, col); px(x - k, y, col); px(x, y + k, col); px(x, y - k, col);
    }
    px(x, y, "#ffffff");
    if (s > 2) { px(x + 1, y + 1, e); px(x - 1, y + 1, e); px(x + 1, y - 1, e); px(x - 1, y - 1, e); }
  }
  function twinkle(f, at, x, y, size, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) glint(x, y, size * Math.sin((t + 0.5) / 12 * Math.PI), c, edge);
  }
  // くねって昇る湯気
  function steam(x, y, h, f, seed, amp) {
    for (let k = 0; k <= h; k++) {
      const u = k / h, phase = ((k - f + seed * 17) % 24 + 24) % 24;
      if (phase >= 17) continue;
      const sx = x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * (amp || 6) * (0.3 + u * 0.7);
      const w = Math.max(1, Math.round(Math.sin((phase + 0.5) / 17 * Math.PI) * (1 - u * 0.45) * 4));
      const X = Math.round(sx - w / 2), Y = y - k;
      px(X - 1, Y, "#8f89ac"); px(X + w, Y, "#8f89ac");
      for (let i = 0; i < w; i++) px(X + i, Y, i === w - 1 && w > 1 ? "#cfd2ea" : "#ffffff");
    }
  }
  function flush() { ctx.putImageData(image, 0, 0); return canvas; }
  function clear() { G = screen; screen.fill(0); }
  const wrap = frame => ((Math.floor(frame) % 48) + 48) % 48;

  const wood = M("120608 241012 36181a 4a2420 603224 7a442a 965a34");
  const beam = M("180a08 3a1c14 56301c 724424 8e5a2c aa7438 c69048");
  const brass = M("2a140c 5c300e 844c10 aa6c16 d09020 eeb838 ffe070 fff6b0");
  const iron = M("120a16 1e1424 2c2034 3e3048 544460");
  const CX = 80, CY = 80, RR = 62;
  const sky = ["#2a1c54", "#48286a", "#70347a", "#a0427a", "#d05a68", "#ee7c50", "#f9a446", "#ffcc58", "#ffe688"].map(rgb);
  const inGlass = (x, y) => (x - CX) * (x - CX) + (y - CY) * (y - CY) <= RR * RR;
  function clip(x, y, c) { if (inGlass(x, y)) px(x, y, c); }

  const skyLayer = layer(() => {
    for (let y = CY - RR; y <= CY + RR; y++) for (let x = CX - RR; x <= CX + RR; x++) {
      const t = Math.max(0, Math.min(8, (y - 22) / 11.6 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47)));
      clip(x, y, sky[Math.round(t)]);
    }
    for (let y = -14; y <= 14; y++) for (let x = -14; x <= 14; x++) {
      const d = x * x + y * y;
      if (d <= 144) clip(104 + x, 96 + y, d < 70 ? "#fffbe0" : "#ffe688");
    }
    for (let k = 0; k < 14; k++) {
      const x = 30 + hash(k, 1) * 100, y = 24 + hash(1, k) * 26;
      clip(x, y, "#fff0d0");
    }
  });
  function cloud(x, y, w, a, b, c) {
    for (let i = -w; i <= w; i++) {
      const u = i / w, h = Math.round((1 - u * u) * 5 + Math.sin(i * 0.45) * 2);
      for (let j = -Math.max(0, h); j <= 2; j++) clip(x + i, y + j, j <= -h + 1 ? a : j > 0 ? c : b);
    }
  }
  const city = layer(() => {
    const house = (x, w, top, roof, wall, edge, lit) => {
      for (let i = 0; i < w; i++) {
        const peak = Math.round(Math.min(i, w - 1 - i) * 0.85);
        const y0 = top - peak;
        for (let y = y0; y <= CY + RR; y++) clip(x + i, y, y < y0 + 2 ? edge : y < top + 3 ? ((y + (i % 4 < 2 ? 0 : 1)) % 3 === 0 ? wall : roof) : wall);
      }
      if (lit) for (let j = 0; j < 3; j++) for (let i = 4; i < w - 4; i += 7) {
        if (hash(x + i, j) > 0.45) { for (let a = 0; a < 3; a++) for (let b = 0; b < 4; b++) clip(x + i + a, top + 7 + j * 8 + b, b < 2 ? "#ffe688" : "#f9a446"); }
      }
    };
    house(18, 22, 108, "#70347a", "#5a2c6e", "#d05a68", false);
    house(38, 18, 100, "#70347a", "#5a2c6e", "#d05a68", false);
    house(92, 20, 112, "#70347a", "#5a2c6e", "#d05a68", false);
    house(122, 22, 104, "#70347a", "#5a2c6e", "#d05a68", false);
    // 尖塔
    for (let y = 82; y < 134; y++) for (let i = -5; i <= 5; i++) if (Math.abs(i) <= Math.max(0, (y - 82) * 0.3)) clip(62 + i, y, i < 0 ? "#70347a" : "#48286a");
    clip(62, 80, "#ffe070"); clip(62, 81, "#ffe070");
    house(20, 26, 126, "#48286a", "#301c50", "#a0427a", true);
    house(48, 30, 120, "#48286a", "#2a1844", "#a0427a", true);
    house(80, 24, 128, "#48286a", "#301c50", "#a0427a", true);
    house(104, 32, 122, "#48286a", "#2a1844", "#a0427a", true);
    for (const c of [[30, 112], [57, 105], [116, 108]]) for (let i = 0; i < 5; i++) for (let j = 0; j < 12; j++) clip(c[0] + i, c[1] + j, j < 2 ? "#a0427a" : "#301c50");
  });
  const dial = layer(() => {
    const ring = (r0, r1, mat, o) => add(D(E(CX, CY, r1, r1), E(CX, CY, r0, r0)), mat, o);
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12;
      add(C(CX + Math.cos(a) * 12, CY + Math.sin(a) * 12, CX + Math.cos(a) * 36, CY + Math.sin(a) * 36, i % 3 ? 0.8 : 1.6), iron, { bevel: 1 });
    }
    ring(36, 40, iron, { bevel: 2 });
    ring(52, 55, iron, { bevel: 2 });
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12, n = i % 3 === 0 ? 3 : i % 3 === 1 ? 1 : 2;
      for (let k = 0; k < n; k++) {
        const s = (k - (n - 1) / 2) * 0.07;
        add(C(CX + Math.cos(a + s) * 43, CY + Math.sin(a + s) * 43, CX + Math.cos(a + s) * 50, CY + Math.sin(a + s) * 50, 1.1), iron, { bevel: 1 });
      }
    }
    ring(60, 66, brass, { bevel: 3, gx: 0.4, gy: 0.4 });
  });
  const wall = layer(() => {
    add(D(R(12, 12, 138, 138, 3), E(CX, CY, 65, 65)), wood, { bevel: 4, tex: TX.woodV, base: 0.52 });
    for (let x = 30; x < 140; x += 19) for (let y = 14; y < 148; y++) if (Math.hypot(x - CX, y - CY) > 68) { px(x, y, "#120608"); px(x + 1, y, "#603224"); }
    add(R(12, 12, 9, 138, 2), beam, { bevel: 4, tex: TX.woodV });
    add(R(141, 12, 9, 138, 2), beam, { bevel: 4, tex: TX.woodV });
    add(R(12, 141, 138, 11, 2), beam, { bevel: 4, tex: TX.woodH });
    add(C(22, 40, 42, 16, 4), beam, { bevel: 4, tex: TX.woodH });
    add(C(120, 15, 142, 40, 4), beam, { bevel: 4, tex: TX.woodH });
    for (const p of [[16, 18], [145, 18], [16, 146], [145, 146], [80, 146]]) { disc(p[0], p[1], 2.4, "#241012"); disc(p[0], p[1], 1.4, "#d09020"); px(p[0] - 1, p[1] - 1, "#fff6b0"); }
  });
  function gear(cx, cy, r, teeth, rot) {
    const shape = [cx - r - 5, cy - r - 5, cx + r + 5, cy + r + 5, (x, y) => {
      const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx) - rot;
      if (d > r + (Math.cos(a * teeth) > 0 ? 4 : 0)) return false;
      if (d > r * 0.66 || d < r * 0.3) return true;
      return Math.abs(Math.sin(a * 3)) * d < 2.6;
    }];
    add(shape, brass, { bevel: 3, tex: TX.brush, gx: 0.3, gy: 0.3 });
    disc(cx, cy, 3, "#5c300e"); disc(cx, cy, 1.6, "#ffe070");
  }
  const gears = (n) => once("g" + n, () => layer(() => {
    const u = n / 24 * TAU / 6;
    gear(128, 33, 17, 18, u);
    gear(137, 64, 10, 12, -u * 1.5 + 0.12);
    gear(32, 124, 21, 18, -u);
    gear(61, 137, 9, 12, u * 1.5 + 0.2);
  }));
  return function(frame = 0) {
    const f = wrap(frame);
    clear();
    show(skyLayer, 0, 0);
    const s = f * 3;
    cloud(10 + (20 + s) % 144, 46, 24, "#ee7c50", "#a0427a", "#70347a");
    cloud(10 + (96 + s) % 144, 64, 18, "#ffcc58", "#ee7c50", "#d05a68");
    cloud(10 + (62 + s) % 144, 84, 28, "#ffe688", "#f9a446", "#ee7c50");
    show(city, 0, 0);
    for (let k = 0; k < 2; k++) {
      const x = 34 + ((f * 2 + k * 14) % 96), y = 56 + k * 7 + Math.sin(f * TAU / 24 + k) * 2, up = Math.round(Math.sin(f * TAU / 8 + k * 2) * 2);
      for (const q of [[[x - 4, y - up], [x, y]], [[x, y], [x + 4, y - up]]]) for (let i = 0; i <= 4; i++) clip(q[0][0] + i, q[0][1] + (q[1][1] - q[0][1]) * i / 4, "#2a1c54");
    }
    show(dial, 0, 0);
    const m = -Math.PI / 2 + f * TAU / 48, h = -Math.PI / 2 + 2.1 + Math.sin(f * TAU / 48) * 0.05;
    for (const [a, len, w] of [[h, 28, 4], [m, 46, 2]]) {
      seg(CX, CY, CX + Math.cos(a) * len, CY + Math.sin(a) * len, "#120a16", w + 2);
      seg(CX - Math.cos(a) * 9, CY - Math.sin(a) * 9, CX + Math.cos(a) * len, CY + Math.sin(a) * len, "#544460", w);
      disc(CX + Math.cos(a) * len * 0.72, CY + Math.sin(a) * len * 0.72, w, "#2c2034");
    }
    disc(CX, CY, 6, "#2a140c"); disc(CX, CY, 4.5, "#d09020"); disc(CX - 1, CY - 1, 1.8, "#fff6b0");
    show(wall, 0, 0);
    show(gears(f >> 1), 0, 0);
    twinkle(f, 4, 38, 40, 5);
    twinkle(f, 20, 135, 24, 5);
    twinkle(f, 34, 24, 114, 4);
    return flush();
  };
})();
return bg_clockmaker_attic_window_hi;
}
]);
