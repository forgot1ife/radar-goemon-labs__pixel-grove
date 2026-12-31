window.pixelBatch("8291-hi",[
function(){
const fortune_teller_automaton_hi = (() => {
  // ガラス箱で人形が頷く自動占い機　12fps・48コマ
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

  const red = M("2a0816 500c20 7a1228 a41c2c cc3034 ea5440 fa8660");
  const gold = M("3a1c0c 6e3e0e 986014 c4881a e8b42c fcd858 fff29c");
  const night = M("0c0826 161040 221a58 2e2670 3e3688");
  const purple = M("20083a 3c1264 581e8c 7830b4 9c4cd8 be78ee dcaefa");
  const skin = M("4a1c18 9a5038 bc6c48 d8885c eca474 f8c094 ffdcb4");
  const beard = M("4c466c 9a96c0 bcbada d6d6ec ebebf8 ffffff");
  const orb = M("0a1c58 1444a0 1e6cd0 2e9cec 58c8fc a0ecff e8ffff");
  const card = M("5a4430 b49c74 d4c098 ecdcb8 fff8e4");

  const back = layer(() => {
    add(U(E(82, 42, 50, 32), R(32, 40, 101, 60, 4)), red, { bevel: 9, gy: 0.3 });
    arc(82, 42, 45, 27, Math.PI, TAU, "#e8b42c", 2);
    add(U(E(82, 52, 39, 27), R(43, 52, 79, 50, 0)), gold, { bevel: 3, base: 0.6 });
    add(U(E(82, 52, 35, 23), R(47, 52, 71, 49, 0)), night, { bevel: 6, base: 0.5, gy: -0.3 });
    for (let k = 0; k < 22; k++) {
      const x = 50 + hash(k, 1) * 64, y = 38 + hash(1, k) * 44;
      if (k % 4 === 0) glint(x, y, 2, "#fff29c", "#8a70d0"); else px(x, y, "#b8a8f0");
    }
    for (const s of [-1, 1]) {
      const x = 82 + s * 35;
      add(Q([[x - s * 2, 32], [x + s * 3, 40], [x + s * 3, 100], [x - s * 10, 100], [x - s * 4, 76], [x - s * 6, 52]]), red, { bevel: 4, add: x2 => ((x2 % 6) < 2 ? -0.18 : 0.06) });
      add(R(x - (s > 0 ? 7 : 3), 74, 11, 5, 2), gold, { bevel: 2 });
    }
  });
  const body = layer(() => {
    add(Q([[68, 70], [96, 70], [108, 82], [112, 101], [52, 101], [56, 82]]), purple, { bevel: 10, tex: TX.cloth });
    path([[72, 72], [82, 92], [92, 72]], "#e8b42c", 2);
    for (let y = 80; y < 100; y += 5) { disc(64, y, 1, "#fcd858"); disc(100, y, 1, "#fcd858"); }
  });
  const head = layer(() => {
    add(E(82, 62, 13, 14), skin, { bevel: 8, base: 0.62 });
    add(Q([[70, 64], [75, 70], [82, 68], [89, 70], [94, 64], [92, 78], [82, 89], [72, 78]]), beard, { bevel: 6, tex: TX.fur, base: 0.62 });
    path([[75, 68], [82, 66], [89, 68]], "#9a96c0", 2);
    path([[79, 72], [85, 72]], "#8a2c28", 2);
    for (const s of [-1, 1]) {
      path([[82 + s * 3, 57], [82 + s * 9, 55]], "#ffffff", 2);
      box(82 + s * 6 - 2, 59, 4, 3, "#20083a"); px(82 + s * 6 - 1, 59, "#ffffff");
    }
    path([[82, 59], [81, 65], [84, 65]], "#bc6c48");
    add(U(E(82, 45, 20, 13), E(82, 37, 12, 9)), purple, { bevel: 10 });
    for (const k of [-9, -2, 5]) path(spline([[64, 49 + k * 0.4], [80, 44 + k], [100, 48 + k * 0.7]]), "#be78ee");
    path(spline([[63, 50], [82, 53], [101, 50]]), "#e8b42c", 3);
    add(E(82, 45, 4.5, 5.5), gold, { bevel: 3 });
    disc(82, 45, 2, "#e23a4a"); px(81, 44, "#ffffff");
    add(Q([[80, 40], [76, 22], [84, 16], [83, 27], [89, 24], [85, 40]]), beard, { bevel: 4, tex: TX.fur });
  });
  const stand = layer(() => {
    add(Q([[72, 99], [92, 99], [97, 105], [67, 105]]), gold, { bevel: 3 });
  });
  const ball = part(E(82, 89, 12, 12), orb, { bevel: 12, base: 0.45, gx: 0.3, gy: 0.3 });
  const glow = part(E(82, 89, 12, 12), orb, { bevel: 12, base: 0.66, gx: 0.3, gy: 0.3 });
  const hand = [-1, 1].map(s => layer(() => {
    const x = 82 + s * 23;
    add(T([[82 + s * 27, 80], [x + s * 4, 92]], 6, 5), purple, { bevel: 5 });
    add(E(x, 92, 5, 5), skin, { bevel: 4 });
    for (let k = 0; k < 3; k++) add(C(x - s * 2, 89 + k * 3, x - s * (9 - k), 84 + k * 5, 1.5), skin, { bevel: 2 });
    path([[x + s * 3, 95], [x + s * 7, 93]], "#fcd858", 2);
  }));
  const cabinet = layer(() => {
    add(R(27, 103, 111, 10, 3), gold, { bevel: 4, gy: 0.4 });
    add(R(31, 112, 103, 36, 2), red, { bevel: 5, tex: TX.woodH });
    add(R(25, 145, 115, 9, 3), gold, { bevel: 4 });
    for (const x of [36, 108]) {
      add(R(x, 117, 22, 24, 3), gold, { bevel: 2, base: 0.46 });
      add(R(x + 2, 119, 18, 20, 2), red, { bevel: 4 });
      add(Q([[x + 11, 122], [x + 17, 129], [x + 11, 136], [x + 5, 129]]), gold, { bevel: 4 });
    }
    add(R(64, 120, 37, 11, 3), gold, { bevel: 4 });
    box(68, 124, 29, 3, "#20083a");
    add(E(82, 140, 6, 5), gold, { bevel: 5 });
    box(81, 138, 2, 5, "#3a1c0c");
    for (let x = 33; x < 134; x += 10) { disc(x, 108, 1.2, "#6e3e0e"); px(x - 1, 107, "#fff29c"); }
  });
  return function(frame = 0) {
    const f = wrap(frame), w = f * TAU / 48;
    clear();
    show(back, 0, 0);
    show(body, 0, 0);
    const nod = Math.round((1 - Math.cos(w * 2)) * 2);
    show(head, 0, nod);
    const power = Math.max(0, Math.sin(w * 2 - 0.9));
    if (power > 0.25) {
      for (let k = 0; k < 14; k++) {
        const a = k * TAU / 14 + w, r = 15 + (k % 2) * 3 * power + power * 2;
        glint(82 + Math.cos(a) * r, 89 + Math.sin(a) * r, k % 2 ? 1 : power * 3, "#a0ecff", "#2e9cec");
      }
    }
    show(stand, 0, 0);
    put(power > 0.5 ? glow : ball, 0, 0);
    for (let k = 0; k < 24; k++) {
      const u = k / 24, a = u * TAU * 2 + w * 2, r = u * 8;
      px(82 + Math.cos(a) * r, 89 + Math.sin(a) * r * 0.7, k % 3 ? "#58c8fc" : "#e8ffff");
    }
    disc(77, 84, 2.2, "#ffffff"); px(81, 82, "#ffffff");
    const sway = Math.round(Math.sin(w * 2) * 1.5);
    show(hand[0], -sway, -Math.abs(sway));
    show(hand[1], sway, -Math.abs(sway));
    // 玻璃の反射
    for (const o of [0, 5]) for (let y = 34; y < 100; y++) {
      const x = 92 - y * 0.55 + o + 12;
      if ((y + o) % 3 && x > 48 && (y < 46 || x < 62)) px(x, y, "#8a80d8");
    }
    show(cabinet, 0, 0);
    // 下から覗く札
    const out = Math.round(Math.max(0, Math.sin(w - 1.2)) * 13);
    if (out > 0) {
      add(R(72, 126, 21, out + 2, 1), card, { bevel: 2, base: 0.68 });
      if (out > 7) { disc(82, 130, 2.6, "#cc3034"); px(82, 130, "#fff29c"); }
      box(68, 123, 29, 3, "#20083a");
    }
    for (let i = 0; i < 9; i++) {
      const a = Math.PI + (i + 0.5) * Math.PI / 9, x = 82 + Math.cos(a) * 41.5, y = 41 + Math.sin(a) * 25;
      const on = (i + Math.floor(f / 4)) % 3 === 0;
      disc(x, y, 2.4, "#3a1c0c"); disc(x, y, 1.4, on ? "#fffbd0" : "#c4881a");
      if (on) glint(x, y, 3, "#ffffff", "#fcd858");
    }
    add(E(82, 12, 5, 5), gold, { bevel: 5 });
    twinkle(f, 8, 34, 106, 5);
    twinkle(f, 30, 126, 146, 5);
    return flush();
  };
})();
return fortune_teller_automaton_hi;
},
function(){
const electric_glove_dryer_twin_hi = (() => {
  // 手袋を二組同時に乾かす温風乾燥機　12fps・48コマ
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

  const white = M("3c3664 8c88b0 b4b2d2 d4d4ea eaeaf6 f8f8fe ffffff");
  const blue = M("0c1c48 143474 1c50a4 2874cc 409cea 74c4f8 b8e8ff");
  const red = M("3a0a1a 64101e 8c1a26 b42a2e d84438 ee6a4a fa9a6a");
  const green = M("06241e 0c3e32 125c46 1c805a 2ea872 50cc8c 90eeb0");
  const knit = (x, y) => {
    const u = x % 4, v = (y + (u < 2 ? u : 3 - u)) % 4;
    return (u === 3 ? -0.14 : 0) + (v === 0 ? -0.13 : v === 1 ? 0.09 : 0);
  };
  // 手袋。mirror で親指の向きを変える。指先は揺れる
  function glove(cx, mat, mirror, stripe, phase) {
    const sw = Math.sin(phase);
    const fingers = [[-10, 56], [-3.4, 47], [3.4, 45], [10, 52]].map((p, i) => {
      const dx = p[0], tipY = p[1] + Math.sin(phase + i * 0.9) * 2;
      return C(cx + dx * 0.95, 76, cx + dx * 1.08 + Math.sin(phase + i * 0.6) * 1.8, tipY, 3.3, 3.1);
    });
    const thumb = C(cx + mirror * 9, 86, cx + mirror * (16 + sw), 68 - sw, 4.2, 3.5);
    add(thumb, mat, { bevel: 4, tex: knit });
    for (const fg of fingers) add(fg, mat, { bevel: 3.5, tex: knit });
    add(R(cx - 13, 70, 27, 27, 7), mat, { bevel: 7, tex: knit });
    add(R(cx - 11, 94, 23, 11, 2), mat, { bevel: 4, add: x => (x % 3 === 0 ? -0.22 : x % 3 === 1 ? 0.12 : 0) });
    for (let x = -12; x <= 12; x++) {
      const zig = Math.abs(((x + 12) % 6) - 3);
      px(cx + x, 80 + zig, stripe); px(cx + x, 81 + zig, stripe);
      px(cx + x, 77, "#ffffff"); px(cx + x, 87, "#ffffff");
    }
  }
  const gloves = [];
  for (let n = 0; n < 16; n++) {
    const p = n * TAU / 16;
    gloves.push(layer(() => {
      glove(31, red, -1, "#ffe070", p);
      glove(65, red, 1, "#ffe070", p + 1.4);
      glove(100, green, -1, "#fff4c0", p + 2.8);
      glove(133, green, 1, "#fff4c0", p + 4.2);
    }));
  }
  const xs = [31, 65, 100, 133];
  const machine = layer(() => {
    for (const x of xs) {
      add(R(x - 7, 103, 15, 9, 2), blue, { bevel: 5, gx: 0.4 });
      for (let k = 0; k < 3; k++) add(E(x, 114 + k * 5, 8.5 - (k === 0 ? 1 : 0), 3.6), blue, { bevel: 3, gx: 0.4, base: 0.56 });
      add(E(x, 128, 10, 4), white, { bevel: 3 });
    }
    add(R(13, 128, 138, 22, 8), white, { bevel: 8, gy: 0.34 });
    add(R(20, 148, 16, 5, 2), blue, { bevel: 2, base: 0.3 });
    add(R(128, 148, 16, 5, 2), blue, { bevel: 2, base: 0.3 });
    path([[18, 143], [146, 143]], "#8c88b0");
    path([[18, 144], [146, 144]], "#ffffff");
    add(R(62, 134, 40, 8, 2), blue, { bevel: 2, base: 0.18 });
    add(E(134, 137, 6, 5), white, { bevel: 5, base: 0.5 });
    add(E(30, 137, 6, 5), green, { bevel: 5 });
    for (let x = 43; x < 58; x += 4) box(x, 134, 2, 7, "#8c88b0");
    for (let x = 108; x < 123; x += 4) box(x, 134, 2, 7, "#8c88b0");
  });
  return function(frame = 0) {
    const f = wrap(frame), w = f * TAU / 48;
    clear();
    show(machine, 0, 0);
    show(gloves[f % 16], 0, 0);
    for (let i = 0; i < 4; i++) {
      for (let s = -1; s <= 1; s += 2) {
        const t = (f + i * 7 + (s > 0 ? 12 : 0)) % 24;
        const y0 = 42 - t;
        const pts = [];
        for (let k = 0; k <= 13; k++) pts.push([xs[i] + s * 6 + Math.sin((k + t) * TAU / 16) * 2.2, y0 - k]);
        const vis = t < 16 ? pts : pts.slice(0, Math.max(2, 14 - (t - 16) * 1.5 | 0));
        path(vis, t < 8 ? "#e8601c" : "#f28a2c", 2);
        path(vis.slice(1, -1), t < 12 ? "#ffd058" : "#ffb03c");
      }
    }
    for (let k = 0; k < 4; k++) {
      const on = (Math.floor(f / 6) % 4) >= k;
      box(66 + k * 9, 136, 6, 4, on ? "#ffb03c" : "#1c50a4");
      if (on) box(66 + k * 9, 136, 6, 1, "#fff0a0");
    }
    if (f % 16 < 10) { px(28, 135, "#ffffff"); px(29, 134, "#ffffff"); box(29, 136, 3, 3, "#90eeb0"); }
    twinkle(f, 10, 42, 132, 5);
    twinkle(f, 34, 118, 146, 5);
    return flush();
  };
})();
return electric_glove_dryer_twin_hi;
},
function(){
const brass_desk_calendar_flip_hi = (() => {
  // 真鍮の輪で日札をめくる卓上めくり暦　12fps・48コマ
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
  const wood = M("140608 2a0e0c 421a10 5c2814 76381a 924a22 b06030");
  const red = M("3a0a1a 64101e 8c1a26 b42a2e d84438 ee6a4a fa9a6a");
  const white = M("4a4468 9a96b8 bcbad6 dad8ea eeeef8 fafaff ffffff");

  const stand = layer(() => {
    add(Q([[20, 128], [144, 128], [152, 142], [12, 142]]), wood, { bevel: 4, tex: TX.woodH, base: 0.66 });
    add(R(12, 141, 141, 13, 3), wood, { bevel: 5, tex: TX.woodH, base: 0.46 });
    path([[15, 143], [149, 143]], "#b06030");
    add(R(62, 144, 40, 7, 2), brass, { bevel: 3 });
    for (let x = 69; x < 97; x += 5) box(x, 147, 2, 1, "#6e3a12");
    for (const x of [28, 136]) {
      add(T([[x, 134], [x, 44]], 4), brass, { bevel: 4, gx: 0.4 });
      add(E(x, 134, 8, 4), brass, { bevel: 3 });
      add(E(x, 41, 6, 6), brass, { bevel: 6 });
    }
    add(C(30, 45, 134, 45, 3), brass, { bevel: 3, gy: 0.4 });
  });
  const pile = layer(() => {
    add(R(40, 54, 86, 70, 3), white, { bevel: 3, base: 0.34 });
    add(R(39, 52, 86, 70, 3), white, { bevel: 3, base: 0.5 });
  });
  function emblem(kind, x, y) {
    if (kind === 0) {
      for (let i = 0; i < 12; i++) {
        const a = i * TAU / 12;
        seg(x + Math.cos(a) * 17, y + Math.sin(a) * 17, x + Math.cos(a) * (i % 2 ? 21 : 25), y + Math.sin(a) * (i % 2 ? 21 : 25), "#fff0a0", 3);
      }
      add(E(x, y, 13, 13), brass, { bevel: 8, base: 0.7 });
      disc(x - 4, y - 2, 1.5, "#6e3a12"); disc(x + 4, y - 2, 1.5, "#6e3a12");
      arc(x, y + 2, 5, 4, 0.4, Math.PI - 0.4, "#6e3a12");
    } else {
      add(D(E(x - 3, y, 19, 19), E(x + 6, y - 6, 16, 16)), red, { bevel: 7, base: 0.62 });
      for (const s of [[13, -13, 5], [18, 5, 3.5], [6, 15, 2.5]]) glint(x + s[0], y + s[1], s[2], "#e8b42c", "#c4851c");
    }
  }
  function card(kind) {
    add(R(38, 49, 88, 70, 3), kind ? white : red, { bevel: 4, base: kind ? 0.7 : 0.6, tex: TX.soft, gx: 0.18, gy: 0.14 });
    const line = kind ? "#d84438" : "#fff0a0";
    path([[43, 61], [120, 61]], line); path([[43, 113], [120, 113]], line);
    path([[43, 61], [43, 113]], line); path([[120, 61], [120, 113]], line);
    for (const p of [[46, 64], [117, 64], [46, 110], [117, 110]]) disc(p[0], p[1], 1.5, line);
    emblem(kind, 82, 88);
  }
  const cards = [layer(() => card(0)), layer(() => card(1))];
  const rings = layer(() => {
    for (const x of [58, 106]) {
      add(D(E(x, 34, 14, 23), E(x, 34, 8, 17)), brass, { bevel: 3, gx: 0.4, gy: 0.3, base: 0.58 });
      arc(x, 34, 12, 21, Math.PI * 1.05, Math.PI * 1.45, "#fffbe0", 2);
      disc(x, 54, 2.4, "#3a1c12"); px(x, 53, "#6e3a12");
    }
  });
  // めくれる札：上の辺を軸に回す
  function flip(l, th) {
    const c = Math.cos(th), s = Math.sin(th);
    const scale = c >= 0 ? c : c * Math.max(0, (Math.PI - th) / (Math.PI / 2)) * 0.6;
    if (Math.abs(scale) < 0.03) return;
    const H = 70, top = 49;
    const span = Math.round(H * Math.abs(scale));
    for (let j = 0; j <= span; j++) {
      const v = j / Math.max(1, span) * (H - 1);
      const sy = top + Math.round(v), y = top + (scale > 0 ? j : -j);
      const grow = 1 + s * 0.14 * (j / Math.max(1, span));
      for (let x = 34; x < 131; x++) {
        const sx = Math.round(82 + (x - 82) / grow);
        const col = map[l][sy * S + sx];
        if (col) px(x, y, c >= 0 ? (s > 0.4 && j > span - 3 ? tint(col, 60) : tint(col, -Math.round(s * 36))) : tint(col, -70));
      }
    }
  }
  const map = cards.map(l => { const a = new Uint32Array(N); for (let k = 0; k < l.i.length; k++) a[l.i[k]] = l.c[k]; return a; });
  return function(frame = 0) {
    const f = wrap(frame);
    clear();
    show(stand, 0, 0);
    show(pile, 0, 0);
    const top = f < 24 ? 0 : 1, t = f % 24;
    show(cards[1 - top], 0, 0);
    const th = t < 6 ? 0 : t < 22 ? (1 - Math.cos((t - 6) / 16 * Math.PI)) / 2 * Math.PI : Math.PI;
    if (th > Math.PI / 2) { flip(top, th); show(rings, 0, 0); }
    else { show(rings, 0, 0); flip(top, th); for (const x of [58, 106]) { seg(x, 40, x, 54, "#c4851c", 3); seg(x - 1, 40, x - 1, 54, "#fff0a0"); disc(x, 54, 2, "#e4ac2c"); } }
    twinkle(f, 2, 52, 18, 6);
    twinkle(f, 18, 136, 39, 5);
    twinkle(f, 30, 110, 24, 5);
    twinkle(f, 40, 70, 146, 4);
    return flush();
  };
})();
return brass_desk_calendar_flip_hi;
},
function(){
const curved_diner_banquette_hi = (() => {
  // 弧を描いて囲む赤い革の喫茶長椅子　12fps・48コマ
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

  const red = M("2a0614 540a1c 7c1024 a61a2a d02c32 ee4c40 fc7c60 ffb49c");
  const cream = M("4a2c28 a8907c ccb89c e6d6b8 f8ecd0 fffaea");
  const chrome = M("18182c 3a3e5c 5c6484 848ca8 acb4cc d4dcec ffffff");
  const A0 = Math.PI - 0.26, A1 = TAU + 0.26;
  const at = (a, rx, ry, cy) => [82 + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  // 弧に沿った帯の一区画
  function sector(a0, a1, top, bot) {
    const p = [];
    for (let i = 0; i <= 4; i++) p.push(top(a0 + (a1 - a0) * i / 4));
    for (let i = 4; i >= 0; i--) p.push(bot(a0 + (a1 - a0) * i / 4));
    return Q(p);
  }
  const backTop = a => at(a, 66, 36, 58), backBot = a => at(a, 66, 36, 110);
  const inner = a => at(a, 40, 15, 122), innerLow = a => at(a, 40, 15, 136), foot = a => at(a, 40, 15, 144);
  const channels = [];
  const n = 13;
  for (let i = 0; i < n; i++) {
    const a0 = A0 + (A1 - A0) * i / n, a1 = A0 + (A1 - A0) * (i + 1) / n;
    const p = part(sector(a0, a1, backTop, backBot), red, { bevel: 6, base: 0.55, gx: 0.3, gy: 0.14, tex: TX.soft, amp: 0.66 });
    channels.push(p);
  }
  const back = layer(() => {
    for (const p of channels) put(p, 0, 0);
    for (let i = 0; i < n; i++) {
      const a = A0 + (A1 - A0) * (i + 0.5) / n, t = backTop(a), b = backBot(a);
      for (let y = t[1] + 9; y < b[1] - 4; y += 4) { px(t[0], y, "#ffb49c"); px(t[0], y + 1, "#7c1024"); }
    }
  });
  const rim = layer(() => {
    const p = [];
    for (let i = 0; i <= 28; i++) p.push(backTop(A0 + (A1 - A0) * i / 28));
    add(T(p, 5.2), cream, { bevel: 5, base: 0.6 });
    path(p.map(q => [q[0], q[1] + 2]), "#d02c32");
  });
  const seat = layer(() => {
    for (let i = 0; i < 7; i++) {
      const a0 = A0 + (A1 - A0) * i / 7, a1 = A0 + (A1 - A0) * (i + 1) / 7;
      add(sector(a0, a1, backBot, inner), red, { bevel: 6, base: 0.66, gy: 0.3 });
      const m = (a0 + a1) / 2, c = backBot(m), d = inner(m);
      disc((c[0] + d[0]) / 2, (c[1] + d[1]) / 2, 1.8, "#540a1c"); px((c[0] + d[0]) / 2 - 1, (c[1] + d[1]) / 2 - 1, "#ffb49c");
    }
    for (let i = 0; i < 9; i++) {
      const a0 = A0 + (A1 - A0) * i / 9, a1 = A0 + (A1 - A0) * (i + 1) / 9;
      add(sector(a0, a1, inner, innerLow), red, { bevel: 5, base: 0.42, gx: 0.34 });
    }
    const p = [], q = [], r = [];
    for (let i = 0; i <= 24; i++) {
      const a = A0 + (A1 - A0) * i / 24;
      p.push(inner(a)); q.push(innerLow(a)); r.push(foot(a));
    }
    add(sector(A0, A1, q.length ? innerLow : inner, foot), chrome, { bevel: 4, base: 0.5, tex: TX.brushV });
    path(q.map(v => [v[0], v[1] + 3]), "#ffffff");
    path(q.map(v => [v[0], v[1] + 6]), "#3a3e5c");
    add(T(p, 2.6), cream, { bevel: 3, base: 0.62 });
  });
  const ends = layer(() => {
    for (const a of [A0, A1]) {
      const t = backTop(a), b = backBot(a), c = inner(a), d = foot(a), s = a === A0 ? 1 : -1;
      add(Q([[t[0] - s * 1, t[1] + 2], [t[0] + s * 8, t[1] + 6], [b[0] + s * 8, b[1] - 6], [c[0] + s * 1, c[1] - 2], [c[0] + s * 1, d[1] - 9], [b[0] - s * 1, b[1] + 12]]), red, { bevel: 8, base: s > 0 ? 0.6 : 0.44, gx: 0.2 });
      add(Q([[b[0] - s * 1, b[1] + 11], [c[0] + s * 1, d[1] - 10], [c[0] + s * 1, d[1]], [b[0] - s * 1, b[1] + 22]]), chrome, { bevel: 3 });
      add(T([[t[0] + s * 1, t[1]], [t[0] + s * 8, t[1] + 6], [b[0] + s * 8, b[1] - 6], [c[0] + s * 1, c[1] - 2]], 2.4), cream, { bevel: 3 });
      add(E(t[0] + s * 1, t[1], 6, 6), cream, { bevel: 6 });
    }
  });
  return function(frame = 0) {
    const f = wrap(frame);
    clear();
    const pos = f * 4.6 - 30;
    const band = (x, y) => {
      const s = x + y * 0.45 - pos;
      return (s >= 0 && s < 7) || (s >= 11 && s < 13);
    };
    show(back, 0, 0, band);
    show(rim, 0, 0, band);
    show(seat, 0, 0, band);
    show(ends, 0, 0, band);
    for (const [a, len] of [[4.1, 24], [4.5, 30], [5.45, 18]]) {
      const t = backTop(a);
      path([[t[0] - 2, t[1] + 10], [t[0] - 2, t[1] + 10 + len]], "#ffb49c", 2);
      path([[t[0] - 2, t[1] + 13], [t[0] - 2, t[1] + 4 + len]], "#ffffff");
    }
    twinkle(f, 5, 46, 30, 6);
    twinkle(f, 22, 112, 30, 5);
    twinkle(f, 36, 60, 141, 5);
    twinkle(f, 44, 140, 66, 4);
    return flush();
  };
})();
return curved_diner_banquette_hi;
},
function(){
const electronic_drum_octapad_hi = (() => {
  // 八角形の黒い電子ドラム叩きパッド　12fps・48コマ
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

  const shell = M("08080e 141422 202034 30304a 444462 5e5e80 8484a6");
  const rubber = M("040408 0c0c14 161620 20202c 2e2e3c 40404e 585868");
  const blue = M("061840 0c3684 1464c0 2098e8 48c4fc 98e8ff e8ffff");
  const red = M("3a0a1a 8c1a26 d02c32 ff5c48 ffb4a0");
  const oct = (rx, ry, cy) => {
    const p = [];
    for (let i = 0; i < 8; i++) {
      const a = (i + 0.5) * TAU / 8;
      p.push([82 + Math.cos(a) * rx * 1.08, cy + Math.sin(a) * ry * 1.08]);
    }
    return p;
  };
  const ringPath = (rx, ry, cy, c, w) => { const p = oct(rx, ry, cy); p.push(p[0]); path(p, c, w); };
  const grain = (x, y) => (hash(x, y) - 0.5) * 0.16 + ((x + y * 2) % 5 === 0 ? -0.05 : 0);
  const body = layer(() => {
    add(U(Q(oct(68, 55, 92)), Q(oct(68, 55, 74))), shell, { bevel: 7, base: 0.34, gx: 0.3 });
    add(Q(oct(68, 55, 74)), shell, { bevel: 6, base: 0.56, tex: TX.brush });
    for (const q of oct(68, 55, 74)) if (q[1] > 74) seg(q[0], q[1], q[0], q[1] + 16, "#5e5e80", 2);
    add(Q(oct(58, 46, 74)), shell, { bevel: 3, base: 0.24, gy: -0.3 });
    for (const p of [[24, 45], [140, 45], [24, 103], [140, 103]]) {
      const x = p[0] + (p[0] < 82 ? 4 : -4), y = p[1] + (p[1] < 74 ? 3 : -3);
      disc(x, y, 3, "#08080e"); disc(x, y, 2, "#8484a6"); seg(x - 1, y - 1, x + 1, y + 1, "#30304a");
    }
    for (let k = 0; k < 5; k++) box(68 + k * 7, 137, 4, 3, "#08080e");
  });
  const glowDim = layer(() => { add(D(Q(oct(58, 46, 74)), Q(oct(51, 40, 74))), blue, { bevel: 3, base: 0.46, gx: 0.3 }); });
  const glowLit = layer(() => { add(D(Q(oct(58, 46, 74)), Q(oct(51, 40, 74))), blue, { bevel: 3, base: 0.82, gx: 0.2 }); });
  const pads = [];
  for (let d = 0; d <= 4; d++) {
    pads.push(layer(() => {
      const cy = 74 + d;
      add(Q(oct(49, 38, cy)), rubber, { bevel: 6, base: 0.55, tex: grain, gx: 0.26, gy: 0.3 });
      for (let i = 0; i < 8; i++) {
        const q = oct(46, 35, cy)[i], a = (i + 0.5) * TAU / 8;
        seg(82 + Math.cos(a) * 30, cy + Math.sin(a) * 24, q[0], q[1], "#040408", 2);
      }
      add(E(82, cy, 30, 23), rubber, { bevel: 7, base: 0.6 - d * 0.05, tex: grain, gx: 0.3, gy: 0.3, add: (x, y, dd) => (dd < 4 ? 0 : -d * 0.015) });
      arc(82, cy, 22, 17, 0, TAU, "#40404e");
      arc(82, cy, 12, 9, 0, TAU, d ? "#2098e8" : "#585868", 2);
      disc(82, cy, 3.5, d ? "#48c4fc" : "#40404e");
      arc(82, cy, 26, 19, Math.PI * 1.08, Math.PI * 1.45, "#585868", 2);
    }));
  }
  const lamp = part(E(126, 107, 6, 5), red, { bevel: 5, base: 0.56 });
  return function(frame = 0) {
    const f = wrap(frame), t = f % 24;
    clear();
    show(body, 0, 0);
    const lit = t < 10;
    show(lit ? glowLit : glowDim, 0, 0);
    const d = [4, 4, 3, 1, 0, 0, 1, 2, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0][t];
    show(pads[d], 0, 0);
    if (lit) {
      ringPath(68 + t * 0.4, 55 + t * 0.3, 74, t < 5 ? "#e8ffff" : "#48c4fc", t < 5 ? 2 : 1);
      ringPath(55, 43, 74, "#e8ffff", 1);
      const r = 14 + t * 3.6;
      arc(82, 74 + d, r, r * 0.76, 0, TAU, t < 4 ? "#98e8ff" : "#2098e8", t < 5 ? 2 : 1);
      for (let k = 0; k < 8; k++) {
        const a = k * TAU / 8 + 0.2;
        glint(82 + Math.cos(a) * (60 + t * 1.1), 74 + Math.sin(a) * (48 + t * 0.8), (10 - t) * 0.6, "#e8ffff", "#2098e8");
      }
    } else {
      const k = (t - 10) / 14 * 8;
      const p = oct(54.5, 43, 74);
      const i = Math.floor(k) % 8, u = k - Math.floor(k);
      glint(p[i][0] + (p[(i + 1) % 8][0] - p[i][0]) * u, p[i][1] + (p[(i + 1) % 8][1] - p[i][1]) * u, 4, "#ffffff", "#98e8ff");
    }
    put(lamp, 0, 0);
    px(124, 105, "#ffffff");
    if (t < 8) glint(126, 107, 8 - t, "#ffb4a0", "#d02c32");
    return flush();
  };
})();
return electronic_drum_octapad_hi;
},
function(){
const avalanche_beacon_check_hi = (() => {
  // 登山口で発信器を確かめる雪山点検板　12fps・48コマ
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

  const black = M("08080e 161622 222232 323248 46465e 626280");
  const yellow = M("4a2410 8a4a10 bd7412 e3a21c f8c832 ffe463 fff5b0");
  const green = M("062418 0a4a2a 108040 1cb454 44e070 a0ffa8 e8ffe0");
  const snow = M("4c5484 8c96c4 b4bee0 d4dcf2 eaf0fc f8fcff ffffff");
  const pine = M("04180e 08301e 0e482a 166438 228248 38a058");
  const bark = M("1c0c08 3a1c10 58301a 76461e");
  const lamp = M("0c2818 1a4830 2a6644 3c8458 58a070 80bc90");

  function tree(cx, base, h, w) {
    add(R(cx - 2, base - 8, 5, 9, 1), bark, { bevel: 2 });
    for (let k = 0; k < 4; k++) {
      const y = base - 6 - k * h * 0.2, half = w * (1 - k * 0.19), top = y - h * 0.36;
      add(Q([[cx, top], [cx + half * 0.5, y - h * 0.14], [cx + half, y], [cx + half * 0.4, y - 3], [cx, y + 2], [cx - half * 0.4, y - 3], [cx - half, y], [cx - half * 0.5, y - h * 0.14]]), pine, { bevel: 5, tex: TX.fur, gx: 0.3 });
      path([[cx - 1, top + 2], [cx - half * 0.45, y - h * 0.14], [cx - half * 0.85, y - 2]], "#d4dcf2", 2);
      path([[cx + 1, top + 3], [cx + half * 0.3, y - h * 0.18]], "#eaf0fc");
    }
  }
  const scenery = layer(() => {
    tree(131, 138, 70, 19);
    tree(146, 141, 40, 8);
    // 支柱
    add(R(68, 56, 17, 84, 3), yellow, { bevel: 7, gx: 0.4 });
    for (let y = 64; y < 136; y += 18) add(Q([[68, y + 8], [85, y], [85, y + 8], [68, y + 16]]), black, { bevel: 2, gx: 0.3 });
    add(R(64, 53, 25, 7, 2), black, { bevel: 3 });
    // 灯器
    add(R(52, 14, 49, 41, 8), black, { bevel: 6, gy: 0.3 });
    add(R(55, 17, 43, 35, 6), yellow, { bevel: 3 });
    add(R(58, 20, 37, 29, 5), black, { bevel: 4, base: 0.34 });
    add(E(76, 34, 13, 12), black, { bevel: 3, base: 0.62 });
    for (const p of [[61, 23], [91, 23], [61, 45], [91, 45]]) { disc(p[0], p[1], 1.6, "#626280"); px(p[0] - 1, p[1] - 1, "#ffffff"); }
    add(R(73, 9, 7, 6, 2), black, { bevel: 3 });
    // 操作面
    add(R(63, 67, 27, 24, 3), black, { bevel: 4 });
    box(67, 71, 19, 8, "#0c2818"); box(68, 72, 17, 6, "#1a4830");
    add(E(77, 85, 3.4, 3.4), yellow, { bevel: 3 });
    // 雪の土台
    add(U(E(76, 140, 62, 12), E(46, 137, 22, 11), E(104, 138, 26, 10), E(130, 142, 22, 9), E(24, 144, 14, 7)), snow, { bevel: 10, base: 0.64, tex: TX.soft, gy: 0.4 });
    add(E(77, 52, 17, 4), snow, { bevel: 3, base: 0.72 });
    add(E(76, 14, 23, 5), snow, { bevel: 4, base: 0.72 });
    for (let k = 0; k < 40; k++) px(20 + hash(k, 6) * 120, 134 + hash(6, k) * 15, k % 4 ? "#ffffff" : "#8c96c4");
    for (let k = 0; k < 4; k++) add(E(24 + k * 12 + (k % 2) * 3, 141 + (k % 2) * 5, 3.5, 2), snow, { bevel: 2, base: 0.25, ol: false });
  });
  const off = part(E(76, 34, 10, 9), lamp, { bevel: 8, base: 0.5 });
  const on = part(E(76, 34, 10, 9), green, { bevel: 8, base: 0.7 });
  return function(frame = 0) {
    const f = wrap(frame), t = f % 24;
    clear();
    show(scenery, 0, 0);
    const lit = t >= 12 && t < 22;
    put(lit ? on : off, 0, 0);
    disc(72, 30, 2, "#ffffff"); px(76, 28, lit ? "#ffffff" : "#80bc90");
    if (lit) {
      const g = Math.sin((t - 11.5) / 10 * Math.PI);
      for (let i = 0; i < 12; i++) {
        const a = i * TAU / 12, r0 = 15, r1 = 16 + g * (i % 2 ? 5 : 9);
        seg(76 + Math.cos(a) * r0, 34 + Math.sin(a) * r0, 76 + Math.cos(a) * r1, 34 + Math.sin(a) * r1, i % 2 ? "#44e070" : "#a0ffa8", 2);
      }
      box(69, 73, 15, 4, "#44e070");
    } else {
      for (let k = 0; k < 5; k++) if (k <= t / 3) box(69 + k * 3, 77 - k, 2, k + 1, "#44e070");
    }
    // 左から届く電波
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 8) % 24) / 24;
      const x = 14 + u * 52, r = 25 - u * 14;
      for (const [dx, c, w] of [[-2, "#0c3684", 2], [0, "#2098e8", 3], [2, "#98e8ff", 1]]) {
        arc(x + dx - r * 0.5, 70 - u * 6, r * 0.75, r, -0.95, 0.95, c, w);
      }
    }
    for (let k = 0; k < 26; k++) {
      const x = 14 + hash(k, 2) * 134 + Math.sin(f * TAU / 48 + k) * 4;
      const y = 12 + (hash(2, k) * 120 + f * 2.5) % 120;
      const big = k % 5 === 0;
      px(x, y, "#8c96c4");
      if (big) { px(x + 1, y, "#8c96c4"); px(x - 1, y, "#8c96c4"); px(x, y + 1, "#8c96c4"); px(x, y - 1, "#8c96c4"); px(x, y, "#ffffff"); }
    }
    twinkle(f, 6, 40, 138, 5, "#ffffff", "#a0b8f0");
    twinkle(f, 30, 116, 140, 5, "#ffffff", "#a0b8f0");
    return flush();
  };
})();
return avalanche_beacon_check_hi;
},
function(){
const barlow_copper_wheel_hi = (() => {
  // 磁石の間で銅歯車が回るバローの車輪　12fps・48コマ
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

  const copper = M("2a0a08 521a0e 7a2c12 a44418 c86024 e88438 ffac5c ffd89c");
  const red = M("3a0a1a 64101e 8c1a26 b42a2e d84438 ee6a4a fa9a6a");
  const blue = M("0c1c48 143474 1c50a4 2874cc 409cea 74c4f8 b8e8ff");
  const brass = M("3a1c12 6e3a12 9a5c14 c4851c e4ac2c f8d252 fff0a0");
  const wood = M("1e0a08 3a1810 562616 72361a 8e481e aa5c26");
  const mercury = M("1c1c30 4a4e6e 70769a 9aa0be c4cade eef2fc ffffff");
  const steel = M("18182c 3a3e5c 5c6484 848ca8 acb4cc d4dcec ffffff");
  const CX = 76, CY = 66, T_N = 12;

  const behind = layer(() => {
    add(R(22, 141, 123, 13, 3), wood, { bevel: 5, tex: TX.woodH });
    // 支柱と腕
    add(T([[137, 144], [137, 22]], 4), brass, { bevel: 4, gx: 0.4 });
    add(T([[139, 24], [76, 24]], 3.4), brass, { bevel: 3.5, gy: 0.4 });
    add(T([[76, 24], [76, 62]], 3), brass, { bevel: 3, gx: 0.4 });
    add(E(137, 22, 8, 8), brass, { bevel: 8 });
    add(E(137, 142, 9, 4), brass, { bevel: 3 });
    add(R(131, 10, 13, 7, 2), red, { bevel: 3 });
    // 奥の磁極
    add(R(24, 92, 23, 34, 3), red, { bevel: 6, base: 0.4 });
    add(R(105, 92, 23, 34, 3), blue, { bevel: 6, base: 0.4 });
  });
  const wheels = [];
  for (let n = 0; n < 12; n++) {
    wheels.push(layer(() => {
      const rot = n / 12 * TAU / 6;
      const star = [CX - 50, CY - 50, CX + 50, CY + 50, (x, y) => {
        const dx = x - CX, dy = y - CY, d = Math.hypot(dx, dy);
        let u = (Math.atan2(dy, dx) - rot) * T_N / TAU;
        u -= Math.floor(u);
        if (d > 33 + 13 * Math.max(0, 1 - Math.abs(u - 0.5) * 2.2 - u * 0.1)) return false;
        if (d > 27 || d < 11) return true;
        const a = Math.atan2(dy, dx) - rot;
        return Math.abs(Math.sin(a * 3)) * d < 4.5;
      }];
      add(star, copper, { bevel: 5, base: 0.56, gx: 0.34, gy: 0.34, tex: TX.grain });
      arc(CX, CY, 30, 30, 0, TAU, "#7a2c12");
      arc(CX, CY, 31, 31, Math.PI * 0.95, Math.PI * 1.55, "#ffd89c");
      for (let i = 0; i < 6; i++) {
        const a = rot + i * TAU / 6;
        disc(CX + Math.cos(a) * 30, CY + Math.sin(a) * 30, 1.6, "#521a0e");
        px(CX + Math.cos(a) * 30 - 1, CY + Math.sin(a) * 30 - 1, "#ffd89c");
      }
      add(E(CX, CY, 9, 9), brass, { bevel: 8, base: 0.6 });
      disc(CX, CY, 3, "#6e3a12"); px(CX - 1, CY - 1, "#fff0a0");
    }));
  }
  const fore = layer(() => {
    // 水銀皿
    add(U(R(52, 113, 49, 14, 3), E(76, 125, 24, 4)), steel, { bevel: 5, tex: TX.brush, base: 0.46 });
    add(E(76, 113, 25, 5.5), steel, { bevel: 2, base: 0.7 });
    add(E(76, 113, 21, 3.6), mercury, { bevel: 3, base: 0.66 });
    // U字磁石
    add(Q([[24, 108], [46, 108], [46, 126], [76, 126], [76, 145], [34, 145], [24, 136]]), red, { bevel: 8, base: 0.56 });
    add(Q([[128, 108], [106, 108], [106, 126], [76, 126], [76, 145], [118, 145], [128, 136]]), blue, { bevel: 8, base: 0.54 });
    add(R(24, 98, 23, 11, 2), mercury, { bevel: 4, tex: TX.brush });
    add(R(106, 98, 23, 11, 2), mercury, { bevel: 4, tex: TX.brush });
    path([[30, 114], [30, 134], [36, 140], [66, 140]], "#fa9a6a", 2);
    path([[112, 114], [112, 132]], "#74c4f8", 2);
    // 端子
    for (const x of [50, 102]) { add(R(x - 4, 146, 9, 6, 2), brass, { bevel: 3 }); px(x - 2, 147, "#fff0a0"); }
    path(spline([[102, 147], [120, 138], [137, 134]]), "#3a0a1a", 3);
    path(spline([[102, 146], [120, 137], [137, 133]]), "#d84438");
  });
  function bolt(x, y, a, len, seed) {
    const p = [[x, y]];
    for (let k = 1; k <= 3; k++) {
      const j = (hash(seed, k) - 0.5) * 7;
      p.push([x + Math.cos(a) * len * k / 3 - Math.sin(a) * j, y + Math.sin(a) * len * k / 3 + Math.cos(a) * j]);
    }
    path(p, "#1464c0", 3); path(p, "#98e8ff");
    px(p[3][0], p[3][1], "#ffffff");
  }
  return function(frame = 0) {
    const f = wrap(frame);
    clear();
    show(behind, 0, 0);
    show(wheels[f % 12], 0, 0);
    show(fore, 0, 0);
    const k = f >> 1;
    for (let i = 0; i < 3; i++) {
      if ((f + i * 2) % 6 < 4) bolt(76, 112, -Math.PI / 2 + (i - 1) * 1.35, 9 + hash(k, i) * 9, k * 7 + i);
    }
    glint(76, 111, 3 + (f % 4), "#ffffff", "#48c4fc");
    // 流れる電流と水銀の光
    for (let i = 0; i < 4; i++) {
      const u = ((f + i * 12) % 48) / 48;
      const x = u < 0.6 ? 134 - (u / 0.6) * 58 : 76, y = u < 0.6 ? 24 : 24 + (u - 0.6) / 0.4 * 30;
      disc(x, y, 2.2, "#48c4fc"); px(x, y, "#ffffff"); px(x - 1, y, "#e8ffff");
    }
    const sx = 58 + (f % 24) * 1.6;
    box(Math.round(sx), 113, 4, 1, "#ffffff");
    arc(CX, CY, 50, 50, f * TAU / 48 - 0.5, f * TAU / 48 + 0.1, "#ffac5c");
    arc(CX, CY, 50, 50, f * TAU / 48 + Math.PI - 0.5, f * TAU / 48 + Math.PI + 0.1, "#ffac5c");
    twinkle(f, 4, 58, 46, 6);
    twinkle(f, 24, 134, 19, 5);
    twinkle(f, 34, 36, 101, 5);
    return flush();
  };
})();
return barlow_copper_wheel_hi;
},
function(){
const medical_dermoscope_loupe_hi = (() => {
  // 肌を照らし拡大する発光観察鏡　12fps・48コマ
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

  const body = M("0a0a14 181826 26263a 3a3a54 525270 70708e 9494b0");
  const grip = M("08080e 121220 1c1c2c 2a2a3e 3c3c54");
  const chrome = M("18182c 3a3e5c 5c6484 848ca8 acb4cc d4dcec ffffff");
  const skin = M("5a2418 a85c40 c47450 da8c64 eaa47a f4bc92 fcd2aa ffe4c4");
  const blue = M("061840 1464c0 2098e8 48c4fc 98e8ff e8ffff");
  const CX = 64, CY = 64;

  const scope = layer(() => {
    add(T([[96, 96], [108, 108]], 9), chrome, { bevel: 8 });
    add(C(109, 109, 140, 140, 12, 11), grip, { bevel: 11, base: 0.55, gx: 0.3 });
    for (let k = 0; k < 7; k++) {
      const x = 113 + k * 3.8, y = 113 + k * 3.8;
      seg(x - 7, y + 7, x + 7, y - 7, "#08080e", 2);
      seg(x - 7, y + 9, x + 5, y - 3, "#525270");
    }
    add(C(106, 106, 111, 111, 12.5), chrome, { bevel: 5 });
    add(E(143, 143, 9, 9), chrome, { bevel: 7 });
    add(E(126, 114, 4, 4), blue, { bevel: 4 });
    add(E(CX, CY, 52, 52), body, { bevel: 10, base: 0.5, gx: 0.28, gy: 0.3 });
    arc(CX, CY, 50, 50, Math.PI * 1.05, Math.PI * 1.45, "#9494b0", 2);
    add(E(CX, CY, 45, 45), body, { bevel: 3, base: 0.2, gx: -0.3, gy: -0.3 });
    add(E(CX, CY, 34, 34), chrome, { bevel: 4, base: 0.56, gx: 0.4, gy: 0.4 });
  });
  const lens = layer(() => {
    add(E(CX, CY, 29, 29), skin, {
      bevel: 7, base: 0.66, gx: 0.3, gy: 0.3,
      tex: (x, y) => (noise(x * 0.34, y * 0.34) - 0.5) * 0.2 + (hash(x, y) > 0.95 ? -0.14 : 0)
    });
    // 皮膚の溝
    for (let k = -3; k <= 3; k++) {
      for (let t = -30; t <= 30; t++) {
        const x = CX + t, y = CY + k * 9 + t * 0.3 + Math.sin(t * 0.3 + k) * 2;
        if (Math.hypot(x - CX, y - CY) < 27) px(x, y, "#da8c64");
        const x2 = CX + k * 10 - t * 0.35 + Math.sin(t * 0.28 + k) * 2, y2 = CY + t;
        if (Math.hypot(x2 - CX, y2 - CY) < 27) px(x2, y2, "#da8c64");
      }
    }
    // ほくろ
    const mole = U(E(CX + 2, CY + 1, 12, 10, 0.4), E(CX - 5, CY + 5, 7, 6), E(CX + 8, CY - 5, 6, 5));
    add(mole, M("8a4430 2c0e08 46180c 622410 7e3416 9a4a22 b4663a"), { bevel: 6, base: 0.52, tex: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.8, ol: "#9a4a30" });
    for (let k = 0; k < 24; k++) {
      const a = hash(k, 1) * TAU, r = hash(1, k) * 9;
      px(CX + 1 + Math.cos(a) * r, CY + Math.sin(a) * r, k % 3 ? "#2c0e08" : "#b4663a");
    }
    for (const h of [[-18, -6, -8, -17], [14, 18, 22, 8]]) path(spline([[CX + h[0], CY + h[1]], [CX + (h[0] + h[2]) / 2 + 3, CY + (h[1] + h[3]) / 2], [CX + h[2], CY + h[3]]]), "#5a2418");
  });
  const rimShine = () => {
    arc(CX, CY, 26, 26, Math.PI * 1.08, Math.PI * 1.42, "#ffffff", 3);
    arc(CX, CY, 26, 26, Math.PI * 1.48, Math.PI * 1.55, "#ffffff", 2);
    arc(CX, CY, 27, 27, Math.PI * 0.12, Math.PI * 0.38, "#ffe4c4", 2);
  };
  const ledOff = part(E(20, 20, 4, 4), M("181826 3a3a54 525270 70708e 9494b0 bcbcd4"), { bevel: 4 });
  const ledMid = part(E(20, 20, 4, 4), M("3a3050 9a8a70 c4b890 e4dcb4 f8f4d4 ffffff"), { bevel: 4, base: 0.6 });
  const ledOn = part(E(20, 20, 4.4, 4.4), M("2098e8 e8f4ff ffffff ffffff"), { bevel: 4, base: 0.8 });
  return function(frame = 0) {
    const f = wrap(frame);
    clear();
    show(scope, 0, 0);
    show(lens, 0, 0);
    rimShine();
    const head = f / 48 * 12;
    for (let i = 0; i < 12; i++) {
      const a = -Math.PI / 2 + i * TAU / 12;
      const x = Math.round(CX + Math.cos(a) * 39.5), y = Math.round(CY + Math.sin(a) * 39.5);
      const age = (head - i + 12) % 12;
      put(age < 3 ? ledOn : age < 6 ? ledMid : ledOff, x - 20, y - 20);
      if (age < 1) glint(x, y, 8, "#ffffff", "#98e8ff");
      else if (age < 3) glint(x, y, 5, "#ffffff", "#98e8ff");
    }
    const s = (f % 48) * 3 - 46;
    for (let y = CY - 27; y <= CY + 27; y++) {
      const x = Math.round(CX + s - (y - CY) * 0.6);
      for (let i = 0; i < 4; i++) if (Math.hypot(x + i - CX, y - CY) < 26 && (i === 1 || (x + i + y) % 2 === 0)) px(x + i, y, "#fff6ea");
    }
    if (f % 24 < 12) disc(126, 114, 1.5, "#e8ffff");
    twinkle(f, 20, 141, 141, 5);
    return flush();
  };
})();
return medical_dermoscope_loupe_hi;
},
function(){
const ui_boss_stagger_break_hi = (() => {
  // 敵の体勢崩れを示すひび割れ黄ゲージ　12fps・48コマ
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

  const iron = M("0a0a14 1c1c2c 2e2e44 444460 5e607e 7e82a0 a6aac4 d8dcee");
  const gold = M("4a1c08 8a460a b4700c dc9a10 f8c41c ffe040 fff488 ffffd8");
  const red = M("2a040c 6a0c18 a01420 d82430 ff5440 ff9c80");
  const socket = M("06040a 100a14 1c121e 2a1c2a");

  const frameArt = layer(() => {
    // 鋭い鉄枠
    add(Q([[20, 62], [34, 58], [38, 48], [48, 60], [116, 60], [126, 48], [130, 58], [144, 62], [150, 82], [144, 102], [130, 106], [126, 118], [116, 104], [48, 104], [38, 118], [34, 106], [20, 102], [14, 82]]), iron, { bevel: 6, base: 0.5, tex: TX.brush, gy: 0.34 });
    add(R(31, 66, 103, 33, 3), iron, { bevel: 3, base: 0.3, gy: -0.3 });
    add(R(34, 69, 97, 27, 2), socket, { bevel: 2 });
    for (const x of [24, 140]) {
      add(Q([[x, 72], [x + 9, 82], [x, 92], [x - 9, 82]]), red, { bevel: 7, base: 0.6 });
      px(x - 3, 78, "#ffffff"); px(x - 2, 77, "#ffffff");
    }
    for (const p of [[32, 63], [132, 63], [32, 101], [132, 101]]) { disc(p[0], p[1], 2, "#0a0a14"); disc(p[0], p[1], 1.2, "#d8dcee"); }
    for (let x = 56; x < 112; x += 8) { box(x, 62, 4, 2, "#0a0a14"); box(x, 100, 4, 2, "#0a0a14"); }
  });
  const gauge = part(R(35, 70, 95, 25, 1), gold, {
    bevel: 6, base: 0.6, gx: 0.1, gy: 0.5,
    tex: (x, y) => (y >= 74 && y <= 76 ? 0.22 : 0) + (((x - y * 0.7 + 200) % 13) < 4 ? -0.07 : 0.02)
  });
  const crack = [[91, 42], [80, 62], [88, 68], [76, 80], [86, 85], [73, 100], [78, 104], [68, 124]];
  const branches = [[[76, 80], [64, 76], [55, 84], [46, 80]], [[86, 85], [99, 82], [106, 91], [118, 89]], [[88, 68], [98, 74], [108, 70]], [[73, 100], [62, 93], [56, 95]]];
  function star(x, y, r, c, rot) {
    const p = [];
    for (let i = 0; i < 16; i++) {
      const a = i * TAU / 16 + rot, q = i % 2 ? r * 0.3 : (i % 4 ? r * 0.6 : r);
      p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);
    }
    const s = Q(p);
    for (let j = Math.floor(s[1]); j <= s[3]; j++) for (let i = Math.floor(s[0]); i <= s[2]; i++) if (s[4](i, j)) px(i, j, c);
  }
  const shards = [[-30, -34, 0], [32, -30, 1], [-44, 26, 2], [40, 30, 3], [-6, -40, 4], [8, 40, 5], [-58, -26, 6], [56, -24, 7]];
  return function(frame = 0) {
    const f = wrap(frame), t = f % 24;
    clear();
    const power = t < 12 ? 1 - t / 12 : 0;
    const shake = t < 10 ? Math.round(Math.sin(t * Math.PI * 0.75 + 0.6) * power * 3.4) : 0;
    const jolt = t < 10 ? (t % 4 < 2 ? 1 : -1) * Math.round(power * 2) : 0;
    const pulse = t < 12;
    const art = layer(() => {
      show(frameArt, 0, 0);
      put(gauge, 0, 0, pulse && t % 4 < 2 ? () => true : (x, y) => {
        const s = x + y * 0.6 - ((f * 5) % 120) - 70;
        return s >= 0 && s < 9;
      });
    });
    sway(art, y => shake + (y > 82 ? jolt : -jolt) * 0.6);
    const ox = shake, halo = pulse ? (t < 6 ? 7 : 5) : 3;
    for (const b of branches) {
      const p = b.map(q => [q[0] + ox, q[1]]);
      path(p, "#8a460a", 3); path(p, pulse ? "#ffffff" : "#fff488");
    }
    const main = crack.map(q => [q[0] + ox, q[1]]);
    path(main, "#4a1c08", halo + 4);
    path(main, pulse ? "#ffe040" : "#dc9a10", halo + 2);
    path(main, "#ffffd8", halo - 1);
    path(main, "#ffffff", Math.max(1, halo - 3));
    const r = pulse ? 26 - t * 1.3 : 9 + Math.sin(f * TAU / 8) * 2;
    star(80 + ox, 82, r + 3, "#dc9a10", f * TAU / 96);
    star(80 + ox, 82, r, "#fff488", f * TAU / 96);
    star(80 + ox, 82, r * 0.6, "#ffffff", f * TAU / 96);
    // 飛び散る破片
    for (const s of shards) {
      const u = ((t + s[2]) % 24) / 24;
      const x = 80 + s[0] * (0.45 + u * 0.85), y = 82 + s[1] * (0.5 + u * 0.8) + u * u * 14;
      const sz = (1 - u) * 6 + 1.5, a = s[2] + u * 7;
      const p = [[x + Math.cos(a) * sz, y + Math.sin(a) * sz], [x + Math.cos(a + 2.3) * sz * 0.8, y + Math.sin(a + 2.3) * sz * 0.8], [x + Math.cos(a + 4.1) * sz * 0.6, y + Math.sin(a + 4.1) * sz * 0.6]];
      if (u < 0.85) {
        const q = Q(p);
        for (let j = Math.floor(q[1]); j <= q[3]; j++) for (let i = Math.floor(q[0]); i <= q[2]; i++) if (q[4](i, j)) px(i, j, s[2] % 2 ? "#f8c41c" : "#a6aac4");
        path([p[0], p[1], p[2], p[0]], "#4a1c08");
        px(p[0][0], p[0][1], "#ffffd8");
      }
    }
    twinkle(f, 2, 46, 34, 9, "#ffffff", "#ffe040");
    twinkle(f, 14, 122, 130, 8, "#ffffff", "#ffe040");
    twinkle(f, 26, 130, 34, 7, "#ffffff", "#ffe040");
    twinkle(f, 38, 36, 132, 8, "#ffffff", "#ffe040");
    return flush();
  };
})();
return ui_boss_stagger_break_hi;
},
function(){
const vintage_milk_rail_car_hi = (() => {
  // 銀タンクを積んだ鉄道の牛乳輸送貨車　12fps・48コマ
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

  const tank = M("23253a 444a68 68709a 909abc b8c2da dce4f4 f4f8ff ffffff");
  const wood = M("4a3c58 9a8c9c bcb0ba d8d0d4 eeeae8 fbf8f4 ffffff");
  const iron = M("08080e 161620 222230 323244 48485e 66667e");
  const brass = M("3a1c12 6e3a12 9a5c14 c4851c e4ac2c f8d252 fff0a0");
  const red = M("3a0a1a 64101e 8c1a26 b42a2e d84438 ee6a4a");
  const rail = M("14141e 3a3a4c 5a5a70 80809a a8a8c0 d4d4e4");
  const tie = M("1e0c08 3c2012 56321c 704628");

  // 鏡面の銀タンク（縦向きの円筒）
  const mirror = (x0, w) => (x, y) => {
    const u = (x - x0) / w;
    const base = u < 0.08 ? -0.12 : u < 0.2 ? 0.12 : u < 0.32 ? 0.42 : u < 0.4 ? 0.1 : u < 0.55 ? 0.02 : u < 0.72 ? -0.14 : u < 0.82 ? -0.3 : u < 0.92 ? -0.06 : -0.2;
    return base + (y > 80 ? -0.12 : 0) + (y > 86 ? 0.1 : 0) + TX.brush(x, y) * 0.3;
  };
  const tanks = [20, 85].map(x => part(U(R(x, 37, 60, 65, 13), E(x + 29.5, 39, 27, 9)), tank, { bevel: 7, base: 0.56, gx: 0.14, gy: 0.2, add: mirror(x, 60) }));
  const fittings = layer(() => {
    for (const x of [20, 85]) {
      add(R(x + 20, 23, 20, 9, 3), tank, { bevel: 4 });
      add(E(x + 29.5, 22, 13, 3.6), brass, { bevel: 3 });
      add(R(x + 26, 15, 8, 6, 2), brass, { bevel: 3 });
      for (const y of [48, 91]) {
        add(R(x - 1, y, 62, 5, 2), brass, { bevel: 2.5, gx: 0.4 });
        for (let i = 5; i < 60; i += 10) { px(x + i, y + 2, "#3a1c12"); px(x + i, y + 1, "#fff0a0"); }
      }
      add(E(x + 29.5, 70, 11, 9), brass, { bevel: 4 });
      add(E(x + 29.5, 70, 7.5, 6), wood, { bevel: 3, base: 0.7 });
      add(Q([[x + 29.5, 65], [x + 33, 71], [x + 32, 74], [x + 27, 74], [x + 26, 71]]), M("0c2858 1c50a4 2874cc 409cea 98d8ff"), { bevel: 3 });
    }
    path([[50, 14], [50, 12], [114, 12], [114, 14]], "#6e3a12", 2);
  });
  const frameArt = layer(() => {
    for (const x of [20, 85]) add(Q([[x + 4, 99], [x + 56, 99], [x + 62, 111], [x - 2, 111]]), wood, { bevel: 3, base: 0.56, tex: TX.woodH });
    add(R(12, 108, 141, 13, 2), wood, { bevel: 4, base: 0.68, tex: (x, y) => TX.woodH(x, y) * 0.6 });
    for (let x = 30; x < 140; x += 18) { seg(x, 109, x, 119, "#9a8c9c"); seg(x + 1, 109, x + 1, 119, "#ffffff"); }
    for (let x = 17; x < 152; x += 13) { disc(x, 114, 1.4, "#323244"); px(x - 1, 113, "#a8a8c0"); }
    add(R(12, 121, 141, 6, 1), iron, { bevel: 3 });
    for (const x of [11, 150]) add(R(x, 112, 4, 9, 1), red, { bevel: 2 });
    add(R(24, 126, 50, 7, 2), iron, { bevel: 3 });
    add(R(91, 126, 50, 7, 2), iron, { bevel: 3 });
  });
  const track = layer(() => {
    for (let x = 16; x < 150; x += 17) add(R(x, 147, 10, 7, 1), tie, { bevel: 2, tex: TX.woodH });
    add(R(11, 145, 143, 5, 1), rail, { bevel: 2, base: 0.62, tex: TX.brush });
    path([[13, 146], [151, 146]], "#d4d4e4");
  });
  const wheels = [];
  for (let n = 0; n < 12; n++) {
    wheels.push(layer(() => {
      add(E(30, 30, 13, 13), iron, { bevel: 5, base: 0.5 });
      add(E(30, 30, 9.5, 9.5), rail, { bevel: 3, base: 0.56 });
      add(E(30, 30, 7.5, 7.5), iron, { bevel: 3, base: 0.4 });
      for (let s = 0; s < 6; s++) {
        const a = n * TAU / 72 + s * TAU / 6;
        seg(30, 30, 30 + Math.cos(a) * 8, 30 + Math.sin(a) * 8, "#d84438", 2);
        px(30 + Math.cos(a) * 11.5, 30 + Math.sin(a) * 11.5, "#a8a8c0");
      }
      add(E(30, 30, 3, 3), brass, { bevel: 3 });
    }));
  }
  return function(frame = 0) {
    const f = wrap(frame), w = f * TAU / 48;
    clear();
    show(track, 0, 0);
    for (let k = 0; k < 9; k++) {
      const x = 14 + ((k * 17 - f * 2.125) % 136 + 136) % 136;
      box(Math.round(x), 151, 3, 2, "#80809a");
    }
    const bob = f % 12 < 6 ? 0 : 1;
    const pos = f * 4 - 10;
    for (let i = 0; i < 2; i++) {
      put(tanks[i], 0, bob, (x, y) => {
        const s = x + y * 0.4 - pos - 20;
        return (s >= 0 && s < 8) || (s >= 11 && s < 13);
      });
    }
    show(fittings, 0, bob);
    show(frameArt, 0, bob);
    for (const x of [33, 62, 103, 132]) show(wheels[f % 12], x - 30, 133 - 30);
    for (const x of [33, 103]) {
      const a = w * 4;
      const ax = x + Math.cos(a) * 4, ay = 133 + Math.sin(a) * 4;
      seg(ax, ay, ax + 29, ay, "#08080e", 5);
      seg(ax, ay, ax + 29, ay, "#a8a8c0", 2);
      disc(ax, ay, 2, "#f8d252"); disc(ax + 29, ay, 2, "#f8d252");
    }
    twinkle(f, 3, 38, 44, 7);
    twinkle(f, 18, 103, 58, 6);
    twinkle(f, 30, 66, 92, 5);
    twinkle(f, 40, 129, 38, 6);
    return flush();
  };
})();
return vintage_milk_rail_car_hi;
}
]);
