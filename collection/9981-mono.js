window.pixelBatch("9981-mono",[
function(){
const play_spinner_arrow_mono = (() => {
  // ルーレット矢印盤　1bit 12fps 48コマ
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

  const CX = 78, CY = 72;
  const HOME = -PI / 4;
  const ARROW = [[-36, -9], [-26, -3.5], [19, -3.5], [19, -13], [46, 0], [19, 13], [19, 3.5], [-26, 3.5], [-36, 9], [-30, 0]];

  function face(x, y) {
    const dx = x - CX, dy = y - CY, r = Math.hypot(dx / 53, dy / 47);
    const edge = clamp((r - 0.72) * 3);
    if (dx < 0 && dy < 0) return dith(0.74 + edge * 0.2, x, y);
    if (dx >= 0 && dy < 0) return mod(y, 5) < 2 ? K : dith(edge * 0.4, x, y);
    if (dx >= 0) return (mod(x, 6) < 2 && mod(y + 3 * (Math.floor(x / 6) & 1), 6) < 2) ? K : dith(edge * 0.28, x, y);
    return mod(x + y, 6) < 3 ? K : dith(edge * 0.3, x, y);
  }
  function board() {
    const side = uni(ell(CX, CY + 11, 64, 57), ell(CX, CY, 64, 57), poly([[CX - 64, CY], [CX + 64, CY], [CX + 64, CY + 11], [CX - 64, CY + 11]]));
    draw(side, (x, y) => (mod(x, 9) === 0 ? W : dith(0.5 + (x - CX) / 150, x, y)), 3);
    draw(ell(CX, CY, 64, 57), (x, y) => dith(clamp(((x - CX) / 64 + (y - CY) / 57) * 0.24 + 0.03), x, y), 2);
    draw(ell(CX, CY, 54, 48), face, 2);
    stroke([[CX - 53, CY], [CX + 53, CY]], K, 6);
    stroke([[CX, CY - 47], [CX, CY + 47]], K, 6);
    stroke([[CX - 52, CY], [CX + 52, CY]], W, 2);
    stroke([[CX, CY - 46], [CX, CY + 46]], W, 2);
    for (let k = 0; k < 12; k++) {
      const a = k * PI / 6 + PI / 12, x = CX + Math.cos(a) * 59, y = CY + Math.sin(a) * 52.4;
      draw(ell(x, y, 2.4, 2.2), W, 1);
      put(x + 1, y + 1, K);
    }
    for (let q = 0; q < 4; q++) {
      for (const off of [0.42, 1.15]) {
        const a = q * PI / 2 + off, x = CX + Math.cos(a) * 40, y = CY + Math.sin(a) * 35.5;
        draw(ell(x, y, 4.6, 4.4), W, 2);
        on(cut(ell(x, y, 4.6, 4.4), ell(x - 1.5, y - 1.5, 4.6, 4.4)), tone(0.5));
      }
    }
  }
  function angle(t) {
    if (t < 5) return HOME - 0.38 * Math.sin(t / 5 * PI / 2);
    if (t < 36) return HOME - 0.38 + (TAU * 3 + 0.38) * (1 - Math.pow(1 - (t - 5) / 31, 3));
    return HOME + ([0.11, -0.08, 0.05, -0.03, 0.01][t - 36] || 0);
  }

  function scene(f) {
    bake("board", board);
    const a = angle(f), c = Math.cos(a), s = Math.sin(a);
    const arrow = poly(rot(ARROW, CX, CY, a));
    on(moved(arrow, 4, 6), tone(0.88));
    const speed = f < 47 ? angle(f + 1) - a : 0;
    if (f >= 5 && speed > 0.2) {
      const len = Math.min(1.3, speed * 1.6);
      for (const [r, off] of [[45, 0.28], [34, 0.5], [41, PI + 0.3], [30, PI + 0.55]]) {
        const p = arcPts(CX, CY, r, r * 0.89, a - off - len, a - off, 14);
        stroke(p, K, 5);
        stroke(p, W, 2);
      }
    }
    draw(arrow, 0, 4, K);
    draw(arrow, K, 2, W);
    stroke([[CX - c * 24 + s * 1.2, CY - s * 24 - c * 1.2], [CX + c * 22 + s * 1.2, CY + s * 22 - c * 1.2]], W, 1.2);
    stroke([[CX + c * 24 + s * 7, CY + s * 24 - c * 7], [CX + c * 38, CY + s * 38]], W, 1.2);
    draw(ell(CX, CY, 12, 11.5), ball(CX, CY, 12, 11.5, 0.35, 1), 2, W);
    draw(ell(CX, CY, 5.5, 5.2), W, 2);
    stroke([[CX - 3, CY + 2.5], [CX + 3, CY - 2.5]], K, 1.8);

    if (f >= 38 && f < 47 && (f - 38) % 4 < 2) {
      const p = arcPts(CX, CY, 50, 44, -PI / 2 + 0.1, -0.1, 16);
      stroke(p, K, 8);
      stroke(p, W, 4);
    }
    twinkle(f, 38, 132, 24, 10);
    twinkle(f, 43, 24, 128, 8);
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
return play_spinner_arrow_mono;
},
function(){
const play_fukuwarai_fan_mono = (() => {
  // お正月の羽子板　1bit 12fps 48コマ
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

  const OX = 52, OY = 76, TILT = -0.12;
  const at = p => rot(p, OX, OY, TILT);
  const P = (x, y) => at([[x, y]])[0];
  const BLADE = curve([[-34, -53], [-25, -62], [0, -64], [25, -62], [34, -53], [31, -30], [23, -2], [15, 18], [8, 30], [-8, 30], [-15, 18], [-23, -2], [-31, -30]], true, 4);
  const PANEL = [[-28, -50], [-21, -56], [0, -58], [21, -56], [28, -50], [25, -28], [17, -2], [10, 16], [-10, 16], [-17, -2], [-25, -28]];
  const blade = poly(at(BLADE)), panel = poly(at(PANEL));
  const local = (x, y) => {
    const c = Math.cos(TILT), s = Math.sin(TILT);
    return [(x - OX) * c + (y - OY) * s, -(x - OX) * s + (y - OY) * c];
  };

  function flower(lx, ly, r, petals, spin) {
    const c = P(lx, ly);
    for (let k = 0; k < petals; k++) {
      const a = spin + k * TAU / petals, x = c[0] + Math.cos(a) * r * 0.62, y = c[1] + Math.sin(a) * r * 0.62;
      draw(ell(x, y, r * 0.52, r * 0.42, a), W, 1.5);
      stroke([[c[0] + Math.cos(a) * r * 0.3, c[1] + Math.sin(a) * r * 0.3], [c[0] + Math.cos(a) * r * 0.75, c[1] + Math.sin(a) * r * 0.75]], K, 1);
    }
    draw(ell(c[0], c[1], r * 0.34, r * 0.34), (x, y) => (mod(x, 3) === 0 && mod(y, 3) === 0 ? K : W), 1.5);
  }
  function paddle() {
    draw(moved(blade, 5, 4), (x, y) => (mod(y + x * 0.2, 5) < 2 ? K : W), 3);
    draw(blade, (x, y) => {
      const [u, v] = local(x, y);
      const grain = mod(u * 1.1 + Math.sin(v * 0.09) * 3.2 + Math.sin(v * 0.23) * 1.1, 6.5) < 1;
      return grain ? K : dith(u > 24 ? 0.35 : 0, x, y);
    }, 3);
    draw(panel, (x, y) => {
      const [u, v] = local(x, y);
      return dith(clamp(0.86 + u / 110 + v / 400), x, y);
    }, 2, W);
    draw(panel, 0, 1);
    // 青海波
    for (let row = 0; row < 2; row++) {
      for (let col = -2; col <= 2; col++) {
        const lx = col * 11 + (row & 1) * 5.5, ly = 2 + row * 7;
        for (const r of [6, 3]) on(both(path(at(arcPts(lx, ly, r, r, PI, TAU, 10)), 1.3), panel), W);
      }
    }
    flower(-3, -36, 18, 6, -PI / 2);
    flower(13, -17, 9, 5, 0.2);
    flower(-13, -10, 7.5, 5, 1);
    for (const [lx, ly] of [[-20, -49], [20, -47], [-20, -27], [-1, -13], [21, -32], [9, -53], [3, -9], [-23, -40]]) {
      const p = P(lx, ly);
      draw(ell(p[0], p[1], 1.6, 1.6), W, 1);
    }
    // 柄と巻き紐
    const grip = poly(at([[-8, 28], [8, 28], [7, 55], [-7, 55]]));
    draw(grip, (x, y) => {
      const [u, v] = local(x, y);
      if (mod(v + u * 0.75, 7) < 3) return K;
      return dith(u > 2 ? 0.35 : 0, x, y);
    }, 3);
    const collar = poly(at([[-10, 27], [10, 27], [10, 33], [-10, 33]]));
    draw(collar, (x, y) => (mod(x, 4) < 2 && mod(y, 4) < 2 ? K : W), 2);
    const e = P(0, 59);
    draw(ell(e[0], e[1], 10, 6, TILT), ball(e[0], e[1], 10, 6, 0.05, 0.85), 3);
  }

  function feather(bx, by, ang, len, kind) {
    const pts = rot(curve([[0, -1], [len * 0.25, -4], [len * 0.6, -7.5], [len * 0.88, -6], [len, 0], [len * 0.88, 6], [len * 0.6, 7.5], [len * 0.25, 4], [0, 1]], true, 4), bx, by, ang);
    const c = Math.cos(ang), s = Math.sin(ang);
    draw(poly(pts), (x, y) => {
      const u = (x - bx) * c + (y - by) * s, v = -(x - bx) * s + (y - by) * c;
      if (kind === 0) return mod(u - Math.abs(v) * 1.1, 5) < 1.2 ? K : W;
      if (kind === 1) return dith(0.78 - u / len * 0.15, x, y);
      return mod(u - Math.abs(v), 10) < 5 ? dith(0.55, x, y) : W;
    }, 2);
    stroke([[bx + c * 6, by + s * 6], [bx + c * len * 0.9, by + s * len * 0.9]], kind === 1 ? W : K, 1.4);
  }
  function shuttle(x, y, sway, squash) {
    for (const i of [0, 4, 1, 3, 2]) {
      const a = -PI / 2 + (i - 2) * 0.43 + sway;
      feather(x, y - 12, a, i === 2 ? 46 : i % 2 ? 41 : 33, [1, 2, 0, 2, 1][i]);
    }
    draw(ell(x, y, 13 + squash, 13 - squash), ball(x, y, 13, 13, 0.55, 1), 3);
    draw(ell(x - 5, y - 5 + squash, 3.4, 2.8, -0.7), W, 0);
    put(x + 1, y - 8 + squash, W); put(x - 8, y + squash, W);
    draw(rrect(x - 8, y - 16 + squash, 16, 6, 2), (a, b) => (mod(a, 4) < 2 && b > y - 14 + squash ? K : W), 2);
  }

  function scene(f) {
    bake("paddle", paddle);
    // 板を走る光
    if (f >= 2 && f < 18) {
      const p = (f - 2) * 11 - 10;
      on(both(blade, shape(2, 2, 100, 150, (x, y) => {
        const d = x - 14 + y * 0.6 - p;
        return (d >= 0 && d < 9) || (d >= 12 && d < 15);
      })), W);
    }
    const u = f % 24, hop = Math.round(Math.sin(u / 24 * PI) * 30);
    const sway = 0.14 * Math.sin(f / 24 * PI);
    const squash = u === 0 ? 2 : u === 1 || u === 23 ? 1 : 0;
    shuttle(115, 119 - hop + squash, f < 24 ? sway : -sway, squash);
    if (u < 4) {
      for (const d of [-1, 1]) {
        stroke([[115 + d * (17 + u), 120], [115 + d * (23 + u), 116 - u]], K, 3);
        stroke([[115 + d * (17 + u), 131], [115 + d * (23 + u), 134]], K, 3);
      }
    }
    twinkle(f, 12, 22, 24, 9);
    twinkle(f, 26, 130, 30, 9);
    twinkle(f, 38, 84, 132, 8);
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
return play_fukuwarai_fan_mono;
},
function(){
const play_game_token_star_mono = (() => {
  // ゲームセンターメダル　1bit 12fps 48コマ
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

  const CX = 78, R = 61;
  const STAR = Array.from({ length: 10 }, (_, i) => {
    const a = -PI / 2 + i * PI / 5, r = i % 2 ? 13 : 30;
    return [Math.cos(a) * r, Math.sin(a) * r + 2];
  });
  const star = poly(STAR);
  function starEdge(x, y) {
    let best = 99;
    for (let i = 0; i < 10; i++) {
      const a = STAR[i], b = STAR[(i + 1) % 10], ax = b[0] - a[0], ay = b[1] - a[1];
      const t = clamp(((x - a[0]) * ax + (y - a[1]) * ay) / (ax * ax + ay * ay));
      const ex = x - a[0] - ax * t, ey = y - a[1] - ay * t;
      best = Math.min(best, ex * ex + ey * ey);
    }
    return Math.sqrt(best);
  }
  // 正面の図柄。(lx, ly) はメダル中心からの座標
  function face(lx, ly, x, y) {
    const r = Math.sqrt(lx * lx + ly * ly), lit = (-lx * 0.6 - ly * 0.8) / R;
    const a = Math.atan2(ly, lx);
    if (r > 51) {
      if (r > 55 && mod(a / TAU * 56, 1) < 0.34) return K;
      if (r < 54 && lit > 0.25) return W;
      return dith(clamp(0.2 - lit * 0.55), x, y);
    }
    if (r > 47.5) return lit > 0.3 ? K : lit < -0.45 ? W : dith(0.75, x, y);
    if (r > 35) {
      const step = TAU / 22, k = Math.round(a / step), bx = Math.cos(k * step) * 41.5, by = Math.sin(k * step) * 41.5;
      const bd = Math.sqrt((lx - bx) * (lx - bx) + (ly - by) * (ly - by));
      if (bd < 2.4) return (lx - bx) + (ly - by) > 1.4 ? dith(0.45, x, y) : W;
      if (bd < 4) return K;
      return dith(clamp(0.28 - lit * 0.25), x, y);
    }
    if (r > 32.5) return K;
    const se = starEdge(lx, ly);
    if (se < 1.5) return K;
    if (star.t(lx, ly)) {
      const rel = mod(Math.atan2(ly - 2, lx) + PI / 2, TAU / 5);
      const shadowSide = rel < PI / 5;
      if (se < 3.6 && !shadowSide) return W;
      return shadowSide ? dith(0.5, x, y) : (lx * lx + (ly - 2) * (ly - 2) < 49 ? W : dith(0.06, x, y));
    }
    if (se < 3.5) return W;
    if (mod(r, 5) < 1.2) return K;
    return dith(clamp(0.5 - lit * 0.3), x, y);
  }

  function coin(w, depth) {
    const cy = 78;
    if (depth) {
      // 厚み: 横にずらした楕円を連ねた形
      const xa = CX - Math.abs(depth) / 2, xb = CX + Math.abs(depth) / 2, rx = R * w;
      const rim = shape(xa - rx, cy - R, xb + rx, cy + R, (x, y) => {
        const v = (y - cy) / R, hw = rx * Math.sqrt(Math.max(0, 1 - v * v));
        return x >= xa - hw && x <= xb + hw && v * v <= 1;
      });
      draw(rim, (x, y) => (mod(y, 5) < 2 ? K : dith(y > cy + 30 ? 0.6 : y < cy - 32 ? 0 : 0.2, x, y)), 3);
    }
    const ox = CX - depth / 2;
    draw(ell(ox, cy, R * w, R), (x, y) => face((x - ox) / w, y - cy, x, y), 3);
  }

  function scene(f) {
    const cy = 78 + Math.round(Math.sin(f / 48 * PI * 4) * 2);
    let phi;
    if (f < 16) { const u = f / 16; phi = TAU * u * u * (3 - 2 * u); }
    else phi = 0.36 * Math.sin((f - 16) / 32 * TAU);
    // ゆれている間は厚みを2px刻みにして同じ絵を使い回す
    const depth = f < 16 ? Math.round(-Math.sin(phi) * 10) : 2 * Math.round(-Math.sin(phi) * 5);
    const w = Math.max(0.12, Math.abs(Math.cos(f < 16 ? phi : Math.asin(depth / 10))));
    const ox = CX - depth / 2;
    bake("coin" + Math.round(w * 50) + "_" + depth, () => coin(Math.round(w * 50) / 50, depth), 0, cy - 78);
    // 黄金の閃光が走る
    if (f >= 21 && f < 37) {
      const p = (f - 21) * 11 - 82;
      on(ell(ox, cy, R * w - 2, R - 2), (x, y) => {
        const d = (x - ox) * 0.75 + (y - cy) * 0.66 - p;
        if ((d >= 0 && d < 11) || (d >= 15 && d < 18)) return W;
        return (d >= -1.5 && d < -0.2) || (d >= 12 && d < 13.3) ? K : 0;
      });
    }
    twinkle(f, 14, 127, 29, 11);
    twinkle(f, 27, 125, 124, 10);
    twinkle(f, 34, 29, 120, 12);
    twinkle(f, 42, 28, 31, 8);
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
return play_game_token_star_mono;
},
function(){
const play_joystick_red_mono = (() => {
  // 赤いジョイスティック　1bit 12fps 48コマ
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

  const PX = 55, PY = 97, LEN = 51;
  const KEYS = [[0, 0], [5, 0], [8, -0.44], [10, -0.4], [18, -0.4], [22, 0.44], [24, 0.4], [33, 0.4], [37, -0.07], [39, 0.02], [40, 0], [48, 0]];
  function tilt(t) {
    for (let i = 1; i < KEYS.length; i++) {
      const a = KEYS[i - 1], b = KEYS[i];
      if (t <= b[0]) return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]);
    }
    return 0;
  }
  function base() {
    const front = poly([[14, 108], [142, 108], [140, 132], [133, 139], [23, 139], [16, 132]]);
    draw(front, (x, y) => (y < 113 ? dith(0.65, x, y) : dith(x < 40 ? 0.86 : 0.97, x, y)), 3);
    stroke([[18, 112], [138, 112]], W, 2);
    stroke([[21, 130], [26, 135], [60, 135]], W, 1.4);
    draw(rrect(60, 118, 36, 14, 4), tone(0.15), 2);
    for (let x = 66; x <= 90; x += 6) stroke([[x + 2, 121], [x - 2, 129]], K, 2);
    const top = poly([[30, 79], [126, 79], [142, 108], [14, 108]]);
    draw(top, (x, y) => dith(clamp(0.55 + (x - 70) / 300 - (y - 94) / 90), x, y), 3);
    stroke([[31, 81.5], [125, 81.5]], W, 1.4);
    stroke([[30, 84], [17, 106]], W, 1.4);
    stroke([[16, 106], [140, 106]], W, 2);
    for (const [x, y] of [[35, 86], [121, 86], [24, 102], [132, 102]]) {
      draw(ell(x, y, 2.8, 2.1), W, 1);
      stroke([[x - 1, y + 1], [x + 2, y - 1]], K, 1);
    }
    draw(ell(PX, PY + 3, 23, 10.5), (x, y) => dith(clamp(0.08 + (x - PX) / 60 + (y - PY - 3) / 30), x, y), 3);
    draw(ell(PX, PY + 1, 15, 6.5), tone(0.9), 2, W);
  }
  function button(x, down) {
    const y = 96;
    draw(ell(x, y + 3, 13, 8), (a, b) => dith(a > x + 5 ? 0.35 : 0.04, a, b), 2);
    const h = down ? 2 : 7, cy = y - h + 2;
    const cap2 = uni(ell(x, y + 2, 9.5, 5.5), ell(x, cy, 9.5, 5.5), rrect(x - 9.5, cy, 19, y + 2 - cy, 0));
    draw(cap2, (a, b) => (mod(a, 4) < 2 ? K : dith(0.3, a, b)), 2);
    draw(ell(x, cy, 9.5, 5.5), down ? W : (a, b) => (mod(b, 3) === 0 ? W : dith(0.72, a, b)), 1.5);
    if (down) {
      draw(ell(x, cy, 4.5, 2.4), (a, b) => dith(0.18, a, b), 1);
      for (const [dx, dy] of [[-13, -8], [0, -12], [13, -8]]) stroke([[x + dx * 0.75, cy + dy * 0.75 - 1], [x + dx * 1.1, cy + dy * 1.25 - 1]], K, 3);
    } else stroke(arcPts(x, cy, 6.5, 3.4, PI * 1.05, PI * 1.5, 8), W, 1.8);
  }

  function scene(f) {
    bake("base", base);
    const a = tilt(f), bx = PX + Math.sin(a) * LEN, by = PY - Math.cos(a) * LEN;
    const shaft = cap(PX, PY, bx, by, 6.5, 5);
    draw(shaft, (x, y) => {
      const d = (x - PX) * Math.cos(a) + (y - PY) * Math.sin(a);
      return d > 2 ? dith(0.65, x, y) : d > -1 ? dith(0.2, x, y) : d < -3.5 ? dith(0.35, x, y) : W;
    }, 2.5);
    draw(ell(PX, PY, 9, 4.4), (x, y) => dith(x > PX + 2 ? 0.6 : 0.1, x, y), 2);
    // 赤い丸玉
    const knob = ell(bx, by, 22, 22);
    draw(knob, ball(bx, by, 22, 22, 0.48, 1), 3);
    draw(ell(bx - 8, by - 8.5, 7.5, 5.2, -0.75), W, 0);
    draw(ell(bx - 12.5, by + 1, 1.8, 2.4), W, 0);
    draw(ell(bx - 2, by - 14.5, 1.6, 1.4), W, 0);
    stroke(arcPts(bx, by, 17.5, 17.5, 0.25, 1.35, 12), W, 1.6);

    button(101, (f >= 12 && f < 18) || (f >= 40 && f < 44));
    button(126, (f >= 28 && f < 34) || (f >= 43 && f < 47));
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 2; j++) {
        const x = (i ? 108 : 30) + j * 14, lit = (Math.floor(f / 6) + j + i) % 2 === 0;
        draw(ell(x, 124, 4, 4), lit ? W : tone(0.75), 2, K);
        draw(ell(x, 124, 5.6, 5.6), 0, 1, W);
        if (lit) put(x + 1, 125, K);
      }
    }
    // 倒した瞬間のカチッ
    if (f >= 8 && f < 14) {
      for (const [x0, y0, x1, y1] of [[17, 31, 12, 25], [15, 45, 10, 45], [31, 22, 29, 15]]) stroke([[x0, y0], [x1, y1]], K, 3);
    }
    if (f >= 22 && f < 28) {
      for (const [x0, y0, x1, y1] of [[96, 30, 102, 24], [99, 45, 107, 45], [81, 21, 83, 13]]) stroke([[x0, y0], [x1, y1]], K, 3);
    }
    twinkle(f, 16, 124, 58, 11);
    twinkle(f, 32, 24, 66, 9);
    twinkle(f, 41, 106, 34, 10);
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
return play_joystick_red_mono;
},
function(){
const med_red_cross_badge_mono = (() => {
  // 医療の赤十字バッジ　1bit 12fps 48コマ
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

  const CX = 78, CY = 71;
  function plate() {
    const face = rrect(18, 13, 120, 116, 24);
    draw(uni(moved(face, 0, 11), face), (x, y) => (y > 134 ? dith(0.85, x, y) : dith(x < 52 ? 0.25 : x > 112 ? 0.72 : 0.5, x, y)), 3);
    draw(face, (x, y) => dith(clamp((x + y - 150) / 260) * 0.3, x, y), 2);
    const inner = rrect(25, 20, 106, 102, 18);
    draw(inner, 0, 1.5);
    draw(inner, (x, y) => dith(0.13 + clamp((x + y - 130) / 160) * 0.22, x, y), 0);
    on(cut(inner, moved(inner, -3, -3)), W);
    on(cut(inner, moved(inner, 3, 3)), tone(0.6));
    for (const [x, y] of [[35, 30], [121, 30], [35, 112], [121, 112]]) {
      draw(ell(x, y, 5, 5), ball(x, y, 5, 5, 0, 0.7), 2);
      stroke([[x - 3, y + 2], [x + 3, y - 2]], K, 1.6);
    }
  }
  function cross(grow) {
    const g2 = grow * 2;
    return uni(rrect(CX - 15 - grow, CY - 39 - grow, 30 + g2, 78 + g2, 5), rrect(CX - 39 - grow, CY - 15 - grow, 78 + g2, 30 + g2, 5));
  }

  function emblem(beat) {
    const c = cross(beat);
    draw(c, K, 3);
    draw(c, 0, 1, W);
    const inner = cross(beat - 3);
    draw(inner, (x, y) => dith(clamp(0.7 + (x - CX + y - CY) / 150), x, y), 0);
    on(cut(inner, moved(inner, 3, 3)), W);
    on(cut(inner, moved(inner, -3, -3)), K);
    stroke([[CX - 7, CY - 31 - beat], [CX - 7, CY - 14]], W, 3.4);
    stroke([[CX - 7, CY - 8], [CX - 7, CY - 6]], W, 3.4);
  }

  function scene(f) {
    const o = Math.round(Math.sin(f / 24 * TAU) * 2);
    bake("plate", plate, 0, o);
    // 白い面を滑る光の帯
    const p = (f - 3) * 13 + 20;
    const inBand = (x, y, lo, hi) => {
      const d = x + (y - o) * 0.65 - p;
      return d >= lo && d < hi;
    };
    const area = rrect(28, 23 + o, 100, 96, 16);
    const run = f >= 3 && f < 20;
    if (run) {
      on(both(area, shape(20, 10, 136, 140, (x, y) => inBand(x, y, -11, 27))), (x, y) => (inBand(x, y, 0, 13) || inBand(x, y, 17, 21) ? W : dith(0.42, x, y)));
    }
    const beat = (f >= 26 && f < 30) || (f >= 33 && f < 37) ? 2 : 0;
    on(moved(cross(beat), 5, 6 + o), tone(0.55));
    bake("cross" + beat, () => emblem(beat), 0, o);
    const inner = moved(cross(beat - 3), 0, o);
    if (run) on(both(inner, shape(20, 10, 136, 140, (x, y) => inBand(x, y, 2, 11))), W);
    if (beat) {
      for (const [x, y, dx, dy] of [[55, 48, -1, -1], [101, 48, 1, -1], [55, 94, -1, 1], [101, 94, 1, 1]]) {
        stroke([[x, y + o], [x + dx * 7, y + dy * 7 + o]], K, 3);
      }
    }
    twinkle(f, 20, 131, 18, 11);
    twinkle(f, 30, 24, 127, 10);
    twinkle(f, 41, 23, 19, 8);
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
return med_red_cross_badge_mono;
},
function(){
const med_ambulance_bag_mono = (() => {
  // 往診のドクターバッグ　1bit 12fps 48コマ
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

  const BODY = curve([[31, 60], [78, 59], [125, 60], [135, 70], [141, 100], [143, 127], [134, 137], [78, 138], [22, 137], [13, 127], [15, 100], [21, 70]], true, 5);
  const body = poly(BODY);

  function leather(d) {
    return (x, y) => {
      const n = hash(x >> 1, y >> 1);
      if (n < 0.055) return W;
      if (n > 0.9) return K;
      return dith(clamp(d(x, y)), x, y);
    };
  }
  function bag() {
    // 持ち手
    const grip = [[56, 50], [57, 33], [65, 24], [91, 24], [99, 33], [100, 50]];
    const h = path(curve(grip, false, 6), 11);
    draw(h, leather(() => 0.74), 3);
    stroke(curve([[54, 45], [55, 32], [64, 21.5], [90, 21.5]], false, 6), W, 1.6);
    for (const x of [56, 100]) draw(ell(x, 47, 7.5, 6), (a, b) => dith(a < x - 2 ? 0.05 : 0.45, a, b), 2);
    // 口まわりの革
    const lid = poly([[26, 66], [37, 47], [47, 43], [109, 43], [119, 47], [130, 66]]);
    draw(lid, leather((x, y) => 0.42 + (x - 78) / 220 + (y - 55) / 90), 3);
    stroke([[41, 49], [48, 47], [108, 47], [114, 49]], W, 1.6);
    // 本体
    draw(body, leather((x, y) => {
      const u = (x - 78) / 66, v = (y - 98) / 40;
      return 0.64 + u * 0.18 + v * 0.14 + Math.pow(Math.abs(u), 5) * 0.28;
    }), 3);
    stroke(curve([[24, 76], [20, 98], [19, 122]], false, 6), W, 2.2);
    // 縫い目
    for (let x = 30; x <= 122; x += 8) { stroke([[x, 129.5], [x + 4, 129.5]], W, 2); }
    for (let y = 80; y <= 120; y += 8) {
      stroke([[136 - (120 - y) * 0.09, y], [136.4 - (120 - y) * 0.09, y + 4]], W, 2);
    }
    // 真鍮の口金帯
    const band = rrect(21, 60, 114, 10, 4);
    draw(band, (x, y) => (y >= 66 ? dith(x > 100 ? 0.75 : 0.45, x, y) : x > 112 ? dith(0.25, x, y) : W), 2.5);
    for (const x of [31, 47, 109, 125]) { draw(ell(x, 65, 1.6, 1.6), W, 1); }
    // 角の金具
    for (const [pts, d] of [[[[15, 118], [33, 137], [22, 137], [15, 130]], 0.08], [[[141, 118], [123, 137], [134, 137], [141, 130]], 0.4]]) {
      draw(poly(pts), tone(d), 2);
    }
    put(20, 128, K); put(21, 128, K); put(135, 128, W); put(136, 128, W);
    // 縦のベルト
    for (const x of [33, 113]) {
      draw(rrect(x, 70, 10, 24, 2), leather(() => 0.88), 2);
      draw(rrect(x - 2, 87, 14, 11, 2), W, 2);
      draw(rrect(x + 2, 90, 6, 5, 1), tone(0.75), 1);
      stroke([[x + 5, 74], [x + 5, 75]], W, 2);
      stroke([[x + 5, 80], [x + 5, 81]], W, 2);
    }
    // 白丸と赤十字
    draw(ell(78, 101, 25, 24), ball(78, 101, 25, 24, -0.1, 0.4), 3);
    draw(ell(78, 101, 21.5, 20.5), 0, 1);
    const cross = uni(rrect(72, 85, 12, 32, 2), rrect(62, 95, 32, 12, 2));
    draw(cross, (x, y) => dith(clamp(0.82 + (x + y - 179) / 120), x, y), 2);
    on(cut(cross, moved(cross, 2, 2)), W);
    // 留め金
    const clasp = rrect(67, 51, 22, 20, 4);
    draw(clasp, (x, y) => (x > 83 || y > 66 ? dith(0.4, x, y) : W), 3);
    draw(ell(78, 59, 3.4, 3.4), K, 0);
    draw(rrect(76.5, 60, 3, 7, 1), K, 0);
    stroke([[70, 55], [70, 63]], K, 1);
  }

  function scene(f) {
    let hop = 0, squash = 0;
    if (f < 12) hop = Math.round(Math.sin(f / 12 * PI) * 8);
    else if (f < 15) squash = f === 13 ? 2 : 1;
    else if (f >= 24 && f < 32) hop = Math.round(Math.sin((f - 24) / 8 * PI) * 4);
    else if (f === 32) squash = 1;
    draw(ell(78, 142, 62 - hop, 3.6), (x, y) => ((x + y) & 1 ? K : 0), 0);
    bake("bag", bag, 0, squash - hop);
    // 金具を走る光
    if (f >= 16 && f < 26) {
      const p = (f - 16) * 16 + 10;
      on(shape(22, 60, 134, 70, (x, y) => { const d = x + (y - 60) * 0.8 - p; return d >= 0 && d < 5; }), tone(0.5));
    }
    twinkle(f, 19, 88, 53 - hop, 12);
    twinkle(f, 34, 128, 30, 10);
    twinkle(f, 41, 22, 40, 8);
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
return med_ambulance_bag_mono;
},
function(){
const med_throat_lozenge_mono = (() => {
  // のど飴と包み紙　1bit 12fps 48コマ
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

  const WX = 102, WY = 47, TILT = -0.46;

  function wrapper(wag) {
    for (const d of [-1, 1]) {
      const fan = curve([[19 * d, -5], [28 * d, -9], [39 * d, -16], [37 * d, -5], [41 * d, 2], [36 * d, 8], [38 * d, 16], [28 * d, 8], [19 * d, 5]], true, 3)
        .map(q => [q[0], q[1] + wag * d * Math.max(0, Math.abs(q[0]) - 20) / 10]);
      const pts = rot(fan, WX, WY, TILT);
      draw(poly(pts), (x, y) => (mod(x - y, 7) < 2 ? K : W), 3);
      for (const [a, b] of [[38, -12], [39, 1], [36, 12]]) {
        stroke(rot([[22 * d, b * 0.15], [a * d * 0.92, b * 0.8 + wag * d * 1.5]], WX, WY, TILT), K, 1.6);
      }
      stroke(rot([[20 * d, -5], [21 * d, 0], [20 * d, 5]], WX, WY, TILT), K, 2.4);
    }
    const bodyShape = ell(WX, WY, 23, 17, TILT);
    draw(bodyShape, ball(WX, WY, 23, 17, -0.02, 0.6), 3);
    const candy = ell(WX + 1, WY + 1, 15, 10, TILT);
    draw(candy, ball(WX + 1, WY + 1, 15, 10, 0.12, 0.7), 1);
    stroke(arcPts(WX, WY, 18, 12.5, PI * 0.95, PI * 1.35, 10), W, 2.6);
    stroke([[WX - 8, WY + 7], [WX + 3, WY + 4], [WX + 11, WY - 5]], W, 1.4);
    put(WX + 10, WY + 8, W); put(WX + 11, WY + 8, W);
  }
  function leaf(bx, by, ang, len, wide) {
    const pts = curve([[0, 0], [len * 0.18, -wide * 0.65], [len * 0.35, -wide * 0.88], [len * 0.5, -wide], [len * 0.65, -wide * 0.8], [len * 0.8, -wide * 0.55], [len, 0], [len * 0.8, wide * 0.55], [len * 0.65, wide * 0.8], [len * 0.5, wide], [len * 0.35, wide * 0.88], [len * 0.18, wide * 0.65]], true, 3);
    const c = Math.cos(ang), s = Math.sin(ang);
    draw(poly(rot(pts, bx, by, ang)), (x, y) => dith(-(x - bx) * s + (y - by) * c > 0 ? 0.7 : 0.38, x, y), 3);
    stroke(rot([[2, 0], [len * 0.86, 0]], bx, by, ang), W, 1.8);
    for (let u = len * 0.2; u < len * 0.7; u += len * 0.17) {
      for (const d of [-1, 1]) stroke(rot([[u, 0], [u + len * 0.13, d * wide * 0.6]], bx, by, ang), W, 1.2);
    }
  }

  const CX = 61, CY = 91, RX = 45, RY = 31;
  const GRAINS = [[40, 82, 2.4], [52, 73, 1.6], [75, 79, 2.8], [61, 99, 1.8], [84, 94, 2], [45, 101, 2.2], [70, 108, 1.5], [33, 93, 1.5], [66, 86, 1.3], [88, 84, 1.4], [54, 111, 1.3]];
  function lozenge() {
    const side = uni(ell(CX, CY + 15, RX, RY), ell(CX, CY, RX, RY), poly([[CX - RX, CY], [CX + RX, CY], [CX + RX, CY + 15], [CX - RX, CY + 15]]));
    draw(side, (x, y) => {
      const u = (x - CX) / RX;
      if (u > -0.74 && u < -0.5) return dith(0.06, x, y);
      return dith(clamp(0.46 + u * 0.28 + (y - CY - 32) / 60), x, y);
    }, 3);
    draw(ell(CX, CY, RX, RY), (x, y) => {
      const u = (x - CX) / RX, v = (y - CY) / RY, d = Math.hypot(u, v);
      if (d > 0.88) return u + v < -0.1 ? W : dith(0.3, x, y);
      if (d > 0.78) return dith(u + v < 0 ? 0.46 : 0.08, x, y);
      return dith(clamp(0.13 - (u * 0.5 + v * 0.8) * 0.2), x, y);
    }, 2);
    for (const [x, y, r] of GRAINS) {
      draw(ell(x, y, r * 1.2, r, 0.6), tone(0.82), 1);
      put(x - 1, y - 1, W);
    }
    stroke(arcPts(CX, CY, 34, 22, PI * 1.06, PI * 1.47, 14), W, 4);
    stroke(arcPts(CX, CY, 34, 22, PI * 1.54, PI * 1.6, 3), W, 4);
    stroke(arcPts(CX, CY, 33, 21.5, 0.25, 0.9, 10), W, 1.6);
  }

  function scene(f) {
    const wag = Math.sin(f / 24 * TAU) * 2.4;
    wrapper(wag);
    leaf(100, 112, -0.6 + Math.sin(f / 24 * PI) * 0.05, 45, 15);
    leaf(99, 119, 0.36 - Math.sin(f / 24 * PI) * 0.04, 39, 13);
    const o = Math.round(Math.sin(f / 48 * TAU) * 2);
    bake("lozenge", lozenge, 0, o);
    // 清涼な星光
    for (let i = 0; i < GRAINS.length; i += 3) {
      const t = mod(f - i * 4, 48), q = GRAINS[i];
      if (t < 4) for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [0, -2]]) put(q[0] + a, q[1] + b + o, W);
    }
    twinkle(f, 2, 22, 53, 13);
    twinkle(f, 14, 137, 88, 9);
    twinkle(f, 26, 60, 38, 12);
    twinkle(f, 37, 23, 134, 9);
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
return med_throat_lozenge_mono;
},
function(){
const med_ear_thermometer_mono = (() => {
  // 耳式体温計　1bit 12fps 48コマ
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

  const HX = 70, HY = 50, AX = 0.505, AY = 0.863; // 柄の向き
  const along = s => [HX + AX * s, HY + AY * s];
  const head = ell(HX, HY, 29, 27, 0.35);
  const handle = path(curve([[72, 56], [85, 74], [99, 98], [112, 122]], false, 5), 47, 35);
  const shell = uni(head, handle);
  const quad = (s, halfL, halfW) => {
    const c = along(s);
    return [[-halfL, -halfW], [halfL, -halfW], [halfL, halfW], [-halfL, halfW]].map(q => [c[0] + AX * q[0] - AY * q[1], c[1] + AY * q[0] + AX * q[1]]);
  };
  const SC = along(47);

  function unit() {
    // 耳に入れるプローブ
    const cone = poly([[59, 31], [39, 19], [27, 33], [46, 51]]);
    draw(cone, (x, y) => dith(clamp(0.5 + ((x - 40) * -0.6 + (y - 33) * 0.8) / 40), x, y), 3);
    draw(ell(33, 26, 10, 10), ball(33, 26, 10, 10, 0.2, 0.9), 3);
    draw(ell(30, 23, 2.8, 2.2, -0.7), W, 0);
    // 本体
    draw(shell, (x, y) => {
      const perp = (x - HX) * AY - (y - HY) * AX;
      const s = (x - HX) * AX + (y - HY) * AY;
      let d = 0;
      if (perp < -9) d = clamp((-perp - 9) / 22) * 0.55;
      if (s > 60) d += clamp((s - 60) / 30) * 0.3;
      if (x - HX > 16 && y - HY < 2) d = Math.max(d, clamp((x - HX - 16) / 14) * 0.45);
      return dith(clamp(d), x, y);
    }, 3);
    // プローブ根元のリング
    stroke(arcPts(HX, HY, 24, 22, PI * 0.9, PI * 1.5, 16), K, 5);
    stroke(arcPts(HX, HY, 24, 22, PI * 0.96, PI * 1.44, 14), W, 1.4);
    stroke(arcPts(HX, HY, 20, 18, PI * 1.5, PI * 1.72, 8), K, 1.4);
    // 側面のすべり止め
    for (let s = 38; s <= 66; s += 7) {
      const c = along(s);
      stroke([[c[0] + AY * 20, c[1] - AX * 20], [c[0] + AY * 15, c[1] - AX * 15]], K, 2.4);
    }
    // 液晶の枠
    draw(poly(quad(47, 20, 13.5)), K, 2);
    draw(poly(quad(47, 20, 13.5)), 0, 1, W);
    // ボタン
    const b = along(77);
    draw(ell(b[0], b[1], 7.5, 7), ball(b[0], b[1], 7.5, 7, 0.25, 0.85), 3);
    draw(ell(b[0] - 2.5, b[1] - 2.5, 2, 1.6, -0.7), W, 0);
  }

  function scene(f) {
    const done = f >= 24 && f < 42;
    bake("unit", unit);
    // 液晶画面
    const screen = poly(quad(47, 16.5, 10));
    draw(screen, done ? W : (x, y) => dith(0.24, x, y), 1, W);
    if (done) {
      stroke([[SC[0] - 7, SC[1] + 1], [SC[0] - 2, SC[1] + 6], [SC[0] + 7, SC[1] - 6]], K, 4.4);
    } else if (f < 24) {
      const bars = Math.min(4, Math.floor(f / 5) + 1);
      for (let i = 0; i < bars; i++) {
        const c = along(57 - i * 7);
        stroke([[c[0] + AY * (3 + i * 1.4), c[1] - AX * (3 + i * 1.4)], [c[0] - AY * (3 + i * 1.4), c[1] + AX * (3 + i * 1.4)]], K, 4);
      }
    } else {
      stroke([[SC[0] - 6, SC[1] + 2], [SC[0] + 6, SC[1] - 2]], K, 3);
    }
    // 完了ランプ
    const lx = 81, ly = 37, lit = done && (f >= 28 || f % 2 === 0);
    draw(ell(lx, ly, 7, 7), lit ? W : ball(lx, ly, 7, 7, 0.55, 0.95), 2.5);
    draw(ell(lx, ly, 9.5, 9.5), 0, 1);
    draw(ell(lx - 2.5, ly - 2.5, 1.6, 1.4), W, 0);
    if (lit) {
      draw(ell(lx, ly, 2.6, 2.6), tone(0.5), 0);
      const p = f % 8 < 4 ? 0 : 2;
      for (let k = 0; k < 4; k++) {
        const a = -PI * 0.72 + k * PI * 0.22;
        stroke([[lx + Math.cos(a) * (19 + p), ly + Math.sin(a) * (19 + p)], [lx + Math.cos(a) * (26 + p), ly + Math.sin(a) * (26 + p)]], K, 3);
      }
    }
    // 測定中の信号
    if (f < 24) {
      for (let k = 0; k < 2; k++) {
        const r = 13 + mod(f + k * 4, 8);
        const p = arcPts(33, 26, r, r, PI * 1.02, PI * 1.46, 10);
        stroke(p, K, 2.6);
      }
    }
    twinkle(f, 27, 27, 74, 12);
    twinkle(f, 33, 130, 73, 9);
    twinkle(f, 43, 48, 118, 9);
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
return med_ear_thermometer_mono;
},
function(){
const med_bandaid_roll_mono = (() => {
  // サージカルテープ　1bit 12fps 48コマ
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

  const FX = 53, FY = 77, RX = 37, RY = 49, DX = 36, DY = -11;
  const front = ell(FX, FY, RX, RY);
  const weave = (x, y) => (mod(x + y, 5) === 0 && mod(x - y, 3) === 0) || (mod(x - y, 5) === 0 && mod(x + y, 7) === 0);

  function roll() {
    // 巻きの側面
    const layers = [];
    for (let i = 0; i <= 18; i++) layers.push(ell(FX + DX * i / 18, FY + DY * i / 18, RX, RY));
    const side = uni(...layers);
    draw(side, (x, y) => {
      const t = clamp((x - FX) / (DX + RX));
      const v = (y - (FY + DY * t)) / RY;
      if (weave(x, y)) return K;
      return dith(clamp((v - 0.15) * 0.75 + (v < -0.75 ? -0.2 : 0)), x, y);
    }, 3);
    // 巻きの中ほどの色帯
    const ringAt = k => ell(FX + DX * k, FY + DY * k, RX, RY);
    const band = both(cut(ringAt(0.72), ringAt(0.48)), side);
    on(band, (x, y) => (mod(x + y, 4) < 2 ? K : dith(clamp((y - 60) / 90), x, y)));
    for (const k of [0.48, 0.72]) on(both(cut(ell(FX + DX * k + 1.5, FY + DY * k - 0.4, RX, RY), ringAt(k)), side), K);
    // 手前の面
    draw(front, (x, y) => {
      const u = (x - FX) / RX, v = (y - FY) / RY, d = Math.hypot(u, v), lit = u + v < 0;
      if (d > 0.92) return lit ? W : dith(0.3, x, y);
      if ((d > 0.8 && d < 0.835) || (d > 0.665 && d < 0.695)) return K;
      return dith(lit ? 0.03 : clamp((u + v) * 0.25), x, y);
    }, 2.5);
    // 芯
    draw(ell(FX, FY, RX * 0.53, RY * 0.53), (x, y) => {
      const u = (x - FX) / RX, v = (y - FY) / RY;
      return dith(u + v < 0 ? 0.35 : 0.65, x, y);
    }, 2.5);
    draw(ell(FX, FY, RX * 0.46, RY * 0.46), 0, 1, W);
    const hole = ell(FX, FY, RX * 0.35, RY * 0.35);
    draw(hole, K, 2);
    on(cut(hole, moved(hole, -5, -2)), tone(0.5));
    on(cut(hole, moved(hole, -2, -1)), W);
    stroke(arcPts(FX, FY, RX * 0.86, RY * 0.86, PI * 1.08, PI * 1.4, 12), W, 2);
  }

  function scene(f) {
    const phase = f / 24 * TAU;
    // そよ風
    for (let k = 0; k < 2; k++) {
      const x = 95 + mod(f + k * 12, 24) * 0.9, y = 22 + k * 15 - k * 2;
      const p = curve([[x - 2, y + 2], [x + 6, y], [x + 17, y + 1], [x + 25, y - 2], [x + 23, y - 7], [x + 18, y - 5]], false, 5);
      stroke(p, K, 2.4);
    }
    bake("roll", roll);
    // はがれた端がそよ風で揺れる
    const a = [], b = [];
    for (let i = 0; i <= 12; i++) {
      const s = i / 12;
      const lift = s * s * (23 + 9 * Math.sin(phase - s * 3));
      const x = FX + s * 73, y = FY + RY + s * 9 - lift;
      a.push([x, y]);
      b.push([x + DX * 0.68 * (1 - s) + 5 * s, y + DY * 0.68 - s * 17]);
    }
    const e = a[12], h = b[12];
    const lerp = (t, dx) => [e[0] + (h[0] - e[0]) * t + dx, e[1] + (h[1] - e[1]) * t];
    const torn = [lerp(0.14, 5), lerp(0.3, 1), lerp(0.46, 6), lerp(0.62, 1), lerp(0.8, 5)];
    const strip = poly(a.concat(torn, b.slice().reverse()));
    draw(strip, (x, y) => {
      const s = clamp((x - FX - 12) / 70);
      if (weave(x, y)) return K;
      const slope = Math.sin(phase - s * 3 + 1.4);
      return dith(s < 0.12 ? 0.25 : slope > 0.3 ? 0 : slope > -0.4 ? 0.1 : 0.3, x, y);
    }, 2.5);
    stroke(a.map(q => [q[0], q[1] - 4]).slice(1, 12), K, 1);
    for (let i = 1; i < 12; i++) {
      const p = a[i], q = b[i];
      put(p[0] + (q[0] - p[0]) * 0.72, p[1] + (q[1] - p[1]) * 0.72, K);
      put(p[0] + (q[0] - p[0]) * 0.72 + 1, p[1] + (q[1] - p[1]) * 0.72, K);
    }
    twinkle(f, 6, 22, 24, 11);
    twinkle(f, 22, 131, 66, 9);
    twinkle(f, 36, 21, 133, 9);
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
return med_bandaid_roll_mono;
},
function(){
const med_stethoscope_pink_mono = (() => {
  // ピンクの聴診器　1bit 12fps 48コマ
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

  const HX = 105, HY = 76;
  const LEFT = curve([[32, 27], [23, 39], [24, 58], [36, 71], [53, 79]], false, 6);
  const RIGHT = curve([[80, 27], [88, 39], [86, 58], [72, 71], [57, 79]], false, 6);
  const TUBE = curve([[55, 85], [51, 104], [45, 120], [54, 133], [74, 137], [93, 131], [104, 118], [105, 103]], false, 7);

  function frame_() {
    // 金属の耳管
    for (const side of [LEFT, RIGHT]) {
      draw(path(side, 7.5), W, 2.5);
      stroke(side.map(q => [q[0] + 1.6, q[1] + 1]), K, 1.6);
    }
    // 耳あて
    for (const [x, d] of [[35, -0.6], [77, 0.6]]) {
      draw(cap(x - d * 2, 25, x + d * 5, 21, 4), W, 2);
      draw(ell(x + d * 10, 18, 9, 8, d * 0.6), ball(x + d * 10, 18, 9, 8, 0.55, 1), 2.5);
      draw(ell(x + d * 10 - 3, 15, 2.6, 2, -0.7), W, 0);
    }
    // ピンクのチューブ
    draw(path(TUBE, 13), (x, y) => (mod(x, 4) === 0 && mod(y, 4) === 0) || (mod(x + 2, 4) === 0 && mod(y + 2, 4) === 0) ? K : W, 3);
    on(cut(path(TUBE, 13), moved(path(TUBE, 13), -3, -4)), tone(0.6));
    stroke(TUBE.map(q => [q[0] - 2.5, q[1] - 2.5]).slice(0, -5), W, 2.4);
    // 分岐の継ぎ手
    const yoke = rrect(47, 75, 17, 16, 5);
    draw(yoke, (x, y) => (x > 58 ? dith(0.55, x, y) : x < 52 ? W : dith(0.15, x, y)), 2.5);
    stroke([[48, 83], [63, 83]], K, 1.6);
  }

  function scene(f) {
    const u = f % 24;
    const beat = [2, 4, 3, 1, 0, 0, 1, 3, 1][u] || 0;
    const r = 27 + beat;
    // 鼓動の波紋
    if (u < 13) {
      const w = r + 7 + Math.min(4, Math.floor(u / 2));
      for (const [a0, a1] of [[-0.55, 0.4], [-2.05, -1.35], [0.75, 1.2]]) {
        stroke(arcPts(HX, HY, w, w, a0, a1, 10), K, u < 7 ? 3.4 : 1.8);
      }
    }
    bake("frame", frame_);
    // 聴診部の首
    const neck = rrect(HX - 6, HY + 22, 12, 20, 3);
    draw(neck, (x, y) => (x > HX + 1 ? dith(0.55, x, y) : W), 2.5);
    stroke([[HX - 6, HY + 35], [HX + 6, HY + 35]], K, 1.6);
    // 聴診部
    draw(ell(HX, HY, r, r), ball(HX, HY, r, r, -0.05, 0.85), 3);
    draw(ell(HX, HY, r - 6, r - 6), 0, 1.5);
    draw(ell(HX, HY, r - 9, r - 9), (x, y) => ((mod(x, 3) === 0 && mod(y, 3) === 0) ? K : dith(clamp((x + y - HX - HY) / 60), x, y)), 1.5);
    stroke(arcPts(HX, HY, r - 3, r - 3, PI * 1.05, PI * 1.45, 12), W, 2.6);
    stroke(arcPts(HX, HY, r - 13, r - 13, PI * 1.05, PI * 1.45, 8), W, 2);
    draw(ell(HX - 7, HY - 8, 2.6, 2.2, -0.7), W, 0);
    // 浮かぶ小さなハート
    if (u >= 1 && u < 20) {
      const x = HX + 12 + Math.round(Math.sin(u / 3) * 2), y = 37 - Math.round(u * 0.9), s = u < 3 ? 0.7 : u > 16 ? 0.75 : 1;
      const heart = poly(Array.from({ length: 32 }, (_, i) => {
        const a = i / 32 * TAU, q = Math.sin(a);
        return [x + 16 * q * q * q * s * 0.78, y - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * s * 0.74];
      }));
      draw(heart, tone(0.75), 2.5);
      draw(ell(x - 6 * s, y - 4 * s, 2.4, 1.8, -0.6), W, 0);
    }
    twinkle(f, 8, 135, 112, 11);
    twinkle(f, 30, 23, 110, 11);
    twinkle(f, 40, 56, 43, 9);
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
return med_stethoscope_pink_mono;
}
]);
