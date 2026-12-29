window.pixelBatch("7961-hi",[
function(){
const lava_pillar_basalt_arch_hi = (() => {
  // 赤く溶けた脈が覗く黒岩の溶岩アーチ　12fps・48コマ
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

  const ROCK = M("#0c0a14 #1c1826 #2e2a3a #443e52 #62596e #8a7e94", TX.rock, 0.3);
  const vein = [[37, 142], [41, 122], [35, 108], [40, 90], [46, 72], [55, 58], [68, 49], [80, 46], [93, 49], [106, 57], [117, 72], [122, 90], [117, 106], [125, 122], [121, 142]];
  const branches = [[[40, 90], [27, 82], [23, 72], [17, 68]], [[68, 49], [66, 36], [72, 27]], [[106, 57], [120, 50], [125, 39]], [[35, 108], [23, 114], [20, 125], [15, 130]], [[125, 122], [138, 114], [144, 117]], [[93, 49], [97, 37], [108, 30]], [[122, 90], [136, 84], [141, 72]]];
  function arch() {
    const outer = P([[12, 142], [16, 100], [11, 82], [22, 58], [21, 46], [38, 32], [48, 20], [66, 24], [80, 13], [97, 22], [112, 19], [122, 36], [141, 50], [138, 68], [150, 92], [144, 116], [152, 142], [112, 144], [118, 114], [112, 86], [100, 68], [83, 62], [66, 70], [52, 92], [55, 118], [49, 144]]);
    solid(outer, ROCK, { bev: 11, line: "#08060e" });
    // 柱状の岩塊
    const blocks = [[[14, 140], [17, 104], [31, 108], [32, 140]], [[13, 84], [22, 60], [38, 68], [31, 97], [19, 98]], [[23, 56], [23, 47], [39, 33], [52, 46], [39, 66]], [[41, 31], [50, 22], [66, 27], [61, 42], [53, 45]], [[68, 26], [80, 16], [95, 24], [90, 40], [73, 40]], [[99, 25], [111, 22], [119, 37], [107, 47], [95, 40]], [[123, 40], [138, 52], [135, 66], [118, 62], [110, 49]], [[133, 72], [147, 93], [142, 108], [128, 98], [126, 80]], [[134, 122], [147, 118], [149, 139], [132, 140]]];
    for (const p of blocks) {
      solid(P(p), ROCK, { bev: 4, lw: 1, line: "#100c18" });
      line([p[0], p[1], p[2]], "#8a7e94");
    }
    for (const p of [[[20, 112], [23, 126], [21, 138]], [[46, 27], [53, 33], [52, 41]], [[82, 22], [79, 31], [84, 37]], [[140, 90], [134, 94], [136, 101]], [[30, 74], [26, 86], [29, 92]]]) line(p, "#0c0a14");
  }
  function scene(t, a) {
    stamp(sprite("arch", arch));
    const glow = k => {
      const v = Math.sin(a * 2 - k * 0.55);
      return v > 0.6 ? ["#c43010", "#ffa420", "#fff080"] : v > 0 ? ["#a41c10", "#ff7416", "#ffd040"] : v > -0.6 ? ["#80101a", "#ee4418", "#ff9020"] : ["#5c0c1c", "#b81c1c", "#e84418"];
    };
    const flow = (p, k, w) => {
      for (let pass = 0; pass < 3; pass++) for (let i = 1; i < p.length; i++) {
        line([p[i - 1], p[i]], glow(i + k)[pass], Math.max(1, w - pass * 2));
      }
    };
    flow(vein, 0, 6);
    branches.forEach((p, i) => flow(p, i * 2 + 3, 3));
    for (let i = 1; i < vein.length - 1; i += 3) if (Math.sin(a * 2 - i * 0.55) > 0) dot(vein[i][0], vein[i][1], 1, "#fffbd0");
    // 溶岩だまり
    solid(E(82, 143, 70, 9), M("#5c0c14 #9c1818 #d8341c"), { bev: 4, line: "#2c040c" });
    fill(E(82, 143, 66, 7), (x, y) => {
      const v = Math.sin(x * 0.19 + Math.sin(y * 0.6) * 2 - a) + Math.sin(x * 0.11 - y * 0.5 + a * 2);
      return v > 1.1 ? "#ffd03c" : v > 0.5 ? "#ff8a1c" : v > -0.4 ? "#e8441c" : "#a81a18";
    });
    // 天井から垂れる滴
    const d = t % 24;
    if (d < 18) { const y = 65 + d * d * 0.23; dot(82, y, d > 6 ? 3 : 2, "#8c1418"); dot(82, y, d > 6 ? 2 : 1, "#ff9a1c"); dot(81, y - 1, 0, "#fff080"); line([[82, y - 6], [82, y - 3]], "#ee4418"); }
    else for (const s of [-1, 1]) { const u = d - 17; dot(82 + s * u * 3, 139 - u * 4 + u * u * 0.5, 2, "#ffb030"); }
    // 火の粉
    for (let i = 0; i < 14; i++) {
      const p = ((t + i * 17) % 48) / 48;
      const x = 14 + hash(i, 5) * 136 + Math.sin(p * 9 + i) * 4;
      const y = 134 - p * (70 + hash(5, i) * 55);
      const r = p < 0.6 ? 2 : p < 0.85 ? 1 : 0;
      dot(x, y, r + 1, "#6c1014");
      dot(x, y, r, p < 0.3 ? "#fff07c" : p < 0.65 ? "#ff9a20" : "#f0461c");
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
return lava_pillar_basalt_arch_hi;
},
function(){
const bg_terracotta_rooftops_dusk_hi = (() => {
  // 橙の瓦屋根が海へ続く夕暮れの港町見晴し　12fps・48コマ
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
  function D(a, b) { return shape(a.x0, a.y0, a.x1, a.y1, (x, y) => a.f(x, y) && !b.f(x, y)); }
  function I(a, b) { return shape(a.x0, a.y0, a.x1, a.y1, (x, y) => a.f(x, y) && b.f(x, y)); }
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
  // 十字のきらめき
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

  const ROOF = M("#54180c #842c14 #ac441c #cc6028 #e88038 #ffac58");
  const WALLS = [M("#8c5c58 #b88878 #dcb498 #f8dcb8 #fff0d4", TX.grain), M("#743444 #a45058 #d07468 #f09c80 #ffc0a0", TX.grain), M("#7c4820 #a86c2c #d49844 #f0c060 #ffdc8c", TX.grain)];
  const frame = () => B(12, 12, 140, 140, 26);
  const windows = [];
  const homes = [[12, 90, 24, 34, 14, 0], [42, 98, 28, 22, 13, 1], [76, 94, 24, 24, 12, 2], [104, 90, 30, 28, 14, 0], [136, 96, 22, 26, 12, 1], [8, 122, 34, 30, 18, 2], [48, 121, 36, 30, 18, 0], [90, 120, 32, 30, 16, 1], [124, 119, 34, 32, 17, 2], [26, 141, 40, 20, 15, 1], [98, 142, 40, 20, 15, 0]];
  function house(h, i) {
    const [x, y, w, ht, rh, c] = h, cut = frame();
    solid(I(B(x, y, w, ht), cut), WALLS[c], { bev: 2, lw: 1 });
    const roof = P([[x - 3, y + 2], [x + w * 0.22, y - rh], [x + w * 0.78, y - rh], [x + w + 3, y + 2]]);
    solid(I(roof, cut), ROOF, { bev: 2, lw: 1, t: (px, py) => {
      const row = Math.floor((py - y + rh) / 4), u = (px + (row & 1) * 3) % 6;
      return ((py - y + rh) % 4 === 3 ? -0.3 : 0) + (u === 0 ? -0.2 : u === 2 ? 0.14 : 0) + (hash((px + (row & 1) * 3) / 6, row + i) - 0.5) * 0.25;
    } });
    fill(I(B(x + w * 0.2, y - rh - 1, w * 0.6, 2), cut), "#ffb468", true);
    fill(I(B(x, y + 3, w, 3), cut), "#4c2434", true);
    for (let wx = x + 5; wx + 6 < x + w - 2; wx += 11) {
      const wy = y + 9;
      if (wy > 146 || wx < 12 || wx > 146) continue;
      fill(B(wx - 1, wy - 1, 8, 11, 2), "#54283c", true);
      fill(B(wx, wy, 6, 9, 2), "#2c2450", true);
      windows.push([wx, wy, (i * 7 + wx) % 48]);
    }
  }
  function view() {
    const sky = M("#3c2c74 #5c3890 #8c4494 #c05480 #ec6c68 #ff9858 #ffc46c #ffe498").r;
    fill(frame(), (x, y) => {
      if (y < 62) {
        const k = Math.floor((y - 8) / 54 * (sky.length - 1) + BAYER[(y & 3) * 4 + (x & 3)] / 16);
        return sky[Math.max(0, Math.min(sky.length - 1, k))];
      }
      const d = y - 62, v = noise(x * 0.07, y * 0.6);
      return d < 2 ? "#ffd090" : d < 9 ? (v > 0.55 ? "#b86c98" : "#8c5890") : d < 20 ? (v > 0.56 ? "#80589c" : "#62488c") : (v > 0.58 ? "#54468c" : "#40346c");
    });
    fill(I(E(104, 62, 17, 17), B(8, 8, 148, 55)), (x, y) => y < 51 ? "#fff6c4" : y < 56 ? "#ffe678" : y % 3 === 2 ? "#ff9c58" : "#ffcc58");
    // 遠い岬と丘
    fill(P([[8, 64], [8, 46], [20, 42], [32, 50], [46, 49], [66, 63]]), (x, y) => y < 50 && x < 30 ? "#86407c" : "#6c346c");
    fill(P([[132, 63], [146, 52], [156, 55], [156, 64]]), "#86407c");
    fill(P([[8, 84], [30, 76], [58, 86], [84, 80], [112, 76], [134, 82], [156, 74], [156, 152], [8, 152]]), (x, y) => noise(x * 0.2, y * 0.25) > 0.55 ? "#4c3448" : "#5c3c4c");
    windows.length = 0;
    // 鐘楼
    solid(B(60, 58, 17, 44), WALLS[0], { bev: 3, lw: 1 });
    solid(P([[57, 59], [68, 42], [80, 59]]), ROOF, { bev: 3, lw: 1 });
    fill(B(65, 64, 7, 10, 3), "#4c2444"); fill(B(66, 68, 5, 4, 2), "#e8a838");
    line([[68, 36], [68, 42]], "#3c2030", 2);
    fill(B(58, 78, 21, 3), "#fff0d4");
    homes.forEach(house);
    // 糸杉
    for (const [x, y, h] of [[40, 112, 18], [122, 108, 15], [81, 142, 16]]) {
      solid(E(x, y, 6, h), M("#10281c #1c4430 #2c5c3c #447c4c #70a468", TX.fur), { bev: 5, line: "#0c1814" });
    }
    // 額縁の縁取り
    fill(D(frame(), B(14, 14, 136, 136, 24)), "#341c3c");
  }
  function scene(t, a) {
    stamp(sprite("v", view));
    // 雲
    for (const [x, y, w, k] of [[20, 24, 34, 0], [56, 40, 22, 2], [112, 20, 30, 4], [84, 14, 18, 1]]) {
      const d = Math.round(Math.sin(a + k) * 4);
      line([[x + d, y], [x + d + w, y]], "#f89ca0", 2);
      line([[x + d + 6, y - 2], [x + d + w - 8, y - 2]], "#ffd4b8", 2);
      line([[x + d + 8, y + 2], [x + d + w + 4, y + 2]], "#a84c88");
    }
    // 海面のきらめき
    for (let i = 0; i < 34; i++) {
      const y = 65 + (i * 7) % 18, sun = i < 20;
      const x = sun ? 104 + ((i * 11) % 31) - 15 : 32 + (i * 23) % 116;
      const p = (t + i * 5) % 24;
      if (p < 14 && x > 68 && !(x < 80 || (y > 74 && (x < 138 && x > 110)))) line([[x, y], [x + (p < 4 || p > 10 ? 1 : 5), y]], sun ? (p > 4 && p < 9 ? "#fff6c0" : "#ffc868") : "#f0a0b0");
    }
    // 帆船
    const sx = 136 + Math.round(Math.sin(a) * 4), sy = 67 + Math.round(Math.sin(a * 2));
    fill(P([[sx, sy - 14], [sx, sy - 1], [sx - 9, sy - 1]]), "#fff0e0");
    fill(P([[sx + 2, sy - 11], [sx + 2, sy - 1], [sx + 8, sy - 1]]), "#f0b4a4");
    fill(P([[sx - 11, sy + 1], [sx + 10, sy + 1], [sx + 6, sy + 5], [sx - 7, sy + 5]]), "#3c1c2c");
    // 灯り
    for (const [x, y, o] of windows) {
      const q = (t + o) % 48;
      if (q < 36) {
        fill(B(x, y, 6, 9, 2), q < 3 || q > 33 ? "#c86c30" : "#ffc048");
        if (q >= 3 && q <= 33) { fill(B(x + 1, y + 2, 2, 5), "#fff4a8"); line([[x + 3, y + 1], [x + 3, y + 8]], "#a4501c"); line([[x, y + 4], [x + 5, y + 4]], "#a4501c"); }
      }
    }
    // かもめ
    const f = Math.round(Math.sin(a * 4) * 3);
    for (const [bx, by] of [[40, 26], [58, 17], [34, 40]]) {
      const x = bx + Math.sin(a + bx) * 5, y = by + Math.cos(a * 2 + bx) * 2;
      line([[x - 6, y - f], [x - 3, y - 2 - f * 0.3], [x, y + 1], [x + 3, y - 2 - f * 0.3], [x + 6, y - f]], "#2c1834");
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
return bg_terracotta_rooftops_dusk_hi;
},
function(){
const origami_paper_boat_race_hi = (() => {
  // 水路に浮かべて息で競う折り紙ボート競走　12fps・48コマ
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

  const WOOD = M("#3c1c08 #6c3814 #9c5c24 #c48440 #e4ac64 #fcd090", TX.wood);
  function pool() {
    solid(B(9, 27, 146, 124, 9), WOOD, { bev: 6 });
    solid(B(18, 37, 128, 104, 4), M("#14447c #1c5c9c #2c80c4 #3c9cdc #54b4ec"), { bev: 2, t: (x, y) => (y - 90) * 0.0022 + (noise(x * 0.05, y * 0.16) - 0.5) * 0.3 });
    fill(B(18, 37, 128, 4), "#14447c");
    // 仕切りの浮き
    for (let x = 22; x < 144; x += 11) solid(B(x, 87, 8, 6, 3), x % 2 ? M("#8c141c #e83c3c #ffa090") : M("#8494bc #e8f0ff #ffffff"), { bev: 3, lw: 1 });
    for (const x of [22, 140]) for (const y of [32, 145]) { solid(E(x, y, 3, 3), M("#2c2430 #706880 #c8c0d8"), { bev: 3 }); }
    // ゴール
    for (let y = 41; y < 139; y += 5) for (let k = 0; k < 2; k++) fill(B(134 + k * 5, y, 5, 5), ((y - 41) / 5 + k) % 2 ? "#ffffff" : "#282440", true);
  }
  // 折り紙の舟（中心、水面の高さ y）
  function boat(m) {
    const x = 82, y = 82;
    solid(P([[x - 16, y - 2], [x, y - 31], [x + 17, y - 2]]), m, { bev: 2, line: "#2c1430", t: (px) => px < x ? 0.2 : -0.14 });
    solid(P([[x - 34, y - 12], [x - 14, y - 4], [x + 14, y - 4], [x + 35, y - 13], [x + 20, y + 12], [x - 19, y + 12]]), m, { bev: 2, line: "#2c1430", t: (px, py) => py < y ? 0.12 : -0.02 });
    fill(P([[x - 32, y - 10], [x - 13, y - 2], [x - 18, y + 11]]), (px, py) => m.r[Math.min(m.r.length - 1, 6 + ((px + py) & 1))], true);
    fill(P([[x + 33, y - 11], [x + 19, y + 11], [x + 6, y + 11]]), m.r[2], true);
    line([[x - 14, y - 4], [x + 14, y - 4]], m.r[m.r.length - 1]);
    line([[x - 32, y - 11], [x - 13, y - 2], [x + 6, y + 11]], m.r[m.r.length - 1]);
    line([[x, y - 29], [x, y - 5]], m.r[m.r.length - 1]);
    line([[x + 14, y - 3], [x + 32, y - 11]], m.r[1]);
  }
  function scene(t, a) {
    stamp(sprite("pool", pool));
    // 波紋
    for (let i = 0; i < 22; i++) {
      const y = 46 + (i * 29) % 90;
      const x = 22 + ((i * 43 - t * (i % 2 ? 2 : 4)) % 96 + 96) % 96;
      if (y > 83 && y < 97) continue;
      line([[x, y], [x + 3, y - 1], [x + 7, y - 1], [x + 10, y]], i % 3 ? "#84d0f8" : "#c8f0ff");
    }
    const r = Math.sin(a);
    const race = [["r", 71, Math.round(75 + r * 17), M("#700c18 #a4141c #d42830 #f4483c #ff7c60 #ffc0a8"), 0], ["y", 123, Math.round(75 - r * 17), M("#94580c #c4840c #f0b414 #ffd428 #ffe860 #fff8bc"), 2]];
    for (const [key, wy, x, m, ph] of race) {
      const bob = Math.round(Math.sin(a * 3 + ph) * 2);
      for (let k = 0; k < 3; k++) {
        const d = 22 + ((t + k * 8) % 24) * 0.9;
        const wx = x - d;
        if (wx > 24) line([[wx + 9, wy + 9 - k - d * 0.18], [wx, wy + 11], [wx + 9, wy + 13 + d * 0.1]], "#d8f6ff", d < 32 ? 2 : 1);
      }
      for (const [w, dy] of [[28, 15], [16, 19]]) line([[x - w, wy + dy + bob * 0.3], [x + w, wy + dy + bob * 0.3]], "#1c5490", 2);
      stamp(sprite(key, () => boat(m)), x - 82, wy - 82 + bob);
      line(arc(x, wy + 12, 27, 3, 0.15, 2.99), "#e8faff", 2);
    }
    // 風の筋
    for (const [yy, o, x0] of [[16, 0, 16], [21, 0.5, 70], [103, 0.25, 22]]) {
      const p = (t / 24 + o) % 1;
      if (p > 0.8) continue;
      const x = x0 + p * 44;
      for (const [w, c] of [[5, "#2c5c98"], [2, "#f4fcff"]]) {
        line([[x, yy], [x + 18, yy]].concat(arc(x + 18, yy - 4, 4, 4, 1.57, -1.9, 10)), c, w);
        line([[x + 4, yy + 6], [x + 13, yy + 6]], c, w);
      }
    }
    star(52, 50, blink(t, 8, 12, 5, 48), "#c8f0ff", "#1c5490");
    star(112, 135, blink(t, 30, 12, 5, 48), "#c8f0ff", "#1c5490");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0); g = screen;
    scene(t, t / 48 * TAU);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return origami_paper_boat_race_hi;
},
function(){
const electric_window_exhaust_fan_hi = (() => {
  // 窓枠に収まる双子羽根のツイン換気扇　12fps・12コマ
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

  const BODY = M("#8890ac #b4bcd4 #dce2f0 #f2f5fc #ffffff", TX.soft, 0.4);
  const BLADE = M("#1c4878 #2c70ac #4c9cd4 #80c4ec #c4ecff", null, 0.8);
  function housing() {
    solid(B(10, 38, 144, 84, 16), BODY, { bev: 9, line: "#3c4060" });
    line([[30, 43], [134, 43]], "#ffffff", 2);
    for (const cx of [47, 117]) {
      solid(E(cx, 77, 33, 33), M("#9ca4c0 #c8d0e4 #eef2fc"), { bev: 3, lw: 1, t: (x, y) => (y - 77) * 0.008 + (x - cx) * 0.004 });
      solid(E(cx, 77, 29, 29), M("#141828 #232a42 #36405c"), { bev: 2, lw: 1, t: (x, y) => (y - 60) * 0.008 });
    }
    // 下の操作部
    for (let x = 68; x <= 92; x += 6) line([[x, 115], [x + 2, 115]], "#8890ac", 2);
    solid(E(134, 115, 3, 3), M("#0c6c38 #28c468 #a0ffc0"), { bev: 3, lw: 1 });
    for (const x of [18, 146]) for (const y of [46, 113]) { dot(x, y, 2, "#8890ac"); line([[x - 1, y], [x + 1, y]], "#4c5474"); }
    line([[82, 46], [82, 108]], "#a8b0cc"); line([[83, 46], [83, 108]], "#ffffff");
  }
  function rotor(cx, rot) {
    for (let k = 0; k < 5; k++) {
      const q = rot + k / 5 * TAU;
      const pt = (r, d) => [cx + Math.cos(q + d) * r, 77 + Math.sin(q + d) * r];
      solid(P([pt(5, -0.5), pt(17, -0.42), pt(26, -0.12), pt(27, 0.3), pt(23, 0.68), pt(13, 0.72), pt(5, 0.5)]), BLADE, { bev: 4, lw: 1, t: () => Math.cos(q + 2.2) * 0.16 });
      line([pt(11, -0.2), pt(19, 0.02), pt(24, 0.3)], "#a8dcfc");
    }
    solid(E(cx, 77, 8, 8), BODY, { bev: 7, lw: 1 });
    dot(cx, 77, 2, "#8890ac"); dot(cx - 3, 73, 1, "#ffffff");
  }
  function scene(t, a) {
    stamp(sprite("h", housing));
    const step = t % 4;
    for (const [cx, off] of [[47, 0], [117, 0.5]]) {
      stamp(sprite("r" + cx + "_" + step, () => rotor(cx, step / 4 * TAU / 5 + off)));
      // 回転の残像
      for (let k = 0; k < 3; k++) {
        const q = a * 3 + k / 3 * TAU;
        line(arc(cx, 77, 28, 28, q, q + 0.6, 10), "#a8e0ff");
      }
    }
    stamp(sprite("guard", () => {
      for (const cx of [47, 117]) {
        line(arc(cx, 77, 30, 30, 0, TAU, 72), "#e8ecfa", 2);
        for (const s of [-1, 1]) line([[cx + s * 21, 56], [cx + s * 10, 67]], "#c8d0e4");
        for (const s of [-1, 1]) line([[cx + s * 21, 98], [cx + s * 10, 87]], "#9ca4c0");
      }
    }));
    // 爽やかな風の筋
    for (let i = 0; i < 6; i++) {
      const x = [24, 47, 68, 96, 119, 140][i];
      const p = ((t + i * 5) % 12) / 12;
      const y = 126 + p * 16;
      const s = i < 3 ? -1 : 1;
      const path = [];
      for (let k = 0; k <= 8; k++) path.push([x + s * (p * 6 + k * 0.5) + Math.sin(k * 0.6 + a * 3 + i) * 2.5, y + k * 1.6 - 2]);
      line(path, "#3c84c0", 3); line(path, "#d8f4ff");
    }
    star(146, 30, blink(t, 2, 6, 7, 12), "#8cd4ff", "#2c5c90");
    star(18, 28, blink(t, 8, 6, 6, 12), "#8cd4ff", "#2c5c90");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 12) + 12) % 12;
    screen.fill(0); g = screen;
    scene(t, t / 12 * TAU);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_window_exhaust_fan_hi;
},
function(){
const wax_pastel_scraper_comb_hi = (() => {
  // クレヨン画を引っかく木製の模様くし　12fps・48コマ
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

  const WOOD = M("#6c3810 #9c5c20 #c48434 #e0a850 #f4c874 #ffe4a4", TX.wood, 0.4);
  function board() {
    const c = 82, h = 50, pts = [];
    // 上：波型
    for (let x = -h; x <= h; x += 2) pts.push([c + x, c - h - 6 + 8 * Math.cos((x + h) / (2 * h) * TAU * 4)]);
    // 右：大きなギザギザ
    for (let k = 0; k < 8; k++) { const y = c - h + k * 12.5; pts.push([c + h, y], [c + h + 14, y + 6.25]); }
    pts.push([c + h, c + h]);
    // 下：細かい歯
    for (let k = 0; k < 14; k++) { const x = c + h - k * (2 * h / 14); pts.push([x, c + h], [x - 1, c + h + 12], [x - 4, c + h + 12], [x - 5, c + h]); }
    pts.push([c - h, c + h]);
    // 左：角ばった歯
    for (let k = 0; k < 7; k++) { const y = c + h - 4 - k * 14; pts.push([c - h, y], [c - h - 13, y], [c - h - 13, y - 7], [c - h, y - 7]); }
    solid(P(pts), WOOD, { bev: 5 });
    line([[36, 36], [128, 36], [128, 128], [36, 128], [36, 36]], "#9c5c20");
    line([[37, 37], [127, 37]], "#ffe4a4"); line([[37, 37], [37, 127]], "#ffe4a4");
    // 吊り穴と削り跡のクレヨン
    solid(E(82, 54, 10, 10), M("#4c2408 #7c4414 #a86828"), { bev: 3, lw: 1 });
    fill(E(82, 55, 6, 6), "#3c1c08"); line(arc(82, 54, 8, 8, 0.3, 2.2), "#ffdc94");
    const marks = [["#e43c50", "#ff8c94", 78], ["#2c84e4", "#80c4ff", 92], ["#34a850", "#88e090", 106]];
    marks.forEach(([c1, c2, y], k) => {
      const p = [];
      for (let x = 46; x <= 118; x += 3) p.push([x, y + Math.sin(x * 0.19 + k) * 4]);
      for (let i = 1; i < p.length; i++) for (let w = -2; w <= 2; w++) {
        if (hash(i, w + 9) > 0.86) continue;
        line([[p[i - 1][0], p[i - 1][1] + w], [p[i][0], p[i][1] + w]], w < 0 ? c2 : c1);
      }
    });
    for (let i = 0; i < 70; i++) { const x = 44 + hash(i, 1) * 76, y = 66 + hash(1, i) * 52; dot(x, y, 0, i % 2 ? "#ffd874" : "#8c4c18"); }
  }
  function scene(t, a) {
    const ang = Math.sin(a) * 0.1;
    spin(sprite("b", board), 82, 84, ang, 0, Math.round(Math.sin(a * 2)));
    const c = Math.cos(ang), s = Math.sin(ang);
    const rot = (x, y) => [82 + (x - 82) * c - (y - 84) * s, 84 + (x - 82) * s + (y - 84) * c + Math.round(Math.sin(a * 2))];
    // 歯先を走る光
    const q = (t % 24) / 24;
    for (const [x, y] of [[36 + q * 92, 30], [138, 36 + q * 92], [128 - q * 92, 140], [24, 128 - q * 92]]) {
      const p = rot(x, y);
      star(p[0], p[1], Math.round(3 + Math.sin(q * Math.PI) * 4), "#ffd860", "#6c3810");
    }
    // 光沢の帯
    const b = t * 6 - 80;
    for (let y = 40; y < 126; y++) {
      const x = Math.round(40 + b - (y - 40) * 0.5 + 40);
      if (x < 40 || x > 122) continue;
      for (let k = 0; k < 6; k++) if ((x + k + y) % 2 === 0 || k === 2) { const p = rot(x + k, y); px(p[0], p[1], k < 4 ? "#fff0bc" : "#ffdc8c"); }
    }
    // 削りくず
    for (let i = 0; i < 6; i++) {
      const p = ((t + i * 8) % 48) / 48;
      const x = [20, 144, 30, 136, 16, 148][i] + Math.sin(p * TAU + i) * 4, y = 20 + ((i * 37) % 80) + p * 36;
      line(arc(x, y, 3, 2, p * 7, p * 7 + 3.6, 8), ["#e43c50", "#2c84e4", "#34a850"][i % 3], 2);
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
return wax_pastel_scraper_comb_hi;
},
function(){
const nursery_changing_table_hi = (() => {
  // 柔らかなマットと籠が並ぶおむつ替え台　12fps・48コマ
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

  const PAINT = M("#8c84a0 #b4aec4 #dcd8e8 #f4f2fa #ffffff", TX.soft, 0.4);
  const MAT = M("#3c8c98 #60b4b8 #8cd8d4 #b8f0e8 #e0fff8", TX.soft);
  const RATTAN = M("#4c2808 #7c4814 #a86c28 #d09844 #ecc474 #ffe4a8");
  function basket(x, cloth) {
    const y = 112;
    solid(P([[x, y], [x + 46, y], [x + 42, y + 28], [x + 4, y + 28]]), RATTAN, { bev: 6, t: (px, py) => {
      const row = Math.floor(py / 5), col = Math.floor((px + (row & 1) * 4) / 8);
      return ((py % 5) === 4 ? -0.3 : (py % 5) === 1 ? 0.14 : 0) + ((col & 1) ? -0.1 : 0.08);
    } });
    solid(E(x + 13, y - 1, 11, 7), cloth[0], { bev: 6, lw: 1 });
    solid(E(x + 31, y, 12, 6), cloth[1], { bev: 6, lw: 1 });
    solid(B(x - 2, y, 51, 6, 3), RATTAN, { bev: 3, t: (px, py) => ((px + py) % 6 < 2 ? -0.22 : 0.06) });
    fill(B(x + 17, y + 9, 12, 5, 2), "#4c2808"); line([[x + 18, y + 13], [x + 27, y + 13]], "#ecc474");
  }
  function frameBody() {
    // 後ろ脚と背板
    for (const x of [27, 131]) solid(B(x, 57, 7, 88, 3), M("#6c6488 #8c84a0 #b4aec4 #d0ccdc"), { bev: 3 });
    solid(B(18, 57, 128, 8, 3), PAINT, { bev: 3 });
    for (let x = 36; x < 130; x += 16) solid(B(x, 64, 5, 20, 1), PAINT, { bev: 2, lw: 1 });
    // 中段と下の棚板
    solid(B(20, 100, 124, 6, 2), PAINT, { bev: 3 });
    solid(B(18, 140, 128, 8, 2), PAINT, { bev: 3 });
    basket(30, [M("#c4506c #f0849c #ffc0cc #ffe4ea", TX.weave), M("#c49414 #f4c83c #fff094", TX.weave)]);
    basket(87, [M("#4c68b4 #7c9ce4 #b4ccff #e4eeff", TX.weave), M("#8c84a0 #e8e4f4 #ffffff", TX.weave)]);
    // 天板
    solid(B(12, 85, 140, 15, 4), PAINT, { bev: 5 });
    line([[18, 93], [146, 93]], "#b4aec4");
    for (const x of [13, 143]) { solid(B(x, 57, 9, 93, 3), PAINT, { bev: 4 }); solid(E(x + 4, 55, 7, 7), PAINT, { bev: 7 }); }
    // 水玉マット
    solid(B(23, 72, 118, 15, 7), MAT, { bev: 7, line: "#1c4c5c" });
    for (let i = 0; i < 13; i++) { const x = 30 + i * 9, y = 77 + (i % 2) * 5; dot(x, y, 2, "#ffffff"); px(x + 1, y + 2, "#3c8c98"); }
    fill(B(21, 68, 7, 18, 3), "#60b4b8"); fill(B(136, 68, 7, 18, 3), "#60b4b8");
  }
  function cushion() {
    solid(U(E(82, 63, 29, 14), E(62, 66, 12, 9), E(102, 66, 12, 9)), M("#c46078 #e8889c #ffb4c0 #ffd8dc #fff4f4", TX.soft, 0.4), { bev: 11, line: "#5c2844" });
    line(bez([60, 66], [72, 72], [92, 72], [104, 66]), "#e8889c");
    for (const [x, y] of [[68, 60], [84, 56], [98, 62], [78, 67]]) { dot(x, y, 1, "#ffffff"); px(x, y + 2, "#e8889c"); }
  }
  function scene(t, a) {
    stamp(sprite("f", frameBody));
    const b = Math.abs(Math.sin(a));
    const squash = 1 + (b < 0.35 ? -(0.35 - b) * 0.45 : 0.02);
    spin(sprite("c", cushion), 82, 76, 0, 0, -Math.round(b * 13), 2 - squash, squash);
    for (const [x, y, at, c] of [[46, 38, 4, "#ff8ca4"], [118, 30, 20, "#ffd040"], [84, 20, 34, "#8cc8ff"]]) {
      const q = (t - at + 48) % 48;
      if (q < 24) {
        const yy = y - q * 0.4, r = q < 4 ? 3 : 4;
        const heart = U(E(x - r * 0.6, yy, r * 0.75, r * 0.75), E(x + r * 0.6, yy, r * 0.75, r * 0.75), P([[x - r * 1.4, yy + 1], [x + r * 1.4, yy + 1], [x, yy + r * 1.8]]));
        solid(heart, M("#a42c54 " + c + " #fff4f8"), { bev: 3, lw: 1 });
      }
    }
    star(150, 42, blink(t, 10, 14, 6, 48), "#ffd040", "#8c6420");
    star(16, 40, blink(t, 30, 14, 6, 48), "#ffd040", "#8c6420");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0); g = screen;
    scene(t, t / 48 * TAU);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nursery_changing_table_hi;
},
function(){
const radar_speed_gun_hi = (() => {
  // 球速や車速を測る青い持ち手スピードガン　12fps・24コマ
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

  const BLUE = M("#0c1c5c #143090 #1c4cc4 #3474ec #64a4ff #b4d8ff", TX.soft, 0.9);
  const DARK = M("#100e1c #201e30 #343248 #545270 #8886a8", null, 0.5);
  function gun() {
    // 握り手と引き金
    solid(P([[34, 90], [62, 88], [54, 146], [24, 142]]), BLUE, { bev: 9, line: "#080c30" });
    solid(P([[31, 108], [46, 108], [40, 140], [27, 137]]), DARK, { bev: 4, t: (x, y) => (y % 5 === 0 ? -0.3 : 0) });
    solid(B(20, 139, 38, 11, 4), DARK, { bev: 4 });
    line([[58, 116], [68, 116], [74, 108], [74, 96]], "#100e1c", 5);
    line([[58, 115], [67, 115], [72, 107]], "#8886a8");
    solid(P([[57, 92], [65, 92], [61, 108], [56, 106]]), M("#8c1420 #e43c3c #ff9c8c"), { bev: 3, lw: 1 });
    // 本体と送信口
    solid(U(B(18, 52, 70, 42, 16), P([[62, 56], [112, 42], [112, 104], [62, 92]])), BLUE, { bev: 17, line: "#080c30" });
    solid(B(108, 39, 13, 68, 5), DARK, { bev: 6 });
    solid(E(120, 73, 8, 31), M("#585070 #9c98b8 #d8d4ec #ffffff"), { bev: 4, lw: 1 });
    solid(E(121, 73, 5, 24), M("#141028 #30285c #584c94"), { bev: 3, lw: 1 });
    line([[121, 62], [121, 84]], "#8c80c8");
    // 表示部
    solid(B(26, 59, 33, 24, 4), DARK, { bev: 3 });
    fill(B(30, 63, 25, 16, 1), "#0c3828");
    line([[32, 54], [74, 54]], "#8cc0ff", 2);
    line([[66, 66], [104, 58]], "#64a4ff", 2);
    line([[64, 86], [106, 96]], "#0c1c5c", 2);
    for (const x of [72, 80, 88]) line([[x, 68], [x, 82]], "#0c1c5c", 2);
  }
  function scene(t, a) {
    const kick = t % 8 < 2 ? -1 : 0;
    stamp(sprite("g", gun), kick, 0);
    // 表示の棒
    const n = 2 + Math.round((Math.sin(a) + 1) * 2.5);
    for (let i = 0; i < 7; i++) {
      const h = 3 + i * 1.5;
      for (let y = 0; y < h; y++) line([[32 + i * 3 + kick, 77 - y], [33 + i * 3 + kick, 77 - y]], i < n ? (i > 4 ? "#ffd040" : "#50f090") : "#1c5c40");
    }
    dot(68 + kick, 62, 2, t % 8 < 4 ? "#ff5050" : "#7c1c2c"); px(67 + kick, 61, "#ffffff");
    // 連続して飛ぶ測定波
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 8) % 24) / 24;
      const x = 118 + p * 14, rx = 6 + p * 12, ry = 12 + p * 38;
      const wave = arc(x, 73, rx, ry, -1.15, 1.15, 28);
      line(wave, "#3c70c0", p < 0.7 ? 5 : 3);
      line(wave, p < 0.45 ? "#ffffff" : "#c4ecff", p < 0.7 ? 3 : 1);
    }
    if (t % 8 < 3) star(126 + kick, 73, 8 - (t % 8) * 2, "#8cd4ff", "#1c4c9c");
    star(98, 48, blink(t, 4, 10, 6, 24), "#8cc8ff", "#080c30");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 24) + 24) % 24;
    screen.fill(0); g = screen;
    scene(t, t / 24 * TAU);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return radar_speed_gun_hi;
},
function(){
const fresnel_lens_focus_hi = (() => {
  // 同心円の溝が太陽を集めるフレネル板　12fps・48コマ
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

  const GLASS = M("#2c78a8 #4ca4cc #78cce4 #a8e8f4 #d8faff #ffffff");
  const RIM = M("#3c4060 #646c8c #949cb8 #c8d0e4 #ffffff", null, 1);
  const LX = 66, LY = 78;
  function lens() {
    solid(E(LX + 5, LY, 39, 62), RIM, { bev: 5 });
    solid(E(LX, LY, 39, 62), RIM, { bev: 6, lw: 1 });
    solid(E(LX, LY, 33, 55), GLASS, { bev: 2, lw: 1, t: (x, y) => {
      const u = (x - LX) / 33, v = (y - LY) / 55, r = Math.hypot(u, v), ph = (r * 8.5) % 1;
      return (ph < 0.16 ? -0.34 : ph < 0.34 ? 0.3 : (0.5 - ph) * 0.2) * (r > 0.1 ? 1 : 0) + ((u * u < v * v * 0.3 && u - v > 0) ? 0.1 : 0) - 0.02;
    } });
    line(arc(LX, LY, 27, 47, 3.45, 4.35), "#ffffff", 3);
    line(arc(LX, LY, 21, 36, 3.55, 4.1), "#ffffff");
    line(arc(LX, LY, 28, 48, 0.3, 1.1), "#c8f4ff", 2);
    // 台座
    solid(L([[LX + 2, 140], [LX + 2, 147]], 5), RIM, { bev: 4 });
    solid(E(LX + 2, 149, 22, 6), M("#3c2010 #6c4020 #a86c34 #d8a060", TX.wood), { bev: 4 });
  }
  function scene(t, a) {
    const fx = 134, fy = 78, pulse = Math.sin(a * 2);
    // 背後から差す平行光
    for (let i = -2; i <= 2; i++) {
      const y = LY + i * 21, x0 = 15 + Math.abs(i) * 3;
      line([[x0, y], [LX - 10, y]], "#e0960c", 4);
      line([[x0, y], [LX - 10, y]], "#ffe070", 2);
      for (let k = 0; k < 2; k++) { const x = x0 + ((t + k * 12 + i * 3 + 24) % 24) * 1.4; dot(x, y, 2, "#ffc830"); dot(x, y, 1, "#ffffff"); }
    }
    stamp(sprite("l", lens));
    // 一点へ収束する光
    for (let i = -2; i <= 2; i++) {
      const x0 = LX + 26 - Math.abs(i) * 2, y0 = LY + i * 21;
      line([[x0, y0], [fx, fy]], "#e0960c", 4);
      line([[x0, y0], [fx, fy]], "#ffe070", 2);
      for (let k = 0; k < 2; k++) {
        const p = ((t + k * 12 + i * 3 + 24) % 24) / 24;
        dot(x0 + (fx - x0) * p, y0 + (fy - y0) * p, 2, "#ffc830"); dot(x0 + (fx - x0) * p, y0 + (fy - y0) * p, 1, "#ffffff");
      }
    }
    const R = 11 + Math.round(pulse * 2);
    dot(fx, fy, R, "#e08c08"); dot(fx, fy, R - 2, "#ffc830"); dot(fx, fy, R - 5, "#fff090"); dot(fx, fy, R - 8, "#ffffff");
    star(fx, fy, 19 + Math.round(pulse * 3), "#ffd040", "#a45c04");
    for (let k = 0; k < 4; k++) {
      const q = Math.PI / 4 + k * Math.PI / 2 + Math.sin(a) * 0.3;
      line([[fx + Math.cos(q) * (R - 2), fy + Math.sin(q) * (R - 2)], [fx + Math.cos(q) * (R + 6 + pulse * 2), fy + Math.sin(q) * (R + 6 + pulse * 2)]], "#ffd040", 2);
    }
    star(140, 34, blink(t, 6, 14, 7, 48), "#ffd040", "#a45c04");
    star(132, 126, blink(t, 30, 14, 7, 48), "#ffd040", "#a45c04");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0); g = screen;
    scene(t, t / 48 * TAU);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fresnel_lens_focus_hi;
},
function(){
const esophagus_swallow_tube_hi = (() => {
  // 波打って運ぶ食道のぜん動管　12fps・24コマ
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

  const WALL = M("#7c2038 #a8384c #d05868 #ec8088 #ffacac #ffd4cc", null, 0.5);
  // 塊の位置に合わせて内腔が開き、直後がくびれる
  const LUMEN = ["#3c0818", "#5c1024", "#84223c", "#a83c50"];
  function scene(t, a) {
    stamp(sprite("f" + t, () => render(t, a)));
  }
  function render(t, a) {
    const by = 22 + ((t + 9) % 24) / 24 * 108;
    const open = y => {
      let w = 6;
      for (const c of [by, by - 108, by + 108]) {
        w += 17 * Math.exp(-Math.pow((y - c) / 14, 2));
        w -= 4.5 * Math.exp(-Math.pow((y - c + 26) / 9, 2));
      }
      return Math.max(2, w);
    };
    const thick = y => {
      let w = 17;
      for (const c of [by, by - 108, by + 108]) w += 7 * Math.exp(-Math.pow((y - c + 24) / 10, 2)) - 4 * Math.exp(-Math.pow((y - c) / 13, 2));
      return w;
    };
    const mid = y => 82 + Math.sin(y * 0.028) * 5;
    // 行ごとの中心と半幅を先に求め、横一列ずつ塗る
    const C0 = [], W0 = [];
    let lo = 82, hi = 82;
    for (let y = 18; y <= 145; y++) {
      C0[y] = mid(y); W0[y] = open(y);
      const w = W0[y] + thick(y);
      lo = Math.min(lo, C0[y] - w); hi = Math.max(hi, C0[y] + w);
    }
    const outer = W0.map((w, y) => w + thick(y));
    const shadeRow = W0.map((w, y) => Math.exp(-Math.pow((y - by + 24) / 10, 2)) * -0.08);
    const wob = [];
    for (let x = 0; x < N; x++) wob[x] = Math.sin((x - 82) / 16) * 3;
    solid(shape(lo, 18, hi, 145, (x, y) => y >= 18 && y <= 145 && Math.abs(x - C0[y]) <= outer[y]), WALL, { bev: 9, line: "#4c0c24", t: (x, y) => {
      // 輪状の筋
      return (Math.floor(y + wob[x]) % 8 === 0 ? -0.16 : 0) + (shadeRow[y] || 0);
    } });
    for (let y = 18; y <= 145; y++) {
      const c = C0[y], w = W0[y];
      for (let x = Math.ceil(c - w - 5); x <= c + w + 5; x++) {
        const d = Math.abs(x - c) - w, b = BAYER[(y & 3) * 4 + (x & 3)] / 16;
        if (d > 4) px(x, y, "#8c2840");
        else if (d > 0) px(x, y, x < c ? (d > 2 ? "#ffbcb8" : "#f08c94") : (d > 2 ? "#f08c94" : "#c4586c"));
        else {
          const k = Math.min(3, Math.floor(-d / 4 + b * 0.9));
          g[y * N + x] = C(Math.abs((x - c) % 7) < 1 && k > 1 ? "#5c1024" : LUMEN[x < c ? Math.min(k, 2) : k]);
        }
      }
    }
    // 上下の切り口
    for (const y of [18, 145]) {
      solid(E(mid(y), y, open(y) + thick(y), 7), WALL, { bev: 3, lw: 1 });
      fill(E(mid(y), y, open(y) + 4, 4), "#ffbcb8"); fill(E(mid(y), y, open(y), 2.5), "#5c1024");
    }
    // 食べ物の塊
    const bx = mid(by);
    if (by > 27 && by < 134) {
      const ry = Math.min(15, Math.min(by - 19, 142 - by));
      solid(E(bx, by, 17, ry), M("#5c3408 #8c5814 #bc8428 #e4b048 #fcd878 #fff0b4", TX.grain, 0.6), { bev: 12, line: "#3c1c08" });
      dot(bx - 6, by - 6, 2, "#fff4c8"); dot(bx + 5, by + 3, 2, "#7ca434"); dot(bx - 3, by + 6, 1, "#d4642c"); dot(bx + 6, by - 5, 1, "#d4642c");
    }
    // 収縮を示す矢印
    const ay = by - 24;
    for (const s of [-1, 1]) {
      if (ay < 26 || ay > 136) continue;
      const x = mid(ay) + s * (open(ay) + thick(ay) + 15 + Math.round(Math.sin(a * 2) * 2));
      solid(P([[x - s * 9, ay], [x + s * 1, ay - 9], [x + s * 1, ay - 4], [x + s * 11, ay - 4], [x + s * 11, ay + 4], [x + s * 1, ay + 4], [x + s * 1, ay + 9]]), M("#8c1c3c #e8486c #ff90a8 #ffd0d8"), { bev: 3 });
    }
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 8) % 24) / 24, y = 30 + p * 108;
      for (const s of [-1, 1]) line([[s * 48 + 82, y - 5], [s * 48 + 82 - s * 0, y + 3]], p < 0.5 ? "#ff90a8" : "#d05868", 2);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 24) + 24) % 24;
    screen.fill(0); g = screen;
    scene(t, t / 24 * TAU);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return esophagus_swallow_tube_hi;
},
function(){
const biohazard_autoclave_bag_hi = (() => {
  // 熱で色が変わる滅菌インジケータ帯　12fps・48コマ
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

  const PAPER = M("#8c8674 #b4ae98 #d8d2bc #f0ead4 #fcf8e8 #ffffff", TX.grain);
  const CORE = M("#4c2c10 #7c5020 #ac7838 #d4a45c #f0cc8c", TX.grain);
  const RX = 70, RY = 70;
  function roll() {
    // 巻きの厚み
    solid(U(E(RX - 14, RY, 45, 51), E(RX, RY, 45, 51), B(RX - 14, RY - 51, 15, 103)), PAPER, { bev: 9, line: "#4c4438", t: (x) => (x - RX) % 5 === 0 ? -0.14 : -0.08 });
    // 側面のリング
    solid(E(RX, RY, 45, 51), PAPER, { bev: 5, lw: 1, t: (x, y) => { const r = Math.hypot((x - RX) / 45, (y - RY) / 51); return (Math.floor(r * 26) % 3 === 0 ? -0.1 : 0.02); } });
    solid(E(RX, RY, 23, 27), CORE, { bev: 4 });
    solid(E(RX + 1, RY + 1, 15, 19), M("#241408 #3c2410 #5c3c1c"), { bev: 3, lw: 1 });
    fill(I(E(RX + 1, RY + 1, 15, 19), E(RX - 6, RY + 4, 13, 17)), "#8c8674");
    line(arc(RX, RY, 19, 23, 3.3, 4.6), "#fff0c4", 2);
  }
  function tail(t) {
    const tone = t < 10 ? 0 : t < 22 ? (t - 10) / 12 : t < 38 ? 1 : 1 - (t - 38) / 10;
    const k = Math.round(tone * 6);
    return sprite("tail" + k, () => {
      const c = k / 6;
      const base = P([[RX - 2, 109], [96, 113], [120, 122], [147, 118], [143, 126], [148, 133], [142, 140], [146, 147], [118, 148], [92, 140], [RX - 6, 132], [RX - 12, 121]]);
      solid(base, PAPER, { bev: 4, line: "#4c4438", t: (x, y) => (y - 130) * -0.004 });
      const dye = M("#3c1804 #5c2c0c #7c4418 #a0622c").r;
      const pale = [C("#d4cc9c"), C("#c4bc90")];
      fill(base, (x, y) => {
        const u = ((x + y * 1.1) % 17 + 17) % 17;
        if (u > 7) return null;
        const reach = (x - 62) / 88;
        const d = Math.max(0, Math.min(1, c * 2 - (1 - reach)));
        const dk = dye[u < 1 ? 5 : u > 6 ? 1 : 3 + ((x ^ y) & 1)];
        return mix(pale[(x ^ y) & 1], dk, d);
      }, true);
      line([[RX - 2, 110], [96, 114], [120, 123], [148, 119]], "#ffffff", 2);
    });
  }
  function scene(t, a) {
    stamp(sprite("roll", roll));
    stamp(tail(t));
    // 側面の帯に斜めの縞
    stamp(sprite("band", () => {
      for (let y = 24; y < 118; y++) for (let x = 10; x < 56; x++) {
        const inSide = Math.pow((x - (RX - 14)) / 45, 2) + Math.pow((y - RY) / 51, 2) <= 0.93 && Math.pow((x - RX) / 45, 2) + Math.pow((y - RY) / 51, 2) > 1.1;
        if (inSide && ((x + y) % 17 + 17) % 17 < 6) px(x, y, (x + y) % 17 === 0 ? "#e8e0b4" : "#c8c094");
      }
    }));
    if (t >= 20 && t < 40) for (const [x, y, o] of [[108, 108, 0], [132, 104, 4], [145, 108, 8]]) {
      const r = blink(t, 20 + o, 14, 8, 48);
      star(x, y, r, "#ffb040", "#7c4418");
    }
    // 蒸気の熱
    for (let s = 0; s < 3; s++) {
      const x = 118 + s * 14, path = [];
      for (let k = 0; k <= 10; k++) path.push([x + Math.sin(k * 0.7 - a * 3 + s * 2) * 3, 72 - k * 3.6 - s % 2 * 8]);
      line(path, "#b0584c", 4); line(path, "#ffd0b4", 2);
    }
    star(146, 26, blink(t, 4, 12, 6, 48), "#ffd880", "#8c6420");
    star(22, 134, blink(t, 30, 12, 6, 48), "#ffd880", "#8c6420");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0); g = screen;
    scene(t, t / 48 * TAU);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return biohazard_autoclave_bag_hi;
}
]);
