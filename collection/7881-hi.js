window.pixelBatch("7881-hi",[
function(){
const ui_game_combo_fever_gauge_hi = (() => {
  // フィーバー突入ゲージUI　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), pool = [];
  const store = new Map(), hexes = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  const R = (s) => s.split(" ").map((h) => C("#" + h));
  const K = C("#2a1830"), W = C("#ffffff");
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
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // ramp は暗い順の色配列。明るさ l(0〜1) を網点まじりの段階にする
  function tone(m, l, x, y) {
    if (typeof m === "number") return m;
    return m[clamp(Math.floor(l * m.length + (bayer(x, y) - 0.5) * 0.55), 0, m.length - 1)];
  }
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);

  // 質感（明るさの増減）
  const brushed = (x, y) => (noise(x * 0.05, y * 1.1) - 0.5) * 0.15;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, r, c) {
    const q = r * r + r * 0.7;
    for (let j = -Math.ceil(r); j <= Math.ceil(r); j++)
      for (let i = -Math.ceil(r); i <= Math.ceil(r); i++) if (i * i + j * j <= q) px(Math.round(x) + i, Math.round(y) + j, c);
  }
  // 左上からの光
  function light(nx, ny, nz) {
    let l = 0.17 + 0.8 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
    if (ny > 0.3 && nx > 0 && nz < 0.55) l += 0.13;
    return l;
  }
  function ell(cx, cy, rx, ry, m, tex, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), q = Math.max(rx, ry) + 1;
    for (let y = Math.ceil(cy - q); y <= cy + q; y++) {
      for (let x = Math.ceil(cx - q); x <= cx + q; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        const l = light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d));
        px(x, y, tone(m, l + (tex ? tex(x, y, u, v) : 0), x, y));
      }
    }
  }
  // 太さが変わる丸棒。pts は [x, y, 半径]。tex には (x, y, 長さ方向, 横方向) を渡す
  function tube(pts, m, tex) {
    let a = N, b = N, c = 0, d = 0, total = 0;
    const seg = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      a = Math.min(a, p[0] - p[2]); b = Math.min(b, p[1] - p[2]);
      c = Math.max(c, p[0] + p[2]); d = Math.max(d, p[1] + p[2]);
      if (i) {
        const o = pts[i - 1], vx = p[0] - o[0], vy = p[1] - o[1], len = Math.hypot(vx, vy) || 1;
        seg.push([o[0], o[1], vx, vy, o[2], p[2] - o[2], len, total]);
        total += len;
      }
    }
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        let best = 1.0001, hit = null, hs = 0, hw = 0;
        for (let i = 0; i < seg.length; i++) {
          const g = seg[i];
          let s = ((x - g[0]) * g[2] + (y - g[1]) * g[3]) / (g[6] * g[6]);
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - g[0] - s * g[2], ey = y - g[1] - s * g[3], w = g[4] + g[5] * s + 0.3, q = (ex * ex + ey * ey) / (w * w);
          if (q < best) { best = q; hit = g; hs = s; hw = w; }
        }
        if (!hit) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        const nx = (x - hit[0] - hs * hit[2]) / hw, ny = (y - hit[1] - hs * hit[3]) / hw;
        const along = hit[7] + hs * hit[6], side = (hit[2] * ny - hit[3] * nx) / hit[6];
        const l = light(nx, ny, Math.sqrt(Math.max(0, 1 - best)));
        px(x, y, tone(m, l + (tex ? tex(x, y, along, side) : 0), x, y));
      }
    }
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  // 面取り付きの多角形。b=基準の明るさ g=面内の勾配 v=面取り幅
  function poly(p, m, tex, o = {}) {
    const base = o.b === undefined ? 0.56 : o.b, g = o.g === undefined ? 0.36 : o.g, v = o.v === undefined ? 2 : o.v;
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const sy = clamp(y, b + 0.01, d - 0.01);
      for (let x = Math.round(a); x <= Math.round(c); x++) {
        const sx = clamp(x, a + 0.01, c - 0.01);
        if (!inside(p, sx, sy)) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        let l = base - g * (((x - a) / (c - a || 1)) * 0.4 + ((y - b) / (d - b || 1)) * 0.6 - 0.5);
        if (v) {
          if (!inside(p, sx - v * 0.6, sy - v)) l += 0.22;
          else if (!inside(p, sx + v * 0.6, sy + v)) l -= 0.22;
        }
        px(x, y, tone(m, l + (tex ? tex(x, y, x, y) : 0), x, y));
      }
    }
  }
  function rr(x, y, w, h, r) {
    const p = [];
    const corner = [[x + w - r, y + r, -0.25], [x + w - r, y + h - r, 0], [x + r, y + h - r, 0.25], [x + r, y + r, 0.5]];
    for (const [cx, cy, s] of corner)
      for (let i = 0; i <= 5; i++) { const a = (s + i / 20) * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }
  function build(draw) {
    const prev = cur, box = [bx0, by0, bx1, by1], temp = pool.pop() || new Uint32Array(N * N);
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const f = [], col = [], o = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { f.push(i); col.push(temp[i]); }
        else if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) o.push(i);
      }
    }
    for (let i = 0; i < f.length; i++) temp[f[i]] = 0;
    pool.push(temp);
    cur = prev; [bx0, by0, bx1, by1] = box;
    return { f, col, o };
  }
  function put(s, edge, dx, dy, shade) {
    const d = dy * N + dx;
    if (shade) {
      for (let i = 0; i < s.f.length; i++) {
        const j = s.f[i] + d + 3 * N + 2, c = cur[j];
        if (c) cur[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
      }
    }
    if (edge) for (let i = 0; i < s.o.length; i++) cur[s.o[i] + d] = edge;
    for (let i = 0; i < s.f.length; i++) cur[s.f[i] + d] = s.col[i];
    if (cur === main) return;
    for (const list of edge ? [s.f, s.o] : [s.f]) {
      for (let i = 0; i < list.length; i++) {
        const x = (list[i] + d) % N, y = ((list[i] + d) / N) | 0;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  // 一度だけ描いて使い回す部品
  function L(key, draw, edge = K, dx = 0, dy = 0, shade = false) {
    let s = store.get(key);
    if (!s) store.set(key, (s = build(draw)));
    put(s, edge, dx, dy, shade);
  }
  function part(draw, edge = K, shade = false) { put(build(draw), edge, 0, 0, shade); }
  function spark(x, y, r, c = C("#fff6b0"), edge = C("#c8861c")) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) > r * 0.5 ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r >= 3) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  // 周期 48 のうち at から len コマだけ光る
  function twinkle(t, at, x, y, r = 5, c, edge, len = 10) {
    const k = (t - at + 48) % 48;
    if (k < len) spark(x, y, Math.sin(((k + 0.5) / len) * Math.PI) * r, c, edge);
  }

  const gold = R("4a2008 7c3c0c b06810 dc9818 f8c428 ffe458 fff49c fffce0");
  const track = R("14081f 24103a 381a52 50286c");
  const rainbow = [
    R("a81c4c e43458 ff6470 ffa0a0"), R("b84810 f07414 ff9c2c ffcc78"), R("b89008 ecc410 ffe428 fff894"),
    R("148038 24b448 58dc64 b4f8a0"), R("0c789c 14a8cc 40d4ec acf4fc"), R("243cb0 3864e0 5c90fc a8c8ff"), R("6024a4 8a3cd4 b460f4 dcacff"),
  ];
  function starPoints(cx, cy, ro, ri, sx, rot) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const a = -TAU / 4 + (i * TAU) / 10 + rot, r = i & 1 ? ri : ro;
      p.push([cx + Math.cos(a) * r * sx, cy + Math.sin(a) * r]);
    }
    return p;
  }
  const art = (t) => {
    L("frame", () => {
      poly(rr(38, 59, 116, 48, 22), gold, brushed, { v: 4, g: 0.55 });
    }, C("#3a1408"), 0, 0, true);
    L("inner", () => {
      poly(rr(44, 66, 104, 34, 16), gold, null, { b: 0.22, g: -0.3, v: 2 });
      poly(rr(47, 69, 98, 28, 13), track, null, { b: 0.45, g: -0.5 });
    }, 0);
    const off = t * 1.75;
    for (let y = 71; y <= 95; y++) {
      for (let x = 49; x <= 143; x++) {
        const i = y * N + x, c = main[i];
        if (!track.includes(c)) continue;
        const u = x - off + Math.sin(y * 0.2 + (t / 48) * TAU * 2) * 3 + (y - 83) * 0.35;
        const h = ((u / 12) % 7 + 7) % 7, band = Math.floor(h), f = h - band;
        let l = y < 75 ? 0.86 : y < 79 ? 0.66 : y > 90 ? 0.2 : 0.46;
        l += f < 0.18 ? 0.2 : f > 0.82 ? -0.14 : 0;
        main[i] = tone(rainbow[6 - band], l, x, y);
      }
    }
    for (let x = 58; x < 140; x++) if ((x + 82 - Math.floor(off * 2)) % 42 < 26) { px(x, 73, W); if (x % 3) px(x, 74, C("#fff6d8")); }
    for (const x of [58, 148]) L("rivet" + x, () => ell(x, x > 100 ? 83 : 103, 3, 3, gold), C("#4a2008"));
    const spin = pulse(t, 2, 3, 20, 21) ? Math.cos(((t - 2) / 19) * TAU) : 1;
    const hop = Math.round(Math.sin(clamp((t - 2) / 19, 0, 1) * Math.PI) * -12 + Math.sin(clamp((t - 24) / 14, 0, 1) * Math.PI) * -4);
    const sx = Math.max(0.16, Math.abs(spin)), cy = 85 + hop;
    part(() => {
      const p = starPoints(44, cy, 35, 18, sx, 0);
      poly(p, gold, null, { b: 0.62, v: 3, g: 0.5 });
      const q = starPoints(44, cy, 24, 12, sx, 0);
      for (let i = 0; i < 10; i++) {
        poly([[44, cy], q[i], q[(i + 1) % 10]], gold, null, { b: [0.88, 0.7, 0.55, 0.42, 0.62, 0.48, 0.78, 0.95, 0.98, 0.82][i], g: 0.1, v: 0 });
      }
      if (sx > 0.55) { dot(44 - 6 * sx, cy - 8, 2, W); px(44 - 2 * sx, cy - 12, W); }
    }, C("#3a1408"), true);
    for (let i = 0; i < 9; i++) {
      const k = ((t + i * 11) % 48) / 48, x = 66 + i * 10 + Math.sin(k * 6 + i) * 3, y = 56 - k * 30;
      const r = (1 - k) * 4.5 + 0.8, m = rainbow[i % 7];
      part(() => {
        if (i % 3 === 0) { spark(x, y, r + 1, m[3], m[0]); return; }
        tube([[x, y, r], [x + Math.sin(k * 9) * 2, y - r * 2, 0.4]], m);
        dot(x, y, r * 0.4, m[3]);
      }, m[0]);
      const y2 = 114 + k * 22, x2 = 54 + i * 11 + Math.cos(k * 5 + i) * 3;
      part(() => dot(x2, y2, (1 - k) * 2.6 + 0.3, rainbow[(i + 3) % 7][2]), rainbow[(i + 3) % 7][0]);
    }
    twinkle(t, 22, 70, 46, 9, C("#fff6b0"), C("#b06810"));
    twinkle(t, 34, 138, 52, 8, C("#fff6b0"), C("#b06810"));
    twinkle(t, 10, 150, 112, 6, C("#fff6b0"), C("#b06810"));
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_game_combo_fever_gauge_hi;
},
function(){
const pedicab_canopy_cycle_hi = (() => {
  // 日除け付き観光三輪車　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), pool = [];
  const store = new Map(), hexes = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  const R = (s) => s.split(" ").map((h) => C("#" + h));
  const K = C("#2a1830"), W = C("#ffffff");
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
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // ramp は暗い順の色配列。明るさ l(0〜1) を網点まじりの段階にする
  function tone(m, l, x, y) {
    if (typeof m === "number") return m;
    return m[clamp(Math.floor(l * m.length + (bayer(x, y) - 0.5) * 0.55), 0, m.length - 1)];
  }
  const wave = (t, k = 1, ph = 0) => Math.sin((t / 48) * TAU * k + ph);

  // 質感（明るさの増減）
  const speck = (x, y) => (noise(x * 0.4, y * 0.4) - 0.5) * 0.1 + (hash(x, y) > 0.95 ? 0.12 : 0);
  const woodH = (x, y) => {
    const w = y * 0.27 + noise(x * 0.045, y * 0.11) * 3.4, f = w - Math.floor(w);
    return (f < 0.17 ? -0.17 : f < 0.3 ? 0.07 : 0) + (noise(x * 0.16, y * 1.3) - 0.5) * 0.11;
  };
  const brushed = (x, y) => (noise(x * 0.05, y * 1.1) - 0.5) * 0.15;
  const weave = (x, y) => (((x + y) & 3) === 0 ? -0.08 : ((x - y) & 3) === 0 ? 0.06 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, r, c) {
    const q = r * r + r * 0.7;
    for (let j = -Math.ceil(r); j <= Math.ceil(r); j++)
      for (let i = -Math.ceil(r); i <= Math.ceil(r); i++) if (i * i + j * j <= q) px(Math.round(x) + i, Math.round(y) + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else dot(x, y, (w - 1) / 2, c);
    }
  }
  // 左上からの光
  function light(nx, ny, nz) {
    let l = 0.17 + 0.8 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
    if (ny > 0.3 && nx > 0 && nz < 0.55) l += 0.13;
    return l;
  }
  function ell(cx, cy, rx, ry, m, tex, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), q = Math.max(rx, ry) + 1;
    for (let y = Math.ceil(cy - q); y <= cy + q; y++) {
      for (let x = Math.ceil(cx - q); x <= cx + q; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        const l = light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d));
        px(x, y, tone(m, l + (tex ? tex(x, y, u, v) : 0), x, y));
      }
    }
  }
  // 太さが変わる丸棒。pts は [x, y, 半径]。tex には (x, y, 長さ方向, 横方向) を渡す
  function tube(pts, m, tex) {
    let a = N, b = N, c = 0, d = 0, total = 0;
    const seg = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      a = Math.min(a, p[0] - p[2]); b = Math.min(b, p[1] - p[2]);
      c = Math.max(c, p[0] + p[2]); d = Math.max(d, p[1] + p[2]);
      if (i) {
        const o = pts[i - 1], vx = p[0] - o[0], vy = p[1] - o[1], len = Math.hypot(vx, vy) || 1;
        seg.push([o[0], o[1], vx, vy, o[2], p[2] - o[2], len, total]);
        total += len;
      }
    }
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        let best = 1.0001, hit = null, hs = 0, hw = 0;
        for (let i = 0; i < seg.length; i++) {
          const g = seg[i];
          let s = ((x - g[0]) * g[2] + (y - g[1]) * g[3]) / (g[6] * g[6]);
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - g[0] - s * g[2], ey = y - g[1] - s * g[3], w = g[4] + g[5] * s + 0.3, q = (ex * ex + ey * ey) / (w * w);
          if (q < best) { best = q; hit = g; hs = s; hw = w; }
        }
        if (!hit) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        const nx = (x - hit[0] - hs * hit[2]) / hw, ny = (y - hit[1] - hs * hit[3]) / hw;
        const along = hit[7] + hs * hit[6], side = (hit[2] * ny - hit[3] * nx) / hit[6];
        const l = light(nx, ny, Math.sqrt(Math.max(0, 1 - best)));
        px(x, y, tone(m, l + (tex ? tex(x, y, along, side) : 0), x, y));
      }
    }
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  // 面取り付きの多角形。b=基準の明るさ g=面内の勾配 v=面取り幅
  function poly(p, m, tex, o = {}) {
    const base = o.b === undefined ? 0.56 : o.b, g = o.g === undefined ? 0.36 : o.g, v = o.v === undefined ? 2 : o.v;
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const sy = clamp(y, b + 0.01, d - 0.01);
      for (let x = Math.round(a); x <= Math.round(c); x++) {
        const sx = clamp(x, a + 0.01, c - 0.01);
        if (!inside(p, sx, sy)) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        let l = base - g * (((x - a) / (c - a || 1)) * 0.4 + ((y - b) / (d - b || 1)) * 0.6 - 0.5);
        if (v) {
          if (!inside(p, sx - v * 0.6, sy - v)) l += 0.22;
          else if (!inside(p, sx + v * 0.6, sy + v)) l -= 0.22;
        }
        px(x, y, tone(m, l + (tex ? tex(x, y, x, y) : 0), x, y));
      }
    }
  }
  function rr(x, y, w, h, r) {
    const p = [];
    const corner = [[x + w - r, y + r, -0.25], [x + w - r, y + h - r, 0], [x + r, y + h - r, 0.25], [x + r, y + r, 0.5]];
    for (const [cx, cy, s] of corner)
      for (let i = 0; i <= 5; i++) { const a = (s + i / 20) * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }
  function build(draw) {
    const prev = cur, box = [bx0, by0, bx1, by1], temp = pool.pop() || new Uint32Array(N * N);
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const f = [], col = [], o = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { f.push(i); col.push(temp[i]); }
        else if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) o.push(i);
      }
    }
    for (let i = 0; i < f.length; i++) temp[f[i]] = 0;
    pool.push(temp);
    cur = prev; [bx0, by0, bx1, by1] = box;
    return { f, col, o };
  }
  function put(s, edge, dx, dy, shade) {
    const d = dy * N + dx;
    if (shade) {
      for (let i = 0; i < s.f.length; i++) {
        const j = s.f[i] + d + 3 * N + 2, c = cur[j];
        if (c) cur[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
      }
    }
    if (edge) for (let i = 0; i < s.o.length; i++) cur[s.o[i] + d] = edge;
    for (let i = 0; i < s.f.length; i++) cur[s.f[i] + d] = s.col[i];
    if (cur === main) return;
    for (const list of edge ? [s.f, s.o] : [s.f]) {
      for (let i = 0; i < list.length; i++) {
        const x = (list[i] + d) % N, y = ((list[i] + d) / N) | 0;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  // 一度だけ描いて使い回す部品
  function L(key, draw, edge = K, dx = 0, dy = 0, shade = false) {
    let s = store.get(key);
    if (!s) store.set(key, (s = build(draw)));
    put(s, edge, dx, dy, shade);
  }
  function part(draw, edge = K, shade = false) { put(build(draw), edge, 0, 0, shade); }
  // 周期 48 のうち at から len コマだけ光る

  const red = R("4a0c1c 7c1424 b02030 dc3c3c f4685c ffa08c");
  const cream = R("a8845c d4b084 f0d8ac fff0d0 fffcf0");
  const teal = R("0c3440 11545c 188088 2cacaa 64d8c8 bcf8e8");
  const tire = R("100c18 221c2c 383244 545060");
  const chrome = R("444466 6c7090 9ca4c0 ccd6e8 f4f8ff");
  const woodR = R("3c1c14 643018 90481c bc6c28 e09840 f8c468");
  function wheel(cx, cy, r, ang) {
    part(() => {
      for (let y = -r - 1; y <= r + 1; y++) for (let x = -r - 1; x <= r + 1; x++) {
        const d = Math.hypot(x, y);
        if (d > r + 0.4 || d < r - 8) continue;
        const lit = 0.55 - (x * 0.5 + y * 0.7) / (d || 1) * 0.35;
        if (d > r - 4.5) px(cx + x, cy + y, tone(tire, lit + (d > r - 1.5 ? -0.12 : 0.1), cx + x, cy + y));
        else px(cx + x, cy + y, tone(chrome, lit + (d > r - 6 ? 0.2 : -0.1), cx + x, cy + y));
      }
      for (let i = 0; i < 8; i++) {
        const a = ang + (i * TAU) / 8;
        line(cx, cy, cx + Math.cos(a) * (r - 7), cy + Math.sin(a) * (r - 7), i & 1 ? chrome[2] : chrome[3], 1);
        const b = a + TAU / 16;
        line(cx, cy, cx + Math.cos(b) * (r - 7), cy + Math.sin(b) * (r - 7), chrome[1], 1);
      }
      ell(cx, cy, 5, 5, chrome);
      dot(cx, cy, 1.5, red[3]);
    });
  }
  const bar = (pts, r, m = teal) => tube(pts.map(([x, y]) => [x, y, r]), m, (i, j, u, v) => (v > -0.55 && v < -0.2 ? 0.22 : 0));
  const art = (t) => {
    const ang = (t / 48) * Math.PI;
    const bob = Math.round(wave(t, 4) * 0.8);
    L("poles-back", () => { bar([[134, 48], [138, 108]], 2.2, chrome); bar([[86, 48], [86, 104]], 2.2, chrome); });
    wheel(130, 120, 23, ang + 0.3);
    L("seat", () => {
      poly(rr(112, 70, 28, 36, 9), red, weave, { v: 3 });
      for (let x = 118; x <= 134; x += 8) line(x, 75, x, 98, red[1], 1);
      for (const [x, y] of [[118, 82], [126, 82], [134, 82], [122, 91], [130, 91]]) { px(x, y, red[0]); px(x, y - 1, red[5]); }
      poly(rr(82, 98, 56, 12, 5), red, weave, { b: 0.68 });
      poly([[80, 109], [142, 109], [138, 120], [86, 120]], woodR, woodH, { b: 0.6 });
    }, K, 0, bob);
    L("frame", () => {
      bar([[37, 122], [52, 90], [56, 82]], 3);
      bar([[50, 94], [70, 122]], 3.5);
      bar([[54, 96], [78, 100]], 3);
      bar([[70, 122], [78, 98]], 3.5);
      bar([[70, 122], [110, 122]], 3.5);
      bar([[78, 100], [110, 120]], 2.5);
      poly(rr(82, 118, 40, 7, 3), teal, brushed);
    });
    wheel(36, 124, 21, ang);
    wheel(112, 122, 27, ang);
    L("fender", () => {
      for (const [cx, cy, r] of [[112, 122, 31], [36, 124, 25]]) {
        const p = [];
        for (let i = 0; i <= 12; i++) { const a = Math.PI * (1.08 + i * 0.06); p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2.6]); }
        tube(p, teal);
      }
      bar([[36, 124], [50, 92]], 2);
    });
    L("handle", () => {
      bar([[56, 84], [54, 74]], 2.5, chrome);
      bar([[42, 74], [52, 71], [62, 75]], 2.2, chrome);
      bar([[40, 74], [45, 73]], 3.2, tire); bar([[60, 74], [65, 77]], 3.2, tire);
      ell(50, 82, 4.5, 4.5, R("8c5c14 c08c20 e8bc38 ffe270 fff8c0"));
      bar([[78, 100], [76, 90]], 2.2, chrome);
      poly([[64, 86], [86, 85], [87, 91], [76, 93], [66, 90]], woodR, speck, { b: 0.5 });
    });
    const ca = (t / 48) * TAU * 3;
    part(() => {
      ell(72, 122, 8, 8, chrome);
      for (let i = 0; i < 12; i++) { const a = ca + (i * TAU) / 12; px(72 + Math.cos(a) * 9, 122 + Math.sin(a) * 9, chrome[2]); }
      for (const s of [0, Math.PI]) {
        const x = 72 + Math.cos(ca + s) * 13, y = 122 + Math.sin(ca + s) * 13;
        bar([[72, 122], [x, y]], 1.8, chrome);
        poly(rr(x - 6, y - 2, 12, 5, 2), tire, null, { b: 0.6, v: 1 });
      }
    });
    L("poles", () => { bar([[81, 46], [82, 100]], 2.5, chrome); bar([[142, 46], [141, 100]], 2.5, chrome); }, K, 0, bob);
    part(() => {
      const top = (x) => 22 + Math.pow((x - 111) / 40, 2) * 17;
      for (let x = 70; x <= 152; x++) {
        const s = Math.floor((x - 70) / 10.4), m = s & 1 ? cream : red, u = ((x - 70) % 10.4) / 10.4;
        const y0 = Math.round(top(x)) + bob;
        for (let y = y0; y <= 46 + bob; y++) {
          const k = (y - y0) / (47 + bob - y0);
          px(x, y, tone(m, 0.82 - k * 0.34 - Math.abs(x - 96) * 0.004 + Math.sin(u * Math.PI) * 0.12 + weave(x, y) * 0.6, x, y));
        }
        const sway = Math.sin((t / 48) * TAU * 2 - s * 0.9) * 1.8;
        const depth = Math.round(5 + Math.sin(u * Math.PI) * 5 + sway);
        for (let y = 0; y <= depth; y++) px(x, 47 + bob + y, tone(m, 0.62 - y * 0.03 + Math.sin(u * Math.PI) * 0.16, x, y));
        px(x, 47 + bob, C("#ffcc44"));
      }
    });
    part(() => {
      line(111, 21 + bob, 111, 10 + bob, chrome[3], 2);
      for (let x = 0; x < 20; x++) {
        const y = Math.round(Math.sin(x * 0.4 - (t / 48) * TAU * 3) * 2 * (x / 20)) + bob;
        for (let j = 0; j < 9 - x * 0.35; j++) px(113 + x, 11 + y + j + Math.floor(x * 0.18), tone(R("c08c20 ecb828 ffdc50 fff4a0"), 0.75 - j * 0.07 + Math.cos(x * 0.4 - (t / 48) * TAU * 3) * 0.18, x, j));
      }
    });
    part(() => {
      for (let x = 18; x <= 148; x++) {
        const k = (x + t * 2) % 24;
        if (k < 12) { px(x, 151, C("#9a96b0")); if (k > 2 && k < 9) px(x, 152, C("#bcb8d0")); }
      }
    }, 0);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return pedicab_canopy_cycle_hi;
},
function(){
const cider_press_orchard_barn_hi = (() => {
  // 果樹園のサイダー小屋　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), pool = [];
  const store = new Map(), hexes = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  const R = (s) => s.split(" ").map((h) => C("#" + h));
  const K = C("#2a1830"), W = C("#ffffff");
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
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // ramp は暗い順の色配列。明るさ l(0〜1) を網点まじりの段階にする
  function tone(m, l, x, y) {
    if (typeof m === "number") return m;
    return m[clamp(Math.floor(l * m.length + (bayer(x, y) - 0.5) * 0.55), 0, m.length - 1)];
  }
  const wave = (t, k = 1, ph = 0) => Math.sin((t / 48) * TAU * k + ph);

  // 質感（明るさの増減）
  const woodH = (x, y) => {
    const w = y * 0.27 + noise(x * 0.045, y * 0.11) * 3.4, f = w - Math.floor(w);
    return (f < 0.17 ? -0.17 : f < 0.3 ? 0.07 : 0) + (noise(x * 0.16, y * 1.3) - 0.5) * 0.11;
  };
  const woodV = (x, y) => woodH(y, x);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, r, c) {
    const q = r * r + r * 0.7;
    for (let j = -Math.ceil(r); j <= Math.ceil(r); j++)
      for (let i = -Math.ceil(r); i <= Math.ceil(r); i++) if (i * i + j * j <= q) px(Math.round(x) + i, Math.round(y) + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else dot(x, y, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 左上からの光
  function light(nx, ny, nz) {
    let l = 0.17 + 0.8 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
    if (ny > 0.3 && nx > 0 && nz < 0.55) l += 0.13;
    return l;
  }
  function ell(cx, cy, rx, ry, m, tex, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), q = Math.max(rx, ry) + 1;
    for (let y = Math.ceil(cy - q); y <= cy + q; y++) {
      for (let x = Math.ceil(cx - q); x <= cx + q; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        const l = light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d));
        px(x, y, tone(m, l + (tex ? tex(x, y, u, v) : 0), x, y));
      }
    }
  }
  // 太さが変わる丸棒。pts は [x, y, 半径]。tex には (x, y, 長さ方向, 横方向) を渡す
  function tube(pts, m, tex) {
    let a = N, b = N, c = 0, d = 0, total = 0;
    const seg = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      a = Math.min(a, p[0] - p[2]); b = Math.min(b, p[1] - p[2]);
      c = Math.max(c, p[0] + p[2]); d = Math.max(d, p[1] + p[2]);
      if (i) {
        const o = pts[i - 1], vx = p[0] - o[0], vy = p[1] - o[1], len = Math.hypot(vx, vy) || 1;
        seg.push([o[0], o[1], vx, vy, o[2], p[2] - o[2], len, total]);
        total += len;
      }
    }
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        let best = 1.0001, hit = null, hs = 0, hw = 0;
        for (let i = 0; i < seg.length; i++) {
          const g = seg[i];
          let s = ((x - g[0]) * g[2] + (y - g[1]) * g[3]) / (g[6] * g[6]);
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - g[0] - s * g[2], ey = y - g[1] - s * g[3], w = g[4] + g[5] * s + 0.3, q = (ex * ex + ey * ey) / (w * w);
          if (q < best) { best = q; hit = g; hs = s; hw = w; }
        }
        if (!hit) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        const nx = (x - hit[0] - hs * hit[2]) / hw, ny = (y - hit[1] - hs * hit[3]) / hw;
        const along = hit[7] + hs * hit[6], side = (hit[2] * ny - hit[3] * nx) / hit[6];
        const l = light(nx, ny, Math.sqrt(Math.max(0, 1 - best)));
        px(x, y, tone(m, l + (tex ? tex(x, y, along, side) : 0), x, y));
      }
    }
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  // 面取り付きの多角形。b=基準の明るさ g=面内の勾配 v=面取り幅
  function poly(p, m, tex, o = {}) {
    const base = o.b === undefined ? 0.56 : o.b, g = o.g === undefined ? 0.36 : o.g, v = o.v === undefined ? 2 : o.v;
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const sy = clamp(y, b + 0.01, d - 0.01);
      for (let x = Math.round(a); x <= Math.round(c); x++) {
        const sx = clamp(x, a + 0.01, c - 0.01);
        if (!inside(p, sx, sy)) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        let l = base - g * (((x - a) / (c - a || 1)) * 0.4 + ((y - b) / (d - b || 1)) * 0.6 - 0.5);
        if (v) {
          if (!inside(p, sx - v * 0.6, sy - v)) l += 0.22;
          else if (!inside(p, sx + v * 0.6, sy + v)) l -= 0.22;
        }
        px(x, y, tone(m, l + (tex ? tex(x, y, x, y) : 0), x, y));
      }
    }
  }
  function rr(x, y, w, h, r) {
    const p = [];
    const corner = [[x + w - r, y + r, -0.25], [x + w - r, y + h - r, 0], [x + r, y + h - r, 0.25], [x + r, y + r, 0.5]];
    for (const [cx, cy, s] of corner)
      for (let i = 0; i <= 5; i++) { const a = (s + i / 20) * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }
  function build(draw) {
    const prev = cur, box = [bx0, by0, bx1, by1], temp = pool.pop() || new Uint32Array(N * N);
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const f = [], col = [], o = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { f.push(i); col.push(temp[i]); }
        else if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) o.push(i);
      }
    }
    for (let i = 0; i < f.length; i++) temp[f[i]] = 0;
    pool.push(temp);
    cur = prev; [bx0, by0, bx1, by1] = box;
    return { f, col, o };
  }
  function put(s, edge, dx, dy, shade) {
    const d = dy * N + dx;
    if (shade) {
      for (let i = 0; i < s.f.length; i++) {
        const j = s.f[i] + d + 3 * N + 2, c = cur[j];
        if (c) cur[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
      }
    }
    if (edge) for (let i = 0; i < s.o.length; i++) cur[s.o[i] + d] = edge;
    for (let i = 0; i < s.f.length; i++) cur[s.f[i] + d] = s.col[i];
    if (cur === main) return;
    for (const list of edge ? [s.f, s.o] : [s.f]) {
      for (let i = 0; i < list.length; i++) {
        const x = (list[i] + d) % N, y = ((list[i] + d) / N) | 0;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  // 一度だけ描いて使い回す部品
  function L(key, draw, edge = K, dx = 0, dy = 0, shade = false) {
    let s = store.get(key);
    if (!s) store.set(key, (s = build(draw)));
    put(s, edge, dx, dy, shade);
  }
  function part(draw, edge = K, shade = false) { put(build(draw), edge, 0, 0, shade); }
  // 周期 48 のうち at から len コマだけ光る

  const wall = R("2c1018 52201c 78301e 9e4824 c2662e de8c44 f2b468");
  const roof = R("36101c 5c1824 86282a ae3c30 cc5838 e88050");
  const timber = R("321a16 54301c 7a4a24 a06a30 c49044 e2b868 f6da94");
  const iron = R("181824 2c2c40 4a4c66 747894 a8b0c8");
  const apple = R("5c0c1c 941420 c82428 ec4434 ff7c50 ffc08c");
  const basket = R("4a2410 7a4418 a86c24 d09838 eec460");
  const leafA = R("1c4420 2c6c28 489830 7cc040 b4e060");
  function appleAt(x, y, r) {
    part(() => {
      ell(x, y, r, r * 0.92, apple);
      px(x - 2, y - 2, W); px(x - 1, y - 3, C("#ffd8c0"));
      line(x, y - r, x + 1, y - r - 2, timber[1]);
    }, apple[0]);
  }
  function crate(x, y, w) {
    for (let i = 0; i < 5; i++) appleAt(x + 4 + i * (w - 8) / 4, y - 3 - (i % 2) * 2, 5);
    for (let i = 0; i < 4; i++) appleAt(x + 8 + i * (w - 16) / 3, y - 9, 4.5);
    appleAt(x + w / 2, y - 14, 4.5);
    part(() => {
      poly([[x, y], [x + w, y], [x + w - 4, y + 17], [x + 4, y + 17]], basket, (i, j) => (((i >> 2) + (j >> 2)) & 1 ? 0.14 : -0.14) + ((j & 3) === 0 ? -0.1 : 0));
      poly(rr(x - 2, y - 1, w + 4, 5, 2), basket, null, { b: 0.72 });
    });
  }
  const art = (t) => {
    L("barn", () => {
      poly([[24, 66], [78, 28], [134, 66], [134, 138], [24, 138]], wall, (x, y) => woodV(x, y) + (x % 9 === 0 ? -0.24 : x % 9 === 1 ? 0.1 : 0));
      poly([[38, 76], [78, 76], [78, 138], [38, 138]], C("#22101a"));
      for (let y = 80; y < 136; y += 9) line(40, y, 76, y, C("#3c1c24"));
    });
    L("chimney", () => {
      poly([[106, 26], [122, 26], [122, 56], [106, 46]], R("4c3038 704850 946468 b48680 d0aa9c"), (x, y) => (y % 6 === 0 || (x + (Math.floor(y / 6) & 1) * 4) % 8 === 0 ? -0.22 : 0.05));
      poly(rr(103, 21, 22, 7, 2), iron);
    });
    L("roof", () => {
      const p = [[78, 14], [150, 64], [143, 74], [78, 30], [15, 74], [8, 64]];
      poly(p, roof, (x, y) => {
        const d = y - (x < 78 ? -0.7 * x : 0.7 * x), row = Math.floor(d / 6);
        return (((d % 6) + 6) % 6 < 1.4 ? -0.24 : 0) + ((x + row * 4) % 8 === 0 ? -0.18 : 0) + (hash(Math.floor((x + row * 4) / 8), row) - 0.5) * 0.18 + (x > 78 ? -0.1 : 0.1);
      }, { v: 2 });
      path([[10, 64], [78, 15], [148, 64]], roof[5], 2);
      ell(78, 46, 9, 9, timber, woodH);
      ell(78, 46, 6, 6, C("#2a1420"));
      line(72, 46, 84, 46, timber[3], 2); line(78, 40, 78, 52, timber[3], 2);
    }, K, 0, 0, true);
    L("lintel", () => {
      poly(rr(32, 70, 52, 8, 2), timber, woodH, { b: 0.62 });
      poly([[32, 76], [38, 76], [38, 140], [32, 140]], timber, woodV);
      poly([[78, 76], [84, 76], [84, 140], [78, 140]], timber, woodV);
    }, K, 0, 0, true);
    L("press", () => {
      poly([[90, 72], [97, 72], [97, 140], [90, 140]], timber, woodV);
      poly([[136, 72], [143, 72], [143, 140], [136, 140]], timber, woodV);
      poly(rr(86, 74, 62, 10, 3), timber, woodH, { b: 0.66 });
      for (let y = 84; y < 101; y++) for (let x = 112; x <= 121; x++) px(x, y, tone(iron, (x < 115 ? 0.85 : x > 118 ? 0.25 : 0.55) + ((y + Math.floor(x / 2)) % 4 === 0 ? -0.35 : 0), x, y));
      poly(rr(100, 100, 34, 7, 2), timber, woodH, { b: 0.7 });
      poly([[99, 107], [135, 107], [133, 130], [101, 130]], timber, (x, y) => (x % 6 === 0 ? -0.45 : x % 6 === 1 ? 0.14 : 0) + Math.sin(((x - 99) / 36) * Math.PI) * 0.18 - 0.08);
      for (const y of [111, 123]) poly(rr(98, y, 38, 4, 1), iron, null, { b: 0.55 });
      poly(rr(93, 130, 48, 8, 2), timber, woodH, { b: 0.5 });
      line(98, 134, 90, 138, iron[3], 3);
    }, K, 0, 0, true);
    const screw = Math.cos((t / 48) * TAU) * 17;
    part(() => {
      tube([[117 - screw, 90, 2.5], [117 + screw, 90, 2.5]], iron);
      ell(117 - screw, 90, 3.5, 3.5, timber); ell(117 + screw, 90, 3.5, 3.5, timber);
      ell(117, 90, 5, 4, iron);
    });
    part(() => {
      poly([[80, 135], [96, 135], [94, 150], [82, 150]], timber, (x, y) => (x % 5 === 0 ? -0.25 : 0) + (y === 139 || y === 146 ? -0.4 : 0));
      ell(88, 136, 8, 2.5, R("8c4c10 c87c18 f0ac30 ffd870"));
    });
    const drip = (t % 12) / 12;
    part(() => dot(90, 138 + drip * drip * -0 + Math.round(drip * 0) - 3 + drip * 1, 1.2, C("#f0ac30")), 0);
    line(90, 138, 89, 135 - (t % 4 < 2 ? 1 : 0), C("#ffd870"), 1);
    L("basket-a", () => crate(12, 123, 36), K, 0, 0, true);
    L("basket-b", () => crate(46, 133, 30), K, 0, 0, true);
    L("fallen", () => { appleAt(138, 145, 6); appleAt(150 - 3, 140, 4); });
    L("grass", () => {
      for (let i = 0; i < 34; i++) { const x = 10 + i * 4.2, y = 152 - hash(i, 4) * 3; path([[x - 2, y - 3], [x, y], [x + 2, y - 4 - hash(i, 9) * 3]], leafA[1 + (i % 3)], 1); }
    }, leafA[0]);
    for (let i = 0; i < 9; i++) {
      const x = 26 + i * 13, base = 72 + Math.abs(i - 4) * -0 + Math.sin((i / 8) * Math.PI) * 4;
      const sw = Math.round(wave(t, 2, i * 0.8) * 2);
      part(() => {
        line(x, base - 2, x + sw, base + 4, timber[2]);
        if (i % 2) ell(x + sw, base + 7, 3.5, 3.5, apple);
        else tube([[x + sw, base + 3, 1], [x + sw * 1.5, base + 8, 3.5], [x + sw * 2, base + 13, 0.5]], leafA);
      });
    }
    for (let i = 0; i < 4; i++) {
      const k = ((t + i * 12) % 48) / 48;
      const x = 115 + Math.sin(k * 5) * 4 + k * 14, y = 18 - k * 8, r = 3 + Math.sin(k * Math.PI) * 4 - k * 2;
      part(() => dot(x, y, r, tone(R("c4bcd4 e2dcea f8f4fc ffffff"), 0.85 - k * 0.5, i, i)), C("#8a80a4"));
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cider_press_orchard_barn_hi;
},
function(){
const celestial_compass_pauldrons_hi = (() => {
  // 星海騎士の肩当て　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), pool = [];
  const store = new Map(), hexes = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  const R = (s) => s.split(" ").map((h) => C("#" + h));
  const K = C("#2a1830"), W = C("#ffffff");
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
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // ramp は暗い順の色配列。明るさ l(0〜1) を網点まじりの段階にする
  function tone(m, l, x, y) {
    if (typeof m === "number") return m;
    return m[clamp(Math.floor(l * m.length + (bayer(x, y) - 0.5) * 0.55), 0, m.length - 1)];
  }
  const wave = (t, k = 1, ph = 0) => Math.sin((t / 48) * TAU * k + ph);

  // 質感（明るさの増減）
  const brushed = (x, y) => (noise(x * 0.05, y * 1.1) - 0.5) * 0.15;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, r, c) {
    const q = r * r + r * 0.7;
    for (let j = -Math.ceil(r); j <= Math.ceil(r); j++)
      for (let i = -Math.ceil(r); i <= Math.ceil(r); i++) if (i * i + j * j <= q) px(Math.round(x) + i, Math.round(y) + j, c);
  }
  // 左上からの光
  function light(nx, ny, nz) {
    let l = 0.17 + 0.8 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
    if (ny > 0.3 && nx > 0 && nz < 0.55) l += 0.13;
    return l;
  }
  function ell(cx, cy, rx, ry, m, tex, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), q = Math.max(rx, ry) + 1;
    for (let y = Math.ceil(cy - q); y <= cy + q; y++) {
      for (let x = Math.ceil(cx - q); x <= cx + q; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        const l = light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d));
        px(x, y, tone(m, l + (tex ? tex(x, y, u, v) : 0), x, y));
      }
    }
  }
  // 太さが変わる丸棒。pts は [x, y, 半径]。tex には (x, y, 長さ方向, 横方向) を渡す
  function tube(pts, m, tex) {
    let a = N, b = N, c = 0, d = 0, total = 0;
    const seg = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      a = Math.min(a, p[0] - p[2]); b = Math.min(b, p[1] - p[2]);
      c = Math.max(c, p[0] + p[2]); d = Math.max(d, p[1] + p[2]);
      if (i) {
        const o = pts[i - 1], vx = p[0] - o[0], vy = p[1] - o[1], len = Math.hypot(vx, vy) || 1;
        seg.push([o[0], o[1], vx, vy, o[2], p[2] - o[2], len, total]);
        total += len;
      }
    }
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        let best = 1.0001, hit = null, hs = 0, hw = 0;
        for (let i = 0; i < seg.length; i++) {
          const g = seg[i];
          let s = ((x - g[0]) * g[2] + (y - g[1]) * g[3]) / (g[6] * g[6]);
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - g[0] - s * g[2], ey = y - g[1] - s * g[3], w = g[4] + g[5] * s + 0.3, q = (ex * ex + ey * ey) / (w * w);
          if (q < best) { best = q; hit = g; hs = s; hw = w; }
        }
        if (!hit) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        const nx = (x - hit[0] - hs * hit[2]) / hw, ny = (y - hit[1] - hs * hit[3]) / hw;
        const along = hit[7] + hs * hit[6], side = (hit[2] * ny - hit[3] * nx) / hit[6];
        const l = light(nx, ny, Math.sqrt(Math.max(0, 1 - best)));
        px(x, y, tone(m, l + (tex ? tex(x, y, along, side) : 0), x, y));
      }
    }
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  // 面取り付きの多角形。b=基準の明るさ g=面内の勾配 v=面取り幅
  function poly(p, m, tex, o = {}) {
    const base = o.b === undefined ? 0.56 : o.b, g = o.g === undefined ? 0.36 : o.g, v = o.v === undefined ? 2 : o.v;
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const sy = clamp(y, b + 0.01, d - 0.01);
      for (let x = Math.round(a); x <= Math.round(c); x++) {
        const sx = clamp(x, a + 0.01, c - 0.01);
        if (!inside(p, sx, sy)) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        let l = base - g * (((x - a) / (c - a || 1)) * 0.4 + ((y - b) / (d - b || 1)) * 0.6 - 0.5);
        if (v) {
          if (!inside(p, sx - v * 0.6, sy - v)) l += 0.22;
          else if (!inside(p, sx + v * 0.6, sy + v)) l -= 0.22;
        }
        px(x, y, tone(m, l + (tex ? tex(x, y, x, y) : 0), x, y));
      }
    }
  }
  function build(draw) {
    const prev = cur, box = [bx0, by0, bx1, by1], temp = pool.pop() || new Uint32Array(N * N);
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const f = [], col = [], o = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { f.push(i); col.push(temp[i]); }
        else if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) o.push(i);
      }
    }
    for (let i = 0; i < f.length; i++) temp[f[i]] = 0;
    pool.push(temp);
    cur = prev; [bx0, by0, bx1, by1] = box;
    return { f, col, o };
  }
  function put(s, edge, dx, dy, shade) {
    const d = dy * N + dx;
    if (shade) {
      for (let i = 0; i < s.f.length; i++) {
        const j = s.f[i] + d + 3 * N + 2, c = cur[j];
        if (c) cur[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
      }
    }
    if (edge) for (let i = 0; i < s.o.length; i++) cur[s.o[i] + d] = edge;
    for (let i = 0; i < s.f.length; i++) cur[s.f[i] + d] = s.col[i];
    if (cur === main) return;
    for (const list of edge ? [s.f, s.o] : [s.f]) {
      for (let i = 0; i < list.length; i++) {
        const x = (list[i] + d) % N, y = ((list[i] + d) / N) | 0;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  // 一度だけ描いて使い回す部品
  function L(key, draw, edge = K, dx = 0, dy = 0, shade = false) {
    let s = store.get(key);
    if (!s) store.set(key, (s = build(draw)));
    put(s, edge, dx, dy, shade);
  }
  function part(draw, edge = K, shade = false) { put(build(draw), edge, 0, 0, shade); }
  function spark(x, y, r, c = C("#fff6b0"), edge = C("#c8861c")) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) > r * 0.5 ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r >= 3) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  // 周期 48 のうち at から len コマだけ光る
  function twinkle(t, at, x, y, r = 5, c, edge, len = 10) {
    const k = (t - at + 48) % 48;
    if (k < len) spark(x, y, Math.sin(((k + 0.5) / len) * Math.PI) * r, c, edge);
  }

  const navy = R("0c0c2c 141c4c 1e2e70 2c4898 4470c0 70a0e0 b0d4f8");
  const silver = R("3c3c60 626890 9098b8 bcc6dc e4ecf8 ffffff");
  const goldc = R("6a3c0c a46c10 dca41c ffd438 fff088 fffce0");
  const starry = (x, y) => (noise(x * 0.09, y * 0.09) - 0.5) * 0.26 + (hash(x, y) > 0.975 ? 0.45 : 0) + brushed(y, x) * 0.3;
  function eight(cx, cy, r, r2, m) {
    for (let i = 0; i < 8; i++) {
      const a = (i * TAU) / 8 - TAU / 4, len = i & 1 ? r2 : r, w = i & 1 ? 0.55 : 0.42;
      const tip = [cx + Math.cos(a) * len, cy + Math.sin(a) * len];
      const lft = [cx + Math.cos(a - w) * r * 0.26, cy + Math.sin(a - w) * r * 0.26];
      const rgt = [cx + Math.cos(a + w) * r * 0.26, cy + Math.sin(a + w) * r * 0.26];
      const lit = 0.5 - (Math.cos(a) + Math.sin(a)) * 0.18;
      poly([[cx, cy], lft, tip], m, null, { b: lit + 0.32, g: 0, v: 0 });
      poly([[cx, cy], tip, rgt], m, null, { b: lit - 0.06, g: 0, v: 0 });
    }
  }
  function pauldron(s) {
    const X = (x) => 82 + s * x * 0.92;
    const shape = (p) => p.map(([x, y]) => [X(x), y]);
    // 下の札ほど幅を狭くした三段重ね。下縁は弧を描く銀の縁取り
    const lame = (cx, hw, top, bottom, sag) => {
      const make = (inset) => {
        const p = [];
        for (let i = 0; i <= 8; i++) { const u = i / 4 - 1; p.push([X(cx + u * (hw - inset)), top + inset + u * u * 6]); }
        for (let i = 8; i >= 0; i--) { const u = i / 4 - 1; p.push([X(cx + u * (hw - inset - 3)), bottom - inset * 1.4 + (1 - u * u) * sag]); }
        return p;
      };
      part(() => {
        poly(make(0), silver, brushed, { v: 3, g: 0.5 });
        poly(make(4.5), navy, starry, { v: 2, g: 0.62 });
      }, C("#14102c"), true);
    };
    lame(42, 21, 96, 114, 16);
    lame(43, 26, 76, 96, 14);
    part(() => {
      const dome = (inset) => {
        const p = [];
        for (let i = 0; i <= 16; i++) { const a = Math.PI + (i / 16) * Math.PI; p.push([X(44 + Math.cos(a) * (33 - inset)), 66 + Math.sin(a) * (38 - inset)]); }
        for (let i = 8; i >= 0; i--) { const u = i / 4 - 1; p.push([X(44 + u * (33 - inset)), 74 - inset * 1.3 + (1 - u * u) * 14]); }
        return p;
      };
      poly(dome(0), silver, brushed, { v: 3, g: 0.5 });
      poly(dome(5), navy, starry, { v: 2, g: 0.66 });
    }, C("#14102c"), true);
    part(() => {
      tube(shape([[30, 32], [46, 22], [62, 24], [74, 16]]).map((p, i) => [p[0], p[1], [4, 5, 3.5, 0.6][i]]), silver);
      for (const [x, y] of [[16, 69], [30, 82], [58, 82], [72, 69], [22, 93], [64, 93], [26, 112], [58, 112]]) { ell(X(x), y, 2.4, 2.4, goldc); }
      eight(X(44), 58, 20, 11, silver);
      ell(X(44), 58, 4, 4, R("0c4c8c 1c8cd0 4cc8f4 b8f4ff"));
      px(X(44) - 1, 56, W);
    }, C("#14102c"));
  }
  const art = (t) => {
    const br = Math.round(wave(t, 1) * 1.4);
    L("left", () => pauldron(-1), K, 0, br);
    L("right", () => pauldron(1), K, 0, br);
    const g = (1 + wave(t, 2)) / 2;
    part(() => {
      eight(82, 86 + br, 25 + g * 6, 14 + g * 4, goldc);
      ell(82, 86 + br, 6.5, 6.5, goldc);
      ell(82, 86 + br, 3, 3, R("c87c10 ffc830 fff090 ffffff"));
      px(81, 84 + br, W); px(80, 85 + br, W);
    }, C("#4a2408"), true);
    const stars = [[82, 40], [82, 130], [18, 24], [146, 126], [66, 146], [100, 18], [18, 134], [146, 28], [82, 60]];
    stars.forEach(([x, y], i) => twinkle(t, i * 5 + (i % 2) * 17, x, y, i < 2 ? 7 : 5.5, C("#d8ecff"), C("#3864b8"), 14));
    for (let i = 0; i < 16; i++) {
      const a = (i * TAU) / 16 + 0.2, r = 62 + (i % 3) * 3;
      if ((t + i * 7) % 24 < 15) part(() => dot(82 + Math.cos(a) * r, 82 + Math.sin(a) * r * 0.95, i % 4 === 0 ? 1.4 : 0.5, i % 3 ? C("#9cc8ff") : C("#ffe880")), C("#3850a0"));
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return celestial_compass_pauldrons_hi;
},
function(){
const night_blooming_jasmine_hi = (() => {
  // 夜香木の小枝　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), pool = [];
  const store = new Map(), hexes = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  const R = (s) => s.split(" ").map((h) => C("#" + h));
  const K = C("#2a1830"), W = C("#ffffff");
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
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // ramp は暗い順の色配列。明るさ l(0〜1) を網点まじりの段階にする
  function tone(m, l, x, y) {
    if (typeof m === "number") return m;
    return m[clamp(Math.floor(l * m.length + (bayer(x, y) - 0.5) * 0.55), 0, m.length - 1)];
  }

  // 質感（明るさの増減）
  const speck = (x, y) => (noise(x * 0.4, y * 0.4) - 0.5) * 0.1 + (hash(x, y) > 0.95 ? 0.12 : 0);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, r, c) {
    const q = r * r + r * 0.7;
    for (let j = -Math.ceil(r); j <= Math.ceil(r); j++)
      for (let i = -Math.ceil(r); i <= Math.ceil(r); i++) if (i * i + j * j <= q) px(Math.round(x) + i, Math.round(y) + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else dot(x, y, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 左上からの光
  function light(nx, ny, nz) {
    let l = 0.17 + 0.8 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
    if (ny > 0.3 && nx > 0 && nz < 0.55) l += 0.13;
    return l;
  }
  // 太さが変わる丸棒。pts は [x, y, 半径]。tex には (x, y, 長さ方向, 横方向) を渡す
  function tube(pts, m, tex) {
    let a = N, b = N, c = 0, d = 0, total = 0;
    const seg = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      a = Math.min(a, p[0] - p[2]); b = Math.min(b, p[1] - p[2]);
      c = Math.max(c, p[0] + p[2]); d = Math.max(d, p[1] + p[2]);
      if (i) {
        const o = pts[i - 1], vx = p[0] - o[0], vy = p[1] - o[1], len = Math.hypot(vx, vy) || 1;
        seg.push([o[0], o[1], vx, vy, o[2], p[2] - o[2], len, total]);
        total += len;
      }
    }
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        let best = 1.0001, hit = null, hs = 0, hw = 0;
        for (let i = 0; i < seg.length; i++) {
          const g = seg[i];
          let s = ((x - g[0]) * g[2] + (y - g[1]) * g[3]) / (g[6] * g[6]);
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - g[0] - s * g[2], ey = y - g[1] - s * g[3], w = g[4] + g[5] * s + 0.3, q = (ex * ex + ey * ey) / (w * w);
          if (q < best) { best = q; hit = g; hs = s; hw = w; }
        }
        if (!hit) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        const nx = (x - hit[0] - hs * hit[2]) / hw, ny = (y - hit[1] - hs * hit[3]) / hw;
        const along = hit[7] + hs * hit[6], side = (hit[2] * ny - hit[3] * nx) / hit[6];
        const l = light(nx, ny, Math.sqrt(Math.max(0, 1 - best)));
        px(x, y, tone(m, l + (tex ? tex(x, y, along, side) : 0), x, y));
      }
    }
  }
  function bez(a, b, c, d, r0, r1, n = 16) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t, k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      out.push([a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3, r0 + (r1 - r0) * t]);
    }
    return out;
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  // 面取り付きの多角形。b=基準の明るさ g=面内の勾配 v=面取り幅
  function poly(p, m, tex, o = {}) {
    const base = o.b === undefined ? 0.56 : o.b, g = o.g === undefined ? 0.36 : o.g, v = o.v === undefined ? 2 : o.v;
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const sy = clamp(y, b + 0.01, d - 0.01);
      for (let x = Math.round(a); x <= Math.round(c); x++) {
        const sx = clamp(x, a + 0.01, c - 0.01);
        if (!inside(p, sx, sy)) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        let l = base - g * (((x - a) / (c - a || 1)) * 0.4 + ((y - b) / (d - b || 1)) * 0.6 - 0.5);
        if (v) {
          if (!inside(p, sx - v * 0.6, sy - v)) l += 0.22;
          else if (!inside(p, sx + v * 0.6, sy + v)) l -= 0.22;
        }
        px(x, y, tone(m, l + (tex ? tex(x, y, x, y) : 0), x, y));
      }
    }
  }
  function build(draw) {
    const prev = cur, box = [bx0, by0, bx1, by1], temp = pool.pop() || new Uint32Array(N * N);
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const f = [], col = [], o = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { f.push(i); col.push(temp[i]); }
        else if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) o.push(i);
      }
    }
    for (let i = 0; i < f.length; i++) temp[f[i]] = 0;
    pool.push(temp);
    cur = prev; [bx0, by0, bx1, by1] = box;
    return { f, col, o };
  }
  function put(s, edge, dx, dy, shade) {
    const d = dy * N + dx;
    if (shade) {
      for (let i = 0; i < s.f.length; i++) {
        const j = s.f[i] + d + 3 * N + 2, c = cur[j];
        if (c) cur[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
      }
    }
    if (edge) for (let i = 0; i < s.o.length; i++) cur[s.o[i] + d] = edge;
    for (let i = 0; i < s.f.length; i++) cur[s.f[i] + d] = s.col[i];
    if (cur === main) return;
    for (const list of edge ? [s.f, s.o] : [s.f]) {
      for (let i = 0; i < list.length; i++) {
        const x = (list[i] + d) % N, y = ((list[i] + d) / N) | 0;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  // 一度だけ描いて使い回す部品
  function L(key, draw, edge = K, dx = 0, dy = 0, shade = false) {
    let s = store.get(key);
    if (!s) store.set(key, (s = build(draw)));
    put(s, edge, dx, dy, shade);
  }
  function part(draw, edge = K, shade = false) { put(build(draw), edge, 0, 0, shade); }
  // 周期 48 のうち at から len コマだけ光る

  const leafJ = R("082c24 0e4830 17683a 298a42 4cac48 84cc58 c4ec80");
  const stemJ = R("241820 40282c 604030 846038 a88448");
  const petal = R("588848 8cb860 bcdc80 dcf4a0 f4ffc4 ffffe8");
  function blade(x, y, a, len, wid) {
    const ca = Math.cos(a), sa = Math.sin(a), at = (u, v) => [x + u * ca - v * sa, y + u * sa + v * ca];
    const up = [], dn = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 10, w = Math.sin(Math.pow(u, 0.72) * Math.PI) * wid;
      up.push(at(u * len, -w + Math.sin(u * 3) * 2)); dn.push(at(u * len, w + Math.sin(u * 3) * 2));
    }
    const axis = [];
    for (let i = 0; i <= 10; i++) axis.push(at((i / 10) * len, Math.sin((i / 10) * 3) * 2));
    part(() => {
      poly(up.concat(axis.slice().reverse()), leafJ, (i, j) => (noise(i * 0.2, j * 0.2) - 0.5) * 0.12 + 0.07, { b: 0.55, g: 0.45, v: 1.5 });
      poly(axis.concat(dn.slice().reverse()), leafJ, (i, j) => (noise(i * 0.2, j * 0.2) - 0.5) * 0.12 - 0.12, { b: 0.55, g: 0.45, v: 1.5 });
      path(axis.slice(0, 10), leafJ[5]);
      for (let i = 2; i < 9; i += 2) {
        line(...axis[i], ...at(((i + 1.6) / 10) * len, -Math.sin(Math.pow((i + 1.6) / 10, 0.72) * Math.PI) * wid * 0.7), leafJ[4]);
        line(...axis[i], ...at(((i + 1.6) / 10) * len, Math.sin(Math.pow((i + 1.6) / 10, 0.72) * Math.PI) * wid * 0.7), leafJ[3]);
      }
    }, C("#06201c"), true);
  }
  function bloom(bx, by, x, y, open, rot) {
    part(() => {
      const mx = (bx + x) / 2 + 2, my = (by + y) / 2 + 2;
      tube([[bx, by, 1.2], [mx, my, 1.7], [x, y, 2.6]], petal, () => -0.18);
    }, C("#2c4c28"));
    part(() => {
      for (let i = 0; i < 5; i++) {
        const a = rot + (i * TAU) / 5, len = 4 + open * 7.5;
        tube([[x, y, 2.4], [x + Math.cos(a) * len * 0.55, y + Math.sin(a) * len * 0.55, 1.4 + open * 1.6], [x + Math.cos(a) * len, y + Math.sin(a) * len, 0.3]], petal, (i2, j, u) => 0.16 + u * 0.02);
        line(x, y, x + Math.cos(a) * len * 0.6, y + Math.sin(a) * len * 0.6, petal[2]);
      }
      dot(x, y, 2, C("#e8b828")); px(x - 1, y - 1, C("#fff4a0"));
    }, C("#3c6434"));
  }
  const flowers = [
    [[104, 46], [96, 22], [116, 18], [132, 30], [138, 52], [86, 34]],
    [[64, 70], [38, 52], [56, 40], [28, 72], [46, 76]],
    [[112, 80], [138, 80], [144, 102], [124, 104]],
  ];
  const art = (t) => {
    L("stem", () => {
      tube(bez([20, 150], [40, 112], [72, 100], [104, 46], 5, 2.2, 22), stemJ, speck);
      tube(bez([46, 120], [50, 98], [50, 80], [64, 70], 3, 1.5, 12), stemJ, speck);
      tube(bez([62, 103], [86, 100], [100, 86], [112, 80], 3, 1.5, 12), stemJ, speck);
    });
    L("leaves", () => {
      blade(76, 82, -0.55, 42, 13); blade(50, 110, 3.45, 38, 13); blade(58, 106, 0.55, 44, 14);
      blade(40, 122, 4.15, 34, 11); blade(92, 66, 3.75, 38, 12); blade(84, 95, 0.95, 36, 12);
      blade(34, 133, 0.12, 40, 12); blade(100, 54, 0.4, 36, 11); blade(56, 72, 2.5, 30, 10);
    }, 0);
    const open = (1 - Math.cos((t / 48) * TAU)) / 2;
    const q = Math.round(open * 10);
    L("bloom" + q, () => {
      flowers.forEach((list, g) => {
        const [bx, by] = list[0];
        list.slice(1).forEach(([x, y], i) => bloom(bx, by, x, y, q / 10, g * 0.7 + i * 0.45 - 1.4));
      });
    }, 0);
    for (let i = 0; i < 18; i++) {
      const k = ((t + i * 19) % 48) / 48;
      const x = 18 + hash(i, 5) * 128 + Math.sin(k * TAU + i) * 5, y = 22 + hash(i, 8) * 100 - k * 14;
      const r = Math.sin(k * Math.PI);
      if (r > 0.35) part(() => { dot(x, y, r > 0.8 ? 1.2 : 0.5, C("#fff8b0")); if (r > 0.75 && i % 3 === 0) { px(x - 3, y, C("#e8ec70")); px(x + 3, y, C("#e8ec70")); px(x, y - 3, C("#e8ec70")); px(x, y + 3, C("#e8ec70")); } }, C("#7c9030"));
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return night_blooming_jasmine_hi;
},
function(){
const watchmaker_case_knife_hi = (() => {
  // 時計師の裏蓋こじ開け　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), pool = [];
  const store = new Map(), hexes = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  const R = (s) => s.split(" ").map((h) => C("#" + h));
  const K = C("#2a1830"), W = C("#ffffff");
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
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // ramp は暗い順の色配列。明るさ l(0〜1) を網点まじりの段階にする
  function tone(m, l, x, y) {
    if (typeof m === "number") return m;
    return m[clamp(Math.floor(l * m.length + (bayer(x, y) - 0.5) * 0.55), 0, m.length - 1)];
  }

  // 質感（明るさの増減）
  const speck = (x, y) => (noise(x * 0.4, y * 0.4) - 0.5) * 0.1 + (hash(x, y) > 0.95 ? 0.12 : 0);
  const brushed = (x, y) => (noise(x * 0.05, y * 1.1) - 0.5) * 0.15;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, r, c) {
    const q = r * r + r * 0.7;
    for (let j = -Math.ceil(r); j <= Math.ceil(r); j++)
      for (let i = -Math.ceil(r); i <= Math.ceil(r); i++) if (i * i + j * j <= q) px(Math.round(x) + i, Math.round(y) + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else dot(x, y, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 左上からの光
  function light(nx, ny, nz) {
    let l = 0.17 + 0.8 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
    if (ny > 0.3 && nx > 0 && nz < 0.55) l += 0.13;
    return l;
  }
  function ell(cx, cy, rx, ry, m, tex, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), q = Math.max(rx, ry) + 1;
    for (let y = Math.ceil(cy - q); y <= cy + q; y++) {
      for (let x = Math.ceil(cx - q); x <= cx + q; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        const l = light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d));
        px(x, y, tone(m, l + (tex ? tex(x, y, u, v) : 0), x, y));
      }
    }
  }
  // 太さが変わる丸棒。pts は [x, y, 半径]。tex には (x, y, 長さ方向, 横方向) を渡す
  function tube(pts, m, tex) {
    let a = N, b = N, c = 0, d = 0, total = 0;
    const seg = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      a = Math.min(a, p[0] - p[2]); b = Math.min(b, p[1] - p[2]);
      c = Math.max(c, p[0] + p[2]); d = Math.max(d, p[1] + p[2]);
      if (i) {
        const o = pts[i - 1], vx = p[0] - o[0], vy = p[1] - o[1], len = Math.hypot(vx, vy) || 1;
        seg.push([o[0], o[1], vx, vy, o[2], p[2] - o[2], len, total]);
        total += len;
      }
    }
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        let best = 1.0001, hit = null, hs = 0, hw = 0;
        for (let i = 0; i < seg.length; i++) {
          const g = seg[i];
          let s = ((x - g[0]) * g[2] + (y - g[1]) * g[3]) / (g[6] * g[6]);
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - g[0] - s * g[2], ey = y - g[1] - s * g[3], w = g[4] + g[5] * s + 0.3, q = (ex * ex + ey * ey) / (w * w);
          if (q < best) { best = q; hit = g; hs = s; hw = w; }
        }
        if (!hit) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        const nx = (x - hit[0] - hs * hit[2]) / hw, ny = (y - hit[1] - hs * hit[3]) / hw;
        const along = hit[7] + hs * hit[6], side = (hit[2] * ny - hit[3] * nx) / hit[6];
        const l = light(nx, ny, Math.sqrt(Math.max(0, 1 - best)));
        px(x, y, tone(m, l + (tex ? tex(x, y, along, side) : 0), x, y));
      }
    }
  }
  function bez(a, b, c, d, r0, r1, n = 16) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t, k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      out.push([a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3, r0 + (r1 - r0) * t]);
    }
    return out;
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  // 面取り付きの多角形。b=基準の明るさ g=面内の勾配 v=面取り幅
  function poly(p, m, tex, o = {}) {
    const base = o.b === undefined ? 0.56 : o.b, g = o.g === undefined ? 0.36 : o.g, v = o.v === undefined ? 2 : o.v;
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const sy = clamp(y, b + 0.01, d - 0.01);
      for (let x = Math.round(a); x <= Math.round(c); x++) {
        const sx = clamp(x, a + 0.01, c - 0.01);
        if (!inside(p, sx, sy)) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        let l = base - g * (((x - a) / (c - a || 1)) * 0.4 + ((y - b) / (d - b || 1)) * 0.6 - 0.5);
        if (v) {
          if (!inside(p, sx - v * 0.6, sy - v)) l += 0.22;
          else if (!inside(p, sx + v * 0.6, sy + v)) l -= 0.22;
        }
        px(x, y, tone(m, l + (tex ? tex(x, y, x, y) : 0), x, y));
      }
    }
  }
  function build(draw) {
    const prev = cur, box = [bx0, by0, bx1, by1], temp = pool.pop() || new Uint32Array(N * N);
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const f = [], col = [], o = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { f.push(i); col.push(temp[i]); }
        else if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) o.push(i);
      }
    }
    for (let i = 0; i < f.length; i++) temp[f[i]] = 0;
    pool.push(temp);
    cur = prev; [bx0, by0, bx1, by1] = box;
    return { f, col, o };
  }
  function put(s, edge, dx, dy, shade) {
    const d = dy * N + dx;
    if (shade) {
      for (let i = 0; i < s.f.length; i++) {
        const j = s.f[i] + d + 3 * N + 2, c = cur[j];
        if (c) cur[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
      }
    }
    if (edge) for (let i = 0; i < s.o.length; i++) cur[s.o[i] + d] = edge;
    for (let i = 0; i < s.f.length; i++) cur[s.f[i] + d] = s.col[i];
    if (cur === main) return;
    for (const list of edge ? [s.f, s.o] : [s.f]) {
      for (let i = 0; i < list.length; i++) {
        const x = (list[i] + d) % N, y = ((list[i] + d) / N) | 0;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  // 一度だけ描いて使い回す部品
  function L(key, draw, edge = K, dx = 0, dy = 0, shade = false) {
    let s = store.get(key);
    if (!s) store.set(key, (s = build(draw)));
    put(s, edge, dx, dy, shade);
  }
  function part(draw, edge = K, shade = false) { put(build(draw), edge, 0, 0, shade); }
  function spark(x, y, r, c = C("#fff6b0"), edge = C("#c8861c")) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) > r * 0.5 ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r >= 3) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  // 周期 48 のうち at から len コマだけ光る
  function twinkle(t, at, x, y, r = 5, c, edge, len = 10) {
    const k = (t - at + 48) % 48;
    if (k < len) spark(x, y, Math.sin(((k + 0.5) / len) * Math.PI) * r, c, edge);
  }

  const red = R("3c0612 6c0c1c a0142a d42a34 f4503c ff8c68 ffd0b0");
  const steel = R("30304a 50547a 7a82a4 a8b2cc d4ddec f4f8ff ffffff");
  const brass = R("482808 7c4c10 b07c1c dcb030 ffdc5c fff4a8 fffce4");
  const dial = R("6c6478 948ca0 bcb4c4 e0dae4 f8f6fa");
  const at = (u, v) => [26 + u * 0.707 + v * 0.707, 138 - u * 0.707 + v * 0.707];
  const pts = (list) => list.map(([u, v]) => at(u, v));
  function gear(cx, cy, r, teeth, ang, m) {
    part(() => {
      for (let y = -r - 3; y <= r + 3; y++) for (let x = -r - 3; x <= r + 3; x++) {
        const d = Math.hypot(x, y), a = Math.atan2(y, x) - ang;
        const edge = r + (Math.cos(a * teeth) > 0.1 ? 2.2 : 0);
        if (d > edge) continue;
        const spoke = d < r - 2.5 && d > 3.5 && Math.abs(Math.sin(a * 2)) > 0.32;
        if (spoke) continue;
        px(cx + x, cy + y, tone(m, 0.58 - (x + y) / (r * 3.2) + (Math.abs(d - r + 2) < 0.8 ? -0.25 : 0), cx + x, cy + y));
      }
      dot(cx, cy, 1.8, C("#d42a34")); px(cx - 1, cy - 1, C("#ffd0d8"));
    }, C("#2c1808"));
  }
  const art = (t) => {
    const lift = (1 - Math.cos((t / 48) * TAU)) / 2;
    L("case", () => {
      ell(114, 108, 35, 35, brass, brushed);
      ell(114, 108, 30, 30, brass, (x, y, u, v) => (u + v) * 0.55 - 0.16);
      ell(114, 108, 27, 27, R("241418 3c2420 5c382c 7c5038"), (x, y) => (hash(x >> 1, y >> 1) - 0.5) * 0.3);
      ell(114, 70, 5, 6, brass); ell(114, 67, 8, 3.5, brass, (x) => (x % 2 ? -0.2 : 0.1));
      for (let i = 0; i < 40; i++) { const a = (i * TAU) / 40; px(114 + Math.cos(a) * 33, 108 + Math.sin(a) * 33, brass[i % 2 ? 5 : 1]); }
    }, C("#2c1808"), 0, 0, true);
    gear(104, 100, 12, 12, (t / 48) * TAU / 6, brass);
    gear(125, 112, 9, 9, -(t / 48) * TAU / 4.5, steel);
    gear(105, 122, 7, 8, (t / 48) * TAU / 4, brass);
    part(() => {
      const a = Math.sin((t / 48) * TAU * 4) * 1.6;
      for (let k = 0; k < TAU; k += 0.05) { px(125 + Math.cos(k) * 9, 93 + Math.sin(k) * 9, brass[4]); px(125 + Math.cos(k) * 8, 93 + Math.sin(k) * 8, brass[3]); }
      for (let i = 0; i < 3; i++) line(125, 93, 125 + Math.cos(a + i * 2.094) * 8, 93 + Math.sin(a + i * 2.094) * 8, brass[5]);
      for (let k = 0; k < 14; k += 0.15) px(125 + Math.cos(k + a * 0.3) * k * 0.3, 93 + Math.sin(k + a * 0.3) * k * 0.3, steel[2]);
      dot(125, 93, 1.5, C("#d42a34"));
    }, C("#2c1808"));
    L("bridge", () => {
      tube(bez([100, 132], [112, 118], [122, 130], [134, 122], 3, 3, 10), steel, brushed);
      for (const [x, y] of [[102, 131], [132, 122], [96, 108], [118, 88]]) { ell(x, y, 2.6, 2.6, steel); line(x - 1, y + 1, x + 1, y - 1, steel[0]); }
    }, C("#2c1808"));
    part(() => {
      const rx = 33 - lift * 5, ry = 9 + lift * 3, cy = 144 - lift * 2;
      ell(114, cy - 1, rx, ry * 0.7, brass, brushed);
      ell(114, cy - 2, rx - 5, ry * 0.7 - 2.5, brass, (x, y, u, v) => u * 0.3 + 0.1);
    }, C("#2c1808"));
    L("tool", () => {
      tube([[...at(8, 0), 9], [...at(16, 0), 13], [...at(36, 0), 15.5], [...at(58, 0), 11], [...at(68, 0), 9]], red, (x, y, u, v) => (v > -0.62 && v < -0.34 && u > 12 && u < 56 ? 0.3 : 0) + speck(x, y) * 0.4);
      ell(...at(6, 0), 8, 8, red);
      for (const u of [19, 24]) path(pts([[u, -12], [u + 2.5, 0], [u, 12]]), red[1], 2);
    }, K, 0, 0, true);
    L("ferrule", () => {
      tube([[...at(68, 0), 10], [...at(84, 0), 10]], brass, (x, y, u) => (Math.floor(u) % 5 === 0 ? -0.3 : 0.04));
      tube([[...at(83, 0), 7], [...at(92, 0), 6.5]], brass);
    });
    L("blade", () => {
      const p = pts([[91, -6], [106, -6.5], [116, -10], [130, -10.5], [139, -7], [142, 0], [139, 7], [130, 10.5], [116, 10], [106, 6.5], [91, 6]]);
      poly(p, steel, (x, y) => brushed(x + y, x - y) * 0.8, { b: 0.62, v: 3, g: 0.45 });
      path(pts([[93, 0], [120, 0]]), steel[2], 2);
      path(pts([[93, -2], [121, -2]]), steel[5]);
      path(pts([[126, -8], [137, -5], [140, 0], [137, 5]]), steel[6], 2);
    }, C("#20203a"), 0, 0, true);
    const s = 60 + ((t % 24) / 24) * 130;
    if (s < 146) {
      for (let v = -10; v <= 10; v++) for (let w = 0; w < 6; w++) {
        const [x, y] = at(s + w + v * 0.6, v), i = Math.round(y) * N + Math.round(x);
        if (s > 90 && i >= 0 && steel.includes(main[i])) main[i] = w > 1 && w < 4 ? W : steel[5];
      }
    }
    twinkle(t, 14, 127, 37, 9, C("#e0f4ff"), C("#50547a"), 12);
    twinkle(t, 34, 90, 82, 6, C("#fff4a8"), C("#7c4c10"));
    twinkle(t, 2, 46, 110, 5, C("#ffd0b0"), C("#6c0c1c"));
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return watchmaker_case_knife_hi;
},
function(){
const mon_marimo_moss_sprite_hi = (() => {
  // マリモの妖精　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), pool = [];
  const store = new Map(), hexes = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  const R = (s) => s.split(" ").map((h) => C("#" + h));
  const K = C("#2a1830"), W = C("#ffffff");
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
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // ramp は暗い順の色配列。明るさ l(0〜1) を網点まじりの段階にする
  function tone(m, l, x, y) {
    if (typeof m === "number") return m;
    return m[clamp(Math.floor(l * m.length + (bayer(x, y) - 0.5) * 0.55), 0, m.length - 1)];
  }
  const wave = (t, k = 1, ph = 0) => Math.sin((t / 48) * TAU * k + ph);

  // 質感（明るさの増減）
  const speck = (x, y) => (noise(x * 0.4, y * 0.4) - 0.5) * 0.1 + (hash(x, y) > 0.95 ? 0.12 : 0);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, r, c) {
    const q = r * r + r * 0.7;
    for (let j = -Math.ceil(r); j <= Math.ceil(r); j++)
      for (let i = -Math.ceil(r); i <= Math.ceil(r); i++) if (i * i + j * j <= q) px(Math.round(x) + i, Math.round(y) + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else dot(x, y, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 左上からの光
  function light(nx, ny, nz) {
    let l = 0.17 + 0.8 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
    if (ny > 0.3 && nx > 0 && nz < 0.55) l += 0.13;
    return l;
  }
  function ell(cx, cy, rx, ry, m, tex, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), q = Math.max(rx, ry) + 1;
    for (let y = Math.ceil(cy - q); y <= cy + q; y++) {
      for (let x = Math.ceil(cx - q); x <= cx + q; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        const l = light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d));
        px(x, y, tone(m, l + (tex ? tex(x, y, u, v) : 0), x, y));
      }
    }
  }
  // 太さが変わる丸棒。pts は [x, y, 半径]。tex には (x, y, 長さ方向, 横方向) を渡す
  function tube(pts, m, tex) {
    let a = N, b = N, c = 0, d = 0, total = 0;
    const seg = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      a = Math.min(a, p[0] - p[2]); b = Math.min(b, p[1] - p[2]);
      c = Math.max(c, p[0] + p[2]); d = Math.max(d, p[1] + p[2]);
      if (i) {
        const o = pts[i - 1], vx = p[0] - o[0], vy = p[1] - o[1], len = Math.hypot(vx, vy) || 1;
        seg.push([o[0], o[1], vx, vy, o[2], p[2] - o[2], len, total]);
        total += len;
      }
    }
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        let best = 1.0001, hit = null, hs = 0, hw = 0;
        for (let i = 0; i < seg.length; i++) {
          const g = seg[i];
          let s = ((x - g[0]) * g[2] + (y - g[1]) * g[3]) / (g[6] * g[6]);
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - g[0] - s * g[2], ey = y - g[1] - s * g[3], w = g[4] + g[5] * s + 0.3, q = (ex * ex + ey * ey) / (w * w);
          if (q < best) { best = q; hit = g; hs = s; hw = w; }
        }
        if (!hit) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        const nx = (x - hit[0] - hs * hit[2]) / hw, ny = (y - hit[1] - hs * hit[3]) / hw;
        const along = hit[7] + hs * hit[6], side = (hit[2] * ny - hit[3] * nx) / hit[6];
        const l = light(nx, ny, Math.sqrt(Math.max(0, 1 - best)));
        px(x, y, tone(m, l + (tex ? tex(x, y, along, side) : 0), x, y));
      }
    }
  }
  function bez(a, b, c, d, r0, r1, n = 16) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t, k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      out.push([a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3, r0 + (r1 - r0) * t]);
    }
    return out;
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  // 面取り付きの多角形。b=基準の明るさ g=面内の勾配 v=面取り幅
  function poly(p, m, tex, o = {}) {
    const base = o.b === undefined ? 0.56 : o.b, g = o.g === undefined ? 0.36 : o.g, v = o.v === undefined ? 2 : o.v;
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const sy = clamp(y, b + 0.01, d - 0.01);
      for (let x = Math.round(a); x <= Math.round(c); x++) {
        const sx = clamp(x, a + 0.01, c - 0.01);
        if (!inside(p, sx, sy)) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        let l = base - g * (((x - a) / (c - a || 1)) * 0.4 + ((y - b) / (d - b || 1)) * 0.6 - 0.5);
        if (v) {
          if (!inside(p, sx - v * 0.6, sy - v)) l += 0.22;
          else if (!inside(p, sx + v * 0.6, sy + v)) l -= 0.22;
        }
        px(x, y, tone(m, l + (tex ? tex(x, y, x, y) : 0), x, y));
      }
    }
  }
  function build(draw) {
    const prev = cur, box = [bx0, by0, bx1, by1], temp = pool.pop() || new Uint32Array(N * N);
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const f = [], col = [], o = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { f.push(i); col.push(temp[i]); }
        else if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) o.push(i);
      }
    }
    for (let i = 0; i < f.length; i++) temp[f[i]] = 0;
    pool.push(temp);
    cur = prev; [bx0, by0, bx1, by1] = box;
    return { f, col, o };
  }
  function put(s, edge, dx, dy, shade) {
    const d = dy * N + dx;
    if (shade) {
      for (let i = 0; i < s.f.length; i++) {
        const j = s.f[i] + d + 3 * N + 2, c = cur[j];
        if (c) cur[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
      }
    }
    if (edge) for (let i = 0; i < s.o.length; i++) cur[s.o[i] + d] = edge;
    for (let i = 0; i < s.f.length; i++) cur[s.f[i] + d] = s.col[i];
    if (cur === main) return;
    for (const list of edge ? [s.f, s.o] : [s.f]) {
      for (let i = 0; i < list.length; i++) {
        const x = (list[i] + d) % N, y = ((list[i] + d) / N) | 0;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  // 一度だけ描いて使い回す部品
  function L(key, draw, edge = K, dx = 0, dy = 0, shade = false) {
    let s = store.get(key);
    if (!s) store.set(key, (s = build(draw)));
    put(s, edge, dx, dy, shade);
  }
  function part(draw, edge = K, shade = false) { put(build(draw), edge, 0, 0, shade); }
  // 周期 48 のうち at から len コマだけ光る

  const moss = R("062a1c 0c4424 14622a 26842e 46a632 78c63c b0e254 e0f888");
  const bubble = R("4a98c4 80c8e4 b8ecf8 e8fcff");
  function fuzz() {
    const cx = 82, cy = 94;
    for (let y = 36; y <= 152; y++) for (let x = 24; x <= 140; x++) {
      const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      const r = 50 + (noise(a * 17 + 40, 1) - 0.5) * 7 + (noise(x * 0.5, y * 0.5) - 0.5) * 5;
      if (d > r) continue;
      const nx = dx / 52, ny = dy / 52, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      px(x, y, tone(moss, light(nx, ny, nz) * 0.86 + 0.05 + (noise(x * 0.16, y * 0.16) - 0.5) * 0.3 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.16, x, y));
    }
    for (let i = 0; i < 520; i++) {
      const a = i * 2.39996, q = Math.sqrt((i + 0.5) / 520), x = cx + Math.cos(a) * q * 49, y = cy + Math.sin(a) * q * 49;
      const lit = light(Math.cos(a) * q, Math.sin(a) * q, Math.sqrt(1 - q * q * 0.96));
      const k = clamp(Math.floor(lit * 6 + (hash(i, 2) - 0.4) * 2.4), 0, 6);
      const b = a + (hash(i, 5) - 0.5) * 2;
      line(x, y, x + Math.cos(b) * 3.2, y + Math.sin(b) * 3.2, moss[k + 1]);
      px(x + Math.cos(b) * -1, y + Math.sin(b) * -1 + 1, moss[Math.max(0, k - 1)]);
    }
  }
  function orb(x, y, r) {
    part(() => {
      for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) {
        const d = Math.hypot(i, j) / (r + 0.3);
        if (d > 1) continue;
        px(x + i, y + j, bubble[d > 0.72 ? (i + j > 0 ? 1 : 2) : i + j > r * 0.4 ? 3 : 2]);
      }
      dot(x - r * 0.35, y - r * 0.35, r * 0.2, W);
    }, C("#1c5c84"));
  }
  const art = (t) => {
    const bob = Math.round(wave(t, 1) * 5);
    part(() => {
      for (let k = 0; k < 3; k++) {
        const rx = 30 + k * 13 - bob * 1.2, y = 149 + k * 2;
        for (let x = -rx; x <= rx; x++) if ((x + k * 9 + t) % 16 < 10 && Math.abs(x) > rx * 0.25 * k) px(82 + x, y + Math.sin(x * 0.16 + (t / 48) * TAU * 2) * 1.2, bubble[k === 1 ? 1 : 0]);
      }
    }, 0);
    L("body", fuzz, C("#04180c"), 0, bob);
    const sway = Math.round(wave(t, 2, 0.6) * 3);
    part(() => {
      const y = bob;
      tube(bez([84, 47 + y], [84, 34 + y], [88, 30 + y], [94 + sway, 27 + y], 2.8, 2, 8), moss);
      const lx = 94 + sway, ly = 27 + y;
      poly([[lx, ly], [lx + 7, ly - 11], [lx + 19, ly - 14], [lx + 30, ly - 11 + sway], [lx + 22, ly + 1], [lx + 10, ly + 5]], moss, speck, { b: 0.76, v: 2 });
      path([[lx, ly], [lx + 14, ly - 5], [lx + 27, ly - 10 + sway]], moss[3]);
      for (const k of [8, 15]) { line(lx + k, ly - 3, lx + k + 4, ly - 9, moss[4]); line(lx + k, ly - 3, lx + k + 6, ly, moss[4]); }
    }, C("#04180c"));
    const shut = t > 30 && t < 35;
    part(() => {
      for (const x of [64, 100]) {
        const y = 88 + bob;
        if (shut) { for (let i = -7; i <= 7; i++) rect(x + i, y + Math.round(2 - (i * i) / 20), 1, 2, C("#0c2414")); continue; }
        ell(x, y, 8, 10, C("#0c1c14"));
        ell(x, y + 3, 5.5, 5.5, C("#2c4c28")); ell(x, y + 1, 4, 5, C("#0c1c14"));
        ell(x - 2.5, y - 4, 2.8, 3, W); dot(x + 3, y + 4, 1.3, C("#d0f8d8"));
      }
    }, C("#04180c"));
    part(() => {
      const y = 103 + bob;
      for (let i = -11; i <= 11; i++) {
        const top = y + Math.round((i * i) / 60), bot = y + Math.round(10 * Math.sqrt(1 - (i * i) / 125));
        for (let j = top; j <= bot; j++) px(82 + i, j, j > y + 6 && Math.abs(i) < 7 ? C("#ff7c88") : C("#6c1c30"));
      }
    }, C("#14200c"));
    for (const x of [50, 114]) {
      for (let j = -4; j <= 4; j++) for (let i = -8; i <= 8; i++) {
        const q = (i * i) / 64 + (j * j) / 18;
        if (q < 1 && (q < 0.4 || (i + j) % 2 === 0)) px(x + i, 102 + j + bob, q < 0.4 ? C("#ff8c94") : C("#f46c80"));
      }
      for (const i of [-4, 0, 4]) line(x + i, 104 + bob, x + i + 2, 100 + bob, C("#ffc4c0"));
    }
    orb(45, 70 + bob, 6); orb(55, 58 + bob, 3); orb(119, 74 + bob, 4.5); orb(109, 128 + bob, 5.5); orb(40, 112 + bob, 3); orb(118, 116 + bob, 2.5);
    for (let i = 0; i < 7; i++) {
      const k = ((t + i * 21) % 48) / 48;
      const x = [20, 140, 30, 134, 18, 146, 48][i] + Math.sin(k * TAU * 2 + i) * 3, y = 138 - k * 96;
      const r = (2 + (i % 3) * 2) * Math.min(1, Math.sin(k * Math.PI) * 2);
      if (r > 0.8) orb(x, y, r);
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_marimo_moss_sprite_hi;
},
function(){
const bus_shelter_glass_bench_hi = (() => {
  // ガラス屋根のバス待合　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), pool = [];
  const store = new Map(), hexes = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  const R = (s) => s.split(" ").map((h) => C("#" + h));
  const K = C("#2a1830"), W = C("#ffffff");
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
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // ramp は暗い順の色配列。明るさ l(0〜1) を網点まじりの段階にする
  function tone(m, l, x, y) {
    if (typeof m === "number") return m;
    return m[clamp(Math.floor(l * m.length + (bayer(x, y) - 0.5) * 0.55), 0, m.length - 1)];
  }
  const wave = (t, k = 1, ph = 0) => Math.sin((t / 48) * TAU * k + ph);

  // 質感（明るさの増減）
  const stone = (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.22 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.07 ? -0.13 : 0);
  const woodH = (x, y) => {
    const w = y * 0.27 + noise(x * 0.045, y * 0.11) * 3.4, f = w - Math.floor(w);
    return (f < 0.17 ? -0.17 : f < 0.3 ? 0.07 : 0) + (noise(x * 0.16, y * 1.3) - 0.5) * 0.11;
  };
  const brushed = (x, y) => (noise(x * 0.05, y * 1.1) - 0.5) * 0.15;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, r, c) {
    const q = r * r + r * 0.7;
    for (let j = -Math.ceil(r); j <= Math.ceil(r); j++)
      for (let i = -Math.ceil(r); i <= Math.ceil(r); i++) if (i * i + j * j <= q) px(Math.round(x) + i, Math.round(y) + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else dot(x, y, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 左上からの光
  // 太さが変わる丸棒。pts は [x, y, 半径]。tex には (x, y, 長さ方向, 横方向) を渡す
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  // 面取り付きの多角形。b=基準の明るさ g=面内の勾配 v=面取り幅
  function poly(p, m, tex, o = {}) {
    const base = o.b === undefined ? 0.56 : o.b, g = o.g === undefined ? 0.36 : o.g, v = o.v === undefined ? 2 : o.v;
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const sy = clamp(y, b + 0.01, d - 0.01);
      for (let x = Math.round(a); x <= Math.round(c); x++) {
        const sx = clamp(x, a + 0.01, c - 0.01);
        if (!inside(p, sx, sy)) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        let l = base - g * (((x - a) / (c - a || 1)) * 0.4 + ((y - b) / (d - b || 1)) * 0.6 - 0.5);
        if (v) {
          if (!inside(p, sx - v * 0.6, sy - v)) l += 0.22;
          else if (!inside(p, sx + v * 0.6, sy + v)) l -= 0.22;
        }
        px(x, y, tone(m, l + (tex ? tex(x, y, x, y) : 0), x, y));
      }
    }
  }
  function rr(x, y, w, h, r) {
    const p = [];
    const corner = [[x + w - r, y + r, -0.25], [x + w - r, y + h - r, 0], [x + r, y + h - r, 0.25], [x + r, y + r, 0.5]];
    for (const [cx, cy, s] of corner)
      for (let i = 0; i <= 5; i++) { const a = (s + i / 20) * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }
  function build(draw) {
    const prev = cur, box = [bx0, by0, bx1, by1], temp = pool.pop() || new Uint32Array(N * N);
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const f = [], col = [], o = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { f.push(i); col.push(temp[i]); }
        else if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) o.push(i);
      }
    }
    for (let i = 0; i < f.length; i++) temp[f[i]] = 0;
    pool.push(temp);
    cur = prev; [bx0, by0, bx1, by1] = box;
    return { f, col, o };
  }
  function put(s, edge, dx, dy, shade) {
    const d = dy * N + dx;
    if (shade) {
      for (let i = 0; i < s.f.length; i++) {
        const j = s.f[i] + d + 3 * N + 2, c = cur[j];
        if (c) cur[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
      }
    }
    if (edge) for (let i = 0; i < s.o.length; i++) cur[s.o[i] + d] = edge;
    for (let i = 0; i < s.f.length; i++) cur[s.f[i] + d] = s.col[i];
    if (cur === main) return;
    for (const list of edge ? [s.f, s.o] : [s.f]) {
      for (let i = 0; i < list.length; i++) {
        const x = (list[i] + d) % N, y = ((list[i] + d) / N) | 0;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  // 一度だけ描いて使い回す部品
  function L(key, draw, edge = K, dx = 0, dy = 0, shade = false) {
    let s = store.get(key);
    if (!s) store.set(key, (s = build(draw)));
    put(s, edge, dx, dy, shade);
  }
  function part(draw, edge = K, shade = false) { put(build(draw), edge, 0, 0, shade); }
  function spark(x, y, r, c = C("#fff6b0"), edge = C("#c8861c")) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) > r * 0.5 ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r >= 3) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  // 周期 48 のうち at から len コマだけ光る
  function twinkle(t, at, x, y, r = 5, c, edge, len = 10) {
    const k = (t - at + 48) % 48;
    if (k < len) spark(x, y, Math.sin(((k + 0.5) / len) * Math.PI) * r, c, edge);
  }

  const blue = R("081440 102668 1c3c94 2c5cc0 4c84e0 84b4f4 c4dcff");
  const glassR = R("3c70a8 5c98cc 84c0e4 acdcf4 d4f2fc ffffff");
  const woodR = R("3c1a10 682c14 94441a c06424 e48c34 fcb854 ffe090");
  const pave = R("2c2840 444058 645e78 88829c b0acc0");
  const lamp = R("a8701c e0a828 ffd850 fff098 fffce0");
  function post(x, y0, y1) {
    poly(rr(x, y0, 6, y1 - y0, 2), blue, (i) => (i === x + 1 ? 0.3 : i > x + 3 ? -0.18 : 0), { b: 0.55 });
  }
  const roofY = (x) => 34 + Math.pow((x - 82) / 70, 2) * 14;
  const art = (t) => {
    const glow = (1 + wave(t, 2)) / 2;
    L("floor", () => {
      poly([[18, 136], [146, 136], [154, 152], [10, 152]], pave, (x, y) => stone(x, y) * 0.5 + ((x + (y >> 3) * 9) % 22 === 0 || y === 144 ? -0.3 : 0), { b: 0.62 });
    });
    L("glass", () => {
      for (let x = 24; x <= 108; x += 2 - 1) for (let y = Math.round(roofY(x)) + 8; y <= 122; y++) {
        const s = (x + y * 0.8) % 56;
        px(x, y, tone(glassR, 0.62 - (y - 40) * 0.0032 + (s < 9 ? 0.26 : s > 14 && s < 18 ? 0.2 : 0), x, y));
      }
      for (let y = 114; y < 118; y++) line(24, y, 108, y, blue[y === 114 ? 5 : 3]);
    }, C("#102668"));
    L("frame", () => {
      for (const x of [22, 64, 105]) post(x, roofY(x) + 4, 142);
      poly(rr(22, 54, 89, 5, 2), blue, null, { b: 0.66 });
      post(140, roofY(140) + 4, 140);
    });
    L("bench", () => {
      for (const x of [34, 92]) { post(x, 108, 140); poly([[x - 4, 138], [x + 10, 138], [x + 12, 143], [x - 6, 143]], pave); }
      for (const y of [86, 95]) poly(rr(28, y, 76, 8, 2), woodR, woodH, { b: 0.58 });
      poly([[30, 109], [102, 109], [106, 118], [26, 118]], woodR, woodH, { b: 0.72 });
      poly(rr(26, 117, 80, 7, 2), woodR, woodH, { b: 0.46 });
      line(28, 112, 104, 112, woodR[1]); line(27, 115, 105, 115, woodR[1]);
      for (const x of [33, 99]) for (const y of [90, 99, 120]) { dot(x, y, 1, C("#d4dcec")); px(x + 1, y + 1, C("#44485c")); }
    }, K, 0, 0, true);
    L("sign", () => {
      poly(rr(112, 58, 29, 66, 4), blue, brushed, { v: 3 });
      poly(rr(115, 62, 23, 54, 2), lamp, null, { b: 0.86, g: 0.2, v: 1 });
    }, K, 0, 0, true);
    part(() => {
      path([[119, 68], [119, 82], [128, 90], [128, 110]], C("#e0344c"), 2);
      path([[133, 68], [133, 76], [123, 86], [123, 100], [133, 110]], C("#24a05c"), 2);
      path([[117, 96], [126, 96], [135, 88]], C("#2c74d8"), 2);
      for (const [x, y] of [[119, 74], [119, 82], [128, 92], [128, 104], [133, 72], [123, 92], [133, 110], [126, 96]]) { dot(x, y, 2, W); px(x, y, C("#2a1830")); }
      if (t % 24 < 14) { dot(128, 100, 3, C("#ff5060")); px(127, 99, W); }
    }, 0);
    part(() => {
      for (let x = 115; x < 138; x++) if ((x + 64 - t * 2) % 16 < 5) px(x, 113, C("#d88c20"));
    }, 0);
    if (glow > 0.3) {
      for (let y = 54; y <= 128; y++) for (let x = 108; x <= 145; x++) {
        const i = y * N + x;
        if (main[i]) continue;
        const d = Math.max(112 - x, x - 140, 58 - y, y - 123);
        if (d > 0 && d <= 1 + glow * 3 && bayer(x, y) < 0.75 - d * 0.14) main[i] = lamp[d < 2 ? 2 : 1];
      }
    }
    L("roof", () => {
      const top = [], bot = [];
      for (let x = 10; x <= 154; x += 8) { top.push([x, roofY(x) - 13]); bot.push([x, roofY(x) + 3]); }
      poly(top.concat(bot.reverse()), glassR, (x, y) => { const d = y - roofY(x); return (d < -9 ? 0.2 : 0) + ((x + y * 2) % 44 < 7 ? 0.24 : 0); }, { b: 0.6, g: 0.3 });
      for (let x = 30; x <= 134; x += 26) line(x, roofY(x) - 12, x, roofY(x), blue[4], 2);
      for (let x = 10; x <= 153; x++) { const y = Math.round(roofY(x)); rect(x, y, 1, 2, blue[4]); rect(x, y + 2, 1, 2, blue[2]); px(x, y + 4, blue[1]); px(x, y - 13, blue[5]); px(x, y - 14, blue[3]); }
    }, C("#081440"), 0, 0, true);
    const s = ((t / 48) * 220) - 30;
    for (let x = 12; x <= 152; x++) for (let y = 20; y <= 50; y++) {
      const d = x + (y - 34) * 0.8 - s, i = y * N + x;
      if (d >= 0 && d < 11 && glassR.includes(main[i])) main[i] = d > 2 && d < 8 ? W : glassR[4];
    }
    twinkle(t, 30, 108, 72, 6, W, C("#3c70a8"));
    twinkle(t, 6, 46, 62, 5, W, C("#3c70a8"));
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bus_shelter_glass_bench_hi;
},
function(){
const boulder_scree_slope_hi = (() => {
  // 山のガレ場　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), pool = [];
  const store = new Map(), hexes = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  const R = (s) => s.split(" ").map((h) => C("#" + h));
  const K = C("#2a1830"), W = C("#ffffff");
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
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // ramp は暗い順の色配列。明るさ l(0〜1) を網点まじりの段階にする
  function tone(m, l, x, y) {
    if (typeof m === "number") return m;
    return m[clamp(Math.floor(l * m.length + (bayer(x, y) - 0.5) * 0.55), 0, m.length - 1)];
  }

  // 質感（明るさの増減）
  const stone = (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.22 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.07 ? -0.13 : 0);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, r, c) {
    const q = r * r + r * 0.7;
    for (let j = -Math.ceil(r); j <= Math.ceil(r); j++)
      for (let i = -Math.ceil(r); i <= Math.ceil(r); i++) if (i * i + j * j <= q) px(Math.round(x) + i, Math.round(y) + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else dot(x, y, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 左上からの光
  // 太さが変わる丸棒。pts は [x, y, 半径]。tex には (x, y, 長さ方向, 横方向) を渡す
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  // 面取り付きの多角形。b=基準の明るさ g=面内の勾配 v=面取り幅
  function poly(p, m, tex, o = {}) {
    const base = o.b === undefined ? 0.56 : o.b, g = o.g === undefined ? 0.36 : o.g, v = o.v === undefined ? 2 : o.v;
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const sy = clamp(y, b + 0.01, d - 0.01);
      for (let x = Math.round(a); x <= Math.round(c); x++) {
        const sx = clamp(x, a + 0.01, c - 0.01);
        if (!inside(p, sx, sy)) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        let l = base - g * (((x - a) / (c - a || 1)) * 0.4 + ((y - b) / (d - b || 1)) * 0.6 - 0.5);
        if (v) {
          if (!inside(p, sx - v * 0.6, sy - v)) l += 0.22;
          else if (!inside(p, sx + v * 0.6, sy + v)) l -= 0.22;
        }
        px(x, y, tone(m, l + (tex ? tex(x, y, x, y) : 0), x, y));
      }
    }
  }
  function build(draw) {
    const prev = cur, box = [bx0, by0, bx1, by1], temp = pool.pop() || new Uint32Array(N * N);
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const f = [], col = [], o = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { f.push(i); col.push(temp[i]); }
        else if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) o.push(i);
      }
    }
    for (let i = 0; i < f.length; i++) temp[f[i]] = 0;
    pool.push(temp);
    cur = prev; [bx0, by0, bx1, by1] = box;
    return { f, col, o };
  }
  function put(s, edge, dx, dy, shade) {
    const d = dy * N + dx;
    if (shade) {
      for (let i = 0; i < s.f.length; i++) {
        const j = s.f[i] + d + 3 * N + 2, c = cur[j];
        if (c) cur[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
      }
    }
    if (edge) for (let i = 0; i < s.o.length; i++) cur[s.o[i] + d] = edge;
    for (let i = 0; i < s.f.length; i++) cur[s.f[i] + d] = s.col[i];
    if (cur === main) return;
    for (const list of edge ? [s.f, s.o] : [s.f]) {
      for (let i = 0; i < list.length; i++) {
        const x = (list[i] + d) % N, y = ((list[i] + d) / N) | 0;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  // 一度だけ描いて使い回す部品
  function L(key, draw, edge = K, dx = 0, dy = 0, shade = false) {
    let s = store.get(key);
    if (!s) store.set(key, (s = build(draw)));
    put(s, edge, dx, dy, shade);
  }
  function part(draw, edge = K, shade = false) { put(build(draw), edge, 0, 0, shade); }
  function spark(x, y, r, c = C("#fff6b0"), edge = C("#c8861c")) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) > r * 0.5 ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r >= 3) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  // 周期 48 のうち at から len コマだけ光る
  function twinkle(t, at, x, y, r = 5, c, edge, len = 10) {
    const k = (t - at + 48) % 48;
    if (k < len) spark(x, y, Math.sin(((k + 0.5) / len) * Math.PI) * r, c, edge);
  }

  const rocks = [
    R("241c2c 3c3440 5c5058 807078 a49498 c8bab8 e8ded6"),
    R("2c1418 4c2420 723a2c 96543c b87450 d89a6c f0c498"),
    R("241c20 40302c 604838 846650 a8886c c8ac8c e8d2b0"),
  ];
  const ridge = (x) => 143 - (x - 22) * 0.85;
  function rock(cx, cy, r, seed, spin = 0) {
    const m = rocks[Math.floor(hash(seed, 3) * 3)], n = 5 + Math.floor(hash(seed, 4) * 3), p = [];
    for (let i = 0; i < n; i++) {
      const a = spin + ((i + hash(seed, i + 9) * 0.6) / n) * TAU, q = r * (0.8 + hash(seed, i + 30) * 0.45);
      p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q * 0.86]);
    }
    part(() => {
      const peak = [cx - r * 0.18, cy - r * 0.2];
      for (let i = 0; i < n; i++) {
        const a = p[i], b = p[(i + 1) % n];
        const mx = (a[0] + b[0]) / 2 - cx, my = (a[1] + b[1]) / 2 - cy, len = Math.hypot(mx, my) || 1;
        const lit = 0.5 - (mx / len) * 0.2 - (my / len) * 0.32 + (hash(seed, i) - 0.5) * 0.12;
        poly([peak, a, b], m, (x, y) => stone(x, y) * 0.8, { b: lit, g: 0.12, v: 0 });
        if (lit > 0.6) line(peak[0], peak[1], a[0], a[1], m[5]);
      }
    }, C("#1c1018"), r > 6);
  }
  const art = (t) => {
    L("pile", () => {
      poly([[18, 150], [22, 142], [138, 40], [146, 46], [144, 150]], rocks[0], stone, { b: 0.3 });
      let seed = 0;
      for (let row = 0; row < 15; row++) {
        for (let k = 0; k < 16; k++) {
          seed++;
          const x = 26 + k * 10 + (row & 1) * 5 + (hash(seed, 1) - 0.5) * 8, y = 36 + row * 8.2 + (hash(seed, 2) - 0.5) * 6;
          const r = 5 + hash(seed, 7) * 4.5 + row * 0.22;
          if (x > 140 - r * 0.3 || y < ridge(x) + r * 0.5 || y > 144 - r * 0.4) continue;
          rock(x, y, r, seed);
        }
      }
      for (const [x, y, r] of [[34, 141, 9], [58, 139, 12], [94, 141, 11], [126, 138, 13], [140, 143, 8], [135, 48, 9], [108, 70, 8]]) rock(x, y, r, x * 7 + y);
    });
    L("tufts", () => {
      for (const [x, y] of [[46, 132], [82, 146], [118, 98], [141, 120]]) {
        for (let i = -3; i <= 3; i++) path([[x + i, y], [x + i * 2, y - 5 - (3 - Math.abs(i))], [x + i * 2.6, y - 7 - (3 - Math.abs(i)) * 1.6]], C(i & 1 ? "#7cb440" : "#4c8830"));
      }
      for (const [x, y] of [[42, 121], [120, 88], [143, 109]]) { for (let i = 0; i < 5; i++) dot(x + Math.cos(i * 1.257) * 2.5, y + Math.sin(i * 1.257) * 2.5, 1.2, C("#fff4f0")); dot(x, y, 1, C("#ffc420")); }
    }, C("#14280c"));
    const k = t / 48, x = 130 - 104 * Math.pow(k, 1.25);
    const hop = Math.abs(Math.sin(k * Math.PI * 6)) * 9 * (1 - k * 0.5);
    if (t < 46) rock(x, Math.min(146, ridge(x) - 7) - hop, t < 3 ? 3 + t : 7.5, 911, -k * TAU * 4);
    for (let i = 1; i <= 5; i++) {
      const age = i / 5;
      const kk = Math.floor(k * 6 - age * 0.8) / 6 + 0.001;
      const since = (k - kk) * 6;
      if (kk < 0 || since > 1.6) continue;
      const bx = 130 - 104 * Math.pow(kk, 1.25), by = Math.min(146, ridge(bx) - 3);
      part(() => dot(bx + (i - 3) * (3 + since * 7), by - since * 6 - (i % 2) * 3, 3.2 - since * 1.6, C(i % 2 ? "#e8dccc" : "#c4b4a4")), C("#7c6c68"));
    }
    twinkle(t, 12, 66, 118, 4);
    twinkle(t, 34, 120, 70, 4);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return boulder_scree_slope_hi;
},
function(){
const bg_papermaking_stream_yard_hi = (() => {
  // 和紙を干す里山　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), pool = [];
  const store = new Map(), hexes = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  const R = (s) => s.split(" ").map((h) => C("#" + h));
  const K = C("#2a1830"), W = C("#ffffff");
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
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // ramp は暗い順の色配列。明るさ l(0〜1) を網点まじりの段階にする
  function tone(m, l, x, y) {
    if (typeof m === "number") return m;
    return m[clamp(Math.floor(l * m.length + (bayer(x, y) - 0.5) * 0.55), 0, m.length - 1)];
  }
  const wave = (t, k = 1, ph = 0) => Math.sin((t / 48) * TAU * k + ph);

  // 質感（明るさの増減）
  const stone = (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.22 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.07 ? -0.13 : 0);
  const woodH = (x, y) => {
    const w = y * 0.27 + noise(x * 0.045, y * 0.11) * 3.4, f = w - Math.floor(w);
    return (f < 0.17 ? -0.17 : f < 0.3 ? 0.07 : 0) + (noise(x * 0.16, y * 1.3) - 0.5) * 0.11;
  };
  const woodV = (x, y) => woodH(y, x);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, r, c) {
    const q = r * r + r * 0.7;
    for (let j = -Math.ceil(r); j <= Math.ceil(r); j++)
      for (let i = -Math.ceil(r); i <= Math.ceil(r); i++) if (i * i + j * j <= q) px(Math.round(x) + i, Math.round(y) + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else dot(x, y, (w - 1) / 2, c);
    }
  }
  // 左上からの光
  function light(nx, ny, nz) {
    let l = 0.17 + 0.8 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
    if (ny > 0.3 && nx > 0 && nz < 0.55) l += 0.13;
    return l;
  }
  function ell(cx, cy, rx, ry, m, tex, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), q = Math.max(rx, ry) + 1;
    for (let y = Math.ceil(cy - q); y <= cy + q; y++) {
      for (let x = Math.ceil(cx - q); x <= cx + q; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        const l = light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d));
        px(x, y, tone(m, l + (tex ? tex(x, y, u, v) : 0), x, y));
      }
    }
  }
  // 太さが変わる丸棒。pts は [x, y, 半径]。tex には (x, y, 長さ方向, 横方向) を渡す
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  // 面取り付きの多角形。b=基準の明るさ g=面内の勾配 v=面取り幅
  function poly(p, m, tex, o = {}) {
    const base = o.b === undefined ? 0.56 : o.b, g = o.g === undefined ? 0.36 : o.g, v = o.v === undefined ? 2 : o.v;
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const sy = clamp(y, b + 0.01, d - 0.01);
      for (let x = Math.round(a); x <= Math.round(c); x++) {
        const sx = clamp(x, a + 0.01, c - 0.01);
        if (!inside(p, sx, sy)) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        let l = base - g * (((x - a) / (c - a || 1)) * 0.4 + ((y - b) / (d - b || 1)) * 0.6 - 0.5);
        if (v) {
          if (!inside(p, sx - v * 0.6, sy - v)) l += 0.22;
          else if (!inside(p, sx + v * 0.6, sy + v)) l -= 0.22;
        }
        px(x, y, tone(m, l + (tex ? tex(x, y, x, y) : 0), x, y));
      }
    }
  }
  function rr(x, y, w, h, r) {
    const p = [];
    const corner = [[x + w - r, y + r, -0.25], [x + w - r, y + h - r, 0], [x + r, y + h - r, 0.25], [x + r, y + r, 0.5]];
    for (const [cx, cy, s] of corner)
      for (let i = 0; i <= 5; i++) { const a = (s + i / 20) * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }
  function build(draw) {
    const prev = cur, box = [bx0, by0, bx1, by1], temp = pool.pop() || new Uint32Array(N * N);
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const f = [], col = [], o = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { f.push(i); col.push(temp[i]); }
        else if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) o.push(i);
      }
    }
    for (let i = 0; i < f.length; i++) temp[f[i]] = 0;
    pool.push(temp);
    cur = prev; [bx0, by0, bx1, by1] = box;
    return { f, col, o };
  }
  function put(s, edge, dx, dy, shade) {
    const d = dy * N + dx;
    if (shade) {
      for (let i = 0; i < s.f.length; i++) {
        const j = s.f[i] + d + 3 * N + 2, c = cur[j];
        if (c) cur[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
      }
    }
    if (edge) for (let i = 0; i < s.o.length; i++) cur[s.o[i] + d] = edge;
    for (let i = 0; i < s.f.length; i++) cur[s.f[i] + d] = s.col[i];
    if (cur === main) return;
    for (const list of edge ? [s.f, s.o] : [s.f]) {
      for (let i = 0; i < list.length; i++) {
        const x = (list[i] + d) % N, y = ((list[i] + d) / N) | 0;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  // 一度だけ描いて使い回す部品
  function L(key, draw, edge = K, dx = 0, dy = 0, shade = false) {
    let s = store.get(key);
    if (!s) store.set(key, (s = build(draw)));
    put(s, edge, dx, dy, shade);
  }
  function part(draw, edge = K, shade = false) { put(build(draw), edge, 0, 0, shade); }
  function spark(x, y, r, c = C("#fff6b0"), edge = C("#c8861c")) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) > r * 0.5 ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r >= 3) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  // 周期 48 のうち at から len コマだけ光る
  function twinkle(t, at, x, y, r = 5, c, edge, len = 10) {
    const k = (t - at + 48) % 48;
    if (k < len) spark(x, y, Math.sin(((k + 0.5) / len) * Math.PI) * r, c, edge);
  }

  const sky = R("3c8cd8 58a8e8 78c0f4 a0d8fc c8ecff e8faff");
  const hill = R("1c5450 2c7460 3c9064 58ac68 84c870 b8e088");
  const grass = R("1c5c28 34802c 54a434 80c440 b4e058 e0f488");
  const water = R("0c3c80 1460a8 2088cc 38ace0 70d0ec c0f4f8");
  const paper = R("b8ac98 d8d0bc ece6d4 faf6ea ffffff");
  const woodR = R("30140c 502410 743818 9c5424 c47c38 e8a858");
  const card = rr(10, 18, 144, 128, 12);
  const clip = (x, y) => inside(card, x, y);
  const bank = (x) => 118 + Math.sin(x * 0.045) * 4;
  function tree(x, y, r) {
    part(() => {
      line(x, y, x, y + r + 6, woodR[1], 3);
      for (const [dx, dy, q] of [[0, -r * 0.5, r * 0.75], [-r * 0.5, 2, r * 0.65], [r * 0.5, 1, r * 0.68], [0, 4, r * 0.7]]) ell(x + dx, y + dy, q, q * 0.92, grass, (i, j) => (noise(i * 0.5, j * 0.5) - 0.5) * 0.35 - 0.06);
    }, C("#103418"));
  }
  const art = (t) => {
    L("base", () => {
      for (let y = 18; y <= 146; y++) for (let x = 10; x <= 154; x++) {
        if (!clip(x, y)) continue;
        const far = 66 - Math.abs(Math.sin(x * 0.034 + 0.4)) * 26 + noise(x * 0.12, 3) * 4;
        const near = 80 - Math.sin(x * 0.026 + 2.2) * 12 + noise(x * 0.2, 9) * 4;
        let c;
        if (y < far) c = tone(sky, (y - 18) / 56 + 0.12, x, y);
        else if (y < near) c = tone(hill, 0.66 - (y - far) * 0.012 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.22, x, y);
        else if (y < 92) c = tone(hill, 0.34 + (noise(x * 0.45, y * 0.6) - 0.5) * 0.45, x, y);
        else if (y < bank(x)) c = tone(grass, 0.72 - (y - 92) * 0.012 + (noise(x * 0.7, y * 0.3) - 0.5) * 0.28, x, y);
        else if (y < bank(x) + 4) c = tone(woodR, 0.45 + stone(x, y), x, y);
        else c = tone(water, 0.66 - (y - bank(x)) * 0.015 + (noise(x * 0.06, y * 0.6) - 0.5) * 0.3, x, y);
        px(x, y, c);
      }
    }, C("#1c1430"));
    L("sun", () => { ell(132, 34, 8, 8, C("#fff4a0")); ell(131, 33, 5, 5, W); }, C("#f4c440"));
    const drift = Math.round(wave(t, 1) * 6);
    L("cloud", () => {
      for (const [x, y, r] of [[36, 34, 7], [46, 30, 10], [58, 34, 8], [68, 37, 5], [28, 37, 5]]) ell(x, y, r, r * 0.75, R("b4d4f4 dcecfc f4faff ffffff"));
    }, 0, drift);
    L("house", () => {
      poly([[64, 74], [100, 74], [100, 94], [64, 94]], paper, (x, y) => (y % 7 === 0 ? -0.1 : 0), { b: 0.5 });
      for (const x of [64, 76, 88, 98]) rect(x, 74, 2, 20, woodR[1]);
      rect(79, 80, 8, 14, woodR[0]); rect(68, 80, 6, 7, C("#ffd468")); rect(91, 80, 6, 7, C("#ffd468"));
      poly([[56, 77], [69, 54], [95, 54], [108, 77]], R("3c2410 604018 886424 b08c38 d4b454 f0d880"), (x, y) => (noise(x * 1.1, y * 0.2) - 0.5) * 0.45 + (y % 7 === 0 ? -0.18 : 0), { b: 0.55, v: 2 });
      rect(68, 52, 29, 4, woodR[2]); for (let x = 70; x < 96; x += 6) rect(x, 50, 2, 7, woodR[4]);
    }, C("#241008"));
    tree(30, 78, 13); tree(134, 76, 15); tree(114, 86, 9); tree(48, 88, 8);
    for (const [i, x, y] of [[0, 20, 88], [1, 64, 96], [2, 111, 89]]) {
      L("board" + i, () => {
        line(x + 6, y + 8, x, y + 33, woodR[1], 3); line(x + 29, y + 8, x + 35, y + 33, woodR[1], 3);
        poly([[x + 3, y], [x + 34, y - 1], [x + 36, y + 27], [x, y + 28]], woodR, woodV, { b: 0.68 });
        poly([[x + 6, y + 3], [x + 31, y + 2], [x + 33, y + 23], [x + 4, y + 24]], paper, (a, b) => (noise(a * 0.9, b * 0.4) - 0.5) * 0.14 + (hash(a, b) > 0.96 ? -0.18 : 0), { b: 0.8, g: 0.22, v: 1 });
      }, C("#241008"), 0, 0, true);
      const k = (t - i * 16 + 48) % 48;
      if (k < 20) {
        const s = x - 6 + k * 2.6;
        for (let b = y + 2; b <= y + 24; b++) for (let a = x + 4; a <= x + 33; a++) {
          const d = a + (b - y) * 0.6 - s, j = b * N + a;
          if (d >= 0 && d < 8 && paper.includes(main[j])) main[j] = d > 2 && d < 6 ? W : C("#fffae0");
        }
      }
      twinkle(t, i * 16 + 8, x + 30, y + 4, 6, C("#fff4b0"), C("#c89420"));
    }
    for (let i = 0; i < 26; i++) {
      const y = 125 + (i % 5) * 4.4, x = 12 + ((hash(i, 6) * 144 + t * 3) % 144), len = 4 + (i % 4) * 2;
      for (let j = 0; j < len; j++) {
        const a = Math.round(x + j), b = Math.round(y + Math.sin((a + i * 7) * 0.18) * 1.5);
        if (clip(a, b) && clip(a + 2, b + 2) && clip(a - 2, b) && b > bank(a) + 5) px(a, b, j > 1 && j < len - 2 ? water[5] : water[4]);
      }
    }
    L("stones", () => {
      for (const [x, y, rx, ry] of [[24, 138, 10, 6], [36, 142, 7, 4], [132, 136, 9, 6], [144, 130, 7, 5], [86, 141, 5, 3], [22, 120, 6, 4], [142, 118, 5, 3.5]]) {
        ell(x, y, rx, ry, R("38344c 54506c 7c788c a4a0b0 ccc8d0 ece8e8"), stone);
      }
      for (let x = 16; x < 150; x += 13) for (let i = -1; i <= 1; i++) line(x, bank(x) + 1, x + i * 3, bank(x) - 5 - (i === 0 ? 3 : 0), grass[3 + (i & 1)]);
    }, C("#14283c"));
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_papermaking_stream_yard_hi;
}
]);
