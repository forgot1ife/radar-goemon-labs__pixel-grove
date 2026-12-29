window.pixelBatch("7521-mono",[
function(){
const sailor_souwester_hat_mono = (() => {
  // 後つばが長い漁師の黄色い防水雨帽子　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), idx = new Int32Array(N), val = new Uint8Array(N);
  let g = new Uint8Array(N), n = 0; // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const ink = (v, x, y) => (v >= 0.96 ? 2 : v <= 0.04 ? 1 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 1画素を予約する。line が -1 のときは描画済みの面の上だけ
  function put1(x, y, tone, line) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (msk[i] || (line < 0 && !g[i])) return;
    const v = typeof tone === "function" ? tone(x, y) : tone;
    if (v === null) return;
    msk[i] = 1; idx[n] = i; val[n] = ink(v, x, y); n++;
  }
  // 予約した画素を書き込み、外側に黒い輪郭を付ける
  function commit(line) {
    if (line > 0) {
      const R = Math.ceil(line);
      for (let k = 0; k < n; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
          if (a * a + b * b > line * line + 0.3) continue;
          const X = x + a, Y = y + b;
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    n = 0;
  }
  function el(cx, cy, rx, ry, tone, line = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      if (u * u + v * v <= 1.02) put1(x, y, tone, line);
    }
    commit(line);
  }
  function fillPoly(p, tone, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put1(x, y, tone, line);
    }
  }
  function pg(p, tone, line = 2) { fillPoly(p, tone, line); commit(line); }
  function rc(x, y, w, h, tone, line = 0) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put1(Math.round(x) + i, Math.round(y) + j, tone, line);
    commit(line);
  }
  function capFill(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w + 0.2) put1(x, y, tone, line);
      }
  }
  function cp(x0, y0, x1, y1, r0, r1, tone, line = 2) { capFill(x0, y0, x1, y1, r0, r1, tone, line); commit(line); }
  // 太さ w の折れ線。edge は黒ふち
  function ln(p, tone, w = 1, edge = 0) {
    for (let i = 1; i < p.length; i++) capFill(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w / 2, w / 2, tone, edge);
    commit(edge);
  }
  // 先へ行くほど太さが変わる管。tone(長さ位置0..1, 横位置-1..1)
  const ts = new Float32Array(N), tl = new Float32Array(N), tr = new Uint8Array(N);
  function tube(p, r0, r1, tone, rim = 1.6) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const total = len[len.length - 1] || 1;
    tr.fill(0);
    let first = true, xa = S, ya = S, xb = 0, yb = 0;
    for (let i = 1; i < p.length; i++) {
      const ax = p[i - 1][0], ay = p[i - 1][1], bx = p[i][0], by = p[i][1], d = len[i] - len[i - 1];
      const steps = Math.max(1, Math.ceil(d / 1.7));
      const tx = (bx - ax) / (d || 1), ty = (by - ay) / (d || 1);
      for (let k = first ? 0 : 1; k <= steps; k++) {
        const x = ax + (bx - ax) * k / steps, y = ay + (by - ay) * k / steps;
        const s = (len[i - 1] + d * k / steps) / total, r = r0 + (r1 - r0) * s, rr = r * r, in2 = (r - rim) * (r - rim);
        const x0 = Math.max(1, Math.ceil(x - r)), x1 = Math.min(S - 2, Math.floor(x + r));
        const y0 = Math.max(1, Math.ceil(y - r)), y1 = Math.min(S - 2, Math.floor(y + r));
        xa = Math.min(xa, x0); ya = Math.min(ya, y0); xb = Math.max(xb, x1); yb = Math.max(yb, y1);
        for (let Y = y0; Y <= y1; Y++) for (let X = x0; X <= x1; X++) {
          const u = X - x, v = Y - y, q = u * u + v * v;
          if (q > rr || (!first && u * tx + v * ty < -1.3)) continue;
          const j = Y * S + X;
          tr[j] = q > in2 ? 1 : 2; ts[j] = s; tl[j] = (v * tx - u * ty) / r;
        }
        first = false;
      }
    }
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const j = y * S + x;
      if (tr[j]) g[j] = tr[j] === 1 ? 1 : ink(tone(ts[j], tl[j], x, y), x, y);
    }
  }
  const G = (x0, y0, v0, x1, y1, v1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => v0 + (v1 - v0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  };
  // 左上から光が当たる球の陰影
  const B = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z + 0.25) / 1.15);
  };
  const rot = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  };
  const qb = (a, b, c, m = 16) => Array.from({ length: m + 1 }, (_, i) => {
    const t = i / m, u = 1 - t;
    return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
  });
  // きらめき（黒ふち付きの白い十字）
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let k = -r - 1; k <= r + 1; k++) {
      const w = Math.abs(k) < r * 0.4 ? 2 : 1;
      for (let j = -w; j <= w; j++) { px(x + k, y + j, 1); px(x + j, y + k, 1); }
    }
    for (let k = -r; k <= r; k++) { px(x + k, y, 2); px(x, y + k, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) px(x + a, y + b, 2);
  }
  // 静止部分は一度だけ描いて使い回す
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const l = g; g = prev;
    return l;
  }
  function stamp(l, dx = 0, dy = 0) {
    if (!dx && !dy) { for (let i = 0; i < N; i++) if (l[i]) g[i] = l[i]; return; }
    for (let i = 0; i < N; i++) if (l[i]) px((i % S) + dx, ((i / S) | 0) + dy, l[i]);
  }

  const base = layer(() => {
    // つば（後ろに長い）
    const brim = [[13, 96], [18, 84], [32, 74], [98, 70], [116, 80], [134, 98], [146, 118], [142, 129], [128, 134], [110, 128], [90, 114], [66, 108], [44, 112], [24, 110], [15, 104]];
    pg(brim, (x, y) => {
      if (y > 112 && x > 96) return clamp(0.95 - (x - 96) / 110 - (y - 112) / 60);
      return clamp(1.08 - Math.max(0, x - 70) / 130 - Math.max(0, y - 88) / 40);
    }, 2);
    for (const k of [0.91, 0.82]) {
      const p = brim.map(q => [76 + (q[0] - 76) * k, 88 + (q[1] - 88) * k]);
      p.push(p[0]);
      for (let i = 1; i < p.length; i++) {
        const m = Math.ceil(Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
        for (let j = 0; j < m; j++) if (j % 5 < 3) px(p[i - 1][0] + (p[i][0] - p[i - 1][0]) * j / m, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * j / m, 1);
      }
    }
    ln(qb([19, 106], [50, 101], [88, 109]), 0, 2.6, -1);
    ln(qb([96, 114], [122, 134], [142, 124]), 0, 2.6, -1);
    // 山
    const crown = [[29, 82]].concat(qb([29, 82], [28, 28], [68, 25], 20), qb([68, 25], [108, 28], [108, 82], 20), qb([108, 82], [70, 96], [29, 82], 16));
    pg(crown, (x, y) => {
      const u = (x - 68) / 42, v = (y - 62) / 40;
      const l = 0.95 - Math.max(0, u * 0.6 + v * 0.35) * 0.85;
      return clamp(l);
    }, 2);
    for (const p of [qb([68, 27], [46, 40], [44, 85]), qb([68, 27], [92, 40], [94, 86])]) ln(p, 0, 1.4);
    ln(qb([30, 74], [68, 88], [107, 74]), 0, 2.4);
    ln(qb([30, 68], [68, 82], [107, 68]), 0, 1.4);
    ln(qb([37, 66], [38, 40], [56, 32]), 1, 3.4);
    el(68, 24, 7.5, 5, B(66, 22, 8, 6, 0.4, 1.15), 2);
  });
  function scene(f, t) {
    const sw = Math.round(2.4 * Math.sin(TAU * t));
    const strap = qb([36, 96], [32 + sw, 134], [58 + sw, 137], 18).concat(qb([58 + sw, 137], [84 + sw, 134], [78, 104], 18).slice(1));
    ln(strap, 0, 6);
    ln(strap, 0.8, 2.4);
    el(58 + sw, 136, 5.5, 4.5, B(56 + sw, 134, 6, 5, 0.2, 1), 2);
    stamp(base);
    const drop = (x, y, r) => {
      pg([[x, y - r * 2.1], [x + r * 0.9, y - r * 0.5], [x - r * 0.9, y - r * 0.5]], 1, 1.6);
      el(x, y, r, r, B(x, y + 1, r + 1, r + 1, 0.55, 1.2), 1.6);
      px(x - 1, y - 1, 2);
    };
    for (const [x, ph] of [[22, 0], [120, 0.5], [138, 0.25], [103, 0.75], [40, 0.6]]) {
      const p = (t * 2 + ph) % 1, limit = x > 40 && x < 110 ? 20 : 66;
      const y = 16 + p * (limit - 18);
      ln([[x + 2, y - 5], [x, y + 1]], 0, 3.4);
      ln([[x + 2, y - 5], [x, y + 1]], 1, 1.4);
    }
    if (f < 20) {
      drop(131, 134, 1.5 + f / 20 * 2.8);
    } else if (f < 28) {
      drop(131 + (f - 20) * 0.4, 134 + Math.min(7, (f - 20) * (f - 20) * 0.3), 4);
    } else if (f < 40) {
      const k = (f - 28) / 12;
      for (const d of [-1, 1]) {
        const x = 133 + d * k * 11, y = 141 - Math.sin(Math.PI * k) * 10;
        el(x, Math.min(142, y), 2, 2, 1, 1.4);
      }
      spark(132, 136, 6 * (1 - k));
    }
    spark(52, 46, 5.5 * Math.max(0, Math.sin(TAU * t)));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 0 ? 0 : g[i] === 1 ? 0xff1a1010 : 0xfffbffff;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sailor_souwester_hat_mono;
},
function(){
const kelp_kombu_tea_cup_mono = (() => {
  // 角切りの昆布が浮かぶ香り豊かな昆布茶　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), idx = new Int32Array(N), val = new Uint8Array(N);
  let g = new Uint8Array(N), n = 0; // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const ink = (v, x, y) => (v >= 0.96 ? 2 : v <= 0.04 ? 1 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 1画素を予約する。line が -1 のときは描画済みの面の上だけ
  function put1(x, y, tone, line) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (msk[i] || (line < 0 && !g[i])) return;
    const v = typeof tone === "function" ? tone(x, y) : tone;
    if (v === null) return;
    msk[i] = 1; idx[n] = i; val[n] = ink(v, x, y); n++;
  }
  // 予約した画素を書き込み、外側に黒い輪郭を付ける
  function commit(line) {
    if (line > 0) {
      const R = Math.ceil(line);
      for (let k = 0; k < n; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
          if (a * a + b * b > line * line + 0.3) continue;
          const X = x + a, Y = y + b;
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    n = 0;
  }
  function el(cx, cy, rx, ry, tone, line = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      if (u * u + v * v <= 1.02) put1(x, y, tone, line);
    }
    commit(line);
  }
  function fillPoly(p, tone, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put1(x, y, tone, line);
    }
  }
  function pg(p, tone, line = 2) { fillPoly(p, tone, line); commit(line); }
  function rc(x, y, w, h, tone, line = 0) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put1(Math.round(x) + i, Math.round(y) + j, tone, line);
    commit(line);
  }
  function capFill(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w + 0.2) put1(x, y, tone, line);
      }
  }
  function cp(x0, y0, x1, y1, r0, r1, tone, line = 2) { capFill(x0, y0, x1, y1, r0, r1, tone, line); commit(line); }
  // 太さ w の折れ線。edge は黒ふち
  function ln(p, tone, w = 1, edge = 0) {
    for (let i = 1; i < p.length; i++) capFill(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w / 2, w / 2, tone, edge);
    commit(edge);
  }
  // 先へ行くほど太さが変わる管。tone(長さ位置0..1, 横位置-1..1)
  const ts = new Float32Array(N), tl = new Float32Array(N), tr = new Uint8Array(N);
  function tube(p, r0, r1, tone, rim = 1.6) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const total = len[len.length - 1] || 1;
    tr.fill(0);
    let first = true, xa = S, ya = S, xb = 0, yb = 0;
    for (let i = 1; i < p.length; i++) {
      const ax = p[i - 1][0], ay = p[i - 1][1], bx = p[i][0], by = p[i][1], d = len[i] - len[i - 1];
      const steps = Math.max(1, Math.ceil(d / 1.7));
      const tx = (bx - ax) / (d || 1), ty = (by - ay) / (d || 1);
      for (let k = first ? 0 : 1; k <= steps; k++) {
        const x = ax + (bx - ax) * k / steps, y = ay + (by - ay) * k / steps;
        const s = (len[i - 1] + d * k / steps) / total, r = r0 + (r1 - r0) * s, rr = r * r, in2 = (r - rim) * (r - rim);
        const x0 = Math.max(1, Math.ceil(x - r)), x1 = Math.min(S - 2, Math.floor(x + r));
        const y0 = Math.max(1, Math.ceil(y - r)), y1 = Math.min(S - 2, Math.floor(y + r));
        xa = Math.min(xa, x0); ya = Math.min(ya, y0); xb = Math.max(xb, x1); yb = Math.max(yb, y1);
        for (let Y = y0; Y <= y1; Y++) for (let X = x0; X <= x1; X++) {
          const u = X - x, v = Y - y, q = u * u + v * v;
          if (q > rr || (!first && u * tx + v * ty < -1.3)) continue;
          const j = Y * S + X;
          tr[j] = q > in2 ? 1 : 2; ts[j] = s; tl[j] = (v * tx - u * ty) / r;
        }
        first = false;
      }
    }
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const j = y * S + x;
      if (tr[j]) g[j] = tr[j] === 1 ? 1 : ink(tone(ts[j], tl[j], x, y), x, y);
    }
  }
  const G = (x0, y0, v0, x1, y1, v1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => v0 + (v1 - v0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  };
  // 左上から光が当たる球の陰影
  const B = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z + 0.25) / 1.15);
  };
  const rot = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  };
  const qb = (a, b, c, m = 16) => Array.from({ length: m + 1 }, (_, i) => {
    const t = i / m, u = 1 - t;
    return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
  });
  // きらめき（黒ふち付きの白い十字）
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let k = -r - 1; k <= r + 1; k++) {
      const w = Math.abs(k) < r * 0.4 ? 2 : 1;
      for (let j = -w; j <= w; j++) { px(x + k, y + j, 1); px(x + j, y + k, 1); }
    }
    for (let k = -r; k <= r; k++) { px(x + k, y, 2); px(x, y + k, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) px(x + a, y + b, 2);
  }
  // 静止部分は一度だけ描いて使い回す
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const l = g; g = prev;
    return l;
  }
  function stamp(l, dx = 0, dy = 0) {
    if (!dx && !dy) { for (let i = 0; i < N; i++) if (l[i]) g[i] = l[i]; return; }
    for (let i = 0; i < N; i++) if (l[i]) px((i % S) + dx, ((i / S) | 0) + dy, l[i]);
  }

  const base = layer(() => {
    // 茶托
    el(78, 127, 64, 16, (x, y) => (y > 132 ? 0.12 : 0.3), 2);
    el(78, 122, 64, 15, (x, y) => (Math.sin(y * 1.3 + Math.sin(x * 0.07) * 3) > 0.6 ? 0.05 : clamp(0.62 - (x - 20) / 260)), 1.6);
    el(78, 122, 40, 8, 0.15, 0);
    // 湯呑み
    const cup = [[37, 68], [119, 68], [117, 92], [109, 112], [96, 123], [60, 123], [47, 112], [39, 92]];
    pg(cup, (x, y) => {
      const u = (x - 78) / 42;
      return clamp(1.08 - Math.max(0, u + 0.15) * 0.75 - Math.max(0, -u - 0.75) * 1.6);
    }, 2);
    const band = (dy, w) => ln(qb([39, 80 + dy], [78, 102 + dy], [117, 80 + dy], 24), 0, w, -1);
    band(0, 2.6); band(5, 1.4); band(24, 1.4); band(29, 2.6);
    for (let i = 0; i < 5; i++) {
      const x = 50 + i * 14, y = 104 - Math.abs(i - 2) * 3.6 + (i === 2 ? 1 : 0);
      ln([[x - 4, y], [x + 4, y]], 0, 2, -1);
      ln([[x, y - 4], [x, y + 4]], 0, 2, -1);
    }
    el(78, 66, 41, 18, 1, 2);
    el(78, 66, 36, 14.4, 0, 0);
    el(78, 67.5, 35, 13, (x, y) => clamp(0.82 - (y - 56) / 75 + (x < 66 ? 0.1 : -0.04)), 0);
  });
  function scene(f, t) {
    stamp(base);
    for (let i = 0; i < 3; i++) {
      const a = TAU * (t + i / 3);
      const x = 78 + Math.cos(a) * 20, y = 68 + Math.sin(a) * 6;
      const c = Math.cos(a * 0.5 + i * 2), d = Math.sin(a * 0.5 + i * 2);
      const q = [[-9, -8], [9, -8], [9, 8], [-9, 8]].map(([u, v]) => [x + u * c - v * d, y + (u * d + v * c) * 0.55]);
      el(x, y + 2, 12, 6, (X, Y) => ((X + Y) & 1 ? 0.2 : null), 0);
      pg(q, (X, Y) => (X % 3 === 0 && Y % 2 === 0 ? 0.9 : 0.03), 1.4);
      ln([q[0], q[1]], 1, 1);
    }
    ln([[48, 73], [56, 77]], 1, 1.6);
    for (let i = 0; i < 3; i++) {
      const x = 56 + i * 22, p = [];
      const h = i === 1 ? 40 : 30;
      for (let j = 0; j <= 16; j++) {
        const k = j / 16;
        p.push([x + Math.sin(k * 7 - TAU * t * 2 + i * 2) * (2 + k * 5), 52 - k * h]);
      }
      ln(p.slice(0, 11), 0, 6);
      ln(p.slice(10), 0, 4);
      ln(p.slice(0, 11), 1, 2.6);
      ln(p.slice(10), 1, 1);
    }
    spark(48, 90, 5 * Math.max(0, Math.sin(TAU * t)));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 0 ? 0 : g[i] === 1 ? 0xff1a1010 : 0xfffbffff;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kelp_kombu_tea_cup_mono;
},
function(){
const brass_door_knocker_lion_mono = (() => {
  // 口に輪を咥えた重厚な真鍮の獅子ドア叩き　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), idx = new Int32Array(N), val = new Uint8Array(N);
  let g = new Uint8Array(N), n = 0; // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const ink = (v, x, y) => (v >= 0.96 ? 2 : v <= 0.04 ? 1 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 1画素を予約する。line が -1 のときは描画済みの面の上だけ
  function put1(x, y, tone, line) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (msk[i] || (line < 0 && !g[i])) return;
    const v = typeof tone === "function" ? tone(x, y) : tone;
    if (v === null) return;
    msk[i] = 1; idx[n] = i; val[n] = ink(v, x, y); n++;
  }
  // 予約した画素を書き込み、外側に黒い輪郭を付ける
  function commit(line) {
    if (line > 0) {
      const R = Math.ceil(line);
      for (let k = 0; k < n; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
          if (a * a + b * b > line * line + 0.3) continue;
          const X = x + a, Y = y + b;
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    n = 0;
  }
  function el(cx, cy, rx, ry, tone, line = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      if (u * u + v * v <= 1.02) put1(x, y, tone, line);
    }
    commit(line);
  }
  function fillPoly(p, tone, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put1(x, y, tone, line);
    }
  }
  function pg(p, tone, line = 2) { fillPoly(p, tone, line); commit(line); }
  function rc(x, y, w, h, tone, line = 0) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put1(Math.round(x) + i, Math.round(y) + j, tone, line);
    commit(line);
  }
  function capFill(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w + 0.2) put1(x, y, tone, line);
      }
  }
  function cp(x0, y0, x1, y1, r0, r1, tone, line = 2) { capFill(x0, y0, x1, y1, r0, r1, tone, line); commit(line); }
  // 太さ w の折れ線。edge は黒ふち
  function ln(p, tone, w = 1, edge = 0) {
    for (let i = 1; i < p.length; i++) capFill(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w / 2, w / 2, tone, edge);
    commit(edge);
  }
  // 先へ行くほど太さが変わる管。tone(長さ位置0..1, 横位置-1..1)
  const ts = new Float32Array(N), tl = new Float32Array(N), tr = new Uint8Array(N);
  function tube(p, r0, r1, tone, rim = 1.6) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const total = len[len.length - 1] || 1;
    tr.fill(0);
    let first = true, xa = S, ya = S, xb = 0, yb = 0;
    for (let i = 1; i < p.length; i++) {
      const ax = p[i - 1][0], ay = p[i - 1][1], bx = p[i][0], by = p[i][1], d = len[i] - len[i - 1];
      const steps = Math.max(1, Math.ceil(d / 1.7));
      const tx = (bx - ax) / (d || 1), ty = (by - ay) / (d || 1);
      for (let k = first ? 0 : 1; k <= steps; k++) {
        const x = ax + (bx - ax) * k / steps, y = ay + (by - ay) * k / steps;
        const s = (len[i - 1] + d * k / steps) / total, r = r0 + (r1 - r0) * s, rr = r * r, in2 = (r - rim) * (r - rim);
        const x0 = Math.max(1, Math.ceil(x - r)), x1 = Math.min(S - 2, Math.floor(x + r));
        const y0 = Math.max(1, Math.ceil(y - r)), y1 = Math.min(S - 2, Math.floor(y + r));
        xa = Math.min(xa, x0); ya = Math.min(ya, y0); xb = Math.max(xb, x1); yb = Math.max(yb, y1);
        for (let Y = y0; Y <= y1; Y++) for (let X = x0; X <= x1; X++) {
          const u = X - x, v = Y - y, q = u * u + v * v;
          if (q > rr || (!first && u * tx + v * ty < -1.3)) continue;
          const j = Y * S + X;
          tr[j] = q > in2 ? 1 : 2; ts[j] = s; tl[j] = (v * tx - u * ty) / r;
        }
        first = false;
      }
    }
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const j = y * S + x;
      if (tr[j]) g[j] = tr[j] === 1 ? 1 : ink(tone(ts[j], tl[j], x, y), x, y);
    }
  }
  const G = (x0, y0, v0, x1, y1, v1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => v0 + (v1 - v0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  };
  // 左上から光が当たる球の陰影
  const B = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z + 0.25) / 1.15);
  };
  const rot = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  };
  const qb = (a, b, c, m = 16) => Array.from({ length: m + 1 }, (_, i) => {
    const t = i / m, u = 1 - t;
    return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
  });
  // きらめき（黒ふち付きの白い十字）
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let k = -r - 1; k <= r + 1; k++) {
      const w = Math.abs(k) < r * 0.4 ? 2 : 1;
      for (let j = -w; j <= w; j++) { px(x + k, y + j, 1); px(x + j, y + k, 1); }
    }
    for (let k = -r; k <= r; k++) { px(x + k, y, 2); px(x, y + k, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) px(x + a, y + b, 2);
  }
  // 静止部分は一度だけ描いて使い回す
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const l = g; g = prev;
    return l;
  }
  function stamp(l, dx = 0, dy = 0) {
    if (!dx && !dy) { for (let i = 0; i < N; i++) if (l[i]) g[i] = l[i]; return; }
    for (let i = 0; i < N; i++) if (l[i]) px((i % S) + dx, ((i / S) | 0) + dy, l[i]);
  }

  const metal = (cx, cy, r) => B(cx - r * 0.2, cy - r * 0.2, r, r, 0.12, 1.1);
  function lock(a, r0, r1, w, curl) {
    const P = (r, da) => [78 + Math.cos(a + da) * r, 65 + Math.sin(a + da) * r];
    const tip = P(r1, curl);
    const lit = Math.cos(a + 2.3) * 0.28;
    pg([P(r0, -w), P((r0 + r1) / 2, -w * 0.85 + curl * 0.2), tip, P((r0 + r1) / 2, w * 0.7 + curl * 0.5), P(r0, w)], (x, y) => clamp(0.62 + lit), 2);
    ln([P(r0 + 3, 0), P((r0 + r1) / 2, curl * 0.3), P(r1 - 5, curl * 0.8)], 0, 1.4, -1);
    ln([P(r0 + 3, -w * 0.45), P((r0 + r1) / 2, -w * 0.4 + curl * 0.3)], 1, 1.8, -1);
  }
  const base = layer(() => {
    el(78, 65, 44, 44, 0.35, 2);
    for (let i = 0; i < 18; i++) lock(i / 18 * TAU + 0.05, 30, 54, 0.19, 0.17);
    for (let i = 0; i < 15; i++) lock((i + 0.5) / 15 * TAU, 24, 42, 0.21, -0.16);
    for (const x of [55, 101]) { el(x, 39, 10, 10, metal(x, 39, 11), 2); el(x, 41, 4.6, 4.6, (X, Y) => ((X + Y) & 1 ? 0 : 1), 0); }
    pg([[60, 36], [78, 32], [96, 36], [106, 56], [104, 76], [96, 92], [78, 99], [60, 92], [52, 76], [50, 56]], metal(72, 58, 40), 2);
    ln([[78, 36], [78, 50]], 0, 1.4);
    ln([[70, 40], [73, 48]], 0, 1); ln([[86, 40], [83, 48]], 0, 1);
    for (const s of [-1, 1]) {
      pg([[78 + s * 5, 56], [78 + s * 23, 48], [78 + s * 22, 54], [78 + s * 7, 61]], 1, 2);
      el(78 + s * 13.5, 61, 6, 4, 0, 1);
      px(78 + s * 13.5 - 2, 60, 2); px(78 + s * 13.5 - 1, 60, 2);
      ln([[78 + s * 5, 59], [78 + s * 6, 74]], 0, 1.6);
    }
    pg([[73, 58], [83, 58], [85, 72], [71, 72]], (x) => (x < 76 ? 1 : x < 81 ? 0.8 : 0.4), 1);
    pg([[69, 70], [87, 70], [84, 76], [78, 80], [72, 76]], 0.1, 2);
    ln([[73, 72], [78, 72]], 1, 1.6);
    for (const s of [-1, 1]) {
      el(78 + s * 11, 84, 12, 9, metal(78 + s * 11, 83, 13), 2);
      for (const [x, y] of [[8, 82], [14, 82], [11, 86], [17, 86]]) px(78 + s * x, y, 1);
    }
    pg([[70, 90], [86, 90], [83, 97], [73, 97]], 0, 1);
    for (const x of [72, 82]) pg([[x, 89], [x + 3, 89], [x + 1.5, 95]], 1, 0);
  });
  function scene(f, t) {
    stamp(base);
    let lift = 0;
    if (f >= 6 && f < 24) lift = 0.5 - 0.5 * Math.cos((f - 6) / 18 * Math.PI);
    else if (f >= 24 && f < 30) lift = 1;
    else if (f >= 30 && f < 36) lift = 1 - Math.pow((f - 30) / 6, 2);
    else if (f >= 36 && f < 40) lift = [0.12, 0.16, 0.08, 0][f - 36];
    const ry = 24 - lift * 8, rx = 23 + lift * 1.5, cy = 93 + ry;
    const ring = [];
    for (let i = 0; i <= 48; i++) {
      const a = i / 48 * TAU;
      ring.push([78 + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    ln(ring, 0, 11);
    ln(ring, (x, y) => clamp(0.66 - ((x - 78) / rx + (y - cy) / ry) * 0.3), 7);
    ln(ring.slice(26, 36), 1, 2.4);
    ln(ring.slice(5, 14), 0.2, 2);
    rc(72, 90, 13, 8, (x, y) => (y < 93 ? 1 : 0.45), 2);
    if (f >= 36 && f < 44) {
      const d = (f - 36) * 1.6;
      for (const s of [-1, 1]) {
        ln([[78 + s * (30 + d), 133], [78 + s * (38 + d), 129]], 1, 2, 1.6);
        ln([[78 + s * (28 + d), 141 - d * 0.2], [78 + s * (37 + d), 142 - d * 0.2]], 1, 2, 1.6);
      }
    }
    spark(56, 30, 6 * Math.max(0, Math.sin(TAU * t)));
    spark(106, 100, 4.5 * Math.max(0, -Math.sin(TAU * t)));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 0 ? 0 : g[i] === 1 ? 0xff1a1010 : 0xfffbffff;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_door_knocker_lion_mono;
},
function(){
const chrysocolla_teal_ore_mono = (() => {
  // 青緑の海色模様が広がる珪孔雀石の塊　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), idx = new Int32Array(N), val = new Uint8Array(N);
  let g = new Uint8Array(N), n = 0; // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const ink = (v, x, y) => (v >= 0.96 ? 2 : v <= 0.04 ? 1 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 1画素を予約する。line が -1 のときは描画済みの面の上だけ
  function put1(x, y, tone, line) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (msk[i] || (line < 0 && !g[i])) return;
    const v = typeof tone === "function" ? tone(x, y) : tone;
    if (v === null) return;
    msk[i] = 1; idx[n] = i; val[n] = ink(v, x, y); n++;
  }
  // 予約した画素を書き込み、外側に黒い輪郭を付ける
  function commit(line) {
    if (line > 0) {
      const R = Math.ceil(line);
      for (let k = 0; k < n; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
          if (a * a + b * b > line * line + 0.3) continue;
          const X = x + a, Y = y + b;
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    n = 0;
  }
  function el(cx, cy, rx, ry, tone, line = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      if (u * u + v * v <= 1.02) put1(x, y, tone, line);
    }
    commit(line);
  }
  function fillPoly(p, tone, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put1(x, y, tone, line);
    }
  }
  function pg(p, tone, line = 2) { fillPoly(p, tone, line); commit(line); }
  function rc(x, y, w, h, tone, line = 0) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put1(Math.round(x) + i, Math.round(y) + j, tone, line);
    commit(line);
  }
  function capFill(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w + 0.2) put1(x, y, tone, line);
      }
  }
  function cp(x0, y0, x1, y1, r0, r1, tone, line = 2) { capFill(x0, y0, x1, y1, r0, r1, tone, line); commit(line); }
  // 太さ w の折れ線。edge は黒ふち
  function ln(p, tone, w = 1, edge = 0) {
    for (let i = 1; i < p.length; i++) capFill(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w / 2, w / 2, tone, edge);
    commit(edge);
  }
  // 先へ行くほど太さが変わる管。tone(長さ位置0..1, 横位置-1..1)
  const ts = new Float32Array(N), tl = new Float32Array(N), tr = new Uint8Array(N);
  function tube(p, r0, r1, tone, rim = 1.6) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const total = len[len.length - 1] || 1;
    tr.fill(0);
    let first = true, xa = S, ya = S, xb = 0, yb = 0;
    for (let i = 1; i < p.length; i++) {
      const ax = p[i - 1][0], ay = p[i - 1][1], bx = p[i][0], by = p[i][1], d = len[i] - len[i - 1];
      const steps = Math.max(1, Math.ceil(d / 1.7));
      const tx = (bx - ax) / (d || 1), ty = (by - ay) / (d || 1);
      for (let k = first ? 0 : 1; k <= steps; k++) {
        const x = ax + (bx - ax) * k / steps, y = ay + (by - ay) * k / steps;
        const s = (len[i - 1] + d * k / steps) / total, r = r0 + (r1 - r0) * s, rr = r * r, in2 = (r - rim) * (r - rim);
        const x0 = Math.max(1, Math.ceil(x - r)), x1 = Math.min(S - 2, Math.floor(x + r));
        const y0 = Math.max(1, Math.ceil(y - r)), y1 = Math.min(S - 2, Math.floor(y + r));
        xa = Math.min(xa, x0); ya = Math.min(ya, y0); xb = Math.max(xb, x1); yb = Math.max(yb, y1);
        for (let Y = y0; Y <= y1; Y++) for (let X = x0; X <= x1; X++) {
          const u = X - x, v = Y - y, q = u * u + v * v;
          if (q > rr || (!first && u * tx + v * ty < -1.3)) continue;
          const j = Y * S + X;
          tr[j] = q > in2 ? 1 : 2; ts[j] = s; tl[j] = (v * tx - u * ty) / r;
        }
        first = false;
      }
    }
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const j = y * S + x;
      if (tr[j]) g[j] = tr[j] === 1 ? 1 : ink(tone(ts[j], tl[j], x, y), x, y);
    }
  }
  const G = (x0, y0, v0, x1, y1, v1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => v0 + (v1 - v0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  };
  // 左上から光が当たる球の陰影
  const B = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z + 0.25) / 1.15);
  };
  const rot = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  };
  const qb = (a, b, c, m = 16) => Array.from({ length: m + 1 }, (_, i) => {
    const t = i / m, u = 1 - t;
    return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
  });
  // きらめき（黒ふち付きの白い十字）
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let k = -r - 1; k <= r + 1; k++) {
      const w = Math.abs(k) < r * 0.4 ? 2 : 1;
      for (let j = -w; j <= w; j++) { px(x + k, y + j, 1); px(x + j, y + k, 1); }
    }
    for (let k = -r; k <= r; k++) { px(x + k, y, 2); px(x, y + k, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) px(x + a, y + b, 2);
  }
  // 静止部分は一度だけ描いて使い回す
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const l = g; g = prev;
    return l;
  }
  function stamp(l, dx = 0, dy = 0) {
    if (!dx && !dy) { for (let i = 0; i < N; i++) if (l[i]) g[i] = l[i]; return; }
    for (let i = 0; i < N; i++) if (l[i]) px((i % S) + dx, ((i / S) | 0) + dy, l[i]);
  }

  const gem = [[46, 24], [82, 13], [113, 24], [138, 52], [143, 90], [128, 118], [96, 130], [52, 128], [22, 112], [13, 76], [22, 46]];
  const facets = [
    [[[46, 24], [82, 13], [113, 24], [92, 40], [58, 42]], 0.3],
    [[[113, 24], [138, 52], [118, 62], [92, 40]], 0],
    [[[138, 52], [143, 90], [128, 118], [112, 96], [118, 62]], -0.28],
    [[[46, 24], [58, 42], [36, 68], [13, 76], [22, 46]], 0.16],
    [[[13, 76], [36, 68], [46, 104], [22, 112]], -0.05],
    [[[22, 112], [46, 104], [96, 108], [128, 118], [96, 130], [52, 128]], -0.24]
  ];
  function marble(x, y) {
    const wy = y + x * 0.28 + Math.sin(x * 0.075) * 10 + Math.sin(x * 0.19) * 2.5;
    const band = ((wy / 34) % 1 + 1) % 1;
    if (band < 0.07) return 1;
    if (band < 0.12) return 0;
    if (band < 0.42) return 0.72;
    if (band < 0.5) return 0.9;
    if (band < 0.78) return 0.45;
    if (band < 0.83) return 0;
    return 0.2;
  }
  const base = layer(() => {
    // 母岩
    pg([[20, 112], [52, 122], [100, 124], [130, 110], [141, 118], [130, 136], [108, 143], [86, 138], [58, 143], [32, 139], [15, 127]], (x, y) => {
      const h = hash(x >> 2, y >> 2);
      return h < 0.2 ? 0.55 : h < 0.3 ? 0 : hash(x, y) < 0.08 ? 0.9 : 0.18;
    }, 2);
    pg(gem, (x, y) => {
      const v = marble(x, y);
      return v <= 0 || v >= 1 ? v : v - Math.max(0, x + y - 170) / 300;
    }, 2);
    for (const [p, l] of facets) {
      pg(p, (x, y) => {
        const v = marble(x, y);
        if (l > 0) return v <= 0 ? 0.35 : clamp(v + l);
        return clamp(v + l);
      }, -1);
      ln(p.concat([p[0]]), l < 0 ? 0 : 1, 1.4, -1);
    }
    for (const [x, y] of [[40, 126], [72, 133], [112, 130], [126, 122]]) pg([[x - 5, y + 2], [x, y - 5], [x + 6, y + 1], [x + 1, y + 5]], (X) => (X < x ? 0.85 : 0.35), 1.6);
  });
  function scene(f, t) {
    stamp(base);
    const c = 30 + t * 270;
    for (let y = 14; y < 118; y++) for (let k = 0; k < 14; k++) {
      const x = Math.round(c - y + k);
      if (x < 14 || x > 142) continue;
      const i = y * S + x;
      if (g[i] === 1 && base[i - 2] && base[i + 2] && base[i - 2 * S] && ((k > 2 && k < 7 && !((x + y) & 1)) || (k === 11 && (y & 1)))) g[i] = 2;
    }
    ln(qb([34, 50], [42, 36], [58, 30]), 1, 3);
    el(32, 57, 1.8, 1.8, 1, 0);
    [[60, 36], [116, 66], [46, 100], [92, 40]].forEach(([x, y], i) => spark(x, y, 7 * Math.max(0, Math.sin(TAU * t * 2 + i * 1.7) - 0.25)));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 0 ? 0 : g[i] === 1 ? 0xff1a1010 : 0xfffbffff;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chrysocolla_teal_ore_mono;
},
function(){
const gusli_winged_psaltery_mono = (() => {
  // 翼のような木枠に弦が張られたロシアのグースリ　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), idx = new Int32Array(N), val = new Uint8Array(N);
  let g = new Uint8Array(N), n = 0; // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const ink = (v, x, y) => (v >= 0.96 ? 2 : v <= 0.04 ? 1 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 1画素を予約する。line が -1 のときは描画済みの面の上だけ
  function put1(x, y, tone, line) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (msk[i] || (line < 0 && !g[i])) return;
    const v = typeof tone === "function" ? tone(x, y) : tone;
    if (v === null) return;
    msk[i] = 1; idx[n] = i; val[n] = ink(v, x, y); n++;
  }
  // 予約した画素を書き込み、外側に黒い輪郭を付ける
  function commit(line) {
    if (line > 0) {
      const R = Math.ceil(line);
      for (let k = 0; k < n; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
          if (a * a + b * b > line * line + 0.3) continue;
          const X = x + a, Y = y + b;
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    n = 0;
  }
  function el(cx, cy, rx, ry, tone, line = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      if (u * u + v * v <= 1.02) put1(x, y, tone, line);
    }
    commit(line);
  }
  function fillPoly(p, tone, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put1(x, y, tone, line);
    }
  }
  function pg(p, tone, line = 2) { fillPoly(p, tone, line); commit(line); }
  function rc(x, y, w, h, tone, line = 0) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put1(Math.round(x) + i, Math.round(y) + j, tone, line);
    commit(line);
  }
  function capFill(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w + 0.2) put1(x, y, tone, line);
      }
  }
  function cp(x0, y0, x1, y1, r0, r1, tone, line = 2) { capFill(x0, y0, x1, y1, r0, r1, tone, line); commit(line); }
  // 太さ w の折れ線。edge は黒ふち
  function ln(p, tone, w = 1, edge = 0) {
    for (let i = 1; i < p.length; i++) capFill(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w / 2, w / 2, tone, edge);
    commit(edge);
  }
  // 先へ行くほど太さが変わる管。tone(長さ位置0..1, 横位置-1..1)
  const ts = new Float32Array(N), tl = new Float32Array(N), tr = new Uint8Array(N);
  function tube(p, r0, r1, tone, rim = 1.6) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const total = len[len.length - 1] || 1;
    tr.fill(0);
    let first = true, xa = S, ya = S, xb = 0, yb = 0;
    for (let i = 1; i < p.length; i++) {
      const ax = p[i - 1][0], ay = p[i - 1][1], bx = p[i][0], by = p[i][1], d = len[i] - len[i - 1];
      const steps = Math.max(1, Math.ceil(d / 1.7));
      const tx = (bx - ax) / (d || 1), ty = (by - ay) / (d || 1);
      for (let k = first ? 0 : 1; k <= steps; k++) {
        const x = ax + (bx - ax) * k / steps, y = ay + (by - ay) * k / steps;
        const s = (len[i - 1] + d * k / steps) / total, r = r0 + (r1 - r0) * s, rr = r * r, in2 = (r - rim) * (r - rim);
        const x0 = Math.max(1, Math.ceil(x - r)), x1 = Math.min(S - 2, Math.floor(x + r));
        const y0 = Math.max(1, Math.ceil(y - r)), y1 = Math.min(S - 2, Math.floor(y + r));
        xa = Math.min(xa, x0); ya = Math.min(ya, y0); xb = Math.max(xb, x1); yb = Math.max(yb, y1);
        for (let Y = y0; Y <= y1; Y++) for (let X = x0; X <= x1; X++) {
          const u = X - x, v = Y - y, q = u * u + v * v;
          if (q > rr || (!first && u * tx + v * ty < -1.3)) continue;
          const j = Y * S + X;
          tr[j] = q > in2 ? 1 : 2; ts[j] = s; tl[j] = (v * tx - u * ty) / r;
        }
        first = false;
      }
    }
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const j = y * S + x;
      if (tr[j]) g[j] = tr[j] === 1 ? 1 : ink(tone(ts[j], tl[j], x, y), x, y);
    }
  }
  const G = (x0, y0, v0, x1, y1, v1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => v0 + (v1 - v0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  };
  // 左上から光が当たる球の陰影
  const B = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z + 0.25) / 1.15);
  };
  const rot = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  };
  const qb = (a, b, c, m = 16) => Array.from({ length: m + 1 }, (_, i) => {
    const t = i / m, u = 1 - t;
    return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
  });
  // きらめき（黒ふち付きの白い十字）
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let k = -r - 1; k <= r + 1; k++) {
      const w = Math.abs(k) < r * 0.4 ? 2 : 1;
      for (let j = -w; j <= w; j++) { px(x + k, y + j, 1); px(x + j, y + k, 1); }
    }
    for (let k = -r; k <= r; k++) { px(x + k, y, 2); px(x, y + k, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) px(x + a, y + b, 2);
  }
  // 静止部分は一度だけ描いて使い回す
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const l = g; g = prev;
    return l;
  }
  function stamp(l, dx = 0, dy = 0) {
    if (!dx && !dy) { for (let i = 0; i < N; i++) if (l[i]) g[i] = l[i]; return; }
    for (let i = 0; i < N; i++) if (l[i]) px((i % S) + dx, ((i / S) | 0) + dy, l[i]);
  }

  const body = [[137, 13], [145, 20], [143, 46], [136, 70], [118, 80], [104, 98], [82, 108], [72, 126], [48, 134], [36, 143], [20, 137], [12, 122], [13, 108], [34, 90], [58, 66], [88, 42], [114, 22]];
  const strings = Array.from({ length: 7 }, (_, i) => [[32 + i * 7, 101 + i * 5.4], [113 + i * 4.6, 29 + i * 6.6]]);
  const base = layer(() => {
    pg(body.map(p => [p[0] - 2, p[1] + 3]), 0.2, 2);
    pg(body, (x, y) => {
      const along = (x - 12) * 0.77 - (y - 122) * 0.64, across = (x - 12) * 0.64 + (y - 122) * 0.77;
      if (Math.sin(across * 0.8 + Math.sin(along * 0.05) * 2.4) > 0.72) return 0.1;
      return clamp(0.68 - across / 130);
    }, 2);
    const inner = body.map(p => [78 + (p[0] - 78) * 0.89, 76 + (p[1] - 76) * 0.89]);
    ln(inner.concat([inner[0]]), 0, 2);
    ln(inner.concat([inner[0]]).map(p => [p[0] - 1.6, p[1] - 1.6]), 1, 1);
    // 翼の羽根彫り
    for (let i = 0; i < 4; i++) ln(qb([141, 24 + i * 12], [136, 36 + i * 12], [124 - i, 38 + i * 13]), 0, 1.6, -1);
    // 響き穴
    el(100, 80, 13, 13, 1, 1.6);
    el(100, 80, 9.6, 9.6, 0, 0);
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6;
      el(100 + Math.cos(a) * 5, 80 + Math.sin(a) * 5, 2.2, 2.2, 0.55, 0);
    }
    el(100, 80, 1.8, 1.8, 1, 0);
    // 駒と緒止め
    ln([[28, 95], [78, 135]], 0, 7);
    ln([[28, 94], [78, 134]], 0.8, 2.6);
    ln([[108, 24], [145, 72]], 0, 7);
    ln([[109, 24], [142, 67]], 0.9, 2.6);
    for (const [a, b] of strings) { ln([[a[0] + 1, a[1] + 1], [b[0] + 1, b[1] + 1]], 0, 2.6); ln([a, b], 0.92, 1); }
    for (const [a, b] of strings) {
      el(a[0], a[1], 2.2, 2.2, 1, 1.4);
      el(b[0], b[1], 2.6, 2.6, B(b[0] - 1, b[1] - 1, 3, 3, 0.3, 1.2), 1.4);
    }
    el(137, 22, 4, 4, B(135, 20, 5, 5, 0.2, 1.1), 1.6);
    el(27, 129, 4, 4, B(25, 127, 5, 5, 0.2, 1.1), 1.6);
  });
  function scene(f, t) {
    stamp(base);
    strings.forEach(([a, b], i) => {
      const age = f - 4 - i * 4;
      if (age < 0 || age > 13) return;
      const amp = 2.4 * (1 - age / 14) * (age % 2 ? -1 : 1);
      const mx = (a[0] + b[0]) / 2 + amp * 0.7, my = (a[1] + b[1]) / 2 + amp * 0.75;
      const line = qb(a, [mx * 2 - (a[0] + b[0]) / 2, my * 2 - (a[1] + b[1]) / 2], b, 20);
      ln(line, 1, 1.8, 1.2);
      const q = line[Math.min(20, Math.round(age * 1.5))];
      spark(q[0], q[1], 6 * (1 - age / 15));
    });
    const h = (t * 2) % 1;
    spark(26, 40, 6 * Math.max(0, Math.sin(Math.PI * h) * (f < 24 ? 1 : 0)));
    spark(50, 24, 4.5 * Math.max(0, Math.sin(TAU * t + 2)));
    spark(128, 120, 5 * Math.max(0, Math.sin(TAU * t + 4)));
    const ny = 118 - ((t + 0.3) % 1) * 24;
    el(116, ny + 14, 4, 3, 1, 2);
    ln([[119, ny + 13], [119, ny], [125, ny + 4]], 0, 4);
    ln([[119, ny + 13], [119, ny], [125, ny + 4]], 1, 1.4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 0 ? 0 : g[i] === 1 ? 0xff1a1010 : 0xfffbffff;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gusli_winged_psaltery_mono;
},
function(){
const mon_umbrella_jelly_wisp_mono = (() => {
  // 透き通るレース傘を広げて浮かぶ雨粒の精霊　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  const IDX = new Int32Array(N), VAL = new Uint8Array(N);
  let cnt = 0;
  function commit(line) {
    if (line > 0) {
      const r = disc(line), n = r.length, off = new Int32Array(n);
      for (let k = 0; k < n; k++) off[k] = r[k][1] * S + r[k][0];
      for (let j = 0; j < cnt; j++) {
        const i = IDX[j], L = msk[i - 1], R = msk[i + 1], U = msk[i - S], D = msk[i + S];
        if (L && R && U && D) continue;
        const x = i % S, y = (i / S) | 0;
        if (x > 4 && y > 4 && x < S - 5 && y < S - 5) {
          for (let k = 0; k < n; k++) if (!msk[i + off[k]]) g[i + off[k]] = 1;
        } else {
          for (let k = 0; k < n; k++) {
            const X = x + r[k][0], Y = y + r[k][1];
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let j = 0; j < cnt; j++) { const i = IDX[j]; g[i] = VAL[j]; msk[i] = 0; }
    cnt = 0;
  }
  const put = (i, c) => { IDX[cnt] = i; VAL[cnt++] = c; msk[i] = 1; };
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c !== null) put(i, c);
      }
    }
    commit(lw);
  }
  function tint(t, x, y, l, u, v) {
    if (typeof t === "function") t = t(x, y, l, u, v);
    return t === null ? null : ink(t, x, y);
  }
  // 明るさ指定: lit は陰影つき階調
  const lit = (lo, hi) => (x, y, l) => lo + (hi - lo) * l;
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), u, v);
    }, line);
  }
  const XS = new Float64Array(64);
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const n = p.length, ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    const iw = 1 / (c - a || 1), ih = 1 / (d - b || 1), fnc = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.013;
      let m = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const P = p[i], Q = p[j];
        if ((P[1] > sy) !== (Q[1] > sy)) {
          const X = (Q[0] - P[0]) * (sy - P[1]) / (Q[1] - P[1]) + P[0];
          let k = m++;
          while (k > 0 && XS[k - 1] > X) { XS[k] = XS[k - 1]; k--; }
          XS[k] = X;
        }
      }
      for (let k = 0; k + 1 < m; k += 2) {
        const xb = Math.min(S - 3, Math.ceil(XS[k + 1]) - 1);
        for (let x = Math.max(2, Math.ceil(XS[k])); x <= xb; x++) {
          let t = tone;
          if (fnc) {
            const u = (x - a) * iw, v = (y - b) * ih, l = 1 - u * 0.45 - v * 0.55;
            t = tone(x, y, l < 0 ? 0 : l > 1 ? 1 : l, u, v);
          }
          if (t !== null) put(y * S + x, ink(t, x, y));
        }
      }
    }
    commit(line === undefined ? 2 : line);
  }
  // 太さが変わる丸棒（u=長さ方向, v=断面 -1..1）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return null;
      const s = (ex * ay - ey * ax >= 0 ? 1 : -1) * Math.sqrt(ex * ex + ey * ey) / (w || 1);
      return tint(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2), t, s);
    }, line);
  }
  // 折れ線（w:太さ, edge:黒ふち）
  function path(p, w, col, edge) {
    const h = w / 2 + 0.01;
    for (let k = 1; k < p.length; k++) {
      const [x0, y0] = p[k - 1], [x1, y1] = p[k];
      const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x1) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x1) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y1) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y1) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) put(i, ink(col, x, y));
      }
    }
    commit(edge || 0);
  }
  const seg = (x0, y0, x1, y1, w, col, edge) => path([[x0, y0], [x1, y1]], w, col, edge);
  const rect = (x, y, w, h, tone, line) => poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line || 0);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 20); i++) {
      const a = a0 + (a1 - a0) * i / (n || 20);
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const rot = (p, cx, cy, a, dx, dy) => p.map(q => {
    const x = q[0] - cx, y = q[1] - cy, c = Math.cos(a), s = Math.sin(a);
    return [cx + x * c - y * s + (dx || 0), cy + x * s + y * c + (dy || 0)];
  });
  // 一度だけ描いて使い回す静止レイヤー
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
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 黒ふちの白い粒（湯気・泡・しずく）
  function bead(x, y, r, e) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (e || 1.5))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  function steam(x, y, h, f, seed, amp) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f / 2 + seed * 5 + 240) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.3 - f * TAU / 24 + seed) * (amp || 3), y - k, k < h - 6 ? 1.3 : 0.6]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }

  function scene(f, ph) {
    const open = 1 + 0.07 * Math.sin(ph), by = Math.round(4 * Math.sin(ph + 1.2));
    const cx = 78, top = 20 + by, hem = 68 + by - Math.round(3 * Math.sin(ph));
    const W = 57 * open;
    // 光る触手
    [[62, -1, 0], [78, 0, 2.1], [94, 1, 4.2]].forEach(([x, side, o]) => {
      const sw = Math.sin(ph * 2 + o) * 5;
      const p = bez([x, 102 + by], [x + side * 10 - sw, 115 + by], [x + side * 4 + sw, 124 + by], [x + side * 14 + sw, 134 + by], 18);
      path(p, 2.4, "W", 1.6);
      const e = p[p.length - 1];
      bead(e[0], e[1] + 1, 3.6 + Math.sin(ph * 2 + o) * 0.8, 2);
      dot(e[0] + 1, e[1] + 2, 1);
    });
    // しずくの精霊
    const body = [];
    for (let i = 0; i <= 40; i++) {
      const a = i / 40 * TAU, s = Math.sin(a), c = Math.cos(a);
      body.push([cx + s * 25 * (c > 0 ? 1 - c * c * 0.55 : 1), 87 + by - c * (c > 0 ? 27 : 22)]);
    }
    poly(body, (x, y) => {
      const dx = (x - 71) / 30, dy = (y - 80 - by) / 32;
      return 1.28 - Math.hypot(dx, dy) * 0.62;
    }, 2);
    path(arc(cx, 87 + by, 21, 18, 2.0, 2.9, 8), 2, "W");
    const blink = f > 30 && f < 34;
    for (const x of [69, 87]) {
      if (blink) path([[x - 3, 89 + by], [x, 91 + by], [x + 3, 89 + by]], 2, "K");
      else { ell(x, 88 + by, 3, 4.4, "K", 0); rect(x - 1, 85 + by, 2, 2, "W"); }
    }
    path([[75, 96 + by], [78, 98 + by], [81, 96 + by]], 1.6, "K");
    for (let k = 0; k < 3; k++) { seg(59 + k * 3, 97 + by, 61 + k * 3, 94 + by, 1, "K"); seg(91 + k * 3, 97 + by, 93 + k * 3, 94 + by, 1, "K"); }
    // レース傘
    const dome = bez([cx - W, hem], [cx - W + 2, top + 8], [cx - 24, top], [cx, top], 18)
      .concat(bez([cx, top], [cx + 24, top], [cx + W - 2, top + 8], [cx + W, hem], 18));
    for (let k = 5; k >= 0; k--) {
      const x0 = cx - W + k * W / 3, x1 = x0 + W / 3;
      dome.push(...bez([x1, hem], [x1 - 3, hem - 8], [x0 + 3, hem - 8], [x0, hem], 8));
    }
    poly(dome, (x, y, l, u) => {
      const t = (x - cx) / (W * Math.max(0.15, Math.sqrt(clamp((y - top) / (hem - top)))));
      const panel = Math.floor((t + 1) * 3);
      return (panel % 2 ? 0.7 : 1.05) - clamp((u - 0.62) * 1.5) * 0.55 - (y > hem - 9 ? 0.15 : 0);
    }, 2.3);
    for (const k of [-2 / 3, -1 / 3, 0, 1 / 3, 2 / 3])
      path(bez([cx, top + 2], [cx + k * W * 0.6, top + 6], [cx + k * W, top + 24], [cx + k * W, hem - 4], 16), 1.4, "K");
    path(bez([cx - W + 7, hem - 14], [cx - W + 12, top + 16], [cx - 30, top + 7], [cx - 14, top + 5], 14), 2.4, "W");
    // フリルレース
    for (let k = 0; k < 13; k++) {
      const x = cx - W + 4 + k * (2 * W - 8) / 12, y = hem - 9 + Math.sin(ph * 2 + k) * 0.8;
      ell(x, y, 4.6, 4.2, "W", 1);
      rect(Math.round(x) - 1, Math.round(y) - 1, 2, 2, "K");
    }
    ell(cx, top - 3, 4.5, 4.5, lit(0.3, 1.2), 2);
    // 雨粒
    [[22, 82, 0], [134, 86, 17], [30, 108, 31], [126, 114, 8]].forEach(([x, y, o]) => {
      const t = (f + o) % 48;
      if (t < 30) {
        const yy = y + t * 0.6;
        poly([[x, yy - 6], [x + 3.4, yy], [x, yy + 3], [x - 3.4, yy]], lit(0.55, 1.2), 1.6);
      }
    });
    twinkle(f, 6, 124, 26, 6);
    twinkle(f, 28, 24, 44, 5);
  }

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (frames[f]) out.set(frames[f]);
    else {
      g.fill(0);
      scene(f, f * TAU / 48);
      for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
      frames[f] = out.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_umbrella_jelly_wisp_mono;
},
function(){
const tea_cozy_knitted_dome_mono = (() => {
  // ティーポットをすっぽり温める花柄ニット覆い　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  const IDX = new Int32Array(N), VAL = new Uint8Array(N);
  let cnt = 0;
  function commit(line) {
    if (line > 0) {
      const r = disc(line), n = r.length, off = new Int32Array(n);
      for (let k = 0; k < n; k++) off[k] = r[k][1] * S + r[k][0];
      for (let j = 0; j < cnt; j++) {
        const i = IDX[j], L = msk[i - 1], R = msk[i + 1], U = msk[i - S], D = msk[i + S];
        if (L && R && U && D) continue;
        const x = i % S, y = (i / S) | 0;
        if (x > 4 && y > 4 && x < S - 5 && y < S - 5) {
          for (let k = 0; k < n; k++) if (!msk[i + off[k]]) g[i + off[k]] = 1;
        } else {
          for (let k = 0; k < n; k++) {
            const X = x + r[k][0], Y = y + r[k][1];
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let j = 0; j < cnt; j++) { const i = IDX[j]; g[i] = VAL[j]; msk[i] = 0; }
    cnt = 0;
  }
  const put = (i, c) => { IDX[cnt] = i; VAL[cnt++] = c; msk[i] = 1; };
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c !== null) put(i, c);
      }
    }
    commit(lw);
  }
  function tint(t, x, y, l, u, v) {
    if (typeof t === "function") t = t(x, y, l, u, v);
    return t === null ? null : ink(t, x, y);
  }
  // 明るさ指定: lit は陰影つき階調
  const lit = (lo, hi) => (x, y, l) => lo + (hi - lo) * l;
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), u, v);
    }, line);
  }
  const XS = new Float64Array(64);
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const n = p.length, ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    const iw = 1 / (c - a || 1), ih = 1 / (d - b || 1), fnc = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.013;
      let m = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const P = p[i], Q = p[j];
        if ((P[1] > sy) !== (Q[1] > sy)) {
          const X = (Q[0] - P[0]) * (sy - P[1]) / (Q[1] - P[1]) + P[0];
          let k = m++;
          while (k > 0 && XS[k - 1] > X) { XS[k] = XS[k - 1]; k--; }
          XS[k] = X;
        }
      }
      for (let k = 0; k + 1 < m; k += 2) {
        const xb = Math.min(S - 3, Math.ceil(XS[k + 1]) - 1);
        for (let x = Math.max(2, Math.ceil(XS[k])); x <= xb; x++) {
          let t = tone;
          if (fnc) {
            const u = (x - a) * iw, v = (y - b) * ih, l = 1 - u * 0.45 - v * 0.55;
            t = tone(x, y, l < 0 ? 0 : l > 1 ? 1 : l, u, v);
          }
          if (t !== null) put(y * S + x, ink(t, x, y));
        }
      }
    }
    commit(line === undefined ? 2 : line);
  }
  // 太さが変わる丸棒（u=長さ方向, v=断面 -1..1）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return null;
      const s = (ex * ay - ey * ax >= 0 ? 1 : -1) * Math.sqrt(ex * ex + ey * ey) / (w || 1);
      return tint(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2), t, s);
    }, line);
  }
  // 折れ線（w:太さ, edge:黒ふち）
  function path(p, w, col, edge) {
    const h = w / 2 + 0.01;
    for (let k = 1; k < p.length; k++) {
      const [x0, y0] = p[k - 1], [x1, y1] = p[k];
      const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x1) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x1) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y1) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y1) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) put(i, ink(col, x, y));
      }
    }
    commit(edge || 0);
  }
  const seg = (x0, y0, x1, y1, w, col, edge) => path([[x0, y0], [x1, y1]], w, col, edge);
  const rect = (x, y, w, h, tone, line) => poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line || 0);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 20); i++) {
      const a = a0 + (a1 - a0) * i / (n || 20);
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const rot = (p, cx, cy, a, dx, dy) => p.map(q => {
    const x = q[0] - cx, y = q[1] - cy, c = Math.cos(a), s = Math.sin(a);
    return [cx + x * c - y * s + (dx || 0), cy + x * s + y * c + (dy || 0)];
  });
  // 一度だけ描いて使い回す静止レイヤー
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
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 黒ふちの白い粒（湯気・泡・しずく）
  function bead(x, y, r, e) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (e || 1.5))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  function steam(x, y, h, f, seed, amp) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f / 2 + seed * 5 + 240) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.3 - f * TAU / 24 + seed) * (amp || 3), y - k, k < h - 6 ? 1.3 : 0.6]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }

  function flower(x, y, r) {
    for (let k = 0; k < 5; k++) {
      const a = k * TAU / 5 - Math.PI / 2;
      ell(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.82, r * 0.82, "W", 1.3);
    }
    ell(x, y, r * 0.62, r * 0.62, lit(0, 0.55), 1);
  }
  function scene(f, ph) {
    bake("pot", () => {
      // 注ぎ口と陶器の胴
      poly(bez([44, 126], [27, 122], [28, 98], [16, 92], 12).concat([[22, 85]], bez([24, 87], [36, 92], [30, 110], [50, 108], 12)), lit(0.6, 1.25), 2.2);
      ell(19.5, 89, 5.6, 3.2, "K", 1, 0.55);
      path(arc(129, 112, 13, 17, -1.35, 1.35, 16), 8, "W", 2);
      path(arc(129, 112, 13, 17, 0.1, 1.2, 8), 2, 0.45);
      poly([[34, 112], [128, 112], [124, 128], [112, 138], [50, 138], [38, 128]], (x, y, l, u) => 1.2 - clamp((u - 0.45) * 1.7) * 0.75, 2.3);
      path([[46, 130], [60, 133], [100, 133], [116, 130]], 2, "K");
      seg(45, 122, 50, 128, 2.4, "W");
    });
    // ニット本体
    const dome = bez([28, 112], [28, 58], [50, 36], [80, 36], 18).concat(bez([80, 36], [110, 36], [132, 58], [132, 112], 18));
    poly(dome, (x, y) => {
      const dx = (x - 80) / 52, col = Math.floor((Math.asin(Math.max(-1, Math.min(1, dx))) * 34 + 80) / 6);
      const cxl = ((Math.asin(Math.max(-1, Math.min(1, dx))) * 34 + 80) % 6 + 6) % 6;
      const row = (y + Math.abs(cxl - 3) * 1.1 + col * 0) % 6;
      const l = 1 - clamp((dx + 0.35) * 0.9) - clamp((y - 80) / 90) * 0.3;
      if (cxl < 0.9) return "K";
      if (row < 2.6) return 0.12 + l * 0.75;
      return 0.02 + l * 0.14;
    }, 2.5);
    path(bez([37, 96], [38, 66], [54, 48], [68, 44], 14), 2, "W");
    flower(56, 66, 6.2);
    flower(102, 63, 6);
    flower(80, 86, 7);
    flower(43, 93, 5.2);
    flower(117, 92, 5.2);
    for (const [x, y] of [[80, 56], [62, 92], [100, 88], [69, 50], [112, 74]]) { bead(x, y, 1.4, 1); }
    // リブ編みの縁
    poly([[26, 103], [80, 107], [134, 103], [134, 117], [80, 122], [26, 117]], (x, y) => {
      const k = (x + 1) % 7, sh = clamp((x - 70) / 90);
      return k < 2 ? "K" : (k < 4 ? 0.85 : 0.45) - sh * 0.45;
    }, 2.3);
    path([[28, 104], [80, 108], [132, 104]], 1.4, "W");
    // ポンポン
    const wx = Math.sin(ph * 2) * 3, wy = Math.abs(Math.cos(ph * 2)) * 1.5;
    const pp = [];
    for (let i = 0; i < 44; i++) {
      const a = i / 44 * TAU, r = (i % 2 ? 15.5 : 12.8) + hash(i, 3) * 1.6;
      pp.push([80 + wx + Math.cos(a) * r, 25 + wy + Math.sin(a) * r * 0.92]);
    }
    poly(pp, (x, y) => {
      const l = 1.25 - Math.hypot(x - 74 - wx, y - 19 - wy) / 30;
      return hash(x - Math.round(wx), y - Math.round(wy)) > 0.86 ? l - 0.55 : l + 0.12;
    }, 2);
    for (let i = 0; i < 9; i++) {
      const a = 0.2 + i * 0.3, x = 80 + wx + Math.cos(a) * 9, y = 25 + wy + Math.sin(a) * 8;
      seg(x, y, x + Math.cos(a) * 3, y + Math.sin(a) * 3, 1, "K");
    }
    steam(18, 76, 36, f, 0, 3.5);
    steam(27, 62, 24, f, 2, 3);
    twinkle(f, 20, 122, 45, 5);
  }

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (frames[f]) out.set(frames[f]);
    else {
      g.fill(0);
      scene(f, f * TAU / 48);
      for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
      frames[f] = out.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tea_cozy_knitted_dome_mono;
},
function(){
const fx_cherry_blade_flurry_mono = (() => {
  // 桃色の剣閃と花弁が連なって走る桜斬り軌跡　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  const IDX = new Int32Array(N), VAL = new Uint8Array(N);
  let cnt = 0;
  function commit(line) {
    if (line > 0) {
      const r = disc(line), n = r.length, off = new Int32Array(n);
      for (let k = 0; k < n; k++) off[k] = r[k][1] * S + r[k][0];
      for (let j = 0; j < cnt; j++) {
        const i = IDX[j], L = msk[i - 1], R = msk[i + 1], U = msk[i - S], D = msk[i + S];
        if (L && R && U && D) continue;
        const x = i % S, y = (i / S) | 0;
        if (x > 4 && y > 4 && x < S - 5 && y < S - 5) {
          for (let k = 0; k < n; k++) if (!msk[i + off[k]]) g[i + off[k]] = 1;
        } else {
          for (let k = 0; k < n; k++) {
            const X = x + r[k][0], Y = y + r[k][1];
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let j = 0; j < cnt; j++) { const i = IDX[j]; g[i] = VAL[j]; msk[i] = 0; }
    cnt = 0;
  }
  const put = (i, c) => { IDX[cnt] = i; VAL[cnt++] = c; msk[i] = 1; };
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c !== null) put(i, c);
      }
    }
    commit(lw);
  }
  function tint(t, x, y, l, u, v) {
    if (typeof t === "function") t = t(x, y, l, u, v);
    return t === null ? null : ink(t, x, y);
  }
  // 明るさ指定: lit は陰影つき階調
  const lit = (lo, hi) => (x, y, l) => lo + (hi - lo) * l;
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), u, v);
    }, line);
  }
  const XS = new Float64Array(64);
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const n = p.length, ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    const iw = 1 / (c - a || 1), ih = 1 / (d - b || 1), fnc = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.013;
      let m = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const P = p[i], Q = p[j];
        if ((P[1] > sy) !== (Q[1] > sy)) {
          const X = (Q[0] - P[0]) * (sy - P[1]) / (Q[1] - P[1]) + P[0];
          let k = m++;
          while (k > 0 && XS[k - 1] > X) { XS[k] = XS[k - 1]; k--; }
          XS[k] = X;
        }
      }
      for (let k = 0; k + 1 < m; k += 2) {
        const xb = Math.min(S - 3, Math.ceil(XS[k + 1]) - 1);
        for (let x = Math.max(2, Math.ceil(XS[k])); x <= xb; x++) {
          let t = tone;
          if (fnc) {
            const u = (x - a) * iw, v = (y - b) * ih, l = 1 - u * 0.45 - v * 0.55;
            t = tone(x, y, l < 0 ? 0 : l > 1 ? 1 : l, u, v);
          }
          if (t !== null) put(y * S + x, ink(t, x, y));
        }
      }
    }
    commit(line === undefined ? 2 : line);
  }
  // 太さが変わる丸棒（u=長さ方向, v=断面 -1..1）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return null;
      const s = (ex * ay - ey * ax >= 0 ? 1 : -1) * Math.sqrt(ex * ex + ey * ey) / (w || 1);
      return tint(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2), t, s);
    }, line);
  }
  // 折れ線（w:太さ, edge:黒ふち）
  function path(p, w, col, edge) {
    const h = w / 2 + 0.01;
    for (let k = 1; k < p.length; k++) {
      const [x0, y0] = p[k - 1], [x1, y1] = p[k];
      const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x1) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x1) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y1) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y1) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) put(i, ink(col, x, y));
      }
    }
    commit(edge || 0);
  }
  const seg = (x0, y0, x1, y1, w, col, edge) => path([[x0, y0], [x1, y1]], w, col, edge);
  const rect = (x, y, w, h, tone, line) => poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line || 0);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 20); i++) {
      const a = a0 + (a1 - a0) * i / (n || 20);
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const rot = (p, cx, cy, a, dx, dy) => p.map(q => {
    const x = q[0] - cx, y = q[1] - cy, c = Math.cos(a), s = Math.sin(a);
    return [cx + x * c - y * s + (dx || 0), cy + x * s + y * c + (dy || 0)];
  });
  // 一度だけ描いて使い回す静止レイヤー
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
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 黒ふちの白い粒（湯気・泡・しずく）
  function bead(x, y, r, e) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (e || 1.5))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  function steam(x, y, h, f, seed, amp) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f / 2 + seed * 5 + 240) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.3 - f * TAU / 24 + seed) * (amp || 3), y - k, k < h - 6 ? 1.3 : 0.6]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }

  function petal(x, y, r, a, shade) {
    const c = Math.cos(a), s = Math.sin(a);
    const P = [[-1, 0], [-0.55, -0.55], [0.15, -0.72], [0.82, -0.5], [1, -0.2], [0.62, 0], [1, 0.2], [0.82, 0.5], [0.15, 0.72], [-0.55, 0.55]]
      .map(q => [x + (q[0] * c - q[1] * s) * r, y + (q[0] * s + q[1] * c) * r]);
    poly(P, (X, Y) => (shade ? 0.6 : 1.15) - Math.max(0, 1 - Math.hypot(X - (x - c * r), Y - (y - s * r)) / (r * 1.3)) * 0.8, 1.6);
    seg(x - c * r * 0.7, y - s * r * 0.7, x, y, 1, "K");
  }
  // 三日月形の斬撃（tail..head の区間）
  function blade(P0, P1, P2, P3, wid, tail, head, flash) {
    if (head - tail < 0.03) return;
    const up = [], dn = [], mid = [];
    for (let i = 0; i <= 28; i++) {
      const k = i / 28, t = tail + (head - tail) * k, s = 1 - t;
      const x = s * s * s * P0[0] + 3 * s * s * t * P1[0] + 3 * s * t * t * P2[0] + t * t * t * P3[0];
      const y = s * s * s * P0[1] + 3 * s * s * t * P1[1] + 3 * s * t * t * P2[1] + t * t * t * P3[1];
      const dx = 3 * s * s * (P1[0] - P0[0]) + 6 * s * t * (P2[0] - P1[0]) + 3 * t * t * (P3[0] - P2[0]);
      const dy = 3 * s * s * (P1[1] - P0[1]) + 6 * s * t * (P2[1] - P1[1]) + 3 * t * t * (P3[1] - P2[1]);
      const d = Math.hypot(dx, dy) || 1, nx = dy / d, ny = -dx / d;
      const w = wid * Math.pow(Math.sin(Math.PI * Math.pow(k, 1.45) * 0.96 + 0.02), 0.85);
      up.push([x + nx * w, y + ny * w]); dn.push([x - nx * w * 0.55, y - ny * w * 0.55]);
      mid.push([x, y]);
    }
    poly(up.concat(dn.slice().reverse()), "W", 2.4);
    path(dn.slice(3, 27), 3.2, 0.5);
    path(mid.slice(2, 25), 1.2, "K");
    path(up.slice(4, 27).map((q, i) => [(q[0] + mid[i + 4][0]) / 2, (q[1] + mid[i + 4][1]) / 2]), 1, 0.75);
    if (flash) spark(mid[27][0], mid[27][1], flash);
  }
  function scene(f, ph) {
    const t = (f + 20) % 48;
    const ease = v => 1 - Math.pow(1 - clamp(v), 3);
    const blades = [
      [[14, 40], [66, 6], [138, 40], [134, 126], 11, 0],
      [[16, 66], [58, 38], [112, 64], [106, 138], 8.5, 3],
      [[34, 20], [88, 4], [146, 30], [146, 86], 5.5, 6]
    ];
    for (const [a, b, c, d, w, lag] of blades) {
      const head = ease((t - lag) / 11), tail = Math.pow(clamp((t - 30 - lag) / 12), 1.4);
      const flash = t - lag > 1 && t - lag < 16 ? 9 * Math.sin((t - lag - 1) / 15 * Math.PI) : 0;
      blade(a, b, c, d, w, tail, head, flash);
    }
    for (let i = 0; i < 15; i++) {
      const u = ((f / 48) + i * 0.618) % 1;
      const bx = 20 + hash(i, 1) * 92, by = 30 + bx * 0.55 + hash(i, 2) * 50 - 14;
      const x = bx + u * 22 - 8 + Math.sin(u * TAU + i) * 4, y = by + u * 20 - 8;
      const r = (4.4 + hash(i, 5) * 3.6) * Math.min(1, Math.sin(u * Math.PI) * 2.2);
      if (r > 2) petal(x, Math.min(138, y), r, u * TAU * (i % 2 ? 1 : -1) + i, i % 4 === 0);
    }
    petal(26, 112 + Math.sin(ph) * 4, 9, 0.7 + Math.sin(ph) * 0.4, false);
    petal(54, 130 - Math.sin(ph) * 3, 7, -2.4 + Math.cos(ph) * 0.5, true);
    twinkle(f, 36, 40, 92, 7);
    twinkle(f, 14, 70, 122, 5);
  }

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (frames[f]) out.set(frames[f]);
    else {
      g.fill(0);
      scene(f, f * TAU / 48);
      for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
      frames[f] = out.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_cherry_blade_flurry_mono;
},
function(){
const octopus_beak_mouth_mono = (() => {
  // 吸盤に囲まれたタコのくちばし　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  const IDX = new Int32Array(N), VAL = new Uint8Array(N);
  let cnt = 0;
  function commit(line) {
    if (line > 0) {
      const r = disc(line), n = r.length, off = new Int32Array(n);
      for (let k = 0; k < n; k++) off[k] = r[k][1] * S + r[k][0];
      for (let j = 0; j < cnt; j++) {
        const i = IDX[j], L = msk[i - 1], R = msk[i + 1], U = msk[i - S], D = msk[i + S];
        if (L && R && U && D) continue;
        const x = i % S, y = (i / S) | 0;
        if (x > 4 && y > 4 && x < S - 5 && y < S - 5) {
          for (let k = 0; k < n; k++) if (!msk[i + off[k]]) g[i + off[k]] = 1;
        } else {
          for (let k = 0; k < n; k++) {
            const X = x + r[k][0], Y = y + r[k][1];
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let j = 0; j < cnt; j++) { const i = IDX[j]; g[i] = VAL[j]; msk[i] = 0; }
    cnt = 0;
  }
  const put = (i, c) => { IDX[cnt] = i; VAL[cnt++] = c; msk[i] = 1; };
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c !== null) put(i, c);
      }
    }
    commit(lw);
  }
  function tint(t, x, y, l, u, v) {
    if (typeof t === "function") t = t(x, y, l, u, v);
    return t === null ? null : ink(t, x, y);
  }
  // 明るさ指定: lit は陰影つき階調
  const lit = (lo, hi) => (x, y, l) => lo + (hi - lo) * l;
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), u, v);
    }, line);
  }
  const XS = new Float64Array(64);
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const n = p.length, ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    const iw = 1 / (c - a || 1), ih = 1 / (d - b || 1), fnc = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.013;
      let m = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const P = p[i], Q = p[j];
        if ((P[1] > sy) !== (Q[1] > sy)) {
          const X = (Q[0] - P[0]) * (sy - P[1]) / (Q[1] - P[1]) + P[0];
          let k = m++;
          while (k > 0 && XS[k - 1] > X) { XS[k] = XS[k - 1]; k--; }
          XS[k] = X;
        }
      }
      for (let k = 0; k + 1 < m; k += 2) {
        const xb = Math.min(S - 3, Math.ceil(XS[k + 1]) - 1);
        for (let x = Math.max(2, Math.ceil(XS[k])); x <= xb; x++) {
          let t = tone;
          if (fnc) {
            const u = (x - a) * iw, v = (y - b) * ih, l = 1 - u * 0.45 - v * 0.55;
            t = tone(x, y, l < 0 ? 0 : l > 1 ? 1 : l, u, v);
          }
          if (t !== null) put(y * S + x, ink(t, x, y));
        }
      }
    }
    commit(line === undefined ? 2 : line);
  }
  // 太さが変わる丸棒（u=長さ方向, v=断面 -1..1）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return null;
      const s = (ex * ay - ey * ax >= 0 ? 1 : -1) * Math.sqrt(ex * ex + ey * ey) / (w || 1);
      return tint(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2), t, s);
    }, line);
  }
  // 折れ線（w:太さ, edge:黒ふち）
  function path(p, w, col, edge) {
    const h = w / 2 + 0.01;
    for (let k = 1; k < p.length; k++) {
      const [x0, y0] = p[k - 1], [x1, y1] = p[k];
      const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x1) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x1) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y1) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y1) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) put(i, ink(col, x, y));
      }
    }
    commit(edge || 0);
  }
  const seg = (x0, y0, x1, y1, w, col, edge) => path([[x0, y0], [x1, y1]], w, col, edge);
  const rect = (x, y, w, h, tone, line) => poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line || 0);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 20); i++) {
      const a = a0 + (a1 - a0) * i / (n || 20);
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const rot = (p, cx, cy, a, dx, dy) => p.map(q => {
    const x = q[0] - cx, y = q[1] - cy, c = Math.cos(a), s = Math.sin(a);
    return [cx + x * c - y * s + (dx || 0), cy + x * s + y * c + (dy || 0)];
  });
  // 一度だけ描いて使い回す静止レイヤー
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
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 黒ふちの白い粒（湯気・泡・しずく）
  function bead(x, y, r, e) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (e || 1.5))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  function steam(x, y, h, f, seed, amp) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f / 2 + seed * 5 + 240) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.3 - f * TAU / 24 + seed) * (amp || 3), y - k, k < h - 6 ? 1.3 : 0.6]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }

  function scene(f, ph) {
    const cx = 78, cy = 78;
    bake("flesh", () => {
    const star = [];
    for (let i = 0; i < 80; i++) {
      const a = i / 80 * TAU, r = 56 + 9 * Math.cos(a * 8) + 1.6 * Math.sin(a * 8);
      star.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    poly(star, (x, y) => {
      const d = Math.hypot(x - cx, y - cy);
      let v = 0.92 - clamp((d - 30) / 40) * 0.2 - clamp((x + y - 156) / 110) * 0.5;
      if (d > 24 && hash(x >> 1, y >> 1) > 0.9) v -= 0.45;
      return v;
    }, 2.5);
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + TAU / 16;
      path([[cx + Math.cos(a) * 30, cy + Math.sin(a) * 30], [cx + Math.cos(a) * 49, cy + Math.sin(a) * 49]], 1.6, "K");
    }
    });
    // 吸盤の輪
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8, w = Math.sin(ph * 2 - k * TAU / 8);
      const r = 47 + w * 2.6, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r, s = 14 + w * 1.2;
      ell(x, y, s, s, lit(0.5, 1.25), 2);
      ell(x, y, s * 0.66, s * 0.66, "K", 0);
      ell(x, y, s * 0.55, s * 0.55, (X, Y, l, u, v) => 0.75 + (u + v) * 0.38, 0);
      ell(x + 0.5, y + 0.5, s * 0.22, s * 0.22, "K", 0);
      path(arc(x, y, s * 0.82, s * 0.82, 3.5, 4.7, 8), 1.6, "W");
    }
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + TAU / 16, w = Math.sin(ph * 2 - k * TAU / 8 - 0.4);
      const r = 36 + w * 1.5;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      ell(x, y, 5.6, 5.6, lit(0.55, 1.25), 1.5); ell(x, y, 2, 2, "K", 0);
    }
    // くちばし周りの肉厚な口膜
    bake("lip", () => ell(cx, cy, 29, 29, (x, y, l) => {
      const dx = x - cx, dy = y - cy, d = Math.sqrt(dx * dx + dy * dy);
      if (d > 22) return Math.sin(Math.atan2(dy, dx) * 24) > 0.55 ? "K" : 0.3 + l * 0.55;
      return d > 20 ? 0.12 : 1.2 - d * 0.018;
    }, 2.5));
    const open = Math.max(0, Math.sin(ph * 2)) * 6 + 1;
    // くちばし（中心に向けて縮めて配置）
    const K = p => p.map(q => [78 + (q[0] - 78) * 0.7, 77 + (q[1] - 75) * 0.7]);
    // 下くちばし
    poly(K([[61, 82 + open], [70, 79 + open], [78, 84 + open], [86, 79 + open], [95, 82 + open], [88, 93 + open], [80, 99 + open], [72, 94 + open]]), lit(0, 0.6), 2);
    path(K([[64, 83 + open], [70, 82 + open], [78, 87 + open], [86, 82 + open], [92, 83 + open]]), 1.4, "W");
    // 上くちばし（かぎ形）
    poly(K(bez([58, 68 - open], [66, 52 - open], [90, 52 - open], [98, 68 - open], 14)
      .concat(bez([98, 68 - open], [90, 70 - open], [84, 80 - open], [78, 90 - open], 10), bez([78, 90 - open], [72, 80 - open], [66, 70 - open], [58, 68 - open], 10))),
      (x, y, l) => (l - 0.55) * 1.1, 2.3);
    path(K(bez([64, 66 - open], [70, 58 - open], [78, 57 - open], [86, 59 - open], 10)), 2, "W");
    path(K([[78, 68 - open], [78, 84 - open]]), 1.2, 0.5);
    twinkle(f, 12, 71, 66, 4);
    twinkle(f, 30, 117, 38, 6);
  }

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (frames[f]) out.set(frames[f]);
    else {
      g.fill(0);
      scene(f, f * TAU / 48);
      for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
      frames[f] = out.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return octopus_beak_mouth_mono;
},
function(){
const orthopedic_sling_boot_mono = (() => {
  // 足首を保護する医療用歩行ブーツ　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  const IDX = new Int32Array(N), VAL = new Uint8Array(N);
  let cnt = 0;
  function commit(line) {
    if (line > 0) {
      const r = disc(line), n = r.length, off = new Int32Array(n);
      for (let k = 0; k < n; k++) off[k] = r[k][1] * S + r[k][0];
      for (let j = 0; j < cnt; j++) {
        const i = IDX[j], L = msk[i - 1], R = msk[i + 1], U = msk[i - S], D = msk[i + S];
        if (L && R && U && D) continue;
        const x = i % S, y = (i / S) | 0;
        if (x > 4 && y > 4 && x < S - 5 && y < S - 5) {
          for (let k = 0; k < n; k++) if (!msk[i + off[k]]) g[i + off[k]] = 1;
        } else {
          for (let k = 0; k < n; k++) {
            const X = x + r[k][0], Y = y + r[k][1];
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let j = 0; j < cnt; j++) { const i = IDX[j]; g[i] = VAL[j]; msk[i] = 0; }
    cnt = 0;
  }
  const put = (i, c) => { IDX[cnt] = i; VAL[cnt++] = c; msk[i] = 1; };
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c !== null) put(i, c);
      }
    }
    commit(lw);
  }
  function tint(t, x, y, l, u, v) {
    if (typeof t === "function") t = t(x, y, l, u, v);
    return t === null ? null : ink(t, x, y);
  }
  // 明るさ指定: lit は陰影つき階調
  const lit = (lo, hi) => (x, y, l) => lo + (hi - lo) * l;
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), u, v);
    }, line);
  }
  const XS = new Float64Array(64);
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const n = p.length, ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    const iw = 1 / (c - a || 1), ih = 1 / (d - b || 1), fnc = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.013;
      let m = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const P = p[i], Q = p[j];
        if ((P[1] > sy) !== (Q[1] > sy)) {
          const X = (Q[0] - P[0]) * (sy - P[1]) / (Q[1] - P[1]) + P[0];
          let k = m++;
          while (k > 0 && XS[k - 1] > X) { XS[k] = XS[k - 1]; k--; }
          XS[k] = X;
        }
      }
      for (let k = 0; k + 1 < m; k += 2) {
        const xb = Math.min(S - 3, Math.ceil(XS[k + 1]) - 1);
        for (let x = Math.max(2, Math.ceil(XS[k])); x <= xb; x++) {
          let t = tone;
          if (fnc) {
            const u = (x - a) * iw, v = (y - b) * ih, l = 1 - u * 0.45 - v * 0.55;
            t = tone(x, y, l < 0 ? 0 : l > 1 ? 1 : l, u, v);
          }
          if (t !== null) put(y * S + x, ink(t, x, y));
        }
      }
    }
    commit(line === undefined ? 2 : line);
  }
  // 太さが変わる丸棒（u=長さ方向, v=断面 -1..1）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return null;
      const s = (ex * ay - ey * ax >= 0 ? 1 : -1) * Math.sqrt(ex * ex + ey * ey) / (w || 1);
      return tint(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2), t, s);
    }, line);
  }
  // 折れ線（w:太さ, edge:黒ふち）
  function path(p, w, col, edge) {
    const h = w / 2 + 0.01;
    for (let k = 1; k < p.length; k++) {
      const [x0, y0] = p[k - 1], [x1, y1] = p[k];
      const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x1) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x1) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y1) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y1) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) put(i, ink(col, x, y));
      }
    }
    commit(edge || 0);
  }
  const seg = (x0, y0, x1, y1, w, col, edge) => path([[x0, y0], [x1, y1]], w, col, edge);
  const rect = (x, y, w, h, tone, line) => poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line || 0);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 20); i++) {
      const a = a0 + (a1 - a0) * i / (n || 20);
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const rot = (p, cx, cy, a, dx, dy) => p.map(q => {
    const x = q[0] - cx, y = q[1] - cy, c = Math.cos(a), s = Math.sin(a);
    return [cx + x * c - y * s + (dx || 0), cy + x * s + y * c + (dy || 0)];
  });
  // 一度だけ描いて使い回す静止レイヤー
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
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 黒ふちの白い粒（湯気・泡・しずく）
  function bead(x, y, r, e) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (e || 1.5))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  function steam(x, y, h, f, seed, amp) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f / 2 + seed * 5 + 240) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.3 - f * TAU / 24 + seed) * (amp || 3), y - k, k < h - 6 ? 1.3 : 0.6]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }

  function scene(f, ph) {
    const a = Math.sin(ph) * 0.07, dx = Math.sin(ph) * 3;
    const R = p => rot(p, 76, 70, a, dx, 0);
    const P = (p, tone, line) => poly(R(p), tone, line);
    const L = (p, w, col, edge) => path(R(p), w, col, edge);
    const navy = (x, y, l, u) => (u < 0.12 ? 0.5 : 0.04 + Math.max(0, l - 0.62) * 0.9);
    // 内張り
    P(bez([36, 30], [40, 17], [82, 17], [86, 30], 12).concat([[84, 44], [38, 44]]), (x, y) => hash(x >> 1, y >> 1) > 0.72 ? 0.45 : 0.95, 2.2);
    P([[48, 28], [56, 24], [70, 24], [76, 29], [66, 34], [54, 33]], 0.18, 0);
    // 外殻
    P([[33, 34], [62, 39], [89, 34], [88, 76]].concat(bez([88, 76], [96, 94], [114, 90], [130, 96], 12), bez([130, 96], [146, 101], [144, 114], [140, 120], 8), [[28, 120]], bez([28, 120], [30, 96], [36, 80], [33, 34], 10)), navy, 2.5);
    L([[40, 40], [40, 62], [37, 90], [35, 108]], 2.6, "W");
    L(bez([92, 86], [104, 96], [124, 93], [136, 104], 10), 1.6, "W");
    L([[80, 44], [79, 82], [66, 104], [36, 108]], 1.2, 0.55);
    // 足首の支柱と丸留め
    P([[54, 42], [66, 42], [68, 100], [55, 100]], lit(0.15, 0.95), 1.8);
    for (const y of [50, 62, 74, 86]) { const q = R([[61, y]])[0]; ell(q[0], q[1], 2.4, 2.4, "W", 1.2); }
    const j = R([[61, 101]])[0];
    ell(j[0], j[1], 10, 10, lit(0.3, 1.2), 2); ell(j[0], j[1], 4, 4, "K", 0); ell(j[0] - 1, j[1] - 1, 1.5, 1.5, "W", 0);
    // 三本の面ファスナー帯
    for (const [y, x0, x1] of [[43, 31, 92], [62, 33, 91], [82, 34, 90]]) {
      P([[x0, y], [62, y + 3], [x1, y], [x1, y + 12], [62, y + 15], [x0, y + 12]], (X, Y, l, u) => u > 0.82 ? 0.3 : ((X + Y) % 4 === 0 || (X - Y + 160) % 4 === 0) ? 0.25 : 0.95 - u * 0.2, 2);
      P([[72, y + 2], [x1 + 4, y], [x1 + 4, y + 11], [72, y + 13]], lit(0.35, 1.15), 1.8);
      L([[76, y + 4], [x1, y + 3]], 1.2, "K"); L([[76, y + 9], [x1, y + 8]], 1.2, "K");
    }
    // 甲の帯
    P([[90, 89], [104, 92], [102, 118], [88, 118]], (X, Y) => ((X + Y) % 4 === 0 ? 0.2 : 0.9), 2);
    // 厚底（丸い靴底）
    P([[25, 118], [144, 118]].concat(bez([144, 118], [142, 131], [130, 136], [112, 139], 8), bez([112, 139], [85, 143], [50, 142], [36, 138], 10), [[26, 130]]), (x, y, l, u, v) => v < 0.3 ? 0.95 - u * 0.35 : 0.08 + (v < 0.42 ? 0.4 : 0), 2.4);
    L([[27, 123], [86, 125], [142, 122]], 1.4, "K");
    for (let k = 0; k < 10; k++) { const x = 36 + k * 10; L([[x, 136 + (k > 7 ? -4 : 2)], [x + 3, 131]], 1.8, "W"); }
    // 接地の衝撃
    const s = Math.abs(Math.sin(ph));
    if (s > 0.8) {
      const x = Math.sin(ph) > 0 ? 143 : 22, d = Math.sin(ph) > 0 ? 1 : -1;
      seg(x, 131, x + d * 6, 128, 2, "W", 1.4); seg(x - d, 138, x + d * 5, 141, 2, "W", 1.4);
    }
    twinkle(f, 4, 44, 52, 5);
    twinkle(f, 28, 118, 100, 6);
  }

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (frames[f]) out.set(frames[f]);
    else {
      g.fill(0);
      scene(f, f * TAU / 48);
      for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
      frames[f] = out.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return orthopedic_sling_boot_mono;
}
]);
