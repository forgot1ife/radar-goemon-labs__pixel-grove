window.pixelBatch("7511-mono",[
function(){
const salt_marsh_creek_bend_mono = (() => {
  // 紅色の塩生植物が縁取る蛇行干潟水路　1bit 12fps 48コマ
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

  const edge = [];
  for (let i = 0; i < 40; i++) {
    const a = i / 40 * TAU, k = 1 + 0.04 * Math.sin(a * 5 + 1) + 0.03 * Math.sin(a * 9);
    edge.push([78 + Math.cos(a) * 65 * k, 72 + Math.sin(a) * 56 * k]);
  }
  const creek = qb([93, 12], [138, 50], [78, 71], 24).concat(qb([78, 71], [22, 92], [65, 134], 24).slice(1));
  function tuft(x, y, red, lean) {
    el(x, y - 5, 12, 8.5, (X, Y) => ((X * 3 + Y) % 11 === 0 ? 0 : 1), 0);
    el(x, y + 2, 6, 1.8, 0.1, 0);
    for (let k = -2; k <= 2; k++) {
      const tx = x + k * 5 + lean, ty = y - 12 + Math.abs(k) * 2.6;
      const blade = [[x + k, y + 1], [x + k * 3.2 + lean * 0.5, y - 5 + Math.abs(k)], [tx, ty]];
      if (red) { ln(blade, 0, 1.6); el(tx, ty, 2, 2, 0, 0); px(tx, ty - 1, 2); }
      else ln(blade, 0.55, 1.6, 1);
    }
  }
  const base = layer(() => {
    pg(edge.filter(p => p[1] >= 70).concat([[13, 84], [20, 112], [44, 132], [78, 140], [112, 132], [136, 112], [143, 84]].reverse()), 0.3, 2);
    pg([[13, 72], [143, 72], [138, 108], [116, 130], [78, 141], [40, 130], [18, 108]], (x, y) => ((y + Math.round(Math.sin(x * 0.12) * 3)) % 9 < 2 ? 0 : hash(x >> 1, y >> 1) < 0.2 ? 0.7 : 0.25), 2);
    pg(edge, (x, y) => {
      const h = hash(x, y);
      return h < 0.09 ? 0 : h < 0.14 ? 0.3 : 0.86 - Math.max(0, y - 90) / 120;
    }, 2);
    ln(creek, 0, 26, -1);
    ln(creek, 1, 22, -1);
    ln(creek, 0, 18, -1);
    ln(edge.concat([edge[0]]), 0, 3.6, -1);
    for (let i = 2; i < creek.length - 2; i += 3) {
      const [x, y] = creek[i];
      for (let k = -6; k <= 6; k++) if (hash(i, k) < 0.18) px(x + k, y + 2, 2);
    }
  });
  const plants = [[38, 38, 1], [64, 33, 0], [57, 52, 1], [34, 64, 0], [126, 47, 0], [114, 72, 1], [132, 82, 1], [28, 88, 1], [45, 107, 0], [101, 94, 0], [118, 104, 1], [94, 115, 1]];
  function scene(f, t) {
    stamp(base);
    for (let i = 0; i < 11; i++) {
      const p = (i / 11 + t * 2 / 11 * 2) % 1, k = Math.min(creek.length - 3, Math.floor(p * (creek.length - 2))) + 1;
      const [x, y] = creek[k], [u, v] = creek[k + 1], d = Math.hypot(u - x, v - y) || 1;
      const nx = -(v - y) / d, ny = (u - x) / d, o = (i % 3 - 1) * 4.2;
      const cx = x + nx * o, cy = y + ny * o;
      ln([[cx - nx * 3, cy - ny * 3], [cx + (u - x) / d * 2, cy + (v - y) / d * 2], [cx + nx * 3, cy + ny * 3]], 1, 1.4);
    }
    plants.forEach(([x, y, red], i) => tuft(x, y, red, Math.round(1.6 * Math.sin(TAU * t + i))));
    spark(creek[14][0], creek[14][1], 5 * Math.max(0, Math.sin(TAU * t)));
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
return salt_marsh_creek_bend_mono;
},
function(){
const bg_observatory_dome_open_mono = (() => {
  // 丸い天蓋が開いて星空を望む天文台内部　1bit 12fps 48コマ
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

  const dome = [[12, 143], [12, 70]].concat(Array.from({ length: 23 }, (_, i) => {
    const a = Math.PI + i / 22 * Math.PI;
    return [78 + Math.cos(a) * 66, 70 + Math.sin(a) * 58];
  }), [[144, 70], [144, 143]]);
  const slit = [[60, 16], [78, 13], [103, 18], [116, 98], [50, 98]];
  const base = layer(() => {
    pg(dome, (x, y) => {
      const a = Math.atan2(y - 74, x - 78), r = Math.hypot(x - 78, y - 74);
      if (y < 98 && Math.abs(((a * 7 / Math.PI) % 1 + 1) % 1 - 0.5) < 2.4 / (r + 8)) return 0.75;
      return y > 98 ? (x % 18 < 2 ? 0 : 0.22) : clamp(0.5 - r / 260 + (x < 78 ? 0.08 : -0.08));
    }, 2);
    pg(slit, (x, y) => {
      const d = Math.abs((x - 56) * 0.7 + (y - 70) * 0.75);
      const h = hash(x, y);
      return h < 0.012 ? 1 : d < 13 && h < 0.16 - d * 0.01 ? 1 : 0;
    }, 2);
    ln([[50, 98], [60, 16]], 1, 3, 1);
    ln([[116, 98], [103, 18]], 1, 3, 1);
    el(67, 36, 8, 8, 1, 0);
    el(71, 33, 7.4, 7.4, 0, 0);
    ln([[14, 98], [142, 98]], 0.9, 4, 1.6);
    // 床板
    pg([[14, 118], [142, 118], [142, 141], [14, 141]], (x, y) => {
      const u = (x - 78) / (y - 96);
      return Math.abs((u * 3.4 % 1 + 1) % 1 - 0.5) < 0.06 || y === 129 ? 0 : y < 121 ? 1 : 0.55;
    }, 1.6);
    // 架台
    pg([[66, 134], [72, 100], [86, 100], [94, 134]], G(68, 100, 1, 94, 110, 0.25), 2);
    rc(62, 130, 36, 7, (x, y) => (y < 133 ? 0.9 : 0.35), 2);
    // 望遠鏡
    cp(45, 112, 107, 50, 11, 12, (x, y) => {
      const w = (x - 45) * 0.7071 + (y - 112) * 0.7071;
      return w < -5 ? 1 : w < 0 ? 0.88 : w < 5 ? 0.55 : 0.25;
    }, 2);
    for (const s of [0.18, 0.6]) {
      const x = 45 + 62 * s, y = 112 - 62 * s;
      ln([[x - 8, y - 8], [x + 8, y + 8]], 0, 4.4, 1);
      ln([[x - 8, y - 8], [x + 2, y + 2]], 1, 1.4);
    }
    cp(103, 54, 113, 44, 15, 15, (x, y) => (x + y < 154 ? 0.85 : 0.35), 2);
    el(115, 42, 7, 14, 0, 2, Math.PI / 4);
    el(115, 42, 4, 10, B(113, 38, 6, 12, 0, 0.6), 0, Math.PI / 4);
    cp(47, 110, 34, 123, 5, 4, 0.3, 2);
    el(79, 101, 9, 9, B(76, 98, 10, 10, 0.1, 1), 2);
    el(79, 101, 3, 3, 0, 0);
    // ランプ
    el(126, 122, 11, 3.6, 0.2, 1.6);
    pg([[119, 120], [120, 106], [132, 106], [133, 120]], 1, 2);
    pg([[116, 107], [122, 99], [130, 99], [136, 107]], 0.15, 2);
    ln([[123, 107], [123, 120]], 0, 1);
    ln([[129, 107], [129, 120]], 0, 1);
  });
  function scene(f, t) {
    stamp(base);
    const inSlit = (x, y) => y > 18 && y < 94 && x > 61 - (y - 16) * 0.11 && x < 101 + (y - 18) * 0.15;
    [[88, 26], [97, 66], [66, 56], [83, 40], [61, 76], [92, 84], [75, 24]].forEach(([x, y], i) => {
      const k = Math.sin(TAU * t * (1 + (i % 2)) + i * 2.1);
      const r = k > 0.6 ? 3 : k > 0 ? 1 : 0;
      for (let d = -r; d <= r; d++) { px(x + d, y, 2); px(x, y + d, 2); }
    });
    const p = (f - 8) / 20;
    if (p >= 0 && p <= 1) {
      const x = 102 - p * 40, y = 30 + p * 40;
      for (let k = 0; k < 16; k++) if (k < 9 || k & 1) {
        if (inSlit(x + k, y - k)) { px(x + k, y - k, 2); if (k < 4) px(x + k + 1, y - k, 2); }
      }
      if (inSlit(x, y)) spark(x, y, 3);
    }
    const fl = [0, 1, 2, 1][(f >> 1) % 4];
    el(126, 114, 2.4, 4 + fl * 0.6, 0, 0);
    px(126, 112, 2); px(126, 113, 2);
    for (let i = 0; i < 40; i++) {
      const a = i / 40 * TAU;
      if (i % 2 === (f >> 2) % 2) px(126 + Math.cos(a) * (15 + fl), 113 + Math.sin(a) * (15 + fl), 2);
    }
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
return bg_observatory_dome_open_mono;
},
function(){
const ui_game_alchemy_flask_mono = (() => {
  // 色液が混ざり光を放つ調合レシピボタンUI　1bit 12fps 48コマ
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
    pg([[18, 14], [138, 14], [142, 18], [142, 138], [138, 142], [18, 142], [14, 138], [14, 18]], (x, y) => ((x + y) % 6 < 3 ? 0.35 : 0.55), 2);
    pg([[18, 18], [138, 18], [129, 27], [27, 27]], 0.92, 1);
    pg([[18, 18], [27, 27], [27, 129], [18, 138]], 0.75, 1);
    pg([[138, 18], [138, 138], [129, 129], [129, 27]], 0.3, 1);
    pg([[18, 138], [27, 129], [129, 129], [138, 138]], 0.15, 1);
    rc(28, 28, 101, 101, (x, y) => {
      const d = Math.hypot(x - 78, y - 90);
      return hash(x, y) < 0.004 ? 1 : d < 50 && (x & 3) === 0 && (y & 3) === 0 ? 1 : 0;
    }, 1.6);
    for (const [x, y] of [[20, 20], [136, 20], [20, 136], [136, 136]]) {
      pg([[x, y - 9], [x + 9, y], [x, y + 9], [x - 9, y]], (X, Y) => (X < x ? (Y < y ? 1 : 0.6) : Y < y ? 0.75 : 0.2), 2);
      ln([[x - 3, y], [x, y - 3]], 1, 1);
    }
    for (const [x, y] of [[78, 21], [78, 135], [21, 78], [135, 78]]) {
      el(x, y, 5.5, 5.5, B(x - 1, y - 1, 6, 6, 0, 1), 2);
      px(x - 2, y - 2, 2);
    }
  });
  function scene(f, t) {
    stamp(base);
    const a = 0.085 * Math.sin(TAU * t), C = [78, 112];
    const R = p => rot(p, C[0], C[1], a);
    const at = (x, y) => R([[x, y]])[0];
    const body = [];
    for (let i = 0; i <= 30; i++) {
      const q = -Math.PI / 2 + 0.36 + i / 30 * (TAU - 0.72);
      body.push([78 + Math.cos(q) * 31, 93 + Math.sin(q) * 30]);
    }
    const flask = R([[70, 50], [86, 50]].concat(body));
    pg(flask, 1, 2);
    pg(R(body.map(p => [78 + (p[0] - 78) * 0.89, 93 + (p[1] - 93) * 0.89])), (x, y) => {
      const surf = 87 + Math.sin(x * 0.19 + TAU * t * 2) * 2.4 - (x - 78) * a * 0.8;
      if (y < surf - 1) return 0;
      if (y < surf + 2) return 1;
      return clamp(0.68 - (x - 56) / 95 - Math.max(0, y - 100) / 55);
    }, 0);
    for (let k = 0; k < 6; k++) {
      const p = (t * 2 + k / 6) % 1, x = 66 + hash(k, 1) * 24 + Math.sin(TAU * p + k) * 2, y = 116 - p * 30;
      const [u, v] = at(x, y);
      el(u, v, 1.6 + (k % 3), 1.6 + (k % 3), 1, 1.2);
      if (k % 3 === 2) px(u, v, 1);
    }
    ln(R([[58, 88], [56, 96], [59, 106]]), 1, 2.6);
    ln(R([[63, 112], [66, 115]]), 1, 2);
    pg(R([[71, 52], [85, 52], [85, 66], [71, 66]]), (x) => (x < 75 ? 0.75 : 0), 0);
    ln(R([[75, 54], [75, 66]]), 1, 1.6);
    pg(R([[66, 46], [90, 46], [90, 52], [66, 52]]), (x) => (x < 74 ? 1 : 0.7), 2);
    pg(R([[70, 34], [86, 34], [84, 45], [72, 45]]), (x, y) => (hash(x, y) < 0.3 ? 0.15 : 0.6), 2);
    for (let k = 0; k < 3; k++) {
      const p = (t + k / 3) % 1;
      const x = 98 + k * 9 + Math.sin(TAU * p) * 3 - k * k * 3, y = 66 - p * 30;
      spark(x, y, 2 + 4 * Math.sin(Math.PI * p));
      el(52 - k * 5 + Math.sin(TAU * p + k) * 3, 68 - p * 30, 2.5, 2.5, 0, 1);
      for (let q = 0; q < 12; q++) px(52 - k * 5 + Math.sin(TAU * p + k) * 3 + Math.cos(q / 12 * TAU) * 3, 68 - p * 30 + Math.sin(q / 12 * TAU) * 3, 2);
    }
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
return ui_game_alchemy_flask_mono;
},
function(){
const thai_floating_market_boat_mono = (() => {
  // 色とりどりの果物を山積みにした水上市場舟　1bit 12fps 48コマ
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

  function mango(x, y, a) {
    el(x, y, 10, 7, B(x - 2, y - 2, 11, 9, 0.55, 1.15), 1.6, a);
    px(x - 8, y - 2, 1); px(x + 3, y + 2, 1); px(x + 5, y, 1);
  }
  function melon(x, y, r) {
    el(x, y, r, r * 0.92, (X, Y) => {
      const u = (X - x) / r, s = Math.sin(Math.asin(Math.max(-1, Math.min(1, u))) * 6 + Math.sin(Y * 0.8) * 0.7);
      return s > 0.45 ? 0 : clamp(0.65 - u * 0.3 - (Y - y) / r * 0.3);
    }, 1.6);
    px(x - r * 0.5, y - r * 0.45, 2); px(x - r * 0.5 + 1, y - r * 0.45, 2);
  }
  function berry(x, y, r) {
    el(x, y, r, r, B(x - 2, y - 2, r + 1, r + 1, -0.25, 0.45), 1.6);
    rc(x - 3, y - 3, 2, 2, 1, 0);
    ln([[x, y - r], [x + 2, y - r - 3]], 0, 1.6);
  }
  function scene(f, t) {
    const a = 0.055 * Math.sin(TAU * t), dy = Math.round(1.8 * Math.sin(TAU * t * 2));
    const P = (x, y) => rot([[x, y + dy]], 78, 104, a)[0];
    const hop = k => Math.round(-1.6 * Math.max(0, Math.sin(TAU * t * 2 + k)));
    const put = (fn, x, y, v, k) => { const p = P(x, y + hop(k)); fn(p[0], p[1], v); };
    [[melon, 56, 66, 14, 0], [mango, 77, 54, -0.4, 1], [melon, 98, 68, 13, 2], [berry, 39, 75, 8, 3], [mango, 66, 73, 0.3, 4], [berry, 82, 70, 9, 5],
      [mango, 116, 76, -0.5, 1], [berry, 108, 82, 8, 2], [mango, 44, 87, 0.5, 5], [berry, 57, 86, 8.5, 0], [mango, 73, 87, -0.2, 3], [melon, 90, 85, 11, 4], [mango, 104, 90, 0.25, 0], [berry, 119, 89, 7, 3]]
      .forEach(([fn, x, y, v, k]) => put(fn, x, y, v, k));
    const hull = rot([[15, 75], [23, 79], [30, 92], [52, 95], [104, 95], [126, 91], [136, 78], [141, 72], [138, 92], [128, 108], [110, 117], [50, 118], [30, 112], [21, 99]].map(p => [p[0], p[1] + dy]), 78, 104, a);
    pg(hull, (x, y) => {
      const yy = y - dy - (x - 78) * a;
      if (yy < 99) return (x + y) & 1 ? 0.7 : 0.9;
      if (Math.abs(yy - 105) < 1 || Math.abs(yy - 112) < 1) return 0;
      return yy < 101 ? 0 : clamp(0.42 - (yy - 100) / 55 + (Math.sin(x * 0.3 + yy) > 0.8 ? 0.3 : 0));
    }, 2);
    ln([P(30, 93), P(52, 96), P(104, 96), P(127, 92)], 0, 2);
    for (const x of [40, 62, 84, 106]) { const p = P(x, 98.5); el(p[0], p[1], 1.2, 1.2, 0, 0); }
    el(16, 75 + dy - a * 60, 4, 4, 0.8, 1.6);
    el(140, 72 + dy + a * 60, 3, 3, 0.8, 1.6);
    pg([[14, 116], [30, 112], [54, 117], [80, 113], [106, 117], [130, 111], [142, 116], [137, 130], [112, 139], [44, 139], [16, 130]], (x, y) => {
      const w = y - 3 * Math.sin(x * 0.13 - TAU * t);
      return ((w % 8) + 8) % 8 < 1.6 ? 1 : clamp(0.55 - (y - 114) / 45);
    }, 2);
    for (let i = 0; i < 6; i++) {
      const x = 22 + i * 22 + Math.round(5 * Math.sin(TAU * t + i));
      ln([[x, 122 + (i % 2) * 8], [x + 5, 120 + (i % 2) * 8], [x + 10, 122 + (i % 2) * 8]], 1, 1.8, 1);
    }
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
return thai_floating_market_boat_mono;
},
function(){
const dutch_cheese_weigh_house_mono = (() => {
  // 赤い鎧戸と天秤看板が映えるオランダ計量館　1bit 12fps 48コマ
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

  function cheese(x, y, rx) {
    pg([[x - rx, y], [x + rx, y], [x + rx, y + 9], [x + rx - 4, y + 12], [x - rx + 4, y + 12], [x - rx, y + 9]], (X) => clamp(1.05 - (X - x + rx) / (rx * 2.4)), 2);
    el(x, y, rx, 4.4, 0.93, 1.6);
    el(x, y, rx * 0.45, 1.6, 0.55, 0);
  }
  const base = layer(() => {
    // 煙突
    rc(108, 20, 13, 30, (x, y) => (y % 5 === 0 || (x + (y / 5 | 0) * 4) % 8 === 0 ? 0 : x < 113 ? 0.8 : 0.4), 2);
    rc(106, 17, 17, 5, 0.9, 2);
    // レンガ壁
    pg([[30, 62], [78, 26], [126, 62], [126, 138], [30, 138]], (x, y) => {
      const row = Math.floor(y / 6);
      if (y % 6 === 0 || (x + (row % 2) * 6) % 12 === 0) return 0.9;
      return x > 112 ? 0.15 : 0.34;
    }, 2);
    // 屋根
    for (const s of [-1, 1]) {
      pg([[78, 14], [78 + s * 64, 62], [78 + s * 64, 70], [78 + s * 55, 70], [78, 29]], (x, y) => {
        const v = y - Math.abs(x - 78) * 0.75;
        return ((v % 5) + 5) % 5 < 1.2 ? 0 : (x + Math.floor(v / 5) * 3) % 7 === 0 ? 0 : s < 0 ? 0.78 : 0.42;
      }, 2);
      ln([[78, 30], [78 + s * 54, 70]], 1, 2, 1);
    }
    el(78, 14, 4, 4, B(77, 13, 5, 5, 0.2, 1), 2);
    el(78, 45, 9, 9, 1, 2);
    el(78, 45, 6, 6, 0.1, 0);
    ln([[78, 39], [78, 51]], 1, 1.6); ln([[72, 45], [84, 45]], 1, 1.6);
    // 窓と鎧戸
    for (const x of [44, 101]) {
      rc(x, 72, 12, 26, 1, 2);
      rc(x + 2, 74, 8, 22, 0, 0);
      ln([[x + 6, 74], [x + 6, 95]], 1, 1); ln([[x + 2, 84], [x + 9, 84]], 1, 1);
      for (const sx of [x - 8, x + 14]) {
        rc(sx, 72, 7, 26, (X, Y) => (Y % 4 < 1 ? 1 : (X + Y) % 3 === 0 ? 0.6 : 0), 2);
      }
      rc(x - 10, 100, 32, 4, 0.95, 2);
    }
    // 扉
    pg([[64, 138], [64, 104], [68, 97], [78, 93], [88, 97], [92, 104], [92, 138]], 1, 2);
    pg([[68, 138], [68, 106], [71, 101], [78, 98], [85, 101], [88, 106], [88, 138]], (x) => (x % 5 === 3 ? 0 : x < 78 ? 0.5 : 0.28), 1);
    ln([[78, 99], [78, 137]], 0, 1.6);
    for (const x of [74, 82]) el(x, 119, 1.8, 1.8, 1, 1);
    rc(22, 137, 112, 6, (x, y) => (x % 14 === 0 ? 0 : y < 140 ? 0.95 : 0.6), 2);
    cheese(31, 123, 17); cheese(52, 126, 11); cheese(36, 110, 13);
    cheese(125, 123, 17); cheese(104, 127, 10); cheese(120, 110, 13);
  });
  function scene(f, t) {
    stamp(base);
    const a = 0.17 * Math.sin(TAU * t);
    const cx = 78, cy = 64;
    ln([[cx, 55], [cx, 75]], 0, 5);
    ln([[cx, 56], [cx, 75]], 1, 2);
    const ends = [-1, 1].map(s => [cx + s * 24 * Math.cos(a), cy + s * 24 * Math.sin(a)]);
    ln(ends, 0, 6); ln(ends, 1, 2.4);
    for (const [x, y] of ends) {
      for (const d of [-9, 9]) ln([[x, y], [x + d, y + 17]], 1, 1, 1.4);
      pg([[x - 11, y + 17], [x + 11, y + 17], [x + 7, y + 22], [x - 7, y + 22]], (X) => (X < x ? 1 : 0.55), 2);
      el(x, y, 2.4, 2.4, 1, 1.6);
    }
    el(cx, cy, 3.6, 3.6, 1, 2);
    for (let k = 0; k < 3; k++) {
      const p = (t + k / 3) % 1;
      el(115 + Math.sin(TAU * p) * 3 + p * 12, 15 - p * 3, 2 + p * 2, 2 + p * 1.6, 1, 1.6);
    }
    spark(ends[0][0] - 3, ends[0][1] + 17, 5 * Math.max(0, Math.sin(TAU * t + 1)));
    spark(78, 16, 4.5 * Math.max(0, -Math.sin(TAU * t)));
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
return dutch_cheese_weigh_house_mono;
},
function(){
const lantern_halberd_polearm_mono = (() => {
  // 穂先の下に蒼火のランタンが揺れる騎士槍斧　1bit 12fps 48コマ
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
    // 柄
    cp(62, 42, 62, 136, 4.6, 4.6, (x) => (x < 60 ? 0.9 : x < 64 ? 0.45 : 0.15), 2);
    for (let y = 92; y < 122; y++) for (let x = 58; x <= 66; x++) px(x, y, (x + y) % 6 < 3 ? 1 : (x < 60 ? 2 : 1));
    for (const y of [46, 89, 123]) rc(55, y, 15, 6, (x) => (x < 60 ? 1 : x < 65 ? 0.7 : 0.3), 2);
    pg([[57, 133], [67, 133], [62, 144]], (x) => (x < 62 ? 1 : 0.4), 2);
    // 槍穂先
    pg([[62, 11], [72, 28], [67, 42], [57, 42], [52, 28]], (x, y) => (x < 62 ? (y < 30 ? 1 : 0.85) : 0.42), 2);
    ln([[62, 14], [62, 40]], 0, 1);
    // 斧刃
    const blade = [[58, 50], [44, 46], [30, 34]].concat(qb([30, 34], [2, 62], [28, 96], 16), [[36, 80], [46, 72], [58, 70]]);
    pg(blade, (x, y) => {
      const d = Math.hypot(x - 58, y - 63);
      return d > 36 ? 1 : d > 33 ? 0.15 : d > 22 ? 0.82 - (y - 34) / 160 : (x + y) % 5 < 2 ? 0.2 : 0.62;
    }, 2);
    el(40, 61, 6, 6, 0, 0); el(40, 61, 2.6, 2.6, 1, 0);
    // 背のかぎ爪
    pg([[66, 52], [80, 50], [92, 42], [86, 56], [80, 66], [66, 68]], (x, y) => (y < 56 ? 0.95 : 0.4), 2);
    rc(56, 50, 13, 22, (x) => (x < 60 ? 0.8 : 0.35), 2);
    for (const y of [55, 66]) { el(62, y, 2.2, 2.2, 1, 1.4); }
    // 吊り腕
    ln([[66, 47], [84, 37], [102, 36], [113, 42], [112, 50]], 0, 6);
    ln([[66, 46], [84, 36], [102, 35], [112, 41], [111, 49]], 0.85, 2);
  });
  function scene(f, t) {
    stamp(base);
    const a = 0.16 * Math.sin(TAU * t), H = [112, 50];
    const R = p => rot(p, H[0], H[1], a);
    const at = (x, y) => R([[x, y]])[0];
    for (let k = 0; k < 4; k++) {
      const [x, y] = at(112, 53 + k * 6);
      el(x, y, k % 2 ? 2 : 3.4, 4.4, 0.9, 1.4, a);
      if (!(k % 2)) el(x, y, 1.2, 2, 0, 0, a);
    }
    pg(R([[99, 86], [104, 78], [111, 75], [113, 75], [120, 78], [125, 86]]), (x) => (x < 108 ? 0.75 : x < 116 ? 0.35 : 0.1), 2);
    pg(R([[101, 87], [123, 87], [121, 116], [103, 116]]), 0, 2);
    const glow = 0.5 + 0.5 * Math.sin(TAU * t * 4);
    const [fx, fy] = at(112, 104);
    for (let y = -16; y <= 11; y++) for (let x = -9; x <= 9; x++) {
      const d = Math.hypot(x, y * 0.75);
      if (d < 9 + glow && d > 6 && ((x + y) & 1) && (hash(x, y + (f >> 2)) < 0.6)) px(fx + x, fy + y, 2);
    }
    const sway = [0, 2, 0, -2][(f >> 2) % 4];
    pg([[fx - 7, fy + 2], [fx - 4, fy - 5], [fx + sway, fy - 14 - glow * 3], [fx + 4, fy - 5], [fx + 7, fy + 2], [fx + 4, fy + 8], [fx - 4, fy + 8]], 1, 0);
    el(fx + sway * 0.3, fy + 2, 3.2, 5, 0.25, 0);
    el(fx, fy + 4, 1.6, 2.4, 1, 0);
    for (const x of [101, 123]) ln(R([[x, 87], [x === 101 ? 103 : 121, 116]]), 0.85, 2.6, 1.4);
    ln(R([[101, 93], [123, 93]]), 0, 2);
    pg(R([[97, 116], [127, 116], [123, 124], [101, 124]]), (x, y) => (x < 108 ? 0.9 : 0.35), 2);
    pg(R([[108, 124], [116, 124], [112, 132]]), 0.6, 2);
    spark(20, 44, 6 * Math.max(0, Math.sin(TAU * t + 0.8)));
    spark(62, 14, 4 * Math.max(0, -Math.sin(TAU * t)));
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
return lantern_halberd_polearm_mono;
},
function(){
const ghost_orchid_bloom_mono = (() => {
  // 細い根だけで木に宿り浮かぶ純白の幽霊蘭　1bit 12fps 48コマ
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
    pg([[20, 13], [34, 16], [48, 12], [52, 40], [47, 70], [53, 104], [49, 142], [36, 139], [22, 143], [18, 110], [22, 76], [16, 46]], (x, y) => {
      const w = Math.sin(x * 0.75 + Math.sin(y * 0.09) * 2.6 + Math.sin(y * 0.23) * 0.8);
      if (w > 0.72) return 0;
      if (w > 0.35) return 0.82;
      return clamp(0.55 - (x - 18) / 80 + (hash(x >> 1, y >> 2) < 0.2 ? 0.3 : 0));
    }, 2);
    el(32, 98, 5, 8, 0.1, 1.6); el(33, 97, 2, 4, 0.6, 0);
    const skin = (s, lat) => ((s * 40) % 6 < 0.8 ? 0.35 : lat < -0.1 ? 0.95 : 0.55);
    tube(qb([20, 30], [70, 44], [36, 62]).concat(qb([36, 62], [6, 80], [40, 90]).slice(1)), 4.6, 3.6, skin);
    tube(qb([48, 84], [20, 112], [52, 122]).concat(qb([52, 122], [70, 128], [66, 144]).slice(1)), 4.6, 2.8, skin);
    tube(qb([17, 66], [40, 80], [50, 108]), 3.6, 3, skin);
    tube(qb([44, 72], [78, 84], [70, 116]).concat(qb([70, 116], [66, 134], [82, 138]).slice(1)), 4, 2.4, skin);
  });
  function scene(f, t) {
    stamp(base);
    const dx = Math.round(2 * Math.sin(TAU * t)), dy = Math.round(3 * Math.sin(TAU * t + 1.3));
    const s = Math.sin(TAU * t * 2);
    const cx = 100 + dx, cy = 62 + dy;
    ln(qb([46, 76], [70, 30], [cx - 2, cy - 4]), 0, 4);
    ln(qb([46, 76], [70, 30], [cx - 2, cy - 4]), 0.6, 1.6);
    const white = (x, y) => (Math.hypot(x - cx, y - cy) < 13 ? ((x + y) & 1 ? 0.6 : 1) : 1);
    const petal = (ex, ey, w) => {
      const x = cx + ex, y = cy + ey, d = Math.hypot(ex, ey), nx = -ey / d, ny = ex / d;
      pg([[cx + nx * 3, cy + ny * 3], [cx + ex * 0.45 + nx * w, cy + ey * 0.45 + ny * w], [x, y], [cx + ex * 0.45 - nx * w, cy + ey * 0.45 - ny * w], [cx - nx * 3, cy - ny * 3]], white, 2);
      ln([[cx + ex * 0.2, cy + ey * 0.2], [cx + ex * 0.72, cy + ey * 0.72]], 0.55, 1, -1);
    };
    petal(-2, -46 - s, 8);
    petal(-38, -18 + s * 2, 7);
    petal(38, -22 - s * 2, 7);
    petal(-32, 16 + s * 2, 6);
    petal(36, 12 - s * 2, 6);
    pg([[cx - 6, cy + 2], [cx - 20, cy + 16], [cx - 16, cy + 28], [cx - 5, cy + 24], [cx, cy + 34], [cx + 5, cy + 24], [cx + 16, cy + 28], [cx + 20, cy + 16], [cx + 6, cy + 2]], white, 2);
    for (const side of [-1, 1]) {
      const w = Math.sin(TAU * t + side) * 4;
      const tail = qb([cx + side * 5, cy + 30], [cx + side * 6, cy + 56], [cx + side * 22 + w, cy + 58]).concat(qb([cx + side * 22 + w, cy + 58], [cx + side * 34 + w, cy + 58], [cx + side * 30 + w, cy + 46]).slice(1));
      tube(tail, 3.6, 1.8, () => 1, 1.4);
    }
    el(cx, cy, 6, 7, B(cx - 2, cy - 2, 7, 8, 0.4, 1.2), 1.6);
    el(cx, cy + 9, 3.2, 3.6, 0.2, 1);
    px(cx - 2, cy - 2, 1); px(cx + 2, cy - 2, 1);
    for (const x of [-7, 7]) ln([[cx + x * 0.5, cy + 13], [cx + x, cy + 20]], 0.45, 1.4, -1);
    spark(132, 118, 5 * Math.max(0, Math.sin(TAU * t)));
    spark(66, 18, 4 * Math.max(0, -Math.sin(TAU * t)));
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
return ghost_orchid_bloom_mono;
},
function(){
const wood_turning_gouge_mono = (() => {
  // ろくろで木を丸く削る溝付きの挽物ノミ　1bit 12fps 48コマ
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

  const ux = 0.7071, uy = -0.7071;
  const at = (s, w) => [22 + ux * s - uy * w, 134 + uy * s + ux * w];
  const coord = (x, y) => [(x - 22) * ux + (y - 134) * uy, -(x - 22) * uy + (y - 134) * ux];
  const base = layer(() => {
    const prof = [[0, 5], [3, 9], [12, 12], [26, 12.5], [38, 9], [46, 8], [60, 10.5], [68, 10.5], [72, 8]];
    const outline = prof.map(p => at(p[0], -p[1])).concat(prof.slice().reverse().map(p => at(p[0], p[1])));
    pg(outline, (x, y) => {
      const [s, w] = coord(x, y);
      if (Math.abs(s - 40) < 1.2 || Math.abs(s - 44) < 1.2) return 0;
      if (w < -6 && w > -9 && s > 6 && s < 34) return 1;
      if (Math.sin(w * 1.1 + Math.sin(s * 0.1) * 3) > 0.75) return 0.05;
      return clamp(0.52 - w / 22);
    }, 2);
    pg([at(70, -10), at(86, -9), at(86, 9), at(70, 10)], (x, y) => {
      const [s, w] = coord(x, y);
      if (Math.abs(s - 74) < 1 || Math.abs(s - 82) < 1) return 0.1;
      return w < -5 ? 0.6 : w < -1 ? 1 : w < 4 ? 0.6 : 0.25;
    }, 2);
    const shaft = [at(86, -6.5), at(146, -6.5), at(154, -4), at(157, 1), at(153, 6), at(146, 7), at(86, 7)];
    pg(shaft, (x, y) => {
      const [s, w] = coord(x, y);
      if (w < -3.5) return 1;
      if (w < -2.2) return 0;
      if (w < 2.5) return clamp(0.1 + (w + 2.2) / 8 + (s > 144 ? 0.4 : 0));
      if (w < 3.6) return 1;
      return 0.7;
    }, 2);
    ln([at(146, -2), at(151, 0), at(147, 3)], 1, 1.4);
  });
  function curl(x, y, r, a) {
    const p = [];
    for (let i = 0; i <= 34; i++) {
      const q = i / 34 * TAU * 1.7, k = r * (1 - i / 46);
      p.push([x + Math.cos(q + a) * k, y + Math.sin(q + a) * k]);
    }
    ln(p, 0, 6);
    ln(p, (X, Y) => ((X + Y) % 4 === 0 ? 0.3 : 1), 3);
  }
  function scene(f, t) {
    stamp(base);
    [[38, 56, 12, 0], [62, 32, 9, 2], [103, 101, 10, 4], [126, 122, 13, 1], [96, 134, 7, 3]].forEach(([x, y, r, k]) => {
      curl(x + Math.round(1.5 * Math.cos(TAU * t + k)), y + Math.round(3 * Math.sin(TAU * t + k)), r, k + 0.5 * Math.sin(TAU * t + k * 2));
    });
    if (f < 30) {
      const s = 88 + f / 30 * 66, p = at(s, -4);
      ln([at(s - 7, -4), at(Math.min(154, s + 5), -4)], 1, 3);
      spark(p[0], p[1], 8 * Math.sin(Math.PI * f / 30));
    }
    spark(138, 46, 4.5 * Math.max(0, Math.sin(TAU * t + 3)));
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
return wood_turning_gouge_mono;
},
function(){
const plush_hedgehog_ball_mono = (() => {
  // ころんと丸まるふわふわハリネズミぬいぐるみ　1bit 12fps 48コマ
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

  function scene(f, t) {
    const k = Math.sin(TAU * t), sq = k > 0 ? k * 0.09 : k * 0.05;
    const sx = 1 + sq, sy = 1 - sq * 1.2;
    const P = (x, y) => [78 + (x - 78) * sx, 137 + (y - 137) * sy];
    const at = (x, y) => P(x, y).map(Math.round);
    for (const x of [52, 104]) { const [u, v] = at(x, 135); el(u, v, 11, 6, B(u - 3, v - 2, 12, 7, 0.2, 0.9), 2); }
    const fur = [];
    for (let i = 0; i < 72; i++) {
      const a = i / 72 * TAU, r = i % 2 ? 49 : 59 + (i % 6 === 0 ? 2 : 0);
      fur.push(P(78 + Math.cos(a + 0.03) * r, 79 + Math.sin(a + 0.03) * r * 0.97));
    }
    pg(fur, (x, y) => clamp(0.66 - ((x - 58) + (y - 56)) / 170), 2);
    for (let ring = 0; ring < 3; ring++) {
      const count = 30 - ring * 6, r = 47 - ring * 10;
      for (let i = 0; i < count; i++) {
        const a = (i + ring * 0.5) / count * TAU, c = Math.cos(a), s = Math.sin(a);
        const [x0, y0] = P(78 + c * (r - 7), 79 + s * (r - 7)), [x1, y1] = P(78 + c * (r + 2), 79 + s * (r + 2));
        ln([[x0, y0], [x1, y1]], 0, 2.6, -1);
        ln([[x0 - 2, y0 - 1], [(x0 + x1) / 2 - 2, (y0 + y1) / 2 - 1]], 1, 1.4, -1);
      }
    }
    for (const x of [49, 107]) {
      const [u, v] = at(x, 67);
      el(u, v, 11, 11, B(u - 3, v - 3, 12, 12, 0.3, 1), 2);
      el(u, v + 1, 5.5, 5.5, (X, Y) => ((X + Y) & 1 ? 0 : 1), 0);
    }
    const face = [[78, 64], [90, 60], [103, 66], [111, 82], [108, 104], [97, 118], [78, 124], [59, 118], [48, 104], [45, 82], [53, 66], [66, 60]].map(p => P(p[0], p[1]));
    pg(face, (x, y) => {
      const d = Math.hypot((x - 72) / 36, (y - 86) / 36);
      return d < 0.72 ? 1 : d < 0.95 ? 0.9 : 0.72;
    }, 2);
    const blink = f >= 36 && f < 39;
    for (const x of [63, 93]) {
      const [u, v] = at(x, 85);
      if (blink) ln([[u - 6, v], [u, v + 3], [u + 6, v]], 0, 2.4);
      else { el(u, v, 6, 7 * sy, 0, 1); rc(u - 3, v - 4, 3, 3, 1, 0); px(u + 2, v + 2, 2); }
      const [a, b] = at(x + (x < 78 ? -6 : 6), 100);
      for (let i = -1; i <= 1; i++) ln([[a + i * 4 + 1, b - 3], [a + i * 4 - 2, b + 3]], 0, 1.3);
    }
    const [nx, ny] = at(78, 97);
    el(nx, ny, 7.5, 5.5, B(nx - 2, ny - 2, 8, 6, 0.1, 0.75), 2);
    rc(nx - 4, ny - 3, 3, 2, 1, 0);
    ln([[nx, ny + 6], [nx, ny + 9]], 0, 1.6);
    ln(qb([nx - 8, ny + 9], [nx - 4, ny + 14], [nx, ny + 9], 8), 0, 1.6);
    ln(qb([nx, ny + 9], [nx + 4, ny + 14], [nx + 8, ny + 9], 8), 0, 1.6);
    spark(22, 30, 5 * Math.max(0, -k));
    spark(136, 40, 4 * Math.max(0, -Math.sin(TAU * t - 0.8)));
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
return plush_hedgehog_ball_mono;
},
function(){
const baseball_pitching_machine_mono = (() => {
  // 二つの車輪で白球を放つピッチング機械　1bit 12fps 48コマ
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
    const leg = (x0, y0, x1, y1) => cp(x0, y0, x1, y1, 3.4, 3.4, x => (x < (x0 + x1) / 2 - 1 ? 0.9 : 0.35), 2);
    leg(58, 100, 58, 137);
    leg(48, 98, 24, 138);
    leg(68, 98, 96, 138);
    ln([[36, 120], [58, 116], [82, 120]], 0.6, 3, 1.6);
    for (const [x, y] of [[23, 140], [58, 139], [98, 140]]) el(x, y, 8, 3.6, 0.15, 1.6);
    // 車輪の支え
    pg([[66, 56], [94, 44], [100, 58], [78, 68], [78, 88], [100, 98], [94, 112], [66, 98]], (x, y) => ((x + y) % 4 < 2 ? 0.7 : 0.25), 2);
    // 本体
    pg([[20, 62], [28, 54], [74, 54], [74, 96], [66, 104], [20, 104]], 0.15, 2);
    pg([[20, 62], [28, 54], [74, 54], [66, 62]], 0.9, 1);
    rc(20, 62, 47, 42, (x, y) => (x < 24 ? 0.85 : (x + y) % 4 === 0 ? 1 : clamp(0.42 - (y - 62) / 100 - (x - 20) / 220)), 2);
    rc(27, 69, 32, 12, 1, 2);
    rc(30, 72, 17, 6, (x) => (x % 3 === 0 ? 0 : 0.45), 0);
    el(53, 75, 2.6, 2.6, 0, 0);
    for (const x of [31, 43, 55]) el(x, 92, 3.6, 3.6, B(x - 1, 91, 4, 4, 0.2, 1), 1.6);
    // 球入れ
    pg([[24, 40], [62, 40], [52, 54], [34, 54]], (x) => (x < 34 ? 0.95 : x < 48 ? 0.65 : 0.3), 2);
  });
  function ball(x, y, r, a) {
    el(x, y, r, r, B(x - 2, y - 2, r + 2, r + 2, 0.6, 1.25), 2);
    for (const side of [-1, 1]) {
      for (let i = -3; i <= 3; i++) {
        const q = i * 0.27, lx = side * (r * 0.72 - Math.cos(q) * r * 0.22 + r * 0.05), ly = Math.sin(q) * r;
        const c = Math.cos(a), s = Math.sin(a);
        const u = x + lx * c - ly * s, v = y + lx * s + ly * c;
        px(u, v, 1); px(u + side, v + (i & 1), 1);
      }
    }
  }
  function wheel(x, y, a) {
    el(x, y, 24, 24, (X, Y) => {
      const d = Math.hypot(X - x, Y - y), q = Math.atan2(Y - y, X - x) - a;
      if (d > 18) return Math.sin(q * 14) > 0.55 ? 0.8 : 0.05;
      return d > 16 ? 0.7 : 0.08;
    }, 2);
    el(x, y, 13, 13, B(x - 4, y - 4, 15, 15, 0.2, 1), 1.6);
    for (let i = 0; i < 3; i++) {
      const q = a + i * TAU / 3;
      el(x + Math.cos(q) * 8, y + Math.sin(q) * 8, 2.8, 2.8, 0, 0);
    }
    el(x, y, 3.6, 3.6, 0.95, 1.6);
  }
  function scene(f, t) {
    stamp(base);
    for (let i = 0; i < 3; i++) ball(33 + i * 11, 37 - (i === 1 ? 7 : 0) + (f % 24 > 20 && i !== 1 ? 1 : 0), 7.4, i * 1.4);
    const spin = f / 48 * TAU * 4;
    wheel(100, 50, spin);
    wheel(100, 106, -spin);
    const p = f % 24;
    if (p < 6) ball(76 + p * 3.4, 78, 9, p * 0.5);
    else if (p < 16) {
      const x = 98 + (p - 6) * 3.9;
      for (const [o, len] of [[-6, 16], [0, 24], [6, 16]]) {
        const x1 = x - 11, x0 = Math.max(84, x1 - len);
        if (x1 > x0) ln([[x0, 78 + o], [x1, 78 + o]], 1, 2, 1.4);
      }
      ball(Math.min(134, x), 78, 9, p * 0.9);
    } else {
      const x = 66 + (p - 16) * 1.3;
      ball(x, 76, 8, 0.4);
    }
    if (p >= 5 && p < 10) spark(114, 78 - 16, 6 - (p - 5));
    for (const y of [50, 106]) for (let i = 0; i < 6; i++) {
      const q = -0.7 + i * 0.09 + (y > 80 ? 0.3 : 0);
      px(100 + Math.cos(q) * 29, y + Math.sin(q) * 29, (i + (f >> 1)) % 3 ? 1 : 2);
    }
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
return baseball_pitching_machine_mono;
}
]);
