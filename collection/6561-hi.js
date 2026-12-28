window.pixelBatch("6561-hi",[
function(){
const iced_matcha_lemonade_hi = (() => {
  // 抹茶とレモンの二層ソーダ　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], memo = {}, colors = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let c = colors[h];
    if (!c) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 素材：暗い順の色（中間色を自動で追加）、質感、光沢
  function M(list, tex, sh) {
    const k = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < k.length - 1; i++) r.push(k[i], mix(k[i], k[i + 1], 0.5));
    r.push(k[k.length - 1]);
    return { r, tex: tex || null, sh: sh || 0 };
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
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function tone(m, t, x, y) {
    const r = m.r, n = r.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * n + (bayer(x, y) - 0.5) * 0.75);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function mark(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = C(c); mark(x, y, x, y);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), ya = Math.max(2, Math.floor(y0));
    const xb = Math.min(N - 3, Math.ceil(x1)), yb = Math.min(N - 3, Math.ceil(y1));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) cur[y * N + x] = c; }
  }
  // 左上からの光で法線を陰影にする
  function lit(m, nx, ny, nz, x, y) {
    let t = 0.14 + 0.8 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * nz);
    if (ny > 0.4 && nz < 0.55) t += 0.11;
    if (m.sh) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.95) t += (h - 0.95) * 9 * m.sh; }
    return tone(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const flat = typeof m === "object" ? 0 : C(m);
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "object" ? 0 : C(m);
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || lit(m, ex / w, ey / w, Math.sqrt(1 - d), x, y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // tf を渡すと明るさを直接指定。省略時は面の勾配と面取り
  function poly(p, m, tf) {
    const flat = typeof m === "object" ? 0 : C(m);
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (x, y) => {
      if (!inside(p, x + 0.01, y + 0.01)) return 0;
      if (flat) return flat;
      if (tf) return tone(m, tf(x, y), x, y);
      let t = 0.76 - 0.42 * ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55);
      if (!inside(p, x - 1.2, y - 1.6)) t += 0.2;
      else if (!inside(p, x + 1.4, y + 1.8)) t -= 0.2;
      return tone(m, t, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const W = w || 1, h = (W - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W === 1) px(x, y, c);
      else for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) if (W < 3 || (a - h) ** 2 + (b - h) ** 2 <= h * h + 0.6) px(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる（edge: false で輪郭なし）
  function part(draw, edge) {
    const target = cur, layer = pool.pop() || new Uint32Array(N * N);
    const s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    const ink = C("#1d0f2b"), fixed = edge ? C(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (layer[i]) { target[i] = layer[i]; layer[i] = 0; continue; }
        if (edge === false) continue;
        const n = layer[i - N] || layer[i - 1] || layer[i + 1] || layer[i + N];
        if (n) target[i] = fixed || mix(n, ink, 0.68);
      }
    }
    layer.fill(0); pool.push(layer);
    if (bx1 >= bx0) { bx0 = Math.min(s0, bx0 - 1); by0 = Math.min(s1, by0 - 1); bx1 = Math.max(s2, bx1 + 1); by1 = Math.max(s3, by1 + 1); }
    else { bx0 = s0; by0 = s1; bx1 = s2; by1 = s3; }
  }
  // 動かない部分は一度だけ描いて使い回す。shift(y) で行ごとに揺らせる
  function cache(key, draw, dx, dy, shift) {
    let L = memo[key];
    if (!L) {
      const prev = cur, buf = new Uint32Array(N * N);
      cur = buf; draw(); cur = prev;
      const at = [], col = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) { at.push(i); col.push(buf[i]); }
      L = memo[key] = { at: Int32Array.from(at), col: Uint32Array.from(col) };
    }
    const ox = Math.round(dx || 0), oy = Math.round(dy || 0);
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], y = (i / N | 0) + oy, x = i % N + ox + (shift ? shift(i / N | 0) : 0);
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) cur[y * N + x] = L.col[k];
    }
    mark(2, 2, N - 3, N - 3);
  }
  function glint(x, y, r, core, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, core || "#ffffff"); px(x, y + i, core || "#ffffff"); }
      const k = Math.max(0, Math.floor(r / 3));
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, "#ffffff");
    }, edge || "#d0902c");
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  const TX = {
    soft: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.09,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.09 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.21 + noise(x * 0.035, y * 0.08) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => { const w = x * 0.23 + noise(x * 0.09, y * 0.035) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.1; },
    leather: (x, y) => (noise(x * 0.55, y * 0.55) - noise(x * 0.55 - 0.45, y * 0.55 - 0.45)) * 0.34 + (hash(x, y) > 0.94 ? -0.09 : 0),
    velvet: (x, y) => (noise(x * 0.13, y * 0.045) - 0.5) * 0.36 + (hash(x, y) - 0.5) * 0.1,
    brushed: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.2,
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.045 ? -0.14 : 0),
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.35) - 0.5) * 0.2
  };

  const LEM = M("b8700c dc9c10 f4c21c ffdc34 ffee68 fff9b0", TX.soft);
  const MAT = M("0e2a14 163e1c 225a24 34762c 4c9238 72b048 a4d064", TX.soft);
  const ICE = M("8cc4c0 b4e0dc d4f2ee ecfcfa ffffff", null, 1);
  const STRAW = M("7a1430 b42440 e4405a ff7080 ffaab0", null, 1);
  const PEEL = M("b87808 e8a80c ffd018 ffe848 fff8a0", TX.grain, 0.6);
  const LEAF = M("10401e 1c6028 2e8232 4ea43c 7cc64a b4e46c", TX.grain, 0.5);
  const Y0 = 40, Y1 = 143;
  function half(y) { return 40 - (y - Y0) / (Y1 - Y0) * 9; }
  function body(x, y, f, t) {
    const h = half(y), u = (x - 80) / h;
    if (u < -1 || u > 1) return 0;
    const bot = Y1 + 6 * Math.sqrt(1 - u * u);
    const surf = 55 + 6 * Math.sqrt(1 - u * u);
    if (y < surf - 12 * Math.sqrt(1 - u * u) || y > bot) return 0;
    const light = Math.max(0, Math.cos((u + 0.35) * 1.3)) * 0.42;
    if (y < surf) return tone(MAT, 0.62 + light * 0.3 + Math.sin(x * 0.23 + y * 0.6 + t) * Math.sin(x * 0.11 - y * 0.31 - t) * 0.12, x, y);
    const wave = 93 + Math.sin(x * 0.11 + t) * 3 + Math.sin(x * 0.37 - t) * 2 + Math.sin(x * 0.71 + 2) * 1.6;
    const swirl = 0.5 + 0.42 * Math.sin(x * 0.19 + Math.sin(y * 0.13 + t) * 2.2) * Math.sin(y * 0.22 - t + x * 0.06);
    if (y < wave + (swirl > 0.55 ? (swirl - 0.55) * 46 : 0)) return tone(MAT, 0.06 + light + (y - 60) / 130 + (swirl - 0.5) * 0.3 + (u > 0.86 ? 0.2 : 0), x, y);
    if (y < wave + 4) return tone(LEM, 0.1 + light * 0.3 + swirl * 0.3, x, y);
    return tone(LEM, 0.36 + light + (y - 96) / 260 + (u > 0.86 ? 0.22 : 0) + (y > Y1 - 2 ? -0.18 : 0), x, y);
  }
  function cube(cx, cy, s, a) {
    const c = Math.cos(a) * s, d = Math.sin(a) * s;
    const p = [[cx - c, cy - d], [cx + d, cy - c], [cx + c, cy + d], [cx - d, cy + c]];
    part(() => poly(p, ICE, (x, y) => 0.55 - (x - cx + y - cy) / (s * 4) + (Math.abs(x - cx - y + cy) < 2 ? 0.3 : 0)), "#4c9490");
    path([p[0], p[1]].map(v => [v[0] * 0.8 + cx * 0.2, v[1] * 0.8 + cy * 0.2]), "#ffffff", 2);
  }
  function scene(f, t) {
    cache("straw-back", () => part(() => cap(98, 16, 82, 66, 3.8, 3.8, STRAW), "#3c0818"));
    part(() => scan(38, 36, 122, 150, (x, y) => body(x, y, f, t)), "#1c4438");
    const bob = Math.round(Math.sin(t) * 1.5);
    cube(65, 57 - bob, 10, 0.3); cube(94, 60 + bob, 9, -0.5); cube(80, 68 - bob, 8, 0.8);
    for (let i = 0; i < 24; i++) {
      const u = ((f * (1 + (i % 2)) + i * 11) % 48) / 48;
      const y = 141 - u * (70 + hash(i, 3) * 10);
      const x = 80 + (hash(i, 7) * 2 - 1) * (half(y) - 6) + Math.sin(u * TAU * 2 + i) * 1.5;
      const r = i % 5 === 0 ? 2 : i % 2;
      if (r === 2) { arc(x, y, 2.4, 2.4, 0, TAU, y > 94 ? "#fffde0" : "#c8ec98"); px(x - 1, y - 1, "#ffffff"); }
      else { px(x, y, y > 94 ? "#ffffff" : "#c0e890"); if (r) px(x, y - 1, y > 94 ? "#fff8b0" : "#90c860"); }
    }
    cache("rim", () => {
      arc(80, Y0, 41, 9, 0, TAU, "#1c4438", 4);
      arc(80, Y0, 41, 9, 0, TAU, "#dcf4f0", 2);
      arc(80, Y0, 41, 9, 0.3, 2.8, "#ffffff", 2);
      for (const s of [-1, 1]) {
        line(80 + s * 41, Y0 + 1, 80 + s * half(58), 58, "#1c4438", 3);
        line(80 + s * 40, Y0 + 1, 80 + s * (half(58) - 1), 58, "#dcf4f0", 2);
      }
      line(47, 58, 53, 134, "#ffffff", 3); line(52, 66, 53, 80, "#ffffff", 2);
      line(110, 70, 106, 130, "#fffbd8", 2);
      arc(80, 143, 26, 5, 0.3, 2.8, "#fff6a0", 2);
      part(() => cap(101, 7 + 3, 96, 24, 3.8, 3.8, STRAW), "#3c0818");
      part(() => cap(96, 24, 89, 46, 3.8, 3.8, STRAW), "#3c0818");
      for (let k = 0; k < 4; k++) line(97 - k * 3, 17 + k * 9, 102 - k * 3, 19 + k * 9, "#ffffff", 2);
      part(() => ell(116, 41, 20, 20, PEEL), "#5a3804");
      ell(116, 41, 17, 17, "#fffbe0");
      for (let k = 0; k < 8; k++) {
        const a = k * TAU / 8 + 0.2;
        poly([[116 + Math.cos(a) * 2, 41 + Math.sin(a) * 2], [116 + Math.cos(a - 0.3) * 15, 41 + Math.sin(a - 0.3) * 15], [116 + Math.cos(a) * 16, 41 + Math.sin(a) * 16], [116 + Math.cos(a + 0.3) * 15, 41 + Math.sin(a + 0.3) * 15]], LEM, (x, y) => 0.7 - Math.hypot(x - 116, y - 41) / 60 + (hash(x, y) - 0.5) * 0.3);
      }
      line(103, 49, 111, 45, "#1c4438", 2);
      part(() => poly([[46, 39], [34, 37], [28, 28], [37, 25], [46, 30]], LEAF), "#0a2a14");
      part(() => poly([[48, 38], [42, 28], [46, 19], [54, 24], [54, 33]], LEAF), "#0a2a14");
      line(46, 38, 34, 31, "#b4e46c"); line(49, 36, 47, 24, "#b4e46c");
    });
    for (let k = 0; k < 6; k++) {
      const x = 50 + hash(k, 13) * 56, y = 102 + hash(k, 17) * 34;
      const s = pulse((f + k * 8) % 48, 0, 5, 7, 14);
      if (s > 0.35) { px(x, y, "#ffffff"); if (s > 0.7) { px(x + 1, y, "#ffffff"); px(x - 1, y, "#ffffff"); px(x, y - 1, "#ffffff"); px(x, y + 1, "#ffffff"); } }
    }
    glint(46, 62, 6 * pulse(f, 4, 10, 12, 18), "#ffffff", "#3c8c80");
    glint(128, 30, 5 * pulse(f, 28, 33, 35, 41));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f * TAU / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return iced_matcha_lemonade_hi;
},
function(){
const windup_crawling_turtle_hi = (() => {
  // ぜんまいの歩くカメ玩具　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], memo = {}, colors = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let c = colors[h];
    if (!c) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 素材：暗い順の色（中間色を自動で追加）、質感、光沢
  function M(list, tex, sh) {
    const k = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < k.length - 1; i++) r.push(k[i], mix(k[i], k[i + 1], 0.5));
    r.push(k[k.length - 1]);
    return { r, tex: tex || null, sh: sh || 0 };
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
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function tone(m, t, x, y) {
    const r = m.r, n = r.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * n + (bayer(x, y) - 0.5) * 0.75);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function mark(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = C(c); mark(x, y, x, y);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), ya = Math.max(2, Math.floor(y0));
    const xb = Math.min(N - 3, Math.ceil(x1)), yb = Math.min(N - 3, Math.ceil(y1));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) cur[y * N + x] = c; }
  }
  // 左上からの光で法線を陰影にする
  function lit(m, nx, ny, nz, x, y) {
    let t = 0.14 + 0.8 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * nz);
    if (ny > 0.4 && nz < 0.55) t += 0.11;
    if (m.sh) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.95) t += (h - 0.95) * 9 * m.sh; }
    return tone(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const flat = typeof m === "object" ? 0 : C(m);
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "object" ? 0 : C(m);
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || lit(m, ex / w, ey / w, Math.sqrt(1 - d), x, y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // tf を渡すと明るさを直接指定。省略時は面の勾配と面取り
  function poly(p, m, tf) {
    const flat = typeof m === "object" ? 0 : C(m);
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (x, y) => {
      if (!inside(p, x + 0.01, y + 0.01)) return 0;
      if (flat) return flat;
      if (tf) return tone(m, tf(x, y), x, y);
      let t = 0.76 - 0.42 * ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55);
      if (!inside(p, x - 1.2, y - 1.6)) t += 0.2;
      else if (!inside(p, x + 1.4, y + 1.8)) t -= 0.2;
      return tone(m, t, x, y);
    });
  }
  // 角丸の板。bev は面取り幅
  function rr(x0, y0, w, h, r, m, bev) {
    const flat = typeof m === "object" ? 0 : C(m), x1 = x0 + w - 1, y1 = y0 + h - 1, B = bev === undefined ? 3 : bev;
    scan(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || y < y0 || x > x1 || y > y1) return 0;
      const ex = x - Math.max(x0 + r, Math.min(x1 - r, x)), ey = y - Math.max(y0 + r, Math.min(y1 - r, y));
      const d = Math.hypot(ex, ey);
      if (d > r + 0.35) return 0;
      if (flat) return flat;
      const l = x - x0, rt = x1 - x, up = y - y0, dn = y1 - y;
      let e = Math.min(l, rt, up, dn), nx = 0, ny = 0;
      if (ex && ey) { e = Math.min(e, r - d); nx = ex / d; ny = ey / d; }
      else if (e === up) ny = -1; else if (e === l) nx = -1; else if (e === dn) ny = 1; else nx = 1;
      let t = 0.66 - 0.2 * (up / h) - 0.1 * (l / w);
      if (e < B) t += (1 - e / (B + 0.5)) * (-0.26 * nx - 0.36 * ny);
      return tone(m, t, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const W = w || 1, h = (W - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W === 1) px(x, y, c);
      else for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) if (W < 3 || (a - h) ** 2 + (b - h) ** 2 <= h * h + 0.6) px(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t * t * t)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる（edge: false で輪郭なし）
  function part(draw, edge) {
    const target = cur, layer = pool.pop() || new Uint32Array(N * N);
    const s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    const ink = C("#1d0f2b"), fixed = edge ? C(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (layer[i]) { target[i] = layer[i]; layer[i] = 0; continue; }
        if (edge === false) continue;
        const n = layer[i - N] || layer[i - 1] || layer[i + 1] || layer[i + N];
        if (n) target[i] = fixed || mix(n, ink, 0.68);
      }
    }
    layer.fill(0); pool.push(layer);
    if (bx1 >= bx0) { bx0 = Math.min(s0, bx0 - 1); by0 = Math.min(s1, by0 - 1); bx1 = Math.max(s2, bx1 + 1); by1 = Math.max(s3, by1 + 1); }
    else { bx0 = s0; by0 = s1; bx1 = s2; by1 = s3; }
  }
  // 動かない部分は一度だけ描いて使い回す。shift(y) で行ごとに揺らせる
  function cache(key, draw, dx, dy, shift) {
    let L = memo[key];
    if (!L) {
      const prev = cur, buf = new Uint32Array(N * N);
      cur = buf; draw(); cur = prev;
      const at = [], col = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) { at.push(i); col.push(buf[i]); }
      L = memo[key] = { at: Int32Array.from(at), col: Uint32Array.from(col) };
    }
    const ox = Math.round(dx || 0), oy = Math.round(dy || 0);
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], y = (i / N | 0) + oy, x = i % N + ox + (shift ? shift(i / N | 0) : 0);
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) cur[y * N + x] = L.col[k];
    }
    mark(2, 2, N - 3, N - 3);
  }
  function glint(x, y, r, core, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, core || "#ffffff"); px(x, y + i, core || "#ffffff"); }
      const k = Math.max(0, Math.floor(r / 3));
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, "#ffffff");
    }, edge || "#d0902c");
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  const TX = {
    soft: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.09,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.09 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.21 + noise(x * 0.035, y * 0.08) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => { const w = x * 0.23 + noise(x * 0.09, y * 0.035) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.1; },
    leather: (x, y) => (noise(x * 0.55, y * 0.55) - noise(x * 0.55 - 0.45, y * 0.55 - 0.45)) * 0.34 + (hash(x, y) > 0.94 ? -0.09 : 0),
    velvet: (x, y) => (noise(x * 0.13, y * 0.045) - 0.5) * 0.36 + (hash(x, y) - 0.5) * 0.1,
    brushed: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.2,
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.045 ? -0.14 : 0),
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.35) - 0.5) * 0.2
  };

  const SHELL = M("0c3a20 135426 1f722c 33923a 54b044 84cc50 bce86c", TX.soft, 1.2);
  const SKIN = M("2a5c1c 3f7e26 5ca234 80c244 a8da5c d2f088", TX.grain, 0.7);
  const BELLY = M("8c5408 ba7c10 e4a820 ffd040 ffe878 fff6b8", TX.soft, 1);
  const STAR = M("c07808 eca810 ffd428 ffee6c fffbc8", null, 1);
  const METAL = M("333c54 56627e 8490ac b4c0d6 e0e8f6 ffffff", TX.brushed, 1.4);
  const CX = 82, CY = 98;
  function star(x, y, r, a, sy) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const q = a - Math.PI / 2 + i * Math.PI / 5, rr0 = i % 2 ? r * 0.46 : r;
      p.push([x + Math.cos(q) * rr0, y + Math.sin(q) * rr0 * sy]);
    }
    part(() => poly(p, STAR, (px0, py) => 0.66 - (px0 - x + py - y) / (r * 4)), "#6a4204");
    for (let i = 0; i < 10; i += 2) line(x, y, p[i][0] * 0.8 + x * 0.2, p[i][1] * 0.8 + y * 0.2, i < 5 ? "#c88c10" : "#fff6b0");
  }
  function leg(x, y, phase, t, far) {
    const s = Math.sin(t * 3 + phase), lift = Math.max(0, Math.cos(t * 3 + phase)) * (far ? 4 : 6);
    const fx = x + s * 7, fy = y - lift;
    part(() => { cap(x, y - 18, fx, fy - 4, 8, 8.6, SKIN); ell(fx - 2, fy - 2, 10.5, 6.5, SKIN); }, "#12300c");
    for (let k = 0; k < 3; k++) part(() => ell(fx - 10 + k * 5, fy + 1, 1.8, 2.2, BELLY), "#4a3004");
    if (!far) for (const d of [[1, -12], [-3, -9], [3, -7]]) ell(x + (fx - x) * 0.5 + d[0], y + d[1] - lift * 0.5, 1.4, 1.1, "#3f7e26");
  }
  function scene(f, t) {
    const bob = Math.round(Math.abs(Math.sin(t * 3)) * 2);
    leg(65, 130, Math.PI, t, true);
    leg(114, 129, 0, t, true);
    cache("tail", () => part(() => poly([[128, 108], [146, 114], [130, 120]], SKIN), "#12300c"), 0, -bob);
    cache("head", () => {
      part(() => cap(52, 106, 34, 90, 12, 13, SKIN), "#12300c");
      part(() => ell(31, 81, 20, 18, SKIN), "#12300c");
      arc(46, 103, 11, 8, 0.2, 2.2, "#3f7e26", 2);
      part(() => ell(28, 77, 6.6, 8, M("aab4c8 d8e0ee ffffff")), "#12300c");
      ell(26.5, 78, 4.2, 5.6, "#1c1430"); ell(26, 80, 2.6, 2.4, "#4a2c50");
      ell(25, 75.5, 2, 2, "#ffffff"); px(29, 81, "#d8f0ff");
      ell(37, 88, 4.6, 3, "#ff9c78"); px(35, 87, "#ffd0b8");
      curve([[13, 87], [19, 91], [27, 91]], "#12300c", 2);
      px(15, 78, "#12300c"); px(16, 78, "#12300c");
      arc(31, 81, 16, 14, 3.7, 4.8, "#e8f8a8", 2);
    }, 0, -bob);
    cache("shell", () => {
      const dome = () => scan(44, 48, 138, 112, (x, y) => {
        const u = (x - 91) / 45, v = (y - 110) / 60;
        if (v > 0 || u * u + v * v > 1) return 0;
        const nz = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return lit(SHELL, u, v * 0.92, nz, x, y);
      });
      part(dome, "#04200e");
      const seams = [[[50, 92], [62, 82], [66, 66], [78, 54]], [[62, 82], [72, 90], [73, 108]], [[66, 66], [76, 70]], [[108, 70], [120, 63]], [[112, 90], [122, 80], [132, 82]], [[112, 90], [111, 108]], [[122, 80], [120, 63], [108, 53]], [[78, 54], [92, 58], [108, 53]], [[72, 90], [92, 96], [112, 90]], [[92, 96], [92, 109]], [[92, 50], [92, 58]]];
      for (const s of seams) { curve(s.map(p => [p[0] + 1, p[1] + 1]), "#7cc850"); curve(s, "#0c3a1a", 2); }
      star(92, 75, 20, 0, 0.92);
      star(59, 96, 7, -0.3, 1); star(125, 96, 7, 0.3, 1); star(72, 64, 5, -0.5, 1);
      arc(91, 110, 39, 52, 3.55, 4.15, "#d8f8a0", 3);
      ell(70, 61, 2, 2, "#ffffff");
      part(() => rr(42, 106, 99, 14, 7, BELLY, 5), "#4a2c04");
      for (let x = 53; x < 134; x += 13) { line(x, 109, x, 117, "#ba7c10", 2); line(x + 2, 109, x + 2, 116, "#fff6b8"); }
    }, 0, -bob);
    cache("socket", () => { part(() => ell(116, 99, 9, 9, METAL), "#141a30"); ell(116, 99, 4, 4, "#333c54"); }, 0, -bob);
    leg(58, 144, 0, t, false);
    leg(108, 144, Math.PI, t, false);
    const a = f * TAU / 24, k = Math.cos(a), w = Math.max(2.4, Math.abs(k) * 11);
    const ky = 99 - bob;
    part(() => cap(116, ky, 134, ky - 6, 3.6, 3.6, METAL), "#141a30");
    for (const s of [-1, 1]) {
      const y = ky - 7 + s * 11 * (Math.sin(a) < 0 ? 1 : 0.96);
      part(() => ell(137, y, w, 9.5, METAL, 0.25), "#141a30");
      if (w > 5) ell(137, y, w * 0.45, 4, "#56627e", 0.25);
    }
    part(() => ell(135, ky - 7, 4.4, 4.4, METAL), "#141a30");
    px(134, ky - 9, "#ffffff");
    if (f % 24 < 12) { arc(137, ky - 7, 17, 23, -0.5, 0.35, "#8090b0", 2); }
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 8) % 24) / 24;
      if (u < 0.75) { const x = 128 + u * 20, y = 141 - Math.sin(u * 3) * 6; part(() => ell(x, y, 3.4 * (1 - u), 2.6 * (1 - u), "#e8d8b8"), "#a08868"); }
    }
    glint(76, 58 - bob, 6 * pulse(f, 10, 15, 17, 23), "#ffffff", "#3c8c30");
    glint(136, 80 - bob, 5 * pulse(f, 32, 37, 38, 44), "#ffffff", "#6070a0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f * TAU / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return windup_crawling_turtle_hi;
},
function(){
const archery_arm_guard_hi = (() => {
  // 革製のアーチェリー腕当て　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], memo = {}, colors = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let c = colors[h];
    if (!c) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 素材：暗い順の色（中間色を自動で追加）、質感、光沢
  function M(list, tex, sh) {
    const k = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < k.length - 1; i++) r.push(k[i], mix(k[i], k[i + 1], 0.5));
    r.push(k[k.length - 1]);
    return { r, tex: tex || null, sh: sh || 0 };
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
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function tone(m, t, x, y) {
    const r = m.r, n = r.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * n + (bayer(x, y) - 0.5) * 0.75);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function mark(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = C(c); mark(x, y, x, y);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), ya = Math.max(2, Math.floor(y0));
    const xb = Math.min(N - 3, Math.ceil(x1)), yb = Math.min(N - 3, Math.ceil(y1));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) cur[y * N + x] = c; }
  }
  // 左上からの光で法線を陰影にする
  function lit(m, nx, ny, nz, x, y) {
    let t = 0.14 + 0.8 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * nz);
    if (ny > 0.4 && nz < 0.55) t += 0.11;
    if (m.sh) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.95) t += (h - 0.95) * 9 * m.sh; }
    return tone(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const flat = typeof m === "object" ? 0 : C(m);
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "object" ? 0 : C(m);
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || lit(m, ex / w, ey / w, Math.sqrt(1 - d), x, y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // tf を渡すと明るさを直接指定。省略時は面の勾配と面取り
  function poly(p, m, tf) {
    const flat = typeof m === "object" ? 0 : C(m);
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (x, y) => {
      if (!inside(p, x + 0.01, y + 0.01)) return 0;
      if (flat) return flat;
      if (tf) return tone(m, tf(x, y), x, y);
      let t = 0.76 - 0.42 * ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55);
      if (!inside(p, x - 1.2, y - 1.6)) t += 0.2;
      else if (!inside(p, x + 1.4, y + 1.8)) t -= 0.2;
      return tone(m, t, x, y);
    });
  }
  // 角丸の板。bev は面取り幅
  function rr(x0, y0, w, h, r, m, bev) {
    const flat = typeof m === "object" ? 0 : C(m), x1 = x0 + w - 1, y1 = y0 + h - 1, B = bev === undefined ? 3 : bev;
    scan(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || y < y0 || x > x1 || y > y1) return 0;
      const ex = x - Math.max(x0 + r, Math.min(x1 - r, x)), ey = y - Math.max(y0 + r, Math.min(y1 - r, y));
      const d = Math.hypot(ex, ey);
      if (d > r + 0.35) return 0;
      if (flat) return flat;
      const l = x - x0, rt = x1 - x, up = y - y0, dn = y1 - y;
      let e = Math.min(l, rt, up, dn), nx = 0, ny = 0;
      if (ex && ey) { e = Math.min(e, r - d); nx = ex / d; ny = ey / d; }
      else if (e === up) ny = -1; else if (e === l) nx = -1; else if (e === dn) ny = 1; else nx = 1;
      let t = 0.66 - 0.2 * (up / h) - 0.1 * (l / w);
      if (e < B) t += (1 - e / (B + 0.5)) * (-0.26 * nx - 0.36 * ny);
      return tone(m, t, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const W = w || 1, h = (W - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W === 1) px(x, y, c);
      else for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) if (W < 3 || (a - h) ** 2 + (b - h) ** 2 <= h * h + 0.6) px(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t * t * t)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 部品を別の層に描き、輪郭を付けて重ねる（edge: false で輪郭なし）
  function part(draw, edge) {
    const target = cur, layer = pool.pop() || new Uint32Array(N * N);
    const s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    const ink = C("#1d0f2b"), fixed = edge ? C(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (layer[i]) { target[i] = layer[i]; layer[i] = 0; continue; }
        if (edge === false) continue;
        const n = layer[i - N] || layer[i - 1] || layer[i + 1] || layer[i + N];
        if (n) target[i] = fixed || mix(n, ink, 0.68);
      }
    }
    layer.fill(0); pool.push(layer);
    if (bx1 >= bx0) { bx0 = Math.min(s0, bx0 - 1); by0 = Math.min(s1, by0 - 1); bx1 = Math.max(s2, bx1 + 1); by1 = Math.max(s3, by1 + 1); }
    else { bx0 = s0; by0 = s1; bx1 = s2; by1 = s3; }
  }
  // 動かない部分は一度だけ描いて使い回す。shift(y) で行ごとに揺らせる
  function cache(key, draw, dx, dy, shift) {
    let L = memo[key];
    if (!L) {
      const prev = cur, buf = new Uint32Array(N * N);
      cur = buf; draw(); cur = prev;
      const at = [], col = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) { at.push(i); col.push(buf[i]); }
      L = memo[key] = { at: Int32Array.from(at), col: Uint32Array.from(col) };
    }
    const ox = Math.round(dx || 0), oy = Math.round(dy || 0);
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], y = (i / N | 0) + oy, x = i % N + ox + (shift ? shift(i / N | 0) : 0);
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) cur[y * N + x] = L.col[k];
    }
    mark(2, 2, N - 3, N - 3);
  }
  function glint(x, y, r, core, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, core || "#ffffff"); px(x, y + i, core || "#ffffff"); }
      const k = Math.max(0, Math.floor(r / 3));
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, "#ffffff");
    }, edge || "#d0902c");
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  // 斜めに走るつや。範囲内の明るい画素だけを持ち上げる
  function sweep(pos, w, x0, y0, x1, y1, amt) {
    const white = C("#fff8e0");
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x, c = cur[i];
      if (!c) continue;
      const d = Math.abs(x + y * 0.55 - pos);
      if (d < w && (c & 255) + (c >> 8 & 255) + (c >> 16 & 255) > 190) cur[i] = mix(c, white, (amt || 0.45) * (d < w * 0.45 ? 1 : 0.5));
    }
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.09,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.09 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.21 + noise(x * 0.035, y * 0.08) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => { const w = x * 0.23 + noise(x * 0.09, y * 0.035) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.1; },
    leather: (x, y) => (noise(x * 0.55, y * 0.55) - noise(x * 0.55 - 0.45, y * 0.55 - 0.45)) * 0.34 + (hash(x, y) > 0.94 ? -0.09 : 0),
    velvet: (x, y) => (noise(x * 0.13, y * 0.045) - 0.5) * 0.36 + (hash(x, y) - 0.5) * 0.1,
    brushed: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.2,
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.045 ? -0.14 : 0),
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.35) - 0.5) * 0.2
  };

  const LEA = M("2a1008 45200e 643418 884c22 a86630 c88644 e4aa64", TX.leather, 0.7);
  const PAD = M("3c1c0c 5a2c14 7a421e 9a5a2a", TX.leather);
  const RED = M("4c0814 761022 a41c2c d22e34 f04c44 ff8470", TX.leather, 1);
  const SIL = M("333a52 58627e 8a94ae bcc6da e6ecf8 ffffff", TX.brushed, 1.4);
  const PX = 82, PY = 20;
  const BANDS = [52, 86, 119];
  function halfW(y) { return 37 - (y - 24) * 0.105; }
  function scene(f, t) {
    const a = Math.sin(t) * 0.052;
    const shift = y => Math.round(-(y - PY) * a);
    cache("lace", () => {
      for (const y of BANDS) {
        const w = halfW(y);
        part(() => cap(82 - w - 10, y - 3, 82 - w + 8, y + 2, 7, 7, RED), "#2c040a");
        for (let k = 0; k < 3; k++) px(82 - w - 10 + k * 4, y - 3 + k, "#ff8470");
      }
    }, 0, 0, shift);
    cache("guard", () => {
      const out = [[82 - 38, 30], [60, 21], [82, 19], [104, 21], [120, 30], [117, 62], [112, 100], [108, 134], [98, 146], [82, 149], [66, 146], [56, 134], [52, 100], [47, 62]];
      part(() => poly(out, LEA, (x, y) => {
        const w = halfW(y), u = (x - 82) / w;
        let v = 0.14 + 0.62 * Math.max(0, Math.cos((u + 0.38) * 1.25)) - (y - 20) / 900;
        if (u > 0.88) v += 0.12;
        if (!inside(out, x - 2, y - 2)) v += 0.14; else if (!inside(out, x + 2, y + 2.5)) v -= 0.16;
        return v;
      }), "#140604");
      const st = [[50, 33], [62, 26], [82, 24], [102, 26], [114, 33], [111, 62], [106, 100], [102, 132], [95, 141], [82, 143], [69, 141], [62, 132], [58, 100], [53, 62], [50, 33]];
      path(st.map(p => [p[0] + 1, p[1] + 1]), "#2a1008", 2);
      for (let i = 0; i < st.length - 1; i++) {
        const p = st[i], q = st[i + 1], n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 7);
        for (let k = 0; k < n; k++) line(p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n, p[0] + (q[0] - p[0]) * (k + 0.55) / n, p[1] + (q[1] - p[1]) * (k + 0.55) / n, "#fcdca0");
      }
      const emb = (pts) => { path(pts.map(p => [p[0] + 1, p[1] + 1]), "#e4aa64", 2); path(pts, "#3c1808", 2); };
      emb([[70, 74], [94, 62]]); emb([[94, 62], [86, 61]]); emb([[94, 62], [91, 70]]);
      emb([[70, 74], [63, 73]]); emb([[70, 74], [68, 80]]); emb([[75, 71], [69, 70]]); emb([[75, 71], [73, 77]]);
      for (const c of [[82, 36], [82, 137]]) { emb(spline([[c[0] - 10, c[1]], [c[0], c[1] - 6], [c[0] + 10, c[1]], [c[0], c[1] + 6], [c[0] - 10, c[1]]])); ell(c[0], c[1], 2, 2, "#3c1808"); px(c[0] - 1, c[1] - 1, "#e4aa64"); }
      emb([[66, 104], [82, 110], [98, 104]]); emb([[68, 100], [82, 105], [96, 100]]);
    }, 0, 0, shift);
    cache("straps", () => {
      for (const y of BANDS) {
        const w = halfW(y);
        const band = [[82 - w - 2, y - 7], [82, y - 3], [82 + w + 2, y - 7], [82 + w + 2, y + 5], [82, y + 10], [82 - w - 2, y + 5]];
        part(() => poly(band, RED, (x, yy) => 0.16 + 0.62 * Math.max(0, Math.cos(((x - 82) / (w + 2) + 0.36) * 1.25)) + (yy - y < -3 ? 0.14 : 0)), "#2c040a");
        for (let x = 82 - w + 3; x < 82 + w - 16; x += 6) { const c = 4 * (1 - ((x - 82) / (w + 2)) ** 2); line(x, y - 7 + c + 3, x + 2, y - 7 + c + 3, "#ffc0a8"); line(x, y + 2 + c, x + 2, y + 2 + c, "#ffc0a8"); }
        const bx = 82 + w - 9;
        part(() => cap(bx + 6, y - 1, bx + 24, y + 3, 5, 4, RED), "#2c040a");
        for (let k = 0; k < 3; k++) ell(bx + 12 + k * 5, y + k, 1.2, 1.2, "#2c040a");
        part(() => { rr(bx - 9, y - 11, 19, 21, 4, SIL, 3); scan(bx - 5, y - 7, bx + 5, y + 5, (x, yy) => { cur[yy * N + x] = 0; return 0; }); }, "#141a30");
        part(() => rr(bx - 6, y - 3, 14, 4, 2, SIL, 2), "#141a30");
        line(bx - 7, y - 9, bx + 6, y - 9, "#ffffff");
      }
    }, 0, 0, shift);
    sweep(((f * 6) % 288) - 20, 6, 20, 18, 144, 152, 0.4);
    for (let i = 0; i < 3; i++) {
      const y = BANDS[i] - 8;
      glint(82 + halfW(BANDS[i]) - 12 + shift(y), y, 7 * pulse(f, 6 + i * 12, 11 + i * 12, 13 + i * 12, 19 + i * 12), "#ffffff", "#6a74a0");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f * TAU / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return archery_arm_guard_hi;
},
function(){
const stained_glass_leaf_hi = (() => {
  // ステンドグラスの紅葉飾り　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], memo = {}, colors = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let c = colors[h];
    if (!c) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 素材：暗い順の色（中間色を自動で追加）、質感、光沢
  function M(list, tex, sh) {
    const k = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < k.length - 1; i++) r.push(k[i], mix(k[i], k[i + 1], 0.5));
    r.push(k[k.length - 1]);
    return { r, tex: tex || null, sh: sh || 0 };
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
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function tone(m, t, x, y) {
    const r = m.r, n = r.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * n + (bayer(x, y) - 0.5) * 0.75);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function mark(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = C(c); mark(x, y, x, y);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), ya = Math.max(2, Math.floor(y0));
    const xb = Math.min(N - 3, Math.ceil(x1)), yb = Math.min(N - 3, Math.ceil(y1));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) cur[y * N + x] = c; }
  }
  // 左上からの光で法線を陰影にする
  function lit(m, nx, ny, nz, x, y) {
    let t = 0.14 + 0.8 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * nz);
    if (ny > 0.4 && nz < 0.55) t += 0.11;
    if (m.sh) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.95) t += (h - 0.95) * 9 * m.sh; }
    return tone(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const flat = typeof m === "object" ? 0 : C(m);
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "object" ? 0 : C(m);
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || lit(m, ex / w, ey / w, Math.sqrt(1 - d), x, y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const W = w || 1, h = (W - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W === 1) px(x, y, c);
      else for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) if (W < 3 || (a - h) ** 2 + (b - h) ** 2 <= h * h + 0.6) px(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t * t * t)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 部品を別の層に描き、輪郭を付けて重ねる（edge: false で輪郭なし）
  function part(draw, edge) {
    const target = cur, layer = pool.pop() || new Uint32Array(N * N);
    const s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    const ink = C("#1d0f2b"), fixed = edge ? C(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (layer[i]) { target[i] = layer[i]; layer[i] = 0; continue; }
        if (edge === false) continue;
        const n = layer[i - N] || layer[i - 1] || layer[i + 1] || layer[i + N];
        if (n) target[i] = fixed || mix(n, ink, 0.68);
      }
    }
    layer.fill(0); pool.push(layer);
    if (bx1 >= bx0) { bx0 = Math.min(s0, bx0 - 1); by0 = Math.min(s1, by0 - 1); bx1 = Math.max(s2, bx1 + 1); by1 = Math.max(s3, by1 + 1); }
    else { bx0 = s0; by0 = s1; bx1 = s2; by1 = s3; }
  }
  // 動かない部分は一度だけ描いて使い回す。shift(y) で行ごとに揺らせる
  function cache(key, draw, dx, dy, shift) {
    let L = memo[key];
    if (!L) {
      const prev = cur, buf = new Uint32Array(N * N);
      cur = buf; draw(); cur = prev;
      const at = [], col = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) { at.push(i); col.push(buf[i]); }
      L = memo[key] = { at: Int32Array.from(at), col: Uint32Array.from(col) };
    }
    const ox = Math.round(dx || 0), oy = Math.round(dy || 0);
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], y = (i / N | 0) + oy, x = i % N + ox + (shift ? shift(i / N | 0) : 0);
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) cur[y * N + x] = L.col[k];
    }
    mark(2, 2, N - 3, N - 3);
  }
  function glint(x, y, r, core, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, core || "#ffffff"); px(x, y + i, core || "#ffffff"); }
      const k = Math.max(0, Math.floor(r / 3));
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, "#ffffff");
    }, edge || "#d0902c");
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  const PAL = [M("9c5a04 d08a08 f4b414 ffd630 ffee70 fffcc0"), M("8c2c04 c44a08 ee7010 ff9422 ffba50 ffe0a0"), M("5c0414 8c0c1c c01c24 ea3428 ff6440 ffa078"), M("781404 ac2808 dc4410 fa6418 ff8c34 ffc070")];
  const LEAD = M("17121f 2c2638 48425a 6c6880 9c9ab0", null, 1);
  const BX = 82, BY = 112;
  const OUT = [[82, 22], [91, 42], [103, 36], [101, 63], [120, 48], [123, 60], [146, 56], [136, 78], [146, 85], [119, 101], [123, 113], [96, 110], [85, 118], [82, 120], [79, 118], [68, 110], [41, 113], [45, 101], [18, 85], [28, 78], [18, 56], [41, 60], [44, 48], [63, 63], [61, 36], [73, 42]];
  const VEINS = [[82, 25], [141, 59], [23, 59], [118, 109], [46, 109]];
  const DIRS = VEINS.map(v => Math.atan2(v[1] - BY, v[0] - BX)).sort((a, b) => a - b);
  function seg(x, y) {
    const wx = x + (noise(x * 0.07, y * 0.07) - 0.5) * 5, wy = y + (noise(x * 0.07 + 9, y * 0.07) - 0.5) * 5;
    const a = Math.atan2(wy - BY, wx - BX), r = Math.hypot(wx - BX, wy - BY);
    let k = 0;
    while (k < DIRS.length && a > DIRS[k]) k++;
    const side = k > 0 && k < DIRS.length ? (a > (DIRS[k - 1] + DIRS[k]) / 2 ? 1 : 0) : (a > 1.57 || a < -3 ? 1 : 0);
    const ring = r < 30 + side * 6 ? 0 : r < 54 + ((k + side) % 2) * 8 ? 1 : 2;
    return { id: k * 8 + side * 4 + ring, ring, k, side, r };
  }
  function scene(f, t) {
    const pulseR = ((f % 48) / 48) * 130 - 12;
    cache("cord", () => {
      curve([[82, 23], [76, 15], [82, 12], [88, 15], [82, 23]], "#3c2410", 4);
      curve([[82, 23], [76, 15], [82, 12], [88, 15], [82, 23]], "#e0a848", 2);
      part(() => ell(82, 23, 4.5, 4.5, LEAD), "#0c0814");
    });
    if (!memo.map) {
      const list = [];
      for (let y = 18; y < 124; y++) for (let x = 16; x < 150; x++) {
        if (!inside(OUT, x, y)) continue;
        const s = seg(x, y);
        const edge = seg(x + 1, y).id !== s.id || seg(x, y + 1).id !== s.id || !inside(OUT, x - 2, y) || !inside(OUT, x + 2, y) || !inside(OUT, x, y - 2) || !inside(OUT, x, y + 2);
        const pane = s.ring === 0 ? PAL[0] : s.ring === 1 ? PAL[(s.side ^ (s.k & 1)) ? 1 : 3] : PAL[(s.side ^ (s.k & 1)) ? 2 : 3];
        const u = (noise(x * 0.09 + s.id, y * 0.09) - 0.5) * 0.5 - (x - BX + y - 70) / 380 + (noise(x * 0.3, y * 0.11) - 0.5) * 0.14;
        list.push({ x, y, edge, pane, u: 0.52 + u, r: s.r });
      }
      memo.map = list;
    }
    part(() => {
      for (const p of memo.map) {
        if (p.edge) { px(p.x, p.y, LEAD.r[(p.x + p.y) % 11 < 4 ? 3 : 2]); continue; }
        const glow = Math.max(0, 1 - Math.abs(p.r - pulseR) / 14);
        px(p.x, p.y, tone(p.pane, p.u + glow * 0.26, p.x, p.y));
      }
    }, "#14060c");
    cache("veins", () => {
      for (const v of VEINS) {
        const mx = (BX + v[0]) / 2 + (v[1] > 90 ? 0 : (v[0] - BX) * 0.02), my = (BY + v[1]) / 2 - 3;
        curve([[BX, BY], [mx, my], v], "#1a1224", 5);
        curve([[BX, BY], [mx, my], v], "#6c6880", 2);
        for (const u of [0.66]) {
          const x = BX + (v[0] - BX) * u, y = BY + (v[1] - BY) * u - 2, a = Math.atan2(v[1] - BY, v[0] - BX);
          for (const s of [-1, 1]) line(x, y, x + Math.cos(a + s * 0.75) * 15 * (1.3 - u), y + Math.sin(a + s * 0.75) * 15 * (1.3 - u), "#2c2638", 2);
        }
      }
      part(() => cap(82, 110, 84, 132, 3.6, 3, LEAD), "#0c0814");
      part(() => cap(84, 132, 90, 143, 3, 2.4, LEAD), "#0c0814");
      part(() => ell(82, 113, 5, 5, M("6a3c0a cc9418 ffdc5c fff4b0", null, 1)), "#2c1404");
    });
    for (let i = 0; i < VEINS.length; i++) {
      const v = VEINS[i], d = Math.hypot(v[0] - BX, v[1] - BY);
      const u = (pulseR + 6) / d;
      for (let k = 0; k < 9; k++) {
        const q = u - k * 0.022;
        if (q > 0.02 && q < 0.96) {
          const mx = (BX + v[0]) / 2 + (v[1] > 90 ? 0 : (v[0] - BX) * 0.02), my = (BY + v[1]) / 2 - 3;
          const sp = spline([[BX, BY], [mx, my], v]), p = sp[Math.round(q * (sp.length - 1))];
          const c = k < 2 ? "#ffffff" : k < 5 ? "#ffee80" : "#ffa030";
          px(p[0], p[1], c); px(p[0] + 1, p[1], c); if (k < 4) px(p[0], p[1] + 1, c);
        }
      }
    }
    for (const h of [[77, 45], [38, 67], [120, 66], [58, 100]]) { line(h[0], h[1], h[0] - 4, h[1] + 7, "#fff4d8", 2); px(h[0] - 6, h[1] + 11, "#fff4d8"); }
    glint(100, 52, 6 * pulse(f, 14, 19, 21, 27), "#ffffff", "#c83c10");
    glint(47, 96, 5 * pulse(f, 32, 36, 38, 43), "#ffffff", "#c83c10");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f * TAU / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stained_glass_leaf_hi;
},
function(){
const bamboo_jaw_harp_hi = (() => {
  // 竹を削った素朴な口琴　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], memo = {}, colors = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let c = colors[h];
    if (!c) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 素材：暗い順の色（中間色を自動で追加）、質感、光沢
  function M(list, tex, sh) {
    const k = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < k.length - 1; i++) r.push(k[i], mix(k[i], k[i + 1], 0.5));
    r.push(k[k.length - 1]);
    return { r, tex: tex || null, sh: sh || 0 };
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
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function tone(m, t, x, y) {
    const r = m.r, n = r.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * n + (bayer(x, y) - 0.5) * 0.75);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function mark(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = C(c); mark(x, y, x, y);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), ya = Math.max(2, Math.floor(y0));
    const xb = Math.min(N - 3, Math.ceil(x1)), yb = Math.min(N - 3, Math.ceil(y1));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) cur[y * N + x] = c; }
  }
  // 左上からの光で法線を陰影にする
  function lit(m, nx, ny, nz, x, y) {
    let t = 0.14 + 0.8 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * nz);
    if (ny > 0.4 && nz < 0.55) t += 0.11;
    if (m.sh) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.95) t += (h - 0.95) * 9 * m.sh; }
    return tone(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const flat = typeof m === "object" ? 0 : C(m);
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "object" ? 0 : C(m);
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || lit(m, ex / w, ey / w, Math.sqrt(1 - d), x, y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // tf を渡すと明るさを直接指定。省略時は面の勾配と面取り
  function poly(p, m, tf) {
    const flat = typeof m === "object" ? 0 : C(m);
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (x, y) => {
      if (!inside(p, x + 0.01, y + 0.01)) return 0;
      if (flat) return flat;
      if (tf) return tone(m, tf(x, y), x, y);
      let t = 0.76 - 0.42 * ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55);
      if (!inside(p, x - 1.2, y - 1.6)) t += 0.2;
      else if (!inside(p, x + 1.4, y + 1.8)) t -= 0.2;
      return tone(m, t, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const W = w || 1, h = (W - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W === 1) px(x, y, c);
      else for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) if (W < 3 || (a - h) ** 2 + (b - h) ** 2 <= h * h + 0.6) px(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t * t * t)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる（edge: false で輪郭なし）
  function part(draw, edge) {
    const target = cur, layer = pool.pop() || new Uint32Array(N * N);
    const s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    const ink = C("#1d0f2b"), fixed = edge ? C(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (layer[i]) { target[i] = layer[i]; layer[i] = 0; continue; }
        if (edge === false) continue;
        const n = layer[i - N] || layer[i - 1] || layer[i + 1] || layer[i + N];
        if (n) target[i] = fixed || mix(n, ink, 0.68);
      }
    }
    layer.fill(0); pool.push(layer);
    if (bx1 >= bx0) { bx0 = Math.min(s0, bx0 - 1); by0 = Math.min(s1, by0 - 1); bx1 = Math.max(s2, bx1 + 1); by1 = Math.max(s3, by1 + 1); }
    else { bx0 = s0; by0 = s1; bx1 = s2; by1 = s3; }
  }
  // 動かない部分は一度だけ描いて使い回す。shift(y) で行ごとに揺らせる
  function cache(key, draw, dx, dy, shift) {
    let L = memo[key];
    if (!L) {
      const prev = cur, buf = new Uint32Array(N * N);
      cur = buf; draw(); cur = prev;
      const at = [], col = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) { at.push(i); col.push(buf[i]); }
      L = memo[key] = { at: Int32Array.from(at), col: Uint32Array.from(col) };
    }
    const ox = Math.round(dx || 0), oy = Math.round(dy || 0);
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], y = (i / N | 0) + oy, x = i % N + ox + (shift ? shift(i / N | 0) : 0);
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) cur[y * N + x] = L.col[k];
    }
    mark(2, 2, N - 3, N - 3);
  }
  function glint(x, y, r, core, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, core || "#ffffff"); px(x, y + i, core || "#ffffff"); }
      const k = Math.max(0, Math.floor(r / 3));
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, "#ffffff");
    }, edge || "#d0902c");
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  // 斜めに走るつや。範囲内の明るい画素だけを持ち上げる
  function sweep(pos, w, x0, y0, x1, y1, amt) {
    const white = C("#fff8e0");
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x, c = cur[i];
      if (!c) continue;
      const d = Math.abs(x + y * 0.55 - pos);
      if (d < w && (c & 255) + (c >> 8 & 255) + (c >> 16 & 255) > 190) cur[i] = mix(c, white, (amt || 0.45) * (d < w * 0.45 ? 1 : 0.5));
    }
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.09,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.09 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.21 + noise(x * 0.035, y * 0.08) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => { const w = x * 0.23 + noise(x * 0.09, y * 0.035) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.1; },
    leather: (x, y) => (noise(x * 0.55, y * 0.55) - noise(x * 0.55 - 0.45, y * 0.55 - 0.45)) * 0.34 + (hash(x, y) > 0.94 ? -0.09 : 0),
    velvet: (x, y) => (noise(x * 0.13, y * 0.045) - 0.5) * 0.36 + (hash(x, y) - 0.5) * 0.1,
    brushed: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.2,
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.045 ? -0.14 : 0),
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.35) - 0.5) * 0.2
  };

  const BAM = M("24420c 3a6214 58841c 7ea62a a6c440 ccdc68 eaf4a0", TX.brushed, 0.9);
  const CUT = M("7a6420 a89038 d0b858 ecd880 faecac", TX.grain);
  const REED = M("5a7010 8ca024 bccc48 e0e878 f8fcb4", TX.brushed, 1);
  const RED = M("5e0f22 9a1c2c d03438 f66c52 ffa488", TX.grain, 1);
  const ANG = -0.36, OX = 82, OY = 84;
  const ca = Math.cos(ANG), sa = Math.sin(ANG);
  function P(u, v) { return [OX + u * ca - v * sa, OY + u * sa + v * ca]; }
  function local(x, y) { return [(x - OX) * ca + (y - OY) * sa, -(x - OX) * sa + (y - OY) * ca]; }
  function scene(f, t) {
    const pull = pulse(f % 24, 0, 6, 7, 10);
    const env = f % 24 < 7 ? 0 : Math.max(0, 1 - (f % 24 - 7) / 16);
    const vib = Math.round(Math.sin(f * Math.PI * 0.5 + 0.8) * 5 * env);
    for (let k = 0; k < 3; k++) {
      const age = (f % 24 - 7 - k * 4 + 24) % 24;
      const r = 24 + age * 2.6;
      if (age > 15) continue;
      const c = age < 6 ? "#1864e0" : age < 11 ? "#2ca0f0" : "#78d0f8";
      for (const s of [-1, 1]) {
        const mid = ANG + s * Math.PI / 2;
        arc(OX + Math.cos(mid) * 2, OY + Math.sin(mid) * 2, r, r, mid - 0.62, mid + 0.62, c, age < 10 ? 3 : 2);
      }
    }
    cache("frame", () => {
      const shape = [P(-70, -8), P(-62, -13), P(56, -13), P(68, -8), P(68, 8), P(56, 13), P(-62, 13), P(-70, 8)];
      part(() => {
        poly(shape, BAM, (x, y) => { const l = local(x, y), v = l[1] / 14; return 0.16 + 0.68 * Math.max(0, Math.cos((v + 0.4) * 1.25)) + (Math.abs(v + 0.5) < 0.08 ? 0.2 : 0); });
        scan(20, 30, 144, 138, (x, y) => { const l = local(x, y); if (l[0] > -40 && l[0] < 46 && Math.abs(l[1]) < 6.2 - Math.max(0, l[0] - 36) * 0.3) cur[y * N + x] = 0; return 0; });
      }, "#132406");
      for (const s of [-1, 1]) { const a = P(-40, s * 7), b = P(44, s * 7); line(a[0], a[1], b[0], b[1], s < 0 ? "#3a6214" : "#eaf4a0"); }
      for (const u of [-52, 56]) {
        const a = P(u, -13), b = P(u, 13);
        line(a[0], a[1], b[0], b[1], "#24420c", 3);
        const c = P(u + 3, -12), d = P(u + 3, 12);
        line(c[0], c[1], d[0], d[1], "#eaf4a0", 2);
      }
      const e = P(-68, 0), g = P(66, 0);
      part(() => ell(e[0], e[1], 4, 8, CUT, ANG), "#3c2c08");
      part(() => ell(g[0], g[1], 4, 8, CUT, ANG), "#3c2c08");
    });
    part(() => {
      const p = [P(-41, -4), P(-10, -3.4 + vib * 0.6), P(30, -1.6 + vib), P(38, vib * 1.1), P(30, 1.6 + vib), P(-10, 3.4 + vib * 0.6), P(-41, 4)];
      poly(p, REED, (x, y) => { const l = local(x, y); return 0.62 - (l[1] - vib * 0.6) / 14 + (l[0] > 20 ? 0.08 : 0); });
    }, "#2c3808");
    { const a = P(-36, 0), b = P(26, vib); line(a[0], a[1], b[0], b[1], "#8ca024"); }
    if (env > 0.25) for (const s of [-1, 1]) { const a = P(-4, s * 4 - vib * 0.6), b = P(30, s * 2.4 - vib); line(a[0], a[1], b[0], b[1], "#d8f088"); }
    const s0 = P(68, 0), grip = P(59 + pull * 4, 20 + pull * 3);
    curve([s0, P(68 + pull * 2, 9), grip], "#3c2c10", 4);
    curve([s0, P(68 + pull * 2, 9), grip], "#f4e4b8", 2);
    const h0 = [grip[0] - 4, grip[1] - 1], h1 = [grip[0] + 4, grip[1] + 2];
    part(() => cap(h0[0], h0[1], h1[0], h1[1], 4.6, 4.6, CUT), "#3c2c08");
    for (let k = -2; k <= 2; k++) curve([[grip[0], grip[1] + 3], [grip[0] + k * 2 + Math.sin(t * 2 + k) * 2, grip[1] + 13], [grip[0] + k * 3.4 + Math.sin(t * 2 + k) * 3, grip[1] + 24]], k % 2 ? "#d03438" : "#9a1c2c", 2);
    part(() => ell(grip[0], grip[1] + 6, 4, 3.2, RED), "#3c0816");
    const l0 = P(-68, 0);
    const loop = [l0, P(-72, 14), [P(-70, 30)[0] + Math.sin(t) * 2, P(-70, 30)[1]], P(-60, 28), P(-64, 12), l0];
    curve(loop, "#3c0816", 4);
    curve(loop, "#f66c52", 2);
    sweep(((f * 6) % 288) - 20, 5, 14, 24, 150, 140, 0.45);
    if (f % 24 >= 7 && f % 24 < 12) {
      const q = f % 24 - 7, p = P(34, vib);
      glint(p[0], p[1], 7 - q, "#fffbe0", "#2878e0");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f * TAU / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bamboo_jaw_harp_hi;
},
function(){
const natural_indigo_skein_hi = (() => {
  // 藍染めした綿糸の綛束　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], memo = {}, colors = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let c = colors[h];
    if (!c) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 素材：暗い順の色（中間色を自動で追加）、質感、光沢
  function M(list, tex, sh) {
    const k = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < k.length - 1; i++) r.push(k[i], mix(k[i], k[i + 1], 0.5));
    r.push(k[k.length - 1]);
    return { r, tex: tex || null, sh: sh || 0 };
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
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function tone(m, t, x, y) {
    const r = m.r, n = r.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * n + (bayer(x, y) - 0.5) * 0.75);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function mark(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = C(c); mark(x, y, x, y);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), ya = Math.max(2, Math.floor(y0));
    const xb = Math.min(N - 3, Math.ceil(x1)), yb = Math.min(N - 3, Math.ceil(y1));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) cur[y * N + x] = c; }
  }
  // 左上からの光で法線を陰影にする
  function lit(m, nx, ny, nz, x, y) {
    let t = 0.14 + 0.8 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * nz);
    if (ny > 0.4 && nz < 0.55) t += 0.11;
    if (m.sh) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.95) t += (h - 0.95) * 9 * m.sh; }
    return tone(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const flat = typeof m === "object" ? 0 : C(m);
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "object" ? 0 : C(m);
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || lit(m, ex / w, ey / w, Math.sqrt(1 - d), x, y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // tf を渡すと明るさを直接指定。省略時は面の勾配と面取り
  function poly(p, m, tf) {
    const flat = typeof m === "object" ? 0 : C(m);
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (x, y) => {
      if (!inside(p, x + 0.01, y + 0.01)) return 0;
      if (flat) return flat;
      if (tf) return tone(m, tf(x, y), x, y);
      let t = 0.76 - 0.42 * ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55);
      if (!inside(p, x - 1.2, y - 1.6)) t += 0.2;
      else if (!inside(p, x + 1.4, y + 1.8)) t -= 0.2;
      return tone(m, t, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const W = w || 1, h = (W - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W === 1) px(x, y, c);
      else for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) if (W < 3 || (a - h) ** 2 + (b - h) ** 2 <= h * h + 0.6) px(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t * t * t)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 部品を別の層に描き、輪郭を付けて重ねる（edge: false で輪郭なし）
  function part(draw, edge) {
    const target = cur, layer = pool.pop() || new Uint32Array(N * N);
    const s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    const ink = C("#1d0f2b"), fixed = edge ? C(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (layer[i]) { target[i] = layer[i]; layer[i] = 0; continue; }
        if (edge === false) continue;
        const n = layer[i - N] || layer[i - 1] || layer[i + 1] || layer[i + N];
        if (n) target[i] = fixed || mix(n, ink, 0.68);
      }
    }
    layer.fill(0); pool.push(layer);
    if (bx1 >= bx0) { bx0 = Math.min(s0, bx0 - 1); by0 = Math.min(s1, by0 - 1); bx1 = Math.max(s2, bx1 + 1); by1 = Math.max(s3, by1 + 1); }
    else { bx0 = s0; by0 = s1; bx1 = s2; by1 = s3; }
  }
  // 動かない部分は一度だけ描いて使い回す。shift(y) で行ごとに揺らせる
  function cache(key, draw, dx, dy, shift) {
    let L = memo[key];
    if (!L) {
      const prev = cur, buf = new Uint32Array(N * N);
      cur = buf; draw(); cur = prev;
      const at = [], col = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) { at.push(i); col.push(buf[i]); }
      L = memo[key] = { at: Int32Array.from(at), col: Uint32Array.from(col) };
    }
    const ox = Math.round(dx || 0), oy = Math.round(dy || 0);
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], y = (i / N | 0) + oy, x = i % N + ox + (shift ? shift(i / N | 0) : 0);
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) cur[y * N + x] = L.col[k];
    }
    mark(2, 2, N - 3, N - 3);
  }
  function glint(x, y, r, core, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, core || "#ffffff"); px(x, y + i, core || "#ffffff"); }
      const k = Math.max(0, Math.floor(r / 3));
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, "#ffffff");
    }, edge || "#d0902c");
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  const TX = {
    soft: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.09,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.09 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.21 + noise(x * 0.035, y * 0.08) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => { const w = x * 0.23 + noise(x * 0.09, y * 0.035) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.1; },
    leather: (x, y) => (noise(x * 0.55, y * 0.55) - noise(x * 0.55 - 0.45, y * 0.55 - 0.45)) * 0.34 + (hash(x, y) > 0.94 ? -0.09 : 0),
    velvet: (x, y) => (noise(x * 0.13, y * 0.045) - 0.5) * 0.36 + (hash(x, y) - 0.5) * 0.1,
    brushed: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.2,
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.045 ? -0.14 : 0),
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.35) - 0.5) * 0.2
  };

  const INDIGO = M("050a26 0a1444 10246a 1a3c92 265cb4 3c84d0 5cacE4 8cd2f0 c4eefa f0fcff".toLowerCase());
  const PAPER = M("a89470 ccbc98 e6d8b8 f8eed4 fffcf0", TX.grain);
  const CORD = M("8c7a5c c4b08c e8d8b4 fff4d8", TX.grain, 0.5);
  const LOBES = [];
  for (let i = 0; i < 8; i++) LOBES.push({ x: 82 + (i % 2 ? 9 : -9), y: 35 + i * 13.4, side: i % 2 ? 1 : -1, w: [17, 24, 28, 30, 30, 28, 24, 18][i] });
  function lobe(l, i, t) {
    const a = l.side * 0.62, c = Math.cos(a), s = Math.sin(a);
    const rx = l.w, ry = 12.5;
    if (!l.px) {
      l.px = [];
      for (let y = l.y - rx; y <= l.y + rx; y++) for (let x = l.x - rx - 2; x <= l.x + rx + 2; x++) {
        const X = Math.round(x), Y = Math.round(y), dx = X - l.x, dy = Y - l.y;
        const u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nz = Math.sqrt(1 - d);
        const bend = v * ry + u * u * 3 * l.side + noise(u * 2 + i, v * 3) * 1.4;
        const thread = ((bend % 3.2) + 3.2) % 3.2;
        const val = 0.76 - (Y - 20) / 126 * 0.66 + (noise((bend + 40) / 3.2, i * 5) - 0.5) * 0.16 + (nz - 0.55) * 0.34 - v * 0.1 - u * 0.05 + (thread < 1 ? -0.15 : thread < 2 ? 0.07 : 0);
        l.px.push({ x: X, y: Y, val, ph: Y * 0.085 + X * 0.04, shine: nz > 0.6 && thread >= 1 });
      }
    }
    part(() => {
      for (const p of l.px) {
        let val = p.val;
        if (p.shine) { const gl = Math.sin(p.ph - t); if (gl > 0.86) val += (gl - 0.86) * 1.9; }
        px(p.x, p.y, tone(INDIGO, val, p.x, p.y));
      }
    }, "#03061a");
  }
  function scene(f, t) {
    const sway = Math.round(Math.sin(t) * 1.4);
    cache("cord", () => {
      curve([[78, 23], [70, 12], [82, 9], [94, 12], [86, 23]], "#3c2c18", 5);
      curve([[78, 23], [70, 12], [82, 9], [94, 12], [86, 23]], "#e8d8b4", 3);
    });
    for (const k of [-1, 0, 1]) part(() => cap(82 + k * 4, 22, 82 + k * 11, 37, 4.6, 5.6, INDIGO), "#03061a");
    for (let k = 0; k < 5; k++) line(75 + k * 4, 24, 70 + k * 6, 36, "#c4eefa");
    for (let i = LOBES.length - 1; i >= 0; i--) lobe(LOBES[i], i, t);
    for (const k of [-1, 0, 1]) part(() => cap(82 + k * 8 + sway * 0.4, 136, 82 + k * 4 + sway, 148, 5.4, 4.2, INDIGO), "#03061a");
    cache("band", () => {
      part(() => poly([[55, 71], [109, 75], [108, 92], [56, 88]], PAPER, (x, y) => 0.86 - Math.abs(x - 72) / 110 - (y - 71) / 90), "#5a4a30");
      line(57, 74, 107, 78, "#1a3c92", 2); line(58, 85, 106, 89, "#1a3c92", 2);
      part(() => ell(82, 82, 6, 6, M("0a1444 1a3c92 3c84d0 8cd2f0", null, 1)), "#f8eed4");
      for (let k = 0; k < 6; k++) px(82 + Math.cos(k * 1.047) * 3.4, 82 + Math.sin(k * 1.047) * 3.4, "#f0fcff");
      part(() => cap(68, 29, 96, 29, 3.2, 3.2, CORD), "#3c2c18");
      for (let x = 70; x < 96; x += 5) line(x, 27, x + 2, 31, "#8c7a5c");
    });
    part(() => cap(70 + sway * 0.5, 137, 94 + sway * 0.5, 137, 3.2, 3.2, CORD), "#3c2c18");
    for (const k of [[94, 137, 110, 147], [94, 137, 116, 136]]) curve([[k[0], k[1]], [(k[0] + k[2]) / 2 + sway, (k[1] + k[3]) / 2 - 3], [k[2] + sway * 2, k[3]]], "#c4b08c", 2);
    glint(66, 46, 6 * pulse(f, 6, 11, 13, 19), "#ffffff", "#2c60b0");
    glint(104, 104, 5 * pulse(f, 24, 29, 31, 37), "#ffffff", "#1a3c92");
    glint(60, 118, 4 * pulse(f, 34, 38, 40, 45), "#ffffff", "#1a3c92");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f * TAU / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return natural_indigo_skein_hi;
},
function(){
const ceramic_tea_scoop_hi = (() => {
  // 白磁の丸い茶さじ　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], memo = {}, colors = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let c = colors[h];
    if (!c) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 素材：暗い順の色（中間色を自動で追加）、質感、光沢
  function M(list, tex, sh) {
    const k = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < k.length - 1; i++) r.push(k[i], mix(k[i], k[i + 1], 0.5));
    r.push(k[k.length - 1]);
    return { r, tex: tex || null, sh: sh || 0 };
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
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function tone(m, t, x, y) {
    const r = m.r, n = r.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * n + (bayer(x, y) - 0.5) * 0.75);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function mark(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = C(c); mark(x, y, x, y);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), ya = Math.max(2, Math.floor(y0));
    const xb = Math.min(N - 3, Math.ceil(x1)), yb = Math.min(N - 3, Math.ceil(y1));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) cur[y * N + x] = c; }
  }
  // 左上からの光で法線を陰影にする
  function lit(m, nx, ny, nz, x, y) {
    let t = 0.14 + 0.8 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * nz);
    if (ny > 0.4 && nz < 0.55) t += 0.11;
    if (m.sh) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.95) t += (h - 0.95) * 9 * m.sh; }
    return tone(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const flat = typeof m === "object" ? 0 : C(m);
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // tf を渡すと明るさを直接指定。省略時は面の勾配と面取り
  function poly(p, m, tf) {
    const flat = typeof m === "object" ? 0 : C(m);
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (x, y) => {
      if (!inside(p, x + 0.01, y + 0.01)) return 0;
      if (flat) return flat;
      if (tf) return tone(m, tf(x, y), x, y);
      let t = 0.76 - 0.42 * ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55);
      if (!inside(p, x - 1.2, y - 1.6)) t += 0.2;
      else if (!inside(p, x + 1.4, y + 1.8)) t -= 0.2;
      return tone(m, t, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const W = w || 1, h = (W - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W === 1) px(x, y, c);
      else for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) if (W < 3 || (a - h) ** 2 + (b - h) ** 2 <= h * h + 0.6) px(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t * t * t)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる（edge: false で輪郭なし）
  function part(draw, edge) {
    const target = cur, layer = pool.pop() || new Uint32Array(N * N);
    const s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    const ink = C("#1d0f2b"), fixed = edge ? C(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (layer[i]) { target[i] = layer[i]; layer[i] = 0; continue; }
        if (edge === false) continue;
        const n = layer[i - N] || layer[i - 1] || layer[i + 1] || layer[i + N];
        if (n) target[i] = fixed || mix(n, ink, 0.68);
      }
    }
    layer.fill(0); pool.push(layer);
    if (bx1 >= bx0) { bx0 = Math.min(s0, bx0 - 1); by0 = Math.min(s1, by0 - 1); bx1 = Math.max(s2, bx1 + 1); by1 = Math.max(s3, by1 + 1); }
    else { bx0 = s0; by0 = s1; bx1 = s2; by1 = s3; }
  }
  // 動かない部分は一度だけ描いて使い回す。shift(y) で行ごとに揺らせる
  function cache(key, draw, dx, dy, shift) {
    let L = memo[key];
    if (!L) {
      const prev = cur, buf = new Uint32Array(N * N);
      cur = buf; draw(); cur = prev;
      const at = [], col = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) { at.push(i); col.push(buf[i]); }
      L = memo[key] = { at: Int32Array.from(at), col: Uint32Array.from(col) };
    }
    const ox = Math.round(dx || 0), oy = Math.round(dy || 0);
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], y = (i / N | 0) + oy, x = i % N + ox + (shift ? shift(i / N | 0) : 0);
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) cur[y * N + x] = L.col[k];
    }
    mark(2, 2, N - 3, N - 3);
  }
  function glint(x, y, r, core, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, core || "#ffffff"); px(x, y + i, core || "#ffffff"); }
      const k = Math.max(0, Math.floor(r / 3));
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, "#ffffff");
    }, edge || "#d0902c");
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  // 斜めに走るつや。範囲内の明るい画素だけを持ち上げる
  function sweep(pos, w, x0, y0, x1, y1, amt) {
    const white = C("#fff8e0");
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x, c = cur[i];
      if (!c) continue;
      const d = Math.abs(x + y * 0.55 - pos);
      if (d < w && (c & 255) + (c >> 8 & 255) + (c >> 16 & 255) > 190) cur[i] = mix(c, white, (amt || 0.45) * (d < w * 0.45 ? 1 : 0.5));
    }
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.09,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.09 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.21 + noise(x * 0.035, y * 0.08) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => { const w = x * 0.23 + noise(x * 0.09, y * 0.035) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.1; },
    leather: (x, y) => (noise(x * 0.55, y * 0.55) - noise(x * 0.55 - 0.45, y * 0.55 - 0.45)) * 0.34 + (hash(x, y) > 0.94 ? -0.09 : 0),
    velvet: (x, y) => (noise(x * 0.13, y * 0.045) - 0.5) * 0.36 + (hash(x, y) - 0.5) * 0.1,
    brushed: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.2,
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.045 ? -0.14 : 0),
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.35) - 0.5) * 0.2
  };

  const POR = M("7c86ac 9ca8c8 bcc8e0 d8e2f0 ecf2fa fcfeff", TX.soft, 1.4);
  const BLUE = M("1c2c6c 2c4898 4468bc 6c92d8", null, 0.5);
  const TEA = M("0c2a08 184410 28641a 3e8624 5ca830 86c844 b8e468", TX.grain, 0.8);
  const BX = 70, BY = 88;
  function needle(x, y, a, len, wd, m) {
    const c = Math.cos(a), s = Math.sin(a);
    part(() => {
      poly([[x - c * len, y - s * len], [x - s * wd, y + c * wd], [x + c * len, y + s * len], [x + s * wd, y - c * wd]], m, (px0, py) => 0.52 - ((px0 - x) * 0.5 + (py - y)) / 16 + (hash(x, y) - 0.5) * 0.42);
    }, "#0a2006");
    line(x - c * len * 0.6, y - s * len * 0.6, x + c * len * 0.6, y + s * len * 0.6, "#86c844");
  }
  function scene(f, t) {
    cache("bowl", () => {
      const handle = spline([[108, 70], [128, 66], [142, 60], [151, 61], [154, 70], [148, 78], [134, 82], [120, 94]]);
      part(() => poly(handle, POR, (x, y) => 0.78 - (x - 108) / 260 - (y - 62) / 70 + (inside(handle, x, y - 3) ? 0 : 0.16) - (inside(handle, x + 1, y + 4) ? 0 : 0.22)), "#3c4470");
      curve([[118, 77], [134, 71], [146, 67]], "#9ca8c8", 3);
      curve([[119, 80], [135, 74], [147, 69]], "#ffffff");
      part(() => scan(14, 56, 126, 134, (x, y) => {
        const u = (x - BX) / 53, v = (y - 90) / 42;
        if (v < 0 || u * u + v * v > 1) return 0;
        return lit(POR, u, v * 0.75, Math.sqrt(Math.max(0, 1 - u * u - v * v)), x, y);
      }), "#3c4470");
      part(() => ell(BX, BY + 2, 53, 29, POR), "#3c4470");
      ell(BX, BY + 3, 46, 23, "#9ca8c8");
      scan(BX - 46, BY - 20, BX + 46, BY + 27, (x, y) => {
        const u = (x - BX) / 45, v = (y - BY - 4) / 22, d = u * u + v * v;
        return d <= 1 ? tone(POR, 0.38 + v * 0.34 + u * 0.22 + (1 - d) * 0.16, x, y) : 0;
      });
      for (let k = 0; k < 7; k++) {
        const x = BX - 39 + k * 13, u = (x - BX) / 53, y = 90 + 42 * Math.sqrt(1 - u * u) * 0.8;
        part(() => { ell(x - 3, y - 1, 3.6, 2, BLUE, 0.6); ell(x + 3, y - 1, 3.6, 2, BLUE, -0.6); ell(x, y - 4, 1.8, 3, BLUE); }, false);
      }
      curve([[20, 100], [40, 115], [70, 120], [100, 115], [120, 100]], "#4468bc", 2);
      part(() => scan(50, 127, 92, 144, (x, y) => {
        const u = (x - BX) / 20, v = (y - 130) / 9;
        return v >= 0 && u * u + v * v <= 1 ? tone(POR, 0.5 - u * 0.3 - v * 0.2, x, y) : 0;
      }), "#3c4470");
      arc(BX, BY + 3, 44, 56 - 25, 0.9, 2.3, "#fcfeff", 2);
    });
    cache("tea", () => {
      ell(BX + 1, BY + 4, 37, 15, "#184410");
      ell(BX - 1, BY - 1, 30, 17, "#184410");
      for (let i = 0; i < 120; i++) {
        const q = i * 2.39996, r = Math.sqrt((i + 0.5) / 120);
        const layer = i / 120;
        const x = BX + Math.cos(q) * r * (37 - layer * 6), y = BY + 4 + Math.sin(q) * r * (15 - layer * 3) - (1 - r * r) * 18;
        const front = y > BY + 16 ? BY + 16 : y;
        needle(x, front, hash(i, 2) * Math.PI, 5 + hash(i, 5) * 4, 1.6 + hash(i, 8), TEA);
      }
      needle(BX - 6, BY - 15, -0.5, 9, 2.8, TEA);
      needle(BX + 9, BY - 9, 0.7, 8, 2.6, TEA);
    });
    cache("lip", () => {
      part(() => scan(14, 86, 126, 122, (x, y) => {
        const u = (x - BX) / 53, v = (y - BY - 2) / 29, d = u * u + v * v;
        const ui = (x - BX) / 45, vi = (y - BY - 1) / 20;
        if (y <= BY + 6 || d > 1 || ui * ui + vi * vi <= 1) return 0;
        return tone(POR, 0.78 - u * 0.24 - (d > 0.9 ? 0.12 : -0.08), x, y);
      }), false);
      arc(BX, BY + 1, 46, 21, 0.25, 2.9, "#7c86ac");
      arc(BX, BY + 3, 50, 25, 1.3, 2.7, "#ffffff", 2);
      needle(24, 138, 0.3, 8, 2.4, TEA);
      needle(36, 145, -0.4, 6, 2, TEA);
      needle(118, 134, -0.8, 7.5, 2.3, TEA);
      needle(132, 142, 0.5, 6, 2, TEA);
    });
    sweep(((f * 6) % 288) - 20, 4, 14, 26, 150, 134, 0.6);
    const a = f * TAU / 48 + 2.6;
    glint(BX + Math.cos(a) * 49, BY + 2 + Math.sin(a) * 26, 7 * (0.65 + 0.35 * Math.sin(t * 4)), "#ffffff", "#4468bc");
    const d = ((f + 22) % 48) / 48;
    needle(46 + Math.sin(d * TAU * 2) * 5, 30 + d * 36, d * TAU * 2, 5.5 * Math.min(1, d * 6, (1 - d) * 6) + 0.5, 1.8, TEA);
    glint(146, 64, 5 * pulse(f, 30, 35, 37, 43), "#ffffff", "#4468bc");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f * TAU / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ceramic_tea_scoop_hi;
},
function(){
const aurora_veil_wave_hi = (() => {
  // 揺らめく極光のカーテン波　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], memo = {}, colors = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let c = colors[h];
    if (!c) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 素材：暗い順の色（中間色を自動で追加）、質感、光沢
  function M(list, tex, sh) {
    const k = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < k.length - 1; i++) r.push(k[i], mix(k[i], k[i + 1], 0.5));
    r.push(k[k.length - 1]);
    return { r, tex: tex || null, sh: sh || 0 };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function tone(m, t, x, y) {
    const r = m.r, n = r.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * n + (bayer(x, y) - 0.5) * 0.75);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function mark(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = C(c); mark(x, y, x, y);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる（edge: false で輪郭なし）
  function part(draw, edge) {
    const target = cur, layer = pool.pop() || new Uint32Array(N * N);
    const s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    const ink = C("#1d0f2b"), fixed = edge ? C(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (layer[i]) { target[i] = layer[i]; layer[i] = 0; continue; }
        if (edge === false) continue;
        const n = layer[i - N] || layer[i - 1] || layer[i + 1] || layer[i + N];
        if (n) target[i] = fixed || mix(n, ink, 0.68);
      }
    }
    layer.fill(0); pool.push(layer);
    if (bx1 >= bx0) { bx0 = Math.min(s0, bx0 - 1); by0 = Math.min(s1, by0 - 1); bx1 = Math.max(s2, bx1 + 1); by1 = Math.max(s3, by1 + 1); }
    else { bx0 = s0; by0 = s1; bx1 = s2; by1 = s3; }
  }
  function glint(x, y, r, core, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, core || "#ffffff"); px(x, y + i, core || "#ffffff"); }
      const k = Math.max(0, Math.floor(r / 3));
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, "#ffffff");
    }, edge || "#d0902c");
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  const JADE = M("063c4c 0a6468 10907c 1cc090 48e4a4 94fcc0 e0fff0");
  const VIO = M("241460 3c248c 5c3cb4 8460d8 ac88f0 d0b4fc f4e8ff");
  const PINK = M("4c1464 782488 a840a8 d468c4 f498dc ffc8ee");
  function ribbon(f, t, m, cy, amp, ph, hUp, hDn, xa, xb, k) {
    for (let x = xa; x <= xb; x++) {
      const u = (x - xa) / (xb - xa);
      const end = Math.min(1, u * 3.2, (1 - u) * 3.2);
      const base = cy + Math.sin(u * 5.4 + ph - t) * amp + Math.sin(u * 11 + ph * 2 + t) * amp * 0.32;
      const s1 = Math.sin(x * 0.55 + 2.4 * Math.sin(x * 0.13 - t + ph)), s2 = Math.sin(x * 0.21 + ph + t * 2), s3 = hash(x, k) - 0.5;
      const streak = s1 * 0.13 + s2 * 0.11 + s3 * 0.09;
      const up = (hUp + s2 * 9 + Math.sin(x * 0.37 + t + ph) * 6 + s3 * 7) * (0.35 + 0.65 * end);
      const dn = hDn * (0.4 + 0.6 * end);
      for (let y = Math.round(base - up); y <= base + dn; y++) {
        const q = y < base ? (base - y) / up : (y - base) / dn;
        const fade = y < base ? q : q * 0.55;
        if ((fade > 0.62 && bayer(x, y) < (fade - 0.62) * 2.5) || (end < 0.55 && bayer(x + 2, y + 1) > end * 1.8)) continue;
        const val = 0.86 - q * (y < base ? 0.72 : 0.5) + streak + (y >= base - 2 && y <= base + 1 ? 0.2 : 0);
        px(x, y, tone(m, val, x, y));
      }
    }
  }
  function scene(f, t) {
    ribbon(f, t, VIO, 66, 11, 2.2, 42, 9, 22, 150, 3);
    ribbon(f, t, PINK, 92, 8, 4.1, 28, 7, 40, 144, 5);
    ribbon(f, t, JADE, 112, 13, 0.3, 58, 13, 13, 141, 1);
    for (let i = 0; i < 22; i++) {
      const u = ((f + i * 13) % 48) / 48;
      const x = 22 + hash(i, 41) * 120 + Math.sin(u * TAU + i) * 3;
      const y = 146 - u * 62 - hash(i, 43) * 66;
      const s = Math.sin(u * Math.PI);
      if (s < 0.25) continue;
      const c = i % 3 === 0 ? "#e8a020" : i % 3 === 1 ? "#7858d0" : "#18a888";
      px(x, y, "#ffffff");
      if (s > 0.55) { px(x - 1, y, c); px(x + 1, y, c); px(x, y - 1, c); px(x, y + 1, c); }
      if (s > 0.85 && i % 2) { px(x - 2, y, c); px(x + 2, y, c); px(x, y - 2, c); px(x, y + 2, c); }
    }
    glint(38, 36, 6 * pulse(f, 4, 10, 12, 19), "#fffbe0", "#7048c0");
    glint(132, 30, 5 * pulse(f, 20, 25, 27, 34), "#fffbe0", "#7048c0");
    glint(116, 138, 4 * pulse(f, 34, 39, 40, 46), "#fffbe0", "#108878");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f * TAU / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return aurora_veil_wave_hi;
},
function(){
const compact_electric_tug_hi = (() => {
  // 港の小さな電動牽引車　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], memo = {}, colors = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let c = colors[h];
    if (!c) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 素材：暗い順の色（中間色を自動で追加）、質感、光沢
  function M(list, tex, sh) {
    const k = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < k.length - 1; i++) r.push(k[i], mix(k[i], k[i + 1], 0.5));
    r.push(k[k.length - 1]);
    return { r, tex: tex || null, sh: sh || 0 };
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
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function tone(m, t, x, y) {
    const r = m.r, n = r.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * n + (bayer(x, y) - 0.5) * 0.75);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function mark(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = C(c); mark(x, y, x, y);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), ya = Math.max(2, Math.floor(y0));
    const xb = Math.min(N - 3, Math.ceil(x1)), yb = Math.min(N - 3, Math.ceil(y1));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) cur[y * N + x] = c; }
  }
  // 左上からの光で法線を陰影にする
  function lit(m, nx, ny, nz, x, y) {
    let t = 0.14 + 0.8 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * nz);
    if (ny > 0.4 && nz < 0.55) t += 0.11;
    if (m.sh) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.95) t += (h - 0.95) * 9 * m.sh; }
    return tone(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const flat = typeof m === "object" ? 0 : C(m);
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "object" ? 0 : C(m);
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || lit(m, ex / w, ey / w, Math.sqrt(1 - d), x, y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // tf を渡すと明るさを直接指定。省略時は面の勾配と面取り
  function poly(p, m, tf) {
    const flat = typeof m === "object" ? 0 : C(m);
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (x, y) => {
      if (!inside(p, x + 0.01, y + 0.01)) return 0;
      if (flat) return flat;
      if (tf) return tone(m, tf(x, y), x, y);
      let t = 0.76 - 0.42 * ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55);
      if (!inside(p, x - 1.2, y - 1.6)) t += 0.2;
      else if (!inside(p, x + 1.4, y + 1.8)) t -= 0.2;
      return tone(m, t, x, y);
    });
  }
  // 角丸の板。bev は面取り幅
  function rr(x0, y0, w, h, r, m, bev) {
    const flat = typeof m === "object" ? 0 : C(m), x1 = x0 + w - 1, y1 = y0 + h - 1, B = bev === undefined ? 3 : bev;
    scan(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || y < y0 || x > x1 || y > y1) return 0;
      const ex = x - Math.max(x0 + r, Math.min(x1 - r, x)), ey = y - Math.max(y0 + r, Math.min(y1 - r, y));
      const d = Math.hypot(ex, ey);
      if (d > r + 0.35) return 0;
      if (flat) return flat;
      const l = x - x0, rt = x1 - x, up = y - y0, dn = y1 - y;
      let e = Math.min(l, rt, up, dn), nx = 0, ny = 0;
      if (ex && ey) { e = Math.min(e, r - d); nx = ex / d; ny = ey / d; }
      else if (e === up) ny = -1; else if (e === l) nx = -1; else if (e === dn) ny = 1; else nx = 1;
      let t = 0.66 - 0.2 * (up / h) - 0.1 * (l / w);
      if (e < B) t += (1 - e / (B + 0.5)) * (-0.26 * nx - 0.36 * ny);
      return tone(m, t, x, y);
    });
  }
  // 縦向きの円筒（下端は楕円の弧）
  function cyl(cx, y0, y1, r0, r1, ry, m) {
    const R = Math.max(r0, r1);
    scan(cx - R, y0, cx + R, y1 + ry, (x, y) => {
      const k = Math.max(0, Math.min(1, (y - y0) / (y1 - y0))), r = r0 + (r1 - r0) * k + 0.3, u = (x - cx) / r;
      if (u < -1 || u > 1 || y < y0 || y > y1 + ry * Math.sqrt(1 - u * u)) return 0;
      let t = 0.1 + 0.74 * Math.max(0, Math.cos((u + 0.38) * 1.3));
      if (u > 0.86) t += 0.14;
      return tone(m, t, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const W = w || 1, h = (W - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W === 1) px(x, y, c);
      else for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) if (W < 3 || (a - h) ** 2 + (b - h) ** 2 <= h * h + 0.6) px(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t * t * t)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる（edge: false で輪郭なし）
  function part(draw, edge) {
    const target = cur, layer = pool.pop() || new Uint32Array(N * N);
    const s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    const ink = C("#1d0f2b"), fixed = edge ? C(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (layer[i]) { target[i] = layer[i]; layer[i] = 0; continue; }
        if (edge === false) continue;
        const n = layer[i - N] || layer[i - 1] || layer[i + 1] || layer[i + N];
        if (n) target[i] = fixed || mix(n, ink, 0.68);
      }
    }
    layer.fill(0); pool.push(layer);
    if (bx1 >= bx0) { bx0 = Math.min(s0, bx0 - 1); by0 = Math.min(s1, by0 - 1); bx1 = Math.max(s2, bx1 + 1); by1 = Math.max(s3, by1 + 1); }
    else { bx0 = s0; by0 = s1; bx1 = s2; by1 = s3; }
  }
  // 動かない部分は一度だけ描いて使い回す。shift(y) で行ごとに揺らせる
  function cache(key, draw, dx, dy, shift) {
    let L = memo[key];
    if (!L) {
      const prev = cur, buf = new Uint32Array(N * N);
      cur = buf; draw(); cur = prev;
      const at = [], col = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) { at.push(i); col.push(buf[i]); }
      L = memo[key] = { at: Int32Array.from(at), col: Uint32Array.from(col) };
    }
    const ox = Math.round(dx || 0), oy = Math.round(dy || 0);
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], y = (i / N | 0) + oy, x = i % N + ox + (shift ? shift(i / N | 0) : 0);
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) cur[y * N + x] = L.col[k];
    }
    mark(2, 2, N - 3, N - 3);
  }
  function glint(x, y, r, core, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, core || "#ffffff"); px(x, y + i, core || "#ffffff"); }
      const k = Math.max(0, Math.floor(r / 3));
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, "#ffffff");
    }, edge || "#d0902c");
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  const TX = {
    soft: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.09,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.09 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.21 + noise(x * 0.035, y * 0.08) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => { const w = x * 0.23 + noise(x * 0.09, y * 0.035) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.1; },
    leather: (x, y) => (noise(x * 0.55, y * 0.55) - noise(x * 0.55 - 0.45, y * 0.55 - 0.45)) * 0.34 + (hash(x, y) > 0.94 ? -0.09 : 0),
    velvet: (x, y) => (noise(x * 0.13, y * 0.045) - 0.5) * 0.36 + (hash(x, y) - 0.5) * 0.1,
    brushed: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.2,
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.045 ? -0.14 : 0),
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.35) - 0.5) * 0.2
  };

  const YEL = M("7a4008 b06c08 dc9c10 fcc41c ffdc38 ffee6c fff9b8", TX.soft, 1.2);
  const DARK = M("0c0e18 181c2a 282e40 3c4458 565e74 767e94", null, 1);
  const RUB = M("0a0a12 14141e 22222e 343444 4a4a5c", TX.grain);
  const STEEL = M("3c4460 626c88 909ab2 c0cade e8eef8 ffffff", TX.brushed, 1.2);
  const BLUE = M("08206c 0c3cac 1464e4 2c94ff 70c8ff d0f4ff", null, 2);
  const ORG = M("8c2c08 c85010 f87c1c ffac48 ffd890", null, 1);
  function wheel(x, y, r, a) {
    part(() => ell(x, y, r, r, RUB), "#05050a");
    for (let k = 0; k < 18; k++) {
      const q = a + k * TAU / 18;
      line(x + Math.cos(q) * (r - 4), y + Math.sin(q) * (r - 4), x + Math.cos(q + 0.12) * r, y + Math.sin(q + 0.12) * r, "#05050a", 2);
    }
    arc(x, y, r - 4, r - 4, 3.4, 4.6, "#4a4a5c", 2);
    part(() => ell(x, y, r * 0.52, r * 0.52, STEEL), "#14141e");
    for (let k = 0; k < 5; k++) {
      const q = a + k * TAU / 5;
      ell(x + Math.cos(q) * r * 0.3, y + Math.sin(q) * r * 0.3, 2, 2, "#3c4460");
    }
    part(() => ell(x, y, 4, 4, YEL), "#3c2006");
  }
  function scene(f, t) {
    const bob = f % 6 < 3 ? 0 : 1;
    for (let i = 0; i < 4; i++) {
      const u = ((f + i * 6) % 24) / 24;
      const y = [88, 102, 114, 66][i], x = 137 + u * 6;
      if (u < 0.8) line(x, y, x + 10 * (1 - u), y, i % 2 ? "#6c90c0" : "#98b4d8", 2);
    }
    const bx = 71, by = 45 + bob;
    const a = f * TAU / 24;
    for (const s of [0, Math.PI]) {
      const c = Math.cos(a + s), d = Math.sin(a + s);
      const len = 14 + 26 * Math.abs(c), dir = c > 0 ? 1 : -1;
      if (Math.abs(c) < 0.25) continue;
      for (let k = 9; k < len; k++) {
        const half = 1 + k * 0.22;
        for (let j = -half; j <= half; j++) {
          const x = Math.round(bx + dir * k), y = Math.round(by - 3 + j + d * k * 0.1);
          if (bayer(x, y) < 0.9 * (1 - k / (len + 4))) px(x, y, Math.abs(j) < half * 0.4 ? "#70d0ff" : "#2c80f0");
        }
      }
    }
    cache("body", () => {
      part(() => cap(56, 82, 56, 55, 3.4, 3.4, DARK), "#05050a");
      part(() => cap(92, 82, 88, 55, 3.4, 3.4, DARK), "#05050a");
      part(() => rr(45, 51, 56, 9, 4, YEL, 3), "#3c2006");
      part(() => rr(63, 46, 17, 7, 2, STEEL, 2), "#141a30");
      part(() => rr(104, 68, 16, 38, 6, DARK, 4), "#05050a");
      line(108, 74, 108, 98, "#767e94", 2);
      curve([[68, 94], [72, 82], [76, 76]], "#181c2a", 4);
      part(() => ell(77, 74, 9, 4.5, DARK, -0.6), "#05050a"); ell(77, 74, 4, 1.6, "#767e94", -0.6);
      part(() => poly([[16, 104], [22, 92], [44, 86], [60, 86], [66, 100], [100, 100], [104, 92], [134, 92], [142, 100], [142, 128], [16, 128]], YEL, (x, y) => {
        let v = 0.72 - (y - 86) / 110 - (x - 16) / 800;
        if (y < 96) v += 0.14;
        if (y > 120) v -= 0.14;
        return v;
      }), "#3c2006");
      path([[23, 93], [44, 87], [59, 87]], "#fffbe0", 2);
      line(105, 93, 133, 93, "#fffbe0", 2);
      line(17, 111, 141, 111, "#b06c08", 2); line(17, 113, 141, 113, "#fff9b8");
      for (let k = 0; k < 4; k++) line(24, 99 + k * 3, 40, 97 + k * 3, "#7a4008");
      part(() => rr(68, 104, 28, 17, 3, YEL, 2), "#7a4008");
      part(() => poly([[84, 106], [76, 114], [81, 114], [78, 119], [88, 111], [83, 111], [87, 106]], BLUE), "#08206c");
      for (let x = 108; x < 138; x += 9) part(() => poly([[x, 117], [x + 5, 117], [x + 1, 125], [x - 4, 125]], DARK), false);
      part(() => rr(12, 116, 15, 13, 4, DARK, 3), "#05050a");
      part(() => ell(22, 104, 5.4, 6, M("c89020 ffd850 fff6b0 ffffff", null, 1)), "#3c2006");
      px(20, 101, "#ffffff"); px(21, 101, "#ffffff");
      part(() => ell(139, 102, 3.4, 5, ORG), "#3c0c08");
      part(() => rr(141, 116, 10, 7, 2, STEEL, 2), "#141a30");
      part(() => ell(150, 119, 3.6, 5.4, STEEL), "#141a30"); ell(150, 119, 1.4, 2.4, "#3c4460");
    }, 0, bob);
    cache("fenders", () => {
      for (const w of [[44, 130, 22], [116, 130, 22]]) part(() => scan(w[0] - 27, w[1] - 27, w[0] + 27, w[1], (x, y) => {
        const d = Math.hypot(x - w[0], y - w[1]);
        return d < 27 && d > 19 && y < w[1] - 2 ? tone(DARK, 0.62 - (x - w[0]) / 90 - (y - w[1] + 27) / 90, x, y) : 0;
      }), "#05050a");
    }, 0, bob);
    const spin = -f * TAU / 24;
    wheel(44, 132, 18, spin);
    wheel(116, 132, 18, spin);
    cache("base", () => { part(() => rr(59, 49, 25, 6, 2, DARK, 2), "#05050a"); });
    part(() => { cyl(bx, by - 6, by + 4, 9, 10, 2, BLUE); ell(bx, by - 6, 9, 6, BLUE); }, "#061440");
    const gx = Math.round(Math.cos(a) * 7);
    if (Math.sin(a) > -0.3) { line(bx + gx, by - 6, bx + gx, by + 2, "#d0f4ff", 3); px(bx + gx, by - 3, "#ffffff"); }
    px(bx - 4, by - 9, "#ffffff"); px(bx - 3, by - 10, "#ffffff");
    glint(bx, by - 9, 6 * pulse(f % 24, 4, 6, 8, 11), "#ffffff", "#1464e4");
    glint(30, 98 + bob, 5 * pulse(f, 30, 35, 37, 43), "#ffffff", "#c89020");
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 8) % 24) / 24, x = 134 + u * 14, y = 147 - Math.sin(u * 3) * 7;
      if (u < 0.8) part(() => ell(x, y, 4 * (1 - u) + 0.6, 3 * (1 - u) + 0.4, "#d8d4d0"), "#8c8890");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f * TAU / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return compact_electric_tug_hi;
},
function(){
const stealth_eye_meter_hi = (() => {
  // 隠密状態の見つかり目印　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], memo = {}, colors = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let c = colors[h];
    if (!c) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 素材：暗い順の色（中間色を自動で追加）、質感、光沢
  function M(list, tex, sh) {
    const k = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < k.length - 1; i++) r.push(k[i], mix(k[i], k[i + 1], 0.5));
    r.push(k[k.length - 1]);
    return { r, tex: tex || null, sh: sh || 0 };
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
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function tone(m, t, x, y) {
    const r = m.r, n = r.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * n + (bayer(x, y) - 0.5) * 0.75);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function mark(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = C(c); mark(x, y, x, y);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), ya = Math.max(2, Math.floor(y0));
    const xb = Math.min(N - 3, Math.ceil(x1)), yb = Math.min(N - 3, Math.ceil(y1));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) cur[y * N + x] = c; }
  }
  // 左上からの光で法線を陰影にする
  function lit(m, nx, ny, nz, x, y) {
    let t = 0.14 + 0.8 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * nz);
    if (ny > 0.4 && nz < 0.55) t += 0.11;
    if (m.sh) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.95) t += (h - 0.95) * 9 * m.sh; }
    return tone(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const flat = typeof m === "object" ? 0 : C(m);
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // tf を渡すと明るさを直接指定。省略時は面の勾配と面取り
  function poly(p, m, tf) {
    const flat = typeof m === "object" ? 0 : C(m);
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (x, y) => {
      if (!inside(p, x + 0.01, y + 0.01)) return 0;
      if (flat) return flat;
      if (tf) return tone(m, tf(x, y), x, y);
      let t = 0.76 - 0.42 * ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55);
      if (!inside(p, x - 1.2, y - 1.6)) t += 0.2;
      else if (!inside(p, x + 1.4, y + 1.8)) t -= 0.2;
      return tone(m, t, x, y);
    });
  }
  // 角丸の板。bev は面取り幅
  function rr(x0, y0, w, h, r, m, bev) {
    const flat = typeof m === "object" ? 0 : C(m), x1 = x0 + w - 1, y1 = y0 + h - 1, B = bev === undefined ? 3 : bev;
    scan(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || y < y0 || x > x1 || y > y1) return 0;
      const ex = x - Math.max(x0 + r, Math.min(x1 - r, x)), ey = y - Math.max(y0 + r, Math.min(y1 - r, y));
      const d = Math.hypot(ex, ey);
      if (d > r + 0.35) return 0;
      if (flat) return flat;
      const l = x - x0, rt = x1 - x, up = y - y0, dn = y1 - y;
      let e = Math.min(l, rt, up, dn), nx = 0, ny = 0;
      if (ex && ey) { e = Math.min(e, r - d); nx = ex / d; ny = ey / d; }
      else if (e === up) ny = -1; else if (e === l) nx = -1; else if (e === dn) ny = 1; else nx = 1;
      let t = 0.66 - 0.2 * (up / h) - 0.1 * (l / w);
      if (e < B) t += (1 - e / (B + 0.5)) * (-0.26 * nx - 0.36 * ny);
      return tone(m, t, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const W = w || 1, h = (W - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W === 1) px(x, y, c);
      else for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) if (W < 3 || (a - h) ** 2 + (b - h) ** 2 <= h * h + 0.6) px(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる（edge: false で輪郭なし）
  function part(draw, edge) {
    const target = cur, layer = pool.pop() || new Uint32Array(N * N);
    const s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    const ink = C("#1d0f2b"), fixed = edge ? C(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (layer[i]) { target[i] = layer[i]; layer[i] = 0; continue; }
        if (edge === false) continue;
        const n = layer[i - N] || layer[i - 1] || layer[i + 1] || layer[i + N];
        if (n) target[i] = fixed || mix(n, ink, 0.68);
      }
    }
    layer.fill(0); pool.push(layer);
    if (bx1 >= bx0) { bx0 = Math.min(s0, bx0 - 1); by0 = Math.min(s1, by0 - 1); bx1 = Math.max(s2, bx1 + 1); by1 = Math.max(s3, by1 + 1); }
    else { bx0 = s0; by0 = s1; bx1 = s2; by1 = s3; }
  }
  // 動かない部分は一度だけ描いて使い回す。shift(y) で行ごとに揺らせる
  function cache(key, draw, dx, dy, shift) {
    let L = memo[key];
    if (!L) {
      const prev = cur, buf = new Uint32Array(N * N);
      cur = buf; draw(); cur = prev;
      const at = [], col = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) { at.push(i); col.push(buf[i]); }
      L = memo[key] = { at: Int32Array.from(at), col: Uint32Array.from(col) };
    }
    const ox = Math.round(dx || 0), oy = Math.round(dy || 0);
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], y = (i / N | 0) + oy, x = i % N + ox + (shift ? shift(i / N | 0) : 0);
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) cur[y * N + x] = L.col[k];
    }
    mark(2, 2, N - 3, N - 3);
  }
  function glint(x, y, r, core, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, core || "#ffffff"); px(x, y + i, core || "#ffffff"); }
      const k = Math.max(0, Math.floor(r / 3));
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, "#ffffff");
    }, edge || "#d0902c");
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  const TX = {
    soft: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.09,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.09 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.21 + noise(x * 0.035, y * 0.08) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => { const w = x * 0.23 + noise(x * 0.09, y * 0.035) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.1; },
    leather: (x, y) => (noise(x * 0.55, y * 0.55) - noise(x * 0.55 - 0.45, y * 0.55 - 0.45)) * 0.34 + (hash(x, y) > 0.94 ? -0.09 : 0),
    velvet: (x, y) => (noise(x * 0.13, y * 0.045) - 0.5) * 0.36 + (hash(x, y) - 0.5) * 0.1,
    brushed: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.2,
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.045 ? -0.14 : 0),
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.35) - 0.5) * 0.2
  };

  const RING = M("0e1030 1a1e4c 2c346c 46508c 6874ac 98a4d0", TX.brushed, 1.2);
  const SIL = M("424a68 68728e 98a2bc c4cee0 e8eef8 ffffff", null, 1.4);
  const IRIS = M("0c2c6c 1454a8 2484d8 4cb4f4 9ce4ff", null, 1);
  const SOCK = M("080a20 101434 1c2250 2a3470", TX.soft);
  const CX = 82, CY = 80;
  function lidPts(open) {
    const up = [], dn = [];
    for (let i = 0; i <= 24; i++) {
      const u = i / 12 - 1, k = Math.pow(Math.max(0, 1 - u * u), 0.85), x = CX + u * 38;
      up.push([x, CY + 3 - k * (open * 30 - 6 * (1 - open))]);
      dn.push([x, CY + 3 + k * (10 + open * 12)]);
    }
    return { up, dn };
  }
  function scene(f, t) {
    const close = pulse(f, 8, 20, 36, 45), e = close * close * (3 - 2 * close);
    const open = 0.56 * (1 - e);
    cache("ring", () => {
      part(() => scan(CX - 58, CY - 58, CX + 58, CY + 58, (x, y) => {
        const d = Math.hypot(x - CX, y - CY);
        if (d > 57 || d < 47) return 0;
        const nx = (x - CX) / d, ny = (y - CY) / d, k = (d - 52) / 5;
        return lit(RING, nx * k, ny * k, Math.sqrt(Math.max(0, 1 - k * k)), x, y);
      }), "#05061a");
      part(() => ell(CX, CY, 46, 46, SOCK), "#05061a");
      scan(CX - 46, CY - 46, CX + 46, CY + 46, (x, y) => {
        const d = Math.hypot(x - CX, y - CY);
        return d <= 45 ? tone(SOCK, 0.2 + (y - CY) / 110 + Math.max(0, d - 34) / 50, x, y) : 0;
      });
      arc(CX, CY, 56, 56, 3.5, 4.5, "#c4cee0", 2);
      for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + 0.39; part(() => ell(CX + Math.cos(a) * 52, CY + Math.sin(a) * 52, 2.4, 2.4, SIL), "#05061a"); }
    });
    const lit0 = Math.round(e * 9);
    cache("meter" + lit0, () => {
      for (let i = 0; i < 9; i++) {
        const x = 34 + i * 11, h = 7 + i * 0.8;
        part(() => rr(x, 147 - h, 9, h, 2, i < lit0 ? M("0c6c80 14a4a8 38d8c0 98fce0") : M("1a1e4c 2c346c 46508c"), 2), "#05061a");
      }
    });
    const L = lidPts(open);
    const shape = L.up.concat(L.dn.slice().reverse());
    if (open > 0.04) {
      part(() => poly(shape, SIL, (x, y) => 0.9 - Math.abs(x - CX) / 90 - Math.max(0, CY + 5 - y) / 60), "#05061a");
      const clip = (x, y) => inside(shape, x, y);
      scan(CX - 18, CY - 14, CX + 18, CY + 24, (x, y) => {
        const d = Math.hypot(x - CX, y - CY - 4);
        if (d > 17 || !clip(x, y)) return 0;
        if (d > 15) return C("#0c1844");
        if (d < 7) return C("#05061a");
        const a = Math.atan2(y - CY - 4, x - CX);
        return tone(IRIS, 0.35 + (y - CY - 4) / 40 + Math.sin(a * 14) * 0.12, x, y);
      });
      for (let a = -5; a <= 4; a++) for (let b = -10; b <= -4; b++) if (a * a / 20 + (b + 7) * (b + 7) / 9 < 1 && clip(CX + a, CY + b + 4)) px(CX + a, CY + b + 4, "#ffffff");
    }
    const thick = open > 0.04 ? 5 : 6;
    path(L.up, "#424a68", thick + 3);
    path(L.up, "#c4cee0", thick);
    path(L.up.map(p => [p[0], p[1] - 1]).slice(3, 16), "#ffffff", 2);
    path(L.dn, "#424a68", 5);
    path(L.dn, "#98a2bc", 3);
    path(L.up.map(p => [p[0], p[1] - 9 - 3 * e]).slice(2, 23), "#46508c", 3);
    if (e > 0.5) for (let i = 4; i <= 20; i += 4) { const p = L.dn[i], u = i / 12 - 1; line(p[0], p[1] + 3, p[0] + u * 6, p[1] + 9 + (1 - u * u) * 2, "#98a2bc", 2); }
    const mistAmt = pulse(f, 14, 24, 38, 47);
    if (mistAmt > 0) {
      for (let i = 0; i < 12; i++) {
        const a = i * TAU / 12 + t, rx = CX + Math.cos(a) * (38 + 4 * Math.sin(t * 2 + i)), ry = CY + 12 + Math.sin(a) * 26;
        if (Math.sin(a) < -0.35) continue;
        const r = (8 + hash(i, 5) * 6) * mistAmt;
        scan(rx - r * 1.4, ry - r, rx + r * 1.4, ry + r, (x, y) => {
          const q = Math.sqrt((x - rx) * (x - rx) / 1.96 + (y - ry) * (y - ry)) / r;
          if (q > 1 || bayer(x, y) > (1.05 - q) * mistAmt * 0.95) return 0;
          return C(q < 0.4 ? "#b0e4fc" : q < 0.72 ? "#68b4f0" : "#3c74d0");
        });
      }
    }
    const halo = (f - 22) / 20;
    if (halo > 0 && halo < 1) {
      const r = 32 + halo * 40;
      scan(CX - r - 3, CY - r - 3, CX + r + 3, CY + r + 3, (x, y) => {
        const q = (x - CX) * (x - CX) + (y - CY) * (y - CY);
        if (q > (r + 3.2) * (r + 3.2) || q < (r - 3.2) * (r - 3.2)) return 0;
        const d = Math.abs(Math.sqrt(q) - r);
        if (d > 3.2 - halo * 1.6) return 0;
        if (halo > 0.6 && bayer(x, y) < (halo - 0.6) * 2.4) return 0;
        return C(d < 1 ? "#f0fcff" : "#48c4f8");
      });
    }
    glint(CX + 34, CY - 38, 6 * pulse(f, 24, 29, 32, 39), "#ffffff", "#2484d8");
    glint(CX - 40, CY + 30, 5 * pulse(f, 30, 35, 37, 43), "#ffffff", "#2484d8");
    glint(CX - 30, CY - 30, 4 * pulse(f, 0, 4, 5, 10), "#ffffff", "#46508c");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f * TAU / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stealth_eye_meter_hi;
}
]);
