window.pixelBatch("8361-hi",[
function(){
const char_orchid_greenhouse_hi = (() => {
  // 噴霧器で温室の蘭を世話する植物番人　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const scratch = new Uint32Array(N * N);
  const colors = {};
  let g = screen;
  function parts(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = colors[h];
    if (v === undefined) { const p = parts(h); v = colors[h] = pack(p[0], p[1], p[2]); }
    return v;
  }
  // 暗い順の色並びから中間色を足した階調を作る
  function ramp(list) {
    const src = list.split(" ").map(h => parts("#" + h));
    const out = [];
    for (let i = 0; i < src.length - 1; i++) {
      for (let s = 0; s < 2; s++) {
        const a = src[i], b = src[i + 1], k = s / 2;
        out.push(pack(Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), Math.round(a[2] + (b[2] - a[2]) * k)));
      }
    }
    const e = src[src.length - 1];
    out.push(pack(e[0], e[1], e[2]));
    return out;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function mat(list, tex, spec) { return { r: ramp(list), tex: tex || null, spec: spec || 0 }; }
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length;
    let i = Math.floor(t * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m.r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c; }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), rgb(c)); }
  function box(x, y, w, h, c) {
    c = rgb(c); x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(N - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(N - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) g[y * N + x] = c; }
  }
  // 光源は左上手前
  function light(nx, ny, nz, m) {
    let t = 0.3 + 0.68 * (-0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (m.spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
    if (nz < 0.45 && ny > 0.35) t += 0.09;
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    bias = bias || 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof m === "string") return rgb(m);
      return shade(m, light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m) + bias, x, y);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    bias = bias || 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (typeof m === "string") return rgb(m);
      return shade(m, light(ex / w, ey / w, Math.sqrt(1 - d), m) + bias, x, y);
    });
  }
  // 多角形。tは明るさの数値か関数、mを省くとtが色を返す
  function poly(p, m, t) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const ya = Math.max(1, Math.ceil(lo)), yb = Math.min(N - 2, Math.floor(hi));
    for (let y = ya; y <= yb; y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          let c;
          if (typeof m === "string") c = rgb(m);
          else if (!m) c = rgb(t(x, y));
          else c = shade(m, typeof t === "function" ? t(x, y) : t, x, y);
          if (c) g[y * N + x] = c;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    c = rgb(c); w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  function spline(p, step) {
    step = step || 8;
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < step; j++) {
        const t = j / step, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 曲線に沿う管。pick(長さ位置, 横位置, 明るさ)で模様の材質を選べる
  function tube(p, rad, m, pick) {
    const lens = [0];
    for (let i = 1; i < p.length; i++) lens.push(lens[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const total = lens[lens.length - 1] || 1;
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], dx = p[i][0] - x0, dy = p[i][1] - y0, L = dx * dx + dy * dy || 1;
      const r0 = rad(lens[i - 1] / total), r1 = rad(lens[i] / total), R = Math.max(r0, r1), len = Math.sqrt(L);
      scan(Math.min(x0, x0 + dx) - R, Math.min(y0, y0 + dy) - R, Math.max(x0, x0 + dx) + R, Math.max(y0, y0 + dy) + R, (x, y) => {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) return 0;
        const tt = light(ex / w, ey / w, Math.sqrt(1 - d), m);
        if (pick) {
          const side = (dx * (y - y0) - dy * (x - x0)) / (len * w);
          const alt = pick(lens[i - 1] + s * len, side, tt, x, y);
          if (alt) return alt;
        }
        return shade(m, tt, x, y);
      });
    }
  }
  function layer(fn) {
    const d = new Uint32Array(N * N), prev = g;
    g = d; fn(); g = prev;
    const L = { d, x0: N, y0: N, x1: 0, y1: 0 };
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (d[y * N + x]) {
      if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
    }
    return L;
  }
  // レイヤーを重ねる。edgeを渡すと外周に1画素の輪郭を付ける
  function blit(L, dx, dy, edge) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const d = L.d;
    if (edge) {
      const e = rgb(edge);
      for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
        const i = y * N + x;
        if (!d[i]) continue;
        const X = x + dx, Y = y + dy;
        if (!d[i - 1]) put(X - 1, Y, e);
        if (!d[i + 1]) put(X + 1, Y, e);
        if (!d[i - N]) put(X, Y - 1, e);
        if (!d[i + N]) put(X, Y + 1, e);
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const c = d[y * N + x];
      if (c) put(x + dx, y + dy, c);
    }
  }
  // 逆写像で変形して重ねる。inv(x,y)は元座標[x,y]を返す
  function warp(L, inv, edge, pad) {
    pad = pad === undefined ? 10 : pad;
    scratch.fill(0);
    const W = { d: scratch, x0: Math.max(1, L.x0 - pad), y0: Math.max(1, L.y0 - pad), x1: Math.min(N - 2, L.x1 + pad), y1: Math.min(N - 2, L.y1 + pad) };
    for (let y = W.y0; y <= W.y1; y++) for (let x = W.x0; x <= W.x1; x++) {
      const p = inv(x, y);
      const sx = Math.round(p[0]), sy = Math.round(p[1]);
      if (sx > 0 && sy > 0 && sx < N - 1 && sy < N - 1) scratch[y * N + x] = L.d[sy * N + sx];
    }
    blit(W, 0, 0, edge);
  }
  // 十字のきらめき
  function glint(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    c = rgb(c || "#fff6c8");
    const w = rgb("#ffffff");
    for (let i = 1; i <= r; i++) { put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c); }
    put(x, y, w);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x - 1, y, w); put(x + 1, y, w); put(x, y - 1, w); put(x, y + 1, w); }
  }
  function pulse(t, at, span) { let d = ((t - at) % 1 + 1) % 1; return d < span ? Math.sin(d / span * Math.PI) : 0; }

  const E = "#2e1a24";
  const skin = mat("b0604c d08464 eca884 fcc8a0 ffe0c0", null, 0.3);
  const hair = mat("3a1c18 5c2e1c 844424 ac6430 d08c48", (x, y) => (noise(x * 0.9 + y * 0.2, y * 0.25) - 0.5) * 0.35);
  const straw = mat("8c5c1c b88428 dcac40 f4d064 ffec9c", (x, y) => ((Math.floor(x / 3) + Math.floor(y / 2)) % 2 ? -0.09 : 0.07) + (hash(x, y) - 0.5) * 0.1);
  const green = mat("143c34 1e5c44 2c8050 48a460 78c878", (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.06 : 0.02));
  const shirt = mat("9ca0b8 c4c8d8 e4e8f0 ffffff", null);
  const pants = mat("2c2038 443050 605074 807094");
  const boot = mat("2c140c 4c2414 743c1c a06030", null, 0.8);
  const brass = mat("70440c a87018 dca828 fcd85c fff4b0", null, 1.3);
  const terra = mat("6c2818 964020 be5c2c dc803c f4a85c", (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.14);
  const petal = mat("54187c 7c28a8 aa44cc d472e8 f0aaf8 ffe0ff", (x, y) => (noise(x * 0.4, y * 0.4) - 0.5) * 0.16);
  const leaf = mat("123c20 1c5c2c 2c8034 50a83c 8ccc50");
  const bench = mat("4c2a20 704030 985c3c c0804c e0a868", (x, y) => (noise(x * 0.08, y * 1.1) - 0.5) * 0.3);

  function part(fn, edge) { blit(layer(fn), 0, 0, edge || E); }
  function bloom(x, y, r, rot) {
    part(() => {
      for (const a of [-Math.PI / 2, Math.PI * 0.1, Math.PI * 0.9]) ell(x + Math.cos(a + rot) * r * 0.55, y + Math.sin(a + rot) * r * 0.55, r * 0.62, r * 0.4, petal, a + rot, -0.04);
      for (const a of [-0.55, -2.6]) ell(x + Math.cos(a + rot) * r * 0.6, y + Math.sin(a + rot) * r * 0.6, r * 0.62, r * 0.55, petal, a + rot, 0.12);
      ell(x, y + r * 0.55, r * 0.42, r * 0.34, "#8c1868");
      ell(x, y + r * 0.45, r * 0.25, r * 0.22, "#e83c90");
      ell(x, y, r * 0.22, r * 0.22, "#fff0b0");
      dot(x, y + 1, "#e8a020");
    }, "#3c0c54");
  }

  const gardener = layer(() => {
    // 脚と長靴
    for (const s of [-1, 1]) {
      part(() => cap(42 + s * 10, 120, 42 + s * 11, 138, 6.5, 5.5, pants));
      part(() => { cap(42 + s * 11, 136, 42 + s * 11, 144, 6.5, 7, boot); ell(45 + s * 11, 144, 9, 5.5, boot); });
    }
    // 奥の腕
    part(() => { cap(26, 90, 18, 108, 6.5, 5, shirt); ell(18, 112, 5, 5, skin); });
    part(() => poly([[30, 80], [54, 80], [64, 126], [50, 129], [34, 129], [20, 126]], shirt, (x, y) => 0.72 - (x - 30) / 90));
    part(() => {
      poly([[32, 92], [52, 92], [62, 128], [42, 132], [22, 128]], green, (x, y) => 0.66 - (x - 34) / 80 + Math.sin(x * 0.45 + y * 0.05) * 0.08);
      line(34, 92, 31, 81, "#1e5c44", 3); line(50, 92, 53, 81, "#1e5c44", 3);
      poly([[32, 108], [52, 108], [50, 119], [34, 119]], green, 0.44);
      path([[32, 108], [52, 108]], "#a0e090");
      path([[30, 102], [54, 102]], "#e8d8a0");
      ell(35, 93, 1.6, 1.6, "#ffd860"); ell(49, 93, 1.6, 1.6, "#ffd860");
    });
    // 頭
    part(() => { ell(42, 56, 25, 25, hair); ell(22, 68, 8, 12, hair, 0.3); ell(62, 68, 8, 12, hair, -0.3); });
    part(() => {
      ell(44, 62, 21, 19, skin);
      poly([[23, 58], [26, 44], [44, 40], [64, 46], [65, 56], [56, 50], [52, 57], [45, 50], [38, 55], [33, 50], [28, 60]], hair, (x, y) => 0.6 - (x - 44) / 90);
    }, "#6c2c24");
    for (const x of [37, 55]) { ell(x, 64, 3, 4.2, "#2c1420"); box(x - 1, 61, 2, 2, "#ffffff"); dot(x + 1, 66, "#a06848"); path([[x - 3, 57], [x + 2, 56]], "#844424"); }
    ell(31, 71, 4, 2.4, "#f88c80"); ell(60, 71, 4, 2.4, "#f88c80");
    path(spline([[43, 73], [46, 75], [50, 73]], 8), "#8c2c28");
    // 麦わら帽子
    part(() => ell(42, 41, 34, 11, straw, -0.08));
    part(() => { ell(42, 33, 21, 17, straw, 0, 0.05); poly([[22, 36], [62, 33], [62, 41], [23, 44]], green, (x, y) => 0.7 - (x - 22) / 110); });
    arc(42, 40, 31, 8, 0.25, 2.9, "#ffec9c");
    ell(56, 37, 4, 4, petal); dot(56, 37, "#fff0b0");
  });

  const stand = layer(() => {
    part(() => { poly([[98, 134], [152, 134], [150, 141], [100, 141]], bench, (x, y) => 0.75 - (y - 134) / 14); cap(106, 141, 104, 150, 3, 3, bench); cap(144, 141, 146, 150, 3, 3, bench); });
    part(() => poly([[108, 108], [140, 108], [135, 134], [113, 134]], terra, (x, y) => 0.72 - (x - 108) / 55 + (y < 112 ? 0.1 : 0)));
    part(() => poly([[105, 102], [143, 102], [142, 111], [106, 111]], terra, (x, y) => 0.86 - (x - 105) / 70 - (y - 102) / 28));
    ell(124, 103, 16, 2.4, "#3c2018");
  });

  const orchid = layer(() => {
    part(() => tube(spline([[124, 104], [126, 82], [122, 58], [126, 42], [138, 34]], 10), () => 1.8, leaf), "#0c2814");
    part(() => tube(spline([[120, 104], [116, 84], [118, 70], [110, 62]], 10), () => 1.6, leaf), "#0c2814");
    for (const l of [[[124, 104], [110, 90], [98, 98]], [[124, 104], [138, 86], [152, 96]], [[122, 104], [118, 94], [108, 100]], [[126, 104], [134, 96], [140, 101]]]) {
      part(() => { tube(spline(l, 12), u => 1.5 + Math.sin(u * Math.PI) * 5, leaf); path(spline(l, 10), "#8ccc50"); }, "#0c2814");
    }
    bloom(138, 36, 12, 0.25);
    bloom(122, 50, 13, -0.15);
    bloom(133, 66, 12, 0.3);
    bloom(110, 66, 11, -0.35);
    ell(143, 25, 3.4, 3.4, petal); ell(148, 21, 2.2, 2.2, leaf);
  });

  const sprayer = layer(() => {
    part(() => {
      poly([[64, 84], [82, 82], [84, 104], [66, 106]], brass, (x, y) => 0.7 - Math.abs(x - 70) / 28 + (y < 88 ? 0.14 : 0));
      path([[65, 100], [83, 98]], "#70440c"); path([[65, 89], [82, 87]], "#fff4b0");
      cap(73, 83, 73, 76, 4, 3.4, brass);
      cap(69, 74, 86, 72, 3.6, 2.6, brass);
      cap(74, 77, 80, 85, 1.8, 1.8, brass);
      ell(87, 72, 2.4, 4, brass);
    });
    part(() => { cap(52, 88, 62, 98, 7, 5.6, shirt); cap(60, 98, 68, 96, 4.6, 4.4, skin); ell(69, 96, 5.5, 5.5, skin); });
    for (let i = 0; i < 3; i++) line(68, 93 + i * 3, 73, 93 + i * 3, "#b0604c");
  });

  function render(t) {
    blit(stand);
    orchid.t = t;
    warp(orchid, (x, y) => [x - Math.round(Math.sin(t * TAU) * Math.max(0, (104 - y) / 60) * 2.4), y], null, 4);
    const breathe = Math.sin(t * TAU * 2) > 0.3 ? 1 : 0;
    blit(gardener, 0, 0);
    const squeeze = pulse(t * 2, 0, 0.3) > 0.5 ? 1 : 0;
    blit(sprayer, -squeeze, breathe);
    // 噴き出す細かな水霧
    for (let i = 0; i < 90; i++) {
      const u = (t * 2 + hash(i, 51)) % 1, spread = (hash(i, 52) - 0.5) * 2;
      const x = 91 + u * (24 + hash(i, 53) * 14), y = 72 + breathe + spread * u * 24 + u * u * 8;
      if (u < 0.35) { box(x, y, 2, 1, i % 2 ? "#ffffff" : "#8ccce8"); }
      else if (u < 0.75) { if (i % 3) dot(x, y, "#ffffff"); else { box(x, y, 2, 2, "#c4ecfc"); dot(x, y + 2, "#5ca8d4"); } }
      else if (i % 2) dot(x, y, "#8ccce8");
    }
    glint(70, 87, 4 * pulse(t, 0.2, 0.25));
    glint(120, 46, 4 * pulse(t, 0.55, 0.25), "#ffe0ff");
    glint(136, 66, 3 * pulse(t, 0.8, 0.2), "#e0f8ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    g = screen;
    render(f / 48, f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return char_orchid_greenhouse_hi;
},
function(){
const sailing_winch_crank_hi = (() => {
  // ヨットの帆紐を巻く銀の競技ウインチ　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const scratch = new Uint32Array(N * N);
  const colors = {};
  let g = screen;
  function parts(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = colors[h];
    if (v === undefined) { const p = parts(h); v = colors[h] = pack(p[0], p[1], p[2]); }
    return v;
  }
  // 暗い順の色並びから中間色を足した階調を作る
  function ramp(list) {
    const src = list.split(" ").map(h => parts("#" + h));
    const out = [];
    for (let i = 0; i < src.length - 1; i++) {
      for (let s = 0; s < 2; s++) {
        const a = src[i], b = src[i + 1], k = s / 2;
        out.push(pack(Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), Math.round(a[2] + (b[2] - a[2]) * k)));
      }
    }
    const e = src[src.length - 1];
    out.push(pack(e[0], e[1], e[2]));
    return out;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function mat(list, tex, spec) { return { r: ramp(list), tex: tex || null, spec: spec || 0 }; }
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length;
    let i = Math.floor(t * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m.r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c; }
  function box(x, y, w, h, c) {
    c = rgb(c); x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(N - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(N - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) g[y * N + x] = c; }
  }
  // 光源は左上手前
  function light(nx, ny, nz, m) {
    let t = 0.3 + 0.68 * (-0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (m.spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
    if (nz < 0.45 && ny > 0.35) t += 0.09;
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    bias = bias || 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof m === "string") return rgb(m);
      return shade(m, light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m) + bias, x, y);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    bias = bias || 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (typeof m === "string") return rgb(m);
      return shade(m, light(ex / w, ey / w, Math.sqrt(1 - d), m) + bias, x, y);
    });
  }
  // 多角形。tは明るさの数値か関数、mを省くとtが色を返す
  function poly(p, m, t) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const ya = Math.max(1, Math.ceil(lo)), yb = Math.min(N - 2, Math.floor(hi));
    for (let y = ya; y <= yb; y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          let c;
          if (typeof m === "string") c = rgb(m);
          else if (!m) c = rgb(t(x, y));
          else c = shade(m, typeof t === "function" ? t(x, y) : t, x, y);
          if (c) g[y * N + x] = c;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    c = rgb(c); w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  function spline(p, step) {
    step = step || 8;
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < step; j++) {
        const t = j / step, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 曲線に沿う管。pick(長さ位置, 横位置, 明るさ)で模様の材質を選べる
  function tube(p, rad, m, pick) {
    const lens = [0];
    for (let i = 1; i < p.length; i++) lens.push(lens[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const total = lens[lens.length - 1] || 1;
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], dx = p[i][0] - x0, dy = p[i][1] - y0, L = dx * dx + dy * dy || 1;
      const r0 = rad(lens[i - 1] / total), r1 = rad(lens[i] / total), R = Math.max(r0, r1), len = Math.sqrt(L);
      scan(Math.min(x0, x0 + dx) - R, Math.min(y0, y0 + dy) - R, Math.max(x0, x0 + dx) + R, Math.max(y0, y0 + dy) + R, (x, y) => {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) return 0;
        const tt = light(ex / w, ey / w, Math.sqrt(1 - d), m);
        if (pick) {
          const side = (dx * (y - y0) - dy * (x - x0)) / (len * w);
          const alt = pick(lens[i - 1] + s * len, side, tt, x, y);
          if (alt) return alt;
        }
        return shade(m, tt, x, y);
      });
    }
  }
  function layer(fn) {
    const d = new Uint32Array(N * N), prev = g;
    g = d; fn(); g = prev;
    const L = { d, x0: N, y0: N, x1: 0, y1: 0 };
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (d[y * N + x]) {
      if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
    }
    return L;
  }
  // レイヤーを重ねる。edgeを渡すと外周に1画素の輪郭を付ける
  function blit(L, dx, dy, edge) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const d = L.d;
    if (edge) {
      const e = rgb(edge);
      for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
        const i = y * N + x;
        if (!d[i]) continue;
        const X = x + dx, Y = y + dy;
        if (!d[i - 1]) put(X - 1, Y, e);
        if (!d[i + 1]) put(X + 1, Y, e);
        if (!d[i - N]) put(X, Y - 1, e);
        if (!d[i + N]) put(X, Y + 1, e);
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const c = d[y * N + x];
      if (c) put(x + dx, y + dy, c);
    }
  }
  // 十字のきらめき
  function glint(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    c = rgb(c || "#fff6c8");
    const w = rgb("#ffffff");
    for (let i = 1; i <= r; i++) { put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c); }
    put(x, y, w);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x - 1, y, w); put(x + 1, y, w); put(x, y - 1, w); put(x, y + 1, w); }
  }
  function pulse(t, at, span) { let d = ((t - at) % 1 + 1) % 1; return d < span ? Math.sin(d / span * Math.PI) : 0; }

  const E = "#181c30";
  const chrome = mat("2c3454 4c587c 7c8cac aebcd4 dce8f4 ffffff", (x, y) => (noise(x * 0.9, y * 0.08) - 0.5) * 0.1);
  const deck = mat("0c2060 143488 1c4cb0 2c6cd4 4c94ec", (x, y) => (hash(x >> 1, y >> 1) - 0.5) * 0.24);
  const teak = mat("5c2c14 844420 ac6430 d08c48 ecb870", (x, y) => (noise(x * 0.07, y * 1.2) - 0.5) * 0.34);
  const rope = mat("8c8ca4 b8bccc dce0e8 f8f8fc ffffff");
  const red = mat("6c0c1c a81c2c e03c3c fc7860 ffc0a0", null, 1.2);

  function part(fn, edge) { blit(layer(fn), 0, 0, edge || E); }
  // 円筒の金属光沢（中心と半幅から横方向の明暗を作る）
  function metalX(x, cx, w) {
    const u = (x - cx) / w;
    return 0.46 - u * 0.22 + 0.48 * Math.max(0, 1 - Math.abs(u + 0.42) * 4.2) + 0.2 * Math.max(0, 1 - Math.abs(u - 0.5) * 6) - (Math.abs(u) > 0.86 ? 0.22 : 0) + (u > -0.12 && u < 0.16 ? -0.2 : 0);
  }
  function drum(top, bot, halfw, m, ry) {
    const pts = [];
    for (let y = top; y <= bot; y += 2) pts.push([82 - halfw((y - top) / (bot - top)), y]);
    for (let i = 0; i <= 20; i++) { const a = Math.PI - i * Math.PI / 20, w = halfw(1); pts.push([82 + Math.cos(a) * w, bot + Math.sin(a) * ry]); }
    for (let y = bot; y >= top; y -= 2) pts.push([82 + halfw((y - top) / (bot - top)), y]);
    poly(pts, m, (x, y) => metalX(x, 82, halfw(Math.max(0, Math.min(1, (y - top) / (bot - top))))));
  }

  const base = layer(() => {
    part(() => poly([[16, 116], [40, 104], [124, 104], [150, 116], [150, 132], [126, 146], [38, 146], [14, 132]], deck, (x, y) => 0.6 - (x - 14) / 500 - (y > 134 ? 0.28 : 0)));
    path([[16, 117], [40, 105], [124, 105], [148, 116]], "#7cb8fc");
    path([[15, 132], [39, 144], [125, 144], [149, 132]], "#08143c");
    for (let i = 0; i < 4; i++) line(24 + i * 3, 122 + i * 5, 46 + i * 3, 134 + i * 3, "#1c4cb0");
    for (const p of [[26, 118], [138, 118], [44, 139], [120, 139]]) { ell(p[0], p[1], 3.4, 2.6, chrome); line(p[0] - 2, p[1], p[0] + 2, p[1], "#2c3454"); }
    part(() => { drum(114, 122, () => 40, chrome, 13); ell(82, 114, 40, 13, chrome, 0, 0.12); });
    ell(82, 113, 33, 10, "#4c587c");
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.2; ell(82 + Math.cos(a) * 36.5, 114 + Math.sin(a) * 11.5, 2.2, 1.6, "#2c3454"); }
    part(() => drum(56, 112, u => 24 + Math.pow(Math.abs(u - 0.42) * 1.7, 2.4) * 9, chrome, 9));
  });

  const head = layer(() => {
    part(() => { drum(46, 56, u => 30 - u * 3, chrome, 9); ell(82, 46, 30, 10, chrome, 0, 0.16); });
    ell(82, 46, 22, 7, "#4c587c"); ell(82, 45, 19, 5.6, chrome, 0, 0.1);
    part(() => { drum(36, 44, () => 9, chrome, 3.5); ell(82, 36, 9, 3.6, chrome, 0, 0.2); });
  });

  function strand(p, t, speed) {
    part(() => tube(p, () => 4.6, rope, (s, side, tt, x, y) => {
      const k = ((s - t * speed + side * 4) / 12 % 1 + 1) % 1;
      if (k < 0.14) return shade(rope, tt - 0.34, x, y);
      if (k > 0.52 && k < 0.68 && side > -0.6 && side < 0.7) return shade(red, tt, x, y);
      return 0;
    }), "#343450");
  }
  const tailIn = spline([[16, 100], [30, 101], [48, 103], [60, 106], [72, 108]], 6);
  const tailOut = spline([[100, 66], [118, 70], [136, 80], [150, 90]], 6);

  // ロープの模様は16コマで一巡するので合成結果を使い回す
  const ropes = [];
  function ropeLayer(t) {
    return layer(() => {
      strand(tailIn, t, 36);
      // 胴に巻いたロープ
      for (let k = 4; k >= 0; k--) {
        const y = 100 - k * 8.6, p = [];
        for (let i = 0; i <= 18; i++) { const a = Math.PI - i * Math.PI / 18; p.push([82 + Math.cos(a) * 28, y + Math.sin(a) * 9 - 2 - i * 0.22]); }
        strand(p, t + k * 0.13, 36);
      }
      strand(tailOut, t, 36);
    });
  }

  function render(t, f) {
    blit(base);
    blit(ropes[f % 16] || (ropes[f % 16] = ropeLayer((f % 16) / 48)));
    blit(head);
    // 回転するハンドル
    const a = t * TAU + 0.45;
    const hx = 82 + Math.cos(a) * 44, hy = 34 + Math.sin(a) * 13;
    const arm = () => part(() => {
      cap(82, 33, hx, hy, 5.4, 4.6, chrome);
      line(82, 31, hx, hy - 2, "#ffffff");
      ell(82, 33, 7.4, 4.8, chrome, 0, 0.14);
      ell(82, 32, 2.4, 1.6, "#2c3454");
    });
    const grip = () => part(() => {
      cap(hx, hy - 4, hx, hy - 17, 6.4, 6.8, red);
      ell(hx, hy - 18, 6.8, 3.4, red, 0, 0.18);
      for (const k of [-13, -9]) arc(hx, hy + k, 6.4, 2.4, 0.2, 2.9, "#6c0c1c");
      cap(hx, hy - 3, hx, hy - 1, 5, 5, chrome);
    });
    if (Math.sin(a) < 0) { grip(); arm(); part(() => ell(82, 33, 6, 4, chrome, 0, 0.14)); }
    else { arm(); grip(); }
    for (let i = 1; i <= 7; i++) {
      const q = a - 0.35 - i * 0.12;
      box(82 + Math.cos(q) * 56, 34 + Math.sin(q) * 17, i < 4 ? 3 : 2, 2, i < 4 ? "#8cc8ff" : "#3c7cd0");
    }
    // 張り切る力感の線
    if (pulse(t * 4, 0, 0.5) > 0.4) {
      for (const p of [[20, 88, -4, -5], [28, 88, 0, -6], [144, 74, 3, -5], [151, 79, 4, -3]]) line(p[0], p[1], p[0] + p[2], p[1] + p[3], "#f8b830", 2);
    }
    glint(70, 62, 6 * pulse(t, 0.2, 0.3), "#d8f0ff");
    glint(60, 116, 4 * pulse(t, 0.65, 0.25), "#d8f0ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    g = screen;
    render(f / 48, f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sailing_winch_crank_hi;
},
function(){
const peruvian_chullo_hat_hi = (() => {
  // アルパカ柄と耳紐のアンデス編み帽　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const scratch = new Uint32Array(N * N);
  const colors = {};
  let g = screen;
  function parts(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = colors[h];
    if (v === undefined) { const p = parts(h); v = colors[h] = pack(p[0], p[1], p[2]); }
    return v;
  }
  // 暗い順の色並びから中間色を足した階調を作る
  function ramp(list) {
    const src = list.split(" ").map(h => parts("#" + h));
    const out = [];
    for (let i = 0; i < src.length - 1; i++) {
      for (let s = 0; s < 2; s++) {
        const a = src[i], b = src[i + 1], k = s / 2;
        out.push(pack(Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), Math.round(a[2] + (b[2] - a[2]) * k)));
      }
    }
    const e = src[src.length - 1];
    out.push(pack(e[0], e[1], e[2]));
    return out;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function mat(list, tex, spec) { return { r: ramp(list), tex: tex || null, spec: spec || 0 }; }
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length;
    let i = Math.floor(t * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m.r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(N - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(N - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) g[y * N + x] = c; }
  }
  // 光源は左上手前
  function light(nx, ny, nz, m) {
    let t = 0.3 + 0.68 * (-0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (m.spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
    if (nz < 0.45 && ny > 0.35) t += 0.09;
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    bias = bias || 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof m === "string") return rgb(m);
      return shade(m, light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m) + bias, x, y);
    });
  }
  // 多角形。tは明るさの数値か関数、mを省くとtが色を返す
  function poly(p, m, t) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const ya = Math.max(1, Math.ceil(lo)), yb = Math.min(N - 2, Math.floor(hi));
    for (let y = ya; y <= yb; y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          let c;
          if (typeof m === "string") c = rgb(m);
          else if (!m) c = rgb(t(x, y));
          else c = shade(m, typeof t === "function" ? t(x, y) : t, x, y);
          if (c) g[y * N + x] = c;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    c = rgb(c); w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  function spline(p, step) {
    step = step || 8;
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < step; j++) {
        const t = j / step, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function layer(fn) {
    const d = new Uint32Array(N * N), prev = g;
    g = d; fn(); g = prev;
    const L = { d, x0: N, y0: N, x1: 0, y1: 0 };
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (d[y * N + x]) {
      if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
    }
    return L;
  }
  // レイヤーを重ねる。edgeを渡すと外周に1画素の輪郭を付ける
  function blit(L, dx, dy, edge) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const d = L.d;
    if (edge) {
      const e = rgb(edge);
      for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
        const i = y * N + x;
        if (!d[i]) continue;
        const X = x + dx, Y = y + dy;
        if (!d[i - 1]) put(X - 1, Y, e);
        if (!d[i + 1]) put(X + 1, Y, e);
        if (!d[i - N]) put(X, Y - 1, e);
        if (!d[i + N]) put(X, Y + 1, e);
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const c = d[y * N + x];
      if (c) put(x + dx, y + dy, c);
    }
  }
  // 逆写像で変形して重ねる。inv(x,y)は元座標[x,y]を返す
  function warp(L, inv, edge, pad) {
    pad = pad === undefined ? 10 : pad;
    scratch.fill(0);
    const W = { d: scratch, x0: Math.max(1, L.x0 - pad), y0: Math.max(1, L.y0 - pad), x1: Math.min(N - 2, L.x1 + pad), y1: Math.min(N - 2, L.y1 + pad) };
    for (let y = W.y0; y <= W.y1; y++) for (let x = W.x0; x <= W.x1; x++) {
      const p = inv(x, y);
      const sx = Math.round(p[0]), sy = Math.round(p[1]);
      if (sx > 0 && sy > 0 && sx < N - 1 && sy < N - 1) scratch[y * N + x] = L.d[sy * N + sx];
    }
    blit(W, 0, 0, edge);
  }
  function spin(L, cx, cy, ang, edge) {
    const c = Math.cos(ang), s = Math.sin(ang), p = [0, 0];
    warp(L, (x, y) => { p[0] = cx + (x - cx) * c + (y - cy) * s; p[1] = cy - (x - cx) * s + (y - cy) * c; return p; }, edge, 100);
  }
  // 十字のきらめき
  function glint(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    c = rgb(c || "#fff6c8");
    const w = rgb("#ffffff");
    for (let i = 1; i <= r; i++) { put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c); }
    put(x, y, w);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x - 1, y, w); put(x + 1, y, w); put(x, y - 1, w); put(x, y + 1, w); }
  }
  function pulse(t, at, span) { let d = ((t - at) % 1 + 1) % 1; return d < span ? Math.sin(d / span * Math.PI) : 0; }

  const E = "#2a1220";
  const knit = (x, y) => {
    const u = x % 4, v = (y + (u < 2 ? u : 3 - u)) % 4;
    return (v === 0 ? -0.14 : v === 2 ? 0.07 : 0) + (u === 0 ? -0.06 : 0) + (noise(x * 0.6, y * 0.6) - 0.5) * 0.09;
  };
  const red = mat("4c0818 7c1020 b41c2c dc3834 f46450", knit);
  const yellow = mat("8c5408 c4840c f0b414 ffd838 fff088", knit);
  const green = mat("0c3c2c 146040 208c4c 44b45c 84d874", knit);
  const blue = mat("14246c 1c3ca0 2c60d0 4c90ec 8cc4ff", knit);
  const cream = mat("9c7c68 c8a888 ecd4b0 fff0d4 ffffff", knit);
  const pink = mat("6c0c48 a41868 d83c90 f870b0 ffb8d8", (x, y) => (noise(x * 0.9, y * 0.9) - 0.5) * 0.4);
  const fluffG = mat("0c3c2c 146040 208c4c 54bc60 a8ec88", (x, y) => (noise(x * 0.9, y * 0.9) - 0.5) * 0.4);
  const fluffY = mat("8c5408 c4840c f0b414 ffdc48 fff8b0", (x, y) => (noise(x * 0.9, y * 0.9) - 0.5) * 0.4);

  const llama = ["......##.", "......###", "......##.", "......##.", ".#######.", "########.", "#######..", "#.#..#.#.", "#.#..#.#."];
  function half(y) { const u = Math.min(1, (y - 30) / 70); return 7 + 49 * Math.pow(Math.sin(u * Math.PI / 2), 0.78); }
  function light3(x, y) { const u = (x - 82) / half(y); return 0.66 - u * 0.26 - u * u * 0.22; }

  const hat = layer(() => {
    for (let y = 30; y <= 106; y++) {
      const w = half(y);
      for (let x = Math.round(82 - w); x <= Math.round(82 + w); x++) {
        const u = (x - 82) / w;
        const yy = y - Math.round(u * u * 7);
        let m;
        if (yy < 46) m = red;
        else if (yy < 49) m = cream;
        else if (yy < 55) m = ((x + Math.abs((yy % 6) - 3) * 1) % 8 < 4) ? yellow : green;
        else if (yy < 58) m = cream;
        else if (yy < 77) m = red;
        else if (yy < 80) m = yellow;
        else if (yy < 86) m = Math.abs((x % 10) - 5) + Math.abs(yy - 83) < 4 ? cream : blue;
        else if (yy < 89) m = yellow;
        else if (yy < 96) m = green;
        else m = (Math.floor(x / 4) % 2) ? cream : red;
        put(x, y, shade(m, light3(x, y), x, yy));
      }
    }
    // 編み込みのアルパカ
    for (const cx of [41, 61, 83, 105, 123]) {
      const squash = Math.abs(cx - 82) > 30 ? 1 : 2;
      for (let j = 0; j < llama.length; j++) for (let i = 0; i < 9; i++) if (llama[j][i] === "#") {
        const x = cx - 4.5 * squash + i * squash, y = 59 + j * 2 + Math.round(((cx - 82) / half(70)) ** 2 * 6);
        for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < squash; dx++) put(Math.round(x + dx), y + dy, shade(cream, light3(x, y) + 0.2, x + dx, y + dy));
      }
    }
    arc(82, 36, 9, 7, 3.4, 6.0, "#f46450");
  });

  function flap(s) {
    return layer(() => {
      const X = dx => 82 + s * dx;
      const pts = spline([[X(56), 96], [X(55), 112], [X(48), 124], [X(40), 130], [X(32), 120], [X(24), 100]], 8);
      poly(pts, red, (x, y) => 0.62 - s * 0.1 - (y - 100) / 200);
      for (const k of [[5, 0, yellow], [10, 1, cream], [15, 2, green]]) {
        const cx = X(40), cy = 104, q = 1 - k[0] / 30;
        const band = pts.map(p => [cx + (p[0] - cx) * q, cy + (p[1] - cy) * q]);
        poly(band, k[2], 0.62 - s * 0.1);
      }
      poly([[X(40), 104], [X(46), 110], [X(40), 118], [X(34), 110]], red, 0.6);
      poly([[X(40), 108], [X(43), 111], [X(40), 114], [X(37), 111]], cream, 0.7);
      for (let i = 0; i < pts.length; i += 3) ell(pts[i][0], pts[i][1], 1.6, 1.6, cream);
    });
  }
  const flaps = [flap(-1), flap(1)];

  function pom(x, y, r, m, seed) {
    const L = layer(() => {
      ell(x, y, r - 1.5, r - 1.5, m);
      for (let i = 0; i < 34; i++) {
        const a = i / 34 * TAU, rr = r - 2.6 + hash(i, seed) * 2.4;
        ell(x + Math.cos(a) * rr, y + Math.sin(a) * rr, 2.4, 2.4, m);
      }
      for (let i = 0; i < 26; i++) {
        const a = hash(i, seed + 1) * TAU, rr = hash(i, seed + 2) * (r - 3), px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
        line(px, py, px + Math.cos(a) * 3, py + Math.sin(a) * 3, m.r[Math.cos(a) + Math.sin(a) < 0 ? m.r.length - 2 : 1]);
      }
    });
    blit(L, 0, 0, E);
  }

  function render(t) {
    const a = t * TAU;
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1;
      const swing = Math.sin(a - i * 0.9) * 0.12;
      const x0 = 82 + s * 41, y0 = 126;
      const x1 = x0 + Math.sin(swing + s * 0.06) * 16 + s * 2, y1 = 140;
      for (const o of [-2, 2]) {
        const p = spline([[x0 + o, y0 - 2], [(x0 + x1) / 2 + o - Math.cos(a - i * 0.9) * 2, (y0 + y1) / 2], [x1, y1]], 8);
        path(p, E, 4);
        for (let k = 1; k < p.length; k++) line(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], (k >> 1) % 2 ? "#f0b414" : "#208c4c", 2);
      }
      pom(x1, y1 + 4, 10, i ? pink : fluffG, 61 + i);
      spin(flaps[i], 82 + s * 40, 96, Math.sin(a - i * 0.9) * 0.05, E);
    }
    blit(hat, 0, 0, E);
    const wob = Math.sin(a * 2) * 3;
    line(82, 31, 82 + wob * 0.5, 27, E, 5); line(82, 31, 82 + wob * 0.5, 27, "#f0b414", 3);
    pom(82 + wob, 23 + Math.abs(wob) * 0.3, 11.5, fluffY, 71);
    glint(78 + wob, 19, 4 * pulse(t, 0.3, 0.25));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    g = screen;
    render(f / 48, f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return peruvian_chullo_hat_hi;
},
function(){
const french_diabolo_menthe_hi = (() => {
  // 鮮やかな翡翠色のミント炭酸ガラス杯　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const scratch = new Uint32Array(N * N);
  const colors = {};
  let g = screen;
  function parts(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = colors[h];
    if (v === undefined) { const p = parts(h); v = colors[h] = pack(p[0], p[1], p[2]); }
    return v;
  }
  // 暗い順の色並びから中間色を足した階調を作る
  function ramp(list) {
    const src = list.split(" ").map(h => parts("#" + h));
    const out = [];
    for (let i = 0; i < src.length - 1; i++) {
      for (let s = 0; s < 2; s++) {
        const a = src[i], b = src[i + 1], k = s / 2;
        out.push(pack(Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), Math.round(a[2] + (b[2] - a[2]) * k)));
      }
    }
    const e = src[src.length - 1];
    out.push(pack(e[0], e[1], e[2]));
    return out;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function mat(list, tex, spec) { return { r: ramp(list), tex: tex || null, spec: spec || 0 }; }
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length;
    let i = Math.floor(t * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m.r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c; }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), rgb(c)); }
  function box(x, y, w, h, c) {
    c = rgb(c); x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(N - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(N - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) g[y * N + x] = c; }
  }
  // 光源は左上手前
  function light(nx, ny, nz, m) {
    let t = 0.3 + 0.68 * (-0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (m.spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
    if (nz < 0.45 && ny > 0.35) t += 0.09;
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    bias = bias || 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof m === "string") return rgb(m);
      return shade(m, light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m) + bias, x, y);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    bias = bias || 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (typeof m === "string") return rgb(m);
      return shade(m, light(ex / w, ey / w, Math.sqrt(1 - d), m) + bias, x, y);
    });
  }
  // 多角形。tは明るさの数値か関数、mを省くとtが色を返す
  function poly(p, m, t) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const ya = Math.max(1, Math.ceil(lo)), yb = Math.min(N - 2, Math.floor(hi));
    for (let y = ya; y <= yb; y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          let c;
          if (typeof m === "string") c = rgb(m);
          else if (!m) c = rgb(t(x, y));
          else c = shade(m, typeof t === "function" ? t(x, y) : t, x, y);
          if (c) g[y * N + x] = c;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    c = rgb(c); w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  function layer(fn) {
    const d = new Uint32Array(N * N), prev = g;
    g = d; fn(); g = prev;
    const L = { d, x0: N, y0: N, x1: 0, y1: 0 };
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (d[y * N + x]) {
      if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
    }
    return L;
  }
  // レイヤーを重ねる。edgeを渡すと外周に1画素の輪郭を付ける
  function blit(L, dx, dy, edge) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const d = L.d;
    if (edge) {
      const e = rgb(edge);
      for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
        const i = y * N + x;
        if (!d[i]) continue;
        const X = x + dx, Y = y + dy;
        if (!d[i - 1]) put(X - 1, Y, e);
        if (!d[i + 1]) put(X + 1, Y, e);
        if (!d[i - N]) put(X, Y - 1, e);
        if (!d[i + N]) put(X, Y + 1, e);
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const c = d[y * N + x];
      if (c) put(x + dx, y + dy, c);
    }
  }
  // 十字のきらめき
  function glint(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    c = rgb(c || "#fff6c8");
    const w = rgb("#ffffff");
    for (let i = 1; i <= r; i++) { put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c); }
    put(x, y, w);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x - 1, y, w); put(x + 1, y, w); put(x, y - 1, w); put(x, y + 1, w); }
  }
  function pulse(t, at, span) { let d = ((t - at) % 1 + 1) % 1; return d < span ? Math.sin(d / span * Math.PI) : 0; }

  const E = "#1c3448";
  const glass = mat("7cb4cc a8d8e8 d0f0f8 f0fcff ffffff");
  const mint = mat("043c38 067054 0ca86c 24d488 6cf4ac c8ffd8", (x, y) => (noise(x * 0.07, y * 0.03) - 0.5) * 0.3);
  const ice = mat("2cb484 68d8a8 a8f4cc dcffe8 ffffff", (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.3);
  const leaf = mat("0c3c1c 14642c 24903c 54bc4c 9ce468", (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.14);
  const cork = mat("8c5c3c b4845c d8ac7c f4d4a0", (x, y) => (hash(x >> 1, y >> 1) - 0.5) * 0.4);
  const straw = mat("9ca8b8 ccd8e4 f4f8fc ffffff");

  function part(fn, edge) { blit(layer(fn), 0, 0, edge || E); }
  const TOP = 34, BOT = 136;
  function half(y) { return 34 - (y - TOP) / (BOT - TOP) * 9; }

  const back = layer(() => {
    part(() => { ell(82, 142, 46, 9, cork); ell(82, 139, 46, 9, cork, 0, 0.14); }, "#4c2c1c");
    arc(82, 139, 36, 6, 0, TAU, "#b4845c");
    part(() => {
      poly([[82 - half(TOP), TOP], [82 + half(TOP), TOP], [82 + half(BOT), BOT], [82 - half(BOT), BOT]], glass, (x, y) => 0.7 - Math.abs(x - 82) / 160);
      ell(82, BOT, half(BOT), 6, glass, 0, -0.05);
    });
  });

  const liquid = layer(() => {
    for (let y = 56; y <= 133; y++) {
      const w = half(y) - 3.4;
      for (let x = Math.round(82 - w); x <= Math.round(82 + w); x++) {
        const u = (x - 82) / w;
        const caust = y > 122 ? Math.sin(x * 0.5 + y * 0.2) * 0.14 : 0;
        put(x, y, shade(mint, 0.6 - u * 0.2 + Math.max(0, 1 - Math.abs(u + 0.45) * 4) * 0.2 + Math.max(0, u - 0.62) * 0.7 - (y < 62 ? 0.04 : 0) - Math.pow((y - 56) / 80, 2) * 0.2 + caust, x, y));
      }
    }
    ell(82, 133, half(133) - 3.4, 4, mint, 0, -0.1);
  });

  const cube = layer(() => {
    poly([[30, 34], [44, 30], [52, 38], [50, 52], [36, 54], [28, 45]], ice, (x, y) => 0.55 - (x + y - 82) / 80);
    poly([[30, 34], [44, 30], [52, 38], [38, 42]], ice, 0.85);
    path([[28, 45], [30, 34], [44, 30], [52, 38], [50, 52], [36, 54], [28, 45]], "#e8fff4");
    path([[30, 34], [38, 42], [52, 38]], "#c0ffdc"); path([[38, 42], [36, 54]], "#7ce4b4");
  });

  function render(t) {
    blit(back);
    blit(liquid);
    const bob = k => Math.round(Math.sin(t * TAU + k) * 2);
    blit(cube, 28, 24 + bob(0));
    blit(cube, 48, 40 + bob(2.2));
    blit(cube, 33, 68 + bob(4.1));
    // ストロー
    part(() => cap(90, 126, 111, 20, 4, 4, straw), "#4c6474");
    for (let y = 58; y < 128; y += 1) {
      const x = Math.round(90 + (126 - y) * 21 / 106);
      for (let i = -4; i <= 4; i++) if (x + i < 82 + half(y) - 4) put(x + i, y, rgb(Math.abs(i) === 4 ? "#0ca86c" : i < -1 ? "#d8fff0" : "#90f4c4"));
    }
    // 液面
    ell(82, 56, half(56) - 3.4, 6, mint, 0, 0.14);
    arc(82, 56, half(56) - 5, 5, 0.15, 2.9, "#d4ffe4");
    for (let i = 0; i < 9; i++) {
      const x = 56 + hash(i, 81) * 46, y = 53 + hash(i, 82) * 6 + Math.sin(t * TAU * 3 + i) * 0.8;
      box(x, y, 2, 1, "#ffffff");
    }
    // 立ち昇る気泡
    for (let i = 0; i < 44; i++) {
      const u = (t * (1 + (i % 3)) + hash(i, 83)) % 1;
      const y = 130 - u * 72;
      const x = 82 + (hash(i, 84) - 0.5) * (half(y) - 7) * 2 + Math.sin(u * TAU * 3 + i) * 1.6;
      const r = i % 9 === 0 ? 3 : i % 3 === 0 ? 2 : 1;
      if (r === 1) box(x, y, 2, 2, "#c8ffdc");
      else { ell(x, y, r, r, "#e4fff0"); ell(x + 0.6, y + 0.6, r - 1.2, r - 1.2, "#24d488"); dot(x - 1, y - 1, "#ffffff"); }
    }
    // ガラスの縁と反射
    arc(82, TOP, half(TOP), 6.5, 0, TAU, "#1c3448");
    arc(82, TOP + 1, half(TOP) - 1, 5.5, 0, TAU, "#f0fcff");
    for (let y = TOP + 9; y < BOT - 6; y++) {
      const x = Math.round(82 - half(y)) + 4;
      box(x, y, 3, 1, "#e8fff8"); if (y < 92) dot(x + 5, y, "#a8f4cc");
      if (y > 70) dot(Math.round(82 + half(y)) - 4, y, "#c8ffe4");
    }
    for (let i = 0; i < 12; i++) {
      const y = 62 + hash(i, 85) * 64, x = 82 + (hash(i, 86) - 0.5) * half(y) * 1.7;
      box(x, y, 2, 3, "#d8fff0"); dot(x, y + 3, "#0a7c58"); dot(x, y, "#ffffff");
    }
    // ミントの葉
    const sway = Math.sin(t * TAU) * 0.08;
    for (const l of [[45, 34, -2.55, 15], [60, 31, -1.75, 11], [46, 42, 2.85, 11]]) {
      const a = l[2] + sway, cx = l[0] + Math.cos(a) * l[3] * 0.4, cy = l[1] + Math.sin(a) * l[3] * 0.4;
      part(() => {
        ell(cx, cy, l[3], l[3] * 0.52, leaf, a);
        for (let k = -3; k <= 3; k++) ell(cx + Math.cos(a) * k * l[3] * 0.24 - Math.sin(a) * l[3] * 0.44 * (1 - Math.abs(k) / 5), cy + Math.sin(a) * k * l[3] * 0.24 + Math.cos(a) * l[3] * 0.44 * (1 - Math.abs(k) / 5), 2, 2, leaf);
      }, "#08280c");
      line(cx - Math.cos(a) * l[3] * 0.8, cy - Math.sin(a) * l[3] * 0.8, cx + Math.cos(a) * l[3] * 0.75, cy + Math.sin(a) * l[3] * 0.75, "#c4f884");
      for (const k of [-0.3, 0.15]) {
        const x = cx + Math.cos(a) * l[3] * k, y = cy + Math.sin(a) * l[3] * k;
        for (const s of [-1, 1]) line(x, y, x + Math.cos(a + s * 0.8) * l[3] * 0.4, y + Math.sin(a + s * 0.8) * l[3] * 0.4, "#9ce468");
      }
    }
    glint(54, 46, 6 * pulse(t, 0.1, 0.3), "#e0fff0");
    glint(110, 37, 4 * pulse(t, 0.55, 0.25));
    glint(64, 118, 4 * pulse(t, 0.75, 0.2), "#e0fff0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    g = screen;
    render(f / 48, f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return french_diabolo_menthe_hi;
},
function(){
const wooden_castanet_frog_hi = (() => {
  // 指で挟むと口が鳴る緑の木製カエル　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const scratch = new Uint32Array(N * N);
  const colors = {};
  let g = screen;
  function parts(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = colors[h];
    if (v === undefined) { const p = parts(h); v = colors[h] = pack(p[0], p[1], p[2]); }
    return v;
  }
  // 暗い順の色並びから中間色を足した階調を作る
  function ramp(list) {
    const src = list.split(" ").map(h => parts("#" + h));
    const out = [];
    for (let i = 0; i < src.length - 1; i++) {
      for (let s = 0; s < 2; s++) {
        const a = src[i], b = src[i + 1], k = s / 2;
        out.push(pack(Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), Math.round(a[2] + (b[2] - a[2]) * k)));
      }
    }
    const e = src[src.length - 1];
    out.push(pack(e[0], e[1], e[2]));
    return out;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function mat(list, tex, spec) { return { r: ramp(list), tex: tex || null, spec: spec || 0 }; }
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length;
    let i = Math.floor(t * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m.r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c; }
  function box(x, y, w, h, c) {
    c = rgb(c); x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(N - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(N - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) g[y * N + x] = c; }
  }
  // 光源は左上手前
  function light(nx, ny, nz, m) {
    let t = 0.3 + 0.68 * (-0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (m.spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
    if (nz < 0.45 && ny > 0.35) t += 0.09;
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    bias = bias || 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof m === "string") return rgb(m);
      return shade(m, light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m) + bias, x, y);
    });
  }
  // 多角形。tは明るさの数値か関数、mを省くとtが色を返す
  function poly(p, m, t) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const ya = Math.max(1, Math.ceil(lo)), yb = Math.min(N - 2, Math.floor(hi));
    for (let y = ya; y <= yb; y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          let c;
          if (typeof m === "string") c = rgb(m);
          else if (!m) c = rgb(t(x, y));
          else c = shade(m, typeof t === "function" ? t(x, y) : t, x, y);
          if (c) g[y * N + x] = c;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    c = rgb(c); w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, step) {
    step = step || 8;
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < step; j++) {
        const t = j / step, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function layer(fn) {
    const d = new Uint32Array(N * N), prev = g;
    g = d; fn(); g = prev;
    const L = { d, x0: N, y0: N, x1: 0, y1: 0 };
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (d[y * N + x]) {
      if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
    }
    return L;
  }
  // レイヤーを重ねる。edgeを渡すと外周に1画素の輪郭を付ける
  function blit(L, dx, dy, edge) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const d = L.d;
    if (edge) {
      const e = rgb(edge);
      for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
        const i = y * N + x;
        if (!d[i]) continue;
        const X = x + dx, Y = y + dy;
        if (!d[i - 1]) put(X - 1, Y, e);
        if (!d[i + 1]) put(X + 1, Y, e);
        if (!d[i - N]) put(X, Y - 1, e);
        if (!d[i + N]) put(X, Y + 1, e);
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const c = d[y * N + x];
      if (c) put(x + dx, y + dy, c);
    }
  }
  // 十字のきらめき
  function glint(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    c = rgb(c || "#fff6c8");
    const w = rgb("#ffffff");
    for (let i = 1; i <= r; i++) { put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c); }
    put(x, y, w);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x - 1, y, w); put(x + 1, y, w); put(x, y - 1, w); put(x, y + 1, w); }
  }
  function pulse(t, at, span) { let d = ((t - at) % 1 + 1) % 1; return d < span ? Math.sin(d / span * Math.PI) : 0; }

  const E = "#163018";
  const paint = mat("0c4424 14682c 26942c 4cbc2c 84dc34 c4f460 eeffa8", (x, y) => {
    const w = y * 0.42 + noise(x * 0.035, y * 0.09) * 8;
    return (Math.abs((w % 2 + 2) % 2 - 1) < 0.17 ? -0.09 : 0) + (noise(x * 0.3, y * 1.2) - 0.5) * 0.06;
  }, 1.4);
  const belly = mat("a87808 d8a810 f4d02c ffec6c fffcb8", (x, y) => (noise(x * 0.05, y * 0.8) - 0.5) * 0.12, 1);
  const mouth = mat("3c0418 6c0c20 a41828 d43438", null, 0.4);
  const tongue = mat("a0284c d44868 f4788c ffacb0", null, 1);

  function part(fn, edge) { blit(layer(fn), 0, 0, edge || E); }

  const upper = layer(() => {
    part(() => { ell(52, 42, 22, 21, paint); ell(112, 42, 22, 21, paint); });
    part(() => {
      const p = spline([[18, 78], [22, 60], [40, 47], [62, 46], [82, 50], [102, 46], [124, 47], [142, 60], [146, 78], [120, 86], [82, 90], [44, 86], [18, 78]], 10);
      poly(p, paint, (x, y) => {
        const u = (x - 82) / 64, v = (y - 68) / 24, nz = Math.sqrt(Math.max(0, 1 - u * u * 0.9 - v * v * 0.55));
        return 0.26 + 0.6 * (-0.3 * u - 0.45 * v + 0.66 * nz) + (y > 81 ? -0.12 : 0);
      });
    });
    for (const x of [52, 112]) {
      part(() => ell(x, 40, 14.5, 15, mat("9c9cb4 d0d4e0 f4f6fc ffffff")), "#14502c");
      ell(x + 1, 42, 8.6, 9.6, "#1c0c18");
      ell(x + 1, 45, 6, 5, "#4c2c20");
      ell(x + 1, 41, 5.4, 6, "#0c0410");
      ell(x - 3, 37, 3.6, 3.6, "#ffffff");
      box(x + 3, 46, 3, 3, "#ffffff");
    }
    for (const x of [73, 89]) ell(x, 58, 2.4, 2, "#14502c");
    for (const x of [33, 131]) { ell(x, 71, 9, 5.4, "#f4788c"); for (let i = -1; i <= 1; i++) line(x + i * 4 - 1, 73, x + i * 4 + 1, 69, "#ffc0b8"); }
    path(spline([[20, 79], [44, 87], [82, 91], [120, 87], [144, 79]], 10), "#c4f460", 2);
  });

  const lower = layer(() => {
    part(() => {
      const p = spline([[20, 104], [40, 99], [82, 96], [124, 99], [144, 104], [138, 126], [118, 143], [82, 149], [46, 143], [26, 126], [20, 104]], 10);
      poly(p, paint, (x, y) => {
        const u = (x - 82) / 64, v = (y - 104) / 46, nz = Math.sqrt(Math.max(0, 1 - u * u * 0.8 - v * v * 0.8));
        return 0.24 + 0.62 * (-0.34 * u - 0.3 * v + 0.66 * nz);
      });
    });
    part(() => ell(82, 127, 36, 17, belly), "#5c6008");
    for (const s of [-1, 1]) {
      const x = 82 + s * 48;
      part(() => { ell(x, 131, 11, 9, paint, s * 0.5, -0.04); for (let i = -1; i <= 1; i++) ell(x + i * 6 - s * 1, 140 - Math.abs(i) * 2, 3.6, 3.6, paint, 0, 0.1); });
    }
    path(spline([[21, 104], [40, 100], [82, 97], [124, 100], [143, 104]], 10), "#c4f460", 2);
  });

  function render(t, f) {
    const k = f % 24;
    let open = k < 4 ? 0.03 : k < 9 ? (k - 3) / 6 : k < 17 ? 1 : k < 20 ? 1 - (k - 16) * 0.32 : 0.03;
    open = Math.max(0.03, open);
    const up = Math.round(9 - open * 19), down = -Math.round((1 - open) * 7);
    // 口の内側
    const top = 78 + up, bot = 104 + down;
    if (open > 0.06) {
      part(() => {
        poly([[22, top], [60, top + 9], [104, top + 9], [142, top], [142, bot + 2], [104, bot - 4], [60, bot - 4], [22, bot + 2]], mouth, (x, y) => 0.22 + (y - top) / (bot - top + 1) * 0.55 - Math.abs(x - 82) / 260);
        const r = Math.min(10, (bot - top) * 0.36);
        if (r > 1) { ell(82, bot - 8, 28, r, tongue); line(82, bot - 8 - r * 0.6, 82, bot - 7, "#a0284c"); }
      }, "#2c0410");
    }
    blit(lower, 0, down);
    blit(upper, 0, up);
    if (k >= 20 || k < 5) {
      const q = (k + 4) % 24, len = 7 - q * 0.5;
      for (const s of [-1, 1]) for (const d of [[-0.55, 0], [0, 1], [0.55, 0]]) {
        const r = 58 + q * 0.8 + d[1] * 2, a = (s < 0 ? Math.PI : 0) + d[0];
        const x = 82 + Math.cos(a) * r, y = 94 + Math.sin(a) * r * 0.8;
        line(x, y, x + Math.cos(a) * len, y + Math.sin(a) * len, "#e8780c", 3);
        line(x, y, x + Math.cos(a) * (len - 2), y + Math.sin(a) * (len - 2), "#ffe060", 1);
      }
    }
    glint(40, 56 + up, 5 * pulse(t, 0.3, 0.2));
    glint(122, 119 + down, 4 * pulse(t, 0.75, 0.2));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    g = screen;
    render(f / 48, f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wooden_castanet_frog_hi;
},
function(){
const silver_filigree_butterfly_hi = (() => {
  // 細い銀線を透かし編みにした蝶飾り　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const scratch = new Uint32Array(N * N);
  const colors = {};
  let g = screen;
  function parts(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = colors[h];
    if (v === undefined) { const p = parts(h); v = colors[h] = pack(p[0], p[1], p[2]); }
    return v;
  }
  // 暗い順の色並びから中間色を足した階調を作る
  function ramp(list) {
    const src = list.split(" ").map(h => parts("#" + h));
    const out = [];
    for (let i = 0; i < src.length - 1; i++) {
      for (let s = 0; s < 2; s++) {
        const a = src[i], b = src[i + 1], k = s / 2;
        out.push(pack(Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), Math.round(a[2] + (b[2] - a[2]) * k)));
      }
    }
    const e = src[src.length - 1];
    out.push(pack(e[0], e[1], e[2]));
    return out;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function mat(list, tex, spec) { return { r: ramp(list), tex: tex || null, spec: spec || 0 }; }
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length;
    let i = Math.floor(t * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m.r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c; }
  function box(x, y, w, h, c) {
    c = rgb(c); x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(N - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(N - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) g[y * N + x] = c; }
  }
  // 光源は左上手前
  function light(nx, ny, nz, m) {
    let t = 0.3 + 0.68 * (-0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (m.spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
    if (nz < 0.45 && ny > 0.35) t += 0.09;
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    bias = bias || 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof m === "string") return rgb(m);
      return shade(m, light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m) + bias, x, y);
    });
  }
  // 多角形。tは明るさの数値か関数、mを省くとtが色を返す
  function poly(p, m, t) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const ya = Math.max(1, Math.ceil(lo)), yb = Math.min(N - 2, Math.floor(hi));
    for (let y = ya; y <= yb; y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          let c;
          if (typeof m === "string") c = rgb(m);
          else if (!m) c = rgb(t(x, y));
          else c = shade(m, typeof t === "function" ? t(x, y) : t, x, y);
          if (c) g[y * N + x] = c;
        }
      }
    }
  }
  function spline(p, step) {
    step = step || 8;
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < step; j++) {
        const t = j / step, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 曲線に沿う管。pick(長さ位置, 横位置, 明るさ)で模様の材質を選べる
  function tube(p, rad, m, pick) {
    const lens = [0];
    for (let i = 1; i < p.length; i++) lens.push(lens[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const total = lens[lens.length - 1] || 1;
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], dx = p[i][0] - x0, dy = p[i][1] - y0, L = dx * dx + dy * dy || 1;
      const r0 = rad(lens[i - 1] / total), r1 = rad(lens[i] / total), R = Math.max(r0, r1), len = Math.sqrt(L);
      scan(Math.min(x0, x0 + dx) - R, Math.min(y0, y0 + dy) - R, Math.max(x0, x0 + dx) + R, Math.max(y0, y0 + dy) + R, (x, y) => {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) return 0;
        const tt = light(ex / w, ey / w, Math.sqrt(1 - d), m);
        if (pick) {
          const side = (dx * (y - y0) - dy * (x - x0)) / (len * w);
          const alt = pick(lens[i - 1] + s * len, side, tt, x, y);
          if (alt) return alt;
        }
        return shade(m, tt, x, y);
      });
    }
  }
  function layer(fn) {
    const d = new Uint32Array(N * N), prev = g;
    g = d; fn(); g = prev;
    const L = { d, x0: N, y0: N, x1: 0, y1: 0 };
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (d[y * N + x]) {
      if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
    }
    return L;
  }
  // レイヤーを重ねる。edgeを渡すと外周に1画素の輪郭を付ける
  function blit(L, dx, dy, edge) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const d = L.d;
    if (edge) {
      const e = rgb(edge);
      for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
        const i = y * N + x;
        if (!d[i]) continue;
        const X = x + dx, Y = y + dy;
        if (!d[i - 1]) put(X - 1, Y, e);
        if (!d[i + 1]) put(X + 1, Y, e);
        if (!d[i - N]) put(X, Y - 1, e);
        if (!d[i + N]) put(X, Y + 1, e);
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const c = d[y * N + x];
      if (c) put(x + dx, y + dy, c);
    }
  }
  // 逆写像で変形して重ねる。inv(x,y)は元座標[x,y]を返す
  function warp(L, inv, edge, pad) {
    pad = pad === undefined ? 10 : pad;
    scratch.fill(0);
    const W = { d: scratch, x0: Math.max(1, L.x0 - pad), y0: Math.max(1, L.y0 - pad), x1: Math.min(N - 2, L.x1 + pad), y1: Math.min(N - 2, L.y1 + pad) };
    for (let y = W.y0; y <= W.y1; y++) for (let x = W.x0; x <= W.x1; x++) {
      const p = inv(x, y);
      const sx = Math.round(p[0]), sy = Math.round(p[1]);
      if (sx > 0 && sy > 0 && sx < N - 1 && sy < N - 1) scratch[y * N + x] = L.d[sy * N + sx];
    }
    blit(W, 0, 0, edge);
  }
  // 十字のきらめき
  function glint(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    c = rgb(c || "#fff6c8");
    const w = rgb("#ffffff");
    for (let i = 1; i <= r; i++) { put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c); }
    put(x, y, w);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x - 1, y, w); put(x + 1, y, w); put(x, y - 1, w); put(x, y + 1, w); }
  }
  function pulse(t, at, span) { let d = ((t - at) % 1 + 1) % 1; return d < span ? Math.sin(d / span * Math.PI) : 0; }

  const E = "#1c2040";
  const silver = mat("464c70 6c7498 9ca6c4 ccd6e8 f0f6ff ffffff", (x, y) => (hash(x, y) - 0.5) * 0.2, 1.5);
  const gem = mat("08206c 0c3cac 1868e0 38a4f8 8cdcff e8fcff", null, 1.6);

  function mirror(p) { return p.map(q => [164 - q[0], q[1]]); }
  function wire(p, r) { tube(p, () => r, silver); }
  function beads(p, step, r) { for (let i = 0; i < p.length; i += step) ell(p[i][0], p[i][1], r, r, silver, 0, 0.1); }
  // 渦巻きの細線
  function curl(x, y, r, start, dir) {
    const p = [];
    for (let i = 0; i <= 40; i++) { const u = i / 40, a = start + dir * u * TAU * 1.55, rr = r * (1 - u * 0.72); p.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
    wire(p, 1.25);
    ell(p[40][0], p[40][1], 1.8, 1.8, silver, 0, 0.14);
  }

  const upperRim = spline([[77, 72], [66, 48], [46, 28], [24, 20], [14, 30], [17, 50], [28, 68], [48, 80], [76, 81]], 12);
  const lowerRim = spline([[77, 89], [52, 87], [32, 96], [26, 114], [33, 132], [46, 140], [60, 132], [72, 112], [79, 97]], 12);

  const wings = layer(() => {
    for (const flip of [false, true]) {
      const F = p => flip ? mirror(p) : p, X = x => flip ? 164 - x : x, d = flip ? -1 : 1;
      const L = layer(() => {
        for (const rim of [upperRim, lowerRim]) wire(F(rim), 3.1);
        for (const v of [[[76, 75], [54, 62], [36, 44], [22, 28]], [[76, 78], [54, 72], [34, 60], [18, 46]], [[75, 73], [62, 50], [46, 30]], [[76, 91], [56, 104], [40, 120], [34, 131]], [[77, 95], [66, 114], [50, 137]]]) wire(spline(F(v), 10), 1.5);
        for (const c of [[31, 34, 9, 0, 1], [47, 40, 8, 2.4, -1], [62, 62, 7.5, 1, 1], [28, 51, 8, 4, -1], [45, 58, 7, 0.5, 1], [55, 73, 6, 3, -1], [38, 27, 5, 1, -1], [63, 49, 4.5, 3, 1], [42, 99, 9, 0.8, 1], [36, 116, 7.5, 3.6, -1], [59, 96, 7, 2, -1], [56, 119, 7.5, 5, 1], [43, 131, 5.5, 2, -1], [68, 103, 5, 4, 1]]) curl(X(c[0]), c[1], c[2], flip ? Math.PI - c[3] : c[3], c[4] * d);
        beads(F(upperRim), 11, 2.3);
        beads(F(lowerRim), 11, 2.2);
        for (const s of [[47, 49, 4.6], [47, 110, 4]]) {
          ell(X(s[0]), s[1], s[2] + 1.8, s[2] + 1.8, silver);
          ell(X(s[0]), s[1], s[2], s[2], gem);
          box(X(s[0]) - 2, s[1] - 2, 2, 2, "#e8fcff");
        }
      });
      blit(L, 0, 0, E);
    }
  });

  const body = layer(() => {
    const part = fn => blit(layer(fn), 0, 0, E);
    part(() => {
      for (const s of [-1, 1]) {
        const p = spline([[82 + s * 3, 58], [82 + s * 9, 40], [82 + s * 17, 28], [82 + s * 24, 26]], 10);
        wire(p, 1.3);
        ell(82 + s * 25, 26, 3.4, 3.4, silver);
      }
    });
    part(() => { for (let i = 5; i >= 0; i--) ell(82, 98 + i * 6.4, 6.6 - i * 0.75, 4.8, silver); });
    part(() => ell(82, 62, 7, 6.6, silver));
    for (const x of [78, 86]) ell(x, 61, 2.2, 2.2, "#0c3cac");
    part(() => ell(82, 82, 12.5, 18, silver));
    for (let i = 0; i < 16; i++) { const a = i * TAU / 16; ell(82 + Math.cos(a) * 11, 82 + Math.sin(a) * 16, 1.7, 1.7, silver, 0, 0.18); }
    ell(82, 82, 9, 14, "#0c1c54");
    ell(82, 82, 8, 13, gem);
  });

  function render(t, f) {
    // 翅の細かな震え
    const sq = 1 - 0.07 * Math.pow(Math.sin(t * TAU), 2) - (f % 4 < 2 && f % 24 < 12 ? 0.018 : 0);
    const lift = Math.sin(t * TAU) * 2.2;
    warp(wings, (x, y) => {
      const sx = 82 + (x - 82) / sq;
      return [sx, y + lift * Math.min(1, Math.abs(x - 82) / 62)];
    }, null, 4);
    blit(body);
    // 宝石のきらめき
    const a = t * TAU;
    poly([[82, 70], [86, 80], [82, 82], [77, 79]], gem, 0.72 + Math.sin(a * 2) * 0.22);
    poly([[82, 82], [89, 84], [84, 92], [81, 90]], gem, 0.5 + Math.sin(a * 2 + 2) * 0.24);
    ell(79, 76, 2.6, 3.4, "#ffffff", 0.6);
    box(85, 89, 2, 2, "#c8f0ff");
    glint(79, 76, 10 * pulse(t, 0.2, 0.35), "#b8ecff");
    for (const p of [[24, 24, 0.0], [140, 22, 0.5], [36, 128, 0.7], [128, 124, 0.35], [47, 49, 0.55], [117, 49, 0.85], [66, 66, 0.15]]) glint(p[0], p[1], 5 * pulse(t, p[2], 0.2), "#d8f0ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    g = screen;
    render(f / 48, f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return silver_filigree_butterfly_hi;
},
function(){
const raw_terracotta_grog_bowl_hi = (() => {
  // 陶土に混ぜる橙の細粒シャモット鉢　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const scratch = new Uint32Array(N * N);
  const colors = {};
  let g = screen;
  function parts(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = colors[h];
    if (v === undefined) { const p = parts(h); v = colors[h] = pack(p[0], p[1], p[2]); }
    return v;
  }
  // 暗い順の色並びから中間色を足した階調を作る
  function ramp(list) {
    const src = list.split(" ").map(h => parts("#" + h));
    const out = [];
    for (let i = 0; i < src.length - 1; i++) {
      for (let s = 0; s < 2; s++) {
        const a = src[i], b = src[i + 1], k = s / 2;
        out.push(pack(Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), Math.round(a[2] + (b[2] - a[2]) * k)));
      }
    }
    const e = src[src.length - 1];
    out.push(pack(e[0], e[1], e[2]));
    return out;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function mat(list, tex, spec) { return { r: ramp(list), tex: tex || null, spec: spec || 0 }; }
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length;
    let i = Math.floor(t * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m.r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c; }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), rgb(c)); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(N - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(N - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) g[y * N + x] = c; }
  }
  // 光源は左上手前
  function light(nx, ny, nz, m) {
    let t = 0.3 + 0.68 * (-0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (m.spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
    if (nz < 0.45 && ny > 0.35) t += 0.09;
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    bias = bias || 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof m === "string") return rgb(m);
      return shade(m, light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m) + bias, x, y);
    });
  }
  // 多角形。tは明るさの数値か関数、mを省くとtが色を返す
  function poly(p, m, t) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const ya = Math.max(1, Math.ceil(lo)), yb = Math.min(N - 2, Math.floor(hi));
    for (let y = ya; y <= yb; y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          let c;
          if (typeof m === "string") c = rgb(m);
          else if (!m) c = rgb(t(x, y));
          else c = shade(m, typeof t === "function" ? t(x, y) : t, x, y);
          if (c) g[y * N + x] = c;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    c = rgb(c); w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, step) {
    step = step || 8;
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < step; j++) {
        const t = j / step, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function layer(fn) {
    const d = new Uint32Array(N * N), prev = g;
    g = d; fn(); g = prev;
    const L = { d, x0: N, y0: N, x1: 0, y1: 0 };
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (d[y * N + x]) {
      if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
    }
    return L;
  }
  // レイヤーを重ねる。edgeを渡すと外周に1画素の輪郭を付ける
  function blit(L, dx, dy, edge) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const d = L.d;
    if (edge) {
      const e = rgb(edge);
      for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
        const i = y * N + x;
        if (!d[i]) continue;
        const X = x + dx, Y = y + dy;
        if (!d[i - 1]) put(X - 1, Y, e);
        if (!d[i + 1]) put(X + 1, Y, e);
        if (!d[i - N]) put(X, Y - 1, e);
        if (!d[i + N]) put(X, Y + 1, e);
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const c = d[y * N + x];
      if (c) put(x + dx, y + dy, c);
    }
  }
  // 十字のきらめき
  function glint(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    c = rgb(c || "#fff6c8");
    const w = rgb("#ffffff");
    for (let i = 1; i <= r; i++) { put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c); }
    put(x, y, w);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x - 1, y, w); put(x + 1, y, w); put(x, y - 1, w); put(x, y + 1, w); }
  }
  function pulse(t, at, span) { let d = ((t - at) % 1 + 1) % 1; return d < span ? Math.sin(d / span * Math.PI) : 0; }

  const E = "#46180c";
  const clay = mat("6c3420 94502c b8703c d49058 e8b47c f8d8a8", (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.12 + (hash(x, y) > 0.95 ? -0.2 : 0));
  const grog = mat("6c1c04 9c3008 cc480c ec6c14 fc9428 ffbc54 ffe498", null, 1);
  const stick = mat("7c4418 a8682c d49448 f0bc70 fce0a4", (x, y) => (noise(x * 0.1, y * 0.9) - 0.5) * 0.3, 0.6);

  // 角ばった粒（左上の面が明るく右下が影）
  function grain(x, y, r, v, seed) {
    const p = [];
    for (let k = 0; k < 5; k++) { const a = k * TAU / 5 + hash(seed, 1) * 3, rr = r * (0.8 + hash(seed, k + 2) * 0.5); p.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
    poly(p.map(q => [q[0] + 1, q[1] + 1.4]), grog, v - 0.34);
    poly(p, grog, (px, py) => v + (px - x + py - y < -r * 0.4 ? 0.2 : px - x + py - y > r * 0.6 ? -0.16 : 0));
    dot(x - r * 0.4, y - r * 0.5, grog.r[Math.min(grog.r.length - 1, Math.round((v + 0.36) * (grog.r.length - 1)))]);
  }

  const top = spline([[24, 92], [36, 76], [52, 60], [68, 40], [80, 31], [90, 34], [104, 52], [120, 70], [134, 82], [142, 92]], 10);
  function topY(x) {
    for (let i = 1; i < top.length; i++) if (top[i][0] >= x) {
      const a = top[i - 1], b = top[i];
      return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0] || 1);
    }
    return 92;
  }

  const bowl = layer(() => {
    const part = fn => blit(layer(fn), 0, 0, E);
    part(() => ell(82, 92, 67, 19, clay, 0, 0.08));
    ell(82, 92, 61, 15, "#6c3420");
    ell(82, 94, 59, 13, clay, 0, -0.24);
  });

  const heap = layer(() => {
    const base = top.concat([[142, 92], [120, 102], [82, 106], [44, 102], [24, 92]]);
    poly(base, grog, (x, y) => 0.6 - (x - 70) / 190 - (y - 60) / 260 + (noise(x * 0.25, y * 0.25) - 0.5) * 0.3);
    for (let y = 34; y < 104; y += 4) for (let x = 26; x < 142; x += 4) {
      const i = x * 131 + y, gx = x + (hash(i, 7) - 0.5) * 4 + (y % 8 ? 2 : 0), gy = y + (hash(i, 8) - 0.5) * 3;
      if (gy < topY(gx) + 1 || gy > 104 - Math.pow((gx - 82) / 60, 2) * 12) continue;
      const u = (gx - 74) / 62, v = (gy - topY(gx)) / 70;
      grain(gx, gy, 2.2 + hash(i, 9) * 1.5, 0.64 - u * 0.24 - v * 0.14 + (hash(i, 10) - 0.5) * 0.36, i);
    }
    for (let i = 0; i < 22; i++) { const x = 32 + i * 5 + hash(i, 15) * 3; if (x < 140) grain(x, topY(x) + hash(i, 16) * 2, 1.8 + hash(i, 17) * 1.4, 0.82 - (x - 82) / 220, i + 900); }
  });

  const front = layer(() => {
    const part = fn => blit(layer(fn), 0, 0, E);
    part(() => {
      const p = spline([[15, 92], [22, 118], [40, 136], [62, 143], [102, 143], [124, 136], [142, 118], [149, 92]], 10);
      const lip = [];
      for (let i = 0; i <= 24; i++) { const a = i * Math.PI / 24; lip.push([82 + Math.cos(a) * 62, 92 + Math.sin(a) * 16]); }
      poly(p.concat(lip), clay, (x, y) => {
        const u = (x - 82) / 68;
        return 0.62 - u * 0.24 - u * u * 0.18 - Math.max(0, y - 126) / 80 + (Math.abs(u + 0.45) < 0.1 ? 0.1 : 0) + ((y - u * u * -14) % 9 < 1.4 ? -0.07 : 0);
      });
      part(() => poly([[58, 142], [106, 142], [102, 150], [62, 150]], clay, (x, y) => 0.46 - (x - 58) / 160));
    });
    for (let i = 0; i <= 40; i++) {
      const a = i * Math.PI / 40;
      ell(82 + Math.cos(a) * 64.5, 92 + Math.sin(a) * 17.4, 2.6, 2.6, clay, 0, 0.14);
    }
    path(spline([[25, 116], [50, 126], [82, 129], [114, 126], [139, 116]], 10), "#8c4828", 2);
    for (let i = 0; i < 9; i++) { const x = 34 + i * 12, y = 121 + Math.sin(i / 8 * Math.PI) * 6; line(x, y - 3, x + 5, y + 1, "#f8d8a8"); line(x + 5, y + 1, x + 10, y - 3, "#f8d8a8"); }
    // こぼれた粒
    for (const g2 of [[20, 137, 3.4], [29, 144, 4], [41, 149, 2.6], [128, 146, 3.6], [141, 140, 3], [117, 151, 2.4], [15, 147, 2]]) part(() => grain(g2[0], g2[1], g2[2], 0.62, g2[0]));
  });

  const glints = [[76, 40], [56, 66], [96, 56], [70, 80], [110, 76], [44, 86], [88, 68], [124, 86], [64, 52], [100, 94]];

  function render(t) {
    blit(bowl);
    blit(heap, 0, 0, E);
    // 斜面を転がり落ちる粒
    for (let i = 0; i < 7; i++) {
      const u = (t * 2 + i / 7) % 1, s = i % 2 ? 1 : -1;
      const x = 82 + s * (2 + u * (26 + (i % 3) * 12)), y = topY(x) - 1 - Math.abs(Math.sin(u * Math.PI * 3)) * 5 * (1 - u);
      ell(x, y, 3.1, 2.9, "#6c1c04");
      ell(x, y, 2.1, 1.9, grog, 0, 0.18);
    }
    blit(front);
    // 温かい光の帯
    const band = -20 + t * 220;
    for (let y = 32; y < 104; y++) for (let x = 26; x < 140; x++) {
      const k = x + (y - 32) * 0.6 - band;
      if (k > -6 && k < 6 && heap.d[y * N + x] && (x + y) % 2 === 0 && y < 92) put(x, y, shade(grog, Math.abs(k) < 2 ? 0.98 : 0.82, x, y));
    }
    glints.forEach((p, i) => glint(p[0], p[1], 5.4 * pulse(t, i * 0.37, 0.2), "#ffe090"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    g = screen;
    render(f / 48, f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return raw_terracotta_grog_bowl_hi;
},
function(){
const baroque_theorbo_lute_hi = (() => {
  // 長い二重糸倉を持つバロック弦楽器　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const scratch = new Uint32Array(N * N);
  const colors = {};
  let g = screen;
  function parts(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = colors[h];
    if (v === undefined) { const p = parts(h); v = colors[h] = pack(p[0], p[1], p[2]); }
    return v;
  }
  // 暗い順の色並びから中間色を足した階調を作る
  function ramp(list) {
    const src = list.split(" ").map(h => parts("#" + h));
    const out = [];
    for (let i = 0; i < src.length - 1; i++) {
      for (let s = 0; s < 2; s++) {
        const a = src[i], b = src[i + 1], k = s / 2;
        out.push(pack(Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), Math.round(a[2] + (b[2] - a[2]) * k)));
      }
    }
    const e = src[src.length - 1];
    out.push(pack(e[0], e[1], e[2]));
    return out;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function mat(list, tex, spec) { return { r: ramp(list), tex: tex || null, spec: spec || 0 }; }
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length;
    let i = Math.floor(t * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m.r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c; }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), rgb(c)); }
  function box(x, y, w, h, c) {
    c = rgb(c); x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(N - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(N - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) g[y * N + x] = c; }
  }
  // 光源は左上手前
  function light(nx, ny, nz, m) {
    let t = 0.3 + 0.68 * (-0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (m.spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
    if (nz < 0.45 && ny > 0.35) t += 0.09;
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    bias = bias || 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof m === "string") return rgb(m);
      return shade(m, light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m) + bias, x, y);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    bias = bias || 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (typeof m === "string") return rgb(m);
      return shade(m, light(ex / w, ey / w, Math.sqrt(1 - d), m) + bias, x, y);
    });
  }
  // 多角形。tは明るさの数値か関数、mを省くとtが色を返す
  function poly(p, m, t) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const ya = Math.max(1, Math.ceil(lo)), yb = Math.min(N - 2, Math.floor(hi));
    for (let y = ya; y <= yb; y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          let c;
          if (typeof m === "string") c = rgb(m);
          else if (!m) c = rgb(t(x, y));
          else c = shade(m, typeof t === "function" ? t(x, y) : t, x, y);
          if (c) g[y * N + x] = c;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    c = rgb(c); w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, step) {
    step = step || 8;
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < step; j++) {
        const t = j / step, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function layer(fn) {
    const d = new Uint32Array(N * N), prev = g;
    g = d; fn(); g = prev;
    const L = { d, x0: N, y0: N, x1: 0, y1: 0 };
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (d[y * N + x]) {
      if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
    }
    return L;
  }
  // レイヤーを重ねる。edgeを渡すと外周に1画素の輪郭を付ける
  function blit(L, dx, dy, edge) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const d = L.d;
    if (edge) {
      const e = rgb(edge);
      for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
        const i = y * N + x;
        if (!d[i]) continue;
        const X = x + dx, Y = y + dy;
        if (!d[i - 1]) put(X - 1, Y, e);
        if (!d[i + 1]) put(X + 1, Y, e);
        if (!d[i - N]) put(X, Y - 1, e);
        if (!d[i + N]) put(X, Y + 1, e);
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const c = d[y * N + x];
      if (c) put(x + dx, y + dy, c);
    }
  }
  // 十字のきらめき
  function glint(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    c = rgb(c || "#fff6c8");
    const w = rgb("#ffffff");
    for (let i = 1; i <= r; i++) { put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c); }
    put(x, y, w);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x - 1, y, w); put(x + 1, y, w); put(x, y - 1, w); put(x, y + 1, w); }
  }
  function pulse(t, at, span) { let d = ((t - at) % 1 + 1) % 1; return d < span ? Math.sin(d / span * Math.PI) : 0; }

  const E = "#2a100c";
  const top = mat("9c5c1c c48430 e4a848 f8c868 ffe094 fff0c0", (x, y) => {
    const a = (x - y) * 0.71, b = (x + y) * 0.71;
    return (((b % 4) + 4) % 4 < 1 ? -0.07 : 0.01) + (noise(a * 0.06, b * 0.7) - 0.5) * 0.14;
  });
  const rib = mat("3c140c 642414 8c3c1c b45c28 d88440 f8b468", (x, y) => (noise((x - y) * 0.06, (x + y) * 0.6) - 0.5) * 0.2, 1.2);
  const pale = mat("8c5824 b47c38 d8a454 f4cc80 ffe8b0", null, 1);
  const ebony = mat("0c0608 1c0e10 321a18 503028 7c5040", (x, y) => (noise((x + y) * 0.5, (x - y) * 0.04) - 0.5) * 0.22, 1.2);
  const ivory = mat("9c8c74 ccbc9c f0e4c8 fffcf0", null, 1);

  function part(fn, edge) { blit(layer(fn), 0, 0, edge || E); }
  const U = [0.6, -0.8], V = [0.8, 0.6];
  // 楽器の軸に沿った座標（s=長さ方向 w=横方向）
  function at(s, w) { return [50 + U[0] * s + V[0] * w, 114 + U[1] * s + V[1] * w]; }

  const lute = layer(() => {
    // 丸胴の側面の縞
    part(() => {
      const p = spline([at(48, -5), at(30, -22), at(8, -33), at(-16, -30), at(-31, -14), at(-34, 4), at(-27, 24), at(-8, 34), at(14, 31), at(32, 19), at(48, 6)], 10);
      poly(p, rib, (x, y) => {
        const dx = x - 50, dy = y - 114, s = dx * U[0] + dy * U[1], w = dx * V[0] + dy * V[1];
        const q = w / Math.max(6, 36 - Math.max(0, s) * 0.62);
        const stripe = Math.floor((q + 2) * 5.5) % 2;
        return 0.56 - q * 0.22 - (s < -20 ? (-20 - s) / 60 : 0) + (stripe ? 0.2 : -0.12);
      });
    });
    // 表板
    part(() => {
      const p = spline([at(46, -4), at(30, -17), at(10, -28), at(-12, -26), at(-26, -12), at(-27, 6), at(-18, 21), at(0, 28), at(20, 23), at(34, 12), at(46, 5)], 10);
      poly(p, top, (x, y) => 0.68 - (x - 50) / 190 - (y - 114) / 260);
      path(p.concat([p[0]]), "#7c3c14", 2);
    });
    const r = at(8, 0);
    ell(r[0], r[1], 12, 12, "#7c3c14"); ell(r[0], r[1], 10, 10, pale); ell(r[0], r[1], 8, 8, "#2a100c");
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6; line(r[0], r[1], r[0] + Math.cos(a) * 8, r[1] + Math.sin(a) * 8, "#d8a454"); ell(r[0] + Math.cos(a + 0.5) * 4.6, r[1] + Math.sin(a + 0.5) * 4.6, 2.2, 2.2, "#b47c38"); ell(r[0] + Math.cos(a + 0.5) * 4.6, r[1] + Math.sin(a + 0.5) * 4.6, 1, 1, "#2a100c"); }
    ell(r[0], r[1], 2, 2, pale);
    // 長い棹と二段の糸倉
    part(() => {
      const a = at(36, 0), b = at(92, 0), c = at(118, -3);
      cap(a[0], a[1], b[0], b[1], 6.6, 5, ebony);
      cap(b[0], b[1], c[0], c[1], 3.6, 3, ebony);
      line(a[0] - 4, a[1] - 3, b[0] - 3, b[1] - 2, "#b47c38");
      line(a[0] + 4, a[1] + 3, b[0] + 3, b[1] + 2, "#b47c38");
      for (let s = 46; s < 84; s += 7) { const p = at(s, -6), q = at(s, 6); line(p[0], p[1], q[0], q[1], "#c8a878"); }
    });
    for (const box2 of [[80, 96, 6], [110, 126, 5]]) {
      for (let s = box2[0] + 3; s < box2[1]; s += 5.2) for (const side of [-1, 1]) {
        part(() => {
          const a = at(s, side * 3), b = at(s, side * (box2[2] + 7));
          cap(a[0], a[1], b[0], b[1], 1.3, 1.3, ivory);
          const c = at(s, side * (box2[2] + 9));
          ell(c[0], c[1], 3, 3, ebony, 0, 0.14);
        });
      }
      part(() => {
        const a = at(box2[0], box2[0] > 100 ? -3 : 0), b = at(box2[1], box2[0] > 100 ? -3 : 0);
        cap(a[0], a[1], b[0], b[1], box2[2], box2[2] - 0.6, ebony);
      });
      for (let s = box2[0] + 3; s < box2[1]; s += 5.2) { const p = at(s, box2[0] > 100 ? -3 : 0); ell(p[0], p[1], 1.4, 1.4, ivory); }
    }
    const tipEnd = at(129, -3);
    part(() => { ell(tipEnd[0], tipEnd[1], 5.4, 5.4, pale); ell(tipEnd[0], tipEnd[1], 2, 2, ebony); });
    part(() => { const a = at(-15, -11), b = at(-15, 12); cap(a[0], a[1], b[0], b[1], 2.6, 2.6, ebony); });
  });

  const nt = [
    ["..####", "..#..#", "..#..#", "..#..#", "###.##", "###.##"],
    ["...#..", "...##.", "...#.#", "...#..", "####..", "####..", ".##..."]
  ];
  function note(x, y, k, c) {
    const rows = nt[k], px = [];
    for (let j = 0; j < rows.length; j++) for (let i = 0; i < 6; i++) if (rows[j][i] === "#") px.push([Math.round(x) + i * 2, Math.round(y) + j * 2]);
    for (const p of px) box(p[0] - 1, p[1] - 1, 4, 4, "#24104c");
    for (const p of px) { box(p[0], p[1], 2, 2, c); dot(p[0], p[1], "#ffffff"); }
  }

  function strings(a, b, off, amp, ph, c) {
    let prev = null;
    for (let i = 0; i <= 24; i++) {
      const u = i / 24, s = a + (b - a) * u, w = off[0] + (off[1] - off[0]) * u + Math.sin(u * Math.PI) * amp * Math.sin(ph);
      const p = at(s, w);
      if (prev) line(prev[0], prev[1], p[0], p[1], c);
      prev = p;
    }
  }

  function render(t) {
    blit(lute);
    // 主弦
    for (let i = 0; i < 5; i++) strings(-15, 90, [-7 + i * 3.5, -3 + i * 1.5], 1.9 * (i % 2 ? 1 : 0.7), t * TAU * (4 + i % 3) + i * 1.9, i % 2 ? "#fff8d8" : "#e8c878");
    // 長い低音弦
    for (let i = 0; i < 4; i++) strings(-15, 122, [-13 + i * 2.6, -9 + i * 1.5], 2.6, t * TAU * (2 + i % 2) + i * 1.4, i % 2 ? "#d8e4f4" : "#f8ecc0");
    for (let i = 0; i < 3; i++) {
      const u = (t + i / 3) % 1;
      const x = 98 + i * 13 + Math.sin(u * TAU + i) * 5, y = 130 - u * 56 - i * 5;
      if (u > 0.06 && u < 0.94) note(x, y, i % 2, ["#8c6cf0", "#e86cb0", "#48a4e8"][i]);
    }
    const g1 = (t * 1.5) % 1.5;
    if (g1 < 1) { const p = at(-20 + g1 * 128, -5); glint(p[0], p[1], 5 * Math.sin(g1 * Math.PI)); }
    const s = at(-18, 18);
    glint(s[0], s[1], 4 * pulse(t, 0.7, 0.25));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    g = screen;
    render(f / 48, f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return baroque_theorbo_lute_hi;
},
function(){
const medical_goniometer_ruler_hi = (() => {
  // 関節の角度を測る透明角度計　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const scratch = new Uint32Array(N * N);
  const colors = {};
  let g = screen;
  function parts(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = colors[h];
    if (v === undefined) { const p = parts(h); v = colors[h] = pack(p[0], p[1], p[2]); }
    return v;
  }
  // 暗い順の色並びから中間色を足した階調を作る
  function ramp(list) {
    const src = list.split(" ").map(h => parts("#" + h));
    const out = [];
    for (let i = 0; i < src.length - 1; i++) {
      for (let s = 0; s < 2; s++) {
        const a = src[i], b = src[i + 1], k = s / 2;
        out.push(pack(Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), Math.round(a[2] + (b[2] - a[2]) * k)));
      }
    }
    const e = src[src.length - 1];
    out.push(pack(e[0], e[1], e[2]));
    return out;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function mat(list, tex, spec) { return { r: ramp(list), tex: tex || null, spec: spec || 0 }; }
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length;
    let i = Math.floor(t * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m.r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c; }
  function box(x, y, w, h, c) {
    c = rgb(c); x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(N - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(N - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) g[y * N + x] = c; }
  }
  // 光源は左上手前
  function light(nx, ny, nz, m) {
    let t = 0.3 + 0.68 * (-0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (m.spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
    if (nz < 0.45 && ny > 0.35) t += 0.09;
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    bias = bias || 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof m === "string") return rgb(m);
      return shade(m, light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m) + bias, x, y);
    });
  }
  // 多角形。tは明るさの数値か関数、mを省くとtが色を返す
  function poly(p, m, t) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const ya = Math.max(1, Math.ceil(lo)), yb = Math.min(N - 2, Math.floor(hi));
    for (let y = ya; y <= yb; y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          let c;
          if (typeof m === "string") c = rgb(m);
          else if (!m) c = rgb(t(x, y));
          else c = shade(m, typeof t === "function" ? t(x, y) : t, x, y);
          if (c) g[y * N + x] = c;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    c = rgb(c); w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  function layer(fn) {
    const d = new Uint32Array(N * N), prev = g;
    g = d; fn(); g = prev;
    const L = { d, x0: N, y0: N, x1: 0, y1: 0 };
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (d[y * N + x]) {
      if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
    }
    return L;
  }
  // レイヤーを重ねる。edgeを渡すと外周に1画素の輪郭を付ける
  function blit(L, dx, dy, edge) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const d = L.d;
    if (edge) {
      const e = rgb(edge);
      for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
        const i = y * N + x;
        if (!d[i]) continue;
        const X = x + dx, Y = y + dy;
        if (!d[i - 1]) put(X - 1, Y, e);
        if (!d[i + 1]) put(X + 1, Y, e);
        if (!d[i - N]) put(X, Y - 1, e);
        if (!d[i + N]) put(X, Y + 1, e);
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const c = d[y * N + x];
      if (c) put(x + dx, y + dy, c);
    }
  }
  // 逆写像で変形して重ねる。inv(x,y)は元座標[x,y]を返す
  function warp(L, inv, edge, pad) {
    pad = pad === undefined ? 10 : pad;
    scratch.fill(0);
    const W = { d: scratch, x0: Math.max(1, L.x0 - pad), y0: Math.max(1, L.y0 - pad), x1: Math.min(N - 2, L.x1 + pad), y1: Math.min(N - 2, L.y1 + pad) };
    for (let y = W.y0; y <= W.y1; y++) for (let x = W.x0; x <= W.x1; x++) {
      const p = inv(x, y);
      const sx = Math.round(p[0]), sy = Math.round(p[1]);
      if (sx > 0 && sy > 0 && sx < N - 1 && sy < N - 1) scratch[y * N + x] = L.d[sy * N + sx];
    }
    blit(W, 0, 0, edge);
  }
  function spin(L, cx, cy, ang, edge) {
    const c = Math.cos(ang), s = Math.sin(ang), p = [0, 0];
    warp(L, (x, y) => { p[0] = cx + (x - cx) * c + (y - cy) * s; p[1] = cy - (x - cx) * s + (y - cy) * c; return p; }, edge, 100);
  }
  // 十字のきらめき
  function glint(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    c = rgb(c || "#fff6c8");
    const w = rgb("#ffffff");
    for (let i = 1; i <= r; i++) { put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c); }
    put(x, y, w);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x - 1, y, w); put(x + 1, y, w); put(x, y - 1, w); put(x, y + 1, w); }
  }
  function pulse(t, at, span) { let d = ((t - at) % 1 + 1) % 1; return d < span ? Math.sin(d / span * Math.PI) : 0; }

  const E = "#1c3c5c";
  const clear = mat("5c9cc0 84c0dc acdcf0 d0f0fc ecfcff ffffff", (x, y) => (noise(x * 0.03, y * 0.3) - 0.5) * 0.08);
  const disc = mat("68a4c8 90c8e4 b8e4f4 dcf4fc ffffff", null, 0.6);
  const metal = mat("3c4868 6c7898 a4b0c8 dce4f0 ffffff", null, 1.4);
  const PX = 64, PY = 108;

  const digits = { "0": "111101101101111", "1": "010110010010111", "3": "111001111001111", "6": "111100111101111", "9": "111101111001111" };
  function part(fn, edge) { blit(layer(fn), 0, 0, edge || E); }

  // 水平に作った定規。長さ方向へ角丸の板と目盛り
  function ruler(len, color) {
    const p = [[PX - 10, PY - 11], [PX + len - 6, PY - 11], [PX + len, PY - 5], [PX + len, PY + 5], [PX + len - 6, PY + 11], [PX - 10, PY + 11]];
    part(() => {
      poly(p, clear, (x, y) => 0.62 - (y - PY) / 42 + (y < PY - 8 ? 0.26 : 0) + (y > PY + 8 ? -0.18 : 0) + (((x - y * 1.4) % 46 + 46) % 46 < 5 ? 0.22 : 0));
      for (let i = 0; i * 4 + 22 < len - 6; i++) {
        const x = PX + 22 + i * 4, long = i % 5 === 0;
        line(x, PY - 10, x, PY - 10 + (long ? 7 : 4), "#144474");
      }
      line(PX + 16, PY + 1, PX + len - 6, PY + 1, color);
      line(PX + 16, PY + 2, PX + len - 6, PY + 2, "#ffffff");
      for (let x = PX + 24; x < PX + len - 8; x += 12) box(x, PY + 4, 1, 4, "#2c6494");
      ell(PX + len - 7, PY + 5, 2.6, 2.6, "#144474"); ell(PX + len - 7, PY + 5, 1.2, 1.2, "#ffffff");
    });
  }

  const lower = layer(() => ruler(88, "#2c7cc4"));
  const upper = layer(() => ruler(84, "#e85450"));

  const dial = layer(() => {
    part(() => ell(PX, PY, 36, 36, disc));
    arc(PX, PY, 33.5, 33.5, 0, TAU, "#f4ffff");
    arc(PX, PY, 23, 23, 0, TAU, "#5c9cc0");
    for (let i = 0; i < 72; i++) {
      const a = i * TAU / 72, long = i % 6 === 0, mid = i % 3 === 0;
      const r = long ? 25 : mid ? 27.5 : 30;
      line(PX + Math.cos(a) * r, PY + Math.sin(a) * r, PX + Math.cos(a) * 32, PY + Math.sin(a) * 32, long ? "#0c2c54" : "#2c6494");
    }
    for (const d of [["0", 0], ["30", -30], ["60", -60], ["90", -90], ["90", 90]]) {
      const a = d[1] * Math.PI / 180, cx = PX + Math.cos(a) * 18.5, cy = PY + Math.sin(a) * 18.5;
      const s = d[0], x0 = Math.round(cx - s.length * 2 + 0.5), y0 = Math.round(cy - 2);
      for (let k = 0; k < s.length; k++) for (let i = 0; i < 15; i++) if (digits[s[k]][i] === "1") put(x0 + k * 4 + i % 3, y0 + Math.floor(i / 3), rgb("#0c2c54"));
    }
    arc(PX, PY, 29, 29, 3.4, 4.3, "#ffffff", 2);
  });

  const rivet = layer(() => {
    part(() => ell(PX, PY, 8.6, 8.6, metal));
    ell(PX, PY, 4.6, 4.6, "#6c7898"); ell(PX, PY, 3.6, 3.6, metal, 0, 0.12);
    line(PX - 3, PY + 2, PX + 3, PY - 2, "#3c4868", 2);
  });

  function render(t) {
    const open = 0.5 - 0.5 * Math.cos(t * TAU);
    const ang = -(0.16 + open * 1.12);
    blit(lower);
    blit(dial);
    spin(upper, PX, PY, ang, null);
    blit(rivet);
    // 角度を示す弧と指標
    const r = 49;
    arc(PX, PY, r, r, ang + 0.08, -0.24, "#1c3c5c", 4);
    arc(PX, PY, r, r, ang + 0.08, -0.24, "#ffb428", 2);
    for (const a of [ang + 0.1, -0.25]) { ell(PX + Math.cos(a) * r, PY + Math.sin(a) * r, 3.4, 3.4, "#1c3c5c"); ell(PX + Math.cos(a) * r, PY + Math.sin(a) * r, 2.2, 2.2, "#ffe060"); }
    for (let i = 1; i < 8; i++) {
      const a = -0.16 - i * 0.16;
      if (a > ang + 0.12) box(PX + Math.cos(a) * 58, PY + Math.sin(a) * 58, 2, 2, "#e88c14");
    }
    line(PX + Math.cos(ang) * 14, PY + Math.sin(ang) * 14, PX + Math.cos(ang) * 34, PY + Math.sin(ang) * 34, "#e82c38", 2);
    const gx = (t * 1.4) % 1.4;
    if (gx < 1) glint(PX + 20 + gx * 64, PY - 8, 4.4 * Math.sin(gx * Math.PI), "#e8fcff");
    glint(PX - 24, PY - 22, 6 * pulse(t, 0.55, 0.25), "#e8fcff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    g = screen;
    render(f / 48, f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return medical_goniometer_ruler_hi;
},
function(){
const cobra_flared_hood_hi = (() => {
  // 眼鏡模様が浮かぶコブラの首襟　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const scratch = new Uint32Array(N * N);
  const colors = {};
  let g = screen;
  function parts(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = colors[h];
    if (v === undefined) { const p = parts(h); v = colors[h] = pack(p[0], p[1], p[2]); }
    return v;
  }
  // 暗い順の色並びから中間色を足した階調を作る
  function ramp(list) {
    const src = list.split(" ").map(h => parts("#" + h));
    const out = [];
    for (let i = 0; i < src.length - 1; i++) {
      for (let s = 0; s < 2; s++) {
        const a = src[i], b = src[i + 1], k = s / 2;
        out.push(pack(Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), Math.round(a[2] + (b[2] - a[2]) * k)));
      }
    }
    const e = src[src.length - 1];
    out.push(pack(e[0], e[1], e[2]));
    return out;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function mat(list, tex, spec) { return { r: ramp(list), tex: tex || null, spec: spec || 0 }; }
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length;
    let i = Math.floor(t * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m.r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c; }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), rgb(c)); }
  function box(x, y, w, h, c) {
    c = rgb(c); x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(N - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(N - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) g[y * N + x] = c; }
  }
  // 光源は左上手前
  function light(nx, ny, nz, m) {
    let t = 0.3 + 0.68 * (-0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (m.spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
    if (nz < 0.45 && ny > 0.35) t += 0.09;
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    bias = bias || 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof m === "string") return rgb(m);
      return shade(m, light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m) + bias, x, y);
    });
  }
  // 多角形。tは明るさの数値か関数、mを省くとtが色を返す
  function poly(p, m, t) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const ya = Math.max(1, Math.ceil(lo)), yb = Math.min(N - 2, Math.floor(hi));
    for (let y = ya; y <= yb; y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          let c;
          if (typeof m === "string") c = rgb(m);
          else if (!m) c = rgb(t(x, y));
          else c = shade(m, typeof t === "function" ? t(x, y) : t, x, y);
          if (c) g[y * N + x] = c;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    c = rgb(c); w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, step) {
    step = step || 8;
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < step; j++) {
        const t = j / step, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 曲線に沿う管。pick(長さ位置, 横位置, 明るさ)で模様の材質を選べる
  function tube(p, rad, m, pick) {
    const lens = [0];
    for (let i = 1; i < p.length; i++) lens.push(lens[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const total = lens[lens.length - 1] || 1;
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], dx = p[i][0] - x0, dy = p[i][1] - y0, L = dx * dx + dy * dy || 1;
      const r0 = rad(lens[i - 1] / total), r1 = rad(lens[i] / total), R = Math.max(r0, r1), len = Math.sqrt(L);
      scan(Math.min(x0, x0 + dx) - R, Math.min(y0, y0 + dy) - R, Math.max(x0, x0 + dx) + R, Math.max(y0, y0 + dy) + R, (x, y) => {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) return 0;
        const tt = light(ex / w, ey / w, Math.sqrt(1 - d), m);
        if (pick) {
          const side = (dx * (y - y0) - dy * (x - x0)) / (len * w);
          const alt = pick(lens[i - 1] + s * len, side, tt, x, y);
          if (alt) return alt;
        }
        return shade(m, tt, x, y);
      });
    }
  }
  function layer(fn) {
    const d = new Uint32Array(N * N), prev = g;
    g = d; fn(); g = prev;
    const L = { d, x0: N, y0: N, x1: 0, y1: 0 };
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (d[y * N + x]) {
      if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
    }
    return L;
  }
  // レイヤーを重ねる。edgeを渡すと外周に1画素の輪郭を付ける
  function blit(L, dx, dy, edge) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const d = L.d;
    if (edge) {
      const e = rgb(edge);
      for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
        const i = y * N + x;
        if (!d[i]) continue;
        const X = x + dx, Y = y + dy;
        if (!d[i - 1]) put(X - 1, Y, e);
        if (!d[i + 1]) put(X + 1, Y, e);
        if (!d[i - N]) put(X, Y - 1, e);
        if (!d[i + N]) put(X, Y + 1, e);
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const c = d[y * N + x];
      if (c) put(x + dx, y + dy, c);
    }
  }
  // 逆写像で変形して重ねる。inv(x,y)は元座標[x,y]を返す
  function warp(L, inv, edge, pad) {
    pad = pad === undefined ? 10 : pad;
    scratch.fill(0);
    const W = { d: scratch, x0: Math.max(1, L.x0 - pad), y0: Math.max(1, L.y0 - pad), x1: Math.min(N - 2, L.x1 + pad), y1: Math.min(N - 2, L.y1 + pad) };
    for (let y = W.y0; y <= W.y1; y++) for (let x = W.x0; x <= W.x1; x++) {
      const p = inv(x, y);
      const sx = Math.round(p[0]), sy = Math.round(p[1]);
      if (sx > 0 && sy > 0 && sx < N - 1 && sy < N - 1) scratch[y * N + x] = L.d[sy * N + sx];
    }
    blit(W, 0, 0, edge);
  }
  // 十字のきらめき
  function glint(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    c = rgb(c || "#fff6c8");
    const w = rgb("#ffffff");
    for (let i = 1; i <= r; i++) { put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c); }
    put(x, y, w);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x - 1, y, w); put(x + 1, y, w); put(x, y - 1, w); put(x, y + 1, w); }
  }
  function pulse(t, at, span) { let d = ((t - at) % 1 + 1) % 1; return d < span ? Math.sin(d / span * Math.PI) : 0; }

  const E = "#2c140c";
  function scales(x, y) {
    const row = Math.floor(y / 4), u = ((x + (row & 1) * 2.5) % 5 + 5) % 5 - 2, v = y % 4;
    const d = u * u / 6 + v * v / 12;
    return d > 0.82 ? -0.14 : v === 0 && Math.abs(u) < 1 ? 0.1 : 0.01;
  }
  const skin = mat("3c1c0c 6c380c 9c5c10 c88818 ecb430 fcd85c fff4a8", (x, y) => scales(x, y) + (noise(x * 0.08, y * 0.08) - 0.5) * 0.14, 1);
  const belly = mat("8c6024 bc9044 e4c070 fce8a8 fffcdc", (x, y) => (y % 5 === 0 ? -0.22 : y % 5 === 1 ? 0.12 : 0), 0.6);
  const white = mat("b49c7c dcccac f8f0d8 ffffff");

  function part(fn, edge) { blit(layer(fn), 0, 0, edge || E); }

  const coil = layer(() => {
    part(() => tube(spline([[150, 108], [146, 124], [128, 130], [100, 126]], 10), u => 2 + u * 7, skin));
    part(() => ell(82, 132, 58, 16, skin, 0, -0.06));
    part(() => tube(spline([[28, 132], [46, 141], [82, 144], [118, 141], [138, 132]], 10), u => 4 + Math.sin(u * Math.PI) * 4, skin));
    part(() => tube(spline([[40, 130], [58, 120], [82, 118], [108, 121], [124, 132], [108, 142], [78, 140], [62, 134]], 10), u => 9.5 - u * 3, skin, (s, side, tt, x, y) => side > 0.45 ? shade(belly, tt, x, y) : 0));
  });

  const hood = layer(() => {
    part(() => {
      const p = spline([[68, 36], [56, 40], [34, 52], [23, 72], [28, 92], [46, 108], [62, 120], [64, 130], [100, 130], [102, 120], [118, 108], [136, 92], [141, 72], [130, 52], [108, 40], [96, 36], [68, 36]], 10);
      poly(p, skin, (x, y) => {
        const u = (x - 82) / 60;
        const ribs = Math.sin(Math.atan2(y - 122, x - 82) * 22);
        return 0.66 - u * 0.2 - u * u * 0.26 - Math.max(0, y - 100) / 130 + (Math.abs(u) > 0.3 && ribs > 0.75 ? -0.1 : 0);
      });
      path(p, "#fcd85c");
    });
    // 中央の背筋
    part(() => tube(spline([[82, 32], [82, 70], [82, 104], [82, 128]], 8), u => 12.5 - Math.sin(u * Math.PI) * 4.5, skin), "#6c380c");
    // 眼鏡模様
    const ring = (cx, cy) => {
      ell(cx, cy, 15.5, 16.5, "#2c140c");
      ell(cx, cy, 13.5, 14.5, white);
      ell(cx, cy, 9, 10, "#2c140c");
      ell(cx, cy, 7, 8, skin, 0, -0.12);
    };
    const bridge = spline([[60, 82], [68, 94], [82, 100], [96, 94], [104, 82]], 12);
    path(bridge, "#2c140c", 8);
    path(bridge, "#f8f0d8", 4);
    for (const s of [-1, 1]) {
      const cx = 82 + s * 26;
      path(spline([[cx + s * 4, 84], [cx + s * 8, 94], [cx + s * 6, 102]], 8), "#2c140c", 5);
      path(spline([[cx + s * 4, 84], [cx + s * 8, 94], [cx + s * 6, 102]], 8), "#f8f0d8", 2);
      ring(cx, 72);
    }
    for (let i = 0; i < 12; i++) { const y = 106 + (i % 3) * 6, x = 68 + i * 2.6; line(x, y, x + 3, y + 2, "#6c380c"); }
  });

  const head = layer(() => {
    part(() => {
      ell(82, 34, 19, 17, skin);
      ell(82, 25, 13, 12, skin, 0, 0.05);
    });
    for (const s of [-1, 1]) {
      part(() => ell(82 + s * 14, 29, 5.6, 5, mat("8c2c04 d86408 fca414 ffe048"), 0, 0.1), "#1c0c08");
      box(82 + s * 14 - 1, 26, 3, 7, "#140804");
      dot(82 + s * 14 - 2, 27, "#ffffff");
      path([[82 + s * 8, 22], [82 + s * 14, 23], [82 + s * 19, 28]], "#3c1c0c", 2);
      dot(82 + s * 4, 17, E); dot(82 + s * 5, 17, E);
    }
    path([[82, 17], [82, 46]], "#6c380c");
    path([[72, 30], [82, 40], [92, 30]], "#6c380c");
    path([[72, 31], [82, 41], [92, 31]], "#fcd85c");
  });

  function render(t, f) {
    const breath = 0.5 - 0.5 * Math.cos(t * TAU);
    const wide = 0.84 + breath * 0.21, lift = Math.round(breath * -3 + 1);
    blit(coil);
    warp(hood, (x, y) => {
      const k = y < 112 ? 1 : Math.max(0, (132 - y) / 20);
      const w = 1 + (wide - 1) * k;
      return [82 + (x - 82) / w, y - lift * Math.min(1, Math.max(0, (130 - y) / 40))];
    }, null, 8);
    blit(head, 0, lift);
    const q = f % 24;
    if (q < 9) {
      const len = Math.round(Math.sin((q + 1) / 10 * Math.PI) * 6), y = 16 + lift;
      line(82, y, 82, y - len, "#e0283c", 2);
      if (len > 4) { line(82, y - len, 78, y - len - 3, "#e0283c"); line(83, y - len, 87, y - len - 3, "#e0283c"); }
    }
    glint(82 - 30 * wide, 65, 5 * pulse(t, 0.4, 0.25));
    glint(82 + 36 * wide, 58, 4 * pulse(t, 0.6, 0.25));
    glint(66, 132, 4 * pulse(t, 0.85, 0.2));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    g = screen;
    render(f / 48, f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cobra_flared_hood_hi;
}
]);
