window.pixelBatch("8371-hi",[
function(){
const table_skittles_pendulum_hi = (() => {
  // 吊り球でピンを倒す卓上紐倒し盤　12fps・48コマ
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

  const E = "#2a120c";
  const wood = mat("4c1c0c 74340f a05018 c87428 e49c48 fcc878", (x, y) => {
    const w = y * 0.9 + noise(x * 0.04, y * 0.12) * 8;
    return (Math.abs((w % 2 + 2) % 2 - 1) < 0.24 ? -0.12 : 0.01) + (noise(x * 0.2, y * 1.2) - 0.5) * 0.1;
  }, 1);
  const felt = mat("08341c 105028 1c6c34 2c8c44 48a854", (x, y) => (hash(x, y) - 0.5) * 0.26);
  const brass = mat("643808 9c6410 d89c20 fcd450 fff4b0", null, 1.4);
  const pine = mat("8c5418 c08830 e8b85c fcdc90 fff4cc", (x, y) => (noise(x * 0.9, y * 0.1) - 0.5) * 0.14, 1);
  const red = mat("6c0c10 a81c18 e03c28 fc7050", null, 1);
  const ball = mat("4c1808 7c3010 b0541c dc8430 f8b860 ffe4a8", (x, y) => (noise(x * 0.12, y * 0.6) - 0.5) * 0.2, 1.4);

  function part(fn, edge) { blit(layer(fn), 0, 0, edge || E); }

  const tray = layer(() => {
    part(() => {
      poly([[34, 78], [138, 78], [156, 134], [14, 134]], wood, (x, y) => 0.72 - (x - 14) / 500);
      poly([[14, 134], [156, 134], [153, 148], [17, 148]], wood, (x, y) => 0.44 - (y - 134) / 50);
    });
    poly([[41, 84], [131, 84], [146, 127], [24, 127]], "#4c1c0c");
    poly([[42, 87], [130, 87], [144, 126], [26, 126]], felt, (x, y) => 0.55 - (x - 30) / 420 + (y - 87) / 260 - (y < 91 ? 0.22 : 0));
    path([[34, 79], [138, 79]], "#fcc878"); path([[34, 79], [15, 133]], "#e49c48"); path([[15, 134], [155, 134]], "#fcd890");
    for (const p of [[37, 82], [135, 82], [150, 130], [20, 130]]) { ell(p[0], p[1], 2.6, 2.2, brass); dot(p[0] - 1, p[1] - 1, "#ffffff"); }
    arc(84, 108, 36, 13, 0, TAU, "#64b46c");
  });

  const post = layer(() => {
    part(() => { ell(36, 90, 10, 5, brass); ell(36, 87, 7, 4, brass, 0, 0.1); });
    part(() => { cap(36, 87, 36, 24, 3.6, 3.2, brass); cap(36, 54, 36, 57, 5, 5, brass); ell(36, 22, 6.4, 6.4, brass); ell(36, 14, 3, 3, brass); });
    part(() => cap(36, 26, 56, 24, 2.6, 2.2, brass));
    ell(56, 25, 2.4, 2.4, "#643808");
  });

  const pin = layer(() => {
    part(() => {
      poly([[37, 56], [43, 56], [45, 64], [44, 70], [36, 70], [35, 64]], pine, (x) => 0.74 - (x - 37) / 14);
      cap(40, 48, 40, 58, 2.4, 3.4, pine);
      ell(40, 45, 4.2, 4.4, pine);
    });
    box(36, 63, 9, 3, "#c4261c"); box(36, 63, 3, 3, "#fc7050"); box(38, 50, 5, 2, "#c4261c");
    dot(38, 43, "#ffffff"); dot(38, 44, "#ffffff");
  });

  const pins = [[84, 92], [72, 98], [96, 98], [60, 106], [84, 106], [108, 106], [72, 114], [96, 114], [84, 121]];

  function render(t) {
    blit(tray);
    blit(post);
    const a = t * TAU + 2.5;
    const bx = 86 + Math.cos(a) * 52, gy = 108 + Math.sin(a) * 18, by = gy - 16 - Math.cos(a * 2) * 2;
    const drawBall = () => {
      const cord = spline([[56, 25], [(56 + bx) / 2 - 2, (25 + by) / 2 + 3], [bx, by - 9]], 14);
      path(cord, E, 3); path(cord, "#f4e0b0");
      part(() => ell(bx, by, 10.5, 10.5, ball));
      part(() => cap(bx, by - 11, bx, by - 9, 2.6, 2.6, brass));
      ell(bx - 4, by - 4, 2.4, 2, "#fff4d0", -0.7);
    };
    ell(bx + 3, gy + 1, 10, 4, "#0c3c20");
    let drawn = false;
    for (const p of pins) {
      if (!drawn && gy < p[1]) { drawBall(); drawn = true; }
      const dx = p[0] - bx, dy = (p[1] - gy) * 1.8, d = Math.hypot(dx, dy);
      const near = Math.max(0, 1 - d / 30);
      const tilt = near * (dx < 0 ? -0.5 : 0.5) + Math.sin(t * TAU * 6 + p[0]) * near * 0.12;
      ell(p[0] + 3, p[1] + 1, 5.4, 2.2, "#0c3c20");
      if (Math.abs(tilt) < 0.02) blit(pin, p[0] - 40, p[1] - 70);
      else {
        const c = Math.cos(tilt), s = Math.sin(tilt), q = [0, 0];
        const moved = { d: pin.d, x0: pin.x0, y0: pin.y0, x1: pin.x1, y1: pin.y1 };
        scratch.fill(0);
        for (let y = p[1] - 34; y <= p[1] + 4; y++) for (let x = p[0] - 22; x <= p[0] + 22; x++) {
          const rx = x - p[0], ry = y - p[1];
          q[0] = Math.round(40 + rx * c + ry * s); q[1] = Math.round(70 - rx * s + ry * c);
          if (q[0] >= moved.x0 - 1 && q[0] <= moved.x1 + 1 && q[1] >= moved.y0 - 1 && q[1] <= moved.y1 + 1) put(x, y, moved.d[q[1] * N + q[0]]);
        }
        if (near > 0.45) { const s2 = dx < 0 ? -1 : 1; line(p[0] + s2 * 9, p[1] - 30, p[0] + s2 * 13, p[1] - 34, "#ffe468", 2); line(p[0] + s2 * 11, p[1] - 22, p[0] + s2 * 16, p[1] - 23, "#ffe468", 2); }
      }
    }
    if (!drawn) drawBall();
    // 球の軌跡
    for (let i = 3; i < 10; i++) {
      const q = a - i * 0.11;
      box(86 + Math.cos(q) * 52, 108 + Math.sin(q) * 18 - 16 - Math.cos(q * 2) * 2, i < 6 ? 2 : 1, i < 6 ? 2 : 1, i < 6 ? "#ffe890" : "#e8a840");
    }
    glint(33, 20, 5 * pulse(t, 0.4, 0.25));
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
return table_skittles_pendulum_hi;
},
function(){
const electric_window_vac_squeegee_hi = (() => {
  // 水滴を吸い上げる電動窓水切り器　12fps・48コマ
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

  const E = "#181420";
  const yellow = mat("8c4c04 c47c04 ecac0c fcd420 fff05c fffcc0", null, 1.3);
  const black = mat("0c0a14 1c1a28 302c40 4c4860 78748c", (x, y) => (hash(x, y) - 0.5) * 0.14, 0.8);
  const tank = mat("5c98b8 88c0d8 b4e0f0 dcf6fc ffffff", null, 1);
  const water = mat("0c5cac 1c88d8 3cb4f4 84dcfc dcf8ff", null, 1.4);
  const grey = mat("505468 787c94 a8acc0 d4d8e4 f8f8fc", null, 1);

  function part(fn, edge) { blit(layer(fn), 0, 0, edge || E); }

  const vac = layer(() => {
    // 握り
    part(() => {
      tube(spline([[82, 100], [82, 120], [82, 136]], 6), u => 12 - Math.sin(u * Math.PI) * 2.6 + u * 0.6, yellow);
    });
    part(() => { tube(spline([[82, 108], [82, 122], [82, 134]], 6), () => 6, black); });
    for (let y = 111; y < 134; y += 4) { line(77, y, 87, y - 1, "#0c0a14", 2); line(77, y + 2, 87, y + 1, "#78748c"); }
    part(() => { poly([[68, 135], [96, 135], [94, 147], [70, 147]], black, (x, y) => 0.62 - (x - 68) / 55 - (y - 135) / 40); });
    box(78, 141, 8, 3, "#0c0a14"); box(79, 141, 3, 1, "#78748c");
    // 本体と汚水タンク
    part(() => {
      poly(spline([[64, 68], [100, 68], [108, 82], [106, 98], [96, 106], [68, 106], [58, 98], [56, 82], [64, 68]], 8), yellow, (x, y) => {
        const u = (x - 82) / 27;
        return 0.66 - u * 0.24 - u * u * 0.16 - (y - 68) / 220 + (Math.abs(u + 0.55) < 0.09 ? 0.22 : 0);
      });
    });
    part(() => poly(spline([[68, 76], [96, 76], [99, 90], [94, 100], [70, 100], [65, 90], [68, 76]], 8), tank, (x, y) => 0.66 - (x - 68) / 70), "#6c4404");
    part(() => { ell(96, 72, 5.4, 5.4, black); ell(96, 71, 3, 3, mat("0c5c34 18a854 60f090 d0ffd8"), 0, 0.1); });
    // 吸い込み口
    part(() => {
      poly([[20, 44], [144, 44], [128, 58], [100, 64], [100, 70], [64, 70], [64, 64], [36, 58]], yellow, (x, y) => 0.78 - (y - 44) / 52 - (x - 20) / 520);
    });
    path([[36, 57], [64, 63]], "#c47c04"); path([[128, 57], [100, 63]], "#c47c04");
    path([[25, 46], [139, 46]], "#fffcc0", 2);
    for (let x = 70; x <= 94; x += 6) box(x, 56, 3, 7, "#8c4c04");
    // ゴムブレード
    part(() => {
      poly([[16, 34], [148, 34], [148, 44], [16, 44]], black, (x, y) => (y < 37 ? 0.78 : y > 41 ? 0.2 : 0.45) - (x - 16) / 640);
    });
    part(() => poly([[18, 29], [146, 29], [148, 34], [16, 34]], black, (x, y) => 0.34 + (y < 31 ? 0.5 : 0)));
    for (const x of [16, 148]) part(() => cap(x, 34, x, 43, 3, 3, grey));
  });

  function drop(x, y, r) {
    if (r < 1.2) { box(x, y, 2, 2, "#3cb4f4"); dot(x, y, "#dcf8ff"); return; }
    part(() => {
      ell(x, y, r, r, water);
      poly([[x - r * 0.8, y - r * 0.5], [x, y - r * 2], [x + r * 0.8, y - r * 0.5]], water, 0.66);
    }, "#083c74");
    dot(x - r * 0.4, y - r * 0.3, "#ffffff"); dot(x - r * 0.4, y - r * 0.3 - 1, "#ffffff");
  }

  function render(t) {
    const dy = Math.round(Math.sin(t * TAU) * 3);
    blit(vac, 0, dy);
    // タンクの中で揺れる水面
    for (let x = 68; x <= 96; x++) {
      const level = 89 + Math.round(Math.sin(x * 0.24 + t * TAU * 2) * 1.8);
      for (let y = level; y < 99; y++) if (Math.abs(x - 82) < 15.5 - Math.max(0, y - 90) * 0.55) put(x, y + dy, shade(water, y === level ? 0.95 : 0.56 - (x - 68) / 90, x, y));
    }
    for (let i = 0; i < 5; i++) { const u = (t * 2 + i / 5) % 1; box(73 + i * 4, 97 - u * 7 + dy, 1, 1, "#dcf8ff"); }
    box(72, 79 + dy, 2, 8, "#ffffff");
    // ブレードへ吸い込まれる水滴
    for (let i = 0; i < 7; i++) {
      const u = (t * 2 + [0, 0.45, 0.8, 0.2, 0.62, 0.1, 0.72][i]) % 1;
      const x = 24 + i * 19.4, top = 29 + dy;
      const y = top - 3 - (1 - u * u) * 9;
      const r = [4.6, 3.4, 4.2, 5, 3.6, 4.4, 3.8][i] * (u < 0.7 ? Math.min(1, u * 4 + 0.35) : Math.max(0.25, (1 - u) / 0.3));
      drop(x, y, r);
      if (u > 0.78) {
        const k = (u - 0.78) / 0.22;
        for (const s of [-1, 1]) box(x + s * (3 + k * 7), top - 2 - Math.sin(k * Math.PI) * 4, 2, 2, "#84dcfc");
        line(x - 4, top - 1, x + 4, top - 1, "#dcf8ff");
      }
    }
    // 吸引の流れ
    for (let i = 0; i < 6; i++) {
      const u = (t * 4 + i / 6) % 1, x = 30 + i * 21;
      box(x, 50 + u * 6 + dy, 1, 3, "#fffcc0");
    }
    const gx = (t * 1.3) % 1.3;
    if (gx < 1) glint(24 + gx * 116, 36 + dy, 5 * Math.sin(gx * Math.PI), "#d0e8ff");
    glint(66, 74 + dy, 5 * pulse(t, 0.5, 0.25));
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
return electric_window_vac_squeegee_hi;
},
function(){
const magnetic_board_eraser_hi = (() => {
  // 磁石でくっつく丸い青いボード消し　12fps・48コマ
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

  const E = "#101c44";
  const blue = mat("0c2874 1440a8 1c64d8 3490f4 68bcfc b4e4ff ecfaff", (x, y) => (hash(x, y) - 0.5) * 0.04, 1.4);
  const felt = mat("1c1c24 30303c 484854 646470 888894", (x, y) => (noise(x * 1.1, y * 0.35) - 0.5) * 0.5 + (hash(x, y) - 0.5) * 0.3);
  const red = mat("6c0c18 b01c24 e8403c fc8070", null, 1);
  const metal = mat("505870 8890a8 c0c8d8 ffffff", null, 1);
  const chalk = mat("8c94ac bcc4d4 e8ecf4 ffffff");

  function part(fn, edge) { blit(layer(fn), 0, 0, edge || E); }
  function round(p) { return spline(p.concat([p[0]]), 10); }

  const eraser = layer(() => {
    // フェルト層
    part(() => {
      const p = round([[34, 108], [42, 99], [82, 97], [122, 99], [132, 108], [131, 122], [122, 128], [82, 131], [42, 128], [33, 122]]);
      poly(p, felt, (x, y) => 0.56 - (x - 34) / 340 - (y > 123 ? 0.22 : 0));
      for (let x = 36; x < 130; x += 3) { const y = 127 + Math.sin((x - 32) / 100 * Math.PI) * 3; line(x, y, x, y + 2 + hash(x, 3) * 3, x % 2 ? "#484854" : "#646470"); }
    });
    // 白い接合帯
    part(() => poly(round([[33, 103], [42, 95], [82, 93], [122, 95], [133, 103], [132, 112], [122, 117], [82, 119], [42, 117], [33, 112]]), metal, (x) => 0.78 - (x - 33) / 200));
    // 青いケース
    part(() => {
      const p = round([[32, 76], [38, 62], [56, 57], [82, 55], [108, 57], [127, 62], [133, 76], [133, 100], [126, 108], [82, 112], [39, 108], [32, 100]]);
      poly(p, blue, (x, y) => {
        const u = (x - 82) / 52;
        return 0.46 - u * 0.18 - u * u * u * u * 0.22 - Math.max(0, y - 90) / 70 + (Math.abs(u + 0.72) < 0.06 ? 0.24 : 0);
      });
    });
    // 天面
    const top = round([[37, 71], [46, 61], [82, 58], [118, 61], [128, 71], [118, 84], [82, 88], [46, 84]]);
    poly(top, blue, (x, y) => 0.72 - (x - 37) / 260 - (y - 58) / 140);
    path(spline([[36, 75], [48, 85], [82, 89], [116, 85], [129, 75]], 10), "#b4e4ff", 2);
    path(spline([[41, 66], [54, 61], [82, 59], [100, 60]], 10), "#ecfaff", 2);
    // 磁石の印
    part(() => {
      const p = [];
      for (let i = 0; i <= 16; i++) { const a = Math.PI + i * Math.PI / 16; p.push([82 + Math.cos(a) * 12, 74 + Math.sin(a) * 10]); }
      tube([[70, 80]].concat(p, [[94, 80]]), () => 4.6, red);
    });
    for (const x of [70, 94]) part(() => poly([[x - 4, 77], [x + 5, 77], [x + 5, 83], [x - 4, 83]], metal, 0.82));
    ell(48, 69, 5, 2.6, "#ecfaff", -0.4);
  });

  function render(t) {
    const a = t * TAU;
    const dx = Math.round(Math.sin(a) * 9), vel = Math.cos(a);
    const dy = Math.round(-Math.sin(a) * Math.sin(a) * 6);
    const tilt = Math.sin(a) * 0.07;
    // 拭き跡の白い弧
    const prev = vel > 0 ? -1 : 1, strength = Math.abs(vel);
    for (let k = 0; k < 3; k++) {
      const p = spline([[34, 134 + k * 6], [58, 140 + k * 6], [82, 141 + k * 5], [106, 140 + k * 6], [130, 134 + k * 6]], 10);
      for (let i = 0; i < p.length; i++) if (hash(i, k) > 0.3) { dot(p[i][0], p[i][1], "#c4cce0"); if (hash(i, k + 7) > 0.5) dot(p[i][0] + 1, p[i][1], "#eef2fa"); }
    }
    const c = Math.cos(tilt), s = Math.sin(tilt), q = [0, 0];
    warp(eraser, (x, y) => {
      const rx = x - 82 - dx, ry = y - 100 - dy;
      q[0] = 82 + rx * c + ry * s; q[1] = 100 - rx * s + ry * c;
      return q;
    }, null, 16);
    // 後ろに舞うチョークの粉
    for (let i = 0; i < 46; i++) {
      const u = (t * 2 + hash(i, 91)) % 1;
      const side = Math.cos((t - u * 0.5) * TAU) > 0 ? -1 : 1;
      const x = 82 + dx * 0.5 + side * (48 + u * 12 + hash(i, 92) * 4);
      const y = 134 - u * u * 46 - hash(i, 93) * 16 + Math.sin(u * TAU * 2 + i) * 3;
      const r = (1 - u) * (1.2 + hash(i, 94) * 2.8);
      if (r > 2.2) { ell(x, y, r + 1, r + 1, "#6c7894"); ell(x, y, r, r, chalk, 0, 0.12); }
      else if (r > 0.8) { box(x, y, 2, 2, "#e8ecf4"); dot(x + 1, y + 1, "#8c94ac"); }
      else dot(x, y, "#8c94ac");
    }
    // 速さの線
    if (strength > 0.4) {
      const x = 82 + dx + prev * 53, len = Math.round(strength * 9);
      for (const row of [[66, 0], [80, 3], [94, 1]]) {
        const x0 = x + prev * row[1];
        line(Math.min(x0, x0 + prev * len), row[0] + dy, Math.max(x0, x0 + prev * len), row[0] + dy, "#3490f4", 2);
      }
    }
    glint(48 + dx, 66 + dy, 6 * pulse(t, 0.15, 0.3), "#d0ecff");
    glint(118 + dx, 93 + dy, 4 * pulse(t, 0.65, 0.25), "#d0ecff");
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
return magnetic_board_eraser_hi;
},
function(){
const vintage_listening_booth_hi = (() => {
  // 円筒フードが付いた試聴ブース椅子　12fps・48コマ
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

  const E = "#241830";
  const cream = mat("8c6c50 b89468 dcbc88 f4dcac fff0cc fffcec", (x, y) => (hash(x, y) - 0.5) * 0.04, 1.3);
  const inner = mat("2c1814 4c2c20 74482c a06c3c cc9854", null);
  const blue = mat("0c2464 143c98 1c5cc4 3484e0 64acf4 a8d8ff", (x, y) => ((x + y) % 3 === 0 || (x - y + 300) % 7 === 0 ? -0.07 : 0.02) + (noise(x * 0.5, y * 0.5) - 0.5) * 0.08);
  const chrome = mat("343c58 606c88 98a4bc ccd8e8 ffffff", null, 1.5);
  const wood = mat("3c180c 5c2c14 844420 b06830 d89450", (x, y) => (noise(x * 0.5, y * 0.08) - 0.5) * 0.3, 1);

  function part(fn, edge) { blit(layer(fn), 0, 0, edge || E); }

  const booth = layer(() => {
    // 後ろの支柱
    part(() => tube(spline([[128, 44], [139, 70], [138, 108], [126, 124]], 10), () => 3.6, chrome));
    // 脚
    part(() => { ell(82, 147, 40, 6, chrome, 0, -0.04); });
    part(() => { cap(82, 128, 82, 146, 6, 7, chrome); ell(82, 143, 11, 4, chrome); });
    // 背もたれ
    part(() => {
      const p = spline([[46, 114], [45, 80], [56, 68], [82, 65], [108, 68], [119, 80], [118, 114], [46, 114]], 10);
      poly(p, blue, (x, y) => {
        const u = (x - 46) / 72, tuft = ((u * 5) % 1 + 1) % 1;
        return 0.3 + Math.sin(tuft * Math.PI) * 0.34 - u * 0.12 - (y - 66) / 320;
      });
      path(spline([[47, 82], [57, 70], [82, 67], [107, 70], [117, 82]], 10), "#a8d8ff");
    });
    for (let i = 1; i < 5; i++) for (const y of [84, 100]) { const x = 46 + i * 14.4; ell(x, y, 2, 2, "#0c2464"); dot(x - 1, y - 1, "#a8d8ff"); }
    // 座面
    part(() => {
      poly(spline([[38, 112], [50, 106], [82, 104], [114, 106], [126, 112], [122, 120], [82, 123], [42, 120], [38, 112]], 8), blue, (x, y) => 0.8 - (y - 104) / 46 - (x - 38) / 400);
    });
    part(() => poly([[40, 119], [82, 122], [124, 119], [121, 130], [82, 133], [43, 130]], wood, (x, y) => 0.76 - (y - 119) / 30 - (x - 40) / 300));
    path(spline([[41, 117], [60, 121], [82, 122], [104, 121], [123, 117]], 8), "#a8d8ff");
    // 肘掛け
    for (const s of [-1, 1]) {
      const x = 82 + s * 47;
      part(() => { cap(x, 98, x, 124, 8, 7, blue); ell(x, 96, 10, 7, blue, 0, 0.08); });
      part(() => ell(x, 94, 10.6, 4.6, wood, 0, 0.1));
      part(() => ell(x, 110, 3, 3, chrome));
    }
  });

  const hood = layer(() => {
    part(() => {
      const p = [];
      for (let i = 0; i <= 40; i++) { const a = Math.PI + i * Math.PI / 40; p.push([82 + Math.cos(a) * 62, 50 + Math.sin(a) * 40]); }
      for (let i = 0; i <= 40; i++) { const a = i * Math.PI / 40; p.push([82 + Math.cos(a) * 62, 50 + Math.sin(a) * 15]); }
      poly(p, cream, (x, y) => {
        const u = (x - 82) / 62, v = (y - 50) / 40, nz = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const h = -0.34 * u - 0.5 * -v * -1 + 0.8 * nz;
        return 0.3 + 0.55 * (-0.42 * u - 0.55 * v + 0.66 * nz) + (h > 0.96 ? (h - 0.96) * 5 : 0);
      });
    });
    // 内側の有孔パネル
    ell(82, 52, 57, 13.4, "#8c6c50");
    ell(82, 52.5, 54, 11.6, inner);
    for (let y = 43; y <= 62; y += 3) for (let x = 30; x <= 134; x += 4) {
      const xx = x + (y % 2 ? 2 : 0), u = (xx - 82) / 50, v = (y - 52.5) / 9.6;
      if (u * u + v * v < 1) { box(xx, y, 2, 1, "#2c1814"); dot(xx + 1, y + 1, "#e0b470"); }
    }
    ell(82, 52, 11, 4, chrome); ell(82, 52, 6, 2.2, mat("a86c10 e8a828 ffd860 fff8c0"), 0, 0.2);
    for (let i = 0; i <= 50; i++) { const a = i * Math.PI / 50; const x = 82 + Math.cos(a) * 60, y = 50 + Math.sin(a) * 15; put(Math.round(x), Math.round(y), rgb("#fffcec")); put(Math.round(x), Math.round(y) - 1, rgb("#f4dcac")); }
    part(() => { cap(72, 11, 92, 11, 3.6, 3.6, chrome); });
    path(spline([[34, 34], [52, 19], [74, 14]], 10), "#fffcec", 2);
  });

  function note(x, y, s, kind, c, d) {
    const k = s < 0.7 ? 1 : 2;
    const part1 = () => {
      ell(x, y + 5 * k, 2.4 * k, 1.8 * k, c, -0.4);
      line(x + 2 * k, y + 5 * k, x + 2 * k, y - 3 * k, c, k);
      if (kind) { ell(x + 7 * k, y + 4 * k, 2.4 * k, 1.8 * k, c, -0.4); line(x + 9 * k, y + 4 * k, x + 9 * k, y - 4 * k, c, k); line(x + 2 * k, y - 3 * k, x + 9 * k, y - 4 * k, c, k + 1); }
      else line(x + 2 * k, y - 3 * k, x + 6 * k, y, c, k);
    };
    blit(layer(part1), 0, 0, d);
  }

  function render(t) {
    // フード内にこぼれる光
    blit(booth);
    blit(hood);
    const breathe = 0.5 + 0.5 * Math.sin(t * TAU * 2);
    ell(82, 52, 4 + breathe * 2, 1.6 + breathe, "#fff8c0");
    for (let i = 0; i < 38; i++) {
      const u = hash(i, 101), v = (hash(i, 102) + t) % 1;
      const x = 82 + (u - 0.5) * (30 + v * 44), y = 67 + v * 34;
      if ((i + Math.floor(t * 24)) % 3 === 0) dot(x, y, v < 0.5 ? "#fff8c0" : "#ffd860");
    }
    const colors = [["#ffd840", "#6c3c04"], ["#ff74b4", "#6c0c3c"], ["#68f0d0", "#045448"]];
    const spots = [[62, 76], [92, 78], [74, 84]];
    for (let i = 0; i < 3; i++) {
      const u = (t + i / 3) % 1;
      const size = u < 0.15 ? u / 0.15 : u > 0.75 ? (1 - u) / 0.25 : 1;
      const x = spots[i][0] + Math.sin(u * TAU + i * 2) * 8, y = spots[i][1] - Math.abs(Math.sin(u * Math.PI * 3)) * 6 * (1 - u * 0.5) + u * 12;
      if (size > 0.35) note(Math.round(x), Math.round(y), size, i === 1, colors[i][0], colors[i][1]);
      else if (size > 0) glint(x + 4, y + 2, 3, colors[i][0]);
    }
    glint(46, 27, 7 * pulse(t, 0.15, 0.3));
    glint(129, 93, 4 * pulse(t, 0.6, 0.25));
    glint(62, 146, 4 * pulse(t, 0.8, 0.2), "#d8e8ff");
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
return vintage_listening_booth_hi;
},
function(){
const digital_wall_stud_finder_hi = (() => {
  // 壁裏の柱を探して光る下地探知機　12fps・48コマ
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

  const E = "#2c1c10";
  const yellow = mat("8c5004 bc7804 e8a808 fcd018 ffec50 fffab0", (x, y) => (hash(x, y) - 0.5) * 0.04, 1.3);
  const black = mat("0c0c14 1c1c28 2c2c3c 48485c 707088", (x, y) => (hash(x >> 1, y >> 1) - 0.5) * 0.18, 0.8);
  const lcd = mat("2c6c48 489c64 6cc884 a0ecac d4ffd8");
  const grey = mat("505468 787c94 a8acc0 d4d8e4 f8f8fc", null, 1.2);

  function part(fn, edge) { blit(layer(fn), 0, 0, edge || E); }

  const device = layer(() => {
    part(() => {
      const p = spline([[82, 12], [108, 15], [123, 28], [125, 52], [116, 84], [115, 112], [120, 134], [110, 148], [82, 152], [54, 148], [44, 134], [49, 112], [48, 84], [39, 52], [41, 28], [56, 15], [82, 12]], 10);
      poly(p, yellow, (x, y) => {
        const u = (x - 82) / 43;
        return 0.66 - u * 0.2 - u * u * u * u * 0.34 - (y - 12) / 900 + (Math.abs(u + 0.7) < 0.07 ? 0.24 : 0) - (y > 140 ? (y - 140) / 40 : 0);
      });
      path(spline([[46, 34], [50, 22], [62, 16], [82, 14], [98, 15]], 10), "#fffab0", 2);
    });
    // 上部の表示窓
    part(() => {
      const p = [];
      for (let i = 0; i <= 30; i++) { const a = Math.PI + i * Math.PI / 30; p.push([82 + Math.cos(a) * 35, 56 + Math.sin(a) * 36]); }
      p.push([112, 62], [52, 62]);
      poly(p, black, (x, y) => 0.36 - (x - 47) / 420 - (y - 20) / 300);
    }, "#8c5004");
    // 液晶
    part(() => poly([[57, 68], [107, 68], [109, 72], [107, 98], [103, 101], [61, 101], [57, 98], [55, 72]], black, 0.3), "#8c5004");
    poly([[60, 72], [104, 72], [103, 97], [61, 97]], lcd, (x, y) => 0.66 - (y - 72) / 90 - ((y % 2) ? 0.04 : 0));
    path([[60, 72], [104, 72]], "#2c6c48");
    // ボタン
    part(() => ell(82, 115, 11.5, 11.5, black));
    part(() => ell(82, 114, 7.5, 7.5, grey), "#0c0c14");
    arc(82, 114, 4, 4, -0.9, 4.1, "#505468"); line(82, 107, 82, 113, "#505468", 2);
    // 握りの滑り止め
    for (const s of [-1, 1]) {
      part(() => tube(spline([[82 + s * 29, 90], [82 + s * 29, 110], [82 + s * 32, 130]], 8), u => 3 + u * 2, black), "#8c5004");
      for (let i = 0; i < 6; i++) line(82 + s * 27, 96 + i * 6, 82 + s * 33, 94 + i * 6, "#707088");
    }
    for (let i = 0; i < 3; i++) { line(68, 133 + i * 5, 96, 133 + i * 5, "#bc7804", 2); line(68, 135 + i * 5, 96, 135 + i * 5, "#fffab0"); }
  });

  function arch(r, th, dx, lit, on, off) {
    for (let y = -r - th; y <= 0; y++) for (let x = -r - th; x <= r + th; x++) {
      const d = Math.hypot(x, y * 1.02);
      if (d < r - th / 2 || d > r + th / 2) continue;
      const a = Math.atan2(y, x) + Math.PI, seg = a / Math.PI * 7;
      if (a < 0.08 || a > Math.PI - 0.08 || seg % 1 > 0.82) continue;
      const n = Math.abs(Math.floor(seg) - 3);
      const c = n <= lit ? (d > r + th / 2 - 1.3 ? on[2] : on[1]) : off;
      put(82 + dx + x, 55 + y, rgb(c));
    }
  }

  function render(t) {
    const a = t * TAU;
    const dx = Math.round(Math.sin(a) * 11);
    const near = Math.max(0, 1 - Math.abs(dx) / 11), hit = Math.abs(dx) <= 4;
    blit(device, dx, 0);
    // 検知ランプ（赤2段の内側に緑）
    arch(29, 6, dx, near > 0.85 ? 3 : -1, ["#0c6c2c", "#30f060", "#d0ffd0"], "#14401c");
    arch(21, 5, dx, Math.floor(near * 3.99), ["#8c0c14", "#ff4434", "#ffb8a0"], "#4c141c");
    arch(13, 5, dx, Math.floor(near * 4.5) - 1, ["#8c4c04", "#ffa81c", "#ffe8a0"], "#48280c");
    ell(82 + dx, 53, 5, 5, hit ? "#d0ffd0" : "#2c5c34");
    ell(82 + dx, 53, 3.4, 3.4, hit ? "#30f060" : "#14401c");
    dot(80 + dx, 51, "#ffffff");
    // 液晶：壁の中の柱の位置
    const sx = 82 + dx - Math.round(dx * 1.6);
    for (let x = 62; x <= 102; x += 5) box(x + dx, 92, 1, x % 2 ? 3 : 2, "#0c3c24");
    box(62 + dx, 95, 41, 1, "#0c3c24");
    const left = Math.max(61 + dx, sx - 8), right = Math.min(103 + dx, sx + 8);
    for (let x = left; x <= right; x++) for (let y = 76; y < 90; y++) if (x === left || x === right || (x + y) % 4 < 2) put(x, y, rgb("#14482c"));
    if (hit) { line(78 + dx, 82, 81 + dx, 86, "#ffffff", 2); line(81 + dx, 86, 88 + dx, 77, "#ffffff", 2); }
    // 検知の瞬間の光
    if (hit) for (let i = 0; i < 7; i++) {
      const q = Math.PI + (i + 0.5) * Math.PI / 7, r = 39 + pulse(t * 2, 0.8, 0.4) * 2;
      line(82 + dx + Math.cos(q) * r, 56 + Math.sin(q) * r * 0.98, 82 + dx + Math.cos(q) * (r + 4), 56 + Math.sin(q) * (r + 4) * 0.98, "#20b848", 2);
    }
    // 左右移動の線
    const vel = Math.cos(a);
    if (Math.abs(vel) > 0.5) {
      const s = vel > 0 ? -1 : 1, len = Math.round(Math.abs(vel) * 10);
      for (const row of [[80, 0], [96, 4], [112, 1]]) {
        const x0 = 82 + dx + s * (41 + row[1]);
        line(Math.min(x0, x0 + s * len), row[0], Math.max(x0, x0 + s * len), row[0], "#e89c14", 2);
      }
    }
    glint(52 + dx, 28, 6 * pulse(t, 0.3, 0.25));
    glint(104 + dx, 118, 4 * pulse(t, 0.7, 0.25));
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
return digital_wall_stud_finder_hi;
},
function(){
const sidewalk_cellar_hatch_hi = (() => {
  // 歩道に埋め込まれた鉄の地下倉庫扉　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const TAU = Math.PI * 2;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#251a2e");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function ring(cx, cy, rx, ry, w, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
      const u = x - cx, v = y - cy;
      if ((u / (rx + 0.3)) ** 2 + (v / (ry + 0.3)) ** 2 > 1) continue;
      if (rx > w && ry > w && (u / (rx - w + 0.3)) ** 2 + (v / (ry - w + 0.3)) ** 2 <= 1) continue;
      px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t, k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      out.push([a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3]);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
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
  function pick(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 質感は明るさの増減
  const TX = {
    none: () => 0,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.3 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.07 ? -0.18 : 0),
    wood: (x, y) => { const w = (y + noise(x * 0.05, y * 0.12) * 9) % 6; return (w < 1.1 ? -0.17 : w < 2.1 ? 0.07 : 0) + (noise(x * 0.08, y * 0.9) - 0.5) * 0.16; },
    woodV: (x, y) => TX.wood(y, x),
    brush: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.18,
    fur: (x, y) => (noise(x * 0.85 + y * 0.2, y * 0.25) - 0.5) * 0.3,
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04),
    velvet: (x, y) => (hash(x, y) > 0.8 ? 0.2 : hash(x, y) < 0.18 ? -0.16 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.14
  };
  // 左上光源の球面
  function ball(cx, cy, rx, ry, ramp, tex = TX.none) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.16 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.68 * z);
      if (v > 0.5 && u * u + v * v > 0.74) l += 0.12;
      return pick(ramp, l + tex(x, y), x, y);
    };
  }
  // 縦向き円柱（x0〜x1）
  function cyl(x0, x1, ramp, tex = TX.none) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, 0.1 + 0.85 * Math.max(0, Math.cos((u + 0.38) * 1.2)) + (u > 0.86 ? 0.12 : 0) + tex(x, y), x, y);
    };
  }
  // 横向き円柱（y0〜y1）
  function cylH(y0, y1, ramp, tex = TX.none) {
    return (x, y) => {
      const v = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, 0.1 + 0.85 * Math.max(0, Math.cos((v + 0.42) * 1.2)) + (v > 0.86 ? 0.12 : 0) + tex(x, y), x, y);
    };
  }
  // 直線グラデーション。始点が明るさ a、終点が b
  function grad(x0, y0, x1, y1, ramp, a = 0.9, b = 0.2, tex = TX.none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      return pick(ramp, a + (b - a) * t + tex(x, y), x, y);
    };
  }
  // 太さが変化する丸棒（立体陰影つき）
  function limb(x0, y0, r0, x1, y1, r1, ramp, tex = TX.none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, M = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++)
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const w = r0 + (r1 - r0) * s + 0.3, u = (x - x0 - s * dx) / w, v = (y - y0 - s * dy) / w, q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, pick(ramp, 0.16 + 0.82 * Math.max(0, -0.46 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) + tex(x, y), x, y));
      }
  }
  // 別の層に描いて輪郭を付け、本体へ重ねる
  function part(draw, edge = INK, e = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const t = edge ? e : 0;
    for (let y = Math.max(1, by0 - t); y <= Math.min(N - 2, by1 + t); y++)
      for (let x = Math.max(1, bx0 - t); x <= Math.min(N - 2, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= t; k++)
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
      }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部品は一度だけ描いて再利用する
  const kept = {};
  function still(id, draw, edge = INK, e = 1) {
    let s = kept[id];
    if (!s) {
      const back = main.slice();
      main.fill(0);
      part(draw, edge, e);
      const idx = [], col = [];
      for (let i = 0; i < main.length; i++) if (main[i]) { idx.push(i); col.push(main[i]); }
      s = kept[id] = [Int32Array.from(idx), Uint32Array.from(col)];
      main.set(back);
    }
    const a = s[0], b = s[1];
    for (let i = 0; i < a.length; i++) main[a[i]] = b[i];
  }
  // t は 0〜47。n は1周あたりの往復回数
  const sn = (t, n = 1, ph = 0) => Math.sin(t / 48 * TAU * n + ph);
  const frac = v => v - Math.floor(v);
  function star(x, y, r, c, edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.max(0, Math.round((r - Math.abs(i)) * 0.3));
        rect(x + i, y - w, 1, 2 * w + 1, c);
        rect(x - w, y + i, 2 * w + 1, 1, c);
      }
      rect(x - 1, y - 1, 3, 3, rgb("#ffffff"));
    }, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y0, h, t, ph, amp = 4) {
    const k = frac(t / 48 + ph), c = R("b9b4d0 dcd9ea fbfaff");
    const len = Math.round(h * 0.55 * Math.sin(Math.PI * k));
    if (len < 4) return;
    part(() => {
      for (let i = 0; i < len; i++) {
        const y = y0 - k * h * 0.55 - i, u = i / len;
        const xx = x + Math.sin(y * 0.14 + ph * 9) * amp;
        const w = u < 0.2 || u > 0.8 ? 1 : u < 0.35 || u > 0.65 ? 2 : 3;
        rect(xx, y, w, 1, c[w - 1]);
      }
    }, rgb("#8d86a8"));
  }

  const art = t => {
    const iron = R("232332 34364a 4a4e64 646a80 848c9e a9b1bc d0d6da");
    const stone = R("4a4350 635b66 7e7580 9a9098 b6adb0 d0c8c6");
    const brass = R("5a3010 8a5316 bc8222 e6b136 ffd95e fff3b0");
    const lift = Math.round(14 + 4 * sn(t));
    // 石畳の土台
    still("base", () => {
      poly([[10, 122], [34, 62], [130, 62], [154, 122]], grad(0, 62, 0, 122, stone, 0.55, 0.8, TX.stone));
      poly([[10, 122], [154, 122], [154, 140], [10, 140]], grad(0, 122, 0, 140, stone, 0.45, 0.15, TX.stone));
      const rows = [62, 73, 87, 104, 122];
      for (let j = 0; j < 4; j++) {
        const y0 = rows[j], y1 = rows[j + 1], half = y => 48 + (y - 62) * 0.4;
        line(82 - half(y1), y1, 82 + half(y1), y1, stone[0]);
        line(82 - half(y1), y1 + 1, 82 + half(y1), y1 + 1, stone[5]);
        for (let k = -3; k <= 3; k++) {
          const q = (k + (j & 1) * 0.5) / 3.6;
          if (Math.abs(q) < 1) line(82 + q * half(y0), y0 + 1, 82 + q * half(y1), y1 - 1, stone[0]);
        }
      }
      for (let x = 26; x < 154; x += 26) line(x, 124, x, 139, stone[0]);
      for (const [x, y] of [[20, 118], [139, 96], [45, 66], [143, 120]]) {
        for (let i = -3; i <= 3; i++) line(x, y, x + i * 1.7, y - 6 + Math.abs(i), rgb(i & 1 ? "#4f7a36" : "#7fae48"));
      }
    });
    // 扉の枠と地下の暗がり
    still("frame", () => {
      poly([[29, 118], [46, 68], [118, 68], [135, 118]], grad(30, 68, 130, 120, iron, 0.75, 0.3, TX.brush));
      poly([[35, 114], [50, 72], [114, 72], [129, 114]], rgb("#140d18"));
    });
    // 地下からもれる光（右扉の下）
    part(() => {
      poly([[83, 72], [114, 72], [129, 114], [83, 114]], grad(0, 114, 0, 74, R("3a1610 6e2c12 b4581a ee9526 ffc94a fff0a8"), 0.95, 0.05));
      for (let i = 0; i < 4; i++) rect(90 + i * 3, 82 + i * 8, 24 + i * 2, 2, rgb("#5a2812"));
    }, 0);
    // 左扉（閉）
    still("left", () => {
      poly([[35, 114], [50, 72], [81, 72], [81, 114]], grad(38, 72, 80, 116, iron, 0.82, 0.38, TX.stone));
      path([[41, 110], [54, 76], [77, 76], [77, 110], [41, 110]], iron[1]);
      path([[42, 111], [78, 111], [78, 77]], iron[5]);
      for (let y = 82; y < 108; y += 7) for (let x = 50 + ((y / 7) & 1) * 4; x < 74; x += 9) {
        if (x < 56 - (y - 82) * 0.3) continue;
        line(x, y + 2, x + 3, y, iron[6]); line(x + 1, y + 3, x + 4, y + 1, iron[1]);
      }
      for (const [x, y] of [[52, 75], [64, 75], [76, 75], [40, 111], [58, 111], [76, 111], [46, 93]]) {
        rect(x - 1, y - 1, 3, 3, iron[2]); px(x - 1, y - 1, iron[6]);
      }
      for (const y of [82, 102]) { rect(34 + (114 - y) * 0.36, y, 12, 5, iron[2]); rect(34 + (114 - y) * 0.36, y, 12, 1, iron[5]); }
    });
    // 右扉（持ち上がる）
    part(() => {
      const top = 72 - lift * 0.35, bot = 114 - lift;
      poly([[83, top], [114, top], [129, bot], [83, bot]], grad(84, 70, 126, 116, iron, 0.78, 0.32, TX.stone));
      poly([[83, bot], [129, bot], [129, bot + 4], [83, bot + 4]], cylH(bot, bot + 5, iron));
      path([[87, top + 4], [111, top + 4], [123, bot - 4], [87, bot - 4], [87, top + 4]], iron[1]);
      path([[88, bot - 3], [124, bot - 3], [112, top + 5]], iron[5]);
      for (let y = top + 9; y < bot - 8; y += 7) for (let x = 92 + (Math.floor(y / 7) & 1) * 4; x < 110; x += 9) {
        line(x, y + 2, x + 3, y, iron[6]); line(x + 1, y + 3, x + 4, y + 1, iron[1]);
      }
      for (const [x, y] of [[87, top + 3], [99, top + 3], [111, top + 3], [87, bot - 3], [105, bot - 3], [123, bot - 3]]) {
        rect(x - 1, y - 1, 3, 3, iron[2]); px(x - 1, y - 1, iron[6]);
      }
    });
    // 中央の真鍮の引き輪
    part(() => {
      oval(81, 88, 7, 4, ball(81, 88, 8, 5, brass));
      rect(79, 87, 5, 5, brass[2]);
    });
    part(() => {
      ring(81, 100, 11, 10, 4, grad(72, 92, 90, 110, brass, 0.95, 0.2));
      rect(76, 93, 3, 2, brass[5]);
    });
    // 光の粒
    for (let i = 0; i < 5; i++) {
      const k = frac(t / 48 + i * 0.21);
      const x = 100 + i * 7 + Math.sin(k * TAU) * 3, y = 112 - lift - k * 38;
      if (k > 0.08 && k < 0.85) star(x, y, k < 0.5 ? 3 : 2, rgb("#ffd45a"), rgb("#a5591a"));
    }
  };

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!frames[f]) {
      main.fill(0);
      art(f);
      frames[f] = main.slice();
    }
    screen.set(frames[f]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sidewalk_cellar_hatch_hi;
},
function(){
const cymatics_water_dish_hi = (() => {
  // 振動で水面に幾何学紋が浮かぶ水盤　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const TAU = Math.PI * 2;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#251a2e");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function ring(cx, cy, rx, ry, w, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
      const u = x - cx, v = y - cy;
      if ((u / (rx + 0.3)) ** 2 + (v / (ry + 0.3)) ** 2 > 1) continue;
      if (rx > w && ry > w && (u / (rx - w + 0.3)) ** 2 + (v / (ry - w + 0.3)) ** 2 <= 1) continue;
      px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t, k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      out.push([a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3]);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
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
  function pick(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 質感は明るさの増減
  const TX = {
    none: () => 0,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.3 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.07 ? -0.18 : 0),
    wood: (x, y) => { const w = (y + noise(x * 0.05, y * 0.12) * 9) % 6; return (w < 1.1 ? -0.17 : w < 2.1 ? 0.07 : 0) + (noise(x * 0.08, y * 0.9) - 0.5) * 0.16; },
    woodV: (x, y) => TX.wood(y, x),
    brush: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.18,
    fur: (x, y) => (noise(x * 0.85 + y * 0.2, y * 0.25) - 0.5) * 0.3,
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04),
    velvet: (x, y) => (hash(x, y) > 0.8 ? 0.2 : hash(x, y) < 0.18 ? -0.16 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.14
  };
  // 左上光源の球面
  function ball(cx, cy, rx, ry, ramp, tex = TX.none) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.16 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.68 * z);
      if (v > 0.5 && u * u + v * v > 0.74) l += 0.12;
      return pick(ramp, l + tex(x, y), x, y);
    };
  }
  // 縦向き円柱（x0〜x1）
  function cyl(x0, x1, ramp, tex = TX.none) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, 0.1 + 0.85 * Math.max(0, Math.cos((u + 0.38) * 1.2)) + (u > 0.86 ? 0.12 : 0) + tex(x, y), x, y);
    };
  }
  // 横向き円柱（y0〜y1）
  function cylH(y0, y1, ramp, tex = TX.none) {
    return (x, y) => {
      const v = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, 0.1 + 0.85 * Math.max(0, Math.cos((v + 0.42) * 1.2)) + (v > 0.86 ? 0.12 : 0) + tex(x, y), x, y);
    };
  }
  // 直線グラデーション。始点が明るさ a、終点が b
  function grad(x0, y0, x1, y1, ramp, a = 0.9, b = 0.2, tex = TX.none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      return pick(ramp, a + (b - a) * t + tex(x, y), x, y);
    };
  }
  // 太さが変化する丸棒（立体陰影つき）
  function limb(x0, y0, r0, x1, y1, r1, ramp, tex = TX.none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, M = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++)
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const w = r0 + (r1 - r0) * s + 0.3, u = (x - x0 - s * dx) / w, v = (y - y0 - s * dy) / w, q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, pick(ramp, 0.16 + 0.82 * Math.max(0, -0.46 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) + tex(x, y), x, y));
      }
  }
  // 別の層に描いて輪郭を付け、本体へ重ねる
  function part(draw, edge = INK, e = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const t = edge ? e : 0;
    for (let y = Math.max(1, by0 - t); y <= Math.min(N - 2, by1 + t); y++)
      for (let x = Math.max(1, bx0 - t); x <= Math.min(N - 2, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= t; k++)
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
      }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部品は一度だけ描いて再利用する
  const kept = {};
  function still(id, draw, edge = INK, e = 1) {
    let s = kept[id];
    if (!s) {
      const back = main.slice();
      main.fill(0);
      part(draw, edge, e);
      const idx = [], col = [];
      for (let i = 0; i < main.length; i++) if (main[i]) { idx.push(i); col.push(main[i]); }
      s = kept[id] = [Int32Array.from(idx), Uint32Array.from(col)];
      main.set(back);
    }
    const a = s[0], b = s[1];
    for (let i = 0; i < a.length; i++) main[a[i]] = b[i];
  }
  // t は 0〜47。n は1周あたりの往復回数
  const sn = (t, n = 1, ph = 0) => Math.sin(t / 48 * TAU * n + ph);
  const frac = v => v - Math.floor(v);
  function star(x, y, r, c, edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.max(0, Math.round((r - Math.abs(i)) * 0.3));
        rect(x + i, y - w, 1, 2 * w + 1, c);
        rect(x - w, y + i, 2 * w + 1, 1, c);
      }
      rect(x - 1, y - 1, 3, 3, rgb("#ffffff"));
    }, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y0, h, t, ph, amp = 4) {
    const k = frac(t / 48 + ph), c = R("b9b4d0 dcd9ea fbfaff");
    const len = Math.round(h * 0.55 * Math.sin(Math.PI * k));
    if (len < 4) return;
    part(() => {
      for (let i = 0; i < len; i++) {
        const y = y0 - k * h * 0.55 - i, u = i / len;
        const xx = x + Math.sin(y * 0.14 + ph * 9) * amp;
        const w = u < 0.2 || u > 0.8 ? 1 : u < 0.35 || u > 0.65 ? 2 : 3;
        rect(xx, y, w, 1, c[w - 1]);
      }
    }, rgb("#8d86a8"));
  }

  const art = t => {
    const black = R("15111f 221d30 332d45 4a4461 68627e 8e89a4");
    const steel = R("2e3148 484d66 686e88 8c94aa b4bccc dde3ec ffffff");
    const water = R("0c2a5c 10417e 1560a4 1e85c6 34aede 6ad4ee b4f2fa ffffff");
    const beat = sn(t, 4);
    // 黒いスピーカー台
    still("speaker", () => {
      poly([[28, 84], [136, 84], [130, 128], [34, 128]], cyl(26, 138, black, TX.brush));
      oval(82, 128, 48, 13, cyl(26, 138, black));
      for (let y = 106; y < 134; y += 4) for (let x = 40 + ((y >> 2) & 1) * 2; x < 126; x += 4) {
        if (((x - 82) / 46) ** 2 + ((y - 118) / 18) ** 2 < 1) { rect(x, y, 2, 2, black[0]); px(x + 1, y + 2, black[4]); }
      }
      rect(40, 135, 14, 8, black[2]); rect(110, 135, 14, 8, black[2]);
      rect(40, 135, 14, 2, black[4]); rect(110, 135, 14, 2, black[4]);
    });
    still("knob", () => {
      oval(82, 120, 11, 9, ball(82, 120, 12, 10, steel));
      line(82, 120, 87, 114, black[0], 2);
    });
    part(() => oval(46, 115, 3, 3, beat > 0 ? rgb("#62f2ff") : rgb("#1d7c96")));
    part(() => oval(118, 115, 3, 3, beat > 0 ? rgb("#1d7c96") : rgb("#62f2ff")));
    // 水盤のふち
    still("dish", () => {
      oval(82, 78, 68, 40, grad(30, 45, 134, 118, steel, 0.55, 0.15, TX.brush));
      oval(82, 70, 68, 39, grad(24, 34, 140, 106, steel, 0.98, 0.35, TX.brush));
      ring(82, 70, 63, 35, 2, grad(24, 34, 140, 106, steel, 0.25, 0.95));
      oval(82, 71, 60, 32, steel[1]);
    });
    // 定常波の水面
    part(() => {
      for (let y = 41; y <= 102; y++) for (let x = 24; x <= 140; x++) {
        const u = (x - 82) / 58, v = (y - 72) / 30, r = Math.hypot(u, v);
        if (r > 1) continue;
        const a = Math.atan2(v, u);
        const petal = Math.cos(a * 6) * Math.sin(r * 9) * (1 - r * 0.35);
        const rings = Math.cos(r * 19 - sn(t, 2) * 1.6);
        const s = petal * (0.75 + 0.25 * beat) + rings * 0.28 * (0.6 + 0.4 * sn(t, 4, 1.5));
        let l = 0.42 + s * 0.45 - v * 0.08;
        if (Math.abs(petal) < 0.07 && r > 0.15) l = 0.78 + beat * 0.12;
        if (r > 0.9) l = v < 0 ? 0.08 : 0.55;
        px(x, y, pick(water, l, x, y, 0.5));
      }
      const star6 = [];
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * TAU - Math.PI / 2, k = i & 1 ? 0.22 : 0.56 + 0.06 * beat;
        star6.push([82 + Math.cos(a) * 58 * k, 72 + Math.sin(a) * 30 * k]);
      }
      star6.push(star6[0]);
      path(star6, water[6], 2);
      oval(82, 72, 7 + beat, 4 + beat * 0.6, water[5]);
      oval(81, 71, 3, 2, water[7]);
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * TAU - Math.PI / 2;
        const x = 82 + Math.cos(a) * 40, y = 72 + Math.sin(a) * 21;
        oval(x, y, 3 + (beat > 0 ? 1 : 0), 2, water[6]); px(x - 1, y - 1, water[7]);
      }
    }, rgb("#0b1f45"));
    // 跳ねる水滴
    for (let i = 0; i < 6; i++) {
      const k = frac(t / 48 * 2 + i * 0.37), x = 40 + i * 17, y = 62 - Math.sin(k * Math.PI) * (20 + (i % 3) * 8) + (i === 0 || i === 5 ? 8 : 0);
      if (k > 0.1 && k < 0.9) part(() => { oval(x, y, 2, 3, water[5]); px(x - 1, y - 1, water[7]); }, rgb("#17518c"));
    }
    // 振動線
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) {
      const r = i * 6 + frac(t / 12) * 3;
      const x = 82 + s * (59 + r);
      path(bez([x - s * 4, 108], [x, 114], [x, 124], [x - s * 4, 130]), water[4 - i], 2);
    }
  };

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!frames[f]) {
      main.fill(0);
      art(f);
      frames[f] = main.slice();
    }
    screen.set(frames[f]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cymatics_water_dish_hi;
},
function(){
const river_pothole_whirlpool_hi = (() => {
  // 渦が丸い穴を穿った渓流の甌穴岩盤　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const TAU = Math.PI * 2;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#251a2e");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function ring(cx, cy, rx, ry, w, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
      const u = x - cx, v = y - cy;
      if ((u / (rx + 0.3)) ** 2 + (v / (ry + 0.3)) ** 2 > 1) continue;
      if (rx > w && ry > w && (u / (rx - w + 0.3)) ** 2 + (v / (ry - w + 0.3)) ** 2 <= 1) continue;
      px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t, k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      out.push([a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3]);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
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
  function pick(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 質感は明るさの増減
  const TX = {
    none: () => 0,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.3 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.07 ? -0.18 : 0),
    wood: (x, y) => { const w = (y + noise(x * 0.05, y * 0.12) * 9) % 6; return (w < 1.1 ? -0.17 : w < 2.1 ? 0.07 : 0) + (noise(x * 0.08, y * 0.9) - 0.5) * 0.16; },
    woodV: (x, y) => TX.wood(y, x),
    brush: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.18,
    fur: (x, y) => (noise(x * 0.85 + y * 0.2, y * 0.25) - 0.5) * 0.3,
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04),
    velvet: (x, y) => (hash(x, y) > 0.8 ? 0.2 : hash(x, y) < 0.18 ? -0.16 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.14
  };
  // 左上光源の球面
  function ball(cx, cy, rx, ry, ramp, tex = TX.none) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.16 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.68 * z);
      if (v > 0.5 && u * u + v * v > 0.74) l += 0.12;
      return pick(ramp, l + tex(x, y), x, y);
    };
  }
  // 縦向き円柱（x0〜x1）
  function cyl(x0, x1, ramp, tex = TX.none) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, 0.1 + 0.85 * Math.max(0, Math.cos((u + 0.38) * 1.2)) + (u > 0.86 ? 0.12 : 0) + tex(x, y), x, y);
    };
  }
  // 横向き円柱（y0〜y1）
  function cylH(y0, y1, ramp, tex = TX.none) {
    return (x, y) => {
      const v = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, 0.1 + 0.85 * Math.max(0, Math.cos((v + 0.42) * 1.2)) + (v > 0.86 ? 0.12 : 0) + tex(x, y), x, y);
    };
  }
  // 直線グラデーション。始点が明るさ a、終点が b
  function grad(x0, y0, x1, y1, ramp, a = 0.9, b = 0.2, tex = TX.none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      return pick(ramp, a + (b - a) * t + tex(x, y), x, y);
    };
  }
  // 太さが変化する丸棒（立体陰影つき）
  function limb(x0, y0, r0, x1, y1, r1, ramp, tex = TX.none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, M = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++)
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const w = r0 + (r1 - r0) * s + 0.3, u = (x - x0 - s * dx) / w, v = (y - y0 - s * dy) / w, q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, pick(ramp, 0.16 + 0.82 * Math.max(0, -0.46 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) + tex(x, y), x, y));
      }
  }
  // 別の層に描いて輪郭を付け、本体へ重ねる
  function part(draw, edge = INK, e = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const t = edge ? e : 0;
    for (let y = Math.max(1, by0 - t); y <= Math.min(N - 2, by1 + t); y++)
      for (let x = Math.max(1, bx0 - t); x <= Math.min(N - 2, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= t; k++)
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
      }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部品は一度だけ描いて再利用する
  const kept = {};
  function still(id, draw, edge = INK, e = 1) {
    let s = kept[id];
    if (!s) {
      const back = main.slice();
      main.fill(0);
      part(draw, edge, e);
      const idx = [], col = [];
      for (let i = 0; i < main.length; i++) if (main[i]) { idx.push(i); col.push(main[i]); }
      s = kept[id] = [Int32Array.from(idx), Uint32Array.from(col)];
      main.set(back);
    }
    const a = s[0], b = s[1];
    for (let i = 0; i < a.length; i++) main[a[i]] = b[i];
  }
  // t は 0〜47。n は1周あたりの往復回数
  const sn = (t, n = 1, ph = 0) => Math.sin(t / 48 * TAU * n + ph);
  const frac = v => v - Math.floor(v);
  function star(x, y, r, c, edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.max(0, Math.round((r - Math.abs(i)) * 0.3));
        rect(x + i, y - w, 1, 2 * w + 1, c);
        rect(x - w, y + i, 2 * w + 1, 1, c);
      }
      rect(x - 1, y - 1, 3, 3, rgb("#ffffff"));
    }, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y0, h, t, ph, amp = 4) {
    const k = frac(t / 48 + ph), c = R("b9b4d0 dcd9ea fbfaff");
    const len = Math.round(h * 0.55 * Math.sin(Math.PI * k));
    if (len < 4) return;
    part(() => {
      for (let i = 0; i < len; i++) {
        const y = y0 - k * h * 0.55 - i, u = i / len;
        const xx = x + Math.sin(y * 0.14 + ph * 9) * amp;
        const w = u < 0.2 || u > 0.8 ? 1 : u < 0.35 || u > 0.65 ? 2 : 3;
        rect(xx, y, w, 1, c[w - 1]);
      }
    }, rgb("#8d86a8"));
  }

  const art = t => {
    const rock = R("2c2834 423d4a 5c5662 77727a 948f92 b3adaa d3ccc4");
    const water = R("0d3148 12506a 1a748c 279cae 4cc4c8 8ae4da d4fbf2 ffffff");
    const moss = R("243c1e 3b5e26 588430 7fa83e aecc58");
    still("rock", () => {
      poly([[19, 90], [23, 62], [40, 45], [66, 38], [101, 36], [128, 46], [146, 65], [146, 94], [140, 118], [122, 135], [88, 143], [50, 138], [26, 124]],
        grad(20, 40, 145, 140, rock, 0.55, 0.12, TX.stone));
      poly([[13, 84], [20, 62], [39, 47], [67, 40], [101, 38], [129, 48], [148, 66], [151, 86], [134, 106], [100, 119], [58, 118], [28, 106]],
        grad(20, 38, 150, 115, rock, 0.95, 0.45, TX.stone));
      for (const c of [[[18, 100], [30, 112], [34, 125]], [[60, 119], [64, 128], [58, 137]], [[118, 113], [126, 122], [124, 132]], [[140, 74], [132, 80], [146, 92]], [[30, 58], [40, 62], [38, 68]], [[104, 38], [110, 46], [122, 47]]]) {
        path(c, rock[0]); path(c.map(p => [p[0] + 1, p[1] + 1]), rock[5]);
      }
    });
    still("hole", () => {
      oval(81, 79, 49, 31, grad(40, 50, 120, 112, rock, 0.15, 0.95, TX.stone));
      oval(82, 82, 45, 27, grad(40, 55, 120, 110, rock, 0.05, 0.6, TX.stone));
    }, rock[0]);
    // 渦
    part(() => {
      for (let y = 60; y <= 108; y++) for (let x = 40; x <= 124; x++) {
        const u = (x - 82) / 42, v = (y - 85) / 23, r = Math.hypot(u, v);
        if (r > 1 || ((x - 82) / 45) ** 2 + ((y - 82) / 27) ** 2 > 1) continue;
        const a = Math.atan2(v, u);
        const s = Math.sin(a * 3 + r * 11 - t / 48 * TAU * 3);
        let l = 0.14 + r * 0.42 + s * 0.2 * Math.min(1, r * 2);
        if (s > 0.9 && r > 0.25 && r < 0.92) l = 0.9;
        if (r > 0.92 && v < 0) l = 0.1;
        if (r < 0.16) l = 0.02;
        px(x, y, pick(water, l, x, y, 0.5));
      }
    }, rgb("#0c2436"));
    // 回る小石
    const pebbles = [[R("5a3826 8a5c3a bc8c58 e6c08a"), 7], [R("46465a 6c6c82 9a9aac cacad4"), 6], [R("6a2e2a 9c4a3a cc7454 eea67c"), 5], [R("3e4a3a 61735a 90a47e c2d0aa"), 5]];
    for (let i = 0; i < 4; i++) {
      const a = t / 48 * TAU + i * TAU / 4, x = 82 + Math.cos(a) * 20, y = 86 + Math.sin(a) * 11;
      const [c, r] = pebbles[i];
      part(() => oval(x, y, r, r * 0.72, ball(x, y, r + 1, r * 0.72 + 1, c, TX.grain)));
      part(() => { for (let k = 1; k < 6; k++) oval(82 + Math.cos(a - k * 0.13) * 25, 86 + Math.sin(a - k * 0.13) * 14, 1, 0.5, water[6]); }, 0);
    }
    // 流れ込みと白泡
    part(() => {
      poly([[24, 47], [42, 40], [63, 62], [54, 70]], (x, y) => pick(water, 0.55 + 0.3 * Math.sin((x + y) * 0.45 - t / 48 * TAU * 4) + (noise(x * 0.4, y * 0.4) - 0.5) * 0.4, x, y, 0.4));
    }, rgb("#14526e"));
    for (let i = 0; i < 14; i++) {
      const k = frac(t / 48 * 2 + i * 0.173), a = 3.9 + k * 2.4 + i * 0.06;
      const x = 82 + Math.cos(a) * (39 - (i % 3) * 5), y = 85 + Math.sin(a) * (21 - (i % 3) * 3);
      const r = 1 + (1 - k) * 2.4;
      part(() => { oval(x, y, r, r * 0.8, water[6]); px(x - 1, y - 1, water[7]); }, water[3]);
    }
    for (let i = 0; i < 5; i++) {
      const k = frac(t / 48 * 2 + i * 0.2);
      part(() => oval(58 + i * 3 + k * 9, 64 - Math.sin(k * Math.PI) * (9 + i * 2) + k * 9, 1.5, 1.5, water[6]), water[2]);
    }
    // 苔と草
    still("moss", () => {
      for (const [x, y, r] of [[133, 56, 9], [142, 63, 7], [125, 52, 6], [27, 107, 8], [36, 113, 6], [20, 100, 5]]) oval(x, y, r, r * 0.6, ball(x, y, r + 1, r * 0.6 + 1, moss, TX.velvet));
    }, moss[0]);
    part(() => {
      for (let i = -3; i <= 3; i++) {
        const sw = sn(t, 1, i) * 2;
        path(bez([132 + i, 56], [133 + i * 2, 46], [133 + i * 4 + sw, 40], [134 + i * 5 + sw, 38 + Math.abs(i) * 3], 10), moss[2 + (i & 1) * 2], 2);
      }
    }, moss[0]);
  };

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!frames[f]) {
      main.fill(0);
      art(f);
      frames[f] = main.slice();
    }
    screen.set(frames[f]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return river_pothole_whirlpool_hi;
},
function(){
const bg_tea_house_moon_window_hi = (() => {
  // 丸窓に紅葉と満月が映る静かな茶室景　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const TAU = Math.PI * 2;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#251a2e");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function ring(cx, cy, rx, ry, w, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
      const u = x - cx, v = y - cy;
      if ((u / (rx + 0.3)) ** 2 + (v / (ry + 0.3)) ** 2 > 1) continue;
      if (rx > w && ry > w && (u / (rx - w + 0.3)) ** 2 + (v / (ry - w + 0.3)) ** 2 <= 1) continue;
      px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t, k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      out.push([a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3]);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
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
  function pick(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 質感は明るさの増減
  const TX = {
    none: () => 0,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.3 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.07 ? -0.18 : 0),
    wood: (x, y) => { const w = (y + noise(x * 0.05, y * 0.12) * 9) % 6; return (w < 1.1 ? -0.17 : w < 2.1 ? 0.07 : 0) + (noise(x * 0.08, y * 0.9) - 0.5) * 0.16; },
    woodV: (x, y) => TX.wood(y, x),
    brush: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.18,
    fur: (x, y) => (noise(x * 0.85 + y * 0.2, y * 0.25) - 0.5) * 0.3,
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04),
    velvet: (x, y) => (hash(x, y) > 0.8 ? 0.2 : hash(x, y) < 0.18 ? -0.16 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.14
  };
  // 左上光源の球面
  function ball(cx, cy, rx, ry, ramp, tex = TX.none) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.16 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.68 * z);
      if (v > 0.5 && u * u + v * v > 0.74) l += 0.12;
      return pick(ramp, l + tex(x, y), x, y);
    };
  }
  // 縦向き円柱（x0〜x1）
  function cyl(x0, x1, ramp, tex = TX.none) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, 0.1 + 0.85 * Math.max(0, Math.cos((u + 0.38) * 1.2)) + (u > 0.86 ? 0.12 : 0) + tex(x, y), x, y);
    };
  }
  // 横向き円柱（y0〜y1）
  function cylH(y0, y1, ramp, tex = TX.none) {
    return (x, y) => {
      const v = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, 0.1 + 0.85 * Math.max(0, Math.cos((v + 0.42) * 1.2)) + (v > 0.86 ? 0.12 : 0) + tex(x, y), x, y);
    };
  }
  // 直線グラデーション。始点が明るさ a、終点が b
  function grad(x0, y0, x1, y1, ramp, a = 0.9, b = 0.2, tex = TX.none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      return pick(ramp, a + (b - a) * t + tex(x, y), x, y);
    };
  }
  // 太さが変化する丸棒（立体陰影つき）
  function limb(x0, y0, r0, x1, y1, r1, ramp, tex = TX.none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, M = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++)
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const w = r0 + (r1 - r0) * s + 0.3, u = (x - x0 - s * dx) / w, v = (y - y0 - s * dy) / w, q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, pick(ramp, 0.16 + 0.82 * Math.max(0, -0.46 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) + tex(x, y), x, y));
      }
  }
  // 別の層に描いて輪郭を付け、本体へ重ねる
  function part(draw, edge = INK, e = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const t = edge ? e : 0;
    for (let y = Math.max(1, by0 - t); y <= Math.min(N - 2, by1 + t); y++)
      for (let x = Math.max(1, bx0 - t); x <= Math.min(N - 2, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= t; k++)
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
      }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部品は一度だけ描いて再利用する
  const kept = {};
  function still(id, draw, edge = INK, e = 1) {
    let s = kept[id];
    if (!s) {
      const back = main.slice();
      main.fill(0);
      part(draw, edge, e);
      const idx = [], col = [];
      for (let i = 0; i < main.length; i++) if (main[i]) { idx.push(i); col.push(main[i]); }
      s = kept[id] = [Int32Array.from(idx), Uint32Array.from(col)];
      main.set(back);
    }
    const a = s[0], b = s[1];
    for (let i = 0; i < a.length; i++) main[a[i]] = b[i];
  }
  // t は 0〜47。n は1周あたりの往復回数
  const sn = (t, n = 1, ph = 0) => Math.sin(t / 48 * TAU * n + ph);
  const frac = v => v - Math.floor(v);
  function star(x, y, r, c, edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.max(0, Math.round((r - Math.abs(i)) * 0.3));
        rect(x + i, y - w, 1, 2 * w + 1, c);
        rect(x - w, y + i, 2 * w + 1, 1, c);
      }
      rect(x - 1, y - 1, 3, 3, rgb("#ffffff"));
    }, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y0, h, t, ph, amp = 4) {
    const k = frac(t / 48 + ph), c = R("b9b4d0 dcd9ea fbfaff");
    const len = Math.round(h * 0.55 * Math.sin(Math.PI * k));
    if (len < 4) return;
    part(() => {
      for (let i = 0; i < len; i++) {
        const y = y0 - k * h * 0.55 - i, u = i / len;
        const xx = x + Math.sin(y * 0.14 + ph * 9) * amp;
        const w = u < 0.2 || u > 0.8 ? 1 : u < 0.35 || u > 0.65 ? 2 : 3;
        rect(xx, y, w, 1, c[w - 1]);
      }
    }, rgb("#8d86a8"));
  }

  const art = t => {
    const wall = R("5a3c2e 7a543a 9a704a b88e5e d0aa76 e4c692");
    const wood = R("24140f 3c2016 5a3020 7c462a a0623a c08450");
    const sky = R("151236 1e1c4c 2b2a64 3e3c7e 585696");
    const moon = R("c8761c e89c24 fcc23a ffdb62 ffee9a fffbd8");
    const leaf = R("5a0c16 8a1420 bc2224 e23c28 f86c30 ffa44a");
    const cx = 82, cy = 72, r = 52;
    still("wall", () => {
      rect(10, 10, 144, 144, grad(20, 10, 130, 150, wall, 0.8, 0.35, TX.stone));
      for (let i = 0; i < 260; i++) {
        const x = 12 + hash(i, 3) * 138, y = 12 + hash(i, 7) * 108;
        line(x, y, x + 3, y - 1, wall[hash(i, 9) > 0.5 ? 5 : 2]);
      }
      rect(10, 10, 144, 8, cylH(10, 18, wood, TX.wood));
      rect(10, 18, 7, 108, cyl(10, 17, wood, TX.woodV));
      rect(147, 18, 7, 108, cyl(147, 154, wood, TX.woodV));
      rect(10, 126, 144, 6, cylH(126, 132, wood, TX.wood));
      // 畳
      rect(10, 132, 144, 22, grad(0, 132, 0, 154, R("3e4a1e 5a6a28 7a8a34 9aa646 b8c05e"), 0.8, 0.3, TX.weave));
      for (const x of [50, 112]) { rect(x, 132, 5, 22, rgb("#2e2438")); for (let y = 134; y < 154; y += 4) px(x + 2, y, rgb("#c8a44a")); }
      oval(cx, cy, r + 6, r + 6, ball(cx, cy, r + 30, r + 30, wood, TX.wood));
      ring(cx, cy, r + 3, r + 3, 1, wood[0]);
    });
    still("sky", () => {
      oval(cx, cy, r, r, grad(0, cy - r, 0, cy + r, sky, 0.1, 0.95));
      for (let i = 0; i < 34; i++) {
        const x = cx - r + hash(i, 1) * r * 2, y = cy - r + hash(i, 2) * r * 1.3;
        if (Math.hypot(x - cx, y - cy) < r - 4) px(x, y, rgb(i % 3 ? "#9a98d0" : "#e8e6ff"));
      }
      // 遠山
      for (let x = cx - r; x <= cx + r; x++) {
        const top = 101 + Math.sin(x * 0.07) * 6 + noise(x * 0.12, 4) * 7;
        for (let y = Math.round(top); y <= cy + r; y++) if (Math.hypot(x - cx, y - cy) <= r) px(x, y, rgb(y < top + 2 ? "#4a3a6c" : y < 112 ? "#2c2048" : "#1c1432"));
      }
    }, wood[0]);
    // 月の光輪と満月
    const glow = Math.round(sn(t));
    part(() => {
      ring(95, 58, 27 + glow, 27 + glow, 2, (x, y) => (x + y) & 1 ? rgb("#8a78a0") : 0);
      ring(95, 58, 24 + glow, 24 + glow, 2, rgb("#c49a6a"));
    }, 0);
    still("moon", () => {
      oval(95, 58, 21, 21, ball(92, 55, 30, 30, moon, TX.grain));
      for (const [x, y, a] of [[89, 52, 5], [103, 62, 4], [94, 69, 3], [101, 49, 2]]) { oval(x, y, a, a * 0.8, moon[2]); px(x + 1, y + 1, moon[4]); }
    }, rgb("#a86a30"));
    // 紅葉の枝
    const maple = (x, y, s, a, c) => {
      const p = [];
      const k = [1, 0.42, 0.95, 0.4, 0.75, 0.3, 0.3, 0.3, 0.75, 0.4, 0.95, 0.42];
      for (let i = 0; i < 12; i++) {
        const q = a + i / 12 * TAU;
        p.push([x + Math.cos(q) * s * k[i], y + Math.sin(q) * s * k[i]]);
      }
      part(() => {
        poly(p, grad(x - s, y - s, x + s, y + s, c, 0.95, 0.3));
        for (const i of [0, 2, 10, 4, 8]) line(x, y, (x * 0.35 + p[i][0] * 0.65), (y * 0.35 + p[i][1] * 0.65), c[1]);
      }, leaf[0]);
    };
    part(() => {
      path(bez([30, 40], [50, 34], [62, 46], [84, 34]), wood[2], 3);
      path(bez([48, 37], [52, 52], [46, 60], [48, 76]), wood[2], 2);
      path(bez([66, 39], [74, 46], [72, 52], [80, 56]), wood[1], 2);
      path(bez([33, 39], [50, 33], [62, 45], [84, 33]), wood[4]);
    }, wood[0]);
    const spots = [[40, 45, 10, 1.7], [52, 30, 11, -1.2], [68, 36, 9, -0.6], [84, 33, 10, 0.2], [45, 62, 9, 2.2], [50, 78, 11, 1.5], [37, 58, 8, 3], [63, 50, 8, 1], [79, 58, 8, 0.7], [58, 40, 8, 2], [72, 28, 7, -1.8], [39, 33, 8, 3.6]];
    spots.forEach(([x, y, s, a], i) => maple(x + sn(t, 1, i) * 1.2, y + sn(t, 2, i) * 0.6, s, a + sn(t, 1, i * 2) * 0.12, i % 3 === 0 ? leaf.slice(1) : leaf));
    // 舞い落ちる葉
    for (let i = 0; i < 4; i++) {
      const k = frac(t / 48 + i * 0.27);
      const x = 52 + i * 20 + Math.sin(k * TAU * 1.5 + i) * 7, y = 40 + k * 76;
      if (Math.hypot(x - cx, y - cy) < r - 5) maple(x, y, 5, k * TAU * 2 + i, leaf.slice(2));
    }
    // 障子（窓の左側に半分引かれている）
    still("shoji", () => {
      const paper = R("b8a488 d6c4a4 eadcba f8eed0");
      for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x < 56; x++) {
        if (Math.hypot(x - cx, y - cy) > r) continue;
        px(x, y, pick(paper, 0.85 - (56 - x) * 0.008 - (y - 20) * 0.002 + TX.grain(x, y) * 0.6, x, y));
      }
      for (let x = 34; x < 56; x += 10) for (let y = cy - r; y <= cy + r; y++) if (Math.hypot(x - cx, y - cy) <= r) rect(x, y, 2, 1, wood[3]);
      for (let y = 34; y < 120; y += 14) for (let x = cx - r; x < 56; x++) if (Math.hypot(x - cx, y - cy) <= r) rect(x, y, 1, 2, wood[3]);
      for (let y = cy - r; y <= cy + r; y++) if (Math.hypot(56 - cx, y - cy) <= r) rect(55, y, 3, 1, wood[2]);
    }, 0);
    // 障子に映る葉影
    for (const [x, y, s] of [[44, 48, 7], [38, 76, 6], [48, 94, 5]]) {
      const ox = sn(t, 1, y) * 2;
      poly([[x + ox, y - s], [x + ox + 2, y - 2], [x + ox + s, y - 1], [x + ox + 2, y + 2], [x + ox + 3, y + s], [x + ox - 1, y + 2], [x + ox - s, y + 3], [x + ox - 3, y - 1]], (a, b) => (a + b) & 1 ? rgb("#a8876a") : 0);
    }
    // 花入れ
    still("vase", () => {
      oval(132, 138, 16, 3, rgb("#2c2418"));
      oval(132, 126, 10, 11, ball(132, 126, 11, 12, R("14242c 1e3c48 2e5a66 478488 78b4ac b8e0d0"), TX.grain));
      rect(128, 110, 9, 8, cyl(128, 136, R("1e3c48 2e5a66 478488 78b4ac")));
      rect(126, 109, 13, 3, rgb("#78b4ac"));
    });
    part(() => {
      path(bez([132, 110], [132, 98], [138, 94], [142, 86]), rgb("#4a6a28"), 2);
      path(bez([131, 110], [128, 102], [124, 100], [122, 94]), rgb("#5a7a2c"), 1);
    }, wood[0]);
    part(() => { oval(142, 85, 5, 4, ball(142, 85, 6, 5, R("8a1c4a c22e62 ee5c84 ffa0b4"))); px(142, 84, rgb("#ffe060")); oval(121, 92, 3, 2, rgb("#ee5c84")); }, leaf[0]);
  };

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!frames[f]) {
      main.fill(0);
      art(f);
      frames[f] = main.slice();
    }
    screen.set(frames[f]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_tea_house_moon_window_hi;
},
function(){
const ui_enchant_rune_anvil_hi = (() => {
  // 武器へ属性を宿す魔法付与の刻印UI　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const TAU = Math.PI * 2;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#251a2e");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function ring(cx, cy, rx, ry, w, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
      const u = x - cx, v = y - cy;
      if ((u / (rx + 0.3)) ** 2 + (v / (ry + 0.3)) ** 2 > 1) continue;
      if (rx > w && ry > w && (u / (rx - w + 0.3)) ** 2 + (v / (ry - w + 0.3)) ** 2 <= 1) continue;
      px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t, k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      out.push([a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3]);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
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
  function pick(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 質感は明るさの増減
  const TX = {
    none: () => 0,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.3 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.07 ? -0.18 : 0),
    wood: (x, y) => { const w = (y + noise(x * 0.05, y * 0.12) * 9) % 6; return (w < 1.1 ? -0.17 : w < 2.1 ? 0.07 : 0) + (noise(x * 0.08, y * 0.9) - 0.5) * 0.16; },
    woodV: (x, y) => TX.wood(y, x),
    brush: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.18,
    fur: (x, y) => (noise(x * 0.85 + y * 0.2, y * 0.25) - 0.5) * 0.3,
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04),
    velvet: (x, y) => (hash(x, y) > 0.8 ? 0.2 : hash(x, y) < 0.18 ? -0.16 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.14
  };
  // 左上光源の球面
  function ball(cx, cy, rx, ry, ramp, tex = TX.none) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.16 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.68 * z);
      if (v > 0.5 && u * u + v * v > 0.74) l += 0.12;
      return pick(ramp, l + tex(x, y), x, y);
    };
  }
  // 縦向き円柱（x0〜x1）
  function cyl(x0, x1, ramp, tex = TX.none) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, 0.1 + 0.85 * Math.max(0, Math.cos((u + 0.38) * 1.2)) + (u > 0.86 ? 0.12 : 0) + tex(x, y), x, y);
    };
  }
  // 横向き円柱（y0〜y1）
  function cylH(y0, y1, ramp, tex = TX.none) {
    return (x, y) => {
      const v = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, 0.1 + 0.85 * Math.max(0, Math.cos((v + 0.42) * 1.2)) + (v > 0.86 ? 0.12 : 0) + tex(x, y), x, y);
    };
  }
  // 直線グラデーション。始点が明るさ a、終点が b
  function grad(x0, y0, x1, y1, ramp, a = 0.9, b = 0.2, tex = TX.none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      return pick(ramp, a + (b - a) * t + tex(x, y), x, y);
    };
  }
  // 太さが変化する丸棒（立体陰影つき）
  function limb(x0, y0, r0, x1, y1, r1, ramp, tex = TX.none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, M = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++)
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const w = r0 + (r1 - r0) * s + 0.3, u = (x - x0 - s * dx) / w, v = (y - y0 - s * dy) / w, q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, pick(ramp, 0.16 + 0.82 * Math.max(0, -0.46 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) + tex(x, y), x, y));
      }
  }
  // 別の層に描いて輪郭を付け、本体へ重ねる
  function part(draw, edge = INK, e = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const t = edge ? e : 0;
    for (let y = Math.max(1, by0 - t); y <= Math.min(N - 2, by1 + t); y++)
      for (let x = Math.max(1, bx0 - t); x <= Math.min(N - 2, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= t; k++)
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
      }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部品は一度だけ描いて再利用する
  const kept = {};
  function still(id, draw, edge = INK, e = 1) {
    let s = kept[id];
    if (!s) {
      const back = main.slice();
      main.fill(0);
      part(draw, edge, e);
      const idx = [], col = [];
      for (let i = 0; i < main.length; i++) if (main[i]) { idx.push(i); col.push(main[i]); }
      s = kept[id] = [Int32Array.from(idx), Uint32Array.from(col)];
      main.set(back);
    }
    const a = s[0], b = s[1];
    for (let i = 0; i < a.length; i++) main[a[i]] = b[i];
  }
  // t は 0〜47。n は1周あたりの往復回数
  const sn = (t, n = 1, ph = 0) => Math.sin(t / 48 * TAU * n + ph);
  const frac = v => v - Math.floor(v);
  function star(x, y, r, c, edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.max(0, Math.round((r - Math.abs(i)) * 0.3));
        rect(x + i, y - w, 1, 2 * w + 1, c);
        rect(x - w, y + i, 2 * w + 1, 1, c);
      }
      rect(x - 1, y - 1, 3, 3, rgb("#ffffff"));
    }, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y0, h, t, ph, amp = 4) {
    const k = frac(t / 48 + ph), c = R("b9b4d0 dcd9ea fbfaff");
    const len = Math.round(h * 0.55 * Math.sin(Math.PI * k));
    if (len < 4) return;
    part(() => {
      for (let i = 0; i < len; i++) {
        const y = y0 - k * h * 0.55 - i, u = i / len;
        const xx = x + Math.sin(y * 0.14 + ph * 9) * amp;
        const w = u < 0.2 || u > 0.8 ? 1 : u < 0.35 || u > 0.65 ? 2 : 3;
        rect(xx, y, w, 1, c[w - 1]);
      }
    }, rgb("#8d86a8"));
  }

  const art = t => {
    const silver = R("262a44 3c425e 5a627e 808aa2 aab4c4 d2dae4 f6faff");
    const gem = R("0e2670 1444a8 1c6cd8 2a9cf4 5cccff aaeeff ffffff");
    const gold = R("8a4a10 c07a18 eeae28 ffd850 fff6b0");
    const bob = Math.round(sn(t) * 4);
    const orbit = (i, back) => {
      const a = t / 48 * TAU + i * TAU / 3;
      if ((Math.sin(a) < 0) !== back) return;
      const x = 82 + Math.cos(a) * 52, y = 52 + Math.sin(a) * 17;
      for (let k = 1; k < 7; k++) {
        const q = a - k * 0.11;
        rect(82 + Math.cos(q) * 52, 52 + Math.sin(q) * 17, k < 3 ? 2 : 1, k < 3 ? 2 : 1, gold[Math.max(1, 4 - (k >> 1))]);
      }
      star(x, y, back ? 6 : 9, gold[3], rgb("#6a3410"));
    };
    // 床の魔法陣
    part(() => {
      oval(82, 138, 66, 14, (x, y) => (x + y) & 1 ? rgb("#1a2a68") : 0);
      ring(82, 138, 66, 14, 2, rgb("#2a7ae0"));
      ring(82, 138, 55, 11, 1, rgb("#5ccfff"));
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * TAU + t / 48 * TAU / 6;
        const x = 82 + Math.cos(a) * 60, y = 138 + Math.sin(a) * 12.5;
        rect(x - 1, y - 1, 3, 2, gem[5]);
      }
    }, rgb("#12184a"));
    orbit(0, true); orbit(1, true); orbit(2, true);
    // 銀の金床
    still("anvil", () => {
      poly([[52, 134], [56, 126], [66, 122], [68, 110], [96, 110], [98, 122], [108, 126], [112, 134]], grad(56, 108, 110, 138, silver, 0.8, 0.15, TX.brush));
      rect(52, 134, 61, 5, cylH(134, 140, silver));
      poly([[50, 97], [122, 97], [122, 105], [104, 111], [96, 113], [68, 113], [60, 108]], grad(70, 96, 100, 116, silver, 0.7, 0.2, TX.brush));
      poly([[50, 97], [34, 98], [22, 93], [50, 91]], grad(40, 90, 44, 100, silver, 0.95, 0.35));
      poly([[50, 90], [122, 90], [122, 98], [50, 98]], cylH(88, 102, silver, TX.brush));
      poly([[50, 90], [56, 85], [126, 85], [122, 90]], grad(56, 84, 122, 92, silver, 0.98, 0.72, TX.brush));
      poly([[122, 90], [126, 85], [126, 93], [122, 98]], silver[2]);
      line(51, 90, 121, 90, silver[6]);
      rect(108, 87, 6, 2, silver[1]);
    });
    // 側面の刻印が左から順に光る
    for (let i = 0; i < 4; i++) {
      const on = Math.floor(t / 6) % 4 === i;
      const x = 62 + i * 14, c = on ? gem[6] : gem[3];
      part(() => {
        const shapes = [[[0, 8], [3, 0], [6, 8]], [[0, 0], [6, 4], [0, 8], [0, 0]], [[0, 0], [6, 8], [6, 0], [0, 8]], [[3, 0], [3, 8], [0, 3], [6, 3]]];
        path(shapes[i].map(p => [x + p[0], 101 + p[1]]), c, on ? 2 : 1);
      }, on ? gem[2] : silver[1]);
    }
    // 火花
    for (let i = 0; i < 14; i++) {
      const k = frac(t / 48 * 2 + i * 0.29), s = i & 1 ? 1 : -1;
      const x = 82 + s * (6 + (i % 7) * 5.4) * k * 1.3, y = 86 - Math.sin(k * 2.4) * (18 + (i % 5) * 5);
      if (k < 0.85) part(() => { line(x, y, x - s * 2, y + 3 * (k < 0.55 ? 1 : -1), gem[4]); rect(x, y, 2, 2, gem[6]); }, gem[1]);
    }
    // 浮かぶ菱形結晶
    part(() => {
      const y = 48 + bob;
      poly([[82, y - 32], [60, y - 6], [82, y + 30], [104, y - 6]], gem[3]);
      poly([[82, y - 32], [60, y - 6], [72, y - 4]], gem[5]);
      poly([[82, y - 32], [72, y - 4], [92, y - 4]], grad(72, y - 30, 90, y - 4, gem, 0.98, 0.6));
      poly([[82, y - 32], [92, y - 4], [104, y - 6]], gem[3]);
      poly([[60, y - 6], [72, y - 4], [82, y + 30]], gem[2]);
      poly([[72, y - 4], [92, y - 4], [82, y + 30]], grad(72, y - 4, 92, y + 26, gem, 0.66, 0.3));
      poly([[92, y - 4], [104, y - 6], [82, y + 30]], gem[1]);
      for (const p of [[[82, y - 32], [72, y - 4], [82, y + 30]], [[82, y - 32], [92, y - 4], [82, y + 30]], [[60, y - 6], [72, y - 4], [92, y - 4], [104, y - 6]]]) path(p, gem[5]);
      const g = frac(t / 24) * 60 - 8;
      for (let k = 0; k < 4; k++) line(62 + g + k, y - 26, 48 + g + k, y + 20, (a, b) => cur[b * N + a] ? gem[6] : 0);
      oval(75, y - 15, 2, 4, gem[6]);
    }, gem[0]);
    orbit(0, false); orbit(1, false); orbit(2, false);
    // 光の柱の粒
    for (let i = 0; i < 4; i++) {
      const k = frac(t / 48 * 2 + i / 4);
      rect(74 + i * 5, 84 - k * 8, 2, 3, gem[4]);
    }
  };

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!frames[f]) {
      main.fill(0);
      art(f);
      frames[f] = main.slice();
    }
    screen.set(frames[f]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_enchant_rune_anvil_hi;
}
]);
