window.pixelBatch("7951-hi",[
function(){
const fx_sunbeam_pillar_drop_hi = (() => {
  // 天から真っ直ぐ降り注ぎ塵が舞う黄金の光柱　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let g = screen;
  const hexMemo = {}, store = new Map();
  const TAU = Math.PI * 2;
  function C(h) {
    if (typeof h !== "string") return h;
    let v = hexMemo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexMemo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const bb = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色から階調帯を作る
  function M(list, tex, gloss) {
    const s = list.split(" ").map(C), r = [];
    const n = s.length * 2 - 1;
    for (let i = 0; i < n; i++) r.push(i % 2 ? mix(s[i >> 1], s[(i >> 1) + 1], 0.5) : s[i >> 1]);
    return { r: r, tex: tex || null, gloss: gloss || 0, line: mix(s[0], C("#140a1e"), 0.55) };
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
  // 質感（明るさの増減）
  const TX = {
    grain: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.14 + (hash(x, y) > 0.94 ? 0.1 : hash(x, y) < 0.06 ? -0.1 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.08, y * 0.9) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.05) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.9, y * 0.08) - 0.5) * 0.12; },
    weave: (x, y) => ((x >> 1) + (y >> 1)) % 2 ? -0.07 : 0.05,
    rock: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.12,
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.3) - 0.5) * 0.24,
    soft: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.07
  };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 形（外接枠と内外判定）
  function shape(x0, y0, x1, y1, f) { return { x0: x0, y0: y0, x1: x1, y1: y1, f: f }; }
  function E(cx, cy, rx, ry, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / (rx + 0.3), v = (dy * c - dx * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    });
  }
  // 太さが r0 から r1 へ変わる折れ線
  // 丸みのある立体として陰影を付ける（左上光源）
  function solid(s, m, o) {
    o = o || {};
    const x0 = Math.max(3, Math.floor(s.x0) - 1), y0 = Math.max(3, Math.floor(s.y0) - 1);
    const x1 = Math.min(N - 4, Math.ceil(s.x1) + 1), y1 = Math.min(N - 4, Math.ceil(s.y1) + 1);
    const w = x1 - x0 + 3, h = y1 - y0 + 3;
    if (w < 3 || h < 3) return;
    const d = new Float32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (s.f(x, y)) d[(y - y0 + 1) * w + x - x0 + 1] = 99;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.4, d[i - w + 1] + 1.4);
    }
    for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.4, d[i + w - 1] + 1.4);
    }
    const bev = o.bev === undefined ? 7 : o.bev;
    const hm = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) if (d[i]) { const k = Math.min(d[i] - 0.5, bev); hm[i] = bev ? Math.sqrt(Math.max(0, k * (2 * bev - k))) : 0; }
    const r = m.r, n = r.length, lw = o.lw === undefined ? 2 : o.lw;
    const line = o.line === undefined ? m.line : C(o.line);
    if (lw) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (d[i]) continue;
      const near = (x > 0 && d[i - 1]) || (x < w - 1 && d[i + 1]) || (y > 0 && d[i - w]) || (y < h - 1 && d[i + w]);
      const low = lw > 1 && ((y > 1 && d[i - w * 2]) || (x > 1 && d[i - 2]) || (x > 0 && y > 0 && d[i - w - 1]));
      const px = x + x0 - 1, py = y + y0 - 1;
      if ((near || low) && px > 1 && py > 1 && px < N - 2 && py < N - 2) g[py * N + px] = line;
    }
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (!d[i]) continue;
      const X = x + x0 - 1, Y = y + y0 - 1;
      let nx = (hm[i - 1] * 2 + hm[i - w - 1] + hm[i + w - 1] - hm[i + 1] * 2 - hm[i - w + 1] - hm[i + w + 1]) / 8;
      let ny = (hm[i - w] * 2 + hm[i - w - 1] + hm[i - w + 1] - hm[i + w] * 2 - hm[i + w - 1] - hm[i + w + 1]) / 8;
      const len = Math.hypot(nx, ny, 1);
      nx /= len; ny /= len;
      const nz = 1 / len;
      const u = (X - s.x0) / (s.x1 - s.x0 + 1), v = (Y - s.y0) / (s.y1 - s.y0 + 1);
      let t = 0.1 + 0.62 * Math.max(0, -0.48 * nx - 0.62 * ny + 0.62 * nz) + 0.34 * (1 - (u * 0.45 + v * 0.55));
      if (d[i] < 2.5 && nx + ny > 0.45) t += 0.12;
      if (m.tex) t += m.tex(X, Y);
      if (o.t) t += o.t(X, Y);
      if (m.gloss) t += Math.pow(Math.max(0, -0.27 * nx - 0.36 * ny + 0.89 * nz), 30) * m.gloss * (nx < -0.1 || ny < -0.1 ? 1 : 0.15);
      const k = Math.floor(t * (n - 1) + 0.5 + (BAYER[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.7);
      g[Y * N + X] = r[k < 0 ? 0 : k >= n ? n - 1 : k];
    }
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < N - 3 && y < N - 3) g[y * N + x] = C(c);
  }
  // 平塗り。clip が真なら既に絵がある所だけ
  function fill(s, c, clip) {
    for (let y = Math.floor(s.y0); y <= Math.ceil(s.y1); y++) for (let x = Math.floor(s.x0); x <= Math.ceil(s.x1); x++) {
      if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !s.f(x, y)) continue;
      if (clip && !g[y * N + x]) continue;
      const v = typeof c === "function" ? c(x, y) : c;
      if (v) g[y * N + x] = C(v);
    }
  }
  function dot(x, y, r, c) {
    const q = (r + 0.3) * (r + 0.3);
    for (let j = Math.floor(y - r); j <= y + r + 0.5; j++) for (let i = Math.floor(x - r); i <= x + r + 0.5; i++)
      if ((i - x) * (i - x) + (j - y) * (j - y) <= q) px(i, j, c);
  }
  function line(p, c, w) {
    w = w || 1;
    const col = C(c), h = (w - 1) >> 1;
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], x1 = p[k][0], y1 = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, col);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [], m = n || 24;
    for (let i = 0; i <= m; i++) { const a = a0 + (a1 - a0) * i / m; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return p;
  }
  // 十字のきらめき
  function star(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = r > 3 ? 1 : 0;
    if (edge) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const e = Math.abs(i) < r * 0.35 ? k + 1 : 1;
        for (let j = -e; j <= e; j++) { px(x + i, y + j, edge); px(x + j, y + i, edge); }
      }
    }
    for (let i = -r; i <= r; i++) {
      px(x + i, y, Math.abs(i) > r * 0.6 ? c : "#ffffff");
      px(x, y + i, Math.abs(i) > r * 0.6 ? c : "#ffffff");
    }
    if (k) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(x + i, y + j, i && j ? c : "#ffffff");
  }
  // 周期内の瞬き（0〜r〜0）
  function blink(t, at, dur, r, per) {
    const q = ((t - at) % per + per) % per;
    return q < dur ? Math.round(Math.sin((q + 0.5) / dur * Math.PI) * r) : 0;
  }
  // 部品は一度だけ描いて使い回す
  function sprite(key, fn) {
    let s = store.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; fn(); g = prev;
      const idx = [];
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < N * N; i++) if (buf[i]) {
        idx.push(i);
        const x = i % N, y = (i / N) | 0;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
      s = { buf: buf, idx: Int32Array.from(idx), x0: x0, y0: y0, x1: x1, y1: y1 };
      store.set(key, s);
    }
    return s;
  }
  function stamp(s, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const idx = s.idx, buf = s.buf;
    if (s.x0 + dx < 2 || s.x1 + dx > N - 3 || s.y0 + dy < 2 || s.y1 + dy > N - 3) {
      for (let i = 0; i < idx.length; i++) { const q = idx[i]; px(q % N + dx, ((q / N) | 0) + dy, buf[q]); }
      return;
    }
    const off = dy * N + dx;
    for (let i = 0; i < idx.length; i++) g[idx[i] + off] = buf[idx[i]];
  }
  // (cx,cy) を軸に回転・拡縮して置く

  const CX = 82;
  const half = y => 15 + (y - 18) * 0.24;
  function base() {
    // 足元の地面と光の受け皿
    solid(E(CX, 134, 66, 17), M("#4a2410 #7a3c14 #a85c18 #cc8424 #eab038"), { bev: 6, t: (x, y) => 0.45 * (1 - Math.hypot((x - CX) / 62, (y - 134) / 16)) });
    fill(E(CX, 134, 46, 11), (x, y) => (x + y) & 1 ? "#f4bc40" : null);
    fill(E(CX, 134, 36, 8), "#ffe27a");
    fill(E(CX, 134, 26, 5), "#fff8d0");
  }
  function scene(t, a) {
    stamp(sprite("base", base));
    // 同心円の光輪
    for (let k = 0; k < 3; k++) {
      const p = ((t / 24) + k / 3) % 1;
      const c = p < 0.4 ? "#fffbe0" : p < 0.72 ? "#ffd860" : "#e89c28";
      line(arc(CX, 134, 24 + p * 40, 5 + p * 11, 0, TAU, 72), c, p < 0.55 ? 2 : 1);
    }
    // 光の柱：中心ほど白く、外側は透けるように網点へ
    for (let y = 14; y <= 135; y++) {
      const hw = half(y) - (y > 126 ? (y - 126) * (y - 126) * 0.28 : 0);
      for (let x = Math.ceil(CX - hw); x <= CX + hw; x++) {
        const s = (x - CX) / hw, d = Math.abs(s);
        const ray = Math.sin(s * 11 + Math.sin(a) * 1.4) * 0.6 + Math.sin(s * 23 - Math.sin(a * 2) * 1.1 + 2) * 0.4;
        const flow = noise(s * 9 + 20, (y - t * (121 / 48)) * 0.07 + 40);
        const wrap = noise(s * 9 + 20, (y - (t - 48) * (121 / 48)) * 0.07 + 40);
        const v = 1 - d + ray * 0.17 + (flow * (1 - t / 48) + wrap * (t / 48) - 0.5) * 0.2;
        const b = BAYER[(y & 3) * 4 + (x & 3)] / 16;
        let c;
        if (v > 0.86) c = "#ffffff";
        else if (v > 0.68) c = b < (v - 0.68) * 5 ? "#ffffff" : "#fffbe2";
        else if (v > 0.48) c = b < (v - 0.48) * 5 ? "#fffbe2" : "#fff0a6";
        else if (v > 0.29) c = b < (v - 0.29) * 5 ? "#fff0a6" : "#ffd65e";
        else if (v > 0.08) c = b < 0.35 + (v - 0.08) * 3 ? "#ffc444" : null;
        else c = b < 0.3 ? "#f2a430" : null;
        if (c) px(x, y, c);
      }
      if (y % 3) { px(CX - hw - 1, y, "#e89628"); px(CX + hw + 1, y, "#c8741c"); }
    }
    // 天の光源
    stamp(sprite("sun", () => {
      solid(E(CX, 17, 27, 8), M("#b86c14 #e89c20 #ffd048 #fff098 #ffffe8"), { bev: 5 });
      fill(E(CX - 2, 15, 16, 4), "#fffdf0");
    }));
    for (let k = -3; k <= 3; k++) {
      if (!k) continue;
      const q = 2 + Math.round(2 * (1 + Math.sin(a * 2 + k)));
      line([[CX + k * 10, 8 + Math.abs(k)], [CX + k * 10 + k * q * 0.7, 8 + Math.abs(k) - q * 0.5 + 1]], "#ffd65e", 2);
    }
    // 舞い上がる金の塵
    for (let i = 0; i < 26; i++) {
      const p = ((t + i * 13) % 48) / 48;
      const lane = (hash(i, 7) - 0.5) * 2;
      const y = 138 - p * 104 - hash(i, 3) * 10;
      const x = CX + lane * (half(y) + 14) + Math.sin(a + i) * 4;
      const big = i % 4 === 0;
      if (big) star(x, y, p < 0.12 || p > 0.88 ? 2 : 5, "#ffc830", "#8a4c10");
      else { dot(x, y, 2, "#9a5a14"); dot(x, y, 1, i % 3 ? "#ffe060" : "#fff8c0"); }
    }
    for (const [x, y, at] of [[20, 58, 4], [146, 74, 20], [28, 104, 32], [136, 36, 40]]) star(x, y, blink(t, at, 12, 8, 48), "#ffd040", "#8a4c10");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0); g = screen;
    scene(t, t / 48 * TAU);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_sunbeam_pillar_drop_hi;
},
function(){
const ui_web_cloud_bandwidth_meter_hi = (() => {
  // 緑と青の矢印が往復する通信帯域モニターUI　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let g = screen;
  const hexMemo = {}, store = new Map();
  const TAU = Math.PI * 2;
  function C(h) {
    if (typeof h !== "string") return h;
    let v = hexMemo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexMemo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const bb = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色から階調帯を作る
  function M(list, tex, gloss) {
    const s = list.split(" ").map(C), r = [];
    const n = s.length * 2 - 1;
    for (let i = 0; i < n; i++) r.push(i % 2 ? mix(s[i >> 1], s[(i >> 1) + 1], 0.5) : s[i >> 1]);
    return { r: r, tex: tex || null, gloss: gloss || 0, line: mix(s[0], C("#140a1e"), 0.55) };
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
  // 質感（明るさの増減）
  const TX = {
    grain: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.14 + (hash(x, y) > 0.94 ? 0.1 : hash(x, y) < 0.06 ? -0.1 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.08, y * 0.9) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.05) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.9, y * 0.08) - 0.5) * 0.12; },
    weave: (x, y) => ((x >> 1) + (y >> 1)) % 2 ? -0.07 : 0.05,
    rock: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.12,
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.3) - 0.5) * 0.24,
    soft: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.07
  };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 形（外接枠と内外判定）
  function shape(x0, y0, x1, y1, f) { return { x0: x0, y0: y0, x1: x1, y1: y1, f: f }; }
  function E(cx, cy, rx, ry, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / (rx + 0.3), v = (dy * c - dx * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    });
  }
  function P(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    });
  }
  // 太さが r0 から r1 へ変わる折れ線
  function B(x, y, w, h, r) {
    r = r || 0;
    return shape(x, y, x + w - 1, y + h - 1, (px, py) => {
      if (px < x - 0.3 || py < y - 0.3 || px > x + w - 0.7 || py > y + h - 0.7) return false;
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0), dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + 0.5;
    });
  }
  function U() {
    const s = Array.from(arguments);
    return shape(Math.min(...s.map(q => q.x0)), Math.min(...s.map(q => q.y0)), Math.max(...s.map(q => q.x1)), Math.max(...s.map(q => q.y1)), (x, y) => s.some(q => q.f(x, y)));
  }

  // 丸みのある立体として陰影を付ける（左上光源）
  function solid(s, m, o) {
    o = o || {};
    const x0 = Math.max(3, Math.floor(s.x0) - 1), y0 = Math.max(3, Math.floor(s.y0) - 1);
    const x1 = Math.min(N - 4, Math.ceil(s.x1) + 1), y1 = Math.min(N - 4, Math.ceil(s.y1) + 1);
    const w = x1 - x0 + 3, h = y1 - y0 + 3;
    if (w < 3 || h < 3) return;
    const d = new Float32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (s.f(x, y)) d[(y - y0 + 1) * w + x - x0 + 1] = 99;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.4, d[i - w + 1] + 1.4);
    }
    for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.4, d[i + w - 1] + 1.4);
    }
    const bev = o.bev === undefined ? 7 : o.bev;
    const hm = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) if (d[i]) { const k = Math.min(d[i] - 0.5, bev); hm[i] = bev ? Math.sqrt(Math.max(0, k * (2 * bev - k))) : 0; }
    const r = m.r, n = r.length, lw = o.lw === undefined ? 2 : o.lw;
    const line = o.line === undefined ? m.line : C(o.line);
    if (lw) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (d[i]) continue;
      const near = (x > 0 && d[i - 1]) || (x < w - 1 && d[i + 1]) || (y > 0 && d[i - w]) || (y < h - 1 && d[i + w]);
      const low = lw > 1 && ((y > 1 && d[i - w * 2]) || (x > 1 && d[i - 2]) || (x > 0 && y > 0 && d[i - w - 1]));
      const px = x + x0 - 1, py = y + y0 - 1;
      if ((near || low) && px > 1 && py > 1 && px < N - 2 && py < N - 2) g[py * N + px] = line;
    }
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (!d[i]) continue;
      const X = x + x0 - 1, Y = y + y0 - 1;
      let nx = (hm[i - 1] * 2 + hm[i - w - 1] + hm[i + w - 1] - hm[i + 1] * 2 - hm[i - w + 1] - hm[i + w + 1]) / 8;
      let ny = (hm[i - w] * 2 + hm[i - w - 1] + hm[i - w + 1] - hm[i + w] * 2 - hm[i + w - 1] - hm[i + w + 1]) / 8;
      const len = Math.hypot(nx, ny, 1);
      nx /= len; ny /= len;
      const nz = 1 / len;
      const u = (X - s.x0) / (s.x1 - s.x0 + 1), v = (Y - s.y0) / (s.y1 - s.y0 + 1);
      let t = 0.1 + 0.62 * Math.max(0, -0.48 * nx - 0.62 * ny + 0.62 * nz) + 0.34 * (1 - (u * 0.45 + v * 0.55));
      if (d[i] < 2.5 && nx + ny > 0.45) t += 0.12;
      if (m.tex) t += m.tex(X, Y);
      if (o.t) t += o.t(X, Y);
      if (m.gloss) t += Math.pow(Math.max(0, -0.27 * nx - 0.36 * ny + 0.89 * nz), 30) * m.gloss * (nx < -0.1 || ny < -0.1 ? 1 : 0.15);
      const k = Math.floor(t * (n - 1) + 0.5 + (BAYER[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.7);
      g[Y * N + X] = r[k < 0 ? 0 : k >= n ? n - 1 : k];
    }
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < N - 3 && y < N - 3) g[y * N + x] = C(c);
  }
  // 平塗り。clip が真なら既に絵がある所だけ
  function line(p, c, w) {
    w = w || 1;
    const col = C(c), h = (w - 1) >> 1;
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], x1 = p[k][0], y1 = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, col);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [], m = n || 24;
    for (let i = 0; i <= m; i++) { const a = a0 + (a1 - a0) * i / m; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return p;
  }
  // 十字のきらめき
  function star(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = r > 3 ? 1 : 0;
    if (edge) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const e = Math.abs(i) < r * 0.35 ? k + 1 : 1;
        for (let j = -e; j <= e; j++) { px(x + i, y + j, edge); px(x + j, y + i, edge); }
      }
    }
    for (let i = -r; i <= r; i++) {
      px(x + i, y, Math.abs(i) > r * 0.6 ? c : "#ffffff");
      px(x, y + i, Math.abs(i) > r * 0.6 ? c : "#ffffff");
    }
    if (k) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(x + i, y + j, i && j ? c : "#ffffff");
  }
  // 周期内の瞬き（0〜r〜0）
  function blink(t, at, dur, r, per) {
    const q = ((t - at) % per + per) % per;
    return q < dur ? Math.round(Math.sin((q + 0.5) / dur * Math.PI) * r) : 0;
  }
  // 部品は一度だけ描いて使い回す
  function sprite(key, fn) {
    let s = store.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; fn(); g = prev;
      const idx = [];
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < N * N; i++) if (buf[i]) {
        idx.push(i);
        const x = i % N, y = (i / N) | 0;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
      s = { buf: buf, idx: Int32Array.from(idx), x0: x0, y0: y0, x1: x1, y1: y1 };
      store.set(key, s);
    }
    return s;
  }
  function stamp(s, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const idx = s.idx, buf = s.buf;
    if (s.x0 + dx < 2 || s.x1 + dx > N - 3 || s.y0 + dy < 2 || s.y1 + dy > N - 3) {
      for (let i = 0; i < idx.length; i++) { const q = idx[i]; px(q % N + dx, ((q / N) | 0) + dy, buf[q]); }
      return;
    }
    const off = dy * N + dx;
    for (let i = 0; i < idx.length; i++) g[idx[i] + off] = buf[idx[i]];
  }
  // (cx,cy) を軸に回転・拡縮して置く

  const CLOUD = M("#6c84c0 #93aee0 #bcd0f4 #dfeaff #f6faff #ffffff", TX.soft);
  function cloud() {
    solid(U(E(46, 56, 29, 24), E(76, 40, 34, 29), E(111, 49, 29, 25), E(131, 64, 20, 18), B(24, 56, 122, 27, 13)), CLOUD, { bev: 16, line: "#34427c" });
    line(arc(75, 41, 25, 21, 3.5, 4.6), "#ffffff", 3);
    line(arc(46, 56, 21, 17, 3.3, 4.2), "#ffffff", 2);
    line(arc(111, 50, 21, 17, 4.6, 5.6), "#c4d4f4", 2);
    // 計器のくぼみ
    solid(B(50, 44, 68, 30, 5), M("#1b2450 #26326a #334486"), { bev: 2, lw: 1, t: (x, y) => y < 47 ? -0.6 : 0 });
    for (let y = 50; y < 72; y += 6) line([[54, y], [113, y]], "#3e5096");
  }
  function arrow(cx, cy, up, m) {
    const s = up ? 1 : -1;
    solid(P([[cx, cy - 26 * s], [cx + 23, cy - 2 * s], [cx + 11, cy - 2 * s], [cx + 11, cy + 25 * s], [cx - 11, cy + 25 * s], [cx - 11, cy - 2 * s], [cx - 23, cy - 2 * s]]), m, { bev: 6 });
    line([[cx - 17, cy - 4 * s], [cx, cy - 21 * s]], "#ffffff", 2);
    line([[cx - 7, cy + s], [cx - 7, cy + 19 * s]], "#ffffff", 2);
  }
  function scene(t, a) {
    stamp(sprite("cloud", cloud));
    for (let i = 0; i < 9; i++) {
      const h = 4 + Math.round(9 + 8 * Math.sin(a * 2 + i * 0.9) * Math.cos(a + i * 0.4));
      const x = 55 + i * 7, up = i < 5;
      for (let y = 0; y < h; y++) {
        if (y % 3 === 2) continue;
        line([[x, 70 - y], [x + 4, 70 - y]], up ? (y > 14 ? "#baf8c4" : "#34cc70") : (y > 14 ? "#c0e4ff" : "#3c98f8"));
        px(x, 70 - y, up ? "#a0f0b4" : "#a4d4ff");
      }
    }
    const up = Math.round(Math.abs(Math.sin(a * 2)) * 9), dn = Math.round(Math.abs(Math.cos(a * 2)) * 9);
    stamp(sprite("up", () => arrow(50, 119, true, M("#0c5434 #127c44 #20a856 #46d070 #94f0a4", TX.soft, 0.5))), 0, -up + 4);
    stamp(sprite("down", () => arrow(114, 113, false, M("#14307c #1c4cb4 #2874e4 #4ca4ff #a0d8ff", TX.soft, 0.5))), 0, dn - 4);
    // 往復するデータの粒
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 8) % 24) / 24;
      solid(B(75, Math.round(138 - p * 50), 6, 8, 2), M("#127c44 #34cc70 #b0f8bc"), { bev: 2, lw: 1 });
      solid(B(84, Math.round(88 + p * 50), 6, 8, 2), M("#1c4cb4 #3c98f8 #bce4ff"), { bev: 2, lw: 1 });
    }
    star(33, 45, blink(t, 6, 12, 6, 48), "#8cc8ff", "#34427c");
    star(132, 56, blink(t, 30, 12, 5, 48), "#8cc8ff", "#34427c");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0); g = screen;
    scene(t, t / 48 * TAU);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_web_cloud_bandwidth_meter_hi;
},
function(){
const toy_snow_duck_maker_hi = (() => {
  // 雪を挟んでアヒルを作る黄色い雪型トング　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let g = screen;
  const hexMemo = {}, store = new Map();
  const TAU = Math.PI * 2;
  function C(h) {
    if (typeof h !== "string") return h;
    let v = hexMemo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexMemo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const bb = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色から階調帯を作る
  function M(list, tex, gloss) {
    const s = list.split(" ").map(C), r = [];
    const n = s.length * 2 - 1;
    for (let i = 0; i < n; i++) r.push(i % 2 ? mix(s[i >> 1], s[(i >> 1) + 1], 0.5) : s[i >> 1]);
    return { r: r, tex: tex || null, gloss: gloss || 0, line: mix(s[0], C("#140a1e"), 0.55) };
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
  // 質感（明るさの増減）
  const TX = {
    grain: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.14 + (hash(x, y) > 0.94 ? 0.1 : hash(x, y) < 0.06 ? -0.1 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.08, y * 0.9) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.05) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.9, y * 0.08) - 0.5) * 0.12; },
    weave: (x, y) => ((x >> 1) + (y >> 1)) % 2 ? -0.07 : 0.05,
    rock: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.12,
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.3) - 0.5) * 0.24,
    soft: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.07
  };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 形（外接枠と内外判定）
  function shape(x0, y0, x1, y1, f) { return { x0: x0, y0: y0, x1: x1, y1: y1, f: f }; }
  function E(cx, cy, rx, ry, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / (rx + 0.3), v = (dy * c - dx * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    });
  }
  function P(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    });
  }
  // 太さが r0 から r1 へ変わる折れ線
  function L(p, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const R = Math.max(r0, r1) + 1, seg = [];
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let i = 1; i < p.length; i++) {
      const dx = p[i][0] - p[i - 1][0], dy = p[i][1] - p[i - 1][1];
      seg.push([p[i - 1][0], p[i - 1][1], dx, dy, dx * dx + dy * dy || 1, r0 + (r1 - r0) * (i - 1) / (p.length - 1), (r1 - r0) / (p.length - 1)]);
    }
    return shape(a - R, b - R, c + R, d + R, (x, y) => {
      for (let i = 0; i < seg.length; i++) {
        const q = seg[i];
        let t = ((x - q[0]) * q[2] + (y - q[1]) * q[3]) / q[4];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - q[0] - t * q[2], ey = y - q[1] - t * q[3], w = q[5] + q[6] * t + 0.3;
        if (ex * ex + ey * ey <= w * w) return true;
      }
      return false;
    });
  }
  function D(a, b) { return shape(a.x0, a.y0, a.x1, a.y1, (x, y) => a.f(x, y) && !b.f(x, y)); }
  function I(a, b) { return shape(a.x0, a.y0, a.x1, a.y1, (x, y) => a.f(x, y) && b.f(x, y)); }
  function U() {
    const s = Array.from(arguments);
    return shape(Math.min(...s.map(q => q.x0)), Math.min(...s.map(q => q.y0)), Math.max(...s.map(q => q.x1)), Math.max(...s.map(q => q.y1)), (x, y) => s.some(q => q.f(x, y)));
  }

  // 丸みのある立体として陰影を付ける（左上光源）
  function solid(s, m, o) {
    o = o || {};
    const x0 = Math.max(3, Math.floor(s.x0) - 1), y0 = Math.max(3, Math.floor(s.y0) - 1);
    const x1 = Math.min(N - 4, Math.ceil(s.x1) + 1), y1 = Math.min(N - 4, Math.ceil(s.y1) + 1);
    const w = x1 - x0 + 3, h = y1 - y0 + 3;
    if (w < 3 || h < 3) return;
    const d = new Float32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (s.f(x, y)) d[(y - y0 + 1) * w + x - x0 + 1] = 99;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.4, d[i - w + 1] + 1.4);
    }
    for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.4, d[i + w - 1] + 1.4);
    }
    const bev = o.bev === undefined ? 7 : o.bev;
    const hm = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) if (d[i]) { const k = Math.min(d[i] - 0.5, bev); hm[i] = bev ? Math.sqrt(Math.max(0, k * (2 * bev - k))) : 0; }
    const r = m.r, n = r.length, lw = o.lw === undefined ? 2 : o.lw;
    const line = o.line === undefined ? m.line : C(o.line);
    if (lw) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (d[i]) continue;
      const near = (x > 0 && d[i - 1]) || (x < w - 1 && d[i + 1]) || (y > 0 && d[i - w]) || (y < h - 1 && d[i + w]);
      const low = lw > 1 && ((y > 1 && d[i - w * 2]) || (x > 1 && d[i - 2]) || (x > 0 && y > 0 && d[i - w - 1]));
      const px = x + x0 - 1, py = y + y0 - 1;
      if ((near || low) && px > 1 && py > 1 && px < N - 2 && py < N - 2) g[py * N + px] = line;
    }
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (!d[i]) continue;
      const X = x + x0 - 1, Y = y + y0 - 1;
      let nx = (hm[i - 1] * 2 + hm[i - w - 1] + hm[i + w - 1] - hm[i + 1] * 2 - hm[i - w + 1] - hm[i + w + 1]) / 8;
      let ny = (hm[i - w] * 2 + hm[i - w - 1] + hm[i - w + 1] - hm[i + w] * 2 - hm[i + w - 1] - hm[i + w + 1]) / 8;
      const len = Math.hypot(nx, ny, 1);
      nx /= len; ny /= len;
      const nz = 1 / len;
      const u = (X - s.x0) / (s.x1 - s.x0 + 1), v = (Y - s.y0) / (s.y1 - s.y0 + 1);
      let t = 0.1 + 0.62 * Math.max(0, -0.48 * nx - 0.62 * ny + 0.62 * nz) + 0.34 * (1 - (u * 0.45 + v * 0.55));
      if (d[i] < 2.5 && nx + ny > 0.45) t += 0.12;
      if (m.tex) t += m.tex(X, Y);
      if (o.t) t += o.t(X, Y);
      if (m.gloss) t += Math.pow(Math.max(0, -0.27 * nx - 0.36 * ny + 0.89 * nz), 30) * m.gloss * (nx < -0.1 || ny < -0.1 ? 1 : 0.15);
      const k = Math.floor(t * (n - 1) + 0.5 + (BAYER[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.7);
      g[Y * N + X] = r[k < 0 ? 0 : k >= n ? n - 1 : k];
    }
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < N - 3 && y < N - 3) g[y * N + x] = C(c);
  }
  // 平塗り。clip が真なら既に絵がある所だけ
  function fill(s, c, clip) {
    for (let y = Math.floor(s.y0); y <= Math.ceil(s.y1); y++) for (let x = Math.floor(s.x0); x <= Math.ceil(s.x1); x++) {
      if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !s.f(x, y)) continue;
      if (clip && !g[y * N + x]) continue;
      const v = typeof c === "function" ? c(x, y) : c;
      if (v) g[y * N + x] = C(v);
    }
  }
  function dot(x, y, r, c) {
    const q = (r + 0.3) * (r + 0.3);
    for (let j = Math.floor(y - r); j <= y + r + 0.5; j++) for (let i = Math.floor(x - r); i <= x + r + 0.5; i++)
      if ((i - x) * (i - x) + (j - y) * (j - y) <= q) px(i, j, c);
  }
  function line(p, c, w) {
    w = w || 1;
    const col = C(c), h = (w - 1) >> 1;
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], x1 = p[k][0], y1 = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, col);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [], m = n || 24;
    for (let i = 0; i <= m; i++) { const a = a0 + (a1 - a0) * i / m; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return p;
  }
  function bez(a, b, c, d, n) {
    const p = [], m = n || 20;
    for (let i = 0; i <= m; i++) {
      const t = i / m, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 十字のきらめき
  function star(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = r > 3 ? 1 : 0;
    if (edge) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const e = Math.abs(i) < r * 0.35 ? k + 1 : 1;
        for (let j = -e; j <= e; j++) { px(x + i, y + j, edge); px(x + j, y + i, edge); }
      }
    }
    for (let i = -r; i <= r; i++) {
      px(x + i, y, Math.abs(i) > r * 0.6 ? c : "#ffffff");
      px(x, y + i, Math.abs(i) > r * 0.6 ? c : "#ffffff");
    }
    if (k) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(x + i, y + j, i && j ? c : "#ffffff");
  }
  // 周期内の瞬き（0〜r〜0）
  // 部品は一度だけ描いて使い回す
  function sprite(key, fn) {
    let s = store.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; fn(); g = prev;
      const idx = [];
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < N * N; i++) if (buf[i]) {
        idx.push(i);
        const x = i % N, y = (i / N) | 0;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
      s = { buf: buf, idx: Int32Array.from(idx), x0: x0, y0: y0, x1: x1, y1: y1 };
      store.set(key, s);
    }
    return s;
  }
  function stamp(s, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const idx = s.idx, buf = s.buf;
    if (s.x0 + dx < 2 || s.x1 + dx > N - 3 || s.y0 + dy < 2 || s.y1 + dy > N - 3) {
      for (let i = 0; i < idx.length; i++) { const q = idx[i]; px(q % N + dx, ((q / N) | 0) + dy, buf[q]); }
      return;
    }
    const off = dy * N + dx;
    for (let i = 0; i < idx.length; i++) g[idx[i] + off] = buf[idx[i]];
  }
  // (cx,cy) を軸に回転・拡縮して置く

  const YEL = M("#8a4c08 #c07c08 #eaac10 #ffd024 #ffe664 #fff8b8", TX.soft, 0.55);
  const SNOW = M("#8494c4 #a8bce4 #cbdcf4 #e6f0ff #f8fbff #ffffff", TX.grain);
  function arm(side) {
    // side=-1 は左の型。持ち手は中央で交差する
    const s = -side;
    const path = bez([82 + side * 22, 80], [82 + side * 8, 94], [82, 100], [82 + s * 15, 116]);
    solid(L(path, 6, 5), YEL, { bev: 5 });
    const hx = 82 + s * 23, hy = 131;
    solid(D(E(hx, hy, 18, 17), E(hx, hy, 9, 8)), YEL, { bev: 4 });
    line(arc(hx, hy, 13, 12, 3.5, 4.6), "#fffce0", 2);
  }
  // 半球の型。内側のくぼみが開くと見える
  function mold(side) {
    const cx = 82 + side * 22, inner = -side;
    const half = x => side < 0 ? x <= cx + 2 : x >= cx - 2;
    const shell = U(E(cx, 62, 26, 27), E(cx + side * 3, 39, 16, 15));
    solid(I(shell, shape(cx - 40, 16, cx + 40, 96, x => half(x))), YEL, { bev: 13 });
    const lip = I(U(E(cx, 62, 20, 21), E(cx + side, 40, 11, 11)), shape(cx - 40, 16, cx + 40, 96, x => side < 0 ? x >= cx - 9 && x <= cx + 2 : x <= cx + 9 && x >= cx - 2));
    solid(lip, M("#7a4406 #a86408 #c88410 #e8a818"), { bev: 3, lw: 1, t: (x, y) => (y - 62) * 0.008 });
    line(arc(cx + side * 4, 62, 17, 19, side < 0 ? 2.6 : -0.6, side < 0 ? 3.8 : 0.6), "#fff6b0", 3);
    dot(cx + side * 9, 37, 2, "#fffce0");
    solid(E(cx + inner * 1, 87, 5, 4), YEL, { bev: 3, lw: 1 });
  }
  function duck() {
    solid(U(E(84, 72, 25, 18), P([[99, 64], [118, 50], [110, 76]])), SNOW, { bev: 13, line: "#475288" });
    solid(E(72, 45, 17, 16), SNOW, { bev: 11, line: "#475288" });
    solid(P([[59, 44], [44, 50], [48, 54], [60, 54]]), M("#8ea4d4 #bcd0f0 #e4eefc"), { bev: 3, line: "#475288" });
    dot(65, 41, 3, "#251c3c"); dot(64, 40, 0, "#ffffff"); dot(65, 39, 1, "#ffffff");
    fill(E(72, 51, 4, 2), "#ffbcd0");
    line(bez([76, 70], [82, 86], [102, 84], [106, 68]), "#96acdc", 2);
    line(bez([80, 69], [86, 78], [96, 78], [100, 68]), "#b4c8ee", 2);
    line(arc(70, 44, 12, 11, 3.6, 4.9), "#ffffff", 3);
  }
  function scene(t, a) {
    const ease = u => u * u * (3 - 2 * u);
    const open = t < 8 ? 0 : t < 18 ? ease((t - 8) / 10) : t < 36 ? 1 : t < 46 ? 1 - ease((t - 36) / 10) : 0;
    const off = Math.round(open * 21);
    stamp(sprite("armL", () => arm(-1)), -off * 0.8, 0);
    stamp(sprite("armR", () => arm(1)), off * 0.8, 0);
    solid(E(82, 98, 6, 6), M("#7a3408 #bc5c10 #f08c28 #ffc070", null, 0.8), { bev: 5 });
    dot(80, 96, 1, "#fff0d0");
    const hop = open > 0.95 ? Math.round(Math.abs(Math.sin((t - 18) / 18 * TAU)) * 4) : 0;
    const d = sprite("duck", duck);
    if (open > 0.04 && open <= 0.55) stamp(d, 0, 0);
    stamp(sprite("moldL", () => mold(-1)), -off, 0);
    stamp(sprite("moldR", () => mold(1)), off, 0);
    if (open > 0.55) stamp(d, 0, -hop);
    if (open < 0.05) { line([[82, 27], [82, 86]], "#9c5c08", 2); line([[84, 30], [84, 82]], "#fff08c"); }
    if (t >= 18 && t < 28) {
      const r = t - 18;
      for (const [x, y] of [[-1, -1], [1, -1], [-1.2, 0.3], [1.2, 0.3]]) star(82 + x * (26 + r * 2), 56 + y * (22 + r), 5 - (r >> 1), "#9cd0ff", "#475288");
    }
    for (const [x, y, o] of [[24, 22, 0], [138, 24, 16], [82, 16, 30], [20, 96, 8], [144, 100, 38]]) {
      const p = (t + o) % 48, sy = y + p * 0.25, sx = x + Math.sin(p / 48 * TAU) * 3;
      const r = 3 + (p < 24 ? 1 : 0);
      for (const [dx, dy] of [[1, 1], [1, -1]]) line([[sx - dx * (r - 1), sy - dy * (r - 1)], [sx + dx * (r - 1), sy + dy * (r - 1)]], "#6c98e0");
      star(sx, sy, r + 1, "#9cc8ff", "#475288");
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0); g = screen;
    scene(t, t / 48 * TAU);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return toy_snow_duck_maker_hi;
},
function(){
const floorball_holed_ball_hi = (() => {
  // 丸い穴が空いた白いフロアボールと棒　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let g = screen;
  const hexMemo = {}, store = new Map();
  const TAU = Math.PI * 2;
  function C(h) {
    if (typeof h !== "string") return h;
    let v = hexMemo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexMemo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const bb = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色から階調帯を作る
  function M(list, tex, gloss) {
    const s = list.split(" ").map(C), r = [];
    const n = s.length * 2 - 1;
    for (let i = 0; i < n; i++) r.push(i % 2 ? mix(s[i >> 1], s[(i >> 1) + 1], 0.5) : s[i >> 1]);
    return { r: r, tex: tex || null, gloss: gloss || 0, line: mix(s[0], C("#140a1e"), 0.55) };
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
  // 質感（明るさの増減）
  const TX = {
    grain: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.14 + (hash(x, y) > 0.94 ? 0.1 : hash(x, y) < 0.06 ? -0.1 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.08, y * 0.9) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.05) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.9, y * 0.08) - 0.5) * 0.12; },
    weave: (x, y) => ((x >> 1) + (y >> 1)) % 2 ? -0.07 : 0.05,
    rock: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.12,
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.3) - 0.5) * 0.24,
    soft: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.07
  };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 形（外接枠と内外判定）
  function shape(x0, y0, x1, y1, f) { return { x0: x0, y0: y0, x1: x1, y1: y1, f: f }; }
  function E(cx, cy, rx, ry, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / (rx + 0.3), v = (dy * c - dx * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    });
  }
  // 太さが r0 から r1 へ変わる折れ線
  function L(p, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const R = Math.max(r0, r1) + 1, seg = [];
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let i = 1; i < p.length; i++) {
      const dx = p[i][0] - p[i - 1][0], dy = p[i][1] - p[i - 1][1];
      seg.push([p[i - 1][0], p[i - 1][1], dx, dy, dx * dx + dy * dy || 1, r0 + (r1 - r0) * (i - 1) / (p.length - 1), (r1 - r0) / (p.length - 1)]);
    }
    return shape(a - R, b - R, c + R, d + R, (x, y) => {
      for (let i = 0; i < seg.length; i++) {
        const q = seg[i];
        let t = ((x - q[0]) * q[2] + (y - q[1]) * q[3]) / q[4];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - q[0] - t * q[2], ey = y - q[1] - t * q[3], w = q[5] + q[6] * t + 0.3;
        if (ex * ex + ey * ey <= w * w) return true;
      }
      return false;
    });
  }
  function U() {
    const s = Array.from(arguments);
    return shape(Math.min(...s.map(q => q.x0)), Math.min(...s.map(q => q.y0)), Math.max(...s.map(q => q.x1)), Math.max(...s.map(q => q.y1)), (x, y) => s.some(q => q.f(x, y)));
  }

  // 丸みのある立体として陰影を付ける（左上光源）
  function solid(s, m, o) {
    o = o || {};
    const x0 = Math.max(3, Math.floor(s.x0) - 1), y0 = Math.max(3, Math.floor(s.y0) - 1);
    const x1 = Math.min(N - 4, Math.ceil(s.x1) + 1), y1 = Math.min(N - 4, Math.ceil(s.y1) + 1);
    const w = x1 - x0 + 3, h = y1 - y0 + 3;
    if (w < 3 || h < 3) return;
    const d = new Float32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (s.f(x, y)) d[(y - y0 + 1) * w + x - x0 + 1] = 99;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.4, d[i - w + 1] + 1.4);
    }
    for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.4, d[i + w - 1] + 1.4);
    }
    const bev = o.bev === undefined ? 7 : o.bev;
    const hm = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) if (d[i]) { const k = Math.min(d[i] - 0.5, bev); hm[i] = bev ? Math.sqrt(Math.max(0, k * (2 * bev - k))) : 0; }
    const r = m.r, n = r.length, lw = o.lw === undefined ? 2 : o.lw;
    const line = o.line === undefined ? m.line : C(o.line);
    if (lw) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (d[i]) continue;
      const near = (x > 0 && d[i - 1]) || (x < w - 1 && d[i + 1]) || (y > 0 && d[i - w]) || (y < h - 1 && d[i + w]);
      const low = lw > 1 && ((y > 1 && d[i - w * 2]) || (x > 1 && d[i - 2]) || (x > 0 && y > 0 && d[i - w - 1]));
      const px = x + x0 - 1, py = y + y0 - 1;
      if ((near || low) && px > 1 && py > 1 && px < N - 2 && py < N - 2) g[py * N + px] = line;
    }
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (!d[i]) continue;
      const X = x + x0 - 1, Y = y + y0 - 1;
      let nx = (hm[i - 1] * 2 + hm[i - w - 1] + hm[i + w - 1] - hm[i + 1] * 2 - hm[i - w + 1] - hm[i + w + 1]) / 8;
      let ny = (hm[i - w] * 2 + hm[i - w - 1] + hm[i - w + 1] - hm[i + w] * 2 - hm[i + w - 1] - hm[i + w + 1]) / 8;
      const len = Math.hypot(nx, ny, 1);
      nx /= len; ny /= len;
      const nz = 1 / len;
      const u = (X - s.x0) / (s.x1 - s.x0 + 1), v = (Y - s.y0) / (s.y1 - s.y0 + 1);
      let t = 0.1 + 0.62 * Math.max(0, -0.48 * nx - 0.62 * ny + 0.62 * nz) + 0.34 * (1 - (u * 0.45 + v * 0.55));
      if (d[i] < 2.5 && nx + ny > 0.45) t += 0.12;
      if (m.tex) t += m.tex(X, Y);
      if (o.t) t += o.t(X, Y);
      if (m.gloss) t += Math.pow(Math.max(0, -0.27 * nx - 0.36 * ny + 0.89 * nz), 30) * m.gloss * (nx < -0.1 || ny < -0.1 ? 1 : 0.15);
      const k = Math.floor(t * (n - 1) + 0.5 + (BAYER[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.7);
      g[Y * N + X] = r[k < 0 ? 0 : k >= n ? n - 1 : k];
    }
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < N - 3 && y < N - 3) g[y * N + x] = C(c);
  }
  // 平塗り。clip が真なら既に絵がある所だけ
  function fill(s, c, clip) {
    for (let y = Math.floor(s.y0); y <= Math.ceil(s.y1); y++) for (let x = Math.floor(s.x0); x <= Math.ceil(s.x1); x++) {
      if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !s.f(x, y)) continue;
      if (clip && !g[y * N + x]) continue;
      const v = typeof c === "function" ? c(x, y) : c;
      if (v) g[y * N + x] = C(v);
    }
  }
  function dot(x, y, r, c) {
    const q = (r + 0.3) * (r + 0.3);
    for (let j = Math.floor(y - r); j <= y + r + 0.5; j++) for (let i = Math.floor(x - r); i <= x + r + 0.5; i++)
      if ((i - x) * (i - x) + (j - y) * (j - y) <= q) px(i, j, c);
  }
  function line(p, c, w) {
    w = w || 1;
    const col = C(c), h = (w - 1) >> 1;
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], x1 = p[k][0], y1 = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, col);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [], m = n || 24;
    for (let i = 0; i <= m; i++) { const a = a0 + (a1 - a0) * i / m; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return p;
  }
  function bez(a, b, c, d, n) {
    const p = [], m = n || 20;
    for (let i = 0; i <= m; i++) {
      const t = i / m, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 十字のきらめき
  function star(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = r > 3 ? 1 : 0;
    if (edge) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const e = Math.abs(i) < r * 0.35 ? k + 1 : 1;
        for (let j = -e; j <= e; j++) { px(x + i, y + j, edge); px(x + j, y + i, edge); }
      }
    }
    for (let i = -r; i <= r; i++) {
      px(x + i, y, Math.abs(i) > r * 0.6 ? c : "#ffffff");
      px(x, y + i, Math.abs(i) > r * 0.6 ? c : "#ffffff");
    }
    if (k) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(x + i, y + j, i && j ? c : "#ffffff");
  }
  // 周期内の瞬き（0〜r〜0）
  function blink(t, at, dur, r, per) {
    const q = ((t - at) % per + per) % per;
    return q < dur ? Math.round(Math.sin((q + 0.5) / dur * Math.PI) * r) : 0;
  }
  // 部品は一度だけ描いて使い回す
  function sprite(key, fn) {
    let s = store.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; fn(); g = prev;
      const idx = [];
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < N * N; i++) if (buf[i]) {
        idx.push(i);
        const x = i % N, y = (i / N) | 0;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
      s = { buf: buf, idx: Int32Array.from(idx), x0: x0, y0: y0, x1: x1, y1: y1 };
      store.set(key, s);
    }
    return s;
  }
  // (cx,cy) を軸に回転・拡縮して置く
  function spin(s, cx, cy, ang, dx, dy, sx, sy) {
    dx = dx || 0; dy = dy || 0; sx = sx === undefined ? 1 : sx; sy = sy === undefined ? 1 : sy;
    const c = Math.cos(ang), n = Math.sin(ang);
    let a = 999, b = 999, d = -999, e = -999;
    for (const q of [[s.x0, s.y0], [s.x1, s.y0], [s.x0, s.y1], [s.x1, s.y1]]) {
      const u = (q[0] - cx) * sx, v = (q[1] - cy) * sy;
      const x = cx + dx + u * c - v * n, y = cy + dy + u * n + v * c;
      a = Math.min(a, x); b = Math.min(b, y); d = Math.max(d, x); e = Math.max(e, y);
    }
    for (let y = Math.floor(b); y <= Math.ceil(e); y++) for (let x = Math.floor(a); x <= Math.ceil(d); x++) {
      const u = x - cx - dx, v = y - cy - dy;
      const X = Math.round(cx + (u * c + v * n) / sx), Y = Math.round(cy + (v * c - u * n) / sy);
      if (X >= 0 && Y >= 0 && X < N && Y < N) { const col = s.buf[Y * N + X]; if (col) px(x, y, col); }
    }
  }

  const BALL = M("#7c80a8 #a6accc #c9d0e6 #e6ecf8 #f8faff #ffffff", TX.soft, 0.7);
  const holes = [];
  for (let i = 0; i < 30; i++) {
    const y = 1 - (i + 0.5) / 15, r = Math.sqrt(1 - y * y), q = i * 2.39996;
    holes.push([Math.cos(q) * r, y, Math.sin(q) * r]);
  }
  function stick() {
    solid(L([[42, 27], [61, 107]], 4, 4), M("#1c2036 #333a58 #525c80 #8c98bc", TX.soft, 0.6), { bev: 4 });
    solid(L([[39, 26], [48, 66]], 6, 6), M("#101448 #1c2870 #2c40a0 #4c68cc", TX.weave), { bev: 5 });
    for (let i = 0; i < 7; i++) line([[34 + i * 1.4, 33 + i * 5.4], [45 + i * 1.4, 28 + i * 5.4]], "#ffd440", 2);
    solid(E(39, 24, 7, 4, -0.24), M("#a06c08 #e0a818 #ffe060"), { bev: 3 });
    // 穴あきの湾曲ブレード
    const blade = U(L(bez([59, 104], [64, 126], [68, 136], [84, 138]), 5, 9), L(bez([84, 138], [96, 140], [108, 134], [116, 120]), 10, 8), L(bez([66, 128], [74, 148], [106, 154], [118, 122]), 4, 5));
    solid(blade, M("#0c2070 #1440b0 #2068e0 #3c94ff #8cccff", TX.soft, 0.5), { bev: 5 });
    for (const [x, y] of [[76, 144], [89, 146], [101, 143], [110, 134]]) { solid(E(x, y - 2, 4, 3, -0.3), M("#081244 #0e1c60"), { bev: 1, lw: 0 }); line([[x - 3, y + 2], [x + 2, y + 1]], "#a8d8ff"); }
    line(bez([68, 124], [74, 136], [100, 140], [113, 120]), "#b4e0ff", 2);
  }
  function scene(t, a) {
    const hit = t < 10 ? -Math.sin(t / 10 * Math.PI / 2) : t < 14 ? -1 + (t - 10) / 4 * 1.7 : t < 24 ? 0.7 - (t - 14) / 10 * 0.7 : 0;
    const roll = t < 13 ? 0 : t < 30 ? Math.sin((t - 13) / 17 * Math.PI / 2) : (1 + Math.cos((t - 30) / 18 * Math.PI)) / 2;
    const bx = Math.round(112 + roll * 12), by = 100;
    fill(E(bx, 133, 26, 4), (x, y) => (x + y) & 1 ? "#6c688c" : "#8c88a8");
    spin(sprite("stick", stick), 42, 30, -hit * 0.16);
    solid(E(bx, by, 29, 29), BALL, { bev: 29, line: "#3a3860" });
    const rot = roll * 2.2;
    const cs = Math.cos(rot), sn = Math.sin(rot);
    for (const [x, y, z] of holes) {
      const u = x * cs - y * sn, v = x * sn + y * cs;
      if (z < 0.2) continue;
      const hx = bx + u * 25, hy = by + v * 25;
      const ang = Math.atan2(v, u);
      fill(E(hx, hy, 4.4 * z + 0.4, 4.4, ang), "#d0d6ec");
      fill(E(hx, hy, 3.4 * z, 3.4, ang), "#585284");
      fill(E(hx - u * 1.2, hy - v * 1.2 - 1, 2.4 * z, 2.2, ang), "#342e58");
      px(hx + 1, hy + 2, "#9c98c4"); px(hx + 2, hy + 1, "#9c98c4");
    }
    line(arc(bx, by, 24, 24, 3.55, 4.25), "#ffffff", 3);
    dot(bx - 9, by - 17, 2, "#ffffff");
    if (t >= 13 && t < 21) for (let k = 0; k < 3; k++) {
      const x = bx - 34 - (t - 13) * 2, y = by - 18 + k * 16;
      line([[x - 14, y], [x, y]], "#c89418", 3);
      line([[x - 14, y], [x - 1, y]], "#fff4a0");
    }
    if (t >= 12 && t < 18) star(86, 98, 13 - Math.abs(14 - t) * 3, "#ffd23c", "#7a4c08");
    star(bx + 20, 64, blink(t, 0, 12, 7, 48), "#8cc8ff", "#34427c");
    star(134, 40, blink(t, 30, 14, 6, 48), "#ffd23c", "#7a4c08");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0); g = screen;
    scene(t, t / 48 * TAU);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return floorball_holed_ball_hi;
},
function(){
const silk_kimono_haori_cord_hi = (() => {
  // 房が揺れる組紐の羽織紐と留め玉飾り　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let g = screen;
  const hexMemo = {}, store = new Map();
  const TAU = Math.PI * 2;
  function C(h) {
    if (typeof h !== "string") return h;
    let v = hexMemo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexMemo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const bb = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色から階調帯を作る
  function M(list, tex, gloss) {
    const s = list.split(" ").map(C), r = [];
    const n = s.length * 2 - 1;
    for (let i = 0; i < n; i++) r.push(i % 2 ? mix(s[i >> 1], s[(i >> 1) + 1], 0.5) : s[i >> 1]);
    return { r: r, tex: tex || null, gloss: gloss || 0, line: mix(s[0], C("#140a1e"), 0.55) };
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
  // 質感（明るさの増減）
  const TX = {
    grain: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.14 + (hash(x, y) > 0.94 ? 0.1 : hash(x, y) < 0.06 ? -0.1 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.08, y * 0.9) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.05) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.9, y * 0.08) - 0.5) * 0.12; },
    weave: (x, y) => ((x >> 1) + (y >> 1)) % 2 ? -0.07 : 0.05,
    rock: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.12,
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.3) - 0.5) * 0.24,
    soft: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.07
  };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 形（外接枠と内外判定）
  function shape(x0, y0, x1, y1, f) { return { x0: x0, y0: y0, x1: x1, y1: y1, f: f }; }
  function E(cx, cy, rx, ry, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / (rx + 0.3), v = (dy * c - dx * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    });
  }
  function P(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    });
  }
  // 太さが r0 から r1 へ変わる折れ線
  function L(p, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const R = Math.max(r0, r1) + 1, seg = [];
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let i = 1; i < p.length; i++) {
      const dx = p[i][0] - p[i - 1][0], dy = p[i][1] - p[i - 1][1];
      seg.push([p[i - 1][0], p[i - 1][1], dx, dy, dx * dx + dy * dy || 1, r0 + (r1 - r0) * (i - 1) / (p.length - 1), (r1 - r0) / (p.length - 1)]);
    }
    return shape(a - R, b - R, c + R, d + R, (x, y) => {
      for (let i = 0; i < seg.length; i++) {
        const q = seg[i];
        let t = ((x - q[0]) * q[2] + (y - q[1]) * q[3]) / q[4];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - q[0] - t * q[2], ey = y - q[1] - t * q[3], w = q[5] + q[6] * t + 0.3;
        if (ex * ex + ey * ey <= w * w) return true;
      }
      return false;
    });
  }
  function B(x, y, w, h, r) {
    r = r || 0;
    return shape(x, y, x + w - 1, y + h - 1, (px, py) => {
      if (px < x - 0.3 || py < y - 0.3 || px > x + w - 0.7 || py > y + h - 0.7) return false;
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0), dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + 0.5;
    });
  }
  function D(a, b) { return shape(a.x0, a.y0, a.x1, a.y1, (x, y) => a.f(x, y) && !b.f(x, y)); }
  // 丸みのある立体として陰影を付ける（左上光源）
  function solid(s, m, o) {
    o = o || {};
    const x0 = Math.max(3, Math.floor(s.x0) - 1), y0 = Math.max(3, Math.floor(s.y0) - 1);
    const x1 = Math.min(N - 4, Math.ceil(s.x1) + 1), y1 = Math.min(N - 4, Math.ceil(s.y1) + 1);
    const w = x1 - x0 + 3, h = y1 - y0 + 3;
    if (w < 3 || h < 3) return;
    const d = new Float32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (s.f(x, y)) d[(y - y0 + 1) * w + x - x0 + 1] = 99;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.4, d[i - w + 1] + 1.4);
    }
    for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.4, d[i + w - 1] + 1.4);
    }
    const bev = o.bev === undefined ? 7 : o.bev;
    const hm = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) if (d[i]) { const k = Math.min(d[i] - 0.5, bev); hm[i] = bev ? Math.sqrt(Math.max(0, k * (2 * bev - k))) : 0; }
    const r = m.r, n = r.length, lw = o.lw === undefined ? 2 : o.lw;
    const line = o.line === undefined ? m.line : C(o.line);
    if (lw) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (d[i]) continue;
      const near = (x > 0 && d[i - 1]) || (x < w - 1 && d[i + 1]) || (y > 0 && d[i - w]) || (y < h - 1 && d[i + w]);
      const low = lw > 1 && ((y > 1 && d[i - w * 2]) || (x > 1 && d[i - 2]) || (x > 0 && y > 0 && d[i - w - 1]));
      const px = x + x0 - 1, py = y + y0 - 1;
      if ((near || low) && px > 1 && py > 1 && px < N - 2 && py < N - 2) g[py * N + px] = line;
    }
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (!d[i]) continue;
      const X = x + x0 - 1, Y = y + y0 - 1;
      let nx = (hm[i - 1] * 2 + hm[i - w - 1] + hm[i + w - 1] - hm[i + 1] * 2 - hm[i - w + 1] - hm[i + w + 1]) / 8;
      let ny = (hm[i - w] * 2 + hm[i - w - 1] + hm[i - w + 1] - hm[i + w] * 2 - hm[i + w - 1] - hm[i + w + 1]) / 8;
      const len = Math.hypot(nx, ny, 1);
      nx /= len; ny /= len;
      const nz = 1 / len;
      const u = (X - s.x0) / (s.x1 - s.x0 + 1), v = (Y - s.y0) / (s.y1 - s.y0 + 1);
      let t = 0.1 + 0.62 * Math.max(0, -0.48 * nx - 0.62 * ny + 0.62 * nz) + 0.34 * (1 - (u * 0.45 + v * 0.55));
      if (d[i] < 2.5 && nx + ny > 0.45) t += 0.12;
      if (m.tex) t += m.tex(X, Y);
      if (o.t) t += o.t(X, Y);
      if (m.gloss) t += Math.pow(Math.max(0, -0.27 * nx - 0.36 * ny + 0.89 * nz), 30) * m.gloss * (nx < -0.1 || ny < -0.1 ? 1 : 0.15);
      const k = Math.floor(t * (n - 1) + 0.5 + (BAYER[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.7);
      g[Y * N + X] = r[k < 0 ? 0 : k >= n ? n - 1 : k];
    }
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < N - 3 && y < N - 3) g[y * N + x] = C(c);
  }
  // 平塗り。clip が真なら既に絵がある所だけ
  function fill(s, c, clip) {
    for (let y = Math.floor(s.y0); y <= Math.ceil(s.y1); y++) for (let x = Math.floor(s.x0); x <= Math.ceil(s.x1); x++) {
      if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !s.f(x, y)) continue;
      if (clip && !g[y * N + x]) continue;
      const v = typeof c === "function" ? c(x, y) : c;
      if (v) g[y * N + x] = C(v);
    }
  }
  function dot(x, y, r, c) {
    const q = (r + 0.3) * (r + 0.3);
    for (let j = Math.floor(y - r); j <= y + r + 0.5; j++) for (let i = Math.floor(x - r); i <= x + r + 0.5; i++)
      if ((i - x) * (i - x) + (j - y) * (j - y) <= q) px(i, j, c);
  }
  function line(p, c, w) {
    w = w || 1;
    const col = C(c), h = (w - 1) >> 1;
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], x1 = p[k][0], y1 = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, col);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [], m = n || 24;
    for (let i = 0; i <= m; i++) { const a = a0 + (a1 - a0) * i / m; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return p;
  }
  function bez(a, b, c, d, n) {
    const p = [], m = n || 20;
    for (let i = 0; i <= m; i++) {
      const t = i / m, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 十字のきらめき
  function star(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = r > 3 ? 1 : 0;
    if (edge) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const e = Math.abs(i) < r * 0.35 ? k + 1 : 1;
        for (let j = -e; j <= e; j++) { px(x + i, y + j, edge); px(x + j, y + i, edge); }
      }
    }
    for (let i = -r; i <= r; i++) {
      px(x + i, y, Math.abs(i) > r * 0.6 ? c : "#ffffff");
      px(x, y + i, Math.abs(i) > r * 0.6 ? c : "#ffffff");
    }
    if (k) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(x + i, y + j, i && j ? c : "#ffffff");
  }
  // 周期内の瞬き（0〜r〜0）
  function blink(t, at, dur, r, per) {
    const q = ((t - at) % per + per) % per;
    return q < dur ? Math.round(Math.sin((q + 0.5) / dur * Math.PI) * r) : 0;
  }
  // 部品は一度だけ描いて使い回す
  function sprite(key, fn) {
    let s = store.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; fn(); g = prev;
      const idx = [];
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < N * N; i++) if (buf[i]) {
        idx.push(i);
        const x = i % N, y = (i / N) | 0;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
      s = { buf: buf, idx: Int32Array.from(idx), x0: x0, y0: y0, x1: x1, y1: y1 };
      store.set(key, s);
    }
    return s;
  }
  function stamp(s, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const idx = s.idx, buf = s.buf;
    if (s.x0 + dx < 2 || s.x1 + dx > N - 3 || s.y0 + dy < 2 || s.y1 + dy > N - 3) {
      for (let i = 0; i < idx.length; i++) { const q = idx[i]; px(q % N + dx, ((q / N) | 0) + dy, buf[q]); }
      return;
    }
    const off = dy * N + dx;
    for (let i = 0; i < idx.length; i++) g[idx[i] + off] = buf[idx[i]];
  }
  // (cx,cy) を軸に回転・拡縮して置く
  function spin(s, cx, cy, ang, dx, dy, sx, sy) {
    dx = dx || 0; dy = dy || 0; sx = sx === undefined ? 1 : sx; sy = sy === undefined ? 1 : sy;
    const c = Math.cos(ang), n = Math.sin(ang);
    let a = 999, b = 999, d = -999, e = -999;
    for (const q of [[s.x0, s.y0], [s.x1, s.y0], [s.x0, s.y1], [s.x1, s.y1]]) {
      const u = (q[0] - cx) * sx, v = (q[1] - cy) * sy;
      const x = cx + dx + u * c - v * n, y = cy + dy + u * n + v * c;
      a = Math.min(a, x); b = Math.min(b, y); d = Math.max(d, x); e = Math.max(e, y);
    }
    for (let y = Math.floor(b); y <= Math.ceil(e); y++) for (let x = Math.floor(a); x <= Math.ceil(d); x++) {
      const u = x - cx - dx, v = y - cy - dy;
      const X = Math.round(cx + (u * c + v * n) / sx), Y = Math.round(cy + (v * c - u * n) / sy);
      if (X >= 0 && Y >= 0 && X < N && Y < N) { const col = s.buf[Y * N + X]; if (col) px(x, y, col); }
    }
  }

  const RED = M("#6c0c18 #9c1820 #c82c24 #ea4c2c #ff8450");
  const GOLD = M("#7c4c08 #b47c10 #e0ac24 #ffd850 #fff6b0", null, 0.8);
  const JADE = M("#064434 #0c6c50 #18946c #34bc8c #7ce0b4 #d8fff0", TX.soft, 1);
  // 朱と金の撚り目を持つ丸紐
  function braid(p, r) {
    solid(L(p, r), RED, { bev: r });
    let run = 0;
    for (let i = 1; i < p.length; i++) {
      const dx = p[i][0] - p[i - 1][0], dy = p[i][1] - p[i - 1][1], len = Math.hypot(dx, dy) || 1;
      const ux = dx / len, uy = dy / len;
      for (let d = 0; d < len; d += 1) {
        if (++run % 8 === 0) {
          const x = p[i - 1][0] + ux * d, y = p[i - 1][1] + uy * d, k = r - 1;
          line([[x - uy * k, y + ux * k], [x + ux * 4, y + uy * 4]], "#ffd24c", 2);
          line([[x + ux * 4, y + uy * 4], [x + uy * k + ux, y - ux * k + uy]], "#8a1018");
        }
      }
    }
  }
  function tassel(cx, y, key) {
    return sprite(key, () => {
      const body = P([[cx - 9, y + 10], [cx + 9, y + 10], [cx + 17, y + 48], [cx + 11, y + 46], [cx + 6, y + 51], [cx, y + 47], [cx - 6, y + 51], [cx - 11, y + 46], [cx - 17, y + 48]]);
      solid(body, RED, { bev: 6, t: (x, yy) => (noise((x - cx) * 16 / (yy - y + 4) * 2.4, yy * 0.05) - 0.5) * 0.55 });
      for (let k = -3; k <= 3; k++) line([[cx + k * 2, y + 14], [cx + k * 4.6, y + 44]], k % 2 ? "#8a1018" : "#ff7444");
      solid(E(cx, y + 7, 10, 9), RED, { bev: 9 });
      solid(B(cx - 9, y + 12, 19, 7, 2), GOLD, { bev: 3 });
      for (let x = cx - 7; x <= cx + 7; x += 4) line([[x, y + 13], [x - 1, y + 17]], "#a46c0c");
      dot(cx - 4, y + 3, 1, "#ffc0a0");
    });
  }
  function scene(t, a) {
    const s = Math.sin(a) * 0.2, s2 = Math.sin(a - 0.8) * 0.2;
    stamp(sprite("cord", () => {
      braid(bez([26, 26], [24, 58], [48, 72], [66, 72]), 5);
      braid(bez([138, 26], [140, 58], [116, 72], [98, 72]), 5);
      for (const x of [26, 138]) {
        solid(D(E(x, 18, 11, 11), E(x, 18, 5, 5)), GOLD, { bev: 3 });
        solid(B(x - 7, 26, 15, 8, 2), GOLD, { bev: 3 });
      }
    }));
    stamp(sprite("tie", () => {
      braid(bez([70, 80], [60, 84], [48, 84], [46, 94]), 4);
      braid(bez([94, 80], [104, 84], [116, 84], [118, 94]), 4);
    }));
    spin(tassel(46, 90, "tl"), 46, 90, s);
    spin(tassel(118, 90, "tr"), 118, 90, s2);
    stamp(sprite("bead", () => {
      solid(E(82, 73, 21, 21), JADE, { bev: 21, t: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.4 });
      line(arc(82, 73, 15, 15, 0.3, 1.5), "#98f0cc", 2);
      line(bez([72, 82], [78, 76], [86, 84], [94, 74]), "#0c6c50");
      line(bez([86, 58], [92, 64], [90, 68], [99, 72]), "#70d8ac");
      for (const x of [57, 100]) {
        solid(B(x, 64, 8, 19, 3), GOLD, { bev: 4 });
        line([[x + 1, 70], [x + 6, 70]], "#a46c0c"); line([[x + 1, 76], [x + 6, 76]], "#a46c0c");
      }
    }));
    const gx = Math.round(Math.sin(a) * 5);
    fill(E(74 + gx, 63, 5, 3, -0.6), "#ffffff");
    dot(73 + gx * 0.5, 69, 1, "#ffffff");
    star(104, 48, blink(t, 0, 14, 9, 48), "#ffd850", "#7c4c08");
    star(82, 124, blink(t, 24, 12, 6, 48), "#ffd850", "#7c4c08");
    star(16, 62, blink(t, 14, 10, 5, 48), "#ff8450", "#6c0c18");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0); g = screen;
    scene(t, t / 48 * TAU);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return silk_kimono_haori_cord_hi;
},
function(){
const bandrek_spiced_ginger_hi = (() => {
  // 椰子糖と香辛料が温まるバンドレック茶　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let g = screen;
  const hexMemo = {}, store = new Map();
  const TAU = Math.PI * 2;
  function C(h) {
    if (typeof h !== "string") return h;
    let v = hexMemo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexMemo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const bb = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色から階調帯を作る
  function M(list, tex, gloss) {
    const s = list.split(" ").map(C), r = [];
    const n = s.length * 2 - 1;
    for (let i = 0; i < n; i++) r.push(i % 2 ? mix(s[i >> 1], s[(i >> 1) + 1], 0.5) : s[i >> 1]);
    return { r: r, tex: tex || null, gloss: gloss || 0, line: mix(s[0], C("#140a1e"), 0.55) };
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
  // 質感（明るさの増減）
  const TX = {
    grain: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.14 + (hash(x, y) > 0.94 ? 0.1 : hash(x, y) < 0.06 ? -0.1 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.08, y * 0.9) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.05) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.9, y * 0.08) - 0.5) * 0.12; },
    weave: (x, y) => ((x >> 1) + (y >> 1)) % 2 ? -0.07 : 0.05,
    rock: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.12,
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.3) - 0.5) * 0.24,
    soft: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.07
  };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 形（外接枠と内外判定）
  function shape(x0, y0, x1, y1, f) { return { x0: x0, y0: y0, x1: x1, y1: y1, f: f }; }
  function E(cx, cy, rx, ry, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / (rx + 0.3), v = (dy * c - dx * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    });
  }
  function P(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    });
  }
  // 太さが r0 から r1 へ変わる折れ線
  function L(p, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const R = Math.max(r0, r1) + 1, seg = [];
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let i = 1; i < p.length; i++) {
      const dx = p[i][0] - p[i - 1][0], dy = p[i][1] - p[i - 1][1];
      seg.push([p[i - 1][0], p[i - 1][1], dx, dy, dx * dx + dy * dy || 1, r0 + (r1 - r0) * (i - 1) / (p.length - 1), (r1 - r0) / (p.length - 1)]);
    }
    return shape(a - R, b - R, c + R, d + R, (x, y) => {
      for (let i = 0; i < seg.length; i++) {
        const q = seg[i];
        let t = ((x - q[0]) * q[2] + (y - q[1]) * q[3]) / q[4];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - q[0] - t * q[2], ey = y - q[1] - t * q[3], w = q[5] + q[6] * t + 0.3;
        if (ex * ex + ey * ey <= w * w) return true;
      }
      return false;
    });
  }
  function D(a, b) { return shape(a.x0, a.y0, a.x1, a.y1, (x, y) => a.f(x, y) && !b.f(x, y)); }
  function U() {
    const s = Array.from(arguments);
    return shape(Math.min(...s.map(q => q.x0)), Math.min(...s.map(q => q.y0)), Math.max(...s.map(q => q.x1)), Math.max(...s.map(q => q.y1)), (x, y) => s.some(q => q.f(x, y)));
  }

  // 丸みのある立体として陰影を付ける（左上光源）
  function solid(s, m, o) {
    o = o || {};
    const x0 = Math.max(3, Math.floor(s.x0) - 1), y0 = Math.max(3, Math.floor(s.y0) - 1);
    const x1 = Math.min(N - 4, Math.ceil(s.x1) + 1), y1 = Math.min(N - 4, Math.ceil(s.y1) + 1);
    const w = x1 - x0 + 3, h = y1 - y0 + 3;
    if (w < 3 || h < 3) return;
    const d = new Float32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (s.f(x, y)) d[(y - y0 + 1) * w + x - x0 + 1] = 99;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.4, d[i - w + 1] + 1.4);
    }
    for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.4, d[i + w - 1] + 1.4);
    }
    const bev = o.bev === undefined ? 7 : o.bev;
    const hm = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) if (d[i]) { const k = Math.min(d[i] - 0.5, bev); hm[i] = bev ? Math.sqrt(Math.max(0, k * (2 * bev - k))) : 0; }
    const r = m.r, n = r.length, lw = o.lw === undefined ? 2 : o.lw;
    const line = o.line === undefined ? m.line : C(o.line);
    if (lw) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (d[i]) continue;
      const near = (x > 0 && d[i - 1]) || (x < w - 1 && d[i + 1]) || (y > 0 && d[i - w]) || (y < h - 1 && d[i + w]);
      const low = lw > 1 && ((y > 1 && d[i - w * 2]) || (x > 1 && d[i - 2]) || (x > 0 && y > 0 && d[i - w - 1]));
      const px = x + x0 - 1, py = y + y0 - 1;
      if ((near || low) && px > 1 && py > 1 && px < N - 2 && py < N - 2) g[py * N + px] = line;
    }
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (!d[i]) continue;
      const X = x + x0 - 1, Y = y + y0 - 1;
      let nx = (hm[i - 1] * 2 + hm[i - w - 1] + hm[i + w - 1] - hm[i + 1] * 2 - hm[i - w + 1] - hm[i + w + 1]) / 8;
      let ny = (hm[i - w] * 2 + hm[i - w - 1] + hm[i - w + 1] - hm[i + w] * 2 - hm[i + w - 1] - hm[i + w + 1]) / 8;
      const len = Math.hypot(nx, ny, 1);
      nx /= len; ny /= len;
      const nz = 1 / len;
      const u = (X - s.x0) / (s.x1 - s.x0 + 1), v = (Y - s.y0) / (s.y1 - s.y0 + 1);
      let t = 0.1 + 0.62 * Math.max(0, -0.48 * nx - 0.62 * ny + 0.62 * nz) + 0.34 * (1 - (u * 0.45 + v * 0.55));
      if (d[i] < 2.5 && nx + ny > 0.45) t += 0.12;
      if (m.tex) t += m.tex(X, Y);
      if (o.t) t += o.t(X, Y);
      if (m.gloss) t += Math.pow(Math.max(0, -0.27 * nx - 0.36 * ny + 0.89 * nz), 30) * m.gloss * (nx < -0.1 || ny < -0.1 ? 1 : 0.15);
      const k = Math.floor(t * (n - 1) + 0.5 + (BAYER[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.7);
      g[Y * N + X] = r[k < 0 ? 0 : k >= n ? n - 1 : k];
    }
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < N - 3 && y < N - 3) g[y * N + x] = C(c);
  }
  // 平塗り。clip が真なら既に絵がある所だけ
  function fill(s, c, clip) {
    for (let y = Math.floor(s.y0); y <= Math.ceil(s.y1); y++) for (let x = Math.floor(s.x0); x <= Math.ceil(s.x1); x++) {
      if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !s.f(x, y)) continue;
      if (clip && !g[y * N + x]) continue;
      const v = typeof c === "function" ? c(x, y) : c;
      if (v) g[y * N + x] = C(v);
    }
  }
  function dot(x, y, r, c) {
    const q = (r + 0.3) * (r + 0.3);
    for (let j = Math.floor(y - r); j <= y + r + 0.5; j++) for (let i = Math.floor(x - r); i <= x + r + 0.5; i++)
      if ((i - x) * (i - x) + (j - y) * (j - y) <= q) px(i, j, c);
  }
  function line(p, c, w) {
    w = w || 1;
    const col = C(c), h = (w - 1) >> 1;
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], x1 = p[k][0], y1 = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, col);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [], m = n || 24;
    for (let i = 0; i <= m; i++) { const a = a0 + (a1 - a0) * i / m; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return p;
  }
  function bez(a, b, c, d, n) {
    const p = [], m = n || 20;
    for (let i = 0; i <= m; i++) {
      const t = i / m, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 十字のきらめき
  function star(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = r > 3 ? 1 : 0;
    if (edge) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const e = Math.abs(i) < r * 0.35 ? k + 1 : 1;
        for (let j = -e; j <= e; j++) { px(x + i, y + j, edge); px(x + j, y + i, edge); }
      }
    }
    for (let i = -r; i <= r; i++) {
      px(x + i, y, Math.abs(i) > r * 0.6 ? c : "#ffffff");
      px(x, y + i, Math.abs(i) > r * 0.6 ? c : "#ffffff");
    }
    if (k) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(x + i, y + j, i && j ? c : "#ffffff");
  }
  // 周期内の瞬き（0〜r〜0）
  function blink(t, at, dur, r, per) {
    const q = ((t - at) % per + per) % per;
    return q < dur ? Math.round(Math.sin((q + 0.5) / dur * Math.PI) * r) : 0;
  }
  // 部品は一度だけ描いて使い回す
  function sprite(key, fn) {
    let s = store.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; fn(); g = prev;
      const idx = [];
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < N * N; i++) if (buf[i]) {
        idx.push(i);
        const x = i % N, y = (i / N) | 0;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
      s = { buf: buf, idx: Int32Array.from(idx), x0: x0, y0: y0, x1: x1, y1: y1 };
      store.set(key, s);
    }
    return s;
  }
  function stamp(s, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const idx = s.idx, buf = s.buf;
    if (s.x0 + dx < 2 || s.x1 + dx > N - 3 || s.y0 + dy < 2 || s.y1 + dy > N - 3) {
      for (let i = 0; i < idx.length; i++) { const q = idx[i]; px(q % N + dx, ((q / N) | 0) + dy, buf[q]); }
      return;
    }
    const off = dy * N + dx;
    for (let i = 0; i < idx.length; i++) g[idx[i] + off] = buf[idx[i]];
  }
  // (cx,cy) を軸に回転・拡縮して置く

  const CLAY = M("#451808 #6c2c10 #94441c #b85e2c #d47c40 #eca468", TX.grain);
  function cup() {
    solid(E(80, 134, 62, 13), M("#2e180c #4c2a16 #6e4224 #946034 #bc884c", TX.wood), { bev: 6 });
    line(arc(80, 132, 52, 8, 3.3, 6.1), "#d8a868");
    solid(D(E(122, 94, 23, 21), E(120, 94, 13, 11)), CLAY, { bev: 5 });
    solid(P([[30, 70], [130, 70], [126, 100], [116, 124], [104, 134], [56, 134], [44, 124], [34, 100]]), CLAY, { bev: 24 });
    line(bez([34, 98], [60, 106], [100, 106], [126, 98]), "#541e0a", 2);
    line(bez([41, 117], [64, 125], [96, 125], [119, 117]), "#541e0a", 2);
    for (let x = 42; x < 120; x += 9) {
      const y = 108 + Math.round(5 * Math.sin((x - 40) / 80 * Math.PI));
      line([[x, y + 3], [x + 4, y - 2]], "#f4c488", 2); line([[x + 4, y - 2], [x + 8, y + 3]], "#5c2410", 2);
    }
    solid(D(E(80, 70, 52, 14), E(80, 70, 45, 10)), CLAY, { bev: 3 });
    solid(E(80, 71, 45, 10), M("#240a02 #3e1404 #5c2206 #7c340a #a04c12"), { bev: 2, lw: 0, t: (x, y) => (y - 72) * 0.025 });
    line(arc(80, 72, 34, 6, 0.3, 1.4), "#d07424", 2);
    fill(E(62, 70, 8, 2), "#a85818");
  }
  function scene(t, a) {
    stamp(sprite("cup", cup));
    stamp(sprite("stick", () => {
      solid(L([[102, 72], [131, 36]], 6, 6), M("#4a1c08 #7c3612 #a85420 #cc7834 #eaa45c", TX.woodV), { bev: 5 });
      line([[103, 68], [128, 37]], "#5c240c"); line([[99, 70], [122, 41]], "#eab070", 2);
      solid(E(132, 35, 6, 5, -0.9), M("#3a1404 #7c3612 #b86830"), { bev: 3 });
      dot(132, 35, 1, "#3a1404");
    }));
    // ココナッツの細切り
    [[52, 70, 0], [70, 74, 2], [90, 67, 4], [77, 68, 1], [100, 75, 3]].forEach(([x, y, o], i) => {
      const dx = Math.sin(a + o) * 3, dy = Math.cos(a + o) * 1;
      const p = bez([x + dx - 7, y + dy + (i % 2 ? -2 : 2)], [x + dx - 2, y + dy - 4], [x + dx + 2, y + dy + 4], [x + dx + 7, y + dy - 1], 12);
      line(p.map(q => [q[0], q[1] + 2]), "#b08868", 2);
      line(p, "#fff8ec", 2);
    });
    // 湯気
    for (let s = 0; s < 3; s++) {
      const bx = 52 + s * 24, h = s === 1 ? 50 : 40;
      for (let pass = 0; pass < 2; pass++) {
        for (let k = 0; k < h; k += 1.5) {
          const ph = ((k - t * 2 + s * 13) % 48 + 48) % 48;
          if (ph > 34) continue;
          const x = bx + Math.sin(k * 0.17 - a * 2 + s * 2) * 5;
          const r = 0.6 + 2.6 * Math.sin((ph + 1) / 36 * Math.PI) * (1 - k / h * 0.4);
          dot(x, 54 - k, pass ? r : r + 1.3, pass ? (k < 10 ? "#e2d8f0" : "#fffefd") : "#9082ac");
        }
      }
    }
    // 生姜と黒砂糖
    stamp(sprite("ginger", () => {
      const G = M("#7c5018 #ac7c30 #d0a850 #ecd07c #fff0b4", TX.grain);
      solid(U(E(29, 134, 15, 11, -0.3), E(40, 124, 8, 7), E(17, 128, 7, 8)), G, { bev: 8 });
      line(arc(29, 134, 10, 8, 2.4, 3.6), "#8c6020", 2); line(arc(36, 133, 8, 8, 2.6, 3.8), "#8c6020");
      line([[37, 122], [43, 128]], "#8c6020");
      solid(P([[120, 129], [138, 120], [147, 132], [134, 144], [121, 141]]), M("#3c1806 #6c3010 #9c5020 #c87830 #eaa450", TX.grain), { bev: 3 });
      line([[122, 130], [134, 132]], "#f0b868"); line([[134, 132], [145, 130]], "#5c280c");
    }));
    star(46, 96, blink(t, 10, 12, 5, 48), "#ffd090", "#6c2c10");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0); g = screen;
    scene(t, t / 48 * TAU);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bandrek_spiced_ginger_hi;
},
function(){
const floral_wax_sachet_hi = (() => {
  // 押し花を閉じ込めた白い楕円の香り蝋飾り　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let g = screen;
  const hexMemo = {}, store = new Map();
  const TAU = Math.PI * 2;
  function C(h) {
    if (typeof h !== "string") return h;
    let v = hexMemo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexMemo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const bb = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色から階調帯を作る
  function M(list, tex, gloss) {
    const s = list.split(" ").map(C), r = [];
    const n = s.length * 2 - 1;
    for (let i = 0; i < n; i++) r.push(i % 2 ? mix(s[i >> 1], s[(i >> 1) + 1], 0.5) : s[i >> 1]);
    return { r: r, tex: tex || null, gloss: gloss || 0, line: mix(s[0], C("#140a1e"), 0.55) };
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
  // 質感（明るさの増減）
  const TX = {
    grain: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.14 + (hash(x, y) > 0.94 ? 0.1 : hash(x, y) < 0.06 ? -0.1 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.08, y * 0.9) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.05) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.9, y * 0.08) - 0.5) * 0.12; },
    weave: (x, y) => ((x >> 1) + (y >> 1)) % 2 ? -0.07 : 0.05,
    rock: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.12,
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.3) - 0.5) * 0.24,
    soft: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.07
  };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 形（外接枠と内外判定）
  function shape(x0, y0, x1, y1, f) { return { x0: x0, y0: y0, x1: x1, y1: y1, f: f }; }
  function E(cx, cy, rx, ry, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / (rx + 0.3), v = (dy * c - dx * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    });
  }
  function P(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    });
  }
  // 太さが r0 から r1 へ変わる折れ線
  function L(p, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const R = Math.max(r0, r1) + 1, seg = [];
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let i = 1; i < p.length; i++) {
      const dx = p[i][0] - p[i - 1][0], dy = p[i][1] - p[i - 1][1];
      seg.push([p[i - 1][0], p[i - 1][1], dx, dy, dx * dx + dy * dy || 1, r0 + (r1 - r0) * (i - 1) / (p.length - 1), (r1 - r0) / (p.length - 1)]);
    }
    return shape(a - R, b - R, c + R, d + R, (x, y) => {
      for (let i = 0; i < seg.length; i++) {
        const q = seg[i];
        let t = ((x - q[0]) * q[2] + (y - q[1]) * q[3]) / q[4];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - q[0] - t * q[2], ey = y - q[1] - t * q[3], w = q[5] + q[6] * t + 0.3;
        if (ex * ex + ey * ey <= w * w) return true;
      }
      return false;
    });
  }
  function D(a, b) { return shape(a.x0, a.y0, a.x1, a.y1, (x, y) => a.f(x, y) && !b.f(x, y)); }
  // 丸みのある立体として陰影を付ける（左上光源）
  function solid(s, m, o) {
    o = o || {};
    const x0 = Math.max(3, Math.floor(s.x0) - 1), y0 = Math.max(3, Math.floor(s.y0) - 1);
    const x1 = Math.min(N - 4, Math.ceil(s.x1) + 1), y1 = Math.min(N - 4, Math.ceil(s.y1) + 1);
    const w = x1 - x0 + 3, h = y1 - y0 + 3;
    if (w < 3 || h < 3) return;
    const d = new Float32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (s.f(x, y)) d[(y - y0 + 1) * w + x - x0 + 1] = 99;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.4, d[i - w + 1] + 1.4);
    }
    for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.4, d[i + w - 1] + 1.4);
    }
    const bev = o.bev === undefined ? 7 : o.bev;
    const hm = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) if (d[i]) { const k = Math.min(d[i] - 0.5, bev); hm[i] = bev ? Math.sqrt(Math.max(0, k * (2 * bev - k))) : 0; }
    const r = m.r, n = r.length, lw = o.lw === undefined ? 2 : o.lw;
    const line = o.line === undefined ? m.line : C(o.line);
    if (lw) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (d[i]) continue;
      const near = (x > 0 && d[i - 1]) || (x < w - 1 && d[i + 1]) || (y > 0 && d[i - w]) || (y < h - 1 && d[i + w]);
      const low = lw > 1 && ((y > 1 && d[i - w * 2]) || (x > 1 && d[i - 2]) || (x > 0 && y > 0 && d[i - w - 1]));
      const px = x + x0 - 1, py = y + y0 - 1;
      if ((near || low) && px > 1 && py > 1 && px < N - 2 && py < N - 2) g[py * N + px] = line;
    }
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (!d[i]) continue;
      const X = x + x0 - 1, Y = y + y0 - 1;
      let nx = (hm[i - 1] * 2 + hm[i - w - 1] + hm[i + w - 1] - hm[i + 1] * 2 - hm[i - w + 1] - hm[i + w + 1]) / 8;
      let ny = (hm[i - w] * 2 + hm[i - w - 1] + hm[i - w + 1] - hm[i + w] * 2 - hm[i + w - 1] - hm[i + w + 1]) / 8;
      const len = Math.hypot(nx, ny, 1);
      nx /= len; ny /= len;
      const nz = 1 / len;
      const u = (X - s.x0) / (s.x1 - s.x0 + 1), v = (Y - s.y0) / (s.y1 - s.y0 + 1);
      let t = 0.1 + 0.62 * Math.max(0, -0.48 * nx - 0.62 * ny + 0.62 * nz) + 0.34 * (1 - (u * 0.45 + v * 0.55));
      if (d[i] < 2.5 && nx + ny > 0.45) t += 0.12;
      if (m.tex) t += m.tex(X, Y);
      if (o.t) t += o.t(X, Y);
      if (m.gloss) t += Math.pow(Math.max(0, -0.27 * nx - 0.36 * ny + 0.89 * nz), 30) * m.gloss * (nx < -0.1 || ny < -0.1 ? 1 : 0.15);
      const k = Math.floor(t * (n - 1) + 0.5 + (BAYER[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.7);
      g[Y * N + X] = r[k < 0 ? 0 : k >= n ? n - 1 : k];
    }
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < N - 3 && y < N - 3) g[y * N + x] = C(c);
  }
  // 平塗り。clip が真なら既に絵がある所だけ
  function fill(s, c, clip) {
    for (let y = Math.floor(s.y0); y <= Math.ceil(s.y1); y++) for (let x = Math.floor(s.x0); x <= Math.ceil(s.x1); x++) {
      if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !s.f(x, y)) continue;
      if (clip && !g[y * N + x]) continue;
      const v = typeof c === "function" ? c(x, y) : c;
      if (v) g[y * N + x] = C(v);
    }
  }
  function line(p, c, w) {
    w = w || 1;
    const col = C(c), h = (w - 1) >> 1;
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], x1 = p[k][0], y1 = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, col);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [], m = n || 24;
    for (let i = 0; i <= m; i++) { const a = a0 + (a1 - a0) * i / m; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return p;
  }
  function bez(a, b, c, d, n) {
    const p = [], m = n || 20;
    for (let i = 0; i <= m; i++) {
      const t = i / m, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 十字のきらめき
  function star(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = r > 3 ? 1 : 0;
    if (edge) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const e = Math.abs(i) < r * 0.35 ? k + 1 : 1;
        for (let j = -e; j <= e; j++) { px(x + i, y + j, edge); px(x + j, y + i, edge); }
      }
    }
    for (let i = -r; i <= r; i++) {
      px(x + i, y, Math.abs(i) > r * 0.6 ? c : "#ffffff");
      px(x, y + i, Math.abs(i) > r * 0.6 ? c : "#ffffff");
    }
    if (k) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(x + i, y + j, i && j ? c : "#ffffff");
  }
  // 周期内の瞬き（0〜r〜0）
  function blink(t, at, dur, r, per) {
    const q = ((t - at) % per + per) % per;
    return q < dur ? Math.round(Math.sin((q + 0.5) / dur * Math.PI) * r) : 0;
  }
  // 部品は一度だけ描いて使い回す
  function sprite(key, fn) {
    let s = store.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; fn(); g = prev;
      const idx = [];
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < N * N; i++) if (buf[i]) {
        idx.push(i);
        const x = i % N, y = (i / N) | 0;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
      s = { buf: buf, idx: Int32Array.from(idx), x0: x0, y0: y0, x1: x1, y1: y1 };
      store.set(key, s);
    }
    return s;
  }
  // (cx,cy) を軸に回転・拡縮して置く
  function spin(s, cx, cy, ang, dx, dy, sx, sy) {
    dx = dx || 0; dy = dy || 0; sx = sx === undefined ? 1 : sx; sy = sy === undefined ? 1 : sy;
    const c = Math.cos(ang), n = Math.sin(ang);
    let a = 999, b = 999, d = -999, e = -999;
    for (const q of [[s.x0, s.y0], [s.x1, s.y0], [s.x0, s.y1], [s.x1, s.y1]]) {
      const u = (q[0] - cx) * sx, v = (q[1] - cy) * sy;
      const x = cx + dx + u * c - v * n, y = cy + dy + u * n + v * c;
      a = Math.min(a, x); b = Math.min(b, y); d = Math.max(d, x); e = Math.max(e, y);
    }
    for (let y = Math.floor(b); y <= Math.ceil(e); y++) for (let x = Math.floor(a); x <= Math.ceil(d); x++) {
      const u = x - cx - dx, v = y - cy - dy;
      const X = Math.round(cx + (u * c + v * n) / sx), Y = Math.round(cy + (v * c - u * n) / sy);
      if (X >= 0 && Y >= 0 && X < N && Y < N) { const col = s.buf[Y * N + X]; if (col) px(x, y, col); }
    }
  }

  const WAX = M("#b49470 #cdb08a #e4d0ac #f4e8ca #fff8e4 #fffdf4", TX.soft, 0.5);
  const TWINE = M("#5c3c18 #8c6430 #b88c4c #dcb878", TX.weave);
  function leaf(x, y, dx, dy) {
    const mx = x + dx * 0.5, my = y + dy * 0.5;
    solid(P([[x, y], [mx - dy * 0.3, my + dx * 0.3], [x + dx, y + dy], [mx + dy * 0.3, my - dx * 0.3]]), M("#244c1c #3c6c28 #5c9038 #84b450 #b4d878"), { bev: 4, lw: 1 });
    line([[x, y], [x + dx * 0.85, y + dy * 0.85]], "#c8e490");
  }
  function sachet() {
    solid(L(bez([79, 40], [62, 12], [76, 8], [82, 10]), 2.4), TWINE, { bev: 2, lw: 1 });
    solid(L(bez([85, 40], [102, 12], [88, 8], [82, 10]), 2.4), TWINE, { bev: 2, lw: 1 });
    solid(E(82, 11, 5, 5), TWINE, { bev: 5 });
    solid(E(82, 91, 48, 58), WAX, { bev: 14, line: "#7c5c44" });
    line(arc(82, 91, 41, 51, 0, TAU, 80), "#d8c098");
    line(arc(82, 91, 40, 50, 3.4, 4.7), "#fffdf6", 2);
    solid(D(E(82, 44, 8, 8), E(82, 44, 4, 4)), WAX, { bev: 2, lw: 1, line: "#8c6c4c" });
    fill(E(82, 44, 3, 3), "#8c6c48");
    line([[80, 36], [81, 44]], "#b88c4c", 3); line([[84, 36], [83, 44]], "#dcb878", 2);
    // 茎と葉
    const stems = [[bez([80, 134], [72, 110], [62, 96], [58, 72]), "#4c7030"], [bez([83, 134], [90, 104], [100, 90], [103, 68]), "#5c843c"], [bez([82, 134], [80, 108], [78, 84], [79, 62]), "#4c7030"]];
    for (const [p, c] of stems) { line(p, c, 2); line(p.map(q => [q[0] + 1, q[1]]), "#94b868"); }
    leaf(70, 112, -24, -8); leaf(91, 112, 23, -14); leaf(79, 125, -22, 7); leaf(85, 126, 22, 5); leaf(80, 96, -11, -16);
    // ラベンダーの穂
    const LAV = M("#38205c #54348c #7854b8 #a07cdc #ccacf8 #ecdcff");
    for (const [x, y, lean] of [[58, 72, -0.25], [79, 62, 0], [103, 68, 0.28]]) {
      for (let k = 7; k >= 0; k--) {
        const s = k % 2 ? 1 : -1, w = 2 + k * 0.6;
        const cx = x + lean * (k - 3) * -4 + s * w * 0.6, cy = y - 16 + k * 4.6;
        solid(E(cx, cy, 3.6, 4.6, s * 0.45 + lean), LAV, { bev: 3, lw: 1 });
        px(cx - 1, cy - 2, "#f4eaff");
      }
    }
    // 黄色い小花
    for (const [x, y, r] of [[101, 111, 12], [63, 122, 9], [86, 130, 8], [65, 96, 6]]) {
      for (let i = 0; i < 5; i++) {
        const q = i / 5 * TAU - 1.5;
        solid(E(x + Math.cos(q) * r * 0.66, y + Math.sin(q) * r * 0.66, r * 0.58, r * 0.46, q), M("#b46c04 #e09c0c #ffc81c #ffe250 #fff6a8"), { bev: 4, lw: 1 });
      }
      solid(E(x, y, r * 0.34, r * 0.34), M("#8c3008 #c85414 #f08c28 #ffc060"), { bev: 3, lw: 1 });
    }
  }
  function scene(t, a) {
    const ang = Math.sin(a) * 0.085;
    spin(sprite("s", sachet), 82, 11, ang);
    star(127 - Math.sin(a) * 8, 62, blink(t, 0, 14, 8, 48), "#ffd94a", "#8c6420");
    star(24, 74 + Math.sin(a) * 3, blink(t, 16, 16, 7, 48), "#c4a0ff", "#54348c");
    star(138, 112 - Math.sin(a) * 3, blink(t, 28, 14, 6, 48), "#ffd94a", "#8c6420");
    star(30, 126, blink(t, 38, 12, 5, 48), "#c4a0ff", "#54348c");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0); g = screen;
    scene(t, t / 48 * TAU);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return floral_wax_sachet_hi;
},
function(){
const starlight_prism_shard_hi = (() => {
  // 七色の光条を放つ幻想的な星光の結晶片　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let g = screen;
  const hexMemo = {}, store = new Map();
  const TAU = Math.PI * 2;
  function C(h) {
    if (typeof h !== "string") return h;
    let v = hexMemo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexMemo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const bb = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色から階調帯を作る
  function M(list, tex, gloss) {
    const s = list.split(" ").map(C), r = [];
    const n = s.length * 2 - 1;
    for (let i = 0; i < n; i++) r.push(i % 2 ? mix(s[i >> 1], s[(i >> 1) + 1], 0.5) : s[i >> 1]);
    return { r: r, tex: tex || null, gloss: gloss || 0, line: mix(s[0], C("#140a1e"), 0.55) };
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
  // 質感（明るさの増減）
  const TX = {
    grain: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.14 + (hash(x, y) > 0.94 ? 0.1 : hash(x, y) < 0.06 ? -0.1 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.08, y * 0.9) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.05) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.9, y * 0.08) - 0.5) * 0.12; },
    weave: (x, y) => ((x >> 1) + (y >> 1)) % 2 ? -0.07 : 0.05,
    rock: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.12,
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.3) - 0.5) * 0.24,
    soft: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.07
  };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 形（外接枠と内外判定）
  function shape(x0, y0, x1, y1, f) { return { x0: x0, y0: y0, x1: x1, y1: y1, f: f }; }
  function P(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    });
  }
  // 太さが r0 から r1 へ変わる折れ線
  // 丸みのある立体として陰影を付ける（左上光源）
  function solid(s, m, o) {
    o = o || {};
    const x0 = Math.max(3, Math.floor(s.x0) - 1), y0 = Math.max(3, Math.floor(s.y0) - 1);
    const x1 = Math.min(N - 4, Math.ceil(s.x1) + 1), y1 = Math.min(N - 4, Math.ceil(s.y1) + 1);
    const w = x1 - x0 + 3, h = y1 - y0 + 3;
    if (w < 3 || h < 3) return;
    const d = new Float32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (s.f(x, y)) d[(y - y0 + 1) * w + x - x0 + 1] = 99;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.4, d[i - w + 1] + 1.4);
    }
    for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.4, d[i + w - 1] + 1.4);
    }
    const bev = o.bev === undefined ? 7 : o.bev;
    const hm = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) if (d[i]) { const k = Math.min(d[i] - 0.5, bev); hm[i] = bev ? Math.sqrt(Math.max(0, k * (2 * bev - k))) : 0; }
    const r = m.r, n = r.length, lw = o.lw === undefined ? 2 : o.lw;
    const line = o.line === undefined ? m.line : C(o.line);
    if (lw) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (d[i]) continue;
      const near = (x > 0 && d[i - 1]) || (x < w - 1 && d[i + 1]) || (y > 0 && d[i - w]) || (y < h - 1 && d[i + w]);
      const low = lw > 1 && ((y > 1 && d[i - w * 2]) || (x > 1 && d[i - 2]) || (x > 0 && y > 0 && d[i - w - 1]));
      const px = x + x0 - 1, py = y + y0 - 1;
      if ((near || low) && px > 1 && py > 1 && px < N - 2 && py < N - 2) g[py * N + px] = line;
    }
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (!d[i]) continue;
      const X = x + x0 - 1, Y = y + y0 - 1;
      let nx = (hm[i - 1] * 2 + hm[i - w - 1] + hm[i + w - 1] - hm[i + 1] * 2 - hm[i - w + 1] - hm[i + w + 1]) / 8;
      let ny = (hm[i - w] * 2 + hm[i - w - 1] + hm[i - w + 1] - hm[i + w] * 2 - hm[i + w - 1] - hm[i + w + 1]) / 8;
      const len = Math.hypot(nx, ny, 1);
      nx /= len; ny /= len;
      const nz = 1 / len;
      const u = (X - s.x0) / (s.x1 - s.x0 + 1), v = (Y - s.y0) / (s.y1 - s.y0 + 1);
      let t = 0.1 + 0.62 * Math.max(0, -0.48 * nx - 0.62 * ny + 0.62 * nz) + 0.34 * (1 - (u * 0.45 + v * 0.55));
      if (d[i] < 2.5 && nx + ny > 0.45) t += 0.12;
      if (m.tex) t += m.tex(X, Y);
      if (o.t) t += o.t(X, Y);
      if (m.gloss) t += Math.pow(Math.max(0, -0.27 * nx - 0.36 * ny + 0.89 * nz), 30) * m.gloss * (nx < -0.1 || ny < -0.1 ? 1 : 0.15);
      const k = Math.floor(t * (n - 1) + 0.5 + (BAYER[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.7);
      g[Y * N + X] = r[k < 0 ? 0 : k >= n ? n - 1 : k];
    }
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < N - 3 && y < N - 3) g[y * N + x] = C(c);
  }
  // 平塗り。clip が真なら既に絵がある所だけ
  function fill(s, c, clip) {
    for (let y = Math.floor(s.y0); y <= Math.ceil(s.y1); y++) for (let x = Math.floor(s.x0); x <= Math.ceil(s.x1); x++) {
      if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !s.f(x, y)) continue;
      if (clip && !g[y * N + x]) continue;
      const v = typeof c === "function" ? c(x, y) : c;
      if (v) g[y * N + x] = C(v);
    }
  }
  function dot(x, y, r, c) {
    const q = (r + 0.3) * (r + 0.3);
    for (let j = Math.floor(y - r); j <= y + r + 0.5; j++) for (let i = Math.floor(x - r); i <= x + r + 0.5; i++)
      if ((i - x) * (i - x) + (j - y) * (j - y) <= q) px(i, j, c);
  }
  function line(p, c, w) {
    w = w || 1;
    const col = C(c), h = (w - 1) >> 1;
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], x1 = p[k][0], y1 = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, col);
      }
    }
  }
  // 十字のきらめき
  function star(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = r > 3 ? 1 : 0;
    if (edge) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const e = Math.abs(i) < r * 0.35 ? k + 1 : 1;
        for (let j = -e; j <= e; j++) { px(x + i, y + j, edge); px(x + j, y + i, edge); }
      }
    }
    for (let i = -r; i <= r; i++) {
      px(x + i, y, Math.abs(i) > r * 0.6 ? c : "#ffffff");
      px(x, y + i, Math.abs(i) > r * 0.6 ? c : "#ffffff");
    }
    if (k) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(x + i, y + j, i && j ? c : "#ffffff");
  }
  // 周期内の瞬き（0〜r〜0）
  function blink(t, at, dur, r, per) {
    const q = ((t - at) % per + per) % per;
    return q < dur ? Math.round(Math.sin((q + 0.5) / dur * Math.PI) * r) : 0;
  }
  // 部品は一度だけ描いて使い回す
  function sprite(key, fn) {
    let s = store.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; fn(); g = prev;
      const idx = [];
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < N * N; i++) if (buf[i]) {
        idx.push(i);
        const x = i % N, y = (i / N) | 0;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
      s = { buf: buf, idx: Int32Array.from(idx), x0: x0, y0: y0, x1: x1, y1: y1 };
      store.set(key, s);
    }
    return s;
  }
  function stamp(s, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const idx = s.idx, buf = s.buf;
    if (s.x0 + dx < 2 || s.x1 + dx > N - 3 || s.y0 + dy < 2 || s.y1 + dy > N - 3) {
      for (let i = 0; i < idx.length; i++) { const q = idx[i]; px(q % N + dx, ((q / N) | 0) + dy, buf[q]); }
      return;
    }
    const off = dy * N + dx;
    for (let i = 0; i < idx.length; i++) g[idx[i] + off] = buf[idx[i]];
  }
  // (cx,cy) を軸に回転・拡縮して置く

  const HUE = ["#ff6470", "#ffa040", "#ffe050", "#5ce880", "#48d8f0", "#6c8cff", "#c87cff"];
  function facet(p, list) {
    const m = M(list), r = m.r;
    let y0 = 999, y1 = -999;
    for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    fill(P(p), (x, y) => {
      const k = Math.floor((1 - (y - y0) / (y1 - y0 + 1)) * (r.length - 1) + BAYER[(y & 3) * 4 + (x & 3)] / 16 + (noise(x * 0.09 + p[0][0], y * 0.05) - 0.5) * 2.4);
      return r[Math.max(0, Math.min(r.length - 1, k))];
    });
  }
  function crystal() {
    const top = [82, 16], ul = [46, 56], ur = [119, 52], ml = [66, 64], mr = [100, 61], bl = [50, 106], br = [116, 104], cl = [70, 112], cr = [100, 110], bot = [83, 147];
    solid(P([top, ur, br, bot, bl, ul]), M("#24347c #3850a8 #5474c8"), { bev: 3, line: "#141a50" });
    facet([top, ml, ul], ["#a8e4ff", "#d8f8ff", "#ffffff"].join(" "));
    facet([top, mr, ml], "#7cc4f4 #a8e0ff #e4fbff");
    facet([top, ur, mr], "#4c84d8 #6cacec #a8dcff");
    facet([ul, ml, cl, bl], "#6cb0ec #94d4fc #c8f0ff");
    facet([ml, mr, cr, cl], "#84d0f8 #b4ecff #f0feff");
    facet([mr, ur, br, cr], "#3c5cb8 #5884dc #88b4f4");
    facet([bl, cl, bot], "#4878cc #70a4ec #9cd0fc");
    facet([cl, cr, bot], "#5c94e0 #88c4f8 #c0ecff");
    facet([cr, br, bot], "#2c3c90 #3c58b4 #6484d8");
    for (const p of [[top, ml, cl, bot], [top, mr, cr, bot]]) line(p, "#f4feff");
    line([ul, ml, mr, ur], "#e4fbff"); line([bl, cl, cr, br], "#d0f4ff");
    line([[52, 62], [54, 96]], "#ffffff", 2);
    line([[56, 50], [76, 27]], "#ffffff", 2);
    line([[111, 62], [112, 90]], "#b8d8ff");
  }
  function chip(cx, cy, r, warm) {
    solid(P([[cx, cy - r * 1.7], [cx + r, cy - r * 0.4], [cx + r * 0.5, cy + r * 1.1], [cx, cy + r * 1.7], [cx - r, cy + r * 0.3]]), warm ? M("#5c348c #9c6ce4 #cca8ff #f4e4ff") : M("#34509c #6c94e4 #a4d4ff #e8fcff"), { bev: 6, line: "#1c2460" });
    line([[cx, cy - r * 1.6], [cx - 1, cy + r * 1.5]], "#ffffff");
  }
  function scene(t, a) {
    const bob = Math.round(Math.sin(a) * 4);
    const orbit = front => HUE.forEach((c, i) => {
      const q = a + i / 7 * TAU;
      if ((Math.sin(q) > 0) !== front) return;
      const x = 82 + Math.cos(q) * 57, y = 86 + Math.sin(q) * 24 + Math.sin(i * 2) * 17;
      for (let k = 3; k >= 1; k--) {
        const p = q - k * 0.11;
        dot(82 + Math.cos(p) * 57, 86 + Math.sin(p) * 24 + Math.sin(i * 2) * 17, k === 1 ? 1.5 : k === 2 ? 1 : 0, c);
      }
      if (front) star(x, y, 6 + ((t + i * 5) % 16 < 8 ? 1 : 0), c, "#1c2460");
      else { dot(x, y, 3, "#1c2460"); dot(x, y, 2, c); }
    });
    orbit(false);
    stamp(sprite("c", crystal), 0, bob);
    // 虹色の反射帯
    const band = t * 3 - 20;
    for (let i = 0; i < 7; i++) {
      const y = 112 - band * 0.7 + i * 2 + bob;
      for (let x = 62; x < 106; x++) {
        const yy = Math.round(y - (x - 62) * 0.5);
        if (yy > 68 + bob && yy < 108 + bob && x > 68 && x < 99 && (x + yy) & 1) px(x, yy, HUE[i]);
      }
    }
    // 内なる十字星
    const r = 17 + Math.round(5 * Math.sin(a * 2));
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) > r * 0.7 ? "#4c8cf0" : Math.abs(i) > r * 0.4 ? "#fff08c" : "#ffffff";
      px(83 + i, 85 + bob, c); px(83, 85 + i + bob, c);
      if (Math.abs(i) < r * 0.45) { px(83 + i, 86 + bob, c); px(84, 85 + i + bob, c); }
    }
    for (let i = -6; i <= 6; i++) { px(83 + i, 85 + i + bob, "#fff4b0"); px(83 + i, 85 - i + bob, "#fff4b0"); }
    dot(83, 85 + bob, 3, "#ffffff");
    chip(27, 112 - bob * 1.4, 9, false);
    chip(137, 39 - bob * 1.4, 10, true);
    orbit(true);
    star(63, 47 + bob, blink(t, 10, 12, 9, 48), "#9cd8ff", "#24347c");
    star(32, 36, blink(t, 30, 12, 6, 48), "#fff08c", "#5c348c");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0); g = screen;
    scene(t, t / 48 * TAU);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return starlight_prism_shard_hi;
},
function(){
const crotales_antique_discs_hi = (() => {
  // 澄んだ高音が響く小さな真鍮円盤クロテイル　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let g = screen;
  const hexMemo = {}, store = new Map();
  const TAU = Math.PI * 2;
  function C(h) {
    if (typeof h !== "string") return h;
    let v = hexMemo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexMemo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const bb = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色から階調帯を作る
  function M(list, tex, gloss) {
    const s = list.split(" ").map(C), r = [];
    const n = s.length * 2 - 1;
    for (let i = 0; i < n; i++) r.push(i % 2 ? mix(s[i >> 1], s[(i >> 1) + 1], 0.5) : s[i >> 1]);
    return { r: r, tex: tex || null, gloss: gloss || 0, line: mix(s[0], C("#140a1e"), 0.55) };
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
  // 質感（明るさの増減）
  const TX = {
    grain: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.14 + (hash(x, y) > 0.94 ? 0.1 : hash(x, y) < 0.06 ? -0.1 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.08, y * 0.9) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.05) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.9, y * 0.08) - 0.5) * 0.12; },
    weave: (x, y) => ((x >> 1) + (y >> 1)) % 2 ? -0.07 : 0.05,
    rock: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.12,
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.3) - 0.5) * 0.24,
    soft: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.07
  };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 形（外接枠と内外判定）
  function shape(x0, y0, x1, y1, f) { return { x0: x0, y0: y0, x1: x1, y1: y1, f: f }; }
  function E(cx, cy, rx, ry, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / (rx + 0.3), v = (dy * c - dx * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    });
  }
  // 太さが r0 から r1 へ変わる折れ線
  function L(p, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const R = Math.max(r0, r1) + 1, seg = [];
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let i = 1; i < p.length; i++) {
      const dx = p[i][0] - p[i - 1][0], dy = p[i][1] - p[i - 1][1];
      seg.push([p[i - 1][0], p[i - 1][1], dx, dy, dx * dx + dy * dy || 1, r0 + (r1 - r0) * (i - 1) / (p.length - 1), (r1 - r0) / (p.length - 1)]);
    }
    return shape(a - R, b - R, c + R, d + R, (x, y) => {
      for (let i = 0; i < seg.length; i++) {
        const q = seg[i];
        let t = ((x - q[0]) * q[2] + (y - q[1]) * q[3]) / q[4];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - q[0] - t * q[2], ey = y - q[1] - t * q[3], w = q[5] + q[6] * t + 0.3;
        if (ex * ex + ey * ey <= w * w) return true;
      }
      return false;
    });
  }
  // 丸みのある立体として陰影を付ける（左上光源）
  function solid(s, m, o) {
    o = o || {};
    const x0 = Math.max(3, Math.floor(s.x0) - 1), y0 = Math.max(3, Math.floor(s.y0) - 1);
    const x1 = Math.min(N - 4, Math.ceil(s.x1) + 1), y1 = Math.min(N - 4, Math.ceil(s.y1) + 1);
    const w = x1 - x0 + 3, h = y1 - y0 + 3;
    if (w < 3 || h < 3) return;
    const d = new Float32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (s.f(x, y)) d[(y - y0 + 1) * w + x - x0 + 1] = 99;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.4, d[i - w + 1] + 1.4);
    }
    for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.4, d[i + w - 1] + 1.4);
    }
    const bev = o.bev === undefined ? 7 : o.bev;
    const hm = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) if (d[i]) { const k = Math.min(d[i] - 0.5, bev); hm[i] = bev ? Math.sqrt(Math.max(0, k * (2 * bev - k))) : 0; }
    const r = m.r, n = r.length, lw = o.lw === undefined ? 2 : o.lw;
    const line = o.line === undefined ? m.line : C(o.line);
    if (lw) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (d[i]) continue;
      const near = (x > 0 && d[i - 1]) || (x < w - 1 && d[i + 1]) || (y > 0 && d[i - w]) || (y < h - 1 && d[i + w]);
      const low = lw > 1 && ((y > 1 && d[i - w * 2]) || (x > 1 && d[i - 2]) || (x > 0 && y > 0 && d[i - w - 1]));
      const px = x + x0 - 1, py = y + y0 - 1;
      if ((near || low) && px > 1 && py > 1 && px < N - 2 && py < N - 2) g[py * N + px] = line;
    }
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (!d[i]) continue;
      const X = x + x0 - 1, Y = y + y0 - 1;
      let nx = (hm[i - 1] * 2 + hm[i - w - 1] + hm[i + w - 1] - hm[i + 1] * 2 - hm[i - w + 1] - hm[i + w + 1]) / 8;
      let ny = (hm[i - w] * 2 + hm[i - w - 1] + hm[i - w + 1] - hm[i + w] * 2 - hm[i + w - 1] - hm[i + w + 1]) / 8;
      const len = Math.hypot(nx, ny, 1);
      nx /= len; ny /= len;
      const nz = 1 / len;
      const u = (X - s.x0) / (s.x1 - s.x0 + 1), v = (Y - s.y0) / (s.y1 - s.y0 + 1);
      let t = 0.1 + 0.62 * Math.max(0, -0.48 * nx - 0.62 * ny + 0.62 * nz) + 0.34 * (1 - (u * 0.45 + v * 0.55));
      if (d[i] < 2.5 && nx + ny > 0.45) t += 0.12;
      if (m.tex) t += m.tex(X, Y);
      if (o.t) t += o.t(X, Y);
      if (m.gloss) t += Math.pow(Math.max(0, -0.27 * nx - 0.36 * ny + 0.89 * nz), 30) * m.gloss * (nx < -0.1 || ny < -0.1 ? 1 : 0.15);
      const k = Math.floor(t * (n - 1) + 0.5 + (BAYER[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.7);
      g[Y * N + X] = r[k < 0 ? 0 : k >= n ? n - 1 : k];
    }
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < N - 3 && y < N - 3) g[y * N + x] = C(c);
  }
  // 平塗り。clip が真なら既に絵がある所だけ
  function dot(x, y, r, c) {
    const q = (r + 0.3) * (r + 0.3);
    for (let j = Math.floor(y - r); j <= y + r + 0.5; j++) for (let i = Math.floor(x - r); i <= x + r + 0.5; i++)
      if ((i - x) * (i - x) + (j - y) * (j - y) <= q) px(i, j, c);
  }
  function line(p, c, w) {
    w = w || 1;
    const col = C(c), h = (w - 1) >> 1;
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], x1 = p[k][0], y1 = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, col);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [], m = n || 24;
    for (let i = 0; i <= m; i++) { const a = a0 + (a1 - a0) * i / m; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return p;
  }
  function bez(a, b, c, d, n) {
    const p = [], m = n || 20;
    for (let i = 0; i <= m; i++) {
      const t = i / m, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 十字のきらめき
  function star(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = r > 3 ? 1 : 0;
    if (edge) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const e = Math.abs(i) < r * 0.35 ? k + 1 : 1;
        for (let j = -e; j <= e; j++) { px(x + i, y + j, edge); px(x + j, y + i, edge); }
      }
    }
    for (let i = -r; i <= r; i++) {
      px(x + i, y, Math.abs(i) > r * 0.6 ? c : "#ffffff");
      px(x, y + i, Math.abs(i) > r * 0.6 ? c : "#ffffff");
    }
    if (k) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(x + i, y + j, i && j ? c : "#ffffff");
  }
  // 周期内の瞬き（0〜r〜0）
  function blink(t, at, dur, r, per) {
    const q = ((t - at) % per + per) % per;
    return q < dur ? Math.round(Math.sin((q + 0.5) / dur * Math.PI) * r) : 0;
  }
  // 部品は一度だけ描いて使い回す
  function sprite(key, fn) {
    let s = store.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; fn(); g = prev;
      const idx = [];
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < N * N; i++) if (buf[i]) {
        idx.push(i);
        const x = i % N, y = (i / N) | 0;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
      s = { buf: buf, idx: Int32Array.from(idx), x0: x0, y0: y0, x1: x1, y1: y1 };
      store.set(key, s);
    }
    return s;
  }
  function stamp(s, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const idx = s.idx, buf = s.buf;
    if (s.x0 + dx < 2 || s.x1 + dx > N - 3 || s.y0 + dy < 2 || s.y1 + dy > N - 3) {
      for (let i = 0; i < idx.length; i++) { const q = idx[i]; px(q % N + dx, ((q / N) | 0) + dy, buf[q]); }
      return;
    }
    const off = dy * N + dx;
    for (let i = 0; i < idx.length; i++) g[idx[i] + off] = buf[idx[i]];
  }
  // (cx,cy) を軸に回転・拡縮して置く

  const BRASS = M("#4c2c08 #7c500c #ac7c18 #d8a830 #f8d458 #fff6b0", TX.soft, 1);
  const IRON = M("#0e0c18 #1e1a2c #343048 #585070 #8c84a8", null, 0.7);
  function disc(cx, cy, r) {
    const ry = r * 0.55;
    solid(E(cx, cy + 4, r, ry), M("#3c2004 #6c4408 #9c6c10"), { bev: 3 });
    solid(E(cx, cy, r, ry), BRASS, { bev: 5, lw: 1, t: (x, y) => Math.sin(Math.hypot(x - cx, (y - cy) / 0.55) * 1.25) * 0.07 + Math.cos(Math.atan2((y - cy) / 0.55, x - cx) * 2 + 2.3) * 0.16 });
    line(arc(cx, cy, r * 0.66, ry * 0.66, 0, TAU, 40), "#9c6c10");
    solid(E(cx, cy - 1, r * 0.3, ry * 0.36), BRASS, { bev: 7, line: "#7c500c", lw: 1 });
    dot(cx, cy - 2, 2, "#342004"); dot(cx - 1, cy - 3, 0, "#a89060");
  }
  function stand() {
    for (const p of [[[82, 80], [82, 146]], [[82, 126], [44, 149]], [[82, 126], [120, 149]]]) solid(L(p, 3.4), IRON, { bev: 3 });
    solid(L(bez([32, 80], [50, 110], [114, 110], [132, 80]), 3), IRON, { bev: 3 });
    for (const x of [58, 106]) solid(L([[x, 101], [x, 115]], 2.4), IRON, { bev: 2 });
    for (const x of [44, 82, 120]) solid(E(x, 149, 6, 3), IRON, { bev: 3 });
    solid(E(82, 126, 6, 5), IRON, { bev: 5 });
    for (const x of [32, 132]) solid(L([[x, 70], [x, 82]], 2.4), IRON, { bev: 2 });
    solid(L([[82, 62], [82, 100]], 3), IRON, { bev: 3 });
  }
  function scene(t, a) {
    stamp(sprite("stand", stand));
    stamp(sprite("side", () => { disc(35, 72, 22); disc(129, 72, 22); }));
    const sh = t < 16 ? (t % 2) * 2 - 1 : 0;
    stamp(sprite("main", () => disc(82, 62, 35)), t < 16 && t > 0 ? sh : 0, 0);
    stamp(sprite("low", () => { disc(56, 112, 24); disc(108, 112, 22); }));
    // 光輪の余韻
    for (let k = 0; k < 3; k++) {
      const p = (t - k * 8) / 28;
      if (p < 0 || p > 1) continue;
      const c = p < 0.35 ? "#fff8c0" : p < 0.7 ? "#ffd444" : "#d89420";
      const ring = arc(82, 61, 39 + p * 29, 23 + p * 19, 0, TAU, 96);
      for (let i = 0; i < 96; i++) {
        if (p > 0.65 && i % 4 > 1) continue;
        line([ring[i], ring[i + 1]], c, p < 0.4 ? 3 : 2);
        if (p < 0.4) px(ring[i][0], ring[i][1] + 3, "#a46c10");
      }
    }
    // ばち
    const lift = t < 3 ? 0 : t < 14 ? (t - 3) / 11 : t < 40 ? 1 : (48 - t) / 8;
    const mx = 96 + lift * 20, my = 50 - lift * 22;
    solid(L([[mx, my], [mx + 29, my - 11]], 2.6), M("#3c2410 #7c5028 #c89458 #ecc488", TX.wood), { bev: 2 });
    solid(E(mx, my, 8, 8), IRON, { bev: 8 });
    if (t < 8) star(90, 53, 13 - t, "#ffd444", "#7c500c");
    star(30, 62, blink(t, 18, 12, 7, 48), "#ffe880", "#7c500c");
    star(136, 62, blink(t, 30, 12, 7, 48), "#ffe880", "#7c500c");
    star(52, 108, blink(t, 40, 10, 5, 48), "#ffe880", "#7c500c");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0); g = screen;
    scene(t, t / 48 * TAU);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return crotales_antique_discs_hi;
},
function(){
const battery_drop_recycling_bin_hi = (() => {
  // 乾電池マークが並ぶ街角の小型電池回収筒　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let g = screen;
  const hexMemo = {}, store = new Map();
  const TAU = Math.PI * 2;
  function C(h) {
    if (typeof h !== "string") return h;
    let v = hexMemo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexMemo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const bb = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色から階調帯を作る
  function M(list, tex, gloss) {
    const s = list.split(" ").map(C), r = [];
    const n = s.length * 2 - 1;
    for (let i = 0; i < n; i++) r.push(i % 2 ? mix(s[i >> 1], s[(i >> 1) + 1], 0.5) : s[i >> 1]);
    return { r: r, tex: tex || null, gloss: gloss || 0, line: mix(s[0], C("#140a1e"), 0.55) };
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
  // 質感（明るさの増減）
  const TX = {
    grain: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.14 + (hash(x, y) > 0.94 ? 0.1 : hash(x, y) < 0.06 ? -0.1 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.08, y * 0.9) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.05) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.9, y * 0.08) - 0.5) * 0.12; },
    weave: (x, y) => ((x >> 1) + (y >> 1)) % 2 ? -0.07 : 0.05,
    rock: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.12,
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.3) - 0.5) * 0.24,
    soft: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.07
  };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 形（外接枠と内外判定）
  function shape(x0, y0, x1, y1, f) { return { x0: x0, y0: y0, x1: x1, y1: y1, f: f }; }
  function E(cx, cy, rx, ry, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / (rx + 0.3), v = (dy * c - dx * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    });
  }
  // 太さが r0 から r1 へ変わる折れ線
  function B(x, y, w, h, r) {
    r = r || 0;
    return shape(x, y, x + w - 1, y + h - 1, (px, py) => {
      if (px < x - 0.3 || py < y - 0.3 || px > x + w - 0.7 || py > y + h - 0.7) return false;
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0), dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + 0.5;
    });
  }
  // 丸みのある立体として陰影を付ける（左上光源）
  function solid(s, m, o) {
    o = o || {};
    const x0 = Math.max(3, Math.floor(s.x0) - 1), y0 = Math.max(3, Math.floor(s.y0) - 1);
    const x1 = Math.min(N - 4, Math.ceil(s.x1) + 1), y1 = Math.min(N - 4, Math.ceil(s.y1) + 1);
    const w = x1 - x0 + 3, h = y1 - y0 + 3;
    if (w < 3 || h < 3) return;
    const d = new Float32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (s.f(x, y)) d[(y - y0 + 1) * w + x - x0 + 1] = 99;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.4, d[i - w + 1] + 1.4);
    }
    for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.4, d[i + w - 1] + 1.4);
    }
    const bev = o.bev === undefined ? 7 : o.bev;
    const hm = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) if (d[i]) { const k = Math.min(d[i] - 0.5, bev); hm[i] = bev ? Math.sqrt(Math.max(0, k * (2 * bev - k))) : 0; }
    const r = m.r, n = r.length, lw = o.lw === undefined ? 2 : o.lw;
    const line = o.line === undefined ? m.line : C(o.line);
    if (lw) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (d[i]) continue;
      const near = (x > 0 && d[i - 1]) || (x < w - 1 && d[i + 1]) || (y > 0 && d[i - w]) || (y < h - 1 && d[i + w]);
      const low = lw > 1 && ((y > 1 && d[i - w * 2]) || (x > 1 && d[i - 2]) || (x > 0 && y > 0 && d[i - w - 1]));
      const px = x + x0 - 1, py = y + y0 - 1;
      if ((near || low) && px > 1 && py > 1 && px < N - 2 && py < N - 2) g[py * N + px] = line;
    }
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (!d[i]) continue;
      const X = x + x0 - 1, Y = y + y0 - 1;
      let nx = (hm[i - 1] * 2 + hm[i - w - 1] + hm[i + w - 1] - hm[i + 1] * 2 - hm[i - w + 1] - hm[i + w + 1]) / 8;
      let ny = (hm[i - w] * 2 + hm[i - w - 1] + hm[i - w + 1] - hm[i + w] * 2 - hm[i + w - 1] - hm[i + w + 1]) / 8;
      const len = Math.hypot(nx, ny, 1);
      nx /= len; ny /= len;
      const nz = 1 / len;
      const u = (X - s.x0) / (s.x1 - s.x0 + 1), v = (Y - s.y0) / (s.y1 - s.y0 + 1);
      let t = 0.1 + 0.62 * Math.max(0, -0.48 * nx - 0.62 * ny + 0.62 * nz) + 0.34 * (1 - (u * 0.45 + v * 0.55));
      if (d[i] < 2.5 && nx + ny > 0.45) t += 0.12;
      if (m.tex) t += m.tex(X, Y);
      if (o.t) t += o.t(X, Y);
      if (m.gloss) t += Math.pow(Math.max(0, -0.27 * nx - 0.36 * ny + 0.89 * nz), 30) * m.gloss * (nx < -0.1 || ny < -0.1 ? 1 : 0.15);
      const k = Math.floor(t * (n - 1) + 0.5 + (BAYER[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.7);
      g[Y * N + X] = r[k < 0 ? 0 : k >= n ? n - 1 : k];
    }
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < N - 3 && y < N - 3) g[y * N + x] = C(c);
  }
  // 平塗り。clip が真なら既に絵がある所だけ
  function fill(s, c, clip) {
    for (let y = Math.floor(s.y0); y <= Math.ceil(s.y1); y++) for (let x = Math.floor(s.x0); x <= Math.ceil(s.x1); x++) {
      if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !s.f(x, y)) continue;
      if (clip && !g[y * N + x]) continue;
      const v = typeof c === "function" ? c(x, y) : c;
      if (v) g[y * N + x] = C(v);
    }
  }
  function line(p, c, w) {
    w = w || 1;
    const col = C(c), h = (w - 1) >> 1;
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], x1 = p[k][0], y1 = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, col);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [], m = n || 24;
    for (let i = 0; i <= m; i++) { const a = a0 + (a1 - a0) * i / m; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return p;
  }
  // 十字のきらめき
  function star(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = r > 3 ? 1 : 0;
    if (edge) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const e = Math.abs(i) < r * 0.35 ? k + 1 : 1;
        for (let j = -e; j <= e; j++) { px(x + i, y + j, edge); px(x + j, y + i, edge); }
      }
    }
    for (let i = -r; i <= r; i++) {
      px(x + i, y, Math.abs(i) > r * 0.6 ? c : "#ffffff");
      px(x, y + i, Math.abs(i) > r * 0.6 ? c : "#ffffff");
    }
    if (k) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(x + i, y + j, i && j ? c : "#ffffff");
  }
  // 周期内の瞬き（0〜r〜0）
  function blink(t, at, dur, r, per) {
    const q = ((t - at) % per + per) % per;
    return q < dur ? Math.round(Math.sin((q + 0.5) / dur * Math.PI) * r) : 0;
  }
  // 部品は一度だけ描いて使い回す
  function sprite(key, fn) {
    let s = store.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; fn(); g = prev;
      const idx = [];
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < N * N; i++) if (buf[i]) {
        idx.push(i);
        const x = i % N, y = (i / N) | 0;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
      s = { buf: buf, idx: Int32Array.from(idx), x0: x0, y0: y0, x1: x1, y1: y1 };
      store.set(key, s);
    }
    return s;
  }
  function stamp(s, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const idx = s.idx, buf = s.buf;
    if (s.x0 + dx < 2 || s.x1 + dx > N - 3 || s.y0 + dy < 2 || s.y1 + dy > N - 3) {
      for (let i = 0; i < idx.length; i++) { const q = idx[i]; px(q % N + dx, ((q / N) | 0) + dy, buf[q]); }
      return;
    }
    const off = dy * N + dx;
    for (let i = 0; i < idx.length; i++) g[idx[i] + off] = buf[idx[i]];
  }
  // (cx,cy) を軸に回転・拡縮して置く
  function spin(s, cx, cy, ang, dx, dy, sx, sy) {
    dx = dx || 0; dy = dy || 0; sx = sx === undefined ? 1 : sx; sy = sy === undefined ? 1 : sy;
    const c = Math.cos(ang), n = Math.sin(ang);
    let a = 999, b = 999, d = -999, e = -999;
    for (const q of [[s.x0, s.y0], [s.x1, s.y0], [s.x0, s.y1], [s.x1, s.y1]]) {
      const u = (q[0] - cx) * sx, v = (q[1] - cy) * sy;
      const x = cx + dx + u * c - v * n, y = cy + dy + u * n + v * c;
      a = Math.min(a, x); b = Math.min(b, y); d = Math.max(d, x); e = Math.max(e, y);
    }
    for (let y = Math.floor(b); y <= Math.ceil(e); y++) for (let x = Math.floor(a); x <= Math.ceil(d); x++) {
      const u = x - cx - dx, v = y - cy - dy;
      const X = Math.round(cx + (u * c + v * n) / sx), Y = Math.round(cy + (v * c - u * n) / sy);
      if (X >= 0 && Y >= 0 && X < N && Y < N) { const col = s.buf[Y * N + X]; if (col) px(x, y, col); }
    }
  }

  const CELLS = ["#6c0c18 #b42028 #ec4448 #ff8c84", "#0c2c70 #1c58bc #3488f0 #90c8ff", "#8c5404 #cc9008 #f8c820 #fff090", "#3c1470 #6c2cac #a458dc #dcacff", "#8c3004 #d05c10 #fc8c28 #ffcc90"];
  function cell(k, len, r) {
    const cx = 82, cy = 82;
    solid(B(cx - r, cy - len, r * 2 + 1, len * 2, 3), M(CELLS[k], null, 0.8), { bev: r, lw: 1 });
    solid(B(cx - r, cy - len, r * 2 + 1, 6, 2), M("#687090 #a8b0c8 #e0e6f4 #ffffff"), { bev: 4, lw: 0 });
    solid(B(cx - 3, cy - len - 4, 7, 4, 1), M("#687090 #c0c8dc #ffffff"), { bev: 2, lw: 1 });
    fill(B(cx - r + 1, cy + len - 6, r * 2 - 1, 3), "#2c2440", true);
    line([[cx - 2, cy + 1], [cx + 2, cy + 1]], "#ffffff"); line([[cx, cy - 1], [cx, cy + 3]], "#ffffff");
  }
  const cellSprite = k => sprite("cell" + k, () => cell(k, 17, 7));
  function scene(t, a) {
    stamp(sprite("tube", () => {
      solid(B(46, 44, 73, 76, 3), M("#6ca8cc #8cc4e0 #b4e0f4 #d8f4ff #f0fcff"), { bev: 16, line: "#2c5c80" });
    }));
    const at = [[62, 108, -1.35, 0], [98, 107, 1.45, 1], [81, 100, -1.1, 3], [67, 91, 0.45, 2], [97, 89, -0.4, 4], [106, 73, 0.2, 0], [57, 76, -0.25, 1], [80, 82, 1.2, 4]];
    for (const [x, y, ang, k] of at) spin(cellSprite(k), 82, 82, ang, x - 82, y - 82);
    // 落ちて収まる電池
    if (t >= 17 && t < 46) {
      const p = Math.min(1, (t - 17) / 7);
      const bounce = t >= 24 && t < 30 ? [6, 8, 6, 2, 0, 2][t - 24] : 0;
      spin(cellSprite(1), 82, 82, t < 24 ? 0 : 0.22, 0, -20 + p * p * 4 - bounce);
    }
    stamp(sprite("glass", () => {
      line([[51, 48], [51, 114]], "#ffffff", 3); line([[57, 48], [57, 84]], "#ffffff");
      line([[113, 54], [113, 110]], "#ecfaff", 2); line([[109, 50], [109, 58]], "#ffffff");
    }));
    stamp(sprite("base", () => {
      const WH = M("#9098b4 #bcc4d8 #e0e6f2 #f8faff #ffffff");
      const GR = M("#08402c #0f6440 #1c8c54 #34b470 #78dc9c");
      solid(B(40, 119, 85, 33, 7), GR, { bev: 11, t: (x) => (x - 82) * -0.003 });
      solid(B(40, 112, 85, 10, 4), WH, { bev: 4 });
      solid(B(67, 126, 31, 21, 4), WH, { bev: 3, lw: 1 });
      for (const [x, k] of [[72, "#1c8c54"], [80, "#1c8c54"], [88, "#e8a408"]]) { fill(B(x, 132, 6, 11, 1), k); fill(B(x + 2, 129, 2, 3), k); line([[x + 1, 133], [x + 1, 141]], "#b8f4cc"); }
      solid(B(42, 36, 81, 13, 5), WH, { bev: 5 });
      fill(B(43, 45, 79, 3), "#1c8c54"); line([[44, 45], [120, 45]], "#78dc9c");
      solid(E(82, 36, 34, 7), GR, { bev: 6 });
      fill(E(82, 35, 17, 3), "#06140e"); line(arc(82, 36, 18, 4, 0.2, 2.9), "#78dc9c");
    }));
    // 投入口の上の電池
    if (t < 17) {
      const hover = t < 9 ? Math.round(Math.sin(t / 9 * Math.PI) * 3) : 0;
      const dy = t < 9 ? -hover : (t - 9) * (t - 9) * 0.55;
      const s = sprite("hang", () => cell(1, 14, 7));
      for (let i = 0; i < s.idx.length; i++) {
        const q = s.idx[i], y = ((q / N) | 0) - 55 + dy;
        if (y < 36) px(q % N, y, s.buf[q]);
      }
    }
    if (t >= 7 && t < 14) { line([[62, 16], [62, 28]], "#3488f0", 2); line([[101, 16], [101, 28]], "#3488f0", 2); }
    star(127, 26, blink(t, 24, 16, 10, 48), "#44d880", "#08402c");
    star(32, 70, blink(t, 4, 12, 6, 48), "#44d880", "#08402c");
    star(135, 96, blink(t, 36, 10, 5, 48), "#90c8ff", "#0c2c70");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0); g = screen;
    scene(t, t / 48 * TAU);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return battery_drop_recycling_bin_hi;
}
]);
