window.pixelBatch("9991-mono",[
function(){
const body_smile_face_sun_mono = (() => {
  // にこにこ笑顔マーク　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, PI = Math.PI, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (v, m) => ((v % m) + m) % m;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const dith = (d, x, y) => (d * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? K : W);
  const tone = d => (x, y) => dith(d, x, y);
  // 球面の網点。lo=最明部の濃さ, hi=陰の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    let d = hi - (hi - lo) * clamp((-0.45 * u - 0.55 * v + 0.7 * z) * 1.12);
    if (u * u + v * v > 0.78 && u + v > 0.35) d -= (hi - lo) * 0.3;
    return dith(d, x, y);
  };

  // 図形は { b: 外接矩形, t: 内外判定 }
  const shape = (x0, y0, x1, y1, t) => ({ b: [x0, y0, x1, y1], t });
  function ell(cx, cy, rx, ry, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry);
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    });
  }
  function poly(p) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    const rows = new Map();
    const cross = y => {
      const yy = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy)) xs.push((xj - xi) * (yy - yi) / (yj - yi) + xi);
      }
      return xs;
    };
    return shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      let xs = rows.get(y);
      if (!xs) { xs = cross(y); if (Number.isInteger(y)) rows.set(y, xs); }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r;
    });
  }
  function cap(x0, y0, x1, y1, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    return shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    });
  }
  function uni(...a) {
    const u = shape(Math.min(...a.map(s => s.b[0])), Math.min(...a.map(s => s.b[1])), Math.max(...a.map(s => s.b[2])), Math.max(...a.map(s => s.b[3])),
      (x, y) => a.some(s => x >= s.b[0] && x <= s.b[2] && y >= s.b[1] && y <= s.b[3] && s.t(x, y)));
    u.parts = a;
    return u;
  }
  const cut = (a, c) => ({ b: a.b, t: (x, y) => a.t(x, y) && !c.t(x, y) });
  const both = (a, c) => ({ b: a.b, t: (x, y) => a.t(x, y) && c.t(x, y) });
  const moved = (a, dx, dy) => {
    const m = shape(a.b[0] + dx, a.b[1] + dy, a.b[2] + dx, a.b[3] + dy, (x, y) => a.t(x - dx, y - dy));
    if (a.parts) m.parts = a.parts.map(p => moved(p, dx, dy));
    return m;
  };
  // 太さ w(px) の折れ線。w1 を渡すと先端へ向けて太さが変わる
  function path(p, w, w1) {
    const e = w1 === undefined ? w : w1, parts = [];
    for (let i = 1; i < p.length; i++) {
      parts.push(cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], (w + (e - w) * (i - 1) / (p.length - 1)) / 2, (w + (e - w) * i / (p.length - 1)) / 2));
    }
    return uni(...parts);
  }
  function rrect(x, y, w, h, r) {
    return shape(x, y, x + w, y + h, (px, py) => {
      if (px < x || py < y || px > x + w || py > y + h) return false;
      const dx = Math.max(x + r - px, 0, px - (x + w - r)), dy = Math.max(y + r - py, 0, py - (y + h - r));
      return dx * dx + dy * dy <= r * r + 0.3;
    });
  }
  // 複雑な図形を一度だけ半画素の格子に写して判定を軽くする
  function cache(s) {
    const x0 = Math.floor(s.b[0]), y0 = Math.floor(s.b[1]);
    const w = (Math.ceil(s.b[2]) - x0) * 2 + 1, h = (Math.ceil(s.b[3]) - y0) * 2 + 1;
    const grid = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) grid[j * w + i] = s.t(x0 + i / 2, y0 + j / 2) ? 1 : 0;
    return shape(s.b[0], s.b[1], s.b[2], s.b[3], (x, y) => {
      const i = Math.round((x - x0) * 2), j = Math.round((y - y0) * 2);
      return i >= 0 && j >= 0 && i < w && j < h && grid[j * w + i] === 1;
    });
  }
  // Catmull-Rom 曲線で点列をなめらかにする
  function curve(p, closed, n) {
    n = n || 6;
    const res = [], L = p.length, at = i => (closed ? p[mod(i, L)] : p[Math.max(0, Math.min(L - 1, i))]);
    for (let i = 0; i < (closed ? L : L - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        res.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) res.push(p[L - 1]);
    return res;
  }
  const arcPts = (cx, cy, rx, ry, a0, a1, n) => Array.from({ length: (n || 10) + 1 }, (_, i) => {
    const a = a0 + (a1 - a0) * i / (n || 10);
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
  const rot = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + q[0] * c - q[1] * s, cy + q[0] * s + q[1] * c]);
  };

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.9) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function scan(s, fn) {
    if (s.parts) { for (const p of s.parts) scan(p, fn); return; }
    const x0 = Math.max(1, Math.floor(s.b[0])), y0 = Math.max(1, Math.floor(s.b[1]));
    const x1 = Math.min(S - 2, Math.ceil(s.b[2])), y1 = Math.min(S - 2, Math.ceil(s.b[3]));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (s.t(x, y)) fn(x, y, y * S + x);
  }
  // 面を塗り、外側に太さ lw の輪郭(lc)を付ける
  function draw(s, fill, lw, lc) {
    const ids = [];
    scan(s, (x, y, i) => { if (!msk[i]) { msk[i] = 1; ids.push(i); } });
    if (lw === undefined) lw = 2;
    if (lw) {
      const o = disc(lw);
      for (const i of ids) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < o.length; k++) {
          const X = x + o[k][0], Y = y + o[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = lc || K;
        }
      }
    }
    for (const i of ids) {
      const v = typeof fill === "function" ? fill(i % S, (i / S) | 0) : fill;
      if (v) g[i] = v;
      msk[i] = 0;
    }
  }
  // すでに描いた面の上だけに塗る
  function on(s, fill) {
    scan(s, (x, y, i) => {
      if (!g[i] || msk[i]) return;
      const v = typeof fill === "function" ? fill(x, y) : fill;
      if (v) g[i] = v;
    });
  }
  const stroke = (p, col, w, lw, lc) => draw(path(p, w), col, lw || 0, lc);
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
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put((i % S) + (ox || 0), ((i / S) | 0) + (oy || 0), L.c[k]);
    }
  }
  // 四方向のきらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    const root = Math.sqrt(r) + 0.2;
    draw(shape(x - r, y - r, x + r, y + r, (a, b) => Math.sqrt(Math.abs(a - x)) + Math.sqrt(Math.abs(b - y)) <= root), W, 1);
    if (r > 5) for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) put(x + a, y + b, K);
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }

  const CX = 78, CY = 79;

  function scene(f) {
    const u = f % 24;
    const dy = u < 12 ? -Math.round(Math.sin(u / 12 * PI) * 6) : 0;
    const sq = u === 0 ? 2 : u >= 12 && u < 15 ? 3 : u >= 15 && u < 17 ? -1 : 0;
    const ry0 = Math.round(dy / 2);
    // ゆっくり回る光の筋
    const turn = f / 48 * (PI / 3);
    for (let k = 0; k < 12; k++) {
      const a = turn + k * PI / 6, long = k % 2 === 0;
      const tip = long ? 64 : 57, half = long ? 0.135 : 0.11;
      const p = [
        [CX + Math.cos(a - half) * 49, CY + ry0 + Math.sin(a - half) * 49],
        [CX + Math.cos(a) * tip, CY + ry0 + Math.sin(a) * tip],
        [CX + Math.cos(a + half) * 49, CY + ry0 + Math.sin(a + half) * 49]
      ];
      const glow = mod(f + k * 12, 24) < 8;
      draw(poly(p), (x, y) => (glow ? W : mod(Math.round(Math.hypot(x - CX, y - CY - ry0)), 4) < 2 ? K : W), 2.5);
    }
    const cy = CY + dy + Math.max(0, sq), rx = 44 + sq, ry = 44 - sq;
    draw(ell(CX, cy, rx, ry), ball(CX, cy, rx, ry, -0.06, 0.42), 3.4);
    stroke(arcPts(CX, cy, rx - 5, ry - 5, PI * 1.08, PI * 1.38, 10), W, 3);
    // くるんと優しい目
    for (const d of [-1, 1]) {
      const ex = CX + d * 17;
      stroke(curve([[ex - 10, cy - 7], [ex - 6, cy - 14], [ex, cy - 16.5], [ex + 6, cy - 14], [ex + 10, cy - 7]], false, 5), K, 5);
      stroke([[ex + d * 10, cy - 8], [ex + d * 14, cy - 9.5]], K, 2.4);
      stroke(arcPts(ex, cy - 20, 8, 6, PI * 1.2, PI * 1.8, 8), K, 2);
    }
    // ほっぺ
    for (const d of [-1, 1]) {
      const x = CX + d * 30;
      const cheek = ell(x, cy + 5, 9, 6);
      draw(cheek, (a, b) => (mod(a + b, 4) === 0 ? K : W), 0);
      stroke(arcPts(x, cy + 5, 9, 6, 0.15, PI - 0.15, 10), K, 1);
    }
    // 大きな笑顔
    const open = 23 - sq + (dy < -3 ? 2 : 0);
    const top = [], bot = [];
    for (let i = 0; i <= 20; i++) {
      const v = i / 10 - 1;
      top.push([CX + v * 26, cy + 3 + (1 - v * v) * 5]);
      bot.push([CX + v * 26, cy + 3 + Math.sqrt(Math.max(0, 1 - v * v)) * open]);
    }
    const mouth = poly(top.concat(bot.slice().reverse()));
    draw(mouth, K, 2.5);
    on(both(poly(top.concat(top.map(q => [q[0], q[1] + 7]).reverse())), moved(mouth, 0, 0)), (x, y) => (mod(x - CX, 9) === 0 ? dith(0.4, x, y) : W));
    const tongue = both(ell(CX, cy + 3 + open, 15, 9), mouth);
    draw(tongue, (x, y) => dith(0.42, x, y), 0);
    stroke([[CX, cy + open - 4], [CX, cy + open + 2]], K, 1.4);
    stroke(arcPts(CX - 6, cy + open - 1, 4, 3, PI * 1.1, PI * 1.7, 6), W, 1.4);
    for (const d of [-1, 1]) stroke(arcPts(CX + d * 24, cy + 5, 5, 6, d < 0 ? PI * 0.75 : -0.25 * PI, d < 0 ? PI * 1.25 : PI * 0.25, 6), K, 2);
    if (u >= 12 && u < 17) {
      for (const d of [-1, 1]) {
        stroke([[CX + d * 42, cy + 46], [CX + d * (49 + u - 12), cy + 50]], K, 3);
      }
    }
    twinkle(f, 13, 131, 22, 12);
    twinkle(f, 38, 25, 135, 11);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_smile_face_sun_mono;
},
function(){
const body_raised_hand_mono = (() => {
  // 挙手する手のひら　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, PI = Math.PI, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (v, m) => ((v % m) + m) % m;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const dith = (d, x, y) => (d * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? K : W);
  const tone = d => (x, y) => dith(d, x, y);
  // 球面の網点。lo=最明部の濃さ, hi=陰の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    let d = hi - (hi - lo) * clamp((-0.45 * u - 0.55 * v + 0.7 * z) * 1.12);
    if (u * u + v * v > 0.78 && u + v > 0.35) d -= (hi - lo) * 0.3;
    return dith(d, x, y);
  };

  // 図形は { b: 外接矩形, t: 内外判定 }
  const shape = (x0, y0, x1, y1, t) => ({ b: [x0, y0, x1, y1], t });
  function ell(cx, cy, rx, ry, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry);
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    });
  }
  function poly(p) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    const rows = new Map();
    const cross = y => {
      const yy = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy)) xs.push((xj - xi) * (yy - yi) / (yj - yi) + xi);
      }
      return xs;
    };
    return shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      let xs = rows.get(y);
      if (!xs) { xs = cross(y); if (Number.isInteger(y)) rows.set(y, xs); }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r;
    });
  }
  function cap(x0, y0, x1, y1, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    return shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    });
  }
  function uni(...a) {
    const u = shape(Math.min(...a.map(s => s.b[0])), Math.min(...a.map(s => s.b[1])), Math.max(...a.map(s => s.b[2])), Math.max(...a.map(s => s.b[3])),
      (x, y) => a.some(s => x >= s.b[0] && x <= s.b[2] && y >= s.b[1] && y <= s.b[3] && s.t(x, y)));
    u.parts = a;
    return u;
  }
  const cut = (a, c) => ({ b: a.b, t: (x, y) => a.t(x, y) && !c.t(x, y) });
  const both = (a, c) => ({ b: a.b, t: (x, y) => a.t(x, y) && c.t(x, y) });
  const moved = (a, dx, dy) => {
    const m = shape(a.b[0] + dx, a.b[1] + dy, a.b[2] + dx, a.b[3] + dy, (x, y) => a.t(x - dx, y - dy));
    if (a.parts) m.parts = a.parts.map(p => moved(p, dx, dy));
    return m;
  };
  // 太さ w(px) の折れ線。w1 を渡すと先端へ向けて太さが変わる
  function path(p, w, w1) {
    const e = w1 === undefined ? w : w1, parts = [];
    for (let i = 1; i < p.length; i++) {
      parts.push(cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], (w + (e - w) * (i - 1) / (p.length - 1)) / 2, (w + (e - w) * i / (p.length - 1)) / 2));
    }
    return uni(...parts);
  }
  function rrect(x, y, w, h, r) {
    return shape(x, y, x + w, y + h, (px, py) => {
      if (px < x || py < y || px > x + w || py > y + h) return false;
      const dx = Math.max(x + r - px, 0, px - (x + w - r)), dy = Math.max(y + r - py, 0, py - (y + h - r));
      return dx * dx + dy * dy <= r * r + 0.3;
    });
  }
  // 複雑な図形を一度だけ半画素の格子に写して判定を軽くする
  function cache(s) {
    const x0 = Math.floor(s.b[0]), y0 = Math.floor(s.b[1]);
    const w = (Math.ceil(s.b[2]) - x0) * 2 + 1, h = (Math.ceil(s.b[3]) - y0) * 2 + 1;
    const grid = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) grid[j * w + i] = s.t(x0 + i / 2, y0 + j / 2) ? 1 : 0;
    return shape(s.b[0], s.b[1], s.b[2], s.b[3], (x, y) => {
      const i = Math.round((x - x0) * 2), j = Math.round((y - y0) * 2);
      return i >= 0 && j >= 0 && i < w && j < h && grid[j * w + i] === 1;
    });
  }
  // Catmull-Rom 曲線で点列をなめらかにする
  function curve(p, closed, n) {
    n = n || 6;
    const res = [], L = p.length, at = i => (closed ? p[mod(i, L)] : p[Math.max(0, Math.min(L - 1, i))]);
    for (let i = 0; i < (closed ? L : L - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        res.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) res.push(p[L - 1]);
    return res;
  }
  const arcPts = (cx, cy, rx, ry, a0, a1, n) => Array.from({ length: (n || 10) + 1 }, (_, i) => {
    const a = a0 + (a1 - a0) * i / (n || 10);
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
  const rot = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + q[0] * c - q[1] * s, cy + q[0] * s + q[1] * c]);
  };

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.9) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function scan(s, fn) {
    if (s.parts) { for (const p of s.parts) scan(p, fn); return; }
    const x0 = Math.max(1, Math.floor(s.b[0])), y0 = Math.max(1, Math.floor(s.b[1]));
    const x1 = Math.min(S - 2, Math.ceil(s.b[2])), y1 = Math.min(S - 2, Math.ceil(s.b[3]));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (s.t(x, y)) fn(x, y, y * S + x);
  }
  // 面を塗り、外側に太さ lw の輪郭(lc)を付ける
  function draw(s, fill, lw, lc) {
    const ids = [];
    scan(s, (x, y, i) => { if (!msk[i]) { msk[i] = 1; ids.push(i); } });
    if (lw === undefined) lw = 2;
    if (lw) {
      const o = disc(lw);
      for (const i of ids) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < o.length; k++) {
          const X = x + o[k][0], Y = y + o[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = lc || K;
        }
      }
    }
    for (const i of ids) {
      const v = typeof fill === "function" ? fill(i % S, (i / S) | 0) : fill;
      if (v) g[i] = v;
      msk[i] = 0;
    }
  }
  // すでに描いた面の上だけに塗る
  function on(s, fill) {
    scan(s, (x, y, i) => {
      if (!g[i] || msk[i]) return;
      const v = typeof fill === "function" ? fill(x, y) : fill;
      if (v) g[i] = v;
    });
  }
  const stroke = (p, col, w, lw, lc) => draw(path(p, w), col, lw || 0, lc);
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
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put((i % S) + (ox || 0), ((i / S) | 0) + (oy || 0), L.c[k]);
    }
  }
  // 四方向のきらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    const root = Math.sqrt(r) + 0.2;
    draw(shape(x - r, y - r, x + r, y + r, (a, b) => Math.sqrt(Math.abs(a - x)) + Math.sqrt(Math.abs(b - y)) <= root), W, 1);
    if (r > 5) for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) put(x + a, y + b, K);
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }

  // 指 [付け根x, 付け根y, 先端x, 先端y, 半径]
  const FINGERS = [[61, 83, 55, 41, 9], [76, 79, 76, 29, 9.5], [91, 81, 95, 37, 9], [103, 89, 114, 55, 8]];
  const hand = uni(
    ...FINGERS.map(q => cap(q[0], q[1], q[2], q[3], q[4] + 0.6, q[4])),
    path(curve([[66, 110], [49, 97], [40, 86], [33, 76]], false, 4), 25, 19),
    poly(curve([[52, 78], [62, 72], [90, 73], [110, 85], [109, 102], [101, 116], [98, 127], [62, 127], [58, 115], [48, 102]], true, 4))
  );

  function handLayer() {
    draw(hand, W, 3);
    // 右下の陰影
    on(cut(hand, moved(hand, -20, -13)), (x, y) => (mod(x, 4) === 0 && mod(y, 4) === 0) || (mod(x, 4) === 2 && mod(y, 4) === 2) ? K : 0);
    on(cut(hand, moved(hand, -8, -5)), tone(0.36));
    on(cut(hand, moved(hand, -3, -2)), tone(0.6));
    // 指の分かれ目
    for (const [x0, y0, x1, y1] of [[65.5, 43, 69, 81], [86, 40, 83.5, 80], [104, 51, 97, 85]]) {
      stroke([[x0, y0], [x1, y1]], K, 2.4);
      stroke([[x0 - 2.5, y0 + 8], [x1 - 2.5, y1 - 3]], tone(0.3), 1.4);
    }
    // 関節のしわ
    for (const [x0, y0, x1, y1] of FINGERS) {
      const a = Math.atan2(y1 - y0, x1 - x0) + PI / 2, c = Math.cos(a), s = Math.sin(a);
      for (const t of [0.36, 0.66]) {
        const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
        stroke([[x - c * 4, y - s * 4], [x, y + 0.9], [x + c * 4, y + s * 4]], tone(0.7), 1.3);
      }
      stroke(arcPts(x1, y1 + 2, 4, 4, PI * 0.15, PI * 0.85, 6), tone(0.5), 1.2);
      stroke(arcPts(x1, y1 + 1, 5.5, 6, PI * 1.15, PI * 1.5, 6), tone(0.3), 1.4);
    }
    // 手のひらのしわ
    stroke(curve([[57, 91], [69, 96], [75, 105], [75, 116]], false, 6), K, 2);
    stroke(curve([[55, 85], [68, 88], [81, 95], [95, 96]], false, 6), K, 1.6);
    stroke(curve([[77, 86], [87, 88], [98, 86], [107, 90]], false, 6), K, 1.6);
    stroke(curve([[49, 99], [58, 101], [63, 108]], false, 5), tone(0.5), 1.4);
    stroke(curve([[42, 88], [47, 92], [54, 91]], false, 5), K, 1.2);
    // 袖口
    const cuff = rrect(56, 119, 49, 13, 4);
    draw(cuff, (x, y) => (x > 93 ? dith(0.4, x, y) : W), 3);
    stroke([[60, 128], [101, 128]], K, 1.2);
    draw(ell(95, 124, 3, 3), ball(95, 124, 3, 3, 0.2, 0.9), 1.5);
  }

  function scene(f) {
    const u = f % 24;
    const dy = [0, -3, -6, -8, -9, -8, -6, -3, 0, 3, 2, 0, -1, 0][u] || 0;
    // 袖（手と一緒に上端が動く）
    const sleeve = poly([[56, 130 + dy], [105, 130 + dy], [116, 145], [45, 145]]);
    draw(sleeve, (x, y) => (mod(x - (y - 130) * (x - 80) / 40, 8) < 2 ? W : dith(x > 92 ? 0.95 : 0.76, x, y)), 3);
    bake("hand", handLayer, 0, dy);
    // 勢いの線
    if (u >= 1 && u < 8) {
      for (const [x, y, len] of [[20, 104, 14], [28, 116, 9], [128, 96, 14], [121, 110, 9]]) {
        stroke([[x, y + u], [x, y + u + len - u]], K, 3);
      }
    }
    if (u >= 4 && u < 12) {
      const o = Math.floor((u - 4) / 2);
      for (const [x0, y0, x1, y1] of [[38 - o, 33 - o, 30 - o, 25 - o], [34 - o, 49, 23 - o, 47], [108 + o, 26 - o, 115 + o, 18 - o], [118 + o, 39 - o, 128 + o, 35 - o]]) {
        stroke([[x0, y0], [x1, y1]], K, 3);
      }
    }
    twinkle(f, 14, 127, 29, 11);
    twinkle(f, 38, 24, 58, 11);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_raised_hand_mono;
},
function(){
const body_wave_hand_mono = (() => {
  // バイバイ振る手　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, PI = Math.PI, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (v, m) => ((v % m) + m) % m;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const dith = (d, x, y) => (d * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? K : W);
  const tone = d => (x, y) => dith(d, x, y);
  // 球面の網点。lo=最明部の濃さ, hi=陰の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    let d = hi - (hi - lo) * clamp((-0.45 * u - 0.55 * v + 0.7 * z) * 1.12);
    if (u * u + v * v > 0.78 && u + v > 0.35) d -= (hi - lo) * 0.3;
    return dith(d, x, y);
  };

  // 図形は { b: 外接矩形, t: 内外判定 }
  const shape = (x0, y0, x1, y1, t) => ({ b: [x0, y0, x1, y1], t });
  function ell(cx, cy, rx, ry, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry);
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    });
  }
  function poly(p) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    const rows = new Map();
    const cross = y => {
      const yy = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy)) xs.push((xj - xi) * (yy - yi) / (yj - yi) + xi);
      }
      return xs;
    };
    return shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      let xs = rows.get(y);
      if (!xs) { xs = cross(y); if (Number.isInteger(y)) rows.set(y, xs); }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r;
    });
  }
  function cap(x0, y0, x1, y1, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    return shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    });
  }
  function uni(...a) {
    const u = shape(Math.min(...a.map(s => s.b[0])), Math.min(...a.map(s => s.b[1])), Math.max(...a.map(s => s.b[2])), Math.max(...a.map(s => s.b[3])),
      (x, y) => a.some(s => x >= s.b[0] && x <= s.b[2] && y >= s.b[1] && y <= s.b[3] && s.t(x, y)));
    u.parts = a;
    return u;
  }
  const cut = (a, c) => ({ b: a.b, t: (x, y) => a.t(x, y) && !c.t(x, y) });
  const both = (a, c) => ({ b: a.b, t: (x, y) => a.t(x, y) && c.t(x, y) });
  const moved = (a, dx, dy) => {
    const m = shape(a.b[0] + dx, a.b[1] + dy, a.b[2] + dx, a.b[3] + dy, (x, y) => a.t(x - dx, y - dy));
    if (a.parts) m.parts = a.parts.map(p => moved(p, dx, dy));
    return m;
  };
  // 太さ w(px) の折れ線。w1 を渡すと先端へ向けて太さが変わる
  function path(p, w, w1) {
    const e = w1 === undefined ? w : w1, parts = [];
    for (let i = 1; i < p.length; i++) {
      parts.push(cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], (w + (e - w) * (i - 1) / (p.length - 1)) / 2, (w + (e - w) * i / (p.length - 1)) / 2));
    }
    return uni(...parts);
  }
  function rrect(x, y, w, h, r) {
    return shape(x, y, x + w, y + h, (px, py) => {
      if (px < x || py < y || px > x + w || py > y + h) return false;
      const dx = Math.max(x + r - px, 0, px - (x + w - r)), dy = Math.max(y + r - py, 0, py - (y + h - r));
      return dx * dx + dy * dy <= r * r + 0.3;
    });
  }
  // 複雑な図形を一度だけ半画素の格子に写して判定を軽くする
  function cache(s) {
    const x0 = Math.floor(s.b[0]), y0 = Math.floor(s.b[1]);
    const w = (Math.ceil(s.b[2]) - x0) * 2 + 1, h = (Math.ceil(s.b[3]) - y0) * 2 + 1;
    const grid = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) grid[j * w + i] = s.t(x0 + i / 2, y0 + j / 2) ? 1 : 0;
    return shape(s.b[0], s.b[1], s.b[2], s.b[3], (x, y) => {
      const i = Math.round((x - x0) * 2), j = Math.round((y - y0) * 2);
      return i >= 0 && j >= 0 && i < w && j < h && grid[j * w + i] === 1;
    });
  }
  // Catmull-Rom 曲線で点列をなめらかにする
  function curve(p, closed, n) {
    n = n || 6;
    const res = [], L = p.length, at = i => (closed ? p[mod(i, L)] : p[Math.max(0, Math.min(L - 1, i))]);
    for (let i = 0; i < (closed ? L : L - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        res.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) res.push(p[L - 1]);
    return res;
  }
  const arcPts = (cx, cy, rx, ry, a0, a1, n) => Array.from({ length: (n || 10) + 1 }, (_, i) => {
    const a = a0 + (a1 - a0) * i / (n || 10);
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
  const rot = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + q[0] * c - q[1] * s, cy + q[0] * s + q[1] * c]);
  };

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.9) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function scan(s, fn) {
    if (s.parts) { for (const p of s.parts) scan(p, fn); return; }
    const x0 = Math.max(1, Math.floor(s.b[0])), y0 = Math.max(1, Math.floor(s.b[1]));
    const x1 = Math.min(S - 2, Math.ceil(s.b[2])), y1 = Math.min(S - 2, Math.ceil(s.b[3]));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (s.t(x, y)) fn(x, y, y * S + x);
  }
  // 面を塗り、外側に太さ lw の輪郭(lc)を付ける
  function draw(s, fill, lw, lc) {
    const ids = [];
    scan(s, (x, y, i) => { if (!msk[i]) { msk[i] = 1; ids.push(i); } });
    if (lw === undefined) lw = 2;
    if (lw) {
      const o = disc(lw);
      for (const i of ids) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < o.length; k++) {
          const X = x + o[k][0], Y = y + o[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = lc || K;
        }
      }
    }
    for (const i of ids) {
      const v = typeof fill === "function" ? fill(i % S, (i / S) | 0) : fill;
      if (v) g[i] = v;
      msk[i] = 0;
    }
  }
  // すでに描いた面の上だけに塗る
  function on(s, fill) {
    scan(s, (x, y, i) => {
      if (!g[i] || msk[i]) return;
      const v = typeof fill === "function" ? fill(x, y) : fill;
      if (v) g[i] = v;
    });
  }
  const stroke = (p, col, w, lw, lc) => draw(path(p, w), col, lw || 0, lc);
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
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put((i % S) + (ox || 0), ((i / S) | 0) + (oy || 0), L.c[k]);
    }
  }
  // 四方向のきらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    const root = Math.sqrt(r) + 0.2;
    draw(shape(x - r, y - r, x + r, y + r, (a, b) => Math.sqrt(Math.abs(a - x)) + Math.sqrt(Math.abs(b - y)) <= root), W, 1);
    if (r > 5) for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) put(x + a, y + b, K);
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }

  const PX = 78, PY = 119;
  // 手首を原点にした座標系の図形
  const FINGERS = [[-18, -74, 7.2], [-6, -85, 7.4], [6.5, -82, 7.4], [18.5, -68, 6.8]];
  const handL = cache(uni(
    ...FINGERS.map(q => cap(q[0] * 0.9, -40, q[0], q[1], q[2])),
    path(curve([[-10, -18], [-24, -29], [-32, -40], [-35, -52]], false, 4), 19, 13),
    poly(curve([[-24, -50], [0, -54], [25, -48], [25, -30], [16, -12], [13, 0], [-13, 0], [-15, -12], [-23, -26]], true, 4))
  ));
  const armL = cache(poly([[-17, 5], [17, 5], [23, 25], [-23, 25]]));
  const cuffL = cache(rrect(-18, -4, 36, 12, 3));

  function scene(f) {
    const ph = f / 24 * TAU, a = 0.33 * Math.sin(ph), vel = Math.cos(ph);
    const c = Math.cos(a), s = Math.sin(a);
    const lx = (x, y) => (x - PX) * c + (y - PY) * s;
    const ly = (x, y) => -(x - PX) * s + (y - PY) * c;
    const world = sh => {
      const [x0, y0, x1, y1] = sh.b, q = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(p => W_(p[0], p[1]));
      const xs = q.map(p => p[0]), ys = q.map(p => p[1]);
      return shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => sh.t(lx(x, y), ly(x, y)));
    };
    const W_ = (x, y) => [PX + x * c - y * s, PY + x * s + y * c];
    const seg = (pts, col, w) => stroke(pts.map(q => W_(q[0], q[1])), col, w);

    // 左右の動きの弧（振っている側を強く）
    for (const side of [-1, 1]) {
      const mid = -PI / 2 + side * 0.74, lead = vel * side < 0;
      const p = arcPts(PX, PY, 81, 81, mid - 0.23, mid + 0.23, 14);
      stroke(p, K, lead ? 4.6 : 3);
      if (lead && Math.abs(vel) > 0.35) {
        stroke(arcPts(PX, PY, 90, 90, mid - 0.13, mid + 0.13, 10), K, 3.2);
        stroke(arcPts(PX, PY, 72, 72, mid - 0.1 + side * 0.1, mid + 0.08 + side * 0.1, 8), K, 2.6);
      }
    }
    bake("hand" + Math.round(a * 1000), () => {
      // 袖
      draw(world(armL), (x, y) => {
        const u = lx(x, y);
        return mod(u, 9) < 3 ? dith(u > 9 ? 0.6 : 0.1, x, y) : dith(u > 9 ? 0.98 : 0.82, x, y);
      }, 3);
      const hand = world(handL);
      draw(hand, W, 3);
      on(cut(hand, moved(hand, -19, -12)), (x, y) => (mod(x, 4) === 0 && mod(y, 4) === 0) || (mod(x, 4) === 2 && mod(y, 4) === 2) ? K : 0);
      on(cut(hand, moved(hand, -7, -4)), tone(0.36));
      on(cut(hand, moved(hand, -3, -2)), tone(0.6));
      // そろえた指の境目
      for (const [x, y0] of [[-12, -75], [0.3, -81], [12.5, -71]]) {
        seg([[x, y0 + 1], [x * 0.94, -47]], K, 2.2);
      }
      for (const [x, y, r] of FINGERS) {
        seg([[x - 3.5, y], [x - 2, y - 3.5], [x + 1, y - 4]], tone(0.4), 1.4);
        seg([[x * 0.96 - 3.5, y + 17], [x * 0.96, y + 16.2], [x * 0.96 + 3.5, y + 17]], K, 1.1);
      }
      // 手のひらのしわ
      seg(curve([[-20, -40], [-9, -34], [-5, -23], [-7, -11]], false, 5), K, 2);
      seg(curve([[-23, -48], [-10, -44], [2, -38], [15, -37]], false, 5), K, 1.6);
      seg(curve([[-2, -49], [7, -46], [15, -48], [23, -44]], false, 5), K, 1.4);
      draw(world(cuffL), (x, y) => (lx(x, y) > 8 ? dith(0.38, x, y) : W), 3);
      seg([[-14, 3.5], [14, 3.5]], K, 1.2);
      const b = W_(10, 0);
      draw(ell(b[0], b[1], 2.6, 2.6), K, 0);
      put(b[0] - 1, b[1] - 1, W);
    });

    twinkle(f, 5, 131, 112, 10);
    twinkle(f, 21, 25, 112, 10);
    twinkle(f, 37, 134, 28, 9);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_wave_hand_mono;
},
function(){
const body_heart_beat_line_mono = (() => {
  // 心拍と赤いハート　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, PI = Math.PI, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (v, m) => ((v % m) + m) % m;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const dith = (d, x, y) => (d * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? K : W);
  const tone = d => (x, y) => dith(d, x, y);
  // 球面の網点。lo=最明部の濃さ, hi=陰の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    let d = hi - (hi - lo) * clamp((-0.45 * u - 0.55 * v + 0.7 * z) * 1.12);
    if (u * u + v * v > 0.78 && u + v > 0.35) d -= (hi - lo) * 0.3;
    return dith(d, x, y);
  };

  // 図形は { b: 外接矩形, t: 内外判定 }
  const shape = (x0, y0, x1, y1, t) => ({ b: [x0, y0, x1, y1], t });
  function ell(cx, cy, rx, ry, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry);
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    });
  }
  function poly(p) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    const rows = new Map();
    const cross = y => {
      const yy = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy)) xs.push((xj - xi) * (yy - yi) / (yj - yi) + xi);
      }
      return xs;
    };
    return shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      let xs = rows.get(y);
      if (!xs) { xs = cross(y); if (Number.isInteger(y)) rows.set(y, xs); }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r;
    });
  }
  function cap(x0, y0, x1, y1, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    return shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    });
  }
  function uni(...a) {
    const u = shape(Math.min(...a.map(s => s.b[0])), Math.min(...a.map(s => s.b[1])), Math.max(...a.map(s => s.b[2])), Math.max(...a.map(s => s.b[3])),
      (x, y) => a.some(s => x >= s.b[0] && x <= s.b[2] && y >= s.b[1] && y <= s.b[3] && s.t(x, y)));
    u.parts = a;
    return u;
  }
  const cut = (a, c) => ({ b: a.b, t: (x, y) => a.t(x, y) && !c.t(x, y) });
  const both = (a, c) => ({ b: a.b, t: (x, y) => a.t(x, y) && c.t(x, y) });
  const moved = (a, dx, dy) => {
    const m = shape(a.b[0] + dx, a.b[1] + dy, a.b[2] + dx, a.b[3] + dy, (x, y) => a.t(x - dx, y - dy));
    if (a.parts) m.parts = a.parts.map(p => moved(p, dx, dy));
    return m;
  };
  // 太さ w(px) の折れ線。w1 を渡すと先端へ向けて太さが変わる
  function path(p, w, w1) {
    const e = w1 === undefined ? w : w1, parts = [];
    for (let i = 1; i < p.length; i++) {
      parts.push(cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], (w + (e - w) * (i - 1) / (p.length - 1)) / 2, (w + (e - w) * i / (p.length - 1)) / 2));
    }
    return uni(...parts);
  }
  function rrect(x, y, w, h, r) {
    return shape(x, y, x + w, y + h, (px, py) => {
      if (px < x || py < y || px > x + w || py > y + h) return false;
      const dx = Math.max(x + r - px, 0, px - (x + w - r)), dy = Math.max(y + r - py, 0, py - (y + h - r));
      return dx * dx + dy * dy <= r * r + 0.3;
    });
  }
  // 複雑な図形を一度だけ半画素の格子に写して判定を軽くする
  function cache(s) {
    const x0 = Math.floor(s.b[0]), y0 = Math.floor(s.b[1]);
    const w = (Math.ceil(s.b[2]) - x0) * 2 + 1, h = (Math.ceil(s.b[3]) - y0) * 2 + 1;
    const grid = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) grid[j * w + i] = s.t(x0 + i / 2, y0 + j / 2) ? 1 : 0;
    return shape(s.b[0], s.b[1], s.b[2], s.b[3], (x, y) => {
      const i = Math.round((x - x0) * 2), j = Math.round((y - y0) * 2);
      return i >= 0 && j >= 0 && i < w && j < h && grid[j * w + i] === 1;
    });
  }
  // Catmull-Rom 曲線で点列をなめらかにする
  function curve(p, closed, n) {
    n = n || 6;
    const res = [], L = p.length, at = i => (closed ? p[mod(i, L)] : p[Math.max(0, Math.min(L - 1, i))]);
    for (let i = 0; i < (closed ? L : L - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        res.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) res.push(p[L - 1]);
    return res;
  }
  const arcPts = (cx, cy, rx, ry, a0, a1, n) => Array.from({ length: (n || 10) + 1 }, (_, i) => {
    const a = a0 + (a1 - a0) * i / (n || 10);
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
  const rot = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + q[0] * c - q[1] * s, cy + q[0] * s + q[1] * c]);
  };

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.9) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function scan(s, fn) {
    if (s.parts) { for (const p of s.parts) scan(p, fn); return; }
    const x0 = Math.max(1, Math.floor(s.b[0])), y0 = Math.max(1, Math.floor(s.b[1]));
    const x1 = Math.min(S - 2, Math.ceil(s.b[2])), y1 = Math.min(S - 2, Math.ceil(s.b[3]));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (s.t(x, y)) fn(x, y, y * S + x);
  }
  // 面を塗り、外側に太さ lw の輪郭(lc)を付ける
  function draw(s, fill, lw, lc) {
    const ids = [];
    scan(s, (x, y, i) => { if (!msk[i]) { msk[i] = 1; ids.push(i); } });
    if (lw === undefined) lw = 2;
    if (lw) {
      const o = disc(lw);
      for (const i of ids) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < o.length; k++) {
          const X = x + o[k][0], Y = y + o[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = lc || K;
        }
      }
    }
    for (const i of ids) {
      const v = typeof fill === "function" ? fill(i % S, (i / S) | 0) : fill;
      if (v) g[i] = v;
      msk[i] = 0;
    }
  }
  // すでに描いた面の上だけに塗る
  function on(s, fill) {
    scan(s, (x, y, i) => {
      if (!g[i] || msk[i]) return;
      const v = typeof fill === "function" ? fill(x, y) : fill;
      if (v) g[i] = v;
    });
  }
  const stroke = (p, col, w, lw, lc) => draw(path(p, w), col, lw || 0, lc);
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
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put((i % S) + (ox || 0), ((i / S) | 0) + (oy || 0), L.c[k]);
    }
  }
  // 四方向のきらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    const root = Math.sqrt(r) + 0.2;
    draw(shape(x - r, y - r, x + r, y + r, (a, b) => Math.sqrt(Math.abs(a - x)) + Math.sqrt(Math.abs(b - y)) <= root), W, 1);
    if (r > 5) for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) put(x + a, y + b, K);
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }

  const CX = 78, CY = 76;
  const LINE = [[20, 82], [38, 82], [45, 74], [52, 82], [59, 82], [64, 92], [74, 45], [86, 111], [94, 72], [100, 82], [109, 82], [117, 70], [125, 82], [136, 82]];
  const LEN = LINE.slice(1).map((p, i) => Math.hypot(p[0] - LINE[i][0], p[1] - LINE[i][1]));
  const TOTAL = LEN.reduce((a, b) => a + b, 0);
  // 線の始点から d だけ進んだ位置
  function along(d) {
    for (let i = 0; i < LEN.length; i++) {
      if (d <= LEN[i]) return [LINE[i][0] + (LINE[i + 1][0] - LINE[i][0]) * d / LEN[i], LINE[i][1] + (LINE[i + 1][1] - LINE[i][1]) * d / LEN[i]];
      d -= LEN[i];
    }
    return LINE[LINE.length - 1];
  }
  const heartShape = s => poly(Array.from({ length: 96 }, (_, i) => {
    const a = i / 96 * TAU, q = Math.sin(a);
    return [CX + 16 * q * q * q * s, CY - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a) + 2.5) * s];
  }));

  function heartLayer(s) {
    const heart = heartShape(s);
    draw(heart, (x, y) => {
      const u = (x - CX) / (16.5 * s), v = (y - CY + 3) / (15.5 * s);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return dith(clamp(1.06 - 0.6 * clamp(-0.45 * u - 0.55 * v + 0.7 * z)), x, y);
    }, 3.4);
    // 反射光とつや
    on(cut(cut(heart, moved(heart, -7, -7)), moved(heart, -2, -2)), tone(0.42));
    stroke(arcPts(CX - 7.6 * s, CY - 7.6 * s, 5.6 * s, 5.4 * s, PI * 0.98, PI * 1.5, 14), W, 5);
    draw(ell(CX - 12.6 * s, CY - 2.4 * s, 2.8, 3.6, -0.3), W, 0);
    stroke(arcPts(CX + 7.4 * s, CY - 7.6 * s, 5.4 * s, 5 * s, PI * 1.5, PI * 1.76, 8), W, 2.4);
  }

  function scene(f) {
    const u = f % 24;
    const beat = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.2, 0.26, 0.12, 0.02, 0.1, 0.14, 0.05][u] || 0;
    const s = 3.72 + beat;
    bake("heart" + Math.round(beat * 100), () => heartLayer(s));
    // 心電図の線
    stroke(LINE, K, 9);
    stroke(LINE, W, 2.6);
    const head = Math.min(TOTAL, u / 19 * TOTAL);
    if (u < 22) {
      // 光っている区間（始点・途中の折れ点・先頭）
      const tail = Math.max(0, head - 75), lit = [along(tail)];
      let acc = 0;
      for (let i = 0; i < LEN.length; i++) {
        acc += LEN[i];
        if (acc > tail && acc < head) lit.push(LINE[i + 1]);
      }
      lit.push(along(head));
      if (lit.length > 1 && head > tail) {
        stroke(lit, K, 10);
        stroke(lit, W, 5);
      }
      const h = along(head);
      draw(ell(h[0], h[1], 5, 5), W, 2.5);
      spark(h[0], h[1], 8);
    }
    // 鼓動の波
    if (u >= 10 && u < 18) {
      const o = Math.floor((u - 10) / 2);
      for (const [x, y, dx, dy] of [[24, 30, -1, -1], [132, 30, 1, -1], [33, 125, -1, 1], [123, 125, 1, 1]]) {
        stroke([[x + dx * o, y + dy * o], [x + dx * (o + 7), y + dy * (o + 7)]], K, 3.4);
      }
    }
    twinkle(f, 19, 132, 39, 10);
    twinkle(f, 43, 22, 118, 9);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_heart_beat_line_mono;
},
function(){
const body_strong_tooth_mono = (() => {
  // 歯ブラシと白い歯　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, PI = Math.PI, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (v, m) => ((v % m) + m) % m;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const dith = (d, x, y) => (d * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? K : W);
  const tone = d => (x, y) => dith(d, x, y);
  // 球面の網点。lo=最明部の濃さ, hi=陰の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    let d = hi - (hi - lo) * clamp((-0.45 * u - 0.55 * v + 0.7 * z) * 1.12);
    if (u * u + v * v > 0.78 && u + v > 0.35) d -= (hi - lo) * 0.3;
    return dith(d, x, y);
  };

  // 図形は { b: 外接矩形, t: 内外判定 }
  const shape = (x0, y0, x1, y1, t) => ({ b: [x0, y0, x1, y1], t });
  function ell(cx, cy, rx, ry, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry);
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    });
  }
  function poly(p) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    const rows = new Map();
    const cross = y => {
      const yy = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy)) xs.push((xj - xi) * (yy - yi) / (yj - yi) + xi);
      }
      return xs;
    };
    return shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      let xs = rows.get(y);
      if (!xs) { xs = cross(y); if (Number.isInteger(y)) rows.set(y, xs); }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r;
    });
  }
  function cap(x0, y0, x1, y1, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    return shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    });
  }
  function uni(...a) {
    const u = shape(Math.min(...a.map(s => s.b[0])), Math.min(...a.map(s => s.b[1])), Math.max(...a.map(s => s.b[2])), Math.max(...a.map(s => s.b[3])),
      (x, y) => a.some(s => x >= s.b[0] && x <= s.b[2] && y >= s.b[1] && y <= s.b[3] && s.t(x, y)));
    u.parts = a;
    return u;
  }
  const cut = (a, c) => ({ b: a.b, t: (x, y) => a.t(x, y) && !c.t(x, y) });
  const both = (a, c) => ({ b: a.b, t: (x, y) => a.t(x, y) && c.t(x, y) });
  const moved = (a, dx, dy) => {
    const m = shape(a.b[0] + dx, a.b[1] + dy, a.b[2] + dx, a.b[3] + dy, (x, y) => a.t(x - dx, y - dy));
    if (a.parts) m.parts = a.parts.map(p => moved(p, dx, dy));
    return m;
  };
  // 太さ w(px) の折れ線。w1 を渡すと先端へ向けて太さが変わる
  function path(p, w, w1) {
    const e = w1 === undefined ? w : w1, parts = [];
    for (let i = 1; i < p.length; i++) {
      parts.push(cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], (w + (e - w) * (i - 1) / (p.length - 1)) / 2, (w + (e - w) * i / (p.length - 1)) / 2));
    }
    return uni(...parts);
  }
  function rrect(x, y, w, h, r) {
    return shape(x, y, x + w, y + h, (px, py) => {
      if (px < x || py < y || px > x + w || py > y + h) return false;
      const dx = Math.max(x + r - px, 0, px - (x + w - r)), dy = Math.max(y + r - py, 0, py - (y + h - r));
      return dx * dx + dy * dy <= r * r + 0.3;
    });
  }
  // 複雑な図形を一度だけ半画素の格子に写して判定を軽くする
  function cache(s) {
    const x0 = Math.floor(s.b[0]), y0 = Math.floor(s.b[1]);
    const w = (Math.ceil(s.b[2]) - x0) * 2 + 1, h = (Math.ceil(s.b[3]) - y0) * 2 + 1;
    const grid = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) grid[j * w + i] = s.t(x0 + i / 2, y0 + j / 2) ? 1 : 0;
    return shape(s.b[0], s.b[1], s.b[2], s.b[3], (x, y) => {
      const i = Math.round((x - x0) * 2), j = Math.round((y - y0) * 2);
      return i >= 0 && j >= 0 && i < w && j < h && grid[j * w + i] === 1;
    });
  }
  // Catmull-Rom 曲線で点列をなめらかにする
  function curve(p, closed, n) {
    n = n || 6;
    const res = [], L = p.length, at = i => (closed ? p[mod(i, L)] : p[Math.max(0, Math.min(L - 1, i))]);
    for (let i = 0; i < (closed ? L : L - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        res.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) res.push(p[L - 1]);
    return res;
  }
  const arcPts = (cx, cy, rx, ry, a0, a1, n) => Array.from({ length: (n || 10) + 1 }, (_, i) => {
    const a = a0 + (a1 - a0) * i / (n || 10);
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
  const rot = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + q[0] * c - q[1] * s, cy + q[0] * s + q[1] * c]);
  };

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.9) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function scan(s, fn) {
    if (s.parts) { for (const p of s.parts) scan(p, fn); return; }
    const x0 = Math.max(1, Math.floor(s.b[0])), y0 = Math.max(1, Math.floor(s.b[1]));
    const x1 = Math.min(S - 2, Math.ceil(s.b[2])), y1 = Math.min(S - 2, Math.ceil(s.b[3]));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (s.t(x, y)) fn(x, y, y * S + x);
  }
  // 面を塗り、外側に太さ lw の輪郭(lc)を付ける
  function draw(s, fill, lw, lc) {
    const ids = [];
    scan(s, (x, y, i) => { if (!msk[i]) { msk[i] = 1; ids.push(i); } });
    if (lw === undefined) lw = 2;
    if (lw) {
      const o = disc(lw);
      for (const i of ids) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < o.length; k++) {
          const X = x + o[k][0], Y = y + o[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = lc || K;
        }
      }
    }
    for (const i of ids) {
      const v = typeof fill === "function" ? fill(i % S, (i / S) | 0) : fill;
      if (v) g[i] = v;
      msk[i] = 0;
    }
  }
  // すでに描いた面の上だけに塗る
  function on(s, fill) {
    scan(s, (x, y, i) => {
      if (!g[i] || msk[i]) return;
      const v = typeof fill === "function" ? fill(x, y) : fill;
      if (v) g[i] = v;
    });
  }
  const stroke = (p, col, w, lw, lc) => draw(path(p, w), col, lw || 0, lc);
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
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put((i % S) + (ox || 0), ((i / S) | 0) + (oy || 0), L.c[k]);
    }
  }
  // 四方向のきらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    const root = Math.sqrt(r) + 0.2;
    draw(shape(x - r, y - r, x + r, y + r, (a, b) => Math.sqrt(Math.abs(a - x)) + Math.sqrt(Math.abs(b - y)) <= root), W, 1);
    if (r > 5) for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) put(x + a, y + b, K);
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }

  const tooth = poly(curve([[25, 66], [31, 51], [45, 46], [56, 51], [64, 55], [72, 51], [84, 46], [98, 52], [103, 67], [100, 84], [93, 99], [92, 118], [86, 137], [77, 138], [73, 121], [64, 108], [55, 121], [51, 138], [42, 137], [36, 118], [35, 99], [28, 84]], true, 5));

  function toothLayer() {
    draw(tooth, W, 3.4);
    on(cut(tooth, moved(tooth, -16, -9)), (x, y) => (mod(x, 4) === 0 && mod(y, 4) === 0) || (mod(x, 4) === 2 && mod(y, 4) === 2) ? K : 0);
    on(cut(tooth, moved(tooth, -9, -5)), tone(0.34));
    on(cut(tooth, moved(tooth, -3, -2)), tone(0.62));
    // つや
    stroke(curve([[33, 80], [31, 68], [35, 58], [44, 53]], false, 6), K, 1.4);
    stroke(curve([[38, 106], [39, 120], [43, 129]], false, 5), tone(0.5), 1.6);
    // にっこり顔
    for (const x of [49, 77]) {
      stroke(arcPts(x, 82, 6, 6, PI * 1.08, PI * 1.92, 10), K, 3.4);
    }
    const mouth = poly(arcPts(63, 88, 9, 10, 0, PI, 14));
    draw(mouth, K, 1.5);
    draw(both(ell(63, 99, 7, 5), mouth), tone(0.35), 0);
    for (const x of [39, 87]) {
      for (let i = -1; i <= 1; i++) stroke([[x + i * 4 + 1.5, 89], [x + i * 4 - 1.5, 94]], K, 1.2);
    }
  }
  function bubble(x, y, r) {
    if (r < 2.5) { draw(ell(x, y, r, r), W, 1); return; }
    draw(ell(x, y, r, r), W, 1.6);
    on(cut(ell(x, y, r, r), ell(x - r * 0.35, y - r * 0.35, r, r)), tone(0.4));
    stroke(arcPts(x, y, r * 0.55, r * 0.55, PI * 1.05, PI * 1.5, 6), K, 1);
  }

  function scene(f) {
    bake("tooth", toothLayer);
    const swing = Math.sin(f / 12 * TAU), dx = Math.round(swing * 7), bend = -Math.cos(f / 12 * TAU) * 2.6;
    // 歯ブラシの柄
    const hx = [[78 + dx, 27], [102 + dx * 0.8, 27], [119 + dx * 0.6, 37], [129 + dx * 0.35, 58], [133 + dx * 0.2, 86], [134, 112]];
    const handle = path(curve(hx, false, 6), 12);
    draw(handle, (x, y) => (mod(x + y, 4) < 2 ? K : dith(0.15, x, y)), 3);
    stroke(curve(hx.map(q => [q[0] - 1.5, q[1] - 2.6]), false, 6), W, 2.6);
    const grip = path([[132 + dx * 0.25, 78], [133.5, 110]], 13);
    draw(grip, (x, y) => (mod(y, 7) < 2 ? W : dith(0.8, x, y)), 2);
    // 毛
    for (let i = 0; i < 7; i++) {
      const x = 37 + dx + i * 7;
      draw(path([[x, 30], [x + bend * 0.35, 39], [x + bend, 46]], 5), (a, b) => (i % 2 && b < 40 ? dith(0.5, a, b) : W), 1.6);
    }
    // ブラシの頭
    const headShape = rrect(29 + dx, 18, 55, 15, 7);
    draw(headShape, (x, y) => (y > 27 ? dith(0.7, x, y) : (mod(x + y, 4) < 2 ? K : dith(0.15, x, y))), 3);
    stroke([[35 + dx, 22], [68 + dx, 22]], W, 2.6);
    // 泡
    const bubbles = [[34, 48, 7, 0], [45, 51, 5, 5], [55, 47, 6.5, 2], [70, 49, 5.5, 7], [81, 46, 8, 3], [92, 50, 5, 9]];
    for (const [x, y, r, ph] of bubbles) {
      bubble(x + Math.round(swing * (ph % 3 - 1) * 2), y, r + Math.sin((f + ph * 2) / 12 * PI) * 0.9);
    }
    for (const [x, y0, ph] of [[18, 52, 0], [108, 60, 9], [17, 96, 17]]) {
      const k = (f + ph) % 24;
      if (k < 19) bubble(x + Math.round(Math.sin(k / 3) * 2), y0 - k, k < 13 ? 4.2 : 2.2);
    }
    twinkle(f, 5, 22, 118, 12);
    twinkle(f, 18, 108, 125, 11);
    twinkle(f, 31, 113, 74, 9);
    twinkle(f, 40, 19, 73, 9);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_strong_tooth_mono;
},
function(){
const body_foot_steps_mono = (() => {
  // 歩く左右の足　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, PI = Math.PI, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (v, m) => ((v % m) + m) % m;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const dith = (d, x, y) => (d * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? K : W);
  const tone = d => (x, y) => dith(d, x, y);
  // 球面の網点。lo=最明部の濃さ, hi=陰の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    let d = hi - (hi - lo) * clamp((-0.45 * u - 0.55 * v + 0.7 * z) * 1.12);
    if (u * u + v * v > 0.78 && u + v > 0.35) d -= (hi - lo) * 0.3;
    return dith(d, x, y);
  };

  // 図形は { b: 外接矩形, t: 内外判定 }
  const shape = (x0, y0, x1, y1, t) => ({ b: [x0, y0, x1, y1], t });
  function ell(cx, cy, rx, ry, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry);
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    });
  }
  function poly(p) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    const rows = new Map();
    const cross = y => {
      const yy = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy)) xs.push((xj - xi) * (yy - yi) / (yj - yi) + xi);
      }
      return xs;
    };
    return shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      let xs = rows.get(y);
      if (!xs) { xs = cross(y); if (Number.isInteger(y)) rows.set(y, xs); }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r;
    });
  }
  function cap(x0, y0, x1, y1, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    return shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    });
  }
  function uni(...a) {
    const u = shape(Math.min(...a.map(s => s.b[0])), Math.min(...a.map(s => s.b[1])), Math.max(...a.map(s => s.b[2])), Math.max(...a.map(s => s.b[3])),
      (x, y) => a.some(s => x >= s.b[0] && x <= s.b[2] && y >= s.b[1] && y <= s.b[3] && s.t(x, y)));
    u.parts = a;
    return u;
  }
  const cut = (a, c) => ({ b: a.b, t: (x, y) => a.t(x, y) && !c.t(x, y) });
  const both = (a, c) => ({ b: a.b, t: (x, y) => a.t(x, y) && c.t(x, y) });
  const moved = (a, dx, dy) => {
    const m = shape(a.b[0] + dx, a.b[1] + dy, a.b[2] + dx, a.b[3] + dy, (x, y) => a.t(x - dx, y - dy));
    if (a.parts) m.parts = a.parts.map(p => moved(p, dx, dy));
    return m;
  };
  // 太さ w(px) の折れ線。w1 を渡すと先端へ向けて太さが変わる
  function path(p, w, w1) {
    const e = w1 === undefined ? w : w1, parts = [];
    for (let i = 1; i < p.length; i++) {
      parts.push(cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], (w + (e - w) * (i - 1) / (p.length - 1)) / 2, (w + (e - w) * i / (p.length - 1)) / 2));
    }
    return uni(...parts);
  }
  function rrect(x, y, w, h, r) {
    return shape(x, y, x + w, y + h, (px, py) => {
      if (px < x || py < y || px > x + w || py > y + h) return false;
      const dx = Math.max(x + r - px, 0, px - (x + w - r)), dy = Math.max(y + r - py, 0, py - (y + h - r));
      return dx * dx + dy * dy <= r * r + 0.3;
    });
  }
  // 複雑な図形を一度だけ半画素の格子に写して判定を軽くする
  function cache(s) {
    const x0 = Math.floor(s.b[0]), y0 = Math.floor(s.b[1]);
    const w = (Math.ceil(s.b[2]) - x0) * 2 + 1, h = (Math.ceil(s.b[3]) - y0) * 2 + 1;
    const grid = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) grid[j * w + i] = s.t(x0 + i / 2, y0 + j / 2) ? 1 : 0;
    return shape(s.b[0], s.b[1], s.b[2], s.b[3], (x, y) => {
      const i = Math.round((x - x0) * 2), j = Math.round((y - y0) * 2);
      return i >= 0 && j >= 0 && i < w && j < h && grid[j * w + i] === 1;
    });
  }
  // Catmull-Rom 曲線で点列をなめらかにする
  function curve(p, closed, n) {
    n = n || 6;
    const res = [], L = p.length, at = i => (closed ? p[mod(i, L)] : p[Math.max(0, Math.min(L - 1, i))]);
    for (let i = 0; i < (closed ? L : L - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        res.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) res.push(p[L - 1]);
    return res;
  }
  const arcPts = (cx, cy, rx, ry, a0, a1, n) => Array.from({ length: (n || 10) + 1 }, (_, i) => {
    const a = a0 + (a1 - a0) * i / (n || 10);
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
  const rot = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + q[0] * c - q[1] * s, cy + q[0] * s + q[1] * c]);
  };

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.9) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function scan(s, fn) {
    if (s.parts) { for (const p of s.parts) scan(p, fn); return; }
    const x0 = Math.max(1, Math.floor(s.b[0])), y0 = Math.max(1, Math.floor(s.b[1]));
    const x1 = Math.min(S - 2, Math.ceil(s.b[2])), y1 = Math.min(S - 2, Math.ceil(s.b[3]));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (s.t(x, y)) fn(x, y, y * S + x);
  }
  // 面を塗り、外側に太さ lw の輪郭(lc)を付ける
  function draw(s, fill, lw, lc) {
    const ids = [];
    scan(s, (x, y, i) => { if (!msk[i]) { msk[i] = 1; ids.push(i); } });
    if (lw === undefined) lw = 2;
    if (lw) {
      const o = disc(lw);
      for (const i of ids) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < o.length; k++) {
          const X = x + o[k][0], Y = y + o[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = lc || K;
        }
      }
    }
    for (const i of ids) {
      const v = typeof fill === "function" ? fill(i % S, (i / S) | 0) : fill;
      if (v) g[i] = v;
      msk[i] = 0;
    }
  }
  // すでに描いた面の上だけに塗る
  function on(s, fill) {
    scan(s, (x, y, i) => {
      if (!g[i] || msk[i]) return;
      const v = typeof fill === "function" ? fill(x, y) : fill;
      if (v) g[i] = v;
    });
  }
  const stroke = (p, col, w, lw, lc) => draw(path(p, w), col, lw || 0, lc);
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
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put((i % S) + (ox || 0), ((i / S) | 0) + (oy || 0), L.c[k]);
    }
  }
  // 四方向のきらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    const root = Math.sqrt(r) + 0.2;
    draw(shape(x - r, y - r, x + r, y + r, (a, b) => Math.sqrt(Math.abs(a - x)) + Math.sqrt(Math.abs(b - y)) <= root), W, 1);
    if (r > 5) for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) put(x + a, y + b, K);
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }

  // 左足の靴底（中心が原点）。右足は左右反転して使う
  const SOLE = curve([[1, -47], [14, -42], [20, -29], [20, -14], [13, 2], [12, 16], [16, 29], [13, 42], [1, 48], [-11, 44], [-16, 33], [-15, 19], [-18, 5], [-21, -13], [-20, -30], [-12, -42]], true, 5);
  const OUTER = cache(poly(SOLE));
  const INNER = cache(poly(SOLE.map(q => [q[0] * 0.76, q[1] * 0.85])));

  function sole(cx, cy, ang, mirror, lit) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const lx = (x, y) => ((x - cx) * c + (y - cy) * s) * mirror;
    const ly = (x, y) => -(x - cx) * s + (y - cy) * c;
    const world = sh => shape(cx - 54, cy - 54, cx + 54, cy + 54, (x, y) => sh.t(lx(x, y), ly(x, y)));
    const outer = world(OUTER), inner = world(INNER);
    draw(outer, lit ? W : tone(0.86), 3.4);
    on(cut(outer, moved(outer, -5, -4)), tone(lit ? 0.5 : 0.97));
    draw(inner, 0, 1.4, lit ? K : W);
    // 溝の模様
    draw(inner, (x, y) => {
      const u = lx(x, y), v = ly(x, y);
      let groove = false;
      if (v < 1) groove = mod(v + Math.abs(u) * 0.75, 9) < 3.6 && Math.abs(u) > 1.4;
      else if (v > 18) groove = mod(v, 7) < 3;
      if (lit) return groove ? K : dith(clamp((u * 0.6 + v * 0.2) / 70), x, y);
      return groove ? W : dith(0.84, x, y);
    }, 0);
    // 土踏まずの楕円マーク
    const mark = world(ell(-1, 9.5, 9, 5.5));
    draw(mark, lit ? K : W, 1.6, lit ? W : K);
    draw(world(ell(-1, 9.5, 5.5, 2.4)), lit ? W : K, 0);
    stroke([[cx + (-14 * mirror) * c - (-22) * s, cy + (-14 * mirror) * s + (-22) * c], [cx + (-10 * mirror) * c - (-36) * s, cy + (-10 * mirror) * s + (-36) * c]], W, 2);
  }

  function scene(f) {
    const u = f % 24, left = f < 24;
    const pop = [-2, -5, -7, -7, -5, -3, -1, 1][u] || 0;
    bake("L" + left, () => sole(47, 85, -0.16, 1, left), 0, left ? pop : 0);
    bake("R" + left, () => sole(107, 62, 0.16, -1, !left), 0, left ? 0 : pop);
    // 光っている足の輝き
    const o = u % 8 < 4 ? 0 : 2;
    const rays = left
      ? [[23, 48, -1, -1], [19, 71, -1, 0], [43, 31, 0, -1], [66, 36, 1, -1]]
      : [[132, 28, 1, -1], [134, 50, 1, 0], [111, 19, 0, -1], [88, 17, -1, -1]];
    for (const [x, y, dx, dy] of rays) {
      const yy = Math.max(19, y + Math.round(pop / 2));
      stroke([[x + dx * o, yy + dy * o], [x + dx * (o + 6), yy + dy * (o + 6)]], K, 3.4);
    }
    // 着地の砂ぼこり
    if (u >= 7 && u < 15) {
      const k = u - 7, x = left ? 47 : 107, y = left ? 131 : 110, r = k < 4 ? 4.2 : 2.6;
      for (const d of [-1, 1]) {
        draw(ell(x + d * (17 + k * 1.3), y - k * 0.7, r, r * 0.8), W, 1.6);
        draw(ell(x + d * (23 + k * 1.4), y + 1 - k, r * 0.55, r * 0.5), W, 1.4);
      }
    }
    // 歩数の点
    for (let i = 0; i < 3; i++) {
      const x = 97 + i * 18, lit = Math.floor(f / 8) % 3 === i;
      draw(ell(x, 132, lit ? 6.5 : 5.2, lit ? 6.5 : 5.2), lit ? W : tone(0.75), 2.5);
      if (lit) draw(ell(x, 132, 3, 3), K, 0);
    }
    twinkle(f, 11, 21, 25, 11);
    twinkle(f, 35, 136, 105, 11);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_foot_steps_mono;
},
function(){
const sci_volcano_model_mono = (() => {
  // 火山断面の模型　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, PI = Math.PI, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (v, m) => ((v % m) + m) % m;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const dith = (d, x, y) => (d * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? K : W);
  const tone = d => (x, y) => dith(d, x, y);
  // 球面の網点。lo=最明部の濃さ, hi=陰の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    let d = hi - (hi - lo) * clamp((-0.45 * u - 0.55 * v + 0.7 * z) * 1.12);
    if (u * u + v * v > 0.78 && u + v > 0.35) d -= (hi - lo) * 0.3;
    return dith(d, x, y);
  };

  // 図形は { b: 外接矩形, t: 内外判定 }
  const shape = (x0, y0, x1, y1, t) => ({ b: [x0, y0, x1, y1], t });
  function ell(cx, cy, rx, ry, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry);
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    });
  }
  function poly(p) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    const rows = new Map();
    const cross = y => {
      const yy = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy)) xs.push((xj - xi) * (yy - yi) / (yj - yi) + xi);
      }
      return xs;
    };
    return shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      let xs = rows.get(y);
      if (!xs) { xs = cross(y); if (Number.isInteger(y)) rows.set(y, xs); }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r;
    });
  }
  function cap(x0, y0, x1, y1, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    return shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    });
  }
  function uni(...a) {
    const u = shape(Math.min(...a.map(s => s.b[0])), Math.min(...a.map(s => s.b[1])), Math.max(...a.map(s => s.b[2])), Math.max(...a.map(s => s.b[3])),
      (x, y) => a.some(s => x >= s.b[0] && x <= s.b[2] && y >= s.b[1] && y <= s.b[3] && s.t(x, y)));
    u.parts = a;
    return u;
  }
  const cut = (a, c) => ({ b: a.b, t: (x, y) => a.t(x, y) && !c.t(x, y) });
  const both = (a, c) => ({ b: a.b, t: (x, y) => a.t(x, y) && c.t(x, y) });
  const moved = (a, dx, dy) => {
    const m = shape(a.b[0] + dx, a.b[1] + dy, a.b[2] + dx, a.b[3] + dy, (x, y) => a.t(x - dx, y - dy));
    if (a.parts) m.parts = a.parts.map(p => moved(p, dx, dy));
    return m;
  };
  // 太さ w(px) の折れ線。w1 を渡すと先端へ向けて太さが変わる
  function path(p, w, w1) {
    const e = w1 === undefined ? w : w1, parts = [];
    for (let i = 1; i < p.length; i++) {
      parts.push(cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], (w + (e - w) * (i - 1) / (p.length - 1)) / 2, (w + (e - w) * i / (p.length - 1)) / 2));
    }
    return uni(...parts);
  }
  function rrect(x, y, w, h, r) {
    return shape(x, y, x + w, y + h, (px, py) => {
      if (px < x || py < y || px > x + w || py > y + h) return false;
      const dx = Math.max(x + r - px, 0, px - (x + w - r)), dy = Math.max(y + r - py, 0, py - (y + h - r));
      return dx * dx + dy * dy <= r * r + 0.3;
    });
  }
  // 複雑な図形を一度だけ半画素の格子に写して判定を軽くする
  function cache(s) {
    const x0 = Math.floor(s.b[0]), y0 = Math.floor(s.b[1]);
    const w = (Math.ceil(s.b[2]) - x0) * 2 + 1, h = (Math.ceil(s.b[3]) - y0) * 2 + 1;
    const grid = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) grid[j * w + i] = s.t(x0 + i / 2, y0 + j / 2) ? 1 : 0;
    return shape(s.b[0], s.b[1], s.b[2], s.b[3], (x, y) => {
      const i = Math.round((x - x0) * 2), j = Math.round((y - y0) * 2);
      return i >= 0 && j >= 0 && i < w && j < h && grid[j * w + i] === 1;
    });
  }
  // Catmull-Rom 曲線で点列をなめらかにする
  function curve(p, closed, n) {
    n = n || 6;
    const res = [], L = p.length, at = i => (closed ? p[mod(i, L)] : p[Math.max(0, Math.min(L - 1, i))]);
    for (let i = 0; i < (closed ? L : L - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        res.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) res.push(p[L - 1]);
    return res;
  }
  const arcPts = (cx, cy, rx, ry, a0, a1, n) => Array.from({ length: (n || 10) + 1 }, (_, i) => {
    const a = a0 + (a1 - a0) * i / (n || 10);
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
  const rot = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + q[0] * c - q[1] * s, cy + q[0] * s + q[1] * c]);
  };

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.9) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function scan(s, fn) {
    if (s.parts) { for (const p of s.parts) scan(p, fn); return; }
    const x0 = Math.max(1, Math.floor(s.b[0])), y0 = Math.max(1, Math.floor(s.b[1]));
    const x1 = Math.min(S - 2, Math.ceil(s.b[2])), y1 = Math.min(S - 2, Math.ceil(s.b[3]));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (s.t(x, y)) fn(x, y, y * S + x);
  }
  // 面を塗り、外側に太さ lw の輪郭(lc)を付ける
  function draw(s, fill, lw, lc) {
    const ids = [];
    scan(s, (x, y, i) => { if (!msk[i]) { msk[i] = 1; ids.push(i); } });
    if (lw === undefined) lw = 2;
    if (lw) {
      const o = disc(lw);
      for (const i of ids) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < o.length; k++) {
          const X = x + o[k][0], Y = y + o[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = lc || K;
        }
      }
    }
    for (const i of ids) {
      const v = typeof fill === "function" ? fill(i % S, (i / S) | 0) : fill;
      if (v) g[i] = v;
      msk[i] = 0;
    }
  }
  // すでに描いた面の上だけに塗る
  function on(s, fill) {
    scan(s, (x, y, i) => {
      if (!g[i] || msk[i]) return;
      const v = typeof fill === "function" ? fill(x, y) : fill;
      if (v) g[i] = v;
    });
  }
  const stroke = (p, col, w, lw, lc) => draw(path(p, w), col, lw || 0, lc);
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
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put((i % S) + (ox || 0), ((i / S) | 0) + (oy || 0), L.c[k]);
    }
  }
  // 四方向のきらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    const root = Math.sqrt(r) + 0.2;
    draw(shape(x - r, y - r, x + r, y + r, (a, b) => Math.sqrt(Math.abs(a - x)) + Math.sqrt(Math.abs(b - y)) <= root), W, 1);
    if (r > 5) for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) put(x + a, y + b, K);
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }

  const hill = poly([[13, 128], [23, 112], [36, 85], [52, 58], [61, 46], [68, 49], [78, 47], [88, 49], [95, 46], [105, 60], [120, 88], [134, 113], [143, 128]]);
  const pipe = uni(
    path([[78, 114], [75, 98], [79, 82], [76, 66], [78, 48]], 11),
    path([[78, 90], [91, 82], [97, 72]], 7)
  );

  function mountain() {
    draw(hill, K, 3);
    // 左半分: 緑の山肌
    const green = both(hill, poly([[0, 0], [72, 0], [72, 156], [0, 156]]));
    draw(green, (x, y) => {
      const ridge = Math.sin((x * 1.5 + y) * 0.22 + Math.sin(y * 0.11) * 2);
      return dith(clamp(0.34 + ridge * 0.2 + (x - 40) / 260 + (y - 80) / 420), x, y);
    }, 0);
    for (const [x, y] of [[31, 112], [44, 101], [55, 83], [38, 122], [55, 116], [64, 103], [47, 73], [65, 70], [24, 124], [63, 123]]) {
      draw(poly([[x, y - 10], [x + 6, y + 3], [x - 6, y + 3]]), (a, b) => (a < x - 1 ? W : dith(0.72, a, b)), 2);
      stroke([[x, y + 4], [x, y + 6]], K, 2.4);
    }
    // 右半分: 地層の断面
    const inner = both(shape(72, 40, 150, 128, (x, y) => x >= 72), both(hill, moved(hill, -7, 2)));
    on(both(hill, shape(72, 40, 150, 128, x => x >= 72)), tone(0.74));
    on(inner, (x, y) => {
      const d = y - (x - 72) * 0.32 + Math.sin(x * 0.16) * 2;
      const layer = mod(Math.floor(d / 14), 4), edge = mod(d, 14) < 1.8;
      if (edge) return K;
      if (layer === 0) return (mod(x, 6) < 2 && mod(y, 5) < 2) ? K : W;
      if (layer === 1) return mod(x + y, 6) < 2 ? K : W;
      if (layer === 2) {
        const row = Math.floor(d / 5);
        return mod(x + row * 5, 11) < 1.4 || mod(d, 5) < 1 ? K : dith(0.14, x, y);
      }
      return hash(x >> 1, y >> 1) < 0.2 ? W : dith(0.6, x, y);
    });
    stroke([[72, 50], [72, 127]], W, 2.2);
  }

  function scene(f) {
    const beat = Math.sin(f / 12 * TAU);
    // 噴煙
    for (let k = 2; k >= 0; k--) {
      const u = (f + k * 16) % 48;
      const r = 4 + 9 * Math.sin(PI * u / 56);
      const x = 78 + Math.sin(u / 7) * 5 + u * 0.55, y = 38 - u * 0.44;
      const puff = uni(ell(x, y, r, r * 0.88), ell(x - r * 0.75, y + r * 0.3, r * 0.62, r * 0.6), ell(x + r * 0.7, y + r * 0.35, r * 0.6, r * 0.55));
      draw(puff, ball(x, y, r * 1.4, r * 1.2, -0.05, 0.6), 2.4);
    }
    bake("mountain", mountain);
    // マグマ溜まりと火道（下から上へ流れる）
    const flow = (x, y) => {
      const v = mod(y + f + Math.sin(x * 0.35) * 3, 12);
      return v < 3.6 ? dith(0.62, x, y) : v < 5 ? dith(0.25, x, y) : W;
    };
    const chamber = ell(80, 117, 24 + beat * 1.6, 9.5 + beat * 1.2);
    const magma = uni(pipe, chamber);
    draw(magma, flow, 3.4);
    draw(ell(80, 118, 11 + beat * 3, 3.6 + beat), W, 1);
    for (const [x, ph] of [[66, 0], [93, 7], [84, 3]]) {
      const k = (f + ph) % 12;
      if (k < 7) draw(ell(x, 122 - k, 2, 2), W, 1);
    }
    // 火口と斜面を流れる溶岩
    draw(ell(78, 48, 15 + (beat > 0.4 ? 1 : 0), 4.4 + (beat > 0.4 ? 1 : 0)), flow, 3);
    const len = 20 + Math.sin(f / 24 * TAU) * 9;
    const run = [[66, 48], [60, 52], [58, 60], [52, 66], [50, 76], [45, 82], [43, 92]];
    const pts = [run[0]];
    let left = len * 1.9;
    for (let i = 1; i < run.length && left > 0; i++) {
      const a = run[i - 1], b = run[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.min(1, left / d);
      pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      left -= d;
    }
    draw(path(pts, 6), flow, 2.4);
    const tip = pts[pts.length - 1];
    draw(ell(tip[0], tip[1], 4, 4.4), W, 2);
    // 飛び散る火の粉
    for (const [vx, ph] of [[-30, 0], [30, 8], [-13, 16]]) {
      const u = (f + ph) % 24;
      if (u < 12) {
        const k = u / 11, x = 78 + vx * k, y = 42 - Math.sin(k * PI * 0.82) * 24;
        draw(ell(x, y, u < 7 ? 3 : 2, u < 7 ? 3 : 2), W, 2.4);
      }
    }
    // 展示台
    const stand = rrect(11, 128, 134, 14, 3);
    draw(stand, (x, y) => {
      if (y < 132) return mod(x + Math.sin(y) * 3, 13) < 1 ? K : W;
      return dith(mod(y + Math.sin(x * 0.07) * 2, 4) < 1 ? 0.95 : x > 110 ? 0.72 : 0.5, x, y);
    }, 3);
    draw(rrect(63, 133, 30, 7, 2), (x, y) => (x > 88 ? dith(0.3, x, y) : W), 2);
    twinkle(f, 20, 24, 44, 11);
    twinkle(f, 38, 135, 70, 10);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_volcano_model_mono;
},
function(){
const sci_weather_vane_mono = (() => {
  // 屋根の風見鶏　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, PI = Math.PI, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (v, m) => ((v % m) + m) % m;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const dith = (d, x, y) => (d * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? K : W);
  const tone = d => (x, y) => dith(d, x, y);
  // 球面の網点。lo=最明部の濃さ, hi=陰の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    let d = hi - (hi - lo) * clamp((-0.45 * u - 0.55 * v + 0.7 * z) * 1.12);
    if (u * u + v * v > 0.78 && u + v > 0.35) d -= (hi - lo) * 0.3;
    return dith(d, x, y);
  };

  // 図形は { b: 外接矩形, t: 内外判定 }
  const shape = (x0, y0, x1, y1, t) => ({ b: [x0, y0, x1, y1], t });
  function ell(cx, cy, rx, ry, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry);
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    });
  }
  function poly(p) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    const rows = new Map();
    const cross = y => {
      const yy = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy)) xs.push((xj - xi) * (yy - yi) / (yj - yi) + xi);
      }
      return xs;
    };
    return shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      let xs = rows.get(y);
      if (!xs) { xs = cross(y); if (Number.isInteger(y)) rows.set(y, xs); }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r;
    });
  }
  function cap(x0, y0, x1, y1, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    return shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    });
  }
  function uni(...a) {
    const u = shape(Math.min(...a.map(s => s.b[0])), Math.min(...a.map(s => s.b[1])), Math.max(...a.map(s => s.b[2])), Math.max(...a.map(s => s.b[3])),
      (x, y) => a.some(s => x >= s.b[0] && x <= s.b[2] && y >= s.b[1] && y <= s.b[3] && s.t(x, y)));
    u.parts = a;
    return u;
  }
  const cut = (a, c) => ({ b: a.b, t: (x, y) => a.t(x, y) && !c.t(x, y) });
  const both = (a, c) => ({ b: a.b, t: (x, y) => a.t(x, y) && c.t(x, y) });
  const moved = (a, dx, dy) => {
    const m = shape(a.b[0] + dx, a.b[1] + dy, a.b[2] + dx, a.b[3] + dy, (x, y) => a.t(x - dx, y - dy));
    if (a.parts) m.parts = a.parts.map(p => moved(p, dx, dy));
    return m;
  };
  // 太さ w(px) の折れ線。w1 を渡すと先端へ向けて太さが変わる
  function path(p, w, w1) {
    const e = w1 === undefined ? w : w1, parts = [];
    for (let i = 1; i < p.length; i++) {
      parts.push(cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], (w + (e - w) * (i - 1) / (p.length - 1)) / 2, (w + (e - w) * i / (p.length - 1)) / 2));
    }
    return uni(...parts);
  }
  function rrect(x, y, w, h, r) {
    return shape(x, y, x + w, y + h, (px, py) => {
      if (px < x || py < y || px > x + w || py > y + h) return false;
      const dx = Math.max(x + r - px, 0, px - (x + w - r)), dy = Math.max(y + r - py, 0, py - (y + h - r));
      return dx * dx + dy * dy <= r * r + 0.3;
    });
  }
  // 複雑な図形を一度だけ半画素の格子に写して判定を軽くする
  function cache(s) {
    const x0 = Math.floor(s.b[0]), y0 = Math.floor(s.b[1]);
    const w = (Math.ceil(s.b[2]) - x0) * 2 + 1, h = (Math.ceil(s.b[3]) - y0) * 2 + 1;
    const grid = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) grid[j * w + i] = s.t(x0 + i / 2, y0 + j / 2) ? 1 : 0;
    return shape(s.b[0], s.b[1], s.b[2], s.b[3], (x, y) => {
      const i = Math.round((x - x0) * 2), j = Math.round((y - y0) * 2);
      return i >= 0 && j >= 0 && i < w && j < h && grid[j * w + i] === 1;
    });
  }
  // Catmull-Rom 曲線で点列をなめらかにする
  function curve(p, closed, n) {
    n = n || 6;
    const res = [], L = p.length, at = i => (closed ? p[mod(i, L)] : p[Math.max(0, Math.min(L - 1, i))]);
    for (let i = 0; i < (closed ? L : L - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        res.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) res.push(p[L - 1]);
    return res;
  }
  const arcPts = (cx, cy, rx, ry, a0, a1, n) => Array.from({ length: (n || 10) + 1 }, (_, i) => {
    const a = a0 + (a1 - a0) * i / (n || 10);
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
  const rot = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + q[0] * c - q[1] * s, cy + q[0] * s + q[1] * c]);
  };

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.9) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function scan(s, fn) {
    if (s.parts) { for (const p of s.parts) scan(p, fn); return; }
    const x0 = Math.max(1, Math.floor(s.b[0])), y0 = Math.max(1, Math.floor(s.b[1]));
    const x1 = Math.min(S - 2, Math.ceil(s.b[2])), y1 = Math.min(S - 2, Math.ceil(s.b[3]));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (s.t(x, y)) fn(x, y, y * S + x);
  }
  // 面を塗り、外側に太さ lw の輪郭(lc)を付ける
  function draw(s, fill, lw, lc) {
    const ids = [];
    scan(s, (x, y, i) => { if (!msk[i]) { msk[i] = 1; ids.push(i); } });
    if (lw === undefined) lw = 2;
    if (lw) {
      const o = disc(lw);
      for (const i of ids) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < o.length; k++) {
          const X = x + o[k][0], Y = y + o[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = lc || K;
        }
      }
    }
    for (const i of ids) {
      const v = typeof fill === "function" ? fill(i % S, (i / S) | 0) : fill;
      if (v) g[i] = v;
      msk[i] = 0;
    }
  }
  // すでに描いた面の上だけに塗る
  function on(s, fill) {
    scan(s, (x, y, i) => {
      if (!g[i] || msk[i]) return;
      const v = typeof fill === "function" ? fill(x, y) : fill;
      if (v) g[i] = v;
    });
  }
  const stroke = (p, col, w, lw, lc) => draw(path(p, w), col, lw || 0, lc);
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
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put((i % S) + (ox || 0), ((i / S) | 0) + (oy || 0), L.c[k]);
    }
  }
  // 四方向のきらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    const root = Math.sqrt(r) + 0.2;
    draw(shape(x - r, y - r, x + r, y + r, (a, b) => Math.sqrt(Math.abs(a - x)) + Math.sqrt(Math.abs(b - y)) <= root), W, 1);
    if (r > 5) for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) put(x + a, y + b, K);
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }

  const OX = 78, OY = 70;
  // 矢と風見鶏（軸を原点にした座標）
  const VANE = cache(uni(
    path([[-42, 0], [44, 0]], 6),
    poly([[39, -12], [60, 0], [39, 12]]),
    poly([[-38, 0], [-47, -13], [-59, -13], [-50, 0], [-59, 13], [-47, 13]]),
    path(curve([[-9, -25], [-17, -41], [-26, -47], [-34, -42]], false, 5), 10, 3),
    path(curve([[-11, -22], [-23, -34], [-33, -34], [-38, -25]], false, 5), 9, 3),
    path(curve([[-11, -19], [-22, -24], [-31, -20], [-33, -11]], false, 5), 8, 3),
    ell(2, -21, 18, 12, -0.15),
    poly(curve([[3, -29], [12, -44], [22, -44], [23, -31], [18, -18], [6, -14]], true, 4)),
    ell(19, -44, 8, 7.5),
    ell(13, -52, 3.4, 4), ell(19, -54, 3.4, 4.6), ell(25, -51, 3, 3.6),
    poly([[25, -47], [37, -42], [25, -40]]),
    ell(24, -36, 3, 4.4),
    path([[-2, -12], [-4, -2]], 4), path([[8, -12], [11, -2]], 4),
    path([[-10, -2], [3, -2]], 3), path([[6, -2], [19, -2]], 3)
  ));

  function base() {
    // 瓦屋根
    const roof = poly([[18, 141], [78, 111], [138, 141]]);
    draw(roof, (x, y) => {
      const row = Math.floor((y - 111) / 6), cx = mod(x + row * 5, 10) - 5, cy = mod(y - 111, 6);
      if (cy + cx * cx * 0.14 > 4.6) return K;
      if (cy < 1.2) return x > 78 ? dith(0.4, x, y) : W;
      return dith(x > 78 ? 0.62 : 0.28, x, y);
    }, 3);
    const ridge = path([[20, 139], [78, 110], [136, 139]], 6);
    draw(ridge, (x, y) => (mod(x, 9) < 2 ? K : x > 82 ? dith(0.35, x, y) : W), 2.4);
    // 支柱
    draw(rrect(74.5, 68, 7, 46, 2), (x, y) => (x < 77 ? W : dith(x > 79 ? 0.95 : 0.6, x, y)), 2.6);
    draw(poly([[71, 104], [85, 104], [90, 116], [78, 111], [66, 116]]), (x, y) => (x < 75 ? dith(0.2, x, y) : dith(0.8, x, y)), 2.4);
    // 方角の十字（奥行きの腕は斜め）
    draw(path([[60, 104], [96, 86]], 5), (x, y) => dith(0.25, x, y), 2);
    for (const [x, y] of [[59, 105], [97, 85]]) draw(ell(x, y, 5, 5), ball(x, y, 5, 5, 0.1, 0.95), 2.4);
    draw(rrect(38, 92.5, 80, 5, 2), (x, y) => (y < 95 ? W : dith(0.75, x, y)), 2.4);
    for (const x of [35, 121]) {
      const diamond = poly([[x - 8, 95], [x, 85], [x + 8, 95], [x, 105]]);
      draw(diamond, (a, b) => (a < x && b < 95 ? W : a >= x && b >= 95 ? K : dith(0.5, a, b)), 2.6);
    }
    draw(ell(78, 95, 7, 6), ball(78, 95, 7, 6, 0, 0.95), 2.4);
  }

  function scene(f) {
    // 風の筋
    for (const [y, off, len] of [[21, 0, 20], [52, 40, 14], [118, 68, 16]]) {
      const x = 12 + mod(f * 2 + off, 96) * 1.08;
      const end = Math.min(138, x + len);
      if (end - x > 5) {
        stroke(curve([[x, y], [(x + end) / 2, y + 1], [end, y], [end + 5, y - 3], [end + 3, y - 7], [end - 1, y - 5]], false, 5), K, 2.4);
        stroke([[x - 7, y + 6], [x + len * 0.4, y + 6]], K, 1.6);
      }
    }
    bake("base", base);
    // 風を受けて左右へ回る
    const phi = PI / 2 - 1.3 * Math.cos(f / 48 * TAU);
    const raw = Math.cos(phi), s = (raw < 0 ? -1 : 1) * Math.max(0.36, Math.abs(raw));
    const lean = Math.sin(phi) * 0.09;
    const to = p => p.map(q => [OX + q[0] * s, OY + q[1] + q[0] * lean]);
    const world = sh => shape(OX - 66, OY - 66, OX + 66, OY + 22, (x, y) => {
      const u = (x - OX) / s;
      return sh.t(u, y - OY - u * lean);
    });
    const vane = world(VANE);
    draw(vane, K, 2.6);
    const line = (pts, w) => stroke(to(pts), W, w || 1.3);
    // 彫り線のハイライト
    line([[-39, -1.4], [40, -1.4]]);
    line([[42, -8], [54, -1]]);
    line([[-56, -11], [-48, -11], [-41, -1]]);
    line(curve([[-11, -29], [-18, -40], [-26, -44], [-31, -42]], false, 5), 1.6);
    line(curve([[-13, -26], [-23, -33], [-31, -32], [-35, -28]], false, 5));
    line(curve([[-13, -21], [-22, -22], [-28, -19], [-30, -14]], false, 5));
    line(curve([[-10, -26], [-2, -30], [8, -28], [10, -21], [3, -15], [-8, -16]], false, 5), 1.6);
    for (const y of [-24, -19]) line(curve([[-8, y], [-1, y + 2], [5, y - 1]], false, 4));
    line(curve([[7, -32], [12, -40], [17, -41]], false, 4));
    line(curve([[12, -26], [17, -32], [19, -37]], false, 4));
    const eye = to([[20, -46]])[0];
    draw(ell(eye[0], eye[1], 2.4, 2.4), W, 0);
    put(eye[0] + (s > 0 ? 1 : -1), eye[1], K);
    draw(ell(OX, OY, 6, 6), W, 2.6);
    draw(ell(OX, OY, 2.6, 2.6), K, 0);
    twinkle(f, 2, 128, 126, 10);
    twinkle(f, 26, 27, 122, 10);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_weather_vane_mono;
},
function(){
const sci_rain_gauge_mono = (() => {
  // 雨量計のガラス筒　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, PI = Math.PI, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (v, m) => ((v % m) + m) % m;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const dith = (d, x, y) => (d * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? K : W);
  const tone = d => (x, y) => dith(d, x, y);
  // 球面の網点。lo=最明部の濃さ, hi=陰の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    let d = hi - (hi - lo) * clamp((-0.45 * u - 0.55 * v + 0.7 * z) * 1.12);
    if (u * u + v * v > 0.78 && u + v > 0.35) d -= (hi - lo) * 0.3;
    return dith(d, x, y);
  };

  // 図形は { b: 外接矩形, t: 内外判定 }
  const shape = (x0, y0, x1, y1, t) => ({ b: [x0, y0, x1, y1], t });
  function ell(cx, cy, rx, ry, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry);
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    });
  }
  function poly(p) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    const rows = new Map();
    const cross = y => {
      const yy = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy)) xs.push((xj - xi) * (yy - yi) / (yj - yi) + xi);
      }
      return xs;
    };
    return shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      let xs = rows.get(y);
      if (!xs) { xs = cross(y); if (Number.isInteger(y)) rows.set(y, xs); }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r;
    });
  }
  function cap(x0, y0, x1, y1, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    return shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    });
  }
  function uni(...a) {
    const u = shape(Math.min(...a.map(s => s.b[0])), Math.min(...a.map(s => s.b[1])), Math.max(...a.map(s => s.b[2])), Math.max(...a.map(s => s.b[3])),
      (x, y) => a.some(s => x >= s.b[0] && x <= s.b[2] && y >= s.b[1] && y <= s.b[3] && s.t(x, y)));
    u.parts = a;
    return u;
  }
  const cut = (a, c) => ({ b: a.b, t: (x, y) => a.t(x, y) && !c.t(x, y) });
  const both = (a, c) => ({ b: a.b, t: (x, y) => a.t(x, y) && c.t(x, y) });
  const moved = (a, dx, dy) => {
    const m = shape(a.b[0] + dx, a.b[1] + dy, a.b[2] + dx, a.b[3] + dy, (x, y) => a.t(x - dx, y - dy));
    if (a.parts) m.parts = a.parts.map(p => moved(p, dx, dy));
    return m;
  };
  // 太さ w(px) の折れ線。w1 を渡すと先端へ向けて太さが変わる
  function path(p, w, w1) {
    const e = w1 === undefined ? w : w1, parts = [];
    for (let i = 1; i < p.length; i++) {
      parts.push(cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], (w + (e - w) * (i - 1) / (p.length - 1)) / 2, (w + (e - w) * i / (p.length - 1)) / 2));
    }
    return uni(...parts);
  }
  function rrect(x, y, w, h, r) {
    return shape(x, y, x + w, y + h, (px, py) => {
      if (px < x || py < y || px > x + w || py > y + h) return false;
      const dx = Math.max(x + r - px, 0, px - (x + w - r)), dy = Math.max(y + r - py, 0, py - (y + h - r));
      return dx * dx + dy * dy <= r * r + 0.3;
    });
  }
  // 複雑な図形を一度だけ半画素の格子に写して判定を軽くする
  function cache(s) {
    const x0 = Math.floor(s.b[0]), y0 = Math.floor(s.b[1]);
    const w = (Math.ceil(s.b[2]) - x0) * 2 + 1, h = (Math.ceil(s.b[3]) - y0) * 2 + 1;
    const grid = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) grid[j * w + i] = s.t(x0 + i / 2, y0 + j / 2) ? 1 : 0;
    return shape(s.b[0], s.b[1], s.b[2], s.b[3], (x, y) => {
      const i = Math.round((x - x0) * 2), j = Math.round((y - y0) * 2);
      return i >= 0 && j >= 0 && i < w && j < h && grid[j * w + i] === 1;
    });
  }
  // Catmull-Rom 曲線で点列をなめらかにする
  function curve(p, closed, n) {
    n = n || 6;
    const res = [], L = p.length, at = i => (closed ? p[mod(i, L)] : p[Math.max(0, Math.min(L - 1, i))]);
    for (let i = 0; i < (closed ? L : L - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        res.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) res.push(p[L - 1]);
    return res;
  }
  const arcPts = (cx, cy, rx, ry, a0, a1, n) => Array.from({ length: (n || 10) + 1 }, (_, i) => {
    const a = a0 + (a1 - a0) * i / (n || 10);
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
  const rot = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + q[0] * c - q[1] * s, cy + q[0] * s + q[1] * c]);
  };

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.9) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function scan(s, fn) {
    if (s.parts) { for (const p of s.parts) scan(p, fn); return; }
    const x0 = Math.max(1, Math.floor(s.b[0])), y0 = Math.max(1, Math.floor(s.b[1]));
    const x1 = Math.min(S - 2, Math.ceil(s.b[2])), y1 = Math.min(S - 2, Math.ceil(s.b[3]));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (s.t(x, y)) fn(x, y, y * S + x);
  }
  // 面を塗り、外側に太さ lw の輪郭(lc)を付ける
  function draw(s, fill, lw, lc) {
    const ids = [];
    scan(s, (x, y, i) => { if (!msk[i]) { msk[i] = 1; ids.push(i); } });
    if (lw === undefined) lw = 2;
    if (lw) {
      const o = disc(lw);
      for (const i of ids) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < o.length; k++) {
          const X = x + o[k][0], Y = y + o[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = lc || K;
        }
      }
    }
    for (const i of ids) {
      const v = typeof fill === "function" ? fill(i % S, (i / S) | 0) : fill;
      if (v) g[i] = v;
      msk[i] = 0;
    }
  }
  // すでに描いた面の上だけに塗る
  function on(s, fill) {
    scan(s, (x, y, i) => {
      if (!g[i] || msk[i]) return;
      const v = typeof fill === "function" ? fill(x, y) : fill;
      if (v) g[i] = v;
    });
  }
  const stroke = (p, col, w, lw, lc) => draw(path(p, w), col, lw || 0, lc);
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
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put((i % S) + (ox || 0), ((i / S) | 0) + (oy || 0), L.c[k]);
    }
  }
  // 四方向のきらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    const root = Math.sqrt(r) + 0.2;
    draw(shape(x - r, y - r, x + r, y + r, (a, b) => Math.sqrt(Math.abs(a - x)) + Math.sqrt(Math.abs(b - y)) <= root), W, 1);
    if (r > 5) for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) put(x + a, y + b, K);
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }

  const CX = 78, TOP = 37, BOT = 123, HW = 32;
  const tube = uni(rrect(CX - HW, TOP, HW * 2, BOT - TOP, 0), ell(CX, BOT, HW, 8));

  function drop(x, y) {
    const d = uni(ell(x, y, 4, 4.2), poly([[x - 3.6, y - 2], [x, y - 11], [x + 3.6, y - 2]]));
    draw(d, (a, b) => dith(a > x ? 0.75 : 0.45, a, b), 2);
    put(x - 2, y, W); put(x - 2, y + 1, W); put(x - 1, y - 2, W);
  }

  function scene(f) {
    const level = 80 - Math.round(Math.sin(f / 48 * TAU) * 3);
    bake("foot", () => {
      // 台座
      const foot = uni(ell(CX, 129, 47, 10), ell(CX, 134, 47, 9), rrect(CX - 47, 129, 94, 5, 0));
      draw(foot, (x, y) => dith(x < 50 ? 0.25 : x > 110 ? 0.82 : 0.55, x, y), 3);
      draw(ell(CX, 129, 47, 10), (x, y) => dith(clamp((x - CX) / 130 + 0.14), x, y), 1.5);
      draw(ell(CX, 125, 38, 9), 0, 1);
    });
    // ガラス筒と水
    draw(tube, (x, y) => {
      const u = (x - CX) / HW, wave = Math.sin(x * 0.22 + f / 12 * TAU) * 1.4;
      if (y > level + wave) {
        if (u > -0.74 && u < -0.5) return dith(0.1, x, y);
        return dith(clamp(0.5 + u * 0.2 + (y - level) / 200 + (Math.abs(u) > 0.87 ? 0.3 : 0)), x, y);
      }
      if (Math.abs(u) > 0.87) return dith(0.4, x, y);
      if (u > 0.56 && u < 0.72) return dith(0.16, x, y);
      return W;
    }, 3.4);
    // 水面
    const surf = ell(CX, level, HW - 1, 6);
    draw(surf, (x, y) => dith(y < level ? 0.24 : 0.12, x, y), 1.4);
    const sway = Math.round(Math.sin(f / 12 * TAU) * 4);
    stroke([[CX - 20 + sway, level - 2], [CX - 9 + sway, level - 2]], W, 2);
    stroke([[CX + 6 - sway, level + 2], [CX + 17 - sway, level + 2]], W, 2);
    // ガラスのつや
    stroke([[CX - 25, 47], [CX - 25, level - 12]], K, 1.4);
    stroke([[CX - 24, level + 12], [CX - 24, 115]], W, 3);
    stroke([[CX - 18, 47], [CX - 18, 62]], tone(0.4), 2);
    // 目盛り
    for (let i = 0; i < 9; i++) {
      const y = 48 + i * 9, long = i % 2 === 0, x0 = long ? CX + 7 : CX + 16;
      const wet = y > level + 2;
      stroke([[x0, y], [CX + 26, y]], wet ? W : K, 2.6, wet ? 1 : 0);
    }
    // 泡
    for (const [x, ph] of [[CX - 12, 0], [CX - 2, 9], [CX - 16, 17]]) {
      const y = 119 - ((f + ph) % 24) * 1.7;
      if (y > level + 9) draw(ell(x + Math.round(Math.sin((f + ph) % 24 / 3) * 2), y, 2.6, 2.6), W, 1.4);
    }
    // 口の縁
    const rim = ell(CX, TOP, HW + 4, 7.5);
    draw(rim, (x, y) => (x > CX + 22 ? dith(0.5, x, y) : W), 2.8);
    draw(ell(CX, TOP, HW - 3, 4.4), (x, y) => dith(y < TOP ? 0.72 : 0.2, x, y), 1.6);
    stroke(arcPts(CX, TOP, HW + 1, 5.6, PI * 0.55, PI * 0.82, 8), K, 1);
    // 雨粒と波紋
    for (const [x, ph] of [[CX - 13, 0], [CX + 2, 6], [CX - 3, 11]]) {
      const u = (f + ph) % 16;
      if (u < 11) drop(x, 23 + Math.round((level - 28) * Math.pow(u / 10, 1.5)));
      else {
        const k = u - 11, rr = 4 + k * 2.4;
        const ring = arcPts(x, level, rr, rr * 0.3, 0, TAU, 18);
        stroke(ring, k < 3 ? K : tone(0.6), 1.4);
        if (k < 3) {
          for (const d of [-1, 1]) draw(ell(x + d * (5 + k * 3), level - 8 - k * 2 + k * k, 2, 2.4), tone(0.5), 1.4);
        }
      }
    }
    // 外に降る雨
    for (const [x, ph, len] of [[23, 0, 12], [136, 14, 12], [32, 26, 8], [126, 40, 9], [17, 33, 9], [141, 2, 8]]) {
      const y = 14 + mod(f * 2 + ph * 2, 96);
      stroke([[x, y], [x - 3, y + len]], K, 2.6);
    }
    twinkle(f, 12, 123, 29, 10);
    twinkle(f, 36, 31, 62, 10);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_rain_gauge_mono;
},
function(){
const sci_planet_saturn_mono = (() => {
  // 環のある土星　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, PI = Math.PI, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (v, m) => ((v % m) + m) % m;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const dith = (d, x, y) => (d * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? K : W);
  const tone = d => (x, y) => dith(d, x, y);
  // 球面の網点。lo=最明部の濃さ, hi=陰の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    let d = hi - (hi - lo) * clamp((-0.45 * u - 0.55 * v + 0.7 * z) * 1.12);
    if (u * u + v * v > 0.78 && u + v > 0.35) d -= (hi - lo) * 0.3;
    return dith(d, x, y);
  };

  // 図形は { b: 外接矩形, t: 内外判定 }
  const shape = (x0, y0, x1, y1, t) => ({ b: [x0, y0, x1, y1], t });
  function ell(cx, cy, rx, ry, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry);
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    });
  }
  function poly(p) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    const rows = new Map();
    const cross = y => {
      const yy = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy)) xs.push((xj - xi) * (yy - yi) / (yj - yi) + xi);
      }
      return xs;
    };
    return shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      let xs = rows.get(y);
      if (!xs) { xs = cross(y); if (Number.isInteger(y)) rows.set(y, xs); }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r;
    });
  }
  function cap(x0, y0, x1, y1, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    return shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    });
  }
  function uni(...a) {
    const u = shape(Math.min(...a.map(s => s.b[0])), Math.min(...a.map(s => s.b[1])), Math.max(...a.map(s => s.b[2])), Math.max(...a.map(s => s.b[3])),
      (x, y) => a.some(s => x >= s.b[0] && x <= s.b[2] && y >= s.b[1] && y <= s.b[3] && s.t(x, y)));
    u.parts = a;
    return u;
  }
  const cut = (a, c) => ({ b: a.b, t: (x, y) => a.t(x, y) && !c.t(x, y) });
  const both = (a, c) => ({ b: a.b, t: (x, y) => a.t(x, y) && c.t(x, y) });
  const moved = (a, dx, dy) => {
    const m = shape(a.b[0] + dx, a.b[1] + dy, a.b[2] + dx, a.b[3] + dy, (x, y) => a.t(x - dx, y - dy));
    if (a.parts) m.parts = a.parts.map(p => moved(p, dx, dy));
    return m;
  };
  // 太さ w(px) の折れ線。w1 を渡すと先端へ向けて太さが変わる
  function path(p, w, w1) {
    const e = w1 === undefined ? w : w1, parts = [];
    for (let i = 1; i < p.length; i++) {
      parts.push(cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], (w + (e - w) * (i - 1) / (p.length - 1)) / 2, (w + (e - w) * i / (p.length - 1)) / 2));
    }
    return uni(...parts);
  }
  function rrect(x, y, w, h, r) {
    return shape(x, y, x + w, y + h, (px, py) => {
      if (px < x || py < y || px > x + w || py > y + h) return false;
      const dx = Math.max(x + r - px, 0, px - (x + w - r)), dy = Math.max(y + r - py, 0, py - (y + h - r));
      return dx * dx + dy * dy <= r * r + 0.3;
    });
  }
  // 複雑な図形を一度だけ半画素の格子に写して判定を軽くする
  function cache(s) {
    const x0 = Math.floor(s.b[0]), y0 = Math.floor(s.b[1]);
    const w = (Math.ceil(s.b[2]) - x0) * 2 + 1, h = (Math.ceil(s.b[3]) - y0) * 2 + 1;
    const grid = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) grid[j * w + i] = s.t(x0 + i / 2, y0 + j / 2) ? 1 : 0;
    return shape(s.b[0], s.b[1], s.b[2], s.b[3], (x, y) => {
      const i = Math.round((x - x0) * 2), j = Math.round((y - y0) * 2);
      return i >= 0 && j >= 0 && i < w && j < h && grid[j * w + i] === 1;
    });
  }
  // Catmull-Rom 曲線で点列をなめらかにする
  function curve(p, closed, n) {
    n = n || 6;
    const res = [], L = p.length, at = i => (closed ? p[mod(i, L)] : p[Math.max(0, Math.min(L - 1, i))]);
    for (let i = 0; i < (closed ? L : L - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        res.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) res.push(p[L - 1]);
    return res;
  }
  const arcPts = (cx, cy, rx, ry, a0, a1, n) => Array.from({ length: (n || 10) + 1 }, (_, i) => {
    const a = a0 + (a1 - a0) * i / (n || 10);
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
  const rot = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + q[0] * c - q[1] * s, cy + q[0] * s + q[1] * c]);
  };

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.9) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function scan(s, fn) {
    if (s.parts) { for (const p of s.parts) scan(p, fn); return; }
    const x0 = Math.max(1, Math.floor(s.b[0])), y0 = Math.max(1, Math.floor(s.b[1]));
    const x1 = Math.min(S - 2, Math.ceil(s.b[2])), y1 = Math.min(S - 2, Math.ceil(s.b[3]));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (s.t(x, y)) fn(x, y, y * S + x);
  }
  // 面を塗り、外側に太さ lw の輪郭(lc)を付ける
  function draw(s, fill, lw, lc) {
    const ids = [];
    scan(s, (x, y, i) => { if (!msk[i]) { msk[i] = 1; ids.push(i); } });
    if (lw === undefined) lw = 2;
    if (lw) {
      const o = disc(lw);
      for (const i of ids) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < o.length; k++) {
          const X = x + o[k][0], Y = y + o[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = lc || K;
        }
      }
    }
    for (const i of ids) {
      const v = typeof fill === "function" ? fill(i % S, (i / S) | 0) : fill;
      if (v) g[i] = v;
      msk[i] = 0;
    }
  }
  // すでに描いた面の上だけに塗る
  function on(s, fill) {
    scan(s, (x, y, i) => {
      if (!g[i] || msk[i]) return;
      const v = typeof fill === "function" ? fill(x, y) : fill;
      if (v) g[i] = v;
    });
  }
  const stroke = (p, col, w, lw, lc) => draw(path(p, w), col, lw || 0, lc);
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
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put((i % S) + (ox || 0), ((i / S) | 0) + (oy || 0), L.c[k]);
    }
  }
  // 四方向のきらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    const root = Math.sqrt(r) + 0.2;
    draw(shape(x - r, y - r, x + r, y + r, (a, b) => Math.sqrt(Math.abs(a - x)) + Math.sqrt(Math.abs(b - y)) <= root), W, 1);
    if (r > 5) for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) put(x + a, y + b, K);
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }

  const CX = 78, CY = 80, R = 37, A = 67;
  const BANDS = [0.55, 0.18, 0.42, 0.04, 0.3, 0, 0.12, 0.46, 0.08, 0.32, 0.6, 0.22];

  function scene(f) {
    const w = f / 48 * TAU;
    const tilt = -0.37 + 0.09 * Math.sin(w), B = 20 + 3 * Math.cos(w);
    const c = Math.cos(tilt), s = Math.sin(tilt);
    const U = (x, y) => (x - CX) * c + (y - CY) * s;
    const V = (x, y) => -(x - CX) * s + (y - CY) * c;
    const ringP = (u, v) => Math.sqrt(u * u / (A * A) + v * v / (B * B));
    // 輪の縞模様（すき間あり）
    const ringTone = (x, y) => {
      const u = U(x, y), v = V(x, y), p = ringP(u, v);
      let d;
      if (p > 0.955) d = 0;
      else if (p > 0.9) d = 0.3;
      else if (p > 0.865) d = 0;
      else if (p > 0.815) return K;
      else if (p > 0.74) d = 0.05;
      else if (p > 0.715) return K;
      else if (p > 0.65) d = 0.34;
      else d = 0.68;
      if (v < 0 && u > 8 && (u - 10) * (u - 10) + v * v < (R + 6) * (R + 6)) d = Math.max(d, 0.72);
      if (u < -30 && d > 0.02) d -= 0.1;
      return dith(clamp(d), x, y);
    };
    // 輪が届く範囲だけを一度走査し、その結果を奥と手前で使い回す
    const hw = Math.ceil(Math.sqrt(A * A * c * c + B * B * s * s)), hh = Math.ceil(Math.sqrt(A * A * s * s + B * B * c * c));
    const ringPx = [];
    for (let y = CY - hh; y <= CY + hh; y++) {
      for (let x = CX - hw; x <= CX + hw; x++) {
        const u = U(x, y), v = V(x, y), p = u * u / (A * A) + v * v / (B * B);
        if (p <= 1 && p >= 0.3364) ringPx.push(x, y, v >= 0 ? 1 : 0);
      }
    }
    const ringShape = front => {
      const mask = new Uint8Array(N);
      for (let i = 0; i < ringPx.length; i += 3) if (!front || ringPx[i + 2]) mask[ringPx[i + 1] * S + ringPx[i]] = 1;
      return shape(CX - hw, CY - hh, CX + hw, CY + hh, (x, y) => mask[y * S + x] === 1);
    };

    // 星空のきらめきと小さな衛星
    twinkle(f, 0, 27, 37, 10);
    twinkle(f, 13, 128, 126, 11);
    twinkle(f, 24, 31, 130, 8);
    twinkle(f, 34, 78, 23, 9);
    for (const [x, y] of [[16, 62], [55, 22], [143, 98], [90, 138]]) {
      if (mod(f + x, 16) < 11) draw(ell(x, y, 1.4, 1.4), W, 1.4);
    }
    const my = 32 + Math.round(Math.sin(w) * 3);
    draw(ell(128, my, 7.5, 7.5), ball(128, my, 7.5, 7.5, 0.05, 0.85), 2.4);
    draw(ell(130, my + 2, 1.8, 1.5), K, 0);
    put(125, my - 2, K); put(126, my - 2, K);

    draw(ringShape(false), ringTone, 2.6);
    // 本体（縞は輪の傾きに沿う）
    draw(ell(CX, CY, R, R), (x, y) => {
      const u = U(x, y), v = V(x, y);
      const lat = v - u * u / 130 + Math.sin(u * 0.13 - w * 2) * 1.3;
      const band = BANDS[Math.max(0, Math.min(11, Math.floor((lat + 45) / 6.6)))];
      const a = (x - CX) / (R + 1), b = (y - CY) / (R + 1), z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      const light = clamp((-0.46 * a - 0.5 * b + 0.72 * z) * 1.15);
      let d = band * 0.9 + (1 - light) * 0.5 - 0.14;
      if (a * a + b * b > 0.74 && a + b > 0.35) d -= 0.28;
      if (v > 0 && ringP(u, v) >= 1 && ringP(u, v - 5) < 1) d += 0.45;
      return dith(clamp(d), x, y);
    }, 3);
    draw(ell(CX - 13, CY - 16, 4.6, 3, tilt), W, 0);
    // 手前の輪
    draw(ringShape(true), ringTone, 0);
    stroke(rot(arcPts(0, 0, A + 1.2, B + 1.2, 0, PI, 40), CX, CY, tilt), K, 2.6);
    const innerArc = arcPts(0, 0, A * 0.58 - 0.6, B * 0.58 - 0.6, 0, PI, 30);
    stroke(rot(innerArc, CX, CY, tilt), K, 2);
    // 輪の上を流れる光
    for (const off of [0, PI]) {
      const q = w + off, k = Math.sin(q);
      if (k > 0.15) {
        const p = rot([[Math.cos(q) * A * 0.82, k * B * 0.82]], CX, CY, tilt)[0];
        spark(p[0], p[1], 2 + k * 8);
      }
    }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_planet_saturn_mono;
}
]);
