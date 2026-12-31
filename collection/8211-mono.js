window.pixelBatch("8211-mono",[
function(){
const karst_underground_siphon_mono = (() => {
  // 岩底へ水が吸い込まれるカルスト呑み口　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), best = new Float32Array(N), bs = new Float32Array(N), bv = new Float32Array(N), bl = new Float32Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const DISC = [0, 1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function ink(t, x, y) {
    if (t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // tone: 数値(網点の明るさ) / [暗部, 明部] / 関数(x, y, 光, 長さ位置, 幅位置)。null は描かない
  function val(t, x, y, l, s, v) {
    if (typeof t === "function") t = t(x, y, l, s, v);
    else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 塗った面の外側に黒い輪郭を付けて重ねる
  function commit(idx, col, line) {
    if (line > 0) {
      const r = DISC[line];
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], col = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); col.push(c); msk[i] = 1;
      }
    }
    commit(idx, col, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3), u, v);
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, tone, line) {
    const [a, b, c, d] = bounds(p);
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? val(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), (x - a) / (c - a || 1), (y - b) / (d - b || 1))
      : 0, line);
  }
  // 角丸の四角
  // 太さが変わる曲がった筒。rad は数値か、長さ位置(0..1)の関数
  function tube(p, rad, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const L = len[p.length - 1] || 1, idx = [];
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const ax = x1 - x0, ay = y1 - y0, q = ax * ax + ay * ay || 1;
      const r0 = typeof rad === "function" ? rad(len[i - 1] / L) : rad;
      const r1 = typeof rad === "function" ? rad(len[i] / L) : rad;
      const R = Math.max(r0, r1);
      const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
      const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / q);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        const k = y * S + x, m = d2 / (w * w + 0.3);
        if (!msk[k]) { msk[k] = 1; idx.push(k); } else if (m >= best[k]) continue;
        best[k] = m;
        bs[k] = (len[i - 1] + (len[i] - len[i - 1]) * t) / L;
        bv[k] = (ax * ey - ay * ex >= 0 ? 1 : -1) * Math.sqrt(m);
        const nx = ex / (w || 1), ny = ey / (w || 1), nz = Math.sqrt(Math.max(0, 1 - m));
        bl[k] = clamp((-0.45 * nx - 0.6 * ny + 0.65 * nz + 0.3) / 1.3);
      }
    }
    const ids = [], col = [];
    for (const k of idx) {
      const c = val(tone, k % S, (k / S) | 0, bl[k], bs[k], bv[k]);
      if (c) { ids.push(k); col.push(c); } else msk[k] = 0;
    }
    commit(ids, col, line === undefined ? 2 : line);
  }
  const path = (p, tone, w, edge) => tube(p, (w || 1) / 2, tone, edge || 0);
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      for (const [a, b] of [[i, -1], [i, 1], [-1, i], [1, i]]) dot(x + a, y + b, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = ox | 0, my = oy | 0;
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }

  function rock(pts, base) {
    const [a, b, c, d] = bounds(pts);
    poly(pts, (x, y) => {
      const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
      const n = hash(x >> 1, y >> 1) - 0.5;
      return (v < 0.34 ? 1.05 : u > 0.62 ? 0.2 : base) + n * 0.35;
    }, 2);
    const mx = (a + c) / 2, my = (b + d) / 2;
    path([[mx - 2, my - 3], [mx + 1, my + 3], [mx - 1, my + 8]], 0, 1);
    path([[a + 3, b + (d - b) * 0.36], [mx, b + (d - b) * 0.3], [c - 3, b + (d - b) * 0.38]], 0, 1);
  }
  function land() {
    ell(78, 93, 65, 45, (x, y, l) => (y > 112 ? 0.1 : 0.4) + (hash(x >> 1, y >> 1) - 0.5) * 0.5 + l * 0.2, 2);
    rock([[15, 82], [20, 58], [30, 50], [40, 62], [38, 84], [24, 90]], 0.55);
    rock([[34, 62], [42, 34], [52, 28], [62, 42], [64, 58], [46, 66]], 0.62);
    rock([[58, 54], [66, 22], [76, 17], [88, 30], [92, 54], [74, 60]], 0.55);
    rock([[88, 58], [96, 34], [110, 32], [118, 50], [114, 68], [98, 68]], 0.62);
    rock([[111, 72], [122, 50], [134, 58], [142, 80], [132, 92], [114, 86]], 0.5);
  }
  function scene(f, t) {
    bake("land", land);
    // 水面と流れ込む小川
    const water = (x, y) => {
      const dx = x - 80, dy = (y - 85) * 1.6, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      const w = Math.sin(a * 3 + r * 0.24 - t * 3);
      if (w > 0.72) return 1;
      if (w < -0.6) return 0.05;
      return clamp(r / 90) * 0.4 + 0.25;
    };
    ell(80, 87, 48, 29, water, 2);
    poly([[40, 93], [58, 108], [50, 122], [36, 133], [18, 139], [14, 128], [30, 118], [38, 108]], (x, y) => {
      const w = (x - y * 0.9 + f * 1.5) % 12;
      return ((w + 12) % 12) < 2.5 ? 1 : (y % 4 === 0 ? 0.1 : 0.45);
    }, 2);
    ell(81, 83, 24, 14, (x, y) => ((x + y) % 2 && y > 88 ? 0.4 : 0), 1);
    ell(81, 81, 17, 9, 0, 0);
    // 渦の筋と白い泡
    for (let k = 0; k < 3; k++) {
      const p = [];
      for (let i = 0; i <= 18; i++) {
        const q = i / 18, a = k * TAU / 3 + q * 3.4 + t;
        p.push([80 + Math.cos(a) * (42 - q * 24), 85 + Math.sin(a) * (25 - q * 14)]);
      }
      tube(p, s => 2 * (1 - s) + 0.6, 1, 1);
    }
    for (let i = 0; i < 11; i++) {
      const a = i * TAU / 11 + t * (i % 2 ? 1 : 2), r = 1 + (i % 3) * 0.06;
      const s = 2 + Math.sin(t * 3 + i * 2);
      ell(80 + Math.cos(a) * 28 * r, 84 + Math.sin(a) * 17 * r, s, s * 0.8, 1, 1);
    }
    rock([[18, 108], [26, 96], [38, 98], [40, 110], [30, 116]], 0.55);
    rock([[62, 116], [74, 108], [88, 112], [92, 128], [80, 137], [64, 132]], 0.6);
    rock([[92, 112], [106, 102], [124, 106], [128, 120], [112, 132], [96, 128]], 0.5);
    rock([[122, 94], [132, 88], [142, 96], [138, 112], [126, 108]], 0.6);
    for (const [x, y] of [[30, 55], [105, 34], [70, 111], [130, 62], [113, 106]]) {
      for (let i = 0; i < 4; i++) ell(x + i * 4 - 6, y + (i % 2) * 2, 3.5, 3, (X, Y) => ((X + Y) % 2 ? 0.1 : 0.55), 1);
    }
    twinkle(f, 14, 52, 80, 4);
    twinkle(f, 38, 112, 92, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xffffffff : g[i] === 1 ? 0xff000000 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return karst_underground_siphon_mono;
},
function(){
const bg_namib_dead_trees_dune_mono = (() => {
  // 橙の大砂丘と白い塩盤の枯れ木景　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), best = new Float32Array(N), bs = new Float32Array(N), bv = new Float32Array(N), bl = new Float32Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const DISC = [0, 1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function ink(t, x, y) {
    if (t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // tone: 数値(網点の明るさ) / [暗部, 明部] / 関数(x, y, 光, 長さ位置, 幅位置)。null は描かない
  function val(t, x, y, l, s, v) {
    if (typeof t === "function") t = t(x, y, l, s, v);
    else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 塗った面の外側に黒い輪郭を付けて重ねる
  function commit(idx, col, line) {
    if (line > 0) {
      const r = DISC[line];
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], col = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); col.push(c); msk[i] = 1;
      }
    }
    commit(idx, col, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3), u, v);
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, tone, line) {
    const [a, b, c, d] = bounds(p);
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? val(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), (x - a) / (c - a || 1), (y - b) / (d - b || 1))
      : 0, line);
  }
  // 角丸の四角
  function box(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const dx = Math.max(x + r - X, X - (x + w - 1 - r), 0), dy = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      if (dx * dx + dy * dy > r * r + 0.5) return 0;
      const s = (X - x) / w, v = (Y - y) / h;
      return val(tone, X, Y, clamp(1 - s * 0.45 - v * 0.55), s, v);
    }, line);
  }
  // 太さが変わる曲がった筒。rad は数値か、長さ位置(0..1)の関数
  function tube(p, rad, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const L = len[p.length - 1] || 1, idx = [];
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const ax = x1 - x0, ay = y1 - y0, q = ax * ax + ay * ay || 1;
      const r0 = typeof rad === "function" ? rad(len[i - 1] / L) : rad;
      const r1 = typeof rad === "function" ? rad(len[i] / L) : rad;
      const R = Math.max(r0, r1);
      const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
      const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / q);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        const k = y * S + x, m = d2 / (w * w + 0.3);
        if (!msk[k]) { msk[k] = 1; idx.push(k); } else if (m >= best[k]) continue;
        best[k] = m;
        bs[k] = (len[i - 1] + (len[i] - len[i - 1]) * t) / L;
        bv[k] = (ax * ey - ay * ex >= 0 ? 1 : -1) * Math.sqrt(m);
        const nx = ex / (w || 1), ny = ey / (w || 1), nz = Math.sqrt(Math.max(0, 1 - m));
        bl[k] = clamp((-0.45 * nx - 0.6 * ny + 0.65 * nz + 0.3) / 1.3);
      }
    }
    const ids = [], col = [];
    for (const k of idx) {
      const c = val(tone, k % S, (k / S) | 0, bl[k], bs[k], bv[k]);
      if (c) { ids.push(k); col.push(c); } else msk[k] = 0;
    }
    commit(ids, col, line === undefined ? 2 : line);
  }
  const path = (p, tone, w, edge) => tube(p, (w || 1) / 2, tone, edge || 0);
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      for (const [a, b] of [[i, -1], [i, 1], [-1, i], [1, i]]) dot(x + a, y + b, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = ox | 0, my = oy | 0;
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }

  const RIDGE = [[12, 84], [34, 72], [58, 54], [80, 32], [88, 38], [95, 54], [112, 68], [144, 80]];
  function tree(x, y, limbs) {
    ell(x + 7, y + 1, 13, 2.6, (X, Y) => ((X + Y) % 2 ? 0.6 : 0), 0);
    // 砂丘の影に沈まないよう、先に白い縁取りを敷く
    for (const [p, w] of limbs) tube(p.map(([a, b]) => [x + a, y + b]), s => w * (1 - s * 0.65) + 2, 1, 0);
    for (const [p, w] of limbs) tube(p.map(([a, b]) => [x + a, y + b]), s => w * (1 - s * 0.65) + 0.6, 0, 0);
  }
  function view() {
    box(12, 12, 133, 133, 8, (x, y) => 0.35 + (y - 12) / 110, 2);
    ell(36, 32, 11, 11, 1, 2);
    ell(36, 32, 15, 15, (x, y) => (Math.hypot(x - 36, y - 32) > 13 && (x + y) % 2 ? 1 : null), 0);
    // 砂丘: 左の日向面と右の影面
    poly(RIDGE.concat([[144, 104], [12, 104]]), (x, y) => ((y * 1 + Math.round(Math.sin(x * 0.09) * 3)) % 7 === 0 ? 0.5 : 0.82), 1);
    poly([[80, 32], [88, 38], [95, 54], [112, 68], [144, 80], [144, 104], [84, 104], [92, 82], [78, 62], [84, 48]],
      (x, y) => ((x + y) % 4 === 0 ? 0.55 : 0.1), 0);
    path(RIDGE, 0, 2);
    poly([[12, 88], [36, 82], [60, 96], [70, 104], [12, 104]], (x, y) => ((x - y + 200) % 4 === 0 ? 0 : 0.55), 1);
    // 白い粘土盤とひび割れ
    box(14, 100, 129, 43, 6, (x, y) => (hash(x, y) < 0.035 ? 0 : 1), 0);
    seg(14, 101, 142, 101, 0, 2);
    const crack = [[[14, 118], [30, 114], [44, 122], [62, 118], [78, 126], [100, 120], [118, 128], [142, 122]],
      [[30, 114], [34, 102]], [[44, 122], [40, 134], [50, 143]], [[62, 118], [68, 102]], [[78, 126], [74, 143]],
      [[100, 120], [104, 108], [96, 102]], [[118, 128], [122, 143]], [[40, 134], [14, 136]], [[118, 128], [106, 136], [74, 134]], [[104, 108], [142, 110]]];
    for (const c of crack) path(c, 0.25, 1);
    tree(44, 128, [[[[0, 0], [-2, -16], [1, -30], [-1, -44]], 5], [[[-1, -20], [-12, -30], [-16, -44]], 2.6], [[[0, -30], [11, -38], [13, -50]], 2.4],
      [[[-1, -40], [-8, -50], [-6, -58]], 1.8], [[[-13, -34], [-22, -36]], 1.3], [[[11, -38], [20, -40]], 1.3]]);
    tree(116, 124, [[[[0, 0], [2, -12], [-1, -24]], 3.8], [[[0, -14], [11, -24], [11, -34]], 2], [[[-1, -24], [-10, -32], [-9, -40]], 1.8], [[[11, -28], [19, -30]], 1]]);
    tree(80, 112, [[[[0, 0], [0, -8], [2, -15]], 2], [[[0, -8], [-7, -14]], 1.2]]);
  }
  function scene(f, t) {
    bake("view", view);
    // 稜線から舞い上がる砂煙
    for (let i = 0; i < 46; i++) {
      const u = ((f / 48 + i / 46) % 1), w = hash(i, 7);
      const x = 82 + u * (36 + w * 20), y = 31 - Math.sin(u * 2.4) * (8 + w * 11) + u * 9 + w * 4;
      const r = (1 - u) * 1.8 + w * 0.8;
      if (u < 0.55) ell(x, y, r + 0.4, r, 1, 1); else dot(x, y, i % 2 ? 2 : 1);
    }
    tube(bez([80, 32], [92, 22 + Math.sin(t * 2) * 3], [104, 22 - Math.sin(t * 2) * 3], [122, 28]), s => 2.6 * (1 - s) + 0.4, 1, 1);
    for (const [x, y] of [[62, 24], [68, 27]]) {
      const w = Math.round(Math.sin(t * 2 + x) * 2);
      path([[x - 4, y - w], [x, y], [x + 4, y - w]], 0, 1.4);
    }
    twinkle(f, 6, 36, 32, 8);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xffffffff : g[i] === 1 ? 0xff000000 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_namib_dead_trees_dune_mono;
},
function(){
const char_neon_tube_bender_mono = (() => {
  // 赤く光るガラス管を曲げるネオン職人　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), best = new Float32Array(N), bs = new Float32Array(N), bv = new Float32Array(N), bl = new Float32Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const DISC = [0, 1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function ink(t, x, y) {
    if (t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // tone: 数値(網点の明るさ) / [暗部, 明部] / 関数(x, y, 光, 長さ位置, 幅位置)。null は描かない
  function val(t, x, y, l, s, v) {
    if (typeof t === "function") t = t(x, y, l, s, v);
    else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 塗った面の外側に黒い輪郭を付けて重ねる
  function commit(idx, col, line) {
    if (line > 0) {
      const r = DISC[line];
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], col = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); col.push(c); msk[i] = 1;
      }
    }
    commit(idx, col, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3), u, v);
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, tone, line) {
    const [a, b, c, d] = bounds(p);
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? val(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), (x - a) / (c - a || 1), (y - b) / (d - b || 1))
      : 0, line);
  }
  // 角丸の四角
  function box(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const dx = Math.max(x + r - X, X - (x + w - 1 - r), 0), dy = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      if (dx * dx + dy * dy > r * r + 0.5) return 0;
      const s = (X - x) / w, v = (Y - y) / h;
      return val(tone, X, Y, clamp(1 - s * 0.45 - v * 0.55), s, v);
    }, line);
  }
  // 太さが変わる曲がった筒。rad は数値か、長さ位置(0..1)の関数
  function tube(p, rad, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const L = len[p.length - 1] || 1, idx = [];
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const ax = x1 - x0, ay = y1 - y0, q = ax * ax + ay * ay || 1;
      const r0 = typeof rad === "function" ? rad(len[i - 1] / L) : rad;
      const r1 = typeof rad === "function" ? rad(len[i] / L) : rad;
      const R = Math.max(r0, r1);
      const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
      const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / q);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        const k = y * S + x, m = d2 / (w * w + 0.3);
        if (!msk[k]) { msk[k] = 1; idx.push(k); } else if (m >= best[k]) continue;
        best[k] = m;
        bs[k] = (len[i - 1] + (len[i] - len[i - 1]) * t) / L;
        bv[k] = (ax * ey - ay * ex >= 0 ? 1 : -1) * Math.sqrt(m);
        const nx = ex / (w || 1), ny = ey / (w || 1), nz = Math.sqrt(Math.max(0, 1 - m));
        bl[k] = clamp((-0.45 * nx - 0.6 * ny + 0.65 * nz + 0.3) / 1.3);
      }
    }
    const ids = [], col = [];
    for (const k of idx) {
      const c = val(tone, k % S, (k / S) | 0, bl[k], bs[k], bv[k]);
      if (c) { ids.push(k); col.push(c); } else msk[k] = 0;
    }
    commit(ids, col, line === undefined ? 2 : line);
  }
  const path = (p, tone, w, edge) => tube(p, (w || 1) / 2, tone, edge || 0);
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      for (const [a, b] of [[i, -1], [i, 1], [-1, i], [1, i]]) dot(x + a, y + b, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, 2);
  }
  // 一度だけ描いて使い回すレイヤー

  function scene(f, t) {
    const lit = (f % 24) < 17 && !(f % 24 > 2 && f % 24 < 5);
    const bob = Math.round(Math.sin(t) * 1.4);
    // 足
    for (const x of [63, 93]) {
      box(x - 8, 122, 17, 14, 3, 0.2, 2);
      box(x - 11, 133, 23, 10, 5, [0, 0.55], 2);
    }
    // 胴と前掛け
    poly([[54, 70 + bob], [102, 70 + bob], [112, 128], [44, 128]], (x, y, l) => ((x % 4 === 0) ? 0.2 : 0.4 + l * 0.5), 2);
    poly([[62, 78 + bob], [94, 78 + bob], [103, 129], [53, 129]], (x, y, l) => 0.7 + l * 0.35, 2);
    box(66, 110, 24, 13, 3, 0.7, 1);
    seg(70, 110, 72, 103, 0, 2);
    // 頭
    const hy = 43 + bob;
    for (const d of [-1, 1]) ell(78 + d * 29, hy + 5, 6, 8, [0.4, 1], 2);
    ell(78, hy, 29, 28, [0.55, 1.15], 2);
    poly([[48, hy + 2], [48, hy - 18], [60, hy - 30], [76, hy - 33], [96, hy - 30], [108, hy - 16], [108, hy + 3], [101, hy - 10], [92, hy - 15], [84, hy - 9], [74, hy - 16], [65, hy - 9], [56, hy - 12]],
      (x, y, l) => ((x * 2 + y) % 6 < 2 ? 0.55 : l * 0.3), 2);
    // 防護めがね
    seg(50, hy - 1, 106, hy - 1, 0, 4);
    for (const x of [66, 90]) {
      ell(x, hy + 2, 11, 9.5, [0.1, 0.9], 2);
      ell(x, hy + 2, 8, 6.5, (X, Y) => ((X + Y) % 3 === 0 ? 0.15 : 0.55), 1);
      seg(x - 5, hy + 1, x - 1, hy - 3, 1, 2);
      if (lit) dot(x + 4, hy + 4, 2);
    }
    path([[72, hy + 17], [76, hy + 19], [80, hy + 19], [84, hy + 17]], 0, 2);
    for (const d of [-1, 1]) for (let i = 0; i < 3; i++) seg(78 + d * (15 + i * 3), hy + 16, 78 + d * (17 + i * 3), hy + 13, 0.3, 1);
    // ネオン管(ハート形に曲げた管)
    const heart = [[30, 93]].concat(bez([52, 93], [62, 91], [78, 104], [78, 102], 6), bez([78, 102], [82, 78], [108, 82], [96, 99], 14),
      bez([96, 99], [90, 108], [82, 112], [78, 118], 8), bez([78, 118], [72, 110], [62, 104], [59, 98], 8),
      bez([59, 98], [50, 80], [76, 78], [78, 102], 14), bez([78, 102], [86, 96], [96, 92], [126, 93], 10));
    const bend = Math.sin(t);
    for (const p of heart) {
      p[0] = 78 + (p[0] - 78) * (1 + bend * 0.07);
      p[1] += bend * (Math.abs(p[0] - 78) / 48) * -4;
    }
    tube(heart, lit ? 4 : 3.4, lit ? (x, y, l, s, v) => (Math.abs(v) < 0.55 ? 1 : 0.55) : (x, y, l, s, v) => (v < -0.4 && v > -0.75 ? 1 : (x + y) % 2 ? 0.55 : 0.15), 2);
    if (lit) {
      for (let i = 0; i < 9; i++) {
        const a = Math.PI * (0.02 + i * 0.12), k = 1 + (f % 4 < 2 ? 1 : 0) * 0.08;
        const c = Math.cos(a), s = Math.sin(a);
        seg(78 + c * 33 * k, 97 + s * 27 * k, 78 + c * 41 * k, 97 + s * 33 * k, 0, 2);
      }
      spark(88, 87, 4);
    }
    // 耐熱手袋
    for (const d of [-1, 1]) {
      const x = 78 + d * (49 + bend * 3.4), hand = -bend * 4;
      tube([[78 + d * 26, 76 + bob], [78 + d * 44, 80 + bob + hand / 2], [x, 90 + hand]], 8, [0.25, 0.9], 2);
      tube([[x + d * 2, 83 + hand], [x, 93 + hand]], 9, (X, Y, l) => ((X + Y) % 5 === 0 ? 0.1 : 0.35 + l * 0.6), 2);
      ell(x - d * 3, 94 + hand, 10, 10, (X, Y, l) => ((X + Y) % 5 === 0 ? 0.1 : 0.35 + l * 0.6), 2);
      ell(x - d * 7, 89 + hand, 7, 4.5, [0.4, 1], 2, d * 0.5);
      for (let i = 0; i < 2; i++) seg(x - d * (4 + i * 4), 97 + hand, x - d * (4 + i * 4), 102 + hand, 0, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xffffffff : g[i] === 1 ? 0xff000000 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_neon_tube_bender_mono;
},
function(){
const luthier_soundpost_setter_mono = (() => {
  // バイオリンの魂柱を立てるS字細棒　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), best = new Float32Array(N), bs = new Float32Array(N), bv = new Float32Array(N), bl = new Float32Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const DISC = [0, 1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function ink(t, x, y) {
    if (t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // tone: 数値(網点の明るさ) / [暗部, 明部] / 関数(x, y, 光, 長さ位置, 幅位置)。null は描かない
  function val(t, x, y, l, s, v) {
    if (typeof t === "function") t = t(x, y, l, s, v);
    else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 塗った面の外側に黒い輪郭を付けて重ねる
  function commit(idx, col, line) {
    if (line > 0) {
      const r = DISC[line];
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], col = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); col.push(c); msk[i] = 1;
      }
    }
    commit(idx, col, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3), u, v);
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, tone, line) {
    const [a, b, c, d] = bounds(p);
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? val(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), (x - a) / (c - a || 1), (y - b) / (d - b || 1))
      : 0, line);
  }
  // 角丸の四角
  // 太さが変わる曲がった筒。rad は数値か、長さ位置(0..1)の関数
  function tube(p, rad, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const L = len[p.length - 1] || 1, idx = [];
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const ax = x1 - x0, ay = y1 - y0, q = ax * ax + ay * ay || 1;
      const r0 = typeof rad === "function" ? rad(len[i - 1] / L) : rad;
      const r1 = typeof rad === "function" ? rad(len[i] / L) : rad;
      const R = Math.max(r0, r1);
      const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
      const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / q);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        const k = y * S + x, m = d2 / (w * w + 0.3);
        if (!msk[k]) { msk[k] = 1; idx.push(k); } else if (m >= best[k]) continue;
        best[k] = m;
        bs[k] = (len[i - 1] + (len[i] - len[i - 1]) * t) / L;
        bv[k] = (ax * ey - ay * ex >= 0 ? 1 : -1) * Math.sqrt(m);
        const nx = ex / (w || 1), ny = ey / (w || 1), nz = Math.sqrt(Math.max(0, 1 - m));
        bl[k] = clamp((-0.45 * nx - 0.6 * ny + 0.65 * nz + 0.3) / 1.3);
      }
    }
    const ids = [], col = [];
    for (const k of idx) {
      const c = val(tone, k % S, (k / S) | 0, bl[k], bs[k], bv[k]);
      if (c) { ids.push(k); col.push(c); } else msk[k] = 0;
    }
    commit(ids, col, line === undefined ? 2 : line);
  }
  const path = (p, tone, w, edge) => tube(p, (w || 1) / 2, tone, edge || 0);
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      for (const [a, b] of [[i, -1], [i, 1], [-1, i], [1, i]]) dot(x + a, y + b, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = ox | 0, my = oy | 0;
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }

  function brass(x, y, l, s, v) {
    if (v < -0.3 && v > -0.68) return 1;
    if (v > 0.55) return 0.1;
    return 0.3 + l * 0.5;
  }
  function spruce() {
    // 魂柱を立てる表板の小片
    poly([[76, 122], [128, 112], [143, 122], [92, 136]], (x, y, l) => (Math.round(y + x * 0.2) % 4 === 0 ? 0.35 : 0.85), 2);
    poly([[76, 122], [92, 136], [92, 143], [76, 129]], 0.25, 2);
    poly([[92, 136], [143, 122], [143, 129], [92, 143]], (x) => (x % 4 === 0 ? 0 : 0.5), 2);
  }
  function scene(f, t) {
    bake("spruce", spruce);
    const sway = Math.sin(t) * 0.07, tap = Math.max(0, Math.sin(t * 2)) * 2;
    const R = ([x, y]) => {
      const dx = x - 70, dy = y - 76, c = Math.cos(sway), s = Math.sin(sway);
      return [70 + dx * c - dy * s, 76 + dx * s + dy * c];
    };
    // 魂柱
    const lean = Math.sin(t) * 2.4;
    tube([[110 + lean, 62 + tap], [110, 122]], 8, (x, y, l, s, v) => {
      if (Math.abs(v - 0.15) < 0.09 || Math.abs(v + 0.45) < 0.07) return 0.2;
      return 0.45 + l * 0.65;
    }, 2);
    ell(110 + lean, 60 + tap, 8, 4, [0.6, 1], 2);
    ell(110 + lean, 60 + tap, 4, 2, 0.35, 1);
    // S字の真鍮棒と両端の工具
    const rod = bez([104, 36], [72, -2], [14, 30], [62, 66], 22).concat(bez([62, 66], [112, 104], [72, 152], [34, 120], 22).slice(1)).map(R);
    tube(rod, 4.6, brass, 2);
    const tip = [R([99, 30]), R([124, 57]), R([105, 43])];
    poly(tip, (x, y, l) => 0.3 + l * 0.7, 2);
    seg(...R([103, 35]), ...R([118, 51]), 1, 1);
    const hook = bez([35, 121], [18, 104], [10, 134], [30, 134], 14).concat(bez([30, 134], [40, 134], [44, 128], [40, 122], 8).slice(1)).map(R);
    tube(hook, s => 4.2 - s * 2.4, brass, 2);
    for (const [a, b, w] of [[[95, 28], [101, 33], 6.5], [[37, 121], [43, 127], 6.5], [[58, 62], [68, 70], 7]]) {
      tube([R(a), R(b)], w, (x, y, l) => ((x + y) % 3 === 0 ? 0 : 0.4 + l * 0.6), 2);
    }
    twinkle(f, 4, ...R([46, 24]), 6);
    twinkle(f, 22, ...R([82, 102]), 5);
    twinkle(f, 36, 122, 118, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xffffffff : g[i] === 1 ? 0xff000000 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return luthier_soundpost_setter_mono;
},
function(){
const octopus_chromatophore_skin_mono = (() => {
  // 色が波打つタコの変色皮膚断面　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), best = new Float32Array(N), bs = new Float32Array(N), bv = new Float32Array(N), bl = new Float32Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const DISC = [0, 1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function ink(t, x, y) {
    if (t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // tone: 数値(網点の明るさ) / [暗部, 明部] / 関数(x, y, 光, 長さ位置, 幅位置)。null は描かない
  function val(t, x, y, l, s, v) {
    if (typeof t === "function") t = t(x, y, l, s, v);
    else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 塗った面の外側に黒い輪郭を付けて重ねる
  function commit(idx, col, line) {
    if (line > 0) {
      const r = DISC[line];
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], col = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); col.push(c); msk[i] = 1;
      }
    }
    commit(idx, col, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3), u, v);
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, tone, line) {
    const [a, b, c, d] = bounds(p);
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? val(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), (x - a) / (c - a || 1), (y - b) / (d - b || 1))
      : 0, line);
  }
  // 角丸の四角
  // 太さが変わる曲がった筒。rad は数値か、長さ位置(0..1)の関数
  function tube(p, rad, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const L = len[p.length - 1] || 1, idx = [];
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const ax = x1 - x0, ay = y1 - y0, q = ax * ax + ay * ay || 1;
      const r0 = typeof rad === "function" ? rad(len[i - 1] / L) : rad;
      const r1 = typeof rad === "function" ? rad(len[i] / L) : rad;
      const R = Math.max(r0, r1);
      const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
      const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / q);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        const k = y * S + x, m = d2 / (w * w + 0.3);
        if (!msk[k]) { msk[k] = 1; idx.push(k); } else if (m >= best[k]) continue;
        best[k] = m;
        bs[k] = (len[i - 1] + (len[i] - len[i - 1]) * t) / L;
        bv[k] = (ax * ey - ay * ex >= 0 ? 1 : -1) * Math.sqrt(m);
        const nx = ex / (w || 1), ny = ey / (w || 1), nz = Math.sqrt(Math.max(0, 1 - m));
        bl[k] = clamp((-0.45 * nx - 0.6 * ny + 0.65 * nz + 0.3) / 1.3);
      }
    }
    const ids = [], col = [];
    for (const k of idx) {
      const c = val(tone, k % S, (k / S) | 0, bl[k], bs[k], bv[k]);
      if (c) { ids.push(k); col.push(c); } else msk[k] = 0;
    }
    commit(ids, col, line === undefined ? 2 : line);
  }
  const path = (p, tone, w, edge) => tube(p, (w || 1) / 2, tone, edge || 0);
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      for (const [a, b] of [[i, -1], [i, 1], [-1, i], [1, i]]) dot(x + a, y + b, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = ox | 0, my = oy | 0;
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }

  const TOP = [[18, 55], [26, 37], [48, 26], [80, 22], [112, 27], [133, 40], [141, 60], [136, 82], [118, 95], [88, 101], [54, 99], [29, 90], [17, 74]];
  function block() {
    // 切り口の断面(層)
    const side = TOP.slice(6).concat([[18, 55], [16, 92], [30, 112], [56, 124], [88, 127], [118, 119], [137, 104], [143, 80], [141, 60]]);
    poly([[17, 70], [29, 90], [54, 99], [88, 101], [118, 95], [136, 82], [141, 60], [142, 86], [134, 108], [116, 121], [88, 128], [56, 126], [30, 114], [17, 94]], (x, y) => {
      const d = y - (99 - Math.pow((x - 80) / 62, 2) * 26);
      if (d < 6) return (x + y) % 2 ? 1 : 0.6;
      if (d < 8) return 0;
      if (d < 18) return hash(x >> 1, y >> 1) < 0.22 ? 1 : 0.2;
      if (d < 20) return 0.9;
      return (x + y * 2) % 7 < 3 ? 0.1 : 0.45;
    }, 2);
    poly(TOP, (x, y) => (hash(x, y) < 0.14 ? 0 : 0.92), 2);
    // 手前の吸盤
    for (const [x, y, r] of [[36, 119, 8], [56, 128, 9], [80, 132, 10], [105, 129, 9], [125, 117, 8]]) {
      ell(x, y, r, r * 0.8, [0.45, 1.1], 2);
      ell(x, y + 1, r * 0.5, r * 0.36, 0.15, 1);
    }
  }
  function scene(f, t) {
    bake("block", block);
    let row = 0;
    for (let y = 33; y <= 93; y += 10.5, row++) {
      for (let x = 24 + (row % 2) * 6; x <= 136; x += 12.4) {
        if (!inside(TOP, x, y - 5) || !inside(TOP, x, y + 5) || !inside(TOP, x - 5, y) || !inside(TOP, x + 5, y)) continue;
        const d = Math.hypot(x - 46, (y - 54) * 1.3);
        const w = 0.5 + 0.5 * Math.sin(d * 0.12 - t);
        const j = hash(x | 0, y | 0);
        const r = 1.6 + w * 4.4 + j * 0.8;
        // 広がると濃い黒、縮むと淡い輪郭の粒
        ell(x + j * 2 - 1, y, r, r * 0.88, w > 0.62 ? [0, 0.3] : w > 0.3 ? (X, Y) => ((X + Y) % 2 ? 1 : 0) : (X, Y) => (X % 2 || Y % 2 ? 1 : 0), 1);
        if (w > 0.62) { dot(x - 2, y - 2, 2); dot(x - 1, y - 2, 2); }
      }
    }
    path(bez([26, 54], [30, 36], [56, 27], [92, 28], 20), 1, 3, 1);
    twinkle(f, 8, 112, 40, 5);
    twinkle(f, 32, 40, 80, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xffffffff : g[i] === 1 ? 0xff000000 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return octopus_chromatophore_skin_mono;
},
function(){
const cast_iron_chrysanthemum_trivet_mono = (() => {
  // 透かし菊模様の黒い南部鉄製ポット敷き　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), best = new Float32Array(N), bs = new Float32Array(N), bv = new Float32Array(N), bl = new Float32Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const DISC = [0, 1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function ink(t, x, y) {
    if (t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // tone: 数値(網点の明るさ) / [暗部, 明部] / 関数(x, y, 光, 長さ位置, 幅位置)。null は描かない
  function val(t, x, y, l, s, v) {
    if (typeof t === "function") t = t(x, y, l, s, v);
    else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 塗った面の外側に黒い輪郭を付けて重ねる
  function commit(idx, col, line) {
    if (line > 0) {
      const r = DISC[line];
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], col = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); col.push(c); msk[i] = 1;
      }
    }
    commit(idx, col, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3), u, v);
    }, line);
  }
  // 角丸の四角
  // 太さが変わる曲がった筒。rad は数値か、長さ位置(0..1)の関数
  function tube(p, rad, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const L = len[p.length - 1] || 1, idx = [];
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const ax = x1 - x0, ay = y1 - y0, q = ax * ax + ay * ay || 1;
      const r0 = typeof rad === "function" ? rad(len[i - 1] / L) : rad;
      const r1 = typeof rad === "function" ? rad(len[i] / L) : rad;
      const R = Math.max(r0, r1);
      const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
      const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / q);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        const k = y * S + x, m = d2 / (w * w + 0.3);
        if (!msk[k]) { msk[k] = 1; idx.push(k); } else if (m >= best[k]) continue;
        best[k] = m;
        bs[k] = (len[i - 1] + (len[i] - len[i - 1]) * t) / L;
        bv[k] = (ax * ey - ay * ex >= 0 ? 1 : -1) * Math.sqrt(m);
        const nx = ex / (w || 1), ny = ey / (w || 1), nz = Math.sqrt(Math.max(0, 1 - m));
        bl[k] = clamp((-0.45 * nx - 0.6 * ny + 0.65 * nz + 0.3) / 1.3);
      }
    }
    const ids = [], col = [];
    for (const k of idx) {
      const c = val(tone, k % S, (k / S) | 0, bl[k], bs[k], bv[k]);
      if (c) { ids.push(k); col.push(c); } else msk[k] = 0;
    }
    commit(ids, col, line === undefined ? 2 : line);
  }
  const path = (p, tone, w, edge) => tube(p, (w || 1) / 2, tone, edge || 0);
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const o = [];
    for (let i = 0; i <= (n || 16); i++) {
      const a = a0 + (a1 - a0) * i / (n || 16);
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      for (const [a, b] of [[i, -1], [i, 1], [-1, i], [1, i]]) dot(x + a, y + b, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, 2);
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = ox | 0, my = oy | 0;
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }

  const CX = 78, CY = 72, K = 0.88;
  const at = (a, r, dy) => [CX + Math.cos(a) * r, CY + Math.sin(a) * r * K + (dy || 0)];
  function trivet() {
    // 鉄肌: 黒地に点の凹凸。光の向きだけ銀灰色に明るむ
    const iron = base => (x, y, l) => base + l * 0.22 + (hash(x, y) - 0.5) * 0.28;
    const ring = (r, dy, n) => { const p = []; for (let i = 0; i <= (n || 48); i++) p.push(at(i * TAU / (n || 48), r, dy)); return p; };
    // 三本脚
    for (const a of [Math.PI / 2, Math.PI * 7 / 6, Math.PI * 11 / 6]) {
      const [x, y] = at(a, 58);
      tube([[x, y], [x + Math.cos(a) * 4, y + 16]], s => 8 - s * 2.5, iron(0.08), 2);
    }
    // 厚み
    tube(ring(56, 8), 7, (x, y) => (x % 3 === 0 ? 0.35 : 0.08), 2);
    tube(ring(56, 0), 7.5, iron(0.14), 2);
    // 外側の花びら(透かし) 12枚。銀の稜線で一枚ずつ分ける
    const petal = loop => {
      const p = [];
      for (let i = 1; i + 2 < loop.length; i += 1) p.push(...bez(loop[i - 1], loop[i], loop[i], loop[i + 1], 6));
      tube([loop[0], ...loop, loop[0]], 3.2, iron(0.1), 2);
      path(loop, (x, y) => ((x + y) % 4 === 0 ? 0 : 1), 1.4);
    };
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12;
      petal([at(a - 0.05, 22), at(a - 0.2, 36), at(a - 0.19, 47), at(a, 54), at(a + 0.19, 47), at(a + 0.2, 36), at(a + 0.05, 22)]);
    }
    // 内側の花芯
    ell(CX, CY, 21, 21 * K, iron(0.12), 2);
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + TAU / 16;
      const [x, y] = at(a, 14);
      ell(x, y, 7, 4.4, [0.2, 0.85], 2, Math.atan2(Math.sin(a) * K, Math.cos(a)));
      dot(x - 1, y - 1, 2); dot(x, y - 1, 2);
    }
    ell(CX, CY, 7, 6.2, [0.2, 1.1], 2);
    // 縁の打ち出し粒
    path(ring(52, 0, 64), 1, 1.2);
    for (let i = 0; i < 24; i++) {
      const [x, y] = at(i * TAU / 24, 58);
      ell(x, y, 2.6, 2.4, [0.15, 1], 1);
    }
  }
  let lit = null;
  function scene(f, t) {
    const light = t - Math.PI * 0.75;
    bake("trivet", trivet);
    // 光の向いた側の黒い鉄肌だけ銀灰色の網点が巡る
    if (!lit) {
      lit = [];
      for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i] !== 1 || g[i - 1] === 0 || g[i + 1] === 0 || g[i - S] === 0 || g[i + S] === 0) continue;
        if (hash(x + 9, y) < 0.8) lit.push([i, Math.atan2((y - CY) / K, x - CX), BM[(y & 3) * 4 + (x & 3)]]);
      }
    }
    for (const [i, a, th] of lit) if (Math.pow(Math.max(0, Math.cos(a - light)), 6) * 7 > th + 0.5) g[i] = 2;
    path(arc(CX, CY, 61, 61 * K, light - 0.45, light + 0.45, 16), 1, 2.4, 1);
    path(arc(CX, CY, 51, 51 * K, light + Math.PI - 0.3, light + Math.PI + 0.3, 10), 1, 1.6, 0);
    const [sx, sy] = at(light, 57);
    spark(sx, sy, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xffffffff : g[i] === 1 ? 0xff000000 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cast_iron_chrysanthemum_trivet_mono;
},
function(){
const fx_jade_bamboo_mist_mono = (() => {
  // 翡翠の朝霧と露玉が渦巻く清涼結界　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), best = new Float32Array(N), bs = new Float32Array(N), bv = new Float32Array(N), bl = new Float32Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const DISC = [0, 1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function ink(t, x, y) {
    if (t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // tone: 数値(網点の明るさ) / [暗部, 明部] / 関数(x, y, 光, 長さ位置, 幅位置)。null は描かない
  function val(t, x, y, l, s, v) {
    if (typeof t === "function") t = t(x, y, l, s, v);
    else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 塗った面の外側に黒い輪郭を付けて重ねる
  function commit(idx, col, line) {
    if (line > 0) {
      const r = DISC[line];
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], col = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); col.push(c); msk[i] = 1;
      }
    }
    commit(idx, col, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3), u, v);
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, tone, line) {
    const [a, b, c, d] = bounds(p);
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? val(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), (x - a) / (c - a || 1), (y - b) / (d - b || 1))
      : 0, line);
  }
  // 角丸の四角
  // 太さが変わる曲がった筒。rad は数値か、長さ位置(0..1)の関数
  function tube(p, rad, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const L = len[p.length - 1] || 1, idx = [];
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const ax = x1 - x0, ay = y1 - y0, q = ax * ax + ay * ay || 1;
      const r0 = typeof rad === "function" ? rad(len[i - 1] / L) : rad;
      const r1 = typeof rad === "function" ? rad(len[i] / L) : rad;
      const R = Math.max(r0, r1);
      const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
      const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / q);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        const k = y * S + x, m = d2 / (w * w + 0.3);
        if (!msk[k]) { msk[k] = 1; idx.push(k); } else if (m >= best[k]) continue;
        best[k] = m;
        bs[k] = (len[i - 1] + (len[i] - len[i - 1]) * t) / L;
        bv[k] = (ax * ey - ay * ex >= 0 ? 1 : -1) * Math.sqrt(m);
        const nx = ex / (w || 1), ny = ey / (w || 1), nz = Math.sqrt(Math.max(0, 1 - m));
        bl[k] = clamp((-0.45 * nx - 0.6 * ny + 0.65 * nz + 0.3) / 1.3);
      }
    }
    const ids = [], col = [];
    for (const k of idx) {
      const c = val(tone, k % S, (k / S) | 0, bl[k], bs[k], bv[k]);
      if (c) { ids.push(k); col.push(c); } else msk[k] = 0;
    }
    commit(ids, col, line === undefined ? 2 : line);
  }
  const path = (p, tone, w, edge) => tube(p, (w || 1) / 2, tone, edge || 0);
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const o = [];
    for (let i = 0; i <= (n || 16); i++) {
      const a = a0 + (a1 - a0) * i / (n || 16);
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      for (const [a, b] of [[i, -1], [i, 1], [-1, i], [1, i]]) dot(x + a, y + b, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 一度だけ描いて使い回すレイヤー

  function drop(x, y, r) {
    poly([[x, y - r * 2.1], [x + r * 0.82, y - r * 0.55], [x - r * 0.82, y - r * 0.55]], [0.8, 1.1], 2);
    ell(x, y, r, r, (X, Y, l, u, v) => (u * u + v * v < 0.45 && u + v > 0.1 ? (X + Y) % 2 : 0.55 + l * 0.6), 2);
    ell(x - r * 0.1, y - r * 0.9, r * 0.55, r * 0.8, 1, 0);
    dot(x - r * 0.35, y - r * 0.2, 1);
  }
  function scene(f, t) {
    // 3本の霧の帯が渦を巻く(1周期で3分の1回転)
    for (let k = 0; k < 3; k++) {
      const p = [];
      for (let i = 0; i <= 28; i++) {
        const q = i / 28, a = k * TAU / 3 + t / 3 + q * 4.1, r = 14 + q * 47;
        p.push([78 + Math.cos(a) * r, 80 + Math.sin(a) * r * 0.95]);
      }
      tube(p, s => 2 + 9 * Math.sin(Math.PI * Math.min(1, s * 0.86 + 0.08)), (x, y, l, s, v) => {
        const wave = Math.sin(s * 30 - t * 3 + v * 2);
        if (v < -0.55) return 1;
        if (Math.abs(v - 0.1) < 0.13 && wave > -0.3) return 1;
        return v > 0.55 ? 0.12 : 0.5 - s * 0.15 + wave * 0.14;
      }, 2);
    }
    // 中心の露の宝珠
    const pulse = Math.sin(t * 2);
    ell(78, 80, 16 + pulse, 16 + pulse, [0.1, 1.15], 2);
    path(arc(78, 80, 11, 11, Math.PI * 0.95, Math.PI * 1.5, 10), 1, 3, 1);
    path(arc(78, 80, 12, 12, Math.PI * 0.1, Math.PI * 0.42, 8), 1, 1.6, 0);
    // 弾み上がる露玉
    for (let i = 0; i < 6; i++) {
      const u = ((f / 48 + i / 6) % 1);
      const x = 78 + Math.cos(i * 2.4) * (26 + u * 22) + Math.sin(t * 2 + i) * 3;
      const y = 104 - u * 76 - Math.abs(Math.sin(u * Math.PI * 2)) * 10;
      const r = u < 0.15 ? 2 + u * 24 : u > 0.82 ? (1 - u) * 31 : 5.6;
      if (r > 2) drop(x, Math.max(y, 26), r);
    }
    for (let i = 0; i < 16; i++) {
      const a = i * 2.39 + t / 2, r = 38 + (i * 13) % 28;
      const x = 78 + Math.cos(a) * r, y = 80 + Math.sin(a) * r * 0.95;
      if ((f + i * 5) % 24 < 14) { dot(x, y, 1); dot(x + 1, y, 1); dot(x, y + 1, 1); dot(x + 1, y + 1, 1); }
    }
    twinkle(f, 5, 38, 38, 6);
    twinkle(f, 29, 124, 108, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xffffffff : g[i] === 1 ? 0xff000000 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_jade_bamboo_mist_mono;
},
function(){
const velodrome_last_lap_bell_mono = (() => {
  // 最終周回を告げる自転車競技場の鐘　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), best = new Float32Array(N), bs = new Float32Array(N), bv = new Float32Array(N), bl = new Float32Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const DISC = [0, 1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function ink(t, x, y) {
    if (t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // tone: 数値(網点の明るさ) / [暗部, 明部] / 関数(x, y, 光, 長さ位置, 幅位置)。null は描かない
  function val(t, x, y, l, s, v) {
    if (typeof t === "function") t = t(x, y, l, s, v);
    else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 塗った面の外側に黒い輪郭を付けて重ねる
  function commit(idx, col, line) {
    if (line > 0) {
      const r = DISC[line];
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], col = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); col.push(c); msk[i] = 1;
      }
    }
    commit(idx, col, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3), u, v);
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, tone, line) {
    const [a, b, c, d] = bounds(p);
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? val(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), (x - a) / (c - a || 1), (y - b) / (d - b || 1))
      : 0, line);
  }
  // 角丸の四角
  function box(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const dx = Math.max(x + r - X, X - (x + w - 1 - r), 0), dy = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      if (dx * dx + dy * dy > r * r + 0.5) return 0;
      const s = (X - x) / w, v = (Y - y) / h;
      return val(tone, X, Y, clamp(1 - s * 0.45 - v * 0.55), s, v);
    }, line);
  }
  // 太さが変わる曲がった筒。rad は数値か、長さ位置(0..1)の関数
  function tube(p, rad, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const L = len[p.length - 1] || 1, idx = [];
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const ax = x1 - x0, ay = y1 - y0, q = ax * ax + ay * ay || 1;
      const r0 = typeof rad === "function" ? rad(len[i - 1] / L) : rad;
      const r1 = typeof rad === "function" ? rad(len[i] / L) : rad;
      const R = Math.max(r0, r1);
      const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
      const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / q);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        const k = y * S + x, m = d2 / (w * w + 0.3);
        if (!msk[k]) { msk[k] = 1; idx.push(k); } else if (m >= best[k]) continue;
        best[k] = m;
        bs[k] = (len[i - 1] + (len[i] - len[i - 1]) * t) / L;
        bv[k] = (ax * ey - ay * ex >= 0 ? 1 : -1) * Math.sqrt(m);
        const nx = ex / (w || 1), ny = ey / (w || 1), nz = Math.sqrt(Math.max(0, 1 - m));
        bl[k] = clamp((-0.45 * nx - 0.6 * ny + 0.65 * nz + 0.3) / 1.3);
      }
    }
    const ids = [], col = [];
    for (const k of idx) {
      const c = val(tone, k % S, (k / S) | 0, bl[k], bs[k], bv[k]);
      if (c) { ids.push(k); col.push(c); } else msk[k] = 0;
    }
    commit(ids, col, line === undefined ? 2 : line);
  }
  const path = (p, tone, w, edge) => tube(p, (w || 1) / 2, tone, edge || 0);
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const o = [];
    for (let i = 0; i <= (n || 16); i++) {
      const a = a0 + (a1 - a0) * i / (n || 16);
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      for (const [a, b] of [[i, -1], [i, 1], [-1, i], [1, i]]) dot(x + a, y + b, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = ox | 0, my = oy | 0;
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }

  function brass(x, y, l, u) {
    if (u > 0.24 && u < 0.34) return 1;
    if (u > 0.4 && u < 0.43) return 1;
    if (u > 0.7 && u < 0.76) return 0.12;
    if (u > 0.86) return 0.5;
    return 0.72 - u * 0.5 + l * 0.15;
  }
  function stand() {
    box(20, 130, 98, 13, 5, (x, y, l) => (y < 134 ? 1 : x % 13 < 2 ? 0 : 0.25 + l * 0.6), 2);
    box(42, 120, 56, 12, 4, [0.4, 1.1], 2);
    tube([[29, 132], [27, 42]].concat(bez([27, 42], [27, 14], [46, 14], [70, 16], 14)), 5, (X, Y, l, s, v) => (v > 0.35 ? 0.15 : v < -0.45 ? 0.55 : 1.05), 2);
    ell(27, 122, 8, 6, [0.2, 1], 2);
    ell(70, 17, 8, 7, [0.2, 1], 2);
  }
  function scene(f, t) {
    bake("stand", stand);
    // 打撃: 12コマごとに2打
    const hit = f % 12, ringing = Math.max(0, 1 - hit / 12);
    const swing = Math.round(Math.sin(hit * 1.6) * ringing * 3);
    const X = x => 70 + x, lean = y => swing * (y - 30) / 70;
    const profile = [[-8, 30], [-22, 36], [-28, 52], [-30, 72], [-34, 88], [-42, 99], [-43, 107]];
    const bell = profile.map(([x, y]) => [X(x) + lean(y), y]).concat(profile.slice().reverse().map(([x, y]) => [X(-x) + lean(y), y]));
    ell(70 + lean(112), 110, 6.5, 7, [0.05, 0.85], 2);
    box(66, 24, 9, 12, 2, [0.3, 1], 2);
    poly(bell, brass, 2);
    ell(70 + lean(107), 107, 43, 5, (x, y, l, u, v) => (v < 0 ? 1 : 0.3), 2);
    path([[X(-27) + lean(52), 52], [X(27) + lean(52), 52]], 0, 1.4);
    path([[X(-34) + lean(90), 90], [X(34) + lean(90), 90]], 0, 2);
    path([[X(-35) + lean(93), 93], [X(35) + lean(93), 93]], 1, 1);
    // 赤い握りの打撃レバー
    const back = hit < 2 ? 0 : hit < 9 ? Math.sin((hit - 2) / 10 * Math.PI) : 0.5 * (12 - hit) / 4;
    const hx = 108 + back * 14 + swing, hy = 78;
    const px = 124, py = 112;
    tube([[px, py], [hx + 7, hy + 6]], 3.4, [0.3, 1.1], 2);
    ell(hx + 4, hy, 9, 9, [0, 0.9], 2);
    tube([[px + 1, py + 2], [px + 17, py + 20]], 6, (x, y, l, s) => (s * 20 % 4 < 1.2 ? 0 : (x + y) % 2 ? 0.55 : 0.15 + l * 0.5), 2);
    ell(px, py, 5, 5, [0.1, 1], 2); dot(px, py, 1);
    box(104, 112, 16, 10, 3, [0.1, 0.8], 1);
    // 音の波紋
    if (hit < 10) {
      const r = 45 + hit * 1.6;
      for (const [a0, h] of [[Math.PI + 0.12, 0.3], [-0.28, 0.32]]) {
        path(arc(70, 70, r, r, a0 - h, a0 + h, 12), hit < 6 ? 0 : (x, y) => ((x + y) % 3 ? 0 : 1), hit < 4 ? 3 : 2);
        if (hit > 3) path(arc(70, 70, r - 9, r - 9, a0 - h * 0.6, a0 + h * 0.6, 8), 0, 1.4);
      }
    }
    if (hit < 4) spark(103 + swing, 77, 8 - hit);
    twinkle(f, 7, 55, 45, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xffffffff : g[i] === 1 ? 0xff000000 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return velodrome_last_lap_bell_mono;
},
function(){
const korean_gat_horsehair_hat_mono = (() => {
  // 馬毛で透ける黒い広つばの伝統帽ガッ　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), best = new Float32Array(N), bs = new Float32Array(N), bv = new Float32Array(N), bl = new Float32Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const DISC = [0, 1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function ink(t, x, y) {
    if (t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // tone: 数値(網点の明るさ) / [暗部, 明部] / 関数(x, y, 光, 長さ位置, 幅位置)。null は描かない
  function val(t, x, y, l, s, v) {
    if (typeof t === "function") t = t(x, y, l, s, v);
    else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 塗った面の外側に黒い輪郭を付けて重ねる
  function commit(idx, col, line) {
    if (line > 0) {
      const r = DISC[line];
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], col = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); col.push(c); msk[i] = 1;
      }
    }
    commit(idx, col, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3), u, v);
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, tone, line) {
    const [a, b, c, d] = bounds(p);
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? val(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), (x - a) / (c - a || 1), (y - b) / (d - b || 1))
      : 0, line);
  }
  // 角丸の四角
  // 太さが変わる曲がった筒。rad は数値か、長さ位置(0..1)の関数
  function tube(p, rad, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const L = len[p.length - 1] || 1, idx = [];
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const ax = x1 - x0, ay = y1 - y0, q = ax * ax + ay * ay || 1;
      const r0 = typeof rad === "function" ? rad(len[i - 1] / L) : rad;
      const r1 = typeof rad === "function" ? rad(len[i] / L) : rad;
      const R = Math.max(r0, r1);
      const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
      const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / q);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        const k = y * S + x, m = d2 / (w * w + 0.3);
        if (!msk[k]) { msk[k] = 1; idx.push(k); } else if (m >= best[k]) continue;
        best[k] = m;
        bs[k] = (len[i - 1] + (len[i] - len[i - 1]) * t) / L;
        bv[k] = (ax * ey - ay * ex >= 0 ? 1 : -1) * Math.sqrt(m);
        const nx = ex / (w || 1), ny = ey / (w || 1), nz = Math.sqrt(Math.max(0, 1 - m));
        bl[k] = clamp((-0.45 * nx - 0.6 * ny + 0.65 * nz + 0.3) / 1.3);
      }
    }
    const ids = [], col = [];
    for (const k of idx) {
      const c = val(tone, k % S, (k / S) | 0, bl[k], bs[k], bv[k]);
      if (c) { ids.push(k); col.push(c); } else msk[k] = 0;
    }
    commit(ids, col, line === undefined ? 2 : line);
  }
  const path = (p, tone, w, edge) => tube(p, (w || 1) / 2, tone, edge || 0);
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const o = [];
    for (let i = 0; i <= (n || 16); i++) {
      const a = a0 + (a1 - a0) * i / (n || 16);
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      for (const [a, b] of [[i, -1], [i, 1], [-1, i], [1, i]]) dot(x + a, y + b, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 一度だけ描いて使い回すレイヤー

  function scene(f, t) {
    const tilt = Math.sin(t) * 3, sway = Math.sin(t - 0.9) * 5;
    const by = x => 82 + tilt * (x - 78) / 64;
    // 顎紐の赤玉(奥から手前へ垂れる輪)
    const strap = [...bez([50, 86], [34 + sway, 156], [122 + sway, 156], [106, 86], 40)];
    path(strap, 0, 1.6);
    for (let i = 3; i <= 37; i += 2) {
      const [x, y] = strap[i];
      const r = i === 19 || i === 21 ? 6 : 4.6;
      if (y < 92) continue;
      ell(x, y, r, r, (X, Y, l) => ((X + Y) % 2 && l < 0.7 ? 0 : l * 0.95), 2);
      dot(x - 2, y - 2, 2); dot(x - 1, y - 2, 2);
    }
    // つば: 透ける網目(隙間は透明のまま)
    const rim = [];
    for (let i = 0; i <= 56; i++) {
      const a = i * TAU / 56, x = 78 + Math.cos(a) * 65;
      rim.push([x, by(x) + Math.sin(a) * 21]);
    }
    area(12, 55, 144, 110, (x, y) => {
      const u = (x - 78) / 65, v = (y - by(x)) / 21, d = u * u + v * v;
      if (d > 1) return 0;
      if (d > 0.83) return (x + y) % 2 ? 1 : 2;
      const a = (x + Math.round(v * 3)) % 4 === 0, b = (y - Math.round(u * u * 5) + 100) % 3 === 0;
      return a || b ? 1 : (u + v < -0.5 ? 2 : (x + y) % 2 ? 2 : 1);
    }, 2);
    path(rim, 0, 2.4);
    path(arc(78, 82, 60, 18, Math.PI * 1.02, Math.PI * 1.3, 14), 1, 1.4, 1);
    // 円筒の冠
    const top = 18, lean = tilt * 0.7;
    ell(78, 82, 31, 10, 0, 1);
    poly([[50 + lean, top + 4], [106 + lean, top + 4], [110, 82], [103, 89], [78, 92], [53, 89], [46, 82]], (x, y) => {
      const s = (x - 46) / 64;
      const lit = s > 0.14 && s < 0.34;
      if ((x + (y >> 4)) % 4 === 0) return lit ? 0.35 : 0;
      if (y % 4 === 0) return lit ? 0.5 : 0.08;
      return lit ? 0.92 : s > 0.72 ? 0.12 : 0.45;
    }, 2);
    ell(78 + lean, top + 4, 28, 8, (x, y) => ((x + y) % 4 === 0 || (x - y + 160) % 4 === 0 ? 0 : 0.65), 2);
    path(arc(78, 76, 31, 10, 0.08, Math.PI - 0.08, 20), 0, 5);
    path(arc(78, 74, 31, 10, 0.2, Math.PI - 0.2, 20), 1, 1);
    for (const x of [50, 106]) { ell(x, by(x) + 3, 4.5, 4.5, [0.2, 1], 2); dot(x, by(x) + 3, 1); }
    twinkle(f, 10, 62, 36, 5);
    twinkle(f, 32, 126, 80, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xffffffff : g[i] === 1 ? 0xff000000 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return korean_gat_horsehair_hat_mono;
},
function(){
const spanish_tinto_verano_mono = (() => {
  // 赤ワインとレモン炭酸の爽やか夏色杯　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), best = new Float32Array(N), bs = new Float32Array(N), bv = new Float32Array(N), bl = new Float32Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const DISC = [0, 1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function ink(t, x, y) {
    if (t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // tone: 数値(網点の明るさ) / [暗部, 明部] / 関数(x, y, 光, 長さ位置, 幅位置)。null は描かない
  function val(t, x, y, l, s, v) {
    if (typeof t === "function") t = t(x, y, l, s, v);
    else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 塗った面の外側に黒い輪郭を付けて重ねる
  function commit(idx, col, line) {
    if (line > 0) {
      const r = DISC[line];
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], col = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); col.push(c); msk[i] = 1;
      }
    }
    commit(idx, col, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3), u, v);
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, tone, line) {
    const [a, b, c, d] = bounds(p);
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? val(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), (x - a) / (c - a || 1), (y - b) / (d - b || 1))
      : 0, line);
  }
  // 角丸の四角
  function box(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const dx = Math.max(x + r - X, X - (x + w - 1 - r), 0), dy = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      if (dx * dx + dy * dy > r * r + 0.5) return 0;
      const s = (X - x) / w, v = (Y - y) / h;
      return val(tone, X, Y, clamp(1 - s * 0.45 - v * 0.55), s, v);
    }, line);
  }
  // 太さが変わる曲がった筒。rad は数値か、長さ位置(0..1)の関数
  function tube(p, rad, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const L = len[p.length - 1] || 1, idx = [];
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const ax = x1 - x0, ay = y1 - y0, q = ax * ax + ay * ay || 1;
      const r0 = typeof rad === "function" ? rad(len[i - 1] / L) : rad;
      const r1 = typeof rad === "function" ? rad(len[i] / L) : rad;
      const R = Math.max(r0, r1);
      const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
      const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / q);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        const k = y * S + x, m = d2 / (w * w + 0.3);
        if (!msk[k]) { msk[k] = 1; idx.push(k); } else if (m >= best[k]) continue;
        best[k] = m;
        bs[k] = (len[i - 1] + (len[i] - len[i - 1]) * t) / L;
        bv[k] = (ax * ey - ay * ex >= 0 ? 1 : -1) * Math.sqrt(m);
        const nx = ex / (w || 1), ny = ey / (w || 1), nz = Math.sqrt(Math.max(0, 1 - m));
        bl[k] = clamp((-0.45 * nx - 0.6 * ny + 0.65 * nz + 0.3) / 1.3);
      }
    }
    const ids = [], col = [];
    for (const k of idx) {
      const c = val(tone, k % S, (k / S) | 0, bl[k], bs[k], bv[k]);
      if (c) { ids.push(k); col.push(c); } else msk[k] = 0;
    }
    commit(ids, col, line === undefined ? 2 : line);
  }
  const path = (p, tone, w, edge) => tube(p, (w || 1) / 2, tone, edge || 0);
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const o = [];
    for (let i = 0; i <= (n || 16); i++) {
      const a = a0 + (a1 - a0) * i / (n || 16);
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      for (const [a, b] of [[i, -1], [i, 1], [-1, i], [1, i]]) dot(x + a, y + b, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 一度だけ描いて使い回すレイヤー

  function ice(cx, cy, s, a) {
    const c = Math.cos(a) * s, d = Math.sin(a) * s;
    const p = [[cx - c + d, cy - d - c], [cx + c + d, cy + d - c], [cx + c - d, cy + d + c], [cx - c - d, cy - d + c]];
    poly(p, (x, y, l) => ((x + y) % 2 && l < 0.55 ? 0.1 : 0.7), 1);
    path([p[3], p[0], p[1]], 1, 2);
  }
  function scene(f, t) {
    // 脚と台
    ell(72, 137, 33, 6, [0.25, 1.1], 2);
    path(arc(72, 136, 24, 3, 0.2, Math.PI - 0.2, 14), 0, 1);
    box(68, 107, 9, 29, 3, (x, y, l, s) => (s > 0.55 ? 0.3 : 1), 2);
    // ストロー
    tube([[62, 86], [34, 14]], 3.6, (x, y, l, s) => (s * 14 % 2 < 1 ? 1 : 0.25), 2);
    // 丸いグラス
    const inGlass = (x, y) => ((x - 72) / 48) ** 2 + ((y - 71) / 43) ** 2 <= 1 && y >= 37;
    area(20, 37, 124, 116, (x, y) => (inGlass(x, y) ? 2 : 0), 2);
    const wob = x => 55 + Math.sin(x * 0.1 + t * 2) * 1.6;
    area(20, 40, 124, 116, (x, y) => {
      if (((x - 72) / 44) ** 2 + ((y - 71) / 39.5) ** 2 > 1 || y < wob(x)) return 0;
      if (y < wob(x) + 2) return 1;
      const depth = (y - 55) / 56;
      return ink(0.34 - depth * 0.28 + (x < 46 ? 0.22 : 0), x, y);
    }, 1);
    const b = Math.sin(t);
    ice(56, 70 + b * 2, 11, 0.4 + b * 0.1);
    ice(92, 76 - b * 2, 12, -0.3);
    ice(70, 90 + b, 10, 0.9 - b * 0.1);
    for (let i = 0; i < 16; i++) {
      const u = ((f / 48 * (1 + (i % 2)) + hash(i, 3)) % 1);
      const x = 40 + (i * 23) % 66 + Math.sin(u * 14 + i) * 2, y = 106 - u * 48;
      if (!inGlass(x, y + 4) || y < 60) continue;
      if (i % 3 === 0) { ell(x, y, 2.6, 2.6, 1, 1); dot(x, y, 1); } else { dot(x, y, 2); dot(x + 1, y, 2); dot(x, y + 1, 1); }
    }
    // グラスの反射と口
    path(arc(72, 71, 43, 38, Math.PI * 0.72, Math.PI * 1.1, 14), 1, 4);
    path(arc(72, 71, 42, 37, Math.PI * 0.14, Math.PI * 0.3, 8), 1, 2.4);
    ell(72, 37.5, 38, 4, (x, y, l, u, v) => (u * u + v * v > 0.45 ? 1 : null), 1);
    // レモンの輪切り
    const lx = 108, ly = 39 + Math.round(Math.sin(t) * 2), rot = Math.sin(t) * 0.18;
    ell(lx, ly, 23, 23, [0.35, 0.9], 2);
    ell(lx, ly, 19, 19, 1, 0);
    ell(lx, ly, 16, 16, (x, y) => ((x + y) % 4 === 0 ? 0 : 0.85), 1);
    for (let i = 0; i < 8; i++) {
      const a = rot + i * TAU / 8;
      seg(lx, ly, lx + Math.cos(a) * 17, ly + Math.sin(a) * 17, 1, 2.6);
    }
    ell(lx, ly, 3, 3, 1, 1);
    // ミント
    for (const [x, y, a] of [[60, 34, -0.5], [74, 30, 0.5], [64, 23, -1.4]]) {
      const q = a + Math.sin(t + x) * 0.08;
      ell(x, y, 10, 6, (X, Y, l, u, v) => (Math.abs(v) < 0.14 || Math.abs(v - Math.abs(u) * 0.8 + 0.4) < 0.1 ? 1 : 0.1 + l * 0.45), 2, q);
    }
    twinkle(f, 14, 36, 58, 5);
    twinkle(f, 38, 118, 90, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xffffffff : g[i] === 1 ? 0xff000000 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spanish_tinto_verano_mono;
}
]);
